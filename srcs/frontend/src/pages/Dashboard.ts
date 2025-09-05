import { navigateTo } from "../router";
import '../styles/Dashboard.css';
import fetchWithAuth from "../utils/fetch";

declare global {
  interface Window {
    languages?: any;
    currentLanguage?: string;
    toggleSidebar?: () => void;
    toggleSettingsMenu?: () => void;
    toggleLanguageSelector?: () => void;
    toggleThemeSelector?: () => void;
    changeLanguage?: (lang: string) => void;
    changeTheme?: (theme: string) => void;
    changeAvatar?: () => void;
    showNotification?: (icon: string, message: string) => void;
    toggleLeaderboard?: () => void;
    toggleRecentGames?: () => void;
  }
}

export function DashboardPage() {
  const app = document.querySelector<HTMLDivElement>('#app')!;

  if (!window.languages) {
    window.languages = {
      tr: {
        title: "Transcendence - Dashboard",
        welcome: "🎉 HOŞ GELDİN",
        online: "Çevrimiçi",
        quickActions: "Hızlı İşlemler",
        profile: "Profil",
        friends: "Arkadaşlar",
        settings: "Ayarlar",
        help: "Yardım",
        languageOptions: "Dil Seçenekleri",
        logout: "Çıkış Yap",
        dashboard: "Dashboard",
        gameCenter: "Oyun Merkezi",
        welcomeTitle: "🎮 Oyun Merkezine Hoş Geldin!",
        welcomeSubtitle: "En eğlenceli pinpon deneyimi için hazır mısın?",
        classicPong: "Klasik Pong",
        classicPongDesc: "Nostaljik pinpon oyununu oyna",
        startGame: "Oyuna Başla",
        multiplayer: "Çok Oyunculu",
        multiplayerDesc: "Arkadaşlarınla pinpon oyna",
        joinRoom: "Odaya Katıl",
        tournament: "Turnuva",
        tournamentDesc: "Şampiyonluk için yarış",
        joinTournament: "Turnuvaya Katıl",
        chat: "Sohbet",
        chatDesc: "Diğer oyuncularla sohbet et",
        openChat: "Sohbeti Aç",
        myStats: "İstatistiklerim",
        totalGames: "Toplam Oyun",
        won: "Kazanılan",
        lost: "Kaybedilen",
        winRate: "Kazanma Oranı",
        leaderboard: "Lider Tablosu",
        recentGames: "Son Oyunlar",
        showMore: "Daha Fazla Göster",
        showLess: "Daha Az Göster",
        won_status: "Kazandın!",
        lost_status: "Kaybettin",
        vsComputer: "vs. ComputerAI",
        vsPongMaster: "vs. PongMaster",
        vsQuickHit: "vs. QuickHit",
        theme: "Tema",
        themeOptions: "Tema Seçenekleri",
        defaultTheme: "Varsayılan",
        nightTheme: "Gece",
        dayTheme: "Gündüz"
      },
      en: {
        title: "Transcendence - Dashboard",
        welcome: "🎉 WELCOME",
        online: "Online",
        quickActions: "Quick Actions",
        profile: "Profile",
        friends: "Friends",
        settings: "Settings",
        help: "Help",
        languageOptions: "Language Options",
        logout: "Logout",
        dashboard: "Dashboard",
        gameCenter: "Game Center",
        welcomeTitle: "🎮 Welcome to Game Center!",
        welcomeSubtitle: "Ready for the most fun ping pong experience?",
        classicPong: "Classic Pong",
        classicPongDesc: "Play nostalgic ping pong game",
        startGame: "Start Game",
        multiplayer: "Multiplayer",
        multiplayerDesc: "Play ping pong with friends",
        joinRoom: "Join Room",
        tournament: "Tournament",
        tournamentDesc: "Compete for championship",
        joinTournament: "Join Tournament",
        chat: "Chat",
        chatDesc: "Chat with other players",
        openChat: "Open Chat",
        myStats: "My Statistics",
        totalGames: "Total Games",
        won: "Won",
        lost: "Lost",
        winRate: "Win Rate",
        leaderboard: "Leaderboard",
        recentGames: "Recent Games",
        showMore: "Show More",
        showLess: "Show Less",
        won_status: "You Won!",
        lost_status: "You Lost",
        vsComputer: "vs. ComputerAI",
        vsPongMaster: "vs. PongMaster",
        vsQuickHit: "vs. QuickHit",
        theme: "Theme",
        themeOptions: "Theme Options",
        defaultTheme: "Default",
        nightTheme: "Night",
        dayTheme: "Day"
      }
    };
  }
  if (!window.currentLanguage) {
    window.currentLanguage = 'tr';
  }

  app.innerHTML = `
  <div class="fixed inset-0 z-0">
    <div class="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=\"60\" height=\"60\" viewBox=\"0 0 60 60\" xmlns=\"http://www.w3.org/2000/svg\"%3E%3Cg fill=\"none\" fill-rule=\"evenodd\"%3E%3Cg fill=\"%239fa8da\" fill-opacity=\"0.1\"%3E%3Ccircle cx=\"30\" cy=\"30\" r=\"4\"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] animate-pulse"></div>
    <div class="absolute top-20 left-10 w-20 h-20 bg-blue-500/20 rounded-full animate-float"></div>
    <div class="absolute top-40 right-20 w-16 h-16 bg-purple-500/20 rounded-lg rotate-45 animate-bounce-slow"></div>
  </div>
  <div class="dashboard-layout relative z-10 h-screen">
    <div class="flex flex-col overflow-hidden w-full" id="mainContent">
      <nav class="bg-black/20 border-b border-white/10 px-8 py-4">
        <div class="flex justify-end items-center">
          <!-- User Search Component -->
          <div class="user-search-container relative flex-1 max-w-md">
            <div class="relative">
              <input 
                type="text" 
                id="userSearchInput"
                placeholder="Kullanıcı ara..." 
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
              id="searchResults" 
              class="search-results-dropdown absolute top-full left-0 right-0 mt-2 bg-black/90 backdrop-blur-lg border border-white/20 rounded-xl shadow-lg hidden overflow-hidden"
            >
              <div id="searchResultsList" class="max-h-64 overflow-y-auto">
                <!-- Search results will be populated here -->
              </div>
            </div>
          </div>
          <div class="relative">
            <div id="headerAvatar" class="avatar-placeholder w-10 h-10 rounded-full border-2 border-white/30 shadow-lg flex items-center justify-center cursor-pointer transition-all duration-200 hover:border-purple-400">👤</div>
            <!-- Quick Actions Menu -->
            <div id="quickActionsMenu" class="absolute top-12 right-0 w-64 bg-black/90 backdrop-blur-lg border border-white/20 rounded-xl shadow-lg hidden z-50">
              <div class="p-4">
                <h3 class="text-lg font-bold text-white mb-4 text-center" data-lang="quickActions">Hızlı İşlemler</h3>
                <div class="space-y-3">
                  <button id="btn-profile-header" class="sidebar-btn w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 px-4 rounded-xl transition-all duration-200 transform hover:scale-105">👤 <span data-lang="profile">Profil</span></button>
                  <button id="btn-friends-header" class="sidebar-btn w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 px-4 rounded-xl transition-all duration-200 transform hover:scale-105">👥 <span data-lang="friends">Arkadaşlar</span></button>
                  <button id="btn-settings-header" class="sidebar-btn w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 px-4 rounded-xl transition-all duration-200 flex items-center justify-between">
                    <span>⚙️ <span data-lang="settings">Ayarlar</span></span>
                    <span id="settingsArrowHeader">▼</span>
                  </button>
                  <div id="settingsMenuHeader" class="hidden bg-white/5 rounded-xl p-3 border border-white/10 ml-4 space-y-2">
                    <button id="btn-help-header" class="w-full text-left px-3 py-2 text-white hover:bg-white/20 rounded-lg">❓ <span data-lang="help">Yardım</span></button>
                    <button id="btn-language-header" class="w-full text-left px-3 py-2 text-white hover:bg-white/20 rounded-lg flex items-center justify-between">
                      <span>🌐 <span data-lang="languageOptions">Dil Seçenekleri</span></span>
                      <span id="languageArrowHeader">▼</span>
                    </button>
                    <div id="languageOptionsHeader" class="bg-white/10 rounded-lg p-2 ml-6 space-y-1 hidden">
                      <button data-langcode="tr" class="w-full text-left px-2 py-1 text-white hover:bg-white/20 rounded text-sm">🇹🇷 Türkçe</button>
                      <button data-langcode="en" class="w-full text-left px-2 py-1 text-white hover:bg-white/20 rounded text-sm">🇺🇸 English</button>
                    </div>
                    <button id="btn-theme-header" class="w-full text-left px-3 py-2 text-white hover:bg-white/20 rounded-lg flex items-center justify-between">
                      <span>🎨 <span data-lang="theme">Tema</span></span>
                      <span id="themeArrowHeader">▼</span>
                    </button>
                    <div id="themeOptionsHeader" class="hidden bg-white/10 rounded-lg p-2 ml-6 space-y-1">
                      <button data-theme="default" class="w-full text-left px-2 py-1 text-white hover:bg-white/20 rounded text-sm">🌈 <span data-lang="defaultTheme">Varsayılan</span></button>
                      <button data-theme="night" class="w-full text-left px-2 py-1 text-white hover:bg-white/20 rounded text-sm">🌙 <span data-lang="nightTheme">Gece</span></button>
                      <button data-theme="day" class="w-full text-left px-2 py-1 text-white hover:bg-white/20 rounded text-sm">☀️ <span data-lang="dayTheme">Gündüz</span></button>
                    </div>
                  </div>
                  <button id="logout-btn-header" class="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-4 rounded-xl">🚪 <span data-lang="logout">Çıkış Yap</span></button>
                </div>
              </div>
            </div>
          </div>
        </div>
        </nav>
      <main class="flex-1 overflow-y-auto bg-white/5 backdrop-blur-lg p-4 md:p-8">
        <div class="page-hero">
          <h1 class="page-title animate-fade-in" data-lang="welcomeTitle">🎮 Oyun Merkezine Hoş Geldin!</h1>
          <p class="page-subtitle" data-lang="welcomeSubtitle">En eğlenceli pinpon deneyimi için hazır mısın?</p>
        </div>
        <div class="cards-grid">
          <div class="game-card rounded-2xl p-6 transition-all duration-300 transform hover:scale-105 cursor-pointer" id="card-start">
            <div class="text-center">
              <div class="text-4xl md:text-5xl mb-4 animate-bounce-slow">🏓</div>
              <h3 class="text-lg md:text-xl font-bold text-white mb-3" data-lang="classicPong">Klasik Pong</h3>
              <p class="text-blue-200 mb-4 text-sm md:text-base" data-lang="classicPongDesc">Nostaljik pinpon oyununu oyna</p>
              <button class="btn btn-primary" data-lang="startGame">Oyuna Başla</button>
            </div>
          </div>
          <div class="game-card rounded-2xl p-6 transition-all duration-300 transform hover:scale-105 cursor-pointer" id="card-multi">
            <div class="text-center">
              <div class="text-4xl md:text-5xl mb-4 animate-pulse">👥</div>
              <h3 class="text-lg md:text-xl font-bold text-white mb-3" data-lang="multiplayer">Çok Oyunculu</h3>
              <p class="text-blue-200 mb-4 text-sm md:text-base" data-lang="multiplayerDesc">Arkadaşlarınla pinpon oyna</p>
              <button class="btn btn-green" data-lang="joinRoom">Odaya Katıl</button>
            </div>
          </div>
          <div class="game-card rounded-2xl p-6 transition-all duration-300 transform hover:scale-105 cursor-pointer" id="card-tournament">
            <div class="text-center">
              <div class="text-4xl md:text-5xl mb-4 animate-float">🏆</div>
              <h3 class="text-lg md:text-xl font-bold text-white mb-3" data-lang="tournament">Turnuva</h3>
              <p class="text-blue-200 mb-4 text-sm md:text-base" data-lang="tournamentDesc">Şampiyonluk için yarış</p>
              <button class="btn btn-orange" data-lang="joinTournament">Turnuvaya Katıl</button>
            </div>
          </div>
          <div class="game-card rounded-2xl p-6 transition-all duration-300 transform hover:scale-105 cursor-pointer" id="card-chat">
            <div class="text-center">
              <div class="text-4xl md:text-5xl mb-4 animate-pulse">💬</div>
              <h3 class="text-lg md:text-xl font-bold text-white mb-3" data-lang="chat">Sohbet</h3>
              <p class="text-blue-200 mb-4 text-sm md:text-base" data-lang="chatDesc">Diğer oyuncularla sohbet et</p>
              <button class="btn btn-pink" data-lang="openChat">Sohbeti Aç</button>
            </div>
          </div>
        </div>
        <div class="panel-card">
          <div class="panel-title"><span class="text-2xl">🥇</span><span data-lang="leaderboard">Lider Tablosu</span></div>
          <div id="leaderboardList">
            <div class="leader-item leader-1"><div>🥇 1. baba taşıdı - 89% <span id="winText1">kazanma</span></div><div class="leader-score">2,847</div></div>
            <div class="leader-item leader-2"><div>🥈 2. ADTOP - 76% <span id="winText2">kazanma</span></div><div class="leader-score">2,156</div></div>
            <div class="leader-item leader-3"><div>🥉 3. ProGamer42 - 72% <span id="winText3">kazanma</span></div><div class="leader-score">1,983</div></div>
          </div>
          <div class="mt-2" style="text-align:center"><button id="leaderboardToggle" class="btn" data-lang="showMore">Daha Fazla Göster</button></div>
        </div>
        </main>
    </div>
  </div>
  <div id="notification" class="fixed top-4 right-4 z-50 hidden">
    <div class="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-4 text-white shadow-lg"><div class="flex items-center space-x-3"><span id="notificationIcon" class="text-2xl"></span><span id="notificationText"></span></div></div>
    </div>
  `;

  // Helpers
  const qs = (sel: string) => document.querySelector(sel) as HTMLElement;
  const qsa = (sel: string) => Array.from(document.querySelectorAll(sel)) as HTMLElement[];

  // Expose notification util
  window.showNotification = (icon: string, message: string) => {
    const box = qs('#notification');
    qs('#notificationIcon').textContent = icon;
    qs('#notificationText').textContent = message;
    box.classList.remove('hidden');
    setTimeout(() => box.classList.add('hidden'), 3000);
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
      // Close all submenus when main menu closes
      const settingsMenuHeader = qs('#settingsMenuHeader');
      const languageOptionsHeader = qs('#languageOptionsHeader');
      const themeOptionsHeader = qs('#themeOptionsHeader');
      if (settingsMenuHeader) settingsMenuHeader.classList.add('hidden');
      if (languageOptionsHeader) languageOptionsHeader.classList.add('hidden');
      if (themeOptionsHeader) themeOptionsHeader.classList.add('hidden');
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

  // Settings menu (header version)
  let settingsMenuExpandedHeader = false;
  const toggleSettingsMenuHeader = () => {
    const menu = qs('#settingsMenuHeader');
    const arrow = qs('#settingsArrowHeader');
    if (menu && arrow) {
      settingsMenuExpandedHeader = !settingsMenuExpandedHeader;
      if (settingsMenuExpandedHeader) { 
        menu.classList.remove('hidden'); 
        arrow.style.transform = 'rotate(180deg)'; 
      } else { 
        menu.classList.add('hidden'); 
        arrow.style.transform = 'rotate(0deg)'; 
        const languageOptionsHeader = qs('#languageOptionsHeader');
        const themeOptionsHeader = qs('#themeOptionsHeader');
        if (languageOptionsHeader) languageOptionsHeader.classList.add('hidden'); 
        if (themeOptionsHeader) themeOptionsHeader.classList.add('hidden'); 
      }
    }
  };
  
  const settingsHeaderBtn = qs('#btn-settings-header');
  if (settingsHeaderBtn) {
    settingsHeaderBtn.addEventListener('click', toggleSettingsMenuHeader);
  }

  // Language (header version)
  let languageOptionsExpandedHeader = false;
  const toggleLanguageSelectorHeader = () => {
    const options = qs('#languageOptionsHeader');
    const arrow = qs('#languageArrowHeader');
    if (options && arrow) {
      languageOptionsExpandedHeader = !languageOptionsExpandedHeader;
      if (languageOptionsExpandedHeader) { 
        options.classList.remove('hidden'); 
        arrow.style.transform = 'rotate(180deg)'; 
      } else { 
        options.classList.add('hidden'); 
        arrow.style.transform = 'rotate(0deg)'; 
      }
    }
  };
  
  const languageHeaderBtn = qs('#btn-language-header');
  if (languageHeaderBtn) {
    languageHeaderBtn.addEventListener('click', toggleLanguageSelectorHeader);
  }

  // Theme (header version)
  let themeOptionsExpandedHeader = false;
  const toggleThemeSelectorHeader = () => {
    const options = qs('#themeOptionsHeader');
    const arrow = qs('#themeArrowHeader');
    if (options && arrow) {
      themeOptionsExpandedHeader = !themeOptionsExpandedHeader;
      if (themeOptionsExpandedHeader) { 
        options.classList.remove('hidden'); 
        arrow.style.transform = 'rotate(180deg)'; 
      } else { 
        options.classList.add('hidden'); 
        arrow.style.transform = 'rotate(0deg)'; 
      }
    }
  };
  
  const themeHeaderBtn = qs('#btn-theme-header');
  if (themeHeaderBtn) {
    themeHeaderBtn.addEventListener('click', toggleThemeSelectorHeader);
  }

  // Language
  let languageOptionsExpanded = false;
  window.toggleLanguageSelector = () => {
    const options = qs('#languageOptions');
    const arrow = qs('#languageArrow');
    languageOptionsExpanded = !languageOptionsExpanded;
    if (languageOptionsExpanded) { options.classList.remove('hidden'); arrow.style.transform = 'rotate(180deg)'; }
    else { options.classList.add('hidden'); arrow.style.transform = 'rotate(0deg)'; }
  };
  // Language change
  function updateLanguageDisplay() {
    const lang = window.languages![window.currentLanguage!];
    document.title = lang.title;
    qsa('[data-lang]').forEach(el => {
      const key = el.getAttribute('data-lang')!;
      if (lang[key]) el.textContent = lang[key];
    });
  }
  window.changeLanguage = (code: string) => {
    window.currentLanguage = code;
    updateLanguageDisplay();
    window.showNotification && window.showNotification('🌐', window.languages![code].languageOptions);
    window.toggleLanguageSelector && window.toggleLanguageSelector();
  };
  // Header language options
  qsa('#languageOptionsHeader button[data-langcode]').forEach(btn => btn.addEventListener('click', () => {
    window.changeLanguage!(btn.getAttribute('data-langcode')!);
    toggleQuickActionsMenu();
  }));

  // Theme change
  window.changeTheme = (theme: string) => {
    console.log('Changing theme to:', theme);
    const body = document.body;
    body.classList.remove('theme-default', 'theme-night', 'theme-day');
    
    if (theme === 'night') {
      body.classList.add('theme-night');
      localStorage.setItem('theme', 'night');
    } else if (theme === 'day') {
      body.classList.add('theme-day');
      localStorage.setItem('theme', 'day');
    } else {
      body.classList.add('theme-default');
      localStorage.setItem('theme', 'default');
    }
    
    console.log('Theme applied. Body classes:', body.className);
    window.toggleThemeSelector && window.toggleThemeSelector();
    window.showNotification && window.showNotification('🎨', `Tema "${theme}" olarak değiştirildi`);
  };
  // Header theme options
  qsa('#themeOptionsHeader button[data-theme]').forEach(btn => {
    btn.addEventListener('click', () => {
      const themeValue = btn.getAttribute('data-theme');
      console.log('Header theme button clicked:', themeValue);
      window.changeTheme!(themeValue!);
      toggleQuickActionsMenu();
    });
  });

  // Avatar navigation removed - now handled by quick actions menu toggle

  // User Search Functionality
  let searchTimeout: number;
  
  interface SearchResult {
    id: number;
    username: string;
    status: string;
    avatar_url?: string;
  }
  
  const searchInput = qs('#userSearchInput') as HTMLInputElement;
  const searchResults = qs('#searchResults');
  const searchResultsList = qs('#searchResultsList');
  
  if (searchInput && searchResults && searchResultsList) {
    // Search input handler
    searchInput.addEventListener('input', (e) => {
      const query = (e.target as HTMLInputElement).value.trim();
      
      // Clear previous timeout
      if (searchTimeout) {
        clearTimeout(searchTimeout);
      }
      
      // Hide results if query is too short
      if (query.length < 2) {
        searchResults.classList.add('hidden');
        return;
      }
      
      // Debounce search requests
      searchTimeout = setTimeout(() => {
        performUserSearch(query);
      }, 300);
    });
    
    // Hide search results when clicking outside
    document.addEventListener('click', (e) => {
      const target = e.target as HTMLElement;
      if (!searchInput.contains(target) && !searchResults.contains(target)) {
        searchResults.classList.add('hidden');
      }
    });
    
    // Show results when input is focused and has value
    searchInput.addEventListener('focus', () => {
      if (searchInput.value.trim().length >= 2) {
        searchResults.classList.remove('hidden');
      }
    });
  }
  
  async function performUserSearch(query: string) {
    try {
      const response = await fetchWithAuth(`/user/search?q=${query}`, {
        method: 'GET'
      });
      if (!response.ok) {
        const errorText = await response.text();
        console.log('Error response text:', errorText);
        throw new Error(`Search request failed: ${response.statusText}`);
      }

      const responseText = await response.text();
      console.log('Response text:', responseText);
      
      let data;
      try {
        data = JSON.parse(responseText);
      } catch (parseError) {
        console.error('JSON parse error:', parseError);
        throw new Error('Response is not valid JSON');
      }
      
      displaySearchResults(data.results || []);    } catch (error) {
      console.error('Search error:', error);
      searchResultsList.innerHTML = `
        <div class="p-4 text-center text-red-400">
          Arama sırasında hata oluştu
        </div>
      `;
    }
  }
  
  function displaySearchResults(results: SearchResult[]) {
    if (!searchResultsList || !searchResults) return;
    
    if (results.length === 0) {
      searchResultsList.innerHTML = `
        <div class="p-4 text-center text-gray-400">
          <div class="text-3xl mb-2">🔍</div>
          <p>Kullanıcı bulunamadı</p>
          <p class="text-xs mt-1 text-gray-500">Farklı bir arama terimi deneyin</p>
        </div>
      `;
    } else {
      searchResultsList.innerHTML = results.map(user => `
        <div class="search-result-item p-3 hover:bg-white/10 cursor-pointer transition-colors duration-200 border-b border-white/10 last:border-b-0 user-search-result" data-user-id="${user.id}" data-username="${user.username}">
          <div class="flex items-center space-x-3">
            <div class="search-result-avatar relative">
              <div class="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-blue-600 flex items-center justify-center text-sm overflow-hidden">
                ${user.avatar_url ? 
                  `<img src="${user.avatar_url}" alt="${user.username}" class="w-8 h-8 rounded-full object-cover">` : 
                  '👤'
                }
              </div>
              <div class="status-indicator absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-black/50 ${user.status === 'online' ? 'online' : 'offline'}"></div>
            </div>
            <div class="flex-1 min-w-0">
              <div class="search-result-username text-white font-medium truncate">${user.username}</div>
              <div class="search-result-status text-xs flex items-center mt-0.5">
                <span class="w-1.5 h-1.5 rounded-full ${user.status === 'online' ? 'bg-green-500' : 'bg-gray-500'} mr-1.5"></span>
                <span class="${user.status === 'online' ? 'text-green-400' : 'text-gray-400'}">${user.status === 'online' ? 'Çevrimiçi' : 'Çevrimdışı'}</span>
              </div>
            </div>
            <div class="text-xs text-gray-400">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
              </svg>
            </div>
          </div>
        </div>
      `).join('');
      
      // Add click handlers to results
      searchResultsList.querySelectorAll('.user-search-result').forEach(result => {
        result.addEventListener('click', () => {
          const username = result.getAttribute('data-username');
          if (username) {
            navigateToUserProfile(username);
          }
        });
      });
    }
    
    searchResults.classList.remove('hidden');
  }
  
  function navigateToUserProfile(username: string) {
    // Hide search results
    searchResults.classList.add('hidden');
    // Clear search input
    searchInput.value = '';
    
    // Navigate to user profile with username parameter
    navigateTo(`/profile/${username}`);
  }


  // Leaderboard toggle
  let leaderboardExpanded = false;
  window.toggleLeaderboard = () => {
    const ext = document.getElementById('extendedLeaderboard');
    const btn = qs('#leaderboardToggle');
    if (!ext || !btn) return;
    
    leaderboardExpanded = !leaderboardExpanded;
    if (leaderboardExpanded) { 
      ext.classList.remove('hidden'); 
      btn.textContent = window.languages![window.currentLanguage!].showLess; 
    } else { 
      ext.classList.add('hidden'); 
      btn.textContent = window.languages![window.currentLanguage!].showMore; 
    }
  };
  
  // Make sure the button exists before adding event listener
  const leaderboardToggleBtn = qs('#leaderboardToggle');
  if (leaderboardToggleBtn) {
    leaderboardToggleBtn.addEventListener('click', () => window.toggleLeaderboard && window.toggleLeaderboard());
  }

  // Header menu button handlers
  // Simple event delegation for menu buttons
  document.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    
    // Profile button
    if (target.id === 'btn-profile-header' || target.closest('#btn-profile-header')) {
      console.log('Profile button clicked via delegation!');
      e.preventDefault();
      e.stopPropagation();
      navigateTo('/profile');
      toggleQuickActionsMenu();
      return;
    }
    
    // Friends button
    if (target.id === 'btn-friends-header' || target.closest('#btn-friends-header')) {
      console.log('Friends button clicked via delegation!');
      e.preventDefault();
      e.stopPropagation();
      navigateTo('/friends');
      toggleQuickActionsMenu();
      return;
    }
    
    // Help button
    if (target.id === 'btn-help-header' || target.closest('#btn-help-header')) {
      console.log('Help button clicked via delegation!');
      e.preventDefault();
      e.stopPropagation();
      navigateTo('/help');
      toggleQuickActionsMenu();
      return;
    }
    
    // Logout button
    if (target.id === 'logout-btn-header' || target.closest('#logout-btn-header')) {
      console.log('Logout button clicked via delegation!');
      e.preventDefault();
      e.stopPropagation();
      sessionStorage.removeItem('accessToken');
      navigateTo('/login');
      return;
    }
  });

  // Game card click handlers
  qs('#card-start').addEventListener('click', () => {
    console.log('Game card clicked - navigating to /game');
    navigateTo('/game');
  });
  
  // Oyuna Başla butonuna tıklandığında da oyun sayfasına git
  const startGameBtn = qs('#card-start').querySelector('.btn-primary');
  if (startGameBtn) {
    console.log('Start game button found and event listener added');
    startGameBtn.addEventListener('click', (e) => {
      console.log('Start game button clicked - navigating to /game');
      e.stopPropagation(); // Kart'a tıklama event'ini engelle
      navigateTo('/game');
    });
  } else {
    console.log('Start game button NOT found!');
  }

  // Initialize
  updateLanguageDisplay();
  
  // Load saved theme
  const savedTheme = localStorage.getItem('theme') || 'default';
  console.log('Loading saved theme:', savedTheme);
  if (savedTheme && window.changeTheme) {
    // Don't show notification on initial load
    const originalShowNotification = window.showNotification;
    window.showNotification = undefined;
    window.changeTheme(savedTheme);
    window.showNotification = originalShowNotification;
  }
}