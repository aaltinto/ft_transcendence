import Database from "better-sqlite3";
import { userProfile } from "./userClass";

export class heartbeatActions {
  updateLastSeen(db: Database.Database, user_id: string) {
    const result = db
      .prepare("UPDATE users SET last_active = ? WHERE user_id = ?")
      .run(Date.now(), user_id);
    if (result.changes == 0) {
      return false;
    }
    return true;
  }

  changeStatus(db: Database.Database, user_id: string) {
    const lastActive = db
      .prepare("SELECT last_active, status FROM users WHERE user_id = ?")
      .get(user_id) as { last_active: number; status: string };
    if (!lastActive) {
      return { success: false, error: "user not found" };
    }
    if (lastActive.last_active + 1000 * 61 > Date.now()) {
      if (lastActive.status == "offline") {
        const dbAction = db
          .prepare("UPDATE users SET status='online' WHERE user_id = ?")
          .run(user_id);
        if (dbAction.changes == 0) {
          return { success: false, error: "changes couldn't saved" };
        }
      }
      return { success: true, error: null };
    }
    if (lastActive.status == "online") {
      const dbAction = db
        .prepare("UPDATE users SET status='offline' WHERE user_id = ?")
        .run(user_id);
      if (dbAction.changes == 0) {
        return { success: false, error: "changes couldn't saved" };
      }
    }
    return { success: true, error: null };
  }

  checkDeadConnections(db: Database.Database) {
    try {
      const results = db
        .prepare(`UPDATE users SET status = 'offline' WHERE last_active < ? AND status != 'offline'`)
        .run(Date.now() - 1000 * 60);
      // changes == 0 is normal when no users need to be set offline
      console.log(`Heartbeat check: ${results.changes} users set to offline`);
      return { success: true, error: null };
    } catch (err) {
      console.log("Db error:", err);
      return { success: false, error: err };
    }
  }
}
