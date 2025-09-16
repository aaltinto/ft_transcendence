import '../styles/Chat.css'; 
import { navigateTo } from '../router/index.js';
import tokenClass from '../utils/token.js';
import { chatAPI } from '../utils/chatApi.js';
import { chatManager } from '../utils/chatManager.js';
import { chatNotifications } from '../utils/chatNotifications.js';
import fetchWithAuth from '../utils/fetch.js';

// Chat sayfası için interfaces
interface Friend {
  id: number;
  username: string;
  avatar_url?: string;
  status: 'online' | 'offline';
  last_seen?: string;
}

interface Message {
  id: number;
  sender_id: number;
  content: string;
  message_type: 'text' | 'file' | 'image' | 'document' | 'game_invite' | 'sticker';
  file_url?: string;
  file_name?: string;
  file_size?: number;
  file_type?: string;
  created_at: string;
  is_read: boolean;
}

// interface Conversation {
//   id: number;
//   other_user: Friend;
//   last_message?: string;
//   last_message_time?: string;
//   unread_count: number;
// }

let currentUserId: number | null = null;
let currentFriend: Friend | null = null;
let friends: Friend[] = [];
let typingTimeout: NodeJS.Timeout | null = null;
let onlineStatusInterval: NodeJS.Timeout | null = null;

export async function ChatPage() {
  const Token = new tokenClass();
  
  // Token kontrolü
  const token = Token.getToken();
  if (!token) {
    navigateTo('/login');
    return;
  }

  // Kullanıcı bilgilerini al
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    currentUserId = payload.id;
  } catch (error) {
    console.error('Failed to parse token:', error);
    navigateTo('/login');
    return;
  }

  const app = document.querySelector<HTMLDivElement>('#app')!;
  
  // Chat sayfası için global scroll'u devre dışı bırak
  document.body.classList.add('chat-page-active');
  
  app.innerHTML = `
    <div class="chat-container">
      <!-- Sidebar (Sol Panel) -->
      <div class="chat-sidebar" id="chatSidebar">
        <!-- Header -->
        <div class="sidebar-header">
          <div class="user-info">
            <div class="user-avatar">
              <img src="/default-avatar.png" alt="You" id="currentUserAvatar">
            </div>
            <div class="user-details">
              <h3 id="currentUserName">Loading...</h3>
              <span class="user-status online">Çevrimiçi</span>
            </div>
    </div>
          <div class="header-actions">
            <button class="action-btn" id="newChatBtn" title="Yeni Sohbet">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M20 2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h4v3c0 .6.4 1 1 1h.5c.2 0 .5-.1.7-.3L14.5 18H20c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-7 12h-2v-2h2v2zm0-4h-2V6h2v4z"/>
              </svg>
                </button>
            <button class="action-btn" id="menuBtn" title="Menü">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/>
              </svg>
                </button>
              </div>
            </div>


        <!-- Tab Navigation -->
        <div class="sidebar-tabs">
          <button class="tab-btn active" id="friendsTab" data-tab="friends">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M16 4c0-1.11.89-2 2-2s2 .89 2 2-.89 2-2 2-2-.89-2-2zm4 18v-6h2.5l-2.54-7.63A1.5 1.5 0 0 0 18.54 7H16c-.8 0-1.54.37-2.01.99L12 10l-1.99-2.01A2.5 2.5 0 0 0 8 7H5.46c-.8 0-1.54.37-2.01.99L1 10.5V22h2v-6h2.5l2.5 7.5h2L10 16h2l1.5 7.5h2L16 16h2v6h2z"/>
            </svg>
            Arkadaşlar
          </button>
          <button class="tab-btn" id="requestsTab" data-tab="requests">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
            </svg>
            İstekler
            <span class="request-badge" id="requestBadge" style="display: none;">0</span>
          </button>
        </div>

        <!-- Friends List -->
        <div class="conversations-list" id="conversationsList">
          <!-- Sohbetler dinamik olarak eklenecek -->
        </div>

        <!-- Friend Requests List -->
        <div class="friend-requests-list" id="friendRequestsList" style="display: none;">
          <!-- Arkadaşlık istekleri dinamik olarak eklenecek -->
        </div>

      </div>

      <!-- Ana Chat Alanı (Sağ Panel) -->
      <div class="chat-main" id="chatMain">
        <!-- Varsayılan durum -->
        <div class="chat-welcome" id="chatWelcome">
          <div class="welcome-content">
            <div class="welcome-icon">💬</div>
            <h2>Transcendence Chat</h2>
            <p>Arkadaşlarınızla sohbet etmeye başlayın.<br>Sol taraftan bir arkadaşınızı seçin.</p>
              </div>
            </div>

        <!-- Chat Alanı (Modern WhatsApp Style) -->
        <div class="chat-area" id="chatArea" style="display: none;">
          
          <!-- 1. Modern Chat Header -->
          <div class="modern-chat-header">
            <div class="header-left">
              <button class="back-btn" id="backBtn">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/>
                    </svg>
                  </button>
              <div class="friend-profile" src="https://localhost:8443/profile">
                <div class="friend-avatar-wrapper">
                  <img src="/default-avatar.png" alt="Friend" id="friendAvatar" class="friend-avatar-img">
                  <div class="online-status" id="friendOnlineIndicator"></div>
                  </div>
                <div class="friend-details">
                  <h3 id="friendName" class="friend-name">Arkadaş Adı</h3>
                  <span id="friendStatus" class="friend-last-seen">Son görülme...</span>
                </div>
              </div>
            </div>
            <div class="header-actions" id="headerActions">
              <!-- Video Call Button -->
              <button class="header-action-btn video-call-btn" id="videoCallBtn" title="Görüntülü Arama">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4zM14 13h-3v3H9v-3H6v-2h3V8h2v3h3v2z"/>
                </svg>
              </button>
              <!-- Voice Call Button -->
              <button class="header-action-btn voice-call-btn" id="voiceCallBtn" title="Sesli Arama">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M20.01 15.38c-1.23 0-2.42-.2-3.53-.56-.35-.12-.74-.03-1.01.24l-1.57 1.97c-2.83-1.35-5.48-3.9-6.89-6.83l1.95-1.66c.27-.28.35-.67.24-1.02-.37-1.11-.56-2.3-.56-3.53 0-.54-.45-.99-.99-.99H4.19C3.65 3 3 3.24 3 3.99 3 13.28 10.73 21 20.01 21c.71 0 .99-.63.99-1.18v-3.45c0-.54-.45-.99-.99-.99z"/>
                </svg>
              </button>
              <!-- Block Button -->
              <button class="header-action-btn block-btn" id="blockBtn" title="Engelle">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                </svg>
              </button>
              </div>
            </div>

          <!-- 2. Modern Messages Area -->
          <div class="modern-messages-container" id="messagesContainer">
            <div class="messages-list" id="messagesList">
              <!-- Mesajlar dinamik olarak eklenecek -->
            </div>

            <!-- Typing Indicator -->
            <div class="typing-indicator" id="typingIndicator" style="display: none;">
              <div class="typing-content">
                <div class="typing-avatar">
                  <img src="/default-avatar.png" alt="Friend" id="typingAvatar">
                </div>
                <div class="typing-bubble">
                  <div class="typing-dots">
                    <span></span>
                    <span></span>
                    <span></span>
            </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 3. Modern Input Area (Alt kısımda) -->
          <div class="modern-input-container" id="messageInputContainer">
            <div class="input-wrapper">
              <button class="attach-file-btn" id="attachBtn" title="Dosya Ekle">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M16.5 6v11.5c0 2.21-1.79 4-4 4s-4-1.79-4-4V5c0-1.38 1.12-2.5 2.5-2.5s2.5 1.12 2.5 2.5v10.5c0 .55-.45 1-1 1s-1-.45-1-1V6H10v9.5c0 1.38 1.12 2.5 2.5 2.5s2.5-1.12 2.5-2.5V5c0-2.21-1.79-4-4-4S7 2.79 7 5v12.5c0 3.04 2.46 5.5 5.5 5.5s5.5-2.46 5.5-5.5V6h-1.5z"/>
                </svg>
              </button>
              <button class="emoji-btn" id="emojiBtn" title="Emoji">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-5.5-2c.83 0 1.5-.67 1.5-1.5S7.33 15 6.5 15 5 15.67 5 16.5s.67 1.5 1.5 1.5zm11 0c.83 0 1.5-.67 1.5-1.5s-.67-1.5-1.5-1.5-1.5.67-1.5 1.5.67 1.5 1.5 1.5zM9 11.5c0-.83.67-1.5 1.5-1.5s1.5.67 1.5 1.5-.67 1.5-1.5 1.5S9 12.33 9 11.5zm4.5 0c0-.83.67-1.5 1.5-1.5s1.5.67 1.5 1.5-.67 1.5-1.5 1.5-1.5-.67-1.5-1.5z"/>
                </svg>
              </button>
              <button class="sticker-btn" id="stickerBtn" title="Sticker">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                </svg>
              </button>
              <div class="message-input-box">
                <textarea 
                  id="messageInput" 
                  placeholder="Bir mesaj yazın..."
                  rows="1"
                  maxlength="4000"
                  class="message-textarea"
                ></textarea>
                <input type="file" id="fileInput" accept="image/*,.pdf,.doc,.docx,.txt" style="display: none;">
              </div>
              <button class="send-message-btn" id="sendBtn" title="Gönder">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
                </svg>
              </button>
              </div>
            </div>

            <!-- Emoji Picker -->
            <div class="emoji-picker" id="emojiPicker" style="display: none;">
              <div class="emoji-picker-header">
                <span>Emoji Seçin</span>
                <button class="close-picker" id="closeEmojiPicker">×</button>
              </div>
              <div class="emoji-categories">
                <button class="emoji-category active" data-category="recent">🕒</button>
                <button class="emoji-category" data-category="smileys">😀</button>
                <button class="emoji-category" data-category="people">👥</button>
                <button class="emoji-category" data-category="animals">🐶</button>
                <button class="emoji-category" data-category="food">🍕</button>
                <button class="emoji-category" data-category="activities">⚽</button>
                <button class="emoji-category" data-category="travel">✈️</button>
                <button class="emoji-category" data-category="objects">📱</button>
                <button class="emoji-category" data-category="symbols">❤️</button>
                <button class="emoji-category" data-category="flags">🏳️</button>
              </div>
              <div class="emoji-grid" id="emojiGrid">
                <!-- Emojiler dinamik olarak eklenecek -->
              </div>
            </div>

            <!-- Sticker Picker -->
            <div class="sticker-picker" id="stickerPicker" style="display: none;">
              <div class="sticker-picker-header">
                <span>Sticker Seçin</span>
                <button class="close-picker" id="closeStickerPicker">×</button>
              </div>
              <div class="sticker-categories" id="stickerCategories">
                <!-- Sticker kategorileri dinamik olarak eklenecek -->
              </div>
              <div class="sticker-grid" id="stickerGrid">
                <!-- Sticker'lar dinamik olarak eklenecek -->
              </div>
            </div>

            <!-- Video Call Modal -->
            <div class="video-call-modal" id="videoCallModal" style="display: none;">
              <div class="video-call-container">
                <div class="video-call-header">
                  <div class="call-info">
                    <div class="caller-info">
                      <img id="callerAvatar" src="/default-avatar.png" alt="Caller" class="caller-avatar">
                      <div class="caller-details">
                        <h3 id="callerName">Arkadaş Adı</h3>
                        <span id="callStatus">Aranıyor...</span>
                      </div>
                    </div>
                  </div>
                  <button class="close-call-btn" id="closeCallBtn">×</button>
                </div>
                
                <div class="video-container">
                  <div class="remote-video-container">
                    <video id="remoteVideo" autoplay playsinline></video>
                    <div class="remote-video-overlay" id="remoteVideoOverlay">
                      <div class="remote-user-info">
                        <img id="remoteUserAvatar" src="/default-avatar.png" alt="Remote User" class="remote-avatar">
                        <span id="remoteUserName">Arkadaş Adı</span>
                      </div>
                    </div>
                  </div>
                  
                  <div class="local-video-container">
                    <video id="localVideo" autoplay playsinline muted></video>
                    <div class="local-video-overlay">
                      <span class="local-user-name">Sen</span>
                    </div>
                  </div>
                </div>
                
                <div class="call-controls">
                  <button class="control-btn mute-btn" id="muteBtn" title="Sesi Aç/Kapat">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/>
                    </svg>
                  </button>
                  
                  <button class="control-btn video-btn" id="videoBtn" title="Kamerayı Aç/Kapat">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4zM14 13h-3v3H9v-3H6v-2h3V8h2v3h3v2z"/>
                    </svg>
                  </button>
                  
                  <button class="control-btn end-call-btn" id="endCallBtn" title="Aramayı Bitir">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 9c-1.6 0-3.15.25-4.6.72v3.1c0 .39-.23.74-.56.9-.98.49-1.87 1.12-2.66 1.85-.18.18-.43.28-.7.28-.55 0-1-.45-1-1V9c0-.55.45-1 1-1s1 .45 1 1v2.59c.71-.54 1.53-.98 2.4-1.32.39-.16.6-.56.6-.97V9.72C8.85 9.25 10.4 9 12 9zm7-5H5c-1.1 0-2 .9-2 2v6c0 1.1.9 2 2 2h6l2 2h2c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2z"/>
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            <!-- Incoming Call Modal -->
            <div class="incoming-call-modal" id="incomingCallModal" style="display: none;">
              <div class="incoming-call-container">
                <div class="incoming-call-header">
                  <img id="incomingCallerAvatar" src="/default-avatar.png" alt="Caller" class="incoming-caller-avatar">
                  <div class="incoming-caller-info">
                    <h3 id="incomingCallerName">Arkadaş Adı</h3>
                    <span id="incomingCallType">Görüntülü Arama</span>
                  </div>
                </div>
                
                <div class="incoming-call-actions">
                  <button class="incoming-call-btn accept-btn" id="acceptCallBtn">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M20.01 15.38c-1.23 0-2.42-.2-3.53-.56-.35-.12-.74-.03-1.01.24l-1.57 1.97c-2.83-1.35-5.48-3.9-6.89-6.83l1.95-1.66c.27-.28.35-.67.24-1.02-.37-1.11-.56-2.3-.56-3.53 0-.54-.45-.99-.99-.99H4.19C3.65 3 3 3.24 3 3.99 3 13.28 10.73 21 20.01 21c.71 0 .99-.63.99-1.18v-3.45c0-.54-.45-.99-.99-.99z"/>
                    </svg>
                  </button>
                  
                  <button class="incoming-call-btn reject-btn" id="rejectCallBtn">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 9c-1.6 0-3.15.25-4.6.72v3.1c0 .39-.23.74-.56.9-.98.49-1.87 1.12-2.66 1.85-.18.18-.43.28-.7.28-.55 0-1-.45-1-1V9c0-.55.45-1 1-1s1 .45 1 1v2.59c.71-.54 1.53-.98 2.4-1.32.39-.16.6-.56.6-.97V9.72C8.85 9.25 10.4 9 12 9zm7-5H5c-1.1 0-2 .9-2 2v6c0 1.1.9 2 2 2h6l2 2h2c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2z"/>
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          
        </div>
    </div>
  `;

  // Başlangıç fonksiyonlarını çağır
  await initializeChat();
  
  // Online durumu periyodik olarak güncelle (30 saniyede bir)
  startOnlineStatusUpdates();
  
  // WebRTC'yi başlat
  initializeWebRTC();
}

async function initializeChat() {
  try {
    // ChatManager'ı başlat
    const initialized = await chatManager.initialize(currentUserId!);
    if (!initialized) {
      chatNotifications.showInAppNotification('Chat bağlantısı kurulamadı', 'error');
      return;
    }

    // Arkadaş listesini yükle
    await loadFriends();
    
    // Event listener'ları ekle
    setupEventListeners();
    
    // Kullanıcı bilgilerini güncelle
    await updateCurrentUserInfo();

    // ChatManager event listener'ları
    setupChatManagerListeners();
    
    console.log('Chat initialized successfully');
  } catch (error) {
    console.error('Chat initialization failed:', error);
    chatNotifications.showInAppNotification('Chat başlatılamadı', 'error');
  }
}

async function loadFriends() {
  try {
    console.log('🔄 Loading friends...');
    const result = await chatAPI.getFriends();
    console.log('📊 Friends API result:', result);
    
    if (result.success) {
      const rawFriends = result.data || [];
      console.log('👥 Raw friends data:', rawFriends);
      
      // Mevcut kullanıcının ID'sini al
      const Token = new tokenClass();
      const token = Token.getToken();
      let currentUserId = null;
      
      if (token) {
        try {
          const payload = JSON.parse(atob(token.split('.')[1]));
          currentUserId = payload.id;
          console.log('👤 Current user ID:', currentUserId);
        } catch (error) {
          console.error('Failed to parse token:', error);
        }
      }
      
      // Duplikasyonları kaldır ve mevcut kullanıcıyı filtrele
      friends = rawFriends.filter((friend: any, index: number, arr: any[]) => {
        // Mevcut kullanıcıyı kaldır
        if (currentUserId && friend.id === currentUserId) return false;
        
        // Duplikasyonları kaldır (ilk görüleni koru)
        return arr.findIndex((f: any) => f.id === friend.id) === index;
      });
      
      console.log('✅ Filtered friends:', friends);
      
      // Her arkadaş için online durumunu kontrol et
      await updateFriendsOnlineStatus();
      
      console.log('Loaded friends:', friends.length, 'unique friends');
      updateConversationsList();
    }
  } catch (error) {
    console.error('Failed to load friends:', error);
  }
}

async function updateFriendsOnlineStatus() {
  try {
    // Tüm arkadaşlar için online durumunu kontrol et
    const onlineStatusPromises = friends.map(async (friend: any) => {
      try {
        const statusResult = await chatAPI.getUserOnlineStatus(friend.id);
        if (statusResult.success) {
          friend.status = statusResult.data?.isOnline ? 'online' : 'offline';
    } else {
          friend.status = 'offline'; // Varsayılan olarak offline
        }
      } catch (error) {
        console.error(`Failed to get online status for user ${friend.id}:`, error);
        friend.status = 'offline';
      }
    });
    
    await Promise.all(onlineStatusPromises);
  } catch (error) {
    console.error('Failed to update friends online status:', error);
  }
}

async function updateCurrentUserInfo() {
  try {
    // Token'dan kullanıcı bilgilerini al
    const Token = new tokenClass();
    const token = Token.getToken();
    
    if (!token) return;
    
    const payload = JSON.parse(atob(token.split('.')[1]));
    const username = payload.username;
    
    // Kullanıcı profil bilgilerini API'den çek
    const profileResult = await chatAPI.getUserProfile(username);
    
    if (profileResult.success && profileResult.data) {
      const user = profileResult.data;
      
      // Kullanıcı adını güncelle
      const nameElement = document.getElementById('currentUserName');
      if (nameElement) {
        nameElement.textContent = user.username || 'Sen';
      }
      
      // Avatar'ı güncelle
      const avatarElement = document.getElementById('currentUserAvatar') as HTMLImageElement;
      if (avatarElement && user.avatar_url) {
        avatarElement.src = user.avatar_url;
        avatarElement.onerror = () => {
          avatarElement.src = '/default-avatar.png';
        };
      }
    }
  } catch (error) {
    console.error('Failed to load current user info:', error);
    // Fallback - sadece kullanıcı adını token'dan al
    try {
      const Token = new tokenClass();
      const token = Token.getToken();
      if (token) {
        const payload = JSON.parse(atob(token.split('.')[1]));
        const nameElement = document.getElementById('currentUserName');
        if (nameElement) {
          nameElement.textContent = payload.username || 'Sen';
        }
      }
    } catch (fallbackError) {
      console.error('Failed to load user info from token:', fallbackError);
    }
  }
}

function setupEventListeners() {
  // Geri buton
  const backBtn = document.getElementById('backBtn');
  backBtn?.addEventListener('click', closeChatArea);

  // Mesaj gönderme
  const sendBtn = document.getElementById('sendBtn');
  const messageInput = document.getElementById('messageInput') as HTMLTextAreaElement;
  
  sendBtn?.addEventListener('click', sendMessage);
  messageInput?.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  });

  // Dosya ekleme
  const attachBtn = document.getElementById('attachBtn');
  const fileInput = document.getElementById('fileInput') as HTMLInputElement;
  
  attachBtn?.addEventListener('click', () => fileInput?.click());
  fileInput?.addEventListener('change', handleFileSelect);

  // Auto-resize textarea ve typing indicator
  messageInput?.addEventListener('input', (e) => {
    autoResizeTextarea(e);
    handleTyping();
  });

  // Tab switching
  const friendsTab = document.getElementById('friendsTab');
  const requestsTab = document.getElementById('requestsTab');

  friendsTab?.addEventListener('click', () => switchTab('friends'));
  requestsTab?.addEventListener('click', () => switchTab('requests'));

  // Emoji picker
  const emojiBtn = document.getElementById('emojiBtn');
  const closeEmojiPicker = document.getElementById('closeEmojiPicker');
  
  emojiBtn?.addEventListener('click', (window as any).toggleEmojiPicker);
  closeEmojiPicker?.addEventListener('click', () => {
    const emojiPicker = document.getElementById('emojiPicker');
    if (emojiPicker) emojiPicker.style.display = 'none';
  });

  // Sticker picker
  const stickerBtn = document.getElementById('stickerBtn');
  const closeStickerPicker = document.getElementById('closeStickerPicker');
  
  stickerBtn?.addEventListener('click', (window as any).toggleStickerPicker);
  closeStickerPicker?.addEventListener('click', () => {
    const stickerPicker = document.getElementById('stickerPicker');
    if (stickerPicker) stickerPicker.style.display = 'none';
  });

  // Emoji category switching
  const emojiCategories = document.querySelectorAll('.emoji-category');
  emojiCategories.forEach(category => {
    category.addEventListener('click', (e) => {
      const target = e.target as HTMLElement;
      const categoryName = target.getAttribute('data-category');
      if (categoryName) {
        // Remove active class from all categories
        emojiCategories.forEach(cat => cat.classList.remove('active'));
        // Add active class to clicked category
        target.classList.add('active');
        // Load emojis for this category
        loadEmojiCategory(categoryName);
      }
    });
  });
}

function switchTab(tab: 'friends' | 'requests') {
  const friendsTab = document.getElementById('friendsTab');
  const requestsTab = document.getElementById('requestsTab');
  const conversationsList = document.getElementById('conversationsList');
  const friendRequestsList = document.getElementById('friendRequestsList');

  if (tab === 'friends') {
    friendsTab?.classList.add('active');
    requestsTab?.classList.remove('active');
    conversationsList?.style.setProperty('display', 'block');
    friendRequestsList?.style.setProperty('display', 'none');
  } else {
    friendsTab?.classList.remove('active');
    requestsTab?.classList.add('active');
    conversationsList?.style.setProperty('display', 'none');
    friendRequestsList?.style.setProperty('display', 'block');
    
    // Load friend requests when switching to requests tab
    loadFriendRequests();
  }
}


function updateConversationsList() {
  const conversationsList = document.getElementById('conversationsList');
  if (!conversationsList) return;

  if (friends.length === 0) {
    conversationsList.innerHTML = `
      <div class="no-conversations">
        <div class="no-conversations-icon">👥</div>
        <h3>Henüz arkadaş yok</h3>
        <p>Arkadaş ekleyerek sohbete başlayın</p>
      </div>
    `;
    return;
  }

  // Arkadaşları sohbet listesi olarak göster
  conversationsList.innerHTML = friends.map(friend => {
    const unreadCount = chatManager.getUnreadCount(friend.id);
    return `
      <div class="conversation-item" onclick="startChat(${friend.id})">
        <div class="conversation-avatar">
          <img src="${friend.avatar_url || '/default-avatar.png'}" alt="${friend.username}">
          <div class="online-indicator ${friend.status}"></div>
        </div>
        <div class="conversation-info">
          <div class="conversation-name">${friend.username}</div>
          <div class="conversation-preview">Mesajlaşmaya başlayın...</div>
        </div>
        <div class="conversation-meta">
          <div class="conversation-time"></div>
          ${unreadCount > 0 ? `<div class="unread-badge">${unreadCount}</div>` : ''}
        </div>
      </div>
    `;
  }).join('');
}

// Global fonksiyonlar
(window as any).startChat = async (friendId: number) => {
  const friend = friends.find(f => f.id === friendId);
  if (!friend) return;

  currentFriend = friend;
  // currentConversationId = null; // Backend'den alınacak - şu anda kullanılmıyor
  
  // Engelleme durumunu kontrol et
  const blockResult = await chatAPI.checkIfBlocked(friendId);
  if (blockResult.success && blockResult.data?.isBlocked) {
    // Engellenmiş kullanıcı - uyarı göster
    showBlockedUserWarning(friendId);
    return;
  }
  
  // Chat alanını göster
  showChatArea();
  
  // Chat header'ı güncelle
  await updateChatHeader();
  
  // Header butonlarını arkadaşlık durumuna göre güncelle
  updateHeaderButtons(friendId);
  
  // Mesajları yükle
  loadMessages(friendId);
  
  // Mesajları okunmuş olarak işaretle
  chatManager.markMessagesAsRead(friendId);
  
  // Mobilde sidebar'ı gizle
  closeSidebarOnMobile();
};

function showBlockedUserWarning(friendId: number) {
  const friend = friends.find(f => f.id === friendId);
  if (!friend) return;

  // Chat alanını göster
  showChatArea();
  
  // Chat header'ı güncelle
  updateChatHeader();
  
  // Engellenmiş kullanıcı uyarısını göster
  const messagesContainer = document.getElementById('messagesContainer');
  if (messagesContainer) {
    messagesContainer.innerHTML = `
      <div class="blocked-user-warning">
        <div class="warning-icon">🚫</div>
        <div class="warning-title">Bu kullanıcı tarafından engellendiniz</div>
        <div class="warning-message">
          ${friend.username} kullanıcısı sizi engellemiş. Eski mesajlarınızı görebilirsiniz ancak yeni mesaj gönderemezsiniz.
        </div>
      </div>
    `;
  }
  
  // Mesaj input'unu devre dışı bırak
  const messageInput = document.getElementById('messageInput') as HTMLTextAreaElement;
  const sendButton = document.getElementById('sendButton') as HTMLButtonElement;
  
  if (messageInput) {
    messageInput.disabled = true;
    messageInput.placeholder = 'Bu kullanıcı tarafından engellendiniz';
  }
  
  if (sendButton) {
    sendButton.disabled = true;
  }
  
  // Eski mesajları yükle (sadece görüntüleme için)
  loadMessages(friendId);
}

function showChatArea() {
  const chatWelcome = document.getElementById('chatWelcome');
  const chatArea = document.getElementById('chatArea');
  
  chatWelcome!.style.display = 'none';
  chatArea!.style.display = 'flex';
}

function closeChatArea() {
  const chatWelcome = document.getElementById('chatWelcome');
  const chatArea = document.getElementById('chatArea');
  
  chatArea!.style.display = 'none';
  chatWelcome!.style.display = 'flex';
  
  currentFriend = null;
}

async function updateChatHeader() {
  if (!currentFriend) return;

  const friendAvatar = document.getElementById('friendAvatar') as HTMLImageElement;
  const friendName = document.getElementById('friendName');
  const friendStatus = document.getElementById('friendStatus');
  const friendOnlineIndicator = document.getElementById('friendOnlineIndicator');

  friendAvatar.src = currentFriend.avatar_url || '/default-avatar.png';
  friendName!.textContent = currentFriend.username;
  
  // Online durumunu güncelle
  try {
    const statusResult = await chatAPI.getUserOnlineStatus(currentFriend.id);
    if (statusResult.success) {
      currentFriend.status = statusResult.data?.isOnline ? 'online' : 'offline';
    }
  } catch (error) {
    console.error('Failed to get online status:', error);
    currentFriend.status = 'offline';
  }
  
  friendStatus!.textContent = currentFriend.status === 'online' ? 'Çevrimiçi' : 'Çevrimdışı';
  friendOnlineIndicator!.className = `online-indicator ${currentFriend.status}`;
}

async function loadMessages(friendId: number) {
  try {
    console.log('🔄 Loading messages for friend ID:', friendId);
    
    // ChatManager ile mesajları yükle (sadece bir kez yükler)
    await chatManager.loadMessageHistory(friendId);
    
    // ChatManager'dan mesajları al ve göster
    const messages = chatManager.getMessages(friendId);
    console.log('📨 Loaded messages from database:', messages.length, 'messages');
    console.log('📨 Messages:', messages);
    
    displayMessages(messages);
  } catch (error) {
    console.error('Failed to load messages:', error);
    displayMessages([]);
  }
}

function displayMessages(msgs: Message[]) {
  const messagesList = document.getElementById('messagesList');
  if (!messagesList) return;

  if (msgs.length === 0) {
    messagesList.innerHTML = `
      <div class="no-messages">
        <div class="no-messages-icon">💬</div>
        <p>Henüz mesaj yok. İlk mesajı gönderin!</p>
      </div>
    `;
    return;
  }

  // Mevcut mesaj sayısını kontrol et
  const currentMessageCount = messagesList.children.length;
  
  // Eğer mesaj sayısı aynıysa, sadece scroll yap (gereksiz render'ı önle)
  if (currentMessageCount === msgs.length && currentMessageCount > 0) {
    scrollToBottom();
    return;
  }

  // Çok fazla mesaj varsa performans için batch'ler halinde ekle
  if (msgs.length > 100) {
    displayMessagesInBatches(msgs, messagesList);
  } else {
    // Az mesaj varsa direkt ekle
    messagesList.innerHTML = msgs.map(msg => createMessageElement(msg)).join('');
    scrollToBottom();
  }
}

function displayMessagesInBatches(msgs: Message[], messagesList: HTMLElement) {
  const batchSize = 50;
  let currentIndex = 0;

  function addBatch() {
    const endIndex = Math.min(currentIndex + batchSize, msgs.length);
    
    for (let i = currentIndex; i < endIndex; i++) {
      const messageElement = createMessageElement(msgs[i]);
      messagesList.insertAdjacentHTML('beforeend', messageElement);
    }
    
    currentIndex = endIndex;
    
    if (currentIndex < msgs.length) {
      // Sonraki batch'i ekle
      setTimeout(addBatch, 10);
    } else {
      // Tüm mesajlar eklendi, scroll'u en alta götür
      scrollToBottom();
    }
  }
  
  addBatch();
}

function createMessageElement(message: Message): string {
  const isOwn = message.sender_id === currentUserId;
  const messageDate = new Date(message.created_at);
  const time = messageDate.toLocaleTimeString('tr-TR', { 
    hour: '2-digit', 
    minute: '2-digit' 
  });
  
  // Mesaj durumu belirleme (WhatsApp tarzı)
  let statusIcon = '';
  if (isOwn) {
    if (message.is_read) {
      statusIcon = '<div class="message-status read">✓✓</div>'; // Okundu (mavi)
    } else {
      statusIcon = '<div class="message-status sent">✓✓</div>'; // Teslim edildi (gri)
    }
  }

  if (message.message_type === 'image') {
    return `
      <div class="message ${isOwn ? 'own' : 'other'}" data-message-id="${message.id}">
        <div class="message-content image-message">
          <img src="${message.file_url}" alt="Image" class="message-image" onclick="openImageViewer('${message.file_url}')">
          ${message.content ? `<p class="image-caption">${message.content}</p>` : ''}
          <div class="message-time">${time}</div>
          ${statusIcon}
        </div>
        <div class="message-reactions" id="reactions-${message.id}">
          <!-- Reaksiyonlar dinamik olarak eklenecek -->
        </div>
        <button class="reaction-btn" onclick="toggleReactionPicker(${message.id})">😊</button>
      </div>
    `;
  }

  if (message.message_type === 'file') {
    return `
      <div class="message ${isOwn ? 'own' : 'other'}" data-message-id="${message.id}">
        <div class="message-content file-message">
          <div class="file-icon">📄</div>
          <div class="file-info">
            <div class="file-name">${message.file_name}</div>
            <div class="file-size">${formatFileSize(message.file_size || 0)}</div>
          </div>
          <button class="file-download" onclick="downloadFile('${message.file_url}', '${message.file_name}')">⬇️</button>
          <div class="message-time">${time}</div>
          ${statusIcon}
        </div>
        <div class="message-reactions" id="reactions-${message.id}">
          <!-- Reaksiyonlar dinamik olarak eklenecek -->
        </div>
        <button class="reaction-btn" onclick="toggleReactionPicker(${message.id})">😊</button>
      </div>
    `;
  }

  if (message.message_type === 'sticker') {
    return `
      <div class="message ${isOwn ? 'own' : 'other'}" data-message-id="${message.id}">
        <div class="message-content sticker-message">
          <img src="${message.file_url}" alt="Sticker" class="sticker-image">
          <div class="message-time">${time}</div>
          ${statusIcon}
        </div>
        <div class="message-reactions" id="reactions-${message.id}">
          <!-- Reaksiyonlar dinamik olarak eklenecek -->
        </div>
        <button class="reaction-btn" onclick="toggleReactionPicker(${message.id})">😊</button>
      </div>
    `;
  }

  return `
    <div class="message ${isOwn ? 'own' : 'other'}" data-message-id="${message.id}">
      <div class="message-content">
        <p>${message.content}</p>
        <div class="message-time">${time}</div>
        ${statusIcon}
      </div>
      <div class="message-reactions" id="reactions-${message.id}">
        <!-- Reaksiyonlar dinamik olarak eklenecek -->
      </div>
      <button class="reaction-btn" onclick="toggleReactionPicker(${message.id})">😊</button>
    </div>
  `;
}

async function sendMessage() {
  const messageInput = document.getElementById('messageInput') as HTMLTextAreaElement;
  const content = messageInput.value.trim();
  
  if (!content) return;
  
  if (!currentFriend) {
    chatNotifications.showInAppNotification('Lütfen önce bir arkadaşınızı seçin', 'error');
    return;
  }

  // Engelleme durumunu kontrol et
  const blockResult = await chatAPI.checkIfBlocked(currentFriend.id);
  if (blockResult.success && blockResult.data?.isBlocked) {
    chatNotifications.showInAppNotification('Bu kullanıcı tarafından engellendiniz. Mesaj gönderemezsiniz.', 'error');
    return;
  }

  // Input'u temizle
  messageInput.value = '';
  autoResizeTextarea({ target: messageInput } as any);

  // ChatManager ile gönder (recipient ID önceden ayarlanmalı)
  // Geçici olarak startConversation ile recipient ID'yi ayarla
  chatManager.startConversation({ 
    id: currentFriend.id, 
    username: currentFriend.username, 
    avatar_url: currentFriend.avatar_url 
  });
  
  // Optimistic update - mesajı hemen göster
  const tempMessage = {
    id: Date.now(), // Geçici ID
    sender_id: currentUserId!,
    content: content,
    message_type: 'text',
    is_read: false,
    created_at: new Date().toISOString()
  };
  
  // Mesajı hemen UI'da göster
  addMessageToUI(tempMessage);
  
  // Backend'e gönder
  chatManager.sendMessage(content);

  // Mesaj WebSocket üzerinden geri gelecek ve doğru sırada eklenecek
}

function addMessageToUI(message: any) {
  const messagesList = document.getElementById('messagesList');
  if (!messagesList) return;

  const messageElement = createMessageElement(message);
  messagesList.insertAdjacentHTML('beforeend', messageElement);
  scrollToBottom();
}

function addSingleMessageToUI(message: any) {
  const messagesList = document.getElementById('messagesList');
  if (!messagesList) return;

  // Eğer "no messages" mesajı varsa, onu kaldır
  const noMessagesDiv = messagesList.querySelector('.no-messages');
  if (noMessagesDiv) {
    noMessagesDiv.remove();
  }

  const messageElement = createMessageElement(message);
  messagesList.insertAdjacentHTML('beforeend', messageElement);
}

function handleFileSelect(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0];
  if (!file) return;

  // 5MB kontrolü
  if (file.size > 5 * 1024 * 1024) {
    alert('Dosya boyutu 5MB\'dan büyük olamaz');
    return;
  }

  // TODO: Dosya upload implementasyonu
  console.log('File selected:', file.name, file.size);
}

function setupChatManagerListeners() {
  // ChatManager event listeners'ı kur
  chatManager.on('conversationChanged', (user: any) => {
    console.log('Conversation changed:', user);
    // Gerekirse UI güncellemeleri yapılabilir
  });

  chatManager.on('conversationsUpdated', () => {
    console.log('Conversations updated');
    // Sohbet listesini güncelle
    loadFriends();
  });

  chatManager.on('messagesUpdated', (data: any) => {
    console.log('Messages updated for user:', data.userId);
    // Bu event sadece bilgi amaçlı, UI güncellemesi newMessage event'inde yapılıyor
    // Gereksiz render'ı önlemek için burada displayMessages çağırmıyoruz
  });

  chatManager.on('newMessage', (message: any) => {
    console.log('New message received:', message);
    
    // Eğer bu mesaj şu anda açık olan konuşmadan geliyorsa
    if (currentFriend && (message.sender_id === currentUserId || message.sender_id === currentFriend.id)) {
      // Optimistic update'i kaldır (eğer kendi mesajımızsa)
      if (message.sender_id === currentUserId) {
        const messagesList = document.getElementById('messagesList');
        if (messagesList) {
          // Son eklenen geçici mesajı kaldır (eğer varsa)
          const lastMessage = messagesList.lastElementChild;
          if (lastMessage && lastMessage.querySelector('.message-content')) {
            lastMessage.remove();
          }
        }
      }
      
      // Sadece yeni mesajı ekle, tüm mesajları tekrar render etme
      addSingleMessageToUI(message);
      scrollToBottom();
    }
  });

  chatManager.on('typingStarted', (data: any) => {
    console.log('Typing started:', data);
    if (currentFriend && data.senderId === currentFriend.id) {
      showTypingIndicator();
    }
  });

  chatManager.on('typingStopped', (data: any) => {
    console.log('Typing stopped:', data);
    if (currentFriend && data.senderId === currentFriend.id) {
      hideTypingIndicator();
    }
  });

  chatManager.on('unreadCountUpdated', (data: any) => {
    console.log('Unread count updated:', data);
    // Arkadaş listesini güncelle
    updateConversationsList();
  });

  console.log('ChatManager listeners setup completed');
}

// Typing indicator fonksiyonları
function showTypingIndicator() {
  const typingIndicator = document.getElementById('typingIndicator');
  const typingAvatar = document.getElementById('typingAvatar') as HTMLImageElement;
  
  if (typingIndicator && currentFriend) {
    typingAvatar.src = currentFriend.avatar_url || '/default-avatar.png';
    typingIndicator.style.display = 'block';
    scrollToBottom();
  }
}

function hideTypingIndicator() {
  const typingIndicator = document.getElementById('typingIndicator');
  if (typingIndicator) {
    typingIndicator.style.display = 'none';
  }
}

function handleTyping() {
  if (!currentFriend) return;

  // TODO: Typing implementation
  // Şu anda mevcut ChatManager'da sendTypingStarted/Stopped yok
  console.log('Typing detected for user:', currentFriend.id);

  // Mevcut timeout'u temizle
  if (typingTimeout) {
    clearTimeout(typingTimeout);
  }

  // 2 saniye sonra typing'i durdur
  typingTimeout = setTimeout(() => {
    console.log('Typing stopped for user:', currentFriend?.id);
  }, 2000);
}

function autoResizeTextarea(e: Event) {
  const textarea = e.target as HTMLTextAreaElement;
  textarea.style.height = 'auto';
  textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
}

function scrollToBottom() {
  const messagesContainer = document.getElementById('messagesContainer');
  if (messagesContainer) {
    // Scroll'u sadece mesajlar container'ında gerçekleştir
    messagesContainer.scrollTo({
      top: messagesContainer.scrollHeight,
      behavior: 'smooth'
    });
  }
}

function closeSidebarOnMobile() {
  // Mobil cihazlarda sidebar'ı gizle
  if (window.innerWidth <= 768) {
    const sidebar = document.getElementById('chatSidebar');
    sidebar?.classList.add('mobile-hidden');
  }
}

function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

// Global fonksiyonlar
(window as any).openImageViewer = (imageUrl: string) => {
  // TODO: Image viewer modal
  window.open(imageUrl, '_blank');
};

(window as any).downloadFile = (fileUrl: string, fileName: string) => {
  const link = document.createElement('a');
  link.href = fileUrl;
  link.download = fileName;
  link.click();
};

// ============ ONLINE STATUS UPDATES ============

function startOnlineStatusUpdates() {
  // Mevcut interval'ı temizle
  if (onlineStatusInterval) {
    clearInterval(onlineStatusInterval);
  }
  
  // 30 saniyede bir online durumu güncelle
  onlineStatusInterval = setInterval(async () => {
    await updateFriendsOnlineStatus();
    updateConversationsList();
    
    // Eğer bir chat açıksa, o kullanıcının durumunu da güncelle
    if (currentFriend) {
      await updateChatHeader();
    }
  }, 30000); // 30 saniye
}

function stopOnlineStatusUpdates() {
  if (onlineStatusInterval) {
    clearInterval(onlineStatusInterval);
    onlineStatusInterval = null;
  }
}

// Global olarak erişilebilir yap
(window as any).stopOnlineStatusUpdates = stopOnlineStatusUpdates;

// ============ DYNAMIC HEADER BUTTONS ============

async function updateHeaderButtons(friendId: number) {
  try {
    const headerActions = document.getElementById('headerActions');
    if (!headerActions) return;

    // Arkadaşlık durumunu kontrol et
    const friendshipResult = await chatAPI.getFriendshipStatus(friendId);
    const isFriend = friendshipResult.success && friendshipResult.data?.status === 'accepted';
    const isBlocked = friendshipResult.success && friendshipResult.data?.status === 'blocked';
    const hasPendingRequest = friendshipResult.success && friendshipResult.data?.status === 'pending';

    // Mevcut butonları temizle
    headerActions.innerHTML = '';

    if (isFriend) {
      // Arkadaş ise: Oyun daveti + Engelle butonları
      headerActions.innerHTML = `
        <button class="header-action-btn" id="gameInviteBtn" title="Oyun Daveti">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M21 6H3c-1.1 0-2 .9-2 2v8c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-10 7H8v3H6v-3H3v-2h3V8h2v3h3v2zm4.5 2c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm4-3c-.83 0-1.5-.67-1.5-1.5S18.67 9 19.5 9s1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/>
          </svg>
        </button>
        <button class="header-action-btn" id="blockBtn" title="Engelle">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zM4 12c0-4.42 3.58-8 8-8 1.85 0 3.55.63 4.9 1.69L5.69 16.9C4.63 15.55 4 13.85 4 12zm8 8c-1.85 0-3.55-.63-4.9-1.69L18.31 7.1C19.37 8.45 20 10.15 20 12c0 4.42-3.58 8-8 8z"/>
          </svg>
        </button>
      `;
    } else if (hasPendingRequest) {
      // Bekleyen istek varsa: Kabul + Reddet butonları
      headerActions.innerHTML = `
        <button class="header-action-btn" id="acceptRequestBtn" title="Arkadaşlık İsteğini Kabul Et">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
          </svg>
        </button>
        <button class="header-action-btn" id="rejectRequestBtn" title="Arkadaşlık İsteğini Reddet">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
          </svg>
        </button>
      `;
    } else if (isBlocked) {
      // Engellenmiş ise: Engeli kaldır butonu
      headerActions.innerHTML = `
        <button class="header-action-btn" id="unblockBtn" title="Engeli Kaldır">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zM4 12c0-4.42 3.58-8 8-8 1.85 0 3.55.63 4.9 1.69L5.69 16.9C4.63 15.55 4 13.85 4 12zm8 8c-1.85 0-3.55-.63-4.9-1.69L18.31 7.1C19.37 8.45 20 10.15 20 12c0 4.42-3.58 8-8 8z"/>
          </svg>
        </button>
      `;
    } else {
      // Hiçbir ilişki yoksa: Arkadaş ekle butonu
      headerActions.innerHTML = `
        <button class="header-action-btn" id="addFriendBtn" title="Arkadaş Ekle">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
          </svg>
        </button>
      `;
    }

    // Event listener'ları ekle
    attachHeaderButtonEvents(friendId);

  } catch (error) {
    console.error('Header butonları güncellenirken hata:', error);
  }
}

function attachHeaderButtonEvents(friendId: number) {
  // Oyun daveti butonu
  const gameInviteBtn = document.getElementById('gameInviteBtn');
  if (gameInviteBtn) {
    gameInviteBtn.addEventListener('click', () => {
      // TODO: Oyun daveti fonksiyonu
      chatNotifications.showInAppNotification('Oyun daveti gönderildi!', 'success');
    });
  }

  // Engelle butonu
  const blockBtn = document.getElementById('blockBtn');
  if (blockBtn) {
    blockBtn.addEventListener('click', async () => {
      try {
        const result = await chatAPI.blockUser(friendId);
        if (result.success) {
          chatNotifications.showInAppNotification('Kullanıcı engellendi', 'success');
          await updateHeaderButtons(friendId);
        } else {
          chatNotifications.showInAppNotification('Engelleme başarısız', 'error');
        }
      } catch (error) {
        chatNotifications.showInAppNotification('Engelleme hatası', 'error');
      }
    });
  }

  // Arkadaş ekle butonu
  const addFriendBtn = document.getElementById('addFriendBtn');
  if (addFriendBtn) {
    addFriendBtn.addEventListener('click', async () => {
      try {
        const result = await chatAPI.sendFriendRequest(friendId);
        if (result.success) {
          chatNotifications.showInAppNotification('Arkadaşlık isteği gönderildi', 'success');
          await updateHeaderButtons(friendId);
        } else {
          chatNotifications.showInAppNotification('İstek gönderilemedi', 'error');
        }
      } catch (error) {
        chatNotifications.showInAppNotification('İstek hatası', 'error');
      }
    });
  }

  // Kabul et butonu
  const acceptRequestBtn = document.getElementById('acceptRequestBtn');
  if (acceptRequestBtn) {
    acceptRequestBtn.addEventListener('click', async () => {
      try {
  const result = await chatAPI.acceptFriendRequest(friendId);
  if (result.success) {
    chatNotifications.showInAppNotification('Arkadaşlık isteği kabul edildi', 'success');
          await updateHeaderButtons(friendId);
  } else {
          chatNotifications.showInAppNotification('Kabul edilemedi', 'error');
        }
      } catch (error) {
        chatNotifications.showInAppNotification('Kabul hatası', 'error');
      }
    });
  }

  // Reddet butonu
  const rejectRequestBtn = document.getElementById('rejectRequestBtn');
  if (rejectRequestBtn) {
    rejectRequestBtn.addEventListener('click', async () => {
      try {
  const result = await chatAPI.rejectFriendRequest(friendId);
  if (result.success) {
    chatNotifications.showInAppNotification('Arkadaşlık isteği reddedildi', 'success');
          await updateHeaderButtons(friendId);
  } else {
          chatNotifications.showInAppNotification('Reddedilemedi', 'error');
        }
      } catch (error) {
        chatNotifications.showInAppNotification('Reddetme hatası', 'error');
      }
    });
  }

  // Engeli kaldır butonu
  const unblockBtn = document.getElementById('unblockBtn');
  if (unblockBtn) {
    unblockBtn.addEventListener('click', async () => {
      try {
        const result = await chatAPI.unblockUser(friendId);
        if (result.success) {
          chatNotifications.showInAppNotification('Engel kaldırıldı', 'success');
          await updateHeaderButtons(friendId);
        } else {
          chatNotifications.showInAppNotification('Engel kaldırılamadı', 'error');
        }
      } catch (error) {
        chatNotifications.showInAppNotification('Engel kaldırma hatası', 'error');
      }
    });
  }
}

// ============ FRIEND REQUESTS FUNCTIONS ============

async function loadFriendRequests() {
  try {
    console.log('🔄 Loading friend requests for user:', currentUserId);
    const response = await fetchWithAuth(`/user/profile/${currentUserId}/friend-requests`);
    console.log('📡 Friend requests response:', response.status, response.ok);
    
    if (!response.ok) {
      throw new Error('Failed to load friend requests');
    }
    
    const data = await response.json();
    console.log('📦 Friend requests data:', data);
    const requests = data.data || [];
    console.log('📋 Friend requests array:', requests);
    
    displayFriendRequests(requests);
    updateRequestBadge(requests.length);
  } catch (error) {
    console.error('❌ Failed to load friend requests:', error);
    displayFriendRequests([]);
  }
}

function displayFriendRequests(requests: any[]) {
  const friendRequestsList = document.getElementById('friendRequestsList');
  if (!friendRequestsList) return;

  if (requests.length === 0) {
    friendRequestsList.innerHTML = `
      <div class="no-requests">
        <div class="no-requests-icon">📭</div>
        <div class="no-requests-text">Henüz arkadaşlık isteği yok</div>
        <div class="no-requests-subtext">Size gelen arkadaşlık istekleri burada görünecek</div>
      </div>
    `;
    return;
  }

  friendRequestsList.innerHTML = requests.map(request => `
    <div class="friend-request-item" data-request-id="${request.request_id}">
      <div class="request-avatar">
        ${request.sender_avatar_url ? 
          `<img src="${request.sender_avatar_url}" alt="${request.sender_username}" class="w-full h-full rounded-full object-cover">` :
          (request.sender_username ? request.sender_username.charAt(0).toUpperCase() : '👤')
        }
      </div>
      <div class="request-info">
        <div class="request-username">${request.sender_username || request.sender_display_name || 'Bilinmeyen Kullanıcı'}</div>
        <div class="request-time">${formatRequestTime(request.created_at)}</div>
      </div>
      <div class="request-actions">
        <button class="request-btn accept-btn" onclick="acceptFriendRequest(${request.request_id})">
          ✓ Kabul
        </button>
        <button class="request-btn reject-btn" onclick="rejectFriendRequest(${request.request_id})">
          ✗ Reddet
        </button>
      </div>
    </div>
  `).join('');
}

function formatRequestTime(timestamp: string): string {
  const now = new Date();
  const requestTime = new Date(timestamp);
  const diffInMinutes = Math.floor((now.getTime() - requestTime.getTime()) / (1000 * 60));
  
  if (diffInMinutes < 1) return 'Az önce';
  if (diffInMinutes < 60) return `${diffInMinutes} dakika önce`;
  
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `${diffInHours} saat önce`;
  
  const diffInDays = Math.floor(diffInHours / 24);
  return `${diffInDays} gün önce`;
}

function updateRequestBadge(count: number) {
  const requestBadge = document.getElementById('requestBadge');
  if (!requestBadge) return;

  if (count > 0) {
    requestBadge.textContent = count.toString();
    requestBadge.style.display = 'inline-block';
  } else {
    requestBadge.style.display = 'none';
  }
}

// ============ EMOJI & STICKER PICKER FUNCTIONS ============

// Emoji kategorileri ve emojiler
const emojiCategories = {
  recent: ['😀', '😂', '❤️', '👍', '👎', '😊', '😢', '😮', '😡', '🎉'],
  smileys: ['😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '😊', '😇', '🙂', '🙃', '😉', '😌', '😍', '🥰', '😘', '😗', '😙', '😚', '😋', '😛', '😝', '😜', '🤪', '🤨', '🧐', '🤓', '😎', '🤩', '🥳', '😏', '😒', '😞', '😔', '😟', '😕', '🙁', '☹️', '😣', '😖', '😫', '😩', '🥺', '😢', '😭', '😤', '😠', '😡', '🤬', '🤯', '😳', '🥵', '🥶', '😱', '😨', '😰', '😥', '😓'],
  people: ['👶', '🧒', '👦', '👧', '🧑', '👨', '👩', '🧓', '👴', '👵', '👤', '👥', '👪', '👨‍👩‍👧', '👨‍👩‍👧‍👦', '👨‍👨‍👦', '👩‍👩‍👧', '👨‍👦', '👨‍👦‍👦', '👨‍👧', '👨‍👧‍👦', '👩‍👦', '👩‍👦‍👦', '👩‍👧', '👩‍👧‍👦'],
  animals: ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🙈', '🙉', '🙊', '🐒', '🦍', '🦧', '🐕', '🐩', '🦮', '🐕‍🦺', '🐈', '🐓', '🦃', '🦚', '🦜', '🦢', '🦩', '🕊️', '🐇', '🦝', '🦨', '🦡', '🦦', '🦥', '🐁', '🐀', '🐿️', '🦔'],
  food: ['🍎', '🍊', '🍋', '🍌', '🍉', '🍇', '🍓', '🫐', '🍈', '🍒', '🍑', '🥭', '🍍', '🥥', '🥝', '🍅', '🍆', '🥑', '🥦', '🥬', '🥒', '🌶️', '🫑', '🌽', '🥕', '🫒', '🧄', '🧅', '🥔', '🍠', '🥐', '🥖', '🍞', '🥨', '🥯', '🧀', '🥚', '🍳', '🧈', '🥞', '🧇', '🥓', '🥩', '🍗', '🍖', '🦴', '🌭', '🍔', '🍟', '🍕'],
  activities: ['⚽', '🏀', '🏈', '⚾', '🥎', '🎾', '🏐', '🏉', '🎱', '🪀', '🏓', '🏸', '🏒', '🏑', '🥍', '🏏', '🪃', '🥅', '⛳', '🪁', '🏹', '🎣', '🤿', '🥊', '🥋', '🎽', '🛹', '🛷', '⛸️', '🥌', '🎿', '⛷️', '🏂', '🪂', '🏋️‍♀️', '🏋️', '🏋️‍♂️', '🤼‍♀️', '🤼', '🤼‍♂️', '🤸‍♀️', '🤸', '🤸‍♂️', '⛹️‍♀️', '⛹️', '⛹️‍♂️', '🤺', '🤾‍♀️', '🤾', '🤾‍♂️', '🏌️‍♀️', '🏌️', '🏌️‍♂️', '🏇', '🧘‍♀️', '🧘', '🧘‍♂️', '🏄‍♀️', '🏄', '🏄‍♂️', '🏊‍♀️', '🏊', '🏊‍♂️', '🤽‍♀️', '🤽', '🤽‍♂️', '🚣‍♀️', '🚣', '🚣‍♂️', '🧗‍♀️', '🧗', '🧗‍♂️', '🚵‍♀️', '🚵', '🚵‍♂️', '🚴‍♀️', '🚴', '🚴‍♂️', '🏆', '🥇', '🥈', '🥉', '🏅', '🎖️', '🏵️', '🎗️', '🎫', '🎟️', '🎪', '🤹', '🤹‍♀️', '🤹‍♂️', '🎭', '🩰', '🎨', '🎬', '🎤', '🎧', '🎼', '🎵', '🎶', '🪘', '🥁', '🎷', '🎺', '🎸', '🪕', '🎻', '🎲', '♟️', '🎯', '🎳', '🎮', '🕹️', '🎰'],
  travel: ['✈️', '🛫', '🛬', '🛩️', '💺', '🛰️', '🚀', '🛸', '🚁', '🛶', '⛵', '🚤', '🛥️', '🛳️', '⛴️', '🚢', '⚓', '🚧', '⛽', '🚏', '🚦', '🚥', '🗺️', '🗿', '🗽', '🗼', '🏰', '🏯', '🏟️', '🎡', '🎢', '🎠', '⛲', '⛱️', '🏖️', '🏝️', '🏔️', '⛰️', '🌋', '🗻', '🏕️', '⛺', '🛖', '🏠', '🏡', '🏘️', '🏚️', '🏗️', '🏭', '🏢', '🏬', '🏣', '🏤', '🏥', '🏦', '🏨', '🏪', '🏫', '🏩', '💒', '🏛️', '⛪', '🕌', '🛕', '🕍', '🕋', '⛩️', '🛤️', '🛣️', '🗾', '🎑', '🏞️', '🌅', '🌄', '🌠', '🎇', '🎆', '🌇', '🌆', '🏙️', '🌃', '🌌', '🌉', '🌁'],
  objects: ['⌚', '📱', '📲', '💻', '⌨️', '🖥️', '🖨️', '🖱️', '🖲️', '🕹️', '🗜️', '💽', '💾', '💿', '📀', '📼', '📷', '📸', '📹', '🎥', '📽️', '🎞️', '📞', '☎️', '📟', '📠', '📺', '📻', '🎙️', '🎚️', '🎛️', '🧭', '⏱️', '⏲️', '⏰', '🕰️', '⌛', '⏳', '📡', '🔋', '🔌', '💡', '🔦', '🕯️', '🪔', '🧯', '🛢️', '💸', '💵', '💴', '💶', '💷', '💰', '💳', '💎', '⚖️', '🧰', '🔧', '🔨', '⚒️', '🛠️', '⛏️', '🪓', '🪚', '🔩', '⚙️', '🪤', '🧱', '⛓️', '🧲', '🔫', '💣', '🧨', '🪓', '🔪', '🗡️', '⚔️', '🛡️', '🚬', '⚰️', '🪦', '⚱️', '🏺', '🔮', '📿', '🧿', '💈', '⚗️', '🔭', '🔬', '🕳️', '🩹', '🩺', '💊', '💉', '🩸', '🧬', '🦠', '🧫', '🧪', '🌡️', '🧹', '🧺', '🧻', '🚽', '🚰', '🚿', '🛁', '🛀', '🧴', '🧷', '🧸', '🧵', '🧶', '🪡', '🪢', '🪣', '🪤', '🪥', '🪦', '🪧', '🪨', '🪩', '🪪', '🪫', '🪬', '🪭', '🪮', '🪯', '🪰', '🪱', '🪲', '🪳', '🪴', '🪵', '🪶', '🪷', '🪸', '🪹', '🪺', '🪻', '🪼', '🪽', '🪾', '🪿', '🫀', '🫁', '🫂', '🫃', '🫄', '🫅', '🫆', '🫇', '🫈', '🫉', '🫊', '🫋', '🫌', '🫍', '🫎', '🫏', '🫐', '🫑', '🫒', '🫓', '🫔', '🫕', '🫖', '🫗', '🫘', '🫙', '🫚', '🫛', '🫜', '🫝', '🫞', '🫟', '🫠', '🫡', '🫢', '🫣', '🫤', '🫥', '🫦', '🫧'],
  symbols: ['❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎', '💔', '❣️', '💕', '💞', '💓', '💗', '💖', '💘', '💝', '💟', '☮️', '✝️', '☪️', '🕉️', '☸️', '✡️', '🔯', '🕎', '☯️', '☦️', '🛐', '⛎', '♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓', '🆔', '⚛️', '🉑', '☢️', '☣️', '📴', '📳', '🈶', '🈚', '🈸', '🈺', '🈷️', '✴️', '🆚', '💮', '🉐', '㊙️', '㊗️', '🈴', '🈵', '🈹', '🈲', '🅰️', '🅱️', '🆎', '🆑', '🅾️', '🆘', '❌', '⭕', '🛑', '⛔', '📛', '🚫', '💯', '💢', '♨️', '🚷', '🚯', '🚳', '🚱', '🔞', '📵', '🚭', '❗', '❕', '❓', '❔', '‼️', '⁉️', '🔅', '🔆', '〽️', '⚠️', '🚸', '🔱', '⚜️', '🔰', '♻️', '✅', '🈯', '💹', '❇️', '✳️', '❎', '🌐', '💠', 'Ⓜ️', '🌀', '💤', '🏧', '🚾', '♿', '🅿️', '🈳', '🈂️', '🛂', '🛃', '🛄', '🛅', '🚹', '🚺', '🚼', '🚻', '🚮', '🎦', '📶', '🈁', '🔣', '🔤', '🔡', '🔠', '🆖', '🆗', '🆙', '🆒', '🆕', '🆓', '0️⃣', '1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣', '🔟'],
  flags: ['🏳️', '🏴', '🏁', '🚩', '🏳️‍🌈', '🏳️‍⚧️', '🏴‍☠️', '🇦🇨', '🇦🇩', '🇦🇪', '🇦🇫', '🇦🇬', '🇦🇮', '🇦🇱', '🇦🇲', '🇦🇴', '🇦🇶', '🇦🇷', '🇦🇸', '🇦🇹', '🇦🇺', '🇦🇼', '🇦🇽', '🇦🇿', '🇧🇦', '🇧🇧', '🇧🇩', '🇧🇪', '🇧🇫', '🇧🇬', '🇧🇭', '🇧🇮', '🇧🇯', '🇧🇱', '🇧🇲', '🇧🇳', '🇧🇴', '🇧🇶', '🇧🇷', '🇧🇸', '🇧🇹', '🇧🇻', '🇧🇼', '🇧🇿', '🇨🇦', '🇨🇨', '🇨🇩', '🇨🇫', '🇨🇬', '🇨🇭', '🇨🇮', '🇨🇰', '🇨🇱', '🇨🇲', '🇨🇳', '🇨🇴', '🇨🇵', '🇨🇷', '🇨🇺', '🇨🇻', '🇨🇼', '🇨🇽', '🇨🇾', '🇨🇿', '🇩🇪', '🇩🇬', '🇩🇯', '🇩🇰', '🇩🇲', '🇩🇴', '🇩🇿', '🇪🇦', '🇪🇨', '🇪🇪', '🇪🇬', '🇪🇭', '🇪🇷', '🇪🇸', '🇪🇹', '🇪🇺', '🇫🇮', '🇫🇯', '🇫🇰', '🇫🇲', '🇫🇴', '🇫🇷', '🇬🇦', '🇬🇧', '🇬🇩', '🇬🇪', '🇬🇫', '🇬🇬', '🇬🇭', '🇬🇮', '🇬🇱', '🇬🇲', '🇬🇳', '🇬🇵', '🇬🇶', '🇬🇷', '🇬🇸', '🇬🇹', '🇬🇺', '🇬🇼', '🇬🇾', '🇭🇰', '🇭🇲', '🇭🇳', '🇭🇷', '🇭🇹', '🇭🇺', '🇮🇨', '🇮🇩', '🇮🇪', '🇮🇱', '🇮🇲', '🇮🇳', '🇮🇴', '🇮🇶', '🇮🇷', '🇮🇸', '🇮🇹', '🇯🇪', '🇯🇲', '🇯🇴', '🇯🇵', '🇰🇪', '🇰🇬', '🇰🇭', '🇰🇮', '🇰🇲', '🇰🇳', '🇰🇵', '🇰🇷', '🇰🇼', '🇰🇾', '🇰🇿', '🇱🇦', '🇱🇧', '🇱🇨', '🇱🇮', '🇱🇰', '🇱🇷', '🇱🇸', '🇱🇹', '🇱🇺', '🇱🇻', '🇱🇾', '🇲🇦', '🇲🇨', '🇲🇩', '🇲🇪', '🇲🇫', '🇲🇬', '🇲🇭', '🇲🇰', '🇲🇱', '🇲🇲', '🇲🇳', '🇲🇴', '🇲🇵', '🇲🇶', '🇲🇷', '🇲🇸', '🇲🇹', '🇲🇺', '🇲🇻', '🇲🇼', '🇲🇽', '🇲🇾', '🇲🇿', '🇳🇦', '🇳🇨', '🇳🇪', '🇳🇫', '🇳🇬', '🇳🇮', '🇳🇱', '🇳🇴', '🇳🇵', '🇳🇷', '🇳🇺', '🇳🇿', '🇴🇲', '🇵🇦', '🇵🇪', '🇵🇫', '🇵🇬', '🇵🇭', '🇵🇰', '🇵🇱', '🇵🇲', '🇵🇳', '🇵🇷', '🇵🇸', '🇵🇹', '🇵🇼', '🇵🇾', '🇶🇦', '🇷🇪', '🇷🇴', '🇷🇸', '🇷🇺', '🇷🇼', '🇸🇦', '🇸🇧', '🇸🇨', '🇸🇩', '🇸🇪', '🇸🇬', '🇸🇭', '🇸🇮', '🇸🇯', '🇸🇰', '🇸🇱', '🇸🇲', '🇸🇳', '🇸🇴', '🇸🇷', '🇸🇸', '🇸🇹', '🇸🇻', '🇸🇽', '🇸🇾', '🇸🇿', '🇹🇦', '🇹🇨', '🇹🇩', '🇹🇫', '🇹🇬', '🇹🇭', '🇹🇯', '🇹🇰', '🇹🇱', '🇹🇲', '🇹🇳', '🇹🇴', '🇹🇷', '🇹🇹', '🇹🇻', '🇹🇼', '🇹🇿', '🇺🇦', '🇺🇬', '🇺🇲', '🇺🇳', '🇺🇸', '🇺🇾', '🇺🇿', '🇻🇦', '🇻🇨', '🇻🇪', '🇻🇬', '🇻🇮', '🇻🇳', '🇻🇺', '🇼🇫', '🇼🇸', '🇽🇰', '🇾🇪', '🇾🇹', '🇿🇦', '🇿🇲', '🇿🇼']
};

// Global functions for inline event handlers
(window as any).acceptFriendRequest = async (requestId: number) => {
  try {
    console.log('✅ Accepting friend request:', requestId, 'for user:', currentUserId);
    
    const response = await fetchWithAuth(`/user/profile/${currentUserId}/friend-requests/${requestId}/accept`, {
      method: 'POST'
    });
    
    console.log('📡 Accept response:', response.status, response.ok);
    
    if (response.ok) {
      console.log('✅ Friend request accepted successfully');
      
      // Remove the request from UI
      const requestItem = document.querySelector(`[data-request-id="${requestId}"]`);
      if (requestItem) {
        requestItem.remove();
      }
      
      // Update badge
      const remainingRequests = document.querySelectorAll('.friend-request-item').length;
      updateRequestBadge(remainingRequests);
      
      // Show success message
      if (window.showNotification) {
        window.showNotification('✅', 'Arkadaşlık isteği kabul edildi!');
      }
      
      // Reload friends list
      console.log('🔄 Reloading friends list...');
      await loadFriends();
    } else {
      throw new Error('Failed to accept request');
    }
  } catch (error) {
    console.error('Failed to accept friend request:', error);
    if (window.showNotification) {
      window.showNotification('❌', 'İstek kabul edilemedi');
    }
  }
};

(window as any).rejectFriendRequest = async (requestId: number) => {
  try {
    const response = await fetchWithAuth(`/user/profile/${currentUserId}/friend-requests/${requestId}/reject`, {
      method: 'POST'
    });
    
    if (response.ok) {
      // Remove the request from UI
      const requestItem = document.querySelector(`[data-request-id="${requestId}"]`);
      if (requestItem) {
        requestItem.remove();
      }
      
      // Update badge
      const remainingRequests = document.querySelectorAll('.friend-request-item').length;
      updateRequestBadge(remainingRequests);
      
      // Show success message
      if (window.showNotification) {
        window.showNotification('❌', 'Arkadaşlık isteği reddedildi');
      }
    } else {
      throw new Error('Failed to reject request');
    }
  } catch (error) {
    console.error('Failed to reject friend request:', error);
    if (window.showNotification) {
      window.showNotification('❌', 'İstek reddedilemedi');
    }
  }
};

// ============ EMOJI PICKER FUNCTIONS ============

(window as any).toggleEmojiPicker = () => {
  const emojiPicker = document.getElementById('emojiPicker');
  const stickerPicker = document.getElementById('stickerPicker');
  
  if (emojiPicker) {
    const isVisible = emojiPicker.style.display !== 'none';
    emojiPicker.style.display = isVisible ? 'none' : 'block';
    
    if (!isVisible) {
      // Sticker picker'ı kapat
      if (stickerPicker) {
        stickerPicker.style.display = 'none';
      }
      // İlk kategoriyi yükle
      loadEmojiCategory('recent');
    }
  }
};

(window as any).toggleStickerPicker = () => {
  const emojiPicker = document.getElementById('emojiPicker');
  const stickerPicker = document.getElementById('stickerPicker');
  
  if (stickerPicker) {
    const isVisible = stickerPicker.style.display !== 'none';
    stickerPicker.style.display = isVisible ? 'none' : 'block';
    
    if (!isVisible) {
      // Emoji picker'ı kapat
      if (emojiPicker) {
        emojiPicker.style.display = 'none';
      }
      // Sticker kategorilerini yükle
      loadStickerCategories();
    }
  }
};

(window as any).selectEmoji = (emoji: string) => {
  const messageInput = document.getElementById('messageInput') as HTMLTextAreaElement;
  if (messageInput) {
    messageInput.value += emoji;
    messageInput.focus();
    autoResizeTextarea({ target: messageInput } as any);
  }
  // Picker'ı kapat
  const emojiPicker = document.getElementById('emojiPicker');
  if (emojiPicker) {
    emojiPicker.style.display = 'none';
  }
};

(window as any).selectSticker = (stickerUrl: string) => {
  if (!currentFriend) return;
  
  // Sticker mesajı gönder
  sendStickerMessage(stickerUrl);
  
  // Picker'ı kapat
  const stickerPicker = document.getElementById('stickerPicker');
  if (stickerPicker) {
    stickerPicker.style.display = 'none';
  }
};

(window as any).toggleReactionPicker = (messageId: number) => {
  // Basit emoji reaksiyonları göster
  const quickReactions = ['😀', '😂', '❤️', '👍', '👎', '😊', '😢', '😮', '😡', '🎉'];
  
  // Geçici olarak hızlı reaksiyon menüsü göster
  const messageElement = document.querySelector(`[data-message-id="${messageId}"]`);
  if (messageElement) {
    let reactionMenu = messageElement.querySelector('.reaction-menu');
    if (!reactionMenu) {
      reactionMenu = document.createElement('div');
      reactionMenu.className = 'reaction-menu';
      reactionMenu.innerHTML = quickReactions.map(emoji => 
        `<button class="quick-reaction" onclick="addReaction(${messageId}, '${emoji}')">${emoji}</button>`
      ).join('');
      messageElement.appendChild(reactionMenu);
    } else {
      (reactionMenu as HTMLElement).style.display = (reactionMenu as HTMLElement).style.display === 'none' ? 'block' : 'none';
    }
  }
};

(window as any).addReaction = async (messageId: number, emoji: string) => {
  try {
    // Backend'e reaksiyon ekleme isteği gönder
    const response = await fetchWithAuth(`/chat/messages/${messageId}/reactions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ emoji })
    });
    
    if (response.ok) {
      // UI'da reaksiyonu göster
      updateMessageReactions(messageId);
    }
  } catch (error) {
    console.error('Failed to add reaction:', error);
  }
};

function loadEmojiCategory(category: string) {
  const emojiGrid = document.getElementById('emojiGrid');
  if (!emojiGrid) return;
  
  const emojis = emojiCategories[category as keyof typeof emojiCategories] || [];
  emojiGrid.innerHTML = emojis.map(emoji => 
    `<button class="emoji-item" onclick="selectEmoji('${emoji}')">${emoji}</button>`
  ).join('');
}

function loadStickerCategories() {
  const stickerCategories = document.getElementById('stickerCategories');
  if (!stickerCategories) return;
  
  // Örnek sticker kategorileri
  const categories = [
    { id: 1, name: 'emotions', displayName: 'Duygular', icon: '😀' },
    { id: 2, name: 'animals', displayName: 'Hayvanlar', icon: '🐶' },
    { id: 3, name: 'celebration', displayName: 'Kutlama', icon: '🎉' },
    { id: 4, name: 'food', displayName: 'Yemek', icon: '🍕' }
  ];
  
  stickerCategories.innerHTML = categories.map(cat => 
    `<button class="sticker-category" onclick="loadStickersByCategory(${cat.id})">
      <span class="category-icon">${cat.icon}</span>
      <span class="category-name">${cat.displayName}</span>
    </button>`
  ).join('');
}

(window as any).loadStickersByCategory = (_categoryId: number) => {
  const stickerGrid = document.getElementById('stickerGrid');
  if (!stickerGrid) return;
  
  // Örnek sticker'lar (gerçek uygulamada backend'ten gelecek)
  const stickers = [
    { id: 1, name: 'happy', url: '/stickers/happy.png' },
    { id: 2, name: 'sad', url: '/stickers/sad.png' },
    { id: 3, name: 'love', url: '/stickers/love.png' },
    { id: 4, name: 'angry', url: '/stickers/angry.png' }
  ];
  
  stickerGrid.innerHTML = stickers.map(sticker => 
    `<button class="sticker-item" onclick="selectSticker('${sticker.url}')">
      <img src="${sticker.url}" alt="${sticker.name}" class="sticker-image">
    </button>`
  ).join('');
};

async function sendStickerMessage(stickerUrl: string) {
  if (!currentFriend) return;
  
  try {
    // ChatManager ile sticker gönder
    chatManager.startConversation({ 
      id: currentFriend.id, 
      username: currentFriend.username, 
      avatar_url: currentFriend.avatar_url 
    });
    
    // Sticker mesajı gönder - ChatManager'da sticker desteği yok, doğrudan WebSocket ile gönder
    // Bu geçici bir çözüm, daha sonra ChatManager'a sticker desteği eklenebilir
    
    // Optimistic update
    const tempMessage = {
      id: Date.now(),
      sender_id: currentUserId!,
      content: '',
      message_type: 'sticker',
      file_url: stickerUrl,
      is_read: false,
      created_at: new Date().toISOString()
    };
    
    addMessageToUI(tempMessage);
    scrollToBottom();
  } catch (error) {
    console.error('Failed to send sticker:', error);
  }
}

function updateMessageReactions(messageId: number) {
  const reactionsContainer = document.getElementById(`reactions-${messageId}`);
  if (!reactionsContainer) return;
  
  // Backend'ten reaksiyonları al ve göster
  // Şimdilik örnek reaksiyonlar
  reactionsContainer.innerHTML = `
    <div class="reaction-item">
      <span class="reaction-emoji">😀</span>
      <span class="reaction-count">2</span>
    </div>
    <div class="reaction-item">
      <span class="reaction-emoji">❤️</span>
      <span class="reaction-count">1</span>
    </div>
  `;
}

// ============ VIDEO CALL FUNCTIONS ============

// WebRTC variables
let localStream: MediaStream | null = null;
let peerConnection: RTCPeerConnection | null = null;
let isMuted = false;
let isVideoEnabled = true;

// WebRTC configuration
const rtcConfig = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' }
  ]
};

// Video call event listeners
function setupVideoCallEventListeners() {
  // Video call button
  const videoCallBtn = document.getElementById('videoCallBtn');
  videoCallBtn?.addEventListener('click', startVideoCall);

  // Voice call button
  const voiceCallBtn = document.getElementById('voiceCallBtn');
  voiceCallBtn?.addEventListener('click', startVoiceCall);

  // Call controls
  const muteBtn = document.getElementById('muteBtn');
  muteBtn?.addEventListener('click', toggleMute);

  const videoBtn = document.getElementById('videoBtn');
  videoBtn?.addEventListener('click', toggleVideo);

  const endCallBtn = document.getElementById('endCallBtn');
  endCallBtn?.addEventListener('click', endCall);

  const closeCallBtn = document.getElementById('closeCallBtn');
  closeCallBtn?.addEventListener('click', endCall);

  // Incoming call actions
  const acceptCallBtn = document.getElementById('acceptCallBtn');
  acceptCallBtn?.addEventListener('click', acceptCall);

  const rejectCallBtn = document.getElementById('rejectCallBtn');
  rejectCallBtn?.addEventListener('click', rejectCall);
}

// Start video call
async function startVideoCall() {
  if (!currentFriend) {
    chatNotifications.showInAppNotification('Lütfen önce bir arkadaşınızı seçin', 'error');
    return;
  }

  try {
    // Get user media
    localStream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true
    });

    // Show video call modal
    showVideoCallModal();
    
    // Send call request via WebSocket
    sendCallRequest('video');

  } catch (error) {
    console.error('Error accessing camera/microphone:', error);
    chatNotifications.showInAppNotification('Kamera ve mikrofon erişimi gerekli', 'error');
  }
}

// Start voice call
async function startVoiceCall() {
  if (!currentFriend) {
    chatNotifications.showInAppNotification('Lütfen önce bir arkadaşınızı seçin', 'error');
    return;
  }

  try {
    // Get user media (audio only)
    localStream = await navigator.mediaDevices.getUserMedia({
      video: false,
      audio: true
    });

    // Show video call modal (without video)
    showVideoCallModal();
    
    // Send call request via WebSocket
    sendCallRequest('voice');

  } catch (error) {
    console.error('Error accessing microphone:', error);
    chatNotifications.showInAppNotification('Mikrofon erişimi gerekli', 'error');
  }
}

// Show video call modal
function showVideoCallModal() {
  const videoCallModal = document.getElementById('videoCallModal');
  const localVideo = document.getElementById('localVideo') as HTMLVideoElement;
  
  if (videoCallModal && localVideo && localStream) {
    localVideo.srcObject = localStream;
    videoCallModal.style.display = 'flex';
    
    // Update caller info
    updateCallerInfo();
  }
}

// Update caller info in modal
function updateCallerInfo() {
  if (!currentFriend) return;

  const callerName = document.getElementById('callerName');
  const callerAvatar = document.getElementById('callerAvatar') as HTMLImageElement;
  const callStatus = document.getElementById('callStatus');

  if (callerName) callerName.textContent = currentFriend.username;
  if (callerAvatar) callerAvatar.src = currentFriend.avatar_url || '/default-avatar.png';
  if (callStatus) callStatus.textContent = 'Aranıyor...';
}

// Send call request via WebSocket
function sendCallRequest(callType: 'video' | 'voice') {
  if (!currentFriend) return;

  const callRequest = {
    type: 'CALL_REQUEST',
    payload: {
      recipientId: currentFriend.id,
      callType: callType,
      timestamp: Date.now()
    }
  };

  // Send via WebSocket (assuming chatManager has send method)
  if (chatManager && (chatManager as any).send) {
    (chatManager as any).send(callRequest);
  }
}

// Accept incoming call
async function acceptCall() {
  try {
    // Get user media
    localStream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true
    });

    // Hide incoming call modal
    const incomingCallModal = document.getElementById('incomingCallModal');
    if (incomingCallModal) {
      incomingCallModal.style.display = 'none';
    }

    // Show video call modal
    showVideoCallModal();

    // Send accept response
    sendCallResponse('accepted');

  } catch (error) {
    console.error('Error accepting call:', error);
    chatNotifications.showInAppNotification('Arama kabul edilemedi', 'error');
  }
}

// Reject incoming call
function rejectCall() {
  // Hide incoming call modal
  const incomingCallModal = document.getElementById('incomingCallModal');
  if (incomingCallModal) {
    incomingCallModal.style.display = 'none';
  }

  // Send reject response
  sendCallResponse('rejected');
}

// Send call response
function sendCallResponse(response: 'accepted' | 'rejected') {
  const callResponse = {
    type: 'CALL_RESPONSE',
    payload: {
      response: response,
      timestamp: Date.now()
    }
  };

  if (chatManager && (chatManager as any).send) {
    (chatManager as any).send(callResponse);
  }
}

// End call
function endCall() {
  // Stop local stream
  if (localStream) {
    localStream.getTracks().forEach(track => track.stop());
    localStream = null;
  }

  // Close peer connection
  if (peerConnection) {
    peerConnection.close();
    peerConnection = null;
  }

  // Hide modals
  const videoCallModal = document.getElementById('videoCallModal');
  const incomingCallModal = document.getElementById('incomingCallModal');
  
  if (videoCallModal) videoCallModal.style.display = 'none';
  if (incomingCallModal) incomingCallModal.style.display = 'none';

  isMuted = false;
  isVideoEnabled = true;

  // Send end call signal
  sendCallResponse('rejected');
}

// Toggle mute
function toggleMute() {
  if (!localStream) return;

  const audioTracks = localStream.getAudioTracks();
  audioTracks.forEach(track => {
    track.enabled = !track.enabled;
  });

  isMuted = !isMuted;
  
  const muteBtn = document.getElementById('muteBtn');
  if (muteBtn) {
    muteBtn.classList.toggle('muted', isMuted);
  }
}

// Toggle video
function toggleVideo() {
  if (!localStream) return;

  const videoTracks = localStream.getVideoTracks();
  videoTracks.forEach(track => {
    track.enabled = !track.enabled;
  });

  isVideoEnabled = !isVideoEnabled;
  
  const videoBtn = document.getElementById('videoBtn');
  if (videoBtn) {
    videoBtn.classList.toggle('disabled', !isVideoEnabled);
  }
}

// Handle incoming call
function handleIncomingCall(callerInfo: any) {
  const incomingCallModal = document.getElementById('incomingCallModal');
  const incomingCallerName = document.getElementById('incomingCallerName');
  const incomingCallerAvatar = document.getElementById('incomingCallerAvatar') as HTMLImageElement;
  const incomingCallType = document.getElementById('incomingCallType');

  if (incomingCallModal) {
    if (incomingCallerName) incomingCallerName.textContent = callerInfo.username || 'Bilinmeyen';
    if (incomingCallerAvatar) incomingCallerAvatar.src = callerInfo.avatar_url || '/default-avatar.png';
    if (incomingCallType) incomingCallType.textContent = callerInfo.callType === 'video' ? 'Görüntülü Arama' : 'Sesli Arama';
    
    incomingCallModal.style.display = 'flex';
  }
}

// Initialize WebRTC
function initializeWebRTC() {
  setupVideoCallEventListeners();
  
  // Listen for WebSocket messages
  if (chatManager && (chatManager as any).on) {
    (chatManager as any).on('CALL_REQUEST', handleIncomingCall);
    (chatManager as any).on('CALL_RESPONSE', handleCallResponse);
  }
}

// Handle call response
function handleCallResponse(response: any) {
  const callStatus = document.getElementById('callStatus');
  
  if (response.response === 'accepted') {
    if (callStatus) callStatus.textContent = 'Bağlandı';
    // Start WebRTC connection
    startWebRTCConnection();
  } else if (response.response === 'rejected') {
    if (callStatus) callStatus.textContent = 'Reddedildi';
    setTimeout(() => endCall(), 2000);
  } else if (response.response === 'ended') {
    endCall();
  }
}

// Start WebRTC connection
async function startWebRTCConnection() {
  try {
    peerConnection = new RTCPeerConnection(rtcConfig);

    // Add local stream
    if (localStream) {
      localStream.getTracks().forEach(track => {
        peerConnection!.addTrack(track, localStream!);
      });
    }

    // Handle remote stream
    peerConnection.ontrack = (event) => {
      const remoteVideo = document.getElementById('remoteVideo') as HTMLVideoElement;
      if (remoteVideo) {
        remoteVideo.srcObject = event.streams[0];
      }
    };

    // Create offer
    const offer = await peerConnection.createOffer();
    await peerConnection.setLocalDescription(offer);

    // Send offer via WebSocket
    sendWebRTCMessage('offer', offer);

  } catch (error) {
    console.error('Error starting WebRTC connection:', error);
  }
}

// Send WebRTC message
function sendWebRTCMessage(type: string, data: any) {
  const message = {
    type: 'WEBRTC_MESSAGE',
    payload: {
      type: type,
      data: data,
      recipientId: currentFriend?.id
    }
  };

  if (chatManager && (chatManager as any).send) {
    (chatManager as any).send(message);
  }
}

// Handle WebRTC messages
function handleWebRTCMessage(message: any) {
  if (!peerConnection) return;

  switch (message.type) {
    case 'offer':
      handleOffer(message.data);
      break;
    case 'answer':
      handleAnswer(message.data);
      break;
    case 'ice-candidate':
      handleIceCandidate(message.data);
      break;
  }
}

// Export for external use
(window as any).handleWebRTCMessage = handleWebRTCMessage;

// Handle offer
async function handleOffer(offer: RTCSessionDescriptionInit) {
  if (!peerConnection) return;

  try {
    await peerConnection.setRemoteDescription(offer);
    const answer = await peerConnection.createAnswer();
    await peerConnection.setLocalDescription(answer);
    sendWebRTCMessage('answer', answer);
  } catch (error) {
    console.error('Error handling offer:', error);
  }
}

// Handle answer
async function handleAnswer(answer: RTCSessionDescriptionInit) {
  if (!peerConnection) return;

  try {
    await peerConnection.setRemoteDescription(answer);
  } catch (error) {
    console.error('Error handling answer:', error);
  }
}

// Handle ICE candidate
async function handleIceCandidate(candidate: RTCIceCandidateInit) {
  if (!peerConnection) return;

  try {
    await peerConnection.addIceCandidate(candidate);
  } catch (error) {
    console.error('Error handling ICE candidate:', error);
  }
}
