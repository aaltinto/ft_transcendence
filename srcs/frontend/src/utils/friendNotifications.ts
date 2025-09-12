import { chatAPI } from './chatApi.js';
import { chatNotifications } from './chatNotifications.js';

class FriendNotifications {
  private friendRequestCount = 0;
  private checkInterval: NodeJS.Timeout | null = null;
  private isInitialized = false;

  // Initialize friend notifications system
  async initialize() {
    if (this.isInitialized) return;
    
    this.isInitialized = true;
    await this.updateFriendRequestCount();
    
    // Check for new friend requests every 30 seconds
    this.checkInterval = setInterval(async () => {
      await this.updateFriendRequestCount();
    }, 30000);

    console.log('Friend notifications system initialized');
  }

  // Update friend request count and badge
  async updateFriendRequestCount() {
    try {
      const result = await chatAPI.getFriendRequests();
      if (result.success && result.data) {
        const newCount = result.data.length;
        
        // If count increased, show notification
        if (newCount > this.friendRequestCount && this.friendRequestCount > 0) {
          const newRequests = newCount - this.friendRequestCount;
          chatNotifications.showInAppNotification(
            `${newRequests} yeni arkadaşlık isteği`, 
            'info'
          );
          
          // Play notification sound
          chatNotifications.playNotificationSound();
        }
        
        this.friendRequestCount = newCount;
        this.updateBadge();
      }
    } catch (error) {
      console.error('Failed to update friend request count:', error);
    }
  }

  // Update the badge in navbar and friends tab
  private updateBadge() {
    const navbarBadge = document.getElementById('friendRequestsBadge');
    const tabBadge = document.getElementById('friendRequestsCount');
    
    if (navbarBadge) {
      if (this.friendRequestCount > 0) {
        navbarBadge.textContent = this.friendRequestCount.toString();
        navbarBadge.classList.remove('hidden');
      } else {
        navbarBadge.classList.add('hidden');
      }
    }
    
    if (tabBadge) {
      if (this.friendRequestCount > 0) {
        tabBadge.textContent = this.friendRequestCount.toString();
        tabBadge.classList.remove('hidden');
      } else {
        tabBadge.classList.add('hidden');
      }
    }
  }

  // Get current friend request count
  getFriendRequestCount(): number {
    return this.friendRequestCount;
  }

  // Force refresh friend requests
  async refreshFriendRequests() {
    await this.updateFriendRequestCount();
  }

  // Cleanup
  destroy() {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }
    this.isInitialized = false;
  }
}

// Singleton instance
export const friendNotifications = new FriendNotifications();
