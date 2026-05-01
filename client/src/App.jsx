import React, { useState, useEffect } from 'react';
import './App.css';
import Dashboard from './components/Dashboard/Dashboard';
import Training from './components/Training/Training';
import DataUpload from './components/DataUpload/DataUpload';
import ClientLeaderboard from './components/Leaderboard/ClientLeaderboard';
import TrainingHistory from './components/History/TrainingHistory';
import PrivacyBudgetTracker from './components/Privacy/PrivacyBudgetTracker';
import notificationManager from './components/Notifications/NotificationManager';
import socketService from './services/socketService';

function App() {
  const [currentView, setCurrentView] = useState('dashboard');
  const [clientId, setClientId] = useState('');
  const [institutionName, setInstitutionName] = useState('');
  const [isRegistered, setIsRegistered] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('disconnected');
  const [localDataset, setLocalDataset] = useState(null);
  const [trainingHistory, setTrainingHistory] = useState([]);
  const [totalEpsilonUsed, setTotalEpsilonUsed] = useState(0);

  useEffect(() => {
    // Request notification permission
    notificationManager.requestPermission();
    
    // Generate unique client ID
    const storedClientId = localStorage.getItem('healfed_clientId');
    if (storedClientId) {
      setClientId(storedClientId);
    } else {
      const newClientId = `client_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      localStorage.setItem('healfed_clientId', newClientId);
      setClientId(newClientId);
    }

    const storedInstitution = localStorage.getItem('healfed_institution');
    if (storedInstitution) {
      setInstitutionName(storedInstitution);
    }

    // Load training history from localStorage
    const storedHistory = localStorage.getItem('healfed_trainingHistory');
    if (storedHistory) {
      setTrainingHistory(JSON.parse(storedHistory));
    }

    const storedEpsilon = localStorage.getItem('healfed_epsilonUsed');
    if (storedEpsilon) {
      setTotalEpsilonUsed(parseFloat(storedEpsilon));
    }
  }, []);

  const handleRegister = async () => {
    if (!institutionName.trim()) {
      alert('Please enter an institution name');
      return;
    }

    try {
      localStorage.setItem('healfed_institution', institutionName);
      
      // First, register via API to ensure database persistence
      console.log('📝 Registering client via API...');
      const response = await fetch('http://localhost:5000/api/clients/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          clientId,
          institutionName,
          institutionType: 'hospital',
          numSamples: localDataset?.features?.length || 0
        })
      });

      const result = await response.json();
      
      if (!result.success) {
        throw new Error(result.error || 'Registration failed');
      }

      console.log('✅ Client registered in database:', result);
      
      // Then connect via Socket.io for real-time communication
      socketService.connect();
      
      // Wait for connection
      socketService.socket.on('connect', () => {
        console.log('🔌 Socket connected');
        setConnectionStatus('online');
        
        // Register client via socket for real-time updates
        socketService.registerClient({
          clientId,
          institutionName,
          institutionType: 'hospital',
          numSamples: localDataset?.features?.length || 0
        });
      });

      socketService.socket.on('client:registered', (data) => {
        console.log('✅ Socket registration successful:', data);
        setIsRegistered(true);
      });

      socketService.socket.on('disconnect', () => {
        setConnectionStatus('disconnected');
      });

      socketService.socket.on('connect_error', (error) => {
        console.error('❌ Socket connection error:', error);
        setConnectionStatus('disconnected');
      });

    } catch (error) {
      console.error('❌ Registration failed:', error);
      alert(`Failed to register: ${error.message}`);
    }
  };

  const handleDataUploaded = (dataset) => {
    setLocalDataset(dataset);
  };

  const handleTrainingComplete = (roundData) => {
    // Add to training history
    const newHistory = [...trainingHistory, {
      ...roundData,
      id: Date.now(),
      timestamp: new Date().toISOString(),
    }];
    setTrainingHistory(newHistory);
    localStorage.setItem('healfed_trainingHistory', JSON.stringify(newHistory));

    // Update epsilon usage (assuming epsilon=1.0 per round)
    const newEpsilon = totalEpsilonUsed + 1.0;
    setTotalEpsilonUsed(newEpsilon);
    localStorage.setItem('healfed_epsilonUsed', newEpsilon.toString());

    // Send notification
    notificationManager.notifyTrainingComplete(
      roundData.roundNumber,
      roundData.metrics?.accuracy
    );
  };

  if (!isRegistered) {
    return (
      <div className="App">
        <div className="registration-screen">
          <div className="registration-card">
            <h1>🏥 HEAL-Fed Platform</h1>
            <p className="subtitle">Decentralized Federated Learning for Healthcare</p>
            
            <div className="registration-form">
              <div className="form-group">
                <label>Client ID</label>
                <input
                  type="text"
                  value={clientId}
                  disabled
                  className="input-disabled"
                />
              </div>

              <div className="form-group">
                <label>Institution Name *</label>
                <input
                  type="text"
                  value={institutionName}
                  onChange={(e) => setInstitutionName(e.target.value)}
                  placeholder="e.g., General Hospital"
                  className="input-field"
                />
              </div>

              <button 
                onClick={handleRegister}
                className="btn-primary btn-large"
                disabled={!institutionName.trim()}
              >
                🚀 Join Federated Network
              </button>

              <div className="info-box">
                <p>🔒 Your data never leaves your device</p>
                <p>🤝 Collaborative learning with privacy</p>
                <p>📊 Contribute to global healthcare AI</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="App">
      <header className="app-header">
        <div className="header-content">
          <h1>🏥 HEAL-Fed</h1>
          <div className="header-info">
            <span className="client-id">ID: {clientId.substring(0, 16)}...</span>
            <span className={` connection-status status-${connectionStatus}`}>
              <span className={`status-dot status-${connectionStatus}`}></span>
              {connectionStatus}
            </span>
          </div>
        </div>
        
        <nav className="nav-tabs">
          <button
            className={currentView === 'dashboard' ? 'nav-tab active' : 'nav-tab'}
            onClick={() => setCurrentView('dashboard')}
          >
            📊 Dashboard
          </button>
          <button
            className={currentView === 'data' ? 'nav-tab active' : 'nav-tab'}
            onClick={() => setCurrentView('data')}
          >
            📁 Data
          </button>
          <button
            className={currentView === 'training' ? 'nav-tab active' : 'nav-tab'}
            onClick={() => setCurrentView('training')}
          >
            🏋️ Training
          </button>
          <button
            className={currentView === 'history' ? 'nav-tab active' : 'nav-tab'}
            onClick={() => setCurrentView('history')}
          >
            📜 History
          </button>
          <button
            className={currentView === 'privacy' ? 'nav-tab active' : 'nav-tab'}
            onClick={() => setCurrentView('privacy')}
          >
            🔒 Privacy
          </button>
          <button
            className={currentView === 'leaderboard' ? 'nav-tab active' : 'nav-tab'}
            onClick={() => setCurrentView('leaderboard')}
          >
            🏆 Leaderboard
          </button>
        </nav>
      </header>

      <main className="app-main">
        {currentView === 'dashboard' && (
          <Dashboard 
            clientId={clientId}
            institutionName={institutionName}
            localDataset={localDataset}
          />
        )}
        
        {currentView === 'data' && (
          <DataUpload 
            clientId={clientId}
            onDataUploaded={handleDataUploaded}
          />
        )}
        
        {currentView === 'training' && (
          <Training 
            clientId={clientId}
            localDataset={localDataset}
            onTrainingComplete={handleTrainingComplete}
            notificationManager={notificationManager}
          />
        )}
        
        {currentView === 'history' && (
          <TrainingHistory rounds={trainingHistory} />
        )}
        
        {currentView === 'privacy' && (
          <PrivacyBudgetTracker 
            rounds={trainingHistory}
            totalEpsilonUsed={totalEpsilonUsed}
          />
        )}
        
        {currentView === 'leaderboard' && (
          <ClientLeaderboard socketService={socketService} />
        )}
      </main>
    </div>
  );
}

export default App;
