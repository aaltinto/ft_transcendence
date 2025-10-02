export interface IncomingMessage {
    type: 'PRIVATE_MESSAGE';
    payload: any;
}

export interface PrivateMessagePayload {
    recipientId: number;
    content: string;
}
