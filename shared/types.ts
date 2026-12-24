export type ContentRating = 'family' | 'all' | 'adult';

export type GamePhase =
  | 'lobby'
  | 'word_reveal'
  | 'clues'
  | 'discussion'
  | 'voting'
  | 'vote_reveal'
  | 'imposter_guess'
  | 'round_results';

export type PlayerRole = 'civilian' | 'imposter';

export type RoundOutcome =
  | 'crew_wins'
  | 'imposter_guessed_word'
  | 'imposter_avoided'
  | 'imposter_survived_tie';

export interface CategoryInfo {
  id: string;
  name: string;
  emoji: string;
  description: string;
  isAdult: boolean;
  wordCount: number;
  color: string;
}

export interface HostSettings {
  imposterCount: number; // 1 to 3 (clamped to valid range for player count)
  selectedCategories: string[]; // empty = all categories allowed by contentRating
  totalRounds: number; // 0 = unlimited, or 3, 5, 8, 10
  clueTimeLimit: number; // seconds, 0 = off
  discussionTimeLimit: number; // seconds, 0 = off
  contentRating: ContentRating;
  imposterHint: boolean;
  competitiveScoring: boolean;
}

export interface PublicPlayer {
  id: string;
  name: string;
  avatarId: number;
  colorIndex: number;
  isHost: boolean;
  connected: boolean;
  score: number;
  roundsWon: number;
  hasViewedCard: boolean;
  hasVoted: boolean;
  inCurrentRound: boolean;
}

export interface VoteTally {
  playerId: string;
  count: number;
  voterIds: string[];
}

export interface VoteRevealData {
  tallies: VoteTally[];
  topVotedIds: string[];
  isTie: boolean;
  isTieBreaker: boolean;
  eliminatedPlayerId: string | null;
  eliminatedWasImposter: boolean | null;
}

export interface RoundSummary {
  roundNumber: number;
  category: CategoryInfo;
  secretWord: string;
  hint: string;
  imposterIds: string[];
  eliminatedPlayerId: string | null;
  imposterGuess: string | null;
  imposterGuessCorrect: boolean;
  outcome: RoundOutcome;
  pointsAwarded: Record<string, number>;
}

/**
 * Personalized authoritative state sent to ONE specific player.
 * Secret fields are strictly stripped based on player role and phase.
 */
export interface ClientGameState {
  roomCode: string;
  phase: GamePhase;
  youId: string;
  hostId: string;
  players: PublicPlayer[];
  settings: HostSettings;
  categories: CategoryInfo[];
  roundNumber: number;
  isMatchOver: boolean;
  usedWordCount: number;

  // Active round public info
  category: CategoryInfo | null;
  imposterCountInRound: number;

  // Strictly private to this player (never contains other players' roles)
  yourRole: PlayerRole | null;
  yourSecretWord: string | null; // null for imposter until round_results
  yourHint: string | null; // only populated for imposter when settings.imposterHint is true

  // Clues phase
  turnOrder: string[];
  currentTurnIndex: number;
  clueRoundNumber: number;
  turnEndsAt: number | null;

  // Discussion phase
  discussionEndsAt: number | null;

  // Voting phase
  isTieBreaker: boolean;
  voteCandidates: string[]; // player IDs eligible to receive votes
  yourVoteTargetId: string | null;
  votedPlayerIds: string[];

  // Vote reveal phase
  voteReveal: VoteRevealData | null;

  // Imposter guess phase
  caughtImposterId: string | null;
  revealedImposterIds: string[]; // populated starting at imposter_guess / round_results
  guessEndsAt: number | null;

  // Round results phase
  roundSummary: RoundSummary | null;

  // Server clock reference for drift-free countdown timers
  serverNow: number;
}

export interface SessionInfo {
  roomCode: string;
  playerId: string;
  sessionToken: string;
}

export interface ActionResult<T = undefined> {
  ok: boolean;
  error?: string;
  data?: T;
}

// Socket.IO typed events
export interface ClientToServerEvents {
  create_room: (
    payload: { playerName: string; avatarId?: number; colorIndex?: number },
    cb: (res: ActionResult<SessionInfo>) => void
  ) => void;
  join_room: (
    payload: { roomCode: string; playerName: string; avatarId?: number; colorIndex?: number },
    cb: (res: ActionResult<SessionInfo>) => void
  ) => void;
  rejoin_room: (
    payload: { roomCode: string; sessionToken: string },
    cb: (res: ActionResult<SessionInfo>) => void
  ) => void;
  leave_room: (cb?: (res: ActionResult) => void) => void;

  // Host lobby & player management
  update_settings: (
    payload: Partial<HostSettings>,
    cb?: (res: ActionResult) => void
  ) => void;
  kick_player: (
    payload: { targetPlayerId: string },
    cb?: (res: ActionResult) => void
  ) => void;
  transfer_host: (
    payload: { targetPlayerId: string },
    cb?: (res: ActionResult) => void
  ) => void;
  start_game: (cb?: (res: ActionResult) => void) => void;

  // Word reveal
  mark_card_viewed: (cb?: (res: ActionResult) => void) => void;
  start_clues: (cb?: (res: ActionResult) => void) => void;

  // Clues
  finish_turn: (cb?: (res: ActionResult) => void) => void;
  skip_turn: (cb?: (res: ActionResult) => void) => void;
  start_another_clue_round: (cb?: (res: ActionResult) => void) => void;
  go_to_discussion: (cb?: (res: ActionResult) => void) => void;

  // Discussion
  start_voting: (cb?: (res: ActionResult) => void) => void;

  // Voting
  cast_vote: (
    payload: { targetPlayerId: string },
    cb?: (res: ActionResult) => void
  ) => void;
  force_reveal_votes: (cb?: (res: ActionResult) => void) => void;

  // Vote reveal -> next step
  proceed_from_vote_reveal: (cb?: (res: ActionResult) => void) => void;

  // Imposter final guess
  submit_imposter_guess: (
    payload: { guess: string },
    cb?: (res: ActionResult) => void
  ) => void;
  skip_imposter_guess: (cb?: (res: ActionResult) => void) => void;

  // Next round / match
  next_round: (cb?: (res: ActionResult) => void) => void;
  new_match: (cb?: (res: ActionResult) => void) => void;
  return_to_lobby: (cb?: (res: ActionResult) => void) => void;
}

export interface ServerToClientEvents {
  game_state: (state: ClientGameState) => void;
  kicked: (payload: { reason: string }) => void;
  toast: (payload: { message: string; tone?: 'info' | 'warning' | 'success' }) => void;
}

export const DEFAULT_HOST_SETTINGS: HostSettings = {
  imposterCount: 1,
  selectedCategories: [],
  totalRounds: 5,
  clueTimeLimit: 30,
  discussionTimeLimit: 120,
  contentRating: 'family',
  imposterHint: false,
  competitiveScoring: true,
};
