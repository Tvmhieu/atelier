import React, { useState } from 'react';
import { Link, useLocation, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const AdminLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [searchGlobal, setSearchGlobal] = useState('');
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

  // Khai báo toàn bộ mục menu kèm quyền truy cập theo vai trò (chỉ admin vs toàn bộ nhân viên)
  const allNavItems = [
    { name: 'Dashboard', path: '/admin', icon: 'dashboard', end: true, adminOnly: true },
    { name: 'Quản lý Banner', path: '/admin/banners', icon: 'ad_units', adminOnly: true },
    { name: 'Sản phẩm & Phân loại hàng', path: '/admin/products', icon: 'checkroom' },
    { name: 'Danh mục & Thuộc tính', path: '/admin/categories', icon: 'category' },
    { name: 'Đơn hàng', path: '/admin/orders', icon: 'receipt_long' },
    { name: 'Lịch Hẹn May Đo', path: '/admin/appointments', icon: 'calendar_month' },
    { name: 'Quản lý Kho', path: '/admin/inventory', icon: 'inventory_2' },
    { name: 'AI Dự báo & Nhập hàng', path: '/admin/forecast', icon: 'auto_graph' },
    { name: 'Khách hàng', path: '/admin/customers', icon: 'group' },
    { name: 'Voucher & Khuyến mãi', path: '/admin/coupons', icon: 'confirmation_number', adminOnly: true },
    { name: 'Đổi trả', path: '/admin/returns', icon: 'sync_alt' },
    { name: 'Thông Tin & Chi Nhánh', path: '/admin/settings', icon: 'store', adminOnly: true },
    { name: 'Báo cáo & Thống kê', path: '/admin/reports', icon: 'monitoring', adminOnly: true },
  ];

  // Nếu người dùng là nhân viên, ẩn hoàn toàn các mục chỉ dành cho admin
  const navItems = user?.role === 'staff'
    ? allNavItems.filter((item) => !item.adminOnly)
    : allNavItems;

  // Bảo vệ route: nếu nhân viên cố truy cập route bị khóa, chuyển hướng ngay về trang đơn hàng
  const isStaff = user?.role === 'staff';
  const lockedPathsForStaff = ['/admin', '/admin/reports', '/admin/settings', '/admin/coupons', '/admin/banners'];
  const isCurrentPathLocked = isStaff && (
    location.pathname === '/admin' ||
    lockedPathsForStaff.some((p) => p !== '/admin' && location.pathname.startsWith(p))
  );

  React.useEffect(() => {
    if (isCurrentPathLocked) {
      navigate('/admin/orders', { replace: true });
    }
  }, [isCurrentPathLocked, navigate]);

  const handleGlobalSearch = (e) => {
    e.preventDefault();
    if (searchGlobal.trim()) {
      navigate(`/admin/inventory?search=${encodeURIComponent(searchGlobal.trim())}`);
    }
  };

  return (
    <div className="bg-surface font-body-md text-body-md text-on-surface antialiased min-h-screen flex">
      {/* Thanh bên trái cố định theo bố cục Stitch code.html dòng 4-5 */}
      <aside className="fixed left-0 top-0 h-full w-72 bg-surface-container-low z-50 flex flex-col py-6 overflow-y-auto border-r border-surface-container-high/30">
        {/* Logo thương hiệu & nhãn vai trò */}
        <div className="px-6 mb-8 flex items-center justify-between">
          <Link className="flex items-center gap-2.5" to={isStaff ? "/admin/orders" : "/admin"}>
            <div className="h-8 w-8 rounded-lg bg-primary text-on-primary flex items-center justify-center font-bold text-sm tracking-widest border border-[#C5A880]/40 shadow-sm">
              A
            </div>
            <span className="font-headline-sm text-headline-sm uppercase text-on-surface tracking-wider font-semibold">
              ATELIER
            </span>
          </Link>
          <span className={`font-label-caps text-label-caps px-2 py-0.5 rounded font-bold uppercase tracking-wider ${
            isStaff ? 'bg-secondary text-on-secondary' : 'bg-primary text-on-primary'
          }`}>
            {isStaff ? 'NHÂN VIÊN' : 'ADMIN'}
          </span>
        </div>

        {/* Danh sách điều hướng */}
        <nav className="flex-1 px-3 space-y-1">
          {navItems.map((item) => {
            const isActive = item.end
              ? location.pathname === item.path
              : location.pathname.startsWith(item.path);

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-2.5 rounded transition-colors ${
                  isActive
                    ? 'bg-primary-container text-on-primary font-bold shadow-sm'
                    : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface font-body-md text-body-md'
                }`}
              >
                <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Nút chuyển về giao diện cửa hàng ở đáy */}
        <div className="px-4 pt-4 mt-auto border-t border-surface-container">
          <Link
            className="flex items-center gap-2 px-3 py-2 text-on-surface-variant hover:text-on-surface font-body-sm text-body-sm rounded hover:bg-surface-container transition-colors"
            to="/"
          >
            <span className="material-symbols-outlined text-[18px]">storefront</span>
            <span>Về lại Storefront</span>
          </Link>
        </div>
      </aside>

      {/* Khung nội dung chính thụt lề 72 (w-72) */}
      <div className="pl-72 w-full flex-1 flex flex-col min-h-screen">
        {/* Header cố định trên cùng theo Stitch code.html dòng 4 */}
        <header className="fixed top-0 left-72 right-0 h-16 bg-surface/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)] z-40 flex items-center justify-between px-8 border-b border-surface-container">
          {/* Ô tìm kiếm */}
          <div className="flex items-center gap-4">
            <form onSubmit={handleGlobalSearch} className="flex items-center bg-surface-container-low px-3 py-1.5 rounded w-72">
              <span className="material-symbols-outlined text-outline text-[18px] mr-2">search</span>
              <input
                className="bg-transparent text-on-surface font-body-sm text-body-sm focus:outline-none w-full placeholder:text-outline"
                placeholder="Tra cứu mã sản phẩm, đơn, khách..."
                type="text"
                value={searchGlobal}
                onChange={(e) => setSearchGlobal(e.target.value)}
              />
            </form>
          </div>

          {/* Tiện ích bên phải & hồ sơ quản trị */}
          <div className="flex items-center gap-space-md">
            <button className="text-on-surface-variant hover:text-on-surface p-1 relative" type="button" title="Thông báo hệ thống">
              <span className="material-symbols-outlined">notifications</span>
              <span className="absolute top-0 right-0 w-2 h-2 bg-error rounded-full"></span>
            </button>
            <button className="text-on-surface-variant hover:text-on-surface p-1" type="button" title="Trợ giúp vận hành">
              <span className="material-symbols-outlined">help</span>
            </button>

            {/* Nút mở menu hồ sơ */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                className="flex items-center gap-3 pl-4 focus:outline-none"
              >
                <div className="text-right hidden sm:block">
                  <span className="block font-body-sm text-body-sm font-semibold text-on-surface">
                    {user?.name || 'Atelier Administrator'}
                  </span>
                  <span className="block font-label-caps text-label-caps text-secondary font-bold">
                    {user?.role === 'admin' ? 'Super Admin' : 'Nhân Viên Kho'}
                  </span>
                </div>
                <img
                  alt="Profile"
                  className="w-8 h-8 rounded-full object-cover border border-surface-container-high bg-primary text-on-primary"
                  src={
                    user?.avatar ||
                    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='32' fill='%231C1917'/%3E%3Ctext x='50%25' y='54%25' dominant-baseline='middle' text-anchor='middle' fill='%23ffffff' font-family='sans-serif' font-weight='bold' font-size='26'%3EA%3C/text%3E%3C/svg%3E"
                  }
                  onError={(e) => {
                    e.currentTarget.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='32' fill='%231C1917'/%3E%3Ctext x='50%25' y='54%25' dominant-baseline='middle' text-anchor='middle' fill='%23ffffff' font-family='sans-serif' font-weight='bold' font-size='26'%3EA%3C/text%3E%3C/svg%3E";
                  }}
                />
              </button>

              {isProfileMenuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-surface-container-lowest rounded shadow-lg border border-surface-container py-2 z-50">
                  <Link
                    to="/account"
                    className="block px-4 py-2 text-body-sm text-on-surface hover:bg-surface-container"
                    onClick={() => setIsProfileMenuOpen(false)}
                  >
                    Xem Hồ Sơ Cá Nhân
                  </Link>
                  <button
                    onClick={() => {
                      logout();
                      navigate('/');
                    }}
                    className="w-full text-left px-4 py-2 text-body-sm text-error hover:bg-surface-container"
                  >
                    Đăng xuất
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Vùng nội dung chính theo Stitch */}
        <main className="relative pt-16 w-full min-h-screen px-8 py-8 bg-surface flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
