const mongoose = require('mongoose');

const variantSchema = new mongoose.Schema({
  sku: {
    type: String,
    required: [true, 'Mã SKU con là bắt buộc'],
    uppercase: true,
    trim: true
  },
  barcode: {
    type: String,
    default: ''
  },
  colorName: {
    type: String,
    required: true,
    trim: true
  },
  colorHex: {
    type: String,
    default: '#111111'
  },
  size: {
    type: String,
    required: true,
    enum: ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'FreeSize'],
    default: 'M'
  },
  costPrice: {
    type: Number,
    default: 0
  },
  price: {
    type: Number,
    required: [true, 'Giá bán của biến thể là bắt buộc']
  },
  originalPrice: {
    type: Number,
    default: 0
  },
  stock: {
    type: Number,
    required: true,
    default: 0,
    min: [0, 'Tồn kho không thể âm']
  },
  reservedStock: {
    type: Number,
    default: 0,
    min: [0, 'Tồn kho giữ chỗ không thể âm']
  },
  safetyStock: {
    type: Number,
    default: 5,
    min: [0, 'Tồn kho an toàn không thể âm']
  },
  reorderPoint: {
    type: Number,
    default: 10,
    min: [0, 'Điểm tái nhập không thể âm']
  },
  reorderQuantity: {
    type: Number,
    default: 20,
    min: [0, 'Số lượng nhập mặc định không thể âm']
  },
  leadTimeDays: {
    type: Number,
    default: 7,
    min: [1, 'Thời gian nhập hàng tối thiểu 1 ngày']
  },
  lastRestockedAt: {
    type: Date,
    default: Date.now
  },
  image: {
    type: String,
    default: ''
  }
}, { _id: true });

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Tên sản phẩm là bắt buộc'],
    trim: true
  },
  slug: {
    type: String,
    required: [true, 'Slug sản phẩm là bắt buộc'],
    unique: true,
    lowercase: true,
    trim: true
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: [true, 'Danh mục sản phẩm là bắt buộc']
  },
  brand: {
    type: String,
    default: 'Atelier Couture'
  },
  collectionName: {
    type: String,
    default: 'BST Thu Đông 2024'
  },
  gender: {
    type: String,
    enum: ['unisex', 'men', 'women'],
    default: 'women'
  },
  shortDescription: {
    type: String,
    default: ''
  },
  description: {
    type: String,
    default: ''
  },
  details: {
    material: { type: String, default: 'Len dệt cao cấp, lót lụa tơ tằm' },
    fit: { type: String, default: 'May đo phom chuẩn Regular Fit' },
    care: { type: String, default: 'Giặt khô chuyên dụng, ủi hơi nước nhiệt độ thấp' },
    origin: { type: String, default: 'Thủ công Atelier Workshop' }
  },
  price: {
    type: Number,
    required: [true, 'Giá niêm yết sản phẩm là bắt buộc']
  },
  originalPrice: {
    type: Number,
    default: 0
  },
  images: [{
    url: { type: String, required: true },
    alt: { type: String, default: '' },
    isPrimary: { type: Boolean, default: false }
  }],
  variants: [variantSchema],
  tags: [{
    type: String,
    trim: true
  }],
  isFeatured: {
    type: Boolean,
    default: false
  },
  isNewArrival: {
    type: Boolean,
    default: false
  },
  isBestSeller: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  rating: {
    type: Number,
    default: 5.0,
    min: 0,
    max: 5
  },
  reviewCount: {
    type: Number,
    default: 0
  },
  totalSold: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

productSchema.index({ name: 'text', brand: 'text', tags: 'text', description: 'text' });
productSchema.index({ 'variants.sku': 1 });

module.exports = mongoose.model('Product', productSchema);
