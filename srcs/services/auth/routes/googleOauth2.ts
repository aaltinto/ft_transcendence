import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import Database from 'better-sqlite3'
import crypto from 'crypto';
import generateJWT from "../utils/token.js";
import { userInfo } from '../routes/2fa';
import { publishQueue } from "./message.js";

function generateRandomPassword(length = 20) {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+';
  let password = '';
  const randomBytes = crypto.randomBytes(length);
  for (let i = 0; i < length; i++) {
    password += characters[randomBytes[i] % characters.length];
  }
  return password;
}

async function isUsernameTaken(username: string, db: Database.Database): Promise<boolean> {
  const row = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
  return !!row;
}

async function generateUniqueUsername(name: string, lastname: string, db: Database.Database): Promise<string> {
  let base = (name[0] || 'x') + lastname.slice(0, 6);
  let username = base;
  let counter = 1;

  while (await isUsernameTaken(username, db)) {
    username = `${base}${counter}`;
    counter++;
  }

  return username;
}

export default function oauth2Google(fastify: FastifyInstance, db: Database.Database): void {
  interface googleProfile {
    name: string;
    email: string;
    given_name: string;
    family_name: string;
    picture: string;
  };

  fastify.get(
    "/login/google",
    async (request: FastifyRequest, reply: FastifyReply) => {
      const state = crypto.randomUUID(); // You can store this client-side if you want CSRF protection

      const redirectUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
      redirectUrl.searchParams.set('client_id', process.env.CLIENT_ID!);
      redirectUrl.searchParams.set('redirect_uri', process.env.REDIRECT_URI!);
      redirectUrl.searchParams.set('response_type', 'code');
      redirectUrl.searchParams.set('scope', 'openid email profile');
      redirectUrl.searchParams.set('state', state);
      redirectUrl.searchParams.set('access_type', 'offline');
      redirectUrl.searchParams.set('prompt', 'consent');

      reply.redirect(redirectUrl.toString());
  });

  fastify.get(
    "/google/callback",
  async (request: FastifyRequest, reply: FastifyReply) => {
    const { code, state } = request.query as { code?: string; state?: string };

    if (!code) {
      return reply.code(400).send('Missing code');
    }

    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: process.env.CLIENT_ID!,
        client_secret: process.env.CLIENT_SECRET!,
        redirect_uri: process.env.REDIRECT_URI!,
        grant_type: 'authorization_code',
      }),
    });
    const tokenData = await tokenRes.json();
    const accessToken = tokenData.access_token;

    if (!accessToken) {
      return reply.code(400).send('Failed to get access token');
    }

    // Step 4: Fetch User Info
    const userInfoRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    const userInfo = await userInfoRes.json() as googleProfile;

    const existingUser = await db.prepare("SELECT * FROM users WHERE email = ?")
      .get(userInfo.email) as userInfo;
    if (existingUser && !existingUser.google_signin) {
      console.log("User already exist");
      return reply.status(400).send({error: 'user already exist. sign in with email'});
    } else if (!existingUser) {
      const username = await generateUniqueUsername(userInfo.given_name, userInfo.family_name, db);
      db.prepare("INSERT INTO users (username, password, email, google_signin, is_verified) VALUES (?, ?, ?, ?, ?)")
        .run(username, generateRandomPassword(), userInfo.email, 'true', 'true');
      await publishQueue('user_created', {username: username, url: userInfo.picture})
    }
    let user = existingUser;
    if (!user) {
      user = await db.prepare("SELECT * FROM users WHERE email = ?")
      .get(userInfo.email) as userInfo;
    }

    const token = generateJWT(user);
    const redirectUrl = `https://localhost:8443?token=${token}&username=${encodeURIComponent(user.username)}&email=${encodeURIComponent(user.email)}`;
    return reply.redirect(redirectUrl);
    // return reply.status(200).send({token: token, username: user.username, email: user.email});
  });
}

