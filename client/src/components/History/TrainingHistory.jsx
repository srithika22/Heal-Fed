/**
 * TrainingHistory - Timeline view of all federated learning rounds
 */

import React, { useState, useEffect } from 'react';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import './TrainingHistory.css';

const TrainingHistory = ({ rounds }) => {
  const [filter, setFilter] = useState('all'); // all, accuracy, loss
  const [sortOrder, setSortOrder] = useState('desc'); // desc, asc

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getDuration = (startTime, endTime) => {
    const diff = (new Date(endTime) - new Date(startTime)) / 1000;
    if (diff < 60) return `${diff.toFixed(0)}s`;
    if (diff < 3600) return `${(diff / 60).toFixed(1)}m`;
    return `${(diff / 3600).toFixed(1)}h`;
  };

  const getImprovementBadge = (current, previous) => {
    if (!previous) return null;
    const diff = ((current - previous) / previous * 100).toFixed(1);
    const isPositive = diff > 0;
    
    return (
      <span className={`improvement-badge ${isPositive ? 'positive' : 'negative'}`}>
        {isPositive ? '↑' : '↓'} {Math.abs(diff)}%
      </span>
    );
  };

  const sortedRounds = [...rounds].sort((a, b) => {
    return sortOrder === 'desc' 
      ? new Date(b.timestamp) - new Date(a.timestamp)
      : new Date(a.timestamp) - new Date(b.timestamp);
  });

  const chartData = rounds.map((round, idx) => ({
    round: `R${idx + 1}`,
    accuracy: (round.metrics?.accuracy || 0) * 100,
    loss: round.metrics?.loss || 0,
    participants: round.participants || 0,
    timestamp: round.timestamp
  }));

  const totalParticipants = rounds.reduce((sum, r) => sum + (r.participants || 0), 0);
  const avgAccuracy = rounds.length > 0 
    ? rounds.reduce((sum, r) => sum + (r.metrics?.accuracy || 0), 0) / rounds.length * 100
    : 0;
  const bestAccuracy = Math.max(...rounds.map(r => (r.metrics?.accuracy || 0) * 100), 0);
  const totalTime = rounds.reduce((sum, r) => 
    sum + (r.endTime && r.startTime ? (new Date(r.endTime) - new Date(r.startTime)) / 1000 : 0), 0
  );

  return (
    <div className="training-history">
      <div className="history-header">
        <div className="header-left">
          <h2>📜 Training History</h2>
          <p>Complete timeline of federated learning rounds</p>
        </div>
        <div className="header-controls">
          <select 
            className="control-select" 
            value={sortOrder} 
            onChange={(e) => setSortOrder(e.target.value)}
          >
            <option value="desc">Newest First</option>
            <option value="asc">Oldest First</option>
          </select>
        </div>
      </div>

      {rounds.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📭</div>
          <h3>No Training History Yet</h3>
          <p>Complete your first training round to see history here</p>
        </div>
      ) : (
        <>
          <div className="history-stats">
            <div className="stat-card">
              <div className="stat-icon">🔄</div>
              <div className="stat-content">
                <div className="stat-value">{rounds.length}</div>
                <div className="stat-label">Total Rounds</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">👥</div>
              <div className="stat-content">
                <div className="stat-value">{totalParticipants}</div>
                <div className="stat-label">Total Participants</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">🎯</div>
              <div className="stat-content">
                <div className="stat-value">{avgAccuracy.toFixed(1)}%</div>
                <div className="stat-label">Avg Accuracy</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">⏱️</div>
              <div className="stat-content">
                <div className="stat-value">{Math.round(totalTime)}s</div>
                <div className="stat-label">Total Time</div>
              </div>
            </div>
          </div>

          <div className="history-charts">
            <div className="chart-container">
              <h3>Accuracy Progression</h3>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="round" stroke="#9ca3af" />
                  <YAxis stroke="#9ca3af" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1f2937', 
                      border: '1px solid #374151',
                      borderRadius: '8px'
                    }} 
                  />
                  <Legend />
                  <Area 
                    type="monotone" 
                    dataKey="accuracy" 
                    stroke="#10b981" 
                    fill="url(#colorAccuracy)" 
                    name="Accuracy (%)"
                  />
                  <defs>
                    <linearGradient id="colorAccuracy" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.1}/>
                    </linearGradient>
                  </defs>
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="chart-container">
              <h3>Loss Progression</h3>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="round" stroke="#9ca3af" />
                  <YAxis stroke="#9ca3af" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1f2937', 
                      border: '1px solid #374151',
                      borderRadius: '8px'
                    }} 
                  />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="loss" 
                    stroke="#f59e0b" 
                    strokeWidth={2}
                    name="Loss"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="timeline">
            <div className="timeline-header">
              <h3>Round Timeline</h3>
            </div>
            {sortedRounds.map((round, idx) => (
              <div key={round.id || idx} className="timeline-item">
                <div className="timeline-marker">
                  <div className="marker-dot"></div>
                  <div className="marker-line"></div>
                </div>
                <div className="timeline-content">
                  <div className="timeline-card">
                    <div className="card-header">
                      <div className="card-title">
                        <h4>Round {round.roundNumber || idx + 1}</h4>
                        <span className="round-status">{round.status || 'Completed'}</span>
                      </div>
                      <div className="card-timestamp">
                        <span className="timestamp-icon">🕒</span>
                        {formatTimestamp(round.timestamp)}
                      </div>
                    </div>

                    <div className="card-metrics">
                      <div className="metric-item">
                        <span className="metric-label">Accuracy:</span>
                        <div className="metric-value-group">
                          <span className="metric-value success">
                            {((round.metrics?.accuracy || 0) * 100).toFixed(2)}%
                          </span>
                          {idx > 0 && getImprovementBadge(
                            (round.metrics?.accuracy || 0) * 100,
                            (sortedRounds[idx-1].metrics?.accuracy || 0) * 100
                          )}
                        </div>
                      </div>
                      <div className="metric-item">
                        <span className="metric-label">Loss:</span>
                        <span className="metric-value warning">
                          {(round.metrics?.loss || 0).toFixed(4)}
                        </span>
                      </div>
                      <div className="metric-item">
                        <span className="metric-label">Participants:</span>
                        <span className="metric-value info">
                          {round.participants || 0} client{(round.participants || 0) !== 1 ? 's' : ''}
                        </span>
                      </div>
                      {round.startTime && round.endTime && (
                        <div className="metric-item">
                          <span className="metric-label">Duration:</span>
                          <span className="metric-value">
                            {getDuration(round.startTime, round.endTime)}
                          </span>
                        </div>
                      )}
                    </div>

                    {round.aggregatedWeights && (
                      <div className="card-details">
                        <span className="details-icon">🔧</span>
                        <span className="details-text">
                          Model weights aggregated using FedAvg algorithm
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default TrainingHistory;
