import { navigateTo } from "../router";
import PongGameClient from "../game/gameClient";
import tokenClass from "../utils/token";
import { chatAPI } from "../utils/chatApi";
import { Navbar } from "../components/Navbar";

declare global {
  interface Window {
    updateDebugInfo?: (info: any) => void;
    __authToken?: string;
    __gameClient?: PongGameClient;
  }
}

export async function GamePage() {
  const Token = new tokenClass();
  
  Navbar();
  
  const token = Token.getToken();
  if (!token) {
    const result = await Token.refreshToken();
    if (!result.success) {
      window.location.href = '/login';
      return;
    }
  }

  const urlParams = new URLSearchParams(window.location.search);
  const autoMode = urlParams.get('mode');

  if (window.__gameClient) {
    console.log("Cleaning up existing game client...");
    try {
      window.__gameClient.destroy();
    } catch (e) {
      console.warn("Error cleaning up game client:", e);
    }
    window.__gameClient = undefined;
  }

  if (!window.languages) {
    window.languages = {
      tr: {},
      en: {},
      ru: {}
    };
  }

  Object.assign(window.languages.tr, {
    classicPong: "🎮 Klasik Pong",
    gameDescription: "Nostaljik pinpon oyununu oyna",
    player1: "Oyuncu 1",
    player2: "Oyuncu 2",
    wsKeysControl: "W/S tuşları",
    arrowKeysControl: "↑/↓ tuşları",
    startGame: "🚀 Oyuna Başla",
    pauseGame: "⏸️ Duraklat",
    resetGame: "🔄 Yeniden Başlat",
    controlsTitle: "🎮 Kontroller",
    rulesTitle: "📋 Kurallar",
    rule1: "İlk 5 puana ulaşan kazanır",
    rule2: "Paddle ile topun hızını kontrol et",
    rule3: "Paddle'ın farklı yerlerine çarpma açısını değiştirir",
    rule4: "Gerçek zamanlı physics engine",
    gameModeSelection: "🎮 Oyun Modu Seçin",
    localGameMode: "🏠 Yerel Oyun (2 Kişi)",
    localGameDesc: "Aynı bilgisayarda arkadaşınla oyna",
    onlineGameMode: "🌐 Online Oyun",
    onlineGameDesc: "İnternette rastgele rakiple oyna",
    gameInviteCode: "🎯 Oyun Davet Kodu",
    enterInviteCode: "Davet kodunu girin...",
    joinWithCode: "Katıl",
    inviteCodeDesc: "Arkadaşınla oynamak için davet kodunu girin",
    playWithFriend: "👥 Arkadaşınla Oyna",
    playWithFriendDesc: "Online arkadaşlarınla özel oyun",
    tournamentMode: "🏆 Turnuva Modu", 
    tournamentModeDesc: "4 veya 8 kişilik tek eleme turnuva",
    backToMenu: "Ana Menü",
    findOpponent: "Rakip Ara",
    tournamentCenter: "🏆 Turnuva Merkezi",
    copyId: "ID Kopyala",
    leaveTournament: "Ayrıl",
    create4Tournament: "4 Kişilik Turnuva Oluştur",
    create8Tournament: "8 Kişilik Turnuva Oluştur",
    find4Tournament: "🔍 4'lü Turnuva Bul",
    find8Tournament: "🔍 8'li Turnuva Bul",
    tournamentIdPlaceholder: "Turnuva ID girin",
    joinTournament: "Katıl",
    participants: "Katılımcılar",
    selectFriendTitle: "Arkadaş Seç",
    noOnlineFriends: "Online arkadaş yok",
    noOnlineFriendsDesc: "Şu anda online olan arkadaşınız bulunmuyor",
    inviteFriend: "Davet Gönder",
    inviteSent: "Davet Gönderildi",
    waitingResponse: "Cevap bekleniyor...",
    cancel: "İptal",
    close: "Kapat"
  });

  Object.assign(window.languages.en, {
    classicPong: "🎮 Classic Pong",
    gameDescription: "Play the nostalgic ping pong game",
    player1: "Player 1",
    player2: "Player 2",
    wsKeysControl: "W/S keys",
    arrowKeysControl: "↑/↓ keys",
    startGame: "🚀 Start Game",
    pauseGame: "⏸️ Pause",
    resetGame: "🔄 Reset",
    controlsTitle: "🎮 Controls",
    rulesTitle: "📋 Rules",
    rule1: "First to 5 points wins",
    rule2: "Control ball speed with paddle",
    rule3: "Different paddle positions change bounce angle",
    rule4: "Real-time physics engine",
    gameModeSelection: "🎮 Select Game Mode",
    localGameMode: "🏠 Local Game (2 Players)",
    localGameDesc: "Play with your friend on same computer",
    onlineGameMode: "🌐 Online Game",
    onlineGameDesc: "Play with random opponent online",
    gameInviteCode: "🎯 Game Invite Code",
    enterInviteCode: "Enter invite code...",
    joinWithCode: "Join",
    inviteCodeDesc: "Enter invite code to play with your friend",
    playWithFriend: "👥 Play with Friend",
    playWithFriendDesc: "Private game with online friends",
    tournamentMode: "🏆 Tournament Mode",
    tournamentModeDesc: "4 or 8 player single elimination tournament",
    backToMenu: "Main Menu",
    findOpponent: "Find Opponent",
    tournamentCenter: "🏆 Tournament Center",
    copyId: "Copy ID",
    leaveTournament: "Leave",
    create4Tournament: "Create 4-Player Tournament",
    create8Tournament: "Create 8-Player Tournament",
    find4Tournament: "🔍 Find 4-Player Tournament",
    find8Tournament: "🔍 Find 8-Player Tournament",
    tournamentIdPlaceholder: "Enter Tournament ID",
    joinTournament: "Join",
    participants: "Participants",
    selectFriendTitle: "Select Friend",
    noOnlineFriends: "No online friends",
    noOnlineFriendsDesc: "None of your friends are currently online",
    inviteFriend: "Send Invite",
    inviteSent: "Invite Sent",
    waitingResponse: "Waiting for response...",
    cancel: "Cancel",
    close: "Close"
  });

  Object.assign(window.languages.ru, {
    classicPong: "🎮 Классический понг",
    gameDescription: "Играйте в ностальгическую игру пинг-понг",
    player1: "Игрок 1",
    player2: "Игрок 2",
    wsKeysControl: "Клавиши W/S",
    arrowKeysControl: "Клавиши ↑/↓",
    startGame: "🚀 Начать игру",
    pauseGame: "⏸️ Пауза",
    resetGame: "🔄 Сброс",
    controlsTitle: "🎮 Управление",
    rulesTitle: "📋 Правила",
    rule1: "Первый до 5 очков выигрывает",
    rule2: "Управляйте скоростью мяча с помощью ракетки",
    rule3: "Разные позиции ракетки меняют угол отскока",
    rule4: "Физический движок в реальном времени",
    gameModeSelection: "🎮 Выберите игровой режим",
    localGameMode: "🏠 Локальная игра (2 игрока)",
    localGameDesc: "Играйте с другом на одном компьютере",
    onlineGameMode: "🌐 Онлайн игра",
    onlineGameDesc: "Играйте со случайным противником онлайн",
    gameInviteCode: "🎯 Код приглашения в игру",
    enterInviteCode: "Введите код приглашения...",
    joinWithCode: "Присоединиться",
    inviteCodeDesc: "Введите код приглашения, чтобы играть с другом",
    playWithFriend: "👥 Играть с другом",
    playWithFriendDesc: "Приватная игра с друзьями онлайн",
    tournamentMode: "🏆 Турнирный режим",
    tournamentModeDesc: "Турнир на выбывание на 4 или 8 игроков",
    backToMenu: "Главное меню",
    findOpponent: "Найти противника",
    tournamentCenter: "🏆 Турнирный центр",
    copyId: "Копировать ID",
    leaveTournament: "Покинуть",
    create4Tournament: "Создать турнир на 4 игрока",
    create8Tournament: "Создать турнир на 8 игроков", 
    find4Tournament: "🔍 Найти турнир на 4 игрока",
    find8Tournament: "🔍 Найти турнир на 8 игроков",
    tournamentIdPlaceholder: "Введите ID турнира",
    joinTournament: "Присоединиться",
    participants: "Участники",
    selectFriendTitle: "Выберите друга",
    noOnlineFriends: "Нет друзей онлайн",
    noOnlineFriendsDesc: "Сейчас никто из ваших друзей не в сети",
    inviteFriend: "Отправить приглашение",
    inviteSent: "Приглашение отправлено",
    waitingResponse: "Ожидание ответа...",
    cancel: "Отмена",
    close: "Закрыть"
  });

  if (!window.currentLanguage) {
    window.currentLanguage = "tr";
  }

  const app = document.querySelector<HTMLDivElement>('#app')!;

  app.innerHTML = `
    <div class="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 relative overflow-hidden pt-24">
      <div class="absolute top-20 left-10 text-3xl opacity-20 animate-pulse">🏓</div>
      <div class="absolute bottom-20 right-10 text-2xl opacity-15 animate-bounce" style="animation-delay: 1s;">🎮</div>
      <div class="absolute top-1/2 left-5 text-xl opacity-10 animate-pulse" style="animation-delay: 2s;">⚡</div>
      <div class="absolute top-1/3 right-8 text-lg opacity-15 animate-bounce" style="animation-delay: 0.5s;">🎯</div>
      
      <!-- WebSocket debug kutucuğu kaldırıldı -->

      <div class="container mx-auto px-4 py-8">          
        <div class="max-w-6xl mx-auto">

        <!-- Local Mode Score Display (initially hidden) -->
        <div class="text-center mb-8 hidden" id="localScoreSection">
          <div class="bg-gray-800/90 backdrop-blur-sm rounded-2xl p-8 border border-gray-700 shadow-2xl">
            <div class="flex justify-center items-center space-x-16">
              <div class="text-center">
                <div class="text-7xl font-bold text-red-400 mb-3 drop-shadow-lg" id="player1Score">0</div>
                <div class="text-2xl font-semibold text-red-300 mb-2" data-lang="player1">Oyuncu 1</div>
                <div class="text-sm text-gray-400 bg-gray-700/50 px-3 py-1 rounded-full" data-lang="wsKeysControl">W/S tuşları</div>
              </div>
              <div class="text-5xl opacity-50 font-bold text-white">VS</div>
              <div class="text-center">
                <div class="text-7xl font-bold text-blue-400 mb-3 drop-shadow-lg" id="player2Score">0</div>
                <div class="text-2xl font-semibold text-blue-300 mb-2" data-lang="player2">Oyuncu 2</div>
                <div class="text-sm text-gray-400 bg-gray-700/50 px-3 py-1 rounded-full" data-lang="arrowKeysControl">↑/↓ tuşları</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Game Invite Code Section (only visible in menu) -->
        <div class="text-center mb-8" id="gameInviteSection">
          <div class="bg-gray-800/90 backdrop-blur-sm rounded-2xl p-6 border border-gray-700 shadow-2xl">
            <div class="bg-gray-700/50 rounded-xl p-4 border border-gray-600">
              <h3 class="text-lg font-semibold text-white mb-3" data-lang="gameInviteCode">🎯 Oyun Davet Kodu</h3>
              <div class="flex space-x-2">
                <input 
                  type="text" 
                  id="gameInviteCodeInput" 
                  placeholder="Davet kodunu girin..." 
                  class="flex-1 px-4 py-2 bg-gray-600 border border-gray-500 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  data-placeholder-lang="enterInviteCode"
                >
                <button 
                  id="joinWithCodeBtn" 
                  class="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 px-6 py-2 rounded-lg font-bold text-white transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
                  data-lang="joinWithCode"
                >
                  Katıl
                </button>
              </div>
              <p class="text-gray-400 text-xs mt-2" data-lang="inviteCodeDesc">Arkadaşınla oynamak için davet kodunu girin</p>
            </div>
          </div>
        </div>

        <!-- Game Controls (initially hidden) -->
        <div class="flex justify-center space-x-6 mb-8 hidden" id="gameControls">
          <button id="startBtn" class="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 px-10 py-4 rounded-2xl font-bold text-lg transition-all duration-300 transform hover:scale-105 shadow-xl hover:shadow-2xl text-white" data-lang="startGame">
            🚀 Oyuna Başla
          </button>
          <button id="pauseBtn" class="bg-gradient-to-r from-yellow-600 to-yellow-700 hover:from-yellow-700 hover:to-yellow-800 px-10 py-4 rounded-2xl font-bold text-lg transition-all duration-300 transform hover:scale-105 shadow-xl hover:shadow-2xl text-white" data-lang="pauseGame">
            ⏸️ Duraklat
          </button>
          <button id="resetBtn" class="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 px-10 py-4 rounded-2xl font-bold text-lg transition-all duration-300 transform hover:scale-105 shadow-xl hover:shadow-2xl text-white" data-lang="resetGame">
            🔄 Yeniden Başlat
          </button>
        </div>
        
        <!-- Online Mode Score Display (initially hidden) -->
        <div class="text-center mb-8 hidden" id="onlineScoreSection">
          <div class="bg-gray-800/90 backdrop-blur-sm rounded-2xl p-8 border border-gray-700 shadow-2xl">
            <div class="flex justify-center items-center space-x-16">
              <div class="text-center">
                <div class="text-7xl font-bold text-red-400 mb-3 drop-shadow-lg" id="onlinePlayer1Score">0</div>
                <div class="text-2xl font-semibold text-red-300" id="onlinePlayer1Name">Oyuncu 1</div>
              </div>
              <div class="text-5xl opacity-50 font-bold text-white">VS</div>
              <div class="text-center">
                <div class="text-7xl font-bold text-blue-400 mb-3 drop-shadow-lg" id="onlinePlayer2Score">0</div>
                <div class="text-2xl font-semibold text-blue-300" id="onlinePlayer2Name">Oyuncu 2</div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- Game Table -->
        <div class="bg-gray-800/90 backdrop-blur-sm rounded-3xl p-8 mb-8 border border-gray-700 shadow-2xl hover:border-gray-600 transition-all duration-300 relative">
          <div class="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-6 border-2 border-green-500 shadow-inner">
            <div class="bg-transparent rounded-xl overflow-hidden">
              <canvas id="gameCanvas" width="800" height="400" class="mx-auto block w-full h-auto rounded-xl"></canvas>
            </div>
          </div>
          
          <!-- Mobile Control Buttons -->
          <div id="mobileControls" class="md:hidden absolute inset-0 pointer-events-none">
            <div class="absolute left-2 top-1/2 transform -translate-y-1/2 flex flex-col space-y-5">
              <button id="mobileUpLeft" class="mobile-btn mobile-btn-up pointer-events-auto bg-red-500 hover:bg-red-600 text-white rounded-full w-10 h-10 flex items-center justify-center text-lg transition-colors">↑</button>
              <button id="mobileDownLeft" class="mobile-btn mobile-btn-down pointer-events-auto bg-red-500 hover:bg-red-600 text-white rounded-full w-10 h-10 flex items-center justify-center text-lg transition-colors">↓</button>
            </div>
            
            <div class="absolute right-2 top-1/2 transform -translate-y-1/2 flex flex-col space-y-5">
              <button id="mobileUpRight" class="mobile-btn mobile-btn-up pointer-events-auto bg-blue-500 hover:bg-blue-600 text-white rounded-full w-10 h-10 flex items-center justify-center text-lg transition-colors">↑</button>
              <button id="mobileDownRight" class="mobile-btn mobile-btn-down pointer-events-auto bg-blue-500 hover:bg-blue-600 text-white rounded-full w-10 h-10 flex items-center justify-center text-lg transition-colors">↓</button>
            </div>
          </div>
        </div>
        
      </div>
    </div>
  `;

  const backBtn = document.getElementById('backToDashboard');
  if (backBtn) {
    backBtn.addEventListener('click', () => {
      if (window.__gameClient) {
        console.log("Cleaning up game client before navigation...");
        try {
          window.__gameClient.destroy();
        } catch (e) {
          console.warn("Error cleaning up game client:", e);
        }
        window.__gameClient = undefined;
      }
      navigateTo('/');
    });
  }

  const joinWithCodeBtn = document.getElementById('joinWithCodeBtn');
  const gameInviteCodeInput = document.getElementById('gameInviteCodeInput') as HTMLInputElement;

  if (joinWithCodeBtn && gameInviteCodeInput) {
    joinWithCodeBtn.addEventListener('click', () => {
      const inviteCode = gameInviteCodeInput.value.trim();
      if (!inviteCode) {
        // REMOVED: alert replaced with console.log
        console.warn('Lütfen bir oyun kodu girin!');
        return;
      }
      
      console.log(`Attempting to join game with code: ${inviteCode}`);
      
      // Clear the canvas and show loading message
      const gameCanvas = document.getElementById('gameCanvas') as HTMLCanvasElement;
      if (gameCanvas) {
        const ctx = gameCanvas.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#1f2937';
          ctx.fillRect(0, 0, gameCanvas.width, gameCanvas.height);
          ctx.fillStyle = '#ffffff';
          ctx.font = '24px Arial';
          ctx.textAlign = 'center';
          ctx.fillText('Oyuna katılıyor...', gameCanvas.width / 2, gameCanvas.height / 2);
          ctx.fillText(`Kod: ${inviteCode}`, gameCanvas.width / 2, gameCanvas.height / 2 + 40);
        }
      }
      
      // Join game with the provided code
      if (window.__gameClient) {
        window.__gameClient.joinGameWithCode(inviteCode);
        
        // Clear input field
        gameInviteCodeInput.value = '';
      } else {
        console.error('Game client not initialized');
        // REMOVED: alert - just log error
      }
    });
    
    // NEW: Allow Enter key to submit code
    gameInviteCodeInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        joinWithCodeBtn.click();
      }
    });
  }

  const closeModalBtn = document.getElementById('closeModalBtn');
  if (closeModalBtn) {
    closeModalBtn.addEventListener('click', () => {
      const modal = document.getElementById('friendSelectModal');
      if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
      }
    });
  }

  const modal = document.getElementById('friendSelectModal');
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
      }
    });
  }

  async function loadFriendsForGame() {
    const friendList = document.getElementById('friendList');
    const lang = window.languages?.[window.currentLanguage!] || {};
    
    if (!friendList) return;
    
    try {
      console.log('Game: getFriends called');
      const result = await chatAPI.getFriends();
      console.log('Game: getFriends result:', result);
      
      if (!result.success) {
        throw new Error(result.error || 'Failed to load friends');
      }
      
      const friends = result.data || [];
      const onlineFriends = friends.filter((friend: any) => friend.status === 'online');
      
      if (onlineFriends.length === 0) {
        friendList.innerHTML = `
          <div class="text-center py-8">
            <div class="text-6xl mb-4">😴</div>
            <p class="text-gray-300 font-semibold text-lg">${lang.noOnlineFriends || 'Online arkadaş yok'}</p>
            <p class="text-sm text-gray-400 mt-2">${lang.noOnlineFriendsDesc || 'Şu anda online olan arkadaşınız bulunmuyor'}</p>
          </div>
        `;
        
        const inviteBtn = document.getElementById('sendInviteBtn') as HTMLButtonElement;
        if (inviteBtn) inviteBtn.disabled = true;
      } else {
        friendList.innerHTML = onlineFriends.map((friend: any) => `
          <div class="flex items-center p-4 bg-gray-700/50 rounded-xl hover:bg-gray-600/50 transition-all duration-200 border border-gray-600 hover:border-gray-500">
            <input type="radio" name="friend" value="${friend.id}" id="friend-${friend.id}" class="mr-4 w-4 h-4 text-green-600 bg-gray-700 border-gray-600 focus:ring-green-500">
            <label for="friend-${friend.id}" class="flex items-center space-x-4 cursor-pointer flex-1">
              <div class="relative">
                <div class="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg">
                  ${friend.avatar_url ? 
                    `<img src="${friend.avatar_url}" class="w-12 h-12 rounded-full object-cover">` : 
                    friend.username.charAt(0).toUpperCase()
                  }
                </div>
                <div class="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-gray-800"></div>
              </div>
              <div>
                <div class="font-semibold text-white text-lg">${friend.username}</div>
                <div class="text-sm text-green-400 font-medium">🟢 ${lang.online || 'Online'}</div>
              </div>
            </label>
          </div>
        `).join('');
        
        const inviteBtn = document.getElementById('sendInviteBtn') as HTMLButtonElement;
        if (inviteBtn) inviteBtn.disabled = false;
      }
    } catch (error) {
      console.error('Error loading friends:', error);
      friendList.innerHTML = `
        <div class="text-center py-8">
          <div class="text-6xl mb-4">❌</div>
          <p class="text-gray-300 font-semibold text-lg">Arkadaş listesi yüklenemedi</p>
          <p class="text-sm text-gray-400 mt-2">Lütfen daha sonra tekrar deneyin</p>
        </div>
      `;
    }
  }

  (window as any).loadFriendsForGame = loadFriendsForGame;

  function updateLanguageDisplay() {
    if (!window.languages || !window.currentLanguage) return;
    
    const lang = window.languages[window.currentLanguage];
    document.title = lang.title || "Transcendence - Game";

    document.querySelectorAll("[data-lang]").forEach((el) => {
      const key = el.getAttribute("data-lang")!;
      if (lang[key]) el.textContent = lang[key];
    });
  }

  (window as any).updateGameLanguageDisplay = updateLanguageDisplay;

  window.updateDebugInfo = function (info: any) {
    Object.keys(info).forEach(key => {
      const element = document.getElementById(key);
      if (element) element.textContent = info[key];
    });
  };

  const finalToken = Token.getToken();
  if (finalToken) {
    window.__authToken = finalToken;
  }

  try {
    const canvas = document.getElementById('gameCanvas');
    if (!canvas) {
      console.error('gameCanvas not found');
    }
    const gameClient = new PongGameClient({ token: window.__authToken });
    window.__gameClient = gameClient;

    if (autoMode === 'friend') {
      console.log('Auto-starting friend game mode from URL parameter');
      window.history.replaceState({}, document.title, '/game');
      setTimeout(() => {
        if (window.__gameClient) {
          window.__gameClient.startOnlineMode();
        }
      }, 1000);
    }
  } catch (e) {
    console.error('PongGameClient init error:', e);
  }

  updateLanguageDisplay();
}