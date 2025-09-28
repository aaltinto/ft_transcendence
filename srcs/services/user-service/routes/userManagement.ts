import { FastifyReply, FastifyInstance, FastifyRequest } from "fastify";
import Database from "better-sqlite3";
import { userProfile, userService } from "../classes/userClass.js";
import fp from "fastify-plugin";
import GameStats from "../classes/stats.js";
import { tokenPayload } from "./onlineStat.js";
import xss from "xss";

function userManagement(fastify: FastifyInstance, db: Database.Database): void {
  interface profileBody {
    username: string;
  }

  let userClass = new userService();
  const stats = new GameStats();

  fastify.get(
    "/profile",
    async (request: FastifyRequest, reply: FastifyReply) => {
      const { username } = request.query as profileBody;
      console.log("Fetching profile for user:", username);
      const profileRes = userClass.getProfile(username, db);
      if (!profileRes.success || !profileRes.user) {
        return reply.status(404).send("User not found");
      }
      console.log("User info from profile", profileRes.user);
      const parsedUser = profileRes.user as userProfile;
      const rank = stats.getUserRanking(db, parsedUser.id);
      if (!rank.success) {
        console.log(rank.error);
        return reply
          .status(500)
          .send(`Error while fetching stats: ${rank.error}`);
      }
      return reply.status(200).send({ user: parsedUser, rank: rank.rank });
    }
  );

  fastify.patch(
    "/profile/edit",
    async (request: FastifyRequest, reply: FastifyReply) => {
      const { username, display_name } = request.body as {
        username: string;
        display_name: string;
      };
      const userData = request.headers["x-user-data"] as string;
      const user = JSON.parse(userData) as tokenPayload;
      if (!user || !user.user_id) {
        return reply.status(403).send({
          error: "Unable to identify the user",
          message: "Unable to identify user from authentication token",
        });
      }
      if (!username || !display_name) {
        return reply.status(401).send({ error: "Missing information" });
      }
      const sanitizedUsername = xss(username);
      const sanitizedDisplay = xss(display_name);

      const userProfile = userClass.checkUserExist_userid(db, user.user_id);
      if (!userProfile.success || !userProfile.user) {
        console.log("Error:", userProfile.error);
        return reply
          .status(404)
          .send({
            error: "User Identification Failed",
            message:
              "User not found",
          });
      }
      if (userProfile.user.username != sanitizedUsername) {
        const isUnique = userClass.checkUsernameUnique(db, sanitizedUsername, userProfile.user);
        if (!isUnique) {
          return reply.status(400).send({message: `${sanitizedUsername} is already in use`});
        }
        const dbResult =  userClass.changeUsername(db, sanitizedUsername, userProfile.user.id);
        if (!dbResult.success) {
          console.log(dbResult.error);
          return reply.status(500).send({message: "Username change failed"});
        }
      }
      if (userProfile.user.display_name != sanitizedDisplay) {
        const isUnique = userClass.checkUsernameUnique(db, sanitizedDisplay, userProfile.user);
        if (!isUnique) {
          return reply.status(400).send({message: `${sanitizedDisplay} is already in use`});
        }
        const dbResult =  userClass.changeDisplayName(db, sanitizedDisplay, userProfile.user.id);
        if (!dbResult.success) {
          console.log(dbResult.error);
          return reply.status(500).send({message: "display name change failed"});
        }
      }
      return reply.status(200).send({ message: "Saved succesfully"});
    });

  fastify.delete(
    "/profile/delete",
    async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        const userData = request.headers["x-user-data"] as string;
        const user = JSON.parse(userData) as tokenPayload;
        if (!user || !user.user_id) {
          return reply.status(400).send({
            error: "Unable to identify the user",
            message: "Unable to identify user from authentication token",
          });
        }

        const user_id = user.user_id;
        const status = userClass.deleteUser(db, user_id);

        if (!status.success) {
          console.log("failed to delete user", status.error);
          return reply
            .status(500)
            .send({ success: false, error: status.error });
        }
        console.log(`User account deleted: ${user_id}`);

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
        const { q: searchTerm } = request.query as { q: string };
        const userData = request.headers["x-user-data"] as string;
        const currentUser = JSON.parse(userData);
        const searchResults = userClass.userSearch(
          db,
          searchTerm,
          currentUser
        );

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
