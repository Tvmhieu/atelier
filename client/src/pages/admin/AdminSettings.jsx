import React, { useState, useEffect } from 'react';
import api from '../../services/api';

const AdminSettings = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  // Thông tin chung của cửa hàng
  const [storeName, setStoreName] = useState('ATELIER Haute Modern Fashion');
  const [hotline, setHotline] = useState('1900 8899');
  const [email, setEmail] = useState('concierge@atelier.vn');
  const [workingHours, setWorkingHours] = useState('09:30 - 21:30 (Hàng ngày)');
  const [footerNote, setFooterNote] = useState('');
  const [socialFacebook, setSocialFacebook] = useState('');
  const [socialInstagram, setSocialInstagram] = useState('');

  // Danh sách chi nhánh cửa hàng
  const [branches, setBranches] = useState([]);
  const [editingBranchIndex, setEditingBranchIndex] = useState(null);
  const [branchForm, setBranchForm] = useState({
    name: '',
    address: '',
    city: 'Hồ Chí Minh',
    phone: '',
    openingHours: '09:30 - 21:30',
    isFlagship: false,
    googleMapUrl: '',
    isActive: true,
  });
  const [isBranchModalOpen, setIsBranchModalOpen] = useState(false);

  // Tải cài đặt cửa hàng
  const fetchSettings = async () => {
    try {
      setLoading(true);
      const data = await api.get('/settings/store');
      const s = data.data || data.settings;
      if (s) {
        setStoreName(s.storeName || '');
        setHotline(s.hotline || '');
        setEmail(s.email || '');
        setWorkingHours(s.workingHours || '');
        setFooterNote(s.footerNote || '');
        setSocialFacebook(s.socialLinks?.facebook || '');
        setSocialInstagram(s.socialLinks?.instagram || '');
        setBranches(s.branches || []);
      }
    } catch (err) {
      console.error('Lỗi khi tải thông tin cửa hàng:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  // Lưu thông tin chung
  const handleSaveGeneral = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const payload = {
        storeName,
        hotline,
        email,
        workingHours,
        footerNote,
        socialLinks: {
          facebook: socialFacebook,
          instagram: socialInstagram,
        },
        branches,
      };

      const data = await api.put('/settings/store', payload);
      if (data.success) {
        setMessage({ type: 'success', text: 'Đã lưu thông tin liên hệ và cửa hàng thành công!' });
        setTimeout(() => setMessage({ type: '', text: '' }), 4000);
      } else {
        setMessage({ type: 'error', text: data.message || 'Lưu thất bại' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'Lỗi kết nối máy chủ' });
    } finally {
      setSaving(false);
    }
  };

  // Các hàm xử lý chi nhánh
  const handleOpenAddBranch = () => {
    setEditingBranchIndex(null);
    setBranchForm({
      name: '',
      address: '',
      city: 'Hồ Chí Minh',
      phone: '',
      openingHours: '09:30 - 21:30',
      isFlagship: false,
      googleMapUrl: '',
      isActive: true,
    });
    setIsBranchModalOpen(true);
  };

  const handleOpenEditBranch = (index) => {
    setEditingBranchIndex(index);
    setBranchForm({ ...branches[index] });
    setIsBranchModalOpen(true);
  };

  const handleDeleteBranch = (index) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa chi nhánh cửa hàng này?')) return;
    const updated = branches.filter((_, i) => i !== index);
    setBranches(updated);
  };

  const handleSaveBranch = (e) => {
    e.preventDefault();
    if (!branchForm.name.trim() || !branchForm.address.trim()) {
      alert('Vui lòng nhập tên cửa hàng và địa chỉ!');
      return;
    }

    let updated = [...branches];
    if (editingBranchIndex !== null) {
      updated[editingBranchIndex] = branchForm;
    } else {
      updated.push(branchForm);
    }
    setBranches(updated);
    setIsBranchModalOpen(false);
  };

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      {/* Tiêu đề trang */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-surface-container">
        <div>
          <span className="font-label-caps text-label-caps uppercase text-secondary tracking-widest block mb-1">
            CẤU HÌNH DOANH NGHIỆP
          </span>
          <h1 className="font-editorial-serif text-3xl text-on-surface uppercase tracking-tight">
            Thông Tin Liên Hệ & Danh Sách Cửa Hàng
          </h1>
          <p className="text-body-sm text-on-surface-variant mt-1">
            Chỉnh sửa số điện thoại, hotline, email liên hệ và danh sách các chi nhánh cửa hàng hiển thị trực tiếp trên trang chủ, chân trang (Footer) và trang Liên Hệ.
          </p>
        </div>
        <button
          onClick={handleSaveGeneral}
          disabled={saving}
          className="flex items-center gap-2 px-6 py-2.5 bg-primary text-on-primary rounded font-bold text-body-sm shadow hover:bg-primary/90 transition-all disabled:opacity-50"
        >
          <span className="material-symbols-outlined text-[18px]">save</span>
          <span>{saving ? 'Đang lưu...' : 'Lưu Thay Đổi Toàn Bộ'}</span>
        </button>
      </div>

      {message.text && (
        <div
          className={`p-4 rounded-lg text-body-sm flex items-center gap-2 ${
            message.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-rose-50 text-rose-800 border border-rose-200'
          }`}
        >
          <span className="material-symbols-outlined text-[20px]">
            {message.type === 'success' ? 'check_circle' : 'error'}
          </span>
          <span>{message.text}</span>
        </div>
      )}

      {loading ? (
        <div className="py-20 text-center text-outline">
          <span className="material-symbols-outlined text-4xl animate-spin">progress_activity</span>
          <p className="mt-2 text-body-sm">Đang tải cấu hình thông tin cửa hàng...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Cột trái: Thông tin liên hệ chung (5 cột) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-surface-container-lowest border border-surface-container rounded-xl p-6 shadow-sm space-y-4">
              <h2 className="font-headline-sm text-headline-sm uppercase text-secondary font-semibold flex items-center gap-2">
                <span className="material-symbols-outlined text-[20px]">contact_phone</span>
                <span>Thông Tin Liên Hệ Chính</span>
              </h2>

              <div>
                <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">
                  Tên Thương Hiệu / Đơn Vị:
                </label>
                <input
                  type="text"
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  className="w-full bg-surface-container border border-surface-container-high rounded px-3 py-2 text-body-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">
                  Số Hotline Thượng Khách:
                </label>
                <input
                  type="text"
                  value={hotline}
                  onChange={(e) => setHotline(e.target.value)}
                  placeholder="Ví dụ: 1900 8899 hoặc 0901 234 567"
                  className="w-full bg-surface-container border border-surface-container-high rounded px-3 py-2 text-body-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">
                  Email CSKH / Concierge:
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="concierge@atelier.vn"
                  className="w-full bg-surface-container border border-surface-container-high rounded px-3 py-2 text-body-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">
                  Khung Giờ Mở Cửa Phục Vụ:
                </label>
                <input
                  type="text"
                  value={workingHours}
                  onChange={(e) => setWorkingHours(e.target.value)}
                  placeholder="09:30 - 21:30 (Mở cửa tất cả các ngày trong tuần)"
                  className="w-full bg-surface-container border border-surface-container-high rounded px-3 py-2 text-body-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">
                  Thông Điệp / Giới Thiệu Chân Trang (Footer):
                </label>
                <textarea
                  rows={3}
                  value={footerNote}
                  onChange={(e) => setFooterNote(e.target.value)}
                  placeholder="Giới thiệu triết lý thương hiệu, bản sắc may đo haute couture..."
                  className="w-full bg-surface-container border border-surface-container-high rounded px-3 py-2 text-body-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </div>

              <div className="pt-2 border-t border-surface-container space-y-3">
                <span className="text-[12px] font-label-caps uppercase text-secondary font-bold block">
                  Kênh Mạng Xã Hội
                </span>
                <div>
                  <label className="block text-[11px] text-outline mb-1">Facebook URL:</label>
                  <input
                    type="text"
                    value={socialFacebook}
                    onChange={(e) => setSocialFacebook(e.target.value)}
                    placeholder="https://facebook.com/atelierfashion"
                    className="w-full bg-surface-container border border-surface-container-high rounded px-3 py-1.5 text-body-xs text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-outline mb-1">Instagram URL:</label>
                  <input
                    type="text"
                    value={socialInstagram}
                    onChange={(e) => setSocialInstagram(e.target.value)}
                    placeholder="https://instagram.com/atelierfashion"
                    className="w-full bg-surface-container border border-surface-container-high rounded px-3 py-1.5 text-body-xs text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Cột phải: Quản lý chi nhánh cửa hàng (7 cột) */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-surface-container-lowest border border-surface-container rounded-xl p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-surface-container">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-secondary text-[22px]">store</span>
                  <h2 className="font-headline-sm text-headline-sm uppercase text-secondary font-semibold">
                    Danh Sách Chi Nhánh Cửa Hàng ({branches.length})
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={handleOpenAddBranch}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-secondary-fixed text-on-secondary-fixed rounded text-body-xs font-bold hover:bg-secondary-fixed/80 transition-colors"
                >
                  <span className="material-symbols-outlined text-[16px]">add</span>
                  <span>Thêm Chi Nhánh Mới</span>
                </button>
              </div>

              {branches.length === 0 ? (
                <div className="py-12 text-center text-outline">
                  <span className="material-symbols-outlined text-4xl">storefront</span>
                  <p className="mt-2 text-body-sm">Chưa có chi nhánh cửa hàng nào.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {branches.map((branch, index) => (
                    <div
                      key={index}
                      className="p-4 bg-surface-container-low border border-surface-container rounded-lg flex items-start justify-between gap-4 hover:border-secondary/40 transition-colors"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-on-surface text-body-md">{branch.name}</h3>
                          {branch.isFlagship && (
                            <span className="px-2 py-0.5 bg-primary text-on-primary text-[10px] font-label-caps uppercase rounded">
                              Flagship Store
                            </span>
                          )}
                          {!branch.isActive && (
                            <span className="px-2 py-0.5 bg-neutral-200 text-neutral-700 text-[10px] font-label-caps uppercase rounded">
                              Tạm ẩn
                            </span>
                          )}
                        </div>
                        <p className="text-body-sm text-on-surface-variant flex items-center gap-1">
                          <span className="material-symbols-outlined text-[16px] text-outline">location_on</span>
                          <span>{branch.address} {branch.city ? `(${branch.city})` : ''}</span>
                        </p>
                        <div className="flex flex-wrap items-center gap-4 text-body-xs text-outline pt-1">
                          {branch.phone && (
                            <span className="flex items-center gap-1">
                              <span className="material-symbols-outlined text-[14px]">call</span>
                              {branch.phone}
                            </span>
                          )}
                          {branch.openingHours && (
                            <span className="flex items-center gap-1">
                              <span className="material-symbols-outlined text-[14px]">schedule</span>
                              {branch.openingHours}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1 flex-shrink-0">
                        <button
                          type="button"
                          onClick={() => handleOpenEditBranch(index)}
                          className="p-1.5 text-outline hover:text-on-surface rounded hover:bg-surface-container"
                          title="Sửa chi nhánh"
                        >
                          <span className="material-symbols-outlined text-[18px]">edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteBranch(index)}
                          className="p-1.5 text-outline hover:text-rose-600 rounded hover:bg-rose-50"
                          title="Xóa chi nhánh"
                        >
                          <span className="material-symbols-outlined text-[18px]">delete</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Hộp thoại thêm/sửa chi nhánh */}
      {isBranchModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-surface-container-lowest border border-surface-container rounded-xl w-full max-w-lg shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-surface-container">
              <h3 className="font-editorial-serif text-xl uppercase text-on-surface">
                {editingBranchIndex !== null ? 'Chỉnh Sửa Chi Nhánh' : 'Thêm Chi Nhánh Cửa Hàng'}
              </h3>
              <button
                onClick={() => setIsBranchModalOpen(false)}
                className="p-1 text-outline hover:text-on-surface rounded-full hover:bg-surface-container"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <form onSubmit={handleSaveBranch} className="space-y-3.5">
              <div>
                <label className="block text-[11px] font-label-caps uppercase text-on-surface-variant mb-1">
                  Tên Chi Nhánh / Cửa Hàng: *
                </label>
                <input
                  type="text"
                  required
                  value={branchForm.name}
                  onChange={(e) => setBranchForm({ ...branchForm, name: e.target.value })}
                  placeholder="Ví dụ: Cửa Hàng Đồng Khởi - TP. Hồ Chí Minh"
                  className="w-full bg-surface-container border border-surface-container-high rounded px-3 py-2 text-body-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-[11px] font-label-caps uppercase text-on-surface-variant mb-1">
                  Địa Chỉ Cụ Thể: *
                </label>
                <input
                  type="text"
                  required
                  value={branchForm.address}
                  onChange={(e) => setBranchForm({ ...branchForm, address: e.target.value })}
                  placeholder="Ví dụ: 68 Đồng Khởi, Phường Bến Nghé, Quận 1"
                  className="w-full bg-surface-container border border-surface-container-high rounded px-3 py-2 text-body-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-label-caps uppercase text-on-surface-variant mb-1">
                    Tỉnh / Thành Phố:
                  </label>
                  <input
                    type="text"
                    value={branchForm.city}
                    onChange={(e) => setBranchForm({ ...branchForm, city: e.target.value })}
                    placeholder="TP. Hồ Chí Minh hoặc Hà Nội"
                    className="w-full bg-surface-container border border-surface-container-high rounded px-3 py-2 text-body-sm text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-label-caps uppercase text-on-surface-variant mb-1">
                    Số Điện Thoại Cửa Hàng:
                  </label>
                  <input
                    type="text"
                    value={branchForm.phone}
                    onChange={(e) => setBranchForm({ ...branchForm, phone: e.target.value })}
                    placeholder="0901 234 567"
                    className="w-full bg-surface-container border border-surface-container-high rounded px-3 py-2 text-body-sm text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-label-caps uppercase text-on-surface-variant mb-1">
                  Giờ Mở Cửa Phục Vụ:
                </label>
                <input
                  type="text"
                  value={branchForm.openingHours}
                  onChange={(e) => setBranchForm({ ...branchForm, openingHours: e.target.value })}
                  placeholder="09:30 - 21:30"
                  className="w-full bg-surface-container border border-surface-container-high rounded px-3 py-2 text-body-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-[11px] font-label-caps uppercase text-on-surface-variant mb-1">
                  Google Maps URL (Tùy chọn):
                </label>
                <input
                  type="text"
                  value={branchForm.googleMapUrl}
                  onChange={(e) => setBranchForm({ ...branchForm, googleMapUrl: e.target.value })}
                  placeholder="https://maps.google.com/..."
                  className="w-full bg-surface-container border border-surface-container-high rounded px-3 py-2 text-body-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </div>

              <div className="flex items-center gap-6 pt-2">
                <label className="flex items-center gap-2 cursor-pointer text-body-sm text-on-surface">
                  <input
                    type="checkbox"
                    checked={branchForm.isFlagship}
                    onChange={(e) => setBranchForm({ ...branchForm, isFlagship: e.target.checked })}
                    className="rounded border-surface-container-high text-primary focus:ring-0"
                  />
                  <span>Chi nhánh Flagship Store</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-body-sm text-on-surface">
                  <input
                    type="checkbox"
                    checked={branchForm.isActive}
                    onChange={(e) => setBranchForm({ ...branchForm, isActive: e.target.checked })}
                    className="rounded border-surface-container-high text-primary focus:ring-0"
                  />
                  <span>Đang hoạt động</span>
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-surface-container">
                <button
                  type="button"
                  onClick={() => setIsBranchModalOpen(false)}
                  className="px-4 py-2 bg-surface-container hover:bg-surface-container-high text-on-surface rounded text-body-sm font-medium transition-colors"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-primary text-on-primary rounded text-body-sm font-bold shadow hover:bg-primary/90 transition-all"
                >
                  {editingBranchIndex !== null ? 'Cập Nhật' : 'Thêm Vào Danh Sách'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminSettings;
