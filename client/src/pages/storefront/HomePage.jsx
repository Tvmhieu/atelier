import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import ProductCard from '../../components/storefront/ProductCard';
import { DEMO_CATEGORIES, DEMO_PRODUCTS } from '../../utils/demoData';

const HomePage = () => {
  const [banners, setBanners] = useState([]);
  const [categories, setCategories] = useState(DEMO_CATEGORIES);
  const [newArrivals, setNewArrivals] = useState(DEMO_PRODUCTS.slice(0, 4));
  const [bestSellers, setBestSellers] = useState(DEMO_PRODUCTS.slice(1, 5));
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [bannersRes, categoriesRes, newArrRes, bestSellRes] = await Promise.all([
          api.get('/banners').catch(() => ({ banners: [] })),
          api.get('/categories').catch(() => ({ categories: [] })),
          api.get('/products?tag=autumn&limit=4').catch(() => ({ products: [] })),
          api.get('/products?sort=best_seller&limit=4').catch(() => ({ products: [] }))
        ]);

        if (bannersRes.banners && bannersRes.banners.length > 0) {
          setBanners(bannersRes.banners);
        }
        if (categoriesRes.categories && categoriesRes.categories.length > 0) {
          setCategories(categoriesRes.categories);
        }
        if (newArrRes.products && newArrRes.products.length > 0) {
          setNewArrivals(newArrRes.products);
        }
        if (bestSellRes.products && bestSellRes.products.length > 0) {
          setBestSellers(bestSellRes.products);
        }
      } catch (err) {
        console.warn('Error fetching homepage data:', err.message);
      }
    };

    loadHomeData();
  }, []);

  const heroBanner = banners[0] || {
    title: 'HAUTE MODERN EDITORIAL 2024',
    subtitle: 'Nghệ thuật may đo cấu trúc hòa quyện cùng xúc cảm lụa thượng hạng.',
    badge: 'BST MỚI • THU ĐÔNG 2024',
    ctaText: 'KHÁM PHÁ BỘ SƯU TẬP',
    ctaLink: '/catalog',
    imageUrl: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=1600'
  };

  return (
    <div className="space-y-16 lg:space-y-24 pb-20">
      {/* 1. High-End Editorial Split Hero Section (Stitch & Vogue Cover inspired) */}
      <section className="relative w-full bg-[#0d0c0c] text-[#fbf8fc] overflow-hidden border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Left 6 Columns: Editorial Typography & Atelier Manifesto */}
            <div className="lg:col-span-6 space-y-6 sm:space-y-8 z-10">
              <div className="inline-flex items-center gap-3">
                <span className="h-px w-8 bg-secondary-fixed-dim"></span>
                <span className="font-label-caps text-[11px] uppercase tracking-[0.28em] text-secondary-fixed-dim font-medium">
                  {heroBanner.badge || 'ATELIER COUTURE 2024'}
                </span>
              </div>

              <div className="space-y-3">
                <h1 className="font-editorial-serif text-4xl sm:text-5xl xl:text-6xl uppercase tracking-[-0.02em] leading-[1.08] text-white">
                  Nghệ Thuật <br />
                  <span className="italic font-light text-secondary-fixed-dim">May Đo</span> Độc Bản
                </h1>
                <p className="text-body-md text-white/70 font-light leading-relaxed max-w-lg pt-2">
                  {heroBanner.subtitle || 'Từng đường kim mũi chỉ là sự kết tinh giữa di sản may đo Savile Row và tinh thần đương đại tối giản.'}
                </p>
              </div>

              {/* Editorial Material Specs Minimal Table */}
              <div className="grid grid-cols-3 gap-4 py-4 border-y border-white/10 text-white/80">
                <div>
                  <span className="block text-[10px] font-label-caps uppercase text-white/40 tracking-wider">CHẤT LIỆU</span>
                  <span className="text-[12px] font-medium tracking-wide">Lụa & Cashmere</span>
                </div>
                <div>
                  <span className="block text-[10px] font-label-caps uppercase text-white/40 tracking-wider">CHẾ TÁC</span>
                  <span className="text-[12px] font-medium tracking-wide">48h Khâu Tay</span>
                </div>
                <div>
                  <span className="block text-[10px] font-label-caps uppercase text-white/40 tracking-wider">ĐỘC BẢN</span>
                  <span className="text-[12px] font-medium tracking-wide">Theo Số Đo</span>
                </div>
              </div>

              {/* Call to Actions */}
              <div className="pt-2 flex flex-wrap items-center gap-4">
                <Link
                  to={heroBanner.ctaLink || '/catalog'}
                  className="px-8 py-3.5 bg-white text-black font-label-caps text-xs uppercase tracking-[0.16em] font-semibold hover:bg-secondary-fixed-dim hover:text-black transition-colors shadow-lg"
                >
                  {heroBanner.ctaText || 'KHÁM PHÁ BỘ SƯU TẬP'}
                </Link>
                <Link
                  to="/contact"
                  className="px-6 py-3.5 border border-white/30 text-white font-label-caps text-xs uppercase tracking-[0.16em] hover:bg-white/10 transition-colors"
                >
                  ĐẶT HẸN MAY ĐO
                </Link>
              </div>
            </div>

            {/* Right 6 Columns: Architectural Portrait Image Frame */}
            <div className="lg:col-span-6 relative flex justify-center lg:justify-end">
              <div className="relative w-full max-w-lg aspect-[3/4] overflow-hidden bg-neutral-900 border border-white/10 shadow-2xl group">
                <img
                  src={heroBanner.imageUrl || 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=1600'}
                  alt={heroBanner.title}
                  className="w-full h-full object-cover object-top filter brightness-[0.92] contrast-[1.05] transition-transform duration-1000 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
                
                {/* Minimalist Lookbook Floating Pill */}
                <div className="absolute bottom-6 left-6 right-6 p-4 bg-black/60 backdrop-blur-md border border-white/10 flex items-center justify-between">
                  <div>
                    <span className="block text-[9px] font-label-caps uppercase text-white/50 tracking-widest">LOOKBOOK ARCHIVE</span>
                    <span className="text-body-sm font-editorial-serif text-white uppercase tracking-wider">Tuxedo Noir Silk 2024</span>
                  </div>
                  <Link
                    to="/catalog?category=ao-khoac-blazer"
                    className="text-[11px] font-label-caps text-secondary-fixed-dim hover:text-white uppercase tracking-widest flex items-center gap-1 font-semibold"
                  >
                    <span>Xem Mẫu</span>
                    <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Material Story Marquee Bar under Hero */}
        <div className="border-t border-white/10 py-3 bg-black text-white/60 text-[10px] sm:text-[11px] font-label-caps tracking-[0.2em] uppercase overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 flex flex-wrap items-center justify-between gap-4">
            <span className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-secondary-fixed-dim"></span>100% LỤA TƠ TẰM TỰ NHIÊN</span>
            <span className="hidden sm:flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-secondary-fixed-dim"></span>LEN CASHMERE NHẬP KHẨU Ý</span>
            <span className="hidden md:flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-secondary-fixed-dim"></span>KHÂU TAY THỦ CÔNG 48H</span>
            <span className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-secondary-fixed-dim"></span>CHỈNH SỐ ĐO MIỄN PHÍ TRỌN ĐỜI</span>
          </div>
        </div>
      </section>

      {/* 2. Asymmetric Bento Grid Categories (Busts the generic 4-equal cards trap) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 pb-4 border-b border-surface-container-high">
          <div>
            <span className="font-label-caps text-label-caps uppercase text-secondary tracking-widest block mb-1">
              TUYỂN TẬP MAY ĐO
            </span>
            <h2 className="font-headline-md text-headline-md text-on-surface font-semibold">
              Danh Mục Trọng Tâm
            </h2>
          </div>
          <Link
            to="/catalog"
            className="text-body-sm font-semibold text-secondary hover:text-on-surface flex items-center gap-1"
          >
            <span>Xem tất cả danh mục</span>
            <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
          </Link>
        </div>

        {/* Curated Bento Layout */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          {/* Card 1: Dominant Hero Category (Span 7 cols) */}
          <Link
            to="/catalog?category=ao-khoac-blazer"
            className="group relative md:col-span-7 h-[360px] sm:h-[440px] overflow-hidden bg-neutral-900 border border-surface-container block"
          >
            <img
              src="https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=1000"
              alt="Áo Khoác & Blazer Tuxedo"
              className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 text-white">
              <span className="font-label-caps text-[10px] text-secondary-fixed uppercase tracking-[0.2em] block mb-1.5 font-bold">
                TÂM ĐIỂM BỘ SƯU TẬP
              </span>
              <h3 className="font-editorial-serif text-2xl sm:text-3xl uppercase tracking-wide">
                Áo Khoác & Tuxedo Blazer
              </h3>
              <p className="text-body-sm text-white/70 mt-1.5 max-w-md line-clamp-2">
                Cấu trúc ve áo sắc nét kết hợp cùng vải dạ len Ý cao cấp tôn vinh phong thái lịch lãm.
              </p>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-label-caps text-secondary-fixed-dim uppercase tracking-wider font-semibold mt-3 group-hover:translate-x-1 transition-transform">
                Khám phá bộ sưu tập →
              </span>
            </div>
          </Link>

          {/* Right Column Bento (Span 5 cols with 2 stacked cards) */}
          <div className="md:col-span-5 grid grid-cols-1 gap-5">
            {/* Card 2: Đầm Dạ Hội & Váy Lụa */}
            <Link
              to="/catalog?category=vay-dam-thiet-ke"
              className="group relative h-[172px] sm:h-[210px] overflow-hidden bg-neutral-900 border border-surface-container block"
            >
              <img
                src="https://images.unsplash.com/photo-1539109136881-3be0616acf4b?q=80&w=800"
                alt="Váy & Đầm Thiết Kế"
                className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                <span className="font-label-caps text-[9px] text-secondary-fixed uppercase tracking-wider block font-bold">
                  THỜI TRANG NỮ
                </span>
                <h3 className="font-editorial-serif text-xl uppercase tracking-wide">
                  Váy & Đầm Dạ Hội Lụa
                </h3>
              </div>
            </Link>

            {/* Card 3: Phụ Kiện Da & Bespoke Tailoring */}
            <Link
              to="/catalog?category=phu-kien-da"
              className="group relative h-[172px] sm:h-[210px] overflow-hidden bg-neutral-900 border border-surface-container block"
            >
              <img
                src="https://images.unsplash.com/photo-1548036328-c9fa89d128fa?q=80&w=800"
                alt="Phụ Kiện Da Thủ Công"
                className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                <span className="font-label-caps text-[9px] text-secondary-fixed uppercase tracking-wider block font-bold">
                  THỦ CÔNG MỸ NGHỆ
                </span>
                <h3 className="font-editorial-serif text-xl uppercase tracking-wide">
                  Túi & Phụ Kiện Da Thượng Hạng
                </h3>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* New Arrivals (BST Thu Đông) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 pb-4 border-b border-surface-container-high">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-label-caps text-label-caps uppercase text-secondary tracking-widest">
                Bộ Sưu Tập Mới
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
              <span className="font-label-caps text-label-caps text-on-surface-variant">Autumn / Winter</span>
            </div>
            <h2 className="font-headline-md text-headline-md text-on-surface font-semibold">
              BST Thu Đông 2024: Sự Trầm Mặc Kiêu Hãnh
            </h2>
          </div>
          <Link
            to="/catalog?collection=BST+Thu+Đông+2024"
            className="text-body-sm font-semibold text-secondary hover:text-on-surface flex items-center gap-1"
          >
            <span>Khám phá toàn bộ BST</span>
            <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {newArrivals.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </section>

      {/* Asymmetric Editorial Lookbook Section (Strictly matching DESIGN.md) */}
      <section className="bg-surface-container-low py-20 border-y border-surface-container-high">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* 7-column staggered editorial image */}
            <div className="lg:col-span-7 relative">
              <div className="relative aspect-[4/5] sm:aspect-[16/11] overflow-hidden bg-surface shadow-xl">
                <img
                  src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=1200"
                  alt="Atelier Craftsmanship and Atelier Studio"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="hidden sm:block absolute -bottom-6 -right-6 w-48 h-56 bg-surface-container-lowest p-3 shadow-2xl border border-surface-container-high">
                <img
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuDehF3QUAzGzgPrXsLYEpyJCo05T9L_15PT792ud_nzQW8BMD0qOCN_cOhs0kr-nouSp5EDx1DsPqP0pk9e5nHfJ2dHOzuW81oC3pbnx0w0T9eSRIqMMg195TtmADih6zJIFsi2eDRw3Mbchrzm9yByC6Bb0KQXE4MtDYOwR0qnq9HcAchtW0Ix1zzoEbUz0BT59k7jqBSQ9XYCbeieC28T4ciU-AbXJPqixrn2msJ82PHtm417jGla"
                  alt="Detail wool"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* 5-column quiet editorial narrative */}
            <div className="lg:col-span-5 space-y-6">
              <div className="space-y-2">
                <span className="font-label-caps text-label-caps uppercase text-secondary tracking-[0.2em] block">
                  TRIẾT LÝ SÁNG TẠO
                </span>
                <h3 className="font-editorial-serif text-3xl sm:text-4xl text-on-surface leading-snug">
                  Đường May Độc Bản Của Sự Tinh Giản
                </h3>
              </div>

              <p className="text-body-md text-on-surface-variant leading-relaxed">
                Chúng tôi không chạy theo xu hướng nhất thời. Tại xưởng may Atelier, mỗi chiếc áo Blazer Tuxedo hay chiếc đầm lụa tơ tằm đều trải qua hơn 48 giờ khâu tay tỉ mỉ bởi những nghệ nhân có hơn hai thập kỷ kinh nghiệm may đo âu phục.
              </p>

              <div className="grid grid-cols-2 gap-4 pt-2 border-t border-surface-container-high">
                <div>
                  <span className="block font-headline-md font-bold text-on-surface">100%</span>
                  <span className="text-[12px] text-on-surface-variant">Lụa & Len Cashmere Nhập Khẩu</span>
                </div>
                <div>
                  <span className="block font-headline-md font-bold text-on-surface">48+ Giờ</span>
                  <span className="text-[12px] text-on-surface-variant">Chế Tác Thủ Công Cho Mỗi Tác Phẩm</span>
                </div>
              </div>

              <div className="pt-2">
                <Link to="/contact" className="btn-atelier-primary">
                  Đặt Lịch May Đo Riêng
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Best Sellers Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 pb-4 border-b border-surface-container-high">
          <div>
            <span className="font-label-caps text-label-caps uppercase text-secondary tracking-widest block mb-1">
              Thiết Kế Biểu Tượng
            </span>
            <h2 className="font-headline-md text-headline-md text-on-surface font-semibold">
              Sản Phẩm Bán Chạy Nhất
            </h2>
          </div>
          <Link
            to="/catalog?sort=best_seller"
            className="text-body-sm font-semibold text-secondary hover:text-on-surface flex items-center gap-1"
          >
            <span>Xem tất cả sản phẩm bán chạy</span>
            <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {bestSellers.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </section>

      {/* VIP Concierge Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-primary text-on-primary p-8 sm:p-12 lg:p-16 flex flex-col md:flex-row items-center justify-between gap-8 rounded-sm">
          <div className="space-y-3 max-w-xl">
            <span className="font-label-caps text-label-caps uppercase text-secondary-fixed tracking-widest">
              ĐẶC QUYỀN THƯỢNG KHÁCH
            </span>
            <h3 className="font-editorial-serif text-3xl sm:text-4xl text-on-primary">
              Trải Nghiệm Thử Đồ Tại Nhà Riêng Cùng Stylist
            </h3>
            <p className="text-body-md text-outline-variant">
              Khách hàng VIP tại TP.HCM và Hà Nội có thể yêu cầu mang tối đa 5 trang phục may đo tới tận tư gia hoặc văn phòng để thử đồ cùng chuyên viên tạo mẫu riêng.
            </p>
          </div>
          <Link
            to="/contact"
            className="btn-atelier-primary bg-secondary text-on-secondary hover:bg-secondary-fixed hover:text-on-secondary-fixed whitespace-nowrap px-8 py-4 text-xs font-bold"
          >
            ĐĂNG KÝ TRẢI NGHIỆM VIP
          </Link>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
