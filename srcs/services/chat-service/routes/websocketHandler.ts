import { WebSocket } from 'ws';
import {
    IncomingMessage,
    PrivateMessagePayload
} from '../types/index.js';
import { ChatController } from '../classes/ChatController.js';


export async function handleWebSocketMessage(
    message: string,
    user: { id: number, username: string },
    socket: any,
    chatController: ChatController
) {
    try {
        const parsedMessage: IncomingMessage = JSON.parse(message);
        const { type, payload } = parsedMessage;

        console.log(`📨 Received WebSocket message from user ${user.id} (${user.username}):`, { type, payload });

        switch (type) {
            case 'PRIVATE_MESSAGE':
                console.log('Processing PRIVATE_MESSAGE with payload:', payload);
                chatController.handlePrivateMessage(user.id, payload as PrivateMessagePayload);
                break;
            default:
                socket.send(JSON.stringify({ type: 'ERROR', message: `Unknown command: ${type}` }));
        }
    } catch (error) {
        console.error("Failed to handle WebSocket message:", message, error);
        socket.send(JSON.stringify({ type: 'ERROR', message: 'Invalid message format' }));
    }
}
