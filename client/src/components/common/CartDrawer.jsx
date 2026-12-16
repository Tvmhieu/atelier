import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { formatCurrency } from '../../utils/formatters';

const CartDrawer = () => {
  const { cart, isCartOpen, closeCart, updateQuantity, removeFromCart, subtotal } = useCart();
  const navigate = useNavigate();

  if (!isCartOpen) return null;

  const freeShippingThreshold = 2000000;
  const progressPercent = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);

  const handleProceedToCheckout = () => {
    closeCart();
    navigate('/checkout');
  };

  const handleViewFullCart = () => {
    closeCart();
    navigate('/cart');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Lớp nền mờ */}
      <div
        className="absolute inset-0 bg-primary/60 backdrop-blur-sm transition-opacity"
        onClick={closeCart}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-surface-container-lowest shadow-2xl flex flex-col">
          {/* Tiêu đề ngăn kéo giỏ hàng */}
          <div className="p-6 border-b border-surface-container-high flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-headline-sm text-headline-sm font-semibold uppercase text-on-surface tracking-wider">
                Giỏ Hàng Atelier
              </span>
              <span className="px-2 py-0.5 rounded bg-surface-container text-on-surface font-label-numeric font-bold text-xs">
                {cart.totalItems}
              </span>
            </div>
            <button
              onClick={closeCart}
              className="p-1.5 text-on-surface-variant hover:text-on-surface rounded-full hover:bg-surface-container transition-colors"
              title="Đóng giỏ hàng"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>

          {/* Thanh tiến trình miễn phí vận chuyển */}
          <div className="px-6 py-3 bg-surface-container-low border-b border-surface-container text-body-sm">
            {remainingForFreeShipping > 0 ? (
              <p className="text-[13px] text-on-surface mb-1.5">
                Mua thêm <strong className="text-secondary font-semibold">{formatCurrency(remainingForFreeShipping)}</strong> để được <strong className="text-secondary">Miễn Phí Giao Hàng</strong>
              </p>
            ) : (
              <p className="text-[13px] text-secondary font-semibold flex items-center gap-1 mb-1.5">
                <span className="material-symbols-outlined text-[16px]">verified</span>
                Đơn hàng của bạn đã đủ điều kiện Miễn Phí Vận Chuyển!
              </p>
            )}
            <div className="w-full bg-surface-container h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-secondary h-full transition-all duration-500 ease-out"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Danh sách sản phẩm */}
          <div className="flex-1 overflow-y-auto p-6 divide-y divide-surface-container">
            {cart.items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12">
                <span className="material-symbols-outlined text-outline text-[54px] mb-3">
                  shopping_bag
                </span>
                <p className="font-headline-sm text-headline-sm text-on-surface mb-1">
                  Giỏ hàng của bạn đang trống
                </p>
                <p className="text-body-sm text-on-surface-variant mb-6">
                  Khám phá các thiết kế may đo mới nhất trong bộ sưu tập.
                </p>
                <button
                  onClick={() => {
                    closeCart();
                    navigate('/catalog');
                  }}
                  className="btn-atelier-primary"
                >
                  Khám Phá Bộ Sưu Tập
                </button>
              </div>
            ) : (
              cart.items.map((item) => (
                <div key={item.sku} className="py-4 flex gap-4">
                  {/* Ảnh sản phẩm */}
                  <img
                    src={
                      (item.product && item.product.images && item.product.images[0]?.url) ||
                      'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=300'
                    }
                    alt={item.product?.name || item.sku}
                    className="w-20 h-24 object-cover rounded bg-surface-container flex-shrink-0"
                  />

                  {/* Chi tiết sản phẩm */}
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          to={`/product/${item.product?.slug || item.product?._id}`}
                          onClick={closeCart}
                          className="font-semibold text-on-surface text-body-md hover:text-secondary line-clamp-1"
                        >
                          {item.product?.name || 'Sản phẩm Atelier'}
                        </Link>
                        <button
                          onClick={() => removeFromCart(item.sku)}
                          className="text-outline hover:text-error transition-colors p-0.5"
                          title="Xóa khỏi giỏ"
                        >
                          <span className="material-symbols-outlined text-[18px]">delete</span>
                        </button>
                      </div>

                      <div className="flex items-center gap-2 mt-1 text-[12px] text-on-surface-variant">
                        <span>{item.colorName}</span>
                        <span>•</span>
                        <span className="font-bold font-label-caps px-1.5 py-0.5 bg-surface-container rounded text-on-surface">
                          Size {item.size}
                        </span>
                      </div>
                    </div>

                    {/* Giá và nút tăng giảm số lượng */}
                    <div className="flex items-center justify-between mt-2 pt-1">
                      <div className="flex items-center border border-surface-container-high rounded overflow-hidden">
                        <button
                          onClick={() => updateQuantity(item.sku, item.quantity - 1)}
                          className="px-2.5 py-1 text-on-surface hover:bg-surface-container text-sm"
                        >
                          −
                        </button>
                        <span className="px-3 py-1 text-body-sm font-label-numeric font-semibold text-on-surface">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.sku, item.quantity + 1)}
                          className="px-2.5 py-1 text-on-surface hover:bg-surface-container text-sm"
                        >
                          +
                        </button>
                      </div>

                      <span className="font-label-numeric font-semibold text-body-md text-on-surface">
                        {formatCurrency(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Chân ngăn kéo kèm tạm tính và nút thao tác */}
          {cart.items.length > 0 && (
            <div className="p-6 bg-surface-container-low border-t border-surface-container space-y-4">
              <div className="flex items-baseline justify-between">
                <span className="font-label-caps text-label-caps uppercase text-on-surface-variant tracking-wider">
                  Tạm tính ({cart.totalItems} món)
                </span>
                <span className="font-headline-md text-headline-md font-bold text-on-surface">
                  {formatCurrency(subtotal)}
                </span>
              </div>

              <div className="space-y-2">
                <button
                  onClick={handleProceedToCheckout}
                  className="w-full btn-atelier-primary py-3.5 text-center text-sm"
                >
                  Tiến Hành Thanh Toán
                </button>
                <button
                  onClick={handleViewFullCart}
                  className="w-full btn-atelier-outline py-2.5 text-center"
                >
                  Xem Toàn Bộ Giỏ Hàng
                </button>
              </div>

              <p className="text-[11px] text-center text-outline text-body-sm">
                Thuế VAT đã được bao gồm • Đổi trả may đo miễn phí trong 7 ngày
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CartDrawer;
