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
      Review.deleteMany()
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
