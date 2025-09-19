import { FastifyReply, FastifyInstance, FastifyRequest } from "fastify";
import Database from "better-sqlite3";
import { publishQueue } from "./message.js";
import { userProfile, userService } from "../classes/userClass.js";
import fp from "fastify-plugin";
import GameStats from "../classes/stats.js";

declare module "fastify" {
  interface FastifyRequest {
    user?: any;
  }
}

function userManagement(
  fastify: FastifyInstance,
  db: Database.Database
): void {
  interface profileBody {
    username: string;
  }

  let userClass = new userService;
  const stats = new GameStats;

  fastify.get(
    "/profile",
    async (request: FastifyRequest, reply: FastifyReply) => {
      const {username} = request.query as profileBody;
      console.log("Fetching profile for user:", username);
        const profileRes = await userClass.getProfile(username, db);
        if (!profileRes.success || !profileRes.user) {
          return reply.status(404).send("User not found");
        }
        const parsedUser = profileRes.user as userProfile;
        const rank = stats.getUserRanking(db, parsedUser.id);
        if (!rank.success){
          return reply.status(500).send(`Error while fetching stats: ${rank.error}`);
        }
        return reply.status(200).send({user: parsedUser, rank: rank.rank});
    }
  );

  fastify.delete(
    "/profile/delete",
    async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        const user = request.user;

        if (!user || !user.username) {
          return reply.status(400).send({
            error: "Invalid user data in token",
            message: "Unable to identify user from authentication token",
          });
        }

        const username = user.username;
        const status = await userClass.deleteUser(db, username);

        if (!status.success) {
          console.log('failed to delete user', status.error);
          return reply.status(500).send({success: false, error: status.error});
        }
        console.log(
          `User account deleted: ${username}`
        );

        return reply.status(200).send({
          success: true,
          message: "User account successfully deleted",
        });
      } catch (error) {
        console.error("Error deleting user account:", error);
        return reply.status(500).send({
          error: "Internal Server Error",
          message:
            "An unexpected error occurred while deleting the user account",
        });
      }
    }
  );

  fastify.get(
    "/search",
    async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        const {q: searchTerm} = request.query as {q: string};
        const userData = request.headers['x-user-data'] as string;
        const currentUser = JSON.parse(userData);
        const searchResults = await userClass.userSearch(db, searchTerm, currentUser);

        return reply.status(200).send(searchResults);
      } catch (error) {
        console.error("Error searching users:", error);
        return reply.status(500).send({
          error: "Internal Server Error",
          message: "An unexpected error occurred while searching users",
        });
      }
    }
  );
}

export default fp(userManagement);