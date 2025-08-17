import { SocketStream } from '@fastify/websocket';
import {
    IncomingMessage,
    PrivateMessagePayload,
    TypingPayload,
    MessagesReadPayload,
    GameInvitePayload
} from '../types/index.js';
import { ChatController } from '../classes/ChatController.js';


export function handleWebSocketMessage(
    message: string,
    user: { id: number, username: string },
    connection: SocketStream,
    chatController: ChatController
) {
    try {
        const parsedMessage: IncomingMessage = JSON.parse(message);
        const { type, payload } = parsedMessage;

        switch (type) {
            case 'PRIVATE_MESSAGE':
                chatController.handlePrivateMessage(user.id, payload as PrivateMessagePayload);
                break;
            case 'TYPING_STARTED':
                chatController.handleTypingEvent(user.id, payload as TypingPayload, true);
                break;
            case 'TYPING_STOPPED':
                chatController.handleTypingEvent(user.id, payload as TypingPayload, false);
                break;
            case 'MESSAGES_READ':
                chatController.handleMessagesRead(payload as MessagesReadPayload);
                break;
            case 'GAME_INVITE':
                chatController.handleGameInvite(user.id, payload as GameInvitePayload);
                break;
            default:
                connection.socket.send(JSON.stringify({ type: 'ERROR', message: `Unknown command: ${type}` }));
        }
    } catch (error) {
        console.error("Failed to handle WebSocket message:", message, error);
        connection.socket.send(JSON.stringify({ type: 'ERROR', message: 'Invalid message format' }));
    }
}
