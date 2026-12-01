const express = require('express');
const router = express.Router();
const {
  createOrder,
  getMyOrders,
  getOrderDetail,
  getAllOrdersAdmin,
  updateOrderStatus,
  cancelMyOrder
} = require('../controllers/orderController');
const { protect, authorize, optionalAuth } = require('../middleware/auth');

router.post('/', optionalAuth, createOrder);
router.get('/my-orders', protect, getMyOrders);
router.put('/:id/cancel', protect, cancelMyOrder);

// Admin routes
router.get('/admin/all', protect, authorize('admin', 'staff'), getAllOrdersAdmin);
router.put('/:id/status', protect, authorize('admin', 'staff'), updateOrderStatus);

// Detail query
router.get('/:idOrNumber', optionalAuth, getOrderDetail);

module.exports = router;
