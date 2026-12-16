import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import api from '../../services/api';
import { formatCurrency } from '../../utils/formatters';

const VnpayReturnPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [status, setStatus] = useState('verifying'); // 'verifying' (đang xác thực) | 'success' (thành công) | 'failed' (thất bại)
  const [message, setMessage] = useState('Đang xác thực giao dịch từ cổng thanh toán VNPay...');
  const [order, setOrder] = useState(null);
  const [transactionNo, setTransactionNo] = useState('');

  useEffect(() => {
    const verify = async () => {
      try {
        const res = await api.get(`/payments/vnpay/verify${location.search}`);
        if (res.success) {
          setStatus('success');
          setMessage(res.message || 'Thanh toán VNPay thành công!');
          setOrder(res.order);
          setTransactionNo(res.transactionNo || '');
        } else {
          setStatus('failed');
          setMessage(res.message || 'Giao dịch thanh toán chưa hoàn tất.');
          setOrder(res.order || null);
        }
      } catch (err) {
        setStatus('failed');
        setMessage(err.message || 'Không thể xác thực giao dịch VNPay.');
      }
    };
    if (location.search) {
      verify();
    } else {
      setStatus('failed');
      setMessage('Không có dữ liệu phản hồi từ VNPay.');
    }
  }, [location.search]);

  const handleRetryPayment = async () => {
    if (!order?._id) return;
    try {
      const payRes = await api.post('/payments/vnpay/create', { orderId: order._id });
      if (payRes.success && payRes.paymentUrl) {
        window.location.href = payRes.paymentUrl;
      }
    } catch (err) {
      setMessage(err.message || 'Không thể tạo lại liên kết thanh toán.');
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-16">
      <div className="bg-surface-container-lowest border border-surface-container rounded-2xl p-8 text-center space-y-5 shadow-sm">
        {status === 'verifying' && (
          <>
            <span className="material-symbols-outlined text-5xl text-secondary animate-spin">
              progress_activity
            </span>
            <h1 className="font-editorial-sans text-2xl font-semibold text-on-surface">
              Đang Xác Thực Thanh Toán
            </h1>
            <p className="text-body-sm text-on-surface-variant">{message}</p>
          </>
        )}

        {status === 'success' && (
          <>
            <div className="w-16 h-16 rounded-full bg-emerald-500/15 text-emerald-700 flex items-center justify-center mx-auto">
              <span className="material-symbols-outlined text-4xl">check_circle</span>
            </div>
            <h1 className="font-editorial-sans text-2xl font-semibold text-on-surface">
              Thanh Toán VNPay Thành Công
            </h1>
            <p className="text-body-sm text-on-surface-variant">{message}</p>
            {order && (
              <div className="bg-surface-container-low rounded-xl p-4 text-left text-body-sm space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-on-surface-variant">Mã đơn hàng:</span>
                  <strong>{order.orderNumber}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-on-surface-variant">Số tiền đã thanh toán:</span>
                  <strong className="text-secondary">{formatCurrency(order.totalAmount)}</strong>
                </div>
                {transactionNo && (
                  <div className="flex justify-between">
                    <span className="text-on-surface-variant">Mã giao dịch VNPay:</span>
                    <strong>{transactionNo}</strong>
                  </div>
                )}
              </div>
            )}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              {order?.orderNumber && (
                <button
                  onClick={() =>
                    navigate(`/order-success/${order.orderNumber.replace('#', '')}`, {
                      state: { order }
                    })
                  }
                  className="flex-1 btn-atelier-primary"
                >
                  Xem Chi Tiết Đơn Hàng
                </button>
              )}
              <Link to="/catalog" className="flex-1 btn-atelier-outline">
                Tiếp Tục Mua Sắm
              </Link>
            </div>
          </>
        )}

        {status === 'failed' && (
          <>
            <div className="w-16 h-16 rounded-full bg-error-container text-on-error-container flex items-center justify-center mx-auto">
              <span className="material-symbols-outlined text-4xl">cancel</span>
            </div>
            <h1 className="font-editorial-sans text-2xl font-semibold text-on-surface">
              Thanh Toán Chưa Hoàn Tất
            </h1>
            <p className="text-body-sm text-on-surface-variant">{message}</p>
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              {order?._id && (
                <button onClick={handleRetryPayment} className="flex-1 btn-atelier-primary">
                  Thanh Toán Lại Qua VNPay
                </button>
              )}
              <Link to="/account" className="flex-1 btn-atelier-outline">
                Về Trang Tài Khoản
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default VnpayReturnPage;
