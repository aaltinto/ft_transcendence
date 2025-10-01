import Fastify from 'fastify';
import websocket from '@fastify/websocket';
import dotenv from 'dotenv';
import { gameRoutes } from './routes/gameRoutes.js';
import crypto from 'crypto';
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
      // Preferred: ticket-based auth (?ticket=...)
      const url = req.url || '';
      const params = new URLSearchParams(url.split('?')[1] || '');
      const ticket = params.get('ticket');
      if (ticket) {
        const [dataB64, sigB64] = ticket.split('.');
        if (!dataB64 || !sigB64) {
          connection.socket.close(1008, 'Invalid ticket');
          return;
        }
        const secret = process.env.GATEWAY_SIGNING_SECRET || '';
        const expected = crypto.createHmac('sha256', secret).update(dataB64).digest('base64url');
        try {
          const ok = crypto.timingSafeEqual(Buffer.from(sigB64), Buffer.from(expected));
          if (!ok) { connection.socket.close(1008, 'Invalid ticket signature'); return; }
          const json = JSON.parse(Buffer.from(dataB64, 'base64url').toString());
          if (!json.exp || Date.now() > json.exp) { connection.socket.close(1008, 'Ticket expired'); return; }
          // Build a synthetic token-like payload for GameManager
          const pseudoToken = Buffer.from(JSON.stringify({ id: json.id, username: json.username, exp: Math.floor(json.exp/1000) })).toString('base64url') + '...';
          gameManager.handleConnection(connection, { query: { token: pseudoToken } });
          return;
        } catch {
          connection.socket.close(1008, 'Invalid ticket');
          return;
        }
      }

      // Fallback: let GameManager handle token extraction/validation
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
