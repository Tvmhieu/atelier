const express = require('express');
const router = express.Router();
const {
  getStoreSettings,
  updateStoreSettings
} = require('../controllers/storeSettingController');
const { protect, authorize } = require('../middleware/auth');

router.get('/store', getStoreSettings);
router.put('/store', protect, authorize('admin'), updateStoreSettings);

module.exports = router;
