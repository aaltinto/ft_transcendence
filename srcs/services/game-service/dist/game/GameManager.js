import { PongGame } from './PongGame.js';
import { JWTValidator } from '../utils/JWTValidator.js';
export class GameManager {
    constructor() {
        this.games = new Map();
        this.connections = new Map();
        this.waitingQueue = [];
        this.jwtValidator = new JWTValidator();
    }
    createGame() {
        const gameId = this.generateGameId();
        const game = new PongGame(gameId);
        this.games.set(gameId, game);
        // Game state broadcast'i için callback set et
        game.setStateCallback((gameState) => {
            this.broadcastToGame(gameId, {
                type: 'game_state_update',
                gameState
            });
        });
        return gameId;
    }
    joinGame(gameId) {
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
    findOrCreateGame(connectionId) {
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
        const game = this.games.get(gameId);
        const playerId = game.addPlayer();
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
    getGameState(gameId) {
        const game = this.games.get(gameId);
        return game ? game.getGameState() : null;
    }
    async handleConnection(connection, token) {
        const connectionId = this.generateConnectionId();
        // Başlangıçta authentication yapılmamış
        this.connections.set(connectionId, {
            socket: connection,
            isAuthenticated: false
        });
        // Token varsa doğrula
        if (token) {
            const authResult = await this.authenticateConnection(connectionId, token);
            if (!authResult.success) {
                // Authentication başarısız, bağlantıyı kapat
                connection.socket.send(JSON.stringify({
                    type: 'authentication_error',
                    error: authResult.error
                }));
                connection.socket.close();
                this.connections.delete(connectionId);
                return;
            }
        }
        else {
            // Token yoksa authentication gerekli mesajı gönder
            connection.socket.send(JSON.stringify({
                type: 'authentication_required',
                error: 'Authentication token required'
            }));
            connection.socket.close();
            this.connections.delete(connectionId);
            return;
        }
        // Bağlantı kuruldu mesajı
        try {
            connection.socket.send(JSON.stringify({
                type: 'connection_established',
                connectionId,
                authenticated: true
            }));
        }
        catch (error) {
            console.error('Error sending connection established message:', error);
        }
        connection.socket.on('message', (message) => {
            try {
                const data = JSON.parse(message.toString());
                this.handleMessage(connectionId, data);
            }
            catch (error) {
                console.error('Invalid message format:', error);
            }
        });
        connection.socket.on('close', () => {
            this.handleDisconnection(connectionId);
        });
        connection.socket.on('error', (error) => {
            console.error('WebSocket error for connection:', connectionId, error);
            this.handleDisconnection(connectionId);
        });
    }
    async authenticateConnection(connectionId, token) {
        try {
            const validationResult = await this.jwtValidator.validateToken(token);
            if (!validationResult.valid || !validationResult.decoded) {
                return { success: false, error: validationResult.error || 'Invalid token' };
            }
            const connection = this.connections.get(connectionId);
            if (connection) {
                connection.isAuthenticated = true;
                connection.userId = validationResult.decoded.id;
                connection.username = validationResult.decoded.username;
            }
            return { success: true };
        }
        catch (error) {
            console.error('Authentication error:', error);
            return { success: false, error: 'Authentication failed' };
        }
    }
    handleMessage(connectionId, data) {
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
            default:
                console.warn('Unknown message type:', type);
        }
    }
    handleFindGame(connectionId) {
        const result = this.findOrCreateGame(connectionId);
        const connection = this.connections.get(connectionId);
        if (connection) {
            connection.socket.socket.send(JSON.stringify({
                type: 'game_joined',
                gameId: result.gameId,
                playerId: result.playerId
            }));
        }
    }
    handleJoinGame(connectionId, gameId) {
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
        }
        else {
            connection?.socket.socket.send(JSON.stringify({
                type: 'join_error',
                error: result.error
            }));
        }
    }
    handlePlayerInput(connectionId, payload) {
        const connection = this.connections.get(connectionId);
        if (!connection?.gameId || !connection?.playerId)
            return;
        const game = this.games.get(connection.gameId);
        if (game) {
            // Input'u hemen işle, buffer'lama
            game.handlePlayerInput(connection.playerId, payload.input);
        }
    }
    handleStartGame(connectionId) {
        const connection = this.connections.get(connectionId);
        if (!connection?.gameId)
            return;
        const game = this.games.get(connection.gameId);
        if (game && game.getPlayerCount() === 2) {
            game.start();
        }
    }
    handleResetGame(connectionId) {
        const connection = this.connections.get(connectionId);
        if (!connection?.gameId)
            return;
        const game = this.games.get(connection.gameId);
        if (game) {
            game.reset();
        }
    }
    handleDisconnection(connectionId) {
        const connection = this.connections.get(connectionId);
        if (connection?.gameId) {
            // Oyuncuya rakibin ayrıldığını bildir
            this.broadcastToGame(connection.gameId, {
                type: 'player_disconnected',
                message: 'Rakip oyundan ayrıldı'
            });
            // Oyunu temizle
            const game = this.games.get(connection.gameId);
            if (game) {
                game.pause();
            }
        }
        this.connections.delete(connectionId);
    }
    generateGameId() {
        return Math.random().toString(36).substr(2, 9);
    }
    generateConnectionId() {
        return Math.random().toString(36).substr(2, 9);
    }
    broadcastToGame(gameId, message) {
        const connectionsToRemove = [];
        for (const [connectionId, connection] of this.connections) {
            if (connection.gameId === gameId) {
                try {
                    if (connection.socket.socket.readyState === 1) { // OPEN
                        connection.socket.socket.send(JSON.stringify(message));
                    }
                    else {
                        connectionsToRemove.push(connectionId);
                    }
                }
                catch (error) {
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
