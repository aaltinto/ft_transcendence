import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import Database from "better-sqlite3";
import crypto from "crypto";
import { authService, userInfo } from "../classes/authClass.js";
import { oauth2Service } from "../classes/googleClass.js";
import fp from "fastify-plugin";
import { JWT } from "../classes/jwt.js";

function oauth2Google(
  fastify: FastifyInstance,
  opts: { db: Database.Database; jwt: JWT }
): void {
  let oauth2 = new oauth2Service();
  let auth = new authService();

  fastify.get(
    "/login/google",
    async (request: FastifyRequest, reply: FastifyReply) => {
      const state = crypto.randomUUID(); // You can store this client-side if you want CSRF protection

      const redirectUrl = new URL(
        "https://accounts.google.com/o/oauth2/v2/auth"
      );
      redirectUrl.searchParams.set("client_id", process.env.CLIENT_ID!);
      redirectUrl.searchParams.set("redirect_uri", process.env.REDIRECT_URI!);
      redirectUrl.searchParams.set("response_type", "code");
      redirectUrl.searchParams.set("scope", "openid email profile");
      redirectUrl.searchParams.set("state", state);
      redirectUrl.searchParams.set("access_type", "offline");
      redirectUrl.searchParams.set("prompt", "consent");

      reply.redirect(redirectUrl.toString());
    }
  );

  fastify.get(
    "/google/callback",
    async (request: FastifyRequest, reply: FastifyReply) => {
      const { code, state } = request.query as {
        code?: string;
        state?: string;
      };

      if (!code) {
        return reply.code(400).send("Missing code");
      }

      const accessToken = await oauth2.getToken(code);
      if (!accessToken.success) {
        return reply.code(400).send("Failed to get access token");
      }

      const userInfoRes = await oauth2.getUserInfo(accessToken.token);
      if (!userInfoRes.success || !userInfoRes.userInfo) {
        return reply.code(400).send("Failed to fetch user info");
      }
      const userInfo = userInfoRes.userInfo;
      const existingUser = await auth.checkUserExist_email(
        opts.db,
        userInfo.email
      );
      if (!existingUser.success) {
        console.log(`User couldn't reqistered: ${existingUser.error}`);
        return reply.status(400).send({
          success: false,
          error: `User couldn't reqistered: ${existingUser.error}`,
        });
      } else if (!existingUser.user) {
        const status = await oauth2.registerUser(userInfo, opts.db);
        if (!status.success) {
          console.log(status.error);
          return reply
            .status(400)
            .send({ success: false, error: status.error });
        }
      } else if (existingUser.user.method != "google") {
        console.log(existingUser.user.method);
        return reply.status(400).send({
          success: false,
          error: "User already exist sign in via email",
        });
      }

      let user = existingUser.user as userInfo;
      if (!user) {
        const userRes = await auth.checkUserExist_email(
          opts.db,
          userInfo.email
        );
        if (userRes.user) {
          user = userRes.user as userInfo;
        }
      }

      const result = auth.login(opts.db, opts.jwt, user as userInfo);
      if (!result.success || !result.access || !result.refresh) {
        reply.status(400).send({ error: `Error ${result.error}` });
      }
      reply.setCookie("refreshToken", result.refresh!, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        path: "/auth/refresh",
      });

      const redirect_uri = `https://localhost:8443/`

      return reply.redirect(redirect_uri);
    }
  );
}

export default fp(oauth2Google);
