import Fastify from 'fastify';
import dotenv from 'dotenv';

dotenv.config();

const app = Fastify();

app.listen( {port : 3000, host: '0.0.0.0'}, () => {
    console.log("Server running at localhost:3000");
});