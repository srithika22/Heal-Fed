/**
 * TrainingChart - Real-time visualization of training metrics
 */

import React, { useState, useEffect } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import './TrainingChart.css';

const TrainingChart = ({ metrics, title = "Training Progress" }) => {
  const [data, setData] = useState([]);

  useEffect(() => {
    if (metrics && metrics.length > 0) {
      const formattedData = metrics.map((m, idx) => ({
        epoch: idx + 1,
        loss: parseFloat(m.loss?.toFixed(4) || 0),
        accuracy: parseFloat((m.accuracy * 100)?.toFixed(2) || 0),
        valLoss: parseFloat(m.valLoss?.toFixed(4) || 0),
        valAccuracy: parseFloat((m.valAccuracy * 100)?.toFixed(2) || 0)
      }));
      setData(formattedData);
    }
  }, [metrics]);

  if (!data || data.length === 0) {
    return (
      <div className="chart-container chart-empty">
        <p>📊 Training data will appear here...</p>
      </div>
    );
  }

  return (
    <div className="chart-container">
      <h3 className="chart-title">{title}</h3>
      
      {/* Loss Chart */}
      <div className="chart-section">
        <h4>Loss over Epochs</h4>
        <ResponsiveContainer width="100%" height={250}>
          <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorLoss" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#ef4444" stopOpacity={0.1}/>
              </linearGradient>
              <linearGradient id="colorValLoss" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f97316" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#f97316" stopOpacity={0.1}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis dataKey="epoch" stroke="#9ca3af" />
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
            <Area 
              type="monotone" 
              dataKey="loss" 
              stroke="#ef4444" 
              fillOpacity={1} 
              fill="url(#colorLoss)" 
              name="Training Loss"
            />
            <Area 
              type="monotone" 
              dataKey="valLoss" 
              stroke="#f97316" 
              fillOpacity={1} 
              fill="url(#colorValLoss)" 
              name="Validation Loss"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Accuracy Chart */}
      <div className="chart-section">
        <h4>Accuracy over Epochs</h4>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis dataKey="epoch" stroke="#9ca3af" />
            <YAxis stroke="#9ca3af" domain={[0, 100]} />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: '#1f2937', 
                border: '1px solid #374151',
                borderRadius: '8px',
                color: '#fff'
              }} 
            />
            <Legend />
            <Line 
              type="monotone" 
              dataKey="accuracy" 
              stroke="#10b981" 
              strokeWidth={3}
              dot={{ fill: '#10b981', r: 4 }}
              name="Training Accuracy (%)"
            />
            <Line 
              type="monotone" 
              dataKey="valAccuracy" 
              stroke="#3b82f6" 
              strokeWidth={3}
              dot={{ fill: '#3b82f6', r: 4 }}
              name="Validation Accuracy (%)"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Summary Stats */}
      <div className="chart-summary">
        <div className="stat-card">
          <div className="stat-label">Final Accuracy</div>
          <div className="stat-value">{data[data.length - 1]?.accuracy.toFixed(2)}%</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Final Loss</div>
          <div className="stat-value">{data[data.length - 1]?.loss.toFixed(4)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Best Accuracy</div>
          <div className="stat-value">
            {Math.max(...data.map(d => d.accuracy)).toFixed(2)}%
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Lowest Loss</div>
          <div className="stat-value">
            {Math.min(...data.map(d => d.loss)).toFixed(4)}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrainingChart;
