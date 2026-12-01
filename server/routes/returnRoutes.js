const express = require('express');
const router = express.Router();
const {
  createReturn,
  getMyReturns,
  getAllReturnsAdmin,
  updateReturnStatus
} = require('../controllers/returnController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, createReturn);
router.get('/my-returns', protect, getMyReturns);

// Admin routes
router.get('/admin/all', protect, authorize('admin', 'staff'), getAllReturnsAdmin);
router.put('/:id', protect, authorize('admin', 'staff'), updateReturnStatus);

module.exports = router;
