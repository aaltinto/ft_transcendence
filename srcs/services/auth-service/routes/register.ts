import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import Database from "better-sqlite3";
import bcrypt from "bcrypt";
import xss from "xss";
import { authService, userInfo } from "../classes/authClass.js";
import fp from "fastify-plugin";
import { JWT } from "../classes/jwt.js";
import { tokenPayload } from "../classes/jwt";
import { error } from "console";

async function authPlugin(
  fastify: FastifyInstance,
  opts: { db: Database.Database; jwt: JWT }
): Promise<void> {
  interface RegisterBody {
    username: string;
    password: string;
    email: string;
  }

  let auth = new authService();

  fastify.post(
    "/register",
    async (request: FastifyRequest, reply: FastifyReply) => {
      const { username, password, email } = request.body as RegisterBody;
      const user: string = xss(username);
      const pass: string = xss(password);
      const mail: string = xss(email);

      if (!user || !pass || !mail) {
        console.log("username and mail and password are required");
        return reply.status(400).send({
          success: false,
          error: "Username and mail and password are required",
        });
      }
      try {
        const mailRet = await auth.checkUserExist_email(opts.db, mail);
        if (!mailRet.success) {
          return reply
            .status(400)
            .send({ success: false, error: mailRet.error });
        }
        if (mailRet.user) {
          return reply
            .status(400)
            .send({ success: false, error: "User already exists" });
        }
        const userRet = await auth.checkUserExist_username(opts.db, user);
        if (!userRet.success) {
          return reply
            .status(400)
            .send({ success: false, error: userRet.error });
        }
        if (userRet.user) {
          console.log("Username already taken");
          return reply
            .status(400)
            .send({ success: false, error: "Username already taken" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const register = await auth.registerUser(
          opts.db,
          user,
          mail,
          hashedPassword
        );
        if (!register.success) {
          return reply
            .status(400)
            .send({ success: false, error: register.error });
        }
        return reply.status(201).send({
          success: true,
          message: "Verification message send",
          data: { user: user, mail: mail },
        });
      } catch (err) {
        console.log("Internal Server Error", err);
        reply
          .status(500)
          .send({ success: false, error: "Internal Server Error" });
      }
    }
  );

  interface LoginBody {
    username: string;
    password: string;
  }

  fastify.post(
    "/login",
    async (request: FastifyRequest, reply: FastifyReply) => {
      const { username, password } = request.body as LoginBody;
      const user = xss(username);
      const pass = xss(password);

      if (!user || !pass) {
        console.log("Username and password are required");
        reply.status(400).send({ error: "Username and password are required" });
      }

      try {
        const dbRet = await auth.checkUserExist_username(opts.db, user);
        if (!dbRet.success) {
          console.log("Username or password invalid");
          return reply.status(401).send({ success: false, error: dbRet.error });
        }

        if (!dbRet.user) {
          return reply
            .status(401)
            .send({ success: false, error: "Username or password invalid" });
        }

        if (dbRet.user) {
          const dbUser = dbRet.user;
          if (dbUser.method === "google") {
            console.log("sign in via google");
            return reply
              .status(401)
              .send({ success: false, error: "Sign in via google" });
          }

          const isValidPassword = await bcrypt.compare(pass, dbUser.password);
          if (!isValidPassword) {
            console.log("Username or password invalid");
            return reply
              .status(401)
              .send({ error: "Username or password invalid" });
          }

          if (dbUser.role == "admin") {
            const result = auth.login(
              opts.db,
              opts.jwt,
              reply,
              dbUser as userInfo
            );
            if (result.success && result.access && result.refresh) {
              reply.setCookie("refreshToken", result.refresh!, {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: "strict",
                maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
                path: "/auth/refresh",
              });

              return reply.status(200).send({
                success: true,
                accessToken: result.access!,
                user: {
                  id: dbUser.id,
                  username: dbUser.username,
                  role: dbUser.role,
                },
              });
            }
          }

          const ret = await auth.emailVerificationSend(
            dbUser.email,
            opts.db,
            1
          );
          if (!ret.success) {
            return reply.status(400).send({ success: false, error: ret.error });
          }
          reply.status(200).send({
            message: "Verification message send",
            data: { user: dbUser.username, mail: dbUser.email },
          });
        }
      } catch (err) {
        console.log("Internal Server Error", err);
        reply.status(500).send({ error: "Internal Server Error" });
      }
    }
  );

  fastify.get("/logout", async (request: FastifyRequest, reply: FastifyReply) => {
    const userDataHeader = request.headers['x-user-data'] as string | null;
    if (!userDataHeader) {
      console.log("Missing user data");
      return reply.status(400).send({ error: "Missing user data" });
    }
    const userData = JSON.parse(userDataHeader) as tokenPayload;
    const result = auth.logout(opts.db, opts.jwt, userData.id);
    if (!result) {
      return reply.status(500).send({ error: "JWT family couldn't deleted" });
    }
    reply.clearCookie("refreshToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/auth/refresh",
    });
    reply.status(200).send({ message:"Logout successful" });
  })
}

export default fp(authPlugin);
