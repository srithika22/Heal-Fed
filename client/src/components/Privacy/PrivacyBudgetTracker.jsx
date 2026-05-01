/**
 * PrivacyBudgetTracker - Visual epsilon consumption monitor
 */

import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Area, AreaChart } from 'recharts';
import './PrivacyBudgetTracker.css';

const PrivacyBudgetTracker = ({ epsilonPerRound = 1.0, rounds = [] }) => {
  const [budgetData, setBudgetData] = useState([]);
  const [totalEpsilon, setTotalEpsilon] = useState(0);
  const [privacyLevel, setPrivacyLevel] = useState('high');

  useEffect(() => {
    if (rounds.length === 0) return;

    const data = rounds.map((round, idx) => {
      const cumulativeEpsilon = (idx + 1) * epsilonPerRound;
      return {
        round: idx + 1,
        epsilon: cumulativeEpsilon,
        perRound: epsilonPerRound,
        privacyLoss: ((cumulativeEpsilon / 10) * 100).toFixed(1)
      };
    });

    setBudgetData(data);
    const total = rounds.length * epsilonPerRound;
    setTotalEpsilon(total);

    // Determine privacy level
    if (total < 1) setPrivacyLevel('excellent');
    else if (total < 3) setPrivacyLevel('high');
    else if (total < 5) setPrivacyLevel('medium');
    else if (total < 10) setPrivacyLevel('low');
    else setPrivacyLevel('critical');

  }, [rounds, epsilonPerRound]);

  const getPrivacyBadge = () => {
    const badges = {
      excellent: { emoji: '🛡️', text: 'Excellent Privacy', color: '#10b981' },
      high: { emoji: '✅', text: 'High Privacy', color: '#3b82f6' },
      medium: { emoji: '⚠️', text: 'Medium Privacy', color: '#f59e0b' },
      low: { emoji: '⚡', text: 'Low Privacy', color: '#ef4444' },
      critical: { emoji: '🚨', text: 'Critical - Privacy at Risk', color: '#dc2626' }
    };
    return badges[privacyLevel];
  };

  const badge = getPrivacyBadge();

  return (
    <div className="privacy-tracker">
      <div className="tracker-header">
        <h3>🔒 Differential Privacy Budget Tracker</h3>
        <div className="privacy-badge" style={{ borderColor: badge.color }}>
          <span className="badge-emoji">{badge.emoji}</span>
          <span className="badge-text" style={{ color: badge.color }}>{badge.text}</span>
        </div>
      </div>

      <div className="epsilon-summary">
        <div className="epsilon-card">
          <div className="card-label">Total ε Consumed</div>
          <div className="card-value" style={{ color: badge.color }}>
            {totalEpsilon.toFixed(2)}
          </div>
          <div className="card-hint">Lower is better</div>
        </div>

        <div className="epsilon-card">
          <div className="card-label">ε per Round</div>
          <div className="card-value">{epsilonPerRound.toFixed(2)}</div>
          <div className="card-hint">Configurable</div>
        </div>

        <div className="epsilon-card">
          <div className="card-label">Training Rounds</div>
          <div className="card-value">{rounds.length}</div>
          <div className="card-hint">Completed</div>
        </div>

        <div className="epsilon-card">
          <div className="card-label">Privacy Guarantee</div>
          <div className="card-value">
            {totalEpsilon < 10 ? '✓' : '✗'}
          </div>
          <div className="card-hint">{totalEpsilon < 10 ? 'Safe' : 'Exceeded'}</div>
        </div>
      </div>

      {budgetData.length > 0 && (
        <>
          <div className="chart-section">
            <h4>Epsilon Consumption Over Rounds</h4>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={budgetData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorEpsilon" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={badge.color} stopOpacity={0.8}/>
                    <stop offset="95%" stopColor={badge.color} stopOpacity={0.1}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="round" stroke="#9ca3af" label={{ value: 'Round', position: 'insideBottom', offset: -5 }} />
                <YAxis stroke="#9ca3af" label={{ value: 'Cumulative ε', angle: -90, position: 'insideLeft' }} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1f2937', 
                    border: '1px solid #374151',
                    borderRadius: '8px',
                    color: '#fff'
                  }} 
                />
                <Area 
                  type="monotone" 
                  dataKey="epsilon" 
                  stroke={badge.color} 
                  fillOpacity={1} 
                  fill="url(#colorEpsilon)" 
                  name="Cumulative ε"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="privacy-info">
            <h4>📚 What is Differential Privacy?</h4>
            <p>
              Differential Privacy (DP) provides mathematical guarantees that individual data cannot be 
              reconstructed from model updates. The privacy budget (epsilon, ε) measures privacy loss:
            </p>
            <ul>
              <li><strong>ε {"<"} 1</strong>: Strong privacy - Individual records are well-protected</li>
              <li><strong>ε = 1-3</strong>: Moderate privacy - Good balance for most applications</li>
              <li><strong>ε {">"} 10</strong>: Weak privacy - Individual data may be at risk</li>
            </ul>
            <p className="formula">
              <strong>Privacy Loss:</strong> With ε = {totalEpsilon.toFixed(2)}, an attacker has at most{' '}
              {(Math.exp(totalEpsilon) * 100).toFixed(0)}% chance of determining if a specific 
              person is in the dataset.
            </p>
          </div>
        </>
      )}

      {budgetData.length === 0 && (
        <div className="no-data">
          <p>📊 Start training to track privacy budget consumption</p>
        </div>
      )}
    </div>
  );
};

export default PrivacyBudgetTracker;
