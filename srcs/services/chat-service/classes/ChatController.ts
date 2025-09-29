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

    public async handleGameInvite(senderId: number, payload: GameInvitePayload) {
        const { recipientId, gameMode } = payload;
        if (chatRepository.isUserBlocked(recipientId, senderId)) return;

        const conversation = chatRepository.findConversationBetweenUsers(senderId, recipientId) 
            || chatRepository.createConversation(senderId, recipientId);
        
        // Generate a unique invite ID
        const inviteId = Math.random().toString(36).substr(2, 9);
        
        // Save game invite to database
        chatRepository.saveGameInvite(inviteId, senderId, recipientId, gameMode);
        
        // Save invite message
        chatRepository.saveMessage(conversation.id, senderId, `Oyun daveti: ${gameMode} (ID: ${inviteId})`, 'game_invite');

        const senderUsername = await this.getUsernameById(senderId);
        this.sendMessageToUser(recipientId, {
            type: 'GAME_INVITE_RECEIVED',
            payload: { 
                senderId, 
                gameMode,
                inviteId,
                senderUsername
            }
        });
    }

    // NEW: Handle game invite response
    public async handleGameInviteResponse(responderId: number, payload: { inviteId: string; accepted: boolean; senderId: number }) {
        const { inviteId, accepted, senderId } = payload;
        
        if (accepted) {
            // Create private game between the two users
            try {
                const result = await this.createPrivateGameForUsers(senderId, responderId);
                
                if (result.success) {
                    // Get usernames for both players
                    const [responderUsername, senderUsername] = await Promise.all([
                        this.getUsernameById(responderId),
                        this.getUsernameById(senderId)
                    ]);
                    
                    // Notify both players that the invite was accepted and game is ready
                    this.sendMessageToUser(senderId, {
                        type: 'GAME_INVITE_ACCEPTED',
                        payload: { 
                            responderId,
                            inviteId,
                            responderUsername,
                            gameReady: true,
                            message: 'Oyun daveti kabul edildi! Game sayfasına geçebilirsiniz.'
                        }
                    });
                    
                    this.sendMessageToUser(responderId, {
                        type: 'GAME_INVITE_ACCEPTED',
                        payload: { 
                            senderId,
                            inviteId,
                            senderUsername,
                            gameReady: true,
                            message: 'Oyun daveti kabul edildi! Game sayfasına geçebilirsiniz.'
                        }
                    });
                } else {
                    // Game creation failed, notify both users
                    const errorMessage = result.error || 'Oyun oluşturulamadı';
                    
                    this.sendMessageToUser(senderId, {
                        type: 'GAME_INVITE_ERROR',
                        payload: { 
                            inviteId,
                            error: errorMessage
                        }
                    });
                    
                    this.sendMessageToUser(responderId, {
                        type: 'GAME_INVITE_ERROR',
                        payload: { 
                            inviteId,
                            error: errorMessage
                        }
                    });
                }
            } catch (error) {
                console.error('Error creating private game:', error);
                
                // Notify both users about the error
                const errorMessage = 'Oyun oluşturulurken bir hata oluştu';
                this.sendMessageToUser(senderId, {
                    type: 'GAME_INVITE_ERROR',
                    payload: { inviteId, error: errorMessage }
                });
                this.sendMessageToUser(responderId, {
                    type: 'GAME_INVITE_ERROR',
                    payload: { inviteId, error: errorMessage }
                });
            }
        } else {
            // Get responder username for decline notification
            const responderUsername = await this.getUsernameById(responderId);
            
            // Notify sender that invite was declined
            this.sendMessageToUser(senderId, {
                type: 'GAME_INVITE_DECLINED',
                payload: { 
                    responderId,
                    inviteId,
                    responderUsername
                }
            });
        }
    }

    // NEW: Create private game between two users via Game Service
    private async createPrivateGameForUsers(player1Id: number, player2Id: number): Promise<{ success: boolean; error?: string; gameId?: string }> {
        try {
            // DÜZELTME: Doğru environment variable kullan veya hardcode et
            const gameServiceUrl = process.env.GAME_SERVICE_URL || 'http://game-service:3004';
            
            const response = await fetch(`${gameServiceUrl}/private-game`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    player1Id,
                    player2Id
                })
            });

            if (response.ok) {
                const result = await response.json();
                return { success: true, gameId: result.gameId };
            } else {
                const error = await response.json();
                return { success: false, error: error.error || 'Failed to create private game' };
            }
        } catch (error) {
            console.error('Error communicating with Game Service:', error);
            return { success: false, error: 'Game Service communication failed' };
        }
    }

    // Get username by ID from User Service
    private async getUsernameById(userId: number): Promise<string> {
        try {
            const userServiceUrl = process.env.USER_SERVICE_URL || 'http://user-service:3003';
            const response = await fetch(`${userServiceUrl}/profile/${userId}`);
            
            if (response.ok) {
                const userData = await response.json();
                return userData.username || `User${userId}`;
            } else {
                console.warn(`Failed to fetch username for user ${userId}, using fallback`);
                return `User${userId}`;
            }
        } catch (error) {
            console.error(`Error fetching username for user ${userId}:`, error);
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
