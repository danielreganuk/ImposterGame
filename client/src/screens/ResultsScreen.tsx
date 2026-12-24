import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  ArrowRight,
  Crown,
  Home,
  RotateCcw,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  Trophy,
} from 'lucide-react';
import type { ClientGameState } from '@shared/types';
import { PlayerAvatar } from '../components/PlayerAvatar';
import { TactileButton } from '../components/TactileButton';
import { haptics } from '../lib/haptics';
import { sound } from '../lib/sound';

interface ResultsScreenProps {
  state: ClientGameState;
  onNextRound: () => void;
  onNewMatch: () => void;
  onReturnToLobby: () => void;
  onOpenSettings: () => void;
}

export const ResultsScreen: React.FC<ResultsScreenProps> = ({
  state,
  onNextRound,
  onNewMatch,
  onReturnToLobby,
  onOpenSettings,
}) => {
  const summary = state.roundSummary;
  const isHost = state.youId === state.hostId;
  const connectedCount = state.players.filter((p) => p.connected).length;

  useEffect(() => {
    if (!summary) return;
    haptics.win();
    sound.victory();

    const colors =
      summary.outcome === 'crew_wins'
        ? ['#34D399', '#FBBF24', '#FFFFFF', '#38BDF8']
        : ['#F43F5E', '#E879F9', '#FBBF24', '#FFFFFF'];

    try {
      confetti({
        particleCount: 70,
        spread: 68,
        origin: { y: 0.35 },
        colors,
        disableForReducedMotion: true,
      });
    } catch {
      // ignore if canvas unavailable
    }
  }, [summary?.roundNumber, summary?.outcome]);

  if (!summary) return null;

  const crewWon = summary.outcome === 'crew_wins';
  const imposters = summary.imposterIds
    .map((id) => state.players.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const eliminatedPlayer = summary.eliminatedPlayerId
    ? state.players.find((p) => p.id === summary.eliminatedPlayerId)
    : null;

  const headline = (() => {
    switch (summary.outcome) {
      case 'crew_wins':
        return 'Players Win!';
      case 'imposter_guessed_word':
        return 'Imposter Steals It!';
      case 'imposter_survived_tie':
        return 'Imposter Escapes!';
      case 'imposter_avoided':
        return 'Imposter Wins!';
    }
  })();

  const subtext = (() => {
    switch (summary.outcome) {
      case 'crew_wins':
        return summary.imposterGuess
          ? `Caught red-handed! They guessed “${summary.imposterGuess}” — wrong!`
          : 'You caught the Imposter and kept the secret word safe!';
      case 'imposter_guessed_word':
        return `Caught, but guessed “${summary.imposterGuess}” and nailed the secret word!`;
      case 'imposter_survived_tie':
        return 'Two tied votes meant nobody was eliminated — Imposter takes the round!';
      case 'imposter_avoided':
        return `${eliminatedPlayer?.name ?? 'An innocent player'} was innocent! The Imposter blended right in.`;
    }
  })();

  const sortedLeaderboard = [...state.players].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return b.roundsWon - a.roundsWon;
  });

  const matchWinner = sortedLeaderboard[0];

  return (
    <div className="flex-1 flex flex-col px-4 pb-safe pt-1 min-h-0">
      <div className="flex-1 overflow-y-auto no-scrollbar space-y-3 pb-3">
        {/* Dramatic Winner Hero Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 320, damping: 24 }}
          className={`rounded-[2rem] p-5 text-center border-2 shadow-2xl ${
            crewWon
              ? 'bg-gradient-to-b from-emerald-400/28 via-teal-500/18 to-black/35 border-emerald-300/70'
              : 'bg-gradient-to-b from-fuchsia-500/32 via-rose-600/22 to-black/40 border-fuchsia-300/70'
          }`}
        >
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/35 text-[11px] font-extrabold uppercase tracking-widest text-amber-200 mb-2">
            {crewWon ? (
              <>
                <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
                <span>Round {summary.roundNumber} Victory</span>
              </>
            ) : (
              <>
                <ShieldAlert className="w-3.5 h-3.5 text-rose-300" />
                <span>Bluff Mastered</span>
              </>
            )}
          </div>

          <h1 className="font-display font-bold text-3xl sm:text-4xl text-white leading-tight">
            {headline}
          </h1>
          <p className="mt-1.5 text-xs sm:text-sm font-semibold text-white/85 max-w-[300px] mx-auto">
            {subtext}
          </p>

          {/* Secret Word & Imposter Reveal Pill Row */}
          <div className="mt-4 grid grid-cols-2 gap-2.5 text-left">
            <div className="rounded-2xl bg-black/30 border border-white/15 p-3">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-white/55">
                {summary.category.emoji} Secret Word
              </div>
              <div className="font-display font-bold text-lg text-amber-300 leading-tight mt-0.5 break-words">
                {summary.secretWord}
              </div>
            </div>

            <div className="rounded-2xl bg-black/30 border border-white/15 p-3">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-rose-200/75">
                {imposters.length > 1 ? 'The Imposters' : 'The Imposter'}
              </div>
              <div className="mt-1 flex items-center gap-1.5 flex-wrap">
                {imposters.map((imp) => (
                  <div
                    key={imp.id}
                    className="inline-flex items-center gap-1.5"
                  >
                    <PlayerAvatar
                      avatarId={imp.avatarId}
                      colorIndex={imp.colorIndex}
                      size="xs"
                    />
                    <span className="font-display font-bold text-base text-white truncate">
                      {imp.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Match Winner Banner when final round completes */}
        {state.isMatchOver && matchWinner && (
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="rounded-[1.75rem] bg-gradient-to-r from-amber-400/30 via-yellow-300/25 to-orange-400/30 border-2 border-amber-300/80 p-4 flex items-center gap-3.5 shadow-xl"
          >
            <div className="w-12 h-12 rounded-2xl bg-amber-300 text-[#261400] flex items-center justify-center shrink-0 shadow-md">
              <Crown className="w-7 h-7" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[10px] font-extrabold uppercase tracking-widest text-amber-200">
                Match Champion ({state.settings.totalRounds} Rounds)
              </div>
              <div className="font-display font-bold text-2xl text-white truncate">
                {matchWinner.name}
              </div>
            </div>
            {state.settings.competitiveScoring && (
              <div className="font-display font-bold text-2xl text-amber-200 shrink-0">
                {matchWinner.score} pts
              </div>
            )}
          </motion.div>
        )}

        {/* Cumulative Leaderboard */}
        {state.settings.competitiveScoring && (
          <div className="rounded-[1.75rem] bg-black/25 border border-white/12 p-3.5">
            <div className="flex items-center justify-between mb-2.5 px-1">
              <span className="text-xs font-extrabold uppercase tracking-wider text-white/75 flex items-center gap-1.5">
                <Trophy className="w-3.5 h-3.5 text-amber-300" />
                <span>Leaderboard</span>
              </span>
              <span className="text-[11px] font-bold text-white/50">
                {state.settings.totalRounds > 0
                  ? `Round ${state.roundNumber} of ${state.settings.totalRounds}`
                  : `Round ${state.roundNumber}`}
              </span>
            </div>

            <div className="space-y-1.5">
              {sortedLeaderboard.map((p, idx) => {
                const delta = summary.pointsAwarded[p.id] ?? 0;
                const isImp = summary.imposterIds.includes(p.id);
                const rankBadge =
                  idx === 0
                    ? 'bg-amber-400 text-[#261400]'
                    : idx === 1
                    ? 'bg-slate-200 text-slate-900'
                    : idx === 2
                    ? 'bg-amber-700 text-amber-50'
                    : 'bg-white/10 text-white/70';

                return (
                  <motion.div
                    key={p.id}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 + idx * 0.05 }}
                    className={`flex items-center gap-2.5 px-2.5 py-2 rounded-xl border ${
                      p.id === state.youId
                        ? 'bg-white/14 border-white/30'
                        : 'bg-white/5 border-white/8'
                    }`}
                  >
                    <span
                      className={`w-6 h-6 rounded-lg font-display font-bold text-xs flex items-center justify-center shrink-0 ${rankBadge}`}
                    >
                      {idx + 1}
                    </span>
                    <PlayerAvatar
                      avatarId={p.avatarId}
                      colorIndex={p.colorIndex}
                      size="xs"
                      connected={p.connected}
                    />
                    <div className="min-w-0 flex-1 flex items-center gap-1.5">
                      <span className="font-bold text-sm text-white truncate">
                        {p.name}
                      </span>
                      {isImp && (
                        <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-rose-500/35 text-rose-100 shrink-0">
                          IMP
                        </span>
                      )}
                    </div>

                    {delta > 0 && (
                      <span className="text-xs font-extrabold text-emerald-300 bg-emerald-400/15 px-2 py-0.5 rounded-full">
                        +{delta}
                      </span>
                    )}

                    <span className="font-display font-bold text-base text-white w-11 text-right shrink-0">
                      {p.score}
                    </span>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Host Next Round / Play Again Footer */}
      <div className="pt-2 space-y-2 shrink-0">
        {isHost ? (
          <>
            <div className="flex gap-2">
              <TactileButton
                variant="glass"
                size="md"
                icon={<SlidersHorizontal className="w-4 h-4" />}
                onClick={onOpenSettings}
                className="shrink-0"
                aria-label="Game Settings"
              >
                Settings
              </TactileButton>

              {state.isMatchOver ? (
                <TactileButton
                  variant="gold"
                  size="md"
                  fullWidth
                  disabled={connectedCount < 3}
                  icon={<RotateCcw className="w-5 h-5" />}
                  onClick={onNewMatch}
                >
                  Play New Match
                </TactileButton>
              ) : (
                <TactileButton
                  variant="gold"
                  size="md"
                  fullWidth
                  disabled={connectedCount < 3}
                  icon={<ArrowRight className="w-5 h-5" />}
                  onClick={onNextRound}
                >
                  {connectedCount < 3
                    ? 'Need 3+ Players'
                    : `Start Round ${state.roundNumber + 1}`}
                </TactileButton>
              )}
            </div>

            {state.isMatchOver && (
              <button
                type="button"
                onClick={onReturnToLobby}
                className="w-full py-1.5 text-xs font-bold text-white/60 hover:text-white inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Home className="w-3.5 h-3.5" />
                <span>Back to Lobby</span>
              </button>
            )}
          </>
        ) : (
          <div className="rounded-2xl bg-white/8 border border-white/15 px-4 py-3.5 text-center text-sm font-bold text-white/85">
            Waiting for{' '}
            <span className="text-amber-300">
              {state.players.find((p) => p.isHost)?.name ?? 'Host'}
            </span>{' '}
            to start {state.isMatchOver ? 'a new match' : 'the next round'}...
          </div>
        )}
      </div>
    </div>
  );
};
