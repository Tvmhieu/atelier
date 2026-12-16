const express = require('express');
const router = express.Router();
const {
  getProductReviews,
  createReview,
  getAllReviewsAdmin,
  updateReview
} = require('../controllers/reviewController');
const { protect, authorize } = require('../middleware/auth');

router.get('/product/:productId', getProductReviews);
router.post('/', protect, createReview);

// Kiểm duyệt đánh giá (quản trị)
router.get('/admin/all', protect, authorize('admin', 'staff'), getAllReviewsAdmin);
router.put('/:id', protect, authorize('admin', 'staff'), updateReview);

module.exports = router;
