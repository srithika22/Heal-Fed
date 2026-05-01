/**
 * Socket.io Event Handler for Federated Learning
 * Manages real-time communication between clients and server
 */

const logger = require('../config/logger');
const aggregationService = require('../services/aggregationService');
const GlobalModel = require('../models/GlobalModel');
const Client = require('../models/Client');
const TrainingRound = require('../models/TrainingRound');

// Active connections tracking
const activeConnections = new Map(); // socketId -> clientInfo
let currentRound = 0;
let globalModel = null;

/**
 * Initialize Socket.io handlers
 * @param {SocketIO.Server} io - Socket.io server instance
 */
function socketHandler(io) {
  logger.info('🔌 Socket.io handler initialized');

  io.on('connection', (socket) => {
    logger.info(`✅ Client connected: ${socket.id}`);

    // ============================================
    // CLIENT REGISTRATION
    // ============================================
    socket.on('client:register', async (clientData) => {
      try {
        const { clientId, institutionName, institutionType, numSamples } = clientData;
        
        logger.info(`📝 Client registration via socket: ${clientId}`);

        if (!clientId || !institutionName) {
          socket.emit('client:registered', {
            success: false,
            error: 'clientId and institutionName are required'
          });
          return;
        }

        // Find or create client
        let client = await Client.findOne({ clientId });
        
        if (!client) {
          client = new Client({
            clientId,
            institutionName,
            institutionType: institutionType || 'hospital',
            connectionStatus: 'online',
            status: 'verified',
            statistics: {
              totalSamples: numSamples || 0,
              contributedRounds: 0,
              dataDistribution: clientData.dataDistribution || {}
            },
            hardwareInfo: clientData.hardwareInfo || {},
            lastSeen: new Date()
          });
          
          await client.save();
          logger.info(`✅ New client created: ${clientId} - ${institutionName}`);
        } else {
          // Update existing client
          client.connectionStatus = 'online';
          client.lastSeen = new Date();
          if (institutionName) client.institutionName = institutionName;
          if (institutionType) client.institutionType = institutionType;
          if (numSamples !== undefined) {
            client.statistics.totalSamples = numSamples;
          }
          
          await client.save();
          logger.info(`✅ Client reconnected: ${clientId}`);
        }

        // Track active connection
        activeConnections.set(socket.id, {
          clientId: clientId,
          institutionName: institutionName,
          connectedAt: new Date()
        });

        logger.info(`📊 Active connections: ${activeConnections.size}`);

        // Send current global model
        if (globalModel) {
          socket.emit('model:update', {
            modelId: globalModel.modelId,
            version: globalModel.version,
            architecture: globalModel.architecture,
            weights: globalModel.weights,
            roundNumber: currentRound,
            message: 'Global model synchronized'
          });
        }

        // Acknowledge registration
        socket.emit('client:registered', {
          success: true,
          clientId: clientId,
          institutionName: institutionName,
          currentRound: currentRound,
          totalClients: await Client.countDocuments(),
          message: 'Successfully registered with HEAL-Fed server'
        });

        // Broadcast to other clients
        socket.broadcast.emit('client:joined', {
          clientId: clientId,
          institutionName: institutionName
        });

        logger.info(`✅ Client registered: ${clientId} - ${institutionName}`);
      } catch (error) {
        logger.error('Error registering client:', error);
        socket.emit('error', { message: 'Registration failed', error: error.message });
      }
    });

    // ============================================
    // MODEL WEIGHT UPLOAD
    // ============================================
    socket.on('model:upload', async (data) => {
      try {
        const { clientId, weights, metrics, numSamples, roundNumber } = data;
        
        logger.info(`📤 Receiving weights from ${clientId} for round ${roundNumber}`);

        // Validate data
        if (!weights || !numSamples || roundNumber === undefined) {
          socket.emit('error', { message: 'Invalid upload data' });
          return;
        }

        // Add update to aggregation service
        const updateCount = aggregationService.addClientUpdate(roundNumber, {
          clientId,
          weights,
          metrics,
          numSamples,
          uploadedAt: new Date()
        });

        // Update client statistics
        await Client.findOneAndUpdate(
          { clientId },
          {
            $inc: { 'statistics.contributedRounds': 1 },
            $push: {
              roundHistory: {
                roundNumber,
                timestamp: new Date(),
                samplesSent: numSamples,
                localAccuracy: metrics?.accuracy,
                localLoss: metrics?.loss
              }
            },
            connectionStatus: 'training',
            lastSeen: new Date()
          }
        );

        // Acknowledge upload
        socket.emit('model:uploaded', {
          success: true,
          roundNumber,
          updateCount,
          message: `Update received (${updateCount} total)`
        });

        logger.info(`✅ Weights uploaded from ${clientId}. Total updates: ${updateCount}`);

        // Check if ready to aggregate
        const minClients = parseInt(process.env.FL_MIN_CLIENTS) || 2;
        
        if (aggregationService.isReadyToAggregate(roundNumber, minClients)) {
          logger.info(`🔄 Minimum clients reached. Starting aggregation for round ${roundNumber}`);
          await performAggregation(roundNumber, io);
        } else {
          // Notify waiting status
          io.emit('aggregation:waiting', {
            roundNumber,
            currentUpdates: updateCount,
            requiredUpdates: minClients
          });
        }

      } catch (error) {
        logger.error('Error processing model upload:', error);
        socket.emit('error', { message: 'Upload processing failed', error: error.message });
      }
    });

    // ============================================
    // TRAINING START REQUEST
    // ============================================
    socket.on('training:start', async (data) => {
      try {
        const { clientId } = data;
        
        logger.info(`🏋️ Client ${clientId} starting local training`);

        await Client.findOneAndUpdate(
          { clientId },
          { connectionStatus: 'training', lastSeen: new Date() }
        );

        socket.emit('training:started', {
          success: true,
          roundNumber: currentRound
        });

      } catch (error) {
        logger.error('Error starting training:', error);
        socket.emit('error', { message: 'Failed to start training' });
      }
    });

    // ============================================
    // HEARTBEAT / KEEP-ALIVE
    // ============================================
    socket.on('heartbeat', async (data) => {
      const { clientId } = data;
      
      await Client.findOneAndUpdate(
        { clientId },
        { lastSeen: new Date() }
      );

      socket.emit('heartbeat:ack', { timestamp: Date.now() });
    });

    // ============================================
    // DISCONNECT
    // ============================================
    socket.on('disconnect', async () => {
      const connInfo = activeConnections.get(socket.id);
      
      if (connInfo) {
        logger.info(`❌ Client disconnected: ${connInfo.clientId}`);
        
        await Client.findOneAndUpdate(
          { clientId: connInfo.clientId },
          { connectionStatus: 'offline', lastSeen: new Date() }
        );

        activeConnections.delete(socket.id);

        // Notify other clients
        socket.broadcast.emit('client:left', {
          clientId: connInfo.clientId
        });
      } else {
        logger.info(`❌ Unknown client disconnected: ${socket.id}`);
      }
    });

    // ============================================
    // ERROR HANDLING
    // ============================================
    socket.on('error', (error) => {
      logger.error(`Socket error: ${error.message}`);
    });
  });
}

/**
 * Perform model aggregation and broadcast updated global model
 * @param {number} roundNumber - Training round to aggregate
 * @param {SocketIO.Server} io - Socket.io instance
 */
async function performAggregation(roundNumber, io) {
  try {
    logger.info(`🔄 Starting aggregation for round ${roundNumber}`);

    // Start round tracking
    const roundStart = new Date();

    // Perform aggregation
    const aggregationResult = await aggregationService.aggregateRound(roundNumber);

    // Update global model
    if (!globalModel) {
      // Create initial model
      globalModel = new GlobalModel({
        modelId: 'heal-fed-global-v1',
        version: 1,
        architecture: { /* Will be set from first client */ },
        weights: aggregationResult.weights,
        trainingRound: roundNumber,
        numClients: aggregationResult.numClients,
        metrics: aggregationResult.metrics
      });
    } else {
      // Update existing model
      globalModel.weights = aggregationResult.weights;
      globalModel.trainingRound = roundNumber;
      globalModel.numClients = aggregationResult.numClients;
      globalModel.metrics = aggregationResult.metrics;
      globalModel.version += 1;
    }

    await globalModel.save();

    // Save round metadata
    const trainingRound = new TrainingRound({
      roundNumber,
      modelId: globalModel.modelId,
      startTime: roundStart,
      endTime: new Date(),
      status: 'completed',
      aggregationResult: {
        method: aggregationResult.aggregationMethod,
        totalClients: aggregationResult.numClients,
        totalSamples: aggregationResult.totalSamples,
        globalAccuracy: aggregationResult.metrics.accuracy,
        globalLoss: aggregationResult.metrics.loss
      }
    });

    await trainingRound.save();

    // Broadcast updated model to all clients
    io.emit('model:update', {
      modelId: globalModel.modelId,
      version: globalModel.version,
      weights: globalModel.weights,
      roundNumber: roundNumber + 1,
      metrics: aggregationResult.metrics,
      message: `Round ${roundNumber} completed. New global model available.`
    });

    // Increment round counter
    currentRound = roundNumber + 1;

    logger.info(`✅ Round ${roundNumber} aggregation completed. Moving to round ${currentRound}`);
    logger.info(`📊 Global metrics: Accuracy=${aggregationResult.metrics.accuracy?.toFixed(4)}, Loss=${aggregationResult.metrics.loss?.toFixed(4)}`);

  } catch (error) {
    logger.error(`Error performing aggregation for round ${roundNumber}:`, error);
    io.emit('aggregation:failed', {
      roundNumber,
      error: error.message
    });
  }
}

module.exports = socketHandler;
