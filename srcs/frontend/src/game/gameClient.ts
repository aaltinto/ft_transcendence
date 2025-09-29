interface Player {
  id: string;
  username?: string; // NEW: Add username field
  paddle: {
    x: number;
    y: number;
    width: number;
    height: number;
    speed: number;
  };
  score: number;
}

interface Ball {
  x: number;
  y: number;
  velocityX: number;
  velocityY: number;
  radius: number;
  speed: number;
}

interface GameState {
  players: Player[];
  ball: Ball;
  isRunning: boolean;
  winner?: string;
  countdown?: number; // NEW: Add countdown for game start
}

export default class PongGameClient {

  // Add the missing method to initialize local game state
  private initializeLocalGame() {
    // Set up a default local game state with two players and a ball
    this.gameState = {
      players: [
        {
          id: "player1",
          username: "Oyuncu 1",
          paddle: {
            x: 30,
            y: 160,
            width: 18,
            height: 80,
            speed: 8,
          },
          score: 0,
        },
        {
          id: "player2",
          username: "Oyuncu 2",
          paddle: {
            x: 752,
            y: 160,
            width: 18,
            height: 80,
            speed: 8,
          },
          score: 0,
        },
      ],
      ball: {
        x: 400,
        y: 200,
        velocityX: Math.random() > 0.5 ? 5 : -5,
        velocityY: (Math.random() - 0.5) * 6,
        radius: 13,
        speed: 7,
      },
      isRunning: false,
      winner: undefined,
      countdown: undefined,
    };
    this.ballTrail = [];
    this.gameEnded = false;
    this.render();
    this.updateScore();
  }
  private ws: WebSocket | null;
  private connectionId: string | null;
  private gameId: string | null;
  private playerId: string | null;
  private isMultiplayer: boolean;
  private gameState: GameState | null;
  private canvas: HTMLCanvasElement | null;
  private ctx: CanvasRenderingContext2D | null;
  private paddleSpeed: number;
  private keys: { [key: string]: boolean };
  private inputState: { [key: string]: boolean } = {};
  private gameMode: "menu" | "local" | "online" = "menu"; // Yeni: oyun modu

  private magicParticles: {
    x: number;
    y: number;
    vx: number;
    vy: number;
    life: number;
    maxLife: number;
    color: string;
  }[] = [];
  private lightningBolts: {
    startX: number;
    startY: number;
    endX: number;
    endY: number;
    branches: { x: number; y: number; intensity: number }[];
    life: number;
    intensity: number;
  }[] = [];
  private ballTrail: {
    x: number;
    y: number;
    time: number;
    intensity: number;
  }[];
  private sparkles: {
    x: number;
    y: number;
    vx: number;
    vy: number;
    life: number;
    color: string;
    size: number;
  }[] = [];
  private time = 0;

  private multiplayerEffectLoop: NodeJS.Timeout | null;
  private inputLoop: NodeJS.Timeout | null;
  private gameLoop: NodeJS.Timeout | null;
  private authToken?: string; // NEW: hold provided token
  private gameEnded: boolean = false;              // NEW: prevent double result
  private myPlayerIdAtMatch: string | null = null; // NEW: snapshot my id for this match
  private tournamentId: string | null = null;         // NEW: current tournament id
  private tournamentBracket: any | null = null;       // NEW: bracket state for rendering
  private wsConnecting: boolean = false;            // NEW: track connecting state
  private pendingMessages: { type: string; data: any }[] = []; // NEW: buffer outgoing
  private isDestroyed: boolean = false; // NEW: track if client is destroyed
  private prevGameState: GameState | null = null; // NEW: Track previous state for score change detection
  private waitingForOpponent: boolean = false; // NEW: Track waiting for opponent in online mode

  constructor(options?: { token?: string }) {
    this.ws = null;
    this.connectionId = null;
    this.gameId = null;
    this.playerId = null;
    this.isMultiplayer = false;
    this.gameState = null;
    this.canvas = document.getElementById(
      "gameCanvas"
    ) as HTMLCanvasElement | null;
    if (this.canvas) {
      this.ctx = this.canvas.getContext("2d");
    } else {
      this.ctx = null;
      throw "Error while getting canvas. Quitting";
    }
    this.keys = {};
    this.paddleSpeed = 8;
    this.multiplayerEffectLoop = null;
    this.inputLoop = null;
    this.gameLoop = null;
    this.ballTrail = [];
    this.gameMode = "menu";
    this.authToken = options?.token; // NEW: save provided token

    this.generateMagicParticles();
    this.initializeControls();
    this.showModeSelection(); // WebSocket bağlantısı yerine mod seçimi göster
  }

  // Add this method to hide game invite section
  private hideGameInviteSection() {
    const inviteSection = document.getElementById('gameInviteSection');
    if (inviteSection) {
      inviteSection.style.display = 'none';
    }
  }

  // Add this method to show game invite section
  private showGameInviteSection() {
    const inviteSection = document.getElementById('gameInviteSection');
    if (inviteSection) {
      inviteSection.style.display = 'block';
    }
  }

  showModeSelection() {
    // Canvas'ı temizle ve gizle
    if (this.canvas) {
      const ctx = this.canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      }
      this.canvas.style.display = "none";
    }
    this.hideGameControls();
    this.hideScoreDisplay();
    this.hideMobileControls(); // NEW: Hide mobile controls in menu
    this.showGameInviteSection(); // Show invite section in menu

    // Mod seçim ekranını oluştur
    this.createModeSelectionScreen();
  }

  createModeSelectionScreen() {
    // Varsa eski mod seçim ekranını kaldır
    const existingModeScreen = document.getElementById("modeSelectionScreen");
    if (existingModeScreen) {
      existingModeScreen.remove();
    }

    const modeScreen = document.createElement("div");
    modeScreen.id = "modeSelectionScreen";
    modeScreen.className = "text-center mb-8";
    const lang = window.languages?.[window.currentLanguage!] || {};
    
    modeScreen.innerHTML = `
      <div class="game-card rounded-2xl p-8 max-w-md mx-auto">
        <h3 class="text-3xl font-bold mb-6 text-center text-purple-300">${lang.gameModeSelection || "🎮 Oyun Modu Seçin"}</h3>
        <div class="space-y-4">
          <button id="localModeBtn" class="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 px-8 py-4 rounded-xl font-semibold text-lg transition-all duration-200 transform hover:scale-105 shadow-lg">
            ${lang.localGameMode || "🏠 Yerel Oyun (2 Kişi)"}
            <div class="text-sm opacity-75 mt-1">${lang.localGameDesc || "Aynı bilgisayarda arkadaşınla oyna"}</div>
          </button>
          <button id="onlineModeBtn" class="w-full bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 px-8 py-4 rounded-xl font-semibold text-lg transition-all duration-200 transform hover:scale-105 shadow-lg">
            ${lang.onlineGameMode || "🌐 Online Oyun"}
            <div class="text-sm opacity-75 mt-1">${lang.onlineGameDesc || "İnternette rastgele rakiple oyna"}</div>
          </button>
          <button id="tournamentModeBtn" class="w-full bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 px-8 py-4 rounded-xl font-semibold text-lg transition-all duration-200 transform hover:scale-105 shadow-lg">
            ${lang.tournamentMode || "🏆 Turnuva Modu"}
            <div class="text-sm opacity-75 mt-1">${lang.tournamentModeDesc || "4 veya 8 kişilik tek eleme turnuva"}</div>
          </button>
        </div>
      </div>
    `;

    // Game canvas'tan önce ekle
    if (this.canvas) {
      const canvasWrapper = this.canvas.parentElement;
      if (canvasWrapper && canvasWrapper.parentElement) {
        canvasWrapper.parentElement.insertBefore(modeScreen, canvasWrapper);
      }
    }

    // Event listener'ları ekle
    const localBtn = document.getElementById("localModeBtn");
    const onlineBtn = document.getElementById("onlineModeBtn");
    const tournamentBtn = document.getElementById('tournamentModeBtn');

    if (localBtn) {
      localBtn.addEventListener("click", () => {
        this.startLocalMode();
      });
    }

    if (onlineBtn) {
      onlineBtn.addEventListener("click", () => {
        this.startOnlineMode();
      });
    }
    if (tournamentBtn) {
      tournamentBtn.addEventListener('click', () => this.startTournamentMode());
    }
  }

  startLocalMode() {
    this.gameMode = "local";
    this.isMultiplayer = false;

    // Mod seçim ekranını kaldır
    const modeScreen = document.getElementById("modeSelectionScreen");
    if (modeScreen) {
      modeScreen.remove();
    }

    this.hideGameInviteSection(); // Hide invite section when game starts
    // Game UI'ını göster
    this.showGameInterface();
    this.initializeLocalGame();
    this.addBackToMenuButton();

    // NEW: Show local score display, hide online score display and title
    this.showLocalScoreDisplay();
    this.hideOnlineScoreDisplay();
    this.showMobileControls(); // NEW: Show mobile controls for local mode

    // Show local mode controls (start, pause, reset)
    this.showLocalModeControls();

    this.showConnectionStatus("Yerel oyun modu başlatıldı! 🏠", "success");
  }

  // New method to show local mode controls
  private showLocalModeControls() {
    const gameControls = document.getElementById('gameControls');
    if (gameControls) {
      gameControls.classList.remove('hidden');
      gameControls.style.display = 'flex';
    }

    const startBtn = document.getElementById('startBtn');
    const pauseBtn = document.getElementById('pauseBtn');
    const resetBtn = document.getElementById('resetBtn');

    if (startBtn) startBtn.style.display = 'inline-block';
    if (pauseBtn) pauseBtn.style.display = 'inline-block';
    if (resetBtn) resetBtn.style.display = 'inline-block';

    // Remove online buttons if they exist
    const multiplayerBtn = document.getElementById('multiplayerBtn');
    if (multiplayerBtn) multiplayerBtn.remove();
    const playWithFriendBtn = document.getElementById('playWithFriendBtn');
    if (playWithFriendBtn) playWithFriendBtn.remove();
    const onlineButtonsContainer = document.getElementById('onlineButtonsContainer');
    if (onlineButtonsContainer) onlineButtonsContainer.remove();
  }

  // NEW: Public method to start online mode (for external calls)
  public startOnlineMode() {
    console.log('Public startOnlineMode called');
    if (this.gameMode === 'menu') {
      this.gameMode = "online";
      this.isMultiplayer = true;
      this.gameEnded = false;
      this.myPlayerIdAtMatch = null;

      // Remove mode selection screen if it exists
      const modeScreen = document.getElementById("modeSelectionScreen");
      if (modeScreen) {
        modeScreen.remove();
      }

      this.hideGameInviteSection(); // Hide invite section when game starts
      // Show game interface
      this.showGameInterface();
      this.addBackToMenuButton();

      // Show online score display, hide local score display
      this.showOnlineScoreDisplay();
      this.hideLocalScoreDisplay();
      this.showMobileControls(); // NEW: Show mobile controls for online mode

      // Show online mode controls (rakip ara, arkadaşla oyna)
      this.showOnlineModeControls();

      // Connect WebSocket and show status
      this.connectWebSocket();
      this.showConnectionStatus("Online arkadaş oyunu başlatılıyor... 🌐", "info");

      // KALDIRILDI: Otomatik oyun arama (auto-find game) burada başlatılmayacak
      // Kullanıcı "Rakip Ara" butonuna basinca findMultiplayerGame çağrılacak
      // setTimeout(() => {
      //   if (this.ws && this.ws.readyState === WebSocket.OPEN) {…}
      // }, 1500);
    }
  }

  // NEW: Join game with invite code
  public joinGameWithCode(inviteCode: string) {
    console.log('Joining game with invite code:', inviteCode);
    
    if (this.gameMode === 'menu') {
      this.gameMode = "online";
      this.isMultiplayer = true;
      this.gameEnded = false;
      this.myPlayerIdAtMatch = null;
      this.waitingForOpponent = true; // NEW: Set waiting flag for invite code games

      // Remove mode selection screen if it exists
      const modeScreen = document.getElementById("modeSelectionScreen");
      if (modeScreen) {
        modeScreen.remove();
      }

      // Show game interface
      this.showGameInterface();
      this.addBackToMenuButton();

      // Show online score display, hide local score display
      this.showOnlineScoreDisplay();
      this.hideLocalScoreDisplay();

      // Connect WebSocket and show status
      this.connectWebSocket();
      this.showConnectionStatus(`Davet kodu ile oyuna katılıyor: ${inviteCode}... 🎯`, "info");

      // Wait for WebSocket connection, then join with code
      setTimeout(() => {
        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
          this.ws.send(JSON.stringify({
            type: 'join_game_with_code',
            code: inviteCode
          }));
        } else {
          console.error('WebSocket not connected, cannot join with code');
          this.showConnectionStatus("Bağlantı hatası! Tekrar deneyin.", "error");
        }
      }, 1000);
    }
  }

  // New method to show online mode controls
  private showOnlineModeControls() {
    // Hide local game controls
    const startBtn = document.getElementById('startBtn');
    const pauseBtn = document.getElementById('pauseBtn');
    const resetBtn = document.getElementById('resetBtn');

    if (startBtn) startBtn.style.display = 'none';
    if (pauseBtn) pauseBtn.style.display = 'none';
    if (resetBtn) resetBtn.style.display = 'none';

    // Remove existing buttons container if any
    const existingContainer = document.getElementById('onlineButtonsContainer');
    if (existingContainer) existingContainer.remove();

    // Create a container for both buttons
    const buttonsContainer = document.createElement('div');
    buttonsContainer.id = 'onlineButtonsContainer';
    buttonsContainer.className = 'flex justify-center space-x-4 mb-6';
    
    // Create multiplayer button
    const multiplayerBtn = document.createElement('button');
    multiplayerBtn.id = 'multiplayerBtn';
    const lang = window.languages?.[window.currentLanguage!] || {};
    multiplayerBtn.textContent = lang.findOpponent || '🔍 Rakip Ara';
    multiplayerBtn.className = 'bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 px-6 py-2 rounded-lg font-semibold transition-all duration-200 transform hover:scale-105 shadow-lg';
    multiplayerBtn.addEventListener('click', () => this.findMultiplayerGame());
    
    buttonsContainer.appendChild(multiplayerBtn);
    
    const onlineScoreSection = document.getElementById('onlineScoreSection');
    if (onlineScoreSection && onlineScoreSection.parentElement) {
      onlineScoreSection.parentElement.insertBefore(buttonsContainer, onlineScoreSection);
    }
  }

  startTournamentMode() {
    this.gameMode = "tournament" as any;
    this.isMultiplayer = false;
    this.gameEnded = false;
    this.myPlayerIdAtMatch = null;
    this.tournamentId = null;
    this.tournamentBracket = null;

    // Remove mode screen
    const modeScreen = document.getElementById('modeSelectionScreen');
    if (modeScreen) modeScreen.remove();

    this.hideGameInviteSection(); // Hide invite section when game starts
    // Show canvas and UI
    this.showGameInterface();
    this.addBackToMenuButton();

    // NEW: Show online score display for tournament mode too
    this.showOnlineScoreDisplay();
    this.hideLocalScoreDisplay();
    this.showMobileControls(); // NEW: Show mobile controls for tournament mode

    // Hide all game controls for tournament mode
    this.hideTournamentGameControls();

    // Ensure WS connection ready
    this.connectWebSocket();
    this.showConnectionStatus('Turnuva moduna geçiliyor... 🏆', 'info');

    // Show tournament UI
    this.showTournamentInterface();
  }

  // New method to hide game controls in tournament mode
  private hideTournamentGameControls() {
    const startBtn = document.getElementById('startBtn');
    const pauseBtn = document.getElementById('pauseBtn');
    const resetBtn = document.getElementById('resetBtn');

    if (startBtn) startBtn.style.display = 'none';
    if (pauseBtn) pauseBtn.style.display = 'none';
    if (resetBtn) resetBtn.style.display = 'none';

    // Also remove online buttons
    const multiplayerBtn = document.getElementById('multiplayerBtn');
    if (multiplayerBtn) multiplayerBtn.remove();
    const playWithFriendBtn = document.getElementById('playWithFriendBtn');
    if (playWithFriendBtn) playWithFriendBtn.remove();
    const onlineButtonsContainer = document.getElementById('onlineButtonsContainer');
    if (onlineButtonsContainer) onlineButtonsContainer.remove();
  }

  showTournamentInterface() {
    // Remove existing if any
    const existing = document.getElementById('tournamentScreen');
    if (existing) existing.remove();

    const wrapper = document.createElement('div');
    wrapper.id = 'tournamentScreen';
    wrapper.className = 'text-center mb-8';
    const lang = window.languages?.[window.currentLanguage!] || {};
    
    wrapper.innerHTML = `
      <div class="game-card rounded-2xl p-6 max-w-5xl mx-auto">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-2xl font-bold text-indigo-300">${lang.tournamentCenter || "🏆 Turnuva Merkezi"}</h3>
          <div class="space-x-2">
            <button id="copyTournamentIdBtn" class="px-3 py-2 rounded bg-gray-700 hover:bg-gray-600 text-sm">${lang.copyId || "ID Kopyala"}</button>
            <button id="leaveTournamentBtn" class="px-3 py-2 rounded bg-red-600 hover:bg-red-500 text-sm">${lang.leaveTournament || "Ayrıl"}</button>
          </div>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div class="space-y-2">
            <button id="create4Btn" class="w-full bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 px-6 py-3 rounded-lg font-semibold">${lang.create4Tournament || "4 Kişilik Turnuva Oluştur"}</button>
            <button id="create8Btn" class="w-full bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 px-6 py-3 rounded-lg font-semibold">${lang.create8Tournament || "8 Kişilik Turnuva Oluştur"}</button>
            <button id="find4Btn" class="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 px-6 py-3 rounded-lg font-semibold">${lang.find4Tournament || "🔍 4'lü Turnuva Bul"}</button>
            <button id="find8Btn" class="w-full bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 px-6 py-3 rounded-lg font-semibold">${lang.find8Tournament || "🔍 8'li Turnuva Bul"}</button>
          </div>
          <div class="space-y-2 md:col-span-2">
            <div class="flex items-center space-x-2">
              <input id="tournamentIdInput" placeholder="${lang.tournamentIdPlaceholder || "Turnuva ID girin"}" class="flex-1 px-3 py-2 rounded bg-gray-800 border border-gray-700" />
              <button id="joinTournamentBtn" class="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 px-6 py-2 rounded-lg font-semibold">${lang.joinTournament || "Katıl"}</button>
            </div>
            <div class="text-sm opacity-75" id="currentTournamentInfo"></div>
          </div>
        </div>
        <div class="grid grid-cols-1 lg:grid-cols-4 gap-4">
          <div id="participantsPanel" class="lg:col-span-1 bg-gray-800/60 border border-gray-700 rounded p-3">
            <div class="font-semibold text-indigo-300 mb-2">${lang.participants || "Katılımcılar"}</div>
            <ul id="participantsList" class="space-y-1 text-sm"></ul>
          </div>
          <div id="tournamentBracket" class="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-4"></div>
        </div>
      </div>
    `;

    // Insert before the online score section (between tournament UI and score)
    const onlineScoreSection = document.getElementById('onlineScoreSection');
    if (onlineScoreSection && onlineScoreSection.parentElement) {
      onlineScoreSection.parentElement.insertBefore(wrapper, onlineScoreSection);
    } else {
      // Fallback: insert before canvas if score section not found
      if (this.canvas) {
        const canvasWrapper = this.canvas.parentElement;
        if (canvasWrapper && canvasWrapper.parentElement) {
          canvasWrapper.parentElement.insertBefore(wrapper, canvasWrapper);
        }
      }
    }

    // Wire buttons
    const create4 = document.getElementById('create4Btn') as HTMLButtonElement | null;
    const create8 = document.getElementById('create8Btn') as HTMLButtonElement | null;
    const find4 = document.getElementById('find4Btn') as HTMLButtonElement | null;
    const find8 = document.getElementById('find8Btn') as HTMLButtonElement | null;
    const joinBtn = document.getElementById('joinTournamentBtn') as HTMLButtonElement | null;
    create4?.addEventListener('click', () => { this.showConnectionStatus('Turnuva oluşturma isteği gönderiliyor...', 'info'); this.sendWebSocketMessage('tournament_create', { size: 4 }); });
    create8?.addEventListener('click', () => { this.showConnectionStatus('Turnuva oluşturma isteği gönderiliyor...', 'info'); this.sendWebSocketMessage('tournament_create', { size: 8 }); });
    find4?.addEventListener('click', () => { this.showConnectionStatus('Turnuva aranıyor (4)... 🔍', 'info'); this.sendWebSocketMessage('tournament_find', { size: 4 }); });
    find8?.addEventListener('click', () => { this.showConnectionStatus('Turnuva aranıyor (8)... 🔍', 'info'); this.sendWebSocketMessage('tournament_find', { size: 8 }); });
    joinBtn?.addEventListener('click', () => {
      const input = document.getElementById('tournamentIdInput') as HTMLInputElement | null;
      const id = input?.value?.trim();
      if (id) {
        this.showConnectionStatus('Turnuvaya katılma isteği gönderiliyor...', 'info');
        this.sendWebSocketMessage('tournament_join', { tournamentId: id });
      }
    });

    // Copy and leave
    const copyBtn = document.getElementById('copyTournamentIdBtn');
    copyBtn?.addEventListener('click', async () => {
      const id = this.tournamentId || (this.tournamentBracket?.id);
      if (!id) { this.showConnectionStatus('Önce bir turnuvaya katılın veya oluşturun', 'warning'); return; }
      try { await navigator.clipboard.writeText(id); this.showConnectionStatus('Turnuva ID kopyalandı 📋', 'success'); } catch {}
    });
    const leaveBtn = document.getElementById('leaveTournamentBtn');
    leaveBtn?.addEventListener('click', () => {
      if (!this.tournamentId) { this.showConnectionStatus('Katıldığınız turnuva yok', 'warning'); return; }
      this.sendWebSocketMessage('tournament_leave', { tournamentId: this.tournamentId });
    });

    // Disable controls until WS is connected
    const connected = this.ws && this.ws.readyState === WebSocket.OPEN;
    [create4, create8, find4, find8, joinBtn].forEach(btn => { if (btn) btn.disabled = !connected; });
  }

  private updateTournamentControlsConnected() {
    const create4 = document.getElementById('create4Btn') as HTMLButtonElement | null;
    const create8 = document.getElementById('create8Btn') as HTMLButtonElement | null;
    const find4 = document.getElementById('find4Btn') as HTMLButtonElement | null;
    const find8 = document.getElementById('find8Btn') as HTMLButtonElement | null;
    const joinBtn = document.getElementById('joinTournamentBtn') as HTMLButtonElement | null;
    const connected = this.ws && this.ws.readyState === WebSocket.OPEN;
    [create4, create8, find4, find8, joinBtn].forEach(btn => { if (btn) btn.disabled = !connected; });
  }

  connectWebSocket() {
    // NEW: Don't connect if client is destroyed
    if (this.isDestroyed) {
      console.log("WebSocket connection skipped - client is destroyed");
      return;
    }
    
    // Only connect in online and tournament modes
    if (this.gameMode !== "online" && (this.gameMode as any) !== "tournament") {
      console.log("WebSocket connection skipped - not in online/tournament mode");
      return;
    }
    
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.updateTournamentControlsConnected();
      return;
    }
    if (this.wsConnecting) return; // avoid duplicate attempts

    const token = this.getAuthToken();
    if (!token) {
      console.error("No access token found. Please login first.");
      this.showConnectionStatus("Giriş yapmanız gerekiyor! 🔐", "error");
      return;
    }

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const host = window.location.host;
    const candidates = [
      `${protocol}//${host}/ws?token=${encodeURIComponent(token)}`,
      `${protocol}//${host}/ws/?token=${encodeURIComponent(token)}`
    ];

    const tryConnect = (urls: string[]) => {
      if (!urls.length) {
        this.showConnectionStatus("WebSocket bağlanamadı ❌", "error");
        this.updateDebugInfo({ wsStatus: "Disconnected" });
        this.wsConnecting = false;
        return;
      }

      const url = urls[0];
      this.updateDebugInfo({ wsStatus: "Connecting..." });
      const ws = new WebSocket(url);
      this.wsConnecting = true;
      let opened = false;

      const attachNormalHandlers = () => {
        this.ws = ws;
        this.ws.onmessage = (event) => {
          // NEW: Ignore messages if destroyed
          if (this.isDestroyed) return;
          
          try {
            const data = JSON.parse(event.data);
            console.log("WebSocket message received:", data);
            this.handleWebSocketMessage(data);
          } catch (error) {
            console.error("Error parsing WebSocket message:", error);
          }
        };
        this.ws.onclose = (event) => {
          console.log("WebSocket disconnected:", event.code, event.reason);
          this.wsConnecting = false;
          this.ws = null;
          
          // NEW: Don't attempt reconnection if destroyed
          if (this.isDestroyed) {
            console.log("Client destroyed - not attempting reconnection");
            return;
          }
          
          if (event.code === 1008) {
            this.showConnectionStatus("Kimlik doğrulama başarısız! 🔐", "error");
            localStorage.removeItem("authToken");
            setTimeout(() => (window.location.href = "/login"), 2000);
            return;
          }
          
          this.showConnectionStatus(`Bağlantı kesildi (${event.code}) ❌`, "error");
          this.updateDebugInfo({ wsStatus: "Disconnected" });
          this.updateTournamentControlsConnected();
          
          // CRITICAL: Only attempt reconnection if STILL in online/tournament mode AND not destroyed
          if (event.code !== 1000 && 
              (this.gameMode === "online" || (this.gameMode as any) === "tournament") &&
              !this.isDestroyed) {
            
            console.log("Scheduling reconnection attempt...");
            setTimeout(() => {
              // TRIPLE-CHECK: Verify mode hasn't changed, not destroyed, and still relevant
              if (!this.isDestroyed && 
                  (this.gameMode === "online" || (this.gameMode as any) === "tournament")) {
                console.log("Attempting to reconnect - still in online/tournament mode");
                this.connectWebSocket();
              } else {
                console.log("Reconnection cancelled - destroyed or mode changed:", this.gameMode);
              }
            }, 3000);
          } else {
            console.log("No reconnection scheduled - clean disconnect, not in online mode, or destroyed");
          }
        };
        this.ws.onerror = (error) => {
          console.error("WebSocket error:", error);
          this.showConnectionStatus("Bağlantı hatası ⚠️", "error");
          this.updateDebugInfo({ wsStatus: "Error" });
        };
      };

      ws.onopen = () => {
        opened = true;
        this.wsConnecting = false;
        this.showConnectionStatus("WebSocket bağlandı ✅", "success");
        this.updateDebugInfo({ wsStatus: "Connected" });
        attachNormalHandlers();
        // Flush pending messages
        const queue = [...this.pendingMessages];
        this.pendingMessages = [];
        queue.forEach(msg => this.sendWebSocketMessage(msg.type, msg.data));
        // Enable tournament controls if visible
        this.updateTournamentControlsConnected();
      };

      ws.onerror = () => {
        // Let onclose handle fallback if it happens before open
      };

      ws.onclose = (event) => {
        if (!opened) {
          console.warn("WebSocket failed before open, trying fallback path...", event.code, event.reason);
          tryConnect(urls.slice(1));
          return;
        }
        // after open, normal onclose will be attached
      };
    };

    tryConnect(candidates);
  }

  updateDebugInfo(info: object) {
    if (window.updateDebugInfo) {
      window.updateDebugInfo(info);
    }
  }

  handleWebSocketMessage(data: any) {
    switch (data.type) {
      case "connection_established":
        this.connectionId = data.connectionId;
        console.log("Connection ID:", this.connectionId);
        this.updateDebugInfo({ connectionId: this.connectionId });

        // Authentication durumunu kontrol et
        if (data.authenticated) {
          this.showConnectionStatus(
            "Kimlik doğrulandı ve bağlantı kuruldu ✅",
            "success"
          );
        }
        this.updateTournamentControlsConnected(); // NEW: enable tournament UI
        break;

      case "authentication_error":
        console.error("Authentication error:", data.error);
        this.showConnectionStatus(
          "Kimlik doğrulama hatası: " + data.error + " 🔐",
          "error"
        );
        // Token'ı temizle ve login sayfasına yönlendir
        localStorage.removeItem("authToken");
        setTimeout(() => {
          window.location.href = "/login";
        }, 3000);
        break;

      case "authentication_required":
        console.error("Authentication required:", data.error);
        this.showConnectionStatus(
          "Kimlik doğrulama gerekli: " + data.error + " 🔐",
          "error"
        );
        // Token'ı temizle ve login sayfasına yönlendir
        localStorage.removeItem("authToken");
        setTimeout(() => {
          window.location.href = "/login";
        }, 3000);
        break;

      case "game_joined":
        this.gameId = data.gameId;
        this.playerId = data.playerId;
        this.isMultiplayer = true;
        this.gameEnded = false;                 // NEW
        this.myPlayerIdAtMatch = data.playerId; // NEW snapshot
        this.waitingForOpponent = false; // NEW: Clear waiting flag
        this.updateDebugInfo({
          gameId: this.gameId,
          playerId: this.playerId,
        });
        this.showConnectionStatus(
          `Oyuna katıldın (${data.playerId}) 🎮`,
          "success"
        );

        // Multiplayer için efekt güncelleme loop'u
        if (this.multiplayerEffectLoop) {
          clearInterval(this.multiplayerEffectLoop);
        }
        this.multiplayerEffectLoop = setInterval(() => {
          if (this.isMultiplayer && this.gameState) {
            this.time += 0.1;
            this.updateMagicParticles();
          }
        }, 1000 / 30); // 30 FPS efekt güncelleme
        break;

      case "waiting_for_player":
        this.showConnectionStatus(data.message + " ⏳", "info");
        break;

      case "game_ready":
        this.showConnectionStatus(data.message + " 🚀", "success");
        break;

      case "game_state_update":
        this.updateGameFromServer(data.gameState);
        break;

      case 'already_in_game':
        this.showConnectionStatus(data.message + ' ⚠️', 'warning');
        // Don't reset gameId here - let server handle cleanup
        break;
      
      case "game_finished": {
        // NEW: handle once and compare against snapshot id
        if (this.gameEnded) break;
        const myId = this.myPlayerIdAtMatch || this.playerId;
        const youWon = data.winner === myId;
        
        // NEW: Special message for forfeit victories
        let message = "";
        if (data.message && data.message.includes('ayrıldı')) {
          message = youWon ? "Rakip oyundan ayrıldı - Kazandınız! 🎉" : "Oyundan ayrıldınız 😞";
        } else if (data.message && data.message.includes('koptu')) {
          message = youWon ? "Rakip bağlantısı koptu - Kazandınız! 🎉" : "Bağlantınız koptu 😞";
        } else {
          message = youWon ? "Oyun bitti: Kazandın! 🎉" : "Oyun bitti: Kaybettin 😢";
        }
        
        this.showConnectionStatus(message, youWon ? "success" : "error");
        this.gameEnded = true;
        
        // NEW: Set winner in gameState and render to show on canvas
        if (this.gameState) {
          this.gameState.winner = data.winner;
        }
        this.render();
        
        // Cleanup multiplayer state so matchmaking can start again immediately
        this.isMultiplayer = false;
        this.gameId = null;
        this.playerId = null;
        this.myPlayerIdAtMatch = null;
        if (this.inputLoop) {
          clearInterval(this.inputLoop);
          this.inputLoop = null;
        }
        if (this.multiplayerEffectLoop) {
          clearInterval(this.multiplayerEffectLoop);
          this.multiplayerEffectLoop = null;
        }
        this.updateDebugInfo({ gameId: "None", playerId: "None" });
        break;
      }

      case "player_disconnected":
        this.showConnectionStatus(data.message + " 😞", "warning");
        // Cleanup multiplayer state so new game can be found
        this.isMultiplayer = false;
        this.gameId = null;
        this.playerId = null;
        this.myPlayerIdAtMatch = null;

        // Input loop'unu durdur
        if (this.inputLoop) {
          clearInterval(this.inputLoop);
          this.inputLoop = null;
        }

        // Efekt loop'unu durdur
        if (this.multiplayerEffectLoop) {
          clearInterval(this.multiplayerEffectLoop);
          this.multiplayerEffectLoop = null;
        }
        this.updateDebugInfo({ gameId: "None", playerId: "None" });
        break;

      case "join_error":
        this.showConnectionStatus(
          "Oyuna katılamadı: " + data.error + " ❌",
          "error"
        );
        break;

      case 'tournament_created': {
        this.tournamentId = data.tournamentId;
        this.showConnectionStatus(`Turnuva oluşturuldu: ${data.tournamentId}`, 'success');
        // Auto-join creator
        this.sendWebSocketMessage('tournament_join', { tournamentId: data.tournamentId });
        break;
      }
      case 'tournament_joined': {
        this.tournamentId = data.tournamentId;
        this.showConnectionStatus(`Turnuvaya katıldın (${this.tournamentId})`, 'success');
        // ask for latest state if not provided
        if (!this.tournamentBracket) {
          this.sendWebSocketMessage('tournament_join', { tournamentId: this.tournamentId });
        }
        break;
      }
      case 'tournament_state_update':
      case 'tournament_started': {
        if (data.bracket) {
          this.tournamentBracket = data.bracket;
          this.renderTournamentBracket();
          this.renderTournamentParticipants();
        }
        break;
      }
      case 'tournament_match_assigned': {
        if (data.tournamentId === this.tournamentId) {
          this.showConnectionStatus('Eşleşme bulundu! Maç başlıyor... 🎮', 'info');
        }
        break;
      }
      case 'tournament_finished': {
        if (data.tournamentId === this.tournamentId) {
          const w = data.winner;
          this.tournamentBracket = data.bracket || this.tournamentBracket;
          this.renderTournamentBracket();
          this.renderTournamentParticipants();
          this.showConnectionStatus(`Turnuva bitti! Şampiyon: ${w?.username || w?.connectionId?.slice(0,6)}`, 'success');
        }
        break;
      }
      case 'tournament_join_error':
        this.showConnectionStatus('Turnuvaya katılma hatası: ' + (data.error || ''), 'error');
        break;
      case 'tournament_left': {
        if (this.tournamentId && data.tournamentId === this.tournamentId) {
          this.showConnectionStatus('Turnuvadan ayrıldın', 'info');
          this.tournamentId = null;
          this.tournamentBracket = null;
          this.showTournamentInterface();
        }
        break;
      }
      case 'tournament_leave_error': {
        this.showConnectionStatus('Ayrılma hatası: ' + (data.error||''), 'error');
        break;
      }
      default:
        console.warn("Unknown message type:", data.type);
    }
  }

  showConnectionStatus(message: string, type = "info") {
    // Geçici durum mesajı göster
    const statusDiv = document.createElement("div");
    statusDiv.className = `fixed top-4 right-4 p-4 rounded-lg z-50 ${
      type === "success"
        ? "bg-green-600"
        : type === "error"
        ? "bg-red-600"
        : type === "warning"
        ? "bg-yellow-600"
        : "bg-blue-600"
    } text-white shadow-lg`;
    statusDiv.textContent = message;

    document.body.appendChild(statusDiv);

    setTimeout(() => {
      statusDiv.remove();
    }, 5000);
  }

  updateGameFromServer(serverGameState: GameState) {
    if (!this.isNetplay() || !serverGameState) return;

    // Önceki pozisyonu kaydet (efektler için)
    let prevBallPos = null;
    if (this.gameState && this.gameState.ball) {
      prevBallPos = this.gameState.ball;
    }

    // Server'dan gelen state ile local state'i güncelle
    this.gameState = serverGameState;

    // Efektleri kontrol et ve ekle
    if (prevBallPos && this.gameState.ball) {
      this.handleMultiplayerEffects(prevBallPos, this.gameState.ball);
    }

    // NEW: Check for score changes and trigger victory effects in online mode
    if (this.prevGameState && this.isNetplay()) {
      for (let i = 0; i < serverGameState.players.length; i++) {
        const prevScore = this.prevGameState.players[i]?.score || 0;
        const newScore = serverGameState.players[i]?.score || 0;
        if (newScore > prevScore) {
          // Score increased, trigger victory effect
          this.createVictoryEffect(i);
          break; // Only one player can score per update
        }
      }
    }

    // Update previous state for next comparison
    this.prevGameState = { ...serverGameState, players: serverGameState.players.map(p => ({ ...p })) };

    // NEW: Update scores and usernames for online/tournament modes
    if (serverGameState.players.length >= 2) {
      const player1 = serverGameState.players[0];
      const player2 = serverGameState.players[1];
      
      if (this.isNetplay()) {
        // Update online score display
        const onlinePlayer1ScoreElem = document.getElementById("onlinePlayer1Score");
        const onlinePlayer2ScoreElem = document.getElementById("onlinePlayer2Score");
        const onlinePlayer1NameElem = document.getElementById("onlinePlayer1Name");
        const onlinePlayer2NameElem = document.getElementById("onlinePlayer2Name");
        
        if (onlinePlayer1ScoreElem && player1.score !== undefined) {
          onlinePlayer1ScoreElem.textContent = String(player1.score);
        }
        if (onlinePlayer2ScoreElem && player2.score !== undefined) {
          onlinePlayer2ScoreElem.textContent = String(player2.score);
        }
        if (onlinePlayer1NameElem && player1.username) {
          onlinePlayer1NameElem.textContent = player1.username;
        }
        if (onlinePlayer2NameElem && player2.username) {
          onlinePlayer2NameElem.textContent = player2.username;
        }
      } else {
        // Update local score display (fallback)
        const player1ScoreElem = document.getElementById("player1Score");
        const player2ScoreElem = document.getElementById("player2Score");
        
        if (player1ScoreElem && player1.score !== undefined) {
          player1ScoreElem.textContent = String(player1.score);
        }
        if (player2ScoreElem && player2.score !== undefined) {
          player2ScoreElem.textContent = String(player2.score);
        }
      }
    }

    // Handle winner only once and compare against snapshot id
    if (serverGameState.winner && !this.gameEnded) { // NEW guard
      const myId = this.myPlayerIdAtMatch || this.playerId; // NEW snapshot
      const youWon = serverGameState.winner === myId;
      this.showConnectionStatus(
        youWon ? "Kazandın! 🎉" : "Kaybettin! 😢",
        youWon ? "success" : "error"
      );
      this.gameEnded = true; // NEW
      // Cleanup multiplayer state
      this.isMultiplayer = false;
      this.gameId = null;
      this.playerId = null;
      if (this.inputLoop) {
        clearInterval(this.inputLoop);
        this.inputLoop = null;
      }
      if (this.multiplayerEffectLoop) {
        clearInterval(this.multiplayerEffectLoop);
        this.multiplayerEffectLoop = null;
      }
      this.updateDebugInfo({ gameId: "None", playerId: "None" });
    }

    // Render et
    this.render();
  }

  handleMultiplayerEffects(prevBall: Ball, currentBall: Ball) {
    // Top izini güncelle
    this.ballTrail.push({
      x: currentBall.x,
      y: currentBall.y,
      time: Date.now(),
      intensity:
        Math.abs(currentBall.velocityX) + Math.abs(currentBall.velocityY),
    });
    if (this.ballTrail.length > 15) {
      this.ballTrail.shift();
    }

    // Duvar çarpışması kontrolü (Y pozisyon değişimi)
    if (
      (currentBall.y <= currentBall.radius &&
        prevBall.y > currentBall.radius) ||
      (currentBall.y >= 400 - currentBall.radius &&
        prevBall.y < 400 - currentBall.radius)
    ) {
      this.createLightning(
        currentBall.x,
        currentBall.y <= currentBall.radius ? 0 : 400
      );
      this.createSparkles(currentBall.x, currentBall.y);
    }

    // Paddle çarpışması kontrolü (hız yönü değişimi)
    if (Math.sign(currentBall.velocityX) !== Math.sign(prevBall.velocityX)) {
      this.createSparkles(currentBall.x, currentBall.y);
    }
  }

  sendWebSocketMessage(type: string, data = {}) {
    // NEW: Don't send messages if destroyed
    if (this.isDestroyed) {
      console.log("WebSocket message blocked - client is destroyed");
      return;
    }
    
    // STRICT: Only send messages in online/tournament modes
    if (this.gameMode !== "online" && (this.gameMode as any) !== "tournament") {
      console.log(`WebSocket message blocked - not in online/tournament mode (current: ${this.gameMode})`);
      return;
    }

    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      const message = { type, ...data };
      this.ws.send(JSON.stringify(message));
      console.log("WebSocket message sent:", type);
    } else {
      // Only queue and connect if STILL in appropriate mode AND not destroyed
      if (!this.isDestroyed && 
          (this.gameMode === "online" || (this.gameMode as any) === "tournament")) {
        this.pendingMessages.push({ type, data });
        this.connectWebSocket();
        this.showConnectionStatus("WebSocket bağlantısı kuruluyor, istek sıraya alındı ⏳", "warning");
      } else {
        console.log(`WebSocket message dropped - destroyed or mode changed to ${this.gameMode}`);
      }
    }
  }

  generateMagicParticles() {
    // Büyülü parçacıklar
    if (!this.canvas) return;
    for (let i = 0; i < 50; i++) {
      this.magicParticles.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height,
        vx: (Math.random() - 0.5) * 2,
        vy: (Math.random() - 0.5) * 2,
        life: Math.random() * 100 + 50,
        maxLife: Math.random() * 100 + 50,
        color: Math.random() > 0.5 ? "gold" : "silver",
      });
    }
  }
  initializeControls() {
    // Button controls - mod sistemine göre güncelle
    const startBtn = document.getElementById("startBtn");
    if (startBtn) {
      startBtn.addEventListener("click", () => {
        if (this.gameMode === "online") {
          // Check if we're waiting for opponent (invite code game)
          if (this.waitingForOpponent) {
            this.showConnectionStatus("Rakip bekleniyor... Oyun başlatılamaz! ⏳", "warning");
            return;
          }
          this.sendWebSocketMessage("find_game");
        } else {
          this.startGame();
        }
      });
    }

    const pauseBtn = document.getElementById("pauseBtn");
    if (pauseBtn) {
      pauseBtn.addEventListener("click", () => this.pauseGame());
    }
    const resetBtn = document.getElementById("resetBtn");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        if (this.gameMode === "online") {
          this.sendWebSocketMessage("reset_game");
        } else {
          this.resetGame();
        }
      });
    }

    // Keyboard controls - throttling'i kaldır, sadece keydown/keyup durumlarını track et
    this.inputState = {
      w: false,
      s: false,
      arrowup: false,
      arrowdown: false,
    };

    // Multiplayer için sürekli input gönderim döngüsü
    this.inputLoop = setInterval(() => {
      if (this.isNetplay() && this.gameId) {
        // Her aktif tuş için input gönder
        Object.keys(this.inputState).forEach((key) => {
          if (this.inputState[key]) {
            this.sendWebSocketMessage('player_input', { input: { key: key, pressed: true } });
          }
        });
      }
    }, 33); // 16'dan 33'e çıkardık (30 FPS input gönderimi - daha az sıklıkta)

    document.addEventListener('keydown', (e) => {
      const target = e.target as HTMLElement | null;
      const tag = (target?.tagName || '').toUpperCase();
      const isEditable = !!(target && ((target as any).isContentEditable || tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT'));
      const key = e.key.toLowerCase();
      const wasPressed = this.keys[key];
      this.keys[key] = true;

      if (key in this.inputState) {
        this.inputState[key] = true;
        if (!isEditable) e.preventDefault();
      }

      if (this.isNetplay() && this.gameId && !wasPressed && (key in this.inputState)) {
        this.sendWebSocketMessage('player_input', { input: { key: e.key, pressed: true } });
      }
    });

    document.addEventListener('keyup', (e) => {
      const target = e.target as HTMLElement | null;
      const tag = (target?.tagName || '').toUpperCase();
      const isEditable = !!(target && ((target as any).isContentEditable || tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT'));
      const key = e.key.toLowerCase();
      this.keys[key] = false;

      if (key in this.inputState) {
        this.inputState[key] = false;
        if (!isEditable) e.preventDefault();
      }

      if (this.isNetplay() && this.gameId && (key in this.inputState)) {
        this.sendWebSocketMessage('player_input', { input: { key: e.key, pressed: false } });
      }
    });

    // Mobile control buttons
    this.initializeMobileControls();
  }

  private initializeMobileControls() {
    // Mobile control buttons for touch devices
    const mobileUpLeft = document.getElementById('mobileUpLeft') as HTMLButtonElement | null;
    const mobileDownLeft = document.getElementById('mobileDownLeft') as HTMLButtonElement | null;
    const mobileUpRight = document.getElementById('mobileUpRight') as HTMLButtonElement | null;
    const mobileDownRight = document.getElementById('mobileDownRight') as HTMLButtonElement | null;

    if (mobileUpLeft) {
      // Touch events
      mobileUpLeft.addEventListener('touchstart', (e) => {
        e.preventDefault();
        this.inputState['w'] = true;
        this.handleMobileInput('w', true);
      });
      mobileUpLeft.addEventListener('touchend', (e) => {
        e.preventDefault();
        this.inputState['w'] = false;
        this.handleMobileInput('w', false);
      });
      // Mouse events for testing
      mobileUpLeft.addEventListener('mousedown', (e) => {
        e.preventDefault();
        this.inputState['w'] = true;
        this.handleMobileInput('w', true);
      });
      mobileUpLeft.addEventListener('mouseup', (e) => {
        e.preventDefault();
        this.inputState['w'] = false;
        this.handleMobileInput('w', false);
      });
      mobileUpLeft.addEventListener('mouseleave', (e) => {
        e.preventDefault();
        this.inputState['w'] = false;
        this.handleMobileInput('w', false);
      });
    }

    if (mobileDownLeft) {
      mobileDownLeft.addEventListener('touchstart', (e) => {
        e.preventDefault();
        this.inputState['s'] = true;
        this.handleMobileInput('s', true);
      });
      mobileDownLeft.addEventListener('touchend', (e) => {
        e.preventDefault();
        this.inputState['s'] = false;
        this.handleMobileInput('s', false);
      });
      // Mouse events for testing
      mobileDownLeft.addEventListener('mousedown', (e) => {
        e.preventDefault();
        this.inputState['s'] = true;
        this.handleMobileInput('s', true);
      });
      mobileDownLeft.addEventListener('mouseup', (e) => {
        e.preventDefault();
        this.inputState['s'] = false;
        this.handleMobileInput('s', false);
      });
      mobileDownLeft.addEventListener('mouseleave', (e) => {
        e.preventDefault();
        this.inputState['s'] = false;
        this.handleMobileInput('s', false);
      });
    }

    if (mobileUpRight) {
      mobileUpRight.addEventListener('touchstart', (e) => {
        e.preventDefault();
        this.inputState['arrowup'] = true;
        this.handleMobileInput('arrowup', true);
      });
      mobileUpRight.addEventListener('touchend', (e) => {
        e.preventDefault();
        this.inputState['arrowup'] = false;
        this.handleMobileInput('arrowup', false);
      });
      // Mouse events for testing
      mobileUpRight.addEventListener('mousedown', (e) => {
        e.preventDefault();
        this.inputState['arrowup'] = true;
        this.handleMobileInput('arrowup', true);
      });
      mobileUpRight.addEventListener('mouseup', (e) => {
        e.preventDefault();
        this.inputState['arrowup'] = false;
        this.handleMobileInput('arrowup', false);
      });
      mobileUpRight.addEventListener('mouseleave', (e) => {
        e.preventDefault();
        this.inputState['arrowup'] = false;
        this.handleMobileInput('arrowup', false);
      });
    }

    if (mobileDownRight) {
      mobileDownRight.addEventListener('touchstart', (e) => {
        e.preventDefault();
        this.inputState['arrowdown'] = true;
        this.handleMobileInput('arrowdown', true);
      });
      mobileDownRight.addEventListener('touchend', (e) => {
        e.preventDefault();
        this.inputState['arrowdown'] = false;
        this.handleMobileInput('arrowdown', false);
      });
      // Mouse events for testing
      mobileDownRight.addEventListener('mousedown', (e) => {
        e.preventDefault();
        this.inputState['arrowdown'] = true;
        this.handleMobileInput('arrowdown', true);
      });
      mobileDownRight.addEventListener('mouseup', (e) => {
        e.preventDefault();
        this.inputState['arrowdown'] = false;
        this.handleMobileInput('arrowdown', false);
      });
      mobileDownRight.addEventListener('mouseleave', (e) => {
        e.preventDefault();
        this.inputState['arrowdown'] = false;
        this.handleMobileInput('arrowdown', false);
      });
    }
  }

  private handleMobileInput(key: string, pressed: boolean) {
    // Always update inputState for local game handling
    this.inputState[key] = pressed;
    
    // Send to server if in netplay mode
    if (this.isNetplay() && this.gameId) {
      this.sendWebSocketMessage('player_input', { input: { key: key, pressed: pressed } });
    }
  }

  handleInput() {
    // Netplay'de input server tarafından yönetilir
    if (this.isNetplay()) return;

    if (!this.gameState || !this.gameState.isRunning) return;

    // Local game input handling - check both keys and inputState
    const isWPressed = this.keys["w"] || this.inputState["w"];
    const isSPressed = this.keys["s"] || this.inputState["s"];
    const isArrowUpPressed = this.keys["arrowup"] || this.inputState["arrowup"];
    const isArrowDownPressed = this.keys["arrowdown"] || this.inputState["arrowdown"];

    // Player 1 (left paddle)
    if (isWPressed && this.gameState.players[0].paddle.y > 0) {
      this.gameState.players[0].paddle.y -= this.paddleSpeed;
      if (this.gameState.players[0].paddle.y < 0) {
        this.gameState.players[0].paddle.y = 0;
      }
    }
    if (isSPressed && this.gameState.players[0].paddle.y < 320) {
      this.gameState.players[0].paddle.y += this.paddleSpeed;
      if (this.gameState.players[0].paddle.y > 320) {
        this.gameState.players[0].paddle.y = 320;
      }
    }

    // Player 2 (right paddle)
    if (isArrowUpPressed && this.gameState.players[1].paddle.y > 0) {
      this.gameState.players[1].paddle.y -= this.paddleSpeed;
      if (this.gameState.players[1].paddle.y < 0) {
        this.gameState.players[1].paddle.y = 0;
      }
    }
    if (isArrowDownPressed && this.gameState.players[1].paddle.y < 320) {
      this.gameState.players[1].paddle.y += this.paddleSpeed;
      if (this.gameState.players[1].paddle.y > 320) {
        this.gameState.players[1].paddle.y = 320;
      }
    }
  }

  startGame() {
    if (this.isNetplay()) {
      this.sendWebSocketMessage('start_game');
      return;
    }

    // Eğer zaten çalışıyorsa, yeni loop başlatma
    if (!this.gameState || this.gameState.isRunning || this.gameLoop) {
      return;
    }

    this.gameState.isRunning = true;
    this.gameLoop = setInterval(() => {
      this.handleInput();
      this.update();
      this.render();
    }, 1000 / 60);
  }

  pauseGame() {
    if (this.isNetplay()) return; // Netplay'de pause server tarafından yönetiliyor

    if (this.gameState) {
      this.gameState.isRunning = false;
    }
    if (this.gameLoop) {
      clearInterval(this.gameLoop);
      this.gameLoop = null;
    }
  }

  resetGame() {
    if (this.isNetplay()) {
      this.sendWebSocketMessage('reset_game');
      return;
    }

    this.pauseGame();
    this.initializeLocalGame();
    this.ballTrail = []; // YENİ: Top izini temizle
  }

  update() {
    // Online modda update server tarafından yapılıyor
    if (this.gameMode === "online") return;

    if (!this.gameState || !this.gameState.isRunning) return;

    this.time += 0.1;

    const ball = this.gameState.ball;

    // Top izi için pozisyon kaydet
    this.ballTrail.push({
      x: ball.x,
      y: ball.y,
      time: Date.now(),
      intensity: Math.abs(ball.velocityX) + Math.abs(ball.velocityY),
    });
    if (this.ballTrail.length > 20) {
      this.ballTrail.shift();
    }

    // Büyülü parçacıkları güncelle
    this.updateMagicParticles();

    // Update ball position
    ball.x += ball.velocityX;
    ball.y += ball.velocityY;

    // Ball collision with top/bottom walls - şimşek efekti ekle
    if (ball.y <= ball.radius || ball.y >= 400 - ball.radius) {
      ball.velocityY = -ball.velocityY;
      this.createLightning(ball.x, ball.y <= ball.radius ? 0 : 400);
      this.createSparkles(ball.x, ball.y);
    }

    // Paddle collisions
    this.checkCollisions();

    // Scoring
    if (ball.x <= 0) {
      this.gameState.players[1].score++;
      this.updateScore();
      this.createVictoryEffect(1);
      this.resetBall();
    } else if (ball.x >= 800) {
      this.gameState.players[0].score++;
      this.updateScore();
      this.createVictoryEffect(0);
      this.resetBall();
    }
  }

  updateMagicParticles() {
    this.magicParticles.forEach((particle) => {
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.life--;

      // Ekran sınırları kontrolü
      if (this.canvas && (particle.x < 0 || particle.x > this.canvas.width))
        particle.vx *= -1;
      if (this.canvas && (particle.y < 0 || particle.y > this.canvas.height))
        particle.vy *= -1;

      // Yaşam süresi bitince yenile
      if (particle.life <= 0) {
        if (this.canvas) {
          particle.x = Math.random() * this.canvas.width;
          particle.y = Math.random() * this.canvas.height;
        } else {
          particle.x = 0;
          particle.y = 0;
        }
        particle.life = particle.maxLife;
      }
    });

    // Kıvılcımları güncelle
    this.sparkles = this.sparkles.filter((sparkle) => {
      sparkle.x += sparkle.vx;
      sparkle.y += sparkle.vy;
      sparkle.life--;
      return sparkle.life > 0;
    });

    // Şimşekleri güncelle
    this.lightningBolts = this.lightningBolts.filter((bolt) => {
      bolt.life--;
      return bolt.life > 0;
    });
  }

  createLightning(x: number, y: number) {
    const lightning = {
      startX: x,
      startY: y,
      endX: x + (Math.random() - 0.5) * 200,
      endY: y + (Math.random() - 0.5) * 100,
      branches: [] as { x: number; y: number; intensity: number }[],
      life: 15,
      intensity: Math.random() * 3 + 2,
    };

    // Şimşek dalları
    for (let i = 0; i < 5; i++) {
      lightning.branches.push({
        x: lightning.startX + (Math.random() - 0.5) * 150,
        y: lightning.startY + (Math.random() - 0.5) * 80,
        intensity: Math.random() * 2 + 1,
      });
    }

    this.lightningBolts.push(lightning);
  }

  createSparkles(x: number, y: number) {
    for (let i = 0; i < 15; i++) {
      this.sparkles.push({
        x: x + (Math.random() - 0.5) * 30,
        y: y + (Math.random() - 0.5) * 30,
        vx: (Math.random() - 0.5) * 8,
        vy: (Math.random() - 0.5) * 8,
        life: 30,
        color: Math.random() > 0.5 ? "#FFD700" : "#C0C0C0",
        size: Math.random() * 3 + 1,
      });
    }
  }

  createVictoryEffect(player: number) {
    const x = player === 0 ? 200 : 600;
    for (let i = 0; i < 30; i++) {
      this.sparkles.push({
        x: x + (Math.random() - 0.5) * 100,
        y: 200 + (Math.random() - 0.5) * 200,
        vx: (Math.random() - 0.5) * 15,
        vy: (Math.random() - 0.5) * 15,
        life: 60,
        color: player === 0 ? "#FF6B6B" : "#4ECDC4",
        size: Math.random() * 5 + 2,
      });
    }
  }

  checkCollisions() {
    if (this.gameState == null) {
      return;
    }
    const ball = this.gameState.ball;

    this.gameState.players.forEach((player) => {
      const paddle = player.paddle;

      // Gelişmiş collision detection
      if (
        ball.x - ball.radius <= paddle.x + paddle.width &&
        ball.x + ball.radius >= paddle.x &&
        ball.y - ball.radius <= paddle.y + paddle.height &&
        ball.y + ball.radius >= paddle.y
      ) {
        // Topun hangi yönden geldiğini kontrol et
        const ballCenterX = ball.x;
        const paddleCenterX = paddle.x + paddle.width / 2;

        // Sadece topun doğru yönden geldiğinde çarpışmayı kabul et
        if (
          (ballCenterX < paddleCenterX && ball.velocityX > 0) ||
          (ballCenterX > paddleCenterX && ball.velocityX < 0)
        ) {
          // Top hızını ters çevir
          ball.velocityX = -ball.velocityX;

          // Topun paddle'dan uzaklaştığından emin ol (sıkışmayı önle)
          if (ballCenterX < paddleCenterX) {
            ball.x = paddle.x - ball.radius - 1;
          } else {
            ball.x = paddle.x + paddle.width + ball.radius + 1;
          }

          // Hit position'a göre Y hızını ayarla
          const hitPos =
            (ball.y - (paddle.y + paddle.height / 2)) / (paddle.height / 2);
          ball.velocityY = hitPos * 5;
          ball.velocityY = Math.max(-8, Math.min(8, ball.velocityY));
        }
      }
    });
  }

  resetBall() {
    if (!this.gameState) return;
    this.gameState.ball.x = 400;
    this.gameState.ball.y = 200;
    this.gameState.ball.velocityX = Math.random() > 0.5 ? 5 : -5;
    this.gameState.ball.velocityY = (Math.random() - 0.5) * 6;
    this.ballTrail = [];

    // Büyülü başlangıç efekti
    this.createSparkles(400, 200);
  }

  updateScore() {
    if (this.gameState == null) {
      return;
    }
    
    // Update local mode scores only
    if (this.gameMode === "local") {
      const player1ScoreElem = document.getElementById("player1Score");
      if (player1ScoreElem) {
        player1ScoreElem.textContent = String(this.gameState.players[0].score);
      }
      const player2ScoreElem = document.getElementById("player2Score");
      if (player2ScoreElem) {
        player2ScoreElem.textContent = String(this.gameState.players[1].score);
      }
    }
  }

  render() {
    if (this.ctx == null || this.canvas == null) {
      return;
    }
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Büyülü gökyüzü arka planı
    const skyGradient = this.ctx.createRadialGradient(
      this.canvas.width / 2,
      this.canvas.height / 2,
      0,
      this.canvas.width / 2,
      this.canvas.height / 2,
      this.canvas.width
    );
    skyGradient.addColorStop(0, "#1a1a3e");
    skyGradient.addColorStop(0.5, "#2d1b4e");
    skyGradient.addColorStop(1, "#0f0f23");
    this.ctx.fillStyle = skyGradient;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // NEW: Show waiting for opponent message in online mode
    if (this.waitingForOpponent && this.gameMode === "online") {
      this.ctx.fillStyle = "#FFFFFF";
      this.ctx.font = "48px Arial";
      this.ctx.textAlign = "center";
      this.ctx.shadowColor = "#FFD700";
      this.ctx.shadowBlur = 20;
      this.ctx.fillText("Rakip Aranıyor...", this.canvas.width / 2, this.canvas.height / 2);
      return;
    }

    // Oyun bittiğinde kazandın/kaybettin mesajını göster
    if (this.gameState && this.gameState.winner) {
      const myId = this.myPlayerIdAtMatch || this.playerId;
      const youWon = this.gameState.winner === myId;
      const message = youWon ? "KAZANDIN!" : "KAYBETTIN!";
      
      this.ctx.fillStyle = "#FFFFFF";
      this.ctx.font = "72px Arial";
      this.ctx.textAlign = "center";
      this.ctx.shadowColor = youWon ? "#FFD700" : "#FF6B6B";
      this.ctx.shadowBlur = 20;
      this.ctx.fillText(message, this.canvas.width / 2, this.canvas.height / 2);
      return;
    }

    // Yıldızlar kaldırıldı - paralel noktalar artık görünmeyecek
    this.ctx.globalAlpha = 1;

    // NEW: Show countdown if active
    if (this.gameState && this.gameState.countdown && this.gameState.countdown > 0) {
      this.ctx.fillStyle = "#FFFFFF";
      this.ctx.font = "72px Arial";
      this.ctx.textAlign = "center";
      this.ctx.shadowColor = "#FFD700";
      this.ctx.shadowBlur = 20;
      this.ctx.fillText(this.gameState.countdown.toString(), this.canvas.width / 2, this.canvas.height / 2);
      this.ctx.shadowBlur = 0;
      return; // Don't render game elements during countdown
    }

    // Büyülü parçacıklar
    this.magicParticles.forEach((particle) => {
      const alpha = particle.life / particle.maxLife;
      if (this.ctx) {
        this.ctx.globalAlpha = alpha * 0.7;
        this.ctx.fillStyle = particle.color;
        this.ctx.shadowColor = particle.color;
        this.ctx.shadowBlur = 10;
        this.ctx.beginPath();
        this.ctx.arc(particle.x, particle.y, 2, 0, 2 * Math.PI);
        this.ctx.fill();
      }
    });
    this.ctx.shadowBlur = 0;
    this.ctx.globalAlpha = 1;

    // Golden Snitch (ball) trail
    if (this.ballTrail.length > 1) {
      for (let i = 1; i < this.ballTrail.length; i++) {
        const current = this.ballTrail[i];
        const previous = this.ballTrail[i - 1];
        const alpha = i / this.ballTrail.length;

        this.ctx.strokeStyle = `rgba(255, 215, 0, ${alpha * 0.8})`;
        this.ctx.lineWidth = 3;
        this.ctx.shadowColor = "#FFD700";
        this.ctx.shadowBlur = 15;
        this.ctx.beginPath();
        this.ctx.moveTo(previous.x, previous.y);
        this.ctx.lineTo(current.x, current.y);
        this.ctx.stroke();
      }
    }

    // Büyücü asaları (paddles)
    if (this.gameState == null) {
      return;
    }
    this.gameState.players.forEach((player, index) => {
      const paddle = player.paddle;

      // Asa gövdesi
      if (this.ctx) {
        const wandGradient = this.ctx.createLinearGradient(
          paddle.x,
          paddle.y,
          paddle.x + paddle.width,
          paddle.y + paddle.height
        );
        if (index === 0) {
          wandGradient.addColorStop(0, "#8B4513");
          wandGradient.addColorStop(0.5, "#A0522D");
          wandGradient.addColorStop(1, "#CD853F");
        } else {
          wandGradient.addColorStop(0, "#2F4F4F");
          wandGradient.addColorStop(0.5, "#696969");
          wandGradient.addColorStop(1, "#A9A9A9");
        }

        this.ctx.fillStyle = wandGradient;
        this.ctx.shadowColor = index === 0 ? "#FF6B6B" : "#4ECDC4";
        this.ctx.shadowBlur = 20;
        this.ctx.beginPath();
        this.ctx.roundRect(paddle.x, paddle.y, paddle.width, paddle.height, 5);
        this.ctx.fill();
      }

      // Asa ucundaki büyülü parıltı
      const tipX = index === 0 ? paddle.x + paddle.width : paddle.x;
      const tipY = paddle.y + paddle.height / 2;

      if (this.ctx) {
        this.ctx.fillStyle = index === 0 ? "#FF6B6B" : "#4ECDC4";
        this.ctx.shadowBlur = 25;
        this.ctx.beginPath();
        this.ctx.arc(tipX, tipY, 3, 0, 2 * Math.PI);
        this.ctx.fill();
      }
    });

    // Şimşekler
    this.lightningBolts.forEach((bolt) => {
      const alpha = bolt.life / 15;
      if (this.ctx) {
        this.ctx.strokeStyle = `rgba(173, 216, 230, ${alpha})`;
        this.ctx.lineWidth = bolt.intensity;
        this.ctx.shadowColor = "#ADD8E6";
        this.ctx.shadowBlur = 20;

        this.ctx.beginPath();
        this.ctx.moveTo(bolt.startX, bolt.startY);
        this.ctx.lineTo(bolt.endX, bolt.endY);
        this.ctx.stroke();
      }

      // Şimşek dalları
      bolt.branches.forEach((branch) => {
        if (this.ctx) {
          this.ctx.lineWidth = branch.intensity;
          this.ctx.beginPath();
          this.ctx.moveTo(bolt.startX, bolt.startY);
          this.ctx.lineTo(branch.x, branch.y);
          this.ctx.stroke();
        }
      });
    });

    // Kıvılcımlar
    this.sparkles.forEach((sparkle) => {
      const alpha = sparkle.life / 60;
      if (this.ctx) {
        this.ctx.fillStyle = sparkle.color;
        this.ctx.globalAlpha = alpha;
        this.ctx.shadowColor = sparkle.color;
        this.ctx.shadowBlur = 15;
        this.ctx.beginPath();
        this.ctx.arc(sparkle.x, sparkle.y, sparkle.size, 0, 2 * Math.PI);
        this.ctx.fill();
      }
    });

    // Golden Snitch (ball)
    if (!this.gameState) {
      return;
    }
    const ball = this.gameState.ball;
    this.ctx.globalAlpha = 1;
    this.ctx.shadowColor = "#FFD700";
    this.ctx.shadowBlur = 25;

    // Ana top gövdesi
    const ballGradient = this.ctx.createRadialGradient(
      ball.x - ball.radius * 0.3,
      ball.y - ball.radius * 0.3,
      0,
      ball.x,
      ball.y,
      ball.radius
    );
    ballGradient.addColorStop(0, "#FFD700");
    ballGradient.addColorStop(0.7, "#FFA500");
    ballGradient.addColorStop(1, "#FF8C00");

    this.ctx.fillStyle = ballGradient;
    this.ctx.beginPath();
    this.ctx.arc(ball.x, ball.y, ball.radius, 0, 2 * Math.PI);
    this.ctx.fill();

    // Reset shadow effects
    this.ctx.shadowColor = "transparent";
    this.ctx.shadowBlur = 0;
    this.ctx.globalAlpha = 1;
  }

  // NEW: unified token retrieval
  private getAuthToken(): string | null {
    try {
      const win: any = typeof window !== 'undefined' ? window : {};
      if (this.authToken) return this.authToken;
      if (win.__authToken) return win.__authToken;
      const ls =
        localStorage.getItem('authToken') ||
        localStorage.getItem('accessToken') ||
        localStorage.getItem('token');
      if (ls) return ls;
      const m = document.cookie.match(/(?:^|;\s*)authToken=([^;]+)/);
      if (m) return decodeURIComponent(m[1]);
      return null;
    } catch {
      return null;
    }
  }

  // NEW: UI helpers for showing/hiding controls and score
  private hideGameControls() {
    const controls = document.getElementById('gameControls');
    if (controls) {
      controls.style.display = 'none';
    }

    // Also hide any mode-specific buttons
    const multiplayerBtn = document.getElementById('multiplayerBtn');
    if (multiplayerBtn) multiplayerBtn.remove();
    const onlineButtonsContainer = document.getElementById('onlineButtonsContainer');
    if (onlineButtonsContainer) onlineButtonsContainer.remove();
    const backBtn = document.getElementById('backToMenuBtn');
    if (backBtn) backBtn.remove();
  }

  private showGameControls() {
    const controls = document.querySelector('.flex.justify-center.space-x-6.mb-8') as HTMLElement;
    if (!controls) return;
    
    // Don't automatically show controls here - let mode-specific methods handle it
    // This prevents controls from appearing inappropriately
  }

  private hideLocalScoreDisplay() {
    const localScoreSection = document.getElementById('localScoreSection');
    if (localScoreSection) (localScoreSection as HTMLElement).style.display = 'none';
  }

  private showLocalScoreDisplay() {
    const localScoreSection = document.getElementById('localScoreSection');
    if (localScoreSection) (localScoreSection as HTMLElement).style.display = 'block';
  }

  private hideOnlineScoreDisplay() {
    const onlineScoreSection = document.getElementById('onlineScoreSection');
    if (onlineScoreSection) (onlineScoreSection as HTMLElement).style.display = 'none';
  }
  // NEW: Show play with friend button (only for online mode)
  // private showPlayWithFriendButton() {
  //   // Remove existing button if any
  //   const existingBtn = document.getElementById('playWithFriendBtn');
  //   if (existingBtn) existingBtn.remove();

  //   const lang = window.languages?.[window.currentLanguage!] || {};
  //   const playWithFriendBtn = document.createElement('button');
  //   playWithFriendBtn.id = 'playWithFriendBtn';
  //   playWithFriendBtn.className = 'bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 px-8 py-3 rounded-xl font-semibold text-lg transition-all duration-200 transform hover:scale-105 shadow-lg';
  //   playWithFriendBtn.setAttribute('data-lang', 'playWithFriend');
  //   playWithFriendBtn.textContent = lang.playWithFriend || '👥 Arkadaşınla Oyna';
    
  //   playWithFriendBtn.addEventListener('click', async () => {
  //     const modal = document.getElementById('friendSelectModal');
  //     if (modal) {
  //       // Load friends list and show modal
  //       if ((window as any).loadFriendsForGame) {
  //         await (window as any).loadFriendsForGame();
  //       }
  //       modal.classList.remove('hidden');
  //       modal.classList.add('flex');
  //     }
  //   });

  //   // Insert before the online score section (alongside the multiplayerBtn)
  //   const onlineScoreSection = document.getElementById('onlineScoreSection');
  //   if (onlineScoreSection && onlineScoreSection.parentElement) {
  //     onlineScoreSection.parentElement.insertBefore(playWithFriendBtn, onlineScoreSection);
  //     // Style the button to be centered and have proper spacing
  //     (playWithFriendBtn as HTMLElement).style.display = 'block';
  //     (playWithFriendBtn as HTMLElement).style.margin = '0 auto 1.5rem auto';
  //     (playWithFriendBtn as HTMLElement).style.textAlign = 'center';
  //   }
  // }

  private showOnlineScoreDisplay() {
    const onlineScoreSection = document.getElementById('onlineScoreSection');
    if (onlineScoreSection) (onlineScoreSection as HTMLElement).style.display = 'block';
  }

  private showGameInterface() {
    if (this.canvas) this.canvas.style.display = 'block';
    this.showGameControls();
    // Don't automatically show score display here - let mode-specific methods handle it
  }

  // private showScoreDisplay() {
  //   // This method is kept for compatibility but now delegates to mode-specific methods
  //   if (this.gameMode === 'local') {
  //     this.showLocalScoreDisplay();
  //   } else {
  //     this.showOnlineScoreDisplay();
  //   }
  // }

  private hideScoreDisplay() {
    // Hide both score displays
    this.hideLocalScoreDisplay();
    this.hideOnlineScoreDisplay();
  }

  private addBackToMenuButton() {
    const existing = document.getElementById('backToMenuBtn');
    if (existing) existing.remove();

    const lang = window.languages?.[window.currentLanguage!] || {};
    
    const backBtn = document.createElement('button');
    backBtn.id = 'backToMenuBtn';
    backBtn.textContent = `← ${lang.backToMenu || "Ana Menü"}`;
    backBtn.className = 'bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 px-6 py-2 rounded-lg font-semibold transition-all duration-200 transform hover:scale-105 shadow-lg';
    backBtn.addEventListener('click', () => this.backToMenu());

    // For local mode, move controls and score above the online score section
    if (window.__gameClient && window.__gameClient.gameMode === 'local') {
      const controls = document.querySelector('.flex.justify-center.space-x-6.mb-8');
      const localScoreSection = document.getElementById('localScoreSection');
      const onlineScoreSection = document.getElementById('onlineScoreSection');
      if (!controls || !onlineScoreSection) return;
      (controls as HTMLElement).style.display = 'flex';
      
      if (onlineScoreSection.parentElement) {
        onlineScoreSection.parentElement.insertBefore(controls, onlineScoreSection);
        if (localScoreSection) {
          onlineScoreSection.parentElement.insertBefore(localScoreSection, onlineScoreSection);
        }
      }
    }

    if (this.gameMode === 'online') {
      // Online mod için onlineScoreSection'dan önce ekle
      const onlineScoreSection = document.getElementById('onlineScoreSection');
      if (onlineScoreSection && onlineScoreSection.parentElement) {
        onlineScoreSection.parentElement.insertBefore(backBtn, onlineScoreSection);
        (backBtn as HTMLElement).style.margin = '0 auto 1.5rem auto';
        (backBtn as HTMLElement).style.display = 'block';
        (backBtn as HTMLElement).style.textAlign = 'center';
      }
    } else if ((this.gameMode as any) === 'tournament') {
      // Turnuva mod için onlineScoreSection'dan önce ekle
      const onlineScoreSection = document.getElementById('onlineScoreSection');
      if (onlineScoreSection && onlineScoreSection.parentElement) {
        onlineScoreSection.parentElement.insertBefore(backBtn, onlineScoreSection);
        (backBtn as HTMLElement).style.margin = '0 auto 1.5rem auto';
        (backBtn as HTMLElement).style.display = 'block';
        (backBtn as HTMLElement).style.textAlign = 'center';
      }
    } else {
      // Diğer modlar için eski konum
      const controls = document.querySelector('.flex.justify-center.space-x-6.mb-8');
      if (controls && controls.parentElement) {
        controls.parentElement.insertBefore(backBtn, controls);
        (backBtn as HTMLElement).style.margin = '0 auto 1rem auto';
        (backBtn as HTMLElement).style.display = 'block';
        (backBtn as HTMLElement).style.textAlign = 'center';
      }
    }
  }

  destroy() {
    console.log("PongGameClient.destroy() called");
    this.isDestroyed = true;

    // Stop local game
    this.pauseGame();

    // Clean up WebSocket with proper disconnect message and forced close
    if (this.ws) {
      console.log("Destroying WebSocket connection");
      
      try { 
        if (this.ws.readyState === WebSocket.OPEN) { 
          // Try to send disconnect message but don't wait
          this.ws.send(JSON.stringify({ type: 'disconnect_player' }));
          console.log("Sent disconnect_player message");
        } 
      } catch (e) {
        console.log("Failed to send disconnect message:", e);
      }
      
      // Remove event handlers to prevent them from firing
      this.ws.onclose = null;
      this.ws.onerror = null;
      this.ws.onmessage = null;
      
      // Force close
      try { 
        this.ws.close(1000, 'Client destroyed');
        console.log("WebSocket closed with code 1000");
      } catch (e) {
        console.log("Failed to close WebSocket:", e);
      }
      
      this.ws = null;
      this.wsConnecting = false;
    }

    // Clear all intervals
    if (this.inputLoop) { 
      clearInterval(this.inputLoop); 
      this.inputLoop = null;
      console.log("Input loop cleared");
    }
    if (this.multiplayerEffectLoop) { 
      clearInterval(this.multiplayerEffectLoop); 
      this.multiplayerEffectLoop = null;
      console.log("Multiplayer effect loop cleared");
    }
    if (this.gameLoop) {
      clearInterval(this.gameLoop);
      this.gameLoop = null;
      console.log("Game loop cleared");
    }

    // Reset ALL state variables
    this.gameMode = 'menu' as any;
    this.isMultiplayer = false;
    this.connectionId = null;
    this.gameId = null;
    this.playerId = null;
    this.gameEnded = false;
    this.myPlayerIdAtMatch = null;
    this.tournamentId = null;
    this.tournamentBracket = null;
    this.pendingMessages = [];
    this.waitingForOpponent = false; // NEW: Reset waiting flag

    // Clear UI elements if they exist
    try {
      const multiplayerBtn = document.getElementById('multiplayerBtn');
      if (multiplayerBtn) multiplayerBtn.remove();
      const backBtn = document.getElementById('backToMenuBtn');
      if (backBtn) backBtn.remove();
      const tScreen = document.getElementById('tournamentScreen');
      if (tScreen) tScreen.remove();
     const modeScreen = document.getElementById('modeSelectionScreen');
      if (modeScreen) modeScreen.remove();
    } catch (e) {
      console.log("Error cleaning UI elements:", e);
    }

    console.log("PongGameClient destruction completed");
  }

  // NEW: Public method to check if client is in online mode
  public isOnlineMode(): boolean {
    return this.gameMode === 'online';
  }

  private backToMenu() {
    // NEW: Use destroy if we're completely done, otherwise just cleanup
    if (this.isDestroyed) return;
    
    console.log("backToMenu called - starting cleanup");
    
    // FIRST: Set mode to menu to prevent any reconnection attempts
    this.gameMode = 'menu' as any;
    console.log("Game mode set to menu");

    // Stop local game
    this.pauseGame();

    // Clean up WebSocket with proper disconnect message and forced close
    if (this.ws) {
      console.log("Cleaning up WebSocket connection");
      
      try { 
        if (this.ws.readyState === WebSocket.OPEN) { 
          this.sendWebSocketMessage('disconnect_player'); 
          console.log("Sent disconnect_player message");
        } 
      } catch (e) {
        console.log("Failed to send disconnect message:", e);
           }
      
      // Remove event handlers to prevent them from firing
      this.ws.onclose = null;
      this.ws.onerror = null;
      this.ws.onmessage = null;
      
      // Force close with normal code
      try { 
        this.ws.close(1000, 'User returned to menu');
        console.log("WebSocket closed with code 1000");
      } catch (e) {
        console.log("Failed to close WebSocket:", e);
      }
      
      this.ws = null;
      this.wsConnecting = false;
    }

    // Clear all intervals
    if (this.inputLoop) { 
      clearInterval(this.inputLoop); 
      this.inputLoop = null;
      console.log("Input loop cleared");
    }
    if (this.multiplayerEffectLoop) { 
      clearInterval(this.multiplayerEffectLoop); 
      this.multiplayerEffectLoop = null; 
      console.log("Multiplayer effect loop cleared");
    }

    // Reset ALL state variables
    this.isMultiplayer = false;
    this.connectionId = null;
    this.gameId = null;
    this.playerId = null;
    this.gameEnded = false;
    this.myPlayerIdAtMatch = null;
    this.tournamentId = null;
    this.tournamentBracket = null;
    this.pendingMessages = [];
    this.waitingForOpponent = false;

    // Remove extra UI elements including friend button
    const multiplayerBtn = document.getElementById('multiplayerBtn');
    if (multiplayerBtn) multiplayerBtn.remove();
    const onlineButtonsContainer = document.getElementById('onlineButtonsContainer');
    if (onlineButtonsContainer) onlineButtonsContainer.remove();
    const backBtn = document.getElementById('backToMenuBtn');
    if (backBtn) backBtn.remove();
    const tScreen = document.getElementById('tournamentScreen');
    if (tScreen) tScreen.remove();
    this.hideMobileControls(); // NEW: Hide mobile controls when returning to menu

    // Reset scores for both displays
    const p1 = document.getElementById('player1Score'); 
    if (p1) p1.textContent = '0';
    const p2 = document.getElementById('player2Score'); 
    if (p2) p2.textContent = '0';
    const op1 = document.getElementById('onlinePlayer1Score'); 
    if (op1) op1.textContent = '0';
    const op2 = document.getElementById('onlinePlayer2Score'); 
    if (op2) op2.textContent = '0';
    const on1 = document.getElementById('onlinePlayer1Name'); 
    if (on1) on1.textContent = 'Oyuncu 1';
    const on2 = document.getElementById('onlinePlayer2Name'); 
    if (on2) on2.textContent = 'Oyuncu 2';

    // Update debug info
    this.updateDebugInfo({ 
      wsStatus: "Disconnected", 
      connectionId: "None", 
      gameId: "None", 
      playerId: "None" 
    });

    console.log("All cleanup completed, showing mode selection");
    this.showConnectionStatus('Ana menüye dönüldü 🏠', 'info');
    this.showModeSelection();
  }

  // NEW: Render tournament bracket
  private renderTournamentParticipants() {
    const list = document.getElementById('participantsList');
    if (!list) return;
    list.innerHTML = '';
    const players = (this.tournamentBracket?.players || []) as any[];
    const my = this.connectionId;
    players.forEach(p => {
      const li = document.createElement('li');
      const name = p.username || (p.connectionId?.slice(0,6));
      li.textContent = name + (my && p.connectionId === my ? ' (Sen)' : '');
      list.appendChild(li);
    });
  }

  private renderTournamentBracket() {
    const container = document.getElementById('tournamentBracket');
    const info = document.getElementById('currentTournamentInfo');
    if (!container) return;
    if (!this.tournamentBracket) {
      container.innerHTML = '<div class="opacity-75">Henüz turnuva bilgisi yok.</div>';
      return;
    }
    if (info) {
      const t = this.tournamentBracket;
      (info as HTMLElement).textContent = `Turnuva: ${t.id} • Boyut: ${t.size} • Durum: ${t.state}`;
    }

    const matches = (this.tournamentBracket.matches || []) as any[];
    const roundsMap: Record<number, any[]> = {};
    let maxRound = 0;
    matches.forEach((m: any) => { (roundsMap[m.round] = roundsMap[m.round] || []).push(m); maxRound = Math.max(maxRound, m.round); });

    const columns: string[] = [];
    for (let r = 1; r <= maxRound; r++) {
      const list = roundsMap[r] || [];
      const roundTitle = (r === 1 && maxRound === 3) ? 'Çeyrek Final' : (r === maxRound ? 'Final' : 'Yarı Final');
      const col = `
        <div class="space-y-3">
          <div class="text-center font-semibold text-indigo-300">${roundTitle}</div>
          ${list.map((m: any) => {
            const a = m.players?.[0]; const b = m.players?.[1]; const w = m.winner;
            const nA = a ? (a.username || a.connectionId.slice(0,6)) : 'Bekleniyor';
            const nB = b ? (b.username || b.connectionId.slice(0,6)) : 'Bekleniyor';
            const winA = w && a && w.connectionId === a.connectionId;
            const winB = w && b && w.connectionId === b.connectionId;
            return `
              <div class="match-card bg-gray-800/60 border border-gray-700 rounded p-3 text-sm ${ ((a && a.connectionId === this.connectionId) || (b && b.connectionId === this.connectionId)) ? 'my-path' : '' }">
                <div class="flex justify-between">
                  <span class="${winA ? 'text-green-400 font-bold' : ''}">${nA}</span>
                  <span class="opacity-60">vs</span>
                  <span class="${winB ? 'text-green-400 font-bold' : ''}">${nB}</span>
                </div>
                ${w ? `<div class=\"mt-1 text-xs text-green-400\">Kazanan: ${(w.username || w.connectionId.slice(0,6))}</div>` : ''}
              </div>`;
          }).join('')}
        </div>`;
      columns.push(col);
    }
    container.innerHTML = columns.join('');
  }

  // Helper: treat online and tournament as netplay modes
  private isNetplay(): boolean {
    return this.gameMode === 'online' || (this.gameMode as any) === 'tournament';
  }

  // NEW: Show mobile controls
  private showMobileControls() {
    const mobileControls = document.getElementById('mobileControls');
    if (!mobileControls) return;

    // Only show on mobile devices (width <= 768px)
    if (window.innerWidth <= 768) {
      mobileControls.style.display = 'block';
      // Optionally, you can adjust which buttons are enabled based on mode
    }
  }

  // NEW: Hide mobile controls
  private hideMobileControls() {
    const mobileControls = document.getElementById('mobileControls');
    if (mobileControls) {
      mobileControls.style.display = 'none';
    }
  }

  // NEW: Find multiplayer game (called by "Rakip Ara" button)
  public findMultiplayerGame(): void {
    if (this.isOnlineMode()) {
      this.showConnectionStatus("Rakip aranıyor... ⏳", "info");
      this.sendWebSocketMessage("find_game");
      this.waitingForOpponent = true;
      this.render();
    }
  }
}
