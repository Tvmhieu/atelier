const mongoose = require('mongoose');

const replenishmentRecommendationSchema = new mongoose.Schema({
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
  currentStock: {
    type: Number,
    required: true
  },
  reservedStock: {
    type: Number,
    default: 0
  },
  availableStock: {
    type: Number,
    required: true
  },
  incomingStock: {
    type: Number,
    default: 0
  },
  predicted30dDemand: {
    type: Number,
    default: 0
  },
  safetyStock: {
    type: Number,
    default: 5
  },
  reorderPoint: {
    type: Number,
    required: true
  },
  recommendedQuantity: {
    type: Number,
    required: true,
    min: 0
  },
  approvedQuantity: {
    type: Number,
    default: null
  },
  priority: {
    type: String,
    enum: ['critical', 'high', 'medium', 'low'],
    default: 'medium'
  },
  reason: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'ordered'],
    default: 'pending'
  },
  purchaseOrder: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'PurchaseOrder',
    default: null
  },
  runId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ForecastRun',
    default: null
  }
}, {
  timestamps: true
});

replenishmentRecommendationSchema.index({ status: 1, priority: 1, createdAt: -1 });
replenishmentRecommendationSchema.index({ sku: 1, createdAt: -1 });

module.exports = mongoose.model('ReplenishmentRecommendation', replenishmentRecommendationSchema);
