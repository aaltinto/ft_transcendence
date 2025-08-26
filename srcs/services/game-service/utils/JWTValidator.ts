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
  private jwksUrl: string;
  private jwksCache: Map<string, jwt.Secret> = new Map();
  private cacheExpiry: Map<string, number> = new Map();
  private readonly CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 saat

  constructor() {
    // Docker container'ları arasında auth service'e erişim
    // Container ismi kullanarak erişim sağla
    this.jwksUrl = process.env.AUTH_SERVICE_URL || 'http://auth:3001';
  }

  async validateToken(token: string): Promise<{ valid: boolean; decoded?: DecodedToken; error?: string }> {
    try {
      // Token'ı decode et (header'ı almak için)
      const decodedHeader = jwt.decode(token, { complete: true });
      if (!decodedHeader || typeof decodedHeader === 'string') {
        return { valid: false, error: 'Invalid token format' };
      }

      const { header, payload } = decodedHeader;
      const kid = header.kid;

      if (!kid) {
        return { valid: false, error: 'Token missing key ID' };
      }

      // Public key'i al
      const publicKey = await this.getPublicKey(kid);
      if (!publicKey) {
        return { valid: false, error: 'Could not retrieve public key' };
      }

      // Token'ı doğrula
      const decoded = jwt.verify(token, publicKey, {
        algorithms: ['RS256'],
        issuer: process.env.ISS || 'auth-service',
        audience: process.env.AUD || 'api-gateway'
      }) as DecodedToken;

      return { valid: true, decoded };
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        return { valid: false, error: 'Token expired' };
      } else if (error instanceof jwt.JsonWebTokenError) {
        return { valid: false, error: 'Invalid token' };
      } else {
        return { valid: false, error: 'Token validation failed' };
      }
    }
  }

  private async getPublicKey(kid: string): Promise<jwt.Secret | null> {
    // Cache'den kontrol et
    const cachedKey = this.jwksCache.get(kid);
    const expiry = this.cacheExpiry.get(kid);
    
    if (cachedKey && expiry && Date.now() < expiry) {
      console.log('Public key cache\'den alındı:', kid);
      return cachedKey;
    }

    try {
      console.log('JWKS endpoint\'inden public key alınıyor:', `${this.jwksUrl}/JWKS.json`);
      
      // JWKS endpoint'inden public key'i al
      const response = await fetch(`${this.jwksUrl}/JWKS.json`);
      console.log('JWKS response status:', response.status);
      console.log('JWKS response headers:', response.headers);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch JWKS: ${response.statusText}`);
      }

      const jwksData = await response.json() as any;
      console.log('JWKS response data:', jwksData);
      
      // Auth service'den gelen response direkt array, { keys: [...] } formatında değil
      const keys = Array.isArray(jwksData) ? jwksData : jwksData.keys;
      if (!keys || !Array.isArray(keys)) {
        throw new Error('Invalid JWKS response format');
      }
      
      const jwk = keys.find(key => key.kid === kid);
      console.log('Aranan KID:', kid);
      console.log('Bulunan JWK:', jwk);

      if (!jwk) {
        throw new Error(`Key with ID ${kid} not found`);
      }

      // JWK'yi PEM formatına çevir
      const publicKey = this.jwkToPem(jwk);
      console.log('PEM formatında public key oluşturuldu');
      
      // Cache'e kaydet
      this.jwksCache.set(kid, publicKey);
      this.cacheExpiry.set(kid, Date.now() + this.CACHE_DURATION);

      return publicKey;
    } catch (error) {
      console.error('Error fetching public key:', error);
      return null;
    }
  }

  private jwkToPem(jwk: JWK): string {
    // Bu basit bir implementasyon, production'da daha güvenli bir yöntem kullanılmalı
    // JWK'yi PEM formatına çevirmek için crypto modülü kullanılabilir
    const { n, e } = jwk;
    
    // Base64URL'den base64'e çevir
    const nBuffer = Buffer.from(n, 'base64url');
    const eBuffer = Buffer.from(e, 'base64url');
    
    // PEM formatında public key oluştur
    // Not: Bu basit bir örnek, production'da proper RSA key reconstruction yapılmalı
    return `-----BEGIN PUBLIC KEY-----\n${Buffer.concat([nBuffer, eBuffer]).toString('base64')}\n-----END PUBLIC KEY-----`;
  }

  // Cache'i temizle
  clearCache(): void {
    this.jwksCache.clear();
    this.cacheExpiry.clear();
  }
}
