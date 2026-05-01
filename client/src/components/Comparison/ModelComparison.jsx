/**
 * ModelComparison - Compare local vs global model performance
 */

import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import './ModelComparison.css';

const ModelComparison = ({ localMetrics, globalMetrics }) => {
  const [comparisonData, setComparisonData] = useState([]);

  useEffect(() => {
    if (localMetrics && globalMetrics) {
      const data = [
        {
          name: 'Accuracy (%)',
          Local: parseFloat((localMetrics.accuracy * 100).toFixed(2)),
          Global: parseFloat((globalMetrics.accuracy * 100).toFixed(2)),
          improvement: parseFloat(((globalMetrics.accuracy - localMetrics.accuracy) * 100).toFixed(2))
        },
        {
          name: 'Loss',
          Local: parseFloat(localMetrics.loss.toFixed(4)),
          Global: parseFloat(globalMetrics.loss.toFixed(4)),
          improvement: parseFloat((localMetrics.loss - globalMetrics.loss).toFixed(4))
        }
      ];
      setComparisonData(data);
    }
  }, [localMetrics, globalMetrics]);

  const getImprovementBadge = (metric) => {
    if (!comparisonData.length) return null;
    const data = comparisonData.find(d => d.name === metric);
    if (!data) return null;

    const isImproved = metric === 'Accuracy (%)' ? data.improvement > 0 : data.improvement > 0;
    return (
      <span className={`improvement-badge ${isImproved ? 'positive' : 'negative'}`}>
        {isImproved ? '📈' : '📉'} {Math.abs(data.improvement).toFixed(2)}
        {metric === 'Accuracy (%)' ? '%' : ''}
      </span>
    );
  };

  if (!localMetrics || !globalMetrics) {
    return (
      <div className="comparison-container comparison-empty">
        <h3>📊 Model Comparison</h3>
        <p>Complete training to see performance comparison</p>
      </div>
    );
  }

  return (
    <div className="comparison-container">
      <div className="comparison-header">
        <h3>📊 Local vs Global Model Performance</h3>
        <div className="legend-info">
          <span className="legend-item">
            <span className="legend-color" style={{backgroundColor: '#3b82f6'}}></span>
            Local Model
          </span>
          <span className="legend-item">
            <span className="legend-color" style={{backgroundColor: '#10b981'}}></span>
            Global Model (Federated)
          </span>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={comparisonData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis dataKey="name" stroke="#9ca3af" />
          <YAxis stroke="#9ca3af" />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: '#1f2937', 
              border: '1px solid #374151',
              borderRadius: '8px',
              color: '#fff'
            }} 
          />
          <Legend />
          <Bar dataKey="Local" fill="#3b82f6" radius={[8, 8, 0, 0]} />
          <Bar dataKey="Global" fill="#10b981" radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>

      <div className="improvement-summary">
        <div className="improvement-card">
          <h4>Accuracy</h4>
          <div className="improvement-value">
            <span className="local-value">{(localMetrics.accuracy * 100).toFixed(2)}%</span>
            <span className="arrow">→</span>
            <span className="global-value">{(globalMetrics.accuracy * 100).toFixed(2)}%</span>
          </div>
          {getImprovementBadge('Accuracy (%)')}
        </div>

        <div className="improvement-card">
          <h4>Loss</h4>
          <div className="improvement-value">
            <span className="local-value">{localMetrics.loss.toFixed(4)}</span>
            <span className="arrow">→</span>
            <span className="global-value">{globalMetrics.loss.toFixed(4)}</span>
          </div>
          {getImprovementBadge('Loss')}
        </div>

        <div className="improvement-card highlight">
          <h4>🎯 Federated Learning Benefit</h4>
          <p className="benefit-text">
            {comparisonData[0]?.improvement > 0 
              ? `✅ Global model improved accuracy by ${comparisonData[0]?.improvement.toFixed(2)}%`
              : `⚠️ Local model outperforms global (need more diverse data)`
            }
          </p>
        </div>
      </div>
    </div>
  );
};

export default ModelComparison;
