import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Flame, Sparkles } from 'lucide-react';
import type { ClientGameState } from '@shared/types';
import { PlayerAvatar } from '../components/PlayerAvatar';
import { TactileButton } from '../components/TactileButton';
import { haptics } from '../lib/haptics';
import { sound } from '../lib/sound';

interface VoteRevealScreenProps {
  state: ClientGameState;
  onProceed: () => void;
}

export const VoteRevealScreen: React.FC<VoteRevealScreenProps> = ({
  state,
  onProceed,
}) => {
  const reveal = state.voteReveal;
  const isHost = state.youId === state.hostId;

  useEffect(() => {
    haptics.dramatic();
    sound.drumrollReveal();
  }, [state.roundNumber, reveal?.isTieBreaker]);

  if (!reveal) return null;

  const maxVotes = Math.max(1, reveal.tallies[0]?.count ?? 1);
  const topSet = new Set(reveal.topVotedIds);
  const eliminatedPlayer = reveal.eliminatedPlayerId
    ? state.players.find((p) => p.id === reveal.eliminatedPlayerId)
    : null;

  const actionLabel =
    reveal.isTie && !reveal.isTieBreaker
      ? 'Start Tie-Breaker Vote'
      : reveal.isTie
      ? 'Reveal the Imposter!'
      : `Reveal ${eliminatedPlayer?.name ?? 'Suspect'}’s Identity!`;

  return (
    <div className="flex-1 flex flex-col px-4 pb-safe pt-2 min-h-0">
      {/* Headline Banner */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 320, damping: 24 }}
        className={`rounded-[1.75rem] p-4 text-center border mb-3 shrink-0 ${
          reveal.isTie
            ? 'bg-gradient-to-r from-amber-500/25 via-rose-500/25 to-amber-500/25 border-amber-300/60'
            : 'bg-gradient-to-b from-amber-400/20 to-rose-500/15 border-amber-300/45'
        }`}
      >
        <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-black/30 text-[11px] font-extrabold uppercase tracking-widest text-amber-200 mb-1.5">
          {reveal.isTie ? (
            <>
              <Flame className="w-3.5 h-3.5 text-amber-300" />
              <span>Votes Are In</span>
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>The Group Has Spoken</span>
            </>
          )}
        </div>

        <h1 className="font-display font-bold text-3xl text-white leading-tight">
          {reveal.isTie
            ? reveal.isTieBreaker
              ? 'Still Tied!'
              : 'It’s a Tie!'
            : `${eliminatedPlayer?.name ?? 'Suspect'} Voted Out!`}
        </h1>

        <p className="text-xs font-semibold text-white/75 mt-1">
          {reveal.isTie && !reveal.isTieBreaker
            ? 'Time for a head-to-head runoff vote between the tied players!'
            : reveal.isTie
            ? 'The group couldn’t agree — did the Imposter slip away?'
            : 'Were they really the Imposter, or did you just blame a friend?'}
        </p>
      </motion.div>

      {/* Animated Vote Bars */}
      <div className="flex-1 overflow-y-auto no-scrollbar space-y-2.5 pb-3">
        {reveal.tallies.map((tally, idx) => {
          const target = state.players.find((p) => p.id === tally.playerId);
          if (!target) return null;
          const isTop = topSet.has(tally.playerId) && tally.count > 0;
          const pct = Math.max(8, (tally.count / maxVotes) * 100);

          return (
            <motion.div
              key={tally.playerId}
              initial={{ opacity: 0, x: -24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.12 + idx * 0.1, type: 'spring', stiffness: 300, damping: 25 }}
              className={`rounded-2xl p-3 border relative overflow-hidden ${
                isTop
                  ? 'bg-rose-500/20 border-amber-300/65 shadow-[0_0_24px_rgba(244,63,94,0.25)]'
                  : 'bg-white/7 border-white/12'
              }`}
            >
              <div className="flex items-center justify-between gap-3 relative z-10">
                <div className="flex items-center gap-2.5 min-w-0">
                  <PlayerAvatar
                    avatarId={target.avatarId}
                    colorIndex={target.colorIndex}
                    size="sm"
                    ringHighlight={isTop}
                  />
                  <div className="min-w-0">
                    <div className="font-display font-bold text-base text-white truncate flex items-center gap-1.5">
                      <span>{target.name}</span>
                      {isTop && (
                        <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-amber-300 text-[#261400]">
                          {reveal.isTie ? 'TIED' : 'MOST VOTES'}
                        </span>
                      )}
                    </div>
                    {tally.voterIds.length > 0 && (
                      <div className="text-[11px] font-semibold text-white/60 truncate">
                        Voted by:{' '}
                        {tally.voterIds
                          .map(
                            (vid) =>
                              state.players.find((x) => x.id === vid)?.name ??
                              '?'
                          )
                          .join(', ')}
                      </div>
                    )}
                  </div>
                </div>

                <div className="font-display font-bold text-2xl text-white shrink-0 px-2">
                  {tally.count}
                </div>
              </div>

              {/* Animated Progress Bar */}
              <div className="mt-2 h-2.5 w-full rounded-full bg-black/35 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: tally.count > 0 ? `${pct}%` : '0%' }}
                  transition={{
                    delay: 0.25 + idx * 0.1,
                    duration: 0.65,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className={`h-full rounded-full ${
                    isTop
                      ? 'bg-gradient-to-r from-amber-300 via-orange-400 to-rose-500'
                      : 'bg-white/35'
                  }`}
                />
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Host Proceed CTA */}
      <div className="pt-2 shrink-0">
        {isHost ? (
          <TactileButton
            variant={reveal.isTie ? 'gold' : 'coral'}
            size="lg"
            fullWidth
            icon={<ArrowRight className="w-5 h-5" />}
            onClick={onProceed}
          >
            {actionLabel}
          </TactileButton>
        ) : (
          <div className="rounded-2xl bg-white/8 border border-white/15 px-4 py-3.5 text-center text-sm font-bold text-amber-100/85">
            Waiting for the host to reveal...
          </div>
        )}
      </div>
    </div>
  );
};
