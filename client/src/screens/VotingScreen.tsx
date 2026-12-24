import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  Flame,
  Lock,
  ShieldQuestion,
  Vote,
} from 'lucide-react';
import type { ClientGameState } from '@shared/types';
import { PlayerAvatar } from '../components/PlayerAvatar';
import { TactileButton } from '../components/TactileButton';
import { haptics } from '../lib/haptics';
import { sound } from '../lib/sound';

interface VotingScreenProps {
  state: ClientGameState;
  onCastVote: (targetPlayerId: string) => void;
  onForceRevealVotes: () => void;
}

export const VotingScreen: React.FC<VotingScreenProps> = ({
  state,
  onCastVote,
  onForceRevealVotes,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const isHost = state.youId === state.hostId;
  const me = state.players.find((p) => p.id === state.youId);
  const hasVoted = Boolean(state.yourVoteTargetId);
  const activeConnected = state.players.filter(
    (p) => p.inCurrentRound && p.connected
  );
  const votedSet = new Set(state.votedPlayerIds);

  const candidates = state.voteCandidates
    .map((id) => state.players.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const votedTarget = state.players.find(
    (p) => p.id === state.yourVoteTargetId
  );

  const handleConfirmVote = () => {
    if (!selectedId || hasVoted) return;
    haptics.voteLock();
    sound.voteLock();
    onCastVote(selectedId);
  };

  return (
    <div className="flex-1 flex flex-col px-4 pb-safe pt-1 min-h-0">
      {/* Header Banner */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`rounded-[1.75rem] p-4 text-center border mb-3 shrink-0 ${
          state.isTieBreaker
            ? 'bg-gradient-to-r from-amber-500/25 via-rose-500/25 to-amber-500/25 border-amber-300/60'
            : 'bg-white/8 border-rose-300/25'
        }`}
      >
        <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-rose-500/30 border border-rose-300/35 text-[11px] font-extrabold uppercase tracking-widest text-rose-100 mb-1.5">
          {state.isTieBreaker ? (
            <>
              <Flame className="w-3.5 h-3.5 text-amber-300" />
              <span>Tie-Breaker Runoff</span>
            </>
          ) : (
            <>
              <Lock className="w-3 h-3" />
              <span>Secret Ballot</span>
            </>
          )}
        </div>
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-white">
          {state.isTieBreaker
            ? 'Vote Between Tied Suspects!'
            : 'Who Is the Imposter?'}
        </h1>
        <p className="text-xs font-semibold text-rose-100/75 mt-1">
          Votes stay hidden until everyone locks in — then reveal at once!
        </p>
      </motion.div>

      {/* Main Voting Area or Locked Waiting State */}
      {!me?.inCurrentRound ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center px-4">
          <ShieldQuestion className="w-12 h-12 text-rose-300 mb-3" />
          <p className="font-display font-bold text-xl text-white">
            Players Are Voting...
          </p>
          <p className="text-xs text-white/65 mt-1">
            You’ll join automatically in the next round.
          </p>
        </div>
      ) : hasVoted ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex-1 flex flex-col items-center justify-center text-center px-3"
        >
          <div className="w-16 h-16 rounded-3xl bg-emerald-400/20 border-2 border-emerald-300/50 flex items-center justify-center mb-3 shadow-[0_0_35px_rgba(52,211,153,0.3)]">
            <CheckCircle2 className="w-9 h-9 text-emerald-300" />
          </div>
          <h2 className="font-display font-bold text-2xl text-white">
            Vote Locked In!
          </h2>
          {votedTarget && (
            <p className="text-sm font-semibold text-rose-100/80 mt-1">
              You suspect{' '}
              <span className="text-amber-300 font-extrabold">
                {votedTarget.name}
              </span>
            </p>
          )}

          {/* Live Voting Progress Chips */}
          <div className="mt-5 w-full rounded-2xl bg-black/25 border border-white/12 p-3.5">
            <div className="flex items-center justify-between text-xs font-extrabold uppercase tracking-wider text-white/65 mb-2.5">
              <span>Waiting for everyone</span>
              <span className="text-amber-300">
                {state.votedPlayerIds.length} / {activeConnected.length}
              </span>
            </div>
            <div className="flex flex-wrap justify-center gap-1.5">
              {activeConnected.map((p) => {
                const done = votedSet.has(p.id);
                return (
                  <div
                    key={p.id}
                    className={`inline-flex items-center gap-1.5 pl-1 pr-2.5 py-1 rounded-full border text-xs font-bold ${
                      done
                        ? 'bg-emerald-400/20 border-emerald-300/40 text-emerald-100'
                        : 'bg-white/6 border-white/12 text-white/50'
                    }`}
                  >
                    <PlayerAvatar
                      avatarId={p.avatarId}
                      colorIndex={p.colorIndex}
                      size="xs"
                    />
                    <span className="max-w-[78px] truncate">{p.name}</span>
                    {done && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {isHost && state.votedPlayerIds.length > 0 && (
            <div className="mt-4 w-full">
              <TactileButton
                variant="glass"
                size="sm"
                fullWidth
                onClick={onForceRevealVotes}
              >
                Reveal Votes Now ({state.votedPlayerIds.length}/
                {activeConnected.length})
              </TactileButton>
            </div>
          )}
        </motion.div>
      ) : (
        <>
          <div className="flex-1 overflow-y-auto no-scrollbar pb-3">
            <div className="grid grid-cols-2 gap-2.5">
              {candidates.map((p) => {
                const isSelf = p.id === state.youId;
                const isSelected = selectedId === p.id;
                return (
                  <motion.button
                    key={p.id}
                    whileTap={isSelf ? undefined : { scale: 0.96 }}
                    type="button"
                    disabled={isSelf}
                    onClick={() => {
                      if (isSelf) return;
                      haptics.light();
                      setSelectedId(p.id);
                    }}
                    className={`relative p-3.5 rounded-2xl border-2 flex flex-col items-center text-center transition ${
                      isSelf
                        ? 'bg-white/4 border-white/8 opacity-40 cursor-not-allowed'
                        : isSelected
                        ? 'bg-gradient-to-b from-rose-500/35 to-pink-600/30 border-amber-300 shadow-[0_0_28px_rgba(251,191,36,0.3)] cursor-pointer'
                        : 'bg-white/8 hover:bg-white/14 border-white/15 cursor-pointer'
                    }`}
                  >
                    {isSelected && (
                      <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-amber-300 text-[#261400] flex items-center justify-center shadow">
                        <CheckCircle2 className="w-4 h-4 stroke-[2.5]" />
                      </span>
                    )}
                    <PlayerAvatar
                      avatarId={p.avatarId}
                      colorIndex={p.colorIndex}
                      size="md"
                      isHost={p.isHost}
                      ringHighlight={isSelected}
                    />
                    <span className="mt-2 font-display font-bold text-base text-white truncate max-w-full">
                      {p.name}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-white/50 mt-0.5">
                      {isSelf
                        ? 'Cannot vote self'
                        : isSelected
                        ? 'Selected'
                        : 'Tap to suspect'}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </div>

          <div className="pt-2 shrink-0">
            <TactileButton
              variant="coral"
              size="lg"
              fullWidth
              disabled={!selectedId}
              icon={<Vote className="w-5 h-5" />}
              onClick={handleConfirmVote}
            >
              {selectedId
                ? `Lock Vote for ${
                    candidates.find((c) => c.id === selectedId)?.name ?? ''
                  }`
                : 'Select a Suspect'}
            </TactileButton>
          </div>
        </>
      )}
    </div>
  );
};
