const express = require('express');
const router = express.Router();
const {
  getPurchaseOrders,
  createPurchaseOrder,
  updatePurchaseOrderStatus
} = require('../controllers/purchaseOrderController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin', 'staff'));

router.get('/', getPurchaseOrders);
router.post('/', createPurchaseOrder);
router.patch('/:id/status', updatePurchaseOrderStatus);

module.exports = router;
