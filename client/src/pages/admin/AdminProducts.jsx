import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import { formatCurrency } from '../../utils/formatters';
import { DEMO_PRODUCTS, DEMO_CATEGORIES } from '../../utils/demoData';

const AdminProducts = () => {
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState(DEMO_PRODUCTS);
  const [categories, setCategories] = useState(DEMO_CATEGORIES);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  // Trạng thái hộp thoại
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    category: '',
    brand: 'Atelier Couture',
    collectionName: 'BST Thu Đông 2024',
    gender: 'women',
    price: '',
    originalPrice: '',
    shortDescription: '',
    description: '',
    imageUrl: '',
    variants: [
      { sku: '', colorName: 'Đen Obsidian', colorHex: '#111111', size: 'S', price: '', costPrice: '', stock: 10 },
      { sku: '', colorName: 'Đen Obsidian', colorHex: '#111111', size: 'M', price: '', costPrice: '', stock: 10 }
    ],
    isFeatured: false,
    isNewArrival: true,
    isActive: true
  });

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await api.get('/products/admin/all');
      if (res.success && res.products && res.products.length > 0) {
        setProducts(res.products);
      } else {
        setProducts(DEMO_PRODUCTS);
      }
    } catch (err) {
      console.warn('Error fetching admin products (using demo):', err.message);
      setProducts(DEMO_PRODUCTS);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await api.get('/categories');
      if (res.success && res.categories && res.categories.length > 0) {
        setCategories(res.categories);
      } else {
        setCategories(DEMO_CATEGORIES);
      }
    } catch (err) {
      console.warn('Error fetching categories (using demo):', err.message);
      setCategories(DEMO_CATEGORIES);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchCategories();

    // Kiểm tra nếu mở với tham số ?action=new
    if (searchParams.get('action') === 'new') {
      openCreateModal();
    }
  }, [searchParams]);

  const openCreateModal = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      slug: '',
      category: categories[0]?._id || '',
      brand: 'Atelier Couture',
      collectionName: 'BST Thu Đông 2024',
      gender: 'women',
      price: '',
      originalPrice: '',
      shortDescription: '',
      description: '',
      imageUrl: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=800',
      variants: [
        { sku: 'BLZ-NEW-S', colorName: 'Đen Obsidian', colorHex: '#111111', size: 'S', price: 3850000, costPrice: 1600000, stock: 20 },
        { sku: 'BLZ-NEW-M', colorName: 'Đen Obsidian', colorHex: '#111111', size: 'M', price: 3850000, costPrice: 1600000, stock: 20 }
      ],
      isFeatured: false,
      isNewArrival: true,
      isActive: true
    });
    setIsModalOpen(true);
  };

  const openEditModal = (prod) => {
    setEditingProduct(prod);
    setFormData({
      name: prod.name,
      slug: prod.slug,
      category: prod.category?._id || prod.category,
      brand: prod.brand,
      collectionName: prod.collectionName,
      gender: prod.gender,
      price: prod.price,
      originalPrice: prod.originalPrice || '',
      shortDescription: prod.shortDescription || '',
      description: prod.description || '',
      imageUrl: prod.images?.[0]?.url || '',
      variants: prod.variants && prod.variants.length > 0 ? prod.variants : [
        { sku: '', colorName: 'Đen Obsidian', colorHex: '#111111', size: 'M', price: prod.price, costPrice: 0, stock: 10 }
      ],
      isFeatured: Boolean(prod.isFeatured),
      isNewArrival: Boolean(prod.isNewArrival),
      isActive: Boolean(prod.isActive)
    });
    setIsModalOpen(true);
  };

  const handleToggleStatus = async (id) => {
    try {
      const res = await api.patch(`/products/${id}/toggle-status`);
      if (res.success) {
        setProducts(products.map(p => p._id === id ? { ...p, isActive: res.isActive } : p));
        return;
      }
    } catch (err) {
      console.warn('API error, applying demo fallback toggle:', err.message);
    }
    setProducts(products.map(p => p._id === id ? { ...p, isActive: !p.isActive } : p));
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa sản phẩm này khỏi cơ sở dữ liệu?')) return;
    try {
      const res = await api.delete(`/products/${id}`);
      if (res.success) {
        setProducts(products.filter(p => p._id !== id));
        return;
      }
    } catch (err) {
      console.warn('API error, applying demo fallback delete:', err.message);
    }
    setProducts(products.filter(p => p._id !== id));
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    const payload = {
      ...formData,
      price: Number(formData.price),
      originalPrice: formData.originalPrice ? Number(formData.originalPrice) : Number(formData.price),
      images: formData.imageUrl ? [{ url: formData.imageUrl, isPrimary: true }] : []
    };

    try {
      if (editingProduct) {
        const res = await api.put(`/products/${editingProduct._id}`, payload);
        if (res.success) {
          setIsModalOpen(false);
          await fetchProducts();
          return;
        }
      } else {
        const res = await api.post('/products', payload);
        if (res.success) {
          setIsModalOpen(false);
          await fetchProducts();
          return;
        }
      }
    } catch (err) {
      console.warn('API error, saving product in demo state:', err.message);
    }

    // Lưu dữ liệu dự phòng chế độ demo
    if (editingProduct) {
      setProducts(products.map(p => p._id === editingProduct._id ? { ...p, ...payload } : p));
    } else {
      const newProduct = {
        _id: `prod_${Date.now()}`,
        ...payload
      };
      setProducts([newProduct, ...products]);
    }
    setIsModalOpen(false);
  };

  const addVariantRow = () => {
    setFormData({
      ...formData,
      variants: [
        ...formData.variants,
        { sku: '', colorName: 'Đen Obsidian', colorHex: '#111111', size: 'M', price: formData.price || 0, costPrice: 0, stock: 10 }
      ]
    });
  };

  const removeVariantRow = (index) => {
    setFormData({
      ...formData,
      variants: formData.variants.filter((_, i) => i !== index)
    });
  };

  const updateVariantField = (index, field, value) => {
    const updated = [...formData.variants];
    updated[index][field] = value;
    setFormData({ ...formData, variants: updated });
  };

  const filteredProducts = products.filter(p => {
    if (selectedCategory && (p.category?._id !== selectedCategory && p.category !== selectedCategory)) return false;
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      return p.name.toLowerCase().includes(q) || (p.brand && p.brand.toLowerCase().includes(q));
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="font-label-caps text-label-caps uppercase text-secondary tracking-widest block">
            Hệ Thống Sản Phẩm
          </span>
          <h1 className="font-editorial-serif text-3xl font-semibold text-on-surface">
            Quản Lý Sản Phẩm & Phân Loại Hàng
          </h1>
        </div>
        <button onClick={openCreateModal} className="btn-atelier-primary">
          <span className="material-symbols-outlined text-[18px]">add_box</span>
          <span>Thêm Sản Phẩm Mới</span>
        </button>
      </div>

      {/* Thanh lọc */}
      <div className="p-4 bg-surface-container-low rounded border border-surface-container flex flex-col sm:flex-row gap-4">
        <div className="flex-1 flex items-center bg-surface-container-lowest px-3 py-2 rounded">
          <span className="material-symbols-outlined text-outline text-[20px] mr-2">search</span>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tìm theo tên sản phẩm hoặc thương hiệu..."
            className="w-full bg-transparent text-body-sm text-on-surface focus:outline-none"
          />
        </div>
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="bg-surface-container-lowest text-body-sm px-3 py-2 rounded focus:outline-none"
        >
          <option value="">Tất cả danh mục</option>
          {categories.map(c => (
            <option key={c._id} value={c._id}>{c.name}</option>
          ))}
        </select>
      </div>

      {/* Bảng sản phẩm */}
      <div className="bg-surface-container-lowest border border-surface-container rounded shadow-sm overflow-x-auto">
        <table className="w-full text-left border-collapse text-body-sm">
          <thead>
            <tr className="bg-surface-container font-label-caps text-label-caps uppercase text-on-surface-variant">
              <th className="py-3 px-4">Sản Phẩm</th>
              <th className="py-3 px-4">Danh Mục</th>
              <th className="py-3 px-4 text-right">Giá Bán</th>
              <th className="py-3 px-4 text-center">Số Phân Loại</th>
              <th className="py-3 px-4 text-center">Tổng Tồn Kho</th>
              <th className="py-3 px-4 text-center">Trạng Thái</th>
              <th className="py-3 px-4 text-right">Thao Tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-container">
            {loading ? (
              <tr><td colSpan={7} className="py-8 text-center text-outline">Đang tải danh sách sản phẩm...</td></tr>
            ) : filteredProducts.length === 0 ? (
              <tr><td colSpan={7} className="py-8 text-center text-outline">Không tìm thấy sản phẩm nào.</td></tr>
            ) : (
              filteredProducts.map((p) => {
                const totalStock = p.variants?.reduce((sum, v) => sum + (v.stock || 0), 0) || 0;
                return (
                  <tr key={p._id} className="hover:bg-surface-container-low transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={p.images?.[0]?.url || 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=200'}
                          alt={p.name}
                          className="w-12 h-14 object-cover rounded bg-surface-container flex-shrink-0"
                        />
                        <div>
                          <strong className="block text-body-md text-on-surface">{p.name}</strong>
                          <span className="text-[11px] text-secondary font-label-caps uppercase">{p.brand}</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-on-surface">{p.category?.name || 'Chưa phân loại'}</td>
                    <td className="py-3 px-4 text-right font-label-numeric font-bold text-on-surface">
                      {formatCurrency(p.price)}
                    </td>
                    <td className="py-3 px-4 text-center font-label-numeric font-bold">{p.variants?.length || 0} mẫu</td>
                    <td className="py-3 px-4 text-center font-label-numeric font-semibold">
                      <span className={totalStock <= 5 ? 'text-secondary font-bold' : 'text-on-surface'}>{totalStock}</span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(p._id)}
                        className={`px-2.5 py-0.5 rounded font-label-caps text-[11px] uppercase font-bold transition-colors ${
                          p.isActive !== false
                            ? 'bg-primary text-on-primary'
                            : 'bg-surface-container text-outline'
                        }`}
                      >
                        {p.isActive !== false ? 'Đang Bán' : 'Đã Ẩn'}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => openEditModal(p)}
                          className="p-1.5 hover:bg-surface-container rounded text-on-surface"
                          title="Sửa sản phẩm"
                        >
                          <span className="material-symbols-outlined text-[18px]">edit</span>
                        </button>
                        <button
                          onClick={() => handleDelete(p._id)}
                          className="p-1.5 hover:bg-surface-container rounded text-error"
                          title="Xóa sản phẩm"
                        >
                          <span className="material-symbols-outlined text-[18px]">delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Hộp thoại thêm/sửa sản phẩm */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary/60 backdrop-blur-sm">
          <div className="bg-surface-container-lowest max-w-4xl w-full p-6 sm:p-8 rounded shadow-2xl border border-surface-container space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-surface-container">
              <h2 className="font-headline-sm text-headline-sm uppercase font-semibold text-on-surface">
                {editingProduct ? 'Chỉnh Sửa Thông Tin Sản Phẩm' : 'Tạo Sản Phẩm May Đo Mới'}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-outline hover:text-on-surface">
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-body-sm">
                <div>
                  <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">Tên sản phẩm *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    className="w-full bg-surface-container px-3 py-2 rounded text-body-sm text-on-surface"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">Danh mục *</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    required
                    className="w-full bg-surface-container px-3 py-2 rounded text-body-sm text-on-surface"
                  >
                    <option value="">Chọn danh mục</option>
                    {categories.map(c => (
                      <option key={c._id} value={c._id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">Giá niêm yết (VNĐ) *</label>
                  <input
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    required
                    className="w-full bg-surface-container px-3 py-2 rounded text-body-sm font-label-numeric"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">Giá gốc so sánh (VNĐ)</label>
                  <input
                    type="number"
                    value={formData.originalPrice}
                    onChange={(e) => setFormData({ ...formData, originalPrice: e.target.value })}
                    className="w-full bg-surface-container px-3 py-2 rounded text-body-sm font-label-numeric"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">URL Hình ảnh chính</label>
                  <input
                    type="url"
                    value={formData.imageUrl}
                    onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                    placeholder="https://..."
                    className="w-full bg-surface-container px-3 py-2 rounded text-body-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">Mô tả ngắn</label>
                  <textarea
                    value={formData.shortDescription}
                    onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })}
                    rows={2}
                    className="w-full bg-surface-container px-3 py-2 rounded text-body-sm"
                  />
                </div>
              </div>

              {/* Ma trận biến thể */}
              <div className="space-y-3 pt-3 border-t border-surface-container">
                <div className="flex items-center justify-between">
                  <h3 className="font-label-caps text-[12px] uppercase text-secondary font-bold">
                    Cấu Hình Phân Loại Hàng (Mã Phân Loại × Màu Sắc × Size × Tồn Kho)
                  </h3>
                  <button
                    type="button"
                    onClick={addVariantRow}
                    className="text-body-sm text-secondary font-semibold hover:underline flex items-center gap-1"
                  >
                    + Thêm dòng phân loại
                  </button>
                </div>

                <div className="space-y-2">
                  {formData.variants.map((v, idx) => (
                    <div key={idx} className="grid grid-cols-2 sm:grid-cols-7 gap-2 items-center bg-surface-container-low p-2 rounded">
                      <input
                        type="text"
                        placeholder="Mã phân loại (vd: BLZ-BLK-S)"
                        value={v.sku}
                        onChange={(e) => updateVariantField(idx, 'sku', e.target.value.toUpperCase())}
                        required
                        className="bg-surface-container-lowest px-2 py-1.5 rounded text-xs font-label-numeric"
                      />
                      <input
                        type="text"
                        placeholder="Tên màu"
                        value={v.colorName}
                        onChange={(e) => updateVariantField(idx, 'colorName', e.target.value)}
                        required
                        className="bg-surface-container-lowest px-2 py-1.5 rounded text-xs"
                      />
                      <input
                        type="color"
                        value={v.colorHex || '#111111'}
                        onChange={(e) => updateVariantField(idx, 'colorHex', e.target.value)}
                        className="w-full h-8 cursor-pointer rounded"
                      />
                      <select
                        value={v.size}
                        onChange={(e) => updateVariantField(idx, 'size', e.target.value)}
                        className="bg-surface-container-lowest px-2 py-1.5 rounded text-xs"
                      >
                        <option value="XS">XS</option>
                        <option value="S">S</option>
                        <option value="M">M</option>
                        <option value="L">L</option>
                        <option value="XL">XL</option>
                        <option value="FreeSize">FreeSize</option>
                      </select>
                      <input
                        type="number"
                        placeholder="Giá bán"
                        value={v.price}
                        onChange={(e) => updateVariantField(idx, 'price', Number(e.target.value))}
                        className="bg-surface-container-lowest px-2 py-1.5 rounded text-xs font-label-numeric"
                      />
                      <input
                        type="number"
                        placeholder="Tồn kho"
                        value={v.stock}
                        onChange={(e) => updateVariantField(idx, 'stock', Number(e.target.value))}
                        className="bg-surface-container-lowest px-2 py-1.5 rounded text-xs font-label-numeric"
                      />
                      <button
                        type="button"
                        onClick={() => removeVariantRow(idx)}
                        className="text-error hover:text-on-error hover:bg-error rounded p-1 text-center"
                      >
                        <span className="material-symbols-outlined text-[16px]">close</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-surface-container">
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn-atelier-outline text-xs">
                  Hủy Bỏ
                </button>
                <button type="submit" className="btn-atelier-primary text-xs">
                  {editingProduct ? 'Cập Nhật Sản Phẩm' : 'Tạo Sản Phẩm'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProducts;
