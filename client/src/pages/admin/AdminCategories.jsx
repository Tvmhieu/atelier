import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { DEMO_CATEGORIES } from '../../utils/demoData';

const AdminCategories = () => {
  const [categories, setCategories] = useState(DEMO_CATEGORIES);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('');
  const [error, setError] = useState(null);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const res = await api.get('/categories');
      if (res.success && res.categories && res.categories.length > 0) {
        setCategories(res.categories);
      } else {
        setCategories(DEMO_CATEGORIES);
      }
    } catch (err) {
      console.warn('Categories load error (using demo):', err.message);
      setCategories(DEMO_CATEGORIES);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const openCreateModal = () => {
    setEditingCategory(null);
    setName('');
    setSlug('');
    setDescription('');
    setImage('https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=800');
    setError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (cat) => {
    setEditingCategory(cat);
    setName(cat.name);
    setSlug(cat.slug);
    setDescription(cat.description || '');
    setImage(cat.image || '');
    setError(null);
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editingCategory) {
        const res = await api.put(`/categories/${editingCategory._id}`, { name, slug, description, image });
        if (res.success) {
          setIsModalOpen(false);
          await fetchCategories();
          return;
        }
      } else {
        const res = await api.post('/categories', { name, slug, description, image });
        if (res.success) {
          setIsModalOpen(false);
          await fetchCategories();
          return;
        }
      }
    } catch (err) {
      console.warn('Category save API error, updating demo state:', err.message);
    }

    // Lưu dữ liệu dự phòng chế độ demo
    if (editingCategory) {
      setCategories(categories.map((c) => (c._id === editingCategory._id ? { ...c, name, slug, description, image } : c)));
    } else {
      setCategories([...categories, { _id: `cat_${Date.now()}`, name, slug, description, image, productCount: 0 }]);
    }
    setIsModalOpen(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa danh mục này?')) return;
    try {
      const res = await api.delete(`/categories/${id}`);
      if (res.success) {
        setCategories(categories.filter((c) => c._id !== id));
        return;
      }
    } catch (err) {
      console.warn('Category delete API error, updating demo state:', err.message);
    }
    setCategories(categories.filter((c) => c._id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="font-label-caps text-label-caps uppercase text-secondary tracking-widest block">
            Cấu Trúc Cửa Hàng
          </span>
          <h1 className="font-editorial-serif text-3xl font-semibold text-on-surface">
            Danh Mục &amp; Thuộc Tính Sản Phẩm
          </h1>
        </div>
        <button onClick={openCreateModal} className="btn-atelier-primary">
          <span className="material-symbols-outlined text-[18px]">add_box</span>
          <span>Tạo Danh Mục Mới</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <p className="col-span-full py-8 text-center text-outline">Đang tải danh mục...</p>
        ) : (
          categories.map((cat) => (
            <div
              key={cat._id}
              className="bg-surface-container-lowest border border-surface-container rounded overflow-hidden shadow-sm flex flex-col justify-between"
            >
              <div className="relative aspect-[16/9] bg-surface-container">
                <img src={cat.image || 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=800'} alt={cat.name} className="w-full h-full object-cover" />
                <div className="absolute top-2 right-2 px-2 py-0.5 bg-primary/80 backdrop-blur-sm text-on-primary text-[10px] font-label-caps uppercase rounded">
                  {cat.productCount || 0} sản phẩm
                </div>
              </div>

              <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-headline-sm text-body-lg font-bold text-on-surface">{cat.name}</h3>
                  <span className="text-[11px] font-label-numeric text-secondary font-medium">slug: /{cat.slug}</span>
                  <p className="text-body-sm text-on-surface-variant line-clamp-2 mt-1">{cat.description}</p>
                </div>

                <div className="pt-3 border-t border-surface-container flex items-center justify-end gap-2">
                  <button onClick={() => openEditModal(cat)} className="p-1 text-on-surface hover:text-secondary">
                    <span className="material-symbols-outlined text-[18px]">edit</span>
                  </button>
                  <button onClick={() => handleDelete(cat._id)} className="p-1 text-error hover:text-on-error">
                    <span className="material-symbols-outlined text-[18px]">delete</span>
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Hộp thoại Danh mục */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary/60 backdrop-blur-sm">
          <div className="bg-surface-container-lowest max-w-md w-full p-6 rounded shadow-2xl border border-surface-container space-y-4">
            <h3 className="font-headline-sm text-headline-sm uppercase font-semibold text-on-surface">
              {editingCategory ? 'Chỉnh Sửa Danh Mục' : 'Tạo Danh Mục Mới'}
            </h3>

            {error && <p className="text-body-sm text-error">{error}</p>}

            <form onSubmit={handleSave} className="space-y-4 text-body-sm">
              <div>
                <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">Tên danh mục *</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full bg-surface-container px-3 py-2 rounded text-body-sm text-on-surface"
                />
              </div>

              <div>
                <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">Slug URL</label>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="ao-khoac-blazer"
                  className="w-full bg-surface-container px-3 py-2 rounded text-body-sm text-on-surface"
                />
              </div>

              <div>
                <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">URL Hình ảnh</label>
                <input
                  type="url"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  className="w-full bg-surface-container px-3 py-2 rounded text-body-sm text-on-surface"
                />
              </div>

              <div>
                <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">Mô tả ngắn</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={2}
                  className="w-full bg-surface-container px-3 py-2 rounded text-body-sm text-on-surface"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn-atelier-outline text-xs">
                  Hủy
                </button>
                <button type="submit" className="btn-atelier-primary text-xs">
                  Lưu Danh Mục
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCategories;
