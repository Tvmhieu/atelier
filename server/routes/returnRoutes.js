const express = require('express');
const router = express.Router();
const {
  createReturn,
  getMyReturns,
  getAllReturnsAdmin,
  updateReturnStatus,
  createReturnAdmin
} = require('../controllers/returnController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, createReturn);
router.get('/my-returns', protect, getMyReturns);

// Route quản trị
router.get('/admin/all', protect, authorize('admin', 'staff'), getAllReturnsAdmin);
router.post('/admin', protect, authorize('admin', 'staff'), createReturnAdmin);
router.put('/:id', protect, authorize('admin', 'staff'), updateReturnStatus);

module.exports = router;
