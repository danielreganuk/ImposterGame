import React from 'react';
import { HelpCircle, LogOut, Volume2, VolumeX, WifiOff } from 'lucide-react';
import type { GamePhase, RoundOutcome } from '@shared/types';

export type VisualTheme =
  | 'home'
  | 'lobby'
  | 'word_reveal'
  | 'clues'
  | 'discussion'
  | 'voting'
  | 'vote_reveal'
  | 'imposter_guess'
  | 'results_crew'
  | 'results_imposter';

interface ThemeConfig {
  bg: string;
  orbA: string;
  orbB: string;
  badge: string;
  label: string;
}

const THEMES: Record<VisualTheme, ThemeConfig> = {
  home: {
    bg: 'from-[#141033] via-[#1C1447] to-[#0E0B24]',
    orbA: 'bg-rose-500/25',
    orbB: 'bg-amber-400/22',
    badge: 'bg-white/10 text-amber-200',
    label: 'IMPOSTER',
  },
  lobby: {
    bg: 'from-[#0F1740] via-[#1B2563] to-[#0D1333]',
    orbA: 'bg-sky-400/25',
    orbB: 'bg-emerald-400/20',
    badge: 'bg-sky-400/20 text-sky-200',
    label: 'LOBBY',
  },
  word_reveal: {
    bg: 'from-[#072427] via-[#0D3D40] to-[#061A1D]',
    orbA: 'bg-emerald-400/24',
    orbB: 'bg-amber-300/18',
    badge: 'bg-emerald-400/20 text-emerald-200',
    label: 'SECRET WORD',
  },
  clues: {
    bg: 'from-[#2A1508] via-[#4A220B] to-[#1D0E05]',
    orbA: 'bg-amber-400/28',
    orbB: 'bg-rose-500/22',
    badge: 'bg-amber-400/20 text-amber-200',
    label: 'CLUES',
  },
  discussion: {
    bg: 'from-[#1E0E3B] via-[#341666] to-[#140929]',
    orbA: 'bg-fuchsia-500/26',
    orbB: 'bg-indigo-400/25',
    badge: 'bg-fuchsia-400/20 text-fuchsia-200',
    label: 'DISCUSSION',
  },
  voting: {
    bg: 'from-[#2D0A1A] via-[#4D102A] to-[#1C0610]',
    orbA: 'bg-rose-500/30',
    orbB: 'bg-orange-400/20',
    badge: 'bg-rose-400/25 text-rose-100',
    label: 'VOTING',
  },
  vote_reveal: {
    bg: 'from-[#150E24] via-[#271745] to-[#0D0817]',
    orbA: 'bg-amber-400/26',
    orbB: 'bg-rose-500/24',
    badge: 'bg-amber-400/20 text-amber-200',
    label: 'VOTE REVEAL',
  },
  imposter_guess: {
    bg: 'from-[#330816] via-[#590D24] to-[#1D040C]',
    orbA: 'bg-red-500/35',
    orbB: 'bg-amber-400/24',
    badge: 'bg-red-500/30 text-red-100',
    label: 'FINAL GUESS',
  },
  results_crew: {
    bg: 'from-[#062C22] via-[#0D4F3D] to-[#041D16]',
    orbA: 'bg-emerald-400/28',
    orbB: 'bg-amber-300/24',
    badge: 'bg-emerald-400/25 text-emerald-100',
    label: 'RESULTS',
  },
  results_imposter: {
    bg: 'from-[#2B0A38] via-[#4C1261] to-[#1A0524]',
    orbA: 'bg-fuchsia-500/30',
    orbB: 'bg-rose-500/26',
    badge: 'bg-fuchsia-400/25 text-fuchsia-100',
    label: 'RESULTS',
  },
};

export function resolveVisualTheme(
  phase: GamePhase | null,
  outcome?: RoundOutcome | null
): VisualTheme {
  if (!phase) return 'home';
  if (phase === 'round_results') {
    return outcome === 'crew_wins' ? 'results_crew' : 'results_imposter';
  }
  return phase;
}

interface GameShellProps {
  theme: VisualTheme;
  roomCode?: string | null;
  roundLabel?: string | null;
  isConnected: boolean;
  muted: boolean;
  onToggleMute: () => void;
  onOpenHelp: () => void;
  onLeave?: () => void;
  children: React.ReactNode;
}

export const GameShell: React.FC<GameShellProps> = ({
  theme,
  roomCode,
  roundLabel,
  isConnected,
  muted,
  onToggleMute,
  onOpenHelp,
  onLeave,
  children,
}) => {
  const cfg = THEMES[theme];

  return (
    <div className="min-h-[100dvh] w-full bg-[#090714] flex items-center justify-center sm:py-5 sm:px-4">
      {/* Centered portrait mobile stage */}
      <div
        className={`relative w-full sm:max-w-[430px] h-[100dvh] sm:h-[min(860px,calc(100dvh-2.5rem))] sm:rounded-[2.25rem] sm:border sm:border-white/15 sm:shadow-[0_30px_90px_rgba(0,0,0,0.75)] overflow-hidden flex flex-col bg-gradient-to-b ${cfg.bg} transition-colors duration-700`}
      >
        {/* Atmospheric glows & subtle party dot texture */}
        <div
          className={`pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full blur-3xl transition-colors duration-700 ${cfg.orbA}`}
        />
        <div
          className={`pointer-events-none absolute -bottom-24 -right-24 w-80 h-80 rounded-full blur-3xl transition-colors duration-700 ${cfg.orbB}`}
        />
        <div className="pointer-events-none absolute inset-0 party-grain opacity-70" />

        {/* Connection banner if temporarily offline */}
        {!isConnected && (
          <div className="relative z-40 bg-rose-600/95 text-white text-xs font-bold py-1.5 px-4 flex items-center justify-center gap-2 shadow-md">
            <WifiOff className="w-3.5 h-3.5 animate-pulse" />
            <span>Reconnecting to game server...</span>
          </div>
        )}

        {/* Compact Top Bar */}
        <header className="relative z-30 pt-safe px-4 pb-2 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            {roomCode ? (
              <div className="flex items-center gap-1.5 bg-black/30 border border-white/15 rounded-full px-3 py-1 backdrop-blur-md">
                <span className="text-[10px] font-bold uppercase tracking-wider text-white/55">
                  CODE
                </span>
                <span className="font-display font-bold text-sm tracking-widest text-white">
                  {roomCode}
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400 shadow-[0_0_10px_#FBBF24]" />
                <span className="font-display font-bold text-sm tracking-wider text-white/85">
                  IMPOSTER
                </span>
              </div>
            )}

            {roundLabel && (
              <span
                className={`text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full ${cfg.badge} backdrop-blur-sm truncate`}
              >
                {roundLabel}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/18 border border-white/15 flex items-center justify-center text-white/85 transition cursor-pointer"
            >
              {muted ? (
                <VolumeX className="w-4 h-4" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </button>
            <button
              type="button"
              onClick={onOpenHelp}
              aria-label="How to play"
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/18 border border-white/15 flex items-center justify-center text-white/85 transition cursor-pointer"
            >
              <HelpCircle className="w-4 h-4" />
            </button>
            {onLeave && (
              <button
                type="button"
                onClick={onLeave}
                aria-label="Leave lobby"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-rose-500/35 border border-white/15 flex items-center justify-center text-white/85 transition cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
        </header>

        {/* Main Screen Content */}
        <main className="relative z-10 flex-1 flex flex-col min-h-0 overflow-hidden">
          {children}
        </main>
      </div>
    </div>
  );
};
