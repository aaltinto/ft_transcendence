import { request } from 'undici';
import fs from 'fs';
import path from 'path';
import { pipeline } from 'stream';
import { promisify } from 'util';

const streamPipeline = promisify(pipeline);

export async function downloadImageFromUrl(imageUrl: string, filename?: string): Promise<string> {
  try {  // Add this try/catch
    console.log(`Starting download from ${imageUrl}`);
    const res = await request(imageUrl);
    console.log(`Request status: ${res.statusCode}`);

    if (res.statusCode !== 200) {
      throw new Error(`Failed to download image. Status code: ${res.statusCode}`);
    }

    const ext = path.extname(new URL(imageUrl).pathname) || '.jpg';
    const safeFilename = filename ?? `${Date.now()}${ext}`;
    
    // Fix path - use absolute path from current directory
    const uploadDir = path.join(process.cwd(), 'uploads');
    const filePath = path.join(uploadDir, safeFilename);
    
    console.log(`Saving to: ${filePath}`);
    console.log(`Directory exists: ${fs.existsSync(uploadDir)}`);
    
    // Create directory if it doesn't exist
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    await streamPipeline(res.body, fs.createWriteStream(filePath));
    console.log(`File saved successfully as ${safeFilename}`);

    return `/uploads/${safeFilename}`;
  } catch (error) {
    console.error(`Download failed: ${error}`);
    throw error;
  }
}