import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { DEMO_BANNERS } from '../../utils/demoData';

const AdminBanners = () => {
  const [banners, setBanners] = useState(DEMO_BANNERS);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState(null);

  const [formData, setFormData] = useState({
    title: '',
    subtitle: '',
    badge: 'BST MỚI',
    ctaText: 'KHÁM PHÁ NGAY',
    ctaLink: '/catalog',
    imageUrl: '',
    position: 'hero',
    order: 0,
    isActive: true
  });

  const fetchBanners = async () => {
    try {
      setLoading(true);
      const res = await api.get('/banners/admin/all');
      if (res.success && res.banners && res.banners.length > 0) {
        setBanners(res.banners);
      } else {
        setBanners(DEMO_BANNERS);
      }
    } catch (err) {
      console.warn('Banners fetch error (using demo):', err.message);
      setBanners(DEMO_BANNERS);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBanners();
  }, []);

  const openCreateModal = () => {
    setEditingBanner(null);
    setFormData({
      title: '',
      subtitle: '',
      badge: 'BST MỚI',
      ctaText: 'KHÁM PHÁ NGAY',
      ctaLink: '/catalog',
      imageUrl: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=1600',
      position: 'hero',
      order: 0,
      isActive: true
    });
    setIsModalOpen(true);
  };

  const openEditModal = (b) => {
    setEditingBanner(b);
    setFormData({
      title: b.title,
      subtitle: b.subtitle || '',
      badge: b.badge || '',
      ctaText: b.ctaText || 'KHÁM PHÁ NGAY',
      ctaLink: b.ctaLink || '/catalog',
      imageUrl: b.imageUrl,
      position: b.position || 'hero',
      order: b.order || 0,
      isActive: Boolean(b.isActive)
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editingBanner) {
        const res = await api.put(`/banners/${editingBanner._id}`, formData);
        if (res.success) {
          setIsModalOpen(false);
          await fetchBanners();
          return;
        }
      } else {
        const res = await api.post('/banners', formData);
        if (res.success) {
          setIsModalOpen(false);
          await fetchBanners();
          return;
        }
      }
    } catch (err) {
      console.warn('Banner save API error, updating demo state:', err.message);
    }

    // Lưu dữ liệu dự phòng chế độ demo
    if (editingBanner) {
      setBanners(banners.map((b) => (b._id === editingBanner._id ? { ...b, ...formData } : b)));
    } else {
      setBanners([...banners, { _id: `ban_${Date.now()}`, ...formData }]);
    }
    setIsModalOpen(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa banner này?')) return;
    try {
      const res = await api.delete(`/banners/${id}`);
      if (res.success) {
        setBanners(banners.filter((b) => b._id !== id));
        return;
      }
    } catch (err) {
      console.warn('Banner delete API error, updating demo state:', err.message);
    }
    setBanners(banners.filter((b) => b._id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="font-label-caps text-label-caps uppercase text-secondary tracking-widest block">
            Giao Diện Trang Chủ
          </span>
          <h1 className="font-editorial-serif text-3xl font-semibold text-on-surface">
            Quản Lý Banner &amp; Bộ Sưu Tập Lookbook
          </h1>
        </div>
        <button onClick={openCreateModal} className="btn-atelier-primary">
          <span className="material-symbols-outlined text-[18px]">add_box</span>
          <span>Tạo Banner Mới</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {loading ? (
          <p className="col-span-full py-8 text-center text-outline">Đang tải danh sách banner...</p>
        ) : (
          banners.map((b) => (
            <div
              key={b._id}
              className="bg-surface-container-lowest border border-surface-container rounded overflow-hidden shadow-sm flex flex-col justify-between"
            >
              <div className="relative aspect-[16/9] bg-surface-container">
                <img src={b.imageUrl} alt={b.title} className="w-full h-full object-cover" />
                <div className="absolute top-3 left-3 px-2 py-0.5 bg-primary text-on-primary font-label-caps text-[10px] uppercase rounded">
                  {b.badge || b.position}
                </div>
                <div className={`absolute top-3 right-3 px-2 py-0.5 text-[10px] font-label-caps uppercase rounded ${
                  b.isActive ? 'bg-secondary text-on-secondary' : 'bg-surface-container text-outline'
                }`}>
                  {b.isActive ? 'Hiển thị' : 'Đang ẩn'}
                </div>
              </div>

              <div className="p-5 space-y-2">
                <h3 className="font-headline-sm text-body-lg font-bold text-on-surface">{b.title}</h3>
                <p className="text-body-sm text-on-surface-variant line-clamp-2">{b.subtitle}</p>
                <div className="text-[12px] text-outline font-label-numeric">
                  Liên kết CTA: {b.ctaLink} (Nút: "{b.ctaText}")
                </div>

                <div className="pt-3 border-t border-surface-container flex items-center justify-end gap-2">
                  <button onClick={() => openEditModal(b)} className="p-1.5 hover:bg-surface-container rounded text-on-surface">
                    <span className="material-symbols-outlined text-[18px]">edit</span>
                  </button>
                  <button onClick={() => handleDelete(b._id)} className="p-1.5 hover:bg-surface-container rounded text-error">
                    <span className="material-symbols-outlined text-[18px]">delete</span>
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Hộp thoại Banner */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary/60 backdrop-blur-sm">
          <div className="bg-surface-container-lowest max-w-lg w-full p-6 sm:p-8 rounded shadow-2xl border border-surface-container space-y-4 max-h-[90vh] overflow-y-auto">
            <h3 className="font-headline-sm text-headline-sm uppercase font-semibold text-on-surface">
              {editingBanner ? 'Chỉnh Sửa Banner' : 'Tạo Banner Trang Chủ Mới'}
            </h3>

            <form onSubmit={handleSave} className="space-y-4 text-body-sm">
              <div>
                <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">Tiêu đề chính *</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                  className="w-full bg-surface-container px-3 py-2 rounded text-body-sm text-on-surface"
                />
              </div>

              <div>
                <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">Mô tả phụ</label>
                <textarea
                  value={formData.subtitle}
                  onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                  rows={2}
                  className="w-full bg-surface-container px-3 py-2 rounded text-body-sm text-on-surface"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">Huy hiệu tag</label>
                  <input
                    type="text"
                    value={formData.badge}
                    onChange={(e) => setFormData({ ...formData, badge: e.target.value })}
                    className="w-full bg-surface-container px-3 py-2 rounded text-body-sm"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">Vị trí hiển thị</label>
                  <select
                    value={formData.position}
                    onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                    className="w-full bg-surface-container px-3 py-2 rounded text-body-sm"
                  >
                    <option value="hero">Hero đầu trang</option>
                    <option value="mid">Giữa trang (Lookbook)</option>
                    <option value="promo">Khuyến mãi / VIP</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">URL Hình ảnh *</label>
                <input
                  type="url"
                  value={formData.imageUrl}
                  onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                  required
                  className="w-full bg-surface-container px-3 py-2 rounded text-body-sm text-on-surface"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">Chữ trên nút (CTA)</label>
                  <input
                    type="text"
                    value={formData.ctaText}
                    onChange={(e) => setFormData({ ...formData, ctaText: e.target.value })}
                    className="w-full bg-surface-container px-3 py-2 rounded text-body-sm"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">Đường dẫn liên kết</label>
                  <input
                    type="text"
                    value={formData.ctaLink}
                    onChange={(e) => setFormData({ ...formData, ctaLink: e.target.value })}
                    className="w-full bg-surface-container px-3 py-2 rounded text-body-sm"
                  />
                </div>
              </div>

              <div>
                <label className="flex items-center gap-2 cursor-pointer pt-2">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="accent-primary w-4 h-4"
                  />
                  <span className="font-semibold text-on-surface">Hiển thị banner trên website</span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-surface-container">
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn-atelier-outline text-xs">
                  Hủy Bỏ
                </button>
                <button type="submit" className="btn-atelier-primary text-xs">
                  Lưu Banner
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminBanners;
