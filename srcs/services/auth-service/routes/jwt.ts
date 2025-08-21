import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import { JWT } from "../classes/jwt";
import fp from "fastify-plugin";

function jwtAccess(fastify: FastifyInstance, jwt: JWT) {
  fastify.get(
    "/JWKS.json",
    async (request: FastifyRequest, reply: FastifyReply) => {
      const JWKSreq = jwt.createJWKS();
      if (JWKSreq.success && JWKSreq.keys) {
        reply.status(200).send(JWKSreq.keys);
      } else {
        reply.status(500).send(JWKSreq.error);
      }
    }
  );

  fastify.post("/refresh", async (request: FastifyRequest, reply: FastifyReply) => {
      // To do : Add user to header and pass to token to verify
  });
}

export default fp(jwtAccess);
