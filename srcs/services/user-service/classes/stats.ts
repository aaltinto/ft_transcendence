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

export interface Tournaments {
  id: number;
  tournament_id: string;
  p1: string;
  p2: string;
  p3: string;
  p4: string;
  p5?: string;
  p6?: string;
  p7?: string;
  p8?: string;
  winner_id?: string;
  played_at: Date;
}

type RecentMatch =
  | (gamePvP & { type: "pvp" })
  | (Tournaments & { type: "tournament" });

export default class GameStats {
  getLeaderBoard(db: Database.Database, limit: number, offset: number) {
    try {
      const data = db
        .prepare(
          `
            SELECT username, user_id, display_name, avatar_url, score, matches_played, matches_won,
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

  private addScore(db: Database.Database, userId: string, points: number) {
    try {
      const result = db
        .prepare(
          `UPDATE users
            SET score = score + ?, matches_played = matches_played + 1, matches_won = matches_won + ?
            WHERE user_id = ?`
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

  private addSavePvP(db: Database.Database, gameResults: gamePvP) {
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
      return { success: true, error: null };
    } catch (err) {
      console.log(err);
      return { success: false, error: "Error: SQL error" };
    }
  }

  checkTournamentExist(db: Database.Database, tournament_id: string) {
    const result = db
      .prepare(`SELECT 1 FROM tournaments WHERE tournament_id = ?`)
      .get(tournament_id);
    if (result) return true;
    return false;
  }

  private addSaveTournament(db: Database.Database, gameResults: gamePvP) {
    if (!this.checkTournamentExist(db, gameResults.tournament_id!))
      return { success: false, error: "No tournaments found by id" };
    try {
      const insert = db
        .prepare(
          `
            INSERT INTO matches
            (game_id, player_id_1, player_id_2, score_p_1, score_p_2, tournament_id, tournament_point_p_1, tournament_point_p_2)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            `
        )
        .run(
          gameResults.gameId,
          gameResults.player_id_1,
          gameResults.player_id_2,
          gameResults.score_p_1,
          gameResults.score_p_2,
          gameResults.tournament_id,
          gameResults.tournament_point_p_1,
          gameResults.tournament_point_p_2
        );
      if (insert.changes === 0) {
        console.error("Error: SQL error");
        return { success: false, error: "Error: SQL error" };
      }
      return { success: true, error: null };
    } catch (err) {
      return { success: false, error: "Error: SQL error" };
    }
  }

  addMatch(db: Database.Database, gameResults: gamePvP) {
    try {
      if (
        gameResults.tournament_id &&
        gameResults.tournament_point_p_1 &&
        gameResults.tournament_point_p_2
      ) {
        const result = this.addSaveTournament(db, gameResults);
        if (!result.success) {
          return { success: false, error: result.error };
        }
      } else if (
        !gameResults.tournament_id &&
        !gameResults.tournament_point_p_1 &&
        !gameResults.tournament_point_p_2
      ) {
        const result = this.addSavePvP(db, gameResults);
        if (!result.success) {
          return { success: false, error: result.error };
        }
      } else {
        return { success: false, error: "Invalid format" };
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

  getMatchCount(db: Database.Database, userId: string) {
    try {
      const countPvp = db.prepare(`
        SELECT COUNT(*) as count FROM matches
        WHERE (player_id_1 = ? OR player_id_2 = ?) AND tournament_id IS NULL
      `);
      const matchCount = countPvp.get(userId, userId) as { count: number };
      const countTournament = db.prepare(`
        SELECT COUNT(*) as count FROM tournaments
        WHERE (p1 = ? OR p2 = ? OR p3 = ? OR p4 = ? OR p5 = ? OR p6 = ? OR p7 = ? OR p8 = ?) AND winner_id IS NOT NULL
      `);
      const tournamentCount = countTournament.get(userId, userId, userId, userId, userId, userId, userId, userId) as { count: number };

      console.log("Match count", matchCount.count, "Tour count", tournamentCount.count);
      return { success: true, count: matchCount.count + tournamentCount.count, error: null };
    } catch (err) {
      console.error("Error:", err);
      return { success: false, count: 0, error: err };
    }
  }

  addTournament(db: Database.Database, tournament: Tournaments) {
    try {
      const stmt = db
        .prepare(
          `
        INSERT INTO tournaments (tournament_id, p1, p2, p3, p4) VALUES (?, ?, ?, ?, ?)
        `
        )
        .run(tournament.tournament_id, tournament.p1, tournament.p2, tournament.p3, tournament.p4);
      if (stmt.changes == 0) {
        return false;
      }
      return true;
    } catch (err) {
      console.error(err);
      return false;
    }
  }
  saveTournamentWinner(db: Database.Database, tournament_id: string, winner_id: string) {
    try {
      const stmt = db.prepare(
        `UPDATE tournaments SET winner_id = ? WHERE tournament_id = ?`
      ).run(winner_id, tournament_id);
      if (stmt.changes === 0) {
        return { success: false, error: "Tournament not found or winner not updated" };
      }
      return { success: true };
    } catch (err) {
      console.error("Error updating tournament winner:", err);
      return { success: false, error: err };
    }
  }

  getMatchesFromTournament(db: Database.Database, tournament_id: string) {
    try {
      const matches = db
        .prepare(
          `
        SELECT * FROM matches WHERE tournament_id = ?
        `
        )
        .all(tournament_id) as gamePvP[];
      if (matches) {
        return { success: true, mathces: matches, error: null };
      }
      return { success: true, mathces: null, error: null };
    } catch (err) {
      return { success: false, mathces: null, error: "SQL error" };
    }
  }

  getRecentMatches(
    db: Database.Database,
    userId: string,
    offset: number,
    limit: number
  ) {
    try {
      const rows = db
        .prepare(
          `
      SELECT * FROM matches
      WHERE (player_id_1 = ? OR player_id_2 = ?)
      ORDER BY played_at DESC
      LIMIT ? OFFSET ?
      `
        )
        .all(userId, userId, limit, offset) as gamePvP[];

      const tournaments: { [id: string]: Tournaments } = {};
      const pvpMatches: RecentMatch[] = [];

      for (const match of rows) {
        if (match.tournament_id) {
          if (!tournaments[match.tournament_id]) {
            const tournamentInfo = db
              .prepare(
                `
            SELECT * FROM tournaments WHERE tournament_id = ?
          `
              )
              .get(match.tournament_id) as Tournaments;
            if (tournamentInfo) {
              tournaments[match.tournament_id] = tournamentInfo;
            }
          }
        } else {
          pvpMatches.push({ ...match, type: "pvp" });
        }
      }

      const tournamentGroup: RecentMatch[] = Object.values(tournaments)
        .filter((t) => t.winner_id)
        .map((t) => ({ ...t, type: "tournament" }));

      const allMatches: RecentMatch[] = [
        ...pvpMatches,
        ...tournamentGroup,
      ].sort(
        (a, b) =>
          new Date(b.played_at).getTime() - new Date(a.played_at).getTime()
      );

      return { success: true, matches: allMatches, error: null };
    } catch (err) {
      console.error("Error: ", err);
      return { success: false, error: err };
    }
  }
}
