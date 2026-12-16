import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import ProductCard from '../../components/storefront/ProductCard';
import { formatCurrency } from '../../utils/formatters';
import { DEMO_PRODUCTS, DEMO_CATEGORIES, filterDemoProducts } from '../../utils/demoData';

const CatalogPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Khởi tạo trạng thái bộ lọc từ tham số URL
  const categoryParam = searchParams.get('category') || '';
  const collectionParam = searchParams.get('collection') || '';
  const searchParam = searchParams.get('search') || '';
  const genderParam = searchParams.get('gender') || 'all';
  const colorParam = searchParams.get('color') || '';
  const sizeParam = searchParams.get('size') || '';
  const availabilityParam = searchParams.get('availability') || '';
  const sortParam = searchParams.get('sort') || 'newest';
  const pageParam = Number(searchParams.get('page')) || 1;
  const minPriceParam = searchParams.get('minPrice') || '';
  const maxPriceParam = searchParams.get('maxPrice') || '';

  const [products, setProducts] = useState(() => filterDemoProducts(DEMO_PRODUCTS, searchParams));
  const [categories, setCategories] = useState(DEMO_CATEGORIES);
  const [loading, setLoading] = useState(false);
  const [totalCount, setTotalCount] = useState(() => filterDemoProducts(DEMO_PRODUCTS, searchParams).length);
  const [totalPages, setTotalPages] = useState(1);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  // Tải danh sách danh mục một lần
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await api.get('/categories');
        if (res.success && res.categories && res.categories.length > 0) {
          setCategories(res.categories);
        } else {
          setCategories(DEMO_CATEGORIES);
        }
      } catch (err) {
        setCategories(DEMO_CATEGORIES);
      }
    };
    fetchCategories();
  }, []);

  // Tải danh sách sản phẩm mỗi khi tham số tìm kiếm thay đổi
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const queryParams = new URLSearchParams(searchParams);
        if (!queryParams.get('limit')) queryParams.set('limit', '12');

        const res = await api.get(`/products?${queryParams.toString()}`);
        if (res.success && res.products && res.products.length > 0) {
          setProducts(res.products);
          setTotalCount(res.total || res.products.length);
          setTotalPages(res.pages || 1);
        } else {
          const filtered = filterDemoProducts(DEMO_PRODUCTS, searchParams);
          setProducts(filtered);
          setTotalCount(filtered.length);
          setTotalPages(Math.ceil(filtered.length / 12) || 1);
        }
      } catch (err) {
        const filtered = filterDemoProducts(DEMO_PRODUCTS, searchParams);
        setProducts(filtered);
        setTotalCount(filtered.length);
        setTotalPages(Math.ceil(filtered.length / 12) || 1);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [searchParams]);

  // Cập nhật một tiêu chí lọc vào URL
  const updateFilter = (key, value) => {
    const newParams = new URLSearchParams(searchParams);
    if (value && value !== 'all') {
      newParams.set(key, value);
    } else {
      newParams.delete(key);
    }
    newParams.set('page', '1'); // Đặt lại về trang 1 khi thay đổi bộ lọc
    setSearchParams(newParams);
  };

  // Cập nhật đồng thời khoảng giá tối thiểu/tối đa vào URL
  const updatePriceFilter = (min, max) => {
    const newParams = new URLSearchParams(searchParams);
    if (min) newParams.set('minPrice', String(min));
    else newParams.delete('minPrice');
    if (max) newParams.set('maxPrice', String(max));
    else newParams.delete('maxPrice');
    newParams.set('page', '1');
    setSearchParams(newParams);
  };

  const [customMinPrice, setCustomMinPrice] = useState(minPriceParam);
  const [customMaxPrice, setCustomMaxPrice] = useState(maxPriceParam);

  useEffect(() => {
    setCustomMinPrice(minPriceParam);
    setCustomMaxPrice(maxPriceParam);
  }, [minPriceParam, maxPriceParam]);

  const priceRanges = [
    { label: 'Dưới 2.000.000₫', min: '', max: '2000000' },
    { label: '2.000.000₫ – 4.000.000₫', min: '2000000', max: '4000000' },
    { label: '4.000.000₫ – 7.000.000₫', min: '4000000', max: '7000000' },
    { label: 'Trên 7.000.000₫', min: '7000000', max: '' },
  ];

  // Xóa toàn bộ bộ lọc
  const clearAllFilters = () => {
    setSearchParams(new URLSearchParams());
  };

  // Danh sách bộ lọc đang áp dụng
  const activeFilters = [
    categoryParam && { label: `Danh mục: ${categories.find(c => c.slug === categoryParam)?.name || categoryParam}`, key: 'category' },
    collectionParam && { label: `BST: ${collectionParam}`, key: 'collection' },
    genderParam !== 'all' && {
      label: `Giới tính: ${
        genderParam === 'women' ? 'Nữ' : genderParam === 'men' ? 'Nam' : genderParam === 'unisex' ? 'Unisex' : genderParam
      }`,
      key: 'gender'
    },
    searchParam && { label: `Tìm: "${searchParam}"`, key: 'search' },
    colorParam && { label: `Màu: ${colorParam}`, key: 'color' },
    sizeParam && { label: `Size: ${sizeParam}`, key: 'size' },
    availabilityParam && { label: `Tình trạng: ${availabilityParam === 'in_stock' ? 'Còn hàng' : availabilityParam}`, key: 'availability' },
    (minPriceParam || maxPriceParam) && {
      label: `Giá: ${minPriceParam ? formatCurrency(minPriceParam) : '0₫'} - ${maxPriceParam ? formatCurrency(maxPriceParam) : 'Trở lên'}`,
      key: 'price'
    }
  ].filter(Boolean);

  const colorsList = [
    { name: 'Đen Obsidian', hex: '#111111' },
    { name: 'Trắng Ngà Ivory', hex: '#F5F2EB' },
    { name: 'Cát Sa Mạc', hex: '#D5C7B4' },
    { name: 'Vàng Champagne', hex: '#C5A880' },
    { name: 'Nâu Cổ Điển', hex: '#725B38' },
  ];

  const sizesList = ['XS', 'S', 'M', 'L', 'XL', 'FreeSize'];

  // Tiêu đề trang động
  const getPageTitle = () => {
    if (categoryParam) {
      return categories.find(c => c.slug === categoryParam)?.name || 'Bộ Sưu Tập May Đo';
    }
    if (collectionParam) {
      return `Bộ Sưu Tập: ${collectionParam}`;
    }
    if (genderParam === 'women') {
      return 'Thời Trang Nữ • Atelier Couture';
    }
    if (genderParam === 'men') {
      return 'Thời Trang Quý Ông • Sartorial Menswear';
    }
    if (genderParam === 'unisex') {
      return 'Thời Trang Unisex • Haute Modern';
    }
    if (searchParam) {
      return `Kết quả tìm kiếm cho: "${searchParam}"`;
    }
    return 'Tất Cả Thiết Kế Haute Couture';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Tiêu đề & Đường dẫn điều hướng */}
      <div className="mb-8 space-y-2">
        <div className="flex items-center gap-2 text-[11px] font-label-caps uppercase tracking-widest text-secondary">
          <span>ATELIER ARCHIVE</span>
          <span>/</span>
          <span>{categoryParam ? 'DANH MỤC' : genderParam !== 'all' ? 'PHÂN LOẠI' : 'TẤT CẢ'}</span>
        </div>
        <h1 className="font-editorial-serif text-3xl sm:text-4xl uppercase tracking-tight text-on-surface">
          {getPageTitle()}
        </h1>
        <p className="text-body-sm text-on-surface-variant max-w-2xl">
          Tuyển chọn những trang phục may đo cao cấp với tỷ lệ hoàn mỹ, chất liệu len dệt Ý và tơ tằm nguyên chất.
        </p>
      </div>

      {/* Bố cục chính: Thanh lọc bên trái (3 cột) + Danh sách sản phẩm (9 cột) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Thanh bộ lọc trên máy tính */}
        <aside className="hidden lg:block lg:col-span-3 bg-surface-container-lowest p-4 border border-surface-container space-y-3 sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto">
          <div className="flex items-center justify-between pb-2 border-b border-surface-container">
            <span className="font-label-caps text-label-caps uppercase text-secondary font-bold tracking-wider">
              BỘ LỌC MAY ĐO
            </span>
            {activeFilters.length > 0 && (
              <button
                onClick={clearAllFilters}
                className="text-[11px] font-label-caps text-outline hover:text-error uppercase transition-colors"
              >
                Xóa tất cả
              </button>
            )}
          </div>

          {/* Gender Filter (Tất cả / Nam / Nữ / Unisex) */}
          <div className="space-y-1.5">
            <h4 className="font-label-caps text-[11px] uppercase text-on-surface font-semibold tracking-wider">
              Phân Loại Giới Tính
            </h4>
            <div className="grid grid-cols-4 gap-1">
              {[
                { label: 'Tất cả', val: '' },
                { label: 'Nam', val: 'men' },
                { label: 'Nữ', val: 'women' },
                { label: 'Unisex', val: 'unisex' },
              ].map((g) => {
                const isSelected = (!genderParam && g.val === '') || (genderParam === 'all' && g.val === '') || genderParam === g.val;
                return (
                  <button
                    key={g.val}
                    type="button"
                    onClick={() => updateFilter('gender', g.val)}
                    className={`py-1 text-center text-[11px] font-label-caps font-semibold rounded border transition-colors ${
                      isSelected
                        ? 'bg-primary text-on-primary border-primary'
                        : 'bg-surface-container text-on-surface border-transparent hover:border-outline'
                    }`}
                  >
                    {g.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bộ lọc danh mục */}
          <div className="space-y-1.5 pt-2.5 border-t border-surface-container">
            <h4 className="font-label-caps text-[11px] uppercase text-on-surface font-semibold tracking-wider">
              Danh Mục Sản Phẩm
            </h4>
            <div className="space-y-0.5 max-h-36 overflow-y-auto pr-1">
              <button
                onClick={() => updateFilter('category', '')}
                className={`w-full text-left py-0.5 text-xs transition-colors flex items-center justify-between ${
                  !categoryParam ? 'text-primary font-bold' : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                <span>Tất cả danh mục</span>
                {!categoryParam && <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>}
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.slug}
                  onClick={() => updateFilter('category', cat.slug)}
                  className={`w-full text-left py-0.5 text-xs transition-colors flex items-center justify-between ${
                    categoryParam === cat.slug ? 'text-primary font-bold' : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  <span className="truncate pr-2">{cat.name}</span>
                  {cat.productCount !== undefined && (
                    <span className="text-[11px] text-outline font-label-numeric">({cat.productCount})</span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Bộ lọc màu sắc (ô vuông 20px) */}
          <div className="space-y-1.5 pt-2.5 border-t border-surface-container">
            <h4 className="font-label-caps text-[11px] uppercase text-on-surface font-semibold tracking-wider">
              Sắc Độ & Tông Màu
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {colorsList.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => updateFilter('color', colorParam === c.name ? '' : c.name)}
                  className={`w-5 h-5 border transition-all ${
                    colorParam === c.name
                      ? 'border-primary ring-2 ring-primary ring-offset-1'
                      : 'border-surface-container-high hover:border-outline'
                  }`}
                  style={{ backgroundColor: c.hex }}
                  title={c.name}
                />
              ))}
            </div>
          </div>

          {/* Bộ lọc kích cỡ */}
          <div className="space-y-1.5 pt-2.5 border-t border-surface-container">
            <h4 className="font-label-caps text-[11px] uppercase text-on-surface font-semibold tracking-wider">
              Kích Cỡ (Size)
            </h4>
            <div className="flex flex-wrap gap-1">
              {sizesList.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => updateFilter('size', sizeParam === s ? '' : s)}
                  className={`px-2 py-1 text-center text-[11px] font-label-caps font-semibold rounded border transition-colors ${
                    sizeParam === s
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface-container text-on-surface border-transparent hover:border-outline'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Bộ lọc tình trạng còn hàng */}
          <div className="space-y-1.5 pt-2.5 border-t border-surface-container">
            <h4 className="font-label-caps text-[11px] uppercase text-on-surface font-semibold tracking-wider">
              Tình Trạng Kho Hàng
            </h4>
            <div className="flex items-center gap-4 text-body-sm">
              <label className="flex items-center gap-1.5 cursor-pointer text-xs text-on-surface">
                <input
                  type="radio"
                  name="availability"
                  checked={!availabilityParam}
                  onChange={() => updateFilter('availability', '')}
                  className="accent-primary"
                />
                <span>Tất cả</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer text-xs text-on-surface">
                <input
                  type="radio"
                  name="availability"
                  checked={availabilityParam === 'in_stock'}
                  onChange={() => updateFilter('availability', 'in_stock')}
                  className="accent-primary"
                />
                <span>Còn hàng khả dụng</span>
              </label>
            </div>
          </div>

          {/* Bộ lọc khoảng giá */}
          <div className="space-y-2 pt-2.5 border-t border-surface-container">
            <h4 className="font-label-caps text-[11px] uppercase text-on-surface font-semibold tracking-wider">
              Khoảng Giá (VNĐ)
            </h4>
            <div className="grid grid-cols-2 gap-1">
              {priceRanges.map((range) => {
                const isSelected = minPriceParam === range.min && maxPriceParam === range.max;
                return (
                  <button
                    key={range.label}
                    type="button"
                    onClick={() =>
                      isSelected ? updatePriceFilter('', '') : updatePriceFilter(range.min, range.max)
                    }
                    className={`px-2 py-1 text-left text-[11px] rounded border transition-colors truncate ${
                      isSelected
                        ? 'bg-primary text-on-primary border-primary font-semibold'
                        : 'bg-surface-container text-on-surface-variant border-transparent hover:border-outline hover:text-on-surface'
                    }`}
                    title={range.label}
                  >
                    {range.label}
                  </button>
                );
              })}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updatePriceFilter(customMinPrice.trim(), customMaxPrice.trim());
              }}
              className="grid grid-cols-[1fr_1fr_auto] gap-1"
            >
              <input
                type="number"
                min="0"
                step="100000"
                placeholder="Từ (₫)"
                value={customMinPrice}
                onChange={(e) => setCustomMinPrice(e.target.value)}
                className="w-full min-w-0 px-2 py-1 text-[11px] bg-surface-container border border-transparent focus:border-primary focus:outline-none rounded text-on-surface"
              />
              <input
                type="number"
                min="0"
                step="100000"
                placeholder="Đến (₫)"
                value={customMaxPrice}
                onChange={(e) => setCustomMaxPrice(e.target.value)}
                className="w-full min-w-0 px-2 py-1 text-[11px] bg-surface-container border border-transparent focus:border-primary focus:outline-none rounded text-on-surface"
              />
              <button
                type="submit"
                className="px-2.5 py-1 text-[11px] font-label-caps uppercase font-semibold bg-primary text-on-primary rounded hover:bg-primary/90 transition-colors"
              >
                Lọc
              </button>
            </form>
          </div>
        </aside>

        {/* Ngăn kéo bộ lọc trên thiết bị di động */}
        {isMobileFilterOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            {/* Lớp nền mờ */}
            <div
              className="fixed inset-0 bg-primary/50 backdrop-blur-sm"
              onClick={() => setIsMobileFilterOpen(false)}
            />
            {/* Bảng điều khiển bộ lọc */}
            <div className="relative ml-auto w-full max-w-xs bg-surface-container-lowest h-full overflow-y-auto p-6 shadow-2xl flex flex-col justify-between z-10 space-y-6">
              <div className="space-y-6">
                <div className="flex items-center justify-between pb-3 border-b border-surface-container">
                  <h3 className="font-editorial-serif text-lg font-bold text-on-surface">
                    BỘ LỌC TÙY CHỌN
                  </h3>
                  <button
                    type="button"
                    onClick={() => setIsMobileFilterOpen(false)}
                    className="p-1 text-on-surface hover:text-error"
                  >
                    <span className="material-symbols-outlined text-[22px]">close</span>
                  </button>
                </div>

                {/* Giới tính trên di động */}
                <div className="space-y-2">
                  <span className="font-label-caps text-xs uppercase text-secondary font-bold">
                    Giới tính
                  </span>
                  <div className="grid grid-cols-4 gap-1">
                    {[
                      { label: 'Tất cả', val: '' },
                      { label: 'Nam', val: 'men' },
                      { label: 'Nữ', val: 'women' },
                      { label: 'Unisex', val: 'unisex' },
                    ].map((g) => (
                      <button
                        key={g.val}
                        type="button"
                        onClick={() => {
                          updateFilter('gender', g.val);
                          setIsMobileFilterOpen(false);
                        }}
                        className={`py-2 text-center text-xs font-label-caps font-semibold rounded border ${
                          (!genderParam && g.val === '') || (genderParam === 'all' && g.val === '') || genderParam === g.val
                            ? 'bg-primary text-on-primary border-primary'
                            : 'bg-surface-container text-on-surface'
                        }`}
                      >
                        {g.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Danh mục trên di động */}
                <div className="space-y-2">
                  <span className="font-label-caps text-xs uppercase text-secondary font-bold">
                    Danh mục
                  </span>
                  <div className="space-y-1">
                    <button
                      onClick={() => {
                        updateFilter('category', '');
                        setIsMobileFilterOpen(false);
                      }}
                      className={`block w-full text-left py-1.5 text-body-sm ${
                        !categoryParam ? 'font-bold text-primary' : 'text-on-surface-variant'
                      }`}
                    >
                      Tất cả danh mục
                    </button>
                    {categories.map((cat) => (
                      <button
                        key={cat.slug}
                        onClick={() => {
                          updateFilter('category', cat.slug);
                          setIsMobileFilterOpen(false);
                        }}
                        className={`block w-full text-left py-1.5 text-body-sm ${
                          categoryParam === cat.slug ? 'font-bold text-primary' : 'text-on-surface-variant'
                        }`}
                      >
                        {cat.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Màu sắc trên di động */}
                <div className="space-y-2">
                  <span className="font-label-caps text-xs uppercase text-secondary font-bold">
                    Màu sắc
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {colorsList.map((c) => (
                      <button
                        key={c.name}
                        onClick={() => {
                          updateFilter('color', colorParam === c.name ? '' : c.name);
                          setIsMobileFilterOpen(false);
                        }}
                        className={`w-7 h-7 border rounded ${
                          colorParam === c.name ? 'ring-2 ring-primary' : ''
                        }`}
                        style={{ backgroundColor: c.hex }}
                        title={c.name}
                      />
                    ))}
                  </div>
                </div>

                {/* Kích cỡ trên di động */}
                <div className="space-y-2">
                  <span className="font-label-caps text-xs uppercase text-secondary font-bold">
                    Kích cỡ
                  </span>
                  <div className="grid grid-cols-3 gap-1">
                    {sizesList.map((s) => (
                      <button
                        key={s}
                        onClick={() => {
                          updateFilter('size', sizeParam === s ? '' : s);
                          setIsMobileFilterOpen(false);
                        }}
                        className={`py-1.5 text-xs font-semibold rounded border ${
                          sizeParam === s ? 'bg-primary text-on-primary' : 'bg-surface-container'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Khoảng giá trên di động */}
                <div className="space-y-2">
                  <span className="font-label-caps text-xs uppercase text-secondary font-bold">
                    Khoảng giá
                  </span>
                  <div className="space-y-1">
                    {priceRanges.map((range) => {
                      const isSelected = minPriceParam === range.min && maxPriceParam === range.max;
                      return (
                        <button
                          key={range.label}
                          type="button"
                          onClick={() => {
                            isSelected ? updatePriceFilter('', '') : updatePriceFilter(range.min, range.max);
                            setIsMobileFilterOpen(false);
                          }}
                          className={`block w-full text-left py-1.5 text-body-sm ${
                            isSelected ? 'font-bold text-primary' : 'text-on-surface-variant'
                          }`}
                        >
                          {range.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Các nút thao tác */}
              <div className="pt-4 border-t border-surface-container space-y-2">
                <button
                  type="button"
                  onClick={() => setIsMobileFilterOpen(false)}
                  className="w-full py-2.5 bg-primary text-on-primary font-label-caps text-xs uppercase tracking-wider rounded"
                >
                  Xem {products.length} Kết Quả
                </button>
                {activeFilters.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      clearAllFilters();
                      setIsMobileFilterOpen(false);
                    }}
                    className="w-full py-2 bg-surface-container text-on-surface font-label-caps text-xs uppercase rounded"
                  >
                    Xóa Tất Cả Bộ Lọc
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Nội dung chính danh mục sản phẩm (9 cột) */}
        <main className="lg:col-span-9 space-y-6">
          {/* Thanh điều khiển trên cùng: Bộ lọc đang dùng & Sắp xếp */}
          <div className="bg-surface-container-lowest p-4 border border-surface-container flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsMobileFilterOpen(!isMobileFilterOpen)}
                className="lg:hidden flex items-center gap-1.5 px-3 py-1.5 bg-surface-container rounded font-label-caps text-[11px] uppercase text-on-surface"
              >
                <span className="material-symbols-outlined text-[16px]">tune</span>
                <span>Bộ lọc ({activeFilters.length})</span>
              </button>

              <span className="text-body-sm font-body-sm text-on-surface-variant">
                Hiển thị <strong className="text-on-surface font-semibold">{products.length}</strong> trên tổng số <strong className="text-on-surface font-semibold">{totalCount}</strong> mẫu thiết kế
              </span>
            </div>

            {/* Sắp xếp */}
            <div className="flex items-center gap-2">
              <span className="text-[12px] font-label-caps uppercase text-on-surface-variant whitespace-nowrap">
                Sắp xếp:
              </span>
              <select
                value={sortParam}
                onChange={(e) => updateFilter('sort', e.target.value)}
                className="bg-surface-container text-body-sm text-on-surface px-3 py-1.5 rounded focus:outline-none cursor-pointer border border-transparent hover:border-outline"
              >
                <option value="newest">Mới nhất</option>
                <option value="featured">Thiết kế tiêu biểu</option>
                <option value="best_seller">Bán chạy nhất</option>
                <option value="price_asc">Giá: Thấp đến Cao</option>
                <option value="price_desc">Giá: Cao đến Thấp</option>
              </select>
            </div>
          </div>

          {/* Thẻ hiển thị bộ lọc đang chọn */}
          {activeFilters.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-[11px] font-label-caps text-on-surface-variant uppercase mr-1">
                Đang lọc theo:
              </span>
              {activeFilters.map((f) => (
                <span
                  key={f.label}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-surface-container text-on-surface font-label-caps text-[11px] rounded border border-surface-container-high"
                >
                  <span>{f.label}</span>
                  <button
                    type="button"
                    onClick={() => {
                      if (f.key === 'price') {
                        const newParams = new URLSearchParams(searchParams);
                        newParams.delete('minPrice');
                        newParams.delete('maxPrice');
                        setSearchParams(newParams);
                      } else {
                        updateFilter(f.key, '');
                      }
                    }}
                    className="hover:text-error"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}

          {/* Lưới sản phẩm */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 py-12">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="animate-pulse space-y-3">
                  <div className="aspect-[4/5] bg-surface-container rounded-2xl"></div>
                  <div className="h-4 bg-surface-container rounded-lg w-1/3"></div>
                  <div className="h-4 bg-surface-container rounded-lg w-2/3"></div>
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="bg-surface-container-lowest p-12 text-center border border-surface-container rounded space-y-4">
              <span className="material-symbols-outlined text-outline text-[48px]">
                filter_alt_off
              </span>
              <h3 className="font-headline-sm text-headline-sm text-on-surface">
                Không tìm thấy sản phẩm phù hợp
              </h3>
              <p className="text-body-sm text-on-surface-variant max-w-md mx-auto">
                Vui lòng thử điều chỉnh hoặc xóa các tiêu chí lọc để khám phá các thiết kế khác trong bộ sưu tập.
              </p>
              <button
                onClick={clearAllFilters}
                className="btn-atelier-primary"
              >
                Xóa Tất Cả Bộ Lọc
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}

          {/* Phân trang */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-8">
              <button
                onClick={() => updateFilter('page', String(pageParam - 1))}
                disabled={pageParam <= 1}
                className="p-2 rounded bg-surface-container hover:bg-surface-container-high text-on-surface disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <span className="material-symbols-outlined text-[18px]">chevron_left</span>
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => updateFilter('page', String(p))}
                  className={`px-3.5 py-1.5 rounded font-label-numeric text-body-sm font-semibold transition-colors ${
                    pageParam === p
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container hover:bg-surface-container-high text-on-surface'
                  }`}
                >
                  {p}
                </button>
              ))}

              <button
                onClick={() => updateFilter('page', String(pageParam + 1))}
                disabled={pageParam >= totalPages}
                className="p-2 rounded bg-surface-container hover:bg-surface-container-high text-on-surface disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <span className="material-symbols-outlined text-[18px]">chevron_right</span>
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default CatalogPage;
