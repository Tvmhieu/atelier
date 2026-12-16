const Cart = require('../models/Cart');
const Product = require('../models/Product');

// Hàm hỗ trợ tìm hoặc tạo giỏ hàng cho người dùng hoặc khách vãng lai
const getOrCreateCart = async (userId, guestSessionId) => {
  let cart;
  if (userId) {
    cart = await Cart.findOne({ user: userId });
    if (!cart) {
      cart = await Cart.create({ user: userId, items: [] });
    }
  } else if (guestSessionId) {
    cart = await Cart.findOne({ guestSessionId });
    if (!cart) {
      cart = await Cart.create({ guestSessionId, items: [] });
    }
  }
  return cart;
};

// @desc    Lấy giỏ hàng hiện tại
// @route   GET /api/cart — Lấy giỏ hàng hiện tại
// @access  Công khai (tùy chọn đăng nhập)
const getCart = async (req, res, next) => {
  try {
    const userId = req.user ? req.user._id : null;
    const guestSessionId = req.headers['x-guest-session-id'] || req.query.guestSessionId;

    if (!userId && !guestSessionId) {
      return res.json({
        success: true,
        cart: { items: [], subtotal: 0, totalItems: 0 }
      });
    }

    let cart = await Cart.findOne(userId ? { user: userId } : { guestSessionId })
      .populate({
        path: 'items.product',
        select: 'name slug price originalPrice images brand variants isActive'
      });

    if (!cart) {
      return res.json({
        success: true,
        cart: { items: [], subtotal: 0, totalItems: 0 }
      });
    }

    // Cập nhật lại tồn kho và giá hiện tại từ sản phẩm
    let subtotal = 0;
    let totalItems = 0;
    const validItems = [];

    for (const item of cart.items) {
      if (item.product && item.product.isActive) {
        const variant = item.product.variants.find(v => v.sku === item.sku);
        const currentPrice = variant ? variant.price : item.product.price;
        const availableStock = variant ? Math.max(0, variant.stock - (variant.reservedStock || 0)) : 0;

        validItems.push({
          _id: item._id,
          product: item.product,
          sku: item.sku,
          colorName: item.colorName,
          size: item.size,
          quantity: Math.min(item.quantity, Math.max(1, availableStock)),
          unitPrice: currentPrice,
          availableStock,
          subtotal: currentPrice * item.quantity
        });

        subtotal += currentPrice * item.quantity;
        totalItems += item.quantity;
      }
    }

    res.json({
      success: true,
      cart: {
        _id: cart._id,
        items: validItems,
        subtotal,
        totalItems
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Thêm sản phẩm vào giỏ hàng
// @route   POST /api/cart/add — Thêm sản phẩm vào giỏ hàng
// @access  Công khai (tùy chọn đăng nhập)
const addToCart = async (req, res, next) => {
  try {
    const { productId, sku, colorName, size, quantity = 1 } = req.body;
    const userId = req.user ? req.user._id : null;
    const guestSessionId = req.headers['x-guest-session-id'] || req.body.guestSessionId;

    if (!productId || !sku) {
      return res.status(400).json({
        success: false,
        message: 'Thiếu thông tin sản phẩm hoặc mã SKU.'
      });
    }

    const product = await Product.findById(productId);
    if (!product || !product.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Sản phẩm không tồn tại hoặc đã ngừng kinh doanh.'
      });
    }

    const variant = product.variants.find(v => v.sku === sku);
    if (!variant) {
      return res.status(404).json({
        success: false,
        message: `Biến thể SKU ${sku} không tồn tại.`
      });
    }

    const availableStock = Math.max(0, variant.stock - (variant.reservedStock || 0));
    if (availableStock <= 0) {
      return res.status(400).json({
        success: false,
        message: `Sản phẩm ${product.name} (Phối màu: ${colorName}, Size: ${size}) hiện đã hết hàng.`
      });
    }

    let cart = await getOrCreateCart(userId, guestSessionId);
    if (!cart) {
      return res.status(400).json({
        success: false,
        message: 'Không thể khởi tạo phiên giỏ hàng.'
      });
    }

    // Kiểm tra biến thể đã có trong giỏ hàng chưa
    const existingIndex = cart.items.findIndex(item => item.sku === sku);
    if (existingIndex > -1) {
      const newQty = cart.items[existingIndex].quantity + Number(quantity);
      if (newQty > availableStock) {
        return res.status(400).json({
          success: false,
          message: `Chỉ còn ${availableStock} sản phẩm có sẵn trong kho. Bạn đã có ${cart.items[existingIndex].quantity} sản phẩm trong giỏ.`
        });
      }
      cart.items[existingIndex].quantity = newQty;
      cart.items[existingIndex].priceAtAdded = variant.price;
    } else {
      if (Number(quantity) > availableStock) {
        return res.status(400).json({
          success: false,
          message: `Chỉ còn ${availableStock} sản phẩm có sẵn trong kho.`
        });
      }
      cart.items.push({
        product: product._id,
        sku: variant.sku,
        colorName: colorName || variant.colorName,
        size: size || variant.size,
        quantity: Number(quantity),
        priceAtAdded: variant.price
      });
    }

    await cart.save();

    res.json({
      success: true,
      message: 'Đã thêm sản phẩm vào giỏ hàng Atelier.',
      cart
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cập nhật số lượng sản phẩm trong giỏ hàng
// @route   PUT /api/cart/update — Cập nhật số lượng sản phẩm trong giỏ
// @access  Công khai (tùy chọn đăng nhập)
const updateCartItem = async (req, res, next) => {
  try {
    const { sku, quantity } = req.body;
    const userId = req.user ? req.user._id : null;
    const guestSessionId = req.headers['x-guest-session-id'] || req.body.guestSessionId;

    if (!sku || quantity === undefined) {
      return res.status(400).json({ success: false, message: 'Thiếu mã SKU hoặc số lượng.' });
    }

    const cart = await Cart.findOne(userId ? { user: userId } : { guestSessionId });
    if (!cart) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy giỏ hàng.' });
    }

    const itemIndex = cart.items.findIndex(item => item.sku === sku);
    if (itemIndex === -1) {
      return res.status(404).json({ success: false, message: 'Sản phẩm không có trong giỏ hàng.' });
    }

    if (quantity <= 0) {
      cart.items.splice(itemIndex, 1);
    } else {
      // Kiểm tra tồn kho
      const product = await Product.findById(cart.items[itemIndex].product);
      if (product) {
        const variant = product.variants.find(v => v.sku === sku);
        if (variant) {
          const available = Math.max(0, variant.stock - (variant.reservedStock || 0));
          if (quantity > available) {
            return res.status(400).json({
              success: false,
              message: `Số lượng yêu cầu vượt quá tồn kho khả dụng (${available} chiếc).`
            });
          }
        }
      }
      cart.items[itemIndex].quantity = quantity;
    }

    await cart.save();

    res.json({
      success: true,
      message: 'Cập nhật giỏ hàng thành công.',
      cart
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Xóa sản phẩm khỏi giỏ hàng
// @route   DELETE /api/cart/item/:sku — Xóa sản phẩm khỏi giỏ hàng
// @access  Công khai (tùy chọn đăng nhập)
const removeCartItem = async (req, res, next) => {
  try {
    const { sku } = req.params;
    const userId = req.user ? req.user._id : null;
    const guestSessionId = req.headers['x-guest-session-id'] || req.query.guestSessionId;

    const cart = await Cart.findOne(userId ? { user: userId } : { guestSessionId });
    if (!cart) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy giỏ hàng.' });
    }

    cart.items = cart.items.filter(item => item.sku !== sku);
    await cart.save();

    res.json({
      success: true,
      message: 'Đã xóa sản phẩm khỏi giỏ hàng.',
      cart
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Xóa toàn bộ giỏ hàng
// @route   DELETE /api/cart/clear — Xóa toàn bộ giỏ hàng
// @access  Công khai (tùy chọn đăng nhập)
const clearCart = async (req, res, next) => {
  try {
    const userId = req.user ? req.user._id : null;
    const guestSessionId = req.headers['x-guest-session-id'] || req.query.guestSessionId;

    const cart = await Cart.findOne(userId ? { user: userId } : { guestSessionId });
    if (cart) {
      cart.items = [];
      await cart.save();
    }

    res.json({
      success: true,
      message: 'Đã làm sạch giỏ hàng.'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart
};
