/**
 * TensorFlow.js Service - Client-side ML operations
 */

import * as tf from '@tensorflow/tfjs';

class TensorFlowService {
  constructor() {
    this.model = null;
    this.isModelReady = false;
  }

  /**
   * Initialize TensorFlow.js backend
   */
  async initialize() {
    try {
      await tf.ready();
      console.log('✅ TensorFlow.js initialized');
      console.log('Backend:', tf.getBackend());
      console.log('Memory:', tf.memory());
      return true;
    } catch (error) {
      console.error('Failed to initialize TensorFlow:', error);
      return false;
    }
  }

  /**
   * Create a simple neural network for binary classification
   * (e.g., cardiac risk: high/low)
   */
  createModel(inputShape = 13) {
    console.log(`Creating model with input shape: ${inputShape}`);

    const model = tf.sequential({
      layers: [
        tf.layers.dense({
          inputShape: [inputShape],
          units: 64,
          activation: 'relu',
          kernelInitializer: 'heNormal'
        }),
        tf.layers.dropout({ rate: 0.2 }),
        tf.layers.dense({
          units: 32,
          activation: 'relu',
          kernelInitializer: 'heNormal'
        }),
        tf.layers.dropout({ rate: 0.2 }),
        tf.layers.dense({
          units: 16,
          activation: 'relu'
        }),
        tf.layers.dense({
          units: 1,
          activation: 'sigmoid'
        })
      ]
    });

    model.compile({
      optimizer: tf.train.adam(0.001),
      loss: 'binaryCrossentropy',
      metrics: ['accuracy']
    });

    this.model = model;
    this.isModelReady = true;

    console.log('✅ Model created successfully');
    model.summary();

    return model;
  }

  /**
   * Load global model weights from server
   */
  async loadGlobalWeights(weights) {
    if (!this.model) {
      console.error('Model not initialized');
      return false;
    }

    try {
      // Convert weights to tensors and set
      const weightTensors = weights.map(layerWeights => {
        return layerWeights.map(w => tf.tensor(w));
      });

      this.model.setWeights(weightTensors.flat());
      
      console.log('✅ Global weights loaded');
      return true;
    } catch (error) {
      console.error('Error loading global weights:', error);
      return false;
    }
  }

  /**
   * Train model locally on client data
   */
  async trainLocal(features, labels, options = {}) {
    if (!this.model) {
      throw new Error('Model not initialized');
    }

    const {
      epochs = 5,
      batchSize = 32,
      validationSplit = 0.2,
      onEpochEnd = null
    } = options;

    console.log(`🏋️ Starting local training: ${epochs} epochs`);

    // Convert data to tensors
    const xs = tf.tensor2d(features);
    const ys = tf.tensor2d(labels, [labels.length, 1]);

    try {
      const history = await this.model.fit(xs, ys, {
        epochs,
        batchSize,
        validationSplit,
        shuffle: true,
        callbacks: {
          onEpochEnd: (epoch, logs) => {
            console.log(`Epoch ${epoch + 1}/${epochs}`);
            console.log(`  Loss: ${logs.loss.toFixed(4)}, Acc: ${logs.acc.toFixed(4)}`);
            console.log(`  Val Loss: ${logs.val_loss.toFixed(4)}, Val Acc: ${logs.val_acc.toFixed(4)}`);
            
            if (onEpochEnd) {
              onEpochEnd(epoch, logs);
            }
          }
        }
      });

      // Cleanup tensors
      xs.dispose();
      ys.dispose();

      console.log('✅ Local training completed');

      // Return final metrics
      const finalMetrics = {
        accuracy: history.history.acc[history.history.acc.length - 1],
        loss: history.history.loss[history.history.loss.length - 1],
        val_accuracy: history.history.val_acc[history.history.val_acc.length - 1],
        val_loss: history.history.val_loss[history.history.val_loss.length - 1]
      };

      return {
        history,
        metrics: finalMetrics
      };

    } catch (error) {
      xs.dispose();
      ys.dispose();
      throw error;
    }
  }

  /**
   * Extract model weights for upload
   */
  getWeights() {
    if (!this.model) {
      throw new Error('Model not initialized');
    }

    const weights = this.model.getWeights();
    
    // Convert tensors to arrays for transmission
    const weightArrays = weights.map(tensor => {
      const arr = tensor.arraySync();
      return arr;
    });

    console.log(`📦 Extracted ${weightArrays.length} weight layers`);

    return weightArrays;
  }

  /**
   * Apply differential privacy to gradients
   */
  applyDifferentialPrivacy(weights, epsilon = 1.0, clipNorm = 1.0) {
    console.log(`🔒 Applying differential privacy (ε=${epsilon})`);

    // Helper to flatten nested arrays
    const flatten = (arr) => {
      return arr.flat(Infinity).filter(x => typeof x === 'number');
    };

    // Helper to add Gaussian noise
    const addGaussianNoise = (value, scale) => {
      // Box-Muller transform for Gaussian noise
      const u1 = Math.random();
      const u2 = Math.random();
      const noise = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
      return value + noise * scale;
    };

    // Recursively apply noise to nested arrays
    const applyNoiseRecursive = (arr, noiseScale) => {
      if (Array.isArray(arr)) {
        return arr.map(item => applyNoiseRecursive(item, noiseScale));
      } else if (typeof arr === 'number') {
        return addGaussianNoise(arr, noiseScale);
      }
      return arr;
    };

    const noisyWeights = weights.map(layerWeight => {
      // Flatten to calculate global norm
      const flatWeights = flatten(layerWeight);
      const norm = Math.sqrt(flatWeights.reduce((sum, val) => sum + val * val, 0));
      
      // Clip weights
      const clipFactor = Math.min(1.0, clipNorm / (norm + 1e-7));
      const clippedWeight = applyNoiseRecursive(layerWeight, 0).map(x => 
        typeof x === 'number' ? x * clipFactor : x
      );

      // Add noise
      const noiseScale = clipNorm / epsilon;
      return applyNoiseRecursive(clippedWeight, noiseScale);
    });

    console.log('✅ Differential privacy applied');
    return noisyWeights;
  }

  /**
   * Evaluate model on test data
   */
  async evaluate(features, labels) {
    if (!this.model) {
      throw new Error('Model not initialized');
    }

    const xs = tf.tensor2d(features);
    const ys = tf.tensor2d(labels, [labels.length, 1]);

    try {
      const result = this.model.evaluate(xs, ys);
      
      const loss = await result[0].data();
      const accuracy = await result[1].data();

      xs.dispose();
      ys.dispose();
      result.forEach(tensor => tensor.dispose());

      return {
        loss: loss[0],
        accuracy: accuracy[0]
      };
    } catch (error) {
      xs.dispose();
      ys.dispose();
      throw error;
    }
  }

  /**
   * Predict on new data
   */
  async predict(features) {
    if (!this.model) {
      throw new Error('Model not initialized');
    }

    const xs = tf.tensor2d([features]);
    const prediction = this.model.predict(xs);
    const result = await prediction.data();

    xs.dispose();
    prediction.dispose();

    return result[0];
  }

  /**
   * Predict probabilities and classes for a batch of samples
   */
  async predictBatch(featureMatrix, threshold = 0.5) {
    if (!this.model) {
      throw new Error('Model not initialized');
    }

    if (!Array.isArray(featureMatrix) || featureMatrix.length === 0) {
      return [];
    }

    const xs = tf.tensor2d(featureMatrix);

    try {
      const predictions = this.model.predict(xs);
      const probabilities = await predictions.data();

      predictions.dispose();
      xs.dispose();

      return Array.from(probabilities).map((probability) => ({
        probability,
        predictedLabel: probability >= threshold ? 1 : 0
      }));
    } catch (error) {
      xs.dispose();
      throw error;
    }
  }

  /**
   * Get memory usage
   */
  getMemoryInfo() {
    return tf.memory();
  }

  /**
   * Dispose model and free memory
   */
  dispose() {
    if (this.model) {
      this.model.dispose();
      this.model = null;
      this.isModelReady = false;
      console.log('🧹 Model disposed');
    }
  }
}

const tensorflowService = new TensorFlowService();
export default tensorflowService;
