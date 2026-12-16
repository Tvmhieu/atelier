import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { formatCurrency } from '../../utils/formatters';

const CartPage = () => {
  const {
    cart,
    updateQuantity,
    removeFromCart,
    clearCart,
    coupon,
    applyCoupon,
    removeCoupon,
    subtotal,
    shippingFee,
    discountAmount,
    totalAmount
  } = useCart();

  const navigate = useNavigate();
  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState(null);
  const [couponSuccess, setCouponSuccess] = useState(null);

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponInput.trim()) return;

    setCouponError(null);
    setCouponSuccess(null);
    const res = await applyCoupon(couponInput.trim());
    if (res.success) {
      setCouponSuccess(`Đã áp dụng mã ${res.coupon.code}: Giảm ${formatCurrency(res.coupon.discountAmount)}`);
      setCouponInput('');
    } else {
      setCouponError(res.message);
    }
  };

  if (cart.items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <span className="material-symbols-outlined text-outline text-[64px]">shopping_bag</span>
        <h1 className="font-headline-md text-headline-md text-on-surface">Giỏ hàng của bạn đang trống</h1>
        <p className="text-body-sm text-on-surface-variant max-w-md mx-auto">
          Chưa có sản phẩm nào được chọn. Hãy khám phá các thiết kế may đo mới nhất của Atelier.
        </p>
        <Link to="/catalog" className="btn-atelier-primary inline-flex mt-4">
          Khám Phá Cửa Hàng
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div>
        <span className="font-label-caps text-label-caps uppercase text-secondary tracking-widest block mb-1">
          QUY TRÌNH ĐẶT HÀNG
        </span>
        <h1 className="font-editorial-serif text-3xl sm:text-4xl uppercase tracking-tight text-on-surface">
          Giỏ Hàng Atelier ({cart.totalItems} sản phẩm)
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Trái: Bảng sản phẩm trong giỏ hàng (8 cột) */}
        <div className="lg:col-span-8 bg-surface-container-lowest border border-surface-container rounded p-6 space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-surface-container">
            <span className="font-label-caps text-[11px] uppercase tracking-wider text-on-surface font-semibold">
              Danh sách sản phẩm may đo
            </span>
            <button
              onClick={clearCart}
              className="text-[11px] font-label-caps text-outline hover:text-error uppercase transition-colors"
            >
              Xóa toàn bộ
            </button>
          </div>

          <div className="divide-y divide-surface-container">
            {cart.items.map((item) => (
              <div key={item.sku} className="py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <img
                    src={item.product?.images?.[0]?.url || 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=300'}
                    alt={item.product?.name}
                    className="w-16 h-20 object-cover rounded bg-surface-container flex-shrink-0"
                  />
                  <div>
                    <Link
                      to={`/product/${item.product?.slug || item.product?._id}`}
                      className="font-semibold text-on-surface text-body-md hover:text-secondary"
                    >
                      {item.product?.name}
                    </Link>
                    <div className="flex items-center gap-2 text-[12px] text-on-surface-variant mt-1">
                      <span>Màu: <strong>{item.colorName}</strong></span>
                      <span>•</span>
                      <span>Size: <strong>{item.size}</strong></span>
                      <span>•</span>
                      <span className="font-label-numeric font-medium text-outline">Mã: {item.sku}</span>
                    </div>
                    <div className="text-body-sm font-label-numeric font-semibold text-secondary sm:hidden mt-2">
                      {formatCurrency(item.unitPrice)}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto">
                  {/* Bộ tăng giảm số lượng */}
                  <div className="flex items-center border border-surface-container-high rounded bg-surface-container-lowest">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.sku, item.quantity - 1)}
                      className="px-2.5 py-1 text-on-surface hover:bg-surface-container"
                    >
                      −
                    </button>
                    <span className="px-3 py-1 font-label-numeric font-bold text-on-surface text-body-sm">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.sku, item.quantity + 1)}
                      className="px-2.5 py-1 text-on-surface hover:bg-surface-container"
                    >
                      +
                    </button>
                  </div>

                  {/* Thành tiền */}
                  <div className="text-right">
                    <span className="font-label-numeric font-bold text-body-md text-on-surface">
                      {formatCurrency(item.unitPrice * item.quantity)}
                    </span>
                  </div>

                  {/* Nút xóa sản phẩm */}
                  <button
                    onClick={() => removeFromCart(item.sku)}
                    className="text-outline hover:text-error transition-colors p-1"
                    title="Xóa sản phẩm"
                  >
                    <span className="material-symbols-outlined text-[18px]">delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-surface-container flex items-center justify-between">
            <Link to="/catalog" className="text-body-sm text-secondary font-semibold hover:underline flex items-center gap-1">
              <span className="material-symbols-outlined text-[16px]">arrow_back</span>
              <span>Tiếp tục chọn đồ</span>
            </Link>
          </div>
        </div>

        {/* Phải: Mã giảm giá & Tóm tắt đơn hàng (4 cột) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Ô nhập mã giảm giá */}
          <div className="bg-surface-container-lowest border border-surface-container rounded p-6 space-y-3">
            <h3 className="font-label-caps text-[11px] uppercase tracking-wider text-on-surface font-semibold">
              Mã Giảm Giá / Voucher Ưu Đãi
            </h3>

            {coupon ? (
              <div className="p-3 bg-secondary-fixed/30 border border-secondary rounded flex items-center justify-between">
                <div>
                  <span className="font-bold text-body-sm text-on-surface block">{coupon.code}</span>
                  <span className="text-[12px] text-secondary font-medium">Giảm {formatCurrency(coupon.discountAmount)}</span>
                </div>
                <button
                  type="button"
                  onClick={removeCoupon}
                  className="text-outline hover:text-error text-body-sm"
                >
                  Gỡ bỏ
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplyCoupon} className="space-y-2">
                <div className="flex">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="Nhập mã ATELIER10..."
                    className="bg-surface-container text-body-sm text-on-surface px-3 py-2 w-full uppercase focus:outline-none rounded-l border border-transparent focus:border-outline"
                  />
                  <button
                    type="submit"
                    className="btn-atelier-primary rounded-l-none px-4 text-xs font-bold"
                  >
                    Áp Dụng
                  </button>
                </div>
                {couponError && <p className="text-[12px] text-error">{couponError}</p>}
                {couponSuccess && <p className="text-[12px] text-secondary font-semibold">{couponSuccess}</p>}
              </form>
            )}

            <div className="pt-2 text-[11px] text-outline">
              * Gợi ý mã ưu đãi: <strong className="text-on-surface">ATELIER10</strong> (Giảm 10%), <strong className="text-on-surface">VIPWELCOME</strong> (Giảm 200k)
            </div>
          </div>

          {/* Khung tóm tắt đơn hàng */}
          <div className="bg-surface-container-lowest border border-surface-container rounded p-6 space-y-4">
            <h3 className="font-label-caps text-[11px] uppercase tracking-wider text-secondary font-bold">
              TỔNG TIỀN ĐƠN HÀNG
            </h3>

            <div className="space-y-2 text-body-sm divide-y divide-surface-container">
              <div className="flex justify-between py-1">
                <span className="text-on-surface-variant">Tổng tiền hàng:</span>
                <span className="font-label-numeric font-semibold text-on-surface">{formatCurrency(subtotal)}</span>
              </div>

              {discountAmount > 0 && (
                <div className="flex justify-between py-1 text-secondary">
                  <span>Chiết khấu Voucher:</span>
                  <span className="font-label-numeric font-semibold">-{formatCurrency(discountAmount)}</span>
                </div>
              )}

              <div className="flex justify-between py-1">
                <span className="text-on-surface-variant">Phí vận chuyển:</span>
                <span className="font-label-numeric font-semibold text-on-surface">
                  {shippingFee === 0 ? <span className="text-secondary">Miễn phí</span> : formatCurrency(shippingFee)}
                </span>
              </div>

              <div className="flex justify-between pt-3 text-headline-sm font-bold text-on-surface">
                <span>Tổng thanh toán:</span>
                <span className="text-secondary">{formatCurrency(totalAmount)}</span>
              </div>
            </div>

            <button
              onClick={() => navigate('/checkout')}
              className="w-full btn-atelier-primary py-3.5 text-center text-sm"
            >
              Tiến Hành Đặt Hàng
            </button>

            <p className="text-[11px] text-center text-outline">
              Đổi trả dễ dàng trong 7 ngày • Miễn phí đóng gói hộp quà Atelier
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
