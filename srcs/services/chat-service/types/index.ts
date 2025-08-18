export interface IncomingMessage {
    type: 'PRIVATE_MESSAGE' | 'TYPING_STARTED' | 'TYPING_STOPPED' | 'MESSAGES_READ' | 'GAME_INVITE';
    payload: any;
}


export interface OutgoingMessage {
    type: 'NEW_PRIVATE_MESSAGE' | 'TYPING_STARTED' | 'TYPING_STOPPED' | 'ERROR' | 'WELCOME' | 'GAME_INVITE_RECEIVED' | 'NOTIFICATION';
    payload: any;
}

export interface PrivateMessagePayload {
    recipientId: number;
    content: string;
}

export interface TypingPayload {
    recipientId: number;
}

export interface MessagesReadPayload {
    conversationId: number;
}

export interface GameInvitePayload {
    recipientId: number;
    gameMode: 'classic' | 'custom'; 
}
