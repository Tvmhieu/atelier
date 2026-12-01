const mongoose = require('mongoose');

const returnItemSchema = new mongoose.Schema({
  sku: { type: String, required: true },
  productName: { type: String, required: true },
  quantity: { type: Number, required: true, min: 1 },
  reason: { type: String, required: true },
  images: [{ type: String }]
}, { _id: false });

const returnSchema = new mongoose.Schema({
  returnNumber: {
    type: String,
    required: true,
    unique: true
  },
  order: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  items: [returnItemSchema],
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'completed'],
    default: 'pending'
  },
  refundAmount: {
    type: Number,
    default: 0
  },
  resolutionNote: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

returnSchema.index({ user: 1 });

module.exports = mongoose.model('Return', returnSchema);
