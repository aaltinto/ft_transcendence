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
    // Enable high-quality rendering
    this.ctx.imageSmoothingEnabled = true;
    this.ctx.imageSmoothingQuality = 'high';
    
    // Clear canvas with transparent background
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    
    // Green ping pong table gradient
    const tableGradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
    tableGradient.addColorStop(0, '#15803d'); // Forest green
    tableGradient.addColorStop(0.3, '#16a34a'); // Green
    tableGradient.addColorStop(0.7, '#22c55e'); // Bright green
    tableGradient.addColorStop(1, '#15803d'); // Forest green
    this.ctx.fillStyle = tableGradient;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    
    // Subtle table texture overlay
    const textureGradient = this.ctx.createRadialGradient(
      this.canvas.width / 2, this.canvas.height / 2, 0,
      this.canvas.width / 2, this.canvas.height / 2, this.canvas.width / 2
    );
    textureGradient.addColorStop(0, 'rgba(255, 255, 255, 0.05)');
    textureGradient.addColorStop(1, 'rgba(0, 0, 0, 0.1)');
    this.ctx.fillStyle = textureGradient;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    
    // Table border lines (white ping pong table edges)
    this.ctx.lineWidth = 3;
    this.ctx.strokeStyle = '#FFFFFF';
    this.ctx.strokeRect(15, 15, this.canvas.width - 30, this.canvas.height - 30);
    
    // Boylamasına orta çizgi (masa tenisi masasının ortasındaki çizgi)
    this.ctx.lineWidth = 2;
    this.ctx.strokeStyle = '#FFFFFF';
    this.ctx.beginPath();
    this.ctx.moveTo(15, this.canvas.height / 2);
    this.ctx.lineTo(this.canvas.width - 15, this.canvas.height / 2);
    this.ctx.stroke();
    
    // Modern center net design
    const centerX = this.canvas.width / 2;
    
    // Net base (thicker, more professional)
    this.ctx.lineWidth = 6;
    const netGradient = this.ctx.createLinearGradient(centerX - 3, 0, centerX + 3, 0);
    netGradient.addColorStop(0, '#e5e7eb');
    netGradient.addColorStop(0.5, '#f9fafb');
    netGradient.addColorStop(1, '#e5e7eb');
    this.ctx.strokeStyle = netGradient;
    this.ctx.beginPath();
    this.ctx.moveTo(centerX, 15);
    this.ctx.lineTo(centerX, this.canvas.height - 15);
    this.ctx.stroke();
    
    // Net mesh pattern (more refined)
    this.ctx.lineWidth = 1;
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
    for (let y = 25; y < this.canvas.height - 15; y += 12) {
      this.ctx.beginPath();
      this.ctx.moveTo(centerX - 8, y);
      this.ctx.lineTo(centerX + 8, y);
      this.ctx.stroke();
    }
    
    // Net posts (3D effect)
    this.ctx.fillStyle = '#6b7280';
    this.ctx.fillRect(centerX - 2, 8, 4, 12);
    this.ctx.fillRect(centerX - 2, this.canvas.height - 20, 4, 12);
    this.ctx.fillStyle = '#9ca3af';
    this.ctx.fillRect(centerX - 1, 8, 2, 12);
    this.ctx.fillRect(centerX - 1, this.canvas.height - 20, 2, 12);
    
    // Draw modern paddles with blue and red colors
    this.gameState.players.forEach((player, index) => {
      const paddle = player.paddle;
      
      // Paddle shadow (softer, more realistic)
      this.ctx.shadowColor = 'rgba(0, 0, 0, 0.4)';
      this.ctx.shadowBlur = 10;
      this.ctx.shadowOffsetX = index === 0 ? 3 : -3;
      this.ctx.shadowOffsetY = 3;
      
      // Paddle gradient (blue for Player 1, red for Player 2)
      const paddleGradient = this.ctx.createLinearGradient(
        paddle.x, paddle.y, 
        paddle.x + paddle.width, paddle.y + paddle.height
      );
      
      if (index === 0) {
        // Blue tones for Player 1
        paddleGradient.addColorStop(0, '#3b82f6');
        paddleGradient.addColorStop(0.3, '#2563eb');
        paddleGradient.addColorStop(0.7, '#1d4ed8');
        paddleGradient.addColorStop(1, '#1e40af');
      } else {
        // Red tones for Player 2
        paddleGradient.addColorStop(0, '#ef4444');
        paddleGradient.addColorStop(0.3, '#dc2626');
        paddleGradient.addColorStop(0.7, '#b91c1c');
        paddleGradient.addColorStop(1, '#991b1b');
      }
      
      // Main paddle body (rounded corners)
      this.ctx.fillStyle = paddleGradient;
      this.ctx.beginPath();
      this.ctx.roundRect(paddle.x, paddle.y, paddle.width, paddle.height, 4);
      this.ctx.fill();
      
      // Paddle surface highlight
      this.ctx.shadowBlur = 0;
      this.ctx.shadowOffsetX = 0;
      this.ctx.shadowOffsetY = 0;
      
      const highlightGradient = this.ctx.createLinearGradient(
        paddle.x, paddle.y,
        paddle.x + paddle.width, paddle.y + paddle.height / 3
      );
      highlightGradient.addColorStop(0, 'rgba(255, 255, 255, 0.5)');
      highlightGradient.addColorStop(1, 'rgba(255, 255, 255, 0.1)');
      
      this.ctx.fillStyle = highlightGradient;
      this.ctx.beginPath();
      this.ctx.roundRect(paddle.x, paddle.y, paddle.width, paddle.height / 3, 4);
      this.ctx.fill();
      
      // Paddle grip texture (more visible)
      this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
      this.ctx.lineWidth = 1;
      for (let i = 1; i < 4; i++) {
        const y = paddle.y + (paddle.height * i / 4);
        this.ctx.beginPath();
        this.ctx.moveTo(paddle.x + 1, y);
        this.ctx.lineTo(paddle.x + paddle.width - 1, y);
        this.ctx.stroke();
      }
      
      // Paddle edge highlight
      this.ctx.strokeStyle = index === 0 ? '#60a5fa' : '#fca5a5';
      this.ctx.lineWidth = 1;
      this.ctx.beginPath();
      this.ctx.roundRect(paddle.x, paddle.y, paddle.width, paddle.height, 4);
      this.ctx.stroke();
    });
    
    // Draw premium ball
    const ball = this.gameState.ball;
    
    // Ball shadow (more realistic)
    this.ctx.shadowColor = 'rgba(0, 0, 0, 0.4)';
    this.ctx.shadowBlur = 10;
    this.ctx.shadowOffsetX = 4;
    this.ctx.shadowOffsetY = 4;
    
    // Main ball body (perfect sphere gradient)
    const ballGradient = this.ctx.createRadialGradient(
      ball.x - ball.radius * 0.3, ball.y - ball.radius * 0.3, 0,
      ball.x, ball.y, ball.radius
    );
    ballGradient.addColorStop(0, '#ffffff');
    ballGradient.addColorStop(0.2, '#f8fafc');
    ballGradient.addColorStop(0.5, '#f1f5f9');
    ballGradient.addColorStop(0.8, '#e2e8f0');
    ballGradient.addColorStop(1, '#cbd5e1');
    
    this.ctx.fillStyle = ballGradient;
    this.ctx.beginPath();
    this.ctx.arc(ball.x, ball.y, ball.radius, 0, 2 * Math.PI);
    this.ctx.fill();
    
    // Ball highlight (3D effect)
    this.ctx.shadowBlur = 0;
    this.ctx.shadowOffsetX = 0;
    this.ctx.shadowOffsetY = 0;
    
    const ballHighlightGradient = this.ctx.createRadialGradient(
      ball.x - ball.radius * 0.4, ball.y - ball.radius * 0.4, 0,
      ball.x - ball.radius * 0.4, ball.y - ball.radius * 0.4, ball.radius * 0.6
    );
    ballHighlightGradient.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
    ballHighlightGradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.3)');
    ballHighlightGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
    
    this.ctx.fillStyle = ballHighlightGradient;
    this.ctx.beginPath();
    this.ctx.arc(ball.x - ball.radius * 0.3, ball.y - ball.radius * 0.3, ball.radius * 0.5, 0, 2 * Math.PI);
    this.ctx.fill();
    
    // Reset all effects
    this.ctx.shadowColor = 'transparent';
    this.ctx.shadowBlur = 0;
    this.ctx.shadowOffsetX = 0;
    this.ctx.shadowOffsetY = 0;
  }
}

// Initialize game when page loads
document.addEventListener('DOMContentLoaded', () => {
  new PongGameClient();
});
