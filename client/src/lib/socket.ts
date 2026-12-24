import { io, type Socket } from 'socket.io-client';
import type {
  ClientToServerEvents,
  ServerToClientEvents,
  SessionInfo,
} from '@shared/types';

const SESSION_STORAGE_KEY = 'imposter_active_session_v1';
const PROFILE_STORAGE_KEY = 'imposter_player_profile_v1';

export type GameSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

let socketInstance: GameSocket | null = null;

export function getSocket(): GameSocket {
  if (!socketInstance) {
    socketInstance = io({
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 600,
      reconnectionDelayMax: 3000,
      transports: ['websocket', 'polling'],
    });
  }
  return socketInstance;
}

export function saveSession(session: SessionInfo): void {
  try {
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // ignore storage errors
  }
}

export function loadSession(): SessionInfo | null {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SessionInfo>;
    if (
      typeof parsed.roomCode === 'string' &&
      typeof parsed.sessionToken === 'string' &&
      typeof parsed.playerId === 'string'
    ) {
      return parsed as SessionInfo;
    }
    return null;
  } catch {
    return null;
  }
}

export function clearSession(): void {
  try {
    localStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export interface SavedProfile {
  name: string;
  avatarId: number;
  colorIndex: number;
}

export function saveProfile(profile: SavedProfile): void {
  try {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // ignore
  }
}

export function loadProfile(): SavedProfile | null {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedProfile>;
    if (typeof parsed.name === 'string') {
      return {
        name: parsed.name,
        avatarId: typeof parsed.avatarId === 'number' ? parsed.avatarId : 0,
        colorIndex: typeof parsed.colorIndex === 'number' ? parsed.colorIndex : 0,
      };
    }
    return null;
  } catch {
    return null;
  }
}
