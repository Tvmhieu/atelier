const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Ghi log lỗi phục vụ gỡ lỗi cho lập trình viên
  if (process.env.NODE_ENV !== 'test') {
    console.error('⚠️ [API Error]:', err);
  }

  // Lỗi ObjectId không hợp lệ của Mongoose
  if (err.name === 'CastError') {
    return res.status(404).json({
      success: false,
      message: 'Không tìm thấy tài nguyên hoặc định dạng mã định danh không hợp lệ.'
    });
  }

  // Lỗi trùng khóa duy nhất của Mongoose (E11000)
  if (err.code === 11000) {
    const fieldMap = {
      email: 'Email',
      slug: 'Đường dẫn',
      orderNumber: 'Mã đơn hàng',
      poNumber: 'Mã phiếu nhập',
      code: 'Mã khuyến mãi',
      sku: 'Mã SKU'
    };
    const rawField = Object.keys(err.keyValue || {})[0];
    const fieldLabel = fieldMap[rawField] || 'Thông tin';
    const message = `${fieldLabel} đã tồn tại trong hệ thống. Vui lòng chọn giá trị khác.`;
    return res.status(400).json({
      success: false,
      message
    });
  }

  // Lỗi kiểm tra hợp lệ dữ liệu của Mongoose
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(val => val.message);
    return res.status(400).json({
      success: false,
      message: messages.join('. '),
      errors: messages
    });
  }

  // Lỗi xác thực JWT
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      success: false,
      message: 'Token xác thực không hợp lệ.'
    });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      message: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.'
    });
  }

  // Lỗi máy chủ mặc định (ẩn chi tiết kỹ thuật của lỗi 500 với khách hàng)
  const statusCode = error.statusCode || 500;
  const safeMessage =
    statusCode < 500 && error.message
      ? error.message
      : 'Lỗi hệ thống máy chủ nội bộ. Vui lòng thử lại sau.';

  res.status(statusCode).json({
    success: false,
    message: safeMessage
  });
};

module.exports = errorHandler;
