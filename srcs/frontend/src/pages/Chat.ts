import { chatManager } from '../utils/chatManager.js';
import { chatNotifications } from '../utils/chatNotifications.js';
import { User } from '../utils/chatClient.js';
import { chatAPI } from '../utils/chatApi.js';
import { friendNotifications } from '../utils/friendNotifications.js';
import tokenClass from '../utils/token.js';
import { navigateTo } from '../router/index.js';
import { Navbar } from '../components/Navbar';

let currentChatUser: User | null = null;
const locallyBlockedUserIds = new Set<number>();

export async function ChatPage() {
  const Token = new tokenClass();
  
  // Render navbar
  Navbar();
  
  // Get current user
  const token = Token.getToken();
  if (!token) {
    navigateTo('/login');
    return;
  }

  let currentUser: any = null;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    currentUser = payload;
  } catch (error) {
    console.error('Failed to parse token:', error);
    navigateTo('/login');
    return;
  }

  await chatManager.initialize(currentUser.id);

  // Chat sayfası için dil desteği
  if (!window.languages) {
    window.languages = {
      tr: {},
      en: {},
      ru: {}
    };
  }

  // Chat sayfası çevirileri
  Object.assign(window.languages.tr, {
    title: "Transcendence - Sohbet",
    friends: "Arkadaşlar",
    requests: "İstekler",
    blockedTab: "Engellenmiş",
    noConversations: "Henüz konuşma yok",
    startConversation: "Arkadaşlarınızla sohbet başlatın",
    noFriendRequests: "Arkadaşlık isteği yok",
    newRequestsAppear: "Yeni istekler burada görünecek",
    noBlockedUsers: "Engellenmiş kullanıcı yok",
    blockedUsersAppear: "Engellenmiş kullanıcılar burada görünecek",
    welcomeToChat: "Sohbete Hoş Geldin",
    selectConversation: "Mesajlaşmaya başlamak için bir konuşma seçin",
    online: "Çevrimiçi",
    offline: "Çevrimdışı",
    typing: "yazıyor...",
    typeMessage: "Bir mesaj yazın...",
    inviteToGame: "Oyuna Davet Et",
    blockUser: "Kullanıcıyı Engelle",
    unblockUser: "Engeli Kaldır",
    accept: "Kabul Et",
    reject: "Reddet",
    unblock: "Engeli Kaldır",
    noFriendsYet: "Henüz arkadaş yok",
    searchUsers: "Arkadaş eklemek için kullanıcıları arayın",
    friendRequestSent: "Arkadaşlık isteği gönderildi",
    sentFriendRequest: "Arkadaşlık isteği gönderdi",
    blockedStatus: "Engellenmiş",
    userIdLabel: "Kullanıcı ID:",
    gameInviteReceived: "Oyun Daveti!",
    gameInviteMessage: "sizi oyununa davet etti!"
  });

  Object.assign(window.languages.en, {
    title: "Transcendence - Chat",
    friends: "Friends",
    requests: "Requests",
    blockedTab: "Blocked",
    noConversations: "No conversations yet",
    startConversation: "Start a conversation with your friends",
    noFriendRequests: "No friend requests",
    newRequestsAppear: "New requests will appear here",
    noBlockedUsers: "No blocked users",
    blockedUsersAppear: "Blocked users will appear here",
    welcomeToChat: "Welcome to Chat",
    selectConversation: "Select a conversation to start messaging",
    online: "Online",
    offline: "Offline",
    typing: "typing...",
    typeMessage: "Type a message...",
    inviteToGame: "Invite to Game",
    blockUser: "Block User",
    unblockUser: "Unblock User",
    accept: "Accept",
    reject: "Reject",
    unblock: "Unblock",
    noFriendsYet: "No friends yet",
    searchUsers: "Search for users to add friends",
    friendRequestSent: "Friend request sent",
    sentFriendRequest: "Sent friend request",
    blockedStatus: "Blocked",
    userIdLabel: "User ID:",
    gameInviteReceived: "Game Invite!",
    gameInviteMessage: "invited you to a game!"
  });

  Object.assign(window.languages.ru, {
    title: "Transcendence - Чат",
    friends: "Друзья",
    requests: "Запросы",
    blockedTab: "Заблокированные",
    noConversations: "Пока нет разговоров",
    startConversation: "Начните разговор с друзьями",
    noFriendRequests: "Нет запросов в друзья",
    newRequestsAppear: "Новые запросы появятся здесь",
    noBlockedUsers: "Нет заблокированных пользователей",
    blockedUsersAppear: "Заблокированные пользователи появятся здесь",
    welcomeToChat: "Добро пожаловать в чат",
    selectConversation: "Выберите разговор, чтобы начать обмен сообщениями",
    online: "Онлайн",
    offline: "Оффлайн",
    typing: "печатает...",
    typeMessage: "Введите сообщение...",
    inviteToGame: "Пригласить в игру",
    blockUser: "Заблокировать пользователя",
    unblockUser: "Разблокировать пользователя",
    accept: "Принять",
    reject: "Отклонить",
    unblock: "Разблокировать",
    noFriendsYet: "Пока нет друзей",
    searchUsers: "Найдите пользователей, чтобы добавить друзей",
    friendRequestSent: "Запрос в друзья отправлен",
    sentFriendRequest: "Отправил запрос в друзья",
    blockedStatus: "Заблокирован",
    userIdLabel: "ID пользователя:",
    gameInviteReceived: "Приглашение в игру!",
    gameInviteMessage: "пригласил вас в игру!"
  });

  if (!window.currentLanguage) {
    window.currentLanguage = localStorage.getItem('language') || "tr";
  }

  const app = document.querySelector<HTMLDivElement>('#app')!
  
  app.innerHTML = `
    <!-- Ana Container -->
    <div class="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 relative overflow-hidden pt-24">
      <!-- Basit Oyun Elementleri -->
      <div class="absolute top-20 left-10 text-2xl opacity-20 animate-pulse">🏓</div>
      <div class="absolute bottom-20 right-10 text-xl opacity-15 animate-bounce" style="animation-delay: 1s;">🎮</div>
      <div class="absolute top-1/2 left-20 text-lg opacity-10 animate-bounce" style="animation-delay: 2s;">⚡</div>
      <div class="absolute top-1/3 right-20 text-lg opacity-15 animate-pulse" style="animation-delay: 0.5s;">🎯</div>

      
      <!-- Mobile Sidebar Overlay -->
      <div id="sidebarOverlay" class="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden hidden"></div>
      
      <!-- Chat Container -->
      <div class="relative z-10 h-screen flex">
        <!-- Left Sidebar - Chat List -->
        <div id="sidebar" class="fixed lg:relative inset-y-0 left-0 z-50 w-80 bg-gray-800/95 backdrop-blur-sm border-r border-gray-700 flex flex-col transform -translate-x-full lg:translate-x-0 transition-transform duration-300 ease-in-out lg:flex">
          <!-- Sidebar Header -->
          <div class="p-4 border-b border-gray-700">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 bg-blue-600/20 rounded-full flex items-center justify-center border border-blue-500/30">
                  <span class="text-xl">💬</span>
                </div>
                <h2 class="text-xl font-bold text-white">ChatMod</h2>
              </div>
              <button id="closeSidebarBtn" class="lg:hidden p-2 rounded-full hover:bg-gray-700/50 transition-colors">
                <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                </svg>
              </button>
            </div>
          </div>

          <!-- Navigation Tabs -->
          <div class="flex border-b border-gray-700">
            <button id="friendsListTab" class="flex-1 px-4 py-3 text-sm font-medium text-blue-400 border-b-2 border-blue-400 bg-blue-900/20">
              <span data-lang="friends">Arkadaşlar</span>
            </button>
            <button id="friendRequestsTab" class="flex-1 px-4 py-3 text-sm font-medium text-gray-400 hover:text-gray-200 border-b-2 border-transparent hover:border-gray-500 transition-colors duration-200">
              <span data-lang="requests">İstekler</span>
              <span id="friendRequestsCount" class="ml-2 bg-red-500 text-white text-xs rounded-full px-2 py-1 hidden">0</span>
            </button>
            <button id="blockedUsersTab" class="flex-1 px-4 py-3 text-sm font-medium text-gray-400 hover:text-gray-200 border-b-2 border-transparent hover:border-gray-500 transition-colors duration-200">
              <span data-lang="blockedTab">Engellenmiş</span>
            </button>
          </div>

          <!-- Chat List Content -->
          <div class="flex-1 overflow-y-auto">
            <!-- Friends List -->
            <div id="friendsListContent" class="p-2">
              <div id="friendsList">
                <div class="flex items-center justify-center py-12">
                  <div class="text-center text-gray-400">
                    <div class="text-4xl mb-3">💬</div>
                    <p class="text-base" data-lang="noConversations">Henüz konuşma yok</p>
                    <p class="text-sm text-gray-500 mt-1" data-lang="startConversation">Arkadaşlarınızla sohbet başlatın</p>
                  </div>
                </div>
              </div>
            </div>

            <!-- Friend Requests -->
            <div id="friendRequestsContent" class="p-2 hidden">
              <div id="friendRequestsList">
                <div class="flex items-center justify-center py-12">
                  <div class="text-center text-gray-400">
                    <div class="text-4xl mb-3">📨</div>
                    <p class="text-base" data-lang="noFriendRequests">Arkadaşlık isteği yok</p>
                    <p class="text-sm text-gray-500 mt-1" data-lang="newRequestsAppear">Yeni istekler burada görünecek</p>
                  </div>
                </div>
              </div>
            </div>

            <!-- Blocked Users -->
            <div id="blockedUsersContent" class="p-2 hidden">
              <div id="blockedUsersList">
                <div class="flex items-center justify-center py-12">
                  <div class="text-center text-gray-400">
                    <div class="text-4xl mb-3">🚫</div>
                    <p class="text-base" data-lang="noBlockedUsers">Engellenmiş kullanıcı yok</p>
                    <p class="text-sm text-gray-500 mt-1" data-lang="blockedUsersAppear">Engellenmiş kullanıcılar burada görünecek</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Right Side - Chat Area -->
        <div class="flex-1 flex flex-col">
          <!-- Empty State -->
          <div id="emptyState" class="flex-1 flex flex-col items-center justify-center bg-gray-900/50 relative">
            <!-- Mobile Menu Button for Empty State -->
            <button id="showSidebarBtnEmpty" class="lg:hidden absolute top-4 left-4 p-2 rounded-full hover:bg-gray-700/50 transition-colors">
              <svg class="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/>
              </svg>
            </button>
            
            <div class="text-center">
              <div class="w-24 h-24 mx-auto mb-6 bg-blue-600/20 rounded-full flex items-center justify-center border border-blue-500/30">
                <svg class="w-12 h-12 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/>
                </svg>
              </div>
              <h3 class="text-2xl font-semibold text-white mb-2" data-lang="welcomeToChat">Sohbete Hoş Geldin</h3>
              <p class="text-gray-300" data-lang="selectConversation">Mesajlaşmaya başlamak için bir konuşma seçin</p>
            </div>
          </div>

          <!-- Chat Header -->
          <div id="chatHeader" class="hidden bg-gray-800/90 backdrop-blur-sm border-b border-gray-700 px-4 lg:px-6 py-4">
            <div class="flex items-center justify-between">
              <div class="flex items-center space-x-4">
                <button id="backToSidebarBtn" class="lg:hidden p-2 rounded-full hover:bg-gray-700/50 transition-colors">
                  <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/>
                  </svg>
                </button>
                <button id="showSidebarBtn" class="lg:hidden p-2 rounded-full hover:bg-gray-700/50 transition-colors">
                  <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/>
                  </svg>
                </button>
                <div class="relative">
                  <img id="recipientAvatar" src="" alt="" class="w-10 h-10 rounded-full object-cover border-2 border-gray-600">
                  <div id="recipientStatus" class="absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-gray-800"></div>
                </div>
                <div>
                  <div id="recipientName" class="text-lg font-semibold text-white"></div>
                  <div id="recipientStatusText" class="text-sm text-gray-400"></div>
                </div>
              </div>
              <div class="flex items-center space-x-2">
                <button id="gameInviteBtn" class="p-2 rounded-full hover:bg-gray-700/50 transition-colors" data-title-lang="inviteToGame" title="Oyuna Davet Et">
                 🏓
                </button>
                <button id="blockUserBtn" class="p-2 rounded-full hover:bg-gray-700/50 transition-colors" data-title-lang="blockUser" title="Kullanıcıyı Engelle">
                🚫
                </button>
              </div>
            </div>
          </div>

        <!-- Messages Area -->
        <div id="messagesArea" class="hidden flex-1 overflow-y-auto bg-gray-900/30 p-3 lg:p-4 space-y-3 lg:space-y-4">
            <!-- Messages will be populated here -->
          </div>

        <!-- Typing Indicator -->
        <div id="typingIndicator" class="hidden px-4 lg:px-6 py-2 bg-gray-800/90 backdrop-blur-sm border-t border-gray-700">
            <div class="flex items-center space-x-2 text-gray-400">
              <div class="flex space-x-1">
                <div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 0.1s"></div>
                <div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 0.2s"></div>
              </div>
              <span id="typingText" class="text-sm" data-lang="typing">yazıyor...</span>
            </div>
          </div>

        <!-- Message Input -->
        <div id="messageInput" class="hidden bg-gray-800/90 backdrop-blur-sm border-t border-gray-700 p-3 lg:p-4">
          <div class="flex items-end space-x-2 lg:space-x-3">
              <!-- File Upload Button -->
              <button id="fileUploadBtn" class="p-2 rounded-full hover:bg-gray-700/50 transition-colors">
                <svg class="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"/>
                </svg>
              </button>
              <input type="file" id="fileInput" class="hidden" accept="image/*,.pdf,.doc,.docx,.txt">
              
              <!-- Message Input -->
              <div class="flex-1 relative">
                <textarea 
                  id="messageTextarea"
                  placeholder="Bir mesaj yazın..."
                  data-placeholder-lang="typeMessage"
                  class="w-full px-4 py-3 bg-gray-700/50 border border-gray-600 rounded-2xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none max-h-32"
                  rows="1"
                ></textarea>
                <button id="sendBtn" class="absolute right-2 bottom-2 p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-full transition-colors">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"/>
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

  `;

  // Initialize chat functionality
  await initializeChatFunctionality(currentUser.id);
  
  // Dil güncelleme fonksiyonu - Chat sayfasında dinamik içerik olduğu için sayfa resetleme gerekiyor
  function updateLanguageDisplay() {
    const lang = window.languages![window.currentLanguage!];
    document.title = lang.title || "Transcendence - Chat";
    
    // data-lang attribute'lu elementleri güncelle
    document.querySelectorAll("[data-lang]").forEach((el) => {
      const key = el.getAttribute("data-lang")!;
      if (lang[key]) el.textContent = lang[key];
    });

    // Title attribute'lerini güncelle
    document.querySelectorAll("[data-title-lang]").forEach((el) => {
      const key = el.getAttribute("data-title-lang")!;
      if (lang[key]) el.setAttribute("title", lang[key]);
    });

    // Placeholder'ları güncelle
    document.querySelectorAll("[data-placeholder-lang]").forEach((el) => {
      const key = el.getAttribute("data-placeholder-lang")!;
      if (lang[key]) (el as HTMLInputElement).placeholder = lang[key];
    });
  }

  // Global window nesnesine ekle ki navbar'dan erişilebilsin
  (window as any).updateChatLanguageDisplay = updateLanguageDisplay;

  // Dil güncelleme fonksiyonunu çalıştır
  updateLanguageDisplay();
  
  // Load initial data
  await loadFriendsList();
  await friendNotifications.refreshFriendRequests();
}

async function initializeChatFunctionality(userId: number) {
   console.log('Initializing chat functionality for user:', userId);
  const result = await chatManager.initialize(userId);
  console.log('Chat manager initialization result:', result);
  
  setupFriendsSubTabs();  
  setupMobileResponsiveness();  
  setupChatFunctionality();  
  setupChatEventListeners();

  const blockBtn = document.getElementById('blockUserBtn');
  if (blockBtn) {
    blockBtn.addEventListener('click', () => (window as any).toggleBlockCurrentUser());
  }
}

function setupFriendsSubTabs() {
  const friendRequestsTab = document.getElementById('friendRequestsTab');
  const friendsListTab = document.getElementById('friendsListTab');
  const blockedUsersTab = document.getElementById('blockedUsersTab');
  
  const friendRequestsContent = document.getElementById('friendRequestsContent');
  const friendsListContent = document.getElementById('friendsListContent');
  const blockedUsersContent = document.getElementById('blockedUsersContent');

  function switchSubTab(activeTab: string) {
    friendRequestsContent?.classList.add('hidden');
    friendsListContent?.classList.add('hidden');
    blockedUsersContent?.classList.add('hidden');
    
    [friendRequestsTab, friendsListTab, blockedUsersTab].forEach(tab => {
      if (tab) {
        tab.classList.remove('text-blue-600', 'dark:text-blue-400', 'border-blue-600', 'dark:border-blue-400', 'bg-blue-50', 'dark:bg-blue-900/20');
        tab.classList.add('text-gray-500', 'dark:text-gray-400', 'border-transparent');
      }
    });
    
    switch (activeTab) {
      case 'requests':
        friendRequestsContent?.classList.remove('hidden');
        if (friendRequestsTab) {
          friendRequestsTab.classList.add('text-blue-600', 'dark:text-blue-400', 'border-blue-600', 'dark:border-blue-400', 'bg-blue-50', 'dark:bg-blue-900/20');
          friendRequestsTab.classList.remove('text-gray-500', 'dark:text-gray-400', 'border-transparent');
        }
        loadFriendRequests();
        break;
      case 'friends':
        friendsListContent?.classList.remove('hidden');
        if (friendsListTab) {
          friendsListTab.classList.add('text-blue-600', 'dark:text-blue-400', 'border-blue-600', 'dark:border-blue-400', 'bg-blue-50', 'dark:bg-blue-900/20');
          friendsListTab.classList.remove('text-gray-500', 'dark:text-gray-400', 'border-transparent');
        }
        loadFriendsList();
        break;
      case 'blocked':
        blockedUsersContent?.classList.remove('hidden');
        if (blockedUsersTab) {
          blockedUsersTab.classList.add('text-blue-600', 'dark:text-blue-400', 'border-blue-600', 'dark:border-blue-400', 'bg-blue-50', 'dark:bg-blue-900/20');
          blockedUsersTab.classList.remove('text-gray-500', 'dark:text-gray-400', 'border-transparent');
        }
        loadBlockedUsers();
        break;
    }
  }

  friendRequestsTab?.addEventListener('click', () => switchSubTab('requests'));
  friendsListTab?.addEventListener('click', () => switchSubTab('friends'));
  blockedUsersTab?.addEventListener('click', () => switchSubTab('blocked'));
  
  switchSubTab('friends');
}

function setupMobileResponsiveness() {
  const backToSidebarBtn = document.getElementById('backToSidebarBtn');
  
  if (backToSidebarBtn) {
    backToSidebarBtn.addEventListener('click', () => {
      showEmptyState();
    });
  }
}

// NEW: Add missing function definitions
function showEmptyState() {
  const emptyState = document.getElementById('emptyState');
  const chatHeader = document.getElementById('chatHeader');
  const messagesArea = document.getElementById('messagesArea');
  const messageInput = document.getElementById('messageInput');

  if (emptyState) emptyState.classList.remove('hidden');
  if (chatHeader) chatHeader.classList.add('hidden');
  if (messagesArea) messagesArea.classList.add('hidden');
  if (messageInput) messageInput.classList.add('hidden');

  currentChatUser = null;
}

function showChatArea(user: User) {
  const emptyState = document.getElementById('emptyState');
  const chatHeader = document.getElementById('chatHeader');
  const messagesArea = document.getElementById('messagesArea');
  const messageInput = document.getElementById('messageInput');

  if (emptyState) emptyState.classList.add('hidden');
  if (chatHeader) chatHeader.classList.remove('hidden');
  if (messagesArea) messagesArea.classList.remove('hidden');
  if (messageInput) messageInput.classList.remove('hidden');

  const recipientName = document.getElementById('recipientName');
  const recipientAvatar = document.getElementById('recipientAvatar') as HTMLImageElement;
  const recipientStatus = document.getElementById('recipientStatus');
  const recipientStatusText = document.getElementById('recipientStatusText');

  if (recipientName) recipientName.textContent = user.username;
  if (recipientAvatar) {
    recipientAvatar.src = user.avatar_url || '';
    recipientAvatar.alt = user.username;
  }
  if (recipientStatus) {
    recipientStatus.className = `absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white dark:border-gray-800 ${user.status === 'online' ? 'bg-green-500' : 'bg-gray-400'}`;
  }
  if (recipientStatusText) {
    const lang = window.languages![window.currentLanguage!];
    recipientStatusText.textContent = user.status === 'online' ? (lang.online || 'Online') : (lang.offline || 'Offline');
  }

  // Load and display messages
  const messages = chatManager.getMessages(user.id);
  console.log('Messages in cache for user', user.id, ':', messages);
  
  if (messages && messages.length > 0) {
    console.log('Displaying cached messages');
    displayMessages(messages);
  } else {
    console.log('No cached messages, loading from API');
    // Load from API and display when ready
    chatManager.loadMessageHistory(user.id).then(() => {
      const loadedMessages = chatManager.getMessages(user.id);
      console.log('Loaded messages from API:', loadedMessages);
      if (loadedMessages && loadedMessages.length > 0) {
        displayMessages(loadedMessages);
      }
    });
  }

  const btn = document.getElementById('blockUserBtn');
  if (btn) {
    const isBlocked = locallyBlockedUserIds.has(user.id);
    btn.setAttribute('title', isBlocked ? 'Unblock User' : 'Block User');
  }
}

function showTypingIndicator(isTyping: boolean) {
  const typingIndicator = document.getElementById('typingIndicator');
  if (typingIndicator) {
    if (isTyping) {
      typingIndicator.classList.remove('hidden');
    } else {
      typingIndicator.classList.add('hidden');
    }
  }
}

function setupChatFunctionality() {
  const sendBtn = document.getElementById('sendBtn');
  const messageTextarea = document.getElementById('messageTextarea') as HTMLTextAreaElement;
  const fileUploadBtn = document.getElementById('fileUploadBtn');
  const fileInput = document.getElementById('fileInput') as HTMLInputElement;

  sendBtn?.addEventListener('click', () => {
    const message = messageTextarea?.value.trim();
    console.log('Send button clicked, message:', message);
    if (message) {
      console.log('Calling chatManager.sendMessage...');
      const result = chatManager.sendMessage(message);
      console.log('chatManager.sendMessage result:', result);
      if (result) {
        messageTextarea.value = '';
        messageTextarea.style.height = 'auto';
      } else {
        console.error('Failed to send message');
      }
    }
  });

  messageTextarea?.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendBtn?.click();
    }
  });

  messageTextarea?.addEventListener('input', () => {
    messageTextarea.style.height = 'auto';
    messageTextarea.style.height = Math.min(messageTextarea.scrollHeight, 128) + 'px';
  });

  fileUploadBtn?.addEventListener('click', () => {
    fileInput?.click();
  });

  fileInput?.addEventListener('change', (e) => {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (file) {
      chatManager.sendFile(file, '');
    }
  });
}

function setupChatEventListeners() {
  // Listen for chat events
  window.addEventListener('chat:conversationChanged', (e: any) => {
    const { user, messages } = e.detail;
    currentChatUser = user;
    showChatArea(user);
    if (messages && messages.length > 0) {
      displayMessages(messages);
    }
  });

  window.addEventListener('chat:messagesUpdated', (e: any) => {
    const { userId, messages } = e.detail;
    if (currentChatUser && currentChatUser.id === userId) {
      displayMessages(messages);
    }
  });

  window.addEventListener('chat:typingChanged', (e: any) => {
    const { userId, isTyping } = e.detail;
    if (currentChatUser && currentChatUser.id === userId) {
      showTypingIndicator(isTyping);
    }
  });

  // NEW: Game invite button event listener
  const gameInviteBtn = document.getElementById('gameInviteBtn');
  if (gameInviteBtn) {
    gameInviteBtn.addEventListener('click', () => sendGameInviteToCurrentUser());
  }
}

// NEW: Send game invite to current chat user
async function sendGameInviteToCurrentUser() {
  if (!currentChatUser) {
    chatNotifications.showInAppNotification('Önce bir kullanıcı seçin', 'error');
    return;
  }

  try {
    console.log('Chat: sendGameInvite called for user:', currentChatUser.id);
    const result = await chatAPI.sendGameInvite(currentChatUser.id, 'online');
    console.log('Chat: sendGameInvite result:', result);
    if (result.success) {
      chatNotifications.showInAppNotification('Oyun daveti gönderildi', 'success');
    } else {
      chatNotifications.showInAppNotification(result.error || 'Davet gönderilemedi', 'error');
    }
  } catch (error) {
    console.error('Error sending game invite:', error);
    chatNotifications.showInAppNotification('Bir hata oluştu', 'error');
  }
}

function displayMessages(messages: any[]) {
  const messagesArea = document.getElementById('messagesArea');
  if (!messagesArea) return;

  // Get current user ID from token
  const Token = new tokenClass();
  const token = Token.getToken();
  let currentUserId: number | null = null;
  if (token) {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      currentUserId = payload.id;
    } catch (error) {
      console.error('Failed to parse token:', error);
    }
  }

  console.log('Current User ID:', currentUserId);
  console.log('Messages:', messages);

  messagesArea.innerHTML = messages.map((message, index) => {
    const isOwn = message.sender_id === currentUserId;
    const messageTime = new Date(message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    console.log(`Message ${index}: sender_id=${message.sender_id}, currentUserId=${currentUserId}, isOwn=${isOwn}, content="${message.content}"`);
    
    const prevMessage = index > 0 ? messages[index - 1] : null;
    const showTime = !prevMessage || 
      (new Date(message.created_at).getTime() - new Date(prevMessage.created_at).getTime()) > 5 * 60 * 1000; // 5 minutes
    
    // NEW: Handle game invite messages
    if (message.message_type === 'GAME_INVITE') {
      const lang = window.languages![window.currentLanguage!];
      return `
        <div class="flex ${isOwn ? 'justify-end' : 'justify-start'} mb-2">
          <div class="max-w-xs lg:max-w-md px-4 py-3 rounded-2xl ${isOwn ? 'bg-purple-500 text-white' : 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white'} shadow-sm border-l-4 border-purple-400">
            <div class="flex items-center space-x-2 mb-2">
              <span class="text-2xl">🏓</span>
              <span class="font-semibold">Oyun Daveti</span>
            </div>
            <p class="text-sm mb-3">${message.content}</p>
            ${!isOwn ? `
              <div class="flex space-x-2">
                <button onclick="acceptGameInvite('${message.id}')" 
                        class="bg-green-500 hover:bg-green-600 text-white text-xs px-3 py-1 rounded-lg transition-colors">
                  ${lang.accept || 'Kabul Et'}
                </button>
                <button onclick="declineGameInvite('${message.id}')" 
                        class="bg-red-500 hover:bg-red-600 text-white text-xs px-3 py-1 rounded-lg transition-colors">
                  ${lang.reject || 'Reddet'}
                </button>
              </div>
            ` : ''}
            ${showTime ? `<p class="text-xs mt-2 ${isOwn ? 'text-purple-100' : 'text-gray-500 dark:text-gray-400'}">${messageTime}</p>` : ''}
          </div>
        </div>
      `;
    }
    
    if (message.message_type === 'file' || message.message_type === 'image' || message.message_type === 'document') {
      return `
        <div class="flex ${isOwn ? 'justify-end' : 'justify-start'} mb-2">
          <div class="max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${isOwn ? 'bg-blue-500 text-white' : 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white'} shadow-sm">
            <div class="flex items-center space-x-2">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"/>
              </svg>
              <span class="font-medium">${message.file_name}</span>
            </div>
            ${message.content ? `<p class="mt-1 text-sm">${message.content}</p>` : ''}
            ${showTime ? `<p class="text-xs mt-1 ${isOwn ? 'text-blue-100' : 'text-gray-500 dark:text-gray-400'}">${messageTime}</p>` : ''}
          </div>
        </div>
      `;
    }

    return `
      <div class="flex ${isOwn ? 'justify-end' : 'justify-start'} mb-2">
        <div class="max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${isOwn ? 'bg-blue-500 text-white' : 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white'} shadow-sm">
          <p class="text-sm">${message.content}</p>
          ${showTime ? `<p class="text-xs mt-1 ${isOwn ? 'text-blue-100' : 'text-gray-500 dark:text-gray-400'}">${messageTime}</p>` : ''}
        </div>
      </div>
    `;
  }).join('');

  setTimeout(() => {
    messagesArea.scrollTop = messagesArea.scrollHeight;
  }, 100);
}

// NEW: Game invite response handlers
(window as any).acceptGameInvite = async (inviteId: string) => {
  try {
    const result = await chatAPI.respondToGameInvite(inviteId, true);
    if (result.success) {
      chatNotifications.showInAppNotification('Oyun daveti kabul edildi! Oyun sayfasına yönlendiriliyorsunuz...', 'success');
      // NEW: Navigate to game page with friend mode parameter
      setTimeout(() => {
        navigateTo('/game?mode=friend');
      }, 2000);
    } else {
      chatNotifications.showInAppNotification(result.error || 'Davet kabul edilemedi', 'error');
    }
  } catch (error) {
    console.error('Error accepting game invite:', error);
    chatNotifications.showInAppNotification('Bir hata oluştu', 'error');
  }
};

(window as any).declineGameInvite = async (inviteId: string) => {
  try {
    const result = await chatAPI.respondToGameInvite(inviteId, false);
    if (result.success) {
      chatNotifications.showInAppNotification('Oyun daveti reddedildi', 'info');
    } else {
      chatNotifications.showInAppNotification(result.error || 'Davet reddedilemedi', 'error');
    }
  } catch (error) {
    console.error('Error declining game invite:', error);
    chatNotifications.showInAppNotification('Bir hata oluştu', 'error');
  }
};

// API Functions
async function loadFriendRequests() {
  try {
    const result = await chatAPI.getFriendRequests();
    if (result.success) {
      displayFriendRequests(result.data || []);
    }
  } catch (error) {
    console.error('Failed to load friend requests:', error);
  }
}

async function loadFriendsList() {
  try {
    const result = await chatAPI.getFriends();
    if (result.success) {
      displayFriendsList(result.data || []);
    }
  } catch (error) {
    console.error('Failed to load friends list:', error);
  }
}

async function loadBlockedUsers() {
  console.log('loadBlockedUsers called');
  try {
    const result = await chatAPI.getBlockedUsers();
    console.log('getBlockedUsers result:', result);
    console.log('result.success:', result.success);
    console.log('result.data:', result.data);
    console.log('result.data type:', typeof result.data);
    console.log('result.data length:', result.data?.length);
    
    if (result.success && result.data && Array.isArray(result.data)) {
      console.log('Blocked user IDs:', result.data);
      await displayBlockedUsers(result.data); 
    } else {
      console.error('Failed to load blocked users - success:', result.success, 'data:', result.data);
      await displayBlockedUsers([]);
    }
  } catch (error) {
    console.error('Failed to load blocked users:', error);
    await displayBlockedUsers([]);
  }
}

function displayFriendRequests(requests: any[]) {
  const container = document.getElementById('friendRequestsList');
  if (!container) return;

  const lang = window.languages![window.currentLanguage!];

  if (requests.length === 0) {
    container.innerHTML = `
      <div class="flex items-center justify-center py-12">
        <div class="text-center text-gray-400">
          <div class="text-4xl mb-3">📨</div>
          <p class="text-base">${lang.noFriendRequests || "No friend requests"}</p>
          <p class="text-sm text-gray-500 mt-1">${lang.newRequestsAppear || "New requests will appear here"}</p>
        </div>
      </div>
    `;
  } else {
    container.innerHTML = requests.map(request => `
      <div class="bg-white dark:bg-gray-700 rounded-lg p-4 mb-3 border border-gray-200 dark:border-gray-600">
        <div class="flex items-center space-x-3">
          <div class="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-semibold">
            ${request.avatar_url ? `<img src="${request.avatar_url}" class="w-10 h-10 rounded-full object-cover">` : request.username.charAt(0).toUpperCase()}
          </div>
          <div class="flex-1">
            <div class="text-gray-900 dark:text-white font-medium">${request.username}</div>
            <div class="text-sm text-gray-500 dark:text-gray-400">${lang.sentFriendRequest || 'Sent friend request'}</div>
          </div>
          <div class="flex space-x-2">
            <button onclick="acceptFriendRequestFromList(${request.id})" 
                    class="bg-green-500 hover:bg-green-600 text-white text-sm px-3 py-1 rounded-lg transition-colors">
              ${lang.accept || 'Accept'}
            </button>
            <button onclick="rejectFriendRequestFromList(${request.id})" 
                    class="bg-red-500 hover:bg-red-600 text-white text-sm px-3 py-1 rounded-lg transition-colors">
              ${lang.reject || 'Reject'}
            </button>
          </div>
        </div>
      </div>
    `).join('');
  }
}

function displayFriendsList(friends: any[]) {
  const container = document.getElementById('friendsList');
  if (!container) return;

  const lang = window.languages![window.currentLanguage!];

  if (friends.length === 0) {
    container.innerHTML = `
      <div class="flex items-center justify-center py-12">
        <div class="text-center text-gray-400">
          <div class="text-4xl mb-3">👥</div>
          <p class="text-base">${lang.noFriendsYet || 'No friends yet'}</p>
          <p class="text-sm text-gray-500 mt-1">${lang.searchUsers || 'Search for users to add friends'}</p>
        </div>
      </div>
    `;
  } else {
    container.innerHTML = friends.map(friend => `
      <div class="bg-white dark:bg-gray-700 rounded-lg p-4 mb-3 border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors cursor-pointer"
           onclick="startConversationWithUser(${friend.id}, '${friend.username}', '${friend.avatar_url || ''}')">
        <div class="flex items-center space-x-3">
          <div class="relative">
            <div class="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-semibold">
              ${friend.avatar_url ? `<img src="${friend.avatar_url}" class="w-10 h-10 rounded-full object-cover">` : friend.username.charAt(0).toUpperCase()}
            </div>
            <div class="absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white dark:border-gray-800 ${friend.status === 'online' ? 'bg-green-500' : 'bg-gray-400'}"></div>
          </div>
          <div class="flex-1">
            <div class="text-gray-900 dark:text-white font-medium">${friend.username}</div>
            <div class="text-sm ${friend.status === 'online' ? 'text-green-500' : 'text-gray-500 dark:text-gray-400'}">
              ${friend.status === 'online' ? (lang.online || 'Online') : (lang.offline || 'Offline')}
            </div>
          </div>
          <div class="text-gray-400">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/>
            </svg>
          </div>
        </div>
      </div>
    `).join('');
  }
}

async function displayBlockedUsers(blockedUserIds: number[] = []) {
  console.log('displayBlockedUsers called with:', blockedUserIds);
  const container = document.getElementById('blockedUsersList');
  if (!container) {
    console.error('blockedUsersList container not found!');
    return;
  }

  const lang = window.languages![window.currentLanguage!];

  if (blockedUserIds.length === 0) {
    container.innerHTML = `
      <div class="flex items-center justify-center py-12">
        <div class="text-center text-gray-400">
          <div class="text-4xl mb-3">🚫</div>
          <p class="text-base">${lang.noBlockedUsers || 'No blocked users'}</p>
          <p class="text-sm text-gray-500 mt-1">${lang.blockedUsersAppear || 'Blocked users will appear here'}</p>
        </div>
      </div>
    `;
    return;
  }

  container.innerHTML = `
    <div class="flex items-center justify-center py-8">
      <div class="text-gray-400">Kullanıcı detayları yükleniyor...</div>
    </div>
  `;
  
  try {
    const friendsResult = await chatAPI.getFriends();
    console.log('Friends result:', friendsResult);
    
    let friends = [];
    if (friendsResult.success && friendsResult.data) {
      friends = friendsResult.data;
    }

    const blockedUsers = blockedUserIds.map(id => {
      const friend = friends.find(f => f.id === id);
      
      if (friend) {
        return {
          id: friend.id,
          username: friend.username,
          avatar_url: friend.avatar_url
        };
      } else {
        return {
          id: id,
          username: friend.username,
          avatar_url: friend.avatar_url
        };
      }
    });

    console.log('Blocked users with details:', blockedUsers);

    container.innerHTML = blockedUsers.map(user => `
      <div class="bg-white dark:bg-gray-700 rounded-lg p-3 mb-2 border border-gray-200 dark:border-gray-600 flex items-center justify-between">
        <div class="flex items-center space-x-3">
          <div class="w-8 h-8 rounded-full bg-gray-400 text-white flex items-center justify-center overflow-hidden">
            ${user.avatar_url ? 
              `<img src="${user.avatar_url}" class="w-full h-full object-cover" alt="${user.username}">` : 
              user.username.charAt(0).toUpperCase()
            }
          </div>
          <div>
            <div class="text-gray-900 dark:text-white font-medium">${user.username}</div>
            <div class="text-xs text-gray-500 dark:text-gray-400">${lang.blockedStatus || 'Blocked'}</div>
          </div>
        </div>
        <button class="text-sm px-3 py-1 rounded-md bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500"
                onclick="unblockUserFromList(${user.id})">${lang.unblock || 'Unblock'}</button>
      </div>
    `).join('');

  } catch (error) {
    console.error('Failed to load blocked user details:', error);
    container.innerHTML = `
      <div class="flex items-center justify-center py-8">
        <div class="text-center text-gray-400">
          <div class="text-4xl mb-3">❌</div>
          <p class="text-base">Kullanıcı detayları yükленемedi</p>
        </div>
      </div>
    `;
  }
}

(window as any).startConversationWithUser = async (userId: number, username: string, avatarUrl: string) => {
  console.log('Starting conversation with user:', userId, username);
  const user: User = { id: userId, username, avatar_url: avatarUrl };
  await chatManager.startConversation(user);
};

  (window as any).toggleBlockCurrentUser = async () => {
    if (!currentChatUser) {
      console.log('No current chat user to block/unblock');
      return;
    }
    const userId = currentChatUser.id;
    const isBlocked = locallyBlockedUserIds.has(userId);
    console.log('Toggle block user:', userId, 'isBlocked:', isBlocked);
    
    try {
      if (!isBlocked) {
        console.log('Blocking user:', userId);
        const res = await chatAPI.blockUser(userId);
        console.log('Block user result:', res);
        if (res.success) {
          locallyBlockedUserIds.add(userId);
          chatNotifications.showInAppNotification('User blocked', 'success');
          const btn = document.getElementById('blockUserBtn');
          if (btn) btn.setAttribute('title', 'Unblock User');
        } else {
          chatNotifications.showInAppNotification(res.error || 'Failed to block user', 'error');
        }
      } else {
        console.log('Unblocking user:', userId);
        const res = await chatAPI.unblockUser(userId);
        console.log('Unblock user result:', res);
        if (res.success) {
          locallyBlockedUserIds.delete(userId);
          chatNotifications.showInAppNotification('User unblocked', 'success');
          const btn = document.getElementById('blockUserBtn');
          if (btn) btn.setAttribute('title', 'Block User');
        } else {
          chatNotifications.showInAppNotification(res.error || 'Failed to unblock user', 'error');
        }
      }
    } catch (e) {
      console.error('Block/unblock error:', e);
      chatNotifications.showInAppNotification('An error occurred', 'error');
    }
  };

(window as any).sendFriendRequest = async (userId: number) => {
  try {
    const result = await chatAPI.sendFriendRequest(userId);
    if (result.success) {
      chatNotifications.showInAppNotification('Friend request sent', 'success');
    } else {
      chatNotifications.showInAppNotification(result.error || 'Failed to send request', 'error');
    }
  } catch (error) {
    console.error('Failed to send friend request:', error);
    chatNotifications.showInAppNotification('An error occurred', 'error');
  }
};

  (window as any).unblockUserFromList = async (userId: number) => {
    try {
      const result = await chatAPI.unblockUser(userId);
      if (result.success) {
        locallyBlockedUserIds.delete(userId);
        chatNotifications.showInAppNotification('User unblocked', 'success');
        await loadBlockedUsers();
      } else {
        chatNotifications.showInAppNotification(result.error || 'Failed to unblock', 'error');
      }
    } catch (e) {
      console.error('Failed to unblock:', e);
      chatNotifications.showInAppNotification('An error occurred', 'error');
    }
  };

(window as any).acceptFriendRequestFromList = async (friendId: number) => {
  const result = await chatAPI.acceptFriendRequest(friendId);
  if (result.success) {
    chatNotifications.showInAppNotification('Friend request accepted', 'success');
    await friendNotifications.refreshFriendRequests();
    await loadFriendRequests();
    await loadFriendsList();
  } else {
    chatNotifications.showInAppNotification(result.error || 'Failed to accept request', 'error');
  }
};

(window as any).rejectFriendRequestFromList = async (friendId: number) => {
  const result = await chatAPI.rejectFriendRequest(friendId);
  if (result.success) {
    chatNotifications.showInAppNotification('Friend request rejected', 'success');
    await friendNotifications.refreshFriendRequests();
    await loadFriendRequests();
  } else {
    chatNotifications.showInAppNotification(result.error || 'Failed to reject request', 'error');
  }
};


// Responsive sidebar fonksiyonları
function showSidebar() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebarOverlay');
  if (sidebar && overlay) {
    sidebar.classList.remove('-translate-x-full');
    sidebar.classList.add('translate-x-0');
    overlay.classList.remove('hidden');
  }
}

function hideSidebar() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebarOverlay');
  if (sidebar && overlay) {
    sidebar.classList.add('-translate-x-full');
    sidebar.classList.remove('translate-x-0');
    overlay.classList.add('hidden');
  }
}

// Responsive event listeners
document.addEventListener('DOMContentLoaded', () => {
  const showSidebarBtn = document.getElementById('showSidebarBtn');
  const showSidebarBtnEmpty = document.getElementById('showSidebarBtnEmpty');
  const closeSidebarBtn = document.getElementById('closeSidebarBtn');
  const overlay = document.getElementById('sidebarOverlay');
  
  if (showSidebarBtn) {
    showSidebarBtn.addEventListener('click', showSidebar);
  }
  
  if (showSidebarBtnEmpty) {
    showSidebarBtnEmpty.addEventListener('click', showSidebar);
  }
  
  if (closeSidebarBtn) {
    closeSidebarBtn.addEventListener('click', hideSidebar);
  }
  
  if (overlay) {
    overlay.addEventListener('click', hideSidebar);
  }
  
  // Window resize event - desktop'ta sidebar'ı göster
  window.addEventListener('resize', () => {
    if (window.innerWidth >= 1024) { // lg breakpoint
      const sidebar = document.getElementById('sidebar');
      const overlay = document.getElementById('sidebarOverlay');
      if (sidebar && overlay) {
        sidebar.classList.remove('-translate-x-full', 'translate-x-0');
        sidebar.classList.add('lg:translate-x-0');
        overlay.classList.add('hidden');
      }
    }
  });
});


// Dil değiştirme event listener'ı ekle
window.addEventListener('languageChanged', () => {
  // Sayfa yeniden çizilecek, bu yüzden tüm chat sayfasını tekrar yükle
  if (window.location.pathname === '/chat') {
    // Önceden tanımlanmış fonksiyonu kullan (kod tekrarı yok!)
    (window as any).updateChatLanguageDisplay();
    
    // Dynamic content'leri de güncelle
    loadFriendsList();
    loadFriendRequests();
    loadBlockedUsers();
  }
});
