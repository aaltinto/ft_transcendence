import { SocketStream } from '@fastify/websocket';
import { PongGame } from './PongGame.js';

export class GameManager {
  private games: Map<string, PongGame> = new Map();
  private connections: Map<string, SocketStream> = new Map();

  createGame(): string {
    const gameId = this.generateGameId();
    const game = new PongGame(gameId);
    this.games.set(gameId, game);
    return gameId;
  }

  joinGame(gameId: string): { success: boolean; error?: string } {
    const game = this.games.get(gameId);
    if (!game) {
      return { success: false, error: 'Game not found' };
    }

    if (game.getPlayerCount() >= 2) {
      return { success: false, error: 'Game is full' };
    }

    game.addPlayer();
    return { success: true };
  }

  getGameState(gameId: string) {
    const game = this.games.get(gameId);
    return game ? game.getGameState() : null;
  }

  handleConnection(connection: SocketStream) {
    const connectionId = this.generateConnectionId();
    this.connections.set(connectionId, connection);

    connection.socket.on('message', (message: Buffer) => {
      try {
        const data = JSON.parse(message.toString());
        this.handleMessage(connectionId, data);
      } catch (error) {
        console.error('Invalid message format:', error);
      }
    });

    connection.socket.on('close', () => {
      this.connections.delete(connectionId);
    });
  }

  private handleMessage(connectionId: string, data: any) {
    const { type, gameId, ...payload } = data;

    switch (type) {
      case 'join_game':
        this.handleJoinGame(connectionId, gameId);
        break;
      case 'player_input':
        this.handlePlayerInput(gameId, payload);
        break;
      case 'start_game':
        this.handleStartGame(gameId);
        break;
      default:
        console.warn('Unknown message type:', type);
    }
  }

  private handleJoinGame(connectionId: string, gameId: string) {
    const game = this.games.get(gameId);
    if (game) {
      game.addPlayerConnection(connectionId);
    }
  }

  private handlePlayerInput(gameId: string, payload: any) {
    const game = this.games.get(gameId);
    if (game) {
      game.handlePlayerInput(payload.playerId, payload.input);
    }
  }

  private handleStartGame(gameId: string) {
    const game = this.games.get(gameId);
    if (game) {
      game.start();
    }
  }

  private generateGameId(): string {
    return Math.random().toString(36).substr(2, 9);
  }

  private generateConnectionId(): string {
    return Math.random().toString(36).substr(2, 9);
  }

  broadcastToGame(gameId: string, message: any) {
    const game = this.games.get(gameId);
    if (game) {
      const connections = game.getPlayerConnections();
      connections.forEach(connectionId => {
        const connection = this.connections.get(connectionId);
        if (connection) {
          connection.socket.send(JSON.stringify(message));
        }
      });
    }
  }
}
