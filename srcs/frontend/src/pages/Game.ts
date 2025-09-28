import { navigateTo } from "../router";
import '../styles/Game.css';
import PongGameClient from "../game/gameClient";
import tokenClass from "../utils/token";
import '../utils/gameInviteHandlers.js'; // NEW: Import game invite handlers
import { chatAPI } from "../utils/chatApi";

declare global {
  interface Window {
    updateDebugInfo?: (info: any) => void;
    __authToken?: string; // add global token for game clients
    __gameClient?: PongGameClient; // NEW: track global game client
  }
}

export async function GamePage() {
  const Token = new tokenClass();
  // Token kontrolü
  const token = Token.getToken();
  if (!token) {
    const result = await Token.refreshToken();
    if (!result.success) {
      window.location.href = '/login';
      return;
    }
  }

  // NEW: Check for URL parameters to auto-start specific mode
  const urlParams = new URLSearchParams(window.location.search);
  const autoMode = urlParams.get('mode');

  // NEW: Clean up any existing game client before creating new one
  if (window.__gameClient) {
    console.log("Cleaning up existing game client...");
    try {
      window.__gameClient.destroy();
    } catch (e) {
      console.warn("Error cleaning up game client:", e);
    }
    window.__gameClient = undefined;
  }
  // Game sayfası için dil desteği
  if (!window.languages) {
    window.languages = {
      tr: {},
      en: {},
      ru: {}
    };
  }

  // Game sayfası çevirileri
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
    playWithFriend: "👥 Arkadaşınla Oyna", // NEW
    playWithFriendDesc: "Online arkadaşlarınla özel oyun", // NEW
    tournamentMode: "🏆 Turnuva Modu", 
    tournamentModeDesc: "4 veya 8 kişilik tek eleme turnuva",
    backToMenu: "Ana Menü",
    findOpponent: "Rakip Ara",
    // Tournament center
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
    // NEW: Friend game modal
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
    // Game mode selection
    gameModeSelection: "🎮 Select Game Mode",
    localGameMode: "🏠 Local Game (2 Players)",
    localGameDesc: "Play with your friend on same computer",
    onlineGameMode: "🌐 Online Game",
    onlineGameDesc: "Play with random opponent online",
    playWithFriend: "👥 Play with Friend", // NEW
    playWithFriendDesc: "Private game with online friends", // NEW
    tournamentMode: "🏆 Tournament Mode",
    tournamentModeDesc: "4 or 8 player single elimination tournament",
    backToMenu: "Main Menu",
    findOpponent: "Find Opponent",
    // Tournament center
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
    // NEW: Friend game modal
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
    // Game mode selection
    gameModeSelection: "🎮 Выберите игровой режим",
    localGameMode: "🏠 Локальная игра (2 игрока)",
    localGameDesc: "Играйте с другом на одном компьютере",
    onlineGameMode: "🌐 Онлайн игра",
    onlineGameDesc: "Играйте с случайным противником онлайн",
    playWithFriend: "👥 Играть с другом", // NEW
    playWithFriendDesc: "Приватная игра с друзьями онлайн", // NEW
    tournamentMode: "🏆 Турнирный режим",
    tournamentModeDesc: "Турнир на выбывание на 4 или 8 игроков",
    backToMenu: "Главное меню",
    findOpponent: "Найти противника",
    // Tournament center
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
    // NEW: Friend game modal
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
    <!-- Debug Info -->
    <div class="debug-info" id="debugInfo">
      <div>WebSocket Status: <span id="wsStatus">Disconnected</span></div>
      <div>Connection ID: <span id="connectionId">None</span></div>
      <div>Game ID: <span id="gameId">None</span></div>
      <div>Player ID: <span id="playerId">None</span></div>
    </div>

    <div class="container mx-auto px-4 pt-20">          
      <div class="max-w-6xl mx-auto">
        

        <!-- Local Mode Score Display -->
        <div class="text-center mb-8" id="localScoreSection">
          <div class="flex justify-center items-center space-x-12">
            <div class="text-center">
              <div class="text-6xl font-bold text-red-400 mb-2 drop-shadow-lg" id="player1Score">0</div>
              <div class="text-xl font-semibold text-red-300" data-lang="player1">Oyuncu 1</div>
              <div class="text-sm opacity-75" data-lang="wsKeysControl">W/S tuşları</div>
            </div>
            <div class="text-4xl opacity-50 font-bold">VS</div>
            <div class="text-center">
              <div class="text-6xl font-bold text-blue-400 mb-2 drop-shadow-lg" id="player2Score">0</div>
              <div class="text-xl font-semibold text-blue-300" data-lang="player2">Oyuncu 2</div>
              <div class="text-sm opacity-75" data-lang="arrowKeysControl">↑/↓ tuşları</div>
            </div>
          </div>
        </div>
        
        <!-- Game Controls -->
        <div class="flex justify-center space-x-4 mb-8">
          <button id="startBtn" class="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 px-8 py-3 rounded-xl font-semibold text-lg transition-all duration-200 transform hover:scale-105 shadow-lg" data-lang="startGame">
            🚀 Oyuna Başla
          </button>
          <button id="pauseBtn" class="bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 px-8 py-3 rounded-xl font-semibold text-lg transition-all duration-200 transform hover:scale-105 shadow-lg" data-lang="pauseGame">
            ⏸️ Duraklat
          </button>
          <button id="resetBtn" class="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 px-8 py-3 rounded-xl font-semibold text-lg transition-all duration-200 transform hover:scale-105 shadow-lg" data-lang="resetGame">
            🔄 Yeniden Başlat
          </button>
        </div>
        
        <!-- Online Mode Score Display (initially hidden) -->
        <div class="text-center mb-8" id="onlineScoreSection" style="display: none;">
          <div class="flex justify-center items-center space-x-12">
            <div class="text-center">
              <div class="text-6xl font-bold text-red-400 mb-2 drop-shadow-lg" id="onlinePlayer1Score">0</div>
              <div class="text-xl font-semibold text-red-300" id="onlinePlayer1Name">Oyuncu 1</div>
            </div>
            <div class="text-4xl opacity-50 font-bold">VS</div>
            <div class="text-center">
              <div class="text-6xl font-bold text-blue-400 mb-2 drop-shadow-lg" id="onlinePlayer2Score">0</div>
              <div class="text-xl font-semibold text-blue-300" id="onlinePlayer2Name">Oyuncu 2</div>
            </div>
          </div>
        </div>
        
        <!-- Game Table -->
        <div class="game-card rounded-2xl p-8 mb-6">
          <div class="table-container rounded-2xl p-4 relative">
            <!-- Game Canvas Wrapper -->
            <div class="canvas-wrapper">
              <canvas id="gameCanvas" width="800" height="400" class="mx-auto"></canvas>
            </div>
            
            <!-- Mobile Control Buttons (Hidden on desktop) -->
            <div id="mobileControls" class="mobile-controls">
              <!-- Left Player Controls (Player 1) -->
              <div id="mobileControlLeft" class="mobile-control-left">
                <button id="mobileUpLeft" class="mobile-btn mobile-btn-up">↑</button>
                <button id="mobileDownLeft" class="mobile-btn mobile-btn-down">↓</button>
              </div>
              
              <!-- Right Player Controls (Player 2) -->
              <div id="mobileControlRight" class="mobile-control-right">
                <button id="mobileUpRight" class="mobile-btn mobile-btn-up">↑</button>
                <button id="mobileDownRight" class="mobile-btn mobile-btn-down">↓</button>
              </div>
            </div>
          </div>
        </div>
        
        <!-- Arkadaş Seçim Modali -->
        <div id="friendSelectModal" class="fixed inset-0 z-50 flex items-center justify-center hidden">
          <div class="modal-overlay absolute inset-0 bg-black opacity-50"></div>
          <div class="modal-container bg-white rounded-lg shadow-lg z-10 overflow-auto max-h-full">
            <!-- Modal Başlık -->
            <div class="modal-header px-6 py-4 border-b">
              <h2 class="text-2xl font-semibold" data-lang="selectFriendTitle">Arkadaş Seç</h2>
              <button id="closeModalBtn" class="text-gray-500 hover:text-gray-700">
                &times;
              </button>
            </div>
            <!-- Modal İçerik -->
            <div class="modal-content p-6">
              <p class="text-gray-600 mb-4" data-lang="noOnlineFriendsDesc">Şu anda online olan arkadaşınız bulunmuyor</p>
              
              <!-- Arkadaş Listesi -->
              <div id="friendList" class="space-y-4">
                <!-- Arkadaşlar buraya yüklenecek -->
              </div>
              
              <!-- Davet Gönder Butonu -->
              <div class="mt-4">
                <button id="sendInviteBtn" class="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 px-4 py-2 rounded-lg font-semibold text-white transition-all duration-200 transform hover:scale-105 shadow-lg" data-lang="inviteFriend">
                  Davet Gönder
                </button>
              </div>
            </div>
          </div>
        </div>
        
      </div>
    </div>
  `;

  // Event listeners
  const backBtn = document.getElementById('backToDashboard');
  if (backBtn) {
    backBtn.addEventListener('click', () => {
      // NEW: Clean up game client before navigating away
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

  // Arkadaşlarla Oyna butonuna tıklandığında
  const playWithFriendBtn = document.getElementById('playWithFriendBtn');
  if (playWithFriendBtn) {
    playWithFriendBtn.addEventListener('click', async () => {
      const modal = document.getElementById('friendSelectModal');
      if (modal) {
        // Arkadaş listesini yükle
        await loadFriendsForGame();
        modal.classList.remove('hidden');
        modal.classList.add('flex');
      }
    });
  }

  // Modali kapatma butonuna tıklandığında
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

  // Modal dışına tıklandığında kapatma
  const modal = document.getElementById('friendSelectModal');
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
      }
    });
  }

  // Davet gönder butonuna tıklandığında
  const sendInviteBtn = document.getElementById('sendInviteBtn');
  if (sendInviteBtn) {
    sendInviteBtn.addEventListener('click', async () => {
      const selectedFriendId = (document.querySelector('input[name="friend"]:checked') as HTMLInputElement)?.value;
      if (!selectedFriendId) {
        alert(window.languages?.[window.currentLanguage!]?.selectFriendFirst || "Lütfen bir arkadaş seçin");
        return;
      }
      
      // Arkadaşa oyun daveti gönder
      await sendGameInviteToFriend(parseInt(selectedFriendId));
    });
  }

  // Arkadaş listesini yükleme fonksiyonu
  async function loadFriendsForGame() {
    const friendList = document.getElementById('friendList');
    const lang = window.languages?.[window.currentLanguage!] || {};
    
    if (!friendList) return;
    
    try {
      // DÜZELTME: Chat API'sini doğru şekilde kullan
      const result = await chatAPI.getFriends();
      
      if (!result.success) {
        throw new Error(result.error || 'Failed to load friends');
      }
      
      const friends = result.data || [];
      
      // Sadece online arkadaşları filtrele
      const onlineFriends = friends.filter((friend: any) => friend.status === 'online');
      
      if (onlineFriends.length === 0) {
        friendList.innerHTML = `
          <div class="text-center py-8">
            <div class="text-4xl mb-3">😴</div>
            <p class="text-gray-600 font-medium">${lang.noOnlineFriends || 'Online arkadaş yok'}</p>
            <p class="text-sm text-gray-500 mt-1">${lang.noOnlineFriendsDesc || 'Şu anda online olan arkadaşınız bulunmuyor'}</p>
          </div>
        `;
        
        // Davet butonunu devre dışı bırak
        const inviteBtn = document.getElementById('sendInviteBtn') as HTMLButtonElement;
        if (inviteBtn) inviteBtn.disabled = true;
      } else {
        friendList.innerHTML = onlineFriends.map((friend: any) => `
          <div class="flex items-center p-3 border rounded-lg hover:bg-gray-50 transition-colors">
            <input type="radio" name="friend" value="${friend.id}" id="friend-${friend.id}" class="mr-3">
            <label for="friend-${friend.id}" class="flex items-center space-x-3 cursor-pointer flex-1">
              <div class="relative">
                <div class="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-semibold">
                  ${friend.avatar_url ? 
                    `<img src="${friend.avatar_url}" class="w-10 h-10 rounded-full object-cover">` : 
                    friend.username.charAt(0).toUpperCase()
                  }
                </div>
                <div class="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
              </div>
              <div>
                <div class="font-medium text-gray-900">${friend.username}</div>
                <div class="text-sm text-green-500">${lang.online || 'Online'}</div>
              </div>
            </label>
          </div>
        `).join('');
        
        // Davet butonunu etkinleştir
        const inviteBtn = document.getElementById('sendInviteBtn') as HTMLButtonElement;
        if (inviteBtn) inviteBtn.disabled = false;
      }
    } catch (error) {
      console.error('Error loading friends:', error);
      friendList.innerHTML = `
        <div class="text-center py-8">
          <div class="text-4xl mb-3">❌</div>
          <p class="text-gray-600 font-medium">Arkadaş listesi yüklenemedi</p>
          <p class="text-sm text-gray-500 mt-1">Lütfen daha sonra tekrar deneyin</p>
        </div>
      `;
    }
  }

  // Bu fonksiyonu global olarak erişilebilir hale getir
  (window as any).loadFriendsForGame = loadFriendsForGame;

  // Arkadaşa oyun daveti gönderme fonksiyonu
  async function sendGameInviteToFriend(friendId: number) {
    const lang = window.languages?.[window.currentLanguage!] || {};
    
    try {
      // DÜZELTME: Chat API'sini doğru şekilde kullan
      const result = await chatAPI.sendGameInvite(friendId, 'online');
      
      if (!result.success) {
        throw new Error(result.error || 'Failed to send game invite');
      }
      
      // Modal'ı kapat
      const modal = document.getElementById('friendSelectModal');
      if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
      }
      
      // Başarı mesajı göster
      showGameNotification(
        lang.inviteSent || 'Davet Gönderildi',
        lang.waitingResponse || 'Cevap bekleniyor...',
        'success'
      );
      
    } catch (error) {
      console.error('Error sending game invite:', error);
      showGameNotification(
        'Hata',
        'Oyun daveti gönderilemedi',
        'error'
      );
    }
  }

  // Bildirim gösterme fonksiyonu
  function showGameNotification(title: string, message: string, type: 'success' | 'error' | 'info' = 'info') {
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 z-50 max-w-sm w-full bg-white rounded-lg shadow-lg border-l-4 ${
      type === 'success' ? 'border-green-500' : 
      type === 'error' ? 'border-red-500' : 'border-blue-500'
    } p-4`;
    
    notification.innerHTML = `
      <div class="flex">
        <div class="flex-shrink-0">
          ${type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️'}
        </div>
        <div class="ml-3">
          <p class="text-sm font-medium text-gray-900">${title}</p>
          <p class="text-sm text-gray-500 mt-1">${message}</p>
        </div>
        <div class="ml-auto pl-3">
          <button onclick="this.parentElement.parentElement.parentElement.remove()" class="text-gray-400 hover:text-gray-600">
            <span class="sr-only">Kapat</span>
            ×
          </button>
        </div>
      </div>
    `;
    
    document.body.appendChild(notification);
    
    // 5 saniye sonra otomatik kaldır
    setTimeout(() => {
      if (notification.parentNode) {
        notification.remove();
      }
    }, 5000);
  }

  // Dil güncelleme fonksiyonu
  function updateLanguageDisplay() {
    if (!window.languages || !window.currentLanguage) return;
    
    const lang = window.languages[window.currentLanguage];
    document.title = lang.title || "Transcendence - Game";

    // data-lang attribute'lu elementleri güncelle
    document.querySelectorAll("[data-lang]").forEach((el) => {
      const key = el.getAttribute("data-lang")!;
      if (lang[key]) el.textContent = lang[key];
    });
  }

  // Register this function globally for navbar to call
  (window as any).updateGameLanguageDisplay = updateLanguageDisplay;

  // Debug info güncelleme fonksiyonları
  window.updateDebugInfo = function (info: any) {
    Object.keys(info).forEach(key => {
      const element = document.getElementById(key);
      if (element) element.textContent = info[key];
    });
  };

  // After ensuring/refreshing token, set a global and keep a local reference
  const finalToken = Token.getToken();
  if (finalToken) {
    window.__authToken = finalToken;
  }

  // Instantiate TS client directly
  try {
    // Ensure canvas exists before instantiation
    const canvas = document.getElementById('gameCanvas');
    if (!canvas) {
      console.error('gameCanvas not found');
    }
    const gameClient = new PongGameClient({ token: window.__authToken });
    window.__gameClient = gameClient;

    // NEW: Auto-start mode based on URL parameter
    if (autoMode === 'friend') {
      console.log('Auto-starting friend game mode from URL parameter');
      // Remove the parameter from URL
      window.history.replaceState({}, document.title, '/game');
      // Start online mode directly (friend games use online mode)
      setTimeout(() => {
        if (window.__gameClient) {
          window.__gameClient.startOnlineMode();
        }
      }, 1000);
    }
  } catch (e) {
    console.error('PongGameClient init error:', e);
  }

  // Dil güncelleme fonksiyonunu çalıştır
  updateLanguageDisplay();

  // NEW: Show friend invite button function for online mode
  function showPlayWithFriendButton() {
    // Remove existing button if any
    const existingBtn = document.getElementById('playWithFriendBtn');
    if (existingBtn) existingBtn.remove();

    const lang = window.languages?.[window.currentLanguage!] || {};
    const playWithFriendBtn = document.createElement('button');
    playWithFriendBtn.id = 'playWithFriendBtn';
    playWithFriendBtn.className = 'bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 px-8 py-3 rounded-xl font-semibold text-lg transition-all duration-200 transform hover:scale-105 shadow-lg';
    playWithFriendBtn.setAttribute('data-lang', 'playWithFriend');
    playWithFriendBtn.textContent = lang.playWithFriend || '👥 Arkadaşınla Oyna';
    
    playWithFriendBtn.addEventListener('click', async () => {
      const modal = document.getElementById('friendSelectModal');
      if (modal) {
        // Arkadaş listesini yükle
        await loadFriendsForGame();
        modal.classList.remove('hidden');
        modal.classList.add('flex');
      }
    });

    // Insert before the online score section (alongside the multiplayerBtn)
    const onlineScoreSection = document.getElementById('onlineScoreSection');
    if (onlineScoreSection && onlineScoreSection.parentElement) {
      onlineScoreSection.parentElement.insertBefore(playWithFriendBtn, onlineScoreSection);
      // Style the button to be centered and have proper spacing
      (playWithFriendBtn as HTMLElement).style.display = 'block';
      (playWithFriendBtn as HTMLElement).style.margin = '0 auto 1.5rem auto';
      (playWithFriendBtn as HTMLElement).style.textAlign = 'center';
    }
  }

  // Call this function to show the button when entering online mode
  if (window.__gameClient && window.__gameClient.isOnlineMode()) {
    showPlayWithFriendButton();
  }
}

