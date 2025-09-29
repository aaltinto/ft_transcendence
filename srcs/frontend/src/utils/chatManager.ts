import { chatClient, ChatMessage, Conversation, User } from './chatClient.js';
import { chatAPI } from './chatApi.js';
import { chatNotifications } from './chatNotifications.js';

export class ChatManager {
  private currentUserId: number | null = null;
  private currentConversationId: number | null = null;
  private currentRecipientId: number | null = null;
  private conversations: Map<number, Conversation> = new Map();
  private messages: Map<number, ChatMessage[]> = new Map();
  private users: Map<number, User> = new Map();
  private typingTimeout: NodeJS.Timeout | null = null;
  private isTyping: boolean = false;

  constructor() {
    this.setupEventListeners();
  }

  // Initialize chat system
  async initialize(userId: number): Promise<boolean> {
    this.currentUserId = userId;
    
    // Connect WebSocket
    const connected = await chatClient.connect();
    if (!connected) {
      console.error('Chat: Failed to connect WebSocket');
      return false;
    }

    // Load conversations
    await this.loadConversations();
    
    console.log('Chat: Initialized successfully');
    return true;
  }

  private setupEventListeners() {
    chatClient.on('WELCOME', (data) => {
      console.log('Chat: Welcome received', data);
    });

    chatClient.on('NEW_PRIVATE_MESSAGE', (data) => {
      this.handleNewMessage(data);
    });

    chatClient.on('NEW_FILE_MESSAGE', (data) => {
      this.handleNewFileMessage(data);
    });

    chatClient.on('TYPING_STARTED', (data) => {
      this.handleTypingStarted(data);
    });

    chatClient.on('TYPING_STOPPED', (data) => {
      this.handleTypingStopped(data);
    });

    // NEW: Add game invite event listeners directly
    chatClient.on('GAME_INVITE_RECEIVED', (data) => {
      this.handleGameInviteReceived(data);
    });

    chatClient.on('GAME_INVITE_ACCEPTED', (data) => {
      this.handleGameInviteAccepted(data);
    });

    chatClient.on('GAME_INVITE_DECLINED', (data) => {
      this.handleGameInviteDeclined(data);
    });

    chatClient.on('GAME_INVITE_ERROR', (data) => {
      this.handleGameInviteError(data);
    });

    chatClient.on('ERROR', (data) => {
      console.error('Chat WebSocket error:', data);
      chatNotifications.showInAppNotification(`Chat error: ${data.message}`, 'error');
    });
  }

  async loadConversations() {
    const result = await chatAPI.getConversations();
    if (result.success && result.data) {
      this.conversations.clear();
      result.data.forEach(conv => {
        this.conversations.set(conv.other_user_id, conv);
      });
      this.notifyConversationsUpdated();
    }
  }

  async loadMessageHistory(otherUserId: number) {
    console.log(`Loading message history for user ${otherUserId}`);
    const result = await chatAPI.getMessageHistory(otherUserId);
    console.log('API result:', result);
    
    if (result.success && result.data) {
      console.log('Raw messages from API:', result.data);
      
      // Sort messages by created_at timestamp (oldest first)
      const sortedMessages = result.data.sort((a, b) => 
        new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      );
      
      console.log('Sorted messages:', sortedMessages);
      this.messages.set(otherUserId, sortedMessages);
      this.notifyMessagesUpdated(otherUserId);
    } else {
      console.log('No messages found or API error:', result.error);
    }
  }
  // Search users
  async searchUsers(query: string): Promise<User[]> {
    console.log('ChatManager: searching users with query:', query);
    const result = await chatAPI.searchUsers(query);
    console.log('ChatManager: search result:', result);
    if (result.success && result.data) {
      return result.data;
    }
    return [];
  }
  // Start conversation with user
  async startConversation(user: User) {
    this.currentRecipientId = user.id;
    this.users.set(user.id, user);
    
    // Load message history first and wait for it to complete
    await this.loadMessageHistory(user.id);
    
    // Update current conversation
    const conversation = this.conversations.get(user.id);
    if (conversation) {
      this.currentConversationId = conversation.conversation_id;
    }

    // Notify with current messages (now they should be loaded)
    const currentMessages = this.messages.get(user.id) || [];
    console.log('Starting conversation with messages:', currentMessages);
    this.notifyConversationChanged(user, currentMessages);
  }

  // Send message
  sendMessage(content: string): boolean {
    console.log('ChatManager.sendMessage called with:', content);
    console.log('Current recipient ID:', this.currentRecipientId);
    
    if (!this.currentRecipientId || !content.trim()) {
      console.error('No recipient ID or empty content');
      return false;
    }

    const success = chatClient.sendMessage(this.currentRecipientId, content.trim());
    console.log('ChatClient.sendMessage result:', success);
    
    if (success) {
      // Add message to local cache (will be updated when we receive confirmation)
      const localMessage: ChatMessage = {
        id: Date.now(), // Temporary ID
        sender_id: this.currentUserId!,
        content: content.trim(),
        message_type: 'text',
        is_read: false,
        created_at: new Date().toISOString()
      };
      
      this.addMessageToCache(this.currentRecipientId, localMessage);
    }
    
    return success;
  }

  // Send file
  async sendFile(file: File, caption: string = ''): Promise<boolean> {
    if (!this.currentRecipientId) {
      chatNotifications.showInAppNotification('No conversation selected', 'warning');
      return false;
    }

    try {
      // Upload file
      const uploadResult = await chatAPI.uploadFile(file);
      if (!uploadResult.success) {
        chatNotifications.showInAppNotification(uploadResult.error || 'File upload failed', 'error');
        return false;
      }

      const fileData = uploadResult.data;
      
      // Determine message type based on file type
      let messageType: 'file' | 'image' | 'document' = 'file';
      if (fileData.mimetype?.startsWith('image/')) {
        messageType = 'image';
      } else if (fileData.mimetype === 'application/pdf' || 
                 fileData.mimetype?.includes('document') ||
                 fileData.mimetype === 'text/plain') {
        messageType = 'document';
      }

      // Send file message via WebSocket
      const success = chatClient.sendFileMessage(this.currentRecipientId, caption, {
        fileUrl: fileData.url,
        fileName: fileData.filename,
        fileSize: fileData.size,
        fileType: fileData.mimetype,
        messageType
      });

      if (success) {
        chatNotifications.showInAppNotification('File sent successfully', 'success');
      }

      return success;
    } catch (error) {
      console.error('File send failed:', error);
      chatNotifications.showInAppNotification('Failed to send file', 'error');
      return false;
    }
  }

  // Handle typing
  startTyping() {
    if (!this.currentRecipientId || this.isTyping) return;
    
    this.isTyping = true;
    chatClient.startTyping(this.currentRecipientId);
    
    // Auto-stop typing after 3 seconds
    if (this.typingTimeout) clearTimeout(this.typingTimeout);
    this.typingTimeout = setTimeout(() => {
      this.stopTyping();
    }, 3000);
  }

  stopTyping() {
    if (!this.currentRecipientId || !this.isTyping) return;
    
    this.isTyping = false;
    chatClient.stopTyping(this.currentRecipientId);
    
    if (this.typingTimeout) {
      clearTimeout(this.typingTimeout);
      this.typingTimeout = null;
    }
  }

  // Mark messages as read
  markMessagesAsRead() {
    if (!this.currentConversationId || !this.currentUserId) return;
    
    chatClient.markMessagesAsRead(this.currentConversationId, this.currentUserId);
  }

  // Event handlers
  private handleNewMessage(data: any) {
    const message: ChatMessage = {
      id: data.id,
      sender_id: data.senderId,
      content: data.content,
      message_type: data.message_type || 'text',
      is_read: data.is_read || false,
      created_at: data.created_at
    };

    this.addMessageToCache(data.senderId, message);
    
    // Show notification if message is from someone else
    if (data.senderId !== this.currentUserId) {
      const sender = this.users.get(data.senderId);
      const senderName = sender?.username || `User ${data.senderId}`;
      chatNotifications.notifyNewMessage(senderName, data.content);
    }
  }

  private handleNewFileMessage(data: any) {
    const message: ChatMessage = {
      id: data.id,
      sender_id: data.senderId,
      content: data.content,
      message_type: data.message_type,
      file_url: data.file_url,
      file_name: data.file_name,
      file_size: data.file_size,
      file_type: data.file_type,
      is_read: data.is_read || false,
      created_at: data.created_at
    };

    this.addMessageToCache(data.senderId, message);
    
    // Show notification
    if (data.senderId !== this.currentUserId) {
      const sender = this.users.get(data.senderId);
      const senderName = sender?.username || `User ${data.senderId}`;
      chatNotifications.notifyNewMessage(senderName, data.file_name, true);
    }
  }

  private handleTypingStarted(data: any) {
    this.notifyTypingChanged(data.senderId, true);
  }

  private handleTypingStopped(data: any) {
    this.notifyTypingChanged(data.senderId, false);
  }

  // NEW: Game invite handlers
  private handleGameInviteReceived(payload: any) {
    const { senderId, gameMode, inviteId, senderUsername } = payload;
    
    // Show in-app notification
    this.showGameInviteNotification({
      senderId,
      senderUsername,
      gameMode,
      inviteId,
      type: 'received'
    });
    
    // Add to chat as a special message if we're in that conversation
    if (this.currentRecipientId === senderId) {
      const gameInviteMessage: ChatMessage = {
        id: inviteId,
        sender_id: senderId,
        content: `${senderUsername} sizi ${gameMode} oyununa davet etti - Kod: ${inviteId}`,
        message_type: 'game_invite',
        is_read: false,
        created_at: new Date().toISOString()
      };
      
      this.addMessageToCache(senderId, gameInviteMessage);
    }
  }

  private handleGameInviteAccepted(payload: any) {
    const { responderUsername, gameReady } = payload;
    
    this.showGameInviteNotification({
      type: 'accepted',
      responderUsername,
      gameReady
    });
    
    // If game is ready, show navigation option
    if (gameReady) {
      setTimeout(() => {
        // NEW: Navigate directly to game page with friend mode parameter
        const shouldNavigate = confirm('Oyun hazır! Game sayfasına gitmek ister misiniz?');
        if (shouldNavigate) {
          // Navigate with friend mode parameter to auto-start friend game
          window.location.href = '/game?mode=friend';
        }
      }, 1000);
    }
  }

  private handleGameInviteDeclined(payload: any) {
    const { responderUsername } = payload;
    
    this.showGameInviteNotification({
      type: 'declined',
      responderUsername
    });
  }

  private handleGameInviteError(payload: any) {
    const { error } = payload;
    
    this.showGameInviteNotification({
      type: 'error',
      error
    });
  }

  // NEW: Show game invite notifications
  private showGameInviteNotification(data: any) {
    const notification = document.createElement('div');
    notification.className = 'fixed top-4 right-4 z-50 max-w-sm bg-white rounded-lg shadow-lg border-l-4 p-4';
    
    let borderColor = 'border-blue-500';
    let title = '';
    let message = '';
    let actions = '';
    
    switch (data.type) {
      case 'received':
        borderColor = 'border-purple-500';
        title = '🏓 Oyun Daveti';
        message = `${data.senderUsername} sizi ${data.gameMode} oyununa davet etti`;
        actions = `
          <div class="flex space-x-2 mt-3">
            <button onclick="acceptGameInviteFromNotification('${data.inviteId}', ${data.senderId})" 
                    class="bg-green-500 hover:bg-green-600 text-white text-xs px-3 py-1 rounded-lg">
              Kabul Et
            </button>
            <button onclick="declineGameInviteFromNotification('${data.inviteId}', ${data.senderId})" 
                    class="bg-red-500 hover:bg-red-600 text-white text-xs px-3 py-1 rounded-lg">
              Reddet
            </button>
          </div>
        `;
        break;
      case 'accepted':
        borderColor = 'border-green-500';
        title = '✅ Davet Kabul Edildi';
        message = `${data.responderUsername} oyun davetinizi kabul etti`;
        if (data.gameReady) {
          message += '. Oyun hazırlanıyor...';
        }
        break;
      case 'declined':
        borderColor = 'border-red-500';
        title = '❌ Davet Reddedildi';
        message = `${data.responderUsername} oyun davetinizi reddetti`;
        break;
      case 'error':
        borderColor = 'border-red-500';
        title = '❌ Hata';
        message = data.error || 'Oyun daveti işlenirken bir hata oluştu';
        break;
    }
    
    notification.className += ` ${borderColor}`;
    notification.innerHTML = `
      <div class="flex">
        <div class="flex-1">
          <p class="text-sm font-medium text-gray-900">${title}</p>
          <p class="text-sm text-gray-500 mt-1">${message}</p>
          ${actions}
        </div>
        <div class="ml-4">
          <button onclick="this.parentElement.parentElement.parentElement.remove()" 
                  class="text-gray-400 hover:text-gray-600">
            ×
          </button>
        </div>
      </div>
    `;
    
    document.body.appendChild(notification);
    
    // Auto-remove after 10 seconds (longer for game invites)
    setTimeout(() => {
      if (notification.parentNode) {
        notification.remove();
      }
    }, 10000);
  }

  // ADD: Missing typing event handler method
  // private handleTypingEvent(userId: number, isTyping: boolean) {
  //   if (userId === this.currentRecipientId) {
  //     this.notifyTypingChanged(userId, isTyping);
  //   }
  // }

  // Helper methods
  private addMessageToCache(userId: number, message: ChatMessage) {
    const messages = this.messages.get(userId) || [];
    
    // Check if message already exists (avoid duplicates)
    const existingMessage = messages.find(m => m.id === message.id);
    if (existingMessage) {
      return;
    }
    
    // Add message and sort by timestamp
    messages.push(message);
    const sortedMessages = messages.sort((a, b) => 
      new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
    );
    
    this.messages.set(userId, sortedMessages);
    this.notifyMessagesUpdated(userId);
  }

  // Notification methods for UI updates
  private notifyConversationsUpdated() {
    window.dispatchEvent(new CustomEvent('chat:conversationsUpdated', {
      detail: Array.from(this.conversations.values())
    }));
  }

  private notifyMessagesUpdated(userId: number) {
    window.dispatchEvent(new CustomEvent('chat:messagesUpdated', {
      detail: { userId, messages: this.messages.get(userId) || [] }
    }));
  }

  private notifyConversationChanged(user: User, messages?: ChatMessage[]) {
    const messageList = messages || this.messages.get(user.id) || [];
    window.dispatchEvent(new CustomEvent('chat:conversationChanged', {
      detail: { user, messages: messageList }
    }));
  }

  private notifyTypingChanged(userId: number, isTyping: boolean) {
    window.dispatchEvent(new CustomEvent('chat:typingChanged', {
      detail: { userId, isTyping }
    }));
  }

  // Getters
  getCurrentRecipient(): User | null {
    return this.currentRecipientId ? this.users.get(this.currentRecipientId) || null : null;
  }

  getConversations(): Conversation[] {
    return Array.from(this.conversations.values());
  }

  getMessages(userId: number): ChatMessage[] {
    return this.messages.get(userId) || [];
  }

  // Cleanup
  destroy() {
    chatClient.disconnect();
    if (this.typingTimeout) {
      clearTimeout(this.typingTimeout);
    }
  }
}

// Singleton instance
export const chatManager = new ChatManager();