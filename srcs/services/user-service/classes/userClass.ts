import db from "better-sqlite3";
import { publishQueue } from "../routes/message.js";

export interface userProfile {
  id: number;
  avatar_url: string;
  username: string;
  user_id:string;
  display_name: string;
  status: string;
  matches_played: number;
  matches_won: number;
  last_active: Date;
  created_at: Date;
}

export class userService {
   getProfile(username: string, db: db.Database) {
    const user =  db
      .prepare(`SELECT * FROM users WHERE username = ? OR user_id = ?`)
      .get(username, username);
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

   checkUserExist_userid(db: db.Database, user_id: string) {
    if (!user_id) {
      return { success: false, error: "username couldn't read" };
    }
    const user = ( db
      .prepare("SELECT * FROM users WHERE user_id = ?")
      .get(user_id)) as userProfile;
    if (user) {
      return { success: true, user: user };
    }
    return { success: true, user: null, error: "User not found" };
  }

   deleteUser(db: db.Database, user_id: string) {
    if (!user_id) {
      return { success: false, error: "username couldn't read" };
    }

     publishQueue("user_delete", { user_id: user_id });
    const existingUser =  this.checkUserExist_userid(db, user_id);
    if (!existingUser.success) {
      return { success: false, error: "User not found" };
    }

    const deleteResult = db
      .prepare("DELETE FROM users WHERE user_id = ?")
      .run(user_id);
    if (deleteResult.changes === 0) {
      return { success: false, error: "Failed to delete user" };
    }

    return { success: true, error: null };
  }

  checkUsernameUnique(db: db.Database, username: string, user: userProfile) {
    try {
    const result = db.prepare(`
      SELECT 1 FROM users
      WHERE (username = ? OR display_name = ?)
      AND id != ?
    `).get(username, username, user.id);

    return !result;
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
  changeUsername(db: db.Database, username: string, userId: number) {
    if (!username || !userId) {
      return {success: false, error: "Missing information"};
    }
    const user = this.checkUserExist_id(db, userId);
    if (!user.success || !user.user) {
      return {success: false, error: "User not found"};
    }
    try {
      const result = db.prepare(`
          UPDATE users SET username = ? WHERE id = ?
        `).run(username, userId);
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

    // Search both username and display_name, exclude current user by user_id, avoid duplicates
    const searchResults = db.prepare(
      `
      SELECT DISTINCT id, username, display_name, status, last_active, avatar_url
      FROM users
      WHERE user_id != ?
      AND (
        UPPER(username) LIKE UPPER(?) OR
        UPPER(display_name) LIKE UPPER(?)
      )
      ORDER BY
        CASE
          WHEN UPPER(username) = UPPER(?) OR UPPER(display_name) = UPPER(?) THEN 1
          WHEN UPPER(username) LIKE UPPER(?) OR UPPER(display_name) LIKE UPPER(?) THEN 2
          ELSE 3
        END,
        length(username) ASC,
        username ASC
      LIMIT ?
      `
    ).all(
      currentUser.user_id,
      `%${trimmedSearchTerm}%`,
      `%${trimmedSearchTerm}%`,
      trimmedSearchTerm,
      trimmedSearchTerm,
      `${trimmedSearchTerm}%`,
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