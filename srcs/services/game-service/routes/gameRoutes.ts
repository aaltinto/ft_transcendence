import { FastifyInstance } from 'fastify';
import { GameManager } from '../game/GameManager.js';

interface GameRoutesOptions {
  gameManager: GameManager;
}

export async function gameRoutes(fastify: FastifyInstance, options: GameRoutesOptions) {
  const { gameManager } = options;

  // Health check endpoint
  fastify.get('/health', async (request, reply) => {
    return { status: 'OK', service: 'game' };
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
         