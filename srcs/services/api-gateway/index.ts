import Fastify from 'fastify';
import dotenv from 'dotenv';
import crypto from 'crypto';
import proxy from '@fastify/http-proxy';
import cookie from '@fastify/cookie'
import {
    serviceEndpoints, 
    gatewayClass, 
    requiresJWT } from './classes/gateway_logic.js';
import rate_limit from '@fastify/rate-limit';

dotenv.config();

const app = Fastify();
const gateway = new gatewayClass()

app.register(cookie, {
    secret: process.env.COOKIE_SECRET
})

app.addHook('preHandler', async (request, reply) => {
    console.log(`Incoming request: ${request.method} ${request.url}`);
    // Skip JWT check for chat WS when ticket-based auth is used
    try {
        const urlStr = request.url || '';
        if (urlStr.startsWith('/chat-ws') && (urlStr.includes('ticket=') || (request.query && (request.query as any).ticket))) {
            console.log('Ticket-based /chat-ws request, skipping JWT verification');
            return;
        }
        if (urlStr.startsWith('/ws') && (urlStr.includes('ticket=') || (request.query && (request.query as any).ticket))) {
            console.log('Ticket-based /ws request, skipping JWT verification');
            return;
        }
    } catch {}
    if (requiresJWT(request.url)) {
        console.log("Checking token..")
        const token = gateway.getToken(request);
        if (!token) {
            console.log("Missing authentication token");
            return reply.status(401).send({success: false, error: "Missing authentication token"});
        }
        const result = await gateway.verifyJWT(token);
        if (!result.success) {
            console.log("Token verification failed", result.error);
            return reply.status(result.status).send({success: false, error: result.error})
        }
        if (result.payload) {
            const data = JSON.stringify(result.payload);
            const secret = process.env.GATEWAY_SIGNING_SECRET || '';
            const sig = crypto.createHmac('sha256', secret).update(data).digest('hex');

            request.headers['x-user-data'] = data;
            request.headers['x-user-sig'] = sig;
            request.headers['x-auth-issued-by'] = 'api-gateway';
            if (request.method == "GET" && request.url == "/auth/refresh") {
                console.log("adding refresh token into header");
                request.headers['x-refresh-token'] = token;
            }
        }
        console.log("Token accepted");
    } else {
        console.log("No token reqired");
    }
});

app.post('/chat-ws-ticket', async (request, reply) => {
    try {
        const userDataRaw = request.headers['x-user-data'] as string | undefined;
        if (!userDataRaw) {
            return reply.status(401).send({ success: false, error: 'Unauthorized' });
        }
        const userData = JSON.parse(userDataRaw);
        const expMs = Date.now() + 5 * 60 * 1000; // 5 minutes
        const payload = { id: userData.id, username: userData.username, exp: expMs };
        const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
        const secret = process.env.GATEWAY_SIGNING_SECRET || '';
        const sig = crypto.createHmac('sha256', secret).update(data).digest('base64url');
        const ticket = `${data}.${sig}`;
        return reply.send({ success: true, ticket, exp: expMs });
    } catch (err) {
        return reply.status(500).send({ success: false, error: 'Failed to issue ticket' });
    }
});

app.post('/game-ws-ticket', async (request, reply) => {
    try {
        const userDataRaw = request.headers['x-user-data'] as string | undefined;
        if (!userDataRaw) {
            return reply.status(401).send({ success: false, error: 'Unauthorized' });
        }
        const userData = JSON.parse(userDataRaw);
        const expMs = Date.now() + 5 * 60 * 1000; // 5 minutes
        const payload = { id: userData.id, username: userData.username, exp: expMs };
        const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
        const secret = process.env.GATEWAY_SIGNING_SECRET || '';
        const sig = crypto.createHmac('sha256', secret).update(data).digest('base64url');
        const ticket = `${data}.${sig}`;
        return reply.send({ success: true, ticket, exp: expMs });
    } catch (err) {
        return reply.status(500).send({ success: false, error: 'Failed to issue game ticket' });
    }
});

app.register(rate_limit, {
    max: 100,
    timeWindow: 1000 * 60,
    global: true,
    keyGenerator: (request) => {
        return request.headers['x-real-ip'] as string;
    }
});

app.register(proxy, {
    upstream: serviceEndpoints.get('auth') as string,
    prefix: '/auth/',
    rewritePrefix: '/'
});
app.register(proxy, {
    upstream: serviceEndpoints.get('user') as string,
    prefix: '/user/',
    rewritePrefix: '/'
});
app.register(proxy, {
    upstream: serviceEndpoints.get('static') as string,
    prefix: '/image',
    rewritePrefix: '/image'
});
app.register(proxy, {
    upstream: serviceEndpoints.get('game') as string,
    prefix: '/game/',
    rewritePrefix: '/'
});
app.register(proxy, {
    upstream: serviceEndpoints.get('game') as string,
    prefix: '/ws/',
    websocket: true,
    rewritePrefix: '/ws/'
});

app.register(proxy, {
    upstream: serviceEndpoints.get('chat') as string,
    prefix: '/chat-api',
    rewritePrefix: '',
});

app.register(proxy, {
    upstream: serviceEndpoints.get('chat') as string,
    prefix: '/chat-ws',
    rewritePrefix: '',
    websocket: true,
});


app.listen( {port : 3000, host: '0.0.0.0'}, () => {
    console.log("Server running at localhost:3000");
});