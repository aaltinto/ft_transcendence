import tokenClass from './token.js';
import fetchWithAuth from './fetch.js';
import { getApiBaseUrl } from '../router/index.js';

// Chat message types
export interface ChatMessage {
  id: number;
  sender_id: number;
  content: string;
  message_type: 'text';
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
  | 'ERROR';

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
      'WELCOME', 'NEW_PRIVATE_MESSAGE', 
      'ERROR'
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
      
      // Ticket al
      const apiBaseUrl = getApiBaseUrl();
      const ticketResp = await fetchWithAuth(apiBaseUrl + '/chat-ws-ticket', { method: 'POST' });
      if (!ticketResp.ok) {
        const txt = await ticketResp.text();
        throw new Error('Failed to get chat ticket: ' + txt);
      }
      const ticketJson = await ticketResp.json();
      const ticket = ticketJson.ticket as string;
      if (!ticket) {
        throw new Error('Ticket missing in response');
      }

      // WebSocket URL'ini ticket ile oluştur
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = apiBaseUrl.replace(/^https?:/, protocol) + '/chat-ws/?ticket=' + encodeURIComponent(ticket);
      console.log('🔌 WebSocket URL (ticket):', wsUrl);
      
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