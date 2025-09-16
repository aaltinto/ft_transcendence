import fetchWithAuth from './fetch.js';
import { ChatMessage, Conversation, User } from './chatClient.js';
import tokenClass from './token.js';

export class ChatAPI {
  private baseUrl = '/chat-api';
  private userBaseUrl = '/user';
  private imageBaseUrl = '/image';

  // Get user's conversations
  async getConversations(): Promise<{ success: boolean; data?: Conversation[]; error?: string }> {
    try {
      const response = await fetchWithAuth(`${this.baseUrl}/conversations`);
      
      if (!response.ok) {
        const error = await response.json();
        return { success: false, error: error.error || 'Failed to fetch conversations' };
      }

      const result = await response.json();
      return { success: true, data: result.data || [] };
    } catch (error) {
      console.error('Failed to fetch conversations:', error);
      return { success: false, error: 'Network error' };
    }
  }

  // Get conversation history with another user
  async getMessageHistory(otherUserId: number): Promise<{ success: boolean; data?: ChatMessage[]; error?: string }> {
    try {
      const url = `${this.baseUrl}/messages/${otherUserId}`;
      console.log('🔗 ChatAPI: Making request to:', url);
      
      const response = await fetchWithAuth(url);
      console.log('🔗 ChatAPI: Response status:', response.status);
      console.log('🔗 ChatAPI: Response headers:', response.headers);
      
      if (!response.ok) {
        const error = await response.json();
        console.log('🔗 ChatAPI: Error response:', error);
        return { success: false, error: error.error || 'Failed to fetch messages' };
      }

      const messages = await response.json();
      console.log('🔗 ChatAPI: Success response:', messages);
      return { success: true, data: Array.isArray(messages) ? messages : [] };
    } catch (error) {
      console.error('Failed to fetch message history:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error('Error details:', {
        name: error instanceof Error ? error.name : 'Unknown',
        message: errorMessage,
        stack: error instanceof Error ? error.stack : undefined
      });
      return { success: false, error: `Network error: ${errorMessage}` };
    }
  }

  // Search users (using user-service)
  async searchUsers(query: string): Promise<{ success: boolean; data?: User[]; error?: string }> {
    try {
      console.log('ChatAPI: searchUsers called with query:', query);
      if (query.length < 2) {
        console.log('ChatAPI: query too short, returning empty result');
        return { success: true, data: [] };
      }

      const url = `${this.userBaseUrl}/search?q=${encodeURIComponent(query)}`;
      console.log('ChatAPI: making request to:', url);
      const response = await fetchWithAuth(url);
      
      console.log('ChatAPI: response status:', response.status);
      if (!response.ok) {
        const error = await response.json();
        console.log('ChatAPI: error response:', error);
        return { success: false, error: error.error || 'Failed to search users' };
      }

      const result = await response.json();
      console.log('ChatAPI: success response:', result);
      return { success: true, data: result.results || [] };
    } catch (error) {
      console.error('ChatAPI: Failed to search users:', error);
      return { success: false, error: 'Network error' };
    }
  }

  // Upload file for chat
  async uploadFile(file: File): Promise<{ success: boolean; data?: any; error?: string }> {
    try {
      // Check file size (3MB limit)
      const maxSize = 3 * 1024 * 1024;
      if (file.size > maxSize) {
        return { success: false, error: 'File size exceeds 3MB limit' };
      }

      const formData = new FormData();
      formData.append('file', file);

      const response = await fetchWithAuth(`${this.imageBaseUrl}/chat/file`, {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        const error = await response.json();
        return { success: false, error: error.error || 'File upload failed' };
      }

      const result = await response.json();
      return { success: true, data: result };
    } catch (error) {
      console.error('File upload failed:', error);
      return { success: false, error: 'Upload error' };
    }
  }

  // Block user
  async blockUser(userId: number): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await fetchWithAuth(`${this.baseUrl}/block/${userId}`, {
        method: 'POST'
      });

      if (!response.ok) {
        const error = await response.json();
        return { success: false, error: error.error || 'Failed to block user' };
      }

      return { success: true };
    } catch (error) {
      console.error('Failed to block user:', error);
      return { success: false, error: 'Network error' };
    }
  }

  // Unblock user
  async unblockUser(userId: number): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await fetchWithAuth(`${this.baseUrl}/block/${userId}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        const error = await response.json();
        return { success: false, error: error.error || 'Failed to unblock user' };
      }

      return { success: true };
    } catch (error) {
      console.error('Failed to unblock user:', error);
      return { success: false, error: 'Network error' };
    }
  }

  // Get user profile (using user-service)
  async getUserProfile(username: string): Promise<{ success: boolean; data?: User; error?: string }> {
    try {
      const response = await fetchWithAuth(`${this.userBaseUrl}/profile?username=${encodeURIComponent(username)}`);
      
      if (!response.ok) {
        const error = await response.json();
        return { success: false, error: error.error || 'User not found' };
      }

      const user = await response.json();
      return { success: true, data: user };
    } catch (error) {
      console.error('Failed to fetch user profile:', error);
      return { success: false, error: 'Network error' };
    }
  }

  // Helper method to get current user ID from token
  private getCurrentUserId(): number | null {
    try {
      const Token = new tokenClass();
      const token = Token.getToken();
      if (!token) return null;
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.id;
    } catch (error) {
      console.error('Failed to get current user ID:', error);
      return null;
    }
  }

  // Friendship APIs
  async sendFriendRequest(friendId: number): Promise<{ success: boolean; error?: string }> {
    try {
      const userId = this.getCurrentUserId();
      if (!userId) return { success: false, error: 'User not authenticated' };

      const response = await fetchWithAuth(`${this.userBaseUrl}/profile/${userId}/friend-request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ friendId })
      });
      
      if (!response.ok) {
        const error = await response.json();
        
        // 409 Conflict durumunda spesifik mesajlar
        if (response.status === 409) {
          const status = error.status;
          if (status === 'pending') {
            return { success: false, error: 'Zaten bu kullanıcıya arkadaşlık isteği gönderilmiş' };
          } else if (status === 'accepted') {
            return { success: false, error: 'Bu kullanıcı zaten arkadaşınız' };
          } else if (status === 'blocked') {
            return { success: false, error: 'Bu kullanıcı tarafından engellenmişsiniz' };
          }
        }
        
        return { success: false, error: error.error || 'Failed to send friend request' };
      }

      return { success: true };
    } catch (error) {
      console.error('Failed to send friend request:', error);
      return { success: false, error: 'Network error' };
    }
  }

  async acceptFriendRequest(friendId: number): Promise<{ success: boolean; error?: string }> {
    try {
      const userId = this.getCurrentUserId();
      console.log('Current userId:', userId, 'friendId:', friendId);
      
      if (!userId) return { success: false, error: 'User not authenticated' };

      const url = `${this.userBaseUrl}/profile/${userId}/friends/${friendId}/accept`;
      console.log('Accept friend request URL:', url);
      
      const response = await fetchWithAuth(url, {
        method: 'PATCH'
      });
      
      if (!response.ok) {
        const error = await response.json();
        console.error('Accept friend request API error:', error);
        return { success: false, error: error.error || 'Failed to accept friend request' };
      }

      return { success: true };
    } catch (error) {
      console.error('Failed to accept friend request:', error);
      return { success: false, error: 'Network error' };
    }
  }

  async rejectFriendRequest(friendId: number): Promise<{ success: boolean; error?: string }> {
    try {
      const userId = this.getCurrentUserId();
      if (!userId) return { success: false, error: 'User not authenticated' };

      const response = await fetchWithAuth(`${this.userBaseUrl}/profile/${userId}/friends/${friendId}/reject`, {
        method: 'PATCH'
      });
      
      if (!response.ok) {
        const error = await response.json();
        return { success: false, error: error.error || 'Failed to reject friend request' };
      }

      return { success: true };
    } catch (error) {
      console.error('Failed to reject friend request:', error);
      return { success: false, error: 'Network error' };
    }
  }

  async removeFriend(friendId: number): Promise<{ success: boolean; error?: string }> {
    try {
      const userId = this.getCurrentUserId();
      if (!userId) return { success: false, error: 'User not authenticated' };

      const response = await fetchWithAuth(`${this.userBaseUrl}/profile/${userId}/friends/${friendId}`, {
        method: 'DELETE'
      });
      
      if (!response.ok) {
        const error = await response.json();
        return { success: false, error: error.error || 'Failed to remove friend' };
      }

      return { success: true };
    } catch (error) {
      console.error('Failed to remove friend:', error);
      return { success: false, error: 'Network error' };
    }
  }

  async getFriendshipStatus(friendId: number): Promise<{ success: boolean; data?: any; error?: string }> {
    try {
      const userId = this.getCurrentUserId();
      if (!userId) return { success: false, error: 'User not authenticated' };

      const response = await fetchWithAuth(`${this.userBaseUrl}/profile/${userId}/friends/${friendId}/status`);
      
      if (!response.ok) {
        const error = await response.json();
        return { success: false, error: error.error || 'Failed to get friendship status' };
      }

      const result = await response.json();
      return { success: true, data: result.data };
    } catch (error) {
      console.error('Failed to get friendship status:', error);
      return { success: false, error: 'Network error' };
    }
  }

  async checkIfBlocked(blockedUserId: number): Promise<{ success: boolean; data?: { isBlocked: boolean }; error?: string }> {
    try {
      const userId = this.getCurrentUserId();
      if (!userId) return { success: false, error: 'User not authenticated' };

      const response = await fetchWithAuth(`${this.userBaseUrl}/profile/${userId}/blocked/${blockedUserId}`);
      
      if (!response.ok) {
        const error = await response.json();
        return { success: false, error: error.error || 'Failed to check block status' };
      }

      const result = await response.json();
      return { success: true, data: result.data };
    } catch (error) {
      console.error('Failed to check block status:', error);
      return { success: false, error: 'Network error' };
    }
  }

  async getFriends(): Promise<{ success: boolean; data?: any[]; error?: string }> {
    try {
      const userId = this.getCurrentUserId();
      if (!userId) return { success: false, error: 'User not authenticated' };

      const response = await fetchWithAuth(`${this.userBaseUrl}/profile/${userId}/friends`);
      
      if (!response.ok) {
        const error = await response.json();
        return { success: false, error: error.error || 'Failed to get friends' };
      }

      const result = await response.json();
      return { success: true, data: result.data?.friends || [] };
    } catch (error) {
      console.error('Failed to get friends:', error);
      return { success: false, error: 'Network error' };
    }
  }

  async getFriendRequests(): Promise<{ success: boolean; data?: any[]; error?: string }> {
    try {
      const userId = this.getCurrentUserId();
      if (!userId) return { success: false, error: 'User not authenticated' };

      const response = await fetchWithAuth(`${this.userBaseUrl}/profile/${userId}/friend-requests`);
      
      if (!response.ok) {
        const error = await response.json();
        return { success: false, error: error.error || 'Failed to get friend requests' };
      }

      const result = await response.json();
      return { success: true, data: result.data || [] };
    } catch (error) {
      console.error('Failed to get friend requests:', error);
      return { success: false, error: 'Network error' };
    }
  }

  // Get user online status
  async getUserOnlineStatus(userId: number): Promise<{ success: boolean; data?: { isOnline: boolean }; error?: string }> {
    try {
      const response = await fetchWithAuth(`${this.userBaseUrl}/profile/${userId}/status`);
      
      if (!response.ok) {
        const error = await response.json();
        return { success: false, error: error.error || 'Failed to get user status' };
      }

      const result = await response.json();
      return { success: true, data: { isOnline: result.isOnline || false } };
    } catch (error) {
      console.error('Failed to get user online status:', error);
      return { success: false, error: 'Network error' };
    }
  }
}

// Singleton instance
export const chatAPI = new ChatAPI();
