const PurchaseOrder = require('../models/PurchaseOrder');

/**
 * Sinh mã phiếu nhập hàng duy nhất theo năm (PO-YYYY-XXX),
 * dựa trên số thứ tự lớn nhất hiện có thay vì countDocuments() để tránh trùng khi có phiếu bị xóa.
 */
async function generatePoNumber() {
  const year = new Date().getFullYear();
  const latest = await PurchaseOrder.findOne({ poNumber: new RegExp(`^PO-${year}-`) })
    .sort({ createdAt: -1 })
    .select('poNumber')
    .lean();

  let nextSeq = 1;
  if (latest?.poNumber) {
    const parts = latest.poNumber.split('-');
    const num = parseInt(parts[2], 10);
    if (!Number.isNaN(num)) nextSeq = num + 1;
  }
  return `PO-${year}-${String(nextSeq).padStart(3, '0')}`;
}

module.exports = { generatePoNumber };
