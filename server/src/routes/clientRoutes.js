/**
 * API Routes for Client Management
 */

const express = require('express');
const router = express.Router();
const Client = require('../models/Client');
const logger = require('../config/logger');

// POST /api/clients/register - Register new client
router.post('/register', async (req, res) => {
  try {
    const { clientId, institutionName, institutionType = 'hospital', numSamples = 0 } = req.body;

    if (!clientId || !institutionName) {
      return res.status(400).json({
        success: false,
        error: 'clientId and institutionName are required'
      });
    }

    logger.info(`📝 Registering client via API: ${clientId}`);

    // Check if client already exists
    let client = await Client.findOne({ clientId });
    
    if (client) {
      // Update existing client
      client.institutionName = institutionName;
      client.institutionType = institutionType;
      client.connectionStatus = 'online';
      client.lastSeen = new Date();
      client.statistics.totalSamples = numSamples;
      await client.save();
      
      logger.info(`✅ Client updated: ${clientId}`);
      
      return res.json({
        success: true,
        message: 'Client login successful',
        data: client,
        isNewClient: false
      });
    }

    // Create new client
    client = new Client({
      clientId,
      institutionName,
      institutionType,
      connectionStatus: 'online',
      status: 'verified',
      statistics: {
        totalSamples: numSamples,
        contributedRounds: 0
      },
      lastSeen: new Date()
    });

    await client.save();
    
    logger.info(`✅ New client registered: ${clientId} - ${institutionName}`);
    
    res.status(201).json({
      success: true,
      message: 'Client registered successfully',
      data: client,
      isNewClient: true
    });

  } catch (error) {
    logger.error('Error registering client:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// POST /api/clients/login - Client login
router.post('/login', async (req, res) => {
  try {
    const { clientId } = req.body;

    if (!clientId) {
      return res.status(400).json({
        success: false,
        error: 'clientId is required'
      });
    }

    const client = await Client.findOne({ clientId });
    
    if (!client) {
      return res.status(404).json({
        success: false,
        error: 'Client not found. Please register first.'
      });
    }

    // Update last seen and status
    client.connectionStatus = 'online';
    client.lastSeen = new Date();
    await client.save();

    res.json({
      success: true,
      message: 'Login successful',
      data: client
    });

  } catch (error) {
    logger.error('Error logging in client:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/clients - Get all clients
router.get('/', async (req, res) => {
  try {
    const clients = await Client.find()
      .sort({ lastSeen: -1 });
    
    res.json({
      success: true,
      count: clients.length,
      data: clients
    });
  } catch (error) {
    logger.error('Error fetching clients:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/clients/:clientId - Get specific client
router.get('/:clientId', async (req, res) => {
  try {
    const client = await Client.findOne({ clientId: req.params.clientId });
    
    if (!client) {
      return res.status(404).json({
        success: false,
        error: 'Client not found'
      });
    }

    res.json({
      success: true,
      data: client
    });
  } catch (error) {
    logger.error('Error fetching client:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/clients/stats/summary - Get client statistics summary
router.get('/stats/summary', async (req, res) => {
  try {
    const stats = await Client.aggregate([
      {
        $group: {
          _id: null,
          totalClients: { $sum: 1 },
          onlineClients: {
            $sum: { $cond: [{ $eq: ['$connectionStatus', 'online'] }, 1, 0] }
          },
          totalSamples: { $sum: '$statistics.totalSamples' },
          totalRounds: { $sum: '$statistics.contributedRounds' }
        }
      }
    ]);

    res.json({
      success: true,
      data: stats[0] || {
        totalClients: 0,
        onlineClients: 0,
        totalSamples: 0,
        totalRounds: 0
      }
    });
  } catch (error) {
    logger.error('Error fetching client stats:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// POST /api/clients - Register new client
router.post('/', async (req, res) => {
  try {
    const client = new Client(req.body);
    await client.save();
    
    logger.info(`New client registered: ${client.clientId}`);
    
    res.status(201).json({
      success: true,
      data: client
    });
  } catch (error) {
    logger.error('Error registering client:', error);
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// PUT /api/clients/:clientId - Update client
router.put('/:clientId', async (req, res) => {
  try {
    const client = await Client.findOneAndUpdate(
      { clientId: req.params.clientId },
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!client) {
      return res.status(404).json({
        success: false,
        error: 'Client not found'
      });
    }

    res.json({
      success: true,
      data: client
    });
  } catch (error) {
    logger.error('Error updating client:', error);
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;
