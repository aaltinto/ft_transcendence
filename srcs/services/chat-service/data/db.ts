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
            message_type TEXT CHECK(message_type IN ('text', 'file', 'image', 'document', 'game_invite', 'tournament_notification', 'sticker')) NOT NULL DEFAULT 'text',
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

    // Mesaj reaksiyonları (emoji reactions)
    db.exec(`
        CREATE TABLE IF NOT EXISTS message_reactions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            message_id INTEGER NOT NULL,
            user_id INTEGER NOT NULL,
            emoji TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (message_id) REFERENCES messages(id) ON DELETE CASCADE,
            UNIQUE(message_id, user_id, emoji)
        );
    `);

    // Sticker kategorileri
    db.exec(`
        CREATE TABLE IF NOT EXISTS sticker_categories (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL UNIQUE,
            display_name TEXT NOT NULL,
            icon TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
    `);

    // Sticker'lar
    db.exec(`
        CREATE TABLE IF NOT EXISTS stickers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            category_id INTEGER NOT NULL,
            name TEXT NOT NULL,
            url TEXT NOT NULL,
            width INTEGER DEFAULT 128,
            height INTEGER DEFAULT 128,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (category_id) REFERENCES sticker_categories(id) ON DELETE CASCADE
        );
    `);
    
    console.log("Chat database schema initialized successfully.");
}

initializeDatabase();

export default db;
