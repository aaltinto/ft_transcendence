import Fastify from "fastify";
import db from "./data/db.js";
import authPlugin from "./routes/register.js";
import twoFactorAuth from "./routes/2fa.js";
import { consumeQueue } from "./routes/message.js";
import dotenv from "dotenv";
import oauth2Google from "./routes/googleOauth2.js";
import { JWT } from "./classes/jwt.js";
import jwtAccess from "./routes/jwt.js";
import cookie from "@fastify/cookie";
import userActions from "./routes/userActions.js";

dotenv.config();

const app = Fastify();

consumeQueue("user_delete", (msg: { username: string }) => {
  db.prepare("DELETE FROM users WHERE username = ?").run(msg.username);

  console.log(`User account deleted: ${msg.username}`);
});

let jwtClass = new JWT();

app.register(cookie, {
  secret: process.env.COOKIE_SECRET,
});

app.register(authPlugin, { db, jwt: jwtClass });
app.register(twoFactorAuth, { db, jwt: jwtClass });
app.register(oauth2Google, { db, jwt: jwtClass });
app.register(userActions, db);
app.register(jwtAccess, { db, jwt: jwtClass });

setInterval(() => {
  jwtClass.jwtActions.removeExpiredToken(db);
}, 1000 * 60 * 60);

app.listen({ port: 3001, host: "0.0.0.0" }, () => {
  console.log("Server running at localhost:3001");
});
