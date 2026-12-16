import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { DEMO_RETURNS } from '../../utils/demoData';

const AdminReturns = () => {
  const [returns, setReturns] = useState(DEMO_RETURNS);
  const [loading, setLoading] = useState(false);
  const [selectedReturn, setSelectedReturn] = useState(null);
  const [status, setStatus] = useState('pending');
  const [refundAmount, setRefundAmount] = useState(0);
  const [resolutionNote, setResolutionNote] = useState('');
  const [updating, setUpdating] = useState(false);

  // Trạng thái hộp thoại tạo yêu cầu đổi trả thủ công bởi Admin/Nhân viên
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [eligibleOrders, setEligibleOrders] = useState([]);
  const [selectedOrderId, setSelectedOrderId] = useState('');
  const [manualOrderNumber, setManualOrderNumber] = useState('');
  const [createItems, setCreateItems] = useState([]);
  const [createReason, setCreateReason] = useState('Khách yêu cầu đổi size');
  const [createStatus, setCreateStatus] = useState('pending');
  const [createRefundAmount, setCreateRefundAmount] = useState(0);
  const [createNote, setCreateNote] = useState('');
  const [creating, setCreating] = useState(false);

  const fetchReturns = async () => {
    try {
      setLoading(true);
      const res = await api.get('/returns/admin/all');
      if (res.success && res.returns && res.returns.length > 0) {
        setReturns(res.returns);
      } else {
        setReturns(DEMO_RETURNS);
      }
    } catch (err) {
      console.warn('Returns fetch error (using demo):', err.message);
      setReturns(DEMO_RETURNS);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReturns();
  }, []);

  const openCreateModal = async () => {
    setShowCreateModal(true);
    setSelectedOrderId('');
    setManualOrderNumber('');
    setCreateItems([]);
    setCreateReason('Khách yêu cầu đổi size');
    setCreateStatus('pending');
    setCreateRefundAmount(0);
    setCreateNote('');

    try {
      const res = await api.get('/orders/admin/all?limit=50');
      if (res.success && Array.isArray(res.orders)) {
        setEligibleOrders(res.orders.filter((o) => o.orderStatus !== 'cancelled'));
      }
    } catch (err) {
      console.warn('Orders fetch error for return modal:', err.message);
    }
  };

  const handleSelectOrderForReturn = (orderId) => {
    setSelectedOrderId(orderId);
    const found = eligibleOrders.find((o) => o._id === orderId);
    if (found) {
      setManualOrderNumber(found.orderNumber);
      setCreateItems(
        (found.items || []).map((it) => ({
          sku: it.sku,
          productName: it.name,
          colorName: it.colorName,
          size: it.size,
          maxQty: it.quantity,
          quantity: it.quantity,
          selected: true
        }))
      );
    } else {
      setCreateItems([]);
    }
  };

  const handleCreateReturnSubmit = async (e) => {
    e.preventDefault();
    const chosenItems = createItems.filter((i) => i.selected && i.quantity > 0);
    if (!selectedOrderId && !manualOrderNumber.trim()) {
      alert('Vui lòng chọn đơn hàng.');
      return;
    }
    if (chosenItems.length === 0) {
      alert('Vui lòng chọn ít nhất 1 sản phẩm đổi trả.');
      return;
    }

    try {
      setCreating(true);
      const res = await api.post('/returns/admin', {
        orderId: selectedOrderId || undefined,
        orderNumber: manualOrderNumber.trim() || undefined,
        items: chosenItems.map((i) => ({
          sku: i.sku,
          productName: i.productName,
          quantity: Number(i.quantity),
          reason: createReason.trim() || 'Yêu cầu đổi trả'
        })),
        status: createStatus,
        refundAmount: Number(createRefundAmount) || 0,
        resolutionNote: createNote.trim()
      });

      if (res.success && res.returnDoc) {
        setShowCreateModal(false);
        await fetchReturns();
        alert(res.message || 'Thêm yêu cầu đổi trả thành công.');
      }
    } catch (err) {
      alert(err.message || 'Không thể tạo yêu cầu đổi trả.');
    } finally {
      setCreating(false);
    }
  };

  const openResolutionModal = (ret) => {
    setSelectedReturn(ret);
    setStatus(ret.status);
    setRefundAmount(ret.refundAmount || 0);
    setResolutionNote(ret.resolutionNote || '');
  };

  const handleSaveResolution = async (e) => {
    e.preventDefault();
    if (!selectedReturn) return;

    try {
      setUpdating(true);
      const res = await api.put(`/returns/${selectedReturn._id}`, {
        status,
        refundAmount: Number(refundAmount),
        resolutionNote
      });

      if (res.success && res.returnDoc) {
        setReturns(returns.map((r) => (r._id === selectedReturn._id ? res.returnDoc : r)));
        setSelectedReturn(null);
        alert('Cập nhật xử lý yêu cầu đổi trả thành công.');
        return;
      }
    } catch (err) {
      console.warn('Resolution API error, updating demo state:', err.message);
    } finally {
      setUpdating(false);
    }

    // Lưu dữ liệu dự phòng chế độ demo
    setReturns(
      returns.map((r) =>
        r._id === selectedReturn._id
          ? { ...r, status, refundAmount: Number(refundAmount), resolutionNote }
          : r
      )
    );
    setSelectedReturn(null);
    alert('Cập nhật xử lý yêu cầu đổi trả thành công!');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="font-label-caps text-label-caps uppercase text-secondary tracking-widest block">
            Hậu Mãi &amp; Chăm Sóc Khách Hàng
          </span>
          <h1 className="font-editorial-serif text-3xl font-semibold text-on-surface">
            Quản Lý Yêu Cầu Đổi Trả &amp; Hoàn Tiền
          </h1>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="btn-atelier-primary text-xs self-start sm:self-auto"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          <span>Thêm Yêu Cầu Đổi Trả</span>
        </button>
      </div>

      <div className="bg-surface-container-lowest border border-surface-container rounded shadow-sm overflow-x-auto">
        <table className="w-full text-left border-collapse text-body-sm">
          <thead>
            <tr className="bg-surface-container font-label-caps text-label-caps uppercase text-on-surface-variant">
              <th className="py-3 px-4">Mã Yêu Cầu</th>
              <th className="py-3 px-4">Đơn Hàng Gốc</th>
              <th className="py-3 px-4">Khách Hàng</th>
              <th className="py-3 px-4">Sản Phẩm &amp; Lý Do</th>
              <th className="py-3 px-4 text-center">Trạng Thái</th>
              <th className="py-3 px-4 text-right">Thao Tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-container">
            {loading ? (
              <tr><td colSpan={6} className="py-8 text-center text-outline">Đang tải danh sách đổi trả...</td></tr>
            ) : returns.length === 0 ? (
              <tr><td colSpan={6} className="py-8 text-center text-outline">Chưa có yêu cầu đổi trả nào phát sinh.</td></tr>
            ) : (
              returns.map((ret) => (
                <tr key={ret._id} className="hover:bg-surface-container-low transition-colors">
                  <td className="py-3 px-4 font-label-numeric font-bold text-on-surface">
                    {ret.returnNumber}
                    <span className="block text-[11px] text-outline font-normal">{formatDate(ret.createdAt)}</span>
                  </td>
                  <td className="py-3 px-4 font-label-numeric font-bold text-secondary">
                    {ret.order?.orderNumber || '—'}
                  </td>
                  <td className="py-3 px-4">
                    <strong className="block text-on-surface">
                      {ret.user?.name || ret.customer?.name || ret.order?.customerInfo?.fullName || 'Khách Vãng Lai'}
                    </strong>
                    <span className="text-[12px] text-outline">
                      {ret.user?.phone || ret.customer?.phone || ret.order?.customerInfo?.phone || '—'}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    {ret.items && ret.items.length > 0 ? (
                      ret.items.map((it, idx) => (
                        <div key={idx} className="text-body-sm">
                          <span className="font-semibold text-on-surface">{it.productName} ({it.sku})</span>
                          <p className="text-[12px] text-on-surface-variant italic">Lý do: "{it.reason}"</p>
                        </div>
                      ))
                    ) : (
                      <div className="text-body-sm">
                        <span className="font-semibold text-on-surface">{ret.productName || 'Sản phẩm may đo'}</span>
                        <p className="text-[12px] text-on-surface-variant italic">Lý do: "{ret.reason || 'Yêu cầu đổi trả'}"</p>
                      </div>
                    )}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className={`px-2.5 py-0.5 rounded text-[11px] font-label-caps uppercase font-bold ${
                      ret.status === 'completed'
                        ? 'bg-surface-container-highest text-on-surface'
                        : ret.status === 'approved'
                        ? 'bg-secondary text-on-secondary'
                        : ret.status === 'rejected'
                        ? 'bg-error-container text-on-error-container'
                        : 'bg-surface-container text-on-surface'
                    }`}>
                      {ret.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => openResolutionModal(ret)}
                      className="px-3 py-1 bg-primary text-on-primary hover:bg-secondary rounded font-label-caps text-[11px] uppercase transition-colors"
                    >
                      Xử Lý
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Hộp thoại tạo yêu cầu đổi trả thủ công (Admin/Nhân viên) */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary/60 backdrop-blur-sm">
          <div className="bg-surface-container-lowest max-w-xl w-full p-6 sm:p-8 rounded shadow-2xl border border-surface-container-high space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-surface-container">
              <div>
                <span className="font-label-caps text-[11px] text-secondary uppercase tracking-wider block">
                  TẠO THỦ CÔNG BỞI ADMIN / NHÂN VIÊN
                </span>
                <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface">
                  Thêm Yêu Cầu Đổi Trả
                </h3>
              </div>
              <button type="button" onClick={() => setShowCreateModal(false)} className="text-outline hover:text-on-surface">
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <form onSubmit={handleCreateReturnSubmit} className="space-y-4">
              <div>
                <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">
                  Chọn Đơn Hàng Gốc *
                </label>
                <select
                  value={selectedOrderId}
                  onChange={(e) => handleSelectOrderForReturn(e.target.value)}
                  className="w-full bg-surface-container px-3 py-2.5 rounded text-body-sm font-semibold"
                >
                  <option value="">-- Chọn đơn hàng --</option>
                  {eligibleOrders.map((ord) => (
                    <option key={ord._id} value={ord._id}>
                      {ord.orderNumber} — {ord.customerInfo?.fullName || 'Khách'} ({formatCurrency(ord.totalAmount)}) [{ord.orderStatus}]
                    </option>
                  ))}
                </select>
              </div>

              {createItems.length > 0 && (
                <div className="space-y-2">
                  <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant">
                    Chọn Sản Phẩm Đổi Trả
                  </label>
                  <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                    {createItems.map((item, idx) => (
                      <div key={item.sku} className="flex items-center justify-between gap-3 p-2.5 bg-surface-container-low rounded border border-surface-container text-body-sm">
                        <label className="flex items-center gap-2 cursor-pointer flex-1">
                          <input
                            type="checkbox"
                            checked={item.selected}
                            onChange={(e) => {
                              const next = [...createItems];
                              next[idx].selected = e.target.checked;
                              setCreateItems(next);
                            }}
                            className="accent-primary"
                          />
                          <div>
                            <p className="font-semibold text-on-surface line-clamp-1">{item.productName}</p>
                            <p className="text-[11px] text-on-surface-variant">{item.sku} • {item.colorName} • Size {item.size}</p>
                          </div>
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={item.maxQty}
                          disabled={!item.selected}
                          value={item.quantity}
                          onChange={(e) => {
                            const val = Math.max(1, Math.min(item.maxQty, Number(e.target.value) || 1));
                            const next = [...createItems];
                            next[idx].quantity = val;
                            setCreateItems(next);
                          }}
                          className="w-14 px-2 py-1 text-center bg-surface-container rounded text-xs font-label-numeric"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">
                  Lý Do Đổi Trả *
                </label>
                <input
                  type="text"
                  required
                  value={createReason}
                  onChange={(e) => setCreateReason(e.target.value)}
                  placeholder="Khách yêu cầu đổi size M sang L / Lỗi đường may..."
                  className="w-full bg-surface-container px-3 py-2 rounded text-body-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">
                    Trạng Thái Ban Đầu
                  </label>
                  <select
                    value={createStatus}
                    onChange={(e) => setCreateStatus(e.target.value)}
                    className="w-full bg-surface-container px-3 py-2 rounded text-body-sm font-semibold"
                  >
                    <option value="pending">Chờ kiểm tra hàng</option>
                    <option value="approved">Đã duyệt đổi size / mẫu</option>
                    <option value="completed">Hoàn tất</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">
                    Số Tiền Hoàn (nếu có)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={createRefundAmount}
                    onChange={(e) => setCreateRefundAmount(e.target.value)}
                    className="w-full bg-surface-container px-3 py-2 rounded text-body-sm font-label-numeric"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">
                  Ghi Chú Xử Lý
                </label>
                <textarea
                  rows={2}
                  value={createNote}
                  onChange={(e) => setCreateNote(e.target.value)}
                  placeholder="Ghi chú tiếp nhận qua hotline / tại quầy..."
                  className="w-full bg-surface-container px-3 py-2 rounded text-body-sm"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-surface-container">
                <button type="button" onClick={() => setShowCreateModal(false)} className="btn-atelier-outline text-xs">
                  Hủy Bỏ
                </button>
                <button type="submit" disabled={creating} className="btn-atelier-primary text-xs">
                  {creating ? 'Đang Tạo...' : 'Lưu Yêu Cầu Đổi Trả'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Hộp thoại xử lý đổi trả */}
      {selectedReturn && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary/60 backdrop-blur-sm">
          <div className="bg-surface-container-lowest max-w-md w-full p-6 sm:p-8 rounded shadow-2xl border border-surface-container space-y-4">
            <h3 className="font-headline-sm text-headline-sm uppercase font-semibold text-on-surface">
              Xử Lý Đổi Trả: {selectedReturn.returnNumber}
            </h3>

            <form onSubmit={handleSaveResolution} className="space-y-4 text-body-sm">
              <div>
                <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">
                  Trạng Thái Xử Lý
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full bg-surface-container px-3 py-2 rounded text-body-sm font-semibold"
                >
                  <option value="pending">Chờ kiểm tra hàng</option>
                  <option value="approved">Đã duyệt đổi size / mẫu</option>
                  <option value="rejected">Từ chối đổi trả</option>
                  <option value="completed">Hoàn tất hoàn tiền / đổi mới</option>
                </select>
              </div>

              <div>
                <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">
                  Số Tiền Hoàn Lại (nếu có)
                </label>
                <input
                  type="number"
                  value={refundAmount}
                  onChange={(e) => setRefundAmount(e.target.value)}
                  className="w-full bg-surface-container px-3 py-2 rounded text-body-sm font-label-numeric font-bold"
                />
              </div>

              <div>
                <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">
                  Biên Bản / Ghi Chú Phản Hồi Khách Hàng
                </label>
                <textarea
                  value={resolutionNote}
                  onChange={(e) => setResolutionNote(e.target.value)}
                  rows={3}
                  placeholder="Đã nhận sản phẩm kiểm tra đường may nguyên vẹn, chuyển gửi size M đổi cho khách..."
                  className="w-full bg-surface-container px-3 py-2 rounded text-body-sm"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-surface-container">
                <button type="button" onClick={() => setSelectedReturn(null)} className="btn-atelier-outline text-xs">
                  Hủy Bỏ
                </button>
                <button type="submit" disabled={updating} className="btn-atelier-primary text-xs">
                  {updating ? 'Đang Lưu...' : 'Cập Nhật Biên Bản'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminReturns;
