const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const Return = require('../models/Return');

function getPeriodStartDate(period) {
  const now = new Date();
  switch (period) {
    case 'day':
      return new Date(now.getFullYear(), now.getMonth(), now.getDate());
    case 'week':
      return new Date(now.getTime() - 7 * 86400000);
    case 'month':
      return new Date(now.getTime() - 30 * 86400000);
    case 'quarter':
      return new Date(now.getTime() - 90 * 86400000);
    case 'year':
      return new Date(now.getTime() - 365 * 86400000);
    default:
      return null;
  }
}

// @desc    [Admin] Lấy dữ liệu tổng quan cho trang Dashboard & Báo cáo lợi nhuận
// @route   GET /api/dashboard/stats — Lấy dữ liệu thống kê tổng quan
// @access  Nội bộ / Nhân viên
const getDashboardStats = async (req, res, next) => {
  try {
    const { period = 'month', category } = req.query;
    const fromDate = getPeriodStartDate(period);

    const orderMatch = fromDate ? { createdAt: { $gte: fromDate } } : {};
    const validOrderMatch = { ...orderMatch, orderStatus: { $ne: 'cancelled' } };

    // Lấy toàn bộ sản phẩm để tra cứu giá vốn (costPrice) & danh mục
    const productQuery = { isActive: true };
    if (category) productQuery.category = category;
    const products = await Product.find(productQuery).populate('category', 'name').lean();

    const skuCostMap = new Map();
    const productCatMap = new Map();
    for (const p of products) {
      productCatMap.set(String(p._id), p.category?.name || 'Khác');
      for (const v of p.variants) {
        skuCostMap.set(v.sku.toUpperCase(), {
          costPrice: v.costPrice || Math.round(v.price * 0.55),
          price: v.price,
          productName: p.name,
          colorName: v.colorName,
          size: v.size,
          stock: v.stock,
          reservedStock: v.reservedStock || 0
        });
      }
    }

    const orders = await Order.find(validOrderMatch).lean();
    let totalRevenue = 0;

    // Tính tăng trưởng doanh thu thực tế so với kỳ liền trước
    let revenueGrowth = '0.0%';
    if (fromDate) {
      const periodMs = Date.now() - fromDate.getTime();
      const prevFrom = new Date(fromDate.getTime() - periodMs);
      const prevAgg = await Order.aggregate([
        { $match: { createdAt: { $gte: prevFrom, $lt: fromDate }, orderStatus: { $ne: 'cancelled' } } },
        { $group: { _id: null, rev: { $sum: '$totalAmount' } } }
      ]);
      const prevRev = prevAgg[0]?.rev || 0;
      const curRevSum = orders.reduce((s, o) => s + (o.totalAmount || 0), 0);
      if (prevRev > 0) {
        const pct = (((curRevSum - prevRev) / prevRev) * 100).toFixed(1);
        revenueGrowth = `${Number(pct) >= 0 ? '+' : ''}${pct}%`;
      } else if (curRevSum > 0) {
        revenueGrowth = '+100.0%';
      }
    }
    let totalCostOfGoods = 0;
    const catRevenueMap = new Map();
    const skuSalesMap = new Map();

    for (const order of orders) {
      totalRevenue += order.totalAmount || 0;
      for (const item of order.items || []) {
        const sku = String(item.sku || '').toUpperCase();
        const meta = skuCostMap.get(sku);
        const qty = item.quantity || 0;
        const rev = item.subtotal || (item.unitPrice * qty) || 0;
        const unitCost = meta ? meta.costPrice : Math.round((item.unitPrice || 0) * 0.55);
        const cogs = unitCost * qty;
        totalCostOfGoods += cogs;

        const catName = productCatMap.get(String(item.product)) || 'Khác';
        catRevenueMap.set(catName, (catRevenueMap.get(catName) || 0) + rev);

        if (!skuSalesMap.has(sku)) {
          skuSalesMap.set(sku, {
            sku,
            productName: item.name || meta?.productName || sku,
            colorName: item.colorName || meta?.colorName || '',
            size: item.size || meta?.size || '',
            quantitySold: 0,
            revenue: 0,
            cost: 0,
            grossProfit: 0
          });
        }
        const entry = skuSalesMap.get(sku);
        entry.quantitySold += qty;
        entry.revenue += rev;
        entry.cost += cogs;
        entry.grossProfit = entry.revenue - entry.cost;
      }
    }

    const grossProfit = totalRevenue - totalCostOfGoods;
    const profitMargin = totalRevenue > 0 ? Number(((grossProfit / totalRevenue) * 100).toFixed(1)) : 0;

    // Đếm số lượng đơn hàng theo từng trạng thái
    const [pendingOrdersCount, packagingOrdersCount, shippingOrdersCount, completedOrdersCount, cancelledOrdersCount, totalOrders] =
      await Promise.all([
        Order.countDocuments({ ...orderMatch, orderStatus: 'pending' }),
        Order.countDocuments({ ...orderMatch, orderStatus: 'packaging' }),
        Order.countDocuments({ ...orderMatch, orderStatus: 'shipping' }),
        Order.countDocuments({ ...orderMatch, orderStatus: 'completed' }),
        Order.countDocuments({ ...orderMatch, orderStatus: 'cancelled' }),
        Order.countDocuments(orderMatch)
      ]);

    const actionRequiredOrders = pendingOrdersCount + packagingOrdersCount + shippingOrdersCount;
    const validOrdersCount = Math.max(1, totalOrders - cancelledOrdersCount);
    const averageOrderValue = orders.length > 0 ? Math.round(totalRevenue / orders.length) : 0;
    const cancelRate = totalOrders > 0 ? ((cancelledOrdersCount / totalOrders) * 100).toFixed(1) : '0.0';

    // Chỉ số tồn kho
    let totalStock = 0;
    let totalInventoryValue = 0;
    let lowStockCount = 0;
    let outOfStockCount = 0;
    let slowMovingCount = 0;
    const slowMovingList = [];

    products.forEach(p => {
      p.variants.forEach(v => {
        totalStock += v.stock;
        totalInventoryValue += v.stock * (v.costPrice || Math.round(v.price * 0.55));
        const available = Math.max(0, v.stock - (v.reservedStock || 0));
        const soldInPeriod = skuSalesMap.get(v.sku.toUpperCase())?.quantitySold || 0;

        if (available === 0) outOfStockCount++;
        else if (available <= (v.reorderPoint || 5)) lowStockCount++;

        if (available >= 20 && soldInPeriod <= 2) {
          slowMovingCount++;
          slowMovingList.push({
            sku: v.sku,
            productName: p.name,
            availableStock: available,
            soldInPeriod,
            tiedUpCapital: available * (v.costPrice || Math.round(v.price * 0.55))
          });
        }
      });
    });

    const inventoryTurnover = totalInventoryValue > 0
      ? Number((totalCostOfGoods / totalInventoryValue).toFixed(2))
      : 0;

    // Khách hàng & Yêu cầu đổi trả
    const totalCustomers = await User.countDocuments({ role: 'customer' });
    const returnMatch = fromDate ? { createdAt: { $gte: fromDate } } : {};
    const totalReturns = await Return.countDocuments(returnMatch);
    const returnRate = validOrdersCount > 0 ? ((totalReturns / validOrdersCount) * 100).toFixed(1) : '0.0';

    // Đơn hàng gần đây & Sản phẩm bán chạy nhất
    const recentOrders = await Order.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('orderNumber customerInfo paymentMethod totalAmount orderStatus createdAt');

    const topProducts = await Product.find({ isActive: true })
      .sort({ totalSold: -1 })
      .limit(5)
      .select('name slug price originalPrice images totalSold');

    // Category Revenue Mix từ dữ liệu thật
    const palette = ['#000000', '#725b38', '#747878', '#c4c7c7', '#4a5568'];
    const totalCatRev = Array.from(catRevenueMap.values()).reduce((s, v) => s + v, 0);
    const categoryBreakdown = Array.from(catRevenueMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, rev], idx) => ({
        name,
        revenue: rev,
        percentage: totalCatRev > 0 ? Math.round((rev / totalCatRev) * 100) : 0,
        color: palette[idx % palette.length]
      }));

    // Phân tích lợi nhuận theo từng SKU
    const skuProfits = Array.from(skuSalesMap.values()).map(s => ({
      ...s,
      margin: s.revenue > 0 ? Number(((s.grossProfit / s.revenue) * 100).toFixed(1)) : 0
    }));
    const topProfitableSkus = [...skuProfits].sort((a, b) => b.grossProfit - a.grossProfit).slice(0, 8);
    const lowMarginSkus = [...skuProfits].filter(s => s.quantitySold > 0).sort((a, b) => a.margin - b.margin).slice(0, 5);

    res.json({
      success: true,
      period,
      stats: {
        totalRevenue,
        grossProfit,
        profitMargin,
        averageOrderValue,
        inventoryTurnover,
        revenueGrowth,
        actionRequiredOrders,
        orderBreakdown: {
          pending: pendingOrdersCount,
          packaging: packagingOrdersCount,
          shipping: shippingOrdersCount,
          completed: completedOrdersCount,
          cancelled: cancelledOrdersCount,
          total: totalOrders
        },
        inventory: {
          totalStock,
          totalInventoryValue,
          lowStockSKUs: lowStockCount,
          outOfStockSKUs: outOfStockCount,
          slowMovingSKUs: slowMovingCount
        },
        returnRate: `${returnRate}%`,
        cancelRate: `${cancelRate}%`,
        totalCustomers,
        categoryBreakdown,
        topProfitableSkus,
        lowMarginSkus,
        slowMovingList: slowMovingList.slice(0, 6)
      },
      recentOrders,
      topProducts
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats
};
