import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { DEMO_INVENTORY_ITEMS } from '../../utils/demoData';

const computeDemoInventoryStats = (items) => {
  const totalSKUs = items.length;
  const totalStock = items.reduce((sum, i) => sum + (i.availableStock || 0), 0);
  const lowStockCount = items.filter((i) => i.stockStatus === 'low_stock').length;
  const outOfStockCount = items.filter((i) => i.stockStatus === 'out_of_stock').length;
  const totalValue = items.reduce((sum, i) => sum + (i.availableStock || 0) * (i.costPrice || 0), 0);

  return {
    totalSKUs,
    totalStock,
    totalPhysicalUnits: totalStock,
    lowStockCount,
    outOfStockCount,
    totalValue
  };
};

const DEMO_LOGS = [
  {
    _id: 'log_1',
    sku: 'BLZ-BLK-M',
    productName: 'Áo Blazer Lãnh Phong Tuxedo',
    action: 'adjust',
    changeQty: -2,
    previousStock: 5,
    newStock: 3,
    note: 'Kiểm kê định kỳ boutique - Cảnh báo sắp hết hàng',
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString()
  },
  {
    _id: 'log_2',
    sku: 'BLZ-SND-M',
    productName: 'Áo Blazer Lãnh Phong Tuxedo',
    action: 'export',
    changeQty: -1,
    previousStock: 1,
    newStock: 0,
    note: 'Xuất kho cho đơn hàng #ORD-9821 của khách Trần Khánh Linh',
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString()
  },
  {
    _id: 'log_3',
    sku: 'DRS-SILK-S',
    productName: 'Váy Đầm Lụa Draping Asymmetric',
    action: 'import',
    changeQty: 15,
    previousStock: 10,
    newStock: 25,
    note: 'Nhập kho lô may đo mới từ Atelier Workshop Sài Gòn',
    createdAt: new Date(Date.now() - 3600000 * 18).toISOString()
  },
  {
    _id: 'log_4',
    sku: 'TXD-MEN-M',
    productName: 'Bộ Suit Tuxedo Bespoke Đen Cổ Điển',
    action: 'adjust',
    changeQty: -1,
    previousStock: 5,
    newStock: 4,
    note: 'Thử đồ khách VIP tại Private Fitting Room Đồng Khởi',
    createdAt: new Date(Date.now() - 3600000 * 36).toISOString()
  }
];

const AdminInventory = () => {
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState('matrix'); // 'matrix' | 'logs' (ma trận tồn kho | nhật ký)

  const [matrix, setMatrix] = useState(DEMO_INVENTORY_ITEMS);
  const [logs, setLogs] = useState(DEMO_LOGS);
  const [stats, setStats] = useState(computeDemoInventoryStats(DEMO_INVENTORY_ITEMS));
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [statusFilter, setStatusFilter] = useState('');

  // Hộp thoại điều chỉnh tồn kho
  const [isAdjustModalOpen, setIsAdjustModalOpen] = useState(false);
  const [selectedSKU, setSelectedSKU] = useState(null);
  const [adjustAction, setAdjustAction] = useState('import');
  const [adjustQty, setAdjustQty] = useState(10);
  const [adjustNote, setAdjustNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const applyDemoInventory = () => {
    let filtered = [...DEMO_INVENTORY_ITEMS];
    if (statusFilter) {
      filtered = filtered.filter((i) => i.stockStatus === statusFilter);
    }
    if (search) {
      const q = search.toLowerCase().trim();
      filtered = filtered.filter(
        (i) =>
          i.sku?.toLowerCase().includes(q) ||
          i.barcode?.toLowerCase().includes(q) ||
          i.productName?.toLowerCase().includes(q) ||
          i.colorName?.toLowerCase().includes(q) ||
          i.size?.toLowerCase().includes(q)
      );
    }
    setMatrix(filtered);
    setStats(computeDemoInventoryStats(DEMO_INVENTORY_ITEMS));
  };

  const fetchMatrix = async () => {
    try {
      setLoading(true);
      let query = '/inventory/matrix?';
      if (search) query += `search=${encodeURIComponent(search)}&`;
      if (statusFilter) query += `status=${statusFilter}&`;

      const res = await api.get(query);
      if (res.success && res.items && res.items.length > 0) {
        setMatrix(res.items || []);
        setStats(res.stats || null);
      } else {
        applyDemoInventory();
      }
    } catch (err) {
      console.warn('Matrix fetch error (using demo):', err.message);
      applyDemoInventory();
    } finally {
      setLoading(false);
    }
  };

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const res = await api.get('/inventory/logs');
      if (res.success && res.logs && res.logs.length > 0) {
        setLogs(res.logs);
      } else {
        setLogs(DEMO_LOGS);
      }
    } catch (err) {
      console.warn('Logs fetch error (using demo):', err.message);
      setLogs(DEMO_LOGS);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'matrix') {
      fetchMatrix();
    } else {
      fetchLogs();
    }
  }, [activeTab, statusFilter]);

  const openAdjustModal = (skuItem) => {
    setSelectedSKU(skuItem);
    setAdjustAction('import');
    setAdjustQty(10);
    setAdjustNote(`Nhập thêm lô hàng mới cho SKU ${skuItem.sku}`);
    setIsAdjustModalOpen(true);
  };

  const handleAdjustSubmit = async (e) => {
    e.preventDefault();
    if (!selectedSKU) return;

    try {
      setSubmitting(true);
      const res = await api.post('/inventory/adjust', {
        sku: selectedSKU.sku,
        action: adjustAction,
        changeQty: adjustAction === 'export' ? -Math.abs(Number(adjustQty)) : Math.abs(Number(adjustQty)),
        note: adjustNote
      });

      if (res.success) {
        alert(res.message);
        setIsAdjustModalOpen(false);
        await fetchMatrix();
        return;
      }
    } catch (err) {
      console.warn('Adjust API error, updating in demo state:', err.message);
    } finally {
      setSubmitting(false);
    }

    // Điều chỉnh dữ liệu dự phòng chế độ demo
    const delta = adjustAction === 'export' ? -Math.abs(Number(adjustQty)) : Math.abs(Number(adjustQty));
    const newStock = Math.max(0, (selectedSKU.stock || 0) + delta);
    const newAvail = Math.max(0, newStock - (selectedSKU.reservedStock || 0));
    let newStatus = 'in_stock';
    if (newAvail === 0) newStatus = 'out_of_stock';
    else if (newAvail <= 5) newStatus = 'low_stock';

    const updatedMatrix = matrix.map((i) =>
      i.sku === selectedSKU.sku
        ? { ...i, stock: newStock, availableStock: newAvail, stockStatus: newStatus }
        : i
    );
    setMatrix(updatedMatrix);
    setStats(computeDemoInventoryStats(updatedMatrix));

    const newLog = {
      _id: `log_${Date.now()}`,
      sku: selectedSKU.sku,
      productName: selectedSKU.productName,
      action: adjustAction,
      changeQty: delta,
      previousStock: selectedSKU.stock,
      newStock,
      note: adjustNote || 'Điều chỉnh thủ công',
      createdAt: new Date().toISOString()
    };
    setLogs([newLog, ...logs]);

    setIsAdjustModalOpen(false);
    alert(`Đã điều chỉnh kho SKU ${selectedSKU.sku} thành công: Tồn khả dụng mới là ${newAvail}!`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="font-label-caps text-label-caps uppercase text-secondary tracking-widest block">
            Hạ Tầng Tồn Kho Atelier
          </span>
          <h1 className="font-editorial-serif text-3xl font-semibold text-on-surface">
            Quản Lý Tồn Kho &amp; Phân Loại Hàng
          </h1>
        </div>

        {/* Chuyển đổi tab */}
        <div className="flex bg-surface-container rounded p-1">
          <button
            onClick={() => setActiveTab('matrix')}
            className={`px-4 py-1.5 rounded font-label-caps text-xs uppercase tracking-wider transition-colors ${
              activeTab === 'matrix' ? 'bg-primary text-on-primary font-bold' : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Bảng Quản Lý Tồn Kho
          </button>
          <button
            onClick={() => setActiveTab('logs')}
            className={`px-4 py-1.5 rounded font-label-caps text-xs uppercase tracking-wider transition-colors ${
              activeTab === 'logs' ? 'bg-primary text-on-primary font-bold' : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Lịch Sử Nhập Xuất ({logs.length})
          </button>
        </div>
      </div>

      {activeTab === 'matrix' ? (
        <>
          {/* Các thẻ thống kê tổng hợp */}
          {stats && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-surface-container-lowest p-4 rounded border border-surface-container">
                <span className="text-[11px] font-label-caps uppercase text-secondary block">TỔNG MÃ PHÂN LOẠI</span>
                <span className="text-2xl font-bold font-label-numeric text-on-surface">{stats.totalSKUs} mã</span>
              </div>
              <div className="bg-surface-container-lowest p-4 rounded border border-surface-container">
                <span className="text-[11px] font-label-caps uppercase text-secondary block">TỔNG HIỆN VẬT TỒN</span>
                <span className="text-2xl font-bold font-label-numeric text-on-surface">{stats.totalPhysicalUnits} chiếc</span>
              </div>
              <div className="bg-surface-container-lowest p-4 rounded border border-surface-container">
                <span className="text-[11px] font-label-caps uppercase text-secondary block">SẮP HẾT (&lt; 5 CHIẾC)</span>
                <span className="text-2xl font-bold font-label-numeric text-secondary">{stats.lowStockCount} mã</span>
              </div>
              <div className="bg-surface-container-lowest p-4 rounded border border-surface-container">
                <span className="text-[11px] font-label-caps uppercase text-error block">ĐÃ HẾT HÀNG</span>
                <span className="text-2xl font-bold font-label-numeric text-error">{stats.outOfStockCount} mã</span>
              </div>
            </div>
          )}

          {/* Thanh lọc */}
          <div className="p-4 bg-surface-container-low rounded border border-surface-container flex flex-col sm:flex-row gap-4">
            <form onSubmit={(e) => { e.preventDefault(); fetchMatrix(); }} className="flex-1 flex items-center bg-surface-container-lowest px-3 py-2 rounded">
              <span className="material-symbols-outlined text-outline text-[20px] mr-2">search</span>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm theo mã phân loại (vd: BLZ-BLK-S) hoặc tên sản phẩm..."
                className="w-full bg-transparent text-body-sm text-on-surface focus:outline-none"
              />
            </form>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setStatusFilter('')}
                className={`px-3 py-1.5 rounded font-label-caps text-xs uppercase ${!statusFilter ? 'bg-primary text-on-primary' : 'bg-surface-container'}`}
              >
                Tất cả
              </button>
              <button
                onClick={() => setStatusFilter('critical')}
                className={`px-3 py-1.5 rounded font-label-caps text-xs uppercase ${statusFilter === 'critical' ? 'bg-amber-700 text-white' : 'bg-surface-container text-amber-800 font-bold'}`}
              >
                Cần nhập ngay
              </button>
              <button
                onClick={() => setStatusFilter('low_stock')}
                className={`px-3 py-1.5 rounded font-label-caps text-xs uppercase ${statusFilter === 'low_stock' ? 'bg-primary text-on-primary' : 'bg-surface-container text-secondary font-bold'}`}
              >
                Sắp hết hàng
              </button>
              <button
                onClick={() => setStatusFilter('out_of_stock')}
                className={`px-3 py-1.5 rounded font-label-caps text-xs uppercase ${statusFilter === 'out_of_stock' ? 'bg-error text-on-error' : 'bg-surface-container text-error font-bold'}`}
              >
                Hết hàng
              </button>
              <button
                onClick={() => setStatusFilter('best_seller')}
                className={`px-3 py-1.5 rounded font-label-caps text-xs uppercase ${statusFilter === 'best_seller' ? 'bg-emerald-700 text-white' : 'bg-surface-container text-emerald-800 font-bold'}`}
              >
                Bán chạy
              </button>
              <button
                onClick={() => setStatusFilter('slow_moving')}
                className={`px-3 py-1.5 rounded font-label-caps text-xs uppercase ${statusFilter === 'slow_moving' ? 'bg-stone-700 text-white' : 'bg-surface-container text-stone-700 font-bold'}`}
              >
                Tồn lâu
              </button>
            </div>
          </div>

          {/* Bảng dữ liệu */}
          <div className="bg-surface-container-lowest border border-surface-container rounded shadow-sm overflow-x-auto">
            <table className="w-full text-left border-collapse text-body-sm">
              <thead>
                <tr className="bg-surface-container font-label-caps text-label-caps uppercase text-on-surface-variant">
                  <th className="py-3 px-4">Mã Phân Loại</th>
                  <th className="py-3 px-4">Sản Phẩm</th>
                  <th className="py-3 px-4">Phân Loại (Màu × Size)</th>
                  <th className="py-3 px-4 text-right">Giá Niêm Yết</th>
                  <th className="py-3 px-4 text-center">Tồn Kho (Thực / Khả Dụng)</th>
                  <th className="py-3 px-4 text-center">Trạng Thái</th>
                  <th className="py-3 px-4 text-right">Điều Chỉnh Kho</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container">
                {loading ? (
                  <tr><td colSpan={7} className="py-8 text-center text-outline">Đang tải bảng tồn kho...</td></tr>
                ) : matrix.length === 0 ? (
                  <tr><td colSpan={7} className="py-8 text-center text-outline">Không tìm thấy mã phân loại nào.</td></tr>
                ) : (
                  matrix.map((item) => (
                    <tr key={item.sku} className="hover:bg-surface-container-low transition-colors">
                      <td className="py-3 px-4 font-label-numeric font-bold text-on-surface">
                        {item.sku}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={item.image || 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=200'}
                            alt={item.productName}
                            className="w-10 h-12 object-cover rounded bg-surface-container"
                          />
                          <div>
                            <span className="font-semibold text-on-surface block">{item.productName}</span>
                            <span className="text-[11px] text-on-surface-variant">{item.categoryName}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-4 h-4 rounded-none border border-surface-container-high"
                            style={{ backgroundColor: item.colorHex || '#111111' }}
                          />
                          <span>{item.colorName}</span>
                          <span className="px-1.5 py-0.5 bg-surface-container rounded font-bold font-label-caps">
                            {item.size}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right font-label-numeric font-bold text-on-surface">
                        {formatCurrency(item.price)}
                      </td>
                      <td className="py-3 px-4 text-center font-label-numeric font-semibold">
                        <span className={item.stock === 0 ? 'text-error' : 'text-on-surface'}>{item.stock}</span>
                        <span className="text-outline mx-1">/</span>
                        <span className="text-secondary font-bold">{item.availableStock}</span>
                        <span className="block text-[10px] text-outline">(Giữ: {item.reservedStock})</span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className={`px-2 py-0.5 rounded text-[11px] font-label-caps uppercase font-bold ${
                          item.stockStatus === 'out_of_stock'
                            ? 'bg-error-container text-on-error-container'
                            : item.stockStatus === 'critical'
                            ? 'bg-amber-500/20 text-amber-900'
                            : item.stockStatus === 'low_stock'
                            ? 'bg-secondary-fixed text-on-secondary-fixed'
                            : item.stockStatus === 'best_seller'
                            ? 'bg-emerald-500/15 text-emerald-900'
                            : item.stockStatus === 'slow_moving'
                            ? 'bg-stone-200 text-stone-800'
                            : 'bg-surface-container text-on-surface'
                        }`}>
                          {item.stockStatus === 'out_of_stock' ? 'Hết hàng'
                            : item.stockStatus === 'critical' ? 'Cần nhập ngay'
                            : item.stockStatus === 'low_stock' ? 'Sắp hết'
                            : item.stockStatus === 'best_seller' ? 'Bán chạy'
                            : item.stockStatus === 'slow_moving' ? 'Tồn lâu'
                            : 'Đủ hàng'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => openAdjustModal(item)}
                          className="px-3 py-1 bg-primary text-on-primary hover:bg-secondary font-label-caps text-[11px] uppercase rounded transition-colors"
                        >
                          Nhập / Xuất Kho
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        /* TAB 2: NHẬT KÝ TỒN KHO */
        <div className="bg-surface-container-lowest border border-surface-container rounded shadow-sm overflow-x-auto">
          <table className="w-full text-left border-collapse text-body-sm">
            <thead>
              <tr className="bg-surface-container font-label-caps text-label-caps uppercase text-on-surface-variant">
                <th className="py-3 px-4">Thời Gian</th>
                <th className="py-3 px-4">Mã SKU</th>
                <th className="py-3 px-4">Hành Động</th>
                <th className="py-3 px-4 text-center">Thay Đổi</th>
                <th className="py-3 px-4 text-center">Tồn Trước → Sau</th>
                <th className="py-3 px-4">Đơn Hàng / Lý Do</th>
                <th className="py-3 px-4">Người Thực Hiện</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container">
              {logs.map((lg) => (
                <tr key={lg._id} className="hover:bg-surface-container-low transition-colors">
                  <td className="py-3 px-4 text-outline font-label-numeric text-[12px]">
                    {formatDate(lg.createdAt)}
                  </td>
                  <td className="py-3 px-4 font-label-numeric font-bold text-on-surface">
                    {lg.sku}
                  </td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded bg-surface-container font-label-caps text-[10px] uppercase font-bold">
                      {lg.action}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center font-label-numeric font-bold">
                    <span className={lg.changeQty > 0 ? 'text-secondary' : 'text-error'}>
                      {lg.changeQty > 0 ? `+${lg.changeQty}` : lg.changeQty}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center font-label-numeric">
                    {lg.previousStock} → <strong>{lg.currentStock}</strong>
                  </td>
                  <td className="py-3 px-4 text-on-surface-variant text-[12px]">
                    {lg.orderNumber && <strong className="text-secondary block">{lg.orderNumber}</strong>}
                    {lg.note || '—'}
                  </td>
                  <td className="py-3 px-4 text-on-surface">{lg.createdBy}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Hộp thoại điều chỉnh nhanh */}
      {isAdjustModalOpen && selectedSKU && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary/60 backdrop-blur-sm">
          <div className="bg-surface-container-lowest max-w-md w-full p-6 rounded shadow-2xl border border-surface-container space-y-4">
            <h3 className="font-headline-sm text-headline-sm uppercase font-semibold text-on-surface">
              Điều Chỉnh Kho SKU: {selectedSKU.sku}
            </h3>
            <p className="text-body-sm text-on-surface-variant">
              Sản phẩm: <strong>{selectedSKU.productName}</strong> ({selectedSKU.colorName} • Size {selectedSKU.size})
            </p>

            <form onSubmit={handleAdjustSubmit} className="space-y-4 text-body-sm">
              <div>
                <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">
                  Hành Động Nghiệp Vụ
                </label>
                <select
                  value={adjustAction}
                  onChange={(e) => setAdjustAction(e.target.value)}
                  className="w-full bg-surface-container px-3 py-2 rounded text-body-sm"
                >
                  <option value="import">Nhập kho (+) - Hàng may xong / Bổ sung</option>
                  <option value="export">Xuất kho (-) - Xuất showroom / Hư hại</option>
                  <option value="adjust">Điều chỉnh trực tiếp số lượng</option>
                </select>
              </div>

              <div>
                <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">
                  Số Lượng
                </label>
                <input
                  type="number"
                  min={1}
                  value={adjustQty}
                  onChange={(e) => setAdjustQty(e.target.value)}
                  required
                  className="w-full bg-surface-container px-3 py-2 rounded text-body-sm font-label-numeric font-bold"
                />
              </div>

              <div>
                <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">
                  Lý Do / Ghi Chú Chứng Từ
                </label>
                <input
                  type="text"
                  value={adjustNote}
                  onChange={(e) => setAdjustNote(e.target.value)}
                  placeholder="Phiếu nhập kho số 01/2026..."
                  className="w-full bg-surface-container px-3 py-2 rounded text-body-sm"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button type="button" onClick={() => setIsAdjustModalOpen(false)} className="btn-atelier-outline text-xs">
                  Hủy Bỏ
                </button>
                <button type="submit" disabled={submitting} className="btn-atelier-primary text-xs">
                  {submitting ? 'Đang Lưu...' : 'Xác Nhận Cập Nhật Kho'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminInventory;
