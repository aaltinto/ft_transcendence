import Fastify from 'fastify';
import websocket from '@fastify/websocket';
import cors from '@fastify/cors';
import dotenv from 'dotenv';
import crypto from 'crypto';
import { WebSocket } from 'ws';

import './data/db.js';
import { ConnectionManager } from './classes/ConnectionManager.js';
import { ChatController } from './classes/ChatController.js';
import { registerRestApiRoutes } from './routes/restApiHandler.js';

dotenv.config();

const app = Fastify();


app.register(cors, { origin: '*' });

app.addHook('preHandler', async (request, reply) => {
    if (request.headers.upgrade === 'websocket') {
        return;
    }

    const data = request.headers['x-user-data'] as string | undefined;
    const sig = request.headers['x-user-sig'] as string | undefined;
    const issuer = request.headers['x-auth-issued-by'] as string | undefined;

    if (!data || !sig || issuer !== 'api-gateway') {
        return reply.status(401).send({ error: 'Authentication required' });
    }

    const secret = process.env.GATEWAY_SIGNING_SECRET || '';
    const expected = crypto.createHmac('sha256', secret).update(data).digest('hex');
    try {
        const ok = crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
        if (!ok) {
            return reply.status(401).send({ error: 'Invalid signature' });
        }
    } catch {
        return reply.status(401).send({ error: 'Invalid signature' });
    }

    try {
        const user = JSON.parse(data);
        (request as any).user = user;
    } catch (error) {
        return reply.status(401).send({ error: 'Invalid user data' });
    }
});

app.register(websocket);

const connectionManager = new ConnectionManager();
const chatController = new ChatController(connectionManager);

registerRestApiRoutes(app, chatController);

// WS root endpoint (nginx/gateway üzerinden '/chat-ws' buraya düşer)
app.register(async function (fastify: any) {
    fastify.get('/', { websocket: true }, async (connection: any, req: any) => {
        try {
            // 1) Tercih edilen yol: bilet ile kimlik (query: ?ticket=...)
            const url = req.url || '';
            const urlParams = new URLSearchParams(url.split('?')[1] || '');
            const ticket = urlParams.get('ticket');

            let user: { id: number, username?: string } | undefined;

            if (ticket) {
                const [dataB64, sigB64] = ticket.split('.');
                if (!dataB64 || !sigB64) {
                    connection.socket.send(JSON.stringify({ type: 'authentication_error', error: 'Invalid ticket' }));
                    connection.socket.close();
                    return;
                }
                const secret = process.env.GATEWAY_SIGNING_SECRET || '';
                const expected = crypto.createHmac('sha256', secret).update(dataB64).digest('base64url');
                try {
                    const ok = crypto.timingSafeEqual(Buffer.from(sigB64), Buffer.from(expected));
                    if (!ok) {
                        connection.socket.send(JSON.stringify({ type: 'authentication_error', error: 'Invalid ticket signature' }));
                        connection.socket.close();
                        return;
                    }
                    const json = JSON.parse(Buffer.from(dataB64, 'base64url').toString());
                    if (!json.exp || Date.now() > json.exp) {
                        connection.socket.send(JSON.stringify({ type: 'authentication_error', error: 'Ticket expired' }));
                        connection.socket.close();
                        return;
                    }
                    user = { id: json.id, username: json.username };
                } catch {
                    connection.socket.send(JSON.stringify({ type: 'authentication_error', error: 'Invalid ticket payload' }));
                    connection.socket.close();
                    return;
                }
            } else {
                // 2) Alternatif: HMAC başlıkları (gateway WS header forward varsa)
                const data = req.headers['x-user-data'] as string | undefined;
                const sig = req.headers['x-user-sig'] as string | undefined;
                const issuer = req.headers['x-auth-issued-by'] as string | undefined;

                if (data && sig && issuer === 'api-gateway') {
                    const secret = process.env.GATEWAY_SIGNING_SECRET || '';
                    const expected = crypto.createHmac('sha256', secret).update(data).digest('hex');
                    try {
                        const ok = crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
                        if (!ok) {
                            connection.socket.send(JSON.stringify({ type: 'authentication_error', error: 'Invalid signature' }));
                            connection.socket.close();
                            return;
                        }
                        user = JSON.parse(data);
                    } catch {
                        connection.socket.send(JSON.stringify({ type: 'authentication_error', error: 'Invalid signature or user data' }));
                        connection.socket.close();
                        return;
                    }
                } else {
                    connection.socket.send(JSON.stringify({ type: 'authentication_required', error: 'Authentication required (ticket or HMAC headers)' }));
                    connection.socket.close();
                    return;
                }
            }

            if (!user) {
                connection.socket.send(JSON.stringify({ type: 'authentication_error', error: 'User not resolved' }));
                connection.socket.close();
                return;
            }

            const previousConnectionCount = connectionManager.addUserConnection(user.id, connection.socket);

            connection.socket.send(JSON.stringify({
                type: 'WELCOME',
                message: `Hello ${user.username || 'User'}!`,
                authenticated: true
            }));

            connection.socket.on('message', async (message: Buffer) => {
                try {
                    const data = JSON.parse(message.toString());
                    await handleWebSocketMessage(user.id, data);
                } catch (error) {
                    console.error('Invalid message format:', error);
                }
            });

            connection.socket.on('close', () => {
                connectionManager.removeUserConnection(user.id, connection.socket);
                console.log(`User ${(user.username || user.id)} disconnected from chat`);
            });

            connection.socket.on('error', (error: Error) => {
                console.error('WebSocket error for user:', (user.username || user.id), error);
                connectionManager.removeUserConnection(user.id, connection.socket);
            });

        } catch (error) {
            console.error('Error handling WebSocket connection:', error);
            try {
                connection.socket.send(JSON.stringify({
                    type: 'connection_error',
                    error: 'Failed to establish connection'
                }));
                connection.socket.close();
            } catch (sendError) {
                console.error('Failed to send error message:', sendError);
            }
        }
    });
});

// İkinci WS endpoint (/ws) – aynı doğrulama mantığı
app.register(async function (fastify) {
    fastify.get('/ws', { websocket: true }, async (connection: { socket: WebSocket }, req: import('fastify').FastifyRequest) => {
        const url = (req as any).url || '';
        const urlParams = new URLSearchParams(url.split('?')[1] || '');
        const ticket = urlParams.get('ticket');

        let userId: number | undefined;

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
                if (!ok) {
                    connection.socket.close(1008, 'Invalid ticket signature');
                    return;
                }
                const json = JSON.parse(Buffer.from(dataB64, 'base64url').toString());
                if (!json.exp || Date.now() > json.exp) {
                    connection.socket.close(1008, 'Ticket expired');
                    return;
                }
                userId = json.id;
            } catch {
                connection.socket.close(1008, 'Invalid ticket payload');
                return;
            }
        } else {
            const data = req.headers['x-user-data'] as string | undefined;
            const sig = req.headers['x-user-sig'] as string | undefined;
            const issuer = req.headers['x-auth-issued-by'] as string | undefined;

            if (!data || !sig || issuer !== 'api-gateway') {
                connection.socket.close(1008, 'Authentication required (ticket or HMAC headers)');
                return;
            }

            const secret = process.env.GATEWAY_SIGNING_SECRET || '';
            const expected = crypto.createHmac('sha256', secret).update(data).digest('hex');
            try {
                const ok = crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
                if (!ok) {
                    connection.socket.close(1008, 'Invalid signature');
                    return;
                }
                const user = JSON.parse(data) as { id: number };
                userId = user.id;
                if (!userId) {
                    connection.socket.close(1008, 'Invalid user data');
                    return;
                }
            } catch {
                connection.socket.close(1008, 'Authentication error');
                return;
            }
        }

        console.log(`Chat WebSocket connected: User ${userId}`);
        connectionManager.addUserConnection(userId as number, connection.socket);

        connection.socket.on('message', async (message: Buffer) => {
            try {
                const data = JSON.parse(message.toString());
                await handleWebSocketMessage(userId as number, data);
            } catch (error) {
                console.error('Invalid message format:', error);
            }
        });

        connection.socket.on('close', () => {
            console.log(`Chat WebSocket disconnected: User ${userId}`);
            connectionManager.removeUserConnection(userId as number, connection.socket);
        });
    });
});

async function handleWebSocketMessage(userId: number, data: any) {
  const { type, payload } = data;

  switch (type) {
    case 'PRIVATE_MESSAGE': 
      chatController.handlePrivateMessage(userId, payload);
      break;
    default:
      console.warn('Unknown WebSocket message type:', type);
  }
}

const start = async () => {
    try {
        await app.listen({ port: 3005, host: '0.0.0.0' });
        console.log('🚀 Modular Chat service running on port 3005');
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

start();