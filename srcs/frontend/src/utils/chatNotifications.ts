export class ChatNotifications {
  private audioContext: AudioContext | null = null;
  private notificationSound: AudioBuffer | null = null;
  private isAudioEnabled: boolean = true;
  private isInitialized: boolean = false;

  constructor() {
    this.initializeAudio();
  }

  // Initialize Web Audio API
  private async initializeAudio() {
    try {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      await this.createNotificationSound();
      this.isInitialized = true;
    } catch (error) {
      console.warn('Chat: Audio initialization failed:', error);
      this.isAudioEnabled = false;
    }
  }

  // Create notification sound programmatically
  private async createNotificationSound() {
    if (!this.audioContext) return;

    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.3; // 300ms
    const length = sampleRate * duration;
    const buffer = this.audioContext.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);

    // Create a pleasant notification sound (combination of frequencies)
    for (let i = 0; i < length; i++) {
      const t = i / sampleRate;
      // Primary tone (800Hz) with harmonics
      const primary = Math.sin(2 * Math.PI * 800 * t) * 0.3;
      const harmonic = Math.sin(2 * Math.PI * 1200 * t) * 0.1;
      // Envelope (fade in/out)
      const envelope = Math.sin(Math.PI * t / duration);
      data[i] = (primary + harmonic) * envelope;
    }

    this.notificationSound = buffer;
  }

  // Play notification sound
  async playNotificationSound() {
    if (!this.isAudioEnabled || !this.audioContext || !this.notificationSound) {
      return;
    }

    try {
      // Resume audio context if suspended (browser autoplay policy)
      if (this.audioContext.state === 'suspended') {
        await this.audioContext.resume();
      }

      const source = this.audioContext.createBufferSource();
      const gainNode = this.audioContext.createGain();
      
      source.buffer = this.notificationSound;
      source.connect(gainNode);
      gainNode.connect(this.audioContext.destination);
      
      // Volume control
      gainNode.gain.setValueAtTime(0.1, this.audioContext.currentTime);
      
      source.start();
    } catch (error) {
      console.warn('Chat: Failed to play notification sound:', error);
    }
  }

  // Show browser notification
  async showBrowserNotification(title: string, body: string, icon?: string) {
    // Check if notifications are supported
    if (!('Notification' in window)) {
      console.warn('Chat: Browser notifications not supported');
      return;
    }

    // Request permission if needed
    if (Notification.permission === 'default') {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        console.warn('Chat: Notification permission denied');
        return;
      }
    }

    if (Notification.permission === 'granted') {
      const notification = new Notification(title, {
        body,
        icon: icon || '/favicon.ico',
        badge: '/favicon.ico',
        tag: 'chat-message', // Prevents duplicate notifications
        requireInteraction: false,
        silent: false
      });

      // Auto-close notification after 5 seconds
      setTimeout(() => {
        notification.close();
      }, 5000);

      // Handle clicks
      notification.onclick = () => {
        window.focus();
        notification.close();
      };
    }
  }

  // Show in-app notification
  showInAppNotification(message: string, type: 'info' | 'success' | 'warning' | 'error' = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `chat-notification chat-notification-${type}`;
    notification.innerHTML = `
      <div class="chat-notification-content">
        <span class="chat-notification-icon">${this.getNotificationIcon(type)}</span>
        <span class="chat-notification-text">${message}</span>
        <button class="chat-notification-close" onclick="this.parentElement.parentElement.remove()">×</button>
      </div>
    `;

    // Add styles
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 10000;
      background: rgba(0, 0, 0, 0.9);
      color: white;
      padding: 12px 16px;
      border-radius: 8px;
      border-left: 4px solid ${this.getNotificationColor(type)};
      backdrop-filter: blur(10px);
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
      max-width: 300px;
      animation: slideInRight 0.3s ease-out;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      font-size: 14px;
    `;

    // Add animation styles if not exists
    if (!document.getElementById('chat-notification-styles')) {
      const styles = document.createElement('style');
      styles.id = 'chat-notification-styles';
      styles.textContent = `
        @keyframes slideInRight {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        .chat-notification-content {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .chat-notification-close {
          background: none;
          border: none;
          color: white;
          cursor: pointer;
          font-size: 18px;
          padding: 0;
          margin-left: auto;
        }
        .chat-notification-close:hover {
          opacity: 0.7;
        }
      `;
      document.head.appendChild(styles);
    }

    // Add to DOM
    document.body.appendChild(notification);

    // Auto-remove after 5 seconds
    setTimeout(() => {
      if (notification.parentElement) {
        notification.remove();
      }
    }, 5000);
  }

  private getNotificationIcon(type: string): string {
    switch (type) {
      case 'success': return '✅';
      case 'warning': return '⚠️';
      case 'error': return '❌';
      default: return '💬';
    }
  }

  private getNotificationColor(type: string): string {
    switch (type) {
      case 'success': return '#10B981';
      case 'warning': return '#F59E0B';
      case 'error': return '#EF4444';
      default: return '#3B82F6';
    }
  }

  // Handle new message notification
  async notifyNewMessage(senderName: string, messageContent: string, isFileMessage: boolean = false) {
    const title = `💬 ${senderName}`;
    const body = isFileMessage ? '📎 Sent a file' : messageContent;

    // Play sound
    await this.playNotificationSound();

    // Show browser notification if page is not focused
    if (document.hidden) {
      await this.showBrowserNotification(title, body);
    } else {
      // Show in-app notification if page is focused
      this.showInAppNotification(`${senderName}: ${body}`, 'info');
    }
  }

  // Handle typing notification
  showTypingNotification(senderName: string) {
    this.showInAppNotification(`${senderName} is typing...`, 'info');
  }

  // Enable/disable audio
  setAudioEnabled(enabled: boolean) {
    this.isAudioEnabled = enabled;
  }

  // Check if audio is enabled
  isAudioEnabledValue(): boolean {
    return this.isAudioEnabled && this.isInitialized;
  }

  // Resume audio context (call this on user interaction)
  async resumeAudioContext() {
    if (this.audioContext && this.audioContext.state === 'suspended') {
      await this.audioContext.resume();
    }
  }
}

// Singleton instance
export const chatNotifications = new ChatNotifications();
