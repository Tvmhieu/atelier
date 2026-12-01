const express = require('express');
const router = express.Router();
const {
  validateCoupon,
  getCoupons,
  createCoupon,
  updateCoupon,
  deleteCoupon
} = require('../controllers/couponController');
const { protect, authorize, optionalAuth } = require('../middleware/auth');

router.post('/validate', validateCoupon);
router.get('/', optionalAuth, getCoupons);
router.post('/', protect, authorize('admin', 'staff'), createCoupon);
router.put('/:id', protect, authorize('admin', 'staff'), updateCoupon);
router.delete('/:id', protect, authorize('admin'), deleteCoupon);

module.exports = router;
