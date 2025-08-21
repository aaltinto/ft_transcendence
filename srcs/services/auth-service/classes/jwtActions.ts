import { randomUUID } from "crypto";
import Database from "better-sqlite3";
import { createHash } from "crypto";

interface token {
  jti: string;
  family_id: string;
  token_hash: string;
  issued_at: number;
  expires_at: number;
  used_at: number;
  revoked_at: number;
}
interface family {
  family_id: string;
  user_id: string;
  current_jti: string;
  absolute_exp: number;
  status: string;
}

export class jwtActions {
  hashTokens(token: string) {
    return createHash("sha256").update(token).digest("hex");
  }

  createJwtFamily(db: Database.Database, userId: number) {
    const family_id = `${userId}-${randomUUID()}-${Date.now()}`;
    db.prepare(
      "INSERT INTO jwt_families (family_id, user_id, absolute_exp)"
    ).run(family_id, userId, Date.now() + 1000 * 60 * 60 * 24 * 30);
    return family_id;
  }

  saveToken(
    db: Database.Database,
    family_id: string,
    jti: string,
    token: string
  ) {
    const tokenHash = this.hashTokens(token);
    db.prepare(
      "INSERT INTO refresh_tokens (jti, family_id, token_hash, issued_at, expires_at)"
    ).run(
      jti,
      family_id,
      tokenHash,
      Date.now(),
      Date.now() + 1000 * 60 * 60 * 24 * 7
    );
  }

  getToken(db: Database.Database, jti: string) {
    const token = db
      .prepare("SELECT * FROM refresh_tokens WHERE jti = ?")
      .get(jti) as token;
    if (!token) {
      return { success: false, token: null, error: "Token couldn't find" };
    }
    return { success: true, token: token, error: null };
  }

  getFamily(db: Database.Database, family_id: string) {
    const token = db
      .prepare("SELECT * FROM jwt_families WHERE family_id = ?")
      .get(family_id) as family;
    if (!token) {
      return { success: false, token: null, error: "Token couldn't find" };
    }
    return { success: true, token: token, error: null };
  }

  revokeFamily(db: Database.Database, family_id: string) {
    db.prepare(
      `UPDATE jwt_families
      SET status = 'revoked'
      WHERE family_id = ?`
    ).run(family_id);
  }

  checkToken(db: Database.Database, jti: string, token: string) {
    const now = Date.now();
    const tokenDB = this.getToken(db, jti);
    if (tokenDB.success && tokenDB.token !== null) {
      if (tokenDB.token.token_hash !== this.hashTokens(token)) {
        this.revokeFamily(db, tokenDB.token.family_id);
        return { success: false, error: "Tokens doesn't match" };
      }
      const family = this.getFamily(db, tokenDB.token.family_id);
      if (family.success && family.token !== null) {
        if (family.token.absolute_exp <= now) {
          db.prepare("DELETE FROM jwt_families where family_id = ?").run(
            family.token.family_id
          );
          return { success: false, error: "Token family expired" };
        }
        if (family.token.current_jti !== jti) {
          this.revokeFamily(db, family.token.family_id);
          return { success: false, error: "Token id doesn't match" };
        }
        if (family.token.status !== "active") {
          return { success: false, error: "Token family revoked" };
        }
        return { success: true, error: null };
      }
    }
    return { success: false, error: tokenDB.error };
  }
}
