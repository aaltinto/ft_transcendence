import db from './db.js';

export function findConversationBetweenUsers(userId1: number, userId2: number): { id: number } | undefined {
    const query = `
        SELECT p1.conversation_id as id
        FROM participants AS p1
        JOIN participants AS p2 ON p1.conversation_id = p2.conversation_id
        WHERE p1.user_id = ? AND p2.user_id = ?
    `;
    return db.prepare(query).get(userId1, userId2) as { id: number } | undefined;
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


export function saveMessage(conversationId: number, senderId: number, content: string, type: string = 'text'): { id: number, created_at: string } {
    const result = db.prepare(
        'INSERT INTO messages (conversation_id, sender_id, content, message_type) VALUES (?, ?, ?, ?)'
    ).run(conversationId, senderId, content, type);
    
    const messageId = result.lastInsertRowid as number;
    const savedMessage = db.prepare('SELECT created_at FROM messages WHERE id = ?').get(messageId) as { created_at: string };
    return { id: messageId, created_at: savedMessage.created_at };
}

export function getMessagesForConversation(conversationId: number, limit: number = 50, offset: number = 0) {
    const query = `
        SELECT id, sender_id, content, message_type, is_read, created_at
        FROM messages
        WHERE conversation_id = ?
        ORDER BY created_at DESC
        LIMIT ? OFFSET ?
    `;
    return db.prepare(query).all(conversationId, limit, offset);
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
