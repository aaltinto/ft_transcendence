import jwt from "jsonwebtoken";
import { createPublicKey } from "crypto";
export const serviceEndpoints = new Map([
    ["auth", "http://auth:3001/"],
    ["user", "http://user:3002/"],
    ["static", "http://static:3003/"],
    ["game", "http://game:3004/"],
    ["chat", "http://chat:3005"],
]);
export function requiresJWT(url) {
    const parts = url.split("/");
    if (parts[1] === "auth" && url !== "/auth/refresh") {
        return false;
    }
    else if (parts[1] === "ws") {
        return false; // WebSocket bağlantıları için JWT kontrolü yapma
    }
    else {
        return true;
    }
}
export class gatewayClass {
    constructor() {
        this.JWKS = null;
    }
    async updateJWKS() {
        try {
            const url = `${serviceEndpoints.get("auth")}JWKS.json`;
            console.log(url);
            const response = await fetch(url);
            if (!response.ok) {
                console.warn(`JWKS fetch failed: ${response.status} ${response.statusText}`);
                return { success: false, error: `HTTP ${response.status}` };
            }
            const json = await response.json();
            console.log("response from JWKS.json", json);
            if (!json || !Array.isArray(json)) {
                return { success: false, error: "Invalid JWKS format" };
            }
            this.JWKS = json;
            return { success: true, error: null };
        }
        catch (err) {
            return { success: false, error: "Auth service unavailable" };
        }
    }
    async verifyJWT(token) {
        if (this.JWKS === null) {
            const response = await this.updateJWKS();
            if (!response.success) {
                return { success: false, error: response.error };
            }
        }
        try {
            const decoded = jwt.decode(token, { complete: true });
            if (!decoded || typeof decoded === "string" || !decoded.header.kid) {
                return { success: false, error: "Invalid token format" };
            }
            const jwk = this.JWKS.find((key) => key.kid === decoded.header.kid);
            if (!jwk) {
                return { success: false, error: "Invalid key ID" };
            }
            console.log("jwk:", jwk);
            const publicKey = this.jwkToPem(jwk);
            const payload = jwt.verify(token, publicKey, {
                algorithms: ["RS256"],
                clockTolerance: 60,
            });
            return { success: true, payload };
        }
        catch (err) {
            if (err instanceof jwt.TokenExpiredError) {
                return { success: false, error: "Token expired" };
            }
            else if (err instanceof jwt.JsonWebTokenError) {
                return { success: false, error: "Invalid token" };
            }
            return { success: false, error: "Token verification failed" };
        }
    }
    jwkToPem(jwk) {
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
        });
    }
    getToken(request) {
        let token;
        const authHeader = request.headers.authorization;
        if (authHeader && authHeader.startsWith("Bearer ")) {
            token = authHeader.substring(7);
            return token;
        }
        if (request.cookies?.token) {
            if (request.url !== "/auth/refresh") {
                return undefined;
            }
            token = request.cookies.token;
            return token;
        }
        return undefined;
    }
}
