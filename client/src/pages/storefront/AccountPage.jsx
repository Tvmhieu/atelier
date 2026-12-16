import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { formatCurrency, formatDate, getOrderStatusInfo, getPaymentMethodLabel } from '../../utils/formatters';

const AccountPage = () => {
  const navigate = useNavigate();
  const { user, logout, refreshUser, isAdmin } = useAuth();

  const [activeTab, setActiveTab] = useState('orders'); // 'orders' (đơn hàng) | 'addresses' (địa chỉ) | 'profile' (hồ sơ) | 'password' (mật khẩu)
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  // Trạng thái biểu mẫu địa chỉ
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [newAddress, setNewAddress] = useState({
    fullName: '',
    phone: '',
    street: '',
    ward: '',
    district: '',
    city: 'TP. Hồ Chí Minh',
    isDefault: false
  });

  // Trạng thái biểu mẫu hồ sơ
  const [profileName, setProfileName] = useState(user?.name || '');
  const [profilePhone, setProfilePhone] = useState(user?.phone || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const [feedbackMessage, setFeedbackMessage] = useState(null);

  useEffect(() => {
    if (!user) {
      navigate('/auth');
    }
  }, [user, navigate]);

  // Tải danh sách đơn hàng
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoadingOrders(true);
        const res = await api.get('/orders/my-orders');
        if (res.success) setOrders(res.orders || []);
      } catch (err) {
        console.warn('Orders fetch error:', err.message);
      } finally {
        setLoadingOrders(false);
      }
    };

    if (user) fetchOrders();
  }, [user]);

  const showNotification = (type, text) => {
    setFeedbackMessage({ type, text });
    setTimeout(() => setFeedbackMessage(null), 4000);
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      const res = await api.put('/auth/profile', {
        name: profileName,
        phone: profilePhone
      });
      if (res.success) {
        await refreshUser();
        showNotification('success', 'Cập nhật thông tin tài khoản thành công.');
      }
    } catch (err) {
      showNotification('error', err.message);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    try {
      const res = await api.put('/auth/change-password', {
        currentPassword,
        newPassword
      });
      if (res.success) {
        setCurrentPassword('');
        setNewPassword('');
        showNotification('success', 'Đổi mật khẩu thành công.');
      }
    } catch (err) {
      showNotification('error', err.message);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/auth/addresses', newAddress);
      if (res.success) {
        await refreshUser();
        setShowAddAddress(false);
        setNewAddress({
          fullName: '',
          phone: '',
          street: '',
          ward: '',
          district: '',
          city: 'TP. Hồ Chí Minh',
          isDefault: false
        });
        showNotification('success', 'Đã thêm địa chỉ giao hàng mới.');
      }
    } catch (err) {
      showNotification('error', err.message);
    }
  };

  const handleDeleteAddress = async (id) => {
    try {
      const res = await api.delete(`/auth/addresses/${id}`);
      if (res.success) {
        await refreshUser();
        showNotification('success', 'Đã xóa địa chỉ thành công.');
      }
    } catch (err) {
      showNotification('error', err.message);
    }
  };

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm('Quý khách có chắc chắn muốn hủy đơn hàng này?')) return;
    try {
      const res = await api.put(`/orders/${orderId}/cancel`);
      if (res.success) {
        setOrders(orders.map(o => o._id === orderId ? res.order : o));
        setSelectedOrder(res.order);
        showNotification('success', 'Đã hủy đơn hàng thành công.');
      }
    } catch (err) {
      showNotification('error', err.message);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Thông báo nổi */}
      {feedbackMessage && (
        <div
          className={`fixed top-24 right-6 z-50 px-5 py-3 rounded shadow-xl font-label-caps text-body-sm uppercase flex items-center gap-2 animate-slide-down ${
            feedbackMessage.type === 'success'
              ? 'bg-primary text-on-primary border border-secondary'
              : 'bg-error text-on-error'
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">
            {feedbackMessage.type === 'success' ? 'check_circle' : 'error'}
          </span>
          <span>{feedbackMessage.text}</span>
        </div>
      )}

      {/* Tóm tắt hồ sơ phần đầu trang */}
      <div className="bg-surface-container-lowest border border-surface-container rounded p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-secondary text-on-secondary flex items-center justify-center font-bold text-2xl font-label-numeric shadow">
            {user?.name ? user.name.charAt(0).toUpperCase() : 'A'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-headline-sm text-headline-sm font-semibold text-on-surface">
                {user?.name}
              </h1>
              <span className="px-2 py-0.5 rounded bg-surface-container text-secondary text-[11px] font-label-caps uppercase font-bold">
                {user?.role === 'admin' ? 'Super Admin' : user?.role === 'staff' ? 'Nhân Viên Atelier' : 'VIP Member'}
              </span>
            </div>
            <p className="text-body-sm text-on-surface-variant">{user?.email} • {user?.phone || 'Chưa cập nhật SĐT'}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {isAdmin && (
            <Link to="/admin" className="btn-atelier-primary text-xs">
              <span className="material-symbols-outlined text-[16px]">dashboard</span>
              <span>Cổng Quản Trị Admin</span>
            </Link>
          )}
          <button onClick={logout} className="btn-atelier-outline text-xs">
            Đăng Xuất
          </button>
        </div>
      </div>

      {/* Thanh điều hướng các mục tài khoản */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside className="lg:col-span-3 bg-surface-container-lowest border border-surface-container rounded p-3 space-y-1">
          <button
            onClick={() => setActiveTab('orders')}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded text-body-sm font-medium transition-colors ${
              activeTab === 'orders'
                ? 'bg-primary text-on-primary font-bold'
                : 'text-on-surface hover:bg-surface-container'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">receipt_long</span>
            <span>Lịch Sử Đơn Hàng ({orders.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('addresses')}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded text-body-sm font-medium transition-colors ${
              activeTab === 'addresses'
                ? 'bg-primary text-on-primary font-bold'
                : 'text-on-surface hover:bg-surface-container'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">pin_drop</span>
            <span>Sổ Địa Chỉ ({user?.addresses?.length || 0})</span>
          </button>

          <button
            onClick={() => setActiveTab('profile')}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded text-body-sm font-medium transition-colors ${
              activeTab === 'profile'
                ? 'bg-primary text-on-primary font-bold'
                : 'text-on-surface hover:bg-surface-container'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">manage_accounts</span>
            <span>Thông Tin Cá Nhân</span>
          </button>

          <button
            onClick={() => setActiveTab('password')}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded text-body-sm font-medium transition-colors ${
              activeTab === 'password'
                ? 'bg-primary text-on-primary font-bold'
                : 'text-on-surface hover:bg-surface-container'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">lock</span>
            <span>Đổi Mật Khẩu</span>
          </button>
        </aside>

        {/* Nội dung mục đang chọn (9 cột) */}
        <main className="lg:col-span-9 space-y-6">
          {/* MỤC 1: ĐƠN HÀNG */}
          {activeTab === 'orders' && (
            <div className="bg-surface-container-lowest border border-surface-container rounded p-6 space-y-6">
              <h2 className="font-headline-sm text-headline-sm uppercase font-semibold text-on-surface pb-3 border-b border-surface-container">
                Đơn Hàng May Đo Của Quý Khách
              </h2>

              {loadingOrders ? (
                <div className="py-8 text-center text-outline">Đang tải lịch sử đơn hàng...</div>
              ) : orders.length === 0 ? (
                <div className="py-12 text-center space-y-3">
                  <span className="material-symbols-outlined text-outline text-[48px]">receipt_long</span>
                  <p className="text-body-sm text-on-surface-variant">Quý khách chưa có đơn hàng nào tại Atelier.</p>
                  <Link to="/catalog" className="btn-atelier-primary inline-flex">Khám Phá Sản Phẩm</Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map((ord) => {
                    const st = getOrderStatusInfo(ord.orderStatus);
                    return (
                      <div
                        key={ord._id}
                        className="p-5 bg-surface-container-low rounded border border-surface-container space-y-4 hover:border-outline transition-colors"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-surface-container gap-2">
                          <div className="flex items-center gap-3">
                            <span className="font-headline-sm text-body-lg font-bold text-on-surface">
                              {ord.orderNumber}
                            </span>
                            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[11px] font-label-caps uppercase ${st.bgClass}`}>
                              <span className="material-symbols-outlined text-[14px]">{st.icon}</span>
                              <span>{st.label}</span>
                            </span>
                          </div>
                          <span className="text-[12px] font-label-numeric text-outline">
                            {formatDate(ord.createdAt)}
                          </span>
                        </div>

                        {/* Xem trước danh sách sản phẩm */}
                        <div className="space-y-2">
                          {ord.items.map((item, i) => (
                            <div key={i} className="flex items-center justify-between text-body-sm">
                              <div className="flex items-center gap-3">
                                <img
                                  src={item.image || 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=200'}
                                  alt={item.name}
                                  className="w-10 h-12 object-cover rounded bg-surface-container"
                                />
                                <div>
                                  <span className="font-semibold text-on-surface block line-clamp-1">{item.name}</span>
                                  <span className="text-[11px] text-on-surface-variant">
                                    {item.colorName} • Size {item.size} × {item.quantity}
                                  </span>
                                </div>
                              </div>
                              <span className="font-label-numeric font-semibold text-on-surface">
                                {formatCurrency(item.subtotal || item.unitPrice * item.quantity)}
                              </span>
                            </div>
                          ))}
                        </div>

                        <div className="flex items-center justify-between pt-3 border-t border-surface-container text-body-sm">
                          <div>
                            <span className="text-on-surface-variant">Tổng thanh toán: </span>
                            <strong className="text-secondary font-bold text-body-lg font-label-numeric">
                              {formatCurrency(ord.totalAmount)}
                            </strong>
                          </div>

                          <div className="flex items-center gap-2">
                            {ord.orderStatus === 'pending' && (
                              <button
                                type="button"
                                onClick={() => handleCancelOrder(ord._id)}
                                className="px-3 py-1.5 rounded bg-error-container text-on-error-container hover:bg-error hover:text-on-error font-label-caps text-[11px] uppercase transition-colors"
                              >
                                Hủy Đơn
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => setSelectedOrder(ord)}
                              className="px-3 py-1.5 rounded bg-primary text-on-primary hover:bg-secondary font-label-caps text-[11px] uppercase transition-colors"
                            >
                              Xem Chi Tiết
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* MỤC 2: SỔ ĐỊA CHỈ */}
          {activeTab === 'addresses' && (
            <div className="bg-surface-container-lowest border border-surface-container rounded p-6 space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-surface-container">
                <h2 className="font-headline-sm text-headline-sm uppercase font-semibold text-on-surface">
                  Sổ Địa Chỉ Giao Hàng
                </h2>
                <button
                  type="button"
                  onClick={() => setShowAddAddress(!showAddAddress)}
                  className="btn-atelier-primary text-xs"
                >
                  <span className="material-symbols-outlined text-[16px]">add</span>
                  <span>Thêm Địa Chỉ Mới</span>
                </button>
              </div>

              {/* Biểu mẫu thêm địa chỉ mới */}
              {showAddAddress && (
                <form onSubmit={handleAddAddress} className="p-5 bg-surface-container-low rounded border border-surface-container space-y-4">
                  <h3 className="font-semibold text-body-md text-on-surface">Thêm Địa Chỉ Mới</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">Họ và tên</label>
                      <input
                        type="text"
                        value={newAddress.fullName}
                        onChange={(e) => setNewAddress({ ...newAddress, fullName: e.target.value })}
                        required
                        className="w-full bg-surface-container px-3 py-2 rounded text-body-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">Số điện thoại</label>
                      <input
                        type="tel"
                        value={newAddress.phone}
                        onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })}
                        required
                        className="w-full bg-surface-container px-3 py-2 rounded text-body-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">Địa chỉ chi tiết</label>
                      <input
                        type="text"
                        value={newAddress.street}
                        onChange={(e) => setNewAddress({ ...newAddress, street: e.target.value })}
                        required
                        className="w-full bg-surface-container px-3 py-2 rounded text-body-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">Quận / Huyện</label>
                      <input
                        type="text"
                        value={newAddress.district}
                        onChange={(e) => setNewAddress({ ...newAddress, district: e.target.value })}
                        required
                        className="w-full bg-surface-container px-3 py-2 rounded text-body-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">Tỉnh / Thành phố</label>
                      <input
                        type="text"
                        value={newAddress.city}
                        onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                        required
                        className="w-full bg-surface-container px-3 py-2 rounded text-body-sm"
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-end gap-3 pt-2">
                    <button type="button" onClick={() => setShowAddAddress(false)} className="btn-atelier-outline text-xs">
                      Hủy
                    </button>
                    <button type="submit" className="btn-atelier-primary text-xs">
                      Lưu Địa Chỉ
                    </button>
                  </div>
                </form>
              )}

              {/* Danh sách địa chỉ */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {user?.addresses?.map((addr) => (
                  <div key={addr._id} className="p-4 bg-surface-container-low rounded border border-surface-container space-y-2 relative">
                    {addr.isDefault && (
                      <span className="px-2 py-0.5 rounded bg-secondary text-on-secondary text-[10px] font-label-caps uppercase font-bold">
                        Mặc định
                      </span>
                    )}
                    <h4 className="font-semibold text-body-md text-on-surface">{addr.fullName}</h4>
                    <p className="text-body-sm text-on-surface-variant">{addr.phone}</p>
                    <p className="text-body-sm text-on-surface-variant">
                      {addr.street}, {addr.ward && `${addr.ward}, `}{addr.district}, {addr.city}
                    </p>
                    <div className="pt-2 flex items-center justify-end">
                      <button
                        onClick={() => handleDeleteAddress(addr._id)}
                        className="text-error text-body-sm hover:underline"
                      >
                        Xóa
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* MỤC 3: THÔNG TIN CÁ NHÂN */}
          {activeTab === 'profile' && (
            <form onSubmit={handleUpdateProfile} className="bg-surface-container-lowest border border-surface-container rounded p-6 space-y-4">
              <h2 className="font-headline-sm text-headline-sm uppercase font-semibold text-on-surface pb-3 border-b border-surface-container">
                Cập Nhật Thông Tin Cá Nhân
              </h2>
              <div>
                <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">Họ và tên</label>
                <input
                  type="text"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  required
                  className="w-full bg-surface-container px-3 py-2.5 rounded text-body-sm"
                />
              </div>
              <div>
                <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">Số điện thoại</label>
                <input
                  type="tel"
                  value={profilePhone}
                  onChange={(e) => setProfilePhone(e.target.value)}
                  className="w-full bg-surface-container px-3 py-2.5 rounded text-body-sm"
                />
              </div>
              <button type="submit" className="btn-atelier-primary text-xs">
                Lưu Thay Đổi
              </button>
            </form>
          )}

          {/* MỤC 4: ĐỔI MẬT KHẨU */}
          {activeTab === 'password' && (
            <form onSubmit={handleChangePassword} className="bg-surface-container-lowest border border-surface-container rounded p-6 space-y-4 max-w-md">
              <h2 className="font-headline-sm text-headline-sm uppercase font-semibold text-on-surface pb-3 border-b border-surface-container">
                Đổi Mật Khẩu
              </h2>
              <div>
                <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">Mật khẩu hiện tại</label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                  className="w-full bg-surface-container px-3 py-2.5 rounded text-body-sm"
                />
              </div>
              <div>
                <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">Mật khẩu mới</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  minLength={6}
                  className="w-full bg-surface-container px-3 py-2.5 rounded text-body-sm"
                />
              </div>
              <button type="submit" className="btn-atelier-primary text-xs">
                Cập Nhật Mật Khẩu
              </button>
            </form>
          )}
        </main>
      </div>

      {/* Cửa sổ chi tiết đơn hàng */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary/60 backdrop-blur-sm">
          <div className="bg-surface-container-lowest max-w-2xl w-full p-6 sm:p-8 rounded shadow-2xl border border-surface-container-high space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-surface-container">
              <div>
                <span className="font-label-caps text-[11px] text-secondary uppercase tracking-wider block">CHI TIẾT ĐƠN HÀNG</span>
                <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface">{selectedOrder.orderNumber}</h3>
              </div>
              <button onClick={() => setSelectedOrder(null)} className="text-outline hover:text-on-surface">
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            {/* Lịch sử tiến trình đơn hàng */}
            <div className="space-y-3">
              <h4 className="font-label-caps text-[11px] uppercase text-secondary font-bold">LỊCH SỬ XỬ LÝ</h4>
              <div className="space-y-2 border-l-2 border-secondary pl-4">
                {selectedOrder.statusHistory?.map((h, i) => (
                  <div key={i} className="text-body-sm">
                    <div className="flex items-center justify-between">
                      <strong className="text-on-surface uppercase text-[12px]">{h.status}</strong>
                      <span className="text-[11px] text-outline">{formatDate(h.changedAt)}</span>
                    </div>
                    <p className="text-[12px] text-on-surface-variant">{h.note}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Danh sách sản phẩm trong đơn */}
            <div className="space-y-3">
              <h4 className="font-label-caps text-[11px] uppercase text-secondary font-bold">SẢN PHẨM</h4>
              <div className="divide-y divide-surface-container">
                {selectedOrder.items.map((item, i) => (
                  <div key={i} className="py-2.5 flex items-center justify-between text-body-sm">
                    <div>
                      <p className="font-semibold text-on-surface">{item.name}</p>
                      <p className="text-[11px] text-on-surface-variant">{item.colorName} • Size {item.size} × {item.quantity}</p>
                    </div>
                    <span className="font-label-numeric font-bold text-on-surface">{formatCurrency(item.subtotal || item.unitPrice * item.quantity)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-surface-container">
              <span className="text-body-sm text-on-surface-variant">Tổng thanh toán ({getPaymentMethodLabel(selectedOrder.paymentMethod)}):</span>
              <strong className="font-headline-sm text-secondary font-bold font-label-numeric">{formatCurrency(selectedOrder.totalAmount)}</strong>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AccountPage;
