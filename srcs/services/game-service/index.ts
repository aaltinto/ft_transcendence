import Fastify from 'fastify';
import websocket from '@fastify/websocket';
import dotenv from 'dotenv';
import { gameRoutes } from './routes/gameRoutes.js';
import { GameManager } from './game/GameManager.js';

dotenv.config();

const app = Fastify({
  logger: true
});

// WebSocket support
await app.register(websocket);

// Game manager instance
const gameManager = new GameManager();

// Routes
app.register(gameRoutes, { gameManager });

// WebSocket endpoint for real-time game updates
app.register(async function (fastify) {
  fastify.get('/ws/', { websocket: true }, (connection, req) => {
    console.log('New WebSocket connection established');
    try {
      gameManager.handleConnection(connection);
    } catch (error) {
      console.error('Error handling WebSocket connection:', error);
    }
  });
});

// CORS support for development
app.register(async function (fastify) {
  fastify.addHook('onRequest', async (request, reply) => {
    reply.header('Access-Control-Allow-Origin', '*');
    reply.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    reply.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  });
});

const start = async () => {
  try {
    await app.listen({ port: 3004, host: '0.0.0.0' });
    console.log('Game service running on port 3004');
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
};

start();
