const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const jwtSecret = process.env.JWT_SECRET || (process.env.NODE_ENV !== 'production' ? 'atelier_luxury_fashion_jwt_secret_dev_key_2026' : null);
      if (!jwtSecret) {
        console.error('⚠️ [Auth] Thiếu biến môi trường JWT_SECRET.');
        return res.status(500).json({
          success: false,
          message: 'Hệ thống xác thực tạm thời không khả dụng.'
        });
      }
      const decoded = jwt.verify(token, jwtSecret);

      const user = await User.findById(decoded.id).select('-password');
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Tài khoản không tồn tại hoặc đã bị khóa.'
        });
      }

      if (!user.isActive) {
        return res.status(403).json({
          success: false,
          message: 'Tài khoản này đã bị vô hiệu hóa.'
        });
      }

      req.user = user;
      next();
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: 'Phiên đăng nhập đã hết hạn hoặc token không hợp lệ.'
      });
    }
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Vui lòng đăng nhập để truy cập tài nguyên này.'
    });
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Quyền truy cập bị từ chối. Vai trò [${req.user ? req.user.role : 'khách'}] không được phép thực hiện thao tác này.`
      });
    }
    next();
  };
};

const optionalAuth = async (req, res, next) => {
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      const token = req.headers.authorization.split(' ')[1];
      const jwtSecret = process.env.JWT_SECRET || 'atelier_luxury_fashion_jwt_secret_dev_key_2026';
      const decoded = jwt.verify(token, jwtSecret);
      req.user = await User.findById(decoded.id).select('-password');
    } catch (err) {
      req.user = null;
    }
  }
  next();
};

module.exports = {
  protect,
  authorize,
  optionalAuth
};
