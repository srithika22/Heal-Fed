/**
 * DataQualityAnalyzer - Analyze dataset before training
 */

import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import './DataQualityAnalyzer.css';

const DataQualityAnalyzer = ({ dataset }) => {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (dataset && dataset.features && dataset.labels) {
      analyzeDataset(dataset);
    }
  }, [dataset]);

  const analyzeDataset = (data) => {
    setLoading(true);

    const { features, labels } = data;
    const numSamples = features.length;
    const numFeatures = features[0]?.length || 0;

    // Class distribution
    const labelCounts = {};
    labels.forEach(label => {
      const labelStr = label.toString();
      labelCounts[labelStr] = (labelCounts[labelStr] || 0) + 1;
    });

    const classDistribution = Object.entries(labelCounts).map(([label, count]) => ({
      label: label === '1' ? 'Positive' : 'Negative',
      count,
      percentage: ((count / numSamples) * 100).toFixed(1)
    }));

    // Feature statistics
    const featureStats = [];
    for (let i = 0; i < numFeatures; i++) {
      const values = features.map(sample => sample[i]);
      const mean = values.reduce((a, b) => a + b, 0) / values.length;
      const sorted = [...values].sort((a, b) => a - b);
      const min = sorted[0];
      const max = sorted[sorted.length - 1];
      const median = sorted[Math.floor(sorted.length / 2)];
      
      const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
      const stdDev = Math.sqrt(variance);

      featureStats.push({
        feature: `Feature ${i + 1}`,
        mean: mean.toFixed(3),
        stdDev: stdDev.toFixed(3),
        min: min.toFixed(3),
        max: max.toFixed(3),
        median: median.toFixed(3)
      });
    }

    // Data quality checks
    const checks = [];
    
    // Check for class imbalance
    const imbalanceRatio = Math.max(...Object.values(labelCounts)) / Math.min(...Object.values(labelCounts));
    checks.push({
      name: 'Class Balance',
      status: imbalanceRatio < 3 ? 'pass' : imbalanceRatio < 5 ? 'warning' : 'fail',
      message: imbalanceRatio < 3 
        ? `✅ Balanced (ratio: ${imbalanceRatio.toFixed(2)}:1)` 
        : `⚠️ Imbalanced (ratio: ${imbalanceRatio.toFixed(2)}:1)`
    });

    // Check sample size
    checks.push({
      name: 'Sample Size',
      status: numSamples >= 100 ? 'pass' : numSamples >= 50 ? 'warning' : 'fail',
      message: numSamples >= 100 
        ? `✅ Sufficient (${numSamples} samples)` 
        : `⚠️ Small dataset (${numSamples} samples)`
    });

    // Check for missing values (NaN, null)
    const hasMissing = features.some(sample => sample.some(val => val === null || isNaN(val)));
    checks.push({
      name: 'Data Completeness',
      status: !hasMissing ? 'pass' : 'fail',
      message: !hasMissing ? '✅ No missing values' : '❌ Missing values detected'
    });

    // Check feature variance
    const lowVarianceFeatures = featureStats.filter(stat => parseFloat(stat.stdDev) < 0.01).length;
    checks.push({
      name: 'Feature Variance',
      status: lowVarianceFeatures === 0 ? 'pass' : 'warning',
      message: lowVarianceFeatures === 0 
        ? '✅ All features have variance' 
        : `⚠️ ${lowVarianceFeatures} low-variance features`
    });

    const overallQuality = checks.filter(c => c.status === 'pass').length / checks.length;
    const qualityScore = (overallQuality * 100).toFixed(0);

    setAnalysis({
      numSamples,
      numFeatures,
      classDistribution,
      featureStats: featureStats.slice(0, 5), // Show first 5 features
      qualityChecks: checks,
      qualityScore,
      recommendation: qualityScore >= 75 
        ? '✅ Dataset is ready for training' 
        : qualityScore >= 50 
        ? '⚠️ Consider data preprocessing' 
        : '❌ Dataset needs improvement'
    });

    setLoading(false);
  };

  if (!dataset || !dataset.features) {
    return (
      <div className="analyzer-container analyzer-empty">
        <h3>🔍 Data Quality Analysis</h3>
        <p>Upload or generate data to see quality analysis</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="analyzer-container">
        <h3>🔍 Analyzing Dataset...</h3>
      </div>
    );
  }

  const COLORS = ['#10b981', '#ef4444', '#f59e0b', '#3b82f6'];

  return (
    <div className="analyzer-container">
      <div className="analyzer-header">
        <h3>🔍 Data Quality Analysis</h3>
        <div className="quality-score" style={{ 
          borderColor: analysis.qualityScore >= 75 ? '#10b981' : analysis.qualityScore >= 50 ? '#f59e0b' : '#ef4444'
        }}>
          <span className="score-value">{analysis.qualityScore}%</span>
          <span className="score-label">Quality Score</span>
        </div>
      </div>

      <div className="overview-stats">
        <div className="stat-box">
          <div className="stat-icon">📊</div>
          <div className="stat-value">{analysis.numSamples}</div>
          <div className="stat-label">Samples</div>
        </div>
        <div className="stat-box">
          <div className="stat-icon">🔢</div>
          <div className="stat-value">{analysis.numFeatures}</div>
          <div className="stat-label">Features</div>
        </div>
        <div className="stat-box">
          <div className="stat-icon">🎯</div>
          <div className="stat-value">{analysis.classDistribution.length}</div>
          <div className="stat-label">Classes</div>
        </div>
      </div>

      <div className="analysis-grid">
        {/* Class Distribution */}
        <div className="analysis-section">
          <h4>Class Distribution</h4>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={analysis.classDistribution}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ label, percentage }) => `${label}: ${percentage}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="count"
              >
                {analysis.classDistribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Quality Checks */}
        <div className="analysis-section">
          <h4>Quality Checks</h4>
          <div className="checks-list">
            {analysis.qualityChecks.map((check, idx) => (
              <div key={idx} className={`check-item status-${check.status}`}>
                <div className="check-name">{check.name}</div>
                <div className="check-message">{check.message}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Feature Statistics */}
      <div className="feature-stats">
        <h4>Feature Statistics (Top 5)</h4>
        <div className="stats-table">
          <div className="stats-header">
            <span>Feature</span>
            <span>Mean</span>
            <span>Std Dev</span>
            <span>Min</span>
            <span>Max</span>
          </div>
          {analysis.featureStats.map((stat, idx) => (
            <div key={idx} className="stats-row">
              <span>{stat.feature}</span>
              <span>{stat.mean}</span>
              <span>{stat.stdDev}</span>
              <span>{stat.min}</span>
              <span>{stat.max}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="recommendation">
        <strong>Recommendation:</strong> {analysis.recommendation}
      </div>
    </div>
  );
};

export default DataQualityAnalyzer;
