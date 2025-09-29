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

    // NEW: Game invite endpoints
    app.post('/game-invite', async (request: any, reply: any) => {
        try {
            const user = request.user;
            const { recipientId, gameMode } = request.body;

            if (!recipientId || !gameMode) {
                return reply.status(400).send({ 
                    success: false, 
                    error: 'recipientId and gameMode are required' 
                });
            }

            // Use WebSocket handler to send game invite
            controller.handleGameInvite(user.id, { recipientId, gameMode });

            return reply.send({ success: true, message: 'Game invite sent' });
        } catch (error) {
            console.error('Error sending game invite:', error);
            return reply.status(500).send({ success: false, error: 'Internal server error' });
        }
    });

    app.post('/game-invite/:inviteId/respond', async (request: any, reply: any) => {
        try {
            const user = request.user;
            const { inviteId } = request.params;
            const { accepted } = request.body;

            if (typeof accepted !== 'boolean') {
                return reply.status(400).send({ 
                    success: false, 
                    error: 'accepted field is required and must be boolean' 
                });
            }

            // Get game invite from database
            const gameInvite = chatRepository.getGameInvite(inviteId);
            if (!gameInvite) {
                return reply.status(404).send({ 
                    success: false, 
                    error: 'Game invite not found' 
                });
            }

            // Check if the user is the recipient
            if (gameInvite.recipient_id !== user.id) {
                return reply.status(403).send({ 
                    success: false, 
                    error: 'You are not authorized to respond to this invite' 
                });
            }

            // Update invite status
            chatRepository.updateGameInviteStatus(inviteId, accepted ? 'accepted' : 'declined');

            // Handle the response
            await controller.handleGameInviteResponse(user.id, { 
                inviteId, 
                accepted, 
                senderId: gameInvite.sender_id
            });

            return reply.send({ 
                success: true, 
                message: `Game invite ${accepted ? 'accepted' : 'declined'}` 
            });
        } catch (error) {
            console.error('Error responding to game invite:', error);
            return reply.status(500).send({ success: false, error: 'Internal server error' });
        }
    });
}
