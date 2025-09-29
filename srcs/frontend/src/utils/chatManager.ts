import { chatClient, ChatMessage, Conversation, User } from './chatClient.js';
import { chatAPI } from './chatApi.js';
import { chatNotifications } from './chatNotifications.js';

export class ChatManager {
  private currentUserId: number | null = null;
  private currentRecipientId: number | null = null;
  private conversations: Map<number, Conversation> = new Map();
  private messages: Map<number, ChatMessage[]> = new Map();
  private users: Map<number, User> = new Map();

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
  }
}

// Singleton instance
export const chatManager = new ChatManager();