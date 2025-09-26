import Fastify from 'fastify';
import db from './data/db.js';
import userManagement from './routes/userManagement.js';
import dotenv from 'dotenv';
import { consumeQueue } from './routes/message.js';
import friendRoutes from './routes/friends.js';
import heartbeat from './routes/onlineStat.js'
import { heartbeatActions } from './classes/heartbeat.js';
import userrStatistics from './routes/statistic.js'
dotenv.config();

const app = Fastify();


consumeQueue('update-link', async (msg: {url: string, username: string}) => {
    const result = db.prepare('UPDATE users SET avatar_url = ? WHERE username = ?')
    .run(msg.url, msg.username)

    if (result.changes > 0) {
        console.log('profile pic updated');
    } else {
        console.log('profile couldnt updated');
    }
});

consumeQueue('user_created', async (msg: {username: string, user_id: string, url?: string}) => {
    const exists = db.prepare('SELECT * FROM users WHERE username = ?').get(msg.username);
    if (!exists) {
        if (msg.url) {
            try {
                console.log('the google url', msg.url);
                const response = await fetch('http://static:3003/fetch-image', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        url: msg.url
                    })
                });

                const avatar_url = await response.json() as {url: string};
                console.log('link to avatar', avatar_url);
                db.prepare('INSERT INTO users (username, user_id, display_name, avatar_url) VALUES (?, ?, ?, ?)').run(msg.username, msg.user_id, msg.username, avatar_url.url);
            } catch (err) {
                console.log ('error on fetch', err);
                return;
            }
        } else {
            db.prepare('INSERT INTO users (username, display_name, user_id) VALUES (?, ?, ?)').run(msg.username, msg.username, msg.user_id);
        }
        console.log('User created in user service from RabbitMQ:', msg.username);
    }
    console.log('user create', msg.username);
});
app.register(userrStatistics, db);
app.register(userManagement, db);
app.register(heartbeat, db);
friendRoutes(app);

const heartbeatClass = new heartbeatActions();
setInterval(() => {
  const result = heartbeatClass.checkDeadConnections(db);
  if (!result.success) {
    console.error("Heartbeat error:", result.error);
  }
}, 60000);

app.listen( {port : 3002, host: '0.0.0.0'}, () => {
    console.log("Server running at localhost:3000");
});