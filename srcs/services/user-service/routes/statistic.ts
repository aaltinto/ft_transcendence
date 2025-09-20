import { FastifyReply, FastifyInstance, FastifyRequest } from "fastify";
import Database from "better-sqlite3";
import fp from "fastify-plugin";
import { userService } from "../classes/userClass.js";
import GameStats from "../classes/stats.js";

export interface gamePvP {
  gameId: number;
  player_id_1: number;
  player_id_2: number;
  score_p_1: number;
  score_p_2: number;
  played_at: Date;
}

function userStatistics(fastify: FastifyInstance, db: Database.Database): void {
  const statsActions = new GameStats();
  const user = new userService();

  fastify.put(
    "/statistics/game/pvp",
    (request: FastifyRequest, reply: FastifyReply) => {
      const gameResults = request.body as gamePvP;

      if (
        !gameResults ||
        typeof gameResults.gameId !== "number" ||
        typeof gameResults.player_id_1 !== "number" ||
        typeof gameResults.player_id_2 !== "number" ||
        typeof gameResults.score_p_1 !== "number" ||
        typeof gameResults.score_p_2 !== "number"
      ) {
        return reply.status(400).send({ error: "Invalid or missing game data" });
      }
      const results = statsActions.addMatch(db, gameResults);
      if (!results.success) {
        return reply.status(500).send({error: results.error});
      }
      return reply.status(200).send("Match saved successfully");
    }
  );

  fastify.get<{ Params: { userId: string } }>("/statistics/:userId/recent-matches", (request: FastifyRequest<{ Params: { userId: string } }>, reply: FastifyReply) => {
    const { userId } = request.params;
    let { limit, offset } = request.query as {limit: number, offset: number};
    if (!limit || !offset) {
      limit = limit ? limit : 5;
      offset = offset ? offset : 0;
    }
    const recentMatches = statsActions.getRecentMatches(db, Number(userId), offset, limit);
    if (!recentMatches.success) {
      return reply.status(500).send({ error: recentMatches.error });
    }
    let count = statsActions.getMatchCount(db, Number(userId));
    if (!count.success) {
      return reply.status(500).send({ error: count.error });
    }
    if (!recentMatches.matches) {
      return reply.status(404).send({matches: null, count: 0});
    }
    const merged = recentMatches.matches.map((match: gamePvP) => {
      const player1 = user.checkUserExist_id(db, match.player_id_1);
      const player2 = user.checkUserExist_id(db, match.player_id_2);
      return {
        ...match,
        player1: (player1.success && player1.user) ? { id: player1.user.id, username: player1.user.username } : null,
        player2: (player2.success && player2.user) ? { id: player2.user.id, username: player2.user.username } : null,
      };
    });

    reply.status(200).send({matches: merged, count: count.count});
  });

  fastify.get("/statistics/leaderboard", (request: FastifyRequest, reply: FastifyReply) => {
    let { limit, offset } = request.query as {limit: number, offset: number};
    
    if (offset + limit > 10 || limit > 10) {
      offset = 0;
      limit = 10;
    }
    const leaderboard = statsActions.getLeaderBoard(db, limit, offset);
    if (!leaderboard.success || !leaderboard.leaderboard) {
      console.log("Error:", leaderboard.error);
      return reply.status(500).send({error: `Error:, ${leaderboard.error}`});
    }
    const userCount = statsActions.getUserCount(db);
    if (!userCount.success) {
      return reply.status(500).send({error: `Error:, ${userCount.error}`});
    }
    return reply.status(200).send({ leaderboard: leaderboard.leaderboard, count: userCount.count});
  })
}

export default fp(userStatistics);
