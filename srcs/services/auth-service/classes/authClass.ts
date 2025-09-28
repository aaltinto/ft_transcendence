import db from "better-sqlite3";
import nodemailer from "nodemailer";
import bcrypt from "bcrypt";
import { JWT } from "./jwt.js";
import { publishQueue } from "../routes/message.js";
import { randomUUID } from "crypto";

export interface dbProfile {
  id: number;
  user_id: string;
  username: string;
  email: string;
  password: string;
  is_verified: boolean;
  method: string;
  two_fa_code: string;
  two_fa_expires: number;
  role: string;
}

export interface userInfo {
  user_id: string;
  id: number;
  role: string;
}

const HTML_tmp = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Verification Code</title>
    <style>
      @media only screen and (max-width: 600px) {
        .container {
          width: 100% !important;
          padding: 20px !important;
        }
        .code {
          font-size: 24px !important;
        }
      }
    </style>
  </head>
  <body style="margin: 0; padding: 0; background-color: #f4f4f7; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;">
    <table width="100%" bgcolor="#f4f4f7" cellpadding="0" cellspacing="0" style="padding: 40px 0;">
      <tr>
        <td align="center">
          <table width="600" class="container" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; box-shadow: 0 5px 15px rgba(0,0,0,0.05); padding: 40px; max-width: 600px;">
            <tr>
              <td align="center" style="padding-bottom: 30px;">
                <h1 style="color: #333333; margin: 0; font-size: 28px;">Verify Your Email</h1>
              </td>
            </tr>
            <tr>
              <td style="color: #555555; font-size: 16px; line-height: 1.5;">
                <p>Hello,</p>
                <p>Thank you for signing up. Please use the verification code below to complete your sign-up process:</p>
              </td>
            </tr>
            <tr>
              <td align="center" style="padding: 30px 0;">
                <div class="code" style="display: inline-block; background-color: #f0f0f5; padding: 15px 30px; border-radius: 8px; font-size: 32px; letter-spacing: 4px; font-weight: bold; color: #333;">
                  {{CODE}}
                </div>
              </td>
            </tr>
            <tr>
              <td style="color: #555555; font-size: 14px; line-height: 1.5;">
                <p>This code will expire in 10 minutes. If you did not request this, please ignore this email.</p>
              </td>
            </tr>
            <tr>
              <td style="padding-top: 40px; font-size: 12px; color: #999999;" align="center">
                <p>&copy; 2025 Your Company. All rights reserved.</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
`;

class twoFAService {
  private transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      service: "Gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  }

  generate2FACode(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  async send2FACode(email: string, code: string) {
    await this.transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: `Email verification code: ${code}`,
      html: HTML_tmp.replace("{{CODE}}", code),
    });
  }

  async verify2fa(code: string, user: dbProfile, db: db.Database) {
    const isValid = await bcrypt.compare(code, user.two_fa_code);

    if (!isValid || Date.now() > user.two_fa_expires) {
      return { success: false, error: "Invalid or expired code" };
    }
    db.prepare(
      "UPDATE users SET two_fa_code=NULL, two_fa_expires=NULL WHERE email=?"
    ).run(user.email);

    return { success: true, error: null };
  }
}

export class authService {
  twoFAService: twoFAService;

  constructor() {
    this.twoFAService = new twoFAService();
  }

   checkUserExist_id(db: db.Database, id: number) {
    if (!id) {
      return { success: false, error: "id couldn't read" };
    }
    const user = ( db
      .prepare("SELECT * FROM users WHERE id = ?")
      .get(id)) as dbProfile;
    if (user) {
      return { success: true, user: user };
    }
    return { success: true, user: null, error: "User not found" };
  }

   checkUserExist_email(db: db.Database, email: string) {
    if (!email) {
      return { success: false, error: "email couldn't read" };
    }
    const user = ( db
      .prepare("SELECT * FROM users WHERE email = ?")
      .get(email)) as dbProfile;
    if (user) {
      return { success: true, user: user };
    }
    return { success: true, user: null, error: "User not found" };
  }

   checkUserExist_username(db: db.Database, username: string) {
    if (!username) {
      return { success: false, error: "username couldn't read" };
    }
    const user = ( db
      .prepare("SELECT * FROM users WHERE username = ?")
      .get(username)) as dbProfile;
    if (user) {
      return { success: true, user: user };
    }
    return { success: true, user: null, error: "User not found" };
  }

  async changePassword(db: db.Database, userId: number, password: string) {
    try {
      const hashedPassword = await bcrypt.hash(password, 10);
      const result = db.prepare(`
        UPDATE users SET password = ? WHERE id = ?
        `).run(hashedPassword, userId);
      if (result.changes == 0) {
        return {success: false, error: "Password couldn't saved"};
      }
      return {success: true, error: null};
      } catch (err) {
        console.error(err);
        return {success: false, error: "SQL error"};
      }
    }

  async emailVerificationSend(
    email: string,
    db: db.Database,
    login: number
  ) {
    const user = ( db
      .prepare(
        "SELECT two_fa_code, two_fa_expires, is_verified FROM users WHERE email=?"
      )
      .get(email)) as {
      two_fa_code: string;
      two_fa_expires: number;
      is_verified: boolean;
    };
    if (!user) return { success: false, error: "User not found" };

    if (user.is_verified && !login) {
      return { success: false, error: "User already verified" };
    }

    const code: string = this.twoFAService.generate2FACode();
    const hashedCode: string = await bcrypt.hash(code, 10);
    const expiresAt: number = Date.now() + 10 * 60 * 1000; // 10 min

    // Store code and expiry in DB for this email
    db.prepare(
      "UPDATE users SET two_fa_code=?, two_fa_expires=? WHERE email=?"
    ).run(hashedCode, expiresAt, email);

    await this.twoFAService.send2FACode(email, code);
    return { success: true, error: false };
  }

  async registerUser(
    db: db.Database,
    username: string,
    email: string,
    pass: string
  ) {
    const user_id = `${username}_${randomUUID()}`;
    const result = db
      .prepare("INSERT INTO users (username, user_id, password, email) VALUES (?, ?, ?, ?)")
      .run(username, user_id, pass, email);

    if (result.changes <= 0) {
      return { success: false, error: "User couldn't registered" };
    }

    const status = await this.emailVerificationSend(email, db, 0);
    if (status.error) {
      return { success: false, error: status.error };
    }
    return { success: true };
  }

  async saveUser(username: string, db: db.Database) {
    try {
      const row = db.prepare(`SELECT user_id FROM users WHERE username = ?`).get(username) as {user_id: string};

      if (!row.user_id) {
        return { success: false, error: "User creation failed" };
      }

      const result = db.prepare("UPDATE users SET is_verified = 1 WHERE username = ?").run(
        username
      );
      if (result.changes == 0) {
        return { success: false, error: "User creation failed" };
      }

      await publishQueue("user_created", { username: username, user_id: row.user_id });
      console.log("Message sent");
      return { success: true };
    } catch (err) {
      console.log("Error while sending messages:", err);
      return { success: false, error: "User creation failed" };
    }
  }

  login(db: db.Database, jwt: JWT, user: userInfo) {
    let family_id;
    const token_family = jwt.jwtActions.getFamilyById(db, user.user_id);
    if (!token_family) {
      return { success: false, error: "Cant get token family" };
    }
    if (!token_family.success) {
      console.log("Creating jwt family");
      family_id = jwt.jwtActions.createJwtFamily(db, user.user_id);
      if (!family_id) {
        console.log("Can't create jwt family");
        return {
          success: false,
          error: "Can't create jwt family, Can't login",
        };
      }
    } else if (token_family.family?.family_id) {
      family_id = token_family.family.family_id;
      console.log("Family id:", family_id);
    } else {
      return { success: false, error: "Can't create jwt family, Can't login" };
    }
    const accessToken = jwt.sign_jwts("access", "15m", user);
    if (!accessToken.success) {
      return { success: false, error: accessToken.error };
    }
    const jti = randomUUID();
    const refreshToken = jwt.sign_jwts("refresh", "7d", user, jti);
    if (!refreshToken.success) {
      return { success: false, error: refreshToken.error };
    }
    if (refreshToken.token) {
      jwt.jwtActions.saveToken(db, family_id, jti, refreshToken.token);
      jwt.jwtActions.updateCurrenJTI(db, family_id, jti);
    }
    return {
      success: true,
      refresh: refreshToken.token,
      access: accessToken.token,
    };
  }

  logout(db: db.Database, jwt: JWT, userId: string) {
    const result = jwt.jwtActions.deleteJwtFamily(db, userId);
    return result;
  }
}
