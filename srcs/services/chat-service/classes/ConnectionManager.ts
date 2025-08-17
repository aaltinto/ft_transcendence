import { SocketStream } from '@fastify/websocket';

const onlineUsers = new Map<number, Set<SocketStream['socket']>>();

export class ConnectionManager {

    public addUserConnection(userId: number, connection: SocketStream['socket']): number {
        let userConnections = onlineUsers.get(userId);
        const previousConnectionCount = userConnections?.size || 0;

        if (!userConnections) {
            userConnections = new Set();
            onlineUsers.set(userId, userConnections);
        }
        userConnections.add(connection);
        console.log(`Connection added for user ${userId}. Total: ${userConnections.size}`);
        return previousConnectionCount;
    }

    public removeUserConnection(userId: number, connection: SocketStream['socket']): number {
        const userConnections = onlineUsers.get(userId);
        if (userConnections) {
            userConnections.delete(connection);
            if (userConnections.size === 0) {
                onlineUsers.delete(userId);
                console.log(`User ${userId} is now fully offline.`);
                return 0;
            }
            console.log(`Connection removed for user ${userId}. Remaining: ${userConnections.size}`);
            return userConnections.size;
        }
        return 0;
    }

    public getUserConnections(userId: number): Set<SocketStream['socket']> | undefined {
        return onlineUsers.get(userId);
    }

    public getOnlineUserIds(): number[] {
        return Array.from(onlineUsers.keys());
    }
}
