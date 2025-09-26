import { FastifyReply, FastifyInstance, FastifyRequest } from "fastify";
import Database from "better-sqlite3";
import fp from "fastify-plugin";
import { authService } from "../classes/authClass.js";
import xss from "xss";

async function userActions(fastify: FastifyInstance, db: Database.Database) {
  const auth = new authService();
  fastify.post(
    "/forgot-my-password",
    async (request: FastifyRequest, reply: FastifyReply) => {
      const { email } = request.body as { email: string };
      if (!email) {
        return reply.status(401).send({ error: "Missing information" });
      }
      const mail = xss(email);
      const user = auth.checkUserExist_email(db, mail);
      if (!user.user) {
        return reply.status(404).send({ error: "User not found" });
      }
      if (user.user.method == "google") {
        return reply
          .status(401)
          .send({
            error:
              "Password change is not available for accounts registered with Google. Please sign in using Google to continue.",
          });
      }
      const result = await auth.emailVerificationSend(user.user.email, db, 1);
      if (!result.success) {
        console.log("Email verification send failed");
        return reply
          .status(500)
          .send({ error: "Internal server error: Email verification failed" });
      }
      return reply.status(200).send({
        email: user.user.email,
        message: "Success. Type your new password with verification code",
      });
    }
  );
  fastify.post(
    "/change-password",
    async (request: FastifyRequest, reply: FastifyReply) => {
      const { email, new_passwd, code } = request.body as {
        email: string;
        new_passwd: string;
        code: string;
      };

      const emailSan = xss(email);
      const passSan = xss(new_passwd);
      const codeSan = xss(code);

      const user = auth.checkUserExist_email(db, emailSan);
      if (!user.success || !user.user) {
        console.log("User not found:", user.error || "undefined error");
        return reply.status(401).send({error: "User not found"});
      }

      const result = await auth.twoFAService.verify2fa(codeSan, user.user, db);
      if (!result.success && result.error) {
        console.log(result.error || "undefined error");
        return reply.status(401).send({error: result.error});
      }

      const passChange = await auth.changePassword(db, user.user.id, passSan);
      if (!passChange.success) {
        console.log(passChange.error);
        return reply.status(500).send({error: passChange.error});
      }

      return reply.status(200).send({message: "Password updated successfuly"});
    }
  );
}

export default fp(userActions);
