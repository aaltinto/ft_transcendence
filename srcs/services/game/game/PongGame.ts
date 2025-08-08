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
  gameId: string;
  players: Player[];
  ball: Ball;
  isRunning: boolean;
  winner?: string;
}

export class PongGame {
  private gameId: string;
  private players: Player[] = [];
  private ball!: Ball; // Definite assignment assertion
  private isRunning: boolean = false;
  private gameLoop?: NodeJS.Timeout;
  private playerConnections: string[] = [];
  
  private readonly CANVAS_WIDTH = 800;
  private readonly CANVAS_HEIGHT = 400;
  private readonly PADDLE_WIDTH = 10;
  private readonly PADDLE_HEIGHT = 80;
  private readonly BALL_RADIUS = 10;
  private readonly PADDLE_SPEED = 8; // Hız artırıldı (5'ten 8'e)
  private readonly BALL_SPEED = 6; // Top hızı da biraz artırıldı

  constructor(gameId: string) {
    this.gameId = gameId;
    this.initializeGame();
  }

  private initializeGame() {
    // Initialize players
    this.players = [
      {
        id: 'player1',
        paddle: {
          x: 10,
          y: this.CANVAS_HEIGHT / 2 - this.PADDLE_HEIGHT / 2,
          width: this.PADDLE_WIDTH,
          height: this.PADDLE_HEIGHT,
          speed: this.PADDLE_SPEED
        },
        score: 0
      },
      {
        id: 'player2',
        paddle: {
          x: this.CANVAS_WIDTH - 20,
          y: this.CANVAS_HEIGHT / 2 - this.PADDLE_HEIGHT / 2,
          width: this.PADDLE_WIDTH,
          height: this.PADDLE_HEIGHT,
          speed: this.PADDLE_SPEED
        },
        score: 0
      }
    ];

    // Initialize ball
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
  }

  start() {
    if (this.isRunning || this.gameLoop) {
      return; // Zaten çalışıyorsa yeni loop başlatma
    }
    
    this.isRunning = true;
    this.gameLoop = setInterval(() => {
      this.update();
    }, 1000 / 60);
  }

  pause() {
    this.isRunning = false;
    if (this.gameLoop) {
      clearInterval(this.gameLoop);
      this.gameLoop = undefined;
    }
  }

  reset() {
    this.pause();
    this.initializeGame();
  }

  private update() {
    // Update ball position
    this.ball.x += this.ball.velocityX;
    this.ball.y += this.ball.velocityY;

    // Ball collision with top and bottom walls
    if (this.ball.y <= this.BALL_RADIUS || this.ball.y >= this.CANVAS_HEIGHT - this.BALL_RADIUS) {
      this.ball.velocityY = -this.ball.velocityY;
    }

    // Ball collision with paddles
    this.checkPaddleCollisions();

    // Ball out of bounds (scoring)
    if (this.ball.x <= 0) {
      this.players[1].score++;
      this.resetBall();
    } else if (this.ball.x >= this.CANVAS_WIDTH) {
      this.players[0].score++;
      this.resetBall();
    }

    // Check for winner
    if (this.players[0].score >= 5 || this.players[1].score >= 5) {
      this.endGame();
    }
  }

  private checkPaddleCollisions() {
    for (const player of this.players) {
      const paddle = player.paddle;
      
      // Gelişmiş collision detection
      if (this.ball.x - this.BALL_RADIUS <= paddle.x + paddle.width &&
          this.ball.x + this.BALL_RADIUS >= paddle.x &&
          this.ball.y - this.BALL_RADIUS <= paddle.y + paddle.height &&
          this.ball.y + this.BALL_RADIUS >= paddle.y) {
        
        // Topun hangi yönden geldiğini kontrol et
        const ballCenterX = this.ball.x;
        const paddleCenterX = paddle.x + paddle.width / 2;
        
        // Sadece topun doğru yönden geldiğinde çarpışmayı kabul et
        if ((ballCenterX < paddleCenterX && this.ball.velocityX > 0) ||
            (ballCenterX > paddleCenterX && this.ball.velocityX < 0)) {
          
          // Top hızını ters çevir
          this.ball.velocityX = -this.ball.velocityX;
          
          // Topun paddle'dan uzaklaştığından emin ol (sıkışmayı önle)
          if (ballCenterX < paddleCenterX) {
            this.ball.x = paddle.x - this.BALL_RADIUS - 1;
          } else {
            this.ball.x = paddle.x + paddle.width + this.BALL_RADIUS + 1;
          }
          
          // Hit position'a göre Y hızını ayarla
          const hitPos = (this.ball.y - (paddle.y + paddle.height / 2)) / (paddle.height / 2);
          this.ball.velocityY = hitPos * 5;
          
          // Hız limitlerini uygula
          this.ball.velocityY = Math.max(-8, Math.min(8, this.ball.velocityY));
          
          break; // Bir collision bulunca çık
        }
      }
    }
  }

  private endGame() {
    this.pause();
    // Determine winner logic here
  }

  handlePlayerInput(playerId: string, input: { key: string; pressed: boolean }) {
    const player = this.players.find(p => p.id === playerId);
    if (!player || !this.isRunning) return;

    const paddle = player.paddle;
    const speed = paddle.speed;
    
    if (input.pressed) {
      switch (input.key.toLowerCase()) {
        case 'arrowup':
        case 'w':
          if (paddle.y > 0) {
            paddle.y = Math.max(0, paddle.y - speed);
          }
          break;
        case 'arrowdown':
        case 's':
          if (paddle.y < this.CANVAS_HEIGHT - paddle.height) {
            paddle.y = Math.min(this.CANVAS_HEIGHT - paddle.height, paddle.y + speed);
          }
          break;
      }
    }
  }

  addPlayer(): boolean {
    if (this.players.length >= 2) return false;
    return true;
  }

  addPlayerConnection(connectionId: string) {
    this.playerConnections.push(connectionId);
  }

  getPlayerConnections(): string[] {
    return this.playerConnections;
  }

  getPlayerCount(): number {
    return this.playerConnections.length;
  }

  getGameState(): GameState {
    return {
      gameId: this.gameId,
      players: this.players,
      ball: this.ball,
      isRunning: this.isRunning
    };
  }
}
