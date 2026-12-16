const Return = require('../models/Return');
const Order = require('../models/Order');

// @desc    Khách hàng tạo yêu cầu đổi trả
// @route   POST /api/returns — Tạo yêu cầu đổi trả
// @access  Riêng tư (Đã đăng nhập)
const createReturn = async (req, res, next) => {
  try {
    const { orderId, items } = req.body;

    if (!orderId || !items || !items.length) {
      return res.status(400).json({ success: false, message: 'Vui lòng cung cấp đơn hàng và sản phẩm cần đổi trả.' });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy đơn hàng.' });
    }

    if (order.user && order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Bạn không có quyền yêu cầu đổi trả trên đơn này.' });
    }

    if (order.orderStatus !== 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Chỉ có thể yêu cầu đổi trả cho đơn hàng đã giao thành công.'
      });
    }

    let returnNumber = '';
    let isUnique = false;
    while (!isUnique) {
      returnNumber = `RET-${Math.floor(1000 + Math.random() * 9000)}`;
      const exists = await Return.findOne({ returnNumber }).select('_id').lean();
      if (!exists) isUnique = true;
    }

    const returnDoc = await Return.create({
      returnNumber,
      order: order._id,
      user: req.user._id,
      items,
      status: 'pending'
    });

    res.status(201).json({
      success: true,
      message: 'Gửi yêu cầu đổi trả thành công. Chuyên viên Atelier sẽ liên hệ bạn trong 24 giờ.',
      returnDoc
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Lấy danh sách đổi trả của khách hàng
// @route   GET /api/returns/my-returns — Lấy danh sách đổi trả của tôi
// @access  Riêng tư (Đã đăng nhập)
const getMyReturns = async (req, res, next) => {
  try {
    const returns = await Return.find({ user: req.user._id })
      .populate('order', 'orderNumber totalAmount createdAt')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      returns
    });
  } catch (error) {
    next(error);
  }
};

// @desc    [Admin] Lấy toàn bộ yêu cầu đổi trả
// @route   GET /api/returns/admin/all — Lấy toàn bộ yêu cầu đổi trả (quản trị)
// @access  Nội bộ / Nhân viên
const getAllReturnsAdmin = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const query = {};
    if (status) query.status = status;

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Return.countDocuments(query);
    const returns = await Return.find(query)
      .populate('order', 'orderNumber customerInfo totalAmount paymentMethod')
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success: true,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      returns
    });
  } catch (error) {
    next(error);
  }
};

// @desc    [Admin] Cập nhật trạng thái đổi trả
// @route   PUT /api/returns/:id — Cập nhật trạng thái đổi trả
// @access  Nội bộ / Nhân viên
const updateReturnStatus = async (req, res, next) => {
  try {
    const { status, refundAmount, resolutionNote } = req.body;
    const returnDoc = await Return.findById(req.params.id);

    if (!returnDoc) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy yêu cầu đổi trả.' });
    }

    if (status) returnDoc.status = status;
    if (refundAmount !== undefined) returnDoc.refundAmount = Number(refundAmount);
    if (resolutionNote !== undefined) returnDoc.resolutionNote = resolutionNote;

    await returnDoc.save();

    res.json({
      success: true,
      message: 'Cập nhật trạng thái đổi trả thành công.',
      returnDoc
    });
  } catch (error) {
    next(error);
  }
};

// @desc    [Admin/Staff] Tạo yêu cầu đổi trả thủ công (không qua khách hàng)
// @route   POST /api/returns/admin — Tạo yêu cầu đổi trả thủ công
// @access  Nội bộ / Nhân viên
const createReturnAdmin = async (req, res, next) => {
  try {
    const { orderId, orderNumber, items, status = 'pending', refundAmount = 0, resolutionNote = '' } = req.body;

    if ((!orderId && !orderNumber) || !items || !items.length) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng chọn hoặc nhập mã đơn hàng và ít nhất 1 sản phẩm đổi trả.'
      });
    }

    const order = orderId
      ? await Order.findById(orderId)
      : await Order.findOne({ orderNumber: String(orderNumber).trim().toUpperCase() });

    if (!order) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy đơn hàng tương ứng.' });
    }

    if (order.orderStatus === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Không thể tạo yêu cầu đổi trả cho đơn hàng đã hủy.'
      });
    }

    let returnNumber = '';
    let isUnique = false;
    while (!isUnique) {
      returnNumber = `RET-${Math.floor(1000 + Math.random() * 9000)}`;
      const exists = await Return.findOne({ returnNumber }).select('_id').lean();
      if (!exists) isUnique = true;
    }

    const created = await Return.create({
      returnNumber,
      order: order._id,
      user: order.user || req.user._id,
      items,
      status,
      refundAmount: Number(refundAmount) || 0,
      resolutionNote: resolutionNote || `Tạo thủ công bởi ${req.user?.name || 'Admin/Staff'}`
    });

    const returnDoc = await Return.findById(created._id)
      .populate('order', 'orderNumber customerInfo totalAmount paymentMethod')
      .populate('user', 'name email phone');

    res.status(201).json({
      success: true,
      message: `Đã tạo yêu cầu đổi trả ${returnNumber} thành công.`,
      returnDoc
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createReturn,
  getMyReturns,
  getAllReturnsAdmin,
  updateReturnStatus,
  createReturnAdmin
};
