import { generateKeyPairSync, createPublicKey } from "crypto";
import jwt from "jsonwebtoken";
import { userInfo } from "./authClass.js";
import { jwtActions } from "./jwtActions.js";

export interface tokenPayload {
  id: number;
  username: string;
  role: string;
  jti: string;
}

interface keyPair {
  privateKey: jwt.Secret;
  publicKey: string;
  keyid: string;
}

interface JWK {
  alg: string;
  use: string;
  kid: string;
  kty: string;
  n: string;
  e: string;
}

function generateKeyPairs(id: number = 1) {
  const accessKeyPair = generateKeyPairSync("rsa", {
    modulusLength: 2048,
    publicKeyEncoding: { type: "spki", format: "pem" },
    privateKeyEncoding: { type: "pkcs8", format: "pem" },
  });

  const refreshKeyPair = generateKeyPairSync("rsa", {
    modulusLength: 2048,
    publicKeyEncoding: { type: "spki", format: "pem" },
    privateKeyEncoding: { type: "pkcs8", format: "pem" },
  });

  const access: keyPair = {
    privateKey: accessKeyPair.privateKey,
    publicKey: accessKeyPair.publicKey,
    keyid: `access-key-${id}`,
  };
  const refresh: keyPair = {
    privateKey: refreshKeyPair.privateKey,
    publicKey: refreshKeyPair.publicKey,
    keyid: `refresh-key-${id}`,
  };

  return { access, refresh };
}

export class JWT {
  jwtActions: jwtActions;
  private id = 1;
  private keySet: Map<string, keyPair>;
  private oldIds: { id: number | null; date: number | null } = {
    id: null,
    date: null,
  };
  constructor() {
    this.jwtActions = new jwtActions();
    this.keySet = new Map<string, keyPair>();
    const keys = generateKeyPairs(Number(this.id));
    this.keySet.set(`access-key-${this.id}`, keys.access);
    this.keySet.set(`refresh-key-${this.id}`, keys.refresh);
  }

  sign_jwts(
    keyType: string,
    expiresIn: jwt.SignOptions["expiresIn"],
    user: userInfo,
    jti?: string
  ) {
    const keySet = this.keySet.get(`${keyType}-key-${this.id}`);
    if (!keySet) {
      return { success: false, token: null, error: "Key couldn't found" };
    }
    const payload: any = {
      id: user.id,
      username: user.username,
      role: user.role,
    };

    if (jti && keyType === 'refresh') {
      payload.jti = jti;
    }
    const token = jwt.sign(payload, keySet.privateKey as jwt.Secret, {
      algorithm: "RS256",
      expiresIn,
      issuer: process.env.ISS!,
      audience: process.env.AUD!,
      keyid: keySet.keyid,
    });
    if (!token) {
      return { success: false, token: null, error: "Key couldn't generated" };
    }
    return { success: true, token: token, error: null };
  }

  updateKeySets() {
    const oldIds = {
      id: this.id,
      date: Date.now(),
    };
    if (this.oldIds.id !== null) {
      this.keySet.delete(`refresh-key-${this.id}`);
      this.keySet.delete(`access-key-${this.id}`);
    }
    this.oldIds = oldIds;
    this.id++;
    const keys = generateKeyPairs(Number(this.id));
    this.keySet.set(`access-key-${this.id}`, keys.access);
    this.keySet.set(`refresh-key-${this.id}`, keys.refresh);
  }

  getJWK(keyType: string, keyId: number) {
    const keySet = this.keySet.get(`${keyType}-key-${keyId}`);
    if (!keySet) {
      return {
        success: false,
        JWKS: null,
        error: "Key does not match",
      };
    }
    const pubKey = createPublicKey(keySet.publicKey);
    const pubjwk = pubKey.export({ format: "jwk" });
    const JWK: JWK = {
      ...(pubjwk as { kty: string; n: string; e: string }),
      alg: "RS256",
      use: "sig",
      kid: keySet.keyid,
    };
    console.log(JWK);
    return {
      success: true,
      JWKS: JWK,
      error: null,
    };
  }

  createJWKS() {
    const keys: JWK[] = [];

    const currentAccess = this.getJWK("access", this.id);
    const currentRefresh = this.getJWK("refresh", this.id);

    if (currentAccess.success && currentAccess.JWKS) {
      keys.push(currentAccess.JWKS);
    }
    if (currentRefresh.success && currentRefresh.JWKS) {
      keys.push(currentRefresh.JWKS);
    }

    if (this.oldIds.id !== null) {
      const oldRefresh = this.getJWK("refresh", this.oldIds.id);
      const oldAccess = this.getJWK("access", this.oldIds.id);

      if (oldRefresh.success && oldRefresh.JWKS) {
        keys.push(oldRefresh.JWKS);
      }
      if (oldAccess.success && oldAccess.JWKS) {
        keys.push(oldAccess.JWKS);
      }
    }

    return { success: true, keys: keys, error: null };
  }
}
