import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import api from '../../services/api';
import { formatCurrency } from '../../utils/formatters';

const ANNOUNCEMENT_MESSAGES = [
  'MIỄN PHÍ GIAO HÀNG ĐƠN TỪ 2.000.000₫ • ĐỔI SIZE TẬN NƠI 7 NGÀY',
  'DỊCH VỤ MAY ĐO BESPOKE THEO SỐ ĐO • ĐẶT HẸN TRẢI NGHIỆM TẠI SHOWROOM',
  'TẶNG 10% CHO ĐƠN HÀNG ĐẦU TIÊN VỚI MÃ: ATELIER10'
];

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const { cart, openCart } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  // Search states
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const searchInputRef = useRef(null);
  const searchContainerRef = useRef(null);

  // Mobile menu & user dropdown states
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  // Announcement rotation
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);

  // Store Settings (dynamic hotline)
  const [storeSettings, setStoreSettings] = useState(null);

  // Order Tracking Quick Modal
  const [isTrackingModalOpen, setIsTrackingModalOpen] = useState(false);
  const [trackingCode, setTrackingCode] = useState('');

  // Auto rotate announcement messages every 4.5 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentMessageIndex((prev) => (prev + 1) % ANNOUNCEMENT_MESSAGES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  // Fetch store settings for hotline
  useEffect(() => {
    api.get('/settings/store')
      .then((res) => {
        if (res.success && res.settings) {
          setStoreSettings(res.settings);
        }
      })
      .catch(() => {});
  }, []);

  // Close menus on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsUserMenuOpen(false);
    setIsSearchOpen(false);
    setSearchResults([]);
  }, [location.pathname, location.search]);

  // Focus search input when opened
  useEffect(() => {
    if (isSearchOpen && searchInputRef.current) {
      setTimeout(() => searchInputRef.current?.focus(), 100);
    }
  }, [isSearchOpen]);

  // Click outside to close search dropdown
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target)) {
        setSearchResults([]);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced instant live search
  useEffect(() => {
    const term = searchQuery.trim();
    if (term.length < 2) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    const delayDebounce = setTimeout(async () => {
      try {
        const res = await api.get(`/products?search=${encodeURIComponent(term)}&limit=4`);
        if (res.success && res.products) {
          setSearchResults(res.products);
        } else {
          setSearchResults([]);
        }
      } catch (err) {
        setSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    }, 280);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/catalog?search=${encodeURIComponent(searchQuery.trim())}`);
      setIsSearchOpen(false);
      setSearchQuery('');
      setSearchResults([]);
    }
  };

  const handleQuickTrackOrder = (e) => {
    e.preventDefault();
    const code = trackingCode.trim().replace(/^#/, '');
    if (code) {
      setIsTrackingModalOpen(false);
      setTrackingCode('');
      navigate(`/order-success/${code}`);
    }
  };

  // Current query params for active tab checking
  const queryParams = new URLSearchParams(location.search);

  // Nav items: Clean luxury typography without distracting cheap badge pills
  const navItems = [
    {
      label: 'Tất Cả',
      path: '/catalog',
      isActive: location.pathname === '/catalog' && !queryParams.get('category') && !queryParams.get('gender') && !queryParams.get('collection')
    },
    {
      label: 'Nam',
      path: '/catalog?gender=men',
      isActive: location.pathname === '/catalog' && queryParams.get('gender') === 'men'
    },
    {
      label: 'Nữ',
      path: '/catalog?gender=women',
      isActive: location.pathname === '/catalog' && queryParams.get('gender') === 'women'
    },
    {
      label: 'Unisex',
      path: '/catalog?gender=unisex',
      isActive: location.pathname === '/catalog' && queryParams.get('gender') === 'unisex'
    },
    {
      label: 'Phụ Kiện',
      path: '/catalog?category=phu-kien-da',
      isActive: location.pathname === '/catalog' && queryParams.get('category') === 'phu-kien-da'
    },
    {
      label: 'BST',
      path: '/catalog?collection=BST+Thu+Đông+2024',
      isActive: location.pathname === '/catalog' && !!queryParams.get('collection')
    },
    {
      label: 'Hẹn May Đo',
      path: '/contact',
      isActive: location.pathname === '/contact'
    },
    {
      label: 'Chính Sách',
      path: '/policy',
      isActive: location.pathname === '/policy'
    }
  ];

  const hotline = storeSettings?.hotline || '1900 8899';

  return (
    <>
      {/* 1. Refined High-End Editorial Top Announcement Bar */}
      <div className="bg-[#121111] text-[#e5e2e1] text-[11px] font-medium tracking-[0.14em] uppercase py-2 px-4 sm:px-8 border-b border-white/5 select-none transition-colors">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          {/* Left: Quality ethos & VIP Concierge Hotline */}
          <div className="hidden lg:flex items-center gap-3 text-white/60">
            <span className="text-secondary-fixed-dim font-medium tracking-[0.16em]">
              THIẾT KẾ ĐỘC QUYỀN • CHẤT LIỆU CAO CẤP
            </span>
            <span className="text-white/20">•</span>
            <a
              href={`tel:${hotline.replace(/\s+/g, '')}`}
              className="hover:text-white transition-colors duration-200 flex items-center gap-1.5 font-label-numeric font-medium tracking-wider"
              title="Hotline chăm sóc đặc quyền"
            >
              <span className="material-symbols-outlined text-[13px] text-secondary-fixed-dim">call</span>
              <span>HOTLINE VIP {hotline}</span>
            </a>
          </div>

          {/* Center: Subtle, smooth auto-rotating editorial message */}
          <div className="mx-auto lg:mx-0 text-center text-[10px] sm:text-[11px] text-white/80 overflow-hidden h-4 flex items-center justify-center">
            <span
              key={currentMessageIndex}
              className="inline-block animate-fade-in transition-all duration-700 whitespace-nowrap tracking-[0.12em]"
            >
              {ANNOUNCEMENT_MESSAGES[currentMessageIndex]}
            </span>
          </div>

          {/* Right: Quick Utilities - Tra Cứu Đơn Hàng & Liên Hệ */}
          <div className="hidden lg:flex items-center gap-4 text-white/60 text-[11px]">
            <button
              onClick={() => setIsTrackingModalOpen(true)}
              className="hover:text-white transition-colors duration-200 flex items-center gap-1.5 tracking-widest"
              type="button"
            >
              <span className="material-symbols-outlined text-[13px] text-secondary-fixed-dim">local_shipping</span>
              <span>TRA CỨU ĐƠN HÀNG</span>
            </button>
            <span className="text-white/20">•</span>
            <Link to="/contact" className="hover:text-white transition-colors duration-200 tracking-widest">
              LIÊN HỆ
            </Link>
          </div>
        </div>
      </div>

      {/* 2. Main Sticky Header */}
      <header className="sticky top-0 left-0 right-0 z-40 bg-surface/98 backdrop-blur-md border-b border-surface-container transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          {/* Left: Mobile hamburger & Brand Logo */}
          <div className="flex items-center gap-3 sm:gap-6 flex-shrink-0">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 text-on-surface hover:text-secondary transition-colors"
              aria-label="Mở menu"
              type="button"
            >
              <span className="material-symbols-outlined text-[26px]">
                {isMobileMenuOpen ? 'close' : 'menu'}
              </span>
            </button>

            {/* Atelier Brand Logo */}
            <Link to="/" className="flex items-center gap-2.5 sm:gap-3 group">
              <img
                src="https://lh3.googleusercontent.com/aida/AEtjO1XA602p_TOe2TTRcYOzjBwr-pzsoEmqmV07WNz4v8XnGfi7zUIRtFvVNJd-ehDnw55gfPJDwKD3Wsj0_kQ0HiZPzOQY8YHee47Mn_F2jgCGPTv0lBiHqRCQuofCSlUgZLxoyn3CgmWh0mmw3RDpPNQp-dtvOtjSMmJjXwQd0WIP_5z97dYcoa4aPecY7xTuj5wFgFX-JwSyu1KFOWG5VVVOpvfl7HW_jyoqaj-n0qvw8GBAIVSbqGnmSJw"
                alt="Atelier Fashion Logo"
                className="h-8 sm:h-9 w-auto object-contain transition-transform group-hover:scale-105"
              />
              <div className="flex flex-col">
                <span className="font-editorial-serif text-xl sm:text-2xl font-bold uppercase text-on-surface tracking-[0.2em] leading-none">
                  ATELIER
                </span>
                <span className="text-[8px] sm:text-[9px] font-label-caps text-secondary tracking-[0.35em] uppercase mt-1">
                  Haute Modern
                </span>
              </div>
            </Link>
          </div>

          {/* Center: Desktop Navigation Links with Hẹn May Đo */}
          <nav className="hidden lg:flex items-center gap-5 xl:gap-7 h-full overflow-x-auto py-2">
            {navItems.map((item) => (
              <Link
                key={item.label}
                to={item.path}
                className={`font-label-caps text-[12px] xl:text-[13px] tracking-[0.09em] uppercase transition-all duration-150 relative py-2 whitespace-nowrap flex items-center ${
                  item.isActive
                    ? 'text-primary font-bold border-b-2 border-primary -mb-[2px]'
                    : 'text-on-surface-variant hover:text-primary font-medium'
                }`}
              >
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>

          {/* Right Utilities: Search, Admin, Account, Cart */}
          <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
            {/* Inline Quick Search with Live Suggestions */}
            <div className="relative" ref={searchContainerRef}>
              {isSearchOpen ? (
                <div className="relative">
                  <form
                    onSubmit={handleSearchSubmit}
                    className="flex items-center bg-surface-container px-3 py-1.5 rounded w-60 sm:w-72 border border-surface-container-high animate-fade-in shadow-sm"
                  >
                    <span className="material-symbols-outlined text-[18px] text-outline mr-2">search</span>
                    <input
                      ref={searchInputRef}
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Tìm blazer, lụa, áo vest..."
                      className="bg-transparent text-body-sm font-body-sm text-on-surface focus:outline-none w-full"
                    />
                    {isSearching ? (
                      <div className="w-4 h-4 border-2 border-secondary border-t-transparent rounded-full animate-spin mr-1"></div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setIsSearchOpen(false);
                          setSearchQuery('');
                          setSearchResults([]);
                        }}
                        className="text-outline hover:text-on-surface p-0.5"
                      >
                        <span className="material-symbols-outlined text-[16px]">close</span>
                      </button>
                    )}
                  </form>

                  {/* Live Search Instant Dropdown */}
                  {searchResults.length > 0 && (
                    <div className="absolute left-0 right-0 mt-2 bg-surface-container-lowest border border-surface-container rounded-lg shadow-2xl py-2 z-50 animate-slide-down">
                      <div className="px-3 py-1.5 text-[10px] font-label-caps uppercase text-outline tracking-wider border-b border-surface-container">
                        Gợi ý sản phẩm ({searchResults.length})
                      </div>
                      <div className="divide-y divide-surface-container">
                        {searchResults.map((item) => (
                          <Link
                            key={item._id || item.slug}
                            to={`/product/${item.slug || item._id}`}
                            onClick={() => {
                              setIsSearchOpen(false);
                              setSearchQuery('');
                              setSearchResults([]);
                            }}
                            className="flex items-center gap-3 px-3 py-2.5 hover:bg-surface-container transition-colors group"
                          >
                            <img
                              src={item.images?.[0]?.url || 'https://picsum.photos/80/100'}
                              alt={item.name}
                              className="w-10 h-12 object-cover rounded bg-surface-container flex-shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                              <p className="font-body-sm text-on-surface group-hover:text-secondary font-medium truncate">
                                {item.name}
                              </p>
                              <p className="font-label-numeric text-[12px] text-secondary font-semibold">
                                {formatCurrency(item.salePrice || item.regularPrice || 0)}
                              </p>
                            </div>
                          </Link>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={handleSearchSubmit}
                        className="w-full text-center py-2 text-[11px] font-label-caps uppercase text-secondary hover:underline border-t border-surface-container font-semibold"
                      >
                        Xem tất cả kết quả cho "{searchQuery}" →
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsSearchOpen(true)}
                  className="p-2 text-on-surface hover:text-secondary hover:bg-surface-container rounded transition-colors"
                  title="Tìm kiếm sản phẩm"
                >
                  <span className="material-symbols-outlined text-[22px]">search</span>
                </button>
              )}
            </div>

            {/* Admin Switch Portal if admin/staff */}
            {isAdmin && (
              <Link
                to={user?.role === 'staff' ? '/admin/orders' : '/admin'}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-primary text-on-primary font-label-caps text-[11px] uppercase tracking-wider hover:bg-secondary transition-colors shadow-sm"
                title={user?.role === 'staff' ? 'Vào ca xử lý đơn hàng' : 'Vào hệ thống Admin Back-office'}
              >
                <span className="material-symbols-outlined text-[16px]">
                  {user?.role === 'staff' ? 'inventory_2' : 'dashboard'}
                </span>
                <span>{user?.role === 'staff' ? 'Đơn Hàng' : 'Admin'}</span>
              </Link>
            )}

            {/* Account Dropdown */}
            <div className="relative">
              {user ? (
                <div>
                  <button
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    className="flex items-center gap-2 p-1.5 rounded hover:bg-surface-container transition-colors"
                    type="button"
                  >
                    <div className="w-8 h-8 rounded-full bg-secondary text-on-secondary flex items-center justify-center font-bold text-sm">
                      {user.name ? user.name.charAt(0).toUpperCase() : 'A'}
                    </div>
                    <span className="hidden xl:inline font-body-sm text-body-sm font-medium text-on-surface max-w-[90px] truncate">
                      {user.name.split(' ')[0]}
                    </span>
                  </button>

                  {isUserMenuOpen && (
                    <div
                      className="absolute right-0 mt-2 w-56 bg-surface-container-lowest rounded shadow-xl border border-surface-container-high py-2 z-50 animate-slide-down"
                      onMouseLeave={() => setIsUserMenuOpen(false)}
                    >
                      <div className="px-4 py-2 border-b border-surface-container">
                        <p className="font-semibold text-body-sm text-on-surface truncate">{user.name}</p>
                        <p className="text-[11px] text-on-surface-variant truncate">{user.email}</p>
                        <span className="inline-block mt-1 text-[9px] uppercase px-1.5 py-0.5 rounded bg-surface-container font-label-caps text-secondary font-bold">
                          {user.role === 'admin' ? 'Quản trị viên' : user.role === 'staff' ? 'Nhân viên vận hành' : 'Khách hàng VIP'}
                        </span>
                      </div>
                      <Link
                        to="/account"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center gap-2 px-4 py-2.5 text-body-sm text-on-surface hover:bg-surface-container transition-colors"
                      >
                        <span className="material-symbols-outlined text-[18px]">person</span>
                        <span>Hồ sơ & Đơn hàng</span>
                      </Link>
                      {isAdmin && (
                        <Link
                          to={user?.role === 'staff' ? '/admin/orders' : '/admin'}
                          onClick={() => setIsUserMenuOpen(false)}
                          className="flex items-center gap-2 px-4 py-2.5 text-body-sm text-secondary font-semibold hover:bg-surface-container transition-colors"
                        >
                          <span className="material-symbols-outlined text-[18px]">admin_panel_settings</span>
                          <span>{user?.role === 'staff' ? 'Vào xử lý đơn hàng' : 'Trang Quản Trị Admin'}</span>
                        </Link>
                      )}
                      <button
                        onClick={() => {
                          logout();
                          setIsUserMenuOpen(false);
                        }}
                        className="w-full text-left flex items-center gap-2 px-4 py-2.5 text-body-sm text-error hover:bg-surface-container transition-colors"
                        type="button"
                      >
                        <span className="material-symbols-outlined text-[18px]">logout</span>
                        <span>Đăng xuất</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  to="/auth"
                  className="p-2 text-on-surface hover:text-secondary transition-colors rounded hover:bg-surface-container"
                  title="Đăng nhập / Đăng ký"
                >
                  <span className="material-symbols-outlined text-[22px]">account_circle</span>
                </Link>
              )}
            </div>

            {/* Shopping Cart Button */}
            <button
              onClick={openCart}
              className="relative p-2 text-on-surface hover:text-secondary hover:bg-surface-container rounded transition-colors"
              title="Xem giỏ hàng"
              type="button"
            >
              <span className="material-symbols-outlined text-[24px]">shopping_bag</span>
              {cart.totalItems > 0 && (
                <span className="absolute top-1 right-0 w-5 h-5 bg-primary text-on-primary rounded-full text-[11px] font-bold flex items-center justify-center animate-pulse">
                  {cart.totalItems}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* 3. Mobile Navigation Drawer */}
        {isMobileMenuOpen && (
          <div className="lg:hidden bg-surface-container-lowest border-b border-surface-container-high px-6 py-6 space-y-2 max-h-[85vh] overflow-y-auto shadow-2xl animate-slide-down">
            {/* Quick search input in mobile menu */}
            <form onSubmit={handleSearchSubmit} className="mb-4 flex items-center bg-surface-container px-3 py-2 rounded">
              <span className="material-symbols-outlined text-[18px] text-outline mr-2">search</span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm sản phẩm..."
                className="bg-transparent text-body-sm font-body-sm text-on-surface focus:outline-none w-full"
              />
              {searchQuery && (
                <button type="submit" className="text-secondary font-bold text-xs uppercase ml-2">
                  Tìm
                </button>
              )}
            </form>

            <span className="font-label-caps text-[10px] text-secondary uppercase tracking-widest font-bold block pt-1 pb-1">
              DANH MỤC THỜI TRANG & DỊCH VỤ
            </span>

            {navItems.map((item) => (
              <Link
                key={item.label}
                to={item.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center justify-between py-3 px-3 rounded text-[14px] font-medium transition-colors ${
                  item.isActive
                    ? 'bg-primary text-on-primary font-bold'
                    : 'text-on-surface hover:bg-surface-container'
                }`}
              >
                <span>{item.label}</span>
              </Link>
            ))}

            <div className="pt-4 mt-2 border-t border-surface-container space-y-2">
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsTrackingModalOpen(true);
                }}
                className="w-full text-left flex items-center justify-between py-2 px-3 text-body-sm text-secondary font-semibold hover:bg-surface-container rounded"
              >
                <span className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px]">local_shipping</span>
                  <span>Tra cứu đơn hàng</span>
                </span>
                <span className="material-symbols-outlined text-[16px]">chevron_right</span>
              </button>

              <Link
                to="/policy"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block py-2 px-3 text-body-sm text-on-surface-variant hover:text-on-surface"
              >
                Chính Sách & May Đo Bespoke
              </Link>
              <Link
                to="/contact"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block py-2 px-3 text-body-sm text-on-surface-variant hover:text-on-surface"
              >
                Liên Hệ & Hệ Thống Boutique
              </Link>
              {isAdmin && (
                <Link
                  to={user?.role === 'staff' ? '/admin/orders' : '/admin'}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block text-center w-full py-2.5 bg-secondary text-on-secondary font-label-caps text-xs uppercase tracking-wider rounded font-bold"
                >
                  {user?.role === 'staff' ? 'Vào Xử Lý Đơn Hàng' : 'Vào Trang Quản Trị Admin'}
                </Link>
              )}
            </div>
          </div>
        )}
      </header>

      {/* 4. Quick Order Tracking Modal */}
      {isTrackingModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary/70 backdrop-blur-sm animate-fade-in">
          <div className="bg-surface-container-lowest max-w-md w-full rounded-xl border border-surface-container p-6 shadow-2xl relative animate-slide-down">
            <button
              onClick={() => setIsTrackingModalOpen(false)}
              className="absolute top-4 right-4 text-outline hover:text-on-surface p-1"
              type="button"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-secondary/10 text-secondary flex items-center justify-center">
                <span className="material-symbols-outlined text-[22px]">local_shipping</span>
              </div>
              <div>
                <h3 className="font-headline-sm text-headline-sm uppercase text-on-surface font-semibold">
                  Tra Cứu Đơn Hàng
                </h3>
                <p className="text-[12px] text-on-surface-variant">
                  Nhập mã đơn hàng nhận được khi mua sắm
                </p>
              </div>
            </div>

            <form onSubmit={handleQuickTrackOrder} className="space-y-4">
              <div>
                <label className="block text-[11px] font-label-caps uppercase text-outline mb-1.5 font-bold">
                  MÃ ĐƠN HÀNG (VD: ORD-9821 HOẶC 9821)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-outline material-symbols-outlined text-[18px]">
                    tag
                  </span>
                  <input
                    type="text"
                    value={trackingCode}
                    onChange={(e) => setTrackingCode(e.target.value)}
                    placeholder="ORD-9821..."
                    required
                    className="w-full pl-9 pr-3 py-2.5 border border-surface-container-high rounded bg-surface-container text-body-sm font-label-numeric font-semibold text-on-surface focus:outline-none focus:border-secondary uppercase"
                    autoFocus
                  />
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsTrackingModalOpen(false)}
                  className="flex-1 py-2.5 text-body-sm font-medium text-on-surface hover:bg-surface-container rounded border border-surface-container transition-colors"
                >
                  Đóng
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-primary text-on-primary hover:bg-secondary font-label-caps text-xs uppercase tracking-wider font-bold rounded shadow transition-colors"
                >
                  Tra cứu ngay
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
