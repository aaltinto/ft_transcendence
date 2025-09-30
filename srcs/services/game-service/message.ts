
import * as amqplib from 'amqplib';

const RABBITMQ_URL = process.env.RABBITMQ_URL || 'amqp://localhost';

let connection: any = null;
let channel: any = null;

async function getChannel() {
  if (!channel) {
    try {
      connection = await amqplib.connect(RABBITMQ_URL);
      channel = await connection.createChannel();
      console.log('RabbitMQ connected in game-service');
    } catch (error) {
      console.error('RabbitMQ connection error in game-service:', error);
      throw error;
    }
  }
  return channel;
}

export async function publishQueue(queue: string, message: any): Promise<void> {
  try {
    const ch = await getChannel();
    await ch.assertQueue(queue, { durable: true });
    ch.sendToQueue(queue, Buffer.from(JSON.stringify(message)), { persistent: true });
    console.log(`Message published to queue ${queue}:`, message);
  } catch (error) {
    console.error(`Error publishing to queue ${queue}:`, error);
    throw error;
  }
}

export async function closeConnection(): Promise<void> {
  if (channel) {
    await channel.close();
    channel = null;
  }
  if (connection) {
    await connection.close();
    connection = null;
  }
}
