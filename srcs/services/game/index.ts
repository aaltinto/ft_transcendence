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

// Static files - check if we're in production (dist) or development
const staticPath = process.env.NODE_ENV === 'production' 
  ? join(__dirname, 'public') 
  : join(__dirname, 'public');

await app.register(staticPlugin, {
  root: staticPath,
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
    await app.listen({ port: 3004, host: '0.0.0.0' });
    console.log('Game service running on port 3004');
    console.log('Static files served from:', staticPath);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
};

start();
