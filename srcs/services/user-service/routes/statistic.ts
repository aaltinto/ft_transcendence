import { FastifyReply, FastifyInstance, FastifyRequest } from "fastify";
import Database from "better-sqlite3";
import fp from "fastify-plugin";
import { userService } from "../classes/userClass.js";
import GameStats from "../classes/stats.js";
import { Tournaments } from "../classes/stats.js";

export interface gamePvP {
  gameId: string;
  player_id_1: string;
  player_id_2: string;
  score_p_1: number;
  score_p_2: number;
  tournament_id?: string;
  tournament_point_p_1?: number;
  tournament_point_p_2?: number;
  played_at: Date;
}

function userStatistics(fastify: FastifyInstance, db: Database.Database): void {
  const statsActions = new GameStats();
  const user = new userService();

  fastify.put(
    "/statistics/game/pvp",
    (request: FastifyRequest, reply: FastifyReply) => {
      const gameResults = request.body as gamePvP;

      const results = statsActions.addMatch(db, gameResults);
      if (!results.success) {
        return reply.status(500).send({ error: results.error });
      }
      return reply.status(200).send("Match saved successfully");
    }
  );

  fastify.post(
    "/statistics/game/tournament",
    (request: FastifyRequest, reply) => {
      const tournament = request.body as Tournaments;
      if (!tournament || !tournament.tournament_id) {
        return reply
          .status(400)
          .send({ error: "Missing tournament_id in body" });
      }
      if (!tournament.p1 || !tournament.p2 || !tournament.p3 || !tournament.p4) {
        return reply
          .status(400)
          .send({ error: "Missing tournament players in body" });
      }
      const result = statsActions.addTournament(db, tournament);
      if (!result) {
        return reply.status(500).send({ error: "Failed to add tournament" });
      }
      return reply
        .status(200)
        .send({ success: true, tournament_id: tournament.tournament_id });
    }
  );

  fastify.post(
    "/statistics/game/tournament/winner",
    (request: FastifyRequest, reply: FastifyReply) => {
      const { tournament_id, winner_id } = request.body as {
        tournament_id: string;
        winner_id: string;
      };
      if (!tournament_id || !winner_id) {
        return reply
          .status(400)
          .send({ error: "Missing tournament_id or winner_id in body" });
      }

      const result = statsActions.saveTournamentWinner(
        db,
        tournament_id,
        winner_id
      );
      if (!result.success) {
        return reply
          .status(500)
          .send({ error: result.error || "Failed to save winner" });
      }
      return reply
        .status(200)
        .send({ success: true, tournament_id, winner_id });
    }
  );

  fastify.get<{ Params: { tournament_id: string } }>(
    "/statistics/:tournament_id/matches",
    (
      request: FastifyRequest<{ Params: { tournament_id: string } }>,
      reply: FastifyReply
    ) => {
      const { tournament_id } = request.params;
      if (!tournament_id) {
        return reply
          .status(400)
          .send({ error: "Missing tournament_id parameter" });
      }

      const doesExist = statsActions.checkTournamentExist(db, tournament_id);
      if (!doesExist) {
        return reply.status(404).send({ error: "Tournament not found" });
      }

      const matches = statsActions.getMatchesFromTournament(db, tournament_id);
      if (!matches.success) {
        return reply.status(500).send({
          error: matches.error || "Failed to fetch matches for the tournament",
        });
      }

      if (!matches.mathces) {
        return reply.status(404).send({ matches: null });
      }

      const merged = matches.mathces.map((match) => {
        const player1 = user.checkUserExist_userid(db, match.player_id_1);
        const player2 = user.checkUserExist_userid(db, match.player_id_2);
        return {
          ...match,
          player1:
            player1.success && player1.user
              ? { id: player1.user.user_id, username: player1.user.username }
              : null,
          player2:
            player2.success && player2.user
              ? { id: player2.user.user_id, username: player2.user.username }
              : null,
        };
      });
      reply.status(200).send({ matches: merged });
    }
  );

  fastify.get<{ Params: { userId: string } }>(
    "/statistics/:userId/recent-matches",
    (
      request: FastifyRequest<{ Params: { userId: string } }>,
      reply: FastifyReply
    ) => {
      const { userId } = request.params;
      let { limit, offset } = request.query as {
        limit: number;
        offset: number;
      };
      if (!limit || !offset) {
        limit = limit ? limit : 5;
        offset = offset ? offset : 0;
      }
      const recentMatches = statsActions.getRecentMatches(
        db,
        userId,
        offset,
        limit
      );
      if (!recentMatches.success) {
        return reply.status(500).send({ error: recentMatches.error });
      }
      let count = statsActions.getMatchCount(db, userId);
      if (!count.success) {
        return reply.status(500).send({ error: count.error });
      }
      if (!recentMatches.matches) {
        return reply.status(404).send({ matches: null, count: 0 });
      }
      const merged = recentMatches.matches.map((match) => {
        if (match.type === "pvp") {
          const player1 = user.checkUserExist_userid(db, match.player_id_1);
          const player2 = user.checkUserExist_userid(db, match.player_id_2);
          return {
            ...match,
            player1:
              player1.success && player1.user
                ? { id: player1.user.user_id, username: player1.user.username }
                : null,
            player2:
              player2.success && player2.user
                ? { id: player2.user.user_id, username: player2.user.username }
                : null,
          };
        } else if (match.type === "tournament") {
          // Collect player ids from tournament match
          const playerIds = [match.p1, match.p2, match.p3, match.p4];
          if (match.p5) playerIds.push(match.p5);
          if (match.p6) playerIds.push(match.p6);
          if (match.p7) playerIds.push(match.p7);
          if (match.p8) playerIds.push(match.p8);

          // Map player info
          const players = playerIds.map((pid) => {
            const info = user.checkUserExist_userid(db, pid);
            return info.success && info.user
              ? { id: info.user.user_id, username: info.user.username }
              : null;
          });

          return {
            ...match,
            players,
          };
        }
        return match;
      });
      reply.status(200).send({ matches: merged, count: count.count });
    }
  );

  fastify.get(
    "/statistics/leaderboard",
    (request: FastifyRequest, reply: FastifyReply) => {
      let { limit, offset } = request.query as {
        limit: number;
        offset: number;
      };

      if (offset + limit > 10 || limit > 10) {
        offset = 0;
        limit = 10;
      }
      const leaderboard = statsActions.getLeaderBoard(db, limit, offset);
      if (!leaderboard.success || !leaderboard.leaderboard) {
        console.log("Error:", leaderboard.error);
        return reply
          .status(500)
          .send({ error: `Error:, ${leaderboard.error}` });
      }
      const userCount = statsActions.getUserCount(db);
      if (!userCount.success) {
        return reply.status(500).send({ error: `Error:, ${userCount.error}` });
      }
      return reply
        .status(200)
        .send({ leaderboard: leaderboard.leaderboard, count: userCount.count });
    }
  );
}

export default fp(userStatistics);
