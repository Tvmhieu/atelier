import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/formatters';
import {
  DEMO_DASHBOARD_STATS,
  DEMO_INVENTORY_ITEMS,
  DEMO_ORDERS,
  DEMO_PRODUCTS
} from '../../utils/demoData';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(DEMO_DASHBOARD_STATS);
  const [skuList, setSkuList] = useState(DEMO_INVENTORY_ITEMS.slice(0, 6));
  const [recentOrders, setRecentOrders] = useState(DEMO_ORDERS.slice(0, 4));
  const [topProducts, setTopProducts] = useState(DEMO_PRODUCTS.slice(0, 4));
  const [loading, setLoading] = useState(false);

  // Bộ lọc cho ma trận SKU trên trang tổng quan
  const [skuFilterStatus, setSkuFilterStatus] = useState('all');
  const [skuSearch, setSkuSearch] = useState('');

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [dashRes, inventoryRes] = await Promise.all([
          api.get('/dashboard/stats').catch(() => ({ stats: null, recentOrders: [], topProducts: [] })),
          api.get('/inventory/matrix?limit=6').catch(() => ({ items: [] }))
        ]);

        if (dashRes.stats) {
          setStats(dashRes.stats);
          setRecentOrders(dashRes.recentOrders || DEMO_ORDERS.slice(0, 4));
          setTopProducts(dashRes.topProducts || DEMO_PRODUCTS.slice(0, 4));
        } else {
          setStats(DEMO_DASHBOARD_STATS);
          setRecentOrders(DEMO_ORDERS.slice(0, 4));
          setTopProducts(DEMO_PRODUCTS.slice(0, 4));
        }

        if (inventoryRes.items && inventoryRes.items.length > 0) {
          setSkuList(inventoryRes.items);
        } else {
          setSkuList(DEMO_INVENTORY_ITEMS.slice(0, 6));
        }
      } catch (err) {
        setStats(DEMO_DASHBOARD_STATS);
        setRecentOrders(DEMO_ORDERS.slice(0, 4));
        setTopProducts(DEMO_PRODUCTS.slice(0, 4));
        setSkuList(DEMO_INVENTORY_ITEMS.slice(0, 6));
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Lọc danh sách SKU cục bộ khi người dùng nhập từ khóa tìm kiếm
  const filteredSKUs = skuList.filter((item) => {
    if (skuFilterStatus === 'low_stock' && item.stockStatus !== 'low_stock') return false;
    if (skuFilterStatus === 'out_of_stock' && item.stockStatus !== 'out_of_stock') return false;
    if (skuFilterStatus === 'in_stock' && item.stockStatus !== 'in_stock') return false;

    if (skuSearch.trim()) {
      const q = skuSearch.toLowerCase();
      return (
        item.sku.toLowerCase().includes(q) ||
        item.productName.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="flex flex-col w-full pb-16 space-y-8">
      {/* Biểu ngữ điều hành trên cùng theo Stitch code.html dòng 6-29 */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-2">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="font-label-caps text-label-caps tracking-widest text-secondary uppercase">
              Hệ Thống Vận Hành Atelier
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
            <span className="font-label-caps text-label-caps text-on-surface-variant">Live Sync v3.4</span>
          </div>
          <h1 className="font-editorial-sans font-semibold text-2xl lg:text-3xl text-on-surface tracking-tight">
            Tổng Quan Kho &amp; Chỉ Số Vận Hành
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-surface-container-low px-3 py-2 rounded text-on-surface-variant text-body-sm font-body-sm">
            <span className="material-symbols-outlined text-[16px] text-secondary">update</span>
            <span>
              Cập nhật: <strong className="text-on-surface font-semibold">14:32:08 Hôm nay</strong>
            </span>
          </div>
          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 px-4 py-2 bg-surface-container hover:bg-surface-container-high text-on-surface text-label-caps font-label-caps uppercase transition-colors rounded"
            type="button"
          >
            <span className="material-symbols-outlined text-[16px]">file_download</span>
            <span>Xuất Báo Cáo</span>
          </button>
          <button
            onClick={() => navigate('/admin/products?action=new')}
            className="flex items-center gap-2 px-5 py-2 bg-primary text-on-primary hover:bg-secondary transition-colors text-label-caps font-label-caps uppercase tracking-wider rounded"
            type="button"
          >
            <span className="material-symbols-outlined text-[16px]">add_box</span>
            <span>Thêm Sản Phẩm Mới</span>
          </button>
        </div>
      </div>

      {/* Các thẻ chỉ số KPI (4 chỉ số) theo Stitch code.html dòng 31-134 */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {/* Chỉ số 1: Doanh Thu */}
        <div className="bg-surface-container-lowest p-6 rounded shadow-sm flex flex-col justify-between relative overflow-hidden group hover:shadow-md transition-shadow border border-surface-container">
          <div className="flex items-start justify-between mb-4">
            <div>
              <span className="font-label-caps text-label-caps uppercase text-secondary tracking-widest block mb-1">
                Tổng Doanh Thu Tháng
              </span>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl xl:text-[26px] font-sans font-bold tabular-nums text-on-surface tracking-tight">
                  {formatCurrency(stats?.totalRevenue || 1845200000)}
                </span>
              </div>
            </div>
            <div className="w-10 h-10 rounded bg-surface-container-low flex items-center justify-center text-on-surface">
              <span className="material-symbols-outlined text-[20px]">payments</span>
            </div>
          </div>
          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center gap-1.5 text-secondary text-body-sm font-body-sm font-semibold">
              <span className="material-symbols-outlined text-[18px]">trending_up</span>
              <span>+14.8%</span>
              <span className="text-on-surface-variant font-normal">so với tháng trước</span>
            </div>
            <div className="w-24 h-7">
              <svg className="w-full h-full text-secondary" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 100 30">
                <path d="M0 24 Q 25 18, 45 20 T 75 8 T 100 2" vectorEffect="non-scaling-stroke"></path>
                <path d="M0 24 Q 25 18, 45 20 T 75 8 T 100 2 L 100 30 L 0 30 Z" fill="currentColor" fillOpacity="0.08" stroke="none"></path>
              </svg>
            </div>
          </div>
        </div>

        {/* Chỉ số 2: Đơn Hàng Cần Xử Lý */}
        <div className="bg-surface-container-lowest p-6 rounded shadow-sm flex flex-col justify-between group hover:shadow-md transition-shadow border border-surface-container">
          <div className="flex items-start justify-between mb-2">
            <div>
              <span className="font-label-caps text-label-caps uppercase text-secondary tracking-widest block mb-1">
                Đơn Hàng Cần Xử Lý
              </span>
              <span className="text-2xl xl:text-[26px] font-sans font-bold tabular-nums text-on-surface tracking-tight">
                {stats?.actionRequiredOrders ?? 0} <span className="text-headline-sm font-normal text-on-surface-variant">đơn</span>
              </span>
            </div>
            <div className="w-10 h-10 rounded bg-surface-container-low flex items-center justify-center text-on-surface">
              <span className="material-symbols-outlined text-[20px]">pending_actions</span>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 pt-2">
            <div className="bg-surface-container-low p-2 rounded text-center">
              <span className="block text-headline-sm font-label-numeric font-bold text-on-surface">
                {stats?.orderBreakdown?.pending ?? 0}
              </span>
              <span className="font-label-caps text-[10px] text-on-surface-variant">Chờ duyệt</span>
            </div>
            <div className="bg-surface-container-low p-2 rounded text-center">
              <span className="block text-headline-sm font-label-numeric font-bold text-on-surface">
                {stats?.orderBreakdown?.packaging ?? 0}
              </span>
              <span className="font-label-caps text-[10px] text-on-surface-variant">Đóng gói</span>
            </div>
            <div className="bg-surface-container-low p-2 rounded text-center">
              <span className="block text-headline-sm font-label-numeric font-bold text-on-surface">
                {stats?.orderBreakdown?.shipping ?? 0}
              </span>
              <span className="font-label-caps text-[10px] text-on-surface-variant">Vận chuyển</span>
            </div>
          </div>
        </div>

        {/* Chỉ số 3: Tình Trạng Tồn Kho */}
        <div className="bg-surface-container-lowest p-6 rounded shadow-sm flex flex-col justify-between group hover:shadow-md transition-shadow border border-surface-container">
          <div className="flex items-start justify-between mb-2">
            <div>
              <span className="font-label-caps text-label-caps uppercase text-secondary tracking-widest block mb-1">
                Tình Trạng Tồn Kho
              </span>
              <span className="text-2xl xl:text-[26px] font-sans font-bold tabular-nums text-on-surface tracking-tight">
                {(stats?.inventory?.totalStock ?? 0).toLocaleString('vi-VN')} <span className="text-headline-sm font-normal text-on-surface-variant">sản phẩm</span>
              </span>
            </div>
            <div className="w-10 h-10 rounded bg-surface-container-low flex items-center justify-center text-on-surface">
              <span className="material-symbols-outlined text-[20px]">inventory</span>
            </div>
          </div>
          <div className="space-y-1.5 pt-2">
            <div className="flex items-center justify-between text-body-sm font-body-sm">
              <span className="flex items-center gap-1.5 text-on-surface">
                <span className="w-2 h-2 rounded-full bg-secondary"></span>
                <span>Sắp hết (&le; 5 chiếc)</span>
              </span>
              <span className="font-label-numeric text-label-numeric font-bold text-on-surface">
                {stats?.inventory?.lowStockSKUs ?? 0} mã
              </span>
            </div>
            <div className="flex items-center justify-between text-body-sm font-body-sm">
              <span className="flex items-center gap-1.5 text-on-surface">
                <span className="w-2 h-2 rounded-full bg-error"></span>
                <span>Đã hết hàng</span>
              </span>
              <span className="font-label-numeric text-label-numeric font-bold text-error">
                {stats?.inventory?.outOfStockSKUs ?? 0} mã
              </span>
            </div>
          </div>
        </div>

        {/* Chỉ số 4: Tỷ Lệ Đổi Trả */}
        <div className="bg-surface-container-lowest p-6 rounded shadow-sm flex flex-col justify-between group hover:shadow-md transition-shadow border border-surface-container">
          <div className="flex items-start justify-between mb-2">
            <div>
              <span className="font-label-caps text-label-caps uppercase text-secondary tracking-widest block mb-1">
                Tỷ Lệ Đổi Trả / Hoàn
              </span>
              <span className="text-2xl xl:text-[26px] font-sans font-bold tabular-nums text-on-surface tracking-tight">
                {stats?.returnRate || '1.2%'}
              </span>
            </div>
            <div className="w-10 h-10 rounded bg-surface-container-low flex items-center justify-center text-on-surface">
              <span className="material-symbols-outlined text-[20px]">verified</span>
            </div>
          </div>
          <div>
            <div className="w-full bg-surface-container-high h-1.5 rounded-full overflow-hidden mb-2">
              <div className="bg-on-surface h-full" style={{ width: '34%' }}></div>
            </div>
            <div className="flex items-center justify-between text-body-sm font-body-sm text-on-surface-variant">
              <span>Chuẩn ngành: 3.5%</span>
              <span className="text-secondary font-semibold">Tốt hơn -2.3%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Khu vực Tồn Kho & Phân Loại Hàng */}
      <div className="bg-surface-container-lowest rounded shadow-sm p-6 lg:p-8 space-y-6 border border-surface-container">
        {/* Tiêu đề mô-đun */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-2">
          <div>
            <span className="font-label-caps text-label-caps text-secondary uppercase tracking-widest">
              Theo Dõi Tồn Kho &amp; Phân Loại
            </span>
            <h2 className="font-headline-md text-headline-md text-on-surface font-semibold">
              Quản Lý Tồn Kho &amp; Phân Loại Hàng
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => alert('Chức năng nhập file Excel / CSV đang sẵn sàng.')}
              className="px-4 py-2 bg-surface-container hover:bg-surface-container-high text-on-surface text-label-caps font-label-caps uppercase rounded flex items-center gap-2 transition-colors"
              type="button"
            >
              <span className="material-symbols-outlined text-[18px]">table_view</span>
              <span>Nhập kho Excel / CSV</span>
            </button>
            <button
              onClick={() => window.print()}
              className="px-4 py-2 bg-surface-container hover:bg-surface-container-high text-on-surface text-label-caps font-label-caps uppercase rounded flex items-center gap-2 transition-colors"
              type="button"
            >
              <span className="material-symbols-outlined text-[18px]">print</span>
              <span>In Phiếu Kiểm Kê</span>
            </button>
          </div>
        </div>

        {/* Thanh lọc & công cụ tìm kiếm */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 p-4 bg-surface-container-low rounded">
          <div className="md:col-span-5 flex items-center bg-surface-container-lowest px-3 py-2 rounded">
            <span className="material-symbols-outlined text-outline text-[20px] mr-2">search</span>
            <input
              className="w-full bg-transparent text-on-surface font-body-sm text-body-sm focus:outline-none placeholder:text-outline"
              placeholder="Tìm theo mã phân loại (vd: BLZ-BLK-S) hoặc tên sản phẩm..."
              type="text"
              value={skuSearch}
              onChange={(e) => setSkuSearch(e.target.value)}
            />
          </div>
          <div className="md:col-span-3">
            <select
              onChange={(e) => navigate(`/admin/inventory?category=${e.target.value}`)}
              className="w-full bg-surface-container-lowest text-on-surface font-body-sm text-body-sm px-3 py-2.5 rounded focus:outline-none cursor-pointer"
            >
              <option value="">Tất cả danh mục sản phẩm</option>
              <option value="ao-khoac-blazer">Áo Khoác &amp; Blazer Cao Cấp</option>
              <option value="vay-dam-lua">Váy &amp; Đầm Lụa Tơ Tằm</option>
              <option value="quan-may-do">Quần May Đo &amp; Trousers</option>
              <option value="ao-so-mi">Áo Sơ Mi Poplin Ý</option>
            </select>
          </div>
          <div className="md:col-span-4 flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            <button
              onClick={() => setSkuFilterStatus('all')}
              className={`px-3 py-1.5 rounded font-label-caps text-label-caps uppercase whitespace-nowrap transition-colors ${
                skuFilterStatus === 'all'
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container hover:bg-surface-container-high text-on-surface'
              }`}
              type="button"
            >
              Tất cả
            </button>
            <button
              onClick={() => setSkuFilterStatus('low_stock')}
              className={`px-3 py-1.5 rounded font-label-caps text-label-caps uppercase whitespace-nowrap transition-colors ${
                skuFilterStatus === 'low_stock'
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container hover:bg-surface-container-high text-on-surface'
              }`}
              type="button"
            >
              Sắp hết hàng
            </button>
            <button
              onClick={() => setSkuFilterStatus('in_stock')}
              className={`px-3 py-1.5 rounded font-label-caps text-label-caps uppercase whitespace-nowrap transition-colors ${
                skuFilterStatus === 'in_stock'
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container hover:bg-surface-container-high text-on-surface'
              }`}
              type="button"
            >
              Còn dồi dào
            </button>
            <button
              onClick={() => setSkuFilterStatus('out_of_stock')}
              className={`px-3 py-1.5 rounded font-label-caps text-label-caps uppercase whitespace-nowrap text-error transition-colors ${
                skuFilterStatus === 'out_of_stock'
                  ? 'bg-error text-on-error'
                  : 'bg-surface-container hover:bg-surface-container-high text-on-surface'
              }`}
              type="button"
            >
              Hết hàng
            </button>
          </div>
        </div>

        {/* Bảng dữ liệu chi tiết các biến thể SKU */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-high text-on-surface-variant font-label-caps text-label-caps uppercase tracking-wider">
                <th className="py-3 px-4 rounded-l">Mã Phân Loại</th>
                <th className="py-3 px-4">Sản Phẩm &amp; Phối Màu</th>
                <th className="py-3 px-4">Phân Loại (Màu × Size)</th>
                <th className="py-3 px-4 text-right">Giá Vốn &amp; Niêm Yết</th>
                <th className="py-3 px-4 text-center">Tồn Kho (Thực / Khả Dụng)</th>
                <th className="py-3 px-4 text-center">Trạng Thái Kho</th>
                <th className="py-3 px-4 text-right rounded-r">Thao Tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container text-body-sm font-body-sm">
              {filteredSKUs.map((skuItem) => {
                const isOutOfStock = skuItem.availableStock === 0;
                const isLowStock = skuItem.availableStock > 0 && skuItem.availableStock <= 5;

                return (
                  <tr key={skuItem.sku} className="hover:bg-surface-container-low transition-colors">
                    <td className="py-4 px-4 font-label-numeric font-semibold text-on-surface">
                      {skuItem.sku}
                      <span className="block text-[11px] text-outline font-normal">
                        BARCODE: {skuItem.barcode || '8934002911'}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          className="w-12 h-14 object-cover rounded bg-surface-container flex-shrink-0"
                          alt={skuItem.productName}
                          src={skuItem.image || 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=200'}
                        />
                        <div className="min-w-0">
                          <span className="block font-semibold text-on-surface text-body-md truncate">
                            {skuItem.productName}
                          </span>
                          <span className="text-on-surface-variant text-[11px] uppercase tracking-wide">
                            {skuItem.collectionName || 'BST Thu Đông 2024'}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-4 h-4 rounded-sm shadow-sm border border-surface-container-high"
                          style={{ backgroundColor: skuItem.colorHex || '#111111' }}
                          title={skuItem.colorName}
                        />
                        <span className="font-medium text-on-surface">{skuItem.colorName}</span>
                        <span className="px-2 py-0.5 rounded bg-surface-container font-label-caps font-bold text-on-surface">
                          {skuItem.size}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-right font-label-numeric">
                      <div className="font-semibold text-on-surface">{formatCurrency(skuItem.price)}</div>
                      <div className="text-[11px] text-on-surface-variant">
                        Vốn: {formatCurrency(skuItem.costPrice || skuItem.price * 0.45)}{' '}
                        <span className="text-secondary font-medium">(57.9%)</span>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-center font-label-numeric">
                      <span className={`font-semibold ${isOutOfStock ? 'text-error' : 'text-on-surface'}`}>
                        {skuItem.stock}
                      </span>
                      <span className="text-on-surface-variant mx-1">/</span>
                      <span className={`font-bold ${isOutOfStock ? 'text-error' : 'text-secondary'}`}>
                        {skuItem.availableStock}
                      </span>
                      <span className="block text-[11px] text-outline">
                        (Giữ chỗ: {skuItem.reservedStock})
                      </span>
                    </td>
                    <td className="py-4 px-4 text-center">
                      {isOutOfStock ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-error-container text-on-error-container font-label-caps text-label-caps">
                          <span className="material-symbols-outlined text-[14px]">block</span>
                          Hết hàng (0)
                        </span>
                      ) : isLowStock ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-secondary-fixed text-on-secondary-fixed font-label-caps text-label-caps">
                          <span className="material-symbols-outlined text-[14px]">warning</span>
                          Sắp hết ({skuItem.availableStock})
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-surface-container text-on-surface text-label-caps font-label-caps">
                          <span className="w-1.5 h-1.5 rounded-full bg-on-surface"></span>
                          Còn hàng ({skuItem.availableStock})
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => navigate('/admin/inventory')}
                          className="p-1.5 hover:bg-surface-container rounded text-on-surface-variant hover:text-on-surface"
                          title="Điều chỉnh số lượng kho"
                          type="button"
                        >
                          <span className="material-symbols-outlined text-[18px]">tune</span>
                        </button>
                        <button
                          onClick={() => navigate('/admin/products')}
                          className="p-1.5 hover:bg-surface-container rounded text-on-surface-variant hover:text-on-surface"
                          title="Chỉnh sửa chi tiết SKU"
                          type="button"
                        >
                          <span className="material-symbols-outlined text-[18px]">edit</span>
                        </button>
                        <button
                          onClick={() => navigate('/admin/inventory')}
                          className="p-1.5 hover:bg-surface-container rounded text-on-surface-variant hover:text-on-surface"
                          title="Lịch sử nhập xuất"
                          type="button"
                        >
                          <span className="material-symbols-outlined text-[18px]">history</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Chân bảng / Phân trang */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 text-body-sm font-body-sm text-on-surface-variant border-t border-surface-container">
          <div>
            Hiển thị <span className="font-semibold text-on-surface">1 - {filteredSKUs.length}</span> trong tổng số{' '}
            <span className="font-semibold text-on-surface">128 biến thể SKU</span>
          </div>
          <Link
            to="/admin/inventory"
            className="btn-atelier-outline py-2 px-4 text-xs font-bold"
          >
            Quản Lý Toàn Bộ Ma Trận Kho →
          </Link>
        </div>
      </div>

      {/* Phần chia đôi bên dưới: Hàng đợi xử lý đơn & Phân tích doanh thu theo Stitch dòng 421-638 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Hàng đợi đơn hàng gần đây (7 cột) */}
        <div className="lg:col-span-7 bg-surface-container-lowest p-6 lg:p-8 rounded shadow-sm flex flex-col justify-between space-y-6 border border-surface-container">
          <div>
            <div className="flex items-center justify-between pb-3">
              <div>
                <span className="font-label-caps text-label-caps uppercase text-secondary tracking-widest block">
                  Thời Gian Thực
                </span>
                <h3 className="font-headline-sm text-headline-sm font-semibold text-on-surface">
                  Hàng Đợi Đơn Hàng Mới Nhất
                </h3>
              </div>
              <Link
                className="text-body-sm font-body-sm text-secondary hover:text-on-surface flex items-center gap-1 font-semibold"
                to="/admin/orders"
              >
                <span>Tất cả đơn ({recentOrders.length})</span>
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-surface-container text-on-surface-variant font-label-caps text-label-caps uppercase">
                    <th className="py-2.5 px-3 rounded-l">Mã Đơn</th>
                    <th className="py-2.5 px-3">Khách Hàng</th>
                    <th className="py-2.5 px-3">Phương Thức</th>
                    <th className="py-2.5 px-3 text-right">Tổng Tiền</th>
                    <th className="py-2.5 px-3 text-center">Trạng Thái</th>
                    <th className="py-2.5 px-3 text-right rounded-r">Phiếu In</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-container text-body-sm font-body-sm">
                  {recentOrders.map((ord) => (
                    <tr key={ord._id} className="hover:bg-surface-container-low transition-colors">
                      <td className="py-3 px-3 font-label-numeric font-semibold text-on-surface">
                        {ord.orderNumber}
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-medium text-on-surface">{ord.customerInfo?.fullName}</div>
                        <div className="text-[11px] text-on-surface-variant">
                          {ord.customerInfo?.address?.city || 'VIP Member'}
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded bg-surface-container text-on-surface font-label-caps text-[10px] uppercase font-bold">
                          {ord.paymentMethod}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right font-label-numeric font-semibold text-on-surface">
                        {formatCurrency(ord.totalAmount)}
                      </td>
                      <td className="py-3 px-3 text-center">
                        <span className="px-2 py-0.5 rounded bg-surface-container text-on-surface font-label-caps text-[11px] font-semibold uppercase">
                          {ord.orderStatus}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <button
                          onClick={() => navigate('/admin/orders')}
                          className="p-1.5 hover:bg-surface-container rounded text-on-surface"
                          title="In phiếu đóng gói"
                          type="button"
                        >
                          <span className="material-symbols-outlined text-[18px]">receipt_long</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Thông báo lịch lấy hàng của đơn vị vận chuyển */}
          <div className="bg-surface-container-low p-4 rounded flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border border-surface-container">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-secondary text-[24px]">local_shipping</span>
              <div>
                <div className="text-body-sm font-body-sm font-semibold text-on-surface">
                  Giao Hàng Tiết Kiệm &amp; ViettelPost lấy hàng ca chiều
                </div>
                <div className="text-[11px] text-on-surface-variant">
                  Dự kiến bưu tá có mặt lúc 16:30 (Còn lại 1h 45p)
                </div>
              </div>
            </div>
            <button
              onClick={() => alert('Đã tạo lệnh bàn giao lô hàng vận chuyển.')}
              className="px-3 py-1.5 bg-primary text-on-primary font-label-caps text-[11px] uppercase tracking-wider rounded hover:bg-secondary transition-colors whitespace-nowrap"
              type="button"
            >
              Bàn giao lô (8 đơn)
            </button>
          </div>
        </div>

        {/* Cơ cấu doanh thu theo danh mục & Top 5 bán chạy (5 cột) */}
        <div className="lg:col-span-5 bg-surface-container-lowest p-6 lg:p-8 rounded shadow-sm flex flex-col justify-between space-y-6 border border-surface-container">
          <div>
            <div className="pb-4">
              <span className="font-label-caps text-label-caps uppercase text-secondary tracking-widest block">
                Phân Tích Cơ Cấu
              </span>
              <h3 className="font-headline-sm text-headline-sm font-semibold text-on-surface">
                Tỷ Trọng Doanh Thu &amp; Bán Chạy
              </h3>
            </div>

            {/* Thanh trực quan tỷ trọng doanh thu */}
            <div className="space-y-3 mb-6">
              <div className="flex h-3 w-full rounded-full overflow-hidden bg-surface-container">
                <div className="bg-primary" style={{ width: '42%' }} title="Áo Blazer: 42%"></div>
                <div className="bg-secondary" style={{ width: '28%' }} title="Váy Đầm: 28%"></div>
                <div className="bg-outline" style={{ width: '18%' }} title="Quần May Đo: 18%"></div>
                <div className="bg-surface-container-highest" style={{ width: '12%' }} title="Phụ Kiện: 12%"></div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-body-sm font-body-sm">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-primary"></span>
                  <span className="text-on-surface">Áo Blazer</span>
                  <span className="font-label-numeric font-bold text-on-surface ml-auto">42%</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-secondary"></span>
                  <span className="text-on-surface">Váy Đầm</span>
                  <span className="font-label-numeric font-bold text-on-surface ml-auto">28%</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-outline"></span>
                  <span className="text-on-surface">Quần May Đo</span>
                  <span className="font-label-numeric font-bold text-on-surface ml-auto">18%</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-surface-container-highest"></span>
                  <span className="text-on-surface">Phụ Kiện Da</span>
                  <span className="font-label-numeric font-bold text-on-surface ml-auto">12%</span>
                </div>
              </div>
            </div>

            {/* Danh sách Top 5 sản phẩm bán chạy */}
            <div>
              <span className="font-label-caps text-[11px] uppercase text-on-surface-variant tracking-wider block mb-3 font-semibold">
                Top 5 Sản Phẩm Bán Chạy Trong Tuần
              </span>
              <div className="space-y-3 font-body-sm text-body-sm">
                <div className="flex items-center justify-between p-2 rounded bg-surface-container-low hover:bg-surface-container transition-colors">
                  <div className="flex items-center gap-3">
                    <span className="font-label-numeric font-bold text-secondary text-headline-sm">01</span>
                    <div>
                      <div className="font-semibold text-on-surface">Áo Blazer Lãnh Phong Tuxedo</div>
                      <div className="text-[11px] text-on-surface-variant">68 chiếc đã bán • 261.800.000₫</div>
                    </div>
                  </div>
                  <span className="font-label-numeric text-secondary font-semibold">+22%</span>
                </div>
                <div className="flex items-center justify-between p-2 rounded bg-surface-container-low hover:bg-surface-container transition-colors">
                  <div className="flex items-center gap-3">
                    <span className="font-label-numeric font-bold text-secondary text-headline-sm">02</span>
                    <div>
                      <div className="font-semibold text-on-surface">Đầm Lụa Midi Champagne Vesper</div>
                      <div className="text-[11px] text-on-surface-variant">54 chiếc đã bán • 172.800.000₫</div>
                    </div>
                  </div>
                  <span className="font-label-numeric text-secondary font-semibold">+18%</span>
                </div>
                <div className="flex items-center justify-between p-2 rounded bg-surface-container-low hover:bg-surface-container transition-colors">
                  <div className="flex items-center gap-3">
                    <span className="font-label-numeric font-bold text-secondary text-headline-sm">03</span>
                    <div>
                      <div className="font-semibold text-on-surface">Quần Xếp Ly Lụa Ivory Pleat</div>
                      <div className="text-[11px] text-on-surface-variant">42 chiếc đã bán • 102.900.000₫</div>
                    </div>
                  </div>
                  <span className="font-label-numeric text-secondary font-semibold">+9%</span>
                </div>
                <div className="flex items-center justify-between p-2 rounded bg-surface-container-low hover:bg-surface-container transition-colors">
                  <div className="flex items-center gap-3">
                    <span className="font-label-numeric font-bold text-on-surface-variant text-headline-sm">04</span>
                    <div>
                      <div className="font-semibold text-on-surface">Áo Sơ Mi Silk Poplin Oversized</div>
                      <div className="text-[11px] text-on-surface-variant">37 chiếc đã bán • 70.300.000₫</div>
                    </div>
                  </div>
                  <span className="font-label-numeric text-on-surface-variant font-semibold">+4%</span>
                </div>
                <div className="flex items-center justify-between p-2 rounded bg-surface-container-low hover:bg-surface-container transition-colors">
                  <div className="flex items-center gap-3">
                    <span className="font-label-numeric font-bold text-on-surface-variant text-headline-sm">05</span>
                    <div>
                      <div className="font-semibold text-on-surface">Thắt Lưng Khóa Đồng Atelier Brass</div>
                      <div className="text-[11px] text-on-surface-variant">31 chiếc đã bán • 37.200.000₫</div>
                    </div>
                  </div>
                  <span className="font-label-numeric text-on-surface-variant font-semibold">+12%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
