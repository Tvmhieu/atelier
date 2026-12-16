const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);
const mongoose = require('mongoose');

let isConnected = false;

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.warn('\n⚠️ [Database] MONGODB_URI chưa được cấu hình trong file .env');
    console.warn('ℹ️ [Database] Server vẫn khởi động để phục vụ kiểm tra code. Vui lòng cấu hình MongoDB Atlas URI trong file .env để kết nối database thực tế.\n');
    return false;
  }

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });

    isConnected = true;
    console.log(`\n✅ [MongoDB] Kết nối thành công tới máy chủ: ${conn.connection.host} (Database: ${conn.connection.name})\n`);
    return true;
  } catch (error) {
    isConnected = false;
    console.error(`\n❌ [MongoDB] Lỗi kết nối database: ${error.message}`);
    console.warn('ℹ️ [MongoDB] Hãy kiểm tra lại connection string MONGODB_URI và IP whitelist trên MongoDB Atlas.\n');
    return false;
  }
};

mongoose.connection.on('disconnected', () => {
  if (isConnected) {
    console.warn('⚠️ [MongoDB] Bị mất kết nối database.');
    isConnected = false;
  }
});

mongoose.connection.on('reconnected', () => {
  console.log('✅ [MongoDB] Đã kết nối lại database thành công.');
  isConnected = true;
});

const checkDBStatus = () => {
  return {
    connected: isConnected && mongoose.connection.readyState === 1,
    readyState: mongoose.connection.readyState, // 0 = ngắt kết nối, 1 = đã kết nối, 2 = đang kết nối, 3 = đang ngắt kết nối
  };
};

module.exports = {
  connectDB,
  checkDBStatus,
};
