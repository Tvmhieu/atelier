const StoreSetting = require('../models/StoreSetting');

// Cấu hình mặc định ban đầu của cửa hàng
const DEFAULT_STORE_SETTINGS = {
  storeName: 'ATELIER • Haute Couture Fashion',
  hotline: '1900 8888 - 0901 234 567',
  email: 'contact@atelier.vn',
  workingHours: '09:30 - 21:30 (Mở cửa tất cả các ngày trong tuần)',
  footerNote: 'Nhà may đo cao cấp phong cách Parisian Haute Modern. Kiến tạo dấu ấn phong cách cá nhân độc bản.',
  socialLinks: {
    facebook: 'https://facebook.com/atelier',
    instagram: 'https://instagram.com/atelier',
    tiktok: 'https://tiktok.com/@atelier',
    zalo: 'https://zalo.me/0901234567'
  },
  branches: [
    {
      name: 'Cửa Hàng Đồng Khởi - TP. Hồ Chí Minh',
      address: '68 Đồng Khởi, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh',
      city: 'TP. Hồ Chí Minh',
      phone: '(028) 3822 6688 - 0901 234 567',
      openingHours: '09:30 - 21:30 hàng ngày',
      isMain: true,
      mapUrl: 'https://maps.google.com'
    },
    {
      name: 'Cửa Hàng Tràng Tiền - Hà Nội',
      address: '22 Tràng Tiền, Quận Hoàn Kiếm, TP. Hà Nội',
      city: 'Hà Nội',
      phone: '(024) 3936 8899 - 0908 777 999',
      openingHours: '09:30 - 21:30 hàng ngày',
      isMain: false,
      mapUrl: 'https://maps.google.com'
    }
  ]
};

// @desc    Lấy thông tin liên hệ và danh sách cửa hàng
// @route   GET /api/settings/store — Lấy thông tin liên hệ và chi nhánh
// @access  Công khai
const getStoreSettings = async (req, res, next) => {
  try {
    let settings = await StoreSetting.findOne();
    if (!settings) {
      settings = await StoreSetting.create(DEFAULT_STORE_SETTINGS);
    }
    res.json({
      success: true,
      data: settings,
      settings
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cập nhật thông tin liên hệ và danh sách cửa hàng
// @route   PUT /api/settings/store — Cập nhật thông tin cửa hàng
// @access  Nội bộ (Quản trị)
const updateStoreSettings = async (req, res, next) => {
  try {
    let settings = await StoreSetting.findOne();
    if (!settings) {
      settings = new StoreSetting(DEFAULT_STORE_SETTINGS);
    }

    const { storeName, hotline, email, workingHours, footerNote, socialLinks, branches } = req.body;

    if (storeName) settings.storeName = storeName;
    if (hotline) settings.hotline = hotline;
    if (email) settings.email = email;
    if (workingHours) settings.workingHours = workingHours;
    if (footerNote !== undefined) settings.footerNote = footerNote;
    if (socialLinks) settings.socialLinks = { ...settings.socialLinks, ...socialLinks };
    if (branches && Array.isArray(branches)) settings.branches = branches;

    await settings.save();

    res.json({
      success: true,
      message: 'Cập nhật thông tin liên hệ và cửa hàng thành công!',
      settings
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getStoreSettings,
  updateStoreSettings
};
