require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const { connectDB, checkDBStatus } = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

// Nhập các module route
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const cartRoutes = require('./routes/cartRoutes');
const orderRoutes = require('./routes/orderRoutes');
const inventoryRoutes = require('./routes/inventoryRoutes');
const couponRoutes = require('./routes/couponRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const bannerRoutes = require('./routes/bannerRoutes');
const returnRoutes = require('./routes/returnRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');
const storeSettingRoutes = require('./routes/storeSettingRoutes');
const forecastRoutes = require('./routes/forecastRoutes');
const purchaseOrderRoutes = require('./routes/purchaseOrderRoutes');
const paymentRoutes = require('./routes/paymentRoutes');

const app = express();

// Middleware cấu hình chung
const allowedOrigins = process.env.CLIENT_URL
  ? process.env.CLIENT_URL.split(',').map(u => u.trim())
  : ['http://localhost:5173', 'http://localhost:3000', 'http://127.0.0.1:5173'];

app.use(cors({
  origin: (origin, callback) => {
    // Cho phép yêu cầu không có origin (như ứng dụng di động, curl, postman)
    if (!origin) return callback(null, true);
    if (allowedOrigins.indexOf(origin) !== -1 || allowedOrigins.includes('*')) {
      return callback(null, true);
    }
    // Cho phép mọi cổng localhost ở môi trường không phải production để linh hoạt khi phát triển
    if (process.env.NODE_ENV !== 'production' &&
      (/^http:\/\/localhost:\d+$/.test(origin) || /^http:\/\/127\.0\.0\.1:\d+$/.test(origin))) {
      return callback(null, true);
    }
    return callback(new Error('Không được phép truy cập bởi chính sách CORS.'));
  },
  credentials: true
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Endpoint kiểm tra trạng thái hệ thống
app.get('/api/health', (req, res) => {
  const dbStatus = checkDBStatus();
  res.json({
    status: 'online',
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime()),
    database: {
      connected: dbStatus.connected,
      state: dbStatus.readyState === 1 ? 'connected' : (dbStatus.readyState === 2 ? 'connecting' : 'disconnected')
    },
    service: 'Atelier Haute Couture Fashion Platform API'
  });
});

// Định tuyến API
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/coupons', couponRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/banners', bannerRoutes);
app.use('/api/returns', returnRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/settings', storeSettingRoutes);
app.use('/api/forecast', forecastRoutes);
app.use('/api/purchase-orders', purchaseOrderRoutes);
app.use('/api/payments', paymentRoutes);

// Xử lý 404 cho các route API không tồn tại
app.use('/api/*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `API endpoint '${req.originalUrl}' không tồn tại trên hệ thống.`
  });
});

// Xử lý lỗi tập trung
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// Kết nối tới MongoDB
connectDB();

const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`\n======================================================`);
  console.log(`✨ ATELIER FASHION API SERVER ĐANG CHẠY TẠI PORT ${PORT}`);
  console.log(`🌐 Base URL: http://localhost:${PORT}`);
  console.log(`🩺 Health check: http://localhost:${PORT}/api/health`);
  console.log(`======================================================\n`);
});

// Xử lý các Promise bị từ chối chưa được bắt
process.on('unhandledRejection', (err) => {
  console.error(`Unhandled Rejection: ${err.message}`);
});

module.exports = app;
