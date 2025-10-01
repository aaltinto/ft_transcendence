import jwt from "jsonwebtoken";
import { createPublicKey } from "crypto";
import { FastifyRequest } from "fastify";

export const serviceEndpoints = new Map([
  ["auth", "http://auth:3001/"],
  ["user", "http://user:3002/"],
  ["static", "http://static:3003/"],
  ["game", "http://game:3004/"],
  ["chat", "http://chat:3005"],
]);

export function requiresJWT(url: string) {
  const parts = url.split("/");
  if (url.startsWith('/ws') && (url.includes('ticket='))) {
    return false;
  }
  if (url.startsWith('/chat-ws') && (url.includes('ticket='))) {
    return false;
  }
  if (parts[1] === "auth" && url !== "/auth/refresh" && url !== "/auth/logout") {
    return false;
  }
  if (parts[1] === "user" && (url === "/user/statistics/game/pvp" || url === "/user/statistics/game/tournament")) {
    return false;
  }
  return true;
}

interface JWK {
  alg: string;
  use: string;
  kid: string;
  kty: string;
  n: string;
  e: string;
}

export class gatewayClass {
  private JWKS: JWK[] | null = null;

  async updateJWKS() {
    try {
      const url = `${serviceEndpoints.get("auth")}JWKS.json`;
      console.log(url);
      const response = await fetch(url);
      if (!response.ok) {
        console.warn(
          `JWKS fetch failed: ${response.status} ${response.statusText}`
        );
        return { success: false, error: `HTTP ${response.status}` };
      }
      const json = await response.json();
      console.log("response from JWKS.json", json);
      if (!json || !Array.isArray(json)) {
        return { success: false, error: "Invalid JWKS format" };
      }
      this.JWKS = json as JWK[];
      return { success: true, error: null };
    } catch (err) {
      return { success: false, error: "Auth service unavailable" };
    }
  }

  async verifyJWT(token: string) {
    if (this.JWKS === null) {
      const response = await this.updateJWKS();
      if (!response.success) {
        return { success: false, status: 500, error: response.error };
      }
    }
    try {
      const decoded = jwt.decode(token, { complete: true });
      if (!decoded || typeof decoded === "string" || !decoded.header.kid) {
        return { success: false, status: 403, error: "Invalid token format" };
      }

      const jwk = this.JWKS!.find((key) => key.kid === decoded.header.kid);
      if (!jwk) {
        return { success: false, status: 403, error: "Invalid token key ID" };
      }

      const publicKey = this.jwkToPem(jwk);

      const payload = jwt.verify(token, publicKey, {
        algorithms: ["RS256"],
        clockTolerance: 60,
      });

      return { success: true, status: 200, payload };
    } catch (err) {
      if (err instanceof jwt.TokenExpiredError) {
        return { success: false, status: 401, error: "token expired" };
      } else if (err instanceof jwt.JsonWebTokenError) {
        return { success: false, status: 403, error: "Invalid token" };
      }
      return { success: false, status: 403, error: "token verification failed" };
    }
  }

  private jwkToPem(jwk: JWK): string {
    const keyObject = createPublicKey({
      key: {
        kty: jwk.kty,
        n: jwk.n,
        e: jwk.e,
      },
      format: "jwk",
    });

    return keyObject.export({
      type: "spki",
      format: "pem",
    }) as string;
  }

  getToken(request: FastifyRequest) {
    let token: string | undefined;

    const authHeader = request.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      token = authHeader.substring(7);
      return token;
    }

    if (request.cookies?.refreshToken) {
      if (request.url !== "/auth/refresh") {
        return undefined;
      }
      token = request.cookies.refreshToken;
      return token;
    }

    // WebSocket token from query params (for /ws/ and /chat-ws)
    if ((request.url.includes('/ws') || request.url.includes('/chat-ws')) && request.query) {
      const rawToken = (request.query as Record<string, any>).token;
      if (rawToken) {
        token = decodeURIComponent(rawToken);
        return token;
      }
    }

    return undefined;
  }
}
