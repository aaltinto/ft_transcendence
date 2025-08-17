import Fastify from 'fastify';
import dotenv from 'dotenv';
import proxy from '@fastify/http-proxy';
import { serviceEndpoints } from './classes/gateway_logic.js';
import rate_limit from '@fastify/rate-limit';

dotenv.config();

const app = Fastify();

app.addHook('preHandler', async (request, reply) => {
    console.log(`Incoming request: ${request.method} ${request.url}`);
    console.log(`Incoming request ip ${request.headers['x-forwarded-for']}`)
    console.log(`Incoming request ip ${request.ip}`)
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
    prefix: '/uploads/',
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