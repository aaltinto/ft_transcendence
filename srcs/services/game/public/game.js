class PongGameClient {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.gameState = null;
    this.keys = {};
    this.paddleSpeed = 8;
    this.gameLoop = null; // Game loop referansı
    
    this.initializeControls();
    this.initializeLocalGame();
  }

  initializeControls() {
    // Button controls
    document.getElementById('startBtn').addEventListener('click', () => this.startGame());
    document.getElementById('pauseBtn').addEventListener('click', () => this.pauseGame());
    document.getElementById('resetBtn').addEventListener('click', () => this.resetGame());

    // Keyboard controls - smooth input handling
    document.addEventListener('keydown', (e) => {
      this.keys[e.key.toLowerCase()] = true;
      e.preventDefault(); // Prevent page scrolling
    });

    document.addEventListener('keyup', (e) => {
      this.keys[e.key.toLowerCase()] = false;
      e.preventDefault();
    });
  }

  initializeLocalGame() {
    // Initialize local game state
    this.gameState = {
      players: [
        {
          id: 'player1',
          paddle: { x: 10, y: 160, width: 10, height: 80 },
          score: 0
        },
        {
          id: 'player2',
          paddle: { x: 780, y: 160, width: 10, height: 80 },
          score: 0
        }
      ],
      ball: {
        x: 400,
        y: 200,
        velocityX: 5,
        velocityY: 3,
        radius: 10
      },
      isRunning: false
    };

    this.render();
  }

  handleInput() {
    if (!this.gameState.isRunning) return;

    // Player 1 controls (W/S) - Smooth movement
    if (this.keys['w'] && this.gameState.players[0].paddle.y > 0) {
      this.gameState.players[0].paddle.y -= this.paddleSpeed;
      if (this.gameState.players[0].paddle.y < 0) {
        this.gameState.players[0].paddle.y = 0;
      }
    }
    if (this.keys['s'] && this.gameState.players[0].paddle.y < 320) {
      this.gameState.players[0].paddle.y += this.paddleSpeed;
      if (this.gameState.players[0].paddle.y > 320) {
        this.gameState.players[0].paddle.y = 320;
      }
    }

    // Player 2 controls (Arrow keys) - Smooth movement
    if (this.keys['arrowup'] && this.gameState.players[1].paddle.y > 0) {
      this.gameState.players[1].paddle.y -= this.paddleSpeed;
      if (this.gameState.players[1].paddle.y < 0) {
        this.gameState.players[1].paddle.y = 0;
      }
    }
    if (this.keys['arrowdown'] && this.gameState.players[1].paddle.y < 320) {
      this.gameState.players[1].paddle.y += this.paddleSpeed;
      if (this.gameState.players[1].paddle.y > 320) {
        this.gameState.players[1].paddle.y = 320;
      }
    }
  }

  startGame() {
    // Eğer zaten çalışıyorsa, yeni loop başlatma
    if (this.gameState.isRunning || this.gameLoop) {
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
    this.gameState.isRunning = false;
    if (this.gameLoop) {
      clearInterval(this.gameLoop);
      this.gameLoop = null; // Referansı temizle
    }
  }

  resetGame() {
    this.pauseGame();
    this.initializeLocalGame();
  }

  update() {
    if (!this.gameState.isRunning) return;

    const ball = this.gameState.ball;

    // Update ball position
    ball.x += ball.velocityX;
    ball.y += ball.velocityY;

    // Ball collision with top/bottom walls
    if (ball.y <= ball.radius || ball.y >= 400 - ball.radius) {
      ball.velocityY = -ball.velocityY;
    }

    // Paddle collisions
    this.checkCollisions();

    // Scoring
    if (ball.x <= 0) {
      this.gameState.players[1].score++;
      this.updateScore();
      this.resetBall();
    } else if (ball.x >= 800) {
      this.gameState.players[0].score++;
      this.updateScore();
      this.resetBall();
    }
  }

  checkCollisions() {
    const ball = this.gameState.ball;
    
    this.gameState.players.forEach(player => {
      const paddle = player.paddle;
      
      // Gelişmiş collision detection
      if (ball.x - ball.radius <= paddle.x + paddle.width &&
          ball.x + ball.radius >= paddle.x &&
          ball.y - ball.radius <= paddle.y + paddle.height &&
          ball.y + ball.radius >= paddle.y) {
        
        // Topun hangi yönden geldiğini kontrol et
        const ballCenterX = ball.x;
        const paddleCenterX = paddle.x + paddle.width / 2;
        
        // Sadece topun doğru yönden geldiğinde çarpışmayı kabul et
        if ((ballCenterX < paddleCenterX && ball.velocityX > 0) ||
            (ballCenterX > paddleCenterX && ball.velocityX < 0)) {
          
          // Top hızını ters çevir
          ball.velocityX = -ball.velocityX;
          
          // Topun paddle'dan uzaklaştığından emin ol (sıkışmayı önle)
          if (ballCenterX < paddleCenterX) {
            ball.x = paddle.x - ball.radius - 1;
          } else {
            ball.x = paddle.x + paddle.width + ball.radius + 1;
          }
          
          // Hit position'a göre Y hızını ayarla
          const hitPos = (ball.y - (paddle.y + paddle.height / 2)) / (paddle.height / 2);
          ball.velocityY = hitPos * 5;
          
          // Hız limitlerini uygula
          ball.velocityY = Math.max(-8, Math.min(8, ball.velocityY));
        }
      }
    });
  }

  resetBall() {
    this.gameState.ball.x = 400;
    this.gameState.ball.y = 200;
    this.gameState.ball.velocityX = Math.random() > 0.5 ? 5 : -5;
    this.gameState.ball.velocityY = (Math.random() - 0.5) * 6;
  }

  updateScore() {
    document.getElementById('player1Score').textContent = this.gameState.players[0].score;
    document.getElementById('player2Score').textContent = this.gameState.players[1].score;
  }

  render() {
    // Clear canvas
    this.ctx.fillStyle = '#000000';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw center line
    this.ctx.setLineDash([10, 10]);
    this.ctx.strokeStyle = '#ffffff';
    this.ctx.beginPath();
    this.ctx.moveTo(400, 0);
    this.ctx.lineTo(400, 400);
    this.ctx.stroke();
    this.ctx.setLineDash([]);

    // Draw paddles
    this.ctx.fillStyle = '#ffffff';
    this.gameState.players.forEach(player => {
      const paddle = player.paddle;
      this.ctx.fillRect(paddle.x, paddle.y, paddle.width, paddle.height);
    });

    // Draw ball
    const ball = this.gameState.ball;
    this.ctx.beginPath();
    this.ctx.arc(ball.x, ball.y, ball.radius, 0, 2 * Math.PI);
    this.ctx.fill();
  }
}

// Initialize game when page loads
document.addEventListener('DOMContentLoaded', () => {
  new PongGameClient();
});
