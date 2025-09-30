// anlık olmayan işlemler

import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { ChatController } from '../classes/ChatController.js';
import * as chatRepository from '../data/chatRepository.js';

export function registerRestApiRoutes(app: FastifyInstance, controller: ChatController) {

    // Get user's conversations list
    app.get('/conversations', async (request: FastifyRequest, reply: FastifyReply) => {
        const user = request.user as { id: number };
        
        try {
            // This would need to be implemented in chatRepository
            // For now, return empty array
            const conversations = await controller.getUserConversations(user.id);
            reply.send({ success: true, data: conversations });
        } catch (error) {
            reply.code(500).send({ error: 'Failed to fetch conversations' });
        }
    });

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

    // Get blocked users for current user
    app.get('/blocked', async (request: FastifyRequest, reply: FastifyReply) => {
        const user = request.user as { id: number };
        const ids = await controller.getBlockedUsers(user.id);
        reply.send({ success: true, data: ids });
    });

    // Send message to another user
    app.post('/send-message', async (request: FastifyRequest, reply: FastifyReply) => {
        const user = request.user as { id: number };
        const { recipientId, content } = request.body as { recipientId: number; content: string };

        if (!recipientId || !content) {
            return reply.status(400).send({ 
                success: false, 
                error: 'recipientId and content are required' 
            });
        }
        try {
            // Use WebSocket handler to send message
            await controller.handlePrivateMessage(user.id, { recipientId, content });
            
            return reply.send({ success: true, message: 'Message sent successfully' });
        } catch (error) {
            console.error('Error sending message:', error);
            return reply.status(500).send({ success: false, error: 'Internal server error' });
        }
    });

}
