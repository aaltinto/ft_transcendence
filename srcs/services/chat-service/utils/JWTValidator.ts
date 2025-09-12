export class JWTValidator {
  // Lightweight JWT validator: decode payload and validate basic claims.
  // Assumes signature was verified upstream by API Gateway.

  private base64UrlDecode(input: string): string {
    try {
      // Remove padding and replace chars
      let str = input.replace(/-/g, '+').replace(/_/g, '/');
      
      // Add padding if needed
      switch (str.length % 4) {
        case 2: str += '=='; break;
        case 3: str += '='; break;
      }
      
      return Buffer.from(str, 'base64').toString('utf8');
    } catch {
      return '';
    }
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

      // iss/aud checks (relaxed): accept tokens from auth-service for api-gateway or chat-service
      const allowedAud = new Set(['api-gateway', 'chat-service']);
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
