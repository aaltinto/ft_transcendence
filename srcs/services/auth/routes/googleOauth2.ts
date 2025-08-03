import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";

export default function oauth2Google(fastify: FastifyInstance): void {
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

    // Final: You can now use `userInfo` — up to you what you do next
    // Example: Return user info to frontend
    return reply.send({ user: userInfo });
  });
}

