import Fastify from 'fastify';
import dotenv from 'dotenv';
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
            request.headers['x-user-data'] = JSON.stringify(result.payload);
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