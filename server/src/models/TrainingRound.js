/**
 * MongoDB Schema for Training Round Metadata
 */

const mongoose = require('mongoose');

const trainingRoundSchema = new mongoose.Schema({
  roundNumber: {
    type: Number,
    required: true,
    unique: true,
    index: true
  },
  modelId: {
    type: String,
    required: true,
    ref: 'GlobalModel'
  },
  startTime: {
    type: Date,
    required: true,
    default: Date.now
  },
  endTime: Date,
  duration: Number, // in seconds
  status: {
    type: String,
    enum: ['pending', 'in_progress', 'completed', 'failed'],
    default: 'pending'
  },
  participatingClients: [{
    clientId: String,
    samplesCount: Number,
    weight: Number, // Aggregation weight
    uploadedAt: Date,
    trainingMetrics: {
      accuracy: Number,
      loss: Number,
      epochs: Number
    }
  }],
  aggregationResult: {
    method: String,
    totalClients: Number,
    totalSamples: Number,
    globalAccuracy: Number,
    globalLoss: Number,
    convergenceMetric: Number
  },
  privacyMetrics: {
    epsilon: Number,
    delta: Number,
    noiseAdded: Boolean,
    clipNorm: Number
  },
  communicationMetrics: {
    totalBytesTransferred: Number,
    averageLatency: Number, // in ms
    failedTransmissions: Number
  },
  modelSnapshot: {
    weightsHash: String,
    parameterCount: Number,
    modelSize: Number // in bytes
  },
  notes: String
}, {
  timestamps: true
});

// Indexes
trainingRoundSchema.index({ status: 1 });
trainingRoundSchema.index({ startTime: -1 });
trainingRoundSchema.index({ modelId: 1, roundNumber: -1 });

// Calculate duration before saving
trainingRoundSchema.pre('save', function(next) {
  if (this.endTime && this.startTime) {
    this.duration = (this.endTime - this.startTime) / 1000; // Convert to seconds
  }
  next();
});

module.exports = mongoose.model('TrainingRound', trainingRoundSchema);
