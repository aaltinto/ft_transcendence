import { chatAPI } from './chatApi.js';
import { chatNotifications } from './chatNotifications.js';

// Global game invite response handlers
(window as any).acceptGameInviteFromNotification = async (inviteId: string, _senderId: number) => {
  try {
    const result = await chatAPI.respondToGameInvite(inviteId, true);
    if (result.success) {
      chatNotifications.showInAppNotification(
        'Oyun daveti kabul edildi! Game sayfasına yönlendiriliyorsunuz...',
        'success'
      );
      
      // Navigate to game page with friend mode parameter
      setTimeout(() => {
        window.location.href = '/game?mode=friend';
      }, 2000);
    } else {
      chatNotifications.showInAppNotification(
        result.error || 'Davet kabul edilemedi',
        'error'
      );
    }
  } catch (error) {
    console.error('Error accepting game invite:', error);
    chatNotifications.showInAppNotification('Bir hata oluştu', 'error');
  }
};

(window as any).declineGameInviteFromNotification = async (inviteId: string, _senderId: number) => {
  try {
    const result = await chatAPI.respondToGameInvite(inviteId, false);
    if (result.success) {
      chatNotifications.showInAppNotification('Oyun daveti reddedildi', 'info');
    } else {
      chatNotifications.showInAppNotification(
        result.error || 'Davet reddedilemedi',
        'error'
      );
    }
  } catch (error) {
    console.error('Error declining game invite:', error);
    chatNotifications.showInAppNotification('Bir hata oluştu', 'error');
  }
};
