/**
 * ClientLeaderboard - Display connected clients and their performance
 */

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './ClientLeaderboard.css';

const ClientLeaderboard = ({ socketService }) => {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchClients();
    const interval = setInterval(fetchClients, 5000); // Refresh every 5s
    return () => clearInterval(interval);
  }, []);

  const fetchClients = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/clients');
      
      console.log('📊 API Response:', response.data);
      
      if (response.data.success && Array.isArray(response.data.data)) {
        const sortedClients = response.data.data.sort((a, b) => 
          (b.statistics?.contributedRounds || 0) - (a.statistics?.contributedRounds || 0)
        );
        setClients(sortedClients);
        console.log(`✅ Loaded ${sortedClients.length} clients`);
      } else {
        console.error('❌ Invalid API response format:', response.data);
        setClients([]);
      }
      
      setLoading(false);
    } catch (error) {
      console.error('❌ Failed to fetch clients:', error);
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      online: { color: '#10b981', text: 'Online', icon: '🟢' },
      training: { color: '#3b82f6', text: 'Training', icon: '🔵' },
      offline: { color: '#6b7280', text: 'Offline', icon: '⚫' }
    };
    const config = statusMap[status] || statusMap.offline;
    return (
      <span className="status-badge" style={{ borderColor: config.color }}>
        <span className="status-icon">{config.icon}</span>
        {config.text}
      </span>
    );
  };

  const getRankBadge = (index) => {
    const badges = ['🥇', '🥈', '🥉'];
    return badges[index] || `#${index + 1}`;
  };

  if (loading) {
    return (
      <div className="leaderboard-container">
        <h2>Client Leaderboard</h2>
        <div className="loading">Loading clients...</div>
      </div>
    );
  }

  return (
    <div className="leaderboard-container">
      <div className="leaderboard-header">
        <h2>🏆 Client Leaderboard</h2>
        <div className="total-clients">
          <span className="count">{clients.length}</span>
          <span className="label">Total Clients</span>
        </div>
      </div>

      {clients.length === 0 ? (
        <div className="no-clients">
          <p>📡 No clients registered yet</p>
          <p className="hint">Register a client to start federated learning</p>
        </div>
      ) : (
        <div className="leaderboard-table">
          <div className="table-header">
            <div className="col-rank">Rank</div>
            <div className="col-institution">Institution</div>
            <div className="col-status">Status</div>
            <div className="col-rounds">Rounds</div>
            <div className="col-samples">Samples</div>
          </div>
          {clients.map((client, index) => (
            <div key={client.clientId} className="table-row">
              <div className="col-rank">
                <span className="rank-badge">{getRankBadge(index)}</span>
              </div>
              <div className="col-institution">
                <div className="institution-info">
                  <div className="name">{client.institutionName || 'Unknown'}</div>
                  <div className="id">{client.clientId}</div>
                </div>
              </div>
              <div className="col-status">
                {getStatusBadge(client.connectionStatus || 'offline')}
              </div>
              <div className="col-rounds">
                <span className="metric-value">{client.statistics?.contributedRounds || 0}</span>
              </div>
              <div className="col-samples">
                <span className="metric-value">{client.statistics?.totalSamples || 0}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="leaderboard-footer">
        <div className="stat">
          <span className="stat-label">Total Rounds:</span>
          <span className="stat-value">
            {clients.reduce((sum, c) => sum + (c.statistics?.contributedRounds || 0), 0)}
          </span>
        </div>
        <div className="stat">
          <span className="stat-label">Total Samples:</span>
          <span className="stat-value">
            {clients.reduce((sum, c) => sum + (c.statistics?.totalSamples || 0), 0)}
          </span>
        </div>
        <div className="stat">
          <span className="stat-label">Active Clients:</span>
          <span className="stat-value">
            {clients.filter(c => c.connectionStatus === 'online' || c.connectionStatus === 'training').length}
          </span>
        </div>
      </div>
    </div>
  );
};

export default ClientLeaderboard;
