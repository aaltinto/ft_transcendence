import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

const DATA_DIR: string = "/app/data";
const DB_PATH: string = path.join(DATA_DIR, "user.db");

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

const db = Database(DB_PATH);

function initDB() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT UNIQUE NOT NULL,
      username TEXT UNIQUE NOT NULL,
      display_name TEXT UNIQUE,
      avatar_url TEXT DEFAULT '/uploads/default.jpeg',
      status TEXT DEFAULT 'offline',
      matches_played INTEGER DEFAULT 0,
      matches_won INTEGER DEFAULT 0,
      score INTEGER DEFAULT 0,
      last_active TIMESTAMP,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS tournaments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tournament_id TEXT UNIQUE NOT NULL,
      p1 TEXT NOT NULL,
      p2 TEXT NOT NULL,
      p3 TEXT NOT NULL,
      p4 TEXT NOT NULL,
      p5 TEXT DEFAULT NULL,
      p6 TEXT DEFAULT NULL,
      p7 TEXT DEFAULT NULL,
      p8 TEXT DEFAULT NULL,
      winner_id TEXT,
      played_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (winner_id) REFERENCES users(user_id)
    );
    `);

  // NEW: Check if matches table exists and has the correct schema
  const tableInfo = db.prepare(`PRAGMA table_info(matches)`).all() as any[];
  const hasGameId = tableInfo.some((col: any) => col.name === 'game_id');
  
  if (!hasGameId) {
    // Table doesn't exist or is old schema, drop and recreate
    console.log('Creating matches table with correct schema...');
    db.exec(`DROP TABLE IF EXISTS matches`);
  }

  db.exec(`
    CREATE TABLE IF NOT EXISTS matches (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      game_id TEXT NOT NULL,
      player_id_1 TEXT NOT NULL,
      player_id_2 TEXT NOT NULL,
      score_p_1 INTEGER NOT NULL,
      score_p_2 INTEGER NOT NULL,
      tournament_id TEXT DEFAULT NULL,
      tournament_point_p_1 INTEGER DEFAULT NULL,
      tournament_point_p_2 INTEGER DEFAULT NULL,
      played_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (tournament_id) REFERENCES tournaments(tournament_id) ON DELETE CASCADE
    );
  `);

  // NEW: Migration for existing matches table - add missing columns if they don't exist
  const matchesColumns = db.prepare(`PRAGMA table_info(matches)`).all() as any[];
  const columnNames = matchesColumns.map((col: any) => col.name);
  
  if (!columnNames.includes('tournament_id')) {
    console.log('Adding tournament_id column to matches table...');
    db.exec(`ALTER TABLE matches ADD COLUMN tournament_id TEXT DEFAULT NULL`);
  }
  
  if (!columnNames.includes('tournament_point_p_1')) {
    console.log('Adding tournament_point_p_1 column to matches table...');
    db.exec(`ALTER TABLE matches ADD COLUMN tournament_point_p_1 INTEGER DEFAULT NULL`);
  }
  
  if (!columnNames.includes('tournament_point_p_2')) {
    console.log('Adding tournament_point_p_2 column to matches table...');
    db.exec(`ALTER TABLE matches ADD COLUMN tournament_point_p_2 INTEGER DEFAULT NULL`);
  }

  console.log('Matches table schema verified and updated');

  // Friends relationship table
  db.exec(`
    CREATE TABLE IF NOT EXISTS friendships (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      friend_id INTEGER NOT NULL,
      status TEXT CHECK(status IN ('pending', 'accepted', 'blocked')) DEFAULT 'pending',
      requested_by INTEGER NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (friend_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (requested_by) REFERENCES users(id) ON DELETE CASCADE,
      UNIQUE(user_id, friend_id)
    );
  `);

  // Index for better query performance
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_friendships_user_id ON friendships(user_id);
    CREATE INDEX IF NOT EXISTS idx_friendships_friend_id ON friendships(friend_id);
    CREATE INDEX IF NOT EXISTS idx_friendships_status ON friendships(status);
  `);

  // Trigger to automatically create reciprocal friendship when accepted
  db.exec(`
    CREATE TRIGGER IF NOT EXISTS create_reciprocal_friendship
    AFTER UPDATE ON friendships
    WHEN NEW.status = 'accepted' AND OLD.status = 'pending'
    BEGIN
      INSERT OR IGNORE INTO friendships (user_id, friend_id, status, requested_by, created_at, updated_at)
      VALUES (NEW.friend_id, NEW.user_id, 'accepted', NEW.requested_by, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);
    END;
  `);

  const adminExists = db.prepare('SELECT 1 FROM users WHERE user_id = ?').get('admin_123');
  if (!adminExists) {
    db.prepare(`
      INSERT INTO users (username, user_id)
      VALUES (?, ?)
    `).run(
      'admin',
      'admin_123'
    );
  }
}

export class FriendsService {
  
  // Send friend request
  static sendFriendRequest(userId: number, friendId: number) {
    const stmt = db.prepare(`
      INSERT INTO friendships (user_id, friend_id, status, requested_by)
      VALUES (?, ?, 'pending', ?)
    `);
    return stmt.run(userId, friendId, userId);
  }

  // Accept friend request
  static acceptFriendRequest(userId: number, friendId: number) {
    const stmt = db.prepare(`
      UPDATE friendships 
      SET status = 'accepted', updated_at = CURRENT_TIMESTAMP
      WHERE user_id = ? AND friend_id = ? AND status = 'pending'
    `);
    return stmt.run(friendId, userId); // Note: reversed because we're accepting THEIR request
  }

  // Reject/Remove friend
  static removeFriendship(userId: number, friendId: number) {
    const stmt = db.prepare(`
      DELETE FROM friendships 
      WHERE (user_id = ? AND friend_id = ?) OR (user_id = ? AND friend_id = ?)
    `);
    return stmt.run(userId, friendId, friendId, userId);
  }

  // Get all friends (accepted only)
  static getFriends(userId: number) {
    const stmt = db.prepare(`
      SELECT u.id, u.username, u.display_name, u.avatar_url, u.status, u.last_active
      FROM users u
      INNER JOIN friendships f ON f.user_id = ? AND f.friend_id = u.id
      WHERE f.status = 'accepted'
      ORDER BY u.display_name
    `);
    return stmt.all(userId);
  }

  // Get pending friend requests (received)
  static getPendingRequests(userId: number) {
    const stmt = db.prepare(`
      SELECT u.id, u.status, u.username, u.display_name, u.avatar_url, f.created_at
      FROM users u
      INNER JOIN friendships f ON f.user_id = u.id
      WHERE f.friend_id = ? AND f.status = 'pending'
      ORDER BY f.created_at DESC
    `);
    return stmt.all(userId);
  }

  // Get sent friend requests (pending)
  static getSentRequests(userId: number) {
    const stmt = db.prepare(`
      SELECT u.id, u.status, u.username, u.display_name, u.avatar_url, f.created_at
      FROM users u
      INNER JOIN friendships f ON f.friend_id = u.id
      WHERE f.user_id = ? AND f.status = 'pending'
      ORDER BY f.created_at DESC
    `);
    return stmt.all(userId);
  }

  // Check friendship status between two users
  static getFriendshipStatus(userId: number, friendId: number) {
    const stmt = db.prepare(`
      SELECT status, requested_by, created_at
      FROM friendships 
      WHERE (user_id = ? AND friend_id = ?) OR (user_id = ? AND friend_id = ?)
      LIMIT 1
    `);
    return stmt.get(userId, friendId, friendId, userId) as {status: string, requested_by: number, created_at: Date} | null;
  }

  // Block user
  static blockUser(userId: number, blockedUserId: number) {
    const stmt = db.prepare(`
      INSERT OR REPLACE INTO friendships (user_id, friend_id, status, requested_by, updated_at)
      VALUES (?, ?, 'blocked', ?, CURRENT_TIMESTAMP)
    `);
    return stmt.run(userId, blockedUserId, userId);
  }

  // Get friends count
  static getFriendsCount(userId: number) {
    const stmt = db.prepare(`
      SELECT COUNT(*) as count
      FROM friendships 
      WHERE (user_id = ? OR friend_id = ?) AND status = 'accepted'
    `);
    const result = stmt.get(userId, userId) as { count: number };
    return Math.floor(result.count / 2);
  }
}

initDB();

export default db;
