import React, { useEffect, useState } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import api from '../../services/api';
import { formatCurrency, formatDate, getPaymentMethodLabel, getOrderStatusInfo } from '../../utils/formatters';

const OrderSuccessPage = () => {
  const { orderNumber } = useParams();
  const location = useLocation();
  const [order, setOrder] = useState(location.state?.order || null);
  const [loading, setLoading] = useState(!order);

  useEffect(() => {
    if (!order && orderNumber) {
      setLoading(true);
      api.get(`/orders/${orderNumber}`)
        .then(res => {
          if (res.success && res.order) setOrder(res.order);
        })
        .catch(err => console.warn('Order fetch failed:', err.message))
        .finally(() => setLoading(false));
    }
  }, [order, orderNumber]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <div className="inline-block w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 font-label-caps text-body-sm uppercase text-outline">Đang tải hóa đơn đặt hàng...</p>
      </div>
    );
  }

  const orderNumDisplay = order?.orderNumber || (orderNumber?.startsWith('#') ? orderNumber : `#${orderNumber}`);
  const statusInfo = getOrderStatusInfo(order?.orderStatus || 'pending');

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      {/* Huy hiệu đặt hàng thành công */}
      <div className="text-center space-y-3">
        <div className="w-16 h-16 bg-secondary text-on-secondary rounded-full flex items-center justify-center mx-auto shadow-md">
          <span className="material-symbols-outlined text-[32px]">check</span>
        </div>
        <span className="font-label-caps text-label-caps uppercase text-secondary font-bold tracking-[0.2em]">
          ĐẶT HÀNG THÀNH CÔNG
        </span>
        <h1 className="font-editorial-serif text-3xl sm:text-4xl uppercase tracking-tight text-on-surface">
          Cảm Ơn Quý Khách Đã Lựa Chọn Atelier
        </h1>
        <p className="text-body-sm text-on-surface-variant max-w-lg mx-auto">
          Mã đơn hàng của bạn là <strong className="text-on-surface font-semibold">{orderNumDisplay}</strong>. Đơn hàng đã được chuyển tới phòng may đo và đóng gói.
        </p>
      </div>

      {/* Thẻ hóa đơn đơn hàng */}
      <div className="bg-surface-container-lowest border border-surface-container rounded p-6 sm:p-8 space-y-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-surface-container gap-4">
          <div>
            <span className="font-label-caps text-[11px] uppercase text-outline-variant block">MÃ ĐƠN HÀNG</span>
            <span className="font-headline-sm text-headline-sm font-bold text-on-surface">{orderNumDisplay}</span>
          </div>
          <div>
            <span className="font-label-caps text-[11px] uppercase text-outline-variant block">TRẠNG THÁI HIỆN TẠI</span>
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded text-label-caps uppercase text-xs ${statusInfo.bgClass}`}>
              <span className="material-symbols-outlined text-[14px]">{statusInfo.icon}</span>
              <span>{statusInfo.label}</span>
            </span>
          </div>
          <div>
            <span className="font-label-caps text-[11px] uppercase text-outline-variant block">THỜI GIAN ĐẶT</span>
            <span className="text-body-sm font-label-numeric text-on-surface">
              {formatDate(order?.createdAt || new Date())}
            </span>
          </div>
        </div>

        {/* Thông tin khách hàng & giao hàng */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-6 border-b border-surface-container text-body-sm">
          <div>
            <h4 className="font-label-caps text-[11px] uppercase text-secondary font-bold mb-2">
              THÔNG TIN NGƯỜI NHẬN
            </h4>
            <p className="font-semibold text-on-surface">{order?.customerInfo?.fullName}</p>
            <p className="text-on-surface-variant">{order?.customerInfo?.phone}</p>
            <p className="text-on-surface-variant">{order?.customerInfo?.email}</p>
          </div>
          <div>
            <h4 className="font-label-caps text-[11px] uppercase text-secondary font-bold mb-2">
              ĐỊA CHỈ GIAO HÀNG & THANH TOÁN
            </h4>
            <p className="text-on-surface-variant">
              {order?.customerInfo?.address?.street}, {order?.customerInfo?.address?.ward && `${order.customerInfo.address.ward}, `}
              {order?.customerInfo?.address?.district}, {order?.customerInfo?.address?.city}
            </p>
            <p className="text-on-surface-variant mt-1">
              Phương thức: <strong>{getPaymentMethodLabel(order?.paymentMethod)}</strong>
              {order?.paymentStatus === 'paid' && (
                <span className="ml-2 px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-800 text-[11px] font-semibold">
                  Đã thanh toán
                </span>
              )}
            </p>
            {order?.carrier?.trackingNumber && (
              <p className="text-on-surface-variant mt-1">
                Vận chuyển: <strong>{order.carrier.name || 'GHN'}</strong> • Mã vận đơn:{' '}
                <strong className="text-secondary">{order.carrier.trackingNumber}</strong>
              </p>
            )}
          </div>
        </div>

        {/* Thanh tiến trình giao hàng 5 bước */}
        {order?.orderStatus !== 'cancelled' && (
          <div className="pb-6 border-b border-surface-container space-y-3">
            <h4 className="font-label-caps text-[11px] uppercase text-secondary font-bold">
              TIẾN TRÌNH XỬ LÝ &amp; GIAO HÀNG
            </h4>
            <div className="grid grid-cols-5 gap-2 text-center">
              {[
                { key: 'pending', label: 'Chờ duyệt' },
                { key: 'confirmed', label: 'Đã xác nhận' },
                { key: 'packaging', label: 'Đang đóng gói' },
                { key: 'shipping', label: 'Đang giao' },
                { key: 'completed', label: 'Hoàn tất' }
              ].map((step, idx) => {
                const rank = { pending: 0, confirmed: 1, packaging: 2, shipping: 3, completed: 4 };
                const currentIdx = rank[order?.orderStatus || 'pending'] ?? 0;
                const isDone = idx <= currentIdx;
                return (
                  <div key={step.key} className="flex flex-col items-center gap-1.5">
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold transition-colors ${
                        isDone ? 'bg-primary text-on-primary' : 'bg-surface-container text-on-surface-variant'
                      }`}
                    >
                      {idx + 1}
                    </div>
                    <span className={`text-[11px] leading-tight ${isDone ? 'font-semibold text-on-surface' : 'text-on-surface-variant'}`}>
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>
            {order?.statusHistory?.length > 0 && (
              <div className="pt-2 space-y-1.5 text-[12px] text-on-surface-variant border-l-2 border-secondary/40 pl-3">
                {[...order.statusHistory].reverse().slice(0, 4).map((h, i) => (
                  <div key={i} className="flex flex-wrap justify-between gap-2">
                    <span>
                      <strong className="uppercase text-on-surface">{h.status}</strong>: {h.note}
                    </span>
                    <span>{formatDate(h.changedAt)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Danh sách sản phẩm */}
        <div className="space-y-4">
          <h4 className="font-label-caps text-[11px] uppercase text-secondary font-bold">
            DANH SÁCH SẢN PHẨM MAY ĐO
          </h4>
          <div className="divide-y divide-surface-container">
            {order?.items?.map((item, idx) => (
              <div key={idx} className="py-3 flex items-center justify-between gap-4 text-body-sm">
                <div className="flex items-center gap-3">
                  <img
                    src={item.image || 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=200'}
                    alt={item.name}
                    className="w-12 h-14 object-cover rounded bg-surface-container"
                  />
                  <div>
                    <span className="font-semibold text-on-surface block">{item.name}</span>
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
        </div>

        {/* Tổng kết chi phí */}
        <div className="pt-4 border-t border-surface-container space-y-2 text-body-sm max-w-xs ml-auto">
          <div className="flex justify-between text-on-surface-variant">
            <span>Tiền hàng:</span>
            <span className="font-label-numeric font-semibold text-on-surface">
              {formatCurrency(order?.subtotal)}
            </span>
          </div>
          {order?.discountAmount > 0 && (
            <div className="flex justify-between text-secondary">
              <span>Giảm giá ({order?.couponCode}):</span>
              <span className="font-label-numeric font-semibold">
                -{formatCurrency(order.discountAmount)}
              </span>
            </div>
          )}
          <div className="flex justify-between text-on-surface-variant">
            <span>Vận chuyển:</span>
            <span className="font-label-numeric font-semibold text-on-surface">
              {order?.shippingFee === 0 ? 'Miễn phí' : formatCurrency(order?.shippingFee)}
            </span>
          </div>
          <div className="flex justify-between pt-2 border-t border-surface-container text-body-lg font-bold text-on-surface">
            <span>Tổng thanh toán:</span>
            <span className="text-secondary">{formatCurrency(order?.totalAmount)}</span>
          </div>
        </div>
      </div>

      {/* Các nút thao tác */}
      <div className="flex flex-wrap items-center justify-center gap-4">
        <Link to="/catalog" className="btn-atelier-primary px-8">
          Tiếp Tục Mua Sắm
        </Link>
        <Link to="/account" className="btn-atelier-outline px-8">
          Quản Lý Đơn Hàng Của Tôi
        </Link>
      </div>
    </div>
  );
};

export default OrderSuccessPage;
