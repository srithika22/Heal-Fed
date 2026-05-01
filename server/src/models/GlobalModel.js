/**
 * MongoDB Schema for Global Model
 */

const mongoose = require('mongoose');

const globalModelSchema = new mongoose.Schema({
  modelId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  version: {
    type: Number,
    required: true,
    default: 1
  },
  architecture: {
    type: Object,
    required: true
  },
  weights: {
    type: mongoose.Schema.Types.Mixed, // Stored as binary or JSON
    required: true
  },
  weightsFormat: {
    type: String,
    enum: ['json', 'binary', 'base64'],
    default: 'json'
  },
  metrics: {
    accuracy: Number,
    loss: Number,
    rocAuc: Number,
    f1Score: Number,
    precision: Number,
    recall: Number
  },
  trainingRound: {
    type: Number,
    required: true,
    default: 0
  },
  numClients: {
    type: Number,
    default: 0
  },
  aggregationMethod: {
    type: String,
    enum: ['fedavg', 'fedprox', 'fedadam', 'clustered'],
    default: 'fedavg'
  },
  privacyParams: {
    epsilon: Number,
    delta: Number,
    clipNorm: Number,
    noiseMultiplier: Number
  },
  status: {
    type: String,
    enum: ['initializing', 'training', 'converged', 'archived'],
    default: 'initializing'
  },
  metadata: {
    description: String,
    taskType: {
      type: String,
      enum: ['cardiac_risk', 'copd_severity', 'respiratory_anomaly']
    },
    dataModality: {
      type: String,
      enum: ['ehr', 'imaging', 'iomt', 'multimodal']
    },
    createdBy: String,
    tags: [String]
  }
}, {
  timestamps: true
});

// Index for efficient queries
globalModelSchema.index({ trainingRound: -1 });
globalModelSchema.index({ status: 1 });
globalModelSchema.index({ 'metadata.taskType': 1 });

// Virtual for model size estimation
globalModelSchema.virtual('modelSize').get(function() {
  return JSON.stringify(this.weights).length;
});

module.exports = mongoose.model('GlobalModel', globalModelSchema);
