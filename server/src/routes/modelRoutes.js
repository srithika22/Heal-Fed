/**
 * API Routes for Model Management
 */

const express = require('express');
const router = express.Router();
const GlobalModel = require('../models/GlobalModel');
const logger = require('../config/logger');

// GET /api/models - Get all models
router.get('/', async (req, res) => {
  try {
    const models = await GlobalModel.find()
      .sort({ createdAt: -1 })
      .limit(50);
    
    res.json({
      success: true,
      count: models.length,
      data: models
    });
  } catch (error) {
    logger.error('Error fetching models:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/models/:modelId - Get specific model
router.get('/:modelId', async (req, res) => {
  try {
    const model = await GlobalModel.findOne({ modelId: req.params.modelId });
    
    if (!model) {
      return res.status(404).json({
        success: false,
        error: 'Model not found'
      });
    }

    res.json({
      success: true,
      data: model
    });
  } catch (error) {
    logger.error('Error fetching model:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/models/:modelId/latest - Get latest version of a model
router.get('/:modelId/latest', async (req, res) => {
  try {
    const model = await GlobalModel.findOne({ modelId: req.params.modelId })
      .sort({ version: -1 });
    
    if (!model) {
      return res.status(404).json({
        success: false,
        error: 'Model not found'
      });
    }

    res.json({
      success: true,
      data: model
    });
  } catch (error) {
    logger.error('Error fetching latest model:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// POST /api/models - Create new model
router.post('/', async (req, res) => {
  try {
    const model = new GlobalModel(req.body);
    await model.save();
    
    logger.info(`New model created: ${model.modelId}`);
    
    res.status(201).json({
      success: true,
      data: model
    });
  } catch (error) {
    logger.error('Error creating model:', error);
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/models/:modelId/history - Get model training history
router.get('/:modelId/history', async (req, res) => {
  try {
    const TrainingRound = require('../models/TrainingRound');
    
    const history = await TrainingRound.find({ modelId: req.params.modelId })
      .sort({ roundNumber: 1 });
    
    res.json({
      success: true,
      count: history.length,
      data: history
    });
  } catch (error) {
    logger.error('Error fetching model history:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;
