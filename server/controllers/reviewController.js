const Review = require('../models/Review');
const Product = require('../models/Product');

// @desc    Lấy danh sách đánh giá của sản phẩm
// @route   GET /api/reviews/product/:productId — Lấy đánh giá theo sản phẩm
// @access  Công khai
const getProductReviews = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const skip = (Number(page) - 1) * Number(limit);
    const query = { product: productId, isApproved: true };

    const total = await Review.countDocuments(query);
    const reviews = await Review.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success: true,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      reviews
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Viết đánh giá cho sản phẩm
// @route   POST /api/reviews — Gửi đánh giá sản phẩm
// @access  Riêng tư (Đã đăng nhập)
const createReview = async (req, res, next) => {
  try {
    const { productId, rating, comment, images } = req.body;

    if (!productId || !rating || !comment) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng cung cấp sản phẩm, số sao đánh giá và nội dung cảm nhận.'
      });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy sản phẩm.' });
    }

    const review = await Review.create({
      product: productId,
      user: req.user._id,
      userName: req.user.name,
      rating: Number(rating),
      comment: comment.trim(),
      images: images || [],
      isApproved: true
    });

    // Tính lại điểm đánh giá trung bình của sản phẩm
    const allReviews = await Review.find({ product: productId, isApproved: true });
    const avgRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / (allReviews.length || 1);

    product.rating = Math.round(avgRating * 10) / 10;
    product.reviewCount = allReviews.length;
    await product.save();

    res.status(201).json({
      success: true,
      message: 'Cảm ơn bạn đã gửi đánh giá cho Atelier.',
      review
    });
  } catch (error) {
    next(error);
  }
};

// @desc    [Admin] Lấy tất cả đánh giá để kiểm duyệt
// @route   GET /api/reviews/admin/all — Lấy tất cả đánh giá để kiểm duyệt
// @access  Nội bộ / Nhân viên
const getAllReviewsAdmin = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, isApproved } = req.query;
    const query = {};

    if (isApproved !== undefined) query.isApproved = isApproved === 'true';

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Review.countDocuments(query);
    const reviews = await Review.find(query)
      .populate('product', 'name slug images')
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success: true,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      reviews
    });
  } catch (error) {
    next(error);
  }
};

// @desc    [Admin] Trả lời đánh giá hoặc đổi trạng thái duyệt
// @route   PUT /api/reviews/:id — Trả lời hoặc duyệt đánh giá
// @access  Nội bộ / Nhân viên
const updateReview = async (req, res, next) => {
  try {
    const { isApproved, replyText } = req.body;
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy đánh giá.' });
    }

    if (typeof isApproved === 'boolean') {
      review.isApproved = isApproved;
    }

    if (replyText !== undefined) {
      review.reply = {
        text: replyText,
        repliedAt: new Date(),
        repliedBy: req.user ? req.user.name : 'Atelier Support'
      };
    }

    await review.save();

    res.json({
      success: true,
      message: 'Cập nhật đánh giá thành công.',
      review
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProductReviews,
  createReview,
  getAllReviewsAdmin,
  updateReview
};
