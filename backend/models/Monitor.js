const mongoose = require('mongoose');

const monitorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Monitor name is required'],
      trim: true,
    },
    url: {
      type: String,
      required: [true, 'URL is required'],
      trim: true,
    },
    status: {
      type: String,
      enum: ['UP', 'DOWN', 'PENDING'],
      default: 'PENDING',
    },
    lastStatusCode: {
      type: Number,
      default: null,
    },
    lastResponseTimeMs: {
      type: Number,
      default: null,
    },
    lastCheckedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Monitor', monitorSchema);
