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

  deleteJwtFamily(db: Database.Database, userId: number) {
    try {
      const result = db.prepare("DELETE from jwt_families WHERE user_id = ?").run(userId);
      if (result.changes == 0) {
        return false;
      }
      return true;
    } catch (err) {
      console.log("error while try delete jwt family:");
      console.error(err);
      return false;
    }
  }

  createJwtFamily(db: Database.Database, userId: number) {
    try {
      const family_id = `${userId}-${randomUUID()}-${Date.now()}`;
      const results = db
        .prepare(
          "INSERT INTO jwt_families (family_id, user_id, absolute_exp) VALUES (?, ?, ?)"
        )
        .run(family_id, userId, Date.now() + 1000 * 60 * 60 * 24 * 30);
      if (results.changes === 0) {
        return null;
      }
      return family_id;
    } catch (err) {
      console.log("error while try create jwt family:");
      console.error(err);
    }
  }

  updateCurrenJTI(db: Database.Database, family_id: string, jti: string) {
    try {
      db.prepare(
        "UPDATE jwt_families SET current_jti = ? WHERE family_id = ?"
      ).run(jti, family_id);
    } catch (err) {
      console.log("error while try update jti:");
      console.error(err);
    }
  }

  saveToken(
    db: Database.Database,
    family_id: string,
    jti: string,
    token: string
  ) {
    try {
      const tokenHash = this.hashTokens(token);
      db.prepare(
        "INSERT INTO refresh_tokens (jti, family_id, token_hash, issued_at, expires_at) VALUES (?, ?, ?, ?, ?)"
      ).run(
        jti,
        family_id,
        tokenHash,
        Date.now(),
        Date.now() + 1000 * 60 * 60 * 24 * 7
      );
    } catch (err) {
      console.log("error while try to save token:");
      console.error(err);
    }
  }

  getToken(db: Database.Database, jti: string) {
    try {
      const token = db
        .prepare("SELECT * FROM refresh_tokens WHERE jti = ?")
        .get(jti) as token;
      if (!token) {
        return { success: false, token: null, error: "Token couldn't find" };
      }
      return { success: true, token: token, error: null };
    } catch (err) {
      console.log("error while try get jwt token:");
      console.error(err);
    }
  }

  getFamily(db: Database.Database, family_id: string) {
    try {
      const family = db
        .prepare("SELECT * FROM jwt_families WHERE family_id = ?")
        .get(family_id) as family;
      if (!family) {
        return { success: false, family: null, error: "Family couldn't find" };
      }
      return { success: true, family: family, error: null };
    } catch (err) {
      console.log("error while try get jwt family:");
      console.error(err);
    }
  }

  getFamilyById(db: Database.Database, id: number) {
    try {
      const family = db
        .prepare("SELECT * FROM jwt_families WHERE user_id = ?")
        .get(id) as family;
      if (!family) {
        return { success: false, family: null, error: "Token couldn't find" };
      }
      return { success: true, family: family, error: null };
    } catch (err) {
      console.log("error while try get jwt family by id:");
      console.error(err);
    }
  }

  revokeFamily(db: Database.Database, family_id: string) {
    try {
      db.prepare(
        `UPDATE jwt_families
      SET status = 'revoked'
      WHERE family_id = ?`
      ).run(family_id);
    } catch (err) {
      console.log("error while try to revoke jwt family:");
      console.error(err);
    }
  }

  checkToken(db: Database.Database, jti: string, token: string) {
    const now = Date.now();
    const tokenDB = this.getToken(db, jti);
    if (!tokenDB) {
      return { success: false, error: "Cant get token" };
    }
    if (tokenDB.success && tokenDB.token !== null) {
      if (tokenDB.token.token_hash !== this.hashTokens(token)) {
        this.revokeFamily(db, tokenDB.token.family_id);
        return { success: false, error: "Tokens doesn't match" };
      }
      const family = this.getFamily(db, tokenDB.token.family_id);
      if (!family) {
        return { success: false, error: "Cant get token family" };
      }
      if (family.success && family.family !== null) {
        if (family.family.absolute_exp <= now) {
          db.prepare("DELETE FROM jwt_families where family_id = ?").run(
            family.family.family_id
          );
          return { success: false, error: "Token family expired" };
        }
        if (family.family.current_jti !== jti) {
          this.revokeFamily(db, family.family.family_id);
          return { success: false, error: "Token id doesn't match" };
        }
        if (family.family.status !== "active") {
          return { success: false, error: "Token family revoked" };
        }
        return { success: true, error: null };
      }
    }
    return { success: false, error: tokenDB.error };
  }

  removeExpiredToken(db: Database.Database) {
    try {
      db.prepare("DELETE FROM refresh_tokens WHERE expires_at <= ?").run(
        Date.now()
      );
      db.prepare("DELETE FROM jwt_families WHERE absolute_exp <= ?").run(
        Date.now()
      );
    } catch (err) {
      console.log("error while removing expired tokens:");
      console.error(err);
    }
  }
}
