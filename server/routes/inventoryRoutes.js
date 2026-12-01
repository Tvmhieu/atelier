const express = require('express');
const router = express.Router();
const {
  getInventoryMatrix,
  adjustStock,
  getInventoryLogs
} = require('../controllers/inventoryController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin', 'staff'));

router.get('/matrix', getInventoryMatrix);
router.post('/adjust', adjustStock);
router.get('/logs', getInventoryLogs);

module.exports = router;
