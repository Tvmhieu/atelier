const express = require('express');
const router = express.Router();
const {
  runForecast,
  getForecastOverview,
  getSkuForecast,
  getRecommendations,
  updateRecommendationStatus,
  getForecastAccuracy,
  getForecastAlerts
} = require('../controllers/forecastController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin', 'staff'));

router.get('/overview', getForecastOverview);
router.get('/sku/:sku', getSkuForecast);
router.post('/run', runForecast);
router.get('/recommendations', getRecommendations);
router.patch('/recommendations/:id', updateRecommendationStatus);
router.get('/accuracy', getForecastAccuracy);
router.get('/alerts', getForecastAlerts);

module.exports = router;
