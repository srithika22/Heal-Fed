/**
 * Federated Averaging (FedAvg) Service
 * Implements the core aggregation logic for federated learning
 */

// const tf = require('@tensorflow/tfjs-node'); // Optional - not needed for basic aggregation
const logger = require('../config/logger');

class AggregationService {
  constructor() {
    this.pendingUpdates = new Map(); // roundNumber -> [updates]
    this.aggregationMethod = process.env.FL_AGGREGATION_METHOD || 'fedavg';
  }

  /**
   * Add a client update to the pending updates pool
   * @param {number} roundNumber - Current training round
   * @param {Object} clientUpdate - Client's model update
   */
  addClientUpdate(roundNumber, clientUpdate) {
    if (!this.pendingUpdates.has(roundNumber)) {
      this.pendingUpdates.set(roundNumber, []);
    }
    
    const updates = this.pendingUpdates.get(roundNumber);
    updates.push(clientUpdate);
    
    logger.info(`Added update from client ${clientUpdate.clientId} for round ${roundNumber}. Total updates: ${updates.length}`);
    
    return updates.length;
  }

  /**
   * Federated Averaging Algorithm
   * w_global = Σ (n_k / n_total) * w_k
   * 
   * @param {Array} clientUpdates - Array of client weight updates
   * @returns {Object} Aggregated global weights
   */
  federatedAveraging(clientUpdates) {
    logger.info(`Starting FedAvg with ${clientUpdates.length} client updates`);

    if (clientUpdates.length === 0) {
      throw new Error('No client updates to aggregate');
    }

    // Calculate total samples
    const totalSamples = clientUpdates.reduce((sum, update) => sum + update.numSamples, 0);
    
    if (totalSamples === 0) {
      throw new Error('Total samples is zero');
    }

    // Initialize aggregated weights structure
    let aggregatedWeights = null;

    // Perform weighted averaging
    clientUpdates.forEach((update, idx) => {
      const weight = update.numSamples / totalSamples;
      const clientWeights = update.weights;

      logger.debug(`Client ${update.clientId}: ${update.numSamples} samples, weight: ${weight.toFixed(4)}`);

      if (idx === 0) {
        // Initialize with first client's structure
        aggregatedWeights = clientWeights.map(layerWeights => {
          return layerWeights.map(w => {
            if (Array.isArray(w)) {
              return w.map(val => val * weight);
            }
            return w * weight;
          });
        });
      } else {
        // Add subsequent clients' weighted contributions
        aggregatedWeights = aggregatedWeights.map((layerWeights, layerIdx) => {
          return layerWeights.map((w, wIdx) => {
            const clientLayerWeight = clientWeights[layerIdx][wIdx];
            if (Array.isArray(w)) {
              return w.map((val, vIdx) => val + clientLayerWeight[vIdx] * weight);
            }
            return w + clientLayerWeight * weight;
          });
        });
      }
    });

    logger.info('FedAvg aggregation completed successfully');
    
    return {
      weights: aggregatedWeights,
      numClients: clientUpdates.length,
      totalSamples: totalSamples,
      aggregationMethod: 'fedavg'
    };
  }

  /**
   * Aggregate pending updates for a specific round
   * @param {number} roundNumber - Training round to aggregate
   * @returns {Object} Aggregation result
   */
  async aggregateRound(roundNumber) {
    const updates = this.pendingUpdates.get(roundNumber);
    
    if (!updates || updates.length === 0) {
      throw new Error(`No updates available for round ${roundNumber}`);
    }

    logger.info(`Aggregating round ${roundNumber} with ${updates.length} updates`);

    try {
      let result;
      
      switch (this.aggregationMethod) {
        case 'fedavg':
          result = this.federatedAveraging(updates);
          break;
        
        case 'fedprox':
          // TODO: Implement FedProx (Federated Proximal)
          logger.warn('FedProx not implemented, falling back to FedAvg');
          result = this.federatedAveraging(updates);
          break;
        
        case 'clustered':
          // TODO: Implement Clustered FL
          logger.warn('Clustered FL not implemented, falling back to FedAvg');
          result = this.federatedAveraging(updates);
          break;
        
        default:
          result = this.federatedAveraging(updates);
      }

      // Calculate aggregated metrics
      const aggregatedMetrics = this.aggregateMetrics(updates);
      result.metrics = aggregatedMetrics;

      // Clear processed updates
      this.pendingUpdates.delete(roundNumber);

      logger.info(`Round ${roundNumber} aggregation complete. Global metrics:`, aggregatedMetrics);

      return result;
    } catch (error) {
      logger.error(`Error aggregating round ${roundNumber}:`, error);
      throw error;
    }
  }

  /**
   * Aggregate performance metrics from clients
   * @param {Array} clientUpdates - Client updates with metrics
   * @returns {Object} Aggregated metrics
   */
  aggregateMetrics(clientUpdates) {
    const totalSamples = clientUpdates.reduce((sum, u) => sum + u.numSamples, 0);
    
    const weightedSum = (metricName) => {
      return clientUpdates.reduce((sum, update) => {
        const weight = update.numSamples / totalSamples;
        return sum + (update.metrics[metricName] || 0) * weight;
      }, 0);
    };

    return {
      accuracy: weightedSum('accuracy'),
      loss: weightedSum('loss'),
      f1Score: weightedSum('f1Score'),
      precision: weightedSum('precision'),
      recall: weightedSum('recall')
    };
  }

  /**
   * Check if enough clients have submitted for a round
   * @param {number} roundNumber - Training round
   * @param {number} minClients - Minimum required clients
   * @returns {boolean} Whether ready to aggregate
   */
  isReadyToAggregate(roundNumber, minClients) {
    const updates = this.pendingUpdates.get(roundNumber);
    const count = updates ? updates.length : 0;
    return count >= minClients;
  }

  /**
   * Get current update count for a round
   * @param {number} roundNumber - Training round
   * @returns {number} Number of updates received
   */
  getUpdateCount(roundNumber) {
    const updates = this.pendingUpdates.get(roundNumber);
    return updates ? updates.length : 0;
  }

  /**
   * Clear all pending updates (cleanup)
   */
  clearAllUpdates() {
    this.pendingUpdates.clear();
    logger.info('Cleared all pending updates');
  }
}

// Singleton instance
const aggregationService = new AggregationService();

module.exports = aggregationService;
