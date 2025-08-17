// anlık olmayan işlemler

import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { ChatController } from '../classes/ChatController.js';

export function registerRestApiRoutes(app: FastifyInstance, controller: ChatController) {

    app.get('/messages/:otherUserId', async (request: FastifyRequest, reply: FastifyReply) => {
        const user = request.user as { id: number };
        const { otherUserId } = request.params as { otherUserId: string };
        
        const messages = await controller.getConversationHistory(user.id, parseInt(otherUserId));
        reply.send(messages);
    });

    app.post('/block/:userIdToBlock', async (request: FastifyRequest, reply: FastifyReply) => {
        const user = request.user as { id: number };
        const { userIdToBlock } = request.params as { userIdToBlock: string };

        const result = await controller.blockUser(user.id, parseInt(userIdToBlock));
        reply.send(result);
    });

    app.delete('/block/:userIdToUnblock', async (request: FastifyRequest, reply: FastifyReply) => {
        const user = request.user as { id: number };
        const { userIdToUnblock } = request.params as { userIdToUnblock: string };

        const result = await controller.unblockUser(user.id, parseInt(userIdToUnblock));
        reply.send(result);
    });
}
