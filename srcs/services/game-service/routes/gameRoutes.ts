import { FastifyInstance } from 'fastify';
import { GameManager } from '../game/GameManager.js';

interface GameRoutesOptions {
  gameManager: GameManager;
}

export async function gameRoutes(fastify: FastifyInstance, options: GameRoutesOptions) {
  const { gameManager } = options;

  // Get game interface
  fastify.get('/', async (request, reply) => {
    return reply.type('text/html').send(`
      <!DOCTYPE html>
      <html lang="tr">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>🏓 Transcendence - Modern Pong Experience</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <script>
          tailwind.config = {
            theme: {
              extend: {
                colors: {
                  'purple-custom': '#6B46C1',
                  'blue-custom': '#3B82F6',
                }
              }
            }
          }
        </script>
        <style>
          .gradient-bg {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          }
          .game-card {
            background: rgba(255, 255, 255, 0.05);
            border: 2px solid rgba(255, 255, 255, 0.1);
            backdrop-filter: blur(15px);
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
          }
          .table-container {
            background: linear-gradient(145deg, #1f2937 0%, #374151 100%);
            border: 3px solid #22c55e;
            box-shadow: 
              inset 0 2px 4px rgba(0, 0, 0, 0.1),
              0 8px 24px rgba(34, 197, 94, 0.2);
          }
          .canvas-wrapper {
            background: transparent;
            border-radius: 12px;
            overflow: hidden;
          }
          #gameCanvas {
            display: block;
            width: 100%;
            height: auto;
            image-rendering: -webkit-optimize-contrast;
            image-rendering: crisp-edges;
            image-rendering: pixelated;
          }
          .debug-info {
            position: fixed;
            top: 100px;
            left: 10px;
            background: rgba(0,0,0,0.8);
            color: white;
            padding: 10px;
            border-radius: 5px;
            font-family: monospace;
            font-size: 12px;
            z-index: 1000;
          }
        </style>
      </head>
      <body class="gradient-bg text-white min-h-screen flex items-center justify-center">
        <!-- Debug Info -->
        <div class="debug-info" id="debugInfo">
          <div>WebSocket Status: <span id="wsStatus">Disconnected</span></div>
          <div>Connection ID: <span id="connectionId">None</span></div>
          <div>Game ID: <span id="gameId">None</span></div>
          <div>Player ID: <span id="playerId">None</span></div>
        </div>

        <!-- Header -->
        <div class="absolute top-0 left-0 right-0 p-4 z-10">
          <div class="flex justify-between items-center max-w-6xl mx-auto">
            <div class="flex items-center space-x-2">
              <span class="text-2xl">🏓</span>
              <h1 class="text-2xl font-bold">Transcendence</h1>
              <span class="text-sm opacity-75">Modern Pong Experience</span>
            </div>
            <div class="text-right">
              <div class="text-sm opacity-75">Hoş geldin, Kullanıcı!</div>
              <button class="bg-red-500 hover:bg-red-600 px-4 py-1 rounded text-sm mt-1 transition-colors">Çıkış</button>
            </div>
          </div>
        </div>

        <div class="container mx-auto px-4 pt-20">          
          <div class="max-w-6xl mx-auto">
            <!-- Game Title -->
            <div class="text-center mb-8">
              <h2 class="text-5xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                🎮 Klasik Pong
              </h2>
              <p class="text-xl opacity-80">Nostaljik pinpon oyununu oyna</p>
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
                  <div class="text-xl font-semibold text-blue-300">Oyuncu 1</div>
                  <div class="text-sm opacity-75">W/S tuşları</div>
                </div>
                <div class="text-4xl opacity-50 font-bold">VS</div>
                <div class="text-center">
                  <div class="text-6xl font-bold text-red-400 mb-2 drop-shadow-lg" id="player2Score">0</div>
                  <div class="text-xl font-semibold text-red-300">Oyuncu 2</div>
                  <div class="text-sm opacity-75">↑/↓ tuşları</div>
                </div>
              </div>
            </div>
            
            <!-- Game Controls -->
            <div class="flex justify-center space-x-4 mb-8">
              <button id="startBtn" class="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 px-8 py-3 rounded-xl font-semibold text-lg transition-all duration-200 transform hover:scale-105 shadow-lg">
                🚀 Oyuna Başla
              </button>
              <button id="pauseBtn" class="bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 px-8 py-3 rounded-xl font-semibold text-lg transition-all duration-200 transform hover:scale-105 shadow-lg">
                ⏸️ Duraklat
              </button>
              <button id="resetBtn" class="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 px-8 py-3 rounded-xl font-semibold text-lg transition-all duration-200 transform hover:scale-105 shadow-lg">
                🔄 Yeniden Başlat
              </button>
            </div>
            
            <!-- Game Info -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <!-- Controls Info -->
              <div class="game-card rounded-xl p-6">
                <h3 class="text-2xl font-bold mb-4 text-center text-blue-300">🎮 Kontroller</h3>
                <div class="space-y-3">
                  <div class="flex justify-between items-center">
                    <span class="font-semibold text-blue-400">Oyuncu 1:</span>
                    <div class="flex space-x-2">
                      <kbd class="bg-blue-800 border border-blue-600 px-3 py-1 rounded shadow-inner text-blue-200">W</kbd>
                      <kbd class="bg-blue-800 border border-blue-600 px-3 py-1 rounded shadow-inner text-blue-200">S</kbd>
                    </div>
                  </div>
                  <div class="flex justify-between items-center">
                    <span class="font-semibold text-red-400">Oyuncu 2:</span>
                    <div class="flex space-x-2">
                      <kbd class="bg-red-800 border border-red-600 px-3 py-1 rounded shadow-inner text-red-200">↑</kbd>
                      <kbd class="bg-red-800 border border-red-600 px-3 py-1 rounded shadow-inner text-red-200">↓</kbd>
                    </div>
                  </div>
                </div>
              </div>
              
              <!-- Game Rules -->
              <div class="game-card rounded-xl p-6">
                <h3 class="text-2xl font-bold mb-4 text-center text-green-300">📋 Kurallar</h3>
                <ul class="space-y-2 text-sm">
                  <li class="flex items-center"><span class="mr-2 text-yellow-400">🎯</span> İlk 5 puana ulaşan kazanır</li>
                  <li class="flex items-center"><span class="mr-2 text-blue-400">⚡</span> Paddle ile topun hızını kontrol et</li>
                  <li class="flex items-center"><span class="mr-2 text-purple-400">🏓</span> Paddle'ın farklı yerlerine çarpma açısını değiştirir</li>
                  <li class="flex items-center"><span class="mr-2 text-green-400">⏱️</span> Gerçek zamanlı physics engine</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
        
        <script>
          // Debug info güncelleme fonksiyonları
          window.updateDebugInfo = function(info) {
            Object.keys(info).forEach(key => {
              const element = document.getElementById(key);
              if (element) element.textContent = info[key];
            });
          };
        </script>
        <script src="/static/game.js"></script>
      </body>
      </html>
    `);
  });

  // WebSocket test endpoint
  fastify.get('/test-ws', async (request, reply) => {
    return reply.type('text/html').send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>WebSocket Test</title>
      </head>
      <body>
        <h1>WebSocket Test</h1>
        <div id="status">Connecting...</div>
        <div id="messages"></div>
        <script>
          const ws = new WebSocket('ws://localhost:3004/ws');
          const status = document.getElementById('status');
          const messages = document.getElementById('messages');
          
          ws.onopen = () => {
            status.textContent = 'Connected';
            status.style.color = 'green';
          };
          
          ws.onmessage = (event) => {
            const div = document.createElement('div');
            div.textContent = 'Received: ' + event.data;
            messages.appendChild(div);
          };
          
          ws.onclose = () => {
            status.textContent = 'Disconnected';
            status.style.color = 'red';
          };
          
          ws.onerror = (error) => {
            status.textContent = 'Error: ' + error;
            status.style.color = 'red';
          };
        </script>
      </body>
      </html>
    `);
  });

  // Create new game
  fastify.post('/create', async (request, reply) => {
    const gameId = gameManager.createGame();
    return { gameId, message: 'Game created successfully' };
  });

  // Join game
  fastify.post('/join/:gameId', async (request, reply) => {
    const { gameId } = request.params as { gameId: string };
    const result = gameManager.joinGame(gameId);
    
    if (result.success) {
      return { message: 'Joined game successfully', gameId };
    } else {
      return reply.status(400).send({ error: result.error });
    }
  });

  // Get game state
  fastify.get('/state/:gameId', async (request, reply) => {
    const { gameId } = request.params as { gameId: string };
    const gameState = gameManager.getGameState(gameId);
    
    if (gameState) {
      return gameState;
    } else {
      return reply.status(404).send({ error: 'Game not found' });
    }
  });
}
