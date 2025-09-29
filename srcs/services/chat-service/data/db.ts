import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const DATA_DIR: string = '/app/data';
const DB_PATH: string = path.join(DATA_DIR, 'chat.db');

if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
}

const db = Database(DB_PATH);

function initializeDatabase() {
    console.log("Initializing chat database schema...");

    // İki veya daha fazla kullanıcı arasındaki her bir sohbeti temsil eder.
    db.exec(`
        CREATE TABLE IF NOT EXISTS conversations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
    `);

    // Hangi kullanıcıların hangi sohbete dahil olduğunu belirtir.
    db.exec(`
        CREATE TABLE IF NOT EXISTS participants (
            conversation_id INTEGER NOT NULL,
            user_id INTEGER NOT NULL,
            FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE,
            PRIMARY KEY (conversation_id, user_id)
        );
    `);

    // Tüm mesajların saklandığı tablo.
    db.exec(`
        CREATE TABLE IF NOT EXISTS messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            conversation_id INTEGER NOT NULL,
            sender_id INTEGER NOT NULL,
            content TEXT NOT NULL,
            message_type TEXT CHECK(message_type IN ('text', 'file', 'image', 'document', 'GAME_INVITE', 'tournament_notification')) NOT NULL DEFAULT 'text',
            file_url TEXT DEFAULT NULL,
            file_name TEXT DEFAULT NULL,
            file_size INTEGER DEFAULT NULL,
            file_type TEXT DEFAULT NULL,
            is_read BOOLEAN NOT NULL DEFAULT FALSE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE
        );
    `);

    // Engelleme özelliğini yönetir.
    db.exec(`
        CREATE TABLE IF NOT EXISTS blocked_users (
            blocker_id INTEGER NOT NULL, -- Engelleyen kullanıcı
            blocked_id INTEGER NOT NULL, -- Engellenen kullanıcı
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (blocker_id, blocked_id)
        );
    `);

    // Oyun davetlerini yönetir.
    db.exec(`
        CREATE TABLE IF NOT EXISTS game_invites (
            id TEXT PRIMARY KEY, -- inviteId
            sender_id INTEGER NOT NULL, -- Davet gönderen
            recipient_id INTEGER NOT NULL, -- Davet alan
            game_mode TEXT NOT NULL, -- 'classic' veya 'custom'
            status TEXT DEFAULT 'pending', -- 'pending', 'accepted', 'declined'
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (sender_id) REFERENCES users(id),
            FOREIGN KEY (recipient_id) REFERENCES users(id)
        );
    `);
    
    console.log("Chat database schema initialized successfully.");
}

initializeDatabase();

export default db;
