import React, { useState } from 'react';
import { Link, useLocation, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const AdminLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [searchGlobal, setSearchGlobal] = useState('');
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

  // Define all menu items with role permission (admin only vs all staff)
  const allNavItems = [
    { name: 'Dashboard', path: '/admin', icon: 'dashboard', end: true, adminOnly: true },
    { name: 'Quản lý Banner', path: '/admin/banners', icon: 'ad_units', adminOnly: true },
    { name: 'Sản phẩm & Phân loại hàng', path: '/admin/products', icon: 'checkroom' },
    { name: 'Danh mục & Thuộc tính', path: '/admin/categories', icon: 'category' },
    { name: 'Đơn hàng', path: '/admin/orders', icon: 'receipt_long' },
    { name: 'Lịch Hẹn May Đo', path: '/admin/appointments', icon: 'calendar_month' },
    { name: 'Quản lý Kho', path: '/admin/inventory', icon: 'inventory_2' },
    { name: 'Khách hàng', path: '/admin/customers', icon: 'group' },
    { name: 'Voucher & Khuyến mãi', path: '/admin/coupons', icon: 'confirmation_number', adminOnly: true },
    { name: 'Đổi trả', path: '/admin/returns', icon: 'sync_alt' },
    { name: 'Thông Tin & Chi Nhánh', path: '/admin/settings', icon: 'store', adminOnly: true },
    { name: 'Báo cáo & Thống kê', path: '/admin/reports', icon: 'monitoring', adminOnly: true },
  ];

  // If user is staff, completely hide admin-only items
  const navItems = user?.role === 'staff'
    ? allNavItems.filter((item) => !item.adminOnly)
    : allNavItems;

  // Route protection guard: If staff tries to access locked routes, redirect immediately to orders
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
      {/* Fixed Left Sidebar matching Stitch code.html lines 4-5 */}
      <aside className="fixed left-0 top-0 h-full w-72 bg-surface-container-low z-50 flex flex-col py-6 overflow-y-auto border-r border-surface-container-high/30">
        {/* Brand logo & role pill */}
        <div className="px-6 mb-8 flex items-center justify-between">
          <Link className="flex items-center gap-2" to={isStaff ? "/admin/orders" : "/admin"}>
            <img
              alt="Atelier Fashion Logo"
              className="h-7 w-auto object-contain"
              src="https://lh3.googleusercontent.com/aida/AEtjO1XA602p_TOe2TTRcYOzjBwr-pzsoEmqmV07WNz4v8XnGfi7zUIRtFvVNJd-ehDnw55gfPJDwKD3Wsj0_kQ0HiZPzOQY8YHee47Mn_F2jgCGPTv0lBiHqRCQuofCSlUgZLxoyn3CgmWh0mmw3RDpPNQp-dtvOtjSMmJjXwQd0WIP_5z97dYcoa4aPecY7xTuj5wFgFX-JwSyu1KFOWG5VVVOpvfl7HW_jyoqaj-n0qvw8GBAIVSbqGnmSJw"
            />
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

        {/* Navigation list */}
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

        {/* Bottom storefront switch */}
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

      {/* Main Container offset by 72 (w-72) */}
      <div className="pl-72 w-full flex-1 flex flex-col min-h-screen">
        {/* Fixed Top Header matching Stitch code.html lines 4 */}
        <header className="fixed top-0 left-72 right-0 h-16 bg-surface/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)] z-40 flex items-center justify-between px-8 border-b border-surface-container">
          {/* Search box */}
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

          {/* Right utilities & Admin profile */}
          <div className="flex items-center gap-space-md">
            <button className="text-on-surface-variant hover:text-on-surface p-1 relative" type="button" title="Thông báo hệ thống">
              <span className="material-symbols-outlined">notifications</span>
              <span className="absolute top-0 right-0 w-2 h-2 bg-error rounded-full"></span>
            </button>
            <button className="text-on-surface-variant hover:text-on-surface p-1" type="button" title="Trợ giúp vận hành">
              <span className="material-symbols-outlined">help</span>
            </button>

            {/* Profile trigger */}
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
                  className="w-8 h-8 rounded-full object-cover border border-surface-container-high"
                  src={
                    user?.avatar ||
                    'https://lh3.googleusercontent.com/aida-public/AB6AXuC7tbHjlC_j3F9BsofIEI2pN-QIdumt0XMAyW4NQteY-rOUfn9_IQaa60591M_OwjJ-8iVt6YL8p6CVFEuIjYlffpvD0ctVPvm80TroGLJXMjfUVbPyCReh7VsX-UeC8sW39UqoxvR80-uEzPLkxgK5-h4T77MsFc1Ockskw64heGc69sGg7Ejszdj6oPkE0Y-HY3lSGT-1v9T9OfvVYry-dOiHeII7Jhq85ooyRh7IShmNkj5A0sgy'
                  }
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

        {/* Main Content Area matching Stitch */}
        <main className="relative pt-16 w-full min-h-screen px-8 py-8 bg-surface flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
