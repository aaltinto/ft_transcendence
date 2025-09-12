import Fastify from 'fastify';
import fastifyMultipart from '@fastify/multipart';
import fastifyStatic from '@fastify/static';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

import uploadRoute from './routes/uploads.js';
import chatUploadRoute from './routes/chatUploads.js';

const app = Fastify();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

app.register(fastifyMultipart, {
  limits: {
    fileSize: 3 * 1024 * 1024, // 3MB limit
    files: 1 // Only one file at a time
  }
});
app.register(fastifyStatic, {
  root: path.join(__dirname, '../uploads'),
  prefix: '/uploads/',
});

app.register(uploadRoute);
app.register(chatUploadRoute);


const uploadPath = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath, { recursive: true });
}

console.log('Static files root:', path.join(__dirname, 'uploads'));
console.log('Upload path:', uploadPath);
console.log('__dirname:', __dirname);


app.listen( {port : 3003, host: '0.0.0.0'}, () => {
    console.log("Server running at localhost:3000");
});