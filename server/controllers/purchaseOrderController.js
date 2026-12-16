const PurchaseOrder = require('../models/PurchaseOrder');
const Product = require('../models/Product');
const InventoryLog = require('../models/InventoryLog');
const { generatePoNumber } = require('../utils/poHelper');

// @desc    [Admin] Lấy danh sách phiếu nhập hàng
// @route   GET /api/purchase-orders — Lấy danh sách phiếu nhập hàng
// @access  Nội bộ / Nhân viên
const getPurchaseOrders = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = status ? { status } : {};
    const orders = await PurchaseOrder.find(filter).sort({ createdAt: -1 }).lean();
    res.json({ success: true, purchaseOrders: orders });
  } catch (error) {
    next(error);
  }
};

// @desc    [Admin] Tạo phiếu nhập hàng thủ công
// @route   POST /api/purchase-orders — Tạo phiếu nhập hàng thủ công
// @access  Nội bộ / Nhân viên
const createPurchaseOrder = async (req, res, next) => {
  try {
    const { supplierName, supplierContact, items, expectedDeliveryDate, note } = req.body;
    if (!supplierName || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Vui lòng nhập tên nhà cung cấp và ít nhất 1 SKU.' });
    }

    const enrichedItems = [];
    let totalCost = 0;

    for (const item of items) {
      const sku = String(item.sku).toUpperCase();
      const product = await Product.findOne({ 'variants.sku': sku });
      if (!product) {
        return res.status(404).json({ success: false, message: `Không tìm thấy SKU ${sku}.` });
      }
      const variant = product.variants.find(v => v.sku.toUpperCase() === sku);
      const qty = Number(item.quantity);
      const unitCost = Number(item.unitCost ?? variant.costPrice ?? 0);
      const subtotal = qty * unitCost;
      totalCost += subtotal;

      enrichedItems.push({
        product: product._id,
        sku,
        productName: product.name,
        colorName: variant.colorName,
        size: variant.size,
        quantity: qty,
        unitCost,
        subtotal
      });
    }

    const poNumber = await generatePoNumber();

    const po = await PurchaseOrder.create({
      poNumber,
      supplierName,
      supplierContact: supplierContact || '',
      items: enrichedItems,
      totalCost,
      expectedDeliveryDate: expectedDeliveryDate ? new Date(expectedDeliveryDate) : new Date(Date.now() + 7 * 86400000),
      status: 'ordered',
      note: note || '',
      createdBy: req.user?.name || 'Atelier Admin'
    });

    res.status(201).json({ success: true, message: `Đã tạo phiếu nhập ${poNumber}`, purchaseOrder: po });
  } catch (error) {
    next(error);
  }
};

// @desc    [Admin] Cập nhật trạng thái phiếu nhập (khi 'received' sẽ tự động cộng tồn kho)
// @route   PATCH /api/purchase-orders/:id/status — Cập nhật trạng thái phiếu nhập
// @access  Nội bộ / Nhân viên
const updatePurchaseOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const po = await PurchaseOrder.findById(req.params.id);
    if (!po) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy phiếu nhập hàng.' });
    }

    if (po.status === 'received') {
      return res.status(400).json({ success: false, message: 'Phiếu nhập này đã được nhận kho trước đó.' });
    }

    if (status === 'received') {
      const logsToInsert = [];
      for (const item of po.items) {
        const product = await Product.findById(item.product);
        if (!product) continue;
        const variant = product.variants.find(v => v.sku.toUpperCase() === item.sku.toUpperCase());
        if (!variant) continue;

        const prevStock = variant.stock;
        variant.stock += item.quantity;
        if (item.unitCost > 0) variant.costPrice = item.unitCost;
        variant.lastRestockedAt = new Date();
        await product.save();

        logsToInsert.push({
          sku: item.sku,
          product: product._id,
          action: 'import',
          changeQty: item.quantity,
          previousStock: prevStock,
          currentStock: variant.stock,
          note: `Nhập kho theo phiếu ${po.poNumber} (${po.supplierName})`,
          createdBy: req.user?.name || 'Atelier Admin'
        });
      }
      if (logsToInsert.length > 0) {
        await InventoryLog.insertMany(logsToInsert);
      }
      po.receivedAt = new Date();
    }

    po.status = status;
    await po.save();

    res.json({
      success: true,
      message: status === 'received'
        ? `Đã xác nhận nhận hàng phiếu ${po.poNumber} và cập nhật tồn kho.`
        : `Đã cập nhật trạng thái phiếu ${po.poNumber}.`,
      purchaseOrder: po
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPurchaseOrders,
  createPurchaseOrder,
  updatePurchaseOrderStatus
};
