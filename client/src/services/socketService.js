/**
 * Socket.io Service - Client-side connection management
 */

import { io } from 'socket.io-client';

const SERVER_URL = import.meta.env.VITE_SERVER_URL || 'http://localhost:5000';

class SocketService {
  constructor() {
    this.socket = null;
    this.isConnected = false;
  }

  connect() {
    if (this.socket && this.isConnected) {
      console.log('Socket already connected');
      return this.socket;
    }

    this.socket = io(SERVER_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000
    });

    this.socket.on('connect', () => {
      console.log('✅ Connected to HEAL-Fed server:', this.socket.id);
      this.isConnected = true;
    });

    this.socket.on('disconnect', (reason) => {
      console.log('❌ Disconnected from server:', reason);
      this.isConnected = false;
    });

    this.socket.on('connect_error', (error) => {
      console.error('Connection error:', error);
    });

    return this.socket;
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
    }
  }

  registerClient(clientData) {
    if (!this.socket) {
      console.error('Socket not connected');
      return;
    }

    console.log('📝 Registering client:', clientData.clientId);
    this.socket.emit('client:register', clientData);
  }

  uploadModelWeights(data) {
    if (!this.socket || !this.isConnected) {
      console.error('Socket not connected');
      return Promise.reject(new Error('Socket not connected'));
    }

    return new Promise((resolve, reject) => {
      console.log(`📤 Uploading model weights for round ${data.roundNumber}`);
      
      this.socket.emit('model:upload', data);

      this.socket.once('model:uploaded', (response) => {
        if (response.success) {
          console.log('✅ Model uploaded successfully');
          resolve(response);
        } else {
          reject(new Error('Upload failed'));
        }
      });

      this.socket.once('error', (error) => {
        reject(error);
      });

      // Timeout after 30 seconds
      setTimeout(() => {
        reject(new Error('Upload timeout'));
      }, 30000);
    });
  }

  startTraining(clientId) {
    if (!this.socket) {
      console.error('Socket not connected');
      return;
    }

    console.log('🏋️ Starting training');
    this.socket.emit('training:start', { clientId });
  }

  sendHeartbeat(clientId) {
    if (!this.socket) return;
    
    this.socket.emit('heartbeat', { 
      clientId,
      timestamp: Date.now()
    });
  }

  onModelUpdate(callback) {
    if (!this.socket) return;
    
    this.socket.on('model:update', (data) => {
      console.log(`📥 Received global model update: Round ${data.roundNumber}`);
      callback(data);
    });
  }

  onAggregationWaiting(callback) {
    if (!this.socket) return;
    
    this.socket.on('aggregation:waiting', (data) => {
      callback(data);
    });
  }

  onClientJoined(callback) {
    if (!this.socket) return;
    
    this.socket.on('client:joined', (data) => {
      callback(data);
    });
  }

  onClientLeft(callback) {
    if (!this.socket) return;
    
    this.socket.on('client:left', (data) => {
      callback(data);
    });
  }

  offModelUpdate() {
    if (this.socket) {
      this.socket.off('model:update');
    }
  }

  offAggregationWaiting() {
    if (this.socket) {
      this.socket.off('aggregation:waiting');
    }
  }
}

const socketService = new SocketService();
export default socketService;
