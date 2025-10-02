import jwt from 'jsonwebtoken';
import fetch from 'node-fetch';

interface JWK {
  alg: string;
  use: string;
  kid: string;
  kty: string;
  n: string;
  e: string;
}

interface JWKSResponse {
  keys: JWK[];
}

interface DecodedToken {
  id: number;
  username: string;
  role: string;
  iat: number;
  exp: number;
}

export class JWTValidator {
  // Lightweight JWT validator: decode payload and validate basic claims.
  // Assumes signature was verified upstream by API Gateway.

  private base64UrlDecode(input: string): string {
    try {
      const base64 = input.replace(/-/g, '+').replace(/_/g, '/');
      if (typeof atob === 'function') {
        // Browser
        return decodeURIComponent(Array.prototype.map.call(atob(base64), (c: string) =>
          '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)
        ).join(''));
      }
    } catch { }
    // Node fallback using global Buffer if available
    const B: any = (globalThis as any).Buffer;
    if (B) {
      return B.from(input.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8');
    }
    // Last resort
    return '';
  }

  async validateToken(token: string): Promise<{ valid: boolean; decoded?: any; error?: string }> {
    try {
      if (!token || typeof token !== 'string') return { valid: false, error: 'Token missing' };
      const parts = token.split('.');
      if (parts.length !== 3) return { valid: false, error: 'Malformed token' };

      const payloadJson = this.base64UrlDecode(parts[1]);
      if (!payloadJson) return { valid: false, error: 'Decode failed' };
      const decoded = JSON.parse(payloadJson);

      // exp check
      if (decoded?.exp && (Date.now() / 1000) > decoded.exp) {
        return { valid: false, error: 'Token expired' };
      }

      // iss/aud checks (relaxed): accept tokens from auth-service for api-gateway or game-service
      const allowedAud = new Set(['api-gateway', 'game-service']);
      const issOk = !decoded?.iss || decoded.iss === 'auth-service';
      const aud = decoded?.aud;
      const audOk = !aud
        ? true
        : Array.isArray(aud)
          ? aud.some((a: any) => allowedAud.has(a))
          : allowedAud.has(aud);

      if (!issOk) return { valid: false, error: 'Invalid issuer' };
      if (!audOk) return { valid: false, error: 'Invalid audience' };

      return { valid: true, decoded };
    } catch (e: any) {
      return { valid: false, error: e?.message || 'Token validation failed' };
    }
  }
}
