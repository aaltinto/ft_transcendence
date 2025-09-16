// anlık olmayan işlemler

import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { ChatController } from '../classes/ChatController.js';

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

    // ============ MESSAGE REACTIONS ============
    
    app.post('/messages/:messageId/reactions', async (request: FastifyRequest, reply: FastifyReply) => {
        const user = request.user as { id: number };
        const { messageId } = request.params as { messageId: string };
        const { emoji } = request.body as { emoji: string };
        
        try {
            const result = await controller.addReaction(user.id, parseInt(messageId), emoji);
            reply.send({ success: true, data: result });
        } catch (error) {
            reply.code(500).send({ error: 'Failed to add reaction' });
        }
    });

    app.delete('/messages/:messageId/reactions/:emoji', async (request: FastifyRequest, reply: FastifyReply) => {
        const user = request.user as { id: number };
        const { messageId, emoji } = request.params as { messageId: string, emoji: string };
        
        try {
            const result = await controller.removeReaction(user.id, parseInt(messageId), emoji);
            reply.send({ success: true, data: result });
        } catch (error) {
            reply.code(500).send({ error: 'Failed to remove reaction' });
        }
    });

    app.get('/messages/:messageId/reactions', async (request: FastifyRequest, reply: FastifyReply) => {
        const { messageId } = request.params as { messageId: string };
        
        try {
            const reactions = await controller.getMessageReactions(parseInt(messageId));
            reply.send({ success: true, data: reactions });
        } catch (error) {
            reply.code(500).send({ error: 'Failed to get reactions' });
        }
    });

    // ============ STICKERS ============
    
    app.get('/stickers/categories', async (request: FastifyRequest, reply: FastifyReply) => {
        try {
            const categories = await controller.getStickerCategories();
            reply.send({ success: true, data: categories });
        } catch (error) {
            reply.code(500).send({ error: 'Failed to get sticker categories' });
        }
    });

    app.get('/stickers/category/:categoryId', async (request: FastifyRequest, reply: FastifyReply) => {
        const { categoryId } = request.params as { categoryId: string };
        
        try {
            const stickers = await controller.getStickersByCategory(parseInt(categoryId));
            reply.send({ success: true, data: stickers });
        } catch (error) {
            reply.code(500).send({ error: 'Failed to get stickers' });
        }
    });

    app.get('/stickers', async (request: FastifyRequest, reply: FastifyReply) => {
        try {
            const stickers = await controller.getAllStickers();
            reply.send({ success: true, data: stickers });
        } catch (error) {
            reply.code(500).send({ error: 'Failed to get all stickers' });
        }
    });
}
