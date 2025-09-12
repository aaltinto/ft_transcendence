import { navigateTo } from "../router";
import '../styles/Dashboard.css';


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
  <div class="dashboard-layout relative z-10 h-screen">
    <div class="flex flex-col overflow-hidden w-full" id="mainContent">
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
  

  // Expose notification util
  window.showNotification = (icon: string, message: string) => {
    const box = qs('#notification');
    qs('#notificationIcon').textContent = icon;
    qs('#notificationText').textContent = message;
    box.classList.remove('hidden');
    setTimeout(() => box.classList.add('hidden'), 3000);
  };

  
  // User Search Functionality
  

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

  // Chat card click handlers
  qs('#card-chat').addEventListener('click', () => {
    console.log('Chat card clicked - navigating to /chat');
    navigateTo('/chat');
  });
  
  // Sohbeti Aç butonuna tıklandığında da chat sayfasına git
  const openChatBtn = qs('#card-chat').querySelector('.btn-pink');
  if (openChatBtn) {
    console.log('Open chat button found and event listener added');
    openChatBtn.addEventListener('click', (e) => {
      console.log('Open chat button clicked - navigating to /chat');
      e.stopPropagation(); // Kart'a tıklama event'ini engelle
      navigateTo('/chat');
    });
  } else {
    console.log('Open chat button NOT found!');
  }


  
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