import React, { useState, useRef } from 'react';
import RealDatasetLoader from '../RealDataset/RealDatasetLoader';
import DataQualityAnalyzer from '../DataQuality/DataQualityAnalyzer';
import './DataUpload.css';

const DataUpload = ({ clientId, onDataUploaded }) => {
  const [uploadStatus, setUploadStatus] = useState('idle'); // idle, processing, completed
  const [datasetInfo, setDatasetInfo] = useState(null);
  const [sampleData, setSampleData] = useState(null);
  const [currentDataset, setCurrentDataset] = useState(null);
  const fileInputRef = useRef(null);

  const parseCSV = (text) => {
    const lines = text.trim().split('\n');
    const headers = lines[0].split(',').map(h => h.trim());
    
    const data = [];
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',');
      if (values.length === headers.length) {
        data.push(values.map(v => v.trim()));
      }
    }
    
    return { headers, data };
  };

  const processDataset = (parsedData) => {
    // Assume last column is the label, rest are features
    const features = [];
    const labels = [];
    
    parsedData.data.forEach(row => {
      const feature = row.slice(0, -1).map(v => parseFloat(v));
      const label = parseFloat(row[row.length - 1]);
      
      // Check if all values are valid numbers
      if (!feature.some(isNaN) && !isNaN(label)) {
        features.push(feature);
        labels.push(label);
      }
    });

    return { features, labels, headers: parsedData.headers };
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (file.type !== 'text/csv' && !file.name.endsWith('.csv')) {
      alert('Please upload a CSV file');
      return;
    }

    setUploadStatus('processing');
    
    try {
      const text = await file.text();
      const parsedData = parseCSV(text);
      
      if (parsedData.data.length === 0) {
        alert('No data found in CSV file');
        setUploadStatus('idle');
        return;
      }

      const dataset = processDataset(parsedData);
      
      if (dataset.features.length === 0) {
        alert('No valid numerical data found. Please check your CSV format.');
        setUploadStatus('idle');
        return;
      }

      // Store in local storage (for demo purposes)
      localStorage.setItem(`healfed_dataset_${clientId}`, JSON.stringify({
        features: dataset.features,
        labels: dataset.labels
      }));

      setDatasetInfo({
        fileName: file.name,
        numSamples: dataset.features.length,
        numFeatures: dataset.features[0].length,
        headers: dataset.headers,
        fileSize: (file.size / 1024).toFixed(2) + ' KB'
      });

      setSampleData({
        features: dataset.features.slice(0, 5),
        labels: dataset.labels.slice(0, 5)
      });

      setCurrentDataset({
        features: dataset.features,
        labels: dataset.labels
      });

      setUploadStatus('completed');

      // Notify parent component
      if (onDataUploaded) {
        onDataUploaded({
          features: dataset.features,
          labels: dataset.labels
        });
      }

      console.log(`✅ Dataset loaded: ${dataset.features.length} samples`);
    } catch (error) {
      console.error('Error processing file:', error);
      alert(`Error processing file: ${error.message}`);
      setUploadStatus('idle');
    }
  };

  const handleGenerateSynthetic = () => {
    // Generate synthetic cardiac risk data (for demo/testing)
    const numSamples = 100;
    const numFeatures = 13;
    
    const features = [];
    const labels = [];

    for (let i = 0; i < numSamples; i++) {
      const feature = [];
      
      // Generate random features (normalized between 0 and 1)
      for (let j = 0; j < numFeatures; j++) {
        feature.push(Math.random());
      }
      
      // Generate label based on simple rule
      const risk = feature.reduce((a, b) => a + b, 0) / numFeatures;
      const label = risk > 0.5 ? 1 : 0;
      
      features.push(feature);
      labels.push(label);
    }

    // Store dataset
    localStorage.setItem(`healfed_dataset_${clientId}`, JSON.stringify({
      features,
      labels
    }));

    setDatasetInfo({
      fileName: 'synthetic_data.csv',
      numSamples: features.length,
      numFeatures: features[0].length,
      headers: Array.from({ length: numFeatures }, (_, i) => `feature_${i + 1}`).concat(['target']),
      fileSize: 'Generated'
    });

    setSampleData({
      features: features.slice(0, 5),
      labels: labels.slice(0, 5)
    });

    setCurrentDataset({
      features,
      labels
    });

    setUploadStatus('completed');

    if (onDataUploaded) {
      onDataUploaded({ features, labels });
    }

    console.log('✅ Synthetic dataset generated');
  };

  const handleClearData = () => {
    localStorage.removeItem(`healfed_dataset_${clientId}`);
    setDatasetInfo(null);
    setSampleData(null);
    setCurrentDataset(null);
    setUploadStatus('idle');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    if (onDataUploaded) {
      onDataUploaded(null);
    }
  };

  const handleRealDatasetLoaded = (dataset) => {
    // Real dataset already has features and labels
    const { features, labels } = dataset;

    // Store dataset
    localStorage.setItem(`healfed_dataset_${clientId}`, JSON.stringify({
      features,
      labels
    }));

    setDatasetInfo({
      fileName: dataset.source || 'UCI Heart Disease Dataset',
      numSamples: features.length,
      numFeatures: features[0].length,
      headers: dataset.featureNames ? [...dataset.featureNames, 'target'] : [],
      fileSize: 'Real Data'
    });

    setSampleData({
      features: features.slice(0, 5),
      labels: labels.slice(0, 5)
    });

    setCurrentDataset({
      features,
      labels
    });

    setUploadStatus('completed');

    if (onDataUploaded) {
      onDataUploaded({ features, labels });
    }

    console.log('✅ Real dataset loaded:', dataset.source);
  };

  return (
    <div className="data-upload">
      <div className="data-header">
        <h2>📁 Data Management</h2>
        <p className="data-subtitle">Upload your local dataset for federated training</p>
      </div>

      {/* Upload Section */}
      <div className="card upload-card">
        <h3>Upload Local Dataset</h3>
        
        <div className="upload-options">
          <div className="upload-area">
            <input
              type="file"
              ref={fileInputRef}
              accept=".csv"
              onChange={handleFileUpload}
              style={{ display: 'none' }}
              id="file-upload"
            />
            <label htmlFor="file-upload" className="upload-label">
              <div className="upload-icon">📤</div>
              <div className="upload-text">
                <strong>Click to upload CSV file</strong>
                <p>or drag and drop</p>
              </div>
            </label>
          </div>

          <div className="or-divider">OR</div>

          <button
            className="btn-secondary btn-large"
            onClick={handleGenerateSynthetic}
          >
            🧪 Generate Synthetic Data
          </button>
        </div>

        <div className="data-format-info">
          <h4>📋 Expected Format:</h4>
          <ul>
            <li>CSV file with numerical data</li>
            <li>Last column should be the target/label (0 or 1)</li>
            <li>All other columns are features</li>
            <li>No missing values</li>
          </ul>
          <p className="format-example">
            Example: <code>feature1,feature2,feature3,...,target</code>
          </p>
        </div>
      </div>

      {/* Real Dataset Loader */}
      <RealDatasetLoader onDataLoaded={handleRealDatasetLoaded} />

      {/* Processing Status */}
      {uploadStatus === 'processing' && (
        <div className="card processing-card">
          <div className="processing-animation">⏳</div>
          <p>Processing dataset...</p>
        </div>
      )}

      {/* Dataset Info */}
      {datasetInfo && uploadStatus === 'completed' && (
        <>
          <div className="card info-card">
            <h3>✅ Dataset Loaded Successfully</h3>
            
            <div className="dataset-stats">
              <div className="stat-item">
                <span className="stat-icon">📄</span>
                <div>
                  <div className="stat-label">File Name</div>
                  <div className="stat-value">{datasetInfo.fileName}</div>
                </div>
              </div>

              <div className="stat-item">
                <span className="stat-icon">📊</span>
                <div>
                  <div className="stat-label">Samples</div>
                  <div className="stat-value">{datasetInfo.numSamples}</div>
                </div>
              </div>

              <div className="stat-item">
                <span className="stat-icon">🔢</span>
                <div>
                  <div className="stat-label">Features</div>
                  <div className="stat-value">{datasetInfo.numFeatures}</div>
                </div>
              </div>

              <div className="stat-item">
                <span className="stat-icon">💾</span>
                <div>
                  <div className="stat-label">Size</div>
                  <div className="stat-value">{datasetInfo.fileSize}</div>
                </div>
              </div>
            </div>

            <button className="btn-danger" onClick={handleClearData}>
              🗑️ Clear Dataset
            </button>
          </div>

          {/* Sample Data Preview */}
          <div className="card sample-card">
            <h3>👀 Data Preview (First 5 samples)</h3>
            
            <div className="sample-table-container">
              <table className="sample-table">
                <thead>
                  <tr>
                    <th>#</th>
                    {datasetInfo.headers.slice(0, 5).map((header, i) => (
                      <th key={i}>{header}</th>
                    ))}
                    {datasetInfo.headers.length > 5 && <th>...</th>}
                    <th>{datasetInfo.headers[datasetInfo.headers.length - 1]}</th>
                  </tr>
                </thead>
                <tbody>
                  {sampleData.features.map((row, i) => (
                    <tr key={i}>
                      <td>{i + 1}</td>
                      {row.slice(0, 5).map((val, j) => (
                        <td key={j}>{val.toFixed(3)}</td>
                      ))}
                      {row.length > 5 && <td>...</td>}
                      <td className="label-cell">{sampleData.labels[i]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Data Quality Analysis */}
          {currentDataset && (
            <DataQualityAnalyzer 
              features={currentDataset.features}
              labels={currentDataset.labels}
            />
          )}

          {/* Privacy Notice */}
          <div className="card privacy-notice">
            <h3>🔒 Privacy Notice</h3>
            <div className="privacy-text">
              <p>✅ <strong>Your data is stored locally</strong> in your browser's storage</p>
              <p>✅ <strong>Only model weights</strong> (not raw data) are sent to the server</p>
              <p>✅ <strong>Differential privacy</strong> is applied before upload</p>
              <p>✅ <strong>You maintain full control</strong> over your data at all times</p>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default DataUpload;
