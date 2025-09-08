import { SocketStream } from '@fastify/websocket';
import { PongGame } from './PongGame.js';
import { JWTValidator } from '../utils/JWTValidator.js';
import { TournamentManager, TournamentSize } from './TournamentManager.js';

interface GameConnection {
  socket: SocketStream;
  gameId?: string;
  playerId?: string;
  userId?: number;
  username?: string;
  isAuthenticated: boolean;
}

export class GameManager {
  private games: Map<string, PongGame> = new Map();
  private connections: Map<string, GameConnection> = new Map();
  private waitingQueue: string[] = [];
  private jwtValidator: JWTValidator;
  private tournamentManager: TournamentManager; // NEW

  constructor() {
    this.jwtValidator = new JWTValidator();
    // Initialize tournament manager with hooks
    this.tournamentManager = new TournamentManager({
      startMatch: async (tournamentId, matchId, a, b) => {
        // Create a new PongGame and attach mapping for result reporting
        const gameId = this.createGame();
        const game = this.games.get(gameId)!;
        const p1 = game.addPlayer();
        const p2 = game.addPlayer();
        // Map involved players to this game via connection records
        const aConn = this.connections.get(a.connectionId);
        const bConn = this.connections.get(b.connectionId);
        if (aConn) { aConn.gameId = gameId; aConn.playerId = p1 ?? undefined; }
        if (bConn) { bConn.gameId = gameId; bConn.playerId = p2 ?? undefined; }
        // Inform clients they joined a game
        aConn?.socket.socket.send(JSON.stringify({ type: 'game_joined', gameId, playerId: p1 }));
        bConn?.socket.socket.send(JSON.stringify({ type: 'game_joined', gameId, playerId: p2 }));
        // Start after small delay so clients can be ready
        setTimeout(() => game.start(), 1000);
        return { gameId };
      },
      broadcastTo: (connectionIds, message) => {
        for (const id of connectionIds) {
          const c = this.connections.get(id);
          if (c && c.socket?.socket?.readyState === 1) {
            try { c.socket.socket.send(JSON.stringify(message)); } catch {}
          }
        }
      }
    });
  }

  createGame(): string {
    const gameId = this.generateGameId();
    const game = new PongGame(gameId);
    this.games.set(gameId, game);
    
    // Game state broadcast'i için callback set et
    game.setStateCallback((gameState) => {
      this.broadcastToGame(gameId, {
        type: 'game_state_update',
        gameState
      });

      // Oyun bittiğinde bağlantıları temizle ve oyun kaydını sil
      if (gameState.winner) {
        // Önce bitiş mesajı gönder
        this.broadcastToGame(gameId, {
          type: 'game_finished',
          winner: gameState.winner,
          message: 'Oyun sona erdi'
        });

        // NEW: report result to tournament manager BEFORE cleanup
        try {
          const winnerPlayerId = gameState.winner;
          let winnerConnId: string | undefined;
          for (const [cid, conn] of this.connections) {
            if (conn.gameId === gameId && conn.playerId === winnerPlayerId) {
              winnerConnId = cid;
              break;
            }
          }
          if (winnerConnId) {
            this.tournamentManager.reportMatchResultByGame(gameId, winnerConnId);
          }
        } catch (e) {
          console.error('Tournament reporting error:', e);
        }

        // Bağlantıların gameId/playerId bilgilerini temizle
        for (const [, conn] of this.connections) {
          if (conn.gameId === gameId) {
            conn.gameId = undefined;
            conn.playerId = undefined;
          }
        }

        // Oyunu sil
        this.games.delete(gameId);
        console.log(`Game ${gameId} finished and deleted`);
      }
    });
    
    return gameId;
  }

  joinGame(gameId: string): { success: boolean; error?: string; playerId?: string } {
    const game = this.games.get(gameId);
    if (!game) {
      return { success: false, error: 'Game not found' };
    }

    if (game.getPlayerCount() >= 2) {
      return { success: false, error: 'Game is full' };
    }

    const playerId = game.addPlayer();
    if (playerId) {
      return { success: true, playerId };
    }
    
    return { success: false, error: 'Could not join game' };
  }

  // Otomatik eşleştirme sistemi
  findOrCreateGame(connectionId: string): { gameId: string; playerId: string } {
    // Bekleyen oyun var mı kontrol et
    for (const [gameId, game] of this.games) {
      if (game.getPlayerCount() === 1 && !game.isGameRunning()) { // Method adını güncelle
        const playerId = game.addPlayer();
        if (playerId) {
          const connection = this.connections.get(connectionId);
          if (connection) {
            connection.gameId = gameId;
            connection.playerId = playerId;
          }
          
          // İki oyuncu da hazır olunca oyunu başlat
          setTimeout(() => {
            this.broadcastToGame(gameId, {
              type: 'game_ready',
              message: 'İki oyuncu da bağlandı! Oyun 3 saniye içinde başlayacak...'
            });
            
            setTimeout(() => {
              game.start();
            }, 3000);
          }, 1000);
          
          return { gameId, playerId };
        }
      }
    }

    // Yeni oyun oluştur
    const gameId = this.createGame();
    const game = this.games.get(gameId)!;
    const playerId = game.addPlayer()!;
    
    const connection = this.connections.get(connectionId);
    if (connection) {
      connection.gameId = gameId;
      connection.playerId = playerId;
    }
    
    this.broadcastToGame(gameId, {
      type: 'waiting_for_player',
      message: 'Rakip aranıyor...'
    });
    
    return { gameId, playerId };
  }

  // NEW: tournament message handlers
  private handleTournamentCreate(connectionId: string, size: TournamentSize) {
    const t = this.tournamentManager.createTournament(size);
    const conn = this.connections.get(connectionId);
    conn?.socket.socket.send(JSON.stringify({ type: 'tournament_created', tournamentId: t.id, size: t.size }));
  }

  private handleTournamentJoin(connectionId: string, payload: any) {
    const conn = this.connections.get(connectionId);
    if (!conn) return;
    const res = this.tournamentManager.joinTournament(payload.tournamentId, { connectionId, userId: conn.userId, username: conn.username });
    if (!res.ok) {
      conn.socket.socket.send(JSON.stringify({ type: 'tournament_join_error', error: res.error }));
      return;
    }
    // Send joined + current bracket to player
    conn.socket.socket.send(JSON.stringify({ type: 'tournament_joined', tournamentId: payload.tournamentId }));
    const state = this.tournamentManager.getPublicState(payload.tournamentId);
    if (state) {
      conn.socket.socket.send(JSON.stringify({ type: 'tournament_state_update', tournamentId: payload.tournamentId, bracket: state }));
    }
  }

  private handleTournamentFind(connectionId: string, size: TournamentSize) {
    const conn = this.connections.get(connectionId);
    if (!conn) return;
    try {
      const t = this.tournamentManager.joinAvailableOrCreate(size, { connectionId, userId: conn.userId, username: conn.username });
      // Tell requester he joined
      conn.socket.socket.send(JSON.stringify({ type: 'tournament_joined', tournamentId: t.id }));
      const state = this.tournamentManager.getPublicState(t.id);
      if (state) {
        conn.socket.socket.send(JSON.stringify({ type: 'tournament_state_update', tournamentId: t.id, bracket: state }));
      }
    } catch (e: any) {
      conn.socket.socket.send(JSON.stringify({ type: 'tournament_join_error', error: e?.message || 'Failed to find tournament' }));
    }
  }

  private handleTournamentLeave(connectionId: string, payload: any) {
    const conn = this.connections.get(connectionId);
    if (!conn) return;
    const tId = payload?.tournamentId;
    if (!tId) {
      conn.socket.socket.send(JSON.stringify({ type: 'tournament_leave_error', error: 'tournamentId required' }));
      return;
    }
    const res = this.tournamentManager.leaveTournament(tId, connectionId);
    if (!res.ok) {
      conn.socket.socket.send(JSON.stringify({ type: 'tournament_leave_error', error: res.error }));
    } else {
      conn.socket.socket.send(JSON.stringify({ type: 'tournament_left', tournamentId: tId }));
    }
  }

  getGameState(gameId: string) {
    const game = this.games.get(gameId);
    return game ? game.getGameState() : null;
  }

  private extractTokenFromReq(req: any): string | undefined {
    try {
      // Prefer query token
      const q = req?.query;
      if (q && (q.token || q.access_token)) return String(q.token || q.access_token);
      // Try cookies
      const cookieHeader: string | undefined = req?.headers?.cookie;
      if (cookieHeader) {
        const m = cookieHeader.match(/(?:^|;\s*)(authToken|accessToken|token)=([^;]+)/i);
        if (m) return decodeURIComponent(m[2]);
      }
      return undefined;
    } catch {
      return undefined;
    }
  }

  async handleConnection(connection: SocketStream, reqOrToken?: any) {
    const connectionId = this.generateConnectionId();
    this.connections.set(connectionId, { socket: connection, isAuthenticated: false });

    // Resolve token from second arg (string token or FastifyRequest)
    let token: string | undefined;
    if (typeof reqOrToken === 'string') {
      token = reqOrToken;
    } else if (reqOrToken) {
      token = this.extractTokenFromReq(reqOrToken);
    }

    if (!token) {
      try { connection.socket.send(JSON.stringify({ type: 'authentication_required', error: 'Authentication token required' })); } catch {}
      connection.socket.close();
      this.connections.delete(connectionId);
      return;
    }

    const authResult = await this.authenticateConnection(connectionId, token);
    if (!authResult.success) {
      try { connection.socket.send(JSON.stringify({ type: 'authentication_error', error: authResult.error })); } catch {}
      connection.socket.close();
      this.connections.delete(connectionId);
      return;
    }

    try {
      connection.socket.send(JSON.stringify({ type: 'connection_established', connectionId, authenticated: true }));
    } catch (error) {
      console.error('Error sending connection established message:', error);
    }

    connection.socket.on('message', (message: any) => {
      try { const data = JSON.parse(message.toString()); this.handleMessage(connectionId, data); } catch (error) { console.error('Invalid message format:', error); }
    });
    connection.socket.on('close', () => { this.handleDisconnection(connectionId); });
    connection.socket.on('error', (error: Error) => { console.error('WebSocket error for connection:', connectionId, error); this.handleDisconnection(connectionId); });
  }

  private async authenticateConnection(connectionId: string, token: string): Promise<{ success: boolean; error?: string }> {
    try {
      const validationResult: any = await this.jwtValidator.validateToken(token);
      if (!validationResult?.valid || !validationResult?.decoded) {
        return { success: false, error: validationResult?.error || 'Invalid token' };
      }
      const decoded = validationResult.decoded || {};
      // Try common claim names
      const userId = decoded.user?.id || decoded.id || decoded.sub || undefined;
      const username = decoded.user?.username || decoded.username || decoded.login || decoded.name || (decoded.email ? String(decoded.email).split('@')[0] : undefined) || `user-${connectionId.slice(0,5)}`;

      const connection = this.connections.get(connectionId);
      if (connection) {
        connection.isAuthenticated = true;
        connection.userId = typeof userId === 'string' ? parseInt(userId, 10) || undefined : userId;
        connection.username = String(username);
      }
      return { success: true };
    } catch (error) {
      console.error('Authentication error:', error);
      return { success: false, error: 'Authentication failed' };
    }
  }

  private handleMessage(connectionId: string, data: any) {
    const connection = this.connections.get(connectionId);
    
    // Sadece doğrulanmış bağlantılar mesaj gönderebilir
    if (!connection?.isAuthenticated) {
      console.warn('Unauthenticated connection attempt:', connectionId);
      return;
    }

    const { type, ...payload } = data;

    switch (type) {
      case 'find_game':
        this.handleFindGame(connectionId);
        break;
      case 'join_game':
        this.handleJoinGame(connectionId, payload.gameId);
        break;
      case 'player_input':
        this.handlePlayerInput(connectionId, payload);
        break;
      case 'start_game':
        this.handleStartGame(connectionId);
        break;
      case 'reset_game':
        this.handleResetGame(connectionId);
        break;
      case 'disconnect_player':
        this.handlePlayerDisconnect(connectionId);
        break;
      // NEW tournament routes
      case 'tournament_create':
        this.handleTournamentCreate(connectionId, (payload.size as TournamentSize) || 4);
        break;
      case 'tournament_join':
        this.handleTournamentJoin(connectionId, payload);
        break;
      case 'tournament_find':
        this.handleTournamentFind(connectionId, (payload.size as TournamentSize) || 4);
        break;
      case 'tournament_leave':
        this.handleTournamentLeave(connectionId, payload);
        break;
      default:
        console.warn('Unknown message type:', type);
    }
  }

  private handleFindGame(connectionId: string) {
    const connection = this.connections.get(connectionId);
    if (!connection) return;

    // Check if already in a game
    if (connection.gameId) {
      connection.socket.socket.send(JSON.stringify({
        type: 'already_in_game',
        message: 'Zaten bir oyundasınız. Önce mevcut oyunu bitirin.'
      }));
      return;
    }
    
    const result = this.findOrCreateGame(connectionId);
    
    if (connection) {
      connection.socket.socket.send(JSON.stringify({
        type: 'game_joined',
        gameId: result.gameId,
        playerId: result.playerId
      }));
    }
  }

  private handleJoinGame(connectionId: string, gameId: string) {
    const result = this.joinGame(gameId);
    const connection = this.connections.get(connectionId);
    
    if (connection && result.success) {
      connection.gameId = gameId;
      connection.playerId = result.playerId;
      
      connection.socket.socket.send(JSON.stringify({
        type: 'game_joined',
        gameId: gameId,
        playerId: result.playerId
      }));
    } else {
      connection?.socket.socket.send(JSON.stringify({
        type: 'join_error',
        error: result.error
      }));
    }
  }

  private handlePlayerInput(connectionId: string, payload: any) {
    const connection = this.connections.get(connectionId);
    if (!connection?.gameId || !connection?.playerId) return;

    const game = this.games.get(connection.gameId);
    if (game) {
      // Input'u hemen işle, buffer'lama
      game.handlePlayerInput(connection.playerId, payload.input);
    }
  }

  private handleStartGame(connectionId: string) {
    const connection = this.connections.get(connectionId);
    if (!connection?.gameId) return;

    const game = this.games.get(connection.gameId);
    if (game && game.getPlayerCount() === 2) {
      game.start();
    }
  }

  private handleResetGame(connectionId: string) {
    const connection = this.connections.get(connectionId);
    if (!connection?.gameId) return;

    const game = this.games.get(connection.gameId);
    if (game) {
      game.reset();
    }
  }

  private handlePlayerDisconnect(connectionId: string) {
    const connection = this.connections.get(connectionId);
    if (connection?.gameId) {
      // Oyuncuyu oyundan çıkar
      this.removePlayerFromGame(connection.gameId, connection.playerId);
      
      // Connection'ı temizle
      connection.gameId = undefined;
      connection.playerId = undefined;
    }
  }

  private removePlayerFromGame(gameId: string, playerId?: string) {
    const game = this.games.get(gameId);
    if (!game) return;
    
    // Diğer oyuncuya bildir
    this.broadcastToGame(gameId, {
      type: 'player_disconnected',
      message: 'Rakip oyundan ayrıldı'
    });
    
    // Oyunu durdur
    game.pause();
    
    // Eğer oyunda kimse kalmadıysa oyunu sil
    const activeConnections = Array.from(this.connections.values())
      .filter(conn => conn.gameId === gameId).length;
    
    if (activeConnections === 0) {
      this.games.delete(gameId);
      console.log(`Game ${gameId} deleted - no active players`);
    }
  }

  private handleDisconnection(connectionId: string) {
    const connection = this.connections.get(connectionId);
    if (connection?.gameId) {
      // Oyuncuyu oyundan çıkar
      this.removePlayerFromGame(connection.gameId, connection.playerId);
    }
    
    this.connections.delete(connectionId);
    console.log(`Connection ${connectionId} removed`);
  }

  private generateGameId(): string {
    return Math.random().toString(36).substr(2, 9);
  }

  private generateConnectionId(): string {
    return Math.random().toString(36).substr(2, 9);
  }

  broadcastToGame(gameId: string, message: any) {
    const connectionsToRemove: string[] = [];
    
    for (const [connectionId, connection] of this.connections) {
      if (connection.gameId === gameId) {
        try {
          if (connection.socket.socket.readyState === 1) { // OPEN
            connection.socket.socket.send(JSON.stringify(message));
          } else {
            connectionsToRemove.push(connectionId);
          }
        } catch (error) {
          console.error('Error broadcasting to connection:', connectionId, error);
          connectionsToRemove.push(connectionId);
        }
      }
    }
    
    // Kopuk bağlantıları temizle
    connectionsToRemove.forEach(connectionId => {
      this.connections.delete(connectionId);
    });
  }
}
