interface Player {
  id: string;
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
}

class PongGameClient {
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

  private multiplayerEffectLoop: number | null;
  private inputLoop: number | null;
  private gameLoop: number | null;
  private authToken?: string; // NEW: hold provided token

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

  showModeSelection() {
    // Canvas'ı gizle, mod seçim ekranını göster
    if (this.canvas) {
      this.canvas.style.display = "none";
    }
    this.hideGameControls();
    this.hideScoreDisplay();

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
    modeScreen.innerHTML = `
      <div class="game-card rounded-2xl p-8 max-w-md mx-auto">
        <h3 class="text-3xl font-bold mb-6 text-center text-purple-300">🎮 Oyun Modu Seçin</h3>
        <div class="space-y-4">
          <button id="localModeBtn" class="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 px-8 py-4 rounded-xl font-semibold text-lg transition-all duration-200 transform hover:scale-105 shadow-lg">
            🏠 Yerel Oyun (2 Kişi)
            <div class="text-sm opacity-75 mt-1">Aynı bilgisayarda arkadaşınla oyna</div>
          </button>
          <button id="onlineModeBtn" class="w-full bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 px-8 py-4 rounded-xl font-semibold text-lg transition-all duration-200 transform hover:scale-105 shadow-lg">
            🌐 Online Oyun
            <div class="text-sm opacity-75 mt-1">İnternette rastgele rakiple oyna</div>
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
  }

  startLocalMode() {
    this.gameMode = "local";
    this.isMultiplayer = false;

    // Mod seçim ekranını kaldır
    const modeScreen = document.getElementById("modeSelectionScreen");
    if (modeScreen) {
      modeScreen.remove();
    }

    // Game UI'ını göster
    this.showGameInterface();
    this.initializeLocalGame();
    this.addBackToMenuButton();

    this.showConnectionStatus("Yerel oyun modu başlatıldı! 🏠", "success");
  }

  startOnlineMode() {
    this.gameMode = "online";
    this.isMultiplayer = true;

    // Mod seçim ekranını kaldır
    const modeScreen = document.getElementById("modeSelectionScreen");
    if (modeScreen) {
      modeScreen.remove();
    }

    // Game UI'ını göster
    this.showGameInterface();
    this.addBackToMenuButton();

    // WebSocket bağlantısını başlat
    this.connectWebSocket();
    this.showConnectionStatus("Online moda geçiliyor... 🌐", "info");
  }

  showGameInterface() {
    // Canvas'ı göster
    if (this.canvas) {
      this.canvas.style.display = "block";
    }
    this.showGameControls();
    this.showScoreDisplay();
  }

  hideGameControls() {
    const controls = document.querySelector(".flex.justify-center.space-x-4.mb-8");
    if (controls) {
      (controls as HTMLElement).style.display = "none";
    }
  }

  showGameControls() {
    const controls = document.querySelector(".flex.justify-center.space-x-4.mb-8");
    if (controls) {
      (controls as HTMLElement).style.display = "flex";
      
      // Online modda olan multiplayer butonunu kaldır
      const multiplayerBtn = controls.querySelector("button:last-child");
      if (multiplayerBtn && multiplayerBtn.textContent?.includes("Online Oyun Bul")) {
        multiplayerBtn.remove();
      }
      
      // Online modda multiplayer butonu ekle
      if (this.gameMode === "online") {
        let multiplayerBtn = document.getElementById('multiplayerBtn');
        if (!multiplayerBtn) {
          multiplayerBtn = document.createElement("button");
          multiplayerBtn.id = 'multiplayerBtn';
          multiplayerBtn.textContent = "🔍 Rakip Ara";
          multiplayerBtn.className =
            "bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 px-8 py-3 rounded-xl font-semibold text-lg transition-all duration-200 transform hover:scale-105 shadow-lg";
          multiplayerBtn.addEventListener("click", () => {
            this.findMultiplayerGame();
          });
          controls.appendChild(multiplayerBtn);
        }
        
        // Online modda gereksiz butonları gizle
        const startBtn = document.getElementById("startBtn");
        if (startBtn) startBtn.style.display = "none";
        const pauseBtn = document.getElementById("pauseBtn");
        if (pauseBtn) pauseBtn.style.display = "none";
        const resetBtn = document.getElementById("resetBtn");
        if (resetBtn) resetBtn.style.display = "none";
      } else {
        // Yerel modda butonları göster
        const startBtn = document.getElementById("startBtn");
        if (startBtn) startBtn.style.display = "inline-block";
        const pauseBtn = document.getElementById("pauseBtn");
        if (pauseBtn) pauseBtn.style.display = "inline-block";
        const resetBtn = document.getElementById("resetBtn");
        if (resetBtn) resetBtn.style.display = "inline-block";
      }
    }
  }

  hideScoreDisplay() {
    const scoreDisplay = document.querySelector(
      ".flex.justify-center.items-center.space-x-12"
    );
    if (scoreDisplay && scoreDisplay.parentElement) {
      (scoreDisplay.parentElement as HTMLElement).style.display = "none";
    }
  }

  showScoreDisplay() {
    const scoreDisplay = document.querySelector(
      ".flex.justify-center.items-center.space-x-12"
    );
    if (scoreDisplay && scoreDisplay.parentElement) {
      (scoreDisplay.parentElement as HTMLElement).style.display = "block";
    }
  }

  addBackToMenuButton() {
    // Varsa eski butonu kaldır
    const existingBackBtn = document.getElementById("backToMenuBtn");
    if (existingBackBtn) {
      existingBackBtn.remove();
    }

    const backBtn = document.createElement("button");
    backBtn.id = "backToMenuBtn";
    backBtn.textContent = "← Ana Menü";
    backBtn.className =
      "bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 px-6 py-2 rounded-lg font-semibold transition-all duration-200 transform hover:scale-105 shadow-lg";
    backBtn.addEventListener("click", () => {
      this.backToMenu();
    });

    // Game controls'un üstüne ekle
    const controls = document.querySelector(".flex.justify-center.space-x-4.mb-8");
    if (controls && controls.parentElement) {
      controls.parentElement.insertBefore(backBtn, controls);
      // Margin ekle
      backBtn.style.marginBottom = "1rem";
      backBtn.style.textAlign = "center";
      backBtn.style.display = "block";
      backBtn.style.margin = "0 auto 1rem auto";
    }
  }

  backToMenu() {
    // Oyunu durdur
    this.pauseGame();
    
    // WebSocket bağlantısını kes
    if (this.ws) {
      // Server'a disconnect mesajı gönder
      if (this.ws.readyState === WebSocket.OPEN) {
        this.sendWebSocketMessage('disconnect_player');
      }
      this.ws.close();
      this.ws = null;
    }
    
    // Interval'ları temizle
    if (this.inputLoop) {
      clearInterval(this.inputLoop);
      this.inputLoop = null;
    }
    
    if (this.multiplayerEffectLoop) {
      clearInterval(this.multiplayerEffectLoop);
      this.multiplayerEffectLoop = null;
    }
    
    // Oyun durumunu sıfırla
    this.gameMode = "menu";
    this.isMultiplayer = false;
    this.connectionId = null;
    this.gameId = null;
    this.playerId = null;
    
    // Remove multiplayer button if exists
    const multiplayerBtn = document.getElementById('multiplayerBtn');
    if (multiplayerBtn) {
      multiplayerBtn.remove();
    }
    
    // Back to menu butonunu kaldır
    const backBtn = document.getElementById("backToMenuBtn");
    if (backBtn) {
      backBtn.remove();
    }
    
    // Skorları sıfırla
    const player1Score = document.getElementById("player1Score");
    const player2Score = document.getElementById("player2Score");
    if (player1Score) player1Score.textContent = "0";
    if (player2Score) player2Score.textContent = "0";
    
    this.showConnectionStatus("Ana menüye dönüldü 🏠", "info");
    this.showModeSelection();
  }

  // NEW: unified token retrieval
  private getAuthToken(): string | null {
    try {
      const win: any = typeof window !== 'undefined' ? window : {};
      if (this.authToken) return this.authToken;
      if (win.__authToken) return win.__authToken;
      const ls =
        localStorage.getItem("authToken") ||
        localStorage.getItem("accessToken") ||
        localStorage.getItem("token");
      if (ls) return ls;
      const m = document.cookie.match(/(?:^|;\s*)authToken=([^;]+)/);
      if (m) return decodeURIComponent(m[1]);
      return null;
    } catch {
      return null;
    }
  }

  connectWebSocket() {
    // Sadece online modda bağlan
    if (this.gameMode !== "online") {
      return;
    }

    const token = this.getAuthToken(); // unified
    if (!token) {
      console.error("No access token found. Please login first.");
      this.showConnectionStatus("Giriş yapmanız gerekiyor! 🔐", "error");
      return;
    }

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const host = window.location.host;

    // Try without trailing slash first, then with trailing slash
    const candidates = [
      `${protocol}//${host}/ws?token=${encodeURIComponent(token)}`,
      `${protocol}//${host}/ws/?token=${encodeURIComponent(token)}`
    ];

    const tryConnect = (urls: string[]) => {
      if (!urls.length) {
        this.showConnectionStatus("WebSocket bağlanamadı ❌", "error");
        this.updateDebugInfo({ wsStatus: "Disconnected" });
        return;
      }

      const url = urls[0];
      console.log("Connecting to WebSocket with token:", url);
      this.updateDebugInfo({ wsStatus: "Connecting..." });

      const ws = new WebSocket(url);
      let opened = false;

      const attachNormalHandlers = () => {
        this.ws = ws;
        this.ws.onmessage = (event) => {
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
          if (event.code === 1008) {
            this.showConnectionStatus("Kimlik doğrulama başarısız! 🔐", "error");
            localStorage.removeItem("authToken");
            setTimeout(() => (window.location.href = "/login"), 2000);
          } else {
            this.showConnectionStatus(`Bağlantı kesildi (${event.code}) ❌`, "error");
            this.updateDebugInfo({ wsStatus: "Disconnected" });
            if (event.code !== 1000 && this.gameMode === "online") {
              setTimeout(() => {
                console.log("Attempting to reconnect...");
                this.connectWebSocket();
              }, 3000);
            }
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
        console.log("WebSocket connected successfully");
        this.showConnectionStatus("WebSocket bağlandı ✅", "success");
        this.updateDebugInfo({ wsStatus: "Connected" });
        attachNormalHandlers();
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

      case "player_disconnected":
        this.showConnectionStatus(data.message + " 😞", "warning");
        this.isMultiplayer = false;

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
        break;

      case "join_error":
        this.showConnectionStatus(
          "Oyuna katılamadı: " + data.error + " ❌",
          "error"
        );
        break;

      case 'already_in_game':
        this.showConnectionStatus(data.message + ' ⚠️', 'warning');
        break;
      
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
    if (this.gameMode !== "online" || !serverGameState) return;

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

    // Skorları güncelle
    if (serverGameState.players.length >= 2) {
      const player1 = serverGameState.players[0];
      const player2 = serverGameState.players[1];
      if (player1.score !== undefined) {
        const player1ScoreElem = document.getElementById("player1Score");
        if (player1ScoreElem) {
          player1ScoreElem.textContent = String(player1.score);
        }
      }
      if (player2.score !== undefined) {
        const player2ScoreElem = document.getElementById("player2Score");
        if (player2ScoreElem) {
          player2ScoreElem.textContent = String(player2.score);
        }
      }
    }

    // Kazanan kontrolü
    if (serverGameState.winner) {
      const winnerText =
        serverGameState.winner === this.playerId
          ? "Kazandın! 🎉"
          : "Kaybettin! 😢";
      this.showConnectionStatus(
        winnerText,
        serverGameState.winner === this.playerId ? "success" : "error"
      );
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
    if (this.gameMode !== "online") return;

    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      const message = { type, ...data };
      this.ws.send(JSON.stringify(message));
    } else {
      console.warn("WebSocket not ready. ReadyState:", this.ws?.readyState);
      this.showConnectionStatus(
        "WebSocket bağlantısı hazır değil ⚠️",
        "warning"
      );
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
      if (this.gameMode === "online" && this.gameId) {
        // Her aktif tuş için input gönder
        Object.keys(this.inputState).forEach((key) => {
          if (this.inputState[key]) {
            this.sendWebSocketMessage("player_input", {
              input: { key: key, pressed: true },
            });
          }
        });
      }
    }, 33); // 16'dan 33'e çıkardık (30 FPS input gönderimi - daha az sıklıkta)

    document.addEventListener("keydown", (e) => {
      const key = e.key.toLowerCase();
      const wasPressed = this.keys[key];
      this.keys[key] = true;

      // Input state'i güncelle
      if (key in this.inputState) {
        this.inputState[key] = true;
      }

      // Online modda sadece ilk basışta mesaj gönder
      if (this.gameMode === "online" && this.gameId && !wasPressed) {
        this.sendWebSocketMessage("player_input", {
          input: { key: e.key, pressed: true },
        });
      }

      e.preventDefault();
    });

    document.addEventListener("keyup", (e) => {
      const key = e.key.toLowerCase();
      this.keys[key] = false;

      // Input state'i güncelle
      if (key in this.inputState) {
        this.inputState[key] = false;
      }

      // Online modda keyup mesajı gönder
      if (this.gameMode === "online" && this.gameId) {
        this.sendWebSocketMessage("player_input", {
          input: { key: e.key, pressed: false },
        });
      }
      e.preventDefault();
    });
  }

  findMultiplayerGame() {
    // Disable button temporarily
    const findBtn = document.querySelector('button') as HTMLButtonElement; // Adjust selector as needed
    if (findBtn && findBtn.textContent?.includes('Rakip Ara')) {
      findBtn.disabled = true;
      findBtn.textContent = 'Aranıyor...';
      setTimeout(() => {
        findBtn.disabled = false;
        findBtn.textContent = '🔍 Rakip Ara';
      }, 3000);
    }
    
    console.log("Finding multiplayer game...");
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.sendWebSocketMessage("find_game");
      this.showConnectionStatus("Online oyun aranıyor... 🔍", "info");
    } else {
      console.error(
        "WebSocket not connected. ReadyState:",
        this.ws?.readyState
      );
      this.showConnectionStatus(
        "WebSocket bağlantısı yok! Yeniden bağlanıyor... ❌",
        "error"
      );
      this.connectWebSocket();
    }
  }

  initializeLocalGame() {
    // Initialize local game state
    this.gameState = {
      players: [
        {
          id: "player1",
          paddle: {
            x: 10,
            y: 160,
            width: 10,
            height: 80,
            speed: this.paddleSpeed,
          },
          score: 0,
        },
        {
          id: "player2",
          paddle: {
            x: 780,
            y: 160,
            width: 10,
            height: 80,
            speed: this.paddleSpeed,
          },
          score: 0,
        },
      ],
      ball: {
        x: 400,
        y: 200,
        velocityX: 5,
        velocityY: 3,
        radius: 10,
        speed: 8,
      },
      isRunning: false,
    };

    this.render();
  }

  handleInput() {
    // Online modda input server tarafından yönetiliyor
    if (this.gameMode === "online") return;

    if (!this.gameState || !this.gameState.isRunning) return;

    // Local game input handling
    if (this.keys["w"] && this.gameState.players[0].paddle.y > 0) {
      this.gameState.players[0].paddle.y -= this.paddleSpeed;
      if (this.gameState.players[0].paddle.y < 0) {
        this.gameState.players[0].paddle.y = 0;
      }
    }
    if (this.keys["s"] && this.gameState.players[0].paddle.y < 320) {
      this.gameState.players[0].paddle.y += this.paddleSpeed;
      if (this.gameState.players[0].paddle.y > 320) {
        this.gameState.players[0].paddle.y = 320;
      }
    }

    if (this.keys["arrowup"] && this.gameState.players[1].paddle.y > 0) {
      this.gameState.players[1].paddle.y -= this.paddleSpeed;
      if (this.gameState.players[1].paddle.y < 0) {
        this.gameState.players[1].paddle.y = 0;
      }
    }
    if (this.keys["arrowdown"] && this.gameState.players[1].paddle.y < 320) {
      this.gameState.players[1].paddle.y += this.paddleSpeed;
      if (this.gameState.players[1].paddle.y > 320) {
        this.gameState.players[1].paddle.y = 320;
      }
    }
  }

  startGame() {
    if (this.gameMode === "online") {
      this.sendWebSocketMessage("start_game");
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
    if (this.gameMode === "online") return; // Online'da pause server tarafından yönetiliyor

    if (this.gameState) {
      this.gameState.isRunning = false;
    }
    if (this.gameLoop) {
      clearInterval(this.gameLoop);
      this.gameLoop = null;
    }
  }

  resetGame() {
    if (this.gameMode === "online") {
      this.sendWebSocketMessage("reset_game");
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
    const player1ScoreElem = document.getElementById("player1Score");
    if (player1ScoreElem) {
      player1ScoreElem.textContent = String(this.gameState.players[0].score);
    }
    const player2ScoreElem = document.getElementById("player2Score");
    if (player2ScoreElem) {
      player2ScoreElem.textContent = String(this.gameState.players[1].score);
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

    // Yıldızlar
    this.ctx.fillStyle = "#FFFFFF";
    for (let i = 0; i < 50; i++) {
      const x = (i * 31) % this.canvas.width;
      const y = (i * 17) % this.canvas.height;
      const twinkle = Math.sin(this.time + i) * 0.5 + 0.5;
      this.ctx.globalAlpha = twinkle * 0.8;
      this.ctx.beginPath();
      this.ctx.arc(x, y, 1, 0, 2 * Math.PI);
      this.ctx.fill();
    }
    this.ctx.globalAlpha = 1;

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
}
