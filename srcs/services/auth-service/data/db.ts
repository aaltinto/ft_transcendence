import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import bcrypt from "bcrypt";

const DATA_DIR: string = '/app/data';
const DB_PATH: string = path.join(DATA_DIR, 'auth.db');

if (!fs.existsSync(DATA_DIR))
    fs.mkdirSync(DATA_DIR, {recursive: true});

const db = Database(DB_PATH);

async function initDB() {
    db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT UNIQUE NOT NULL,
      username TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      method text DEFAULT NULL,
      two_fa_code TEXT DEFAULT NULL,
      two_fa_expires TIMESTAMP DEFAULT NULL,
      is_verified BOOLEAN DEFAULT FALSE,
      role TEXT DEFAULT 'user',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

    db.exec(`
    CREATE TABLE IF NOT EXISTS jwt_families (
      family_id TEXT UNIQUE PRIMARY KEY,
      user_id TEXT UNIQUE NOT NULL,
      current_jti TEXT,
      absolute_exp TIMESTAMP NOT NULL,
      status TEXT NOT NULL DEFAULT 'active',
      FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
    )
  `);
    db.exec(`
    CREATE TABLE IF NOT EXISTS refresh_tokens (
      jti TEXT UNIQUE PRIMARY KEY,
      family_id TEXT NOT NULL,
      token_hash TEXT NOT NULL,
      issued_at TIMESTAMP NOT NULL,
      expires_at TIMESTAMP NOT NULL,
      used_at TIMESTAMP,
      revoked_at TIMESTAMP,
      FOREIGN KEY (family_id) REFERENCES jwt_families(family_id) ON DELETE CASCADE
    )
  `);


  const adminExists = db.prepare('SELECT 1 FROM users WHERE role = ? LIMIT 1').get('admin');
  if (!adminExists) {
    const hashedPassword = await bcrypt.hash("123", 10);
    db.prepare(`
      INSERT INTO users (username, user_id, email, password, role, is_verified)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      'admin',
      'admin_123',
      'admin@example.com', 
      hashedPassword,
      'admin', 
      1
    );
    console.log('Default admin user created: username=admin, password=123');
  }

  console.log("DB created at ", DB_PATH);
}

initDB();

export default db;
