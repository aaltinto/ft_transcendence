export interface IncomingMessage {
    type: 'PRIVATE_MESSAGE';
    payload: any;
}

export interface OutgoingMessage {
    type: 'NEW_PRIVATE_MESSAGE' | 'ERROR' | 'WELCOME' | 'NOTIFICATION';
    payload: any;
}

export interface PrivateMessagePayload {
    recipientId: number;
    content: string;
}
