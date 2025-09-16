import { navigateTo } from "../router";
import '../styles/Dashboard.css';
import fetchWithAuth from "../utils/fetch";

declare global {
  interface Window {
    showNotification?: (icon: string, message: string) => void;
  }
}

export function FriendsPage() {
  const app = document.querySelector<HTMLDivElement>('#app')!;

  app.innerHTML = `
  <div class="fixed inset-0 z-0">
    <div class="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=\"60\" height=\"60\" viewBox=\"0 0 60 60\" xmlns=\"http://www.w3.org/2000/svg\"%3E%3Cg fill=\"none\" fill-rule=\"evenodd\"%3E%3Cg fill=\"%239fa8da\" fill-opacity=\"0.1\"%3E%3Ccircle cx=\"30\" cy=\"30\" r=\"4\"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] animate-pulse"></div>
    <div class="absolute top-20 left-10 w-20 h-20 bg-blue-500/20 rounded-full animate-float"></div>
    <div class="absolute top-40 right-20 w-16 h-16 bg-purple-500/20 rounded-lg rotate-45 animate-bounce-slow"></div>
  </div>
  <div class="dashboard-layout relative z-10 h-screen">
    <div class="flex flex-col overflow-hidden w-full" id="mainContent">
      <nav class="bg-black/20 border-b border-white/10 px-8 py-4">
        <div class="flex justify-between items-center">
          <button id="backToDashboard" class="flex items-center space-x-2 text-white hover:text-purple-400 transition-colors duration-200">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
            </svg>
            <span>Dashboard'a Dön</span>
          </button>
          <!-- User Search Component -->
          <div class="user-search-container relative flex-1 max-w-md mx-8">
            <div class="relative">
              <input 
                type="text" 
                id="friendSearchInput"
                placeholder="Arkadaş ara..." 
                class="user-search-input w-full bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl px-4 py-2 pr-10 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
                autocomplete="off"
              >
              <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                <svg class="w-5 h-5 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                </svg>
              </div>
            </div>
            <!-- Search Results Dropdown -->
            <div 
              id="friendSearchResults" 
              class="search-results-dropdown absolute top-full left-0 right-0 mt-2 bg-black/90 backdrop-blur-lg border border-white/20 rounded-xl shadow-lg hidden overflow-hidden"
            >
              <div id="friendSearchResultsList" class="max-h-64 overflow-y-auto">
                <!-- Search results will be populated here -->
              </div>
            </div>
          </div>
          <div class="relative">
            <div id="headerAvatar" class="avatar-placeholder w-10 h-10 rounded-full border-2 border-white/30 shadow-lg flex items-center justify-center cursor-pointer transition-all duration-200 hover:border-purple-400">👤</div>
            <!-- Quick Actions Menu -->
            <div id="quickActionsMenu" class="absolute top-12 right-0 w-64 bg-black/90 backdrop-blur-lg border border-white/20 rounded-xl shadow-lg hidden z-50">
              <div class="p-4">
                <h3 class="text-lg font-bold text-white mb-4 text-center">Hızlı İşlemler</h3>
                <div class="space-y-3">
                  <button id="btn-profile-header" class="sidebar-btn w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 px-4 rounded-xl transition-all duration-200 transform hover:scale-105">👤 <span>Profil</span></button>
                  <button id="btn-dashboard-header" class="sidebar-btn w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 px-4 rounded-xl transition-all duration-200 transform hover:scale-105">🏠 <span>Dashboard</span></button>
                  <button id="logout-btn-header" class="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-4 rounded-xl">🚪 <span>Çıkış Yap</span></button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </nav>
      <main class="flex-1 overflow-y-auto bg-white/5 backdrop-blur-lg p-4 md:p-8">
        <div class="page-hero">
          <h1 class="page-title animate-fade-in">👥 Arkadaşlarım</h1>
          <p class="page-subtitle">Arkadaşlarınızı yönetin ve yeni arkadaşlar edinin</p>
        </div>

        <!-- Friend Stats -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div class="panel-card text-center">
            <div class="text-3xl mb-2">👥</div>
            <div class="text-2xl font-bold text-white" id="totalFriends">0</div>
            <div class="text-gray-400">Toplam Arkadaş</div>
          </div>
          <div class="panel-card text-center">
            <div class="text-3xl mb-2">🟢</div>
            <div class="text-2xl font-bold text-green-400" id="onlineFriends">0</div>
            <div class="text-gray-400">Çevrimiçi</div>
          </div>
          <div class="panel-card text-center">
            <div class="text-3xl mb-2">📬</div>
            <div class="text-2xl font-bold text-yellow-400" id="pendingRequests">0</div>
            <div class="text-gray-400">Bekleyen İstek</div>
          </div>
        </div>

        <!-- Tabs -->
        <div class="mb-6">
          <div class="flex space-x-4 border-b border-white/20">
            <button id="tab-friends" class="tab-button active px-4 py-2 text-white font-semibold border-b-2 border-purple-500 transition-colors duration-200">Arkadaşlarım</button>
            <button id="tab-requests" class="tab-button px-4 py-2 text-gray-400 hover:text-white font-semibold border-b-2 border-transparent hover:border-purple-500 transition-colors duration-200">Arkadaşlık İstekleri</button>
            <button id="tab-add" class="tab-button px-4 py-2 text-gray-400 hover:text-white font-semibold border-b-2 border-transparent hover:border-purple-500 transition-colors duration-200">Arkadaş Ekle</button>
          </div>
        </div>

        <!-- Content Sections -->
        <div id="friends-content" class="tab-content">
          <div class="panel-card">
            <div class="panel-title">
              <span class="text-2xl">👥</span>
              <span>Arkadaş Listesi</span>
            </div>
            <div id="friendsList" class="space-y-4">
              <!-- Friends will be loaded here -->
              <div class="text-center text-gray-400 py-8">
                <div class="text-4xl mb-4">🔍</div>
                <p>Arkadaşlar yükleniyor...</p>
              </div>
            </div>
          </div>
        </div>

        <div id="requests-content" class="tab-content hidden">
          <div class="panel-card">
            <div class="panel-title">
              <span class="text-2xl">📬</span>
              <span>Arkadaşlık İstekleri</span>
            </div>
            <div id="requestsList" class="space-y-4">
              <!-- Friend requests will be loaded here -->
              <div class="text-center text-gray-400 py-8">
                <div class="text-4xl mb-4">📭</div>
                <p>Henüz arkadaşlık isteği bulunmuyor</p>
              </div>
            </div>
          </div>
        </div>

        <div id="add-content" class="tab-content hidden">
          <div class="panel-card">
            <div class="panel-title">
              <span class="text-2xl">➕</span>
              <span>Arkadaş Ekle</span>
            </div>
            <div class="space-y-4">
              <div class="flex space-x-4">
                <input 
                  type="text" 
                  id="addFriendInput"
                  placeholder="Kullanıcı adı girin..." 
                  class="flex-1 bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl px-4 py-3 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
                >
                <button id="sendFriendRequest" class="bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200 transform hover:scale-105">
                  İstek Gönder
                </button>
              </div>
              <div id="addFriendResults" class="space-y-4">
                <!-- Search results for adding friends will appear here -->
              </div>
            </div>
          </div>
        </div>

      </main>
    </div>
  </div>
  <div id="notification" class="fixed top-4 right-4 z-50 hidden">
    <div class="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-4 text-white shadow-lg">
      <div class="flex items-center space-x-3">
        <span id="notificationIcon" class="text-2xl"></span>
        <span id="notificationText"></span>
      </div>
    </div>
  </div>
  `;

  // Helper functions
  const qs = (sel: string) => document.querySelector(sel) as HTMLElement;
  const qsa = (sel: string) => Array.from(document.querySelectorAll(sel)) as HTMLElement[];

  // Expose notification util
  window.showNotification = (icon: string, message: string) => {
    const box = qs('#notification');
    const iconEl = qs('#notificationIcon');
    const textEl = qs('#notificationText');
    if (box && iconEl && textEl) {
      iconEl.textContent = icon;
      textEl.textContent = message;
      box.classList.remove('hidden');
      setTimeout(() => box.classList.add('hidden'), 3000);
    }
  };

  // Quick Actions Menu toggle
  let quickActionsMenuOpen = false;
  const toggleQuickActionsMenu = () => {
    const menu = qs('#quickActionsMenu');
    quickActionsMenuOpen = !quickActionsMenuOpen;
    if (quickActionsMenuOpen) {
      menu.classList.remove('hidden');
    } else {
      menu.classList.add('hidden');
    }
  };

  // Avatar click handler
  qs('#headerAvatar').addEventListener('click', toggleQuickActionsMenu);

  // Close menu when clicking outside
  document.addEventListener('click', (e) => {
    const menu = qs('#quickActionsMenu');
    const avatar = qs('#headerAvatar');
    if (menu && avatar && !menu.contains(e.target as Node) && !avatar.contains(e.target as Node)) {
      if (quickActionsMenuOpen) {
        toggleQuickActionsMenu();
      }
    }
  });

  // Header menu button handlers using event delegation
  document.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    
    // Profile button
    if (target.id === 'btn-profile-header' || target.closest('#btn-profile-header')) {
      e.preventDefault();
      e.stopPropagation();
      navigateTo('/profile');
      toggleQuickActionsMenu();
      return;
    }
    
    // Dashboard button
    if (target.id === 'btn-dashboard-header' || target.closest('#btn-dashboard-header')) {
      e.preventDefault();
      e.stopPropagation();
      navigateTo('/');
      toggleQuickActionsMenu();
      return;
    }
    
    // Logout button
    if (target.id === 'logout-btn-header' || target.closest('#logout-btn-header')) {
      e.preventDefault();
      e.stopPropagation();
      sessionStorage.removeItem('accessToken');
      navigateTo('/login');
      return;
    }
  });

  // Back to dashboard
  qs('#backToDashboard').addEventListener('click', () => {
    navigateTo('/');
  });

  // Tab switching
  const tabs = qsa('.tab-button');
  const contents = qsa('.tab-content');
  
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      // Remove active class from all tabs
      tabs.forEach(t => {
        t.classList.remove('active', 'border-purple-500', 'text-white');
        t.classList.add('text-gray-400', 'border-transparent');
      });
      
      // Add active class to clicked tab
      tab.classList.add('active', 'border-purple-500', 'text-white');
      tab.classList.remove('text-gray-400', 'border-transparent');
      
      // Hide all content sections
      contents.forEach(content => content.classList.add('hidden'));
      
      // Show corresponding content
      const tabId = tab.id.replace('tab-', '');
      const contentId = tabId + '-content';
      const targetContent = qs('#' + contentId);
      if (targetContent) {
        targetContent.classList.remove('hidden');
      }
    });
  });

  // Friend search functionality
  let searchTimeout: number;
  const friendSearchInput = qs('#friendSearchInput') as HTMLInputElement;
  const friendSearchResults = qs('#friendSearchResults');
  const friendSearchResultsList = qs('#friendSearchResultsList');

  if (friendSearchInput) {
    friendSearchInput.addEventListener('input', () => {
      clearTimeout(searchTimeout);
      const query = friendSearchInput.value.trim();
      
      if (query.length < 2) {
        friendSearchResults.classList.add('hidden');
        return;
      }
      
      searchTimeout = window.setTimeout(() => {
        searchFriends(query);
      }, 300);
    });
  }

  async function searchFriends(query: string) {
    try {
      const response = await fetchWithAuth(`/user/search?q=${encodeURIComponent(query)}`);
      if (response.ok) {
        const users = await response.json();
        displayFriendSearchResults(users);
      }
    } catch (error) {
      console.error('Friend search error:', error);
    }
  }

  function displayFriendSearchResults(users: any[]) {
    if (users.length === 0) {
      friendSearchResultsList.innerHTML = '<div class="p-4 text-center text-gray-400">Kullanıcı bulunamadı</div>';
    } else {
      friendSearchResultsList.innerHTML = users.map(user => `
        <div class="p-3 hover:bg-white/10 cursor-pointer transition-colors duration-200 border-b border-white/10 last:border-b-0" onclick="navigateToUserProfile('${user.username}')">
          <div class="flex items-center space-x-3">
            <div class="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center">
              <span class="text-sm">👤</span>
            </div>
            <div>
              <div class="text-white font-medium">${user.username}</div>
              <div class="text-xs text-gray-400">${user.status === 'online' ? '🟢 Çevrimiçi' : '⚫ Çevrimdışı'}</div>
            </div>
          </div>
        </div>
      `).join('');
    }
    
    friendSearchResults.classList.remove('hidden');
  }

  // Load friends data
  async function loadFriends() {
    try {
      const response = await fetchWithAuth('/user/friends');
      if (response.ok) {
        const friends = await response.json();
        displayFriends(friends);
        updateFriendStats(friends);
        // Update online status for each friend
        await updateFriendsOnlineStatus(friends);
      }
    } catch (error) {
      console.error('Error loading friends:', error);
      qs('#friendsList').innerHTML = `
        <div class="text-center text-red-400 py-8">
          <div class="text-4xl mb-4">❌</div>
          <p>Arkadaşlar yüklenirken hata oluştu</p>
        </div>
      `;
    }
  }

  function displayFriends(friends: any[]) {
    const friendsList = qs('#friendsList');
    
    if (friends.length === 0) {
      friendsList.innerHTML = `
        <div class="text-center text-gray-400 py-8">
          <div class="text-4xl mb-4">😢</div>
          <p>Henüz arkadaşınız bulunmuyor</p>
          <p class="text-sm mt-2">Arkadaş Ekle sekmesinden yeni arkadaşlar edinebilirsiniz</p>
        </div>
      `;
      return;
    }

    friendsList.innerHTML = friends.map(friend => `
      <div class="friend-item flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10 hover:bg-white/10 transition-all duration-200">
        <div class="flex items-center space-x-4">
          <div class="w-12 h-12 rounded-full bg-purple-600 flex items-center justify-center">
            <span class="text-lg">👤</span>
          </div>
          <div>
            <div class="text-white font-semibold">${friend.username}</div>
            <div class="text-sm ${friend.status === 'online' ? 'text-green-400' : 'text-gray-400'}">
              ${friend.status === 'online' ? '🟢 Çevrimiçi' : '⚫ Çevrimdışı'}
            </div>
          </div>
        </div>
        <div class="flex space-x-2">
          <button onclick="navigateToUserProfile('${friend.username}')" class="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition-colors duration-200">
            Profil
          </button>
          <button onclick="startGame('${friend.username}')" class="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors duration-200">
            Oyun
          </button>
          <button onclick="removeFriend('${friend.id}')" class="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors duration-200">
            Kaldır
          </button>
        </div>
      </div>
    `).join('');
  }

  async function updateFriendsOnlineStatus(friends: any[]) {
    try {
      // Tüm arkadaşlar için online durumunu kontrol et
      const onlineStatusPromises = friends.map(async (friend: any) => {
        try {
          const response = await fetchWithAuth(`/user/profile/${friend.id}/status`);
          if (response.ok) {
            const statusData = await response.json();
            friend.status = statusData.isOnline ? 'online' : 'offline';
          } else {
            friend.status = 'offline'; // Varsayılan olarak offline
          }
        } catch (error) {
          console.error(`Failed to get online status for user ${friend.id}:`, error);
          friend.status = 'offline';
        }
      });
      
      await Promise.all(onlineStatusPromises);
      
      // Status güncellendikten sonra arkadaşları yeniden göster
      displayFriends(friends);
      updateFriendStats(friends);
    } catch (error) {
      console.error('Failed to update friends online status:', error);
    }
  }

  function updateFriendStats(friends: any[]) {
    const totalFriends = friends.length;
    const onlineFriends = friends.filter(f => f.status === 'online').length;
    
    qs('#totalFriends').textContent = totalFriends.toString();
    qs('#onlineFriends').textContent = onlineFriends.toString();
  }

  // Global functions for inline event handlers
  (window as any).navigateToUserProfile = (username: string) => {
    friendSearchResults.classList.add('hidden');
    friendSearchInput.value = '';
    navigateTo(`/profile/${username}`);
  };

  (window as any).startGame = (username: string) => {
    window.showNotification && window.showNotification('🎮', `${username} ile oyun başlatılıyor...`);
    // Implement game invitation logic here
  };

  (window as any).removeFriend = async (friendId: string) => {
    if (!confirm('Bu arkadaşı kaldırmak istediğinizden emin misiniz?')) return;
    
    try {
      const response = await fetchWithAuth(`/user/friends/${friendId}`, {
        method: 'DELETE'
      });
      
      if (response.ok) {
        window.showNotification && window.showNotification('✅', 'Arkadaş kaldırıldı');
        loadFriends(); // Reload friends list
      } else {
        window.showNotification && window.showNotification('❌', 'Arkadaş kaldırılırken hata oluştu');
      }
    } catch (error) {
      console.error('Error removing friend:', error);
      window.showNotification && window.showNotification('❌', 'Bağlantı hatası');
    }
  };

  // Send friend request
  qs('#sendFriendRequest').addEventListener('click', async () => {
    const input = qs('#addFriendInput') as HTMLInputElement;
    const username = input.value.trim();
    
    if (!username) {
      window.showNotification && window.showNotification('⚠️', 'Kullanıcı adı giriniz');
      return;
    }
    
    try {
      const response = await fetchWithAuth('/user/friends/request', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ username })
      });
      
      if (response.ok) {
        window.showNotification && window.showNotification('✅', 'Arkadaşlık isteği gönderildi');
        input.value = '';
      } else {
        const error = await response.json();
        window.showNotification && window.showNotification('❌', error.message || 'İstek gönderilemedi');
      }
    } catch (error) {
      console.error('Error sending friend request:', error);
      window.showNotification && window.showNotification('❌', 'Bağlantı hatası');
    }
  });

  // Initialize
  loadFriends();
}
