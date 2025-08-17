import { PrivateMessagePayload, TypingPayload, MessagesReadPayload, GameInvitePayload } from '../types/index.js';
import { ConnectionManager } from './ConnectionManager.js';
import * as chatRepository from '../data/chatRepository.js';

export class ChatController {
    private connectionManager: ConnectionManager;

    constructor(connectionManager: ConnectionManager) {
        this.connectionManager = connectionManager;
    }

    public async handlePrivateMessage(senderId: number, payload: PrivateMessagePayload) {
        const { recipientId, content } = payload;
        if (senderId === recipientId) return;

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
                payload: { ...savedMessage, senderId, conversationId: conversation.id, content }
            });
        } catch (error) {
            console.error("Error handling private message:", error);
        }
    }

    public handleTypingEvent(senderId: number, payload: TypingPayload, isTyping: boolean) {
        this.sendMessageToUser(payload.recipientId, {
            type: isTyping ? 'TYPING_STARTED' : 'TYPING_STOPPED',
            payload: { senderId }
        });
    }

    public handleMessagesRead(payload: MessagesReadPayload) {
        // TODO: Bu fonksiyonun içini dolduracağız.
        console.log('Handling messages read event:', payload);
    }

    public handleGameInvite(senderId: number, payload: GameInvitePayload) {
        const { recipientId, gameMode } = payload;
        if (chatRepository.isUserBlocked(recipientId, senderId)) return;

        const conversation = chatRepository.findConversationBetweenUsers(senderId, recipientId) 
            || chatRepository.createConversation(senderId, recipientId);
        chatRepository.saveMessage(conversation.id, senderId, `Sizi bir ${gameMode} oyununa davet etti.`, 'game_invite');

        this.sendMessageToUser(recipientId, {
            type: 'GAME_INVITE_RECEIVED',
            payload: { senderId, gameMode }
        });
    }

    public async getConversationHistory(userId: number, otherUserId: number) {
        const conversation = chatRepository.findConversationBetweenUsers(userId, otherUserId);
        if (!conversation) {
            return [];
        }
        return chatRepository.getMessagesForConversation(conversation.id);
    }

    public async blockUser(blockerId: number, blockedId: number) {
        chatRepository.blockUser(blockerId, blockedId);
        return { success: true, message: `User ${blockedId} has been blocked.` };
    }

    public async unblockUser(blockerId: number, blockedId: number) {
        chatRepository.unblockUser(blockerId, blockedId);
        return { success: true, message: `User ${blockedId} has been unblocked.` };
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
