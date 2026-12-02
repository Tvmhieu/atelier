/**
 * Dự báo dự phòng bằng Exponential Smoothing viết bằng JS khi Python service chưa bật.
 */
function runNodeFallbackForecast(skuInput, horizonDays = 30) {
  const days = 120;
  const now = new Date();
  const dailyMap = new Map();
  for (const h of skuInput.salesHistory || []) {
    dailyMap.set(h.date, (dailyMap.get(h.date) || 0) + Number(h.quantity || 0));
  }

  const series = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 86400000);
    const key = d.toISOString().slice(0, 10);
    series.push(dailyMap.get(key) || 0);
  }

  const testSize = 14;
  const train = series.slice(0, series.length - testSize);
  const test = series.slice(series.length - testSize);

  const alpha = 0.3;
  let level = train[0] || 0;
  for (let i = 1; i < train.length; i++) {
    level = alpha * train[i] + (1 - alpha) * level;
  }

  // Đánh giá trên tập test
  let absErrSum = 0;
  let sqErrSum = 0;
  let mapeSum = 0;
  let mapeCount = 0;
  let actualSum = 0;
  for (const act of test) {
    const err = Math.abs(act - level);
    absErrSum += err;
    sqErrSum += err * err;
    actualSum += act;
    if (act > 0) {
      mapeSum += err / act;
      mapeCount++;
    }
  }

  const mae = Number((absErrSum / test.length).toFixed(3));
  const rmse = Number(Math.sqrt(sqErrSum / test.length).toFixed(3));
  const mape = mapeCount > 0 ? Number(Math.min(100, (mapeSum / mapeCount) * 100).toFixed(2)) : 0;
  const wape = actualSum > 0 ? Number(Math.min(100, (absErrSum / actualSum) * 100).toFixed(2)) : 0;

  // Cập nhật level trên toàn bộ chuỗi
  let fullLevel = series[0] || 0;
  for (let i = 1; i < series.length; i++) {
    fullLevel = alpha * series[i] + (1 - alpha) * fullLevel;
  }
  const avgDaily = Number(Math.max(0, fullLevel).toFixed(2));
  const stdErr = Math.max(0.25, rmse);

  const dailySeries = [];
  for (let i = 1; i <= horizonDays; i++) {
    const d = new Date(now.getTime() + i * 86400000).toISOString().slice(0, 10);
    const margin = 1.28 * stdErr;
    dailySeries.push({
      date: d,
      predicted: avgDaily,
      lowerBound: Number(Math.max(0, avgDaily - margin).toFixed(2)),
      upperBound: Number((avgDaily + margin).toFixed(2))
    });
  }

  const predictedTotal = Math.round(avgDaily * horizonDays);
  const totalMargin = Math.round(1.28 * stdErr * Math.sqrt(horizonDays));
  const leadTime = Number(skuInput.leadTimeDays || 7);
  const availableStock = Number(skuInput.availableStock || 0);
  const incomingStock = Number(skuInput.incomingStock || 0);

  const safetyStock = Math.max(2, Math.ceil(1.65 * stdErr * Math.sqrt(Math.max(1, leadTime))));
  const reorderPoint = Math.ceil(avgDaily * leadTime + safetyStock);
  const demand30d = horizonDays === 30 ? predictedTotal : Math.round(avgDaily * 30);
  const recommendedQuantity = Math.max(0, Math.ceil(demand30d + safetyStock - availableStock - incomingStock));

  let priority = 'low';
  let reason = 'Tồn kho hiện tại đáp ứng đủ nhu cầu dự báo.';
  if (availableStock <= 0) {
    priority = 'critical';
    reason = 'SKU đã hết hàng khả dụng, cần nhập khẩn cấp.';
  } else if (availableStock <= safetyStock) {
    priority = 'high';
    reason = `Tồn khả dụng (${availableStock}) dưới mức an toàn (${safetyStock}).`;
  } else if (availableStock <= reorderPoint) {
    priority = 'high';
    reason = `Tồn khả dụng (${availableStock}) chạm điểm tái nhập (${reorderPoint}).`;
  } else if (recommendedQuantity > 0) {
    priority = 'medium';
    reason = `Dự báo 30 ngày cần ${demand30d} sản phẩm, đề xuất bổ sung thêm.`;
  }

  return {
    sku: skuInput.sku,
    model: 'exponential_smoothing',
    horizonDays,
    predictedQuantity: predictedTotal,
    averageDailyDemand: avgDaily,
    lowerBound: Math.max(0, predictedTotal - totalMargin),
    upperBound: predictedTotal + totalMargin,
    confidence: Number(Math.max(0.55, Math.min(0.95, 1 - wape / 150)).toFixed(2)),
    metrics: { mae, rmse, mape, wape },
    dailySeries,
    inventory: {
      safetyStock,
      reorderPoint,
      recommendedQuantity,
      priority,
      reason
    }
  };
}

module.exports = { runNodeFallbackForecast };
