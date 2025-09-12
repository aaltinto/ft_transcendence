import { FastifyPluginAsync, FastifyRequest, FastifyReply } from 'fastify';
import path from 'path';
import fs from 'fs/promises';
import { createWriteStream } from 'fs';
import { pipeline } from 'stream/promises';

const chatUploadRoute: FastifyPluginAsync = async (fastify) => {
  
  // Chat file upload endpoint with 3MB limit
  fastify.post('/chat/file', async function (request: FastifyRequest, reply: FastifyReply) {
    try {
      console.log('Chat file upload request received');
      const userdata = request.headers['x-user-data'] as string;
      
      if (!userdata) {
        return reply.status(401).send({ error: 'Authentication required' });
      }
      
      const user = JSON.parse(userdata);
      const data = await request.file();

      if (!data) {
        return reply.code(400).send({ error: 'No file uploaded' });
      }

      // Check file size (3MB limit)
      const MAX_FILE_SIZE = 3 * 1024 * 1024; // 3MB in bytes
      
      // Read file into buffer manually
      const chunks: Buffer[] = [];
      let totalSize = 0;
      
      for await (const chunk of data.file) {
        totalSize += chunk.length;
        if (totalSize > MAX_FILE_SIZE) {
          return reply.status(413).send({ 
            error: 'File too large', 
            message: 'Maximum file size is 3MB',
            maxSize: '3MB'
          });
        }
        chunks.push(chunk);
      }
      
      const fileBuffer = Buffer.concat(chunks);

      // Validate file type
      const allowedTypes = [
        'image/jpeg', 'image/png', 'image/gif', 'image/webp',
        'application/pdf',
        'text/plain',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      ];

      if (data.mimetype && !allowedTypes.includes(data.mimetype)) {
        return reply.status(400).send({ 
          error: 'File type not allowed',
          allowedTypes: ['Images (JPG, PNG, GIF, WebP)', 'PDF', 'Text files', 'Word documents']
        });
      }

      // Create upload directory
      const uploadDir = path.join(process.cwd(), 'uploads', 'chat');
      await fs.mkdir(uploadDir, { recursive: true });

      // Generate unique filename
      const timestamp = Date.now();
      const sanitizedFilename = data.filename?.replace(/[^a-zA-Z0-9.-]/g, '_') || 'file';
      const extension = path.extname(sanitizedFilename);
      const baseName = path.basename(sanitizedFilename, extension);
      const filename = `chat_${timestamp}_${baseName}${extension}`;
      const filePath = path.join(uploadDir, filename);

      // Save file
      console.log('Saving chat file to:', filePath);
      await fs.writeFile(filePath, fileBuffer);
      console.log('Chat file saved successfully');

      const fileUrl = `/uploads/chat/${filename}`;
      
      // Return file info
      return reply.status(200).send({ 
        success: true,
        url: fileUrl,
        filename: data.filename,
        mimetype: data.mimetype,
        size: fileBuffer.length,
        uploadedBy: user.username,
        uploadedAt: new Date().toISOString()
      });
      
    } catch (err) {
      console.error('Chat file upload error:', err);
      return reply.status(500).send({ error: 'File upload failed' });
    }
  });

};

export default chatUploadRoute;
