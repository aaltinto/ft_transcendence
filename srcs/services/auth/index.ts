import Fastify from 'fastify';
import db from './data/db.js';
import authPlugin from './routes/register.js';
import twoFactorAuth from './routes/2fa.js';
import { consumeQueue } from './routes/message.js';
import dotenv from 'dotenv';
import oauth2Google from './routes/googleOauth2.js';

dotenv.config();

const app = Fastify();

consumeQueue('user_delete', (msg: {username: string}) => {
    // Check if user exists, if not, create in user DB
    db.prepare("DELETE FROM users WHERE username = ?")
        .run(msg.username);

        // Log the deletion for audit purposes
        console.log(
          `User account deleted: ${msg.username}`
        );
});

app.register(authPlugin, { db });
app.register(twoFactorAuth, db);
app.register(oauth2Google, db);

app.listen( {port : 3001, host: '0.0.0.0'}, () => {
    console.log("Server running at localhost:3000");
});