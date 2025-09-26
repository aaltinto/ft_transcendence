import Database from "better-sqlite3";
import { gamePvP } from "../routes/statistic";

interface UserStat {
  username: string;
  display_name: string;
  avatar_url: string;
  score: number;
  matches_played: number;
  matches_won: number;
  rank: number;
}

export default class GameStats {
  getLeaderBoard(db: Database.Database, limit: number, offset: number) {
    try {
      const data = db
        .prepare(
          `
            SELECT username, display_name, avatar_url, score, matches_played, matches_won,
                ROW_NUMBER() OVER (ORDER BY score DESC) AS rank
            FROM users
            LIMIT ?
            OFFSET ?
        `
        )
        .all(limit, offset);
      if (data) {
        const leaderboard = data as UserStat[];
        return { success: true, leaderboard: leaderboard, error: null };
      }
      return {
        success: false,
        leaderboard: null,
        error: "Error when fetching users",
      };
    } catch (err) {
      console.error("Error:", err);
      return { success: false, leaderboard: null, error: err };
    }
  }

  getUserRanking(db: Database.Database, userId: number) {
    try {
      const data = db
        .prepare(
          `
            SELECT score,
                (
                  SELECT COUNT(*) + 1
                  FROM users
                  WHERE score > u.score
                     OR (score = u.score AND id < u.id)
                ) AS rank
            FROM users u
            WHERE id = ?
        `
        )
        .get(userId);
      if (data) {
        const rank = data as { score: number; rank: number };
        return { success: true, rank: rank, error: null };
      }
      return { success: false, rank: null, error: "Error when fetching users" };
    } catch (err) {
      console.error("Error:", err);
      return { success: false, rank: null, error: err };
    }
  }

  getUserCount(db: Database.Database) {
    try {
      // Query up to 11 users to check if there are more than 10
      const rows = db.prepare(`SELECT id FROM users LIMIT 11`).all();
      const count = rows.length > 10 ? 10 : rows.length;
      return { success: true, count, error: null };
    } catch (err) {
      console.error("Error:", err);
      return { success: false, count: 0, error: err };
    }
  }

  private addScore(db: Database.Database, userId: number, points: number) {
    try {
      const result = db
        .prepare(
          `UPDATE users
            SET score = score + ?, matches_played = matches_played + 1, matches_won = matches_won + ?
            WHERE id = ?`
        )
        .run(points, points > 0 ? 1 : 0, userId);
      if (result.changes == 0) {
        return { success: false, error: "SQL error" };
      }
      return { success: true, error: null };
    } catch (err) {
      console.error({ success: false, error: err });
      return { success: false, error: err };
    }
  }

  addMatch(db: Database.Database, gameResults: gamePvP) {
    try {
      const insert = db
        .prepare(
          `
            INSERT INTO matches
            (game_id, player_id_1, player_id_2, score_p_1, score_p_2)
            VALUES (?, ?, ?, ?, ?)
            `
        )
        .run(
          gameResults.gameId,
          gameResults.player_id_1,
          gameResults.player_id_2,
          gameResults.score_p_1,
          gameResults.score_p_2
        );
      if (insert.changes === 0) {
        console.error("Error: SQL error");
        return { success: false, error: "Error: SQL error" };
      }

      const result1 = this.addScore(
        db,
        gameResults.player_id_1,
        gameResults.score_p_1 > gameResults.score_p_2 ? 100 : 0
      );
      if (!result1.success) {
        return { success: false, error: "Error: SQL error" };
      }
      const result2 = this.addScore(
        db,
        gameResults.player_id_2,
        gameResults.score_p_2 > gameResults.score_p_1 ? 100 : 0
      );
      if (!result2.success) {
        return { success: false, error: "Error: SQL error" };
      }
      return { success: true, error: null };
    } catch (err) {
      console.error("Error:", err);
      return { success: false, error: "Error: SQL error" };
    }
  }

  getMatchCount(db: Database.Database, userId: number) {
    try {
      const row = db
        .prepare(
          `
        SELECT COUNT(*) as count
        FROM matches
        WHERE player_id_1 = ? OR player_id_2 = ?
      `
        )
        .get(userId, userId) as { count: number };
      const countStmt = db.prepare(`
        SELECT COUNT(*) as count FROM matches
        WHERE player_id_1 = ? OR player_id_2 = ?
      `);
      const { count } = countStmt.get(userId, userId) as {count: number};
      if (count > 25) {
        db.prepare(`
          DELETE FROM matches
          WHERE id IN (
            SELECT id FROM matches
            WHERE player_id_1 = ? OR player_id_2 = ?
            ORDER BY played_at ASC
            LIMIT ?
          )
        `).run(userId, userId, count - 25);
      }
      return { success: true, count: row.count, error: null };
    } catch (err) {
      console.error("Error:", err);
      return { success: false, count: 0, error: err };
    }
  }

  getRecentMatches(
    db: Database.Database,
    userId: number,
    offset: number,
    limit: number
  ) {
    try {
      const matches = db
        .prepare(
          `
        SELECT * FROM matches WHERE player_id_1 = ? OR player_id_2 = ?
        LIMIT ? 
        OFFSET ?
        `
        )
        .all(userId, userId, limit, offset) as gamePvP[];
      return { success: true, matches, count: matches.length, error: null };
    } catch (err) {
      console.error("Error: ", err);
      return { success: false, error: err };
    }
  }
}
