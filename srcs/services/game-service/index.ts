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

// WebSocket endpoint for real-time game updates with authentication
app.register(async function (fastify: any) {
  fastify.get('/ws/', { websocket: true }, (connection: any, req: any) => {
    console.log('New WebSocket connection attempt from:', req.socket.remoteAddress);

    try {
      // Pass the Fastify request; GameManager will extract and validate token
      gameManager.handleConnection(connection, req);
    } catch (error) {
      console.error('Error handling WebSocket connection:', error);
      try {
        connection.socket.send(JSON.stringify({ type: 'connection_error', error: 'Failed to establish connection' }));
      } catch {}
      connection.socket.close();
    }
  });
});

// CORS support for development
app.register(async function (fastify: any) {
  fastify.addHook('onRequest', async (request: any, reply: any) => {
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
    (globalThis as any).process?.exit(1);
  }
};

start();
