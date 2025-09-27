import { navigateTo } from "../router";
import "../styles/Dashboard.css";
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
  <div class="dashboard-layout relative z-10 h-screen">
    <div class="flex flex-col overflow-hidden w-full" id="mainContent">
      <main class="flex-1 overflow-y-auto bg-white/5 backdrop-blur-lg p-3 sm:p-4 md:p-6 lg:p-8">
        <div class="page-hero">
          <h1 class="page-title animate-fade-in" data-lang="welcomeTitle">🎮 Oyun Merkezine Hoş Geldin!</h1>
          <p class="page-subtitle" data-lang="welcomeSubtitle">En eğlenceli pinpon deneyimi için hazır mısın?</p>
        </div>
        <div class="cards-grid">
          <div class="game-card rounded-xl sm:rounded-2xl p-3 sm:p-4 md:p-6 transition-all duration-300 transform hover:scale-105 cursor-pointer" id="card-start">
            <div class="text-center">
              <div class="text-2xl sm:text-3xl md:text-4xl lg:text-5xl mb-2 sm:mb-3 md:mb-4 animate-bounce-slow">🏓</div>
              <h3 class="text-sm sm:text-base md:text-lg lg:text-xl font-bold text-white mb-2 sm:mb-3" data-lang="classicPong">Klasik Pong</h3>
              <p class="text-blue-200 mb-3 sm:mb-4 text-xs sm:text-sm md:text-base leading-tight" data-lang="classicPongDesc">Nostaljik pinpon oyununu oyna</p>
              <button class="btn btn-primary text-xs sm:text-sm md:text-base px-3 sm:px-4 py-2 sm:py-2.5" data-lang="startGame">Oyuna Başla</button>
            </div>
          </div>
          <div class="game-card rounded-xl sm:rounded-2xl p-3 sm:p-4 md:p-6 transition-all duration-300 transform hover:scale-105 cursor-pointer" id="card-chat">
            <div class="text-center">
              <div class="text-2xl sm:text-3xl md:text-4xl lg:text-5xl mb-2 sm:mb-3 md:mb-4">💬</div>
              <h3 class="text-sm sm:text-base md:text-lg lg:text-xl font-bold text-white mb-2 sm:mb-3" data-lang="chat">Sohbet</h3>
              <p class="text-blue-200 mb-3 sm:mb-4 text-xs sm:text-sm md:text-base leading-tight" data-lang="chatDesc">Diğer oyuncularla sohbet et</p>
              <button class="btn btn-pink text-xs sm:text-sm md:text-base px-3 sm:px-4 py-2 sm:py-2.5" data-lang="openChat">Sohbeti Aç</button>
            </div>
          </div>
        </div>
        <div class="panel-card">
          <div class="panel-title"><span class="text-2xl">🥇</span><span data-lang="leaderboard">Lider Tablosu</span></div>
          <div id="leaderboardList">
          </div>
          <div class="mt-2" style="text-align:center" id="showMoreBtn">
          </div>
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
    const box = qs("#notification");
    qs("#notificationIcon").textContent = icon;
    qs("#notificationText").textContent = message;
    box.classList.remove("hidden");
    setTimeout(() => box.classList.add("hidden"), 3000);
  };

  const errorMsg = `
          <div class="flex flex-col items-center justify-center py-8">
            <svg class="w-12 h-12 text-red-400 mb-3" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="1.5" fill="none"/>
              <path stroke-linecap="round" stroke-linejoin="round" d="M9.75 9.75l4.5 4.5m0-4.5l-4.5 4.5" />
            </svg>
            <h4 class="text-lg font-semibold text-red-500 mb-1">Unable to load leaderboard</h4>
            <p class="text-gray-400 text-sm text-center max-w-xs">
              We couldn't retrieve the leaderboard at this time. Please check your connection or try again later.
            </p>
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
        <div class="flex items-center justify-between rounded-xl px-4 py-3 mb-3 ${
          medal.bg
        } leaderboard-user cursor-pointer" data-username="${user.username}">
          <div class="flex items-center gap-3">
            <span class="text-2xl">${medal.icon || user.rank}</span>
            <img src="${user.avatar_url}" alt="${
            user.display_name
          }" class="w-9 h-9 rounded-full border-2 border-white/20 object-cover" />
            <div>
              <div class="font-semibold text-white">${
                user.display_name || user.username
              }</div>
              <div class="text-xs text-blue-200">${
                user.matches_played == 0
                  ? 0
                  : Math.round((user.matches_won / user.matches_played) * 100)
              }% <span class="text-gray-400">${
            window.languages?.[window.currentLanguage!]?.winRate || "Win Rate"
          }</span></div>
            </div>
          </div>
          <div class="text-right text-blue-100 font-bold text-lg">${user.score.toLocaleString()}</div>
        </div>
      `;
        })
        .join("");

      const showMoreBtn = qs("#showMoreBtn");
      if (showMoreBtn) {
        if (data.count > 3 && limit + offset < data.count) {
          showMoreBtn.innerHTML = `<button id="leaderboardToggle" class="btn" data-lang="showMore">Daha Fazla Göster</button>`;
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
  const openChatBtn = qs("#card-chat").querySelector(".btn-pink");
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
