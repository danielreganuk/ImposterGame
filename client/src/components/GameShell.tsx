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
  isDark: boolean;
  pillBg: string;
  pillText: string;
  accentDot: string;
}

// Curated editorial tabletop pigments — distinct per phase, zero neon
const THEMES: Record<VisualTheme, ThemeConfig> = {
  home: {
    bg: '#F5EFE4', // Warm Linen Cardstock
    isDark: false,
    pillBg: 'bg-[#E7DCC9]',
    pillText: 'text-[#3A3228]',
    accentDot: '#D95334',
  },
  lobby: {
    bg: '#E8EFE7', // Soft Sage Paper
    isDark: false,
    pillBg: 'bg-[#D3E2D1]',
    pillText: 'text-[#1F4A36]',
    accentDot: '#255C43',
  },
  word_reveal: {
    bg: '#EFE9DD', // Warm Parchment
    isDark: false,
    pillBg: 'bg-[#DFD5C2]',
    pillText: 'text-[#3D3324]',
    accentDot: '#2F6F73',
  },
  clues: {
    bg: '#F4E8CE', // Sunlit Ochre Paper
    isDark: false,
    pillBg: 'bg-[#E8D2A4]',
    pillText: 'text-[#5C3A0B]',
    accentDot: '#D95334',
  },
  discussion: {
    bg: '#EAE5F0', // Soft Plum Clay
    isDark: false,
    pillBg: 'bg-[#D8CEE4]',
    pillText: 'text-[#3B2654]',
    accentDot: '#6C5E96',
  },
  voting: {
    bg: '#F2DFDA', // Warm Terracotta Blush
    isDark: false,
    pillBg: 'bg-[#E4C2B9]',
    pillText: 'text-[#6E221D]',
    accentDot: '#A82B2B',
  },
  vote_reveal: {
    bg: '#1E1B18', // Matte Theatre Charcoal
    isDark: true,
    pillBg: 'bg-[#332E29]',
    pillText: 'text-[#E8B243]',
    accentDot: '#E8B243',
  },
  imposter_guess: {
    bg: '#341518', // Deep Oxblood Velvet
    isDark: true,
    pillBg: 'bg-[#4E2025]',
    pillText: 'text-[#F4D3C8]',
    accentDot: '#E8B243',
  },
  results_crew: {
    bg: '#E2EDE0', // Botanical Celebration Sage
    isDark: false,
    pillBg: 'bg-[#C8DEC4]',
    pillText: 'text-[#1B4A33]',
    accentDot: '#255C43',
  },
  results_imposter: {
    bg: '#2A1B2E', // Matte Mulberry Velvet
    isDark: true,
    pillBg: 'bg-[#422B48]',
    pillText: 'text-[#F1C9B8]',
    accentDot: '#D95D39',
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
  const iconBtnClass = cfg.isDark
    ? 'bg-[#FFFDF9]/10 hover:bg-[#FFFDF9]/18 border-[#FFFDF9]/16 text-[#F5EFE4]'
    : 'bg-[#FFFDF9]/80 hover:bg-[#FFFDF9] border-[#1D1A16]/14 text-[#1D1A16]';

  return (
    <div className="min-h-[100dvh] w-full bg-[#1C1A17] flex items-center justify-center sm:py-5 sm:px-4">
      {/* Centered portrait mobile frame */}
      <div
        style={{ backgroundColor: cfg.bg }}
        className={`relative w-full sm:max-w-[430px] h-[100dvh] sm:h-[min(860px,calc(100dvh-2.5rem))] sm:rounded-[2rem] sm:border sm:border-black/25 sm:shadow-[0_28px_80px_rgba(0,0,0,0.55)] overflow-hidden flex flex-col transition-colors duration-500 ${
          cfg.isDark ? 'text-[#F5EFE4]' : 'text-[#1D1A16]'
        }`}
      >
        {/* Subtle physical paper grain */}
        <div className="pointer-events-none absolute inset-0 paper-texture" />

        {/* Connection banner if temporarily offline */}
        {!isConnected && (
          <div className="relative z-40 bg-[#A82B2B] text-[#FFFDF9] text-xs font-bold py-1.5 px-4 flex items-center justify-center gap-2">
            <WifiOff className="w-3.5 h-3.5 animate-pulse" />
            <span>Reconnecting to game server...</span>
          </div>
        )}

        {/* Crisp Editorial Top Bar */}
        <header className="relative z-30 pt-safe px-4 pb-2 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            {roomCode ? (
              <div
                className={`flex items-center gap-1.5 rounded-full px-3 py-1 border ${
                  cfg.isDark
                    ? 'bg-[#FFFDF9]/10 border-[#FFFDF9]/18 text-[#F5EFE4]'
                    : 'bg-[#FFFDF9] border-[#1D1A16]/15 text-[#1D1A16]'
                }`}
              >
                <span className="text-[10px] font-bold uppercase tracking-wider opacity-55">
                  Room
                </span>
                <span className="font-mono-code font-bold text-xs tracking-widest">
                  {roomCode}
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <span
                  style={{ backgroundColor: cfg.accentDot }}
                  className="w-2.5 h-2.5 rounded-full"
                />
                <span className="font-display font-bold text-base tracking-tight">
                  Imposter
                </span>
              </div>
            )}

            {roundLabel && (
              <span
                className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${cfg.pillBg} ${cfg.pillText} truncate`}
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
              className={`w-9 h-9 rounded-full border flex items-center justify-center transition cursor-pointer ${iconBtnClass}`}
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
              className={`w-9 h-9 rounded-full border flex items-center justify-center transition cursor-pointer ${iconBtnClass}`}
            >
              <HelpCircle className="w-4 h-4" />
            </button>
            {onLeave && (
              <button
                type="button"
                onClick={onLeave}
                aria-label="Leave lobby"
                className={`w-9 h-9 rounded-full border flex items-center justify-center transition cursor-pointer ${iconBtnClass}`}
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
