import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Dashboard.css';

const Dashboard = ({ clientId, institutionName, localDataset }) => {
  const [systemMetrics, setSystemMetrics] = useState(null);
  const [globalModel, setGlobalModel] = useState(null);
  const [recentRounds, setRecentRounds] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(fetchDashboardData, 5000); // Refresh every 5s
    return () => clearInterval(interval);
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [metricsRes, roundsRes] = await Promise.all([
        axios.get('/api/metrics/overview'),
        axios.get('/api/metrics/rounds?limit=10')
      ]);

      setSystemMetrics(metricsRes.data.data);
      setRecentRounds(roundsRes.data.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="dashboard-loading">Loading dashboard...</div>;
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h2>📊 System Overview</h2>
        <p className="institution-name">{institutionName}</p>
      </div>

      {/* System Metrics */}
      <div className="metrics-grid grid grid-cols-4">
        <div className="metric-card">
          <div className="metric-icon">🔄</div>
          <div className="metric-value">{systemMetrics?.currentRound || 0}</div>
          <div className="metric-label">Current Round</div>
        </div>

        <div className="metric-card">
          <div className="metric-icon">🏥</div>
          <div className="metric-value">{systemMetrics?.totalClients || 0}</div>
          <div className="metric-label">Total Clients</div>
          <div className="metric-sub">
            {systemMetrics?.onlineClients || 0} online
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon">🎯</div>
          <div className="metric-value">
            {((systemMetrics?.latestAccuracy || 0) * 100).toFixed(1)}%
          </div>
          <div className="metric-label">Global Accuracy</div>
        </div>

        <div className="metric-card">
          <div className="metric-icon">📉</div>
          <div className="metric-value">
            {(systemMetrics?.latestLoss || 0).toFixed(4)}
          </div>
          <div className="metric-label">Global Loss</div>
        </div>
      </div>

      {/* Local Dataset Info */}
      <div className="card local-data-card">
        <h3>📁 Local Dataset</h3>
        {localDataset ? (
          <div className="dataset-info">
            <div className="dataset-stat">
              <span className="stat-label">Samples:</span>
              <span className="stat-value">{localDataset.features.length}</span>
            </div>
            <div className="dataset-stat">
              <span className="stat-label">Features:</span>
              <span className="stat-value">{localDataset.features[0]?.length || 0}</span>
            </div>
            <div className="dataset-stat">
              <span className="stat-label">Status:</span>
              <span className="stat-value status-ready">✅ Ready</span>
            </div>
          </div>
        ) : (
          <div className="no-data">
            <p>⚠️ No local data uploaded yet</p>
            <p className="hint">Go to the Data tab to upload your dataset</p>
          </div>
        )}
      </div>

      {/* Recent Training Rounds */}
      <div className="card rounds-card">
        <h3>📜 Recent Training Rounds</h3>
        {recentRounds.length > 0 ? (
          <div className="rounds-table">
            <table>
              <thead>
                <tr>
                  <th>Round</th>
                  <th>Status</th>
                  <th>Accuracy</th>
                  <th>Loss</th>
                  <th>Duration</th>
                </tr>
              </thead>
              <tbody>
                {recentRounds.map((round) => (
                  <tr key={round.roundNumber}>
                    <td>#{round.roundNumber}</td>
                    <td>
                      <span className={`status-badge status-${round.status}`}>
                        {round.status}
                      </span>
                    </td>
                    <td>
                      {round.aggregationResult?.globalAccuracy 
                        ? (round.aggregationResult.globalAccuracy * 100).toFixed(2) + '%'
                        : '-'}
                    </td>
                    <td>
                      {round.aggregationResult?.globalLoss?.toFixed(4) || '-'}
                    </td>
                    <td>{round.duration ? `${round.duration.toFixed(1)}s` : '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="no-data">
            <p>No training rounds yet</p>
          </div>
        )}
      </div>

      {/* Privacy Info */}
      <div className="card privacy-card">
        <h3>🔒 Privacy Protection</h3>
        <div className="privacy-info">
          <div className="privacy-item">
            <span className="privacy-icon">✅</span>
            <span>Differential Privacy Enabled</span>
          </div>
          <div className="privacy-item">
            <span className="privacy-icon">🔐</span>
            <span>Encrypted Weight Transfer</span>
          </div>
          <div className="privacy-item">
            <span className="privacy-icon">🏠</span>
            <span>Data Remains Local</span>
          </div>
          <div className="privacy-params">
            <div>Privacy Budget (ε): <strong>1.0</strong></div>
            <div>Clip Norm: <strong>1.0</strong></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
