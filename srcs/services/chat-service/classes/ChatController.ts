import { PrivateMessagePayload, TypingPayload, MessagesReadPayload, GameInvitePayload, FileMessagePayload } from '../types/index.js';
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
                payload: { ...savedMessage, senderId, conversationId: conversation.id, content, message_type: 'text' }
            });
        } catch (error) {
            console.error("Error handling private message:", error);
        }
    }

    public async handleFileMessage(senderId: number, payload: FileMessagePayload) {
        const { recipientId, content, fileUrl, fileName, fileSize, fileType, messageType } = payload;
        if (senderId === recipientId) return;

        if (chatRepository.isUserBlocked(recipientId, senderId)) {
            console.log(`File message from ${senderId} to ${recipientId} blocked.`);
            return;
        }

        try {
            const conversation = chatRepository.findConversationBetweenUsers(senderId, recipientId) 
                || chatRepository.createConversation(senderId, recipientId);
            
            const savedMessage = chatRepository.saveMessage(
                conversation.id, 
                senderId, 
                content, 
                messageType,
                {
                    file_url: fileUrl,
                    file_name: fileName,
                    file_size: fileSize,
                    file_type: fileType
                }
            );

            const messagePayload = {
                ...savedMessage, 
                senderId, 
                conversationId: conversation.id, 
                content,
                message_type: messageType,
                file_url: fileUrl,
                file_name: fileName,
                file_size: fileSize,
                file_type: fileType
            };

            this.sendMessageToUser(recipientId, {
                type: 'NEW_FILE_MESSAGE',
                payload: messagePayload
            });
        } catch (error) {
            console.error("Error handling file message:", error);
        }
    }

    public handleTypingEvent(senderId: number, payload: TypingPayload, isTyping: boolean) {
        this.sendMessageToUser(payload.recipientId, {
            type: isTyping ? 'TYPING_STARTED' : 'TYPING_STOPPED',
            payload: { senderId }
        });
    }

    public handleMessagesRead(payload: MessagesReadPayload) {
        const { conversationId } = payload;
        try {
            // Mark messages as read in database
            chatRepository.markMessagesAsRead(conversationId, payload.userId);
            console.log(`Messages marked as read for conversation ${conversationId}`);
        } catch (error) {
            console.error('Error marking messages as read:', error);
        }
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
        console.log(`📤 Attempting to send message to user ${userId}. Connections found: ${connections?.size || 0}`);
        
        if (connections && connections.size > 0) {
            const outgoingMessage = JSON.stringify(message);
            connections.forEach(connection => {
                try {
                    connection.send(outgoingMessage);
                    console.log(`✅ Message of type ${message.type} sent to user ${userId} successfully.`);
                } catch (error) {
                    console.error(`❌ Failed to send message to user ${userId}:`, error);
                }
            });
        } else {
            console.log(`❌ No active connections found for user ${userId}. Message not delivered.`);
        }
    }
}
