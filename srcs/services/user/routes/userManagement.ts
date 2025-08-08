import { FastifyReply, FastifyInstance, FastifyRequest } from "fastify";
import Database from "better-sqlite3";
import { authenticateJWT } from "../middleware/authenticateJWT.js";
import { publishQueue } from "./message.js";
import { userProfile, userService } from "../classes/userClass.js";
import fp from "fastify-plugin"

function userManagement(
  fastify: FastifyInstance,
  db: Database.Database
): void {
  interface profileBody {
    username: string;
  }

  let userClass = new userService;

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
        return reply.status(200).send(parsedUser);
    }
  );

  fastify.delete(
    "/profile/delete",
    { preHandler: [authenticateJWT] },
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
        await publishQueue("user_delete", { username: username });
        const existingUser = await userClass.checkUserExist_username(db, username);

        if (!existingUser.success) {
          return reply.status(500).send({
            error: existingUser.error,
            message: `internal server error`,
          });
        }
        if (!existingUser.user) {
          return reply.status(404).send({
            error: "User not found",
            message: `User with username '${username}' does not exist`,
          });
        }

        const deleteResult = db
          .prepare("DELETE FROM users WHERE username = ?")
          .run(username);

        if (deleteResult.changes === 0) {
          return reply.status(500).send({
            error: "Deletion failed",
            message: "User could not be deleted due to an internal error",
          });
        }

        // Log the deletion for audit purposes
        console.log(
          `User account deleted: ${username} (ID: ${existingUser.user.id})`
        );

        return reply.status(200).send({
          success: true,
          message: "User account successfully deleted",
          deletedUser: {
            id: existingUser.user.id,
            username: existingUser.user.username,
          },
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

  interface searchQuery {
    q: string;
    limit?: string;
    min_length?: string;
  }

  fastify.get(
    "/search",
    { preHandler: [authenticateJWT] },
    async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        const {
          q: searchTerm,
          limit = "5",
          min_length = "2",
        } = request.query as searchQuery;
        const currentUser = request.user;

        const minLength = parseInt(min_length) || 2;

        if (!searchTerm || searchTerm.trim().length < minLength) {
          return reply.status(200).send({
            query: searchTerm || "",
            results: [],
            count: 0,
            message: `Search term must be at least ${minLength} characters`,
          });
        }

        const searchLimit = Math.min(parseInt(limit) || 5, 10); // Reduced max for real-time
        const trimmedSearchTerm = searchTerm.trim();

        // Optimized query for real-time search
        const searchResults = db
          .prepare(
            `
            SELECT id, username, status, last_active 
            FROM users 
            WHERE UPPER(username) LIKE UPPER(?) 
            AND username != UPPER(?)
            ORDER BY 
            CASE 
            WHEN username = UPPER(?) THEN 1
            WHEN username LIKE UPPER(?) THEN 2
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
            searchLimit
          );

        return reply.status(200).send({
          query: trimmedSearchTerm,
          results: searchResults,
          count: searchResults.length,
        });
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