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

export function getMessagesForConversation(conversationId: number, limit: number = 10000, offset: number = 0) {
    const query = `
        SELECT id, sender_id, content, message_type, is_read, created_at,
               file_url, file_name, file_size, file_type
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

// ============ EMOJI REACTIONS ============

export function addReaction(messageId: number, userId: number, emoji: string) {
    const stmt = db.prepare(`
        INSERT OR REPLACE INTO message_reactions (message_id, user_id, emoji)
        VALUES (?, ?, ?)
    `);
    return stmt.run(messageId, userId, emoji);
}

export function removeReaction(messageId: number, userId: number, emoji: string) {
    const stmt = db.prepare(`
        DELETE FROM message_reactions 
        WHERE message_id = ? AND user_id = ? AND emoji = ?
    `);
    return stmt.run(messageId, userId, emoji);
}

export function getMessageReactions(messageId: number) {
    const stmt = db.prepare(`
        SELECT emoji, COUNT(*) as count, GROUP_CONCAT(user_id) as user_ids
        FROM message_reactions 
        WHERE message_id = ?
        GROUP BY emoji
    `);
    return stmt.all(messageId);
}

export function getUserReactions(messageId: number, userId: number) {
    const stmt = db.prepare(`
        SELECT emoji FROM message_reactions 
        WHERE message_id = ? AND user_id = ?
    `);
    return stmt.all(messageId, userId);
}

// ============ STICKERS ============

export function getStickerCategories() {
    const stmt = db.prepare(`
        SELECT * FROM sticker_categories 
        ORDER BY display_name
    `);
    return stmt.all();
}

export function getStickersByCategory(categoryId: number) {
    const stmt = db.prepare(`
        SELECT * FROM stickers 
        WHERE category_id = ?
        ORDER BY name
    `);
    return stmt.all(categoryId);
}

export function getAllStickers() {
    const stmt = db.prepare(`
        SELECT s.*, sc.name as category_name, sc.display_name as category_display_name
        FROM stickers s
        JOIN sticker_categories sc ON s.category_id = sc.id
        ORDER BY sc.display_name, s.name
    `);
    return stmt.all();
}

export function addStickerCategory(name: string, displayName: string, icon: string) {
    const stmt = db.prepare(`
        INSERT INTO sticker_categories (name, display_name, icon)
        VALUES (?, ?, ?)
    `);
    return stmt.run(name, displayName, icon);
}

export function addSticker(categoryId: number, name: string, url: string, width: number = 128, height: number = 128) {
    const stmt = db.prepare(`
        INSERT INTO stickers (category_id, name, url, width, height)
        VALUES (?, ?, ?, ?, ?)
    `);
    return stmt.run(categoryId, name, url, width, height);
}

// ============ ADDITIONAL HELPER FUNCTIONS ============

export function getMessageById(messageId: number) {
    const stmt = db.prepare(`
        SELECT * FROM messages WHERE id = ?
    `);
    return stmt.get(messageId);
}

export function getConversationById(conversationId: number) {
    const stmt = db.prepare(`
        SELECT * FROM conversations WHERE id = ?
    `);
    return stmt.get(conversationId);
}

export function getConversationParticipants(conversationId: number) {
    const stmt = db.prepare(`
        SELECT user_id FROM participants WHERE conversation_id = ?
    `);
    return stmt.all(conversationId);
}
