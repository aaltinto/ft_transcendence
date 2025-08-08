import db from "better-sqlite3"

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

    async getProfile(username: string, db: db.Database) {
        const user = await db
          .prepare(`SELECT * FROM users WHERE username = ?`)
          .get(username);
        if (user) {
            return {success: true, user: user};
        }
        return {success: false, user: null};
    }

    async checkUserExist_id(db: db.Database, id: number) {
    if (!id) {
      return { success: false, error: "id couldn't read" };
    }
    const user = (await db
      .prepare("SELECT * FROM users WHERE id = ?")
      .get(id)) as userProfile;
    if (user) {
      return { success: true, user: user };
    }
    return { success: true, user: null, error: "User not found" };
  }

  async checkUserExist_email(db: db.Database, email: string) {
    if (!email) {
      return { success: false, error: "email couldn't read" };
    }
    const user = (await db
      .prepare("SELECT * FROM users WHERE email = ?")
      .get(email)) as userProfile;
    if (user) {
      return { success: true, user: user };
    }
    return { success: true, user: null, error: "User not found" };
  }

  async checkUserExist_username(db: db.Database, username: string) {
    if (!username) {
      return { success: false, error: "username couldn't read" };
    }
    const user = (await db
      .prepare("SELECT * FROM users WHERE username = ?")
      .get(username)) as userProfile;
    if (user) {
      return { success: true, user: user };
    }
    return { success: true, user: null, error: "User not found" };
  }

}