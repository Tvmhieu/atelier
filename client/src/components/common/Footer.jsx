import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [storeSettings, setStoreSettings] = useState(null);

  useEffect(() => {
    fetch('/api/settings/store')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.data) {
          setStoreSettings(data.data);
        }
      })
      .catch((err) => console.error('Lỗi khi tải thông tin footer:', err));
  }, []);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (newsletterEmail.includes('@')) {
      setSubscribed(true);
      setNewsletterEmail('');
      setTimeout(() => setSubscribed(false), 5000);
    }
  };

  const branches = storeSettings?.branches?.filter((b) => b.isActive !== false) || [];

  return (
    <footer className="bg-primary text-on-primary border-t border-surface-container-high/20 pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Lưới thương hiệu & tuyên ngôn */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-surface-container-high/15">
          {/* Tuyên ngôn thương hiệu (4 cột) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <span className="font-headline-md text-headline-md tracking-[0.2em] font-semibold text-on-primary uppercase">
                {storeSettings?.storeName?.split(' ')[0] || 'ATELIER'}
              </span>
              <span className="px-2 py-0.5 rounded bg-secondary-fixed text-on-secondary-fixed font-label-caps text-[10px] uppercase font-bold">
                HAUTE COUTURE
              </span>
            </div>
            <p className="text-body-sm text-outline-variant leading-relaxed pr-4">
              {storeSettings?.footerNote ||
                'Sinh ra từ sự giao thoa giữa nghệ thuật may đo đỉnh cao và phong cách Haute Modern tinh giản. Mỗi thiết kế của Atelier là một bản hòa tấu của cấu trúc phom dáng kiến trúc và chất liệu lụa, dạ thượng hạng.'}
            </p>
            <div className="pt-2 text-[12px] font-label-caps tracking-widest text-secondary uppercase">
              • PARIS • MILAN • SÀI GÒN • HÀ NỘI
            </div>
            {storeSettings?.hotline && (
              <div className="pt-1 text-body-sm text-secondary flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px]">call</span>
                <span className="font-semibold">Hotline: {storeSettings.hotline}</span>
              </div>
            )}
          </div>

          {/* Bộ sưu tập nhanh (2 cột) */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="font-label-caps text-label-caps uppercase tracking-widest text-secondary font-bold">
              BỘ SƯU TẬP
            </h4>
            <ul className="space-y-2 text-body-sm text-outline-variant font-medium">
              <li>
                <Link to="/catalog?category=ao-khoac-blazer" className="hover:text-on-primary transition-colors">
                  Áo Blazer & Tuxedo
                </Link>
              </li>
              <li>
                <Link to="/catalog?category=vay-dam-lua" className="hover:text-on-primary transition-colors">
                  Váy & Đầm Lụa Tơ Tằm
                </Link>
              </li>
              <li>
                <Link to="/catalog?category=quan-may-do" className="hover:text-on-primary transition-colors">
                  Quần May Đo Trousers
                </Link>
              </li>
              <li>
                <Link to="/catalog?category=ao-so-mi" className="hover:text-on-primary transition-colors">
                  Áo Sơ Mi Poplin Ý
                </Link>
              </li>
              <li>
                <Link to="/catalog?category=phu-kien-da" className="hover:text-on-primary transition-colors">
                  Phụ Kiện Da Thảo Mộc
                </Link>
              </li>
            </ul>
          </div>

          {/* Cửa Hàng & Chi Nhánh (3 cột) */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="font-label-caps text-label-caps uppercase tracking-widest text-secondary font-bold">
              HỆ THỐNG CỬA HÀNG
            </h4>
            <div className="space-y-3 text-body-sm text-outline-variant">
              {branches.length > 0 ? (
                branches.slice(0, 3).map((branch, idx) => (
                  <div key={idx}>
                    <p className="text-on-primary font-semibold">{branch.name}:</p>
                    <p>{branch.address}</p>
                    <p className="text-[12px] text-secondary">
                      {branch.phone && `SĐT: ${branch.phone} • `}Giờ mở cửa: {branch.openingHours || '09:30 - 21:30'}
                    </p>
                  </div>
                ))
              ) : (
                <>
                  <div>
                    <p className="text-on-primary font-semibold">Cửa Hàng Đồng Khởi - TP. Hồ Chí Minh:</p>
                    <p>68 Đồng Khởi, Phường Bến Nghé, Quận 1, TP.HCM</p>
                    <p className="text-[12px] text-secondary">Giờ mở cửa: 09:30 - 21:30</p>
                  </div>
                  <div>
                    <p className="text-on-primary font-semibold">Cửa Hàng Tràng Tiền - Hà Nội:</p>
                    <p>22 Tràng Tiền, Quận Hoàn Kiếm, Hà Nội</p>
                    <p className="text-[12px] text-secondary">Giờ mở cửa: 09:30 - 21:30</p>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Tư vấn & bản tin (3 cột) */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="font-label-caps text-label-caps uppercase tracking-widest text-secondary font-bold">
              ATELIER CONCIERGE
            </h4>
            <p className="text-body-sm text-outline-variant">
              Đăng ký nhận đặc quyền xem trước bộ sưu tập Private Release và nhận thông tin từ các Giám đốc Sáng tạo.
            </p>
            <form onSubmit={handleSubscribe} className="space-y-2">
              <div className="flex">
                <input
                  type="email"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Địa chỉ email thượng khách..."
                  required
                  className="bg-primary-container text-body-sm text-on-primary px-3 py-2 w-full focus:outline-none placeholder:text-outline-variant border border-surface-container-high/30"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-secondary hover:bg-secondary-fixed hover:text-on-secondary-fixed text-on-secondary font-label-caps text-[11px] uppercase tracking-wider transition-colors"
                >
                  Gửi
                </button>
              </div>
              {subscribed && (
                <p className="text-[12px] text-secondary-fixed animate-slide-down">
                  ✓ Cảm ơn bạn. Bạn đã trở thành khách mời danh dự của Atelier.
                </p>
              )}
            </form>
          </div>
        </div>

        {/* Phần chân trang phụ dưới cùng */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-[12px] text-outline-variant">
          <div>
            © {new Date().getFullYear()} ATELIER HAUTE MODERN COUTURE. Tất cả quyền được bảo lưu.
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <Link to="/policy" className="hover:text-on-primary transition-colors">Chính sách vận chuyển & đổi trả</Link>
            <Link to="/policy" className="hover:text-on-primary transition-colors">Bảo mật thông tin</Link>
            <Link to="/contact" className="hover:text-on-primary transition-colors">Chăm sóc khách hàng</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
