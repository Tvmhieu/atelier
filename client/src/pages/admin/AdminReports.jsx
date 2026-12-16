import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { formatCurrency } from '../../utils/formatters';
import { DEMO_DASHBOARD_STATS } from '../../utils/demoData';

const AdminReports = () => {
  const [stats, setStats] = useState(DEMO_DASHBOARD_STATS);
  const [loading, setLoading] = useState(false);
  const [period, setPeriod] = useState('month'); // 'week' | 'month' | 'quarter' | 'year' (tuần | tháng | quý | năm)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/dashboard/stats?period=${period}`);
        if (res.success && res.stats) {
          setStats(res.stats);
        } else {
          setStats(DEMO_DASHBOARD_STATS);
        }
      } catch (err) {
        console.warn('Stats fetch error (using demo):', err.message);
        setStats(DEMO_DASHBOARD_STATS);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [period]);

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="font-label-caps text-label-caps uppercase text-secondary tracking-widest block">
            Báo Cáo Hoạt Động Doanh Nghiệp
          </span>
          <h1 className="font-editorial-sans text-2xl lg:text-3xl font-semibold text-on-surface tracking-tight">
            Báo Cáo Tài Chính &amp; Thống Kê Kinh Doanh
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="bg-surface-container text-body-sm px-3 py-2 rounded focus:outline-none cursor-pointer"
          >
            <option value="day">Hôm nay</option>
            <option value="week">7 ngày qua</option>
            <option value="month">30 ngày qua</option>
            <option value="quarter">Quý (90 ngày)</option>
            <option value="year">Cả năm</option>
            <option value="all">Toàn thời gian</option>
          </select>
          <button
            onClick={() => window.print()}
            className="btn-atelier-primary"
          >
            <span className="material-symbols-outlined text-[18px]">print</span>
            <span>In Báo Cáo</span>
          </button>
        </div>
      </div>

      {/* Các thẻ chỉ số KPI */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-surface-container-lowest p-6 rounded border border-surface-container space-y-2">
          <span className="text-[11px] font-label-caps uppercase text-secondary block font-bold">
            DOANH THU THUẦN
          </span>
          <div className="font-headline-lg text-headline-lg font-bold text-on-surface">
            {formatCurrency(stats?.totalRevenue || 0)}
          </div>
          <span className="text-[12px] text-secondary font-semibold">
            {stats?.orderBreakdown?.total || 0} đơn hàng • Hủy {stats?.cancelRate || '0%'}
          </span>
        </div>

        <div className="bg-surface-container-lowest p-6 rounded border border-surface-container space-y-2">
          <span className="text-[11px] font-label-caps uppercase text-secondary block font-bold">
            LỢI NHUẬN GỘP
          </span>
          <div className="font-headline-lg text-headline-lg font-bold text-on-surface">
            {formatCurrency(stats?.grossProfit || 0)}
          </div>
          <span className="text-[12px] text-secondary font-semibold">
            Biên lợi nhuận: {stats?.profitMargin || 0}%
          </span>
        </div>

        <div className="bg-surface-container-lowest p-6 rounded border border-surface-container space-y-2">
          <span className="text-[11px] font-label-caps uppercase text-secondary block font-bold">
            GIÁ TRỊ TRUNG BÌNH ĐƠN (AOV)
          </span>
          <div className="font-headline-lg text-headline-lg font-bold text-on-surface">
            {formatCurrency(stats?.averageOrderValue || 0)}
          </div>
          <span className="text-[12px] text-secondary font-semibold">
            Tỷ lệ đổi trả: {stats?.returnRate || '0%'}
          </span>
        </div>

        <div className="bg-surface-container-lowest p-6 rounded border border-surface-container space-y-2">
          <span className="text-[11px] font-label-caps uppercase text-secondary block font-bold">
            VÒNG QUAY TỒN KHO
          </span>
          <div className="font-headline-lg text-headline-lg font-bold text-on-surface">
            {stats?.inventoryTurnover || 0} <span className="text-body-md font-normal text-on-surface-variant">lần</span>
          </div>
          <span className="text-[12px] text-secondary font-semibold">
            SKU tồn lâu: {stats?.inventory?.slowMovingSKUs || 0} • Sắp hết: {stats?.inventory?.lowStockSKUs || 0}
          </span>
        </div>
      </div>

      {/* Khu vực phân tích trực quan */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Doanh thu theo danh mục */}
        <div className="bg-surface-container-lowest p-6 rounded border border-surface-container space-y-4">
          <h3 className="font-headline-sm text-headline-sm font-semibold text-on-surface">
            Cơ Cấu Doanh Thu Theo Ngành Hàng
          </h3>
          <div className="space-y-4 pt-2">
            {(stats?.categoryBreakdown || []).map((cat) => (
              <div key={cat.name}>
                <div className="flex justify-between text-body-sm font-semibold mb-1">
                  <span>{cat.name}</span>
                  <span>
                    {cat.percentage}% {cat.revenue ? `(${formatCurrency(cat.revenue)})` : ''}
                  </span>
                </div>
                <div className="w-full bg-surface-container h-2 rounded-full overflow-hidden">
                  <div
                    className="h-full"
                    style={{ width: `${cat.percentage}%`, backgroundColor: cat.color || '#000000' }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Vốn đọng do hàng tồn kho chậm luân chuyển */}
        <div className="bg-surface-container-lowest p-6 rounded border border-surface-container space-y-4">
          <h3 className="font-headline-sm text-headline-sm font-semibold text-on-surface">
            SKU Tồn Kho Lâu Ngày Gây Đọng Vốn
          </h3>
          <div className="space-y-3 pt-1 text-body-sm text-on-surface">
            {(stats?.slowMovingList || []).map((item) => (
              <div key={item.sku} className="p-3 bg-surface-container-low rounded flex items-center justify-between">
                <div>
                  <strong className="block">{item.sku} — {item.productName}</strong>
                  <span className="text-[12px] text-on-surface-variant">
                    Tồn khả dụng: {item.availableStock} • Bán trong kỳ: {item.soldInPeriod}
                  </span>
                </div>
                <span className="font-bold text-secondary">{formatCurrency(item.tiedUpCapital)}</span>
              </div>
            ))}
            {(!stats?.slowMovingList || stats.slowMovingList.length === 0) && (
              <p className="text-on-surface-variant">Không có SKU nào tồn kho lâu ngày trong kỳ này.</p>
            )}
          </div>
        </div>
      </div>

      {/* Bảng lợi nhuận theo từng SKU */}
      <div className="bg-surface-container-lowest p-6 rounded border border-surface-container space-y-4">
        <h3 className="font-headline-sm text-headline-sm font-semibold text-on-surface">
          Top SKU Có Lợi Nhuận Gộp Cao Nhất
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-body-sm">
            <thead>
              <tr className="border-b border-surface-container text-[11px] uppercase font-label-caps text-secondary">
                <th className="py-2.5 pr-4">SKU</th>
                <th className="py-2.5 pr-4">Sản phẩm</th>
                <th className="py-2.5 pr-4">SL bán</th>
                <th className="py-2.5 pr-4">Doanh thu</th>
                <th className="py-2.5 pr-4">Giá vốn</th>
                <th className="py-2.5 pr-4">Lợi nhuận gộp</th>
                <th className="py-2.5">Biên LN</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container">
              {(stats?.topProfitableSkus || []).map((s) => (
                <tr key={s.sku}>
                  <td className="py-2.5 pr-4 font-bold">{s.sku}</td>
                  <td className="py-2.5 pr-4">
                    {s.productName} <span className="text-[11px] text-on-surface-variant">({s.colorName} {s.size})</span>
                  </td>
                  <td className="py-2.5 pr-4">{s.quantitySold}</td>
                  <td className="py-2.5 pr-4">{formatCurrency(s.revenue)}</td>
                  <td className="py-2.5 pr-4">{formatCurrency(s.cost)}</td>
                  <td className="py-2.5 pr-4 font-semibold text-emerald-800">{formatCurrency(s.grossProfit)}</td>
                  <td className="py-2.5 font-semibold">{s.margin}%</td>
                </tr>
              ))}
              {(!stats?.topProfitableSkus || stats.topProfitableSkus.length === 0) && (
                <tr>
                  <td colSpan={7} className="py-6 text-center text-on-surface-variant">
                    Chưa có dữ liệu bán hàng trong khoảng thời gian đã chọn.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminReports;
