const Product = require('../models/Product');
const InventoryLog = require('../models/InventoryLog');

/**
 * Trừ tồn kho thực tế và giải phóng reservedStock khi đơn chuyển sang đóng gói / giao hàng.
 */
async function deductOrderStock(order, actorName = 'Atelier System') {
  const logs = [];
  for (const item of order.items || []) {
    const product = await Product.findById(item.product);
    if (!product) continue;

    const variant = product.variants.find(v => v.sku === item.sku);
    if (!variant) continue;

    const prev = variant.stock;
    variant.stock = Math.max(0, variant.stock - item.quantity);
    variant.reservedStock = Math.max(0, (variant.reservedStock || 0) - item.quantity);
    product.totalSold = (product.totalSold || 0) + item.quantity;
    await product.save();

    logs.push({
      sku: variant.sku,
      product: product._id,
      action: 'order_deduct',
      changeQty: -item.quantity,
      previousStock: prev,
      currentStock: variant.stock,
      orderNumber: order.orderNumber,
      note: `Xuất kho chuẩn bị đóng gói cho đơn hàng ${order.orderNumber}`,
      createdBy: actorName
    });
  }

  if (logs.length > 0) {
    await InventoryLog.insertMany(logs);
  }
}

module.exports = { deductOrderStock };
