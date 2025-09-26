import { navigateTo } from "../router";
import '../styles/Game.css';
import PongGameClient from "../game/gameClient";
import tokenClass from "../utils/token";

declare global {
  interface Window {
    updateDebugInfo?: (info: any) => void;
    __authToken?: string; // add global token for game clients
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

    <!-- Header
    <div class="relative top-0 left-0 right-0 p-4 z-10">
      <div class="flex justify-between items-center max-w-6xl mx-auto">
        <div class="flex items-center space-x-2">
          <span class="text-2xl">🏓</span>
          <h1 class="text-2xl font-bold">Transcendence</h1>
          <span class="text-sm opacity-75">Modern Pong Experience</span>
        </div>
        <div class="text-right">
          <div class="text-sm opacity-75">Hoş geldin, Kullanıcı!</div>
          <button id="backToDashboard" class="bg-blue-500 hover:bg-blue-600 px-4 py-1 rounded text-sm mt-1 transition-colors">← Dashboard'a Dön</button>
        </div>
      </div>
    </div>  -->

    <div class="container mx-auto px-4 pt-20">          
      <div class="max-w-6xl mx-auto">
        <!-- Game Title -->
        <div class="text-center mb-8">
          <h2 class="text-5xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent" data-lang="classicPong">
            🎮 Klasik Pong
          </h2>
          <p class="text-xl opacity-80" data-lang="gameDescription">Nostaljik pinpon oyununu oyna</p>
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
        
        <!-- Score Display -->
        <div class="text-center mb-8">
          <div class="flex justify-center items-center space-x-12">
            <div class="text-center">
              <div class="text-6xl font-bold text-blue-400 mb-2 drop-shadow-lg" id="player1Score">0</div>
              <div class="text-xl font-semibold text-blue-300" data-lang="player1">Oyuncu 1</div>
              <div class="text-sm opacity-75" data-lang="wsKeysControl">W/S tuşları</div>
            </div>
            <div class="text-4xl opacity-50 font-bold">VS</div>
            <div class="text-center">
              <div class="text-6xl font-bold text-red-400 mb-2 drop-shadow-lg" id="player2Score">0</div>
              <div class="text-xl font-semibold text-red-300" data-lang="player2">Oyuncu 2</div>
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
        
        <!-- Game Info -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <!-- Controls Info -->
          <div class="game-card rounded-xl p-6">
            <h3 class="text-2xl font-bold mb-4 text-center text-blue-300" data-lang="controlsTitle">🎮 Kontroller</h3>
            <div class="space-y-3">
              <div class="flex justify-between items-center">
                <span class="font-semibold text-blue-400" data-lang="player1">Oyuncu 1:</span>
                <div class="flex space-x-2">
                  <kbd class="bg-blue-800 border border-blue-600 px-3 py-1 rounded shadow-inner text-blue-200">W</kbd>
                  <kbd class="bg-blue-800 border border-blue-600 px-3 py-1 rounded shadow-inner text-blue-200">S</kbd>
                </div>
              </div>
              <div class="flex justify-between items-center">
                <span class="font-semibold text-red-400" data-lang="player2">Oyuncu 2:</span>
                <div class="flex space-x-2">
                  <kbd class="bg-red-800 border border-red-600 px-3 py-1 rounded shadow-inner text-red-200">↑</kbd>
                  <kbd class="bg-red-800 border border-red-600 px-3 py-1 rounded shadow-inner text-red-200">↓</kbd>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Game Rules -->
          <div class="game-card rounded-xl p-6">
            <h3 class="text-2xl font-bold mb-4 text-center text-green-300" data-lang="rulesTitle">📋 Kurallar</h3>
            <ul class="space-y-2 text-sm">
              <li class="flex items-center"><span class="mr-2 text-yellow-400">🎯</span> <span data-lang="rule1">İlk 5 puana ulaşan kazanır</span></li>
              <li class="flex items-center"><span class="mr-2 text-blue-400">⚡</span> <span data-lang="rule2">Paddle ile topun hızını kontrol et</span></li>
              <li class="flex items-center"><span class="mr-2 text-purple-400">🏓</span> <span data-lang="rule3">Paddle'ın farklı yerlerine çarpma açısını değiştirir</span></li>
              <li class="flex items-center"><span class="mr-2 text-green-400">⏱️</span> <span data-lang="rule4">Gerçek zamanlı physics engine</span></li>
            </ul>

          </div>
        </div>
      </div>
    </div>
  `;

  // Event listeners
  const backBtn = document.getElementById('backToDashboard');
  if (backBtn) {
    backBtn.addEventListener('click', () => {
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
  window.updateDebugInfo = function(info: any) {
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
    new PongGameClient({ token: window.__authToken });
  } catch (e) {
    console.error('PongGameClient init error:', e);
  }

  // Dil güncelleme fonksiyonunu çalıştır
  updateLanguageDisplay();
}
