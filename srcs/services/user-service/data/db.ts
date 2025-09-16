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
      username TEXT UNIQUE NOT NULL,
      display_name TEXT UNIQUE,
      avatar_url TEXT DEFAULT '/uploads/default.jpeg',
      status TEXT DEFAULT 'offline',
      matches_played INTEGER DEFAULT 0,
      matches_won INTEGER DEFAULT 0,
      last_active TIMESTAMP,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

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

  // Friend requests table
  db.exec(`
    CREATE TABLE IF NOT EXISTS friend_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sender_id INTEGER NOT NULL,
      receiver_id INTEGER NOT NULL,
      status TEXT CHECK(status IN ('pending', 'accepted', 'rejected')) DEFAULT 'pending',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (receiver_id) REFERENCES users(id) ON DELETE CASCADE,
      UNIQUE(sender_id, receiver_id)
    );
  `);

  // Index for better query performance
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_friendships_user_id ON friendships(user_id);
    CREATE INDEX IF NOT EXISTS idx_friendships_friend_id ON friendships(friend_id);
    CREATE INDEX IF NOT EXISTS idx_friendships_status ON friendships(status);
    CREATE INDEX IF NOT EXISTS idx_friend_requests_sender_id ON friend_requests(sender_id);
    CREATE INDEX IF NOT EXISTS idx_friend_requests_receiver_id ON friend_requests(receiver_id);
    CREATE INDEX IF NOT EXISTS idx_friend_requests_status ON friend_requests(status);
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

  const adminExists = db.prepare('SELECT 1 FROM users WHERE username = ?').get('admin');
  if (!adminExists) {
    db.prepare(`
      INSERT INTO users (username)
      VALUES (?)
    `).run(
      'admin'
    );
  }
}

export class FriendsService {
  
  // Send friend request
  static sendFriendRequest(userId: number, friendId: number) {
    // First, delete any existing rejected requests between these users
    const deleteStmt = db.prepare(`
      DELETE FROM friend_requests 
      WHERE ((sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?))
      AND status = 'rejected'
    `);
    deleteStmt.run(userId, friendId, friendId, userId);
    
    // Then insert new pending request
    const stmt = db.prepare(`
      INSERT INTO friend_requests (sender_id, receiver_id, status)
      VALUES (?, ?, 'pending')
    `);
    return stmt.run(userId, friendId);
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
      INNER JOIN friendships f ON (
        (f.user_id = ? AND f.friend_id = u.id) OR 
        (f.friend_id = ? AND f.user_id = u.id)
      )
      WHERE f.status = 'accepted' AND u.id != ?
      ORDER BY u.display_name
    `);
    return stmt.all(userId, userId, userId);
  }

  // Get pending friend requests (received)
  static getPendingRequests(userId: number) {
    const stmt = db.prepare(`
      SELECT 
        fr.id as request_id,
        fr.sender_id,
        fr.receiver_id,
        fr.created_at,
        u.id as sender_user_id,
        u.username as sender_username,
        u.display_name as sender_display_name,
        u.avatar_url as sender_avatar_url
      FROM friend_requests fr
      INNER JOIN users u ON u.id = fr.sender_id
      WHERE fr.receiver_id = ? AND fr.status = 'pending'
      ORDER BY fr.created_at DESC
    `);
    return stmt.all(userId);
  }

  // Get sent friend requests (pending)
  static getSentRequests(userId: number) {
    const stmt = db.prepare(`
      SELECT u.id, u.username, u.display_name, u.avatar_url, f.created_at
      FROM users u
      INNER JOIN friendships f ON f.friend_id = u.id
      WHERE f.user_id = ? AND f.status = 'pending'
      ORDER BY f.created_at DESC
    `);
    return stmt.all(userId);
  }

  // Check friendship status between two users
  static getFriendshipStatus(userId: number, friendId: number) {
    // First check friendships table
    const friendshipStmt = db.prepare(`
      SELECT status, requested_by, created_at
      FROM friendships 
      WHERE (user_id = ? AND friend_id = ?) OR (user_id = ? AND friend_id = ?)
      LIMIT 1
    `);
    const friendship = friendshipStmt.get(userId, friendId, friendId, userId) as {status: string, requested_by: number, created_at: Date} | null;
    
    if (friendship) {
      return friendship;
    }
    
    // Then check friend_requests table - but only for pending or accepted requests
    // Rejected requests should allow new requests
    const requestStmt = db.prepare(`
      SELECT status, sender_id as requested_by, created_at
      FROM friend_requests 
      WHERE ((sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?))
      AND status IN ('pending', 'accepted')
      LIMIT 1
    `);
    return requestStmt.get(userId, friendId, friendId, userId) as {status: string, requested_by: number, created_at: Date} | null;
  }

  // Block user
  static blockUser(userId: number, blockedUserId: number) {
    const stmt = db.prepare(`
      INSERT OR REPLACE INTO friendships (user_id, friend_id, status, requested_by, updated_at)
      VALUES (?, ?, 'blocked', ?, CURRENT_TIMESTAMP)
    `);
    return stmt.run(userId, blockedUserId, userId);
  }

  // Check if user is blocked by another user
  static isUserBlocked(userId: number, blockedByUserId: number) {
    const stmt = db.prepare(`
      SELECT status FROM friendships 
      WHERE user_id = ? AND friend_id = ? AND status = 'blocked'
    `);
    const result = stmt.get(blockedByUserId, userId) as {status: string} | undefined;
    return result !== undefined;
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

  // Get user by ID
  static   getUserById(userId: number) {
    const stmt = db.prepare(`
      SELECT id, username, display_name, avatar_url, status, last_active
      FROM users 
      WHERE id = ?
    `);
    return stmt.get(userId) as { id: number; username: string; display_name: string; avatar_url: string; status: string; last_active: number } | undefined;
  }

  // Accept friend request by request ID
  static acceptFriendRequestById(requestId: number, userId: number) {
    try {
      console.log('✅ Accepting friend request:', { requestId, userId });
      
      // First, get the request details
      const requestStmt = db.prepare("SELECT sender_id, receiver_id FROM friend_requests WHERE id = ? AND receiver_id = ?");
      const request = requestStmt.get(requestId, userId) as { sender_id: number; receiver_id: number } | undefined;
      
      console.log('📋 Request details:', request);
      
      if (!request) {
        console.log('❌ Friend request not found');
        return { success: false, error: 'Friend request not found' };
      }

      // Update the request status to accepted
      const updateStmt = db.prepare("UPDATE friend_requests SET status = 'accepted' WHERE id = ?");
      const updateResult = updateStmt.run(requestId);
      
      console.log('📝 Updated request status:', updateResult);
      
      if (updateResult.changes === 0) {
        console.log('❌ Failed to update request status');
        return { success: false, error: 'Failed to update request status' };
      }

      // Create friendship in both directions
      const insertStmt = db.prepare("INSERT INTO friendships (user_id, friend_id, status, requested_by) VALUES (?, ?, 'accepted', ?)");
      const insert1 = insertStmt.run(userId, request.sender_id, request.sender_id);
      const insert2 = insertStmt.run(request.sender_id, userId, request.sender_id);
      
      console.log('👥 Created friendships:', { insert1: insert1.changes, insert2: insert2.changes });

      return { success: true };
    } catch (error) {
      console.error('❌ Error accepting friend request:', error);
      return { success: false, error: 'Database error' };
    }
  }

  // Reject friend request by request ID
  static rejectFriendRequestById(requestId: number, userId: number) {
    try {
      // Update the request status to rejected
      const updateStmt = db.prepare("UPDATE friend_requests SET status = 'rejected' WHERE id = ? AND receiver_id = ?");
      const updateResult = updateStmt.run(requestId, userId);
      
      if (updateResult.changes === 0) {
        return { success: false, error: 'Friend request not found or already processed' };
      }

      return { success: true };
    } catch (error) {
      console.error('Error rejecting friend request:', error);
      return { success: false, error: 'Database error' };
    }
  }
}

initDB();

export default db;
