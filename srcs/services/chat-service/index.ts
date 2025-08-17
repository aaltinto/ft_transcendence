import Fastify from 'fastify';
import websocket from '@fastify/websocket';
import cors from '@fastify/cors';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import { URLSearchParams } from 'url';
import { IncomingMessage } from 'http';

import './data/db.js';
import { ConnectionManager } from './classes/ConnectionManager.js';
import { ChatController } from './classes/ChatController.js';
import { handleWebSocketMessage } from './routes/websocketHandler.js';
import { registerRestApiRoutes } from './routes/restApiHandler.js';

dotenv.config();

const app = Fastify();
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
    console.error("JWT_SECRET is not defined. Shutting down.");
    process.exit(1);
}

app.register(cors, { origin: '*' });

app.register(websocket, {
    options: {
        verifyClient: (info: { req: IncomingMessage }, done: (res: boolean, code?: number, message?: string) => void) => {
            const params = new URLSearchParams(info.req.url?.split('?')[1] || '');
            const token = params.get('token');
            if (!token) return done(false, 401, 'Unauthorized');
            
            jwt.verify(token, JWT_SECRET, (err, decoded) => {
                if (err) return done(false, 401, 'Unauthorized');
                (info.req as any).user = decoded;
                done(true);
            });
        }
    }
});

const connectionManager = new ConnectionManager();
const chatController = new ChatController(connectionManager);

registerRestApiRoutes(app, chatController);

app.get('/', { websocket: true }, (connection, req) => {
    const user = req.user as { id: number, username: string };
    
    connectionManager.addUserConnection(user.id, connection.socket);
    connection.socket.send(JSON.stringify({ type: 'WELCOME', message: `Hello ${user.username}!` }));

    connection.socket.on('message', (message: Buffer) => {
        handleWebSocketMessage(message.toString(), user, connection, chatController);
    });

    connection.socket.on('close', () => {
        connectionManager.removeUserConnection(user.id, connection.socket);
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
