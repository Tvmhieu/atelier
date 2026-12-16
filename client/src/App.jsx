import React, { Suspense, lazy } from 'react';
import { Routes, Route, Outlet } from 'react-router-dom';
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import CartDrawer from './components/common/CartDrawer';

// Các trang cửa hàng
import HomePage from './pages/storefront/HomePage';
import CatalogPage from './pages/storefront/CatalogPage';
import ProductDetailPage from './pages/storefront/ProductDetailPage';
import CartPage from './pages/storefront/CartPage';
import CheckoutPage from './pages/storefront/CheckoutPage';
import OrderSuccessPage from './pages/storefront/OrderSuccessPage';
import VnpayReturnPage from './pages/storefront/VnpayReturnPage';
import AuthPage from './pages/storefront/AuthPage';
import AccountPage from './pages/storefront/AccountPage';
import { PolicyPage, ContactPage, NotFoundPage } from './pages/storefront/StaticPages';

// Admin Back-Office (lazy-loaded để giảm dung lượng bundle trang mua hàng)
const AdminLayout = lazy(() => import('./components/admin/AdminLayout'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const AdminProducts = lazy(() => import('./pages/admin/AdminProducts'));
const AdminCategories = lazy(() => import('./pages/admin/AdminCategories'));
const AdminOrders = lazy(() => import('./pages/admin/AdminOrders'));
const AdminInventory = lazy(() => import('./pages/admin/AdminInventory'));
const AdminCustomers = lazy(() => import('./pages/admin/AdminCustomers'));
const AdminBanners = lazy(() => import('./pages/admin/AdminBanners'));
const AdminCoupons = lazy(() => import('./pages/admin/AdminCoupons'));
const AdminReturns = lazy(() => import('./pages/admin/AdminReturns'));
const AdminReports = lazy(() => import('./pages/admin/AdminReports'));
const AdminAppointments = lazy(() => import('./pages/admin/AdminAppointments'));
const AdminSettings = lazy(() => import('./pages/admin/AdminSettings'));
const AdminForecast = lazy(() => import('./pages/admin/AdminForecast'));

const StorefrontLayout = () => {
  return (
    <div className="flex flex-col min-h-screen bg-surface">
      <Navbar />
      <CartDrawer />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

const App = () => {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-surface text-body-sm text-on-surface-variant">Đang tải...</div>}>
      <Routes>
      {/* Định tuyến giao diện cửa hàng */}
      <Route element={<StorefrontLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/catalog" element={<CatalogPage />} />
        <Route path="/product/:slugOrId" element={<ProductDetailPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/order-success/:orderNumber" element={<OrderSuccessPage />} />
        <Route path="/payment/vnpay-return" element={<VnpayReturnPage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/account" element={<AccountPage />} />
        <Route path="/policy" element={<PolicyPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      {/* Định tuyến trang quản trị */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminDashboard />} />
        <Route path="products" element={<AdminProducts />} />
        <Route path="categories" element={<AdminCategories />} />
        <Route path="orders" element={<AdminOrders />} />
        <Route path="inventory" element={<AdminInventory />} />
        <Route path="customers" element={<AdminCustomers />} />
        <Route path="banners" element={<AdminBanners />} />
        <Route path="coupons" element={<AdminCoupons />} />
        <Route path="returns" element={<AdminReturns />} />
        <Route path="appointments" element={<AdminAppointments />} />
        <Route path="settings" element={<AdminSettings />} />
        <Route path="reports" element={<AdminReports />} />
        <Route path="forecast" element={<AdminForecast />} />
      </Route>
    </Routes>
    </Suspense>
  );
};

export default App;
