/**
 * MongoDB Schema for Client Information
 */

const mongoose = require('mongoose');

const clientSchema = new mongoose.Schema({
  clientId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  institutionName: {
    type: String,
    required: true
  },
  institutionType: {
    type: String,
    enum: ['hospital', 'clinic', 'research_lab', 'patient_device', 'other'],
    default: 'hospital'
  },
  location: {
    country: String,
    region: String,
    city: String
  },
  connectionStatus: {
    type: String,
    enum: ['online', 'offline', 'training', 'idle'],
    default: 'offline'
  },
  lastSeen: {
    type: Date,
    default: Date.now
  },
  statistics: {
    totalSamples: {
      type: Number,
      default: 0
    },
    dataDistribution: {
      type: Map,
      of: Number // Class label -> count
    },
    contributedRounds: {
      type: Number,
      default: 0
    },
    totalTrainingTime: {
      type: Number,
      default: 0 // in seconds
    },
    averageAccuracy: Number,
    averageLoss: Number
  },
  hardwareInfo: {
    deviceType: String,
    cpuCores: Number,
    memory: String,
    hasGPU: Boolean,
    browser: String
  },
  privacyPreferences: {
    differentialPrivacy: {
      type: Boolean,
      default: true
    },
    epsilon: {
      type: Number,
      default: 1.0
    },
    localDataRetention: {
      type: Boolean,
      default: true
    }
  },
  roundHistory: [{
    roundNumber: Number,
    timestamp: Date,
    samplesSent: Number,
    trainingTime: Number,
    localAccuracy: Number,
    localLoss: Number
  }],
  status: {
    type: String,
    enum: ['active', 'inactive', 'suspended', 'verified'],
    default: 'active'
  }
}, {
  timestamps: true
});

// Indexes for efficient queries
clientSchema.index({ connectionStatus: 1 });
clientSchema.index({ lastSeen: -1 });
clientSchema.index({ 'statistics.contributedRounds': -1 });

// Virtual for participation rate
clientSchema.virtual('participationRate').get(function() {
  // This would need total rounds from the system
  return this.statistics.contributedRounds;
});

module.exports = mongoose.model('Client', clientSchema);
