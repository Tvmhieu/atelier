const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const { sendResetOtpEmail } = require('../utils/mailer');

const generateToken = (id) => {
  const secret = process.env.JWT_SECRET || 'atelier_luxury_fashion_jwt_secret_dev_key_2026';
  return jwt.sign({ id }, secret, {
    expiresIn: process.env.JWT_EXPIRE || '30d'
  });
};

// @desc    Đăng ký tài khoản khách hàng mới
// @route   POST /api/auth/register — Đăng ký tài khoản mới
// @access  Công khai
const register = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng cung cấp đầy đủ họ tên, email và mật khẩu.'
      });
    }

    const userExists = await User.findOne({ email: email.toLowerCase() });
    if (userExists) {
      return res.status(400).json({
        success: false,
        message: 'Email này đã được sử dụng. Vui lòng đăng nhập hoặc dùng email khác.'
      });
    }

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password,
      phone: phone || '',
      role: 'customer'
    });

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: 'Đăng ký tài khoản Atelier thành công.',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        avatar: user.avatar
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Đăng nhập
// @route   POST /api/auth/login — Đăng nhập tài khoản
// @access  Công khai
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập email và mật khẩu.'
      });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Tài khoản không tồn tại hoặc thông tin đăng nhập không chính xác.'
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Tài khoản của bạn đã bị khóa. Vui lòng liên hệ quản trị viên.'
      });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Mật khẩu không chính xác.'
      });
    }

    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });

    const token = generateToken(user._id);

    res.json({
      success: true,
      message: 'Đăng nhập thành công.',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        avatar: user.avatar
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Lấy thông tin tài khoản hiện tại
// @route   GET /api/auth/me — Lấy thông tin tài khoản hiện tại
// @access  Riêng tư (Đã đăng nhập)
const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id)
      .select('-password')
      .populate('wishlist', 'name slug price originalPrice images brand');

    res.json({
      success: true,
      user
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cập nhật thông tin cá nhân
// @route   PUT /api/auth/profile — Cập nhật hồ sơ cá nhân
// @access  Riêng tư (Đã đăng nhập)
const updateProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng.' });
    }

    user.name = req.body.name || user.name;
    user.phone = req.body.phone !== undefined ? req.body.phone : user.phone;
    if (req.body.avatar) user.avatar = req.body.avatar;

    const updatedUser = await user.save();

    res.json({
      success: true,
      message: 'Cập nhật thông tin hồ sơ thành công.',
      user: {
        id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        phone: updatedUser.phone,
        role: updatedUser.role,
        avatar: updatedUser.avatar,
        addresses: updatedUser.addresses
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Đổi mật khẩu
// @route   PUT /api/auth/change-password — Đổi mật khẩu
// @access  Riêng tư (Đã đăng nhập)
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng cung cấp mật khẩu hiện tại và mật khẩu mới.'
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Mật khẩu mới phải có tối thiểu 6 ký tự.'
      });
    }

    const user = await User.findById(req.user._id);
    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Mật khẩu hiện tại không chính xác.'
      });
    }

    user.password = newPassword;
    await user.save();

    res.json({
      success: true,
      message: 'Đổi mật khẩu thành công.'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Thêm địa chỉ giao hàng mới
// @route   POST /api/auth/addresses — Thêm địa chỉ giao hàng
// @access  Riêng tư (Đã đăng nhập)
const addAddress = async (req, res, next) => {
  try {
    const { fullName, phone, street, ward, district, city, isDefault } = req.body;
    const user = await User.findById(req.user._id);

    if (isDefault) {
      user.addresses.forEach(addr => addr.isDefault = false);
    }

    const newAddress = {
      fullName,
      phone,
      street,
      ward: ward || '',
      district,
      city,
      isDefault: isDefault || user.addresses.length === 0
    };

    user.addresses.push(newAddress);
    await user.save();

    res.status(201).json({
      success: true,
      message: 'Đã thêm địa chỉ giao hàng mới.',
      addresses: user.addresses
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Xóa địa chỉ giao hàng
// @route   DELETE /api/auth/addresses/:addressId — Xóa địa chỉ giao hàng
// @access  Riêng tư (Đã đăng nhập)
const deleteAddress = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    user.addresses = user.addresses.filter(addr => addr._id.toString() !== req.params.addressId);
    await user.save();

    res.json({
      success: true,
      message: 'Đã xóa địa chỉ thành công.',
      addresses: user.addresses
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Yêu thích / bỏ yêu thích sản phẩm
// @route   POST /api/auth/wishlist/:productId — Thêm/bỏ sản phẩm yêu thích
// @access  Riêng tư (Đã đăng nhập)
const toggleWishlist = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const productId = req.params.productId;

    const index = user.wishlist.indexOf(productId);
    let isAdded = false;

    if (index > -1) {
      user.wishlist.splice(index, 1);
      isAdded = false;
    } else {
      user.wishlist.push(productId);
      isAdded = true;
    }

    await user.save();

    res.json({
      success: true,
      isAdded,
      message: isAdded ? 'Đã thêm sản phẩm vào danh sách yêu thích.' : 'Đã xóa sản phẩm khỏi danh sách yêu thích.',
      wishlist: user.wishlist
    });
  } catch (error) {
    next(error);
  }
};

// @desc    [Admin] Lấy danh sách người dùng (khách hàng, nhân viên, admin)
// @route   GET /api/auth/users — Lấy danh sách người dùng (quản trị)
// @access  Nội bộ / Quản trị
const getAllUsers = async (req, res, next) => {
  try {
    const { role, search, page = 1, limit = 20 } = req.query;
    const query = {};

    if (role) query.role = role;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success: true,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      users
    });
  } catch (error) {
    next(error);
  }
};

// @desc    [Admin] Cập nhật vai trò hoặc trạng thái người dùng
// @route   PUT /api/auth/users/:id/role — Cập nhật vai trò người dùng
// @access  Nội bộ / Quản trị
const updateUserRole = async (req, res, next) => {
  try {
    const { role, isActive } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng.' });
    }

    if (role && ['customer', 'staff', 'admin'].includes(role)) {
      user.role = role;
    }
    if (typeof isActive === 'boolean') {
      user.isActive = isActive;
    }

    await user.save();

    res.json({
      success: true,
      message: 'Cập nhật quyền và trạng thái người dùng thành công.',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Gửi mã OTP 6 số qua Email để khôi phục mật khẩu
// @route   POST /api/auth/forgot-password — Gửi OTP khôi phục mật khẩu
// @access  Công khai
const forgotPassword = async (req, res, next) => {
  try {
    const email = String(req.body?.email || '').toLowerCase().trim();
    if (!email) {
      return res.status(400).json({ success: false, message: 'Vui lòng nhập địa chỉ email.' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy tài khoản với email này.' });
    }

    const otp = String(crypto.randomInt(100000, 999999));
    user.resetOtpHash = crypto.createHash('sha256').update(otp).digest('hex');
    user.resetOtpExpires = new Date(Date.now() + 5 * 60 * 1000);
    await user.save({ validateBeforeSave: false });

    await sendResetOtpEmail(user.email, user.name, otp);

    res.json({
      success: true,
      message: `Đã gửi mã OTP 6 số tới email ${user.email}. Mã có hiệu lực trong 5 phút.`
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Xác thực OTP và đặt lại mật khẩu mới
// @route   POST /api/auth/reset-password — Đặt lại mật khẩu bằng OTP
// @access  Công khai
const resetPassword = async (req, res, next) => {
  try {
    const email = String(req.body?.email || '').toLowerCase().trim();
    const otp = String(req.body?.otp || '').trim();
    const newPassword = String(req.body?.newPassword || '');

    if (!email || !otp || !newPassword) {
      return res.status(400).json({ success: false, message: 'Vui lòng nhập đầy đủ email, mã OTP và mật khẩu mới.' });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'Mật khẩu mới phải có ít nhất 6 ký tự.' });
    }

    const otpHash = crypto.createHash('sha256').update(otp).digest('hex');
    const user = await User.findOne({
      email,
      resetOtpHash: otpHash,
      resetOtpExpires: { $gt: new Date() }
    });

    if (!user) {
      return res.status(400).json({ success: false, message: 'Mã OTP không chính xác hoặc đã hết hạn.' });
    }

    user.password = newPassword;
    user.resetOtpHash = null;
    user.resetOtpExpires = null;
    await user.save();

    res.json({
      success: true,
      message: 'Đặt lại mật khẩu thành công. Bạn có thể đăng nhập bằng mật khẩu mới.'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  getMe,
  updateProfile,
  changePassword,
  addAddress,
  deleteAddress,
  toggleWishlist,
  getAllUsers,
  updateUserRole,
  forgotPassword,
  resetPassword
};
