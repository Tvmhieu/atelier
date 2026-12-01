const mongoose = require('mongoose');

const bannerSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  subtitle: {
    type: String,
    default: ''
  },
  badge: {
    type: String,
    default: 'BST MỚI'
  },
  ctaText: {
    type: String,
    default: 'KHÁM PHÁ NGAY'
  },
  ctaLink: {
    type: String,
    default: '/catalog'
  },
  imageUrl: {
    type: String,
    required: true
  },
  position: {
    type: String,
    enum: ['hero', 'mid', 'promo', 'lookbook'],
    default: 'hero'
  },
  order: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Banner', bannerSchema);
