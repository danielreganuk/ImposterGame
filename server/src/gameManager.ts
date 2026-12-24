import crypto from 'node:crypto';
import {
  DEFAULT_HOST_SETTINGS,
  type ActionResult,
  type CategoryInfo,
  type ClientGameState,
  type GamePhase,
  type HostSettings,
  type PublicPlayer,
  type RoundOutcome,
  type RoundSummary,
  type SessionInfo,
  type VoteRevealData,
  type VoteTally,
} from '../../shared/types.js';
import { ALL_CATEGORIES } from './data/words.js';
import { isGuessCorrect, selectWordForRound } from './wordSelector.js';

const ROOM_CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const ROOM_CODE_LENGTH = 6;
const MIN_PLAYERS = 3;
const MAX_PLAYERS = 20;
const AVATAR_COUNT = 12;
const COLOR_COUNT = 10;
const HOST_MIGRATION_GRACE_MS = 30_000;
const ROOM_IDLE_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours

export interface InternalPlayer {
  id: string;
  sessionToken: string;
  socketId: string | null;
  name: string;
  avatarId: number;
  colorIndex: number;
  connected: boolean;
  joinedAt: number;
  score: number;
  roundsWon: number;
  hasViewedCard: boolean;
  inCurrentRound: boolean;
}

export interface InternalRoom {
  code: string;
  createdAt: number;
  lastActivityAt: number;
  phase: GamePhase;
  hostId: string;
  players: Map<string, InternalPlayer>;
  settings: HostSettings;
  roundNumber: number;
  usedWordIds: Set<string>;

  // Active round state (server-authoritative, secret fields never broadcast blindly)
  category: CategoryInfo | null;
  secretWord: string | null;
  hint: string | null;
  imposterIds: Set<string>;

  // Clues
  turnOrder: string[];
  currentTurnIndex: number;
  clueRoundNumber: number;
  turnEndsAt: number | null;

  // Discussion
  discussionEndsAt: number | null;

  // Voting
  isTieBreaker: boolean;
  voteCandidates: string[];
  votes: Map<string, string>; // voterId -> targetPlayerId
  voteReveal: VoteRevealData | null;

  // Imposter guess
  caughtImposterId: string | null;
  guessEndsAt: number | null;

  // Round results
  roundSummary: RoundSummary | null;

  // Host migration timer
  hostMigrationTimer: ReturnType<typeof setTimeout> | null;
}

export interface GameManagerCallbacks {
  onRoomUpdated: (room: InternalRoom) => void;
  onPlayerKicked: (socketId: string, reason: string) => void;
  onRoomToast: (
    room: InternalRoom,
    message: string,
    tone?: 'info' | 'warning' | 'success'
  ) => void;
}

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function sanitizeName(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim().slice(0, 18);
}

export function getMaxImpostersForPlayerCount(playerCount: number): number {
  if (playerCount < 5) return 1;
  if (playerCount < 7) return 2;
  return 3;
}

export class GameManager {
  private rooms = new Map<string, InternalRoom>();
  private socketIndex = new Map<
    string,
    { roomCode: string; playerId: string }
  >();
  private callbacks: GameManagerCallbacks;
  private cleanupInterval: ReturnType<typeof setInterval> | null = null;

  constructor(callbacks: GameManagerCallbacks) {
    this.callbacks = callbacks;
  }

  startCleanupLoop(): void {
    if (this.cleanupInterval) return;
    this.cleanupInterval = setInterval(() => {
      const now = Date.now();
      for (const [code, room] of this.rooms.entries()) {
        const anyConnected = Array.from(room.players.values()).some(
          (p) => p.connected
        );
        if (!anyConnected && now - room.lastActivityAt > ROOM_IDLE_TTL_MS) {
          this.destroyRoom(code);
        }
      }
    }, 60_000);
  }

  stopCleanupLoop(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
    }
    for (const room of this.rooms.values()) {
      if (room.hostMigrationTimer) {
        clearTimeout(room.hostMigrationTimer);
        room.hostMigrationTimer = null;
      }
    }
  }

  private destroyRoom(code: string): void {
    const room = this.rooms.get(code);
    if (!room) return;
    if (room.hostMigrationTimer) {
      clearTimeout(room.hostMigrationTimer);
    }
    for (const player of room.players.values()) {
      if (player.socketId) {
        this.socketIndex.delete(player.socketId);
      }
    }
    this.rooms.delete(code);
  }

  private generateRoomCode(): string {
    for (let attempt = 0; attempt < 50; attempt++) {
      let code = '';
      for (let i = 0; i < ROOM_CODE_LENGTH; i++) {
        const idx = crypto.randomInt(0, ROOM_CODE_ALPHABET.length);
        code += ROOM_CODE_ALPHABET[idx];
      }
      if (!this.rooms.has(code)) return code;
    }
    throw new Error('Failed to generate unique room code');
  }

  getRoom(code: string): InternalRoom | undefined {
    return this.rooms.get(code.toUpperCase());
  }

  getRoomCount(): number {
    return this.rooms.size;
  }

  getSocketBinding(
    socketId: string
  ): { room: InternalRoom; player: InternalPlayer } | null {
    const ref = this.socketIndex.get(socketId);
    if (!ref) return null;
    const room = this.rooms.get(ref.roomCode);
    if (!room) {
      this.socketIndex.delete(socketId);
      return null;
    }
    const player = room.players.get(ref.playerId);
    if (!player) {
      this.socketIndex.delete(socketId);
      return null;
    }
    return { room, player };
  }

  private touch(room: InternalRoom): void {
    room.lastActivityAt = Date.now();
  }

  private emitUpdate(room: InternalRoom): void {
    this.touch(room);
    this.callbacks.onRoomUpdated(room);
  }

  private pickDistinctAvatar(
    room: InternalRoom | null,
    preferredAvatar?: number,
    preferredColor?: number
  ): { avatarId: number; colorIndex: number } {
    const usedAvatars = new Set(
      room ? Array.from(room.players.values()).map((p) => p.avatarId) : []
    );
    const usedColors = new Set(
      room ? Array.from(room.players.values()).map((p) => p.colorIndex) : []
    );

    let avatarId =
      typeof preferredAvatar === 'number' &&
      preferredAvatar >= 0 &&
      preferredAvatar < AVATAR_COUNT
        ? preferredAvatar
        : -1;
    if (avatarId === -1) {
      const free = Array.from({ length: AVATAR_COUNT }, (_, i) => i).filter(
        (i) => !usedAvatars.has(i)
      );
      avatarId =
        free.length > 0
          ? free[Math.floor(Math.random() * free.length)]
          : Math.floor(Math.random() * AVATAR_COUNT);
    }

    let colorIndex =
      typeof preferredColor === 'number' &&
      preferredColor >= 0 &&
      preferredColor < COLOR_COUNT
        ? preferredColor
        : -1;
    if (colorIndex === -1) {
      const free = Array.from({ length: COLOR_COUNT }, (_, i) => i).filter(
        (i) => !usedColors.has(i)
      );
      colorIndex =
        free.length > 0
          ? free[Math.floor(Math.random() * free.length)]
          : Math.floor(Math.random() * COLOR_COUNT);
    }

    return { avatarId, colorIndex };
  }

  createRoom(
    socketId: string,
    rawName: string,
    avatarId?: number,
    colorIndex?: number
  ): ActionResult<SessionInfo> {
    const name = sanitizeName(rawName);
    if (!name) {
      return { ok: false, error: 'Please enter a display name.' };
    }

    // Detach socket from any previous room
    this.leaveRoom(socketId);

    const code = this.generateRoomCode();
    const playerId = crypto.randomUUID();
    const sessionToken = crypto.randomUUID();
    const appearance = this.pickDistinctAvatar(null, avatarId, colorIndex);

    const host: InternalPlayer = {
      id: playerId,
      sessionToken,
      socketId,
      name,
      avatarId: appearance.avatarId,
      colorIndex: appearance.colorIndex,
      connected: true,
      joinedAt: Date.now(),
      score: 0,
      roundsWon: 0,
      hasViewedCard: false,
      inCurrentRound: false,
    };

    const room: InternalRoom = {
      code,
      createdAt: Date.now(),
      lastActivityAt: Date.now(),
      phase: 'lobby',
      hostId: playerId,
      players: new Map([[playerId, host]]),
      settings: { ...DEFAULT_HOST_SETTINGS },
      roundNumber: 0,
      usedWordIds: new Set(),
      category: null,
      secretWord: null,
      hint: null,
      imposterIds: new Set(),
      turnOrder: [],
      currentTurnIndex: 0,
      clueRoundNumber: 1,
      turnEndsAt: null,
      discussionEndsAt: null,
      isTieBreaker: false,
      voteCandidates: [],
      votes: new Map(),
      voteReveal: null,
      caughtImposterId: null,
      guessEndsAt: null,
      roundSummary: null,
      hostMigrationTimer: null,
    };

    this.rooms.set(code, room);
    this.socketIndex.set(socketId, { roomCode: code, playerId });
    this.emitUpdate(room);

    return {
      ok: true,
      data: { roomCode: code, playerId, sessionToken },
    };
  }

  joinRoom(
    socketId: string,
    rawRoomCode: string,
    rawName: string,
    avatarId?: number,
    colorIndex?: number
  ): ActionResult<SessionInfo> {
    const code = rawRoomCode.trim().toUpperCase();
    const name = sanitizeName(rawName);
    if (!code || code.length !== ROOM_CODE_LENGTH) {
      return { ok: false, error: 'Enter a valid 6-character join code.' };
    }
    if (!name) {
      return { ok: false, error: 'Please enter a display name.' };
    }

    const room = this.rooms.get(code);
    if (!room) {
      return { ok: false, error: 'Lobby not found. Check the join code!' };
    }
    if (room.players.size >= MAX_PLAYERS) {
      return {
        ok: false,
        error: `This lobby is full (max ${MAX_PLAYERS} players).`,
      };
    }

    const nameTaken = Array.from(room.players.values()).some(
      (p) => p.name.toLowerCase() === name.toLowerCase()
    );
    if (nameTaken) {
      return {
        ok: false,
        error: 'That name is already taken in this lobby. Pick another!',
      };
    }

    this.leaveRoom(socketId);

    const playerId = crypto.randomUUID();
    const sessionToken = crypto.randomUUID();
    const appearance = this.pickDistinctAvatar(room, avatarId, colorIndex);

    const player: InternalPlayer = {
      id: playerId,
      sessionToken,
      socketId,
      name,
      avatarId: appearance.avatarId,
      colorIndex: appearance.colorIndex,
      connected: true,
      joinedAt: Date.now(),
      score: 0,
      roundsWon: 0,
      hasViewedCard: false,
      inCurrentRound: false,
    };

    room.players.set(playerId, player);
    this.socketIndex.set(socketId, { roomCode: code, playerId });
    this.emitUpdate(room);

    return {
      ok: true,
      data: { roomCode: code, playerId, sessionToken },
    };
  }

  rejoinRoom(
    socketId: string,
    rawRoomCode: string,
    sessionToken: string
  ): ActionResult<SessionInfo> {
    const code = rawRoomCode.trim().toUpperCase();
    const room = this.rooms.get(code);
    if (!room) {
      return { ok: false, error: 'Lobby no longer exists.' };
    }

    const player = Array.from(room.players.values()).find(
      (p) => p.sessionToken === sessionToken
    );
    if (!player) {
      return { ok: false, error: 'Session expired or you were removed.' };
    }

    // Clear old socket binding if present
    if (player.socketId && player.socketId !== socketId) {
      this.socketIndex.delete(player.socketId);
    }

    player.socketId = socketId;
    player.connected = true;
    this.socketIndex.set(socketId, { roomCode: code, playerId: player.id });

    // If this player is the host, cancel pending migration timer
    if (room.hostId === player.id && room.hostMigrationTimer) {
      clearTimeout(room.hostMigrationTimer);
      room.hostMigrationTimer = null;
    }

    this.emitUpdate(room);

    return {
      ok: true,
      data: {
        roomCode: code,
        playerId: player.id,
        sessionToken: player.sessionToken,
      },
    };
  }

  handleDisconnect(socketId: string): void {
    const binding = this.getSocketBinding(socketId);
    if (!binding) return;
    const { room, player } = binding;

    // Only mark disconnected if this socket is still the player's active socket
    if (player.socketId !== socketId) {
      this.socketIndex.delete(socketId);
      return;
    }

    this.socketIndex.delete(socketId);
    player.socketId = null;
    player.connected = false;

    // Schedule host migration if host disconnected and others remain connected
    if (room.hostId === player.id && !room.hostMigrationTimer) {
      const hasOtherConnected = Array.from(room.players.values()).some(
        (p) => p.id !== player.id && p.connected
      );
      if (hasOtherConnected) {
        room.hostMigrationTimer = setTimeout(() => {
          room.hostMigrationTimer = null;
          const host = room.players.get(room.hostId);
          if (host && !host.connected) {
            this.migrateHostToNextConnected(room);
          }
        }, HOST_MIGRATION_GRACE_MS);
      }
    }

    this.emitUpdate(room);
  }

  leaveRoom(socketId: string): ActionResult {
    const binding = this.getSocketBinding(socketId);
    if (!binding) return { ok: true };
    const { room, player } = binding;

    this.socketIndex.delete(socketId);
    room.players.delete(player.id);

    if (room.players.size === 0) {
      this.destroyRoom(room.code);
      return { ok: true };
    }

    if (room.hostId === player.id) {
      if (room.hostMigrationTimer) {
        clearTimeout(room.hostMigrationTimer);
        room.hostMigrationTimer = null;
      }
      this.migrateHostToNextConnected(room);
    }

    this.reconcilePlayerRemoval(room, player.id);
    this.emitUpdate(room);
    return { ok: true };
  }

  private migrateHostToNextConnected(room: InternalRoom): void {
    const candidates = Array.from(room.players.values())
      .filter((p) => p.connected && p.id !== room.hostId)
      .sort((a, b) => a.joinedAt - b.joinedAt);

    const nextHost =
      candidates[0] ??
      Array.from(room.players.values()).sort(
        (a, b) => a.joinedAt - b.joinedAt
      )[0];

    if (nextHost) {
      room.hostId = nextHost.id;
      this.callbacks.onRoomToast(
        room,
        `${nextHost.name} is now the host!`,
        'info'
      );
      this.emitUpdate(room);
    }
  }

  private reconcilePlayerRemoval(room: InternalRoom, removedId: string): void {
    room.imposterIds.delete(removedId);
    room.votes.delete(removedId);
    for (const [voterId, targetId] of room.votes.entries()) {
      if (targetId === removedId) {
        room.votes.delete(voterId);
      }
    }
    room.voteCandidates = room.voteCandidates.filter((id) => id !== removedId);

    if (room.phase === 'clues') {
      const removedIdx = room.turnOrder.indexOf(removedId);
      if (removedIdx !== -1) {
        room.turnOrder.splice(removedIdx, 1);
        if (room.turnOrder.length === 0) {
          this.enterDiscussion(room);
        } else if (removedIdx < room.currentTurnIndex) {
          room.currentTurnIndex = Math.max(0, room.currentTurnIndex - 1);
        } else if (room.currentTurnIndex >= room.turnOrder.length) {
          this.enterDiscussion(room);
        } else if (removedIdx === room.currentTurnIndex) {
          this.resetClueTimer(room);
        }
      }
    } else if (room.phase === 'voting') {
      this.checkAndFinalizeVoting(room);
    } else if (
      room.phase === 'imposter_guess' &&
      room.caughtImposterId === removedId
    ) {
      this.finalizeRound(room, 'crew_wins', null, false);
    }
  }

  private requireHost(
    socketId: string
  ): { ok: true; room: InternalRoom; host: InternalPlayer } | { ok: false; error: string } {
    const binding = this.getSocketBinding(socketId);
    if (!binding) return { ok: false, error: 'Not connected to a lobby.' };
    if (binding.room.hostId !== binding.player.id) {
      return { ok: false, error: 'Only the host can do that.' };
    }
    return { ok: true, room: binding.room, host: binding.player };
  }

  updateSettings(
    socketId: string,
    patch: Partial<HostSettings>
  ): ActionResult {
    const check = this.requireHost(socketId);
    if (!check.ok) return check;
    const { room } = check;

    const next: HostSettings = { ...room.settings };

    if (typeof patch.imposterCount === 'number' && Number.isFinite(patch.imposterCount)) {
      next.imposterCount = Math.max(1, Math.min(3, Math.floor(patch.imposterCount)));
    }
    if (
      patch.contentRating === 'family' ||
      patch.contentRating === 'all' ||
      patch.contentRating === 'adult'
    ) {
      next.contentRating = patch.contentRating;
    }
    if (Array.isArray(patch.selectedCategories)) {
      const validIds = new Set(ALL_CATEGORIES.map((c) => c.id));
      next.selectedCategories = patch.selectedCategories.filter((id) =>
        validIds.has(id)
      );
    }
    if (typeof patch.totalRounds === 'number' && Number.isFinite(patch.totalRounds)) {
      next.totalRounds = Math.max(0, Math.min(20, Math.floor(patch.totalRounds)));
    }
    if (typeof patch.clueTimeLimit === 'number' && Number.isFinite(patch.clueTimeLimit)) {
      next.clueTimeLimit = Math.max(0, Math.min(180, Math.floor(patch.clueTimeLimit)));
    }
    if (
      typeof patch.discussionTimeLimit === 'number' &&
      Number.isFinite(patch.discussionTimeLimit)
    ) {
      next.discussionTimeLimit = Math.max(
        0,
        Math.min(600, Math.floor(patch.discussionTimeLimit))
      );
    }
    if (typeof patch.imposterHint === 'boolean') {
      next.imposterHint = patch.imposterHint;
    }
    if (typeof patch.competitiveScoring === 'boolean') {
      next.competitiveScoring = patch.competitiveScoring;
    }

    room.settings = next;
    this.emitUpdate(room);
    return { ok: true };
  }

  kickPlayer(socketId: string, targetPlayerId: string): ActionResult {
    const check = this.requireHost(socketId);
    if (!check.ok) return check;
    const { room, host } = check;

    if (targetPlayerId === host.id) {
      return { ok: false, error: 'You cannot remove yourself.' };
    }
    const target = room.players.get(targetPlayerId);
    if (!target) {
      return { ok: false, error: 'Player not found.' };
    }

    room.players.delete(targetPlayerId);
    if (target.socketId) {
      this.socketIndex.delete(target.socketId);
      this.callbacks.onPlayerKicked(
        target.socketId,
        'You were removed from the lobby by the host.'
      );
    }

    this.reconcilePlayerRemoval(room, targetPlayerId);
    this.callbacks.onRoomToast(room, `${target.name} was removed.`, 'warning');
    this.emitUpdate(room);
    return { ok: true };
  }

  transferHost(socketId: string, targetPlayerId: string): ActionResult {
    const check = this.requireHost(socketId);
    if (!check.ok) return check;
    const { room, host } = check;

    if (targetPlayerId === host.id) {
      return { ok: false, error: 'You are already the host.' };
    }
    const target = room.players.get(targetPlayerId);
    if (!target) {
      return { ok: false, error: 'Player not found.' };
    }
    if (!target.connected) {
      return {
        ok: false,
        error: 'Cannot transfer host to a disconnected player.',
      };
    }

    room.hostId = target.id;
    this.callbacks.onRoomToast(
      room,
      `${target.name} is now the host!`,
      'success'
    );
    this.emitUpdate(room);
    return { ok: true };
  }

  startGame(socketId: string): ActionResult {
    const check = this.requireHost(socketId);
    if (!check.ok) return check;
    const { room } = check;

    if (room.phase !== 'lobby') {
      return { ok: false, error: 'Game has already started.' };
    }

    const connectedPlayers = Array.from(room.players.values()).filter(
      (p) => p.connected
    );
    if (connectedPlayers.length < MIN_PLAYERS) {
      return {
        ok: false,
        error: `Need at least ${MIN_PLAYERS} connected players to start.`,
      };
    }

    room.roundNumber = 0;
    for (const p of room.players.values()) {
      p.score = 0;
      p.roundsWon = 0;
    }

    this.beginNewRound(room);
    this.emitUpdate(room);
    return { ok: true };
  }

  private beginNewRound(room: InternalRoom): void {
    const eligible = Array.from(room.players.values()).filter(
      (p) => p.connected
    );
    const activePlayers =
      eligible.length >= MIN_PLAYERS
        ? eligible
        : Array.from(room.players.values());

    room.roundNumber += 1;
    room.phase = 'word_reveal';

    const selected = selectWordForRound(room.settings, room.usedWordIds);
    room.category = selected.category;
    room.secretWord = selected.entry.word;
    room.hint = selected.entry.hint;

    const maxImposters = getMaxImpostersForPlayerCount(activePlayers.length);
    const imposterCount = Math.max(
      1,
      Math.min(room.settings.imposterCount, maxImposters)
    );

    const activeIds = activePlayers.map((p) => p.id);
    const activeSet = new Set(activeIds);

    for (const p of room.players.values()) {
      p.inCurrentRound = activeSet.has(p.id);
      p.hasViewedCard = false;
    }

    const shuffledForImposters = shuffle(activeIds);
    room.imposterIds = new Set(shuffledForImposters.slice(0, imposterCount));

    // Randomise player turn order at the beginning of each round
    room.turnOrder = shuffle(activeIds);
    room.currentTurnIndex = 0;
    room.clueRoundNumber = 1;
    room.turnEndsAt = null;
    room.discussionEndsAt = null;
    room.isTieBreaker = false;
    room.voteCandidates = [];
    room.votes.clear();
    room.voteReveal = null;
    room.caughtImposterId = null;
    room.guessEndsAt = null;
    room.roundSummary = null;
  }

  markCardViewed(socketId: string): ActionResult {
    const binding = this.getSocketBinding(socketId);
    if (!binding) return { ok: false, error: 'Not in a lobby.' };
    const { room, player } = binding;

    if (
      room.phase !== 'word_reveal' &&
      room.phase !== 'clues' &&
      room.phase !== 'discussion'
    ) {
      return { ok: false, error: 'Card reveal is closed.' };
    }
    if (!player.inCurrentRound) {
      return { ok: false, error: 'You are sitting out this round.' };
    }

    if (!player.hasViewedCard) {
      player.hasViewedCard = true;
      this.emitUpdate(room);
    }
    return { ok: true };
  }

  startClues(socketId: string): ActionResult {
    const check = this.requireHost(socketId);
    if (!check.ok) return check;
    const { room } = check;

    if (room.phase !== 'word_reveal') {
      return { ok: false, error: 'Not in secret word reveal phase.' };
    }

    room.phase = 'clues';
    room.currentTurnIndex = 0;
    room.clueRoundNumber = 1;
    this.resetClueTimer(room);
    this.emitUpdate(room);
    return { ok: true };
  }

  private resetClueTimer(room: InternalRoom): void {
    room.turnEndsAt =
      room.settings.clueTimeLimit > 0
        ? Date.now() + room.settings.clueTimeLimit * 1000
        : null;
  }

  private enterDiscussion(room: InternalRoom): void {
    room.phase = 'discussion';
    room.turnEndsAt = null;
    room.discussionEndsAt =
      room.settings.discussionTimeLimit > 0
        ? Date.now() + room.settings.discussionTimeLimit * 1000
        : null;
  }

  finishTurn(socketId: string): ActionResult {
    const binding = this.getSocketBinding(socketId);
    if (!binding) return { ok: false, error: 'Not in a lobby.' };
    const { room, player } = binding;

    if (room.phase !== 'clues') {
      return { ok: false, error: 'Not in clue-giving phase.' };
    }

    const activePlayerId = room.turnOrder[room.currentTurnIndex];
    if (player.id !== activePlayerId && player.id !== room.hostId) {
      return { ok: false, error: 'It is not your turn.' };
    }

    this.advanceTurn(room);
    this.emitUpdate(room);
    return { ok: true };
  }

  skipTurn(socketId: string): ActionResult {
    const check = this.requireHost(socketId);
    if (!check.ok) return check;
    const { room } = check;

    if (room.phase !== 'clues') {
      return { ok: false, error: 'Not in clue-giving phase.' };
    }

    this.advanceTurn(room);
    this.emitUpdate(room);
    return { ok: true };
  }

  private advanceTurn(room: InternalRoom): void {
    if (room.currentTurnIndex + 1 < room.turnOrder.length) {
      room.currentTurnIndex += 1;
      this.resetClueTimer(room);
    } else {
      this.enterDiscussion(room);
    }
  }

  startAnotherClueRound(socketId: string): ActionResult {
    const check = this.requireHost(socketId);
    if (!check.ok) return check;
    const { room } = check;

    if (room.phase !== 'clues' && room.phase !== 'discussion') {
      return {
        ok: false,
        error: 'Can only start another clue round during clues or discussion.',
      };
    }

    const activeIds = Array.from(room.players.values())
      .filter((p) => p.inCurrentRound)
      .map((p) => p.id);

    room.phase = 'clues';
    room.clueRoundNumber += 1;
    room.turnOrder = shuffle(activeIds);
    room.currentTurnIndex = 0;
    room.discussionEndsAt = null;
    this.resetClueTimer(room);
    this.callbacks.onRoomToast(
      room,
      `Clue Round ${room.clueRoundNumber} started!`,
      'info'
    );
    this.emitUpdate(room);
    return { ok: true };
  }

  goToDiscussion(socketId: string): ActionResult {
    const check = this.requireHost(socketId);
    if (!check.ok) return check;
    const { room } = check;

    if (room.phase !== 'clues') {
      return { ok: false, error: 'Not in clue-giving phase.' };
    }

    this.enterDiscussion(room);
    this.emitUpdate(room);
    return { ok: true };
  }

  startVoting(socketId: string): ActionResult {
    const check = this.requireHost(socketId);
    if (!check.ok) return check;
    const { room } = check;

    if (room.phase !== 'discussion' && room.phase !== 'clues') {
      return { ok: false, error: 'Cannot start voting from this phase.' };
    }

    const candidates = Array.from(room.players.values())
      .filter((p) => p.inCurrentRound)
      .map((p) => p.id);

    if (candidates.length < 2) {
      return { ok: false, error: 'Not enough players to vote.' };
    }

    room.phase = 'voting';
    room.turnEndsAt = null;
    room.discussionEndsAt = null;
    room.isTieBreaker = false;
    room.voteCandidates = candidates;
    room.votes.clear();
    room.voteReveal = null;

    this.emitUpdate(room);
    return { ok: true };
  }

  castVote(socketId: string, targetPlayerId: string): ActionResult {
    const binding = this.getSocketBinding(socketId);
    if (!binding) return { ok: false, error: 'Not in a lobby.' };
    const { room, player } = binding;

    if (room.phase !== 'voting') {
      return { ok: false, error: 'Voting is not currently open.' };
    }
    if (!player.inCurrentRound) {
      return { ok: false, error: 'Spectators cannot vote in this round.' };
    }
    if (room.votes.has(player.id)) {
      return { ok: false, error: 'You have already locked in your vote.' };
    }
    if (targetPlayerId === player.id) {
      return { ok: false, error: 'You cannot vote for yourself!' };
    }
    if (!room.voteCandidates.includes(targetPlayerId)) {
      return { ok: false, error: 'Invalid vote candidate.' };
    }

    room.votes.set(player.id, targetPlayerId);
    this.checkAndFinalizeVoting(room);
    this.emitUpdate(room);
    return { ok: true };
  }

  forceRevealVotes(socketId: string): ActionResult {
    const check = this.requireHost(socketId);
    if (!check.ok) return check;
    const { room } = check;

    if (room.phase !== 'voting') {
      return { ok: false, error: 'Voting is not open.' };
    }
    if (room.votes.size === 0) {
      return { ok: false, error: 'Wait for at least one vote before revealing.' };
    }

    this.computeVoteReveal(room);
    this.emitUpdate(room);
    return { ok: true };
  }

  private checkAndFinalizeVoting(room: InternalRoom): void {
    const eligibleVoters = Array.from(room.players.values()).filter(
      (p) => p.inCurrentRound && p.connected
    );
    if (eligibleVoters.length === 0) return;

    const allVoted = eligibleVoters.every((p) => room.votes.has(p.id));
    if (allVoted) {
      this.computeVoteReveal(room);
    }
  }

  private computeVoteReveal(room: InternalRoom): void {
    const votersByTarget = new Map<string, string[]>();
    for (const candidateId of room.voteCandidates) {
      votersByTarget.set(candidateId, []);
    }

    for (const [voterId, targetId] of room.votes.entries()) {
      const list = votersByTarget.get(targetId);
      if (list) list.push(voterId);
    }

    const tallies: VoteTally[] = Array.from(votersByTarget.entries())
      .map(([playerId, voterIds]) => ({
        playerId,
        count: voterIds.length,
        voterIds,
      }))
      .sort((a, b) => b.count - a.count);

    const maxVotes = tallies[0]?.count ?? 0;
    const topVotedIds =
      maxVotes > 0
        ? tallies.filter((t) => t.count === maxVotes).map((t) => t.playerId)
        : [];

    const isTie = topVotedIds.length !== 1;
    const eliminatedPlayerId = isTie ? null : topVotedIds[0];

    room.voteReveal = {
      tallies,
      topVotedIds,
      isTie,
      isTieBreaker: room.isTieBreaker,
      eliminatedPlayerId,
      eliminatedWasImposter: null, // Kept hidden until reveal step!
    };
    room.phase = 'vote_reveal';
  }

  proceedFromVoteReveal(socketId: string): ActionResult {
    const check = this.requireHost(socketId);
    if (!check.ok) return check;
    const { room } = check;

    if (room.phase !== 'vote_reveal' || !room.voteReveal) {
      return { ok: false, error: 'Not in vote reveal phase.' };
    }

    const { isTie, isTieBreaker, topVotedIds, eliminatedPlayerId } =
      room.voteReveal;

    // First tie -> hold a second runoff vote strictly between the tied players
    if (isTie && !isTieBreaker && topVotedIds.length >= 2) {
      room.phase = 'voting';
      room.isTieBreaker = true;
      room.voteCandidates = [...topVotedIds];
      room.votes.clear();
      room.voteReveal = null;
      this.callbacks.onRoomToast(
        room,
        'Tie-breaker vote between the tied suspects!',
        'warning'
      );
      this.emitUpdate(room);
      return { ok: true };
    }

    // Second vote also tied -> group failed to identify Imposter -> Imposter wins!
    if (isTie || !eliminatedPlayerId) {
      this.finalizeRound(room, 'imposter_survived_tie', null, false);
      this.emitUpdate(room);
      return { ok: true };
    }

    const wasImposter = room.imposterIds.has(eliminatedPlayerId);
    room.voteReveal = {
      ...room.voteReveal,
      eliminatedWasImposter: wasImposter,
    };

    if (wasImposter) {
      // Group caught the Imposter -> give the Imposter one final guess!
      room.phase = 'imposter_guess';
      room.caughtImposterId = eliminatedPlayerId;
      room.guessEndsAt = Date.now() + 45_000;
      this.emitUpdate(room);
      return { ok: true };
    }

    // Group voted out an innocent player -> Imposter avoids detection and wins!
    this.finalizeRound(room, 'imposter_avoided', null, false);
    this.emitUpdate(room);
    return { ok: true };
  }

  submitImposterGuess(socketId: string, rawGuess: string): ActionResult {
    const binding = this.getSocketBinding(socketId);
    if (!binding) return { ok: false, error: 'Not in a lobby.' };
    const { room, player } = binding;

    if (room.phase !== 'imposter_guess') {
      return { ok: false, error: 'Not waiting for an Imposter guess.' };
    }
    if (
      player.id !== room.caughtImposterId &&
      !room.imposterIds.has(player.id)
    ) {
      return { ok: false, error: 'Only the caught Imposter can guess.' };
    }

    const guess = rawGuess.trim().slice(0, 60);
    if (!guess) {
      return { ok: false, error: 'Type your guess for the secret word.' };
    }

    const correct = isGuessCorrect(guess, room.secretWord ?? '');
    const outcome: RoundOutcome = correct
      ? 'imposter_guessed_word'
      : 'crew_wins';

    this.finalizeRound(room, outcome, guess, correct);
    this.emitUpdate(room);
    return { ok: true };
  }

  skipImposterGuess(socketId: string): ActionResult {
    const binding = this.getSocketBinding(socketId);
    if (!binding) return { ok: false, error: 'Not in a lobby.' };
    const { room, player } = binding;

    if (room.phase !== 'imposter_guess') {
      return { ok: false, error: 'Not in Imposter guess phase.' };
    }
    if (
      player.id !== room.caughtImposterId &&
      player.id !== room.hostId &&
      !room.imposterIds.has(player.id)
    ) {
      return {
        ok: false,
        error: 'Only the Imposter or host can skip the guess.',
      };
    }

    this.finalizeRound(room, 'crew_wins', null, false);
    this.emitUpdate(room);
    return { ok: true };
  }

  private finalizeRound(
    room: InternalRoom,
    outcome: RoundOutcome,
    imposterGuess: string | null,
    imposterGuessCorrect: boolean
  ): void {
    const pointsAwarded: Record<string, number> = {};
    const activePlayers = Array.from(room.players.values()).filter(
      (p) => p.inCurrentRound
    );

    if (outcome === 'crew_wins') {
      for (const p of activePlayers) {
        if (!room.imposterIds.has(p.id)) {
          p.roundsWon += 1;
          if (room.settings.competitiveScoring) {
            const votedForImposter =
              room.votes.get(p.id) !== undefined &&
              room.imposterIds.has(room.votes.get(p.id)!);
            const pts = votedForImposter ? 2 : 1;
            p.score += pts;
            pointsAwarded[p.id] = pts;
          }
        }
      }
    } else {
      const imposterPts = outcome === 'imposter_guessed_word' ? 2 : 3;
      for (const p of activePlayers) {
        if (room.imposterIds.has(p.id)) {
          p.roundsWon += 1;
          if (room.settings.competitiveScoring) {
            p.score += imposterPts;
            pointsAwarded[p.id] = imposterPts;
          }
        }
      }
    }

    room.phase = 'round_results';
    room.guessEndsAt = null;
    room.roundSummary = {
      roundNumber: room.roundNumber,
      category: room.category!,
      secretWord: room.secretWord!,
      hint: room.hint!,
      imposterIds: Array.from(room.imposterIds),
      eliminatedPlayerId: room.voteReveal?.eliminatedPlayerId ?? null,
      imposterGuess,
      imposterGuessCorrect,
      outcome,
      pointsAwarded,
    };
  }

  nextRound(socketId: string): ActionResult {
    const check = this.requireHost(socketId);
    if (!check.ok) return check;
    const { room } = check;

    if (room.phase !== 'round_results') {
      return { ok: false, error: 'Finish the current round first.' };
    }
    const connectedCount = Array.from(room.players.values()).filter(
      (p) => p.connected
    ).length;
    if (connectedCount < MIN_PLAYERS) {
      return {
        ok: false,
        error: `Need at least ${MIN_PLAYERS} connected players to start the next round.`,
      };
    }

    if (
      room.settings.totalRounds > 0 &&
      room.roundNumber >= room.settings.totalRounds
    ) {
      return {
        ok: false,
        error: 'Match is complete! Start a new match to play again.',
      };
    }

    this.beginNewRound(room);
    this.emitUpdate(room);
    return { ok: true };
  }

  newMatch(socketId: string): ActionResult {
    const check = this.requireHost(socketId);
    if (!check.ok) return check;
    const { room } = check;

    const connectedCount = Array.from(room.players.values()).filter(
      (p) => p.connected
    ).length;
    if (connectedCount < MIN_PLAYERS) {
      return {
        ok: false,
        error: `Need at least ${MIN_PLAYERS} connected players to start a new match.`,
      };
    }

    room.roundNumber = 0;
    for (const p of room.players.values()) {
      p.score = 0;
      p.roundsWon = 0;
    }

    this.beginNewRound(room);
    this.emitUpdate(room);
    return { ok: true };
  }

  returnToLobby(socketId: string): ActionResult {
    const check = this.requireHost(socketId);
    if (!check.ok) return check;
    const { room } = check;

    room.phase = 'lobby';
    room.roundNumber = 0;
    room.category = null;
    room.secretWord = null;
    room.hint = null;
    room.imposterIds.clear();
    room.turnOrder = [];
    room.currentTurnIndex = 0;
    room.turnEndsAt = null;
    room.discussionEndsAt = null;
    room.votes.clear();
    room.voteCandidates = [];
    room.voteReveal = null;
    room.caughtImposterId = null;
    room.guessEndsAt = null;
    room.roundSummary = null;

    for (const p of room.players.values()) {
      p.inCurrentRound = false;
      p.hasViewedCard = false;
    }

    this.emitUpdate(room);
    return { ok: true };
  }

  /**
   * Builds a strictly scoped, personalised view of the room for ONE player.
   * Guarantees zero secret word or role leakage to unauthorised clients.
   */
  buildClientState(room: InternalRoom, playerId: string): ClientGameState {
    const me = room.players.get(playerId);
    const isImposter = me?.inCurrentRound ? room.imposterIds.has(playerId) : false;

    const players: PublicPlayer[] = Array.from(room.players.values())
      .sort((a, b) => a.joinedAt - b.joinedAt)
      .map((p) => ({
        id: p.id,
        name: p.name,
        avatarId: p.avatarId,
        colorIndex: p.colorIndex,
        isHost: p.id === room.hostId,
        connected: p.connected,
        score: p.score,
        roundsWon: p.roundsWon,
        hasViewedCard: p.hasViewedCard,
        hasVoted: room.votes.has(p.id),
        inCurrentRound: p.inCurrentRound,
      }));

    // Strict secret word access control:
    // - Never sent in lobby
    // - Sent to civilians during active round phases
    // - NEVER sent to an Imposter (or spectator) until round_results!
    let yourSecretWord: string | null = null;
    if (room.phase === 'round_results') {
      yourSecretWord = room.secretWord;
    } else if (
      room.phase !== 'lobby' &&
      me?.inCurrentRound &&
      !isImposter
    ) {
      yourSecretWord = room.secretWord;
    }

    // Hint is only shown to an Imposter when host enabled imposterHint
    let yourHint: string | null = null;
    if (
      room.phase !== 'lobby' &&
      room.phase !== 'round_results' &&
      me?.inCurrentRound &&
      isImposter &&
      room.settings.imposterHint
    ) {
      yourHint = room.hint;
    }

    // Role only revealed to this player themselves (never others)
    const yourRole =
      room.phase !== 'lobby' && me?.inCurrentRound
        ? isImposter
          ? 'imposter'
          : 'civilian'
        : null;

    // Revealed imposter IDs only exposed once caught or at round results
    let revealedImposterIds: string[] = [];
    if (room.phase === 'round_results') {
      revealedImposterIds = Array.from(room.imposterIds);
    } else if (room.phase === 'imposter_guess' && room.caughtImposterId) {
      revealedImposterIds = [room.caughtImposterId];
    }

    const isMatchOver =
      room.phase === 'round_results' &&
      room.settings.totalRounds > 0 &&
      room.roundNumber >= room.settings.totalRounds;

    return {
      roomCode: room.code,
      phase: room.phase,
      youId: playerId,
      hostId: room.hostId,
      players,
      settings: { ...room.settings },
      categories: ALL_CATEGORIES,
      roundNumber: room.roundNumber,
      isMatchOver,
      usedWordCount: room.usedWordIds.size,

      category: room.category,
      imposterCountInRound: room.imposterIds.size,

      yourRole,
      yourSecretWord,
      yourHint,

      turnOrder: room.phase === 'clues' ? [...room.turnOrder] : [],
      currentTurnIndex: room.currentTurnIndex,
      clueRoundNumber: room.clueRoundNumber,
      turnEndsAt: room.turnEndsAt,

      discussionEndsAt: room.discussionEndsAt,

      isTieBreaker: room.isTieBreaker,
      voteCandidates: room.phase === 'voting' ? [...room.voteCandidates] : [],
      yourVoteTargetId:
        room.phase === 'voting' ? (room.votes.get(playerId) ?? null) : null,
      votedPlayerIds:
        room.phase === 'voting' ? Array.from(room.votes.keys()) : [],

      voteReveal:
        room.phase === 'vote_reveal' ||
        room.phase === 'imposter_guess' ||
        room.phase === 'round_results'
          ? room.voteReveal
          : null,

      caughtImposterId:
        room.phase === 'imposter_guess' || room.phase === 'round_results'
          ? room.caughtImposterId
          : null,
      revealedImposterIds,
      guessEndsAt: room.phase === 'imposter_guess' ? room.guessEndsAt : null,

      roundSummary: room.phase === 'round_results' ? room.roundSummary : null,

      serverNow: Date.now(),
    };
  }
}
