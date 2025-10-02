import { SocketStream } from '@fastify/websocket';
import { PongGame } from './PongGame.js';
import { JWTValidator } from '../utils/JWTValidator.js';
import { TournamentManager, TournamentSize } from './TournamentManager.js';

interface GameConnection {
  socket: SocketStream;
  gameId?: string;
  playerId?: string;
  userId?: string; // string olarak değiştir
  username?: string;
  isAuthenticated: boolean;
}

interface userProfile {
  id: number;
  avatar_url: string;
  username: string;
  user_id:string;
  display_name: string;
  status: string;
  matches_played: number;
  matches_won: number;
  last_active: Date;
  created_at: Date;
}

export class GameManager {
  private games: Map<string, PongGame> = new Map();
  private connections: Map<string, GameConnection> = new Map();
  private jwtValidator: JWTValidator;
  private tournamentManager: TournamentManager;
  private readonly BACKEND_URL: string;
  private currentJwtToken?: string; // Store current JWT token

  constructor() {
    // Docker container içinde API Gateway servis adını kullan
    this.BACKEND_URL = process.env.API_GATEWAY_URL || 'http://api-gateway:8443';
    this.jwtValidator = new JWTValidator();
    this.tournamentManager = new TournamentManager({
      startMatch: async (tournamentId, matchId, a, b) => {
        const gameId = this.createGame();
        const game = this.games.get(gameId)!;
        
        // Get user profiles to fetch real usernames
        const aConn = this.connections.get(a.connectionId);
        const bConn = this.connections.get(b.connectionId);
        
        let usernameA = a.username || 'Player 1';
        let usernameB = b.username || 'Player 2';
        
        // Fetch profiles if userId is available
        if (aConn?.userId) {
          console.log('Fetching profile for player A, userId:', aConn.userId);
          const profileA = await this.getProfile(aConn.userId);
          if (profileA?.user.username) {
            usernameA = profileA.user.username;
            console.log('Player A username:', usernameA);
          }
        }
        
        if (bConn?.userId) {
          console.log('Fetching profile for player B, userId:', bConn.userId);
          const profileB = await this.getProfile(bConn.userId);
          if (profileB?.user.username) {
            usernameB = profileB.user.username;
            console.log('Player B username:', usernameB);
          }
        }
        
        // Add players with correct usernames
        const p1 = game.addPlayer(usernameA);
        const p2 = game.addPlayer(usernameB);

        if (aConn) { aConn.gameId = gameId; aConn.playerId = p1 ?? undefined; }
        if (bConn) { bConn.gameId = gameId; bConn.playerId = p2 ?? undefined; }

        aConn?.socket.socket.send(JSON.stringify({ type: 'game_joined', gameId, playerId: p1 }));
        bConn?.socket.socket.send(JSON.stringify({ type: 'game_joined', gameId, playerId: p2 }));

        setTimeout(() => game.start(), 1000);
        return { gameId };
      },
      broadcastTo: (connectionIds, message) => {
        for (const id of connectionIds) {
          const c = this.connections.get(id);
          if (c && c.socket?.socket?.readyState === 1) {
            try { c.socket.socket.send(JSON.stringify(message)); } catch { }
          }
        }
      }
    });
  }

  createGame(): string {
    const gameId = this.generateGameId();
    const game = new PongGame(gameId);
    this.games.set(gameId, game);

    game.setStateCallback((gameState) => {
      this.broadcastToGame(gameId, {
        type: 'game_state_update',
        gameState
      });

      if (gameState.winner) {
        // Broadcast game finished IMMEDIATELY
        this.broadcastToGame(gameId, {
          type: 'game_finished',
          winner: gameState.winner,
          message: 'Oyun sona erdi'
        });

        // CRITICAL: Save match BEFORE any cleanup or deletion
        this.handleGameFinished(gameId, gameState).catch(err => {
          console.error('Error handling game finish:', err);
        });
      }
    });

    return gameId;
  }

  private async handleGameFinished(gameId: string, gameState: any) {
    try {
      console.log(`Handling game finish for ${gameId}`);

      // 1. SAVE MATCH FIRST (game still exists)
      await this.saveMatchResult(gameId, gameState);

      // 2. Report to tournament if applicable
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
          console.log(`Reporting tournament result for game ${gameId}, winner: ${winnerConnId}`);
          await this.tournamentManager.reportMatchResultByGame(gameId, winnerConnId);
        }
      } catch (e) {
        console.error('Tournament reporting error:', e);
      }

      // 3. Cleanup connections
      for (const [, conn] of this.connections) {
        if (conn.gameId === gameId) {
          conn.gameId = undefined;
          conn.playerId = undefined;
        }
      }

      // 4. Delete game LAST (after everything is saved)
      this.games.delete(gameId);
      console.log(`Game ${gameId} finished and deleted`);

    } catch (error) {
      console.error(`Error in handleGameFinished for ${gameId}:`, error);
      // Still cleanup even if save failed
      this.games.delete(gameId);
    }
  }

  joinGame(gameId: string, username?: string): { success: boolean; error?: string; playerId?: string } {
    const game = this.games.get(gameId);
    if (!game) {
      return { success: false, error: 'Game not found' };
    }

    if (game.getPlayerCount() >= 2) {
      return { success: false, error: 'Game is full' };
    }

    const playerId = game.addPlayer(username); // NEW: Pass username
    if (playerId) {
      return { success: true, playerId };
    }

    return { success: false, error: 'Could not join game' };
  }

  // Otomatik eşleştirme sistemi
  findOrCreateGame(connectionId: string): { gameId: string; playerId: string } {
    const connection = this.connections.get(connectionId);
    const username = connection?.username;

    // Bekleyen oyun var mı kontrol et - SADECE invite code OLMAYAN oyunları ara
    for (const [gameId, game] of this.games) {
      // NEW: Skip games with invite codes - they should only be joined via code
      if (game.getInviteCode()) {
        continue;
      }

      if (game.getPlayerCount() === 1 && !game.isGameRunning()) {
        const playerId = game.addPlayer(username);
        if (playerId) {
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
            game.start();
          }, 1000);

          return { gameId, playerId };
        }
      }
    }

    // Yeni oyun oluştur - WITHOUT invite code (normal matchmaking)
    const gameId = this.createGame();
    const game = this.games.get(gameId)!;
    const playerId = game.addPlayer(username)!;

    const newConnection = this.connections.get(connectionId);
    if (newConnection) {
      newConnection.gameId = gameId;
      newConnection.playerId = playerId;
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
      if (q && (q.token || q.access_token))
        return String(q.token || q.access_token);
      // Try cookies
      const cookieHeader: string | undefined = req?.headers?.cookie;
      if (cookieHeader) {
        const m = cookieHeader.match(/(?:^|;\s*)(authToken|accessToken|token)=([^;]+)/i);
        if (m)
          return decodeURIComponent(m[2]);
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
      try { connection.socket.send(JSON.stringify({ type: 'authentication_required', error: 'Authentication token required' })); } catch { }
      connection.socket.close();
      this.connections.delete(connectionId);
      return;
    }

    const authResult = await this.authenticateConnection(connectionId, token);
    if (!authResult.success) {
      try {
        connection.socket.send(JSON.stringify({ type: 'authentication_error', error: authResult.error }));
      } catch { }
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
      try {
        const data = JSON.parse(message.toString());
        this.handleMessage(connectionId, data);
      } catch (error) {
        console.error('Invalid message format:', error);
      }
    });
    connection.socket.on('close', () => { this.handleDisconnection(connectionId); });
    connection.socket.on('error', (error: Error) => {
      console.error('WebSocket error for connection:', connectionId, error);
      this.handleDisconnection(connectionId);
    });
  }

  private async getProfile(user_id: string) {
    try {
      const url = `${this.BACKEND_URL}/user/profile?username=${user_id}`;
      console.log('getting profile:', url);

      const headers: Record<string, string> = {
        'Content-Type': 'application/json'
      };

      if (this.currentJwtToken) {
        headers['Authorization'] = `Bearer ${this.currentJwtToken}`;
      }

      const response = await fetch(url, {
        method: 'GET',
        headers,
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Profile fetch error:', response.status, errorText);
        return null;
      }

      const data = await response.text();
      const userData = JSON.parse(data);
      console.log('Profile fetched successfully:', userData.user.username);
      return userData;

    } catch (err) {
      console.error('Error fetching profile:', err);
      return null;
    }
  }

  private async authenticateConnection(connectionId: string, token: string): Promise<{ success: boolean; error?: string }> {
    try {
      const validationResult: any = await this.jwtValidator.validateToken(token);
      if (!validationResult?.valid || !validationResult?.decoded) {
        return { success: false, error: validationResult?.error || 'Invalid token' };
      }
      
      const decoded = validationResult.decoded || {};
      // Try common claim names for userId
      const userId = decoded.user_id || decoded.user?.id || decoded.id || decoded.sub || undefined;
      
      console.log('Authenticating connection:', connectionId, 'userId from JWT:', userId);
      
      // Store token BEFORE making profile request
      this.currentJwtToken = token;
      this.tournamentManager.setJwtToken(token);
      
      // Fetch profile to get real username
      let username = `user-${connectionId.slice(0, 5)}`;
      if (userId) {
        const userData = await this.getProfile(String(userId));
        if (userData?.user.username) {
          username = userData.user.username;
          console.log('Username fetched from profile:', username);
        } else {
          console.warn('Failed to fetch username from profile, using fallback:', username);
        }
      }

      const connection = this.connections.get(connectionId);
      if (connection) {
        connection.isAuthenticated = true;
        connection.userId = String(userId);
        connection.username = String(username);
        console.log('Connection authenticated:', { connectionId, userId, username });
      }

      return { success: true };
    } catch (error) {
      console.error('Authentication error:', error);
      return { success: false, error: 'Authentication failed' };
    }
  }

  // NEW: Create private game between two specific users (for friend invites)
  createPrivateGame(player1Id: string, player2Id: string): { gameId: string; success: boolean; error?: string } {
    try {
      // Find connections for both players
      const player1Conn = this.findConnectionByUserId(player1Id);
      const player2Conn = this.findConnectionByUserId(player2Id);

      if (!player1Conn) {
        return { gameId: '', success: false, error: 'Player 1 not connected to game service' };
      }

      if (!player2Conn) {
        return { gameId: '', success: false, error: 'Player 2 not connected to game service' };
      }

      // Check if either player is already in a game
      if (player1Conn.gameId || player2Conn.gameId) {
        return { gameId: '', success: false, error: 'One or both players are already in a game' };
      }

      // Create new private game
      const gameId = this.createGame();
      const game = this.games.get(gameId)!;

      // Add both players to the game
      const p1Id = game.addPlayer(player1Conn.username);
      const p2Id = game.addPlayer(player2Conn.username);

      if (!p1Id || !p2Id) {
        this.games.delete(gameId);
        return { gameId: '', success: false, error: 'Failed to add players to game' };
      }

      // Update connection records
      player1Conn.gameId = gameId;
      player1Conn.playerId = p1Id;
      player2Conn.gameId = gameId;
      player2Conn.playerId = p2Id;

      // Notify both players
      player1Conn.socket.socket.send(JSON.stringify({
        type: 'game_joined',
        gameId,
        playerId: p1Id,
        opponent: player2Conn.username
      }));

      player2Conn.socket.socket.send(JSON.stringify({
        type: 'game_joined',
        gameId,
        playerId: p2Id,
        opponent: player1Conn.username
      }));

      // Start game after short delay
      setTimeout(() => {
        this.broadcastToGame(gameId, {
          type: 'game_ready',
          message: 'Arkadaş oyunu başlıyor! 3 saniye içinde başlayacak...'
        });

        setTimeout(() => {
          game.start();
        }, 3000);
      }, 1000);

      console.log(`Private game ${gameId} created between users ${player1Id} and ${player2Id}`);
      return { gameId, success: true };
    } catch (error) {
      console.error('Error creating private game:', error);
      return { gameId: '', success: false, error: 'Failed to create private game' };
    }
  }

  // NEW: Find connection by user ID
  private findConnectionByUserId(userId: string): GameConnection | null {
    for (const [, connection] of this.connections) {
      if (connection.userId === userId && connection.isAuthenticated) {
        return connection;
      }
    }
    return null;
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
      case 'join_game_with_code':
        this.handleJoinGameWithCode(connectionId, payload);
        break;
      // Tournament routes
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

    // Check if already in an ACTIVE game (not just any gameId)
    if (connection.gameId) {
      const game = this.games.get(connection.gameId);
      if (game && game.isGameRunning()) {
        // Only block if the game is actually running
        connection.socket.socket.send(JSON.stringify({
          type: 'already_in_game',
          message: 'Zaten bir oyundasınız. Önce mevcut oyunu bitirin.'
        }));
        return;
      } else {
        // Game doesn't exist or isn't running, clear the stale gameId
        console.log(`Clearing stale gameId ${connection.gameId} for connection ${connectionId}`);
        connection.gameId = undefined;
        connection.playerId = undefined;
      }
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
    const connection = this.connections.get(connectionId);
    const result = this.joinGame(gameId, connection?.username); // NEW: Pass username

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

  private handleDisconnection(connectionId: string) {
    const connection = this.connections.get(connectionId);

    // NEW: Check if disconnected player was in a tournament match
    let tournamentGameId: string | undefined;
    let opponentConnectionId: string | undefined;

    if (connection?.gameId) {
      const game = this.games.get(connection.gameId);
      if (game) {
        tournamentGameId = connection.gameId;

        // Find the opponent in this game
        for (const [connId, conn] of this.connections) {
          if (connId !== connectionId && conn.gameId === connection.gameId) {
            opponentConnectionId = connId;
            break;
          }
        }

        // If this was a tournament game, award victory to opponent
        if (opponentConnectionId) {
          console.log(`Player ${connectionId} disconnected from tournament game ${tournamentGameId}, awarding victory to ${opponentConnectionId}`);

          // Report tournament result immediately
          try {
            this.tournamentManager.reportMatchResultByGame(tournamentGameId, opponentConnectionId);
          } catch (e) {
            console.error('Error reporting tournament disconnect result:', e);
          }

          // Notify opponent of victory
          const opponentConn = this.connections.get(opponentConnectionId);
          if (opponentConn) {
            opponentConn.socket.socket.send(JSON.stringify({
              type: 'game_finished',
              winner: opponentConn.playerId,
              message: 'Rakip bağlantısı koptu - Kazandınız!'
            }));

            // Clear opponent's game state
            opponentConn.gameId = undefined;
            opponentConn.playerId = undefined;
          }
        }
      }

      // Remove player from game (existing logic)
      this.removePlayerFromGame(connection.gameId, connection.playerId);
    }

    // NEW: Handle tournament disconnection
    this.handleTournamentDisconnection(connectionId);

    this.connections.delete(connectionId);
    console.log(`Connection ${connectionId} removed`);
  }

  // NEW: Handle tournament-specific disconnection logic
  private handleTournamentDisconnection(connectionId: string) {
    try {
      // Get all tournaments where this player might be
      const tournaments = this.tournamentManager.getAllTournaments();

      for (const tournament of tournaments) {
        const isPlayerInTournament = tournament.players.some(p => p.connectionId === connectionId);

        if (isPlayerInTournament) {
          console.log(`Removing disconnected player ${connectionId} from tournament ${tournament.id}`);

          // Remove from tournament
          const result = this.tournamentManager.leaveTournament(tournament.id, connectionId);
          if (result.ok) {
            // Broadcast tournament update to remaining players
            const remainingConnections = tournament.players
              .filter(p => p.connectionId !== connectionId)
              .map(p => p.connectionId);

            const state = this.tournamentManager.getPublicState(tournament.id);
            if (state && remainingConnections.length > 0) {
              this.tournamentManager.broadcastTo(remainingConnections, {
                type: 'tournament_state_update',
                tournamentId: tournament.id,
                bracket: state
              });
            }
          }
        }
      }
    } catch (error) {
      console.error('Error handling tournament disconnection:', error);
    }
  }

  private removePlayerFromGame(gameId: string, playerId?: string) {
    const game = this.games.get(gameId);
    if (!game) return;

    // Find remaining players in this game
    const remainingConnections = Array.from(this.connections.values())
      .filter(conn => conn.gameId === gameId);

    // If there's exactly one remaining player, they win by forfeit
    if (remainingConnections.length === 1) {
      const winner = remainingConnections[0];
      console.log(`Awarding victory by forfeit to ${winner.playerId} in game ${gameId}`);

      // Award victory immediately
      try {
        this.tournamentManager.reportMatchResultByGame(gameId, winner.playerId!);
      } catch (e) {
        console.error('Error reporting forfeit result:', e);
      }

      // Notify winner
      winner.socket.socket.send(JSON.stringify({
        type: 'game_finished',
        winner: winner.playerId,
        message: 'Rakip oyundan ayrıldı - Kazandınız!'
      }));

      // Clear winner's game state
      winner.gameId = undefined;
      winner.playerId = undefined;
    } else {
      // Standard disconnection message
      this.broadcastToGame(gameId, {
        type: 'player_disconnected',
        message: 'Rakip oyundan ayrıldı'
      });
    }

    // Stop and cleanup game
    game.pause();

    // Delete game if no active players
    const activeConnections = Array.from(this.connections.values())
      .filter(conn => conn.gameId === gameId).length;

    if (activeConnections === 0) {
      this.games.delete(gameId);
      console.log(`Game ${gameId} deleted - no active players`);
    }
  }

  // saveMatchResult metodunu tamamen yeniden yazıyoruz
  private async saveMatchResult(gameId: string, gameState: any) {
    try {
      console.log(`Saving match result for game ${gameId}`);

      // Game state direkt parametre olarak alınıyor, artık games.get'e gerek yok
      if (!gameState || !gameState.winner) {
        console.error(`Game state or winner not available for game ${gameId}`);
        return;
      }

      // Find connections for this game to get userIds
      const gameConnections = Array.from(this.connections.values()).filter(conn => conn.gameId === gameId);
      const player1Conn = gameConnections.find(conn => conn.playerId === gameState.players[0]?.id);
      const player2Conn = gameConnections.find(conn => conn.playerId === gameState.players[1]?.id);

      const player1UserId = player1Conn?.userId || null;
      const player2UserId = player2Conn?.userId || null;

      if (!player1UserId || !player2UserId) {
        console.error(`Missing player userIds for game ${gameId}. P1: ${player1UserId}, P2: ${player2UserId}`);
        return;
      }

      // Check if this is a tournament match
      let tournamentId: string | null = null;
      let tournamentRound: number | null = null;

      for (const tournament of this.tournamentManager.getAllTournaments()) {
        const tournamentMatches = Object.values(tournament.matches);
        const match = tournamentMatches.find((m: any) => m.gameId === gameId);
        if (match) {
          tournamentId = tournament.id;
          tournamentRound = (match as any).round;
          console.log(`Game ${gameId} is tournament match. Tournament: ${tournamentId}, Round: ${tournamentRound}`);
          break;
        }
      }

      const isTournamentMatch = tournamentId !== null;
      let tournamentPointP1: number | null;
      let tournamentPointP2: number | null;

      const winnerPlayerId = gameState.winner;
      const player1Id = gameState.players[0]?.id;
      const player2Id = gameState.players[1]?.id;

      if (isTournamentMatch && tournamentRound !== null) {
        // Tournament match: points based on round
        const points = this.calculateTournamentPoints(tournamentRound);

        if (winnerPlayerId === player1Id) {
          tournamentPointP1 = points;
          tournamentPointP2 = 1; // Changed from 0 to 1 - minimum point for loser
        } else if (winnerPlayerId === player2Id) {
          tournamentPointP1 = 1; // Changed from 0 to 1 - minimum point for loser
          tournamentPointP2 = points;
        } else {
          // Fallback - no clear winner (shouldn't happen)
          tournamentPointP1 = 1;
          tournamentPointP2 = 1;
        }

        console.log(`Tournament points - P1: ${tournamentPointP1}, P2: ${tournamentPointP2}`);
      } else {
        // Normal PvP match: no tournament data - use null
        tournamentId = null;
        tournamentPointP1 = null;
        tournamentPointP2 = null;

        console.log(`PvP match - no tournament data`);
      }

      // Prepare data for backend
      const matchData: any = {
        gameId: gameId,
        player_id_1: player1UserId,
        player_id_2: player2UserId,
        score_p_1: gameState.players[0]?.score || 0,
        score_p_2: gameState.players[1]?.score || 0
      };

      // Only add tournament fields if this is a tournament match
      if (isTournamentMatch) {
        matchData.tournament_id = tournamentId;
        matchData.tournament_point_p_1 = tournamentPointP1;
        matchData.tournament_point_p_2 = tournamentPointP2;
      }

      console.log(`Match data for game ${gameId}:`, matchData);

      // Send to backend
      await this.sendMatchToBackend(matchData);

      console.log(`Match result saved successfully for game ${gameId} [${isTournamentMatch ? 'TOURNAMENT' : 'PVP'}]`);
    } catch (error) {
      console.error(`Error saving match result for game ${gameId}:`, error);
      // Don't throw - just log
    }
  }

  private async sendMatchToBackend(matchData: any) {
    try {
      const url = `${this.BACKEND_URL}/user/statistics/game/pvp`;

      const headers: Record<string, string> = {
        'Content-Type': 'application/json'
      };

      if (this.currentJwtToken) {
        headers['Authorization'] = `Bearer ${this.currentJwtToken}`;
      }

      const response = await fetch(url, {
        method: 'PUT',
        headers,
        body: JSON.stringify(matchData)
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`Failed to save match: ${response.status} ${response.statusText}`, errorText);
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      } else {
        const resultText = await response.text();
        try {
          const result = JSON.parse(resultText);
          console.log('Match successfully saved to backend:', result);
        } catch (e) {
          console.log('Match saved successfully (text response):', resultText);
        }
      }
    } catch (error) {
      console.error('Error sending match to backend:', error);
      //throw error;
    }
  }

  // Helper function to calculate tournament points based on round
  private calculateTournamentPoints(round: number): number {
    switch (round) {
      case 1: return 10; // Quarter Final or Semi Final (for 4-player)
      case 2: return 20; // Semi Final (for 8-player) or Final (for 4-player)
      case 3: return 30; // Final (for 8-player)
      default: return 1;
    }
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

  // NEW: Handle join game with invite code
  private handleJoinGameWithCode(connectionId: string, payload: any) {
    const connection = this.connections.get(connectionId);
    if (!connection?.isAuthenticated) {
      console.warn('Unauthenticated connection attempt to join with code:', connectionId);
      return;
    }

    const { code } = payload;
    if (!code) {
      console.warn('No invite code provided');
      connection.socket.socket.send(JSON.stringify({
        type: 'error',
        message: 'Invite code is required'
      }));
      return;
    }

    console.log(`User ${connection.userId} (${connection.username}) trying to join game with code: ${code}`);

    // Check if there's already a game with this code
    let existingGame: PongGame | undefined;
    for (const [gameId, game] of this.games) {
      if (game.getInviteCode() === code) {
        existingGame = game;
        console.log(`Found existing game ${gameId} with invite code ${code}`);
        break;
      }
    }

    if (existingGame) {
      const gameId = existingGame.getGameId();

      // Check if game is already full
      if (existingGame.getPlayerCount() >= 2) {
        connection.socket.socket.send(JSON.stringify({
          type: 'error',
          message: 'Game is full'
        }));
        return;
      }

      // Join existing game
      const playerId = existingGame.addPlayer(connection.username);

      if (playerId) {
        // Update connection
        connection.gameId = gameId;
        connection.playerId = playerId;

        // Get opponent info
        const players = existingGame.getPlayers();
        const opponent = players.find((p: any) => p.id !== playerId);

        // Notify player who just joined
        connection.socket.socket.send(JSON.stringify({
          type: 'game_joined',
          gameId,
          playerId,
          opponent: opponent?.username || 'Unknown'
        }));

        console.log(`User ${connection.userId} joined existing game ${gameId} with code ${code}`);

        // NEW: Notify the first player (who created the game) that opponent joined
        for (const [otherConnId, otherConn] of this.connections) {
          if (otherConn.gameId === gameId && otherConnId !== connectionId) {
            otherConn.socket.socket.send(JSON.stringify({
              type: 'opponent_joined',
              gameId,
              opponent: connection.username || 'Player 2'
            }));
            console.log(`Notified first player ${otherConnId} that opponent joined`);
            break;
          }
        }

        // NEW: Now both players are in the game - start it IMMEDIATELY (removed setTimeout delay)
        if (existingGame.getPlayerCount() === 2) {
          console.log(`Game ${gameId} now has 2 players - starting game immediately with countdown`);

          // Broadcast to both players that game is ready (removed setTimeout)
          this.broadcastToGame(gameId, {
            type: 'game_ready',
            message: 'İki oyuncu da hazır! Oyun başlıyor...'
          });

          // Start game immediately (removed setTimeout - was 2000ms)
          console.log(`Starting game ${gameId}`);
          existingGame.start();
        }
      } else {
        connection.socket.socket.send(JSON.stringify({
          type: 'error',
          message: 'Failed to join game'
        }));
      }
    } else {
      // Create new game with this code
      const gameId = this.createGame();
      const game = this.games.get(gameId)!;

      // Set invite code for the game
      game.setInviteCode(code);

      // Add player to game
      const playerId = game.addPlayer(connection.username);

      if (playerId) {
        // Update connection
        connection.gameId = gameId;
        connection.playerId = playerId;

        // Notify player
        connection.socket.socket.send(JSON.stringify({
          type: 'game_created',
          gameId,
          playerId,
          inviteCode: code,
          waitingForCode: true,
          message: 'Oyun oluşturuldu. Rakip bekleniyor...'
        }));

        console.log(`User ${connection.userId} created new game ${gameId} with code ${code}`);
      } else {
        connection.socket.socket.send(JSON.stringify({
          type: 'error',
          message: 'Failed to create game'
        }));
      }
    }
  }
}
