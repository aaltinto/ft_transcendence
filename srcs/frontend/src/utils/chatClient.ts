import tokenClass from './token.js';
import { getApiBaseUrl } from '../router/index.js';

// Chat message types
export interface ChatMessage {
  id: number;
  sender_id: number;
  content: string;
  message_type: 'text' | 'file' | 'image' | 'document' | 'game_invite';
  file_url?: string;
  file_name?: string;
  file_size?: number;
  file_type?: string;
  is_read: boolean;
  created_at: string;
}

export interface Conversation {
  conversation_id: number;
  other_user_id: number;
  last_message?: string;
  last_message_time?: string;
  unread_count: number;
}

export interface User {
  id: number;
  username: string;
  avatar_url?: string;
  status?: string;
  friendshipStatus?: 'none' | 'sent' | 'received' | 'friends';
}

// WebSocket message events
export type ChatEventType = 
  | 'WELCOME' 
  | 'NEW_PRIVATE_MESSAGE' 
  | 'NEW_FILE_MESSAGE' 
  | 'TYPING_STARTED' 
  | 'TYPING_STOPPED' 
  | 'ERROR'
  | 'GAME_INVITE_RECEIVED'  // NEW: Add game invite events
  | 'GAME_INVITE_ACCEPTED'  // NEW
  | 'GAME_INVITE_DECLINED'  // NEW  
  | 'GAME_INVITE_ERROR';    // NEW

export interface ChatEvent {
  type: ChatEventType;
  payload: any;
}

// Event listeners
type EventListener = (data: any) => void;

export class ChatClient {
  private ws: WebSocket | null = null;
  private token: tokenClass;
  private eventListeners: Map<ChatEventType, EventListener[]> = new Map();
  private reconnectInterval: number = 5000;
  private reconnectAttempts: number = 0;
  private maxReconnectAttempts: number = 10;
  private isConnecting: boolean = false;

  constructor() {
    this.token = new tokenClass();
    this.initializeEventListeners();
  }

  private initializeEventListeners() {
    // Initialize empty arrays for all event types
    const eventTypes: ChatEventType[] = [
      'WELCOME', 'NEW_PRIVATE_MESSAGE', 'NEW_FILE_MESSAGE', 
      'TYPING_STARTED', 'TYPING_STOPPED', 'ERROR', 
      'GAME_INVITE_RECEIVED'
    ];
    
    eventTypes.forEach(type => {
      this.eventListeners.set(type, []);
    });
  }

  // Connect to WebSocket
  async connect(): Promise<boolean> {
    if (this.isConnecting || (this.ws && this.ws.readyState === WebSocket.OPEN)) {
      return true;
    }

    this.isConnecting = true;

    try {
      const accessToken = this.token.getToken();
      if (!accessToken) {
        const refreshResult = await this.token.refreshToken();
        if (!refreshResult.success) {
          console.error('Chat: Authentication failed');
          this.isConnecting = false;
          return false;
        }
      }

      const token = this.token.getToken();
      if (!token) {
        throw new Error('No token available');
      }
      
      console.log('🔍 Token for WebSocket (first 100 chars):', token.substring(0, 100));
      console.log('🔍 Token parts:', token.split('.').length);
      
      // API base URL'ini al ve WebSocket URL'ini oluştur
      const apiBaseUrl = getApiBaseUrl();
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = apiBaseUrl.replace(/^https?:/, protocol) + '/chat-ws/?token=' + encodeURIComponent(token);
      console.log('🔌 WebSocket URL:', wsUrl);
      
      this.ws = new WebSocket(wsUrl);

      this.ws.onopen = () => {
        console.log('🚀 Chat WebSocket connected');
        this.reconnectAttempts = 0;
        this.isConnecting = false;
      };

      this.ws.onmessage = (event) => {
        try {
          const chatEvent: ChatEvent = JSON.parse(event.data);
          this.handleMessage(chatEvent);
        } catch (error) {
          console.error('Chat: Failed to parse message:', error);
        }
      };

      this.ws.onclose = () => {
        console.log('💔 Chat WebSocket disconnected');
        this.isConnecting = false;
        this.attemptReconnect();
      };

      this.ws.onerror = (error) => {
        console.error('Chat WebSocket error:', error);
        this.isConnecting = false;
      };

      return true;
    } catch (error) {
      console.error('Chat: Connection failed:', error);
      this.isConnecting = false;
      return false;
    }
  }

  // Reconnection logic
  private attemptReconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('Chat: Max reconnection attempts reached');
      return;
    }

    this.reconnectAttempts++;
    console.log(`Chat: Attempting to reconnect (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
    
    setTimeout(() => {
      this.connect();
    }, this.reconnectInterval);
  }

  // Handle incoming messages
  private handleMessage(event: ChatEvent) {
    const listeners = this.eventListeners.get(event.type) || [];
    listeners.forEach(listener => {
      try {
        listener(event.payload);
      } catch (error) {
        console.error(`Chat: Error in event listener for ${event.type}:`, error);
      }
    });
  }

  // Event subscription
  on(eventType: ChatEventType, listener: EventListener) {
    const listeners = this.eventListeners.get(eventType) || [];
    listeners.push(listener);
    this.eventListeners.set(eventType, listeners);
  }

  // Remove event listener
  off(eventType: ChatEventType, listener: EventListener) {
    const listeners = this.eventListeners.get(eventType) || [];
    const index = listeners.indexOf(listener);
    if (index > -1) {
      listeners.splice(index, 1);
    }
  }

  // Send private message
  sendMessage(recipientId: number, content: string) {
    console.log('ChatClient.sendMessage called for recipient:', recipientId, 'content:', content);
    console.log('WebSocket state:', this.ws?.readyState);
    
    if (!this.isConnected()) {
      console.error('Chat: WebSocket not connected, readyState:', this.ws?.readyState);
      return false;
    }

    const message = {
      type: 'PRIVATE_MESSAGE',
      payload: {
        recipientId,
        content
      }
    };

    console.log('Sending WebSocket message:', message);
    this.ws!.send(JSON.stringify(message));
    console.log('WebSocket message sent successfully');
    return true;
  }

  // Send file message
  sendFileMessage(recipientId: number, content: string, fileData: {
    fileUrl: string;
    fileName: string;
    fileSize: number;
    fileType: string;
    messageType: 'file' | 'image' | 'document';
  }) {
    if (!this.isConnected()) {
      console.error('Chat: WebSocket not connected');
      return false;
    }

    const message = {
      type: 'FILE_MESSAGE',
      payload: {
        recipientId,
        content,
        fileUrl: fileData.fileUrl,
        fileName: fileData.fileName,
        fileSize: fileData.fileSize,
        fileType: fileData.fileType,
        messageType: fileData.messageType
      }
    };

    this.ws!.send(JSON.stringify(message));
    return true;
  }

  // Typing indicators
  startTyping(recipientId: number) {
    if (!this.isConnected()) return false;

    const message = {
      type: 'TYPING_STARTED',
      payload: { recipientId }
    };

    this.ws!.send(JSON.stringify(message));
    return true;
  }

  stopTyping(recipientId: number) {
    if (!this.isConnected()) return false;

    const message = {
      type: 'TYPING_STOPPED',
      payload: { recipientId }
    };

    this.ws!.send(JSON.stringify(message));
    return true;
  }

  // Mark messages as read
  markMessagesAsRead(conversationId: number, userId: number) {
    if (!this.isConnected()) return false;

    const message = {
      type: 'MESSAGES_READ',
      payload: { conversationId, userId }
    };

    this.ws!.send(JSON.stringify(message));
    return true;
  }

  // Check connection status
  isConnected(): boolean {
    const connected = this.ws !== null && this.ws.readyState === WebSocket.OPEN;
    console.log('WebSocket connection status:', connected, 'readyState:', this.ws?.readyState);
    return connected;
  }

  // Disconnect
  disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.reconnectAttempts = this.maxReconnectAttempts; // Prevent reconnection
  }
}

// Singleton instance
export const chatClient = new ChatClient();