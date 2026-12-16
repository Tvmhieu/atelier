// Dữ liệu demo dự phòng khớp với bản xuất Google Stitch
// Tự động sử dụng khi chưa kết nối MongoDB để người dùng trải nghiệm đầy đủ bản demo ngay lập tức!

export const DEMO_CATEGORIES = [
  {
    _id: 'cat_1',
    name: 'Áo Khoác & Blazer Cao Cấp',
    slug: 'ao-khoac-blazer',
    description: 'Cắt may thủ công phom dáng Haute Couture chuẩn phong cách Parisian Atelier.',
    image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=800',
    productCount: 18
  },
  {
    _id: 'cat_2',
    name: 'Váy & Đầm Lụa Tơ Tằm',
    slug: 'vay-dam-lua',
    description: 'Lụa Mulberry óng ả với các đường rủ bất đối xứng mềm mại.',
    image: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?q=80&w=800',
    productCount: 14
  },
  {
    _id: 'cat_3',
    name: 'Quần May Đo & Trousers',
    slug: 'quan-may-do',
    description: 'Kỹ thuật xếp ly sắc nét trên chất liệu lanh Ý và len mỏng cao cấp.',
    image: 'https://images.unsplash.com/photo-1584370848010-d7fe6bc767ec?q=80&w=800',
    productCount: 12
  },
  {
    _id: 'cat_4',
    name: 'Áo Sơ Mi Poplin Ý',
    slug: 'ao-so-mi',
    description: 'Sợi bông dài Ai Cập dệt poplin bền màu, thoáng khí tuyệt đối.',
    image: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?q=80&w=800',
    productCount: 9
  },
  {
    _id: 'cat_5',
    name: 'Phụ Kiện Da & Khóa Đồng',
    slug: 'phu-kien-da',
    description: 'Da thuộc thảo mộc Tuscany kết hợp hợp kim đồng thau thủ công.',
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?q=80&w=800',
    productCount: 7
  }
];

export const DEMO_PRODUCTS = [
  {
    _id: 'prod_1',
    name: 'Áo Blazer Lãnh Phong Tuxedo',
    slug: 'ao-blazer-lanh-phong-tuxedo',
    category: { _id: 'cat_1', name: 'Áo Khoác & Blazer Cao Cấp', slug: 'ao-khoac-blazer' },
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
        isPrimary: true
      },
      {
        url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBuZx-IRi3gDb95fS0IRzJ0qII2PmKSlTCV59fNwc1TqHp5f4L32sl4u4JorliHt2dXFiAhMmN0SY6HDxz-VXZGg8LHkx5dOcwRea8LshgxYndKCE4vSQfecB1bfq3tIwDd-tMtyx9-xTNQyo9bEszRwXe4TF8beykMYbcxDCE_N_kqXhcnat4ROJS5s-Qy5sUmbeufY4e6uIBWBqVFGI7P1OG6dpUBs8KXjKHirTir-3y0r6GOPLX_'
      },
      {
        url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBhGlJ9c2z-a1Y8IDrkbLFGPBTc8GlY0PcUcEq0uYqJ_xGGy-suiIzdURPi429T8Hydv2l8yr0A0mwiJj9OCM-A_whOv0Ai7_lm8N3qbqNbgjMR4TETnifYzmbCPYErQXU5HihErDYYPea5MoZbbEhOreNAohgWtND997yd5nColjDjtgKF5DwPKZH-g2MNdug5NdmZCOHAzs65YVzjQekXWINxqUwGvHLQ5sjMjr3kawhvLOenw-uh'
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
        reservedStock: 3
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
        reservedStock: 1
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
        reservedStock: 0
      }
    ],
    tags: ['blazer', 'tuxedo', 'autumn', 'luxury'],
    isFeatured: true,
    isNewArrival: true,
    isBestSeller: true,
    rating: 4.9,
    reviewCount: 38,
    totalSold: 68
  },
  {
    _id: 'prod_2',
    name: 'Quần Xếp Ly Lụa Ivory Pleat',
    slug: 'quan-xep-ly-lua-ivory-pleat',
    category: { _id: 'cat_3', name: 'Quần May Đo & Trousers', slug: 'quan-may-do' },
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
        reservedStock: 2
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
    tags: ['trouser', 'ivory', 'silk'],
    isFeatured: true,
    isNewArrival: false,
    isBestSeller: true,
    rating: 4.8,
    reviewCount: 26,
    totalSold: 42
  },
  {
    _id: 'prod_3',
    name: 'Đầm Lụa Midi Champagne Vesper',
    slug: 'dam-lua-midi-champagne-vesper',
    category: { _id: 'cat_2', name: 'Váy & Đầm Lụa Tơ Tằm', slug: 'vay-dam-lua' },
    brand: 'Atelier Couture',
    collectionName: 'BST Thu Đông 2024',
    gender: 'women',
    shortDescription: 'Đầm hai dây lụa tơ tằm dệt chéo dáng bias cut quyến rũ.',
    description: 'Cắt may theo kỹ thuật bias cut kinh điển tôn trọn đường cong cơ thể mà không tạo cảm giác gò bó. Tông vàng champagne kiêu sa bắt sáng lộng lẫy dưới ánh đèn dạ tiệc.',
    details: {
      material: '100% Lụa Tơ Tằm Bảo Lộc 19mm',
      fit: 'Bias Cut Slip Dress',
      care: 'Giặt tay nhẹ nhàng',
      origin: 'Atelier Studio'
    },
    price: 3200000,
    originalPrice: 3600000,
    images: [
      {
        url: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=800',
        isPrimary: true
      }
    ],
    variants: [
      {
        sku: 'DRS-GLD-S',
        colorName: 'Vàng Champagne',
        colorHex: '#C5A880',
        size: 'S',
        costPrice: 1350000,
        price: 3200000,
        stock: 18,
        reservedStock: 1
      },
      {
        sku: 'DRS-GLD-M',
        colorName: 'Vàng Champagne',
        colorHex: '#C5A880',
        size: 'M',
        costPrice: 1350000,
        price: 3200000,
        stock: 12,
        reservedStock: 0
      }
    ],
    tags: ['dress', 'silk', 'champagne'],
    isFeatured: true,
    isNewArrival: true,
    isBestSeller: true,
    rating: 5.0,
    reviewCount: 45,
    totalSold: 54
  },
  {
    _id: 'prod_4',
    name: 'Áo Sơ Mi Silk Poplin Oversized',
    slug: 'ao-so-mi-silk-poplin-oversized',
    category: { _id: 'cat_4', name: 'Áo Sơ Mi Poplin Ý', slug: 'ao-so-mi' },
    brand: 'Atelier Couture',
    collectionName: 'BST Signature',
    gender: 'unisex',
    shortDescription: 'Áo sơ mi dáng rộng tối giản với cúc xà cừ tự nhiên.',
    description: 'Chất vải Poplin cotton pha tơ mềm mịn tuyệt đối, ve áo cứng cáp giữ phom phẳng phiu suốt cả ngày dài làm việc và gặp gỡ.',
    details: {
      material: '70% Egyptian Cotton, 30% Silk',
      fit: 'Relaxed Oversized Fit',
      care: 'Ủi hơi nước nhẹ',
      origin: 'Atelier Workshop'
    },
    price: 1900000,
    originalPrice: 2200000,
    images: [
      {
        url: 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?q=80&w=800',
        isPrimary: true
      }
    ],
    variants: [
      {
        sku: 'SHT-WHT-S',
        colorName: 'Trắng Tinh Khiết',
        colorHex: '#FFFFFF',
        size: 'S',
        costPrice: 750000,
        price: 1900000,
        stock: 35,
        reservedStock: 0
      },
      {
        sku: 'SHT-WHT-M',
        colorName: 'Trắng Tinh Khiết',
        colorHex: '#FFFFFF',
        size: 'M',
        costPrice: 750000,
        price: 1900000,
        stock: 40,
        reservedStock: 1
      }
    ],
    tags: ['shirt', 'poplin', 'white'],
    isFeatured: true,
    isNewArrival: false,
    isBestSeller: true,
    rating: 4.7,
    reviewCount: 19,
    totalSold: 37
  },
  {
    _id: 'prod_5',
    name: 'Thắt Lưng Khóa Đồng Atelier Brass',
    slug: 'that-lung-khoa-dong-atelier-brass',
    category: { _id: 'cat_5', name: 'Phụ Kiện Da & Khóa Đồng', slug: 'phu-kien-da' },
    brand: 'Atelier Couture',
    collectionName: 'BST Signature',
    gender: 'unisex',
    shortDescription: 'Thắt lưng da bò thảo mộc Tuscany mặt khóa đúc đồng khối.',
    description: 'Tác phẩm phụ kiện thủ công biểu tượng cho phong cách Haute Modern. Mặt khóa đồng được mài xước thủ công mang đậm vẻ đẹp thời gian.',
    details: {
      material: 'Da thuộc thảo mộc Tuscany nguyên tấm',
      fit: 'Bản 2.8cm, dài 105cm',
      care: 'Dưỡng sáp ong',
      origin: 'Atelier Leather Guild'
    },
    price: 1200000,
    originalPrice: 1500000,
    images: [
      {
        url: 'https://images.unsplash.com/photo-1624222247344-550fb60583dc?q=80&w=800',
        isPrimary: true
      }
    ],
    variants: [
      {
        sku: 'BLT-BRS-FREE',
        colorName: 'Nâu Cổ Điển',
        colorHex: '#725B38',
        size: 'FreeSize',
        costPrice: 450000,
        price: 1200000,
        stock: 50,
        reservedStock: 0
      }
    ],
    tags: ['belt', 'leather', 'brass'],
    isFeatured: false,
    isNewArrival: false,
    isBestSeller: true,
    rating: 4.9,
    reviewCount: 15,
    totalSold: 31
  },
  {
    _id: 'prod_6',
    name: 'Áo Tuxedo Nam Double-Breasted Obsidian',
    slug: 'ao-tuxedo-nam-double-breasted-obsidian',
    category: { _id: 'cat_1', name: 'Áo Khoác & Blazer Cao Cấp', slug: 'ao-khoac-blazer' },
    brand: 'Atelier Couture',
    collectionName: 'BST Thu Đông 2024',
    gender: 'men',
    shortDescription: 'Tuxedo đúp ngực 6 cúc ve nhung Peak Lapel dành cho quý ông.',
    description: 'Tuyệt tác may đo chuẩn Savile Row với cấu trúc Full-Canvas định hình ve áo mềm mại vĩnh viễn. Cúc bọc nhung lụa sang trọng cùng sợi len Super 130s nhập khẩu từ Ý.',
    details: {
      material: '100% Super 130s Wool Ý, ve lụa satin tơ tằm',
      fit: 'Structured Sartorial Fit, đúp ngực 6 cúc',
      care: 'Chỉ giặt khô chuyên nghiệp',
      origin: 'Atelier Bespoke Workshop'
    },
    price: 4200000,
    originalPrice: 4800000,
    images: [
      {
        url: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80',
        isPrimary: true
      }
    ],
    variants: [
      {
        sku: 'TXD-MEN-M',
        colorName: 'Đen Obsidian',
        colorHex: '#111111',
        size: 'M',
        costPrice: 1950000,
        price: 4200000,
        stock: 15,
        reservedStock: 1
      },
      {
        sku: 'TXD-MEN-L',
        colorName: 'Đen Obsidian',
        colorHex: '#111111',
        size: 'L',
        costPrice: 1950000,
        price: 4200000,
        stock: 20,
        reservedStock: 0
      }
    ],
    tags: ['tuxedo', 'blazer', 'men', 'suit'],
    isFeatured: true,
    isNewArrival: true,
    isBestSeller: true,
    rating: 5.0,
    reviewCount: 32,
    totalSold: 48
  },
  {
    _id: 'prod_7',
    name: 'Quần Âu Nam Sartorial Gurkha Trousers',
    slug: 'quan-au-nam-sartorial-gurkha-trousers',
    category: { _id: 'cat_3', name: 'Quần May Đo & Trousers', slug: 'quan-may-do' },
    brand: 'Atelier Couture',
    collectionName: 'BST Thu Đông 2024',
    gender: 'men',
    shortDescription: 'Quần âu may đo cạp cao Gurkha hai đai cài khóa đồng.',
    description: 'Thiết kế cạp cao kinh điển lấy cảm hứng từ trang phục sĩ quan Anh quốc, xếp hai ly xuôi tạo khoảng mở thoải mái cho phần hông và đùi.',
    details: {
      material: 'Dạ len Wool-Flannel nhẹ cao cấp chống nhăn',
      fit: 'High-rise Gurkha Fit, gấu lơ-vê 4.5cm',
      care: 'Giặt khô hoặc giặt tay với dầu gội nhẹ',
      origin: 'Atelier Tailoring Guild'
    },
    price: 2650000,
    originalPrice: 3100000,
    images: [
      {
        url: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=800&q=80',
        isPrimary: true
      }
    ],
    variants: [
      {
        sku: 'GKH-BLK-M',
        colorName: 'Đen Obsidian',
        colorHex: '#111111',
        size: 'M',
        costPrice: 1100000,
        price: 2650000,
        stock: 22,
        reservedStock: 2
      },
      {
        sku: 'GKH-SND-L',
        colorName: 'Cát Sa Mạc',
        colorHex: '#D5C7B4',
        size: 'L',
        costPrice: 1100000,
        price: 2650000,
        stock: 14,
        reservedStock: 0
      }
    ],
    tags: ['trouser', 'gurkha', 'men', 'tailored'],
    isFeatured: true,
    isNewArrival: true,
    isBestSeller: false,
    rating: 4.8,
    reviewCount: 18,
    totalSold: 29
  },
  {
    _id: 'prod_8',
    name: 'Áo Sơ Mi Nam Poplin Ý Slim Fit',
    slug: 'ao-so-mi-nam-poplin-y-slim-fit',
    category: { _id: 'cat_4', name: 'Áo Sơ Mi Poplin Ý', slug: 'ao-so-mi' },
    brand: 'Atelier Couture',
    collectionName: 'BST Signature',
    gender: 'men',
    shortDescription: 'Sơ mi dệt Poplin cotton sợi đôi 140s cổ bẻ Cutaway hiện đại.',
    description: 'Dệt từ bông Giza thượng hạng tạo bề mặt sáng bóng nhẹ tự nhiên. Cúc xà cừ khắc logo Atelier tinh xảo, cổ áo có nẹp xương giữ phom đứng thẳng.',
    details: {
      material: '100% Giza Egyptian Double-Twisted Cotton 140s',
      fit: 'Slim Sartorial Fit, cổ Cutaway xòe',
      care: 'Giặt máy chế độ nhẹ, ủi hơi nước',
      origin: 'Atelier Shirting Lab'
    },
    price: 2100000,
    originalPrice: 2500000,
    images: [
      {
        url: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=800&q=80',
        isPrimary: true
      }
    ],
    variants: [
      {
        sku: 'SHT-MEN-M',
        colorName: 'Trắng Ngà Ivory',
        colorHex: '#F5F2EB',
        size: 'M',
        costPrice: 850000,
        price: 2100000,
        stock: 30,
        reservedStock: 1
      },
      {
        sku: 'SHT-MEN-L',
        colorName: 'Trắng Ngà Ivory',
        colorHex: '#F5F2EB',
        size: 'L',
        costPrice: 850000,
        price: 2100000,
        stock: 25,
        reservedStock: 0
      }
    ],
    tags: ['shirt', 'poplin', 'men'],
    isFeatured: false,
    isNewArrival: false,
    isBestSeller: true,
    rating: 4.9,
    reviewCount: 22,
    totalSold: 41
  },
  {
    _id: 'prod_9',
    name: 'Chân Váy Bút Chì Lụa Tơ Tằm Bảo Lộc',
    slug: 'chan-vay-but-chi-lua-to-tam-bao-loc',
    category: { _id: 'cat_2', name: 'Váy & Đầm Lụa Tơ Tằm', slug: 'vay-dam-lua' },
    brand: 'Atelier Couture',
    collectionName: 'BST Signature',
    gender: 'women',
    shortDescription: 'Chân váy bút chì xẻ sau tôn dáng thanh lịch công sở cao cấp.',
    description: 'Chất liệu lụa satin dệt chéo có độ dày dặn đứng phom nhưng vẫn mềm mượt ôm khéo léo theo đường cong người phụ nữ.',
    details: {
      material: '100% Silk Crepe de Chine Bảo Lộc',
      fit: 'Pencil Skirt, xẻ tà sau 18cm',
      care: 'Giặt khô hoặc giặt tay nước mát',
      origin: 'Atelier Workshop'
    },
    price: 2150000,
    originalPrice: 2500000,
    images: [
      {
        url: 'https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?auto=format&fit=crop&w=800&q=80',
        isPrimary: true
      }
    ],
    variants: [
      {
        sku: 'SKT-BLK-S',
        colorName: 'Đen Obsidian',
        colorHex: '#111111',
        size: 'S',
        costPrice: 890000,
        price: 2150000,
        stock: 18,
        reservedStock: 0
      },
      {
        sku: 'SKT-GLD-M',
        colorName: 'Vàng Champagne',
        colorHex: '#C5A880',
        size: 'M',
        costPrice: 890000,
        price: 2150000,
        stock: 12,
        reservedStock: 1
      }
    ],
    tags: ['skirt', 'silk', 'women'],
    isFeatured: false,
    isNewArrival: true,
    isBestSeller: false,
    rating: 4.7,
    reviewCount: 14,
    totalSold: 23
  },
  {
    _id: 'prod_10',
    name: 'Cà Vạt Lụa Jacquard Atelier Heritage',
    slug: 'ca-vat-lua-jacquard-atelier-heritage',
    category: { _id: 'cat_5', name: 'Phụ Kiện Da & Khóa Đồng', slug: 'phu-kien-da' },
    brand: 'Atelier Couture',
    collectionName: 'BST Signature',
    gender: 'men',
    shortDescription: 'Cà vạt dệt hoa văn hình học vi mô chìm bằng lụa dệt Como Ý.',
    description: 'May thủ công dạng 7 nếp gấp (7-fold tie) tạo độ phồng sang trọng nơi cổ áo. Phụ kiện hoàn thiện phong thái đĩnh đạc của quý ông trong các buổi dạ tiệc.',
    details: {
      material: '100% Lụa Jacquard Como Ý',
      fit: 'Bản 7.5cm cổ điển',
      care: 'Chỉ giặt khô',
      origin: 'Atelier Como Workshop'
    },
    price: 850000,
    originalPrice: 1100000,
    images: [
      {
        url: 'https://images.unsplash.com/photo-1589756823695-278bc923f962?auto=format&fit=crop&w=800&q=80',
        isPrimary: true
      }
    ],
    variants: [
      {
        sku: 'TIE-BLK-FREE',
        colorName: 'Đen Obsidian',
        colorHex: '#111111',
        size: 'FreeSize',
        costPrice: 320000,
        price: 850000,
        stock: 40,
        reservedStock: 0
      }
    ],
    tags: ['tie', 'silk', 'men', 'accessory'],
    isFeatured: false,
    isNewArrival: false,
    isBestSeller: true,
    rating: 4.9,
    reviewCount: 17,
    totalSold: 35
  }
];

// Hàm hỗ trợ lọc sản phẩm demo cục bộ khi backend ngoại tuyến
export const filterDemoProducts = (allProducts, searchParams) => {
  const categoryParam = searchParams.get('category') || '';
  const searchParam = searchParams.get('search') || '';
  const genderParam = searchParams.get('gender') || 'all';
  const collectionParam = searchParams.get('collection') || '';
  const colorParam = searchParams.get('color') || '';
  const sizeParam = searchParams.get('size') || '';
  const availabilityParam = searchParams.get('availability') || '';
  const sortParam = searchParams.get('sort') || 'newest';
  const minPriceParam = searchParams.get('minPrice') || '';
  const maxPriceParam = searchParams.get('maxPrice') || '';

  let list = [...allProducts];

  // 1. Danh mục
  if (categoryParam) {
    list = list.filter((p) => {
      const pCatSlug = p.category?.slug || '';
      const pCatId = p.category?._id || '';
      return pCatSlug === categoryParam || pCatId === categoryParam || p.category === categoryParam;
    });
  }

  // 2. Giới tính (Sản phẩm Unisex khớp cả Nam và Nữ, hoặc chỉ Unisex)
  if (genderParam && genderParam !== 'all') {
    if (genderParam === 'unisex') {
      list = list.filter((p) => p.gender === 'unisex');
    } else {
      list = list.filter((p) => p.gender === genderParam || p.gender === 'unisex');
    }
  }

  // 3. Bộ sưu tập
  if (collectionParam) {
    const q = collectionParam.toLowerCase();
    list = list.filter((p) => p.collectionName?.toLowerCase().includes(q));
  }

  // 4. Từ khóa tìm kiếm
  if (searchParam) {
    const q = searchParam.toLowerCase().trim();
    list = list.filter((p) =>
      p.name?.toLowerCase().includes(q) ||
      p.description?.toLowerCase().includes(q) ||
      p.shortDescription?.toLowerCase().includes(q) ||
      p.tags?.some((t) => t.toLowerCase().includes(q))
    );
  }

  // 5. Màu sắc
  if (colorParam) {
    const q = colorParam.toLowerCase();
    list = list.filter((p) => p.variants?.some((v) => v.colorName?.toLowerCase().includes(q)));
  }

  // 6. Kích cỡ
  if (sizeParam) {
    list = list.filter((p) => p.variants?.some((v) => v.size?.toLowerCase() === sizeParam.toLowerCase()));
  }

  // 7. Khoảng giá
  if (minPriceParam) {
    list = list.filter((p) => p.price >= Number(minPriceParam));
  }
  if (maxPriceParam) {
    list = list.filter((p) => p.price <= Number(maxPriceParam));
  }

  // 8. Tình trạng tồn kho
  if (availabilityParam === 'in_stock') {
    list = list.filter((p) => p.variants?.some((v) => v.stock > 0));
  }

  // 9. Sắp xếp
  if (sortParam === 'price_asc') {
    list.sort((a, b) => a.price - b.price);
  } else if (sortParam === 'price_desc') {
    list.sort((a, b) => b.price - a.price);
  } else if (sortParam === 'rating') {
    list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
  } else if (sortParam === 'best_seller' || sortParam === 'bestseller') {
    list.sort((a, b) => (b.totalSold || 0) - (a.totalSold || 0));
  }

  return list;
};

export const DEMO_ORDERS = [
  {
    _id: 'ord_1',
    orderNumber: '#ORD-9821',
    customerInfo: {
      fullName: 'Trần Khánh Linh',
      email: 'linh.tran@gmail.com',
      phone: '0912 345 678',
      address: { street: '128 Đồng Khởi', ward: 'Bến Nghé', district: 'Quận 1', city: 'TP. Hồ Chí Minh' }
    },
    items: [
      {
        product: {
          _id: 'prod_1',
          name: 'Áo Blazer Lãnh Phong Tuxedo',
          slug: 'ao-blazer-lanh-phong-tuxedo',
          images: [{ url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDehF3QUAzGzgPrXsLYEpyJCo05T9L_15PT792ud_nzQW8BMD0qOCN_cOhs0kr-nouSp5EDx1DsPqP0pk9e5nHfJ2dHOzuW81oC3pbnx0w0T9eSRIqMMg195TtmADih6zJIFsi2eDRw3Mbchrzm9yByC6Bb0KQXE4MtDYOwR0qnq9HcAchtW0Ix1zzoEbUz0BT59k7jqBSQ9XYCbeieC28T4ciU-AbXJPqixrn2msJ82PHtm417jGla' }]
        },
        variant: { sku: 'BLZ-BLK-S', colorName: 'Đen Obsidian', size: 'S' },
        quantity: 1,
        price: 3850000
      },
      {
        product: {
          _id: 'prod_2',
          name: 'Quần Xếp Ly Lụa Ivory Pleat',
          slug: 'quan-xep-ly-lua-ivory-pleat',
          images: [{ url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB7KOGCtol3SI6TYpSO9K0U1io76gBVzZ_gIOvUWIk2GpWasay8rDWqFHyVekq0y0FeRy2HQ4xD8PXpHCKxJ1bZiK2axwhNsAcHVpB_AUt2DGBr5iu_oq0Qp9bG9x0ScNeZYP1pvuo9g4yIvUw3MISMciEbXyI4HRjkte9E31pJwPgqDxf56tSr1fXZiQVVzRGI96Mj1TmUaS69xBEvQWkoa13OTrJ_eRj4liY0UgTH48cQtkTNVz6Z' }]
        },
        variant: { sku: 'PNT-WHT-M', colorName: 'Trắng Ngà Ivory', size: 'M' },
        quantity: 1,
        price: 2450000
      }
    ],
    subtotal: 6300000,
    shippingFee: 0,
    discountAmount: 0,
    totalAmount: 6300000,
    paymentMethod: 'VNPay QR',
    paymentStatus: 'paid',
    orderStatus: 'pending',
    carrier: { name: 'Giao Hàng Tiết Kiệm', trackingNumber: 'GHTK-9821-VN' },
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString()
  },
  {
    _id: 'ord_2',
    orderNumber: '#ORD-9820',
    customerInfo: {
      fullName: 'Nguyễn Đăng Quang',
      email: 'quang.nguyen@gmail.com',
      phone: '0908 123 456',
      address: { street: '45 Lý Thường Kiệt', ward: 'Trần Hưng Đạo', district: 'Hoàn Kiếm', city: 'Hà Nội' }
    },
    items: [
      {
        product: {
          _id: 'prod_6',
          name: 'Áo Tuxedo Nam Double-Breasted Obsidian',
          slug: 'ao-tuxedo-nam-double-breasted-obsidian',
          images: [{ url: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80' }]
        },
        variant: { sku: 'TXD-MEN-M', colorName: 'Đen Obsidian', size: 'M' },
        quantity: 1,
        price: 4200000
      }
    ],
    subtotal: 4200000,
    shippingFee: 0,
    discountAmount: 350000,
    totalAmount: 3850000,
    paymentMethod: 'COD',
    paymentStatus: 'pending',
    orderStatus: 'packaging',
    carrier: { name: 'Viettel Post', trackingNumber: 'VTP-4491-HN' },
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString()
  },
  {
    _id: 'ord_3',
    orderNumber: '#ORD-9818',
    customerInfo: {
      fullName: 'Vũ Hoàng Mai Anh',
      email: 'maianh.vu@gmail.com',
      phone: '0938 789 012',
      address: { street: '88 Bạch Đằng', ward: 'Hải Châu 1', district: 'Hải Châu', city: 'Đà Nẵng' }
    },
    items: [
      {
        product: {
          _id: 'prod_3',
          name: 'Đầm Lụa Midi Champagne Vesper',
          slug: 'dam-lua-midi-champagne-vesper',
          images: [{ url: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=800' }]
        },
        variant: { sku: 'DRS-GLD-S', colorName: 'Vàng Champagne', size: 'S' },
        quantity: 1,
        price: 3200000
      },
      {
        product: {
          _id: 'prod_5',
          name: 'Thắt Lưng Khóa Đồng Atelier Brass',
          slug: 'that-lung-khoa-dong-atelier-brass',
          images: [{ url: 'https://images.unsplash.com/photo-1624222247344-550fb60583dc?q=80&w=800' }]
        },
        variant: { sku: 'BLT-BRS-FREE', colorName: 'Nâu Cổ Điển', size: 'FreeSize' },
        quantity: 1,
        price: 1200000
      }
    ],
    subtotal: 4400000,
    shippingFee: 0,
    discountAmount: 0,
    totalAmount: 4400000,
    paymentMethod: 'Chuyển Khoản',
    paymentStatus: 'paid',
    orderStatus: 'shipping',
    carrier: { name: 'Giao Hàng Nhanh', trackingNumber: 'GHN-8182-DN' },
    createdAt: new Date(Date.now() - 3600000 * 14).toISOString()
  },
  {
    _id: 'ord_4',
    orderNumber: '#ORD-9815',
    customerInfo: {
      fullName: 'Lê Bảo Trâm',
      email: 'tram.le@gmail.com',
      phone: '0977 456 789',
      address: { street: '24 Thảo Điền', ward: 'Thảo Điền', district: 'TP. Thủ Đức', city: 'TP. Hồ Chí Minh' }
    },
    items: [
      {
        product: {
          _id: 'prod_7',
          name: 'Quần Âu Nam Sartorial Gurkha Trousers',
          slug: 'quan-au-nam-sartorial-gurkha-trousers',
          images: [{ url: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=800&q=80' }]
        },
        variant: { sku: 'GKH-BLK-M', colorName: 'Đen Obsidian', size: 'M' },
        quantity: 1,
        price: 2650000
      },
      {
        product: {
          _id: 'prod_8',
          name: 'Áo Sơ Mi Nam Poplin Ý Slim Fit',
          slug: 'ao-so-mi-nam-poplin-y-slim-fit',
          images: [{ url: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=800&q=80' }]
        },
        variant: { sku: 'SHT-MEN-M', colorName: 'Trắng Ngà Ivory', size: 'M' },
        quantity: 1,
        price: 2100000
      }
    ],
    subtotal: 4750000,
    shippingFee: 0,
    discountAmount: 0,
    totalAmount: 4750000,
    paymentMethod: 'VNPay QR',
    paymentStatus: 'paid',
    orderStatus: 'completed',
    carrier: { name: 'Giao Hàng Tiết Kiệm', trackingNumber: 'GHTK-1590-SG' },
    createdAt: new Date(Date.now() - 3600000 * 26).toISOString()
  },
  {
    _id: 'ord_5',
    orderNumber: '#ORD-9812',
    customerInfo: {
      fullName: 'Hoàng Nhật Minh',
      email: 'minh.hoang@gmail.com',
      phone: '0988 112 233',
      address: { street: '16 Phan Chu Trinh', ward: 'Vạn Thạnh', district: 'Nha Trang', city: 'Khánh Hòa' }
    },
    items: [
      {
        product: {
          _id: 'prod_4',
          name: 'Áo Sơ Mi Silk Poplin Oversized',
          slug: 'ao-so-mi-silk-poplin-oversized',
          images: [{ url: 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?q=80&w=800' }]
        },
        variant: { sku: 'SHT-WHT-S', colorName: 'Trắng Tinh Khiết', size: 'S' },
        quantity: 1,
        price: 1900000
      }
    ],
    subtotal: 1900000,
    shippingFee: 0,
    discountAmount: 0,
    totalAmount: 1900000,
    paymentMethod: 'Thẻ Tín Dụng',
    paymentStatus: 'paid',
    orderStatus: 'completed',
    carrier: { name: 'Viettel Post', trackingNumber: 'VTP-7712-KH' },
    createdAt: new Date(Date.now() - 3600000 * 48).toISOString()
  },
  {
    _id: 'ord_6',
    orderNumber: '#ORD-9808',
    customerInfo: {
      fullName: 'Phạm Thu Thảo',
      email: 'thao.pham@gmail.com',
      phone: '0966 334 455',
      address: { street: '92 Nguyễn Văn Cừ', ward: 'An Khánh', district: 'Ninh Kiều', city: 'Cần Thơ' }
    },
    items: [
      {
        product: {
          _id: 'prod_9',
          name: 'Chân Váy Bút Chì Lụa Tơ Tằm Bảo Lộc',
          slug: 'chan-vay-but-chi-lua-to-tam-bao-loc',
          images: [{ url: 'https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?auto=format&fit=crop&w=800&q=80' }]
        },
        variant: { sku: 'SKT-BLK-S', colorName: 'Đen Obsidian', size: 'S' },
        quantity: 1,
        price: 2150000
      }
    ],
    subtotal: 2150000,
    shippingFee: 0,
    discountAmount: 0,
    totalAmount: 2150000,
    paymentMethod: 'COD',
    paymentStatus: 'paid',
    orderStatus: 'completed',
    carrier: { name: 'Giao Hàng Tiết Kiệm', trackingNumber: 'GHTK-9081-CT' },
    createdAt: new Date(Date.now() - 3600000 * 72).toISOString()
  },
  {
    _id: 'ord_7',
    orderNumber: '#ORD-9805',
    customerInfo: {
      fullName: 'Đặng Tuấn Khang',
      email: 'khang.dang@gmail.com',
      phone: '0903 555 777',
      address: { street: '12 Lê Duẩn', ward: 'Bến Nghé', district: 'Quận 1', city: 'TP. Hồ Chí Minh' }
    },
    items: [
      {
        product: {
          _id: 'prod_10',
          name: 'Cà Vạt Lụa Jacquard Atelier Heritage',
          slug: 'ca-vat-lua-jacquard-atelier-heritage',
          images: [{ url: 'https://images.unsplash.com/photo-1589756823695-278bc923f962?auto=format&fit=crop&w=800&q=80' }]
        },
        variant: { sku: 'TIE-BLK-FREE', colorName: 'Đen Obsidian', size: 'FreeSize' },
        quantity: 1,
        price: 850000
      }
    ],
    subtotal: 850000,
    shippingFee: 0,
    discountAmount: 0,
    totalAmount: 850000,
    paymentMethod: 'Chuyển Khoản',
    paymentStatus: 'paid',
    orderStatus: 'completed',
    carrier: { name: 'Giao Hàng Nhanh', trackingNumber: 'GHN-6612-SG' },
    createdAt: new Date(Date.now() - 3600000 * 96).toISOString()
  },
  {
    _id: 'ord_8',
    orderNumber: '#ORD-9801',
    customerInfo: {
      fullName: 'Bùi Mai Phương',
      email: 'phuong.bui@gmail.com',
      phone: '0919 222 888',
      address: { street: '55 Tràng Tiền', ward: 'Tràng Tiền', district: 'Hoàn Kiếm', city: 'Hà Nội' }
    },
    items: [
      {
        product: {
          _id: 'prod_1',
          name: 'Áo Blazer Lãnh Phong Tuxedo',
          slug: 'ao-blazer-lanh-phong-tuxedo',
          images: [{ url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDehF3QUAzGzgPrXsLYEpyJCo05T9L_15PT792ud_nzQW8BMD0qOCN_cOhs0kr-nouSp5EDx1DsPqP0pk9e5nHfJ2dHOzuW81oC3pbnx0w0T9eSRIqMMg195TtmADih6zJIFsi2eDRw3Mbchrzm9yByC6Bb0KQXE4MtDYOwR0qnq9HcAchtW0Ix1zzoEbUz0BT59k7jqBSQ9XYCbeieC28T4ciU-AbXJPqixrn2msJ82PHtm417jGla' }]
        },
        variant: { sku: 'BLZ-BLK-M', colorName: 'Đen Obsidian', size: 'M' },
        quantity: 1,
        price: 3850000
      }
    ],
    subtotal: 3850000,
    shippingFee: 0,
    discountAmount: 0,
    totalAmount: 3850000,
    paymentMethod: 'VNPay QR',
    paymentStatus: 'paid',
    orderStatus: 'completed',
    carrier: { name: 'Viettel Post', trackingNumber: 'VTP-9921-HN' },
    createdAt: new Date(Date.now() - 3600000 * 120).toISOString()
  }
];

// Ma trận tồn kho phẳng được tạo trực tiếp từ DEMO_PRODUCTS
export const DEMO_INVENTORY_ITEMS = DEMO_PRODUCTS.flatMap((p) =>
  p.variants.map((v) => {
    const availableStock = Math.max(0, (v.stock || 0) - (v.reservedStock || 0));
    let stockStatus = 'in_stock';
    if (availableStock === 0) stockStatus = 'out_of_stock';
    else if (availableStock <= 5) stockStatus = 'low_stock';

    return {
      sku: v.sku,
      barcode: v.barcode || '8934002911',
      productId: p._id,
      productName: p.name,
      productSlug: p.slug,
      collectionName: p.collectionName,
      categoryName: p.category?.name || 'May Đo Cao Cấp',
      image: p.images?.[0]?.url || '',
      colorName: v.colorName,
      colorHex: v.colorHex,
      size: v.size,
      costPrice: v.costPrice || Math.round(v.price * 0.42),
      price: v.price,
      stock: v.stock,
      reservedStock: v.reservedStock || 0,
      availableStock,
      stockStatus
    };
  })
);

// Khách hàng demo khớp với đơn hàng
export const DEMO_CUSTOMERS = [
  {
    _id: 'usr_c1',
    name: 'Trần Khánh Linh',
    email: 'linh.tran@gmail.com',
    phone: '0912 345 678',
    role: 'customer',
    tier: 'VIP Platinum',
    totalSpend: 18500000,
    ordersCount: 5,
    isActive: true,
    createdAt: '2025-02-14T08:30:00.000Z'
  },
  {
    _id: 'usr_c2',
    name: 'Nguyễn Đăng Quang',
    email: 'quang.nguyen@gmail.com',
    phone: '0908 123 456',
    role: 'customer',
    tier: 'VIP Gold',
    totalSpend: 12600000,
    ordersCount: 3,
    isActive: true,
    createdAt: '2025-03-01T10:15:00.000Z'
  },
  {
    _id: 'usr_c3',
    name: 'Vũ Hoàng Mai Anh',
    email: 'maianh.vu@gmail.com',
    phone: '0938 789 012',
    role: 'customer',
    tier: 'VIP Gold',
    totalSpend: 9800000,
    ordersCount: 2,
    isActive: true,
    createdAt: '2025-04-12T14:20:00.000Z'
  },
  {
    _id: 'usr_c4',
    name: 'Lê Bảo Trâm',
    email: 'tram.le@gmail.com',
    phone: '0977 456 789',
    role: 'customer',
    tier: 'VIP Silver',
    totalSpend: 7200000,
    ordersCount: 2,
    isActive: true,
    createdAt: '2025-05-20T16:45:00.000Z'
  },
  {
    _id: 'usr_c5',
    name: 'Hoàng Nhật Minh',
    email: 'minh.hoang@gmail.com',
    phone: '0988 112 233',
    role: 'customer',
    tier: 'Member',
    totalSpend: 3800000,
    ordersCount: 1,
    isActive: true,
    createdAt: '2025-06-15T09:10:00.000Z'
  },
  {
    _id: 'usr_c6',
    name: 'Phạm Thu Thảo',
    email: 'thao.pham@gmail.com',
    phone: '0966 334 455',
    role: 'customer',
    tier: 'Member',
    totalSpend: 2150000,
    ordersCount: 1,
    isActive: true,
    createdAt: '2025-07-22T11:00:00.000Z'
  },
  {
    _id: 'usr_staff1',
    name: 'Quản Lý Kho Hàng',
    email: 'staff@atelier.vn',
    phone: '0988 999 888',
    role: 'staff',
    tier: 'Staff Admin',
    totalSpend: 0,
    ordersCount: 0,
    isActive: true,
    createdAt: '2025-01-01T08:00:00.000Z'
  },
  {
    _id: 'usr_admin1',
    name: 'Giám Đốc Vận Hành Atelier',
    email: 'admin@atelier.vn',
    phone: '0909 000 999',
    role: 'admin',
    tier: 'Super Admin',
    totalSpend: 0,
    ordersCount: 0,
    isActive: true,
    createdAt: '2025-01-01T00:00:00.000Z'
  }
];

// Mã giảm giá demo
export const DEMO_COUPONS = [
  {
    _id: 'cp_1',
    code: 'ATELIER10',
    description: 'Ưu đãi 10% tối đa 500.000₫ cho đơn từ 2.000.000₫',
    discountType: 'percentage',
    discountValue: 10,
    minOrderValue: 2000000,
    maxDiscount: 500000,
    usageLimit: 100,
    usedCount: 45,
    endDate: '2026-12-31',
    isActive: true
  },
  {
    _id: 'cp_2',
    code: 'VIP2024',
    description: 'Đặc quyền VIP giảm 15% tối đa 1.000.000₫ cho đơn từ 3.000.000₫',
    discountType: 'percentage',
    discountValue: 15,
    minOrderValue: 3000000,
    maxDiscount: 1000000,
    usageLimit: 50,
    usedCount: 18,
    endDate: '2026-12-31',
    isActive: true
  },
  {
    _id: 'cp_3',
    code: 'FREESHIP',
    description: 'Miễn phí giao hàng toàn quốc cho đơn từ 1.500.000₫',
    discountType: 'fixed',
    discountValue: 50000,
    minOrderValue: 1500000,
    maxDiscount: 50000,
    usageLimit: 200,
    usedCount: 88,
    endDate: '2026-12-31',
    isActive: true
  },
  {
    _id: 'cp_4',
    code: 'WELCOME100',
    description: 'Tặng 100.000₫ cho thành viên đăng ký mới',
    discountType: 'fixed',
    discountValue: 100000,
    minOrderValue: 1000000,
    maxDiscount: 1000000,
    usageLimit: 100,
    usedCount: 32,
    endDate: '2026-11-30',
    isActive: true
  },
  {
    _id: 'cp_5',
    code: 'HAUTE500',
    description: 'Giảm 500.000₫ cho đơn may đo Tuxedo & Suit từ 5.000.000₫',
    discountType: 'fixed',
    discountValue: 500000,
    minOrderValue: 5000000,
    maxDiscount: 500000,
    usageLimit: 30,
    usedCount: 12,
    endDate: '2026-12-15',
    isActive: true
  }
];

// Yêu cầu đổi trả demo
export const DEMO_RETURNS = [
  {
    _id: 'ret_1',
    returnNumber: '#RET-2401',
    order: { orderNumber: '#ORD-9818', totalAmount: 4400000 },
    customer: { name: 'Vũ Hoàng Mai Anh', email: 'maianh.vu@gmail.com', phone: '0938 789 012' },
    productName: 'Đầm Lụa Midi Champagne Vesper',
    reason: 'Đổi sang size M do mặc hơi ôm phần eo',
    status: 'approved',
    refundAmount: 0,
    resolutionNote: 'Đã gửi đổi size M qua bưu tá GHN',
    createdAt: new Date(Date.now() - 3600000 * 20).toISOString()
  },
  {
    _id: 'ret_2',
    returnNumber: '#RET-2402',
    order: { orderNumber: '#ORD-9805', totalAmount: 850000 },
    customer: { name: 'Đặng Tuấn Khang', email: 'khang.dang@gmail.com', phone: '0903 555 777' },
    productName: 'Cà Vạt Lụa Jacquard Atelier Heritage',
    reason: 'Khách muốn hoàn tiền do đã có mẫu cà vạt tương tự',
    status: 'refunded',
    refundAmount: 850000,
    resolutionNote: 'Đã hoàn tiền 850.000₫ về tài khoản ngân hàng của khách',
    createdAt: new Date(Date.now() - 3600000 * 70).toISOString()
  },
  {
    _id: 'ret_3',
    returnNumber: '#RET-2403',
    order: { orderNumber: '#ORD-9821', totalAmount: 6300000 },
    customer: { name: 'Trần Khánh Linh', email: 'linh.tran@gmail.com', phone: '0912 345 678' },
    productName: 'Áo Blazer Lãnh Phong Tuxedo',
    reason: 'Muốn đổi phối màu sang Cát Sa Mạc',
    status: 'pending',
    refundAmount: 0,
    resolutionNote: 'Đang chờ khách mang áo qua Boutique Đồng Khởi kiểm tra',
    createdAt: new Date(Date.now() - 3600000 * 4).toISOString()
  }
];

// Banner demo khớp với cửa hàng
export const DEMO_BANNERS = [
  {
    _id: 'ban_1',
    title: 'ATELIER RUNWAY 2024',
    subtitle: 'Kiến Trúc Haute Modern Trên Chất Liệu Thượng Hạng',
    badge: 'BỘ SƯU TẬP MỚI',
    ctaText: 'KHÁM PHÁ NGAY',
    ctaLink: '/catalog?collection=BST+Thu+Đông+2024',
    imageUrl: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=1600',
    position: 'hero',
    order: 1,
    isActive: true
  },
  {
    _id: 'ban_2',
    title: 'VÁY LỤA TƠ TẰM MULBERRY',
    subtitle: 'Đường Cắt Bias-Cut Tôn Vinh Vẻ Đẹp Quyến Rũ Tự Nhiên',
    badge: 'SIGNATURE EDITION',
    ctaText: 'XEM BỘ SƯU TẬP',
    ctaLink: '/catalog?category=vay-dam-lua',
    imageUrl: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?q=80&w=1600',
    position: 'category',
    order: 2,
    isActive: true
  },
  {
    _id: 'ban_3',
    title: 'SARTORIAL MENSWEAR SUITING',
    subtitle: 'Cấu Trúc Full-Canvas Định Hình Phong Thái Quý Ông Đích Thực',
    badge: 'MAY ĐO BESPOKE',
    ctaText: 'XEM THIẾT KẾ NAM',
    ctaLink: '/catalog?gender=men',
    imageUrl: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1600',
    position: 'promo',
    order: 3,
    isActive: true
  }
];

// Số liệu thống kê Dashboard đồng bộ hoàn toàn với các tập dữ liệu trên
export const DEMO_DASHBOARD_STATS = {
  totalRevenue: 1845200000,
  todayRevenue: 32250000,
  pendingOrders: 2, // Mã đơn chờ: #ORD-9821, #ORD-9820
  orderBreakdown: {
    total: 142,
    completed: 136,
    pending: 2,
    packaging: 1,
    shipping: 3
  },
  inventory: {
    totalSKUs: DEMO_INVENTORY_ITEMS.length,
    totalStock: DEMO_INVENTORY_ITEMS.reduce((sum, i) => sum + (i.availableStock || 0), 0),
    inStockSKUs: DEMO_INVENTORY_ITEMS.filter((i) => i.stockStatus === 'in_stock').length,
    lowStockSKUs: DEMO_INVENTORY_ITEMS.filter((i) => i.stockStatus === 'low_stock').length,
    outOfStockSKUs: DEMO_INVENTORY_ITEMS.filter((i) => i.stockStatus === 'out_of_stock').length
  },
  returnRate: '1.2%',
  totalCustomers: 520,
  recentOrders: DEMO_ORDERS.slice(0, 4),
  topProducts: DEMO_PRODUCTS.slice(0, 4)
};

