import React, { useState, useEffect, useCallback } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import api from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/formatters';

const PRIORITY_BADGE = {
  critical: 'bg-error/15 text-error border-error/30',
  high: 'bg-amber-500/15 text-amber-800 border-amber-500/30',
  medium: 'bg-blue-500/10 text-blue-800 border-blue-500/20',
  low: 'bg-surface-container text-on-surface-variant border-surface-container-high'
};

const PRIORITY_LABEL = {
  critical: 'Khẩn cấp',
  high: 'Cao',
  medium: 'Trung bình',
  low: 'Thấp'
};

// Nhãn thuật ngữ kèm hộp giải thích khi di chuột (Tooltip)
const TermTooltip = ({ label, tip, align = 'left' }) => (
  <span className="relative inline-flex items-center gap-1 group cursor-help">
    <span className="border-b border-dotted border-current/50">{label}</span>
    <span className="material-symbols-outlined text-[13px] opacity-60 group-hover:opacity-100 transition-opacity">
      help
    </span>
    <span
      role="tooltip"
      className={`pointer-events-none invisible opacity-0 group-hover:visible group-hover:opacity-100 transition-all duration-150 absolute bottom-full mb-2 z-50 w-64 p-2.5 rounded bg-on-surface text-surface text-[11px] leading-relaxed font-normal normal-case tracking-normal shadow-xl text-left ${
        align === 'right' ? 'right-0' : 'left-0'
      }`}
    >
      {tip}
    </span>
  </span>
);

const AdminForecast = () => {
  const [horizon, setHorizon] = useState(30);
  const [overview, setOverview] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [accuracyRuns, setAccuracyRuns] = useState([]);
  const [selectedSku, setSelectedSku] = useState('');
  const [skuDetail, setSkuDetail] = useState(null);
  const [editQtyMap, setEditQtyMap] = useState({});
  const [runningAI, setRunningAI] = useState(false);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState(null);

  const loadAll = useCallback(async () => {
    try {
      setLoading(true);
      const [ovRes, recRes, poRes, accRes] = await Promise.all([
        api.get(`/forecast/overview?horizon=${horizon}`),
        api.get('/forecast/recommendations'),
        api.get('/purchase-orders'),
        api.get('/forecast/accuracy')
      ]);

      if (ovRes?.success) {
        setOverview(ovRes);
        const firstSku = ovRes.forecasts?.[0]?.sku;
        if (firstSku && !selectedSku) {
          setSelectedSku(firstSku);
        }
      }
      if (recRes?.success) setRecommendations(recRes.recommendations || []);
      if (poRes?.success) setPurchaseOrders(poRes.purchaseOrders || []);
      if (accRes?.success) setAccuracyRuns(accRes.runs || []);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Không thể tải dữ liệu dự báo AI.' });
    } finally {
      setLoading(false);
    }
  }, [horizon, selectedSku]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    if (!selectedSku) return;
    const fetchSku = async () => {
      try {
        const res = await api.get(`/forecast/sku/${encodeURIComponent(selectedSku)}?horizon=${horizon}`);
        if (res?.success) setSkuDetail(res);
      } catch (err) {
        console.warn('SKU detail fetch error:', err.message);
      }
    };
    fetchSku();
  }, [selectedSku, horizon]);

  const handleRunForecast = async () => {
    try {
      setRunningAI(true);
      setFeedback(null);
      const res = await api.post('/forecast/run', { horizonDays: horizon });
      setFeedback({
        type: 'success',
        text: res.message || `Đã hoàn tất dự báo ${horizon} ngày.`
      });
      await loadAll();
      if (selectedSku) {
        const skuRes = await api.get(`/forecast/sku/${encodeURIComponent(selectedSku)}?horizon=${horizon}`);
        if (skuRes?.success) setSkuDetail(skuRes);
      }
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Lỗi khi chạy mô hình AI.' });
    } finally {
      setRunningAI(false);
    }
  };

  const handleApproveRec = async (rec) => {
    const qty = Number(editQtyMap[rec._id] ?? rec.recommendedQuantity);
    try {
      const res = await api.patch(`/forecast/recommendations/${rec._id}`, {
        status: 'approved',
        approvedQuantity: qty
      });
      setFeedback({ type: 'success', text: res.message });
      await loadAll();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Không thể duyệt đề xuất.' });
    }
  };

  const handleRejectRec = async (recId) => {
    try {
      const res = await api.patch(`/forecast/recommendations/${recId}`, { status: 'rejected' });
      setFeedback({ type: 'success', text: res.message });
      await loadAll();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleReceivePO = async (poId) => {
    try {
      const res = await api.patch(`/purchase-orders/${poId}/status`, { status: 'received' });
      setFeedback({ type: 'success', text: res.message });
      await loadAll();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Không thể cập nhật phiếu nhập.' });
    }
  };

  // Ghép dữ liệu lịch sử (30 ngày gần nhất) + dự báo tương lai cho biểu đồ Recharts
  const chartData = React.useMemo(() => {
    if (!skuDetail) return [];
    const hist = (skuDetail.historicalSales || []).slice(-30).map((d) => ({
      date: d.date.slice(5),
      actual: d.actual,
      predicted: null,
      range: null
    }));
    const fore = (skuDetail.forecast || []).map((d) => ({
      date: d.date.slice(5),
      actual: null,
      predicted: d.predicted,
      range: [d.lowerBound, d.upperBound]
    }));
    return [...hist, ...fore];
  }, [skuDetail]);

  const latestRun = overview?.latestRun;
  const summary = overview?.summary || {};
  const pendingRecs = recommendations.filter((r) => r.status === 'pending');

  return (
    <div className="space-y-8 pb-12">
      {/* Tiêu đề trang */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <span className="font-label-caps text-label-caps uppercase text-secondary tracking-widest block">
            Artificial Intelligence Demand Forecasting
          </span>
          <h1 className="font-editorial-sans text-2xl lg:text-3xl font-semibold text-on-surface tracking-tight">
            AI Dự Báo Nhu Cầu &amp; Đề Xuất Nhập Hàng
          </h1>
          <p className="text-body-sm text-on-surface-variant mt-1">
            Kết hợp Exponential Smoothing &amp; Random Forest theo từng{' '}
            <TermTooltip
              label="SKU"
              tip="Mã định danh riêng cho từng biến thể sản phẩm (theo màu sắc và kích cỡ, ví dụ: áo khoác đen size M)."
            />
            , tự động tính{' '}
            <TermTooltip
              label="điểm tái nhập (ROP)"
              tip="Reorder Point: Ngưỡng tồn kho báo động. Khi hàng hiện có + hàng đang về chạm mức này, hệ thống sẽ đề xuất nhập thêm."
            />{' '}
            và{' '}
            <TermTooltip
              label="tồn kho an toàn"
              tip="Safety Stock: Lượng hàng dự phòng tối thiểu để tránh đứt hàng khi nhu cầu tăng đột biến hoặc nhà cung cấp giao trễ."
            />
            .
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={horizon}
            onChange={(e) => setHorizon(Number(e.target.value))}
            className="bg-surface-container text-body-sm px-3 py-2.5 rounded focus:outline-none cursor-pointer font-medium"
          >
            <option value={7}>Khung dự báo: 7 ngày</option>
            <option value={30}>Khung dự báo: 30 ngày</option>
            <option value={90}>Khung dự báo: 90 ngày</option>
          </select>

          <button
            onClick={handleRunForecast}
            disabled={runningAI}
            className="btn-atelier-primary disabled:opacity-60"
          >
            <span className="material-symbols-outlined text-[18px]">
              {runningAI ? 'progress_activity' : 'auto_awesome'}
            </span>
            <span>{runningAI ? 'Đang Huấn Luyện AI...' : 'Chạy AI Dự Báo'}</span>
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`p-4 rounded border text-body-sm flex items-center justify-between ${
            feedback.type === 'error'
              ? 'bg-error/10 border-error/30 text-error'
              : 'bg-emerald-500/10 border-emerald-600/30 text-emerald-900'
          }`}
        >
          <span>{feedback.text}</span>
          <button onClick={() => setFeedback(null)} className="text-xs underline ml-4">
            Đóng
          </button>
        </div>
      )}

      {/* Tổng quan KPI */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-surface-container-lowest p-5 rounded border border-surface-container space-y-1">
          <span className="text-[11px] font-label-caps uppercase text-secondary font-bold">
            SKU ĐÃ DỰ BÁO
          </span>
          <div className="font-headline-lg text-headline-lg font-bold">
            {summary.totalSkusForecasted || 0}
          </div>
          <span className="text-[12px] text-on-surface-variant">
            {latestRun ? `Engine: ${latestRun.engine === 'python_ml' ? 'Python ML' : 'Node JS'}` : 'Chưa chạy mô hình'}
          </span>
        </div>

        <div className="bg-surface-container-lowest p-5 rounded border border-surface-container space-y-1">
          <span className="text-[11px] font-label-caps uppercase text-secondary font-bold">
            TỔNG NHU CẦU ({horizon} NGÀY)
          </span>
          <div className="font-headline-lg text-headline-lg font-bold">
            {summary.totalPredictedDemand || 0} <span className="text-body-sm font-normal">sp</span>
          </div>
          <span className="text-[12px] text-on-surface-variant">
            Tổng sản phẩm dự kiến bán ra
          </span>
        </div>

        <div className="bg-surface-container-lowest p-5 rounded border border-surface-container space-y-1">
          <span className="text-[11px] font-label-caps uppercase text-error font-bold">
            CẢNH BÁO THIẾU HÀNG
          </span>
          <div className="font-headline-lg text-headline-lg font-bold text-error">
            {summary.criticalAlerts || 0} <span className="text-body-sm font-normal">SKU</span>
          </div>
          <span className="text-[12px] text-on-surface-variant">
            Mức ưu tiên Khẩn cấp / Cao
          </span>
        </div>

        <div className="bg-surface-container-lowest p-5 rounded border border-surface-container space-y-1">
          <span className="text-[11px] font-label-caps uppercase text-secondary font-bold">
            ĐỀ XUẤT NHẬP THÊM
          </span>
          <div className="font-headline-lg text-headline-lg font-bold">
            {summary.totalRecommendedUnits || 0} <span className="text-body-sm font-normal">sp</span>
          </div>
          <span className="text-[12px] text-on-surface-variant">
            {pendingRecs.length} đề xuất chờ duyệt
          </span>
        </div>
      </div>

      {/* Biểu đồ chính + Độ chính xác mô hình */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-surface-container-lowest p-6 rounded border border-surface-container space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-headline-sm text-headline-sm font-semibold text-on-surface">
                Biểu Đồ Doanh Số Thực Tế &amp; Dự Báo AI
              </h2>
              <p className="text-[12px] text-on-surface-variant">
                30 ngày bán thực tế gần nhất và đường dự báo {horizon} ngày tới kèm{' '}
                <TermTooltip
                  label="khoảng tin cậy 80%"
                  tip="Vùng dao động hợp lý của nhu cầu (xác suất ~80% lượng bán thực tế sẽ nằm trong dải màu mờ này)."
                />
                .
              </p>
            </div>
            <select
              value={selectedSku}
              onChange={(e) => setSelectedSku(e.target.value)}
              className="bg-surface-container text-body-sm px-3 py-2 rounded font-semibold focus:outline-none"
            >
              {(overview?.forecasts || []).map((f) => (
                <option key={f.sku} value={f.sku}>
                  {f.sku} — {f.product?.name || 'SKU'}
                </option>
              ))}
              {(!overview?.forecasts || overview.forecasts.length === 0) && (
                <option value="">Chưa có dữ liệu — Hãy bấm Chạy AI Dự Báo</option>
              )}
            </select>
          </div>

          {chartData.length > 0 ? (
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartData} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="range"
                    name="Khoảng tin cậy (80%)"
                    stroke="none"
                    fill="#d6c7b2"
                    fillOpacity={0.35}
                  />
                  <Line
                    type="monotone"
                    dataKey="actual"
                    name="Thực tế bán"
                    stroke="#111111"
                    strokeWidth={2}
                    dot={{ r: 2 }}
                    connectNulls={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="predicted"
                    name="Dự báo AI"
                    stroke="#725b38"
                    strokeWidth={2.5}
                    strokeDasharray="5 5"
                    dot={false}
                    connectNulls={false}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-72 flex flex-col items-center justify-center bg-surface-container-low rounded text-center p-6">
              <span className="material-symbols-outlined text-4xl text-secondary mb-2">query_stats</span>
              <p className="text-body-sm text-on-surface-variant">
                {loading
                  ? 'Đang tải dữ liệu dự báo...'
                  : 'Chưa có lần chạy AI nào. Nhấn "Chạy AI Dự Báo" ở góc trên bên phải để bắt đầu.'}
              </p>
            </div>
          )}
        </div>

        {/* Thẻ chi tiết SKU & độ chính xác */}
        <div className="bg-surface-container-lowest p-6 rounded border border-surface-container space-y-4">
          <h3 className="font-headline-sm text-headline-sm font-semibold text-on-surface">
            Chi Tiết SKU &amp; Sai Số Mô Hình
          </h3>

          {skuDetail ? (
            <div className="space-y-3 text-body-sm">
              <div className="p-3 bg-surface-container-low rounded">
                <div className="font-bold text-on-surface">{skuDetail.sku}</div>
                <div className="text-[12px] text-on-surface-variant">
                  {skuDetail.productName} ({skuDetail.variant?.colorName} / Size {skuDetail.variant?.size})
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 border border-surface-container rounded">
                  <span className="text-[11px] text-on-surface-variant block">Dự báo {horizon} ngày</span>
                  <strong className="text-lg">{skuDetail.predictedQuantity} sp</strong>
                </div>
                <div className="p-3 border border-surface-container rounded">
                  <span className="text-[11px] text-on-surface-variant block">
                    <TermTooltip
                      label="Tồn khả dụng"
                      tip="Số lượng hàng thực sự còn để bán ngay = Tồn kho vật lý trừ đi số lượng đang giữ chỗ cho các đơn hàng chờ."
                      align="right"
                    />
                  </span>
                  <strong className="text-lg">{skuDetail.variant?.availableStock ?? 0} sp</strong>
                </div>
                <div className="p-3 border border-surface-container rounded">
                  <span className="text-[11px] text-on-surface-variant block">
                    <TermTooltip
                      label="Điểm tái nhập (ROP)"
                      tip="Ngưỡng tồn kho cảnh báo: khi (Tồn khả dụng + Hàng đang về) giảm xuống dưới mức này, cần nhập thêm hàng."
                    />
                  </span>
                  <strong className="text-lg">{skuDetail.reorderPoint} sp</strong>
                </div>
                <div className="p-3 border border-surface-container rounded">
                  <span className="text-[11px] text-on-surface-variant block">
                    <TermTooltip
                      label="Đề xuất nhập"
                      tip="Số lượng AI gợi ý nhập thêm để đủ đáp ứng nhu cầu dự báo trong kỳ cộng với tồn kho an toàn."
                      align="right"
                    />
                  </span>
                  <strong className="text-lg text-secondary">{skuDetail.recommendedQuantity} sp</strong>
                </div>
              </div>

              <div className="pt-2 border-t border-surface-container space-y-1.5 text-[13px]">
                <div className="flex justify-between">
                  <span className="text-on-surface-variant">
                    <TermTooltip
                      label="Mô hình tối ưu:"
                      tip="Thuật toán được chọn tự động cho SKU này vì cho sai số thấp nhất khi kiểm thử (Exponential Smoothing hoặc Random Forest)."
                    />
                  </span>
                  <span className="font-semibold uppercase">{skuDetail.model}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-on-surface-variant">
                    <TermTooltip
                      label="Độ tin cậy:"
                      tip="Mức độ chắc chắn của dự báo (0–100%), càng cao nghĩa là dữ liệu bán hàng càng ổn định và sai số càng thấp."
                    />
                  </span>
                  <span className="font-semibold">{Math.round((skuDetail.confidence || 0) * 100)}%</span>
                </div>
                {skuDetail.metrics && (
                  <>
                    <div className="flex justify-between">
                      <span className="text-on-surface-variant">
                        <TermTooltip
                          label="MAE"
                          tip="Sai số tuyệt đối trung bình (sản phẩm/ngày): trung bình mỗi ngày AI dự báo lệch bao nhiêu sản phẩm. Càng nhỏ càng tốt."
                        />{' '}
                        /{' '}
                        <TermTooltip
                          label="RMSE"
                          tip="Căn bậc hai sai số bình phương trung bình: tương tự MAE nhưng phạt nặng các ngày lệch lớn bất thường. Càng nhỏ càng tốt."
                        />
                        :
                      </span>
                      <span className="font-semibold">
                        {skuDetail.metrics.mae} / {skuDetail.metrics.rmse}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-on-surface-variant">
                        <TermTooltip
                          label="MAPE"
                          tip="Tỷ lệ % sai số trung bình trên các ngày có bán được hàng. Càng nhỏ càng chính xác."
                        />{' '}
                        /{' '}
                        <TermTooltip
                          label="WAPE"
                          tip="Tổng sai số tuyệt đối chia cho tổng lượng bán thực tế (%). Hạn chế bị phồng số khi có những ngày bán ít. Càng nhỏ càng tốt."
                        />
                        :
                      </span>
                      <span className="font-semibold">
                        {skuDetail.metrics.mape}% / {skuDetail.metrics.wape}%
                      </span>
                    </div>
                  </>
                )}
              </div>
            </div>
          ) : (
            <p className="text-body-sm text-on-surface-variant">
              Chọn một SKU hoặc bấm Chạy AI Dự Báo để xem chỉ số chi tiết.
            </p>
          )}
        </div>
      </div>

      {/* Bảng đề xuất nhập hàng */}
      <div className="bg-surface-container-lowest p-6 rounded border border-surface-container space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-headline-sm text-headline-sm font-semibold text-on-surface">
              Bảng Đề Xuất Nhập Hàng Thông Minh
            </h2>
            <p className="text-[12px] text-on-surface-variant">
              Quản trị viên có thể điều chỉnh số lượng trước khi duyệt để tự động tạo Phiếu nhập hàng.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-body-sm">
            <thead>
              <tr className="border-b border-surface-container text-[11px] uppercase font-label-caps text-secondary">
                <th className="py-3 pr-4">SKU</th>
                <th className="py-3 pr-4">Sản phẩm</th>
                <th className="py-3 pr-4">Tồn khả dụng</th>
                <th className="py-3 pr-4">Dự báo 30 ngày</th>
                <th className="py-3 pr-4">Điểm tái nhập</th>
                <th className="py-3 pr-4">Đề xuất nhập</th>
                <th className="py-3 pr-4">Ưu tiên</th>
                <th className="py-3 pr-4">Trạng thái</th>
                <th className="py-3 text-right">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container">
              {recommendations.map((rec) => (
                <tr key={rec._id} className="hover:bg-surface-container-low/50">
                  <td className="py-3 pr-4 font-bold">{rec.sku}</td>
                  <td className="py-3 pr-4">
                    <div className="font-medium">{rec.productName}</div>
                    <div className="text-[11px] text-on-surface-variant">
                      {rec.colorName} • Size {rec.size}
                    </div>
                  </td>
                  <td className="py-3 pr-4">{rec.availableStock}</td>
                  <td className="py-3 pr-4">{rec.predicted30dDemand}</td>
                  <td className="py-3 pr-4">{rec.reorderPoint}</td>
                  <td className="py-3 pr-4">
                    {rec.status === 'pending' ? (
                      <input
                        type="number"
                        min={1}
                        value={editQtyMap[rec._id] ?? rec.recommendedQuantity}
                        onChange={(e) =>
                          setEditQtyMap((prev) => ({ ...prev, [rec._id]: e.target.value }))
                        }
                        className="w-20 px-2 py-1 bg-surface-container rounded border border-surface-container-high font-semibold"
                      />
                    ) : (
                      <span className="font-semibold">{rec.approvedQuantity ?? rec.recommendedQuantity}</span>
                    )}
                  </td>
                  <td className="py-3 pr-4">
                    <span
                      className={`px-2 py-0.5 rounded border text-[11px] font-semibold ${
                        PRIORITY_BADGE[rec.priority] || PRIORITY_BADGE.low
                      }`}
                    >
                      {PRIORITY_LABEL[rec.priority] || rec.priority}
                    </span>
                  </td>
                  <td className="py-3 pr-4">
                    <span className="text-[12px] font-medium">
                      {rec.status === 'pending' && 'Chờ duyệt'}
                      {rec.status === 'ordered' && `Đã tạo ${rec.purchaseOrder?.poNumber || 'PO'}`}
                      {rec.status === 'rejected' && 'Đã bỏ qua'}
                    </span>
                  </td>
                  <td className="py-3 text-right space-x-2 whitespace-nowrap">
                    {rec.status === 'pending' && (
                      <>
                        <button
                          onClick={() => handleApproveRec(rec)}
                          className="px-3 py-1.5 bg-primary text-on-primary rounded text-[12px] font-semibold hover:opacity-90"
                        >
                          Duyệt &amp; Nhập
                        </button>
                        <button
                          onClick={() => handleRejectRec(rec._id)}
                          className="px-2.5 py-1.5 bg-surface-container text-on-surface rounded text-[12px] hover:bg-surface-container-high"
                        >
                          Bỏ qua
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
              {recommendations.length === 0 && (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-on-surface-variant">
                    Chưa có đề xuất nhập hàng nào. Hãy nhấn &ldquo;Chạy AI Dự Báo&rdquo; để hệ thống phân tích tồn kho.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Phiếu nhập hàng + Lịch sử chạy dự báo */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-surface-container-lowest p-6 rounded border border-surface-container space-y-4">
          <h3 className="font-headline-sm text-headline-sm font-semibold text-on-surface">
            Phiếu Nhập Hàng (Purchase Orders)
          </h3>
          <div className="space-y-3">
            {purchaseOrders.slice(0, 6).map((po) => (
              <div
                key={po._id}
                className="p-3 bg-surface-container-low rounded flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-body-sm"
              >
                <div>
                  <div className="font-bold">
                    {po.poNumber} • {po.supplierName}
                  </div>
                  <div className="text-[12px] text-on-surface-variant">
                    {po.items?.map((i) => `${i.sku} (x${i.quantity})`).join(', ')} • Tổng:{' '}
                    {formatCurrency(po.totalCost)}
                  </div>
                  <div className="text-[11px] text-on-surface-variant">
                    Dự kiến nhận: {formatDate(po.expectedDeliveryDate)}
                  </div>
                </div>
                <div>
                  {po.status === 'received' ? (
                    <span className="px-2.5 py-1 rounded bg-emerald-500/15 text-emerald-900 text-[12px] font-semibold">
                      Đã nhập kho
                    </span>
                  ) : (
                    <button
                      onClick={() => handleReceivePO(po._id)}
                      className="px-3 py-1.5 bg-secondary text-on-secondary rounded text-[12px] font-semibold hover:opacity-90"
                    >
                      Xác nhận nhận hàng
                    </button>
                  )}
                </div>
              </div>
            ))}
            {purchaseOrders.length === 0 && (
              <p className="text-body-sm text-on-surface-variant">Chưa có phiếu nhập hàng nào.</p>
            )}
          </div>
        </div>

        <div className="bg-surface-container-lowest p-6 rounded border border-surface-container space-y-4">
          <h3 className="font-headline-sm text-headline-sm font-semibold text-on-surface">
            Lịch Sử Huấn Luyện &amp; Sai Số Mô Hình
          </h3>
          <div className="space-y-2.5 text-body-sm">
            {accuracyRuns.slice(0, 5).map((run) => (
              <div key={run._id} className="p-3 bg-surface-container-low rounded flex items-center justify-between">
                <div>
                  <div className="font-semibold">{run.modelName}</div>
                  <div className="text-[11px] text-on-surface-variant">
                    {formatDate(run.runDate)} • {run.skuCount} SKU
                  </div>
                </div>
                <div className="text-right text-[12px]">
                  <div className="font-semibold">
                    <TermTooltip
                      label="MAE"
                      tip="Sai số tuyệt đối trung bình (sản phẩm/ngày). Càng nhỏ càng chính xác."
                      align="right"
                    />
                    : {run.mae} |{' '}
                    <TermTooltip
                      label="RMSE"
                      tip="Sai số nhấn mạnh các ngày lệch lớn bất thường. Càng nhỏ càng ổn định."
                      align="right"
                    />
                    : {run.rmse}
                  </div>
                  <div className="text-on-surface-variant">
                    <TermTooltip
                      label="MAPE"
                      tip="Tỷ lệ % sai số trung bình trên các ngày có bán hàng."
                      align="right"
                    />
                    : {run.mape}% |{' '}
                    <TermTooltip
                      label="WAPE"
                      tip="Tổng sai số chia tổng lượng bán thực tế (%). Càng nhỏ càng tốt."
                      align="right"
                    />
                    : {run.wape}%
                  </div>
                </div>
              </div>
            ))}
            {accuracyRuns.length === 0 && (
              <p className="text-body-sm text-on-surface-variant">Chưa có lịch sử chạy mô hình.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminForecast;
