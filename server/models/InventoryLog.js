const mongoose = require('mongoose');

const inventoryLogSchema = new mongoose.Schema({
  sku: {
    type: String,
    required: true,
    uppercase: true,
    trim: true
  },
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  action: {
    type: String,
    enum: ['import', 'export', 'order_hold', 'order_deduct', 'order_cancel', 'adjust'],
    required: true
  },
  changeQty: {
    type: Number,
    required: true
  },
  previousStock: {
    type: Number,
    required: true
  },
  currentStock: {
    type: Number,
    required: true
  },
  orderNumber: {
    type: String,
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

inventoryLogSchema.index({ sku: 1, createdAt: -1 });

module.exports = mongoose.model('InventoryLog', inventoryLogSchema);
