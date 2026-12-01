import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { formatCurrency } from '../../utils/formatters';
import { DEMO_DASHBOARD_STATS } from '../../utils/demoData';

const AdminReports = () => {
  const [stats, setStats] = useState(DEMO_DASHBOARD_STATS);
  const [loading, setLoading] = useState(false);
  const [period, setPeriod] = useState('month'); // 'week' | 'month' | 'quarter' | 'year'

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const res = await api.get('/dashboard/stats');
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
          <h1 className="font-editorial-serif text-3xl font-semibold text-on-surface">
            Báo Cáo Tài Chính &amp; Thống Kê Kinh Doanh
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="bg-surface-container text-body-sm px-3 py-2 rounded focus:outline-none cursor-pointer"
          >
            <option value="week">Tuần này</option>
            <option value="month">Tháng 10/2026</option>
            <option value="quarter">Quý 4/2026</option>
            <option value="year">Cả năm 2026</option>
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

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-surface-container-lowest p-6 rounded border border-surface-container space-y-2">
          <span className="text-[11px] font-label-caps uppercase text-secondary block font-bold">
            DOANH THU THUẦN
          </span>
          <div className="font-headline-lg text-headline-lg font-bold text-on-surface">
            {formatCurrency(stats?.totalRevenue || 1845200000)}
          </div>
          <span className="text-[12px] text-secondary font-semibold">+14.8% so với cùng kỳ</span>
        </div>

        <div className="bg-surface-container-lowest p-6 rounded border border-surface-container space-y-2">
          <span className="text-[11px] font-label-caps uppercase text-secondary block font-bold">
            TỔNG SỐ ĐƠN HÀNG
          </span>
          <div className="font-headline-lg text-headline-lg font-bold text-on-surface">
            {stats?.orderBreakdown?.total || 142} <span className="text-body-md font-normal text-on-surface-variant">đơn</span>
          </div>
          <span className="text-[12px] text-secondary font-semibold">Tỷ lệ hoàn tất 96.5%</span>
        </div>

        <div className="bg-surface-container-lowest p-6 rounded border border-surface-container space-y-2">
          <span className="text-[11px] font-label-caps uppercase text-secondary block font-bold">
            GIÁ TRỊ TRUNG BÌNH ĐƠN (AOV)
          </span>
          <div className="font-headline-lg text-headline-lg font-bold text-on-surface">
            {formatCurrency(4650000)}
          </div>
          <span className="text-[12px] text-secondary font-semibold">+8.2% may đo cao cấp</span>
        </div>

        <div className="bg-surface-container-lowest p-6 rounded border border-surface-container space-y-2">
          <span className="text-[11px] font-label-caps uppercase text-secondary block font-bold">
            KHÁCH HÀNG THÀNH VIÊN
          </span>
          <div className="font-headline-lg text-headline-lg font-bold text-on-surface">
            {stats?.totalCustomers || 520} <span className="text-body-md font-normal text-on-surface-variant">người</span>
          </div>
          <span className="text-[12px] text-secondary font-semibold">Tỷ lệ quay lại 68.4%</span>
        </div>
      </div>

      {/* Visual Analysis Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Revenue by Category */}
        <div className="bg-surface-container-lowest p-6 rounded border border-surface-container space-y-4">
          <h3 className="font-headline-sm text-headline-sm font-semibold text-on-surface">
            Cơ Cấu Doanh Thu Theo Ngành Hàng
          </h3>
          <div className="space-y-4 pt-2">
            <div>
              <div className="flex justify-between text-body-sm font-semibold mb-1">
                <span>Áo Blazer &amp; Tuxedo (Haute Tailoring)</span>
                <span>42% (774.984.000₫)</span>
              </div>
              <div className="w-full bg-surface-container h-2 rounded-full overflow-hidden">
                <div className="bg-primary h-full" style={{ width: '42%' }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-body-sm font-semibold mb-1">
                <span>Váy &amp; Đầm Lụa Tơ Tằm (Mulberry Silk)</span>
                <span>28% (516.656.000₫)</span>
              </div>
              <div className="w-full bg-surface-container h-2 rounded-full overflow-hidden">
                <div className="bg-secondary h-full" style={{ width: '28%' }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-body-sm font-semibold mb-1">
                <span>Quần May Đo Trousers</span>
                <span>18% (332.136.000₫)</span>
              </div>
              <div className="w-full bg-surface-container h-2 rounded-full overflow-hidden">
                <div className="bg-outline h-full" style={{ width: '18%' }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-body-sm font-semibold mb-1">
                <span>Áo Sơ Mi &amp; Phụ Kiện Da Thảo Mộc</span>
                <span>12% (221.424.000₫)</span>
              </div>
              <div className="w-full bg-surface-container h-2 rounded-full overflow-hidden">
                <div className="bg-surface-container-highest h-full" style={{ width: '12%' }}></div>
              </div>
            </div>
          </div>
        </div>

        {/* Operational Efficiency */}
        <div className="bg-surface-container-lowest p-6 rounded border border-surface-container space-y-4">
          <h3 className="font-headline-sm text-headline-sm font-semibold text-on-surface">
            Chỉ Số Hiệu Quả Vận Hành &amp; Kho Bãi
          </h3>
          <div className="space-y-4 pt-2 text-body-sm text-on-surface">
            <div className="p-3 bg-surface-container-low rounded flex items-center justify-between">
              <div>
                <strong className="block">Thời gian xử lý &amp; may đo hoàn tất</strong>
                <span className="text-[12px] text-on-surface-variant">Từ khi duyệt đơn đến đóng gói</span>
              </div>
              <span className="font-bold font-label-numeric text-body-lg text-secondary">3.4 Giờ</span>
            </div>

            <div className="p-3 bg-surface-container-low rounded flex items-center justify-between">
              <div>
                <strong className="block">Tỷ lệ giao hàng đúng hẹn</strong>
                <span className="text-[12px] text-on-surface-variant">Đối tác ViettelPost &amp; GHTK</span>
              </div>
              <span className="font-bold font-label-numeric text-body-lg text-secondary">98.2%</span>
            </div>

            <div className="p-3 bg-surface-container-low rounded flex items-center justify-between">
              <div>
                <strong className="block">Vòng quay hàng tồn kho (Turnover)</strong>
                <span className="text-[12px] text-on-surface-variant">Số lần quay vòng kho may đo mỗi năm</span>
              </div>
              <span className="font-bold font-label-numeric text-body-lg text-secondary">6.5 Lần</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminReports;
