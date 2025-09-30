import { PrivateMessagePayload } from '../types/index.js';
import { ConnectionManager } from './ConnectionManager.js';
import * as chatRepository from '../data/chatRepository.js';

export class ChatController {
    private connectionManager: ConnectionManager;

    constructor(connectionManager: ConnectionManager) {
        this.connectionManager = connectionManager;
    }

    public async handlePrivateMessage(senderId: number, payload: PrivateMessagePayload) {
        const { recipientId, content } = payload;

        if (chatRepository.isUserBlocked(recipientId, senderId)) {
            console.log(`Message from ${senderId} to ${recipientId} blocked.`);
            return;
        }

        try {
            const conversation = chatRepository.findConversationBetweenUsers(senderId, recipientId) 
                || chatRepository.createConversation(senderId, recipientId);
            
            const savedMessage = chatRepository.saveMessage(conversation.id, senderId, content, 'text');

            this.sendMessageToUser(recipientId, {
                type: 'NEW_PRIVATE_MESSAGE',
                payload: { ...savedMessage, senderId, conversationId: conversation.id, content, message_type: 'text' }
            });
        } catch (error) {
            console.error("Error handling private message:", error);
        }
    }


    // Get username by ID from User Service via API Gateway
    private async getUsernameById(userId: number): Promise<string> {
        try {
            const apiGatewayUrl = process.env.API_GATEWAY_URL || 'http://api-gateway:3000';
            const response = await fetch(`${apiGatewayUrl}/user/profile/${userId}`);
            
            if (response.ok) {
                const userData = await response.json();
                return userData.username || `User${userId}`;
            } else {
                console.warn(`Failed to fetch username for user ${userId} via API Gateway, using fallback`);
                return `User${userId}`;
            }
        } catch (error) {
            console.error(`Error fetching username for user ${userId} via API Gateway:`, error);
            return `User${userId}`;
        }
    }

    public async getUserConversations(userId: number) {
        return chatRepository.getUserConversations(userId);
    }

    public async getConversationHistory(userId: number, otherUserId: number) {
        console.log(`Getting conversation history between ${userId} and ${otherUserId}`);
        const conversation = chatRepository.findConversationBetweenUsers(userId, otherUserId);
        if (!conversation) {
            console.log('No conversation found, returning empty array');
            return [];
        }
        console.log(`Found conversation ${conversation.id}`);
        const messages = chatRepository.getMessagesForConversation(conversation.id);
        console.log(`Retrieved ${messages.length} messages:`, messages);
        return messages;
    }

    public async blockUser(blockerId: number, blockedId: number) {
        chatRepository.blockUser(blockerId, blockedId);
        return { success: true, message: `User ${blockedId} has been blocked.` };
    }

    public async unblockUser(blockerId: number, blockedId: number) {
        chatRepository.unblockUser(blockerId, blockedId);
        return { success: true, message: `User ${blockedId} has been unblocked.` };
    }

    public async getBlockedUsers(userId: number) {
        const rows = chatRepository.getBlockedUsers(userId);
        return rows.map(r => r.blocked_id);
    }

    private sendMessageToUser(userId: number, message: { type: string, payload: any }) {
        const connections = this.connectionManager.getUserConnections(userId);
        if (connections && connections.size > 0) {
            const outgoingMessage = JSON.stringify(message);
            connections.forEach(connection => connection.send(outgoingMessage));
            console.log(`Message of type ${message.type} sent to user ${userId}.`);
        }
    }
}
