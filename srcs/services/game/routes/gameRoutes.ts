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
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Pong Game</title>
        <script src="https://cdn.tailwindcss.com"></script>
      </head>
      <body class="bg-gray-900 text-white min-h-screen flex items-center justify-center">
        <div class="container mx-auto px-4">
          <h1 class="text-4xl font-bold text-center mb-8">🏓 PONG GAME</h1>
          
          <div class="max-w-4xl mx-auto">
            <!-- Game Canvas -->
            <div class="bg-black border-4 border-white rounded-lg p-4 mb-6">
              <canvas id="gameCanvas" width="800" height="400" class="mx-auto block bg-black"></canvas>
            </div>
            
            <!-- Game Controls -->
            <div class="text-center mb-6">
              <button id="startBtn" class="bg-green-500 hover:bg-green-600 px-6 py-2 rounded mr-4">Start Game</button>
              <button id="pauseBtn" class="bg-yellow-500 hover:bg-yellow-600 px-6 py-2 rounded mr-4">Pause</button>
              <button id="resetBtn" class="bg-red-500 hover:bg-red-600 px-6 py-2 rounded">Reset</button>
            </div>
            
            <!-- Score Display -->
            <div class="text-center mb-6">
              <div class="text-2xl font-bold">
                <span>Player 1: <span id="player1Score">0</span></span>
                <span class="mx-8">|</span>
                <span>Player 2: <span id="player2Score">0</span></span>
              </div>
            </div>
            
            <!-- Controls Info -->
            <div class="bg-gray-800 p-4 rounded-lg text-center">
              <h3 class="text-lg font-semibold mb-2">Controls</h3>
              <p>Player 1: W/S keys | Player 2: ↑/↓ arrow keys</p>
            </div>
          </div>
        </div>
        
        <script src="/static/game.js"></script>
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
