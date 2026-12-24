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
      ? 'Reveal the Imposter'
      : `Reveal ${eliminatedPlayer?.name ?? 'Suspect'}’s Identity`;

  return (
    <div className="flex-1 flex flex-col px-4 pb-safe pt-2 min-h-0">
      {/* Matte Editorial Theatre Headline */}
      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="rounded-[1.5rem] bg-[#292521] border border-[#F5EFE4]/15 p-4 text-center mb-3 shrink-0"
      >
        <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#3A342E] text-[11px] font-bold uppercase tracking-[0.16em] text-[#E8B243] mb-1.5">
          {reveal.isTie ? (
            <>
              <Flame className="w-3.5 h-3.5" />
              <span>Votes Are In</span>
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5" />
              <span>The Group Has Spoken</span>
            </>
          )}
        </div>

        <h1 className="font-display font-bold text-3xl text-[#FFFDF9] leading-tight">
          {reveal.isTie
            ? reveal.isTieBreaker
              ? 'Still Tied!'
              : 'It’s a Tie!'
            : `${eliminatedPlayer?.name ?? 'Suspect'} Voted Out`}
        </h1>

        <p className="text-xs font-medium text-[#C5BCB0] mt-1">
          {reveal.isTie && !reveal.isTieBreaker
            ? 'Time for a head-to-head runoff vote between the tied players.'
            : reveal.isTie
            ? 'The group couldn’t agree — did the Imposter slip away?'
            : 'Were they really the Imposter, or did you blame a friend?'}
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
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{
                delay: 0.1 + idx * 0.08,
                duration: 0.32,
                ease: [0.22, 1, 0.36, 1],
              }}
              className={`rounded-2xl p-3 border relative overflow-hidden ${
                isTop
                  ? 'bg-[#312A24] border-[#E8B243]'
                  : 'bg-[#26221F] border-[#F5EFE4]/10'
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
                    <div className="font-display font-bold text-base text-[#FFFDF9] truncate flex items-center gap-1.5">
                      <span>{target.name}</span>
                      {isTop && (
                        <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-[#E8B243] text-[#1D1A16]">
                          {reveal.isTie ? 'Tied' : 'Most Votes'}
                        </span>
                      )}
                    </div>
                    {tally.voterIds.length > 0 && (
                      <div className="text-[11px] font-medium text-[#B5ABA0] truncate">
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

                <div className="font-mono-code font-bold text-2xl text-[#FFFDF9] shrink-0 px-2">
                  {tally.count}
                </div>
              </div>

              {/* Clean Matte Progress Bar */}
              <div className="mt-2 h-2 w-full rounded-full bg-black/35 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: tally.count > 0 ? `${pct}%` : '0%' }}
                  transition={{
                    delay: 0.2 + idx * 0.08,
                    duration: 0.6,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className={`h-full rounded-full ${
                    isTop ? 'bg-[#D95334]' : 'bg-[#8F8579]'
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
            variant={reveal.isTie ? 'ochre' : 'primary'}
            size="lg"
            fullWidth
            icon={<ArrowRight className="w-5 h-5" />}
            onClick={onProceed}
          >
            {actionLabel}
          </TactileButton>
        ) : (
          <div className="rounded-2xl bg-[#292521] border border-[#F5EFE4]/15 px-4 py-3.5 text-center text-sm font-semibold text-[#D6CEC2]">
            Waiting for the host to reveal...
          </div>
        )}
      </div>
    </div>
  );
};
