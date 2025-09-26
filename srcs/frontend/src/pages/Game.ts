import { navigateTo } from "../router";
import '../styles/Game.css';
import PongGameClient from "../game/gameClient";
import tokenClass from "../utils/token";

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

  // NEW: Clean up any existing game client before creating new one
  if (window.__gameClient) {
    console.log("Cleaning up existing game client...");
    try {
      window.__gameClient.destroy(); // We'll add this method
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
    // Game mode selection
    gameModeSelection: "🎮 Oyun Modu Seçin",
    localGameMode: "🏠 Yerel Oyun (2 Kişi)",
    localGameDesc: "Aynı bilgisayarda arkadaşınla oyna",
    onlineGameMode: "🌐 Online Oyun",
    onlineGameDesc: "İnternette rastgele rakiple oyna",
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
    participants: "Katılımcılar"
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
    participants: "Participants"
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
    participants: "Участники"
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
    window.__gameClient = gameClient; // NEW: Store global reference
  } catch (e) {
    console.error('PongGameClient init error:', e);
  }

  // Dil güncelleme fonksiyonunu çalıştır
  updateLanguageDisplay();
}

