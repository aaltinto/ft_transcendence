import { FastifyReply, FastifyInstance, FastifyRequest } from "fastify";
import fp from "fastify-plugin";
import Database from "better-sqlite3";
import { heartbeatActions } from "../classes/heartbeat.js";


export interface tokenPayload {
  id: number;
  username: string;
  role: string;
}

function heartbeat(fastify: FastifyInstance, db: Database.Database) {
  const actions = new heartbeatActions();
  fastify.post("/heartbeat", (request: FastifyRequest, reply: FastifyReply) => {
    const userDataHeader = request.headers["x-user-data"];
    try {
      const userData = JSON.parse(userDataHeader as string) as tokenPayload;
      console.log(userData);
      const success = actions.updateLastSeen(db, userData.username);
      if (!success) {
        return reply.status(500).send({
          success: false,
          error: "Can't update users last seen",
        });
      }
      actions.changeStatus(db, userData.username);
      reply.status(200).send({
        success: true,
      });
    } catch (err) {
      console.error("Failed to parse user data:", err);
      reply.status(400).send({ error: "Invalid user data format" });
      return;
    }
  });
}

export default fp(heartbeat);
