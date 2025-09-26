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
    if (data.senderId === this.currentRecipientId) {
      this.notifyTypingChanged(data.senderId, true);
    }
  }

  private handleTypingStopped(data: any) {
    if (data.senderId === this.currentRecipientId) {
      this.notifyTypingChanged(data.senderId, false);
    }
  }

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
