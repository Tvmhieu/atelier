const Banner = require('../models/Banner');

// @desc    Lấy danh sách banner trang chủ
// @route   GET /api/banners — Lấy danh sách banner trang chủ
// @access  Công khai
const getBanners = async (req, res, next) => {
  try {
    const { position } = req.query;
    const query = { isActive: true };
    if (position) query.position = position;

    const banners = await Banner.find(query).sort({ order: 1, createdAt: -1 });

    res.json({
      success: true,
      count: banners.length,
      banners
    });
  } catch (error) {
    next(error);
  }
};

// @desc    [Admin] Lấy tất cả banner
// @route   GET /api/banners/admin/all — Lấy tất cả banner (quản trị)
// @access  Nội bộ / Nhân viên
const getAllBannersAdmin = async (req, res, next) => {
  try {
    const banners = await Banner.find().sort({ order: 1, createdAt: -1 });
    res.json({
      success: true,
      banners
    });
  } catch (error) {
    next(error);
  }
};

// @desc    [Admin] Tạo banner mới
// @route   POST /api/banners — Tạo banner mới
// @access  Nội bộ / Nhân viên
const createBanner = async (req, res, next) => {
  try {
    const { title, subtitle, badge, ctaText, ctaLink, imageUrl, position, order, isActive } = req.body;

    if (!title || !imageUrl) {
      return res.status(400).json({ success: false, message: 'Tiêu đề và đường dẫn hình ảnh là bắt buộc.' });
    }

    const banner = await Banner.create({
      title,
      subtitle: subtitle || '',
      badge: badge || 'BST MỚI',
      ctaText: ctaText || 'KHÁM PHÁ NGAY',
      ctaLink: ctaLink || '/catalog',
      imageUrl,
      position: position || 'hero',
      order: Number(order) || 0,
      isActive: isActive !== undefined ? isActive : true
    });

    res.status(201).json({
      success: true,
      message: 'Tạo banner mới thành công.',
      banner
    });
  } catch (error) {
    next(error);
  }
};

// @desc    [Admin] Cập nhật banner
// @route   PUT /api/banners/:id — Cập nhật banner
// @access  Nội bộ / Nhân viên
const updateBanner = async (req, res, next) => {
  try {
    const banner = await Banner.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    if (!banner) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy banner.' });
    }

    res.json({
      success: true,
      message: 'Cập nhật banner thành công.',
      banner
    });
  } catch (error) {
    next(error);
  }
};

// @desc    [Admin] Xóa banner
// @route   DELETE /api/banners/:id — Xóa banner
// @access  Nội bộ / Quản trị
const deleteBanner = async (req, res, next) => {
  try {
    const banner = await Banner.findById(req.params.id);
    if (!banner) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy banner.' });
    }

    await banner.deleteOne();

    res.json({
      success: true,
      message: 'Đã xóa banner thành công.'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getBanners,
  getAllBannersAdmin,
  createBanner,
  updateBanner,
  deleteBanner
};
