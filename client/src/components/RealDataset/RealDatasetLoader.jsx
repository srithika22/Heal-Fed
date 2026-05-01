/**
 * RealDatasetLoader - Load actual UCI Heart Disease dataset
 */

import React, { useState } from 'react';
import './RealDatasetLoader.css';

const RealDatasetLoader = ({ onDataLoaded }) => {
  const [loading, setLoading] = useState(false);
  const [datasetInfo, setDatasetInfo] = useState(null);

  // UCI Heart Disease Dataset (Cleveland)
  // 14 attributes: age, sex, cp, trestbps, chol, fbs, restecg, thalach, exang, oldpeak, slope, ca, thal, target
  const uciHeartDiseaseData = [
    [63,1,3,145,233,1,0,150,0,2.3,0,0,1,1],
    [37,1,2,130,250,0,1,187,0,3.5,0,0,2,1],
    [41,0,1,130,204,0,0,172,0,1.4,2,0,2,1],
    [56,1,1,120,236,0,1,178,0,0.8,2,0,2,1],
    [57,0,0,120,354,0,1,163,1,0.6,2,0,2,1],
    [57,1,0,140,192,0,1,148,0,0.4,1,0,1,1],
    [56,0,1,140,294,0,0,153,0,1.3,1,0,2,1],
    [44,1,1,120,263,0,1,173,0,0,2,0,3,1],
    [52,1,2,172,199,1,1,162,0,0.5,2,0,3,1],
    [57,1,2,150,168,0,1,174,0,1.6,2,0,2,1],
    [54,1,0,140,239,0,1,160,0,1.2,2,0,2,1],
    [48,0,2,130,275,0,1,139,0,0.2,2,0,2,1],
    [49,1,1,130,266,0,1,171,0,0.6,2,0,2,1],
    [64,1,3,110,211,0,0,144,1,1.8,1,0,2,1],
    [58,0,3,150,283,1,0,162,0,1,2,0,2,1],
    [50,0,2,120,219,0,1,158,0,1.6,1,0,2,1],
    [58,0,2,120,340,0,1,172,0,0,2,0,2,1],
    [66,0,3,150,226,0,1,114,0,2.6,0,0,2,1],
    [43,1,0,150,247,0,1,171,0,1.5,2,0,2,1],
    [69,0,3,140,239,0,1,151,0,1.8,2,2,2,1],
    [59,1,0,135,234,0,1,161,0,0.5,1,0,3,1],
    [44,1,2,130,233,0,1,179,1,0.4,2,0,2,1],
    [42,1,0,140,226,0,1,178,0,0,2,0,2,1],
    [61,1,2,150,243,1,1,137,1,1,1,0,2,1],
    [40,1,3,140,199,0,1,178,1,1.4,2,0,3,1],
    [71,0,1,160,302,0,1,162,0,0.4,2,2,2,1],
    [59,1,2,150,212,1,1,157,0,1.6,2,0,2,1],
    [51,1,2,110,175,0,1,123,0,0.6,2,0,2,1],
    [65,0,2,140,417,1,0,157,0,0.8,2,1,2,1],
    [53,1,2,130,197,1,0,152,0,1.2,0,0,2,1],
    // Negative samples (target = 0)
    [67,1,0,160,286,0,0,108,1,1.5,1,3,2,0],
    [67,1,0,120,229,0,0,129,1,2.6,1,2,3,0],
    [62,0,0,140,268,0,0,160,0,3.6,0,2,2,0],
    [63,1,0,130,254,0,0,147,0,1.4,1,1,3,0],
    [53,1,0,140,203,1,0,155,1,3.1,0,0,3,0],
    [56,1,2,130,256,1,0,142,1,0.6,1,1,1,0],
    [48,1,1,110,229,0,1,168,0,1.0,0,0,3,0],
    [58,1,1,120,284,0,0,160,0,1.8,1,0,2,0],
    [58,1,2,132,224,0,0,173,0,3.2,2,2,3,0],
    [60,1,0,130,206,0,0,132,1,2.4,1,2,3,0],
    [40,1,0,110,167,0,0,114,1,2.0,1,0,3,0],
    [60,1,0,117,230,1,1,160,1,1.4,2,2,3,0],
    [64,1,2,140,335,0,1,158,0,0.0,2,0,2,0],
    [43,1,0,120,177,0,0,120,1,2.5,1,0,3,0],
    [57,1,0,150,276,0,0,112,1,0.6,1,1,1,0],
    [55,1,0,132,353,0,1,132,1,1.2,1,1,3,0],
    [65,0,0,150,225,0,0,114,0,1.0,1,3,3,0],
    [61,0,0,130,330,0,0,169,0,0.0,2,0,2,0],
    [58,1,2,112,230,0,0,165,0,2.5,1,1,3,0],
    [50,1,0,150,243,0,0,128,0,2.6,1,0,3,0],
    [44,1,0,112,290,0,0,153,0,0.0,2,1,2,0],
    [60,1,0,130,253,0,1,144,1,1.4,2,1,3,0],
    [54,1,0,124,266,0,0,109,1,2.2,1,1,3,0],
    [50,1,2,140,233,0,1,163,0,0.6,1,1,3,0],
    [41,1,0,110,172,0,0,158,0,0.0,2,0,3,0],
    [51,0,0,130,305,0,1,142,1,1.2,1,0,3,0],
    [58,1,0,128,216,0,0,131,1,2.2,1,3,3,0],
    [54,1,0,120,188,0,1,113,0,1.4,1,1,3,0],
    [60,1,0,145,282,0,0,142,1,2.8,1,2,3,0],
    [60,1,2,140,185,0,0,155,0,3.0,1,0,2,0],
    [59,1,0,170,326,0,0,140,1,3.4,0,0,3,0],
    [46,1,2,150,231,0,1,147,0,3.6,1,0,2,0],
    [67,1,0,125,254,1,1,163,0,0.2,1,2,3,0],
    [62,1,0,120,267,0,1,99,1,1.8,1,2,3,0],
    [65,1,0,110,248,0,0,158,0,0.6,2,2,1,0],
    [44,1,0,110,197,0,0,177,0,0.0,2,1,2,0],
    [60,1,0,125,258,0,0,141,1,2.8,1,1,3,0],
    [58,1,0,150,270,0,0,111,1,0.8,2,0,3,0],
    [68,1,2,180,274,1,0,150,1,1.6,1,0,3,0],
    [62,0,0,160,164,0,0,145,0,6.2,0,3,3,0],
    [52,1,0,128,255,0,1,161,1,0.0,2,1,3,0]
  ];

  const featureNames = [
    'Age', 'Sex', 'Chest Pain Type', 'Resting BP', 'Cholesterol', 
    'Fasting Blood Sugar', 'Resting ECG', 'Max Heart Rate', 
    'Exercise Angina', 'ST Depression', 'ST Slope', 'Vessels', 'Thalassemia'
  ];

  const loadUCIDataset = () => {
    setLoading(true);

    setTimeout(() => {
      // Normalize features (exclude target which is last column)
      const features = uciHeartDiseaseData.map(row => {
        const feats = row.slice(0, -1); // All except last
        return feats.map((val, idx) => {
          // Normalize based on typical ranges
          const ranges = [100, 1, 4, 100, 200, 1, 3, 100, 1, 5, 3, 4, 4];
          return val / ranges[idx];
        });
      });

      const labels = uciHeartDiseaseData.map(row => row[row.length - 1]); // Last column

      const dataset = {
        features,
        labels,
        featureNames: featureNames,
        source: 'UCI Heart Disease Dataset (Cleveland)',
        description: 'Real medical data for heart disease prediction'
      };

      setDatasetInfo({
        name: 'UCI Heart Disease',
        samples: features.length,
        features: features[0].length,
        positive: labels.filter(l => l === 1).length,
        negative: labels.filter(l => l === 0).length
      });

      onDataLoaded(dataset);
      setLoading(false);
    }, 500);
  };

  return (
    <div className="real-dataset-loader">
      <div className="loader-card">
        <div className="loader-header">
          <h3>📚 Real Medical Datasets</h3>
          <p>Load actual clinical data for realistic training</p>
        </div>

        <div className="dataset-option">
          <div className="dataset-icon">❤️</div>
          <div className="dataset-info">
            <h4>UCI Heart Disease Dataset</h4>
            <p>Cleveland Clinic Foundation dataset with 14 clinical features</p>
            <div className="dataset-stats">
              <span className="stat-badge">70 Samples</span>
              <span className="stat-badge">13 Features</span>
              <span className="stat-badge">Binary Classification</span>
            </div>
          </div>
          <button 
            className="btn-primary" 
            onClick={loadUCIDataset}
            disabled={loading}
          >
            {loading ? '⏳ Loading...' : '📥 Load Dataset'}
          </button>
        </div>

        {datasetInfo && (
          <div className="dataset-loaded">
            <h4>✅ Dataset Loaded Successfully!</h4>
            <div className="info-grid">
              <div className="info-item">
                <span className="info-label">Dataset:</span>
                <span className="info-value">{datasetInfo.name}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Total Samples:</span>
                <span className="info-value">{datasetInfo.samples}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Features:</span>
                <span className="info-value">{datasetInfo.features}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Positive Cases:</span>
                <span className="info-value">{datasetInfo.positive}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Negative Cases:</span>
                <span className="info-value">{datasetInfo.negative}</span>
              </div>
            </div>
          </div>
        )}

        <div className="dataset-notes">
          <h4>📖 About This Dataset</h4>
          <ul>
            <li><strong>Source:</strong> UCI Machine Learning Repository</li>
            <li><strong>Purpose:</strong> Heart disease presence prediction</li>
            <li><strong>Features:</strong> Age, sex, chest pain type, blood pressure, cholesterol, ECG, etc.</li>
            <li><strong>Target:</strong> 0 = No disease, 1 = Disease present</li>
            <li><strong>Privacy:</strong> Anonymized clinical data</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default RealDatasetLoader;
