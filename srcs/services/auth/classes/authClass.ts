import db from 'better-sqlite3'
import nodemailer from 'nodemailer';
import bcrypt from "bcrypt";

export interface dbProfile {
    id: number,
    username: string, 
    email: string,
    password: string,
    is_verified: boolean,
    google_signin: boolean,
    two_fa_code: string;
	two_fa_expires: number;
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
            service: 'Gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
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
            subject:`Email verification code: ${code}`,
            html: HTML_tmp.replace('{{CODE}}', code)
        })
    }



};

export class authService {

    private twoFAService: twoFAService;

    constructor() {
        this.twoFAService = new twoFAService();
    }

    async checkUserExist(db: db.Database, username:string,  email?:string) {
        if (!email && !username) {
            return {success: false, error: 'email or username required'};
        }
        if (email) {
            const user = await db.prepare("SELECT * FROM users WHERE email = ? OR username = ?")
            .get(email, username) as dbProfile | undefined;
            return {success: true, user: user};
        }
        const user = await db.prepare("SELECT * FROM users WHERE username = ?")
        .get(username) as dbProfile | undefined;
        return {success: true, user: user};
    }

    async emailVerificationSend(email: string, db: db.Database, login:number): Promise<any> {
    
      const user = await db.prepare('SELECT two_fa_code, two_fa_expires, is_verified FROM users WHERE email=?').get(email) as { two_fa_code: string, two_fa_expires: number, is_verified: boolean };
            if (!user)
                return ({success: false, error: 'User not found' });
    
            if (user.is_verified && !login) {
                return ({success: false, error: 'User already verified'})
            }
    
            const code: string = this.twoFAService.generate2FACode();
            const hashedCode: string = await bcrypt.hash(code, 10);
            const expiresAt: number = Date.now() + 10 * 60 * 1000; // 10 min
    
            // Store code and expiry in DB for this email
            db.prepare('UPDATE users SET two_fa_code=?, two_fa_expires=?, is_verified=? WHERE email=?').run(hashedCode, expiresAt, 1, email);
    
            await this.twoFAService.send2FACode(email, code);
            return ({success: true,  error : false });
    }

    async registerUser(db: db.Database, username:string,  email:string, pass:string) {
        const result = db.prepare("INSERT INTO users (username, password, email) VALUES (?, ?, ?)")
        .run(username, pass, email);
        
        if (result.changes <= 0) {
            return {success: false, error: 'User couldn\'t registered'}
        }

        const status = await this.emailVerificationSend(email, db, 0);
        if (status.error) {
            return {success: false, error: status.error};
        }
        return {success: true};
    }
};