import { chatClient, ChatMessage, Conversation, User } from './chatClient.js';
import { chatAPI } from './chatApi.js';
import { chatNotifications } from './chatNotifications.js';

export class ChatManager {
  private currentUserId: number | null = null;
  private currentRecipientId: number | null = null;
  private conversations: Map<number, Conversation> = new Map();
  private messages: Map<number, ChatMessage[]> = new Map();
  private users: Map<number, User> = new Map();
  private typingTimeout: NodeJS.Timeout | null = null;
  private eventListeners: Map<string, Function[]> = new Map();
  private isTyping: boolean = false;
  private unreadCounts: Map<number, number> = new Map();
  private loadedConversations: Set<number> = new Set(); // Yüklenen konuşmaları takip et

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

  // Setup WebSocket event listeners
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

    chatClient.on('ERROR', (data) => {
      console.error('Chat WebSocket error:', data);
      chatNotifications.showInAppNotification(`Chat error: ${data.message}`, 'error');
    });
  }

  // Load conversations from API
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

  // Load message history for a conversation (only once per conversation)
  async loadMessageHistory(otherUserId: number) {
    // Eğer bu konuşma daha önce yüklendiyse, tekrar yükleme
    if (this.loadedConversations.has(otherUserId)) {
      console.log('🔄 ChatManager: Messages already loaded for user:', otherUserId);
      this.notifyMessagesUpdated(otherUserId);
      return;
    }

    console.log('🔄 ChatManager: Loading message history for user:', otherUserId);
    const result = await chatAPI.getMessageHistory(otherUserId);
    console.log('🔄 ChatManager: API result:', result);
    
    if (result.success && result.data) {
      // Mesajları tarihe göre sırala (en eski önce)
      const sortedMessages = result.data.sort((a: any, b: any) => 
        new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      );
      console.log('🔄 ChatManager: Sorted messages:', sortedMessages.length, 'messages');
      this.messages.set(otherUserId, sortedMessages);
      this.loadedConversations.add(otherUserId); // Konuşmayı yüklendi olarak işaretle
      this.updateUnreadCount(otherUserId);
      this.notifyMessagesUpdated(otherUserId);
    } else {
      console.log('❌ ChatManager: Failed to load messages:', result.error);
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
    
    // Load message history
    await this.loadMessageHistory(user.id);
    
    this.notifyConversationChanged(user);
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
    
    // Mesaj WebSocket üzerinden geri gelecek ve veritabanına kaydedilecek
    // Bu sayede gerçek mesaj zamanı ve ID'si ile eklenir
    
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

    // Mesajı conversation'a ekle
    this.addMessageToCache(data.senderId, message);
    
    // Emit newMessage event for UI
    this.emit('newMessage', message);
    
    // Show notification if message is from someone else
    if (data.senderId !== this.currentUserId) {
      const sender = this.users.get(data.senderId);
      const senderName = sender?.username || `User ${data.senderId}`;
      chatNotifications.notifyNewMessage(senderName, data.content);
      
      // Okunmamış mesaj sayısını güncelle
      this.updateUnreadCount(data.senderId);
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

    // Mesajı conversation'a ekle
    this.addMessageToCache(data.senderId, message);
    
    // Show notification
    if (data.senderId !== this.currentUserId) {
      const sender = this.users.get(data.senderId);
      const senderName = sender?.username || `User ${data.senderId}`;
      chatNotifications.notifyNewMessage(senderName, data.file_name, true);
    }
  }

  private handleTypingStarted(data: any) {
    this.emit('typingStarted', data);
    if (data.senderId === this.currentRecipientId) {
      this.notifyTypingChanged(data.senderId, true);
    }
  }

  private handleTypingStopped(data: any) {
    this.emit('typingStopped', data);
    if (data.senderId === this.currentRecipientId) {
      this.notifyTypingChanged(data.senderId, false);
    }
  }

  // Helper methods
  private addMessageToCache(_userId: number, message: ChatMessage) {
    // Mesajın conversation partner'ını bul
    // Eğer mesaj kendimizden geliyorsa, currentRecipientId kullan
    // Eğer mesaj başkasından geliyorsa, sender_id kullan
    const conversationPartnerId = message.sender_id === this.currentUserId ? this.currentRecipientId : message.sender_id;
    
    if (!conversationPartnerId) {
      console.error('No conversation partner ID found for message:', message);
      return;
    }
    
    const messages = this.messages.get(conversationPartnerId) || [];
    
    // Mesajı ekle
    messages.push(message);
    
    // Tüm mesajları tarihe göre sırala (en eski önce)
    messages.sort((a, b) => 
      new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
    );
    
    this.messages.set(conversationPartnerId, messages);
    this.notifyMessagesUpdated(conversationPartnerId);
  }

  // Yeni mesajı veritabanına kaydet
  async saveMessageToDatabase(message: ChatMessage): Promise<boolean> {
    try {
      console.log('💾 Saving message to database:', message);
      // Bu metod chat-service'te zaten mevcut
      // WebSocket üzerinden gelen mesajlar otomatik olarak kaydediliyor
      return true;
    } catch (error) {
      console.error('Failed to save message to database:', error);
      return false;
    }
  }

  // Event emitter methods
  on(event: string, callback: Function) {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, []);
    }
    this.eventListeners.get(event)!.push(callback);
  }

  off(event: string, callback: Function) {
    const listeners = this.eventListeners.get(event);
    if (listeners) {
      const index = listeners.indexOf(callback);
      if (index > -1) {
        listeners.splice(index, 1);
      }
    }
  }

  private emit(event: string, data?: any) {
    const listeners = this.eventListeners.get(event);
    if (listeners) {
      listeners.forEach(callback => callback(data));
    }
  }

  // Notification methods for UI updates
  private notifyConversationsUpdated() {
    this.emit('conversationsUpdated');
    window.dispatchEvent(new CustomEvent('chat:conversationsUpdated', {
      detail: Array.from(this.conversations.values())
    }));
  }

  private notifyMessagesUpdated(userId: number) {
    this.emit('messagesUpdated', { userId, messages: this.messages.get(userId) || [] });
    window.dispatchEvent(new CustomEvent('chat:messagesUpdated', {
      detail: { userId, messages: this.messages.get(userId) || [] }
    }));
  }

  private notifyConversationChanged(user: User) {
    this.emit('conversationChanged', { user, messages: this.messages.get(user.id) || [] });
    window.dispatchEvent(new CustomEvent('chat:conversationChanged', {
      detail: { user, messages: this.messages.get(user.id) || [] }
    }));
  }

  private notifyTypingChanged(userId: number, isTyping: boolean) {
    this.emit('typingChanged', { userId, isTyping });
    window.dispatchEvent(new CustomEvent('chat:typingChanged', {
      detail: { userId, isTyping }
    }));
  }

  // Unread count methods
  private updateUnreadCount(userId: number) {
    const messages = this.messages.get(userId) || [];
    const unreadCount = messages.filter(msg => 
      msg.sender_id !== this.currentUserId && !msg.is_read
    ).length;
    
    this.unreadCounts.set(userId, unreadCount);
    this.emit('unreadCountUpdated', { userId, count: unreadCount });
  }

  getUnreadCount(userId: number): number {
    return this.unreadCounts.get(userId) || 0;
  }

  markMessagesAsRead(userId: number) {
    const messages = this.messages.get(userId) || [];
    messages.forEach(msg => {
      if (msg.sender_id !== this.currentUserId) {
        msg.is_read = true;
      }
    });
    this.messages.set(userId, messages);
    this.updateUnreadCount(userId);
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
