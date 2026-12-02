const mongoose = require('mongoose');

const purchaseOrderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  sku: {
    type: String,
    required: true,
    uppercase: true,
    trim: true
  },
  productName: {
    type: String,
    required: true
  },
  colorName: {
    type: String,
    default: ''
  },
  size: {
    type: String,
    default: ''
  },
  quantity: {
    type: Number,
    required: true,
    min: [1, 'Số lượng nhập phải lớn hơn 0']
  },
  unitCost: {
    type: Number,
    required: true,
    min: [0, 'Giá vốn không thể âm']
  },
  subtotal: {
    type: Number,
    required: true
  }
}, { _id: false });

const purchaseOrderSchema = new mongoose.Schema({
  poNumber: {
    type: String,
    required: true,
    unique: true
  },
  supplierName: {
    type: String,
    required: [true, 'Tên nhà cung cấp là bắt buộc'],
    trim: true
  },
  supplierContact: {
    type: String,
    default: ''
  },
  items: {
    type: [purchaseOrderItemSchema],
    validate: [v => v.length > 0, 'Phiếu nhập phải có ít nhất 1 SKU']
  },
  totalCost: {
    type: Number,
    required: true,
    min: 0
  },
  expectedDeliveryDate: {
    type: Date,
    required: true
  },
  receivedAt: {
    type: Date,
    default: null
  },
  status: {
    type: String,
    enum: ['pending', 'ordered', 'received', 'cancelled'],
    default: 'pending'
  },
  sourceRecommendation: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ReplenishmentRecommendation',
    default: null
  },
  note: {
    type: String,
    default: ''
  },
  createdBy: {
    type: String,
    default: 'Atelier Admin'
  }
}, {
  timestamps: true
});

purchaseOrderSchema.index({ status: 1, createdAt: -1 });
purchaseOrderSchema.index({ 'items.sku': 1 });

module.exports = mongoose.model('PurchaseOrder', purchaseOrderSchema);
