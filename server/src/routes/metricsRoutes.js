/**
 * API Routes for Metrics and Analytics
 */

const express = require('express');
const router = express.Router();
const TrainingRound = require('../models/TrainingRound');
const GlobalModel = require('../models/GlobalModel');
const Client = require('../models/Client');
const logger = require('../config/logger');

// GET /api/metrics/overview - System overview metrics
router.get('/overview', async (req, res) => {
  try {
    const [totalRounds, totalClients, latestModel, onlineClients] = await Promise.all([
      TrainingRound.countDocuments(),
      Client.countDocuments(),
      GlobalModel.findOne().sort({ version: -1 }),
      Client.countDocuments({ connectionStatus: 'online' })
    ]);

    res.json({
      success: true,
      data: {
        totalRounds,
        totalClients,
        onlineClients,
        currentModelVersion: latestModel?.version || 0,
        currentRound: latestModel?.trainingRound || 0,
        latestAccuracy: latestModel?.metrics?.accuracy || 0,
        latestLoss: latestModel?.metrics?.loss || 0
      }
    });
  } catch (error) {
    logger.error('Error fetching overview metrics:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/metrics/rounds - Training rounds metrics
router.get('/rounds', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 50;
    
    const rounds = await TrainingRound.find()
      .sort({ roundNumber: -1 })
      .limit(limit)
      .select('roundNumber aggregationResult.globalAccuracy aggregationResult.globalLoss startTime endTime duration status');

    res.json({
      success: true,
      count: rounds.length,
      data: rounds
    });
  } catch (error) {
    logger.error('Error fetching rounds metrics:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/metrics/convergence - Model convergence analysis
router.get('/convergence', async (req, res) => {
  try {
    const modelId = req.query.modelId || 'heal-fed-global-v1';
    
    const convergenceData = await TrainingRound.find({ 
      modelId,
      status: 'completed'
    })
    .sort({ roundNumber: 1 })
    .select('roundNumber aggregationResult.globalAccuracy aggregationResult.globalLoss aggregationResult.totalClients');

    // Calculate convergence metrics
    const accuracyValues = convergenceData.map(r => r.aggregationResult.globalAccuracy).filter(v => v !== undefined);
    const lossValues = convergenceData.map(r => r.aggregationResult.globalLoss).filter(v => v !== undefined);

    const convergenceRate = accuracyValues.length > 1 
      ? (accuracyValues[accuracyValues.length - 1] - accuracyValues[0]) / accuracyValues.length
      : 0;

    res.json({
      success: true,
      data: {
        rounds: convergenceData,
        convergenceRate,
        finalAccuracy: accuracyValues[accuracyValues.length - 1] || 0,
        finalLoss: lossValues[lossValues.length - 1] || 0,
        totalRounds: convergenceData.length
      }
    });
  } catch (error) {
    logger.error('Error fetching convergence metrics:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/metrics/clients/participation - Client participation analysis
router.get('/clients/participation', async (req, res) => {
  try {
    const participationData = await Client.aggregate([
      {
        $project: {
          clientId: 1,
          institutionName: 1,
          contributedRounds: '$statistics.contributedRounds',
          totalSamples: '$statistics.totalSamples',
          connectionStatus: 1
        }
      },
      {
        $sort: { contributedRounds: -1 }
      }
    ]);

    res.json({
      success: true,
      count: participationData.length,
      data: participationData
    });
  } catch (error) {
    logger.error('Error fetching participation metrics:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;
