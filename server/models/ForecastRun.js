const mongoose = require('mongoose');

const forecastRunSchema = new mongoose.Schema({
  modelName: {
    type: String,
    required: true
  },
  engine: {
    type: String,
    enum: ['python_ml', 'node_fallback'],
    default: 'python_ml'
  },
  runDate: {
    type: Date,
    default: Date.now
  },
  trainingPeriod: {
    from: { type: Date },
    to: { type: Date }
  },
  skuCount: {
    type: Number,
    default: 0
  },
  mae: {
    type: Number,
    default: 0
  },
  rmse: {
    type: Number,
    default: 0
  },
  mape: {
    type: Number,
    default: 0
  },
  wape: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    enum: ['running', 'completed', 'failed'],
    default: 'completed'
  },
  note: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

forecastRunSchema.index({ createdAt: -1 });

module.exports = mongoose.model('ForecastRun', forecastRunSchema);
