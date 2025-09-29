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
    type: string = 'text'
): { id: number, created_at: string } {
    const query = 'INSERT INTO messages (conversation_id, sender_id, content, message_type) VALUES (?, ?, ?, ?)';
    const params = [conversationId, senderId, content, type];
    
    const result = db.prepare(query).run(...params);
    const messageId = result.lastInsertRowid as number;
    const savedMessage = db.prepare('SELECT created_at FROM messages WHERE id = ?').get(messageId) as { created_at: string };
    return { id: messageId, created_at: savedMessage.created_at };
}

export function getMessagesForConversation(conversationId: number, limit: number = 50, offset: number = 0) {
    console.log(`Getting messages for conversation ${conversationId}`);
    const query = `
        SELECT id, sender_id, content, message_type, created_at
        FROM messages
        WHERE conversation_id = ?
        ORDER BY created_at ASC
        LIMIT ? OFFSET ?
    `;
    const messages = db.prepare(query).all(conversationId, limit, offset);
    console.log(`Retrieved ${messages.length} messages from DB:`, messages);
    return messages;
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
            (SELECT created_at FROM messages WHERE conversation_id = c.id ORDER BY created_at DESC LIMIT 1) as last_message_time
        FROM conversations c
        JOIN participants p ON c.id = p.conversation_id
        WHERE p.user_id = ?
        ORDER BY last_message_time DESC
    `;
    return db.prepare(query).all(userId, userId);
}

