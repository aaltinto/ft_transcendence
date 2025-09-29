import { navigateTo } from "../router";
import fetchWithAuth from "../utils/fetch";
import { Navbar } from "../components/Navbar";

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

interface UserStat {
  username: string;
  display_name: string;
  avatar_url: string;
  score: number;
  matches_played: number;
  matches_won: number;
  rank: number;
}

export async function DashboardPage() {
  const app = document.querySelector<HTMLDivElement>("#app")!;
  
  // Render navbar
  Navbar();

  if (!window.languages) {
    window.languages = {
      tr: {
        title: "Transcendence - Gösterge Paneli",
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
        dayTheme: "Gündüz",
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
        dayTheme: "Day",
      },
      ru: {
        title: "Transcendence - Панель управления",
        welcome: "🎉 ДОБРО ПОЖАЛОВАТЬ",
        online: "Онлайн",
        quickActions: "Быстрые действия",
        profile: "Профиль",
        friends: "Друзья",
        settings: "Настройки",
        help: "Помощь",
        languageOptions: "Языковые настройки",
        logout: "Выйти",
        dashboard: "Панель управления",
        gameCenter: "Игровой центр",
        welcomeTitle: "🎮 Добро пожаловать в игровой центр!",
        welcomeSubtitle: "Готовы к самому увлекательному опыту игры в пинг-понг?",
        classicPong: "Классический понг",
        classicPongDesc: "Играйте в ностальгическую игру пинг-понг",
        startGame: "Начать игру",
        multiplayer: "Многопользовательская игра",
        multiplayerDesc: "Играйте в пинг-понг с друзьями",
        joinRoom: "Присоединиться к комнате",
        tournament: "Турнир",
        tournamentDesc: "Соревнуйтесь за чемпионство",
        joinTournament: "Присоединиться к турниру",
        chat: "Чат",
        chatDesc: "Общайтесь с другими игроками",
        openChat: "Открыть чат",
        myStats: "Моя статистика",
        totalGames: "Всего игр",
        won: "Выиграно",
        lost: "Проиграно",
        winRate: "Процент побед",
        leaderboard: "Таблица лидеров",
        recentGames: "Последние игры",
        showMore: "Показать больше",
        showLess: "Показать меньше",
        won_status: "Вы выиграли!",
        lost_status: "Вы проиграли",
        vsComputer: "против КомпьютерИИ",
        vsPongMaster: "против ПонгМастер",
        vsQuickHit: "против БыстрыйУдар",
        theme: "Тема",
        themeOptions: "Настройки темы",
        defaultTheme: "По умолчанию",
        nightTheme: "Ночь",
        dayTheme: "День",
      },
    };
  }
  if (!window.currentLanguage) {    //* mevcut dil yoksa sayfayi türkçe yapıyoruz. Her dil için ayrı ayrı nesneler oluşturuluyor (tr, en, ru).
    window.currentLanguage = localStorage.getItem('language') || "tr";
  }

  app.innerHTML = `
  <!-- Ana Dashboard Container -->
  <div class="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 relative overflow-hidden pt-24">
    <!-- Basit Oyun Elementleri -->
    <div class="absolute top-20 left-10 text-2xl opacity-20 animate-pulse">🏓</div>
    <div class="absolute bottom-20 right-10 text-xl opacity-15 animate-bounce" style="animation-delay: 1s;">🎮</div>
    <div class="absolute top-1/2 left-20 text-lg opacity-10 animate-bounce" style="animation-delay: 2s;">⚡</div>
    <div class="absolute top-1/3 right-20 text-lg opacity-15 animate-pulse" style="animation-delay: 0.5s;">🎯</div>
    
    <!-- Ana içerik -->
    <div class="relative z-10 container mx-auto px-4 py-8">
      <!-- Başlık bölümü -->
      <div class="text-center mb-12">
       
        <h1 class="text-3xl md:text-5xl font-bold text-white mb-4" data-lang="welcomeTitle">
          YOLO Oyun Merkezine Hoş Geldin!
        </h1>
        <p class="text-lg md:text-xl text-gray-300 max-w-2xl mx-auto" data-lang="welcomeSubtitle">
          En eğlenceli pinpon deneyimi için hazır mısın?
        </p>
      </div>

      <!-- Oyun kartları grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        <!-- Klasik Pong Kartı -->
        <div class="group relative bg-gray-800/90 backdrop-blur-sm rounded-2xl p-6 border border-gray-700 hover:border-blue-400/50 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-blue-500/25 cursor-pointer" id="card-start">
          <div class="text-center">
            <div class="text-6xl mb-4 group-hover:animate-bounce">🏓</div>
            <h3 class="text-xl font-bold text-white mb-3" data-lang="classicPong">Klasik Pong</h3>
            <p class="text-gray-300 mb-6 text-sm leading-relaxed" data-lang="classicPongDesc">
              Nostaljik pinpon oyununu oyna
            </p>
            <button class="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-blue-500/25" data-lang="startGame">
              Oyuna Başla
            </button>
          </div>
        </div>

        <!-- Sohbet Kartı -->
        <div class="group relative bg-gray-800/90 backdrop-blur-sm rounded-2xl p-6 border border-gray-700 hover:border-pink-400/50 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-pink-500/25 cursor-pointer" id="card-chat">
          <div class="text-center">
            <div class="text-6xl mb-4 group-hover:animate-bounce">💬</div>
            <h3 class="text-xl font-bold text-white mb-3" data-lang="chat">Sohbet</h3>
            <p class="text-gray-300 mb-6 text-sm leading-relaxed" data-lang="chatDesc">
              Diğer oyuncularla sohbet et
            </p>
            <button class="w-full bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-pink-500/25" data-lang="openChat">
              Sohbeti Aç
            </button>
          </div>
        </div>

        <!-- Turnuva Kartı -->
        <div class="group relative bg-gray-800/90 backdrop-blur-sm rounded-2xl p-6 border border-gray-700 hover:border-yellow-400/50 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-yellow-500/25 cursor-pointer" id="card-tournament">
          <div class="text-center">
            <div class="text-6xl mb-4 group-hover:animate-bounce">🏆</div>
            <h3 class="text-xl font-bold text-white mb-3" data-lang="tournament">Turnuva</h3>
            <p class="text-gray-300 mb-6 text-sm leading-relaxed" data-lang="tournamentDesc">
              Şampiyonluk için yarış
            </p>
            <button class="w-full bg-gradient-to-r from-yellow-600 to-orange-600 hover:from-yellow-700 hover:to-orange-700 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-yellow-500/25" data-lang="joinTournament">
              Turnuvaya Katıl
            </button>
          </div>
        </div>

        <!-- Çok Oyunculu Kartı -->
        <div class="group relative bg-gray-800/90 backdrop-blur-sm rounded-2xl p-6 border border-gray-700 hover:border-green-400/50 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-green-500/25 cursor-pointer" id="card-multiplayer">
          <div class="text-center">
            <div class="text-6xl mb-4 group-hover:animate-bounce">👥</div>
            <h3 class="text-xl font-bold text-white mb-3" data-lang="multiplayer">Çok Oyunculu</h3>
            <p class="text-gray-300 mb-6 text-sm leading-relaxed" data-lang="multiplayerDesc">
              Arkadaşlarınla pinpon oyna
            </p>
            <button class="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-green-500/25" data-lang="joinRoom">
              Odaya Katıl
            </button>
          </div>
        </div>
      </div>

      <!-- Lider tablosu bölümü -->
      <div class="bg-gray-800/90 backdrop-blur-sm rounded-2xl p-8 border border-gray-700 shadow-2xl">
        <div class="flex items-center gap-3 mb-6">
          <div class="w-12 h-12 bg-yellow-600/20 rounded-full flex items-center justify-center border border-yellow-500/30">
            <span class="text-2xl">🥇</span>
          </div>
          <h2 class="text-2xl font-bold text-white" data-lang="leaderboard">Lider Tablosu</h2>
        </div>
        <div id="leaderboardList" class="space-y-4">
          <!-- Lider tablosu içeriği buraya gelecek -->
        </div>
        <div class="text-center mt-6" id="showMoreBtn">
          <!-- Daha fazla göster butonu buraya gelecek -->
        </div>
      </div>
    </div>

    <!-- Bildirim sistemi -->
    <div id="notification" class="fixed top-4 right-4 z-50 hidden">
      <div class="bg-gray-800/95 backdrop-blur-sm border border-gray-600 rounded-xl p-4 text-white shadow-lg">
        <div class="flex items-center space-x-3">
          <span id="notificationIcon" class="text-2xl"></span>
          <span id="notificationText"></span>
        </div>
      </div>
    </div>
  `;

  // Helpers
  const qs = (sel: string) => document.querySelector(sel) as HTMLElement;

  // Expose notification util
  window.showNotification = (icon: string, message: string) => {
    const box = qs("#notification");
    qs("#notificationIcon").textContent = icon;
    qs("#notificationText").textContent = message;
    box.classList.remove("hidden");
    setTimeout(() => box.classList.add("hidden"), 3000);
  };

  const errorMsg = `
          <div class="flex flex-col items-center justify-center py-12">
            <div class="bg-red-500/10 rounded-full p-6 mb-6">
              <svg class="w-16 h-16 text-red-400" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="1.5" fill="none"/>
                <path stroke-linecap="round" stroke-linejoin="round" d="M9.75 9.75l4.5 4.5m0-4.5l-4.5 4.5" />
              </svg>
            </div>
            <h4 class="text-xl font-bold text-red-400 mb-3">Lider tablosu yüklenemedi</h4>
            <p class="text-gray-300 text-center max-w-md leading-relaxed">
              Lider tablosu şu anda alınamıyor. Lütfen bağlantınızı kontrol edin veya daha sonra tekrar deneyin.
            </p>
            <button onclick="location.reload()" class="mt-6 bg-gradient-to-r from-red-500 to-pink-600 hover:from-red-600 hover:to-pink-700 text-white font-semibold py-2 px-6 rounded-lg transition-all duration-300 transform hover:scale-105">
              Tekrar Dene
            </button>
          </div>
        `;
  let limit = 3;
  let offset = 0;
  const renderLeaderboard = async (limit: number, offset: number) => {
    const leaderboardList = qs("#leaderboardList");
    if (!leaderboardList) return;
    try {
      const response = await fetchWithAuth(
        `/user/statistics/leaderboard?limit=${limit}&offset=${offset}`
      );
      const data = (await response.json()) as
        | { leaderboard: UserStat[]; count: number }
        | { error: string };
      if (!response.ok || !("leaderboard" in data)) {
        if ("error" in data) {
          console.error(data.error);
        }
        leaderboardList.innerHTML = errorMsg;
        return;
      }

      if (offset == 0) {
        leaderboardList.innerHTML = "";
      }

      const medals = [
        {
          icon: "🥇",
          bg: "bg-gradient-to-r from-yellow-300/30 to-yellow-100/10",
        },
        { icon: "🥈", bg: "bg-gradient-to-r from-gray-400/30 to-gray-100/10" },
        {
          icon: "🥉",
          bg: "bg-gradient-to-r from-orange-400/30 to-orange-100/10",
        },
      ];

      leaderboardList.innerHTML += data.leaderboard
        .map((user, idx) => {
          const medal = medals[idx] || { icon: "", bg: "bg-white/5" };
          return `
        <div class="flex items-center justify-between rounded-xl px-6 py-4 mb-4 ${
          medal.bg
        } border border-white/10 hover:border-white/20 transition-all duration-300 hover:scale-105 hover:shadow-lg leaderboard-user cursor-pointer group" data-username="${user.username}">
          <div class="flex items-center gap-4">
            <span class="text-3xl group-hover:scale-110 transition-transform duration-300">${medal.icon || user.rank}</span>
            <img src="${user.avatar_url}" alt="${
            user.display_name
          }" class="w-12 h-12 rounded-full border-2 border-white/30 object-cover group-hover:border-white/50 transition-all duration-300" />
            <div>
              <div class="font-bold text-white text-lg group-hover:text-blue-200 transition-colors duration-300">${
                user.display_name || user.username
              }</div>
              <div class="text-sm text-blue-200 group-hover:text-blue-100 transition-colors duration-300">${
                user.matches_played == 0
                  ? 0
                  : Math.round((user.matches_won / user.matches_played) * 100)
              }% <span class="text-gray-400">${
            window.languages?.[window.currentLanguage!]?.winRate || "Win Rate"
          }</span></div>
            </div>
          </div>
          <div class="text-right">
            <div class="text-blue-100 font-bold text-xl group-hover:text-white transition-colors duration-300">${user.score.toLocaleString()}</div>
            <div class="text-xs text-gray-400">Puan</div>
          </div>
        </div>
      `;
        })
        .join("");

      const showMoreBtn = qs("#showMoreBtn");
      if (showMoreBtn) {
        if (data.count > 3 && limit + offset < data.count) {
          showMoreBtn.innerHTML = `<button id="leaderboardToggle" class="bg-gradient-to-r from-purple-500 to-blue-600 hover:from-purple-600 hover:to-blue-700 text-white font-semibold py-3 px-8 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-purple-500/25" data-lang="showMore">Daha Fazla Göster</button>`;
          const showMore = qs("#leaderboardToggle");
          if (showMore) {
            showMore.addEventListener("click", async () => {
              console.log("showMore clicked");
              offset = limit + offset;
              limit = data.count - offset;
              console.log("limit:", limit);
              await renderLeaderboard(data.count, 0);
            });
          }
        } else {
          showMoreBtn.innerHTML = "";
        }
      }

      leaderboardList.querySelectorAll(".leaderboard-user").forEach((el) => {
        el.addEventListener("click", () => {
          const username = (el as HTMLElement).dataset.username;
          if (username) {
            navigateTo(`profile/${username}`);
          }
        });
      });
    } catch (err) {
      leaderboardList.innerHTML = errorMsg;
    }
  };

  await renderLeaderboard(limit, offset);

  // Game card click handlers
  qs("#card-start").addEventListener("click", () => {
    console.log("Game card clicked - navigating to /game");
    navigateTo("/game");
  });

  // Oyuna Başla butonuna tıklandığında da oyun sayfasına git
  const startGameBtn = qs("#card-start").querySelector(".btn-primary");
  if (startGameBtn) {
    console.log("Start game button found and event listener added");
    startGameBtn.addEventListener("click", (e) => {
      console.log("Start game button clicked - navigating to /game");
      e.stopPropagation(); // Kart'a tıklama event'ini engelle
      navigateTo("/game");
    });
  } else {
    console.log("Start game button NOT found!");
  }

  // Chat card click handlers
  qs("#card-chat").addEventListener("click", () => {
    console.log("Chat card clicked - navigating to /chat");
    navigateTo("/chat");
  });

  // Sohbeti Aç butonuna tıklandığında da chat sayfasına git
  const openChatBtn = qs("#card-chat").querySelector("button");
  if (openChatBtn) {
    console.log("Open chat button found and event listener added");
    openChatBtn.addEventListener("click", (e) => {
      console.log("Open chat button clicked - navigating to /chat");
      e.stopPropagation(); // Kart'a tıklama event'ini engelle
      navigateTo("/chat");
    });
  } else {
    console.log("Open chat button NOT found!");
  }

  // Tournament card click handlers
  qs("#card-tournament").addEventListener("click", () => {
    console.log("Tournament card clicked - navigating to /game");
    navigateTo("/game");
  });

  const tournamentBtn = qs("#card-tournament").querySelector("button");
  if (tournamentBtn) {
    tournamentBtn.addEventListener("click", (e) => {
      console.log("Tournament button clicked - navigating to /game");
      e.stopPropagation();
      navigateTo("/game");
    });
  }

  // Multiplayer card click handlers
  qs("#card-multiplayer").addEventListener("click", () => {
    console.log("Multiplayer card clicked - navigating to /game");
    navigateTo("/game");
  });

  const multiplayerBtn = qs("#card-multiplayer").querySelector("button");
  if (multiplayerBtn) {
    multiplayerBtn.addEventListener("click", (e) => {
      console.log("Multiplayer button clicked - navigating to /game");
      e.stopPropagation();
      navigateTo("/game");
    });
  }

  // Language update function for dynamic content
  function updateLanguageDisplay() {
    if (!window.languages || !window.currentLanguage) return;
    
    const lang = window.languages[window.currentLanguage];
    
    // Update page title
    document.title = lang.title;
    
    // Update all data-lang elements
    document.querySelectorAll("[data-lang]").forEach((el) => {
      const key = el.getAttribute("data-lang")!;
      if (lang[key]) el.textContent = lang[key];
    });
    
    // Update dynamic leaderboard content
    renderLeaderboard(3, 0);
  }

  // Register updateLanguageDisplay globally for navbar to call
  (window as any).updateDashboardLanguageDisplay = updateLanguageDisplay;

  // Load saved theme
  const savedTheme = localStorage.getItem("theme") || "default";
  console.log("Loading saved theme:", savedTheme);
  if (savedTheme && window.changeTheme) {
    // Don't show notification on initial load
    const originalShowNotification = window.showNotification;
    window.showNotification = undefined;
    window.changeTheme(savedTheme);
    window.showNotification = originalShowNotification;
  }
}
