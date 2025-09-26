import db from "better-sqlite3";
import { publishQueue } from "../routes/message.js";

export interface userProfile {
  id: number;
  avatar_url: string;
  username: string;
  status: string;
  matches_played: number;
  matches_won: number;
  last_active: Date;
  created_at: Date;
}

export class userService {
   getProfile(username: string, db: db.Database) {
    const user =  db
      .prepare(`SELECT * FROM users WHERE username = ?`)
      .get(username);
    if (user) {
      return { success: true, user: user };
    }
    return { success: false, user: null };
  }

   checkUserExist_id(db: db.Database, id: number) {
    if (!id) {
      return { success: false, user: null, error: "id couldn't read" };
    }
    const user = (db
      .prepare("SELECT * FROM users WHERE id = ?")
      .get(id)) as userProfile;
    if (user) {
      return { success: true, user: user };
    }
    return { success: true, user: null, error: "User not found" };
  }

  checkUserExist_email(db: db.Database, email: string) {
    if (!email) {
      return { success: false, error: "email couldn't read" };
    }
    const user = ( db
      .prepare("SELECT * FROM users WHERE email = ?")
      .get(email)) as userProfile;
    if (user) {
      return { success: true, user: user };
    }
    return { success: true, user: null, error: "User not found" };
  }

   checkUserExist_username(db: db.Database, username: string) {
    if (!username) {
      return { success: false, error: "username couldn't read" };
    }
    const user = ( db
      .prepare("SELECT * FROM users WHERE username = ?")
      .get(username)) as userProfile;
    if (user) {
      return { success: true, user: user };
    }
    return { success: true, user: null, error: "User not found" };
  }

   deleteUser(db: db.Database, username: string) {
    if (!username) {
      return { success: false, error: "username couldn't read" };
    }

     publishQueue("user_delete", { username: username });
    const existingUser =  this.checkUserExist_username(db, username);
    if (!existingUser.success) {
      return { success: false, error: "User not found" };
    }

    const deleteResult = db
      .prepare("DELETE FROM users WHERE username = ?")
      .run(username);
    if (deleteResult.changes === 0) {
      return { success: false, error: "Failed to delete user" };
    }

    return { success: true, error: null };
  }

  checkUsernameUnique(db: db.Database, username: string) {
    try {
      const result = db.prepare(`
          SELECT id FROM users WHERE display_name = ? OR username = ?
        `).get(username, username);

      if (result) {
        return false;
      }
      return true;

    } catch (err) {
      console.error("Error:", err);
      return false;
    }
  }

  changeDisplayName(db: db.Database, display_name: string, userId: number) {
    if (!display_name || !userId) {
      return {success: false, error: "Missing information"};
    }
    const user = this.checkUserExist_id(db, userId);
    if (!user.success || !user.user) {
      return {success: false, error: "User not found"};
    }
    try {
      const result = db.prepare(`
          UPDATE users SET display_name = ? WHERE id = ?
        `).run(display_name, userId);
        if (result.changes == 0){
          return {success: false, error: "Error while change display name"};
        }
        return {success: true, error: null};
    } catch (err) {
      console.error("Error:",err);
      return {success: false, error: `SQL error`};
    }
  }

   userSearch(db: db.Database, searchTerm: string, currentUser: any) {
    const minLength = 2;
    const limit = 5;

    if (searchTerm.trim().length < minLength) {
      return {
        query: searchTerm || "",
        results: [],
        count: 0,
        message: `Search term must be at least ${minLength} characters`,
      };
    }

    const trimmedSearchTerm = searchTerm.trim();
    const searchResults =  db
      .prepare(
        `
      SELECT id, username, status, last_active, avatar_url
      FROM users 
      WHERE UPPER(username) LIKE UPPER(?) 
      AND UPPER(username) != UPPER(?)
      ORDER BY 
      CASE 
      WHEN UPPER(username) = UPPER(?) THEN 1
      WHEN UPPER(username) LIKE UPPER(?) THEN 2
      ELSE 3
      END,
      length(username) ASC,
      username ASC
      LIMIT ?
      `
      )
      .all(
        `%${trimmedSearchTerm}%`,
        currentUser.username,
        trimmedSearchTerm,
        `${trimmedSearchTerm}%`,
        limit
      );
      return {
        query: trimmedSearchTerm,
        results: searchResults,
        count: searchResults.length
      };
  }
}
