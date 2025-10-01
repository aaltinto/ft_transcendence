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
  gameId: string;
  players: Player[];
  ball: Ball;
  isRunning: boolean;
  winner?: string;
  countdown?: number; // NEW: Add countdown for game start
}

export class PongGame {
  private gameId: string;
  private players: Player[] = [];
  private ball!: Ball;
  private gameRunning: boolean = false;
  private gameLoop?: NodeJS.Timeout;
  private stateCallback?: (state: GameState) => void;
  private lastBroadcast: number = 0; // Broadcast throttling için
  private countdown: number = 0; // NEW: Track countdown
  private inviteCode?: string; // NEW: Invite code for private games
  
  private readonly CANVAS_WIDTH = 800;
  private readonly CANVAS_HEIGHT = 400;
  private readonly PADDLE_WIDTH = 10;
  private readonly PADDLE_HEIGHT = 80;
  private readonly BALL_RADIUS = 10;
  private readonly PADDLE_SPEED = 5; // 8'den 5'e düşürdük - buradan hızı ayarlayabilirsin
  private readonly BALL_SPEED = 6;

  private activeInputs: Map<string, Set<string>> = new Map(); // Aktif input'ları track et

  constructor(gameId: string) {
    this.gameId = gameId;
    this.initializeGame();
  }

  setStateCallback(callback: (state: GameState) => void) {
    this.stateCallback = callback;
  }

  private broadcastState() {
    if (this.stateCallback) {
      this.stateCallback(this.getGameState());
    }
  }

  private initializeGame() {
    this.players = [];
    this.resetBall();
  }

  private resetBall() {
    this.ball = {
      x: this.CANVAS_WIDTH / 2,
      y: this.CANVAS_HEIGHT / 2,
      velocityX: Math.random() > 0.5 ? this.BALL_SPEED : -this.BALL_SPEED,
      velocityY: (Math.random() - 0.5) * 6,
      radius: this.BALL_RADIUS,
      speed: this.BALL_SPEED
    };
    this.broadcastState();
  }

  addPlayer(username?: string): string | null {
    if (this.players.length >= 2) return null;
    
    const playerId = `player${this.players.length + 1}`;
    const player: Player = {
      id: playerId,
      username: username || `Player ${this.players.length + 1}`, // NEW: Set username
      paddle: {
        x: this.players.length === 0 ? 10 : this.CANVAS_WIDTH - 20,
        y: this.CANVAS_HEIGHT / 2 - this.PADDLE_HEIGHT / 2,
        width: this.PADDLE_WIDTH,
        height: this.PADDLE_HEIGHT,
        speed: this.PADDLE_SPEED
      },
      score: 0
    };
    
    this.players.push(player);
    this.broadcastState();
    return playerId;
  }

  start() {
    if (this.gameRunning || this.gameLoop || this.players.length < 2) {
      return;
    }
    
    this.countdown = 3;
    this.broadcastState();
    
    const countdownInterval = setInterval(() => {
      this.countdown--;
      this.broadcastState();
      
      if (this.countdown <= 0) {
        clearInterval(countdownInterval);
        this.gameRunning = true;
        this.gameLoop = setInterval(() => {
          this.update();
        }, 1000 / 60);
        this.broadcastState();
      }
    }, 1000);
  }

  pause() {
    this.gameRunning = false;
    if (this.gameLoop) {
      clearInterval(this.gameLoop);
      this.gameLoop = undefined;
    }
    this.broadcastState();
  }

  reset() {
    this.pause();
    // Skorları sıfırla ama oyuncuları koru
    this.players.forEach(player => {
      player.score = 0;
      player.paddle.y = this.CANVAS_HEIGHT / 2 - this.PADDLE_HEIGHT / 2;
    });
    this.resetBall();
  }

  private update() {
    // Her update'de tüm oyuncuların paddle'larını güncelle
    for (const player of this.players) {
      this.updatePlayerPaddle(player.id);
    }
    
    // Update ball position
    this.ball.x += this.ball.velocityX;
    this.ball.y += this.ball.velocityY;

    // Ball collision with top and bottom walls
    if (this.ball.y <= this.BALL_RADIUS || this.ball.y >= this.CANVAS_HEIGHT - this.BALL_RADIUS) {
      this.ball.velocityY = -this.ball.velocityY;
      // Çarpışma anında hemen broadcast et (efektler için)
      this.broadcastState();
    }

    // Ball collision with paddles
    if (this.checkPaddleCollisions()) {
      // Paddle çarpışması anında broadcast et (efektler için)
      this.broadcastState();
    }

    // Ball out of bounds (scoring)
    if (this.ball.x <= 0) {
      this.players[1].score++;
      this.resetBall();
      this.broadcastState();
    } else if (this.ball.x >= this.CANVAS_WIDTH) {
      this.players[0].score++;
      this.resetBall();
      this.broadcastState();
    }

    // Check for winner
    if (this.players[0].score >= 5 || this.players[1].score >= 5) {
      this.endGame();
    } else {
      // Throttled broadcast - sadece 45 FPS'de broadcast et (daha responsive)
      const now = Date.now();
      if (now - this.lastBroadcast > 22) { // 22ms = ~45 FPS
        this.lastBroadcast = now;
        this.broadcastState();
      }
    }
  }

  private checkPaddleCollisions(): boolean {
    let collisionOccurred = false;
    
    for (const player of this.players) {
      const paddle = player.paddle;
      
      if (this.ball.x - this.BALL_RADIUS <= paddle.x + paddle.width &&
          this.ball.x + this.BALL_RADIUS >= paddle.x &&
          this.ball.y - this.BALL_RADIUS <= paddle.y + paddle.height &&
          this.ball.y + this.BALL_RADIUS >= paddle.y) {
        
        const ballCenterX = this.ball.x;
        const paddleCenterX = paddle.x + paddle.width / 2;
        
        if ((ballCenterX < paddleCenterX && this.ball.velocityX > 0) ||
            (ballCenterX > paddleCenterX && this.ball.velocityX < 0)) {
          
          this.ball.velocityX = -this.ball.velocityX;
          
          if (ballCenterX < paddleCenterX) {
            this.ball.x = paddle.x - this.BALL_RADIUS - 1;
          } else {
            this.ball.x = paddle.x + paddle.width + this.BALL_RADIUS + 1;
          }
          
          const hitPos = (this.ball.y - (paddle.y + paddle.height / 2)) / (paddle.height / 2);
          this.ball.velocityY = hitPos * 5;
          this.ball.velocityY = Math.max(-8, Math.min(8, this.ball.velocityY));
          
          collisionOccurred = true;
          break;
        }
      }
    }
    
    return collisionOccurred;
  }

  private endGame() {
    this.pause();
    const winner = this.players[0].score >= 5 ? this.players[0] : this.players[1];
    
    if (this.stateCallback) {
      this.stateCallback({
        ...this.getGameState(),
        winner: winner.id
      });
    }
  }

  handlePlayerInput(playerId: string, input: { key: string; pressed: boolean }) {
    const player = this.players.find(p => p.id === playerId);
    if (!player || !this.gameRunning) return;

    // Aktif input'ları track et
    if (!this.activeInputs.has(playerId)) {
      this.activeInputs.set(playerId, new Set());
    }
    
    const playerInputs = this.activeInputs.get(playerId)!;
    const key = input.key.toLowerCase();
    
    if (input.pressed) {
      playerInputs.add(key);
    } else {
      playerInputs.delete(key);
    }
    
    // Paddle'ı hemen hareket ettir
    this.updatePlayerPaddle(playerId);
  }
  
  private updatePlayerPaddle(playerId: string) {
    const player = this.players.find(p => p.id === playerId);
    if (!player) return;
    
    const playerInputs = this.activeInputs.get(playerId);
    if (!playerInputs) return;
    
    const paddle = player.paddle;
    const speed = paddle.speed;
    
    // Yukarı hareket
    if (playerInputs.has('arrowup') || playerInputs.has('w')) {
      if (paddle.y > 0) {
        paddle.y = Math.max(0, paddle.y - speed);
      }
    }
    
    // Aşağı hareket
    if (playerInputs.has('arrowdown') || playerInputs.has('s')) {
      if (paddle.y < this.CANVAS_HEIGHT - paddle.height) {
        paddle.y = Math.min(this.CANVAS_HEIGHT - paddle.height, paddle.y + speed);
      }
    }
  }

  getPlayerCount(): number {
    return this.players.length;
  }

  isGameRunning(): boolean { // Method adını değiştir
    return this.gameRunning;
  }

  getGameState(): GameState {
    return {
      gameId: this.gameId,
      players: this.players,
      ball: this.ball,
      isRunning: this.gameRunning,
      countdown: this.countdown > 0 ? this.countdown : undefined // NEW: Include countdown if active
    };
  }

  // NEW: Invite code methods (already exist but ensure they're public)
  setInviteCode(code: string): void {
    this.inviteCode = code;
  }

  getInviteCode(): string | undefined {
    return this.inviteCode;
  }

  // NEW: Get game ID (already exists)
  getGameId(): string {
    return this.gameId;
  }

  // NEW: Get players array (already exists)
  getPlayers(): Player[] {
    return this.players;
  }
}
