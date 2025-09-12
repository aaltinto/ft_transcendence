import '../styles/Chat.css'; 
import { chatManager } from '../utils/chatManager.js';
import { chatNotifications } from '../utils/chatNotifications.js';
import { User } from '../utils/chatClient.js';
import { chatAPI } from '../utils/chatApi.js';
import { friendNotifications } from '../utils/friendNotifications.js';
import tokenClass from '../utils/token.js';
import { navigateTo } from '../router/index.js';

let searchTimeout: NodeJS.Timeout | null = null;

export async function ChatPage() {
  const Token = new tokenClass();
  
  // Get current user
  const token = Token.getToken();
  if (!token) {
    navigateTo('/login');
    return;
  }

  // Parse user from token
  let currentUser: any = null;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    currentUser = payload;
  } catch (error) {
    console.error('Failed to parse token:', error);
    navigateTo('/login');
    return;
  }

  const app = document.querySelector<HTMLDivElement>('#app')!;
  
  app.innerHTML = `
    <div class="fixed inset-0 z-0">
      <div class="absolute inset-0 bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900"></div>
      <div class="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=\"60\" height=\"60\" viewBox=\"0 0 60 60\" xmlns=\"http://www.w3.org/2000/svg\"%3E%3Cg fill=\"none\" fill-rule=\"evenodd\"%3E%3Cg fill=\"%239fa8da\" fill-opacity=\"0.1\"%3E%3Ccircle cx=\"30\" cy=\"30\" r=\"4\"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] animate-pulse"></div>
    </div>
    
    <!-- Chat Container - Dashboard tarzı layout -->
    <div class="relative z-10 h-screen flex flex-col">
      <main class="flex-1 overflow-hidden bg-white/5 backdrop-blur-lg">
        <div class="h-full flex">
          <!-- Sidebar -->
          <div class="w-full md:w-80 lg:w-96 bg-black/40 border-r border-white/20 flex flex-col">
            <!-- Arkadaşlar Başlığı -->
          

            <!-- Friends Sub-tabs -->
            <div class="border-b border-white/20">
              <div class="flex">
                <button id="friendRequestsSubTab" class="friends-sub-tab flex-1 px-4 py-3 text-sm text-gray-300 hover:text-white hover:bg-white/10 border-b-2 border-transparent transition-all duration-200">
                  📨 İstekler <span id="friendRequestsCount" class="ml-2 bg-red-500 text-white text-xs rounded-full px-2 py-1 hidden">0</span>
                </button>
                <button id="friendsListSubTab" class="friends-sub-tab flex-1 px-4 py-3 text-sm text-white bg-purple-600/80 border-b-2 border-purple-400 transition-all duration-200">
                  ✅ Arkadaşlar
                </button>
                <button id="blockedUsersSubTab" class="friends-sub-tab flex-1 px-4 py-3 text-sm text-gray-300 hover:text-white hover:bg-white/10 border-b-2 border-transparent transition-all duration-200">
                  🚫 Engeelli
                </button>
              </div>
            </div>

            <!-- Friend Requests Content -->
            <div id="friendRequestsContent" class="flex-1 overflow-y-auto hidden">
              <div class="p-4">
                <div id="friendRequestsList">
                  <div class="flex items-center justify-center py-12">
                    <div class="text-center text-gray-400">
                      <div class="text-4xl mb-3">📨</div>
                      <p class="text-base">Arkadaşlık İsteği Yok</p>
                      <p class="text-sm text-gray-500 mt-1">Yeni istekler burada görünecek</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Friends List Content (Default Active) -->
            <div id="friendsListContent" class="flex-1 overflow-y-auto">
              <div class="p-4">
                <div id="friendsList">
                  <div class="flex items-center justify-center py-12">
                    <div class="text-center text-gray-400">
                      <div class="text-4xl mb-3">👥</div>
                      <p class="text-base">Henüz Arkadaş Yok</p>
                      <p class="text-sm text-gray-500 mt-1">Kullanıcı arayarak arkadaş ekleyebilirsiniz</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Blocked Users Content -->
            <div id="blockedUsersContent" class="flex-1 overflow-y-auto hidden">
              <div class="p-4">
                <div id="blockedUsersList">
                  <div class="flex items-center justify-center py-12">
                    <div class="text-center text-gray-400">
                      <div class="text-4xl mb-3">🚫</div>
                      <p class="text-base">Engellenen Kullanıcı Yok</p>
                      <p class="text-sm text-gray-500 mt-1">Engellenen kullanıcılar burada görünecek</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Main Chat Area -->
          <div class="flex-1 flex flex-col bg-black/20 backdrop-blur-lg">
            <!-- Chat Header -->
            <div id="chatHeader" class="hidden p-4 border-b border-white/20 bg-black/40">
              <div class="flex items-center justify-between">
                <div class="flex items-center space-x-4 flex-1 min-w-0">
                  <button id="backToSidebarBtn" class="md:hidden text-white hover:text-purple-400 p-2 rounded-lg hover:bg-white/10 transition-all">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
                    </svg>
                  </button>
                  <img id="recipientAvatar" src="" alt="" class="w-10 h-10 rounded-full border border-white/30">
                  <div class="min-w-0 flex-1">
                    <div id="recipientName" class="text-white font-semibold text-lg truncate"></div>
                    <div id="recipientStatus" class="text-green-400 text-sm"></div>
                  </div>
                </div>
                <div class="flex items-center space-x-2">
                  <button id="gameInviteBtn" class="text-white hover:text-green-400 p-2 rounded-lg hover:bg-white/10 transition-all" title="Oyun Daveti">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1.01M15 10h1.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                    </svg>
                  </button>
                  <button id="blockUserBtn" class="text-white hover:text-red-400 p-2 rounded-lg hover:bg-white/10 transition-all" title="Kullanıcıyı Engelle">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728L5.636 5.636"/>
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            <!-- Empty State -->
            <div id="emptyState" class="flex-1 flex items-center justify-center">
              <div class="text-center">
                <div class="text-8xl mb-6">💬</div>
                <h3 class="text-3xl font-bold text-white mb-4">Sohbete Başlayın</h3>
                <p class="text-gray-300 text-lg">Bir arkadaşınızı seçin ve mesajlaşmaya başlayın</p>
              </div>
            </div>

            <!-- Messages Area -->
            <div id="messagesArea" class="hidden flex-1 overflow-y-auto p-4 space-y-4">
              <!-- Messages will be populated here -->
            </div>

            <!-- Typing Indicator -->
            <div id="typingIndicator" class="hidden px-4 py-2">
              <div class="flex items-center space-x-2 text-gray-400">
                <div class="flex space-x-1">
                  <div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                  <div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 0.1s"></div>
                  <div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 0.2s"></div>
                </div>
                <span id="typingText">yazıyor...</span>
              </div>
            </div>

            <!-- Message Input -->
            <div id="messageInput" class="hidden p-4 border-t border-white/10 bg-black/30">
              <div class="flex items-end space-x-3">
                <!-- File Upload -->
                <button id="fileUploadBtn" class="bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-xl transition-all duration-200 hover:scale-105">
                  <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"></path>
                  </svg>
                </button>
                <input type="file" id="fileInput" class="hidden" accept="image/*,.pdf,.doc,.docx,.txt">
                
                <!-- Message Input -->
                <div class="flex-1 relative">
                  <textarea 
                    id="messageTextarea"
                    placeholder="Mesajınızı yazın..." 
                    class="w-full bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl px-4 py-3 pr-14 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 resize-none"
                    rows="1"
                  ></textarea>
                  <button id="sendBtn" class="absolute right-2 bottom-2 bg-purple-600 hover:bg-purple-700 text-white p-2 rounded-lg transition-all duration-200 hover:scale-105">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path>
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  `;

  // Initialize chat functionality
  await initializeChatFunctionality(currentUser.id);
  
  // Load initial data
  await loadFriendsList();
  await friendNotifications.refreshFriendRequests();
}

// JavaScript Functions
async function initializeChatFunctionality(userId: number) {
  // Initialize chat manager with userId
  await chatManager.initialize(userId);
  
  // Setup tab switching
  setupFriendsSubTabs();
  
  // Setup user search
  setupUserSearch();
  
  // Setup mobile responsiveness
  setupMobileResponsiveness();
  
  // Setup chat functionality
  setupChatFunctionality();
}

function setupFriendsSubTabs() {
  const friendRequestsTab = document.getElementById('friendRequestsSubTab');
  const friendsListTab = document.getElementById('friendsListSubTab');
  const blockedUsersTab = document.getElementById('blockedUsersSubTab');
  
  const friendRequestsContent = document.getElementById('friendRequestsContent');
  const friendsListContent = document.getElementById('friendsListContent');
  const blockedUsersContent = document.getElementById('blockedUsersContent');

  function switchSubTab(activeTab: string) {
    // Hide all content
    friendRequestsContent?.classList.add('hidden');
    friendsListContent?.classList.add('hidden');
    blockedUsersContent?.classList.add('hidden');
    
    // Reset all tab styles
    [friendRequestsTab, friendsListTab, blockedUsersTab].forEach(tab => {
      if (tab) {
        tab.classList.remove('text-white', 'bg-purple-600/80', 'border-purple-400');
        tab.classList.add('text-gray-300', 'border-transparent');
      }
    });
    
    // Show active content and style active tab
    switch (activeTab) {
      case 'requests':
        friendRequestsContent?.classList.remove('hidden');
        if (friendRequestsTab) {
          friendRequestsTab.classList.add('text-white', 'bg-purple-600/80', 'border-purple-400');
          friendRequestsTab.classList.remove('text-gray-300', 'border-transparent');
        }
        loadFriendRequests();
        break;
      case 'friends':
        friendsListContent?.classList.remove('hidden');
        if (friendsListTab) {
          friendsListTab.classList.add('text-white', 'bg-purple-600/80', 'border-purple-400');
          friendsListTab.classList.remove('text-gray-300', 'border-transparent');
        }
        loadFriendsList();
        break;
      case 'blocked':
        blockedUsersContent?.classList.remove('hidden');
        if (blockedUsersTab) {
          blockedUsersTab.classList.add('text-white', 'bg-purple-600/80', 'border-purple-400');
          blockedUsersTab.classList.remove('text-gray-300', 'border-transparent');
        }
        loadBlockedUsers();
        break;
    }
  }

  // Event listeners
  friendRequestsTab?.addEventListener('click', () => switchSubTab('requests'));
  friendsListTab?.addEventListener('click', () => switchSubTab('friends'));
  blockedUsersTab?.addEventListener('click', () => switchSubTab('blocked'));
  
  // Default to friends list
  switchSubTab('friends');
}

function setupUserSearch() {
  const searchInput = document.getElementById('userSearchInput') as HTMLInputElement;
  const searchResults = document.getElementById('searchResults');

  if (!searchInput || !searchResults) return;

  searchInput.addEventListener('input', (e) => {
    const query = (e.target as HTMLInputElement).value.trim();

    if (searchTimeout) {
      clearTimeout(searchTimeout);
    }

    if (query.length < 2) {
      searchResults.classList.add('hidden');
      return;
    }

    searchTimeout = setTimeout(() => {
      performUserSearch(query);
    }, 300);
  });

  // Hide results when clicking outside
  document.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    if (!searchInput.contains(target) && !searchResults.contains(target)) {
      searchResults.classList.add('hidden');
    }
  });
}

async function performUserSearch(query: string) {
  try {
    const result = await chatAPI.searchUsers(query);
    if (result.success) {
      displaySearchResults(result.data || []);
    } else {
      console.error('User search failed:', result.error);
    }
  } catch (error) {
    console.error('Search error:', error);
  }
}

function displaySearchResults(users: any[]) {
  const searchResults = document.getElementById('searchResults');
  if (!searchResults) return;

  if (users.length === 0) {
    searchResults.innerHTML = `
      <div class="p-4 text-center text-gray-400">
        <div class="text-3xl mb-2">🔍</div>
        <p>Kullanıcı bulunamadı</p>
      </div>
    `;
  } else {
    searchResults.innerHTML = users.map(user => `
      <div class="p-3 hover:bg-white/10 cursor-pointer transition-colors border-b border-white/10 last:border-b-0" 
           onclick="startConversationWithUser(${user.id}, '${user.username}', '${user.avatar_url || ''}')">
        <div class="flex items-center space-x-3">
          <div class="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center text-white font-semibold">
            ${user.avatar_url ? `<img src="${user.avatar_url}" class="w-8 h-8 rounded-full object-cover">` : user.username.charAt(0).toUpperCase()}
          </div>
          <div class="flex-1">
            <div class="text-white font-medium">${user.username}</div>
            <div class="text-sm text-gray-400">${user.status === 'online' ? '🟢 Çevrimiçi' : '⚫ Çevrimdışı'}</div>
          </div>
          <button class="text-purple-400 hover:text-purple-300 text-sm px-3 py-1 rounded-lg border border-purple-400 hover:bg-purple-400/20 transition-all"
                  onclick="event.stopPropagation(); sendFriendRequest(${user.id})">
            Arkadaş Ekle
          </button>
        </div>
      </div>
    `).join('');
  }

  searchResults.classList.remove('hidden');
}

function setupMobileResponsiveness() {
  // Mobile chat toggle functionality
  const mobileChatToggle = document.getElementById('mobileChatToggle');
  const backToSidebarBtn = document.getElementById('backToSidebarBtn');
  
  // For now, just log that these elements exist
  if (mobileChatToggle) {
    console.log('Mobile chat toggle found');
  }
  if (backToSidebarBtn) {
    console.log('Back to sidebar button found');
  }
}

function setupChatFunctionality() {
  // Chat functionality setup
  const sendBtn = document.getElementById('sendBtn');
  const messageTextarea = document.getElementById('messageTextarea') as HTMLTextAreaElement;
  const fileUploadBtn = document.getElementById('fileUploadBtn');
  const fileInput = document.getElementById('fileInput') as HTMLInputElement;

  // Send message
  sendBtn?.addEventListener('click', () => {
    const message = messageTextarea?.value.trim();
    if (message) {
      chatManager.sendMessage(message);
      messageTextarea.value = '';
    }
  });

  // Enter to send
  messageTextarea?.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendBtn?.click();
    }
  });

  // File upload
  fileUploadBtn?.addEventListener('click', () => {
    fileInput?.click();
  });

  fileInput?.addEventListener('change', (e) => {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (file) {
      // Handle file upload
      console.log('File selected:', file.name);
    }
  });
}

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
  // For now, just show empty state since getBlockedUsers doesn't exist
  displayBlockedUsers([]);
}

function displayFriendRequests(requests: any[]) {
  const container = document.getElementById('friendRequestsList');
  if (!container) return;

  if (requests.length === 0) {
    container.innerHTML = `
      <div class="flex items-center justify-center py-12">
        <div class="text-center text-gray-400">
          <div class="text-4xl mb-3">📨</div>
          <p class="text-base">Arkadaşlık İsteği Yok</p>
          <p class="text-sm text-gray-500 mt-1">Yeni istekler burada görünecek</p>
        </div>
      </div>
    `;
  } else {
    container.innerHTML = requests.map(request => `
      <div class="bg-white/5 rounded-xl p-4 mb-3 border border-white/10">
        <div class="flex items-center space-x-3">
          <div class="w-10 h-10 rounded-full bg-purple-600 flex items-center justify-center text-white font-semibold">
            ${request.avatar_url ? `<img src="${request.avatar_url}" class="w-10 h-10 rounded-full object-cover">` : request.username.charAt(0).toUpperCase()}
          </div>
          <div class="flex-1">
            <div class="text-white font-medium">${request.username}</div>
            <div class="text-sm text-gray-400">Arkadaşlık isteği gönderdi</div>
          </div>
          <div class="flex space-x-2">
            <button onclick="acceptFriendRequestFromList(${request.id})" 
                    class="bg-green-600 hover:bg-green-700 text-white text-sm px-3 py-1 rounded-lg transition-all">
              Kabul Et
            </button>
            <button onclick="rejectFriendRequestFromList(${request.id})" 
                    class="bg-red-600 hover:bg-red-700 text-white text-sm px-3 py-1 rounded-lg transition-all">
              Reddet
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

  if (friends.length === 0) {
    container.innerHTML = `
      <div class="flex items-center justify-center py-12">
        <div class="text-center text-gray-400">
          <div class="text-4xl mb-3">👥</div>
          <p class="text-base">Henüz Arkadaş Yok</p>
          <p class="text-sm text-gray-500 mt-1">Kullanıcı arayarak arkadaş ekleyebilirsiniz</p>
        </div>
      </div>
    `;
  } else {
    container.innerHTML = friends.map(friend => `
      <div class="bg-white/5 rounded-xl p-4 mb-3 border border-white/10 hover:bg-white/10 transition-all cursor-pointer"
           onclick="startConversationWithUser(${friend.id}, '${friend.username}', '${friend.avatar_url || ''}')">
        <div class="flex items-center space-x-3">
          <div class="relative">
            <div class="w-10 h-10 rounded-full bg-purple-600 flex items-center justify-center text-white font-semibold">
              ${friend.avatar_url ? `<img src="${friend.avatar_url}" class="w-10 h-10 rounded-full object-cover">` : friend.username.charAt(0).toUpperCase()}
            </div>
            <div class="absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-black ${friend.status === 'online' ? 'bg-green-500' : 'bg-gray-500'}"></div>
          </div>
          <div class="flex-1">
            <div class="text-white font-medium">${friend.username}</div>
            <div class="text-sm ${friend.status === 'online' ? 'text-green-400' : 'text-gray-400'}">
              ${friend.status === 'online' ? '🟢 Çevrimiçi' : '⚫ Çevrimdışı'}
            </div>
          </div>
          <div class="text-purple-400">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/>
            </svg>
          </div>
        </div>
      </div>
    `).join('');
  }
}
function displayBlockedUsers(_blockedUsers: any[]) {
  const container = document.getElementById('blockedUsersList');
  if (!container) return;

  container.innerHTML = `
    <div class="flex items-center justify-center py-12">
      <div class="text-center text-gray-400">
        <div class="text-4xl mb-3">🚫</div>
        <p class="text-base">Engellenen Kullanıcı Yok</p>
        <p class="text-sm text-gray-500 mt-1">Engellenen kullanıcılar burada görünecek</p>
      </div>
    </div>
  `;
}
// Global functions for window object
(window as any).startConversationWithUser = async (userId: number, username: string, avatarUrl: string) => {
  console.log('Starting conversation with user:', userId, username);
  const user: User = { id: userId, username, avatar_url: avatarUrl };
  await chatManager.startConversation(user);
  hideSearchResults();
  showChatArea();
};

(window as any).sendFriendRequest = async (userId: number) => {
  try {
    const result = await chatAPI.sendFriendRequest(userId);
    if (result.success) {
      chatNotifications.showInAppNotification('Arkadaşlık isteği gönderildi', 'success');
      hideSearchResults();
    } else {
      chatNotifications.showInAppNotification(result.error || 'İstek gönderilemedi', 'error');
    }
  } catch (error) {
    console.error('Failed to send friend request:', error);
    chatNotifications.showInAppNotification('Bir hata oluştu', 'error');
  }
};

(window as any).acceptFriendRequestFromList = async (friendId: number) => {
  const result = await chatAPI.acceptFriendRequest(friendId);
  if (result.success) {
    chatNotifications.showInAppNotification('Arkadaşlık isteği kabul edildi', 'success');
    await friendNotifications.refreshFriendRequests();
    await loadFriendRequests();
    await loadFriendsList();
  } else {
    chatNotifications.showInAppNotification(result.error || 'İstek kabul edilemedi', 'error');
  }
};

(window as any).rejectFriendRequestFromList = async (friendId: number) => {
  const result = await chatAPI.rejectFriendRequest(friendId);
  if (result.success) {
    chatNotifications.showInAppNotification('Arkadaşlık isteği reddedildi', 'success');
    await friendNotifications.refreshFriendRequests();
    await loadFriendRequests();
  } else {
    chatNotifications.showInAppNotification(result.error || 'İstek reddedilemedi', 'error');
  }
};

function hideSearchResults() {
  const searchResults = document.getElementById('searchResults');
  const searchInput = document.getElementById('userSearchInput') as HTMLInputElement;
  if (searchResults) searchResults.classList.add('hidden');
  if (searchInput) searchInput.value = '';
}

function showChatArea() {
  const emptyState = document.getElementById('emptyState');
  const chatHeader = document.getElementById('chatHeader');
  const messagesArea = document.getElementById('messagesArea');
  const messageInput = document.getElementById('messageInput');

  if (emptyState) emptyState.classList.add('hidden');
  if (chatHeader) chatHeader.classList.remove('hidden');
  if (messagesArea) messagesArea.classList.remove('hidden');
  if (messageInput) messageInput.classList.remove('hidden');
}

setTimeout(() => {
  if (window.location.pathname === '/chat') {
    const { Navbar } = require('../components/Navbar.js');
    Navbar();
  }
}, 100);