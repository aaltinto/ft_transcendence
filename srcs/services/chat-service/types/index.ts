export interface IncomingMessage {
    type: 'PRIVATE_MESSAGE' | 'FILE_MESSAGE' | 'TYPING_STARTED' | 'TYPING_STOPPED' | 'MESSAGES_READ' | 'GAME_INVITE' | 'GAME_INVITE_RESPONSE';
    payload: any;
}


export interface OutgoingMessage {
    type: 'NEW_PRIVATE_MESSAGE' | 'NEW_FILE_MESSAGE' | 'TYPING_STARTED' | 'TYPING_STOPPED' | 'ERROR' | 'WELCOME' | 'GAME_INVITE_RECEIVED' | 'GAME_INVITE_ACCEPTED' | 'GAME_INVITE_DECLINED' | 'GAME_INVITE_ERROR' | 'NOTIFICATION';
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
    userId: number;
}

export interface GameInvitePayload {
    recipientId: number;
    gameMode: 'classic' | 'custom'; 
}

export interface FileMessagePayload {
    recipientId: number;
    content: string; // Caption/description for the file
    fileUrl: string;
    fileName: string;
    fileSize: number;
    fileType: string;
    messageType: 'file' | 'image' | 'document';
}

export interface GameInviteResponsePayload {
    inviteId: string;
    accepted: boolean;
    senderId: number;
}
