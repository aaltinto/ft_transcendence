export type TournamentSize = 4 | 8;

interface TournamentPlayer {
  connectionId: string;
  userId?: string; // string olarak değiştir
  username?: string;
}

interface MatchNode {
  id: string;
  round: number; // 1=QF (for 8), 2=SF, 3=Final (8); for 4: 1=SF, 2=Final
  players: (TournamentPlayer | null)[]; // [A,B]
  gameId?: string;
  winner?: TournamentPlayer | null;
  nextMatchId?: string; // winner advances to next match (fills nextMatch.players[slot])
  nextSlot?: 0 | 1;
}

interface Tournament {
  id: string;
  size: TournamentSize;
  state: 'waiting' | 'running' | 'finished';
  players: TournamentPlayer[];
  matches: Record<string, MatchNode>;
  firstRoundIds: string[];
  finalMatchId: string;
}

interface TournamentHooks {
  startMatch: (tournamentId: string, matchId: string, a: TournamentPlayer, b: TournamentPlayer) => Promise<{ gameId: string }>;
  broadcastTo: (connectionIds: string[], message: any) => void;
  // saveMatchResult KALDIRILDI - artık gerekli değil
}

export class TournamentManager {
  private tournaments: Map<string, Tournament> = new Map();
  private hooks: TournamentHooks;
  private readonly BACKEND_URL: string;
  private jwtToken?: string; // Add JWT token storage

  constructor(hooks: TournamentHooks, jwtToken?: string) {
    this.hooks = hooks;
    this.jwtToken = jwtToken;
    this.BACKEND_URL = process.env.API_GATEWAY_URL || 'http://api-gateway:8443';
    console.log(`TournamentManager using backend URL: ${this.BACKEND_URL}`);
  }

  // Method to update JWT token when needed
  setJwtToken(token: string) {
    this.jwtToken = token;
  }

  createTournament(size: TournamentSize): Tournament {
    const id = this.generateId();
    const t: Tournament = {
      id,
      size,
      state: 'waiting',
      players: [],
      ...this.buildBracket(id, size)
    };
    this.tournaments.set(id, t);
    return t;
  }

  joinTournament(tournamentId: string, player: TournamentPlayer): { ok: boolean; error?: string; tournament?: Tournament } {
    const t = this.tournaments.get(tournamentId);
    if (!t)
      return { ok: false, error: 'Tournament not found' };
    if (t.state !== 'waiting')
      return { ok: false, error: 'Tournament already started' };
    if (t.players.find(p => p.connectionId === player.connectionId))
      return { ok: true, tournament: t };
    if (t.players.length >= t.size)
      return { ok: false, error: 'Tournament is full' };
    t.players.push(player);
    if (t.players.length === t.size) {
      // seed players and start
      this.seedAndStart(t);
    }
    return { ok: true, tournament: t };
  }

  // NEW: Get all tournaments (for disconnection handling)
  getAllTournaments(): Tournament[] {
    return Array.from(this.tournaments.values());
  }

  // NEW: Enhanced leave tournament with disconnection handling
  leaveTournament(tournamentId: string, connectionId: string) {
    const t = this.tournaments.get(tournamentId);
    if (!t)
      return { ok: false, error: 'Tournament not found' };

    // If tournament is running, handle as forfeit
    if (t.state === 'running') {
      return this.handlePlayerForfeit(t, connectionId);
    }

    // If waiting, just remove player
    if (t.state === 'waiting') {
      t.players = t.players.filter(p => p.connectionId !== connectionId);
      const state = this.getPublicState(tournamentId);
      if (state) {
        this.hooks.broadcastTo(this.collectAllConnections(t), {
          type: 'tournament_state_update',
          tournamentId,
          bracket: state
        });
      }
      return { ok: true };
    }

    return { ok: false, error: 'Cannot leave tournament in current state' };
  }

  // NEW: Handle player forfeit in running tournament
  private handlePlayerForfeit(tournament: Tournament, connectionId: string): { ok: boolean; error?: string } {
    try {
      // Find if player is in any active match
      const activeMatch = Object.values(tournament.matches).find(match =>
        match.gameId &&
        match.players.some(p => p && p.connectionId === connectionId)
      );

      if (activeMatch) {
        // Find opponent
        const opponent = activeMatch.players.find(p => p && p.connectionId !== connectionId);

        if (opponent) {
          // Award victory to opponent
          activeMatch.winner = opponent;
          activeMatch.gameId = undefined; // Clear game reference

          console.log(`Player ${connectionId} forfeited, awarding victory to ${opponent.connectionId}`);

          // Advance winner to next round
          if (activeMatch.nextMatchId != null) {
            const nextMatch = tournament.matches[activeMatch.nextMatchId];
            if (nextMatch) {
              nextMatch.players[activeMatch.nextSlot ?? 0] = opponent;

              // If next match now has 2 players, start it
              if (nextMatch.players[0] && nextMatch.players[1] && !nextMatch.gameId) {
                this.startMatchInternal(tournament, nextMatch);
              }
            }
          }

          // Check if this was the final
          if (activeMatch.id === tournament.finalMatchId) {
            tournament.state = 'finished';
            const allConnIds = this.collectAllConnections(tournament);
            this.hooks.broadcastTo(allConnIds, {
              type: 'tournament_finished',
              tournamentId: tournament.id,
              winner: { connectionId: opponent.connectionId, username: opponent.username },
              bracket: this.getPublicState(tournament.id)
            });
          } else {
            // Broadcast tournament update
            this.hooks.broadcastTo(this.collectAllConnections(tournament), {
              type: 'tournament_state_update',
              tournamentId: tournament.id,
              bracket: this.getPublicState(tournament.id)
            });
          }
        }
      }

      // Remove forfeiting player from tournament
      tournament.players = tournament.players.filter(p => p.connectionId !== connectionId);

      return { ok: true };
    } catch (error) {
      console.error('Error handling player forfeit:', error);
      return { ok: false, error: 'Failed to process forfeit' };
    }
  }

  // NEW: Enhanced broadcastTo method (expose it publicly)
  broadcastTo(connectionIds: string[], message: any) {
    this.hooks.broadcastTo(connectionIds, message);
  }

  getTournament(tournamentId: string): Tournament | undefined {
    return this.tournaments.get(tournamentId);
  }

  getPublicState(tournamentId: string) {
    const t = this.tournaments.get(tournamentId);
    if (!t) return null;
    return {
      id: t.id,
      size: t.size,
      state: t.state,
      players: t.players.map(p => ({ connectionId: p.connectionId, username: p.username })),
      matches: Object.values(t.matches).map(m => ({
        id: m.id,
        round: m.round,
        players: m.players.map(p => p ? { connectionId: p.connectionId, username: p.username } : null),
        winner: m.winner ? { connectionId: m.winner.connectionId, username: m.winner.username } : null,
        nextMatchId: m.nextMatchId ?? null,
        nextSlot: typeof m.nextSlot === 'number' ? m.nextSlot : null
      })),
      finalMatchId: t.finalMatchId
    };
  }

  // Add this method to TournamentManager class
  private async saveTournamentPlayers(tournament: Tournament) {
    try {
      const players = tournament.players.slice(0, tournament.size);
      const data: any = {
        tournament_id: tournament.id
      };

      players.forEach((player, index) => {
        data[`p${index + 1}`] = player.userId || player.connectionId;
      });

      const url = `${this.BACKEND_URL}/user/statistics/game/tournament`;
      console.log('Saving tournament players to:', url, data);

      const headers: Record<string, string> = {
        'Content-Type': 'application/json'
      };

      if (this.jwtToken) {
        headers['Authorization'] = `Bearer ${this.jwtToken}`;
      }

      const response = await fetch(url, {
        method: 'POST',
        headers,
        body: JSON.stringify(data)
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`Failed to save tournament players: ${response.status}`, errorText);
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      } else {
        const result = await response.json();
        console.log(`Tournament ${tournament.id} players saved to backend:`, result);
      }
    } catch (error) {
      console.error('Error saving tournament players:', error);
      // Don't throw - log and continue
    }
  }

  // Update saveTournamentResult to NOT parse IDs as integers
  // private async saveTournamentResult(tournamentId: string, matchId: string, winnerId: string) {
  //   try {
  //     const message = {
  //       type: 'tournament_result',
  //       data: {
  //         tournament_id: tournamentId, // Keep as string
  //         match_id: matchId, // Keep as string
  //         winner_id: winnerId, // Keep as string (will be converted to int in backend if it's a number)
  //         played_at: new Date().toISOString()
  //       }
  //     };

  //     console.log(`Tournament result saved for tournament ${tournamentId}`);
  //   } catch (error) {
  //     console.error(`Error saving tournament result for tournament ${tournamentId}:`, error);
  //   }
  // }

  private async seedAndStart(t: Tournament) {
    t.state = 'running';

    // Fill first round matches sequentially
    let i = 0;
    for (const matchId of t.firstRoundIds) {
      const m = t.matches[matchId];
      m.players[0] = t.players[i++] || null;
      m.players[1] = t.players[i++] || null;
    }

    // Save tournament players to backend FIRST
    try {
      await this.saveTournamentPlayers(t);
      console.log(`Tournament ${t.id} players saved successfully`);
    } catch (error) {
      console.error(`Failed to save tournament players for ${t.id}:`, error);
      // Continue anyway - don't block tournament from starting
    }

    // Broadcast started
    this.hooks.broadcastTo(this.collectAllConnections(t), {
      type: 'tournament_started',
      tournamentId: t.id,
      bracket: this.getPublicState(t.id)
    });

    // Start all first round matches
    for (const matchId of t.firstRoundIds) {
      const m = t.matches[matchId];
      if (m.players[0] && m.players[1]) {
        await this.startMatchInternal(t, m);
      }
    }
  }

  private async saveTournamentWinner(tournamentId: string, winnerId: string) {
    try {
      const data = {
        tournament_id: tournamentId,
        winner_id: winnerId
      };

      const url = `${this.BACKEND_URL}/user/statistics/game/tournament/winner`;
      console.log('Saving tournament winner to:', url, data);

      const headers: Record<string, string> = {
        'Content-Type': 'application/json'
      };

      if (this.jwtToken) {
        headers['Authorization'] = `Bearer ${this.jwtToken}`;
      }

      const response = await fetch(url, {
        method: 'POST',
        headers,
        body: JSON.stringify(data)
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`Failed to save tournament winner: ${response.status}`, errorText);
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      } else {
        const result = await response.json();
        console.log(`Tournament ${tournamentId} winner saved to backend:`, result);
      }
    } catch (error) {
      console.error('Error saving tournament winner:', error);
      // Don't throw - log and continue
    }
  }

  // Replace the reportMatchResultByGame method with this:
  async reportMatchResultByGame(gameId: string, winnerConnectionId: string) {
    for (const t of this.getAllTournaments()) {
      const match = Object.values(t.matches).find(m => m.gameId === gameId);
      if (match) {
        const winner = match.players.find(p => p && p.connectionId === winnerConnectionId) || null;
        match.winner = winner || null;
        match.gameId = undefined;

        console.log(`Tournament match result for game ${gameId}:`, {
          tournamentId: t.id,
          matchId: match.id,
          round: match.round,
          winner: winner?.username || winner?.connectionId
        });

        // Advance winner to next round
        if (winner && match.nextMatchId != null) {
          const next = t.matches[match.nextMatchId];
          if (next) {
            next.players[match.nextSlot ?? 0] = winner;
            if (next.players[0] && next.players[1] && !next.gameId) {
              await this.startMatchInternal(t, next);
            }
          }
        }

        // If final match decided
        if (match.id === t.finalMatchId && winner) {
          t.state = 'finished';
          const allConnIds = this.collectAllConnections(t);

          // Broadcast tournament finished
          this.hooks.broadcastTo(allConnIds, {
            type: 'tournament_finished',
            tournamentId: t.id,
            winner: { connectionId: winner.connectionId, username: winner.username },
            bracket: this.getPublicState(t.id)
          });

          // Save tournament winner - USERNAME kullanıyoruz
          const winnerId = winner.userId || winner.connectionId;
          await this.saveTournamentWinner(t.id, winnerId);

          console.log(`Tournament ${t.id} finished. Winner: ${winnerId}`);
        } else {
          // Broadcast bracket update
          this.hooks.broadcastTo(this.collectAllConnections(t), {
            type: 'tournament_state_update',
            tournamentId: t.id,
            bracket: this.getPublicState(t.id)
          });
        }

        return;
      }
    }
  }

  // NEW: Made public for GameManager access
  public collectAllConnections(t: Tournament): string[] {
    return Array.from(new Set(t.players.map(p => p.connectionId)));
  }

  // NEW: Made public for GameManager access
  public async startMatchInternal(t: Tournament, m: MatchNode) {
    const a = m.players[0]!;
    const b = m.players[1]!;
    const { gameId } = await this.hooks.startMatch(t.id, m.id, a, b);
    m.gameId = gameId;
    // Notify involved players and update spectators
    this.hooks.broadcastTo([a.connectionId, b.connectionId], { type: 'tournament_match_assigned', tournamentId: t.id, matchId: m.id, gameId });
    this.hooks.broadcastTo(this.collectAllConnections(t), { type: 'tournament_state_update', tournamentId: t.id, bracket: this.getPublicState(t.id) });
  }

  private buildBracket(id: string, size: TournamentSize): { matches: Record<string, MatchNode>; firstRoundIds: string[]; finalMatchId: string } {
    const matches: Record<string, MatchNode> = {};
    let firstRoundIds: string[] = [];
    let finalMatchId = '';

    if (size === 4) {
      // SF1, SF2, Final
      const sf1: MatchNode = { id: this.nodeId(id, 'SF1'), round: 1, players: [null, null], nextMatchId: this.nodeId(id, 'F'), nextSlot: 0 };
      const sf2: MatchNode = { id: this.nodeId(id, 'SF2'), round: 1, players: [null, null], nextMatchId: this.nodeId(id, 'F'), nextSlot: 1 };
      const f: MatchNode = { id: this.nodeId(id, 'F'), round: 2, players: [null, null] };
      matches[sf1.id] = sf1; matches[sf2.id] = sf2; matches[f.id] = f;
      firstRoundIds = [sf1.id, sf2.id];
      finalMatchId = f.id;
    } else {
      // 8: QF1-4, SF1-2, F
      const qfIds = ['QF1', 'QF2', 'QF3', 'QF4'].map(tag => this.nodeId(id, tag));
      const sfIds = ['SF1', 'SF2'].map(tag => this.nodeId(id, tag));
      const fId = this.nodeId(id, 'F');
      // create nodes
      qfIds.forEach(q => matches[q] = { id: q, round: 1, players: [null, null] });
      matches[sfIds[0]] = { id: sfIds[0], round: 2, players: [null, null] };
      matches[sfIds[1]] = { id: sfIds[1], round: 2, players: [null, null] };
      matches[fId] = { id: fId, round: 3, players: [null, null] };
      // link nexts
      matches[qfIds[0]].nextMatchId = sfIds[0]; matches[qfIds[0]].nextSlot = 0;
      matches[qfIds[1]].nextMatchId = sfIds[0]; matches[qfIds[1]].nextSlot = 1;
      matches[qfIds[2]].nextMatchId = sfIds[1]; matches[qfIds[2]].nextSlot = 0;
      matches[qfIds[3]].nextMatchId = sfIds[1]; matches[qfIds[3]].nextSlot = 1;
      matches[sfIds[0]].nextMatchId = fId; matches[sfIds[0]].nextSlot = 0;
      matches[sfIds[1]].nextMatchId = fId; matches[sfIds[1]].nextSlot = 1;
      firstRoundIds = qfIds;
      finalMatchId = fId;
    }
    return { matches, firstRoundIds, finalMatchId };
  }

  private generateId(): string {
    return Math.random().toString(36).slice(2, 10);
  }

  private nodeId(tId: string, tag: string) {
    return `${tId}-${tag}`;
  }

  joinAvailableOrCreate(size: TournamentSize, player: TournamentPlayer): Tournament {
    // find waiting tournament for size
    let target: Tournament | undefined;
    for (const t of this.tournaments.values()) {
      if (t.size === size && t.state === 'waiting' && t.players.length < t.size) {
        target = t;
        break;
      }
    }
    if (!target) {
      target = this.createTournament(size);
    }
    const res = this.joinTournament(target.id, player);
    if (!res.ok || !res.tournament) {
      throw new Error(res.error || 'Failed to join tournament');
    }
    // Broadcast current bracket after join
    const state = this.getPublicState(target.id);
    if (state) {
      this.hooks.broadcastTo(this.collectAllConnections(target), { type: 'tournament_state_update', tournamentId: target.id, bracket: state });
    }
    return target;
  }

  // NEW: Get the round of a specific match in a tournament
  //   getMatchRound(tournamentId: string, matchId: string): number | null {
  //     const tournament = this.tournaments.get(tournamentId);
  //     if (!tournament) {
  //       console.error(`Tournament ${tournamentId} not found`);
  //       return null;
  //     }

  //     const match = tournament.matches[matchId];
  //     if (!match) {
  //       console.error(`Match ${matchId} not found in tournament ${tournamentId}`);
  //       return null;
  //     }

  //     return match.round;
  //   }
}
