import db from './db.js';

export function findConversationBetweenUsers(userId1: number, userId2: number): { id: number } | undefined {
    console.log(`Looking for conversation between ${userId1} and ${userId2}`);
    const query = `
        SELECT p1.conversation_id as id
        FROM participants AS p1
        JOIN participants AS p2 ON p1.conversation_id = p2.conversation_id
        WHERE p1.user_id = ? AND p2.user_id = ?
    `;
    const result = db.prepare(query).get(userId1, userId2) as { id: number } | undefined;
    console.log('Conversation found:', result);
    return result;
}

export function createConversation(userId1: number, userId2: number): { id: number } {
    const transaction = db.transaction(() => {
        const result = db.prepare('INSERT INTO conversations DEFAULT VALUES').run();
        const conversationId = result.lastInsertRowid as number;
        const addParticipant = db.prepare('INSERT INTO participants (conversation_id, user_id) VALUES (?, ?)');
        addParticipant.run(conversationId, userId1);
        addParticipant.run(conversationId, userId2);
        return { id: conversationId };
    });
    return transaction();
}


export function saveMessage(
    conversationId: number, 
    senderId: number, 
    content: string, 
    type: string = 'text',
    fileData?: {
        file_url?: string,
        file_name?: string,
        file_size?: number,
        file_type?: string
    }
): { id: number, created_at: string } {
    let query: string;
    let params: any[];
    
    if (fileData) {
        query = `INSERT INTO messages 
                (conversation_id, sender_id, content, message_type, file_url, file_name, file_size, file_type) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
        params = [
            conversationId, senderId, content, type,
            fileData.file_url, fileData.file_name, fileData.file_size, fileData.file_type
        ];
    } else {
        query = 'INSERT INTO messages (conversation_id, sender_id, content, message_type) VALUES (?, ?, ?, ?)';
        params = [conversationId, senderId, content, type];
    }
    
    const result = db.prepare(query).run(...params);
    const messageId = result.lastInsertRowid as number;
    const savedMessage = db.prepare('SELECT created_at FROM messages WHERE id = ?').get(messageId) as { created_at: string };
    return { id: messageId, created_at: savedMessage.created_at };
}

export function getMessagesForConversation(conversationId: number, limit: number = 50, offset: number = 0) {
    console.log(`Getting messages for conversation ${conversationId}`);
    const query = `
        SELECT id, sender_id, content, message_type, is_read, created_at,
               file_url, file_name, file_size, file_type
        FROM messages
        WHERE conversation_id = ?
        ORDER BY created_at ASC
        LIMIT ? OFFSET ?
    `;
    const messages = db.prepare(query).all(conversationId, limit, offset);
    console.log(`Retrieved ${messages.length} messages from DB:`, messages);
    return messages;
}

export function markMessagesAsRead(conversationId: number, readerId: number) {
    const query = `
        UPDATE messages
        SET is_read = TRUE
        WHERE conversation_id = ? AND sender_id != ? AND is_read = FALSE
    `;
    return db.prepare(query).run(conversationId, readerId);
}


export function blockUser(blockerId: number, blockedId: number) {
    const query = 'INSERT OR IGNORE INTO blocked_users (blocker_id, blocked_id) VALUES (?, ?)';
    return db.prepare(query).run(blockerId, blockedId);
}

export function unblockUser(blockerId: number, blockedId: number) {
    const query = 'DELETE FROM blocked_users WHERE blocker_id = ? AND blocked_id = ?';
    return db.prepare(query).run(blockerId, blockedId);
}

export function isUserBlocked(potentialBlockerId: number, potentialBlockedId: number): boolean {
    const query = 'SELECT 1 FROM blocked_users WHERE blocker_id = ? AND blocked_id = ?';
    const result = db.prepare(query).get(potentialBlockerId, potentialBlockedId);
    return result !== undefined;
}

export function getBlockedUsers(blockerId: number): { blocked_id: number }[] {
    const query = 'SELECT blocked_id FROM blocked_users WHERE blocker_id = ? ORDER BY blocked_id ASC';
    return db.prepare(query).all(blockerId) as { blocked_id: number }[];
}

export function getUserConversations(userId: number) {
    const query = `
        SELECT 
            c.id as conversation_id,
            c.created_at as conversation_created_at,
            (SELECT p2.user_id FROM participants p2 WHERE p2.conversation_id = c.id AND p2.user_id != ?) as other_user_id,
            (SELECT content FROM messages WHERE conversation_id = c.id ORDER BY created_at DESC LIMIT 1) as last_message,
            (SELECT created_at FROM messages WHERE conversation_id = c.id ORDER BY created_at DESC LIMIT 1) as last_message_time,
            (SELECT COUNT(*) FROM messages WHERE conversation_id = c.id AND sender_id != ? AND is_read = FALSE) as unread_count
        FROM conversations c
        JOIN participants p ON c.id = p.conversation_id
        WHERE p.user_id = ?
        ORDER BY last_message_time DESC
    `;
    return db.prepare(query).all(userId, userId, userId);
}

// Game invite functions
export function saveGameInvite(inviteId: string, senderId: number, recipientId: number, gameMode: string) {
    const query = `
        INSERT INTO game_invites (id, sender_id, recipient_id, game_mode, status)
        VALUES (?, ?, ?, ?, 'pending')
    `;
    return db.prepare(query).run(inviteId, senderId, recipientId, gameMode);
}

export function getGameInvite(inviteId: string): { sender_id: number; recipient_id: number; game_mode: string; status: string } | undefined {
    const query = 'SELECT sender_id, recipient_id, game_mode, status FROM game_invites WHERE id = ?';
    return db.prepare(query).get(inviteId) as { sender_id: number; recipient_id: number; game_mode: string; status: string } | undefined;
}

export function updateGameInviteStatus(inviteId: string, status: 'accepted' | 'declined') {
    const query = 'UPDATE game_invites SET status = ? WHERE id = ?';
    return db.prepare(query).run(status, inviteId);
}
