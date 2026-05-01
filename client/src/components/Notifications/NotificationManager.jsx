/**
 * NotificationManager - Browser notifications for training events
 */

class NotificationManager {
  constructor() {
    this.permission = 'default';
    this.enabled = false;
  }

  async requestPermission() {
    if (!('Notification' in window)) {
      console.warn('This browser does not support notifications');
      return false;
    }

    if (Notification.permission === 'granted') {
      this.permission = 'granted';
      this.enabled = true;
      return true;
    }

    if (Notification.permission !== 'denied') {
      const permission = await Notification.requestPermission();
      this.permission = permission;
      this.enabled = permission === 'granted';
      return this.enabled;
    }

    return false;
  }

  notify(title, options = {}) {
    if (!this.enabled || this.permission !== 'granted') {
      console.log('Notifications not enabled:', title);
      return;
    }

    const defaultOptions = {
      icon: '/favicon.ico',
      badge: '/favicon.ico',
      vibrate: [200, 100, 200],
      requireInteraction: false,
      ...options
    };

    try {
      const notification = new Notification(title, defaultOptions);
      
      notification.onclick = () => {
        window.focus();
        notification.close();
        if (options.onClick) {
          options.onClick();
        }
      };

      // Auto-close after 5 seconds
      setTimeout(() => notification.close(), 5000);
      
      return notification;
    } catch (error) {
      console.error('Failed to create notification:', error);
    }
  }

  notifyTrainingComplete(metrics) {
    this.notify('🎉 Training Complete!', {
      body: `Accuracy: ${(metrics.accuracy * 100).toFixed(2)}% | Loss: ${metrics.loss.toFixed(4)}`,
      icon: '🏋️',
      tag: 'training-complete'
    });
  }

  notifyModelUpdate(roundNumber) {
    this.notify('🔄 Global Model Updated', {
      body: `New model available from round #${roundNumber}`,
      icon: '🌐',
      tag: 'model-update'
    });
  }

  notifyClientJoined(institutionName) {
    this.notify('👥 New Client Joined', {
      body: `${institutionName} has joined the network`,
      icon: '🏥',
      tag: 'client-joined'
    });
  }

  notifyError(message) {
    this.notify('❌ Error Occurred', {
      body: message,
      icon: '⚠️',
      tag: 'error',
      requireInteraction: true
    });
  }
}

export default new NotificationManager();
