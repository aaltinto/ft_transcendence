class PongGameClient {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.gameState = null;
    this.keys = {};
    this.paddleSpeed = 8;
    this.gameLoop = null;
    
    // Harry Potter teması için yeni değişkenler
    this.magicParticles = [];
    this.lightningBolts = [];
    this.ballTrail = [];
    this.sparkles = [];
    this.castleBackground = [];
    this.time = 0;
    
    this.generateMagicParticles();
    this.generateCastleBackground();
    
    this.initializeControls();
    this.initializeLocalGame();
  }
  
  generateMagicParticles() {
    // Büyülü parçacıklar
    for (let i = 0; i < 50; i++) {
      this.magicParticles.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height,
        vx: (Math.random() - 0.5) * 2,
        vy: (Math.random() - 0.5) * 2,
        life: Math.random() * 100 + 50,
        maxLife: Math.random() * 100 + 50,
        color: Math.random() > 0.5 ? 'gold' : 'silver'
      });
    }
  }
  
  generateCastleBackground() {
    // Kale silueti noktaları
    this.castleBackground = [
      { x: 0, y: 300 }, { x: 100, y: 280 }, { x: 150, y: 250 },
      { x: 200, y: 240 }, { x: 250, y: 220 }, { x: 300, y: 200 },
      { x: 400, y: 190 }, { x: 500, y: 200 }, { x: 550, y: 220 },
      { x: 600, y: 240 }, { x: 650, y: 250 }, { x: 700, y: 280 },
      { x: 800, y: 300 }
    ];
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
    this.ballTrail = []; // YENİ: Top izini temizle
  }
  
  update() {
    if (!this.gameState.isRunning) return;
    
    this.time += 0.1;
    
    const ball = this.gameState.ball;
    
    // Top izi için pozisyon kaydet
    this.ballTrail.push({ 
      x: ball.x, 
      y: ball.y, 
      time: Date.now(),
      intensity: Math.abs(ball.velocityX) + Math.abs(ball.velocityY)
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
    this.magicParticles.forEach(particle => {
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.life--;
      
      // Ekran sınırları kontrolü
      if (particle.x < 0 || particle.x > this.canvas.width) particle.vx *= -1;
      if (particle.y < 0 || particle.y > this.canvas.height) particle.vy *= -1;
      
      // Yaşam süresi bitince yenile
      if (particle.life <= 0) {
        particle.x = Math.random() * this.canvas.width;
        particle.y = Math.random() * this.canvas.height;
        particle.life = particle.maxLife;
      }
    });
    
    // Kıvılcımları güncelle
    this.sparkles = this.sparkles.filter(sparkle => {
      sparkle.x += sparkle.vx;
      sparkle.y += sparkle.vy;
      sparkle.life--;
      return sparkle.life > 0;
    });
    
    // Şimşekleri güncelle
    this.lightningBolts = this.lightningBolts.filter(bolt => {
      bolt.life--;
      return bolt.life > 0;
    });
  }
  
  createLightning(x, y) {
    const lightning = {
      startX: x,
      startY: y,
      endX: x + (Math.random() - 0.5) * 200,
      endY: y + (Math.random() - 0.5) * 100,
      branches: [],
      life: 15,
      intensity: Math.random() * 3 + 2
    };
    
    // Şimşek dalları
    for (let i = 0; i < 5; i++) {
      lightning.branches.push({
        x: lightning.startX + (Math.random() - 0.5) * 150,
        y: lightning.startY + (Math.random() - 0.5) * 80,
        intensity: Math.random() * 2 + 1
      });
    }
    
    this.lightningBolts.push(lightning);
  }
  
  createSparkles(x, y) {
    for (let i = 0; i < 15; i++) {
      this.sparkles.push({
        x: x + (Math.random() - 0.5) * 30,
        y: y + (Math.random() - 0.5) * 30,
        vx: (Math.random() - 0.5) * 8,
        vy: (Math.random() - 0.5) * 8,
        life: 30,
        color: Math.random() > 0.5 ? '#FFD700' : '#C0C0C0',
        size: Math.random() * 3 + 1
      });
    }
  }
  
  createVictoryEffect(player) {
    const x = player === 0 ? 200 : 600;
    for (let i = 0; i < 30; i++) {
      this.sparkles.push({
        x: x + (Math.random() - 0.5) * 100,
        y: 200 + (Math.random() - 0.5) * 200,
        vx: (Math.random() - 0.5) * 15,
        vy: (Math.random() - 0.5) * 15,
        life: 60,
        color: player === 0 ? '#FF6B6B' : '#4ECDC4',
        size: Math.random() * 5 + 2
      });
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
    this.ballTrail = [];
    
    // Büyülü başlangıç efekti
    this.createSparkles(400, 200);
  }
  
  updateScore() {
    document.getElementById('player1Score').textContent = this.gameState.players[0].score;
    document.getElementById('player2Score').textContent = this.gameState.players[1].score;
  }

  /**
   * ✨ YENİ RENDER METODU: İzafiyet teorisinden ilham alan tasarım ✨
   */
  render() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    
    // Büyülü gökyüzü arka planı
    const skyGradient = this.ctx.createRadialGradient(
      this.canvas.width / 2, this.canvas.height / 2, 0,
      this.canvas.width / 2, this.canvas.height / 2, this.canvas.width
    );
    skyGradient.addColorStop(0, '#1a1a3e');
    skyGradient.addColorStop(0.5, '#2d1b4e');
    skyGradient.addColorStop(1, '#0f0f23');
    this.ctx.fillStyle = skyGradient;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    
    // Yıldızlar
    this.ctx.fillStyle = '#FFFFFF';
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
    
    // Kale silueti
    this.ctx.fillStyle = '#000033';
    this.ctx.beginPath();
    this.ctx.moveTo(0, this.canvas.height);
    this.castleBackground.forEach((point, index) => {
      if (index === 0) {
        this.ctx.moveTo(point.x, point.y);
      } else {
        this.ctx.lineTo(point.x, point.y);
      }
    });
    this.ctx.lineTo(this.canvas.width, this.canvas.height);
    this.ctx.lineTo(0, this.canvas.height);
    this.ctx.fill();
    
    // Büyülü parçacıklar
    this.magicParticles.forEach(particle => {
      const alpha = particle.life / particle.maxLife;
      this.ctx.globalAlpha = alpha * 0.7;
      this.ctx.fillStyle = particle.color;
      this.ctx.shadowColor = particle.color;
      this.ctx.shadowBlur = 10;
      this.ctx.beginPath();
      this.ctx.arc(particle.x, particle.y, 2, 0, 2 * Math.PI);
      this.ctx.fill();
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
        this.ctx.shadowColor = '#FFD700';
        this.ctx.shadowBlur = 15;
        this.ctx.beginPath();
        this.ctx.moveTo(previous.x, previous.y);
        this.ctx.lineTo(current.x, current.y);
        this.ctx.stroke();
      }
    }
    
    // Büyücü asaları (paddles)
    this.gameState.players.forEach((player, index) => {
      const paddle = player.paddle;
      
      // Asa gövdesi
      const wandGradient = this.ctx.createLinearGradient(
        paddle.x, paddle.y, paddle.x + paddle.width, paddle.y + paddle.height
      );
      if (index === 0) {
        wandGradient.addColorStop(0, '#8B4513');
        wandGradient.addColorStop(0.5, '#A0522D');
        wandGradient.addColorStop(1, '#CD853F');
      } else {
        wandGradient.addColorStop(0, '#2F4F4F');
        wandGradient.addColorStop(0.5, '#696969');
        wandGradient.addColorStop(1, '#A9A9A9');
      }
      
      this.ctx.fillStyle = wandGradient;
      this.ctx.shadowColor = index === 0 ? '#FF6B6B' : '#4ECDC4';
      this.ctx.shadowBlur = 20;
      this.ctx.beginPath();
      this.ctx.roundRect(paddle.x, paddle.y, paddle.width, paddle.height, 5);
      this.ctx.fill();
      
      // Asa ucundaki büyülü parıltı
      const tipX = index === 0 ? paddle.x + paddle.width : paddle.x;
      const tipY = paddle.y + paddle.height / 2;
      
      this.ctx.fillStyle = index === 0 ? '#FF6B6B' : '#4ECDC4';
      this.ctx.shadowBlur = 25;
      this.ctx.beginPath();
      this.ctx.arc(tipX, tipY, 3, 0, 2 * Math.PI);
      this.ctx.fill();
    });
    
    // Şimşekler
    this.lightningBolts.forEach(bolt => {
      const alpha = bolt.life / 15;
      this.ctx.strokeStyle = `rgba(173, 216, 230, ${alpha})`;
      this.ctx.lineWidth = bolt.intensity;
      this.ctx.shadowColor = '#ADD8E6';
      this.ctx.shadowBlur = 20;
      
      this.ctx.beginPath();
      this.ctx.moveTo(bolt.startX, bolt.startY);
      this.ctx.lineTo(bolt.endX, bolt.endY);
      this.ctx.stroke();
      
      // Şimşek dalları
      bolt.branches.forEach(branch => {
        this.ctx.lineWidth = branch.intensity;
        this.ctx.beginPath();
        this.ctx.moveTo(bolt.startX, bolt.startY);
        this.ctx.lineTo(branch.x, branch.y);
        this.ctx.stroke();
      });
    });
    
    // Kıvılcımlar
    this.sparkles.forEach(sparkle => {
      const alpha = sparkle.life / 60;
      this.ctx.fillStyle = sparkle.color;
      this.ctx.globalAlpha = alpha;
      this.ctx.shadowColor = sparkle.color;
      this.ctx.shadowBlur = 15;
      this.ctx.beginPath();
      this.ctx.arc(sparkle.x, sparkle.y, sparkle.size, 0, 2 * Math.PI);
      this.ctx.fill();
    });
    
    // Golden Snitch (ball)
    const ball = this.gameState.ball;
    this.ctx.globalAlpha = 1;
    this.ctx.shadowColor = '#FFD700';
    this.ctx.shadowBlur = 25;
    
    // Ana top gövdesi
    const ballGradient = this.ctx.createRadialGradient(
      ball.x - ball.radius * 0.3, ball.y - ball.radius * 0.3, 0,
      ball.x, ball.y, ball.radius
    );
    ballGradient.addColorStop(0, '#FFD700');
    ballGradient.addColorStop(0.7, '#FFA500');
    ballGradient.addColorStop(1, '#FF8C00');
    
    this.ctx.fillStyle = ballGradient;
    this.ctx.beginPath();
    this.ctx.arc(ball.x, ball.y, ball.radius, 0, 2 * Math.PI);
    this.ctx.fill();
    
    // Reset shadow effects
    this.ctx.shadowColor = 'transparent';
    this.ctx.shadowBlur = 0;
    this.ctx.globalAlpha = 1;
  }

}
  
// Initialize game when page loads
document.addEventListener('DOMContentLoaded', () => {
  new PongGameClient();
});
