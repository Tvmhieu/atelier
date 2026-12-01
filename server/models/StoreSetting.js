const mongoose = require('mongoose');

const storeBranchSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  address: {
    type: String,
    required: true,
    trim: true
  },
  city: {
    type: String,
    default: 'TP. Hồ Chí Minh'
  },
  phone: {
    type: String,
    required: true,
    trim: true
  },
  openingHours: {
    type: String,
    default: '09:30 - 21:30 (Mở cửa tất cả các ngày trong tuần)'
  },
  isMain: {
    type: Boolean,
    default: false
  },
  mapUrl: {
    type: String,
    default: ''
  }
});

const storeSettingSchema = new mongoose.Schema(
  {
    storeName: {
      type: String,
      default: 'ATELIER • Haute Couture Fashion'
    },
    hotline: {
      type: String,
      default: '1900 8888 - 0901 234 567'
    },
    email: {
      type: String,
      default: 'contact@atelier.vn'
    },
    workingHours: {
      type: String,
      default: '09:30 - 21:30 hàng ngày'
    },
    branches: [storeBranchSchema],
    socialLinks: {
      facebook: { type: String, default: 'https://facebook.com/atelier' },
      instagram: { type: String, default: 'https://instagram.com/atelier' },
      tiktok: { type: String, default: 'https://tiktok.com/@atelier' },
      zalo: { type: String, default: 'https://zalo.me/atelier' }
    },
    footerNote: {
      type: String,
      default: 'Nhà may đo cao cấp phong cách Parisian Haute Modern. Kiến tạo dấu ấn phong cách cá nhân độc bản.'
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('StoreSetting', storeSettingSchema);
