import crypto from "crypto";
import { publishQueue } from "../routes/message.js";
export class oauth2Service {
    generateRandomPassword(length = 20) {
        const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+";
        let password = "";
        const randomBytes = crypto.randomBytes(length);
        for (let i = 0; i < length; i++) {
            password += characters[randomBytes[i] % characters.length];
        }
        return password;
    }
    async isUsernameTaken(username, db) {
        const row = db
            .prepare("SELECT id FROM users WHERE username = ?")
            .get(username);
        return !!row;
    }
    async generateUniqueUsername(name, lastname, db) {
        const normalizeString = (str) => {
            return str
                .normalize('NFD')
                .replace(/[\u0300-\u036f]/g, '')
                .toLowerCase()
                .replace(/[^a-z0-9]/g, '');
        };
        const stripedName = normalizeString(name);
        const stripedLastname = normalizeString(lastname);
        let base = (stripedName[0] || "x") + stripedLastname.slice(0, 7);
        let username = base;
        let counter = 1;
        while (await this.isUsernameTaken(username, db)) {
            username = `${base}${counter}`;
            counter++;
        }
        return username;
    }
    async getToken(code) {
        const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: new URLSearchParams({
                code,
                client_id: process.env.CLIENT_ID,
                client_secret: process.env.CLIENT_SECRET,
                redirect_uri: process.env.REDIRECT_URI,
                grant_type: "authorization_code",
            }),
        });
        if (!tokenRes.ok) {
            return { success: false, token: null };
        }
        const tokenData = await tokenRes.json();
        const token = tokenData.access_token;
        return { success: true, token: token };
    }
    async getUserInfo(accessToken) {
        const userInfoRes = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
            headers: {
                Authorization: `Bearer ${accessToken}`,
            },
        });
        if (!userInfoRes.ok) {
            return { success: false, userInfo: null };
        }
        const userInfo = (await userInfoRes.json());
        return { success: true, userInfo: userInfo };
    }
    async registerUser(userInfo, db) {
        const username = await this.generateUniqueUsername(userInfo.given_name, userInfo.family_name, db);
        const result = db
            .prepare("INSERT INTO users (username, password, email, method, is_verified) VALUES (?, ?, ?, ?, ?)")
            .run(username, this.generateRandomPassword(), userInfo.email, "google", 1);
        if (result.changes === 0) {
            return { success: false, error: "User couldn't registered" };
        }
        await publishQueue("user_created", {
            username: username,
            url: userInfo.picture,
        });
        return { success: true, error: null };
    }
}
