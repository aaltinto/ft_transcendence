import { WebSocket } from 'ws';
import {
    IncomingMessage,
    PrivateMessagePayload,
    TypingPayload,
    MessagesReadPayload,
    GameInvitePayload,
    GameInviteResponsePayload,
    FileMessagePayload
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
            case 'FILE_MESSAGE':
                chatController.handleFileMessage(user.id, payload as FileMessagePayload);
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
                await chatController.handleGameInvite(user.id, payload as GameInvitePayload);
                break;
            case 'GAME_INVITE_RESPONSE':
                await chatController.handleGameInviteResponse(user.id, payload as GameInviteResponsePayload);
                break;
            default:
                socket.send(JSON.stringify({ type: 'ERROR', message: `Unknown command: ${type}` }));
        }
    } catch (error) {
        console.error("Failed to handle WebSocket message:", message, error);
        socket.send(JSON.stringify({ type: 'ERROR', message: 'Invalid message format' }));
    }
}
