import Fastify from 'fastify';
import websocket from '@fastify/websocket';
import cors from '@fastify/cors';
import dotenv from 'dotenv';
import { WebSocket } from 'ws';

import './data/db.js';
import { ConnectionManager } from './classes/ConnectionManager.js';
import { ChatController } from './classes/ChatController.js';
import { handleWebSocketMessage } from './routes/websocketHandler.js';
import { registerRestApiRoutes } from './routes/restApiHandler.js';
import { JWTValidator } from './utils/JWTValidator.js';

dotenv.config();

const app = Fastify();
const jwtValidator = new JWTValidator();

app.register(cors, { origin: '*' });

app.addHook('preHandler', async (request, reply) => {
    if (request.headers.upgrade === 'websocket') {
        return;
    }

    const userData = request.headers['x-user-data'] as string;
    if (!userData) {
        return reply.status(401).send({ error: 'Authentication required' });
    }
    
    try {
        const user = JSON.parse(userData);
        (request as any).user = user;
    } catch (error) {
        return reply.status(401).send({ error: 'Invalid user data' });
    }
});

app.register(websocket);

const connectionManager = new ConnectionManager();
const chatController = new ChatController(connectionManager);

registerRestApiRoutes(app, chatController);

app.register(async function (fastify: any) {
    fastify.get('/', { websocket: true }, async (connection: any, req: any) => {

        try {
            const url = req.url || '';
            const urlParams = new URLSearchParams(url.split('?')[1] || '');
            const token = urlParams.get('token');

            if (!token) {
                connection.socket.send(JSON.stringify({ 
                    type: 'authentication_required', 
                    error: 'Authentication token required' 
                }));
                connection.socket.close();
                return;
            }

            const authResult = await jwtValidator.validateToken(token);
            
            if (!authResult.valid || !authResult.decoded) {
                connection.socket.send(JSON.stringify({ 
                    type: 'authentication_error', 
                    error: authResult.error || 'Invalid token' 
                }));
                connection.socket.close();
                return;
            }

            const user = authResult.decoded as { id: number, username: string };
                        
            const previousConnectionCount = connectionManager.addUserConnection(user.id, connection.socket);
            
            connection.socket.send(JSON.stringify({ 
                type: 'WELCOME', 
                message: `Hello ${user.username}!`,
                authenticated: true
            }));

            connection.socket.on('message', (message: Buffer) => {
                handleWebSocketMessage(message.toString(), user, connection.socket, chatController);
            });

            connection.socket.on('close', () => {
                connectionManager.removeUserConnection(user.id, connection.socket);
                console.log(`User ${user.username} disconnected from chat`);
            });

            connection.socket.on('error', (error: Error) => {
                console.error('WebSocket error for user:', user.username, error);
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
