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

    // Matte risograph confetti palette
    const colors =
      summary.outcome === 'crew_wins'
        ? ['#255C43', '#E8B243', '#D95334', '#FFFDF9']
        : ['#D95D39', '#E8B243', '#C96A5B', '#F5EFE4'];

    try {
      confetti({
        particleCount: 60,
        spread: 64,
        origin: { y: 0.32 },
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
          ? `Caught red-handed! They guessed “${summary.imposterGuess}” — not quite.`
          : 'You caught the Imposter and kept the secret word safe.';
      case 'imposter_guessed_word':
        return `Caught, but guessed “${summary.imposterGuess}” and nailed the secret word!`;
      case 'imposter_survived_tie':
        return 'Two tied votes meant nobody was eliminated — Imposter takes the round.';
      case 'imposter_avoided':
        return `${eliminatedPlayer?.name ?? 'An innocent player'} was innocent — the Imposter blended right in.`;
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
        {/* Outcome Card */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className={`rounded-[1.75rem] p-5 text-center border-2 ${
            crewWon
              ? 'bg-[#FFFDF9] border-[#1D1A16] shadow-[0_4px_0_#1D1A16] text-[#1D1A16]'
              : 'bg-[#3A2540] border-[#E8B243]/55 text-[#FFFDF9] shadow-xl'
          }`}
        >
          <div
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-[0.16em] mb-2 ${
              crewWon
                ? 'bg-[#DCEAD9] text-[#1D4E37]'
                : 'bg-[#513459] text-[#F1C9B8]'
            }`}
          >
            {crewWon ? (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                <span>Round {summary.roundNumber} Victory</span>
              </>
            ) : (
              <>
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Bluff Mastered</span>
              </>
            )}
          </div>

          <h1 className="font-display font-bold text-3xl sm:text-[2.1rem] leading-tight">
            {headline}
          </h1>
          <p
            className={`mt-1.5 text-xs sm:text-sm font-medium max-w-[290px] mx-auto ${
              crewWon ? 'text-[#5E5447]' : 'text-[#DFD0E4]'
            }`}
          >
            {subtext}
          </p>

          {/* Secret Word & Imposter Reveal */}
          <div className="mt-4 grid grid-cols-2 gap-2.5 text-left">
            <div
              className={`rounded-2xl p-3 border ${
                crewWon
                  ? 'bg-[#F5EFE4] border-[#1D1A16]/12'
                  : 'bg-[#28182C] border-[#FFFDF9]/12'
              }`}
            >
              <div
                className={`text-[10px] font-bold uppercase tracking-wider ${
                  crewWon ? 'text-[#7A6F5E]' : 'text-[#C8B2CE]'
                }`}
              >
                {summary.category.emoji} Secret Word
              </div>
              <div
                className={`font-display font-bold text-lg leading-tight mt-0.5 break-words ${
                  crewWon ? 'text-[#1D1A16]' : 'text-[#E8B243]'
                }`}
              >
                {summary.secretWord}
              </div>
            </div>

            <div
              className={`rounded-2xl p-3 border ${
                crewWon
                  ? 'bg-[#F5EFE4] border-[#1D1A16]/12'
                  : 'bg-[#28182C] border-[#FFFDF9]/12'
              }`}
            >
              <div
                className={`text-[10px] font-bold uppercase tracking-wider ${
                  crewWon ? 'text-[#9E2A2B]' : 'text-[#F1C9B8]'
                }`}
              >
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
                    <span className="font-display font-bold text-base truncate">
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
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.15 }}
            className="rounded-[1.5rem] bg-[#E8B243] text-[#1D1A16] border-2 border-[#1D1A16] shadow-[0_4px_0_#1D1A16] p-4 flex items-center gap-3.5"
          >
            <div className="w-11 h-11 rounded-xl bg-[#FFFDF9] border-[1.5px] border-[#1D1A16] flex items-center justify-center shrink-0">
              <Crown className="w-6 h-6 text-[#1D1A16]" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[10px] font-bold uppercase tracking-widest text-[#5C3F08]">
                Match Champion ({state.settings.totalRounds} Rounds)
              </div>
              <div className="font-display font-bold text-2xl text-[#1D1A16] truncate">
                {matchWinner.name}
              </div>
            </div>
            {state.settings.competitiveScoring && (
              <div className="font-mono-code font-bold text-xl text-[#1D1A16] shrink-0">
                {matchWinner.score} pts
              </div>
            )}
          </motion.div>
        )}

        {/* Cumulative Leaderboard */}
        {state.settings.competitiveScoring && (
          <div
            className={`rounded-[1.5rem] p-3.5 border ${
              crewWon
                ? 'bg-[#FFFDF9] border-[#1D1A16]/14 shadow-2xs'
                : 'bg-[#221426] border-[#FFFDF9]/12'
            }`}
          >
            <div className="flex items-center justify-between mb-2.5 px-1">
              <span
                className={`text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 ${
                  crewWon ? 'text-[#544B3F]' : 'text-[#DFD0E4]'
                }`}
              >
                <Trophy className="w-3.5 h-3.5 text-[#C9881E]" />
                <span>Leaderboard</span>
              </span>
              <span
                className={`text-[11px] font-semibold ${
                  crewWon ? 'text-[#7A6F5E]' : 'text-[#B5A0BC]'
                }`}
              >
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
                    ? 'bg-[#E8B243] text-[#1D1A16] border border-[#1D1A16]'
                    : idx === 1
                    ? 'bg-[#DEDAD2] text-[#1D1A16]'
                    : idx === 2
                    ? 'bg-[#C98A5B] text-[#FFFDF9]'
                    : crewWon
                    ? 'bg-[#EFE8DA] text-[#6B6153]'
                    : 'bg-[#3A2540] text-[#C8B2CE]';

                return (
                  <motion.div
                    key={p.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.08 + idx * 0.04 }}
                    className={`flex items-center gap-2.5 px-2.5 py-2 rounded-xl border ${
                      crewWon
                        ? p.id === state.youId
                          ? 'bg-[#F5EFE4] border-[#1D1A16]/30'
                          : 'bg-[#FAF6EE] border-[#1D1A16]/8'
                        : p.id === state.youId
                        ? 'bg-[#3B2642] border-[#E8B243]/45'
                        : 'bg-[#2E1C33] border-[#FFFDF9]/8'
                    }`}
                  >
                    <span
                      className={`w-6 h-6 rounded-lg font-mono-code font-bold text-xs flex items-center justify-center shrink-0 ${rankBadge}`}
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
                      <span className="font-bold text-sm truncate">
                        {p.name}
                      </span>
                      {isImp && (
                        <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-[#A82B2B] text-[#FFFDF9] shrink-0">
                          Imp
                        </span>
                      )}
                    </div>

                    {delta > 0 && (
                      <span className="text-xs font-bold text-[#1D4E37] bg-[#DCEAD9] px-2 py-0.5 rounded-full">
                        +{delta}
                      </span>
                    )}

                    <span className="font-mono-code font-bold text-base w-10 text-right shrink-0">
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
                variant={crewWon ? 'paper' : 'subtleDark'}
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
                  variant="ochre"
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
                  variant={crewWon ? 'forest' : 'ochre'}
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
                className={`w-full py-1.5 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                  crewWon
                    ? 'text-[#5E5447] hover:text-[#1D1A16]'
                    : 'text-[#C8B2CE] hover:text-[#FFFDF9]'
                }`}
              >
                <Home className="w-3.5 h-3.5" />
                <span>Back to Lobby</span>
              </button>
            )}
          </>
        ) : (
          <div
            className={`rounded-2xl border px-4 py-3.5 text-center text-sm font-semibold ${
              crewWon
                ? 'bg-[#FFFDF9] border-[#1D1A16]/14 text-[#4A4238]'
                : 'bg-[#3A2540] border-[#FFFDF9]/14 text-[#DFD0E4]'
            }`}
          >
            Waiting for{' '}
            <span className="font-bold">
              {state.players.find((p) => p.isHost)?.name ?? 'Host'}
            </span>{' '}
            to start {state.isMatchOver ? 'a new match' : 'the next round'}...
          </div>
        )}
      </div>
    </div>
  );
};
