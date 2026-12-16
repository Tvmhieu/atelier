import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { DEMO_COUPONS } from '../../utils/demoData';

const AdminCoupons = () => {
  const [coupons, setCoupons] = useState(DEMO_COUPONS);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    code: '',
    description: '',
    discountType: 'percentage',
    discountValue: 10,
    minOrderValue: 1500000,
    maxDiscount: 500000,
    endDate: '2026-12-31',
    usageLimit: 100,
    isActive: true
  });

  const fetchCoupons = async () => {
    try {
      setLoading(true);
      const res = await api.get('/coupons');
      if (res.success && res.coupons && res.coupons.length > 0) {
        setCoupons(res.coupons);
      } else {
        setCoupons(DEMO_COUPONS);
      }
    } catch (err) {
      console.warn('Coupons fetch error (using demo):', err.message);
      setCoupons(DEMO_COUPONS);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const openCreateModal = () => {
    setFormData({
      code: '',
      description: '',
      discountType: 'percentage',
      discountValue: 10,
      minOrderValue: 1500000,
      maxDiscount: 500000,
      endDate: '2026-12-31',
      usageLimit: 100,
      isActive: true
    });
    setIsModalOpen(true);
  };

  const handleCreateCoupon = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/coupons', formData);
      if (res.success) {
        setIsModalOpen(false);
        await fetchCoupons();
        return;
      }
    } catch (err) {
      console.warn('Coupon create API error, adding in demo state:', err.message);
    }

    // Tạo dữ liệu dự phòng chế độ demo
    setCoupons([
      {
        _id: `cp_${Date.now()}`,
        ...formData,
        usedCount: 0
      },
      ...coupons
    ]);
    setIsModalOpen(false);
    alert('Tạo mã voucher mới thành công!');
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa mã voucher này?')) return;
    try {
      const res = await api.delete(`/coupons/${id}`);
      if (res.success) {
        setCoupons(coupons.filter((c) => c._id !== id));
        return;
      }
    } catch (err) {
      console.warn('Coupon delete API error, updating demo state:', err.message);
    }
    setCoupons(coupons.filter((c) => c._id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="font-label-caps text-label-caps uppercase text-secondary tracking-widest block">
            Chương Trình Khuyến Mãi
          </span>
          <h1 className="font-editorial-serif text-3xl font-semibold text-on-surface">
            Quản Lý Mã Giảm Giá &amp; Voucher VIP
          </h1>
        </div>
        <button onClick={openCreateModal} className="btn-atelier-primary">
          <span className="material-symbols-outlined text-[18px]">add_box</span>
          <span>Tạo Voucher Mới</span>
        </button>
      </div>

      <div className="bg-surface-container-lowest border border-surface-container rounded shadow-sm overflow-x-auto">
        <table className="w-full text-left border-collapse text-body-sm">
          <thead>
            <tr className="bg-surface-container font-label-caps text-label-caps uppercase text-on-surface-variant">
              <th className="py-3 px-4">Mã Code</th>
              <th className="py-3 px-4">Loại &amp; Mức Giảm</th>
              <th className="py-3 px-4">Đơn Tối Thiểu</th>
              <th className="py-3 px-4 text-center">Đã Dùng / Giới Hạn</th>
              <th className="py-3 px-4">Hạn Sử Dụng</th>
              <th className="py-3 px-4 text-center">Trạng Thái</th>
              <th className="py-3 px-4 text-right">Thao Tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-container">
            {loading ? (
              <tr><td colSpan={7} className="py-8 text-center text-outline">Đang tải mã giảm giá...</td></tr>
            ) : coupons.length === 0 ? (
              <tr><td colSpan={7} className="py-8 text-center text-outline">Chưa có mã giảm giá nào.</td></tr>
            ) : (
              coupons.map((c) => (
                <tr key={c._id} className="hover:bg-surface-container-low transition-colors">
                  <td className="py-3 px-4 font-label-numeric font-bold text-on-surface text-body-md">
                    {c.code}
                    <span className="block text-[11px] text-outline font-normal">{c.description}</span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-semibold text-secondary">
                      {c.discountType === 'percentage' ? `${c.discountValue}%` : formatCurrency(c.discountValue)}
                    </span>
                    {c.maxDiscount && (
                      <span className="block text-[11px] text-outline">Tối đa {formatCurrency(c.maxDiscount)}</span>
                    )}
                  </td>
                  <td className="py-3 px-4 font-label-numeric">{formatCurrency(c.minOrderValue)}</td>
                  <td className="py-3 px-4 text-center font-label-numeric font-semibold">
                    {c.usedCount} / {c.usageLimit}
                  </td>
                  <td className="py-3 px-4 font-label-numeric text-[12px]">{formatDate(c.endDate, false)}</td>
                  <td className="py-3 px-4 text-center">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-label-caps uppercase font-bold ${
                      c.isActive ? 'bg-secondary-fixed text-on-secondary-fixed' : 'bg-surface-container text-outline'
                    }`}>
                      {c.isActive ? 'Kích hoạt' : 'Tạm dừng'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => handleDelete(c._id)}
                      className="p-1 text-error hover:text-on-error"
                      title="Xóa voucher"
                    >
                      <span className="material-symbols-outlined text-[18px]">delete</span>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Hộp thoại */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary/60 backdrop-blur-sm">
          <div className="bg-surface-container-lowest max-w-md w-full p-6 sm:p-8 rounded shadow-2xl border border-surface-container space-y-4">
            <h3 className="font-headline-sm text-headline-sm uppercase font-semibold text-on-surface">
              Tạo Mã Khuyến Mãi Mới
            </h3>

            <form onSubmit={handleCreateCoupon} className="space-y-4 text-body-sm">
              <div>
                <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">Mã code (Viết hoa) *</label>
                <input
                  type="text"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  required
                  placeholder="VD: ATELIER20"
                  className="w-full bg-surface-container px-3 py-2 rounded text-body-sm font-label-numeric uppercase font-bold"
                />
              </div>

              <div>
                <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">Mô tả chương trình</label>
                <input
                  type="text"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Giảm 20% cho thành viên mới..."
                  className="w-full bg-surface-container px-3 py-2 rounded text-body-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">Loại chiết khấu</label>
                  <select
                    value={formData.discountType}
                    onChange={(e) => setFormData({ ...formData, discountType: e.target.value })}
                    className="w-full bg-surface-container px-3 py-2 rounded text-body-sm"
                  >
                    <option value="percentage">Phần trăm (%)</option>
                    <option value="fixed">Số tiền cố định (VNĐ)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">Giá trị giảm *</label>
                  <input
                    type="number"
                    value={formData.discountValue}
                    onChange={(e) => setFormData({ ...formData, discountValue: Number(e.target.value) })}
                    required
                    className="w-full bg-surface-container px-3 py-2 rounded text-body-sm font-label-numeric font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">Đơn tối thiểu (VNĐ)</label>
                  <input
                    type="number"
                    value={formData.minOrderValue}
                    onChange={(e) => setFormData({ ...formData, minOrderValue: Number(e.target.value) })}
                    className="w-full bg-surface-container px-3 py-2 rounded text-body-sm font-label-numeric"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">Giới hạn số lượt</label>
                  <input
                    type="number"
                    value={formData.usageLimit}
                    onChange={(e) => setFormData({ ...formData, usageLimit: Number(e.target.value) })}
                    className="w-full bg-surface-container px-3 py-2 rounded text-body-sm font-label-numeric"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">Ngày hết hạn *</label>
                <input
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                  required
                  className="w-full bg-surface-container px-3 py-2 rounded text-body-sm font-label-numeric"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-surface-container">
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn-atelier-outline text-xs">
                  Hủy Bỏ
                </button>
                <button type="submit" className="btn-atelier-primary text-xs">
                  Lưu Voucher
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCoupons;
