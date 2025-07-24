import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import oauth2 from '@fastify/oauth2';
import fp from 'fastify-plugin';

export default fp(async function (fastify: FastifyInstance) {
    fastify.register()
})
