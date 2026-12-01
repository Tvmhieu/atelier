const Product = require('../models/Product');
const InventoryLog = require('../models/InventoryLog');

// @desc    [Admin] Lấy ma trận tồn kho SKU tổng
// @route   GET /api/inventory/matrix
// @access  Private/Staff
const getInventoryMatrix = async (req, res, next) => {
  try {
    const { search, category, status, page = 1, limit = 20 } = req.query;

    const query = { isActive: true };
    if (category) query.category = category;

    const products = await Product.find(query)
      .populate('category', 'name slug')
      .sort({ createdAt: -1 });

    // Flatten into SKU matrix
    let skuList = [];
    for (const product of products) {
      for (const variant of product.variants) {
        const availableStock = Math.max(0, variant.stock - (variant.reservedStock || 0));
        let stockStatus = 'in_stock';
        if (availableStock === 0) stockStatus = 'out_of_stock';
        else if (availableStock <= 5) stockStatus = 'low_stock';

        skuList.push({
          productId: product._id,
          productName: product.name,
          productSlug: product.slug,
          categoryName: product.category ? product.category.name : 'Khác',
          collectionName: product.collectionName,
          sku: variant.sku,
          barcode: variant.barcode,
          colorName: variant.colorName,
          colorHex: variant.colorHex,
          size: variant.size,
          costPrice: variant.costPrice,
          price: variant.price,
          stock: variant.stock,
          reservedStock: variant.reservedStock || 0,
          availableStock,
          stockStatus,
          image: variant.image || (product.images[0] ? product.images[0].url : '')
        });
      }
    }

    // Filter by search or stockStatus
    if (search) {
      const s = search.toLowerCase();
      skuList = skuList.filter(item =>
        item.sku.toLowerCase().includes(s) ||
        item.productName.toLowerCase().includes(s) ||
        (item.barcode && item.barcode.includes(s))
      );
    }

    if (status === 'low_stock') {
      skuList = skuList.filter(item => item.stockStatus === 'low_stock');
    } else if (status === 'out_of_stock') {
      skuList = skuList.filter(item => item.stockStatus === 'out_of_stock');
    } else if (status === 'in_stock') {
      skuList = skuList.filter(item => item.stockStatus === 'in_stock');
    }

    const total = skuList.length;
    const startIndex = (Number(page) - 1) * Number(limit);
    const paginatedList = skuList.slice(startIndex, startIndex + Number(limit));

    // Summary stats
    const totalSKUs = skuList.length;
    const lowStockCount = skuList.filter(i => i.stockStatus === 'low_stock').length;
    const outOfStockCount = skuList.filter(i => i.stockStatus === 'out_of_stock').length;
    const totalPhysicalUnits = skuList.reduce((sum, i) => sum + i.stock, 0);

    res.json({
      success: true,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      stats: {
        totalSKUs,
        lowStockCount,
        outOfStockCount,
        totalPhysicalUnits
      },
      items: paginatedList
    });
  } catch (error) {
    next(error);
  }
};

// @desc    [Admin] Điều chỉnh hoặc nhập xuất kho cho SKU
// @route   POST /api/inventory/adjust
// @access  Private/Staff
const adjustStock = async (req, res, next) => {
  try {
    const { sku, action = 'adjust', changeQty, newStock, note } = req.body;

    if (!sku) {
      return res.status(400).json({ success: false, message: 'Mã SKU là bắt buộc.' });
    }

    const product = await Product.findOne({ 'variants.sku': sku });
    if (!product) {
      return res.status(404).json({ success: false, message: `Không tìm thấy sản phẩm có SKU ${sku}.` });
    }

    const variant = product.variants.find(v => v.sku === sku);
    const previousStock = variant.stock;
    let finalStock = previousStock;

    if (newStock !== undefined) {
      finalStock = Math.max(0, Number(newStock));
    } else if (changeQty !== undefined) {
      finalStock = Math.max(0, previousStock + Number(changeQty));
    }

    variant.stock = finalStock;
    await product.save();

    const actualChange = finalStock - previousStock;

    // Log the transaction
    const log = await InventoryLog.create({
      sku,
      product: product._id,
      action: action === 'import' ? 'import' : (action === 'export' ? 'export' : 'adjust'),
      changeQty: actualChange,
      previousStock,
      currentStock: finalStock,
      note: note || `Điều chỉnh kho thủ công bởi ${req.user ? req.user.name : 'Admin'}`,
      createdBy: req.user ? req.user.name : 'Atelier Admin'
    });

    res.json({
      success: true,
      message: `Cập nhật tồn kho SKU ${sku} thành công: ${previousStock} -> ${finalStock}`,
      sku,
      previousStock,
      currentStock: finalStock,
      log
    });
  } catch (error) {
    next(error);
  }
};

// @desc    [Admin] Lấy lịch sử biến động tồn kho
// @route   GET /api/inventory/logs
// @access  Private/Staff
const getInventoryLogs = async (req, res, next) => {
  try {
    const { sku, action, page = 1, limit = 20 } = req.query;
    const query = {};

    if (sku) query.sku = { $regex: sku, $options: 'i' };
    if (action) query.action = action;

    const skip = (Number(page) - 1) * Number(limit);
    const total = await InventoryLog.countDocuments(query);
    const logs = await InventoryLog.find(query)
      .populate('product', 'name slug')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success: true,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      logs
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getInventoryMatrix,
  adjustStock,
  getInventoryLogs
};
