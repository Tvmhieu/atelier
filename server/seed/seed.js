require('dotenv').config();
const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);
const mongoose = require('mongoose');
const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Coupon = require('../models/Coupon');
const Banner = require('../models/Banner');
const InventoryLog = require('../models/InventoryLog');
const Review = require('../models/Review');
const PurchaseOrder = require('../models/PurchaseOrder');
const DemandForecast = require('../models/DemandForecast');
const ReplenishmentRecommendation = require('../models/ReplenishmentRecommendation');
const ForecastRun = require('../models/ForecastRun');

const seedData = async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('❌ MONGODB_URI chưa được cấu hình. Không thể chạy seed data.');
    process.exit(1);
  }

  try {
    await mongoose.connect(uri);
    console.log('✅ Đã kết nối MongoDB. Đang xóa dữ liệu cũ...');

    await Promise.all([
      User.deleteMany(),
      Category.deleteMany(),
      Product.deleteMany(),
      Order.deleteMany(),
      Coupon.deleteMany(),
      Banner.deleteMany(),
      InventoryLog.deleteMany(),
      Review.deleteMany(),
      PurchaseOrder.deleteMany(),
      DemandForecast.deleteMany(),
      ReplenishmentRecommendation.deleteMany(),
      ForecastRun.deleteMany()
    ]);

    console.log('🌱 Đang tạo tài khoản quản trị và khách hàng mẫu...');
    const adminUser = await User.create({
      name: 'Atelier Administrator',
      email: 'admin@atelier.vn',
      password: 'admin123456',
      phone: '0901234567',
      role: 'admin',
      avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC7tbHjlC_j3F9BsofIEI2pN-QIdumt0XMAyW4NQteY-rOUfn9_IQaa60591M_OwjJ-8iVt6YL8p6CVFEuIjYlffpvD0ctVPvm80TroGLJXMjfUVbPyCReh7VsX-UeC8sW39UqoxvR80-uEzPLkxgK5-h4T77MsFc1Ockskw64heGc69sGg7Ejszdj6oPkE0Y-HY3lSGT-1v9T9OfvVYry-dOiHeII7Jhq85ooyRh7IShmNkj5A0sgy'
    });

    const staffUser = await User.create({
      name: 'Nguyễn Văn Quản Lý Kho',
      email: 'staff@atelier.vn',
      password: 'staff123456',
      phone: '0909888777',
      role: 'staff'
    });

    const customerLinh = await User.create({
      name: 'Trần Khánh Linh',
      email: 'linh.tran@gmail.com',
      password: 'customer123456',
      phone: '0912345678',
      role: 'customer',
      addresses: [{
        fullName: 'Trần Khánh Linh',
        phone: '0912345678',
        street: '88 Đồng Khởi, Phường Bến Nghé',
        ward: 'Phường Bến Nghé',
        district: 'Quận 1',
        city: 'TP. Hồ Chí Minh',
        isDefault: true
      }]
    });

    const customerQuang = await User.create({
      name: 'Nguyễn Đăng Quang',
      email: 'quang.nguyen@gmail.com',
      password: 'customer123456',
      phone: '0987654321',
      role: 'customer',
      addresses: [{
        fullName: 'Nguyễn Đăng Quang',
        phone: '0987654321',
        street: '15 Quán Thánh',
        ward: 'Phường Quán Thánh',
        district: 'Quận Ba Đình',
        city: 'Hà Nội',
        isDefault: true
      }]
    });

    console.log('🌱 Đang tạo danh mục may đo thời trang...');
    const catBlazer = await Category.create({
      name: 'Áo Khoác & Blazer Cao Cấp',
      slug: 'ao-khoac-blazer',
      description: 'Cắt may thủ công phom dáng Haute Couture chuẩn phong cách Parisian Atelier.',
      image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=800',
      order: 1
    });

    const catDress = await Category.create({
      name: 'Váy & Đầm Lụa Tơ Tằm',
      slug: 'vay-dam-lua',
      description: 'Lụa Mulberry óng ả với các đường rủ bất đối xứng mềm mại.',
      image: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?q=80&w=800',
      order: 2
    });

    const catTrouser = await Category.create({
      name: 'Quần May Đo & Trousers',
      slug: 'quan-may-do',
      description: 'Kỹ thuật xếp ly sắc nét trên chất liệu lanh Ý và len mỏng cao cấp.',
      image: 'https://images.unsplash.com/photo-1584370848010-d7fe6bc767ec?q=80&w=800',
      order: 3
    });

    const catShirt = await Category.create({
      name: 'Áo Sơ Mi Poplin Ý',
      slug: 'ao-so-mi',
      description: 'Sợi bông dài Ai Cập dệt poplin bền màu, thoáng khí tuyệt đối.',
      image: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?q=80&w=800',
      order: 4
    });

    const catAccessories = await Category.create({
      name: 'Phụ Kiện Da & Khóa Đồng',
      slug: 'phu-kien-da',
      description: 'Da thuộc thảo mộc Tuscany kết hợp hợp kim đồng thau thủ công.',
      image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?q=80&w=800',
      order: 5
    });

    console.log('🌱 Đang tạo danh sách sản phẩm và biến thể SKU...');
    const productBlazer = await Product.create({
      name: 'Áo Blazer Lãnh Phong Tuxedo',
      slug: 'ao-blazer-lanh-phong-tuxedo',
      category: catBlazer._id,
      brand: 'Atelier Couture',
      collectionName: 'BST Thu Đông 2024',
      gender: 'women',
      shortDescription: 'Áo Blazer phom tuxedo đúp ngực với ve nhung satin sang trọng.',
      description: 'Mẫu áo Tuxedo Blazer mang hơi thở Haute Couture hiện đại, được may từ sợi len pha cashmere 120s nhập khẩu từ Ý. Thiết kế đúp ngực hai hàng cúc sừng tự nhiên, đệm vai cấu trúc nhẹ nhàng tạo nên vẻ ngoài quyền lực nhưng vẫn giữ nét thanh lịch bay bổng.',
      details: {
        material: '90% Virgin Wool, 10% Cashmere Ý, lót lụa Cupro 100%',
        fit: 'Structured Tailored Fit, ve xếch satin',
        care: 'Chỉ giặt khô chuyên dụng, tránh phơi trực tiếp ánh nắng gắt',
        origin: 'May đo thủ công tại Atelier Workshop Sài Gòn'
      },
      price: 3850000,
      originalPrice: 4500000,
      images: [
        {
          url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDehF3QUAzGzgPrXsLYEpyJCo05T9L_15PT792ud_nzQW8BMD0qOCN_cOhs0kr-nouSp5EDx1DsPqP0pk9e5nHfJ2dHOzuW81oC3pbnx0w0T9eSRIqMMg195TtmADih6zJIFsi2eDRw3Mbchrzm9yByC6Bb0KQXE4MtDYOwR0qnq9HcAchtW0Ix1zzoEbUz0BT59k7jqBSQ9XYCbeieC28T4ciU-AbXJPqixrn2msJ82PHtm417jGla',
          alt: 'Áo Blazer Lãnh Phong Tuxedo màu đen',
          isPrimary: true
        },
        {
          url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBuZx-IRi3gDb95fS0IRzJ0qII2PmKSlTCV59fNwc1TqHp5f4L32sl4u4JorliHt2dXFiAhMmN0SY6HDxz-VXZGg8LHkx5dOcwRea8LshgxYndKCE4vSQfecB1bfq3tIwDd-tMtyx9-xTNQyo9bEszRwXe4TF8beykMYbcxDCE_N_kqXhcnat4ROJS5s-Qy5sUmbeufY4e6uIBWBqVFGI7P1OG6dpUBs8KXjKHirTir-3y0r6GOPLX_',
          alt: 'Áo Blazer Lãnh Phong Tuxedo góc nghiêng'
        },
        {
          url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBhGlJ9c2z-a1Y8IDrkbLFGPBTc8GlY0PcUcEq0uYqJ_xGGy-suiIzdURPi429T8Hydv2l8yr0A0mwiJj9OCM-A_whOv0Ai7_lm8N3qbqNbgjMR4TETnifYzmbCPYErQXU5HihErDYYPea5MoZbbEhOreNAohgWtND997yd5nColjDjtgKF5DwPKZH-g2MNdug5NdmZCOHAzs65YVzjQekXWINxqUwGvHLQ5sjMjr3kawhvLOenw-uh',
          alt: 'Áo Blazer màu Cát Sa Mạc'
        }
      ],
      variants: [
        {
          sku: 'BLZ-BLK-S',
          barcode: '8934002911',
          colorName: 'Đen Obsidian',
          colorHex: '#111111',
          size: 'S',
          costPrice: 1620000,
          price: 3850000,
          originalPrice: 4500000,
          stock: 45,
          reservedStock: 3,
          image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDehF3QUAzGzgPrXsLYEpyJCo05T9L_15PT792ud_nzQW8BMD0qOCN_cOhs0kr-nouSp5EDx1DsPqP0pk9e5nHfJ2dHOzuW81oC3pbnx0w0T9eSRIqMMg195TtmADih6zJIFsi2eDRw3Mbchrzm9yByC6Bb0KQXE4MtDYOwR0qnq9HcAchtW0Ix1zzoEbUz0BT59k7jqBSQ9XYCbeieC28T4ciU-AbXJPqixrn2msJ82PHtm417jGla'
        },
        {
          sku: 'BLZ-BLK-M',
          barcode: '8934002912',
          colorName: 'Đen Obsidian',
          colorHex: '#111111',
          size: 'M',
          costPrice: 1620000,
          price: 3850000,
          originalPrice: 4500000,
          stock: 3,
          reservedStock: 1,
          image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBuZx-IRi3gDb95fS0IRzJ0qII2PmKSlTCV59fNwc1TqHp5f4L32sl4u4JorliHt2dXFiAhMmN0SY6HDxz-VXZGg8LHkx5dOcwRea8LshgxYndKCE4vSQfecB1bfq3tIwDd-tMtyx9-xTNQyo9bEszRwXe4TF8beykMYbcxDCE_N_kqXhcnat4ROJS5s-Qy5sUmbeufY4e6uIBWBqVFGI7P1OG6dpUBs8KXjKHirTir-3y0r6GOPLX_'
        },
        {
          sku: 'BLZ-SND-M',
          barcode: '8934002934',
          colorName: 'Cát Sa Mạc',
          colorHex: '#D5C7B4',
          size: 'M',
          costPrice: 1850000,
          price: 4200000,
          originalPrice: 4800000,
          stock: 0,
          reservedStock: 0,
          image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBhGlJ9c2z-a1Y8IDrkbLFGPBTc8GlY0PcUcEq0uYqJ_xGGy-suiIzdURPi429T8Hydv2l8yr0A0mwiJj9OCM-A_whOv0Ai7_lm8N3qbqNbgjMR4TETnifYzmbCPYErQXU5HihErDYYPea5MoZbbEhOreNAohgWtND997yd5nColjDjtgKF5DwPKZH-g2MNdug5NdmZCOHAzs65YVzjQekXWINxqUwGvHLQ5sjMjr3kawhvLOenw-uh'
        }
      ],
      tags: ['blazer', 'tuxedo', 'autumn', 'luxury', 'wool'],
      isFeatured: true,
      isNewArrival: true,
      isBestSeller: true,
      rating: 4.9,
      reviewCount: 38,
      totalSold: 68
    });

    const productTrouser = await Product.create({
      name: 'Quần Xếp Ly Lụa Ivory Pleat',
      slug: 'quan-xep-ly-lua-ivory-pleat',
      category: catTrouser._id,
      brand: 'Atelier Couture',
      collectionName: 'BST Signature',
      gender: 'women',
      shortDescription: 'Quần ống suông cạp cao xếp đôi ly thanh thoát.',
      description: 'Chất vải lanh pha tơ lụa cao cấp tạo độ rủ mềm mại tự nhiên theo từng bước chuyển động. Thiết kế cạp cao ôm eo nhẹ nhàng, ống suông rộng tôn dáng triệt để.',
      details: {
        material: '65% Tơ lụa dệt mờ, 35% Linen Pháp',
        fit: 'Wide-leg High-waist, khóa ẩn sườn',
        care: 'Giặt hấp nhẹ, ủi mặt trái ở nhiệt độ thấp',
        origin: 'Atelier Tailoring Studio'
      },
      price: 2450000,
      originalPrice: 2800000,
      images: [
        {
          url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB7KOGCtol3SI6TYpSO9K0U1io76gBVzZ_gIOvUWIk2GpWasay8rDWqFHyVekq0y0FeRy2HQ4xD8PXpHCKxJ1bZiK2axwhNsAcHVpB_AUt2DGBr5iu_oq0Qp9bG9x0ScNeZYP1pvuo9g4yIvUw3MISMciEbXyI4HRjkte9E31pJwPgqDxf56tSr1fXZiQVVzRGI96Mj1TmUaS69xBEvQWkoa13OTrJ_eRj4liY0UgTH48cQtkTNVz6Z',
          alt: 'Quần Xếp Ly Lụa Ivory',
          isPrimary: true
        }
      ],
      variants: [
        {
          sku: 'PNT-WHT-L',
          barcode: '8934003008',
          colorName: 'Trắng Ngà Ivory',
          colorHex: '#F5F2EB',
          size: 'L',
          costPrice: 980000,
          price: 2450000,
          originalPrice: 2800000,
          stock: 19,
          reservedStock: 2,
          image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB7KOGCtol3SI6TYpSO9K0U1io76gBVzZ_gIOvUWIk2GpWasay8rDWqFHyVekq0y0FeRy2HQ4xD8PXpHCKxJ1bZiK2axwhNsAcHVpB_AUt2DGBr5iu_oq0Qp9bG9x0ScNeZYP1pvuo9g4yIvUw3MISMciEbXyI4HRjkte9E31pJwPgqDxf56tSr1fXZiQVVzRGI96Mj1TmUaS69xBEvQWkoa13OTrJ_eRj4liY0UgTH48cQtkTNVz6Z'
        },
        {
          sku: 'PNT-WHT-M',
          barcode: '8934003007',
          colorName: 'Trắng Ngà Ivory',
          colorHex: '#F5F2EB',
          size: 'M',
          costPrice: 980000,
          price: 2450000,
          originalPrice: 2800000,
          stock: 24,
          reservedStock: 0
        }
      ],
      tags: ['trouser', 'ivory', 'silk', 'signature'],
      isFeatured: true,
      isNewArrival: false,
      isBestSeller: true,
      rating: 4.8,
      reviewCount: 26,
      totalSold: 42
    });

    const productDress = await Product.create({
      name: 'Đầm Lụa Midi Champagne Vesper',
      slug: 'dam-lua-midi-champagne-vesper',
      category: catDress._id,
      brand: 'Atelier Couture',
      collectionName: 'BST Thu Đông 2024',
      gender: 'women',
      shortDescription: 'Đầm hai dây lụa tơ tằm dệt chéo dáng bias cut quyến rũ.',
      description: 'Cắt may theo kỹ thuật bias cut kinh điển tôn trọn đường cong cơ thể mà không tạo cảm giác gò bó. Tông vàng champagne kiêu sa bắt sáng lộng lẫy dưới ánh đèn dạ tiệc.',
      details: {
        material: '100% Lụa Tơ Tằm Bảo Lộc 19mm',
        fit: 'Bias Cut Slip Dress, dây vai điều chỉnh tinh tế',
        care: 'Giặt tay nhẹ nhàng với sữa tắm hoặc dầu gội thảo mộc',
        origin: 'Atelier Studio'
      },
      price: 3200000,
      originalPrice: 3600000,
      images: [
        {
          url: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=800',
          alt: 'Đầm Lụa Midi Champagne Vesper',
          isPrimary: true
        }
      ],
      variants: [
        {
          sku: 'DRS-GLD-S',
          barcode: '8934004101',
          colorName: 'Vàng Champagne',
          colorHex: '#C5A880',
          size: 'S',
          costPrice: 1350000,
          price: 3200000,
          originalPrice: 3600000,
          stock: 18,
          reservedStock: 1
        },
        {
          sku: 'DRS-GLD-M',
          barcode: '8934004102',
          colorName: 'Vàng Champagne',
          colorHex: '#C5A880',
          size: 'M',
          costPrice: 1350000,
          price: 3200000,
          originalPrice: 3600000,
          stock: 12,
          reservedStock: 0
        }
      ],
      tags: ['dress', 'silk', 'champagne', 'evening'],
      isFeatured: true,
      isNewArrival: true,
      isBestSeller: true,
      rating: 5.0,
      reviewCount: 45,
      totalSold: 54
    });

    const productShirt = await Product.create({
      name: 'Áo Sơ Mi Silk Poplin Oversized',
      slug: 'ao-so-mi-silk-poplin-oversized',
      category: catShirt._id,
      brand: 'Atelier Couture',
      collectionName: 'BST Signature',
      gender: 'unisex',
      shortDescription: 'Áo sơ mi dáng rộng tối giản với cúc xà cừ tự nhiên.',
      description: 'Chất vải Poplin cotton pha tơ mềm mịn tuyệt đối, ve áo cứng cáp giữ phom phẳng phiu suốt cả ngày dài làm việc và gặp gỡ.',
      details: {
        material: '70% Egyptian Cotton, 30% Silk',
        fit: 'Relaxed Oversized Fit',
        care: 'Ủi hơi nước nhẹ nhiệt độ 110 độ C',
        origin: 'Atelier Workshop'
      },
      price: 1900000,
      originalPrice: 2200000,
      images: [
        {
          url: 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?q=80&w=800',
          alt: 'Áo Sơ Mi Silk Poplin Oversized',
          isPrimary: true
        }
      ],
      variants: [
        {
          sku: 'SHT-WHT-S',
          barcode: '8934005001',
          colorName: 'Trắng Tinh Khiết',
          colorHex: '#FFFFFF',
          size: 'S',
          costPrice: 750000,
          price: 1900000,
          originalPrice: 2200000,
          stock: 35,
          reservedStock: 0
        },
        {
          sku: 'SHT-WHT-M',
          barcode: '8934005002',
          colorName: 'Trắng Tinh Khiết',
          colorHex: '#FFFFFF',
          size: 'M',
          costPrice: 750000,
          price: 1900000,
          originalPrice: 2200000,
          stock: 40,
          reservedStock: 1
        }
      ],
      tags: ['shirt', 'poplin', 'minimalist', 'white'],
      isFeatured: true,
      isNewArrival: false,
      isBestSeller: true,
      rating: 4.7,
      reviewCount: 19,
      totalSold: 37
    });

    const productBelt = await Product.create({
      name: 'Thắt Lưng Khóa Đồng Atelier Brass',
      slug: 'that-lung-khoa-dong-atelier-brass',
      category: catAccessories._id,
      brand: 'Atelier Couture',
      collectionName: 'BST Signature',
      gender: 'unisex',
      shortDescription: 'Thắt lưng da bò thảo mộc Tuscany mặt khóa đúc đồng khối.',
      description: 'Tác phẩm phụ kiện thủ công biểu tượng cho phong cách Haute Modern. Mặt khóa đồng được mài xước thủ công mang đậm vẻ đẹp thời gian.',
      details: {
        material: 'Da thuộc thảo mộc Tuscany nguyên tấm, khóa đồng nguyên khối',
        fit: 'Bản 2.8cm, dài 105cm có thể tùy chỉnh',
        care: 'Dưỡng sáp ong định kỳ 3 tháng một lần',
        origin: 'Atelier Leather Guild'
      },
      price: 1200000,
      originalPrice: 1500000,
      images: [
        {
          url: 'https://images.unsplash.com/photo-1624222247344-550fb60583dc?q=80&w=800',
          alt: 'Thắt Lưng Khóa Đồng Atelier Brass',
          isPrimary: true
        }
      ],
      variants: [
        {
          sku: 'BLT-BRS-FREE',
          barcode: '8934006001',
          colorName: 'Nâu Cổ Điển',
          colorHex: '#725B38',
          size: 'FreeSize',
          costPrice: 450000,
          price: 1200000,
          originalPrice: 1500000,
          stock: 50,
          reservedStock: 0
        }
      ],
      tags: ['belt', 'leather', 'brass', 'accessories'],
      isFeatured: false,
      isNewArrival: false,
      isBestSeller: true,
      rating: 4.9,
      reviewCount: 15,
      totalSold: 31
    });

    const extraProducts = await Product.insertMany([
      {
        name: 'Áo Khoác Trench Coat Cashmere Camel',
        slug: 'ao-khoac-trench-coat-cashmere-camel',
        category: catBlazer._id,
        brand: 'Atelier Couture',
        collectionName: 'BST Thu Đông 2026',
        gender: 'women',
        shortDescription: 'Trench coat dáng dài hai hàng khuy chất liệu len Cashmere pha lụa.',
        description: 'Thiết kế dáng suông thanh lịch, đai thắt eo tôn dáng, phù hợp tiết trời se lạnh.',
        price: 5400000,
        originalPrice: 6200000,
        images: [{ url: 'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?q=80&w=800', alt: 'Trench Coat Camel', isPrimary: true }],
        variants: [
          { sku: 'TRC-CML-S', barcode: '8934007001', colorName: 'Vàng Lạc Đà', colorHex: '#C19A6B', size: 'S', costPrice: 2800000, price: 5400000, stock: 12, reservedStock: 1, leadTimeDays: 10 },
          { sku: 'TRC-CML-M', barcode: '8934007002', colorName: 'Vàng Lạc Đà', colorHex: '#C19A6B', size: 'M', costPrice: 2800000, price: 5400000, stock: 4, reservedStock: 1, leadTimeDays: 10 },
          { sku: 'TRC-CML-L', barcode: '8934007003', colorName: 'Vàng Lạc Đà', colorHex: '#C19A6B', size: 'L', costPrice: 2800000, price: 5400000, stock: 9, reservedStock: 0, leadTimeDays: 10 }
        ],
        tags: ['trench', 'coat', 'autumn', 'cashmere'],
        isFeatured: true,
        isNewArrival: true,
        isBestSeller: true,
        rating: 4.9,
        reviewCount: 24,
        totalSold: 42
      },
      {
        name: 'Áo Blazer Nam Double-Breasted Charcoal',
        slug: 'ao-blazer-nam-double-breasted-charcoal',
        category: catBlazer._id,
        brand: 'Atelier Homme',
        collectionName: 'BST Tailored Men',
        gender: 'men',
        shortDescription: 'Blazer nam 6 khuy ve nhọn sắc sảo, chất liệu len Merino Ý.',
        description: 'Phom dáng dựng vai chuẩn Savile Row, lót lụa cupro thoáng mát.',
        price: 4850000,
        originalPrice: 5300000,
        images: [{ url: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?q=80&w=800', alt: 'Blazer Nam Charcoal', isPrimary: true }],
        variants: [
          { sku: 'BLZ-CHR-M', barcode: '8934008001', colorName: 'Xám Than', colorHex: '#36454F', size: 'M', costPrice: 2500000, price: 4850000, stock: 7, reservedStock: 1, leadTimeDays: 9 },
          { sku: 'BLZ-CHR-L', barcode: '8934008002', colorName: 'Xám Than', colorHex: '#36454F', size: 'L', costPrice: 2500000, price: 4850000, stock: 26, reservedStock: 0, leadTimeDays: 9 }
        ],
        tags: ['blazer', 'men', 'suit', 'charcoal'],
        isFeatured: true,
        isNewArrival: false,
        isBestSeller: true,
        rating: 4.8,
        reviewCount: 18,
        totalSold: 34
      },
      {
        name: 'Đầm Lụa Slip Dress Champagne Satin',
        slug: 'dam-lua-slip-dress-champagne-satin',
        category: catDress._id,
        brand: 'Atelier Couture',
        collectionName: 'BST Evening Silk',
        gender: 'women',
        shortDescription: 'Đầm hai dây cắt xéo bias-cut ôm nhẹ đường cong tự nhiên.',
        description: 'Lụa satin ánh ngọc trai sang trọng cho những buổi tiệc tối.',
        price: 3600000,
        originalPrice: 4100000,
        images: [{ url: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=800', alt: 'Đầm Lụa Champagne', isPrimary: true }],
        variants: [
          { sku: 'DRS-CHM-S', barcode: '8934009001', colorName: 'Vàng Champagne', colorHex: '#F7E7CE', size: 'S', costPrice: 1750000, price: 3600000, stock: 5, reservedStock: 2, leadTimeDays: 7 },
          { sku: 'DRS-CHM-M', barcode: '8934009002', colorName: 'Vàng Champagne', colorHex: '#F7E7CE', size: 'M', costPrice: 1750000, price: 3600000, stock: 14, reservedStock: 1, leadTimeDays: 7 }
        ],
        tags: ['dress', 'silk', 'evening', 'champagne'],
        isFeatured: true,
        isNewArrival: true,
        isBestSeller: false,
        rating: 4.9,
        reviewCount: 16,
        totalSold: 29
      },
      {
        name: 'Váy Midi Xếp Ly Lụa Emerald',
        slug: 'vay-midi-xep-ly-lua-emerald',
        category: catDress._id,
        brand: 'Atelier Couture',
        collectionName: 'BST Thu Đông 2026',
        gender: 'women',
        shortDescription: 'Đầm midi xếp ly tăm nhỏ chuyển động uyển chuyển theo từng bước chân.',
        description: 'Sắc xanh ngọc lục bảo tôn da, cổ V thanh thoát kèm đai lụa cùng tông.',
        price: 3950000,
        originalPrice: 4400000,
        images: [{ url: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?q=80&w=800', alt: 'Váy Midi Emerald', isPrimary: true }],
        variants: [
          { sku: 'DRS-EMR-S', barcode: '8934010001', colorName: 'Xanh Ngọc', colorHex: '#046307', size: 'S', costPrice: 1950000, price: 3950000, stock: 18, reservedStock: 0, leadTimeDays: 8 },
          { sku: 'DRS-EMR-M', barcode: '8934010002', colorName: 'Xanh Ngọc', colorHex: '#046307', size: 'M', costPrice: 1950000, price: 3950000, stock: 3, reservedStock: 1, leadTimeDays: 8 }
        ],
        tags: ['dress', 'midi', 'autumn', 'emerald'],
        isFeatured: false,
        isNewArrival: true,
        isBestSeller: true,
        rating: 4.8,
        reviewCount: 12,
        totalSold: 27
      },
      {
        name: 'Quần Tây Ống Suông Wool Navy',
        slug: 'quan-tay-ong-suong-wool-navy',
        category: catTrouser._id,
        brand: 'Atelier Homme',
        collectionName: 'BST Office Signature',
        gender: 'unisex',
        shortDescription: 'Quần tây cạp cao ống suông chất liệu len lạnh chống nhăn.',
        description: 'Đường ly ủi chết giữ phom cả ngày dài làm việc.',
        price: 2250000,
        originalPrice: 2550000,
        images: [{ url: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?q=80&w=800', alt: 'Quần Tây Wool Navy', isPrimary: true }],
        variants: [
          { sku: 'PNT-NVY-M', barcode: '8934011001', colorName: 'Xanh Navy', colorHex: '#1B263B', size: 'M', costPrice: 1050000, price: 2250000, stock: 11, reservedStock: 2, leadTimeDays: 6 },
          { sku: 'PNT-NVY-L', barcode: '8934011002', colorName: 'Xanh Navy', colorHex: '#1B263B', size: 'L', costPrice: 1050000, price: 2250000, stock: 28, reservedStock: 0, leadTimeDays: 6 }
        ],
        tags: ['trouser', 'wool', 'navy', 'office'],
        isFeatured: true,
        isNewArrival: false,
        isBestSeller: true,
        rating: 4.7,
        reviewCount: 21,
        totalSold: 46
      },
      {
        name: 'Quần Culottes Lanh Ý Sand Beige',
        slug: 'quan-culottes-lanh-y-sand-beige',
        category: catTrouser._id,
        brand: 'Atelier Couture',
        collectionName: 'BST Resort 2026',
        gender: 'women',
        shortDescription: 'Quần lửng ống rộng chất liệu Linen Ý dệt thô cao cấp.',
        description: 'Thoáng mát, nhẹ nhàng, dễ phối cùng áo sơ mi hoặc blazer.',
        price: 1950000,
        originalPrice: 2200000,
        images: [{ url: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?q=80&w=800', alt: 'Quần Culottes Sand', isPrimary: true }],
        variants: [
          { sku: 'PNT-SND-S', barcode: '8934012001', colorName: 'Be Cát', colorHex: '#D6C7B2', size: 'S', costPrice: 920000, price: 1950000, stock: 25, reservedStock: 0, leadTimeDays: 7 },
          { sku: 'PNT-SND-M', barcode: '8934012002', colorName: 'Be Cát', colorHex: '#D6C7B2', size: 'M', costPrice: 920000, price: 1950000, stock: 6, reservedStock: 1, leadTimeDays: 7 }
        ],
        tags: ['culottes', 'linen', 'beige'],
        isFeatured: false,
        isNewArrival: true,
        isBestSeller: false,
        rating: 4.6,
        reviewCount: 11,
        totalSold: 19
      },
      {
        name: 'Áo Sơ Mi Lụa Cổ Nơ Ivory Silk',
        slug: 'ao-so-mi-lua-co-no-ivory-silk',
        category: catShirt._id,
        brand: 'Atelier Couture',
        collectionName: 'BST Parisian Office',
        gender: 'women',
        shortDescription: 'Sơ mi lụa tơ tằm cổ thắt nơ mềm mại, khuy xà cừ tự nhiên.',
        description: 'Tạo điểm nhấn thanh lịch cho set đồ công sở hoặc dạo phố cuối tuần.',
        price: 2150000,
        originalPrice: 2450000,
        images: [{ url: 'https://images.unsplash.com/photo-1598554747436-c9293d6a588f?q=80&w=800', alt: 'Sơ Mi Lụa Cổ Nơ', isPrimary: true }],
        variants: [
          { sku: 'SHT-IVR-S', barcode: '8934013001', colorName: 'Trắng Ngà', colorHex: '#FFFFF0', size: 'S', costPrice: 980000, price: 2150000, stock: 2, reservedStock: 1, leadTimeDays: 6 },
          { sku: 'SHT-IVR-M', barcode: '8934013002', colorName: 'Trắng Ngà', colorHex: '#FFFFF0', size: 'M', costPrice: 980000, price: 2150000, stock: 15, reservedStock: 0, leadTimeDays: 6 }
        ],
        tags: ['shirt', 'silk', 'ivory', 'office'],
        isFeatured: true,
        isNewArrival: true,
        isBestSeller: true,
        rating: 4.9,
        reviewCount: 28,
        totalSold: 53
      },
      {
        name: 'Áo Sơ Mi Nam Poplin Xanh Sky',
        slug: 'ao-so-mi-nam-poplin-xanh-sky',
        category: catShirt._id,
        brand: 'Atelier Homme',
        collectionName: 'BST Tailored Men',
        gender: 'men',
        shortDescription: 'Sơ mi nam cổ bẻ cổ điển dệt từ sợi bông Ai Cập 120/2.',
        description: 'Bề mặt vải mịn lì, ít nhăn, giữ phom cổ áo đứng suốt ngày dài.',
        price: 1750000,
        originalPrice: 1950000,
        images: [{ url: 'https://images.unsplash.com/photo-1620012253295-c15cc3e65df4?q=80&w=800', alt: 'Sơ Mi Nam Sky', isPrimary: true }],
        variants: [
          { sku: 'SHT-SKY-M', barcode: '8934014001', colorName: 'Xanh Nhạt', colorHex: '#B6D0E2', size: 'M', costPrice: 780000, price: 1750000, stock: 19, reservedStock: 1, leadTimeDays: 5 },
          { sku: 'SHT-SKY-L', barcode: '8934014002', colorName: 'Xanh Nhạt', colorHex: '#B6D0E2', size: 'L', costPrice: 780000, price: 1750000, stock: 24, reservedStock: 0, leadTimeDays: 5 }
        ],
        tags: ['shirt', 'men', 'poplin', 'sky'],
        isFeatured: false,
        isNewArrival: false,
        isBestSeller: true,
        rating: 4.8,
        reviewCount: 17,
        totalSold: 39
      },
      {
        name: 'Túi Xách Da Bê Mini Atelier Tote',
        slug: 'tui-xach-da-be-mini-atelier-tote',
        category: catAccessories._id,
        brand: 'Atelier Leather',
        collectionName: 'BST Signature',
        gender: 'women',
        shortDescription: 'Túi tote da bê nguyên tấm phom đứng, quai xách khâu tay tỉ mỉ.',
        description: 'Ngăn chứa rộng rãi cho điện thoại, ví và đồ trang điểm thiết yếu.',
        price: 3450000,
        originalPrice: 3900000,
        images: [{ url: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?q=80&w=800', alt: 'Túi Tote Da Bê', isPrimary: true }],
        variants: [
          { sku: 'BAG-BLK-FREE', barcode: '8934015001', colorName: 'Đen Tuyền', colorHex: '#1C1917', size: 'FreeSize', costPrice: 1650000, price: 3450000, stock: 4, reservedStock: 1, leadTimeDays: 12 },
          { sku: 'BAG-TAN-FREE', barcode: '8934015002', colorName: 'Nâu Bò', colorHex: '#8B5A2B', size: 'FreeSize', costPrice: 1650000, price: 3450000, stock: 11, reservedStock: 0, leadTimeDays: 12 }
        ],
        tags: ['bag', 'leather', 'tote', 'accessories'],
        isFeatured: true,
        isNewArrival: true,
        isBestSeller: true,
        rating: 5.0,
        reviewCount: 22,
        totalSold: 33
      },
      {
        name: 'Khăn Lụa Vuông Họa Tiết Parisian Scarf',
        slug: 'khan-lua-vuong-hoa-tiet-parisian-scarf',
        category: catAccessories._id,
        brand: 'Atelier Couture',
        collectionName: 'BST Signature',
        gender: 'women',
        shortDescription: 'Khăn lụa Twill 100% tơ tằm viền cuộn tay thủ công 90x90cm.',
        description: 'Phụ kiện hoàn hảo để quàng cổ, buộc túi xách hoặc làm băng đô.',
        price: 1150000,
        originalPrice: 1350000,
        images: [{ url: 'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?q=80&w=800', alt: 'Khăn Lụa Parisian', isPrimary: true }],
        variants: [
          { sku: 'SCF-GLD-FREE', barcode: '8934016001', colorName: 'Vàng Kem', colorHex: '#E6D5B8', size: 'FreeSize', costPrice: 480000, price: 1150000, stock: 30, reservedStock: 0, leadTimeDays: 5 }
        ],
        tags: ['scarf', 'silk', 'accessories', 'gift'],
        isFeatured: false,
        isNewArrival: true,
        isBestSeller: false,
        rating: 4.8,
        reviewCount: 14,
        totalSold: 25
      }
    ]);

    console.log('🌱 Đang tạo Banners trang chủ...');
    await Banner.create([
      {
        title: 'HAUTE MODERN EDITORIAL 2024',
        subtitle: 'Đường nét kiến trúc tối giản kết hợp nghệ thuật may đo thủ công đương đại.',
        badge: 'BST MỚI • THU ĐÔNG 2024',
        ctaText: 'XEM BỘ SƯU TẬP',
        ctaLink: '/catalog',
        imageUrl: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=1600',
        position: 'hero',
        order: 1
      },
      {
        title: 'THE ART OF TAILORING',
        subtitle: 'Mỗi sản phẩm là một tác phẩm điêu khắc độc bản dành riêng cho phong thái thượng lưu.',
        badge: 'ATELIER SIGNATURE',
        ctaText: 'KHÁM PHÁ NGAY',
        ctaLink: '/catalog?category=ao-khoac-blazer',
        imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=1600',
        position: 'mid',
        order: 2
      }
    ]);

    console.log('🌱 Đang tạo Mã Giảm Giá Coupons...');
    await Coupon.create([
      {
        code: 'ATELIER10',
        description: 'Giảm 10% tối đa 500.000₫ cho mọi đơn hàng từ 1.500.000₫',
        discountType: 'percentage',
        discountValue: 10,
        minOrderValue: 1500000,
        maxDiscount: 500000,
        startDate: new Date(),
        endDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
        usageLimit: 200,
        usedCount: 14,
        isActive: true
      },
      {
        code: 'VIPWELCOME',
        description: 'Ưu đãi đặc quyền 200.000₫ cho khách hàng thành viên Atelier',
        discountType: 'fixed',
        discountValue: 200000,
        minOrderValue: 2000000,
        startDate: new Date(),
        endDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
        usageLimit: 100,
        usedCount: 22,
        isActive: true
      }
    ]);

    console.log('🌱 Đang tạo đơn hàng thực tế khớp với Stitch code.html...');
    await Order.create([
      {
        orderNumber: '#ORD-9821',
        user: customerLinh._id,
        customerInfo: {
          fullName: 'Trần Khánh Linh',
          email: 'linh.tran@gmail.com',
          phone: '0912345678',
          address: {
            street: '88 Đồng Khởi, Phường Bến Nghé',
            ward: 'Phường Bến Nghé',
            district: 'Quận 1',
            city: 'TP. Hồ Chí Minh'
          }
        },
        items: [
          {
            product: productBlazer._id,
            sku: 'BLZ-BLK-S',
            name: 'Áo Blazer Lãnh Phong Tuxedo',
            image: productBlazer.images[0].url,
            colorName: 'Đen Obsidian',
            size: 'S',
            quantity: 1,
            unitPrice: 3850000,
            subtotal: 3850000
          },
          {
            product: productTrouser._id,
            sku: 'PNT-WHT-L',
            name: 'Quần Xếp Ly Lụa Ivory Pleat',
            image: productTrouser.images[0].url,
            colorName: 'Trắng Ngà Ivory',
            size: 'L',
            quantity: 1,
            unitPrice: 2450000,
            subtotal: 2450000
          }
        ],
        subtotal: 6300000,
        shippingFee: 0,
        discountAmount: 0,
        totalAmount: 6300000,
        paymentMethod: 'vnpay',
        paymentStatus: 'pending',
        orderStatus: 'pending',
        statusHistory: [{
          status: 'pending',
          note: 'Đơn hàng mới tạo qua VNPay QR.',
          changedBy: 'Khách hàng',
          changedAt: new Date()
        }]
      },
      {
        orderNumber: '#ORD-9820',
        user: customerQuang._id,
        customerInfo: {
          fullName: 'Nguyễn Đăng Quang',
          email: 'quang.nguyen@gmail.com',
          phone: '0987654321',
          address: {
            street: '15 Quán Thánh',
            ward: 'Phường Quán Thánh',
            district: 'Quận Ba Đình',
            city: 'Hà Nội'
          }
        },
        items: [
          {
            product: productBlazer._id,
            sku: 'BLZ-BLK-M',
            name: 'Áo Blazer Lãnh Phong Tuxedo',
            image: productBlazer.images[0].url,
            colorName: 'Đen Obsidian',
            size: 'M',
            quantity: 1,
            unitPrice: 3850000,
            subtotal: 3850000
          }
        ],
        subtotal: 3850000,
        shippingFee: 0,
        discountAmount: 0,
        totalAmount: 3850000,
        paymentMethod: 'cod',
        paymentStatus: 'pending',
        orderStatus: 'packaging',
        statusHistory: [
          { status: 'pending', note: 'Đơn hàng COD được tạo', changedBy: 'Khách hàng', changedAt: new Date(Date.now() - 3600000) },
          { status: 'packaging', note: 'Xác nhận đơn và chuyển kho may đo đóng gói', changedBy: 'Atelier Admin', changedAt: new Date() }
        ]
      },
      {
        orderNumber: '#ORD-9818',
        customerInfo: {
          fullName: 'Vũ Hoàng Mai Anh',
          email: 'maianh.vu@gmail.com',
          phone: '0905123987',
          address: {
            street: '12 Bạch Đằng',
            ward: 'Thạch Thang',
            district: 'Quận Hải Châu',
            city: 'Đà Nẵng'
          }
        },
        items: [
          {
            product: productBlazer._id,
            sku: 'BLZ-BLK-S',
            name: 'Áo Blazer Lãnh Phong Tuxedo',
            image: productBlazer.images[0].url,
            colorName: 'Đen Obsidian',
            size: 'S',
            quantity: 1,
            unitPrice: 3850000,
            subtotal: 3850000
          },
          {
            product: productDress._id,
            sku: 'DRS-GLD-S',
            name: 'Đầm Lụa Midi Champagne Vesper',
            image: productDress.images[0].url,
            colorName: 'Vàng Champagne',
            size: 'S',
            quantity: 1,
            unitPrice: 3200000,
            subtotal: 3200000
          },
          {
            product: productBelt._id,
            sku: 'BLT-BRS-FREE',
            name: 'Thắt Lưng Khóa Đồng Atelier Brass',
            image: productBelt.images[0].url,
            colorName: 'Nâu Cổ Điển',
            size: 'FreeSize',
            quantity: 1,
            unitPrice: 1200000,
            subtotal: 1200000
          }
        ],
        subtotal: 8250000,
        shippingFee: 0,
        discountAmount: 100000,
        couponCode: 'ATELIER10',
        totalAmount: 8150000,
        paymentMethod: 'bank_transfer',
        paymentStatus: 'paid',
        orderStatus: 'shipping',
        carrier: {
          name: 'ViettelPost Express',
          trackingNumber: 'VTP-892183921'
        },
        statusHistory: [
          { status: 'pending', note: 'Tạo đơn hàng chuyển khoản', changedBy: 'Khách hàng', changedAt: new Date(Date.now() - 7200000) },
          { status: 'packaging', note: 'Đã nhận chuyển khoản & đóng gói bọc vải canvas', changedBy: 'Admin', changedAt: new Date(Date.now() - 3600000) },
          { status: 'shipping', note: 'Đã bàn giao bưu tá ViettelPost ca chiều', changedBy: 'Admin', changedAt: new Date() }
        ]
      },
      {
        orderNumber: '#ORD-9815',
        customerInfo: {
          fullName: 'Lê Bảo Trâm',
          email: 'tram.le@outlook.com',
          phone: '0903334455',
          address: {
            street: '215 Nguyễn Văn Hưởng, Thảo Điền',
            ward: 'Thảo Điền',
            district: 'TP. Thủ Đức',
            city: 'TP. Hồ Chí Minh'
          }
        },
        items: [
          {
            product: productTrouser._id,
            sku: 'PNT-WHT-L',
            name: 'Quần Xếp Ly Lụa Ivory Pleat',
            image: productTrouser.images[0].url,
            colorName: 'Trắng Ngà Ivory',
            size: 'L',
            quantity: 1,
            unitPrice: 2450000,
            subtotal: 2450000
          }
        ],
        subtotal: 2450000,
        shippingFee: 0,
        discountAmount: 0,
        totalAmount: 2450000,
        paymentMethod: 'vnpay',
        paymentStatus: 'paid',
        orderStatus: 'completed',
        statusHistory: [
          { status: 'completed', note: 'Giao hàng thành công cho khách hàng.', changedBy: 'Hệ thống Vận chuyển', changedAt: new Date(Date.now() - 86400000) }
        ]
      }
    ]);

    console.log('🌱 Đang tạo Lịch sử kho & Đánh giá khách hàng...');
    await InventoryLog.create([
      {
        sku: 'BLZ-BLK-S',
        product: productBlazer._id,
        action: 'import',
        changeQty: 50,
        previousStock: 0,
        currentStock: 50,
        note: 'Nhập lô hàng may đo BST Thu Đông đợt 1',
        createdBy: 'Atelier Admin'
      },
      {
        sku: 'BLZ-BLK-S',
        product: productBlazer._id,
        action: 'order_hold',
        changeQty: -1,
        previousStock: 50,
        currentStock: 45,
        orderNumber: '#ORD-9821',
        note: 'Giữ chỗ đơn hàng #ORD-9821',
        createdBy: 'Hệ thống Đặt Hàng'
      }
    ]);

    await Review.create([
      {
        product: productBlazer._id,
        user: customerLinh._id,
        userName: 'Trần Khánh Linh',
        rating: 5,
        comment: 'Áo blazer đứng phom hoàn hảo, ve satin may rất sắc nét và lót lụa mát rượi. Đóng hộp sang trọng như đồ mua tại boutique Paris!',
        isApproved: true,
        reply: {
          text: 'Atelier xin chân thành cảm ơn quý cô Khánh Linh đã gửi lời khen ngợi. Chúc nàng luôn tỏa sáng trong từng thiết kế!',
          repliedAt: new Date(),
          repliedBy: 'Atelier Concierge'
        }
      }
    ]);

    console.log('🌱 Đang sinh dữ liệu lịch sử 120 ngày cho AI Dự báo nhu cầu...');
    const seededProducts = [productBlazer, productTrouser, productDress, productShirt, productBelt, ...extraProducts];
    const historicalOrders = [];
    const nowMs = Date.now();
    const dayMs = 24 * 60 * 60 * 1000;
    let histCounter = 1000;

    // Thiết lập nhu cầu nền theo từng nhóm sản phẩm/SKU để chuỗi thời gian có tính quy luật
    const skuBaseDemand = {
      'BLZ-BLK-M': 1.20,
      'BLZ-BLK-S': 0.80,
      'BLZ-BLK-L': 0.55,
      'TRC-CML-M': 0.95,
      'TRC-CML-S': 0.65,
      'BLZ-CHR-M': 0.85,
      'BLZ-CHR-L': 0.15, // tồn lâu
      'DRS-RED-M': 0.90,
      'DRS-CHM-S': 0.85,
      'DRS-EMR-M': 0.75,
      'PNT-WHT-L': 0.70,
      'PNT-NVY-M': 0.95,
      'PNT-NVY-L': 0.12, // tồn lâu
      'PNT-SND-S': 0.14, // tồn lâu
      'SHT-WHT-M': 0.95,
      'SHT-IVR-S': 1.05,
      'SHT-SKY-M': 0.80,
      'BAG-BLK-FREE': 0.90,
      'BLT-BRS-FREE': 0.55,
      'SCF-GLD-FREE': 0.45
    };

    for (let daysAgo = 120; daysAgo >= 1; daysAgo--) {
      const orderDate = new Date(nowMs - daysAgo * dayMs);
      const dayOfWeek = orderDate.getDay(); // 0 = Chủ nhật, 6 = Thứ 7
      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
      const trendFactor = 1 + ((120 - daysAgo) / 120) * 0.25; // Tăng trưởng nhẹ gần đây
      const promoFactor = (daysAgo % 30 <= 3) ? 1.45 : 1.0; // Đợt sale đầu/cuối tháng

      for (const prod of seededProducts) {
        for (const variant of prod.variants) {
          const base = skuBaseDemand[variant.sku] || 0.5;
          const weekendBoost = isWeekend ? 1.35 : 1.0;
          const expected = base * trendFactor * promoFactor * weekendBoost;
          // Sinh số lượng bán ngẫu nhiên quanh kỳ vọng
          const noise = ((daysAgo * 7 + variant.sku.charCodeAt(0)) % 10) / 10;
          const qty = noise < expected * 0.65 ? (noise < expected * 0.25 ? 2 : 1) : 0;

          if (qty > 0) {
            histCounter++;
            const isCancelled = (histCounter % 29 === 0);
            const subtotal = variant.price * qty;
            historicalOrders.push({
              orderNumber: `#HIST-${histCounter}`,
              user: customerLinh._id,
              customerInfo: {
                fullName: 'Khách hàng Lịch sử',
                email: 'linh.tran@gmail.com',
                phone: '0912345678',
                address: {
                  street: '88 Đồng Khởi',
                  ward: 'Bến Nghé',
                  district: 'Quận 1',
                  city: 'TP. Hồ Chí Minh'
                }
              },
              items: [{
                product: prod._id,
                sku: variant.sku,
                name: prod.name,
                image: prod.images[0]?.url || '',
                colorName: variant.colorName,
                size: variant.size,
                quantity: qty,
                unitPrice: variant.price,
                subtotal
              }],
              subtotal,
              shippingFee: 0,
              discountAmount: promoFactor > 1 ? Math.round(subtotal * 0.1) : 0,
              totalAmount: promoFactor > 1 ? Math.round(subtotal * 0.9) : subtotal,
              paymentMethod: histCounter % 2 === 0 ? 'vnpay' : 'cod',
              paymentStatus: isCancelled ? 'failed' : 'paid',
              orderStatus: isCancelled ? 'cancelled' : 'completed',
              createdAt: orderDate,
              updatedAt: orderDate
            });
          }
        }
      }
    }

    if (historicalOrders.length > 0) {
      await Order.insertMany(historicalOrders);
    }

    await PurchaseOrder.create([
      {
        poNumber: 'PO-2026-001',
        supplierName: 'Xưởng May Cao Cấp Sài Gòn Silk',
        supplierContact: '0908889999',
        items: [
          {
            product: productBlazer._id,
            sku: productBlazer.variants[0]?.sku || 'BLZ-BLK-S',
            productName: productBlazer.name,
            colorName: productBlazer.variants[0]?.colorName || 'Đen',
            size: productBlazer.variants[0]?.size || 'S',
            quantity: 20,
            unitCost: productBlazer.variants[0]?.costPrice || 1800000,
            subtotal: (productBlazer.variants[0]?.costPrice || 1800000) * 20
          }
        ],
        totalCost: (productBlazer.variants[0]?.costPrice || 1800000) * 20,
        expectedDeliveryDate: new Date(nowMs + 5 * dayMs),
        status: 'ordered',
        note: 'Đơn nhập bổ sung định kỳ BST Thu Đông',
        createdBy: 'Atelier Administrator'
      }
    ]);

    console.log(`✅ Đã sinh ${historicalOrders.length} đơn hàng lịch sử (120 ngày) & phiếu nhập mẫu.`);

    console.log('\n=============================================================');
    console.log('🎉 SEED DỮ LIỆU THÀNH CÔNG VÀO DATABASE!');
    console.log('👤 Tài khoản Admin: admin@atelier.vn | Mật khẩu: admin123456');
    console.log('👤 Tài khoản Staff: staff@atelier.vn | Mật khẩu: staff123456');
    console.log('👤 Tài khoản Khách: linh.tran@gmail.com | Mật khẩu: customer123456');
    console.log('=============================================================\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Lỗi khi seed dữ liệu:', error);
    process.exit(1);
  }
};

seedData();
