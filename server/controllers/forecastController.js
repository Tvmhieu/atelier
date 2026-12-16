const Product = require('../models/Product');
const Order = require('../models/Order');
const PurchaseOrder = require('../models/PurchaseOrder');
const DemandForecast = require('../models/DemandForecast');
const ReplenishmentRecommendation = require('../models/ReplenishmentRecommendation');
const ForecastRun = require('../models/ForecastRun');
const { generatePoNumber } = require('../utils/poHelper');
const { runNodeFallbackForecast } = require('../utils/forecastFallback');

const FORECAST_SERVICE_URL = process.env.FORECAST_SERVICE_URL || 'http://127.0.0.1:8000';

/**
 * Xây dựng chuỗi doanh số theo ngày (120 ngày gần nhất) cho tất cả SKU từ Order.
 */
async function buildSkuSalesHistory(days = 120) {
  const fromDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  const orders = await Order.aggregate([
    {
      $match: {
        createdAt: { $gte: fromDate },
        orderStatus: { $ne: 'cancelled' }
      }
    },
    { $unwind: '$items' },
    {
      $group: {
        _id: {
          sku: { $toUpper: '$items.sku' },
          date: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }
        },
        quantity: { $sum: '$items.quantity' }
      }
    },
    { $sort: { '_id.date': 1 } }
  ]);

  const historyMap = new Map();
  for (const row of orders) {
    const sku = row._id.sku;
    if (!historyMap.has(sku)) historyMap.set(sku, []);
    historyMap.get(sku).push({ date: row._id.date, quantity: row.quantity });
  }
  return historyMap;
}

/**
 * Tính lượng hàng đang về từ các PurchaseOrder đang ở trạng thái pending hoặc ordered.
 */
async function buildIncomingStockMap() {
  const pos = await PurchaseOrder.find({ status: { $in: ['pending', 'ordered'] } }).lean();
  const incomingMap = new Map();
  for (const po of pos) {
    for (const item of po.items) {
      const sku = String(item.sku).toUpperCase();
      incomingMap.set(sku, (incomingMap.get(sku) || 0) + (item.quantity || 0));
    }
  }
  return incomingMap;
}

// @desc    [Admin] Chạy mô hình AI dự báo nhu cầu cho toàn bộ SKU
// @route   POST /api/forecast/run — Chạy mô hình AI dự báo nhu cầu
// @access  Nội bộ / Nhân viên
const runForecast = async (req, res, next) => {
  try {
    const horizonDays = [7, 30, 90].includes(Number(req.body?.horizonDays))
      ? Number(req.body.horizonDays)
      : 30;

    const products = await Product.find({ isActive: true });
    const historyMap = await buildSkuSalesHistory(120);
    const incomingMap = await buildIncomingStockMap();

    const skuInputs = [];
    const skuMetaMap = new Map();

    for (const product of products) {
      for (const variant of product.variants) {
        const sku = String(variant.sku).toUpperCase();
        const availableStock = Math.max(0, variant.stock - (variant.reservedStock || 0));
        const incomingStock = incomingMap.get(sku) || 0;

        skuInputs.push({
          sku,
          availableStock,
          incomingStock,
          leadTimeDays: variant.leadTimeDays || 7,
          salesHistory: historyMap.get(sku) || []
        });

        skuMetaMap.set(sku, { product, variant, availableStock, incomingStock });
      }
    }

    if (skuInputs.length === 0) {
      return res.status(400).json({ success: false, message: 'Không có SKU nào đang hoạt động để dự báo.' });
    }

    let engine = 'python_ml';
    let forecastResults = [];
    let summaryMetrics = { mae: 0, rmse: 0, mape: 0, wape: 0 };

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000);
      const response = await fetch(`${FORECAST_SERVICE_URL}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ horizonDays, skus: skuInputs }),
        signal: controller.signal
      });
      clearTimeout(timeout);

      if (!response.ok) {
        throw new Error(`Forecast service returned HTTP ${response.status}`);
      }
      const data = await response.json();
      forecastResults = data.results || [];
      summaryMetrics = data.summaryMetrics || summaryMetrics;
    } catch (pyErr) {
      console.warn('⚠️ [Forecast] Python service chưa khả dụng, chuyển sang Node.js Exponential Smoothing:', pyErr.message);
      engine = 'node_fallback';
      forecastResults = skuInputs.map(input => runNodeFallbackForecast(input, horizonDays));
      const n = forecastResults.length;
      summaryMetrics = {
        mae: Number((forecastResults.reduce((s, r) => s + r.metrics.mae, 0) / n).toFixed(3)),
        rmse: Number((forecastResults.reduce((s, r) => s + r.metrics.rmse, 0) / n).toFixed(3)),
        mape: Number((forecastResults.reduce((s, r) => s + r.metrics.mape, 0) / n).toFixed(2)),
        wape: Number((forecastResults.reduce((s, r) => s + r.metrics.wape, 0) / n).toFixed(2))
      };
    }

    const now = new Date();
    const runRecord = await ForecastRun.create({
      modelName: engine === 'python_ml' ? 'AutoML (Exponential Smoothing vs Random Forest)' : 'Exponential Smoothing (JS)',
      engine,
      runDate: now,
      trainingPeriod: {
        from: new Date(now.getTime() - 120 * 86400000),
        to: now
      },
      skuCount: forecastResults.length,
      mae: summaryMetrics.mae,
      rmse: summaryMetrics.rmse,
      mape: summaryMetrics.mape,
      wape: summaryMetrics.wape,
      status: 'completed',
      note: `Dự báo ${horizonDays} ngày cho ${forecastResults.length} SKU`
    });

    // Lưu kết quả dự báo & cập nhật đề xuất nhập hàng
    await DemandForecast.deleteMany({ horizonDays });
    await ReplenishmentRecommendation.deleteMany({ status: 'pending' });

    const forecastDocs = [];
    const recommendationDocs = [];

    for (const r of forecastResults) {
      const meta = skuMetaMap.get(r.sku);
      if (!meta) continue;

      forecastDocs.push({
        sku: r.sku,
        product: meta.product._id,
        forecastDate: now,
        horizonDays,
        predictedQuantity: r.predictedQuantity,
        averageDailyDemand: r.averageDailyDemand,
        lowerBound: r.lowerBound,
        upperBound: r.upperBound,
        dailySeries: r.dailySeries || [],
        model: r.model,
        confidence: r.confidence,
        metrics: r.metrics,
        runId: runRecord._id
      });

      // Cập nhật lại các ngưỡng an toàn cho variant trong Product
      meta.variant.safetyStock = r.inventory.safetyStock;
      meta.variant.reorderPoint = r.inventory.reorderPoint;
      meta.variant.reorderQuantity = r.inventory.recommendedQuantity;

      if (r.inventory.recommendedQuantity > 0 || r.inventory.priority === 'critical' || r.inventory.priority === 'high') {
        recommendationDocs.push({
          sku: r.sku,
          product: meta.product._id,
          productName: meta.product.name,
          colorName: meta.variant.colorName,
          size: meta.variant.size,
          currentStock: meta.variant.stock,
          reservedStock: meta.variant.reservedStock || 0,
          availableStock: meta.availableStock,
          incomingStock: meta.incomingStock,
          predicted30dDemand: horizonDays === 30 ? r.predictedQuantity : Math.round(r.averageDailyDemand * 30),
          safetyStock: r.inventory.safetyStock,
          reorderPoint: r.inventory.reorderPoint,
          recommendedQuantity: r.inventory.recommendedQuantity,
          priority: r.inventory.priority,
          reason: r.inventory.reason,
          status: 'pending',
          runId: runRecord._id
        });
      }
    }

    await Promise.all([
      ...Array.from(new Set(Array.from(skuMetaMap.values()).map(m => m.product))).map(p => p.save()),
      forecastDocs.length ? DemandForecast.insertMany(forecastDocs) : Promise.resolve(),
      recommendationDocs.length ? ReplenishmentRecommendation.insertMany(recommendationDocs) : Promise.resolve()
    ]);

    res.json({
      success: true,
      message: `Đã chạy dự báo ${horizonDays} ngày thành công cho ${forecastResults.length} SKU (${engine === 'python_ml' ? 'Python ML' : 'Node.js Fallback'}).`,
      run: runRecord,
      recommendationsCreated: recommendationDocs.length
    });
  } catch (error) {
    next(error);
  }
};

// @desc    [Admin] Tổng quan AI Demand Forecast
// @route   GET /api/forecast/overview — Tổng quan dự báo nhu cầu AI
// @access  Nội bộ / Nhân viên
const getForecastOverview = async (req, res, next) => {
  try {
    const horizonDays = Number(req.query.horizon || 30);
    const [latestRun, forecasts, pendingRecs] = await Promise.all([
      ForecastRun.findOne({ status: 'completed' }).sort({ createdAt: -1 }).lean(),
      DemandForecast.find({ horizonDays })
        .populate('product', 'name slug price images')
        .sort({ predictedQuantity: -1 })
        .lean(),
      ReplenishmentRecommendation.find({ status: 'pending' })
        .sort({ priority: 1, recommendedQuantity: -1 })
        .lean()
    ]);

    const criticalCount = pendingRecs.filter(r => r.priority === 'critical' || r.priority === 'high').length;
    const totalRecommendedUnits = pendingRecs.reduce((sum, r) => sum + (r.recommendedQuantity || 0), 0);
    const totalPredictedDemand = forecasts.reduce((sum, f) => sum + (f.predictedQuantity || 0), 0);

    res.json({
      success: true,
      horizonDays,
      latestRun,
      summary: {
        totalSkusForecasted: forecasts.length,
        totalPredictedDemand,
        pendingRecommendations: pendingRecs.length,
        criticalAlerts: criticalCount,
        totalRecommendedUnits
      },
      forecasts,
      alerts: pendingRecs.filter(r => r.priority === 'critical' || r.priority === 'high').slice(0, 10)
    });
  } catch (error) {
    next(error);
  }
};

// @desc    [Admin] Chi tiết lịch sử bán & đường dự báo theo 1 SKU
// @route   GET /api/forecast/sku/:sku — Chi tiết lịch sử bán và dự báo theo SKU
// @access  Nội bộ / Nhân viên
const getSkuForecast = async (req, res, next) => {
  try {
    const sku = String(req.params.sku).toUpperCase();
    const horizonDays = Number(req.query.horizon || 30);

    const product = await Product.findOne({ 'variants.sku': sku }).lean();
    if (!product) {
      return res.status(404).json({ success: false, message: `Không tìm thấy SKU ${sku}` });
    }
    const variant = product.variants.find(v => v.sku.toUpperCase() === sku);

    const historyMap = await buildSkuSalesHistory(90);
    const rawHist = historyMap.get(sku) || [];
    const histDict = new Map(rawHist.map(h => [h.date, h.quantity]));

    const historicalSales = [];
    const now = Date.now();
    for (let i = 89; i >= 0; i--) {
      const dateStr = new Date(now - i * 86400000).toISOString().slice(0, 10);
      historicalSales.push({ date: dateStr, actual: histDict.get(dateStr) || 0 });
    }

    const forecast = await DemandForecast.findOne({ sku, horizonDays }).sort({ createdAt: -1 }).lean();
    const recommendation = await ReplenishmentRecommendation.findOne({ sku }).sort({ createdAt: -1 }).lean();

    res.json({
      success: true,
      sku,
      productName: product.name,
      variant: {
        colorName: variant.colorName,
        size: variant.size,
        stock: variant.stock,
        reservedStock: variant.reservedStock || 0,
        availableStock: Math.max(0, variant.stock - (variant.reservedStock || 0)),
        safetyStock: variant.safetyStock || 5,
        reorderPoint: variant.reorderPoint || 10,
        leadTimeDays: variant.leadTimeDays || 7,
        costPrice: variant.costPrice || 0,
        price: variant.price
      },
      historicalSales,
      forecast: forecast ? forecast.dailySeries : [],
      predictedQuantity: forecast ? forecast.predictedQuantity : 0,
      averageDailyDemand: forecast ? forecast.averageDailyDemand : 0,
      model: forecast ? forecast.model : 'chưa_chạy',
      confidence: forecast ? forecast.confidence : 0,
      metrics: forecast ? forecast.metrics : null,
      recommendedQuantity: recommendation ? recommendation.recommendedQuantity : 0,
      reorderPoint: variant.reorderPoint || 10
    });
  } catch (error) {
    next(error);
  }
};

// @desc    [Admin] Danh sách đề xuất nhập hàng
// @route   GET /api/forecast/recommendations — Danh sách đề xuất nhập hàng
// @access  Nội bộ / Nhân viên
const getRecommendations = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = status ? { status } : {};
    const recommendations = await ReplenishmentRecommendation.find(filter)
      .populate('purchaseOrder', 'poNumber status expectedDeliveryDate')
      .sort({ createdAt: -1 })
      .lean();

    const priorityRank = { critical: 0, high: 1, medium: 2, low: 3 };
    recommendations.sort((a, b) => (priorityRank[a.priority] ?? 4) - (priorityRank[b.priority] ?? 4));

    res.json({ success: true, recommendations });
  } catch (error) {
    next(error);
  }
};

// @desc    [Admin] Duyệt / từ chối / điều chỉnh số lượng đề xuất nhập hàng
// @route   PATCH /api/forecast/recommendations/:id — Duyệt hoặc từ chối đề xuất nhập hàng
// @access  Nội bộ / Nhân viên
const updateRecommendationStatus = async (req, res, next) => {
  try {
    const { status, approvedQuantity, supplierName, expectedDays } = req.body;
    const rec = await ReplenishmentRecommendation.findById(req.params.id);
    if (!rec) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy đề xuất nhập hàng.' });
    }

    if (status === 'rejected') {
      rec.status = 'rejected';
      await rec.save();
      return res.json({ success: true, message: 'Đã bỏ qua đề xuất nhập hàng.', recommendation: rec });
    }

    const finalQty = Number(approvedQuantity ?? rec.recommendedQuantity);
    if (finalQty <= 0) {
      return res.status(400).json({ success: false, message: 'Số lượng nhập phải lớn hơn 0.' });
    }

    const product = await Product.findById(rec.product);
    const variant = product?.variants.find(v => v.sku.toUpperCase() === rec.sku.toUpperCase());
    const unitCost = variant?.costPrice || Math.round((variant?.price || 1000000) * 0.55);

    const poNumber = await generatePoNumber();
    const leadDays = Number(expectedDays || variant?.leadTimeDays || 7);

    const po = await PurchaseOrder.create({
      poNumber,
      supplierName: supplierName || 'Xưởng May Đối Tác Atelier',
      items: [{
        product: rec.product,
        sku: rec.sku,
        productName: rec.productName,
        colorName: rec.colorName,
        size: rec.size,
        quantity: finalQty,
        unitCost,
        subtotal: unitCost * finalQty
      }],
      totalCost: unitCost * finalQty,
      expectedDeliveryDate: new Date(Date.now() + leadDays * 86400000),
      status: 'ordered',
      sourceRecommendation: rec._id,
      note: `Tạo tự động từ đề xuất AI (${rec.sku})`,
      createdBy: req.user?.name || 'Atelier Admin'
    });

    rec.status = 'ordered';
    rec.approvedQuantity = finalQty;
    rec.purchaseOrder = po._id;
    await rec.save();

    res.json({
      success: true,
      message: `Đã duyệt đề xuất và tạo phiếu nhập ${poNumber} (${finalQty} sản phẩm).`,
      recommendation: rec,
      purchaseOrder: po
    });
  } catch (error) {
    next(error);
  }
};

// @desc    [Admin] Lịch sử độ chính xác các lần chạy AI
// @route   GET /api/forecast/accuracy — Lịch sử độ chính xác các lần chạy AI
// @access  Nội bộ / Nhân viên
const getForecastAccuracy = async (req, res, next) => {
  try {
    const runs = await ForecastRun.find().sort({ createdAt: -1 }).limit(15).lean();
    res.json({ success: true, runs });
  } catch (error) {
    next(error);
  }
};

// @desc    [Admin] Cảnh báo SKU có nguy cơ hết hàng
// @route   GET /api/forecast/alerts — Cảnh báo SKU có nguy cơ hết hàng
// @access  Nội bộ / Nhân viên
const getForecastAlerts = async (req, res, next) => {
  try {
    const alerts = await ReplenishmentRecommendation.find({
      status: 'pending',
      priority: { $in: ['critical', 'high'] }
    })
      .sort({ priority: 1, availableStock: 1 })
      .lean();
    res.json({ success: true, alerts });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  runForecast,
  getForecastOverview,
  getSkuForecast,
  getRecommendations,
  updateRecommendationStatus,
  getForecastAccuracy,
  getForecastAlerts
};
