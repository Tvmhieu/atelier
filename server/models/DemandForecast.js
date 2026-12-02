const mongoose = require('mongoose');

const dailyPointSchema = new mongoose.Schema({
  date: { type: String, required: true },
  predicted: { type: Number, required: true },
  lowerBound: { type: Number, required: true },
  upperBound: { type: Number, required: true }
}, { _id: false });

const demandForecastSchema = new mongoose.Schema({
  sku: {
    type: String,
    required: true,
    uppercase: true,
    trim: true
  },
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  forecastDate: {
    type: Date,
    default: Date.now
  },
  horizonDays: {
    type: Number,
    enum: [7, 30, 90],
    default: 30
  },
  predictedQuantity: {
    type: Number,
    required: true,
    min: 0
  },
  averageDailyDemand: {
    type: Number,
    default: 0
  },
  lowerBound: {
    type: Number,
    default: 0
  },
  upperBound: {
    type: Number,
    default: 0
  },
  dailySeries: [dailyPointSchema],
  model: {
    type: String,
    enum: ['exponential_smoothing', 'random_forest', 'weighted_moving_average'],
    default: 'exponential_smoothing'
  },
  confidence: {
    type: Number,
    min: 0,
    max: 1,
    default: 0.85
  },
  metrics: {
    mae: { type: Number, default: 0 },
    rmse: { type: Number, default: 0 },
    mape: { type: Number, default: 0 },
    wape: { type: Number, default: 0 }
  },
  runId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ForecastRun',
    default: null
  }
}, {
  timestamps: true
});

demandForecastSchema.index({ sku: 1, horizonDays: 1, createdAt: -1 });

module.exports = mongoose.model('DemandForecast', demandForecastSchema);
