const Order = require('../models/Order');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const Cart = require('../models/Cart');
const InventoryLog = require('../models/InventoryLog');

// Generate unique order number (e.g., #ORD-9821)
const generateOrderNumber = async () => {
  let unique = false;
  let orderNumber = '';
  while (!unique) {
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    orderNumber = `#ORD-${randomNum}`;
    const exists = await Order.findOne({ orderNumber });
    if (!exists) unique = true;
  }
  return orderNumber;
};

// @desc    Tạo đơn hàng mới
// @route   POST /api/orders
// @access  Public (Optional Auth)
const createOrder = async (req, res, next) => {
  try {
    const {
      customerInfo,
      items,
      paymentMethod = 'cod',
      couponCode,
      notes,
      guestSessionId
    } = req.body;

    // Validate customer info
    if (!customerInfo || !customerInfo.fullName || !customerInfo.email || !customerInfo.phone || !customerInfo.address) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng cung cấp đầy đủ thông tin người nhận và địa chỉ giao hàng.'
      });
    }

    if (!items || !items.length) {
      return res.status(400).json({
        success: false,
        message: 'Giỏ hàng trống. Không thể khởi tạo đơn hàng.'
      });
    }

    // Verify each item from DB to prevent price or stock tampering
    let calculatedSubtotal = 0;
    const verifiedItems = [];
    const stockAdjustments = [];

    for (const item of items) {
      const product = await Product.findById(item.product);
      if (!product || !product.isActive) {
        return res.status(400).json({
          success: false,
          message: `Sản phẩm ${item.name || item.sku} không tồn tại hoặc đã ngừng kinh doanh.`
        });
      }

      const variant = product.variants.find(v => v.sku === item.sku);
      if (!variant) {
        return res.status(400).json({
          success: false,
          message: `Không tìm thấy biến thể SKU ${item.sku} của sản phẩm ${product.name}.`
        });
      }

      const availableStock = Math.max(0, variant.stock - (variant.reservedStock || 0));
      if (item.quantity > availableStock) {
        return res.status(400).json({
          success: false,
          message: `Sản phẩm ${product.name} (SKU: ${variant.sku}) chỉ còn ${availableStock} chiếc trong kho, không đủ số lượng đặt (${item.quantity}).`
        });
      }

      const unitPrice = variant.price;
      const itemSubtotal = unitPrice * item.quantity;
      calculatedSubtotal += itemSubtotal;

      verifiedItems.push({
        product: product._id,
        sku: variant.sku,
        name: product.name,
        image: item.image || (product.images[0] ? product.images[0].url : ''),
        colorName: variant.colorName,
        size: variant.size,
        quantity: item.quantity,
        unitPrice,
        subtotal: itemSubtotal
      });

      stockAdjustments.push({
        product,
        variant,
        quantity: item.quantity
      });
    }

    // Verify and apply Coupon if provided
    let discountAmount = 0;
    let appliedCoupon = null;

    if (couponCode) {
      const coupon = await Coupon.findOne({
        code: couponCode.toUpperCase().trim(),
        isActive: true
      });

      if (coupon) {
        const now = new Date();
        const isValidDate = (!coupon.startDate || coupon.startDate <= now) && (!coupon.endDate || coupon.endDate >= now);
        const isValidLimit = !coupon.usageLimit || coupon.usedCount < coupon.usageLimit;
        const isValidMinOrder = calculatedSubtotal >= (coupon.minOrderValue || 0);

        if (isValidDate && isValidLimit && isValidMinOrder) {
          if (coupon.discountType === 'percentage') {
            discountAmount = Math.round((calculatedSubtotal * coupon.discountValue) / 100);
            if (coupon.maxDiscount && discountAmount > coupon.maxDiscount) {
              discountAmount = coupon.maxDiscount;
            }
          } else {
            discountAmount = coupon.discountValue;
          }
          appliedCoupon = coupon;
        }
      }
    }

    // Shipping fee rule: Free shipping for orders >= 2,000,000 VND, otherwise 35,000 VND
    const shippingFee = calculatedSubtotal >= 2000000 ? 0 : 35000;
    const totalAmount = Math.max(0, calculatedSubtotal - discountAmount + shippingFee);

    const orderNumber = await generateOrderNumber();

    // Atomic hold stock for ordered variants before creating order (prevents race condition)
    const heldItems = [];
    for (const adj of stockAdjustments) {
      const expectedReserved = adj.variant.reservedStock || 0;
      const updatedProd = await Product.findOneAndUpdate(
        {
          _id: adj.product._id,
          variants: {
            $elemMatch: {
              sku: adj.variant.sku,
              reservedStock: expectedReserved,
              stock: { $gte: expectedReserved + adj.quantity }
            }
          }
        },
        { $inc: { 'variants.$.reservedStock': adj.quantity } },
        { new: true }
      );

      if (!updatedProd) {
        // Rollback previously held variants in this order
        for (const held of heldItems) {
          await Product.findOneAndUpdate(
            { _id: held.productId, 'variants.sku': held.sku },
            { $inc: { 'variants.$.reservedStock': -held.quantity } }
          );
        }
        return res.status(409).json({
          success: false,
          message: `Sản phẩm ${adj.product.name} (SKU: ${adj.variant.sku}) vừa thay đổi tồn kho, vui lòng thử đặt lại.`
        });
      }
      heldItems.push({ productId: adj.product._id, sku: adj.variant.sku, quantity: adj.quantity, previousStock: adj.variant.stock });
    }

    // Create Order document
    const order = await Order.create({
      orderNumber,
      user: req.user ? req.user._id : null,
      customerInfo,
      items: verifiedItems,
      subtotal: calculatedSubtotal,
      shippingFee,
      discountAmount,
      couponCode: appliedCoupon ? appliedCoupon.code : null,
      totalAmount,
      paymentMethod,
      paymentStatus: 'pending',
      orderStatus: 'pending',
      statusHistory: [{
        status: 'pending',
        note: 'Đơn hàng vừa được khởi tạo bởi khách hàng.',
        changedBy: customerInfo.fullName,
        changedAt: new Date()
      }],
      notes: notes || ''
    });

    // Record inventory hold logs
    if (heldItems.length > 0) {
      await InventoryLog.insertMany(
        heldItems.map(h => ({
          sku: h.sku,
          product: h.productId,
          action: 'order_hold',
          changeQty: -h.quantity,
          previousStock: h.previousStock,
          currentStock: h.previousStock,
          orderNumber,
          note: `Giữ chỗ ${h.quantity} sản phẩm cho đơn hàng ${orderNumber}`,
          createdBy: 'Hệ thống Đặt Hàng'
        }))
      );
    }

    // Increment coupon used count if applied
    if (appliedCoupon) {
      appliedCoupon.usedCount += 1;
      await appliedCoupon.save();
    }

    // Clear user or guest cart
    const userId = req.user ? req.user._id : null;
    if (userId) {
      await Cart.findOneAndUpdate({ user: userId }, { items: [] });
    } else if (guestSessionId) {
      await Cart.findOneAndUpdate({ guestSessionId }, { items: [] });
    }

    res.status(201).json({
      success: true,
      message: 'Đặt hàng thành công.',
      order
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Lấy danh sách đơn hàng của khách hàng đang đăng nhập
// @route   GET /api/orders/my-orders
// @access  Private
const getMyOrders = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const query = { user: req.user._id };

    if (status) query.orderStatus = status;

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Order.countDocuments(query);
    const orders = await Order.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success: true,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      orders
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Lấy chi tiết đơn hàng theo orderNumber hoặc ID
// @route   GET /api/orders/:idOrNumber
// @access  Public (Optional Auth with safety check)
const getOrderDetail = async (req, res, next) => {
  try {
    const { idOrNumber } = req.params;
    let order;

    if (idOrNumber.startsWith('#ORD-') || idOrNumber.startsWith('ORD-')) {
      const formatted = idOrNumber.startsWith('#') ? idOrNumber : `#${idOrNumber}`;
      order = await Order.findOne({ orderNumber: formatted });
    } else if (idOrNumber.match(/^[0-9a-fA-F]{24}$/)) {
      order = await Order.findById(idOrNumber);
    }

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy đơn hàng.'
      });
    }

    // Security check: If authenticated non-admin, verify order belongs to user
    if (req.user && req.user.role === 'customer' && order.user) {
      if (order.user.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: 'Bạn không có quyền xem thông tin đơn hàng này.'
        });
      }
    }

    res.json({
      success: true,
      order
    });
  } catch (error) {
    next(error);
  }
};

// @desc    [Admin] Lấy danh sách toàn bộ đơn hàng
// @route   GET /api/orders/admin/all
// @access  Private/Staff
const getAllOrdersAdmin = async (req, res, next) => {
  try {
    const { search, status, paymentStatus, page = 1, limit = 20 } = req.query;
    const query = {};

    if (status) query.orderStatus = status;
    if (paymentStatus) query.paymentStatus = paymentStatus;

    if (search) {
      query.$or = [
        { orderNumber: { $regex: search, $options: 'i' } },
        { 'customerInfo.fullName': { $regex: search, $options: 'i' } },
        { 'customerInfo.phone': { $regex: search, $options: 'i' } },
        { 'customerInfo.email': { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Order.countDocuments(query);
    const orders = await Order.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    // Summary counts for badges
    const statusCounts = {
      all: total,
      pending: await Order.countDocuments({ orderStatus: 'pending' }),
      packaging: await Order.countDocuments({ orderStatus: 'packaging' }),
      shipping: await Order.countDocuments({ orderStatus: 'shipping' }),
      completed: await Order.countDocuments({ orderStatus: 'completed' }),
      cancelled: await Order.countDocuments({ orderStatus: 'cancelled' })
    };

    res.json({
      success: true,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      statusCounts,
      orders
    });
  } catch (error) {
    next(error);
  }
};

// @desc    [Admin] Cập nhật trạng thái đơn hàng và xử lý tồn kho
// @route   PUT /api/orders/:id/status
// @access  Private/Staff
const updateOrderStatus = async (req, res, next) => {
  try {
    const { status, paymentStatus, note, carrierName, trackingNumber } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy đơn hàng.' });
    }

    const previousStatus = order.orderStatus;

    if (status && status !== previousStatus) {
      // Handle Inventory Logic transitions
      // If order moves to 'completed' or 'packaging' from 'pending':
      // Deduct from actual stock and release reservedStock
      if (['packaging', 'shipping', 'completed'].includes(status) && previousStatus === 'pending') {
        for (const item of order.items) {
          const product = await Product.findById(item.product);
          if (product) {
            const variant = product.variants.find(v => v.sku === item.sku);
            if (variant) {
              const prev = variant.stock;
              variant.stock = Math.max(0, variant.stock - item.quantity);
              variant.reservedStock = Math.max(0, (variant.reservedStock || 0) - item.quantity);
              product.totalSold = (product.totalSold || 0) + item.quantity;
              await product.save();

              await InventoryLog.create({
                sku: variant.sku,
                product: product._id,
                action: 'order_deduct',
                changeQty: -item.quantity,
                previousStock: prev,
                currentStock: variant.stock,
                orderNumber: order.orderNumber,
                note: `Xuất kho hoàn tất giao cho đơn hàng ${order.orderNumber}`,
                createdBy: req.user ? req.user.name : 'Atelier Admin'
              });
            }
          }
        }
      }

      // If order is cancelled, restore reservedStock or restore stock if already deducted
      if (status === 'cancelled' && previousStatus !== 'cancelled') {
        for (const item of order.items) {
          const product = await Product.findById(item.product);
          if (product) {
            const variant = product.variants.find(v => v.sku === item.sku);
            if (variant) {
              const prev = variant.stock;
              if (previousStatus === 'pending') {
                // Was only held
                variant.reservedStock = Math.max(0, (variant.reservedStock || 0) - item.quantity);
              } else {
                // Was already deducted, add back
                variant.stock += item.quantity;
                product.totalSold = Math.max(0, (product.totalSold || 0) - item.quantity);
              }
              await product.save();

              await InventoryLog.create({
                sku: variant.sku,
                product: product._id,
                action: 'order_cancel',
                changeQty: item.quantity,
                previousStock: prev,
                currentStock: variant.stock,
                orderNumber: order.orderNumber,
                note: `Hoàn tồn kho do hủy đơn hàng ${order.orderNumber}`,
                createdBy: req.user ? req.user.name : 'Atelier Admin'
              });
            }
          }
        }
      }

      order.orderStatus = status;
      order.statusHistory.push({
        status,
        note: note || `Trạng thái đơn hàng chuyển thành ${status}`,
        changedBy: req.user ? req.user.name : 'Atelier Staff',
        changedAt: new Date()
      });
    }

    if (paymentStatus) {
      order.paymentStatus = paymentStatus;
    }

    if (carrierName) order.carrier.name = carrierName;
    if (trackingNumber) order.carrier.trackingNumber = trackingNumber;

    await order.save();

    res.json({
      success: true,
      message: 'Cập nhật trạng thái đơn hàng thành công.',
      order
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Khách hàng tự hủy đơn hàng (khi còn ở trạng thái pending)
// @route   PUT /api/orders/:id/cancel
// @access  Private
const cancelMyOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy đơn hàng.' });
    }

    if (order.user && order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Bạn không có quyền thao tác trên đơn hàng này.' });
    }

    if (order.orderStatus !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Chỉ có thể hủy đơn hàng khi đơn còn ở trạng thái Chờ xác nhận.'
      });
    }

    // Release reserved stock
    for (const item of order.items) {
      const product = await Product.findById(item.product);
      if (product) {
        const variant = product.variants.find(v => v.sku === item.sku);
        if (variant) {
          variant.reservedStock = Math.max(0, (variant.reservedStock || 0) - item.quantity);
          await product.save();
        }
      }
    }

    order.orderStatus = 'cancelled';
    order.statusHistory.push({
      status: 'cancelled',
      note: 'Khách hàng yêu cầu hủy đơn.',
      changedBy: req.user.name,
      changedAt: new Date()
    });

    await order.save();

    res.json({
      success: true,
      message: 'Đã hủy đơn hàng thành công.',
      order
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrder,
  getMyOrders,
  getOrderDetail,
  getAllOrdersAdmin,
  updateOrderStatus,
  cancelMyOrder
};
