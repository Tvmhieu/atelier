const Coupon = require('../models/Coupon');

// @desc    Kiểm tra tính hợp lệ của mã giảm giá khi thanh toán
// @route   POST /api/coupons/validate — Kiểm tra mã giảm giá
// @access  Công khai
const validateCoupon = async (req, res, next) => {
  try {
    const { code, subtotal = 0 } = req.body;

    if (!code) {
      return res.status(400).json({ success: false, message: 'Vui lòng cung cấp mã giảm giá.' });
    }

    const coupon = await Coupon.findOne({
      code: code.toUpperCase().trim(),
      isActive: true
    });

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: 'Mã giảm giá không tồn tại hoặc đã ngừng hoạt động.'
      });
    }

    const now = new Date();
    if (coupon.startDate && coupon.startDate > now) {
      return res.status(400).json({
        success: false,
        message: 'Chương trình khuyến mãi này chưa bắt đầu.'
      });
    }

    if (coupon.endDate && coupon.endDate < now) {
      return res.status(400).json({
        success: false,
        message: 'Mã giảm giá này đã hết hạn.'
      });
    }

    if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
      return res.status(400).json({
        success: false,
        message: 'Mã giảm giá đã hết lượt sử dụng.'
      });
    }

    if (subtotal < (coupon.minOrderValue || 0)) {
      return res.status(400).json({
        success: false,
        message: `Đơn hàng tối thiểu để áp dụng mã này là ${(coupon.minOrderValue).toLocaleString('vi-VN')}₫.`
      });
    }

    let discountAmount = 0;
    if (coupon.discountType === 'percentage') {
      discountAmount = Math.round((subtotal * coupon.discountValue) / 100);
      if (coupon.maxDiscount && discountAmount > coupon.maxDiscount) {
        discountAmount = coupon.maxDiscount;
      }
    } else {
      discountAmount = Math.min(coupon.discountValue, subtotal);
    }

    res.json({
      success: true,
      message: 'Áp dụng mã giảm giá thành công.',
      coupon: {
        code: coupon.code,
        description: coupon.description,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        discountAmount
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    [Admin] Lấy danh sách toàn bộ mã giảm giá
// @route   GET /api/coupons — Lấy danh sách mã giảm giá
// @access  Công khai / Nội bộ
const getCoupons = async (req, res, next) => {
  try {
    const isAdmin = req.user && ['admin', 'staff'].includes(req.user.role);
    const query = isAdmin ? {} : { isActive: true, endDate: { $gte: new Date() } };

    const coupons = await Coupon.find(query).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: coupons.length,
      coupons
    });
  } catch (error) {
    next(error);
  }
};

// @desc    [Admin] Tạo mã giảm giá mới
// @route   POST /api/coupons — Tạo mã giảm giá mới
// @access  Nội bộ / Nhân viên
const createCoupon = async (req, res, next) => {
  try {
    const {
      code,
      description,
      discountType,
      discountValue,
      minOrderValue,
      maxDiscount,
      startDate,
      endDate,
      usageLimit,
      isActive
    } = req.body;

    if (!code || !discountValue || !endDate) {
      return res.status(400).json({
        success: false,
        message: 'Mã, giá trị chiết khấu và ngày hết hạn là bắt buộc.'
      });
    }

    const existing = await Coupon.findOne({ code: code.toUpperCase().trim() });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Mã giảm giá này đã tồn tại.' });
    }

    const coupon = await Coupon.create({
      code: code.toUpperCase().trim(),
      description: description || '',
      discountType: discountType || 'percentage',
      discountValue: Number(discountValue),
      minOrderValue: Number(minOrderValue) || 0,
      maxDiscount: maxDiscount ? Number(maxDiscount) : null,
      startDate: startDate ? new Date(startDate) : new Date(),
      endDate: new Date(endDate),
      usageLimit: Number(usageLimit) || 100,
      isActive: isActive !== undefined ? isActive : true
    });

    res.status(201).json({
      success: true,
      message: 'Tạo mã voucher thành công.',
      coupon
    });
  } catch (error) {
    next(error);
  }
};

// @desc    [Admin] Cập nhật voucher
// @route   PUT /api/coupons/:id — Cập nhật mã giảm giá
// @access  Nội bộ / Nhân viên
const updateCoupon = async (req, res, next) => {
  try {
    const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    if (!coupon) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy voucher.' });
    }

    res.json({
      success: true,
      message: 'Cập nhật voucher thành công.',
      coupon
    });
  } catch (error) {
    next(error);
  }
};

// @desc    [Admin] Xóa voucher
// @route   DELETE /api/coupons/:id — Xóa mã giảm giá
// @access  Nội bộ / Quản trị
const deleteCoupon = async (req, res, next) => {
  try {
    const coupon = await Coupon.findById(req.params.id);
    if (!coupon) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy voucher.' });
    }

    await coupon.deleteOne();

    res.json({
      success: true,
      message: 'Đã xóa voucher thành công.'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  validateCoupon,
  getCoupons,
  createCoupon,
  updateCoupon,
  deleteCoupon
};
