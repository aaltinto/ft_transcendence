import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import { JWT } from "../classes/jwt";
import fp from "fastify-plugin";
import Database from "better-sqlite3";
import { randomUUID } from "crypto";
import { userInfo } from "../classes/authClass";

interface refreshPayload {
  id: number;
  username: string;
  role: string;
  jti: string;
}

function jwtAccess(
  fastify: FastifyInstance,
  opts: { db: Database.Database; jwt: JWT }
) {
  fastify.get(
    "/JWKS.json",
    async (request: FastifyRequest, reply: FastifyReply) => {
      const JWKSreq = opts.jwt.createJWKS();
      if (JWKSreq.success && JWKSreq.keys) {
        reply.status(200).send(JWKSreq.keys);
      } else {
        reply.status(500).send(JWKSreq.error);
      }
    }
  );

  fastify.get(
    "/refresh",
    async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        const userDataHeader = request.headers["x-user-data"] as string | null;
        const refreshToken = request.headers["x-refresh-token"] as string | null;

        if (!userDataHeader || !refreshToken) {
          console.log("Missing user data or refresh token");
          return reply.status(400).send({
            success: false,
            error: "Missing user data or refresh token",
          });
        }

        const userData = JSON.parse(userDataHeader) as refreshPayload;
        if (!userData) {
          console.log("Missing user data");
          return reply.status(400).send({
            success: false,
            error: "Missing user data",
          });
        }
        const result = opts.jwt.jwtActions.checkToken(
          opts.db,
          userData.jti,
          refreshToken
        );
        if (!result.success) {
          console.log("Token error", result.error);
          return reply.status(401).send({
            success: false,
            error: result.error,
          });
        }
        const jwtFamily = opts.jwt.jwtActions.getFamilyById(
          opts.db,
          userData.id
        );
        if (!jwtFamily) {
          console.log("can't get jwt family");
          return reply.status(401).send({
            success: false,
            error: "can't get jwt family",
          });
        }
        if (!jwtFamily.success || !jwtFamily.family) {
          console.log("jwt family", jwtFamily.error)
          return reply.status(401).send({
            success: false,
            error: jwtFamily.error,
          });
        }
        const jti = randomUUID();
        const newRefreshToken = opts.jwt.sign_jwts(
          "refresh",
          Date.now() + 1000 * 60 * 60 * 24 * 7,
          userData as userInfo,
          jti
        );
        if (!newRefreshToken.success || !newRefreshToken.token) {
          console.log(newRefreshToken.error || "Token not avaible");
          return reply.status(401).send({
            success: false,
            error: newRefreshToken.error || "Token not avaible",
          });
        }
        const newAccessToken = opts.jwt.sign_jwts(
          "access",
          Date.now() + 1000 * 60 * 15,
          userData as userInfo
        );
        if (!newAccessToken.success || !newAccessToken.token) {
          console.log(newAccessToken.error || "Token not avaible");
          return reply.status(401).send({
            success: false,
            error: newAccessToken.error || "Token not avaible",
          });
        }
        opts.jwt.jwtActions.updateCurrenJTI(
          opts.db,
          jwtFamily.family.family_id,
          jti
        );
        opts.jwt.jwtActions.saveToken(
          opts.db,
          jwtFamily.family.family_id,
          jti,
          newRefreshToken.token
        );
        reply.setCookie("refreshToken", newRefreshToken.token!, {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "strict",
          maxAge: 7 * 24 * 60 * 60 * 1000,
          path: "/auth/refresh",
        });

        return reply.status(200).send({
          success: true,
          accessToken: newAccessToken.token,
          user: {
            id: userData.id,
            username: userData.username,
            role: userData.role,
          },
        });
      } catch (err) {
        console.error("Error in refresh endpoint:", err);
        return reply.status(500).send({
          success: false,
          error: "Internal server error",
        });
      }
    }
  );
}

export default fp(jwtAccess);
