import React, { useState, useEffect } from 'react';
import tensorflowService from '../../services/tensorflowService';
import socketService from '../../services/socketService';
import TrainingChart from '../Charts/TrainingChart';
import { exportTrainingReport, exportMetricsCSV } from '../../utils/exportUtils';
import './Training.css';

const Training = ({ clientId, localDataset, onTrainingComplete, notificationManager }) => {
  const [trainingStatus, setTrainingStatus] = useState('idle'); // idle, training, uploading, completed
  const [currentRound, setCurrentRound] = useState(0);
  const [trainingProgress, setTrainingProgress] = useState([]);
  const [currentEpoch, setCurrentEpoch] = useState(0);
  const [totalEpochs, setTotalEpochs] = useState(5);
  const [localMetrics, setLocalMetrics] = useState(null);
  const [predictionResults, setPredictionResults] = useState([]);
  const [predictionSummary, setPredictionSummary] = useState(null);
  const [globalModelInfo, setGlobalModelInfo] = useState(null);

  useEffect(() => {
    // Initialize TensorFlow
    tensorflowService.initialize();

    // Listen for global model updates
    socketService.onModelUpdate((data) => {
      console.log('Received global model update:', data);
      setGlobalModelInfo(data);
      setCurrentRound(data.roundNumber);
    });

    return () => {
      socketService.offModelUpdate();
    };
  }, []);

  const handleStartTraining = async () => {
    if (!localDataset) {
      alert('Please upload local dataset first');
      return;
    }

    if (trainingStatus === 'training') {
      alert('Training already in progress');
      return;
    }

    setTrainingStatus('training');
    setTrainingProgress([]);
    setLocalMetrics(null);
    setPredictionResults([]);
    setPredictionSummary(null);

    try {
      // Create or reinitialize model
      if (!tensorflowService.isModelReady) {
        const numFeatures = localDataset.features[0].length;
        tensorflowService.createModel(numFeatures);
      }

      // Load global weights if available
      if (globalModelInfo?.weights) {
        await tensorflowService.loadGlobalWeights(globalModelInfo.weights);
        console.log('Loaded global weights');
      }

      // Notify server
      socketService.startTraining(clientId);

      // Train locally
      console.log(`Starting training on ${localDataset.features.length} samples`);

      const result = await tensorflowService.trainLocal(
        localDataset.features,
        localDataset.labels,
        {
          epochs: totalEpochs,
          batchSize: 32,
          validationSplit: 0.2,
          onEpochEnd: (epoch, logs) => {
            setCurrentEpoch(epoch + 1);
            setTrainingProgress(prev => [...prev, {
              epoch: epoch + 1,
              loss: logs.loss,
              accuracy: logs.acc,
              val_loss: logs.val_loss,
              val_accuracy: logs.val_acc
            }]);
          }
        }
      );

      console.log('Training completed:', result.metrics);
      setLocalMetrics(result.metrics);

      // Generate prediction output on local training data for demo/reporting
      const batchPredictions = await tensorflowService.predictBatch(localDataset.features);
      const detailedPredictions = batchPredictions.map((prediction, index) => {
        const actualLabel = Number(localDataset.labels[index]);
        const predictedLabel = prediction.predictedLabel;

        return {
          index: index + 1,
          probability: prediction.probability,
          predictedLabel,
          actualLabel,
          isCorrect: predictedLabel === actualLabel
        };
      });

      const correctCount = detailedPredictions.filter((entry) => entry.isCorrect).length;
      const totalCount = detailedPredictions.length;
      const truePositive = detailedPredictions.filter((entry) => entry.predictedLabel === 1 && entry.actualLabel === 1).length;
      const trueNegative = detailedPredictions.filter((entry) => entry.predictedLabel === 0 && entry.actualLabel === 0).length;
      const falsePositive = detailedPredictions.filter((entry) => entry.predictedLabel === 1 && entry.actualLabel === 0).length;
      const falseNegative = detailedPredictions.filter((entry) => entry.predictedLabel === 0 && entry.actualLabel === 1).length;

      setPredictionResults(detailedPredictions);
      setPredictionSummary({
        totalCount,
        correctCount,
        accuracy: totalCount > 0 ? correctCount / totalCount : 0,
        truePositive,
        trueNegative,
        falsePositive,
        falseNegative
      });

      // Get trained weights
      let weights = tensorflowService.getWeights();

      // Apply differential privacy
      const dpEnabled = true; // TODO: Make configurable
      if (dpEnabled) {
        weights = tensorflowService.applyDifferentialPrivacy(weights, 1.0, 1.0);
      }

      // Upload to server
      setTrainingStatus('uploading');

      await socketService.uploadModelWeights({
        clientId,
        weights,
        metrics: {
          accuracy: result.metrics.accuracy,
          loss: result.metrics.loss,
          val_accuracy: result.metrics.val_accuracy,
          val_loss: result.metrics.val_loss
        },
        numSamples: localDataset.features.length,
        roundNumber: currentRound
      });

      console.log('Weights uploaded successfully');
      setTrainingStatus('completed');

      // Call completion callback
      if (onTrainingComplete) {
        onTrainingComplete({
          roundNumber: currentRound + 1,
          startTime: new Date(Date.now() - (totalEpochs * 2000)).toISOString(), // Approximate
          endTime: new Date().toISOString(),
          metrics: result.metrics,
          participants: 1,
          status: 'completed'
        });
      }

      // Show memory info
      const memInfo = tensorflowService.getMemoryInfo();
      console.log('TensorFlow Memory:', memInfo);

    } catch (error) {
      console.error('Training error:', error);
      alert(`Training failed: ${error.message}`);
      setTrainingStatus('idle');
    }
  };

  const handleReset = () => {
    setTrainingStatus('idle');
    setTrainingProgress([]);
    setCurrentEpoch(0);
    setLocalMetrics(null);
    setPredictionResults([]);
    setPredictionSummary(null);
  };

  const handleExportReport = () => {
    const trainingData = {
      clientId,
      institutionName: 'Your Institution',
      trainingProgress,
      localMetrics,
      globalMetrics: globalModelInfo?.metrics,
      predictionSummary
    };
    exportTrainingReport(trainingData);
  };

  const handleExportCSV = () => {
    exportMetricsCSV(trainingProgress);
  };

  return (
    <div className="training">
      <div className="training-header">
        <h2>🏋️ Local Training</h2>
        <div className="round-info">Current Round: <strong>#{currentRound}</strong></div>
      </div>

      {/* Training Controls */}
      <div className="card controls-card">
        <h3>Training Controls</h3>
        
        <div className="training-config">
          <div className="config-item">
            <label>Local Epochs:</label>
            <input
              type="number"
              value={totalEpochs}
              onChange={(e) => setTotalEpochs(parseInt(e.target.value))}
              min="1"
              max="50"
              disabled={trainingStatus === 'training'}
            />
          </div>
          <div className="config-item">
            <label>Dataset Size:</label>
            <span className="config-value">
              {localDataset ? localDataset.features.length : 0} samples
            </span>
          </div>
        </div>

        <div className="button-group">
          <button
            className="btn-primary btn-large"
            onClick={handleStartTraining}
            disabled={!localDataset || trainingStatus === 'training' || trainingStatus === 'uploading'}
          >
            {trainingStatus === 'training' ? '⏳ Training...' :
             trainingStatus === 'uploading' ? '📤 Uploading...' :
             '🚀 Start Local Training'}
          </button>

          {trainingStatus === 'completed' && (
            <>
              <button className="btn-secondary" onClick={handleReset}>
                🔄 Reset
              </button>
              <button className="btn-success" onClick={handleExportReport}>
                📥 Export Report (JSON)
              </button>
              <button className="btn-success" onClick={handleExportCSV}>
                📊 Export Metrics (CSV)
              </button>
            </>
          )}
        </div>

        {!localDataset && (
          <div className="warning-box">
            ⚠️ Please upload local dataset in the Data tab first
          </div>
        )}
      </div>

      {/* Training Progress */}
      {trainingStatus !== 'idle' && (
        <div className="card progress-card">
          <h3>Training Progress</h3>
          
          <div className="progress-bar-container">
            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{
                  width: `${(currentEpoch / totalEpochs) * 100}%`
                }}
              />
            </div>
            <div className="progress-text">
              Epoch {currentEpoch} / {totalEpochs}
            </div>
          </div>

          {trainingProgress.length > 0 && (
            <div className="progress-table">
              <table>
                <thead>
                  <tr>
                    <th>Epoch</th>
                    <th>Loss</th>
                    <th>Accuracy</th>
                    <th>Val Loss</th>
                    <th>Val Accuracy</th>
                  </tr>
                </thead>
                <tbody>
                  {trainingProgress.slice(-5).reverse().map((entry) => (
                    <tr key={entry.epoch}>
                      <td>{entry.epoch}</td>
                      <td>{entry.loss.toFixed(4)}</td>
                      <td>{(entry.accuracy * 100).toFixed(2)}%</td>
                      <td>{entry.val_loss.toFixed(4)}</td>
                      <td>{(entry.val_accuracy * 100).toFixed(2)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Final Metrics */}
      {localMetrics && (
        <div className="card metrics-card">
          <h3>✅ Training Completed</h3>
          
          <div className="final-metrics">
            <div className="metric-box">
              <div className="metric-label">Final Accuracy</div>
              <div className="metric-value">
                {(localMetrics.accuracy * 100).toFixed(2)}%
              </div>
            </div>
            <div className="metric-box">
              <div className="metric-label">Final Loss</div>
              <div className="metric-value">
                {localMetrics.loss.toFixed(4)}
              </div>
            </div>
            <div className="metric-box">
              <div className="metric-label">Val Accuracy</div>
              <div className="metric-value">
                {(localMetrics.val_accuracy * 100).toFixed(2)}%
              </div>
            </div>
            <div className="metric-box">
              <div className="metric-label">Val Loss</div>
              <div className="metric-value">
                {localMetrics.val_loss.toFixed(4)}
              </div>
            </div>
          </div>

          <div className="success-message">
            🎉 Model weights uploaded to aggregation server with differential privacy!
          </div>
        </div>
      )}

      {/* Training Data Predictions */}
      {predictionSummary && (
        <div className="card predictions-card">
          <h3>🔍 Prediction Output (Training Data)</h3>

          <div className="prediction-summary-grid">
            <div className="metric-box">
              <div className="metric-label">Total Predictions</div>
              <div className="metric-value">{predictionSummary.totalCount}</div>
            </div>
            <div className="metric-box">
              <div className="metric-label">Correct Predictions</div>
              <div className="metric-value">{predictionSummary.correctCount}</div>
            </div>
            <div className="metric-box">
              <div className="metric-label">Prediction Accuracy</div>
              <div className="metric-value">{(predictionSummary.accuracy * 100).toFixed(2)}%</div>
            </div>
            <div className="metric-box">
              <div className="metric-label">FP / FN</div>
              <div className="metric-value">
                {predictionSummary.falsePositive} / {predictionSummary.falseNegative}
              </div>
            </div>
          </div>

          <div className="progress-table prediction-table">
            <table>
              <thead>
                <tr>
                  <th>Sample #</th>
                  <th>Predicted Probability</th>
                  <th>Predicted Class</th>
                  <th>Actual Class</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {predictionResults.slice(0, 20).map((entry) => (
                  <tr key={entry.index}>
                    <td>{entry.index}</td>
                    <td>{entry.probability.toFixed(4)}</td>
                    <td>{entry.predictedLabel}</td>
                    <td>{entry.actualLabel}</td>
                    <td className={entry.isCorrect ? 'status-correct' : 'status-wrong'}>
                      {entry.isCorrect ? 'Correct' : 'Wrong'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {predictionResults.length > 20 && (
            <p className="prediction-note">
              Showing first 20 of {predictionResults.length} predictions.
            </p>
          )}
        </div>
      )}

      {/* Training Visualization */}
      {trainingProgress.length > 0 && (
        <TrainingChart 
          metrics={trainingProgress} 
          title="Local Training Metrics"
        />
      )}

      {/* Global Model Info */}
      {globalModelInfo && (
        <div className="card global-model-card">
          <h3>🌐 Global Model Information</h3>
          
          <div className="model-info-grid">
            <div className="info-item">
              <span className="info-label">Model ID:</span>
              <span className="info-value">{globalModelInfo.modelId}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Version:</span>
              <span className="info-value">v{globalModelInfo.version}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Round:</span>
              <span className="info-value">#{globalModelInfo.roundNumber}</span>
            </div>
            {globalModelInfo.metrics && (
              <>
                <div className="info-item">
                  <span className="info-label">Global Accuracy:</span>
                  <span className="info-value">
                    {(globalModelInfo.metrics.accuracy * 100).toFixed(2)}%
                  </span>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Training;
