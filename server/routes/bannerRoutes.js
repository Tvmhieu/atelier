const express = require('express');
const router = express.Router();
const {
  getBanners,
  getAllBannersAdmin,
  createBanner,
  updateBanner,
  deleteBanner
} = require('../controllers/bannerController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', getBanners);

// Route quản trị
router.get('/admin/all', protect, authorize('admin', 'staff'), getAllBannersAdmin);
router.post('/', protect, authorize('admin', 'staff'), createBanner);
router.put('/:id', protect, authorize('admin', 'staff'), updateBanner);
router.delete('/:id', protect, authorize('admin'), deleteBanner);

module.exports = router;
