import Fastify from 'fastify';
import websocket from '@fastify/websocket';
import staticPlugin from '@fastify/static';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import dotenv from 'dotenv';
import { gameRoutes } from './routes/gameRoutes.js';
import { GameManager } from './game/GameManager.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = Fastify({
  logger: true
});

// WebSocket support
await app.register(websocket);

// Static files
await app.register(staticPlugin, {
  root: join(__dirname, 'public'),
  prefix: '/static/'
});

// Game manager instance
const gameManager = new GameManager();

// Routes
app.register(gameRoutes, { gameManager });

// WebSocket endpoint for real-time game updates
app.register(async function (fastify) {
  fastify.get('/ws', { websocket: true }, (connection, req) => {
    gameManager.handleConnection(connection);
  });
});

// Health check
app.get('/health', async (request, reply) => {
  return { status: 'OK', service: 'game' };
});

const start = async () => {
  try {
    await app.listen({ port: 3003, host: '0.0.0.0' });
    console.log('Game service running on port 3003');
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
};

start();
