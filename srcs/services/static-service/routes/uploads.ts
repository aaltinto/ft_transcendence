import { FastifyPluginAsync, FastifyRequest, FastifyReply } from 'fastify';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs/promises';
import { publishQueue } from './message.js';
import { createWriteStream } from 'fs';
import { pipeline } from 'stream/promises';

import { downloadImageFromUrl } from './download.js';

const uploadRoute: FastifyPluginAsync = async (fastify) => {
  fastify.post('/image', async function (request: FastifyRequest, reply: FastifyReply) {
  try {
    console.log('request received');
    const userdata = request.headers['x-user-data'] as string;
    const user = JSON.parse(userdata);

    const { user_id } = request.query as { user_id: string };
    console.log('username: ', user_id);
    if (user.user_id != user_id && user.role != 'admin') {
      return reply.status(403).send({ error: 'Forbidden' });
    }
    

    const data = await request.file();

    if (!data) {
      return reply.code(400).send({ error: 'No file uploaded' });
    }

  
    const uploadDir = path.join(process.cwd(), 'uploads');
    await fs.mkdir(uploadDir, { recursive: true });

    const filename = `${Date.now()}-${data.filename}`;
    const filePath = path.join(uploadDir, filename);

    console.log('saving file to disk...');
    const writeStream = createWriteStream(filePath);
    await pipeline(data.file, writeStream);
    console.log('file saved successfully');

    const fileUrl = `/uploads/${filename}`;
    await publishQueue("update-link", { url: fileUrl, user_id });

    console.log("Img url", fileUrl);
    return reply.status(200).send({ url: fileUrl });
  } catch (err) {
    console.error('Upload error:', err);
    return reply.status(500).send({ error: 'Internal Server Error' });
  }
});

  fastify.post('/fetch-image', async function (request, reply) {

    const { url } = request.body as {url: string};

    if (!url) {
      return reply.code(400).send({ error: 'Missing URL' });
    }

    try {
      console.log('staring the download from', url);
      const imageUrl = await downloadImageFromUrl(url);
      console.log('imageURL', imageUrl);
      return { url: imageUrl };
    } catch (err) {
      request.log.error(err);
      return reply.code(500).send({ error: 'Failed to fetch image' });
    }
  });
};

export default uploadRoute;
