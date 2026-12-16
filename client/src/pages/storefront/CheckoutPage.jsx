import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { formatCurrency } from '../../utils/formatters';

const CheckoutPage = () => {
  const navigate = useNavigate();
  const { cart, clearCart, coupon, subtotal, shippingFee, discountAmount, totalAmount } = useCart();
  const { user } = useAuth();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    street: '',
    ward: '',
    district: '',
    city: 'TP. Hồ Chí Minh',
    notes: ''
  });

  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  // Tự động điền thông tin người dùng nếu đã đăng nhập
  useEffect(() => {
    if (user) {
      const defaultAddr = user.addresses?.find(a => a.isDefault) || user.addresses?.[0];
      setFormData(prev => ({
        ...prev,
        fullName: user.name || prev.fullName,
        email: user.email || prev.email,
        phone: user.phone || defaultAddr?.phone || prev.phone,
        street: defaultAddr?.street || prev.street,
        ward: defaultAddr?.ward || prev.ward,
        district: defaultAddr?.district || prev.district,
        city: defaultAddr?.city || prev.city,
      }));
    }
  }, [user]);

  if (cart.items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="font-headline-md text-headline-md text-on-surface">Giỏ hàng của bạn đang trống</h2>
        <p className="text-body-sm text-on-surface-variant">Vui lòng chọn sản phẩm trước khi tiến hành thanh toán.</p>
        <Link to="/catalog" className="btn-atelier-primary">Về Cửa Hàng</Link>
      </div>
    );
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    setErrorMessage(null);

    // Kiểm tra dữ liệu hợp lệ
    if (!formData.fullName.trim() || !formData.phone.trim() || !formData.street.trim() || !formData.district.trim()) {
      setErrorMessage('Vui lòng điền đầy đủ họ tên, số điện thoại và địa chỉ giao hàng.');
      return;
    }

    try {
      setSubmitting(true);

      const orderPayload = {
        customerInfo: {
          fullName: formData.fullName,
          email: formData.email,
          phone: formData.phone,
          address: {
            street: formData.street,
            ward: formData.ward,
            district: formData.district,
            city: formData.city
          }
        },
        items: cart.items.map(item => ({
          product: item.product?._id || item.product,
          sku: item.sku,
          name: item.product?.name,
          image: item.product?.images?.[0]?.url,
          colorName: item.colorName,
          size: item.size,
          quantity: item.quantity,
          unitPrice: item.unitPrice
        })),
        paymentMethod,
        couponCode: coupon?.code || null,
        notes: formData.notes
      };

      const res = await api.post('/orders', orderPayload);

      if (res.success && res.order) {
        // Xóa giỏ hàng sau khi đặt đơn
        await clearCart();

        // Nếu chọn VNPay -> tạo URL thanh toán VNPay Sandbox và chuyển hướng sang cổng thanh toán
        if (paymentMethod === 'vnpay') {
          const payRes = await api.post('/payments/vnpay/create', { orderId: res.order._id });
          if (payRes.success && payRes.paymentUrl) {
            window.location.href = payRes.paymentUrl;
            return;
          }
        }

        // Chuyển hướng sang trang xác nhận đặt hàng thành công
        navigate(`/order-success/${res.order.orderNumber.replace('#', '')}`, {
          state: { order: res.order }
        });
      }
    } catch (err) {
      setErrorMessage(err.message || 'Lỗi khi khởi tạo đơn hàng. Vui lòng thử lại.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <span className="font-label-caps text-label-caps uppercase text-secondary tracking-widest block mb-1">
          BƯỚC CUỐI CÙNG
        </span>
        <h1 className="font-editorial-serif text-3xl sm:text-4xl uppercase tracking-tight text-on-surface">
          Thanh Toán & Xác Nhận Đơn Hàng
        </h1>
      </div>

      {errorMessage && (
        <div className="p-4 bg-error-container text-on-error-container rounded flex items-center gap-2 text-body-sm font-medium">
          <span className="material-symbols-outlined text-[20px]">error</span>
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmitOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Trái: Thông tin giao hàng & Phương thức thanh toán (7 cột) */}
        <div className="lg:col-span-7 space-y-8">
          {/* Phần 1: Thông tin khách hàng */}
          <div className="bg-surface-container-lowest border border-surface-container rounded p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-surface-container">
              <h2 className="font-headline-sm text-headline-sm uppercase font-semibold text-on-surface">
                1. Thông Tin Nhận Hàng
              </h2>
              {!user && (
                <Link to="/auth" className="text-[12px] text-secondary font-semibold hover:underline">
                  Đã có tài khoản? Đăng nhập
                </Link>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">
                  Họ và Tên Người Nhận *
                </label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                  placeholder="Ví dụ: Trần Khánh Linh"
                  className="w-full bg-surface-container px-3 py-2.5 rounded text-body-sm text-on-surface focus:outline-none border border-transparent focus:border-outline"
                />
              </div>

              <div>
                <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">
                  Số Điện Thoại *
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                  placeholder="0912 345 678"
                  className="w-full bg-surface-container px-3 py-2.5 rounded text-body-sm text-on-surface focus:outline-none border border-transparent focus:border-outline"
                />
              </div>

              <div>
                <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">
                  Địa Chỉ Email *
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  placeholder="name@example.com"
                  className="w-full bg-surface-container px-3 py-2.5 rounded text-body-sm text-on-surface focus:outline-none border border-transparent focus:border-outline"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">
                  Địa Chỉ Cụ Thể (Số nhà, tên đường) *
                </label>
                <input
                  type="text"
                  name="street"
                  value={formData.street}
                  onChange={handleChange}
                  required
                  placeholder="Ví dụ: 88 Đồng Khởi, Tòa nhà Atelier"
                  className="w-full bg-surface-container px-3 py-2.5 rounded text-body-sm text-on-surface focus:outline-none border border-transparent focus:border-outline"
                />
              </div>

              <div>
                <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">
                  Phường / Xã
                </label>
                <input
                  type="text"
                  name="ward"
                  value={formData.ward}
                  onChange={handleChange}
                  placeholder="Phường Bến Nghé"
                  className="w-full bg-surface-container px-3 py-2.5 rounded text-body-sm text-on-surface focus:outline-none border border-transparent focus:border-outline"
                />
              </div>

              <div>
                <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">
                  Quận / Huyện *
                </label>
                <input
                  type="text"
                  name="district"
                  value={formData.district}
                  onChange={handleChange}
                  required
                  placeholder="Quận 1"
                  className="w-full bg-surface-container px-3 py-2.5 rounded text-body-sm text-on-surface focus:outline-none border border-transparent focus:border-outline"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">
                  Tỉnh / Thành Phố *
                </label>
                <select
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  className="w-full bg-surface-container px-3 py-2.5 rounded text-body-sm text-on-surface focus:outline-none border border-transparent focus:border-outline cursor-pointer"
                >
                  <option value="TP. Hồ Chí Minh">TP. Hồ Chí Minh</option>
                  <option value="Hà Nội">Hà Nội</option>
                  <option value="Đà Nẵng">Đà Nẵng</option>
                  <option value="Hải Phòng">Hải Phòng</option>
                  <option value="Cần Thơ">Cần Thơ</option>
                  <option value="Tỉnh thành khác">Tỉnh thành khác</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">
                  Ghi Chú May Đo / Đóng Hộp Quà Tặng
                </label>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  rows={2}
                  placeholder="Yêu cầu bọc nơ lụa Atelier, thời gian giao hàng thuận tiện..."
                  className="w-full bg-surface-container px-3 py-2.5 rounded text-body-sm text-on-surface focus:outline-none border border-transparent focus:border-outline"
                />
              </div>
            </div>
          </div>

          {/* Phần 2: Chọn phương thức thanh toán */}
          <div className="bg-surface-container-lowest border border-surface-container rounded p-6 space-y-4">
            <h2 className="font-headline-sm text-headline-sm uppercase font-semibold text-on-surface pb-3 border-b border-surface-container">
              2. Phương Thức Thanh Toán
            </h2>

            <div className="space-y-3">
              {/* Tùy chọn COD */}
              <label
                className={`flex items-start gap-3 p-4 rounded border cursor-pointer transition-colors ${
                  paymentMethod === 'cod'
                    ? 'border-primary bg-surface-container-low ring-1 ring-primary'
                    : 'border-surface-container hover:border-outline'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="cod"
                  checked={paymentMethod === 'cod'}
                  onChange={() => setPaymentMethod('cod')}
                  className="mt-1 accent-primary"
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-body-md text-on-surface">
                      Thanh toán khi nhận hàng (COD)
                    </span>
                    <span className="material-symbols-outlined text-secondary">payments</span>
                  </div>
                  <p className="text-[12px] text-on-surface-variant mt-0.5">
                    Thanh toán trực tiếp bằng tiền mặt cho bưu tá khi nhận kiện hàng Atelier.
                  </p>
                </div>
              </label>

              {/* Tùy chọn VNPay QR */}
              <label
                className={`flex items-start gap-3 p-4 rounded border cursor-pointer transition-colors ${
                  paymentMethod === 'vnpay'
                    ? 'border-primary bg-surface-container-low ring-1 ring-primary'
                    : 'border-surface-container hover:border-outline'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="vnpay"
                  checked={paymentMethod === 'vnpay'}
                  onChange={() => setPaymentMethod('vnpay')}
                  className="mt-1 accent-primary"
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-body-md text-on-surface">
                      Cổng VNPay QR / Thẻ Quốc Tế
                    </span>
                    <span className="material-symbols-outlined text-secondary">qr_code_2</span>
                  </div>
                  <p className="text-[12px] text-on-surface-variant mt-0.5">
                    Quét mã QR qua ứng dụng ngân hàng hoặc thẻ Visa/Mastercard.
                  </p>
                </div>
              </label>

              {/* Tùy chọn chuyển khoản ngân hàng */}
              <label
                className={`flex items-start gap-3 p-4 rounded border cursor-pointer transition-colors ${
                  paymentMethod === 'bank_transfer'
                    ? 'border-primary bg-surface-container-low ring-1 ring-primary'
                    : 'border-surface-container hover:border-outline'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="bank_transfer"
                  checked={paymentMethod === 'bank_transfer'}
                  onChange={() => setPaymentMethod('bank_transfer')}
                  className="mt-1 accent-primary"
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-body-md text-on-surface">
                      Chuyển Khoản Trực Tiếp Đến Atelier Boutique
                    </span>
                    <span className="material-symbols-outlined text-secondary">account_balance</span>
                  </div>
                  <p className="text-[12px] text-on-surface-variant mt-0.5">
                    Techcombank - 1903889988 - ATELIER HAUTE COUTURE. Mã đơn sẽ là nội dung chuyển khoản.
                  </p>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Phải: Tóm tắt đơn hàng (5 cột) */}
        <div className="lg:col-span-5 bg-surface-container-lowest border border-surface-container rounded p-6 space-y-6 sticky top-28">
          <h2 className="font-label-caps text-label-caps uppercase text-secondary font-bold tracking-widest pb-3 border-b border-surface-container">
            ĐƠN HÀNG CỦA QUÝ KHÁCH ({cart.totalItems})
          </h2>

          <div className="divide-y divide-surface-container max-h-72 overflow-y-auto pr-1">
            {cart.items.map((item) => (
              <div key={item.sku} className="py-3 flex items-center justify-between gap-3 text-body-sm">
                <div className="flex items-center gap-3">
                  <img
                    src={item.product?.images?.[0]?.url || 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=200'}
                    alt={item.product?.name}
                    className="w-12 h-14 object-cover rounded bg-surface-container flex-shrink-0"
                  />
                  <div>
                    <span className="font-semibold text-on-surface block line-clamp-1">{item.product?.name}</span>
                    <span className="text-[11px] text-on-surface-variant">
                      {item.colorName} • Size {item.size} × {item.quantity}
                    </span>
                  </div>
                </div>
                <span className="font-label-numeric font-semibold text-on-surface whitespace-nowrap">
                  {formatCurrency(item.unitPrice * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-2 text-body-sm border-t border-surface-container pt-4">
            <div className="flex justify-between text-on-surface-variant">
              <span>Tạm tính tiền hàng:</span>
              <span className="font-label-numeric font-semibold text-on-surface">{formatCurrency(subtotal)}</span>
            </div>

            {discountAmount > 0 && (
              <div className="flex justify-between text-secondary">
                <span>Ưu đãi Voucher ({coupon?.code}):</span>
                <span className="font-label-numeric font-semibold">-{formatCurrency(discountAmount)}</span>
              </div>
            )}

            <div className="flex justify-between text-on-surface-variant">
              <span>Phí vận chuyển:</span>
              <span className="font-label-numeric font-semibold text-on-surface">
                {shippingFee === 0 ? <span className="text-secondary">Miễn phí</span> : formatCurrency(shippingFee)}
              </span>
            </div>

            <div className="flex justify-between pt-3 border-t border-surface-container text-headline-sm font-bold text-on-surface">
              <span>Tổng thanh toán:</span>
              <span className="text-secondary">{formatCurrency(totalAmount)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full btn-atelier-primary py-4 text-center text-sm font-bold"
          >
            {submitting ? 'Đang Xử Lý Đơn Hàng...' : 'HOÀN TẤT ĐẶT HÀNG'}
          </button>

          <div className="text-[11px] text-center text-outline space-y-1">
            <p>✓ Bảo mật thông tin mã hóa chuẩn 256-bit SSL</p>
            <p>✓ Đổi trả sản phẩm trong 7 ngày nếu không vừa vặn</p>
          </div>
        </div>
      </form>
    </div>
  );
};

export default CheckoutPage;
