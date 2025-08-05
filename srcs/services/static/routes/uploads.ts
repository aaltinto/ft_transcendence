import { FastifyPluginAsync, FastifyRequest, FastifyReply } from 'fastify';
import path from 'path';
import fs from 'fs/promises';

import { downloadImageFromUrl } from './download.js';

const uploadRoute: FastifyPluginAsync = async (fastify) => {
  fastify.post('/upload', async function (request: FastifyRequest, reply: FastifyReply) {
    const data = await request.file();

    if (!data) {
      return reply.code(400).send({ error: 'No file uploaded' });
    }

    const uploadDir = path.join(__dirname, '../uploads');
    const filename = `${Date.now()}-${data.filename}`;
    const filePath = path.join(uploadDir, filename);

    const buffer = await data.toBuffer();
    await fs.writeFile(filePath, buffer);

    const fileUrl = `/uploads/${filename}`;
    return { url: fileUrl };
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
