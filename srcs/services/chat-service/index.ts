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

// JWT Authentication middleware for REST API routes
app.addHook('preHandler', async (request, reply) => {
    // Skip auth for WebSocket connections (handled separately)
    if (request.headers.upgrade === 'websocket') {
        return;
    }
    
    // JWT verification via x-user-data header (from API Gateway)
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

// WebSocket endpoint for real-time chat with authentication
app.register(async function (fastify: any) {
    fastify.get('/', { websocket: true }, async (connection: any, req: any) => {
        console.log('New WebSocket connection attempt');
        console.log('🔍 Connection object keys:', Object.keys(connection));
        console.log('🔍 Connection socket:', !!connection.socket);

        try {
            // Extract token from query params (API Gateway proxy style)
            const url = req.url || '';
            const urlParams = new URLSearchParams(url.split('?')[1] || '');
            const token = urlParams.get('token');

            console.log('🔍 WebSocket auth - URL:', url);
            console.log('🔍 WebSocket auth - Token received:', token ? token.substring(0, 100) + '...' : 'null');

            if (!token) {
                console.log('❌ WebSocket auth - No token provided');
                connection.socket.send(JSON.stringify({ 
                    type: 'authentication_required', 
                    error: 'Authentication token required' 
                }));
                connection.socket.close();
                return;
            }

            // Validate token using lightweight validator
            console.log('🔍 WebSocket auth - Validating token...');
            const authResult = await jwtValidator.validateToken(token);
            console.log('🔍 WebSocket auth - Validation result:', authResult);
            
            if (!authResult.valid || !authResult.decoded) {
                console.log('❌ WebSocket auth - Token validation failed:', authResult.error);
                connection.socket.send(JSON.stringify({ 
                    type: 'authentication_error', 
                    error: authResult.error || 'Invalid token' 
                }));
                connection.socket.close();
                return;
            }

            const user = authResult.decoded as { id: number, username: string };
            
            // Add connection to manager
            connectionManager.addUserConnection(user.id, connection.socket);
            
            // Send welcome message
            connection.socket.send(JSON.stringify({ 
                type: 'WELCOME', 
                message: `Hello ${user.username}!`,
                authenticated: true
            }));

            // Handle incoming messages
            connection.socket.on('message', (message: Buffer) => {
                handleWebSocketMessage(message.toString(), user, connection.socket, chatController);
            });

            // Handle disconnection
            connection.socket.on('close', () => {
                connectionManager.removeUserConnection(user.id, connection.socket);
                console.log(`User ${user.username} disconnected from chat`);
            });

            // Handle errors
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
