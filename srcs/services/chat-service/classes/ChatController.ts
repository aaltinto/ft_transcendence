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

    // ============ MESSAGE REACTIONS ============

    public async addReaction(userId: number, messageId: number, emoji: string) {
        try {
            const result = chatRepository.addReaction(messageId, userId, emoji);
            
            // Notify all users in the conversation about the reaction
            const message = chatRepository.getMessageById(messageId) as any;
            if (message) {
                const conversation = chatRepository.getConversationById(message.conversation_id) as any;
                if (conversation) {
                    const participants = chatRepository.getConversationParticipants(conversation.id) as any[];
                    participants.forEach((participant: any) => {
                        this.sendMessageToUser(participant.user_id, {
                            type: 'MESSAGE_REACTION_ADDED',
                            payload: { messageId, userId, emoji }
                        });
                    });
                }
            }
            
            return result;
        } catch (error) {
            console.error('Error adding reaction:', error);
            throw error;
        }
    }

    public async removeReaction(userId: number, messageId: number, emoji: string) {
        try {
            const result = chatRepository.removeReaction(messageId, userId, emoji);
            
            // Notify all users in the conversation about the reaction removal
            const message = chatRepository.getMessageById(messageId) as any;
            if (message) {
                const conversation = chatRepository.getConversationById(message.conversation_id) as any;
                if (conversation) {
                    const participants = chatRepository.getConversationParticipants(conversation.id) as any[];
                    participants.forEach((participant: any) => {
                        this.sendMessageToUser(participant.user_id, {
                            type: 'MESSAGE_REACTION_REMOVED',
                            payload: { messageId, userId, emoji }
                        });
                    });
                }
            }
            
            return result;
        } catch (error) {
            console.error('Error removing reaction:', error);
            throw error;
        }
    }

    public async getMessageReactions(messageId: number) {
        try {
            return chatRepository.getMessageReactions(messageId);
        } catch (error) {
            console.error('Error getting message reactions:', error);
            throw error;
        }
    }

    // ============ STICKERS ============

    public async getStickerCategories() {
        try {
            return chatRepository.getStickerCategories();
        } catch (error) {
            console.error('Error getting sticker categories:', error);
            throw error;
        }
    }

    public async getStickersByCategory(categoryId: number) {
        try {
            return chatRepository.getStickersByCategory(categoryId);
        } catch (error) {
            console.error('Error getting stickers by category:', error);
            throw error;
        }
    }

    public async getAllStickers() {
        try {
            return chatRepository.getAllStickers();
        } catch (error) {
            console.error('Error getting all stickers:', error);
            throw error;
        }
    }
}
