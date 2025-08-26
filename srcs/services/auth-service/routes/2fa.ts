import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import Database from "better-sqlite3";
import xss from "xss";
import { authService, userInfo } from "../classes/authClass.js";
import fp from "fastify-plugin";
import { JWT } from "../classes/jwt.js";

async function twoFactorAuth(
  fastify: FastifyInstance,
  opts: { db: Database.Database; jwt: JWT }
): Promise<void> {
  let auth = new authService();
  fastify.post(
    "/2fa/request",
    async (request: FastifyRequest, reply: FastifyReply) => {
      const { username } = request.body as { username: string };

      const SanitizedUsername: string = xss(username);

      const userExist = await auth.checkUserExist_username(
        opts.db,
        SanitizedUsername
      );
      if (!userExist.success) {
        return reply
          .status(400)
          .send({ success: false, error: userExist.error });
      }
      if (!userExist.user) {
        return reply
          .status(400)
          .send({ success: false, error: "User not found" });
      }
      const user = userExist.user;

      const ret = await auth.emailVerificationSend(user.email, opts.db, 1);

      if (ret.success) {
        return reply
          .status(200)
          .send({ success: true, message: "Verification message send" });
      }
      return reply.status(400).send({ success: false, error: ret.error });
    }
  );

  fastify.post(
    "/2fa/verify",
    async (request: FastifyRequest, reply: FastifyReply) => {
      const { username, code } = request.body as {
        username: string;
        code: string;
      };

      const SanitizedUsername: string = xss(username);
      const cleanCode: string = xss(code);

      if (!SanitizedUsername || !cleanCode) {
        return reply.status(400).send({ error: "Code and username required" });
      }

      const userExist = await auth.checkUserExist_username(
        opts.db,
        SanitizedUsername
      );
      if (!userExist.success) {
        return reply
          .status(400)
          .send({ success: false, error: userExist.error });
      }
      if (!userExist.user) {
        return reply
          .status(400)
          .send({ success: false, error: "User not found" });
      }

      const user = userExist.user;
      console.log(user);

      const ret = await auth.twoFAService.verify2fa(cleanCode, user, opts.db);
      if (!ret.success) {
        return reply.status(400).send({ success: false, error: ret.error });
      }

      if (!user.is_verified) {
        const status = await auth.saveUser(user.username, opts.db);
        if (!status.success) {
          return reply.status(400).send({
            success: false,
            error: "User creation failed. Try again later",
          });
        }
      }
      const userInfo = user as userInfo;
      const tokens = auth.login(opts.db, opts.jwt, reply, userInfo);
      if (!tokens.success) {
        return reply.status(500).send({
          success: false,
          error: tokens.error,
        });
      }
      if (!tokens.access && !tokens.refresh) {
        return reply.status(500).send({
          success: false,
          error: "can't get tokens",
        });
      }
      reply.setCookie("refreshToken", tokens.refresh!, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        path: "/auth/refresh",
      });

      return reply.status(200).send({
        success: true,
        accessToken: tokens.access!, // access token'ı döndür
        refreshToken: tokens.refresh!, // refresh token'ı da döndür
        user: {
          id: user.id,
          username: user.username,
          role: user.role,
        },
      });
    }
  );
}

export default fp(twoFactorAuth);
