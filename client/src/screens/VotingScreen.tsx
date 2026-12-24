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
      {/* Ballot Header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className={`rounded-[1.5rem] p-4 text-center mb-3 shrink-0 ${
          state.isTieBreaker
            ? 'bg-[#FFFDF9] border-2 border-[#A82B2B] shadow-[0_4px_0_#A82B2B]'
            : 'card-paper-ink'
        }`}
      >
        <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#F6DCD5] text-[11px] font-bold uppercase tracking-[0.16em] text-[#7A221A] mb-1.5">
          {state.isTieBreaker ? (
            <>
              <Flame className="w-3.5 h-3.5" />
              <span>Tie-Breaker Runoff</span>
            </>
          ) : (
            <>
              <Lock className="w-3 h-3" />
              <span>Secret Ballot</span>
            </>
          )}
        </div>
        <h1 className="font-display font-bold text-2xl sm:text-[1.75rem] text-[#1D1A16]">
          {state.isTieBreaker
            ? 'Vote Between Tied Suspects'
            : 'Who Is the Imposter?'}
        </h1>
        <p className="text-xs font-medium text-[#6B5A55] mt-1">
          Votes stay hidden until everyone locks in — then reveal at once.
        </p>
      </motion.div>

      {/* Main Voting Area or Locked Waiting State */}
      {!me?.inCurrentRound ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center px-4">
          <ShieldQuestion className="w-12 h-12 text-[#8C453E] mb-3" />
          <p className="font-display font-bold text-xl text-[#1D1A16]">
            Players Are Voting...
          </p>
          <p className="text-xs text-[#6B5A55] mt-1">
            You’ll join automatically in the next round.
          </p>
        </div>
      ) : hasVoted ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex-1 flex flex-col items-center justify-center text-center px-2"
        >
          <div className="w-15 h-15 rounded-2xl bg-[#DCEAD9] border-2 border-[#1D1A16] shadow-[0_3px_0_#1D1A16] flex items-center justify-center mb-3">
            <CheckCircle2 className="w-8 h-8 text-[#255C43]" />
          </div>
          <h2 className="font-display font-bold text-2xl text-[#1D1A16]">
            Vote Locked In
          </h2>
          {votedTarget && (
            <p className="text-sm font-medium text-[#5E4D48] mt-1">
              You suspect{' '}
              <span className="text-[#1D1A16] font-bold">
                {votedTarget.name}
              </span>
            </p>
          )}

          {/* Live Voting Progress Chips */}
          <div className="mt-5 w-full rounded-2xl bg-[#FFFDF9] border border-[#1D1A16]/14 p-3.5 shadow-2xs">
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#6B5A55] mb-2.5">
              <span>Waiting for everyone</span>
              <span className="font-mono-code text-[#1D1A16]">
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
                        ? 'bg-[#DCEAD9] border-[#255C43]/35 text-[#1D4E37]'
                        : 'bg-[#F5EFE4] border-[#1D1A16]/10 text-[#8A7D72]'
                    }`}
                  >
                    <PlayerAvatar
                      avatarId={p.avatarId}
                      colorIndex={p.colorIndex}
                      size="xs"
                    />
                    <span className="max-w-[78px] truncate">{p.name}</span>
                    {done && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#255C43]" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {isHost && state.votedPlayerIds.length > 0 && (
            <div className="mt-4 w-full">
              <TactileButton
                variant="paper"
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
          <div className="flex-1 overflow-y-auto no-scrollbar pt-1 pb-3">
            <div className="grid grid-cols-2 gap-2.5">
              {candidates.map((p) => {
                const isSelf = p.id === state.youId;
                const isSelected = selectedId === p.id;
                return (
                  <motion.button
                    key={p.id}
                    whileTap={isSelf ? undefined : { scale: 0.97 }}
                    type="button"
                    disabled={isSelf}
                    onClick={() => {
                      if (isSelf) return;
                      haptics.light();
                      setSelectedId(p.id);
                    }}
                    className={`relative p-3.5 rounded-2xl border-2 flex flex-col items-center text-center transition ${
                      isSelf
                        ? 'bg-[#E9D4CE]/55 border-[#1D1A16]/10 opacity-45 cursor-not-allowed'
                        : isSelected
                        ? 'bg-[#FFFDF9] border-[#1D1A16] shadow-[0_4px_0_#1D1A16] cursor-pointer -translate-y-0.5'
                        : 'bg-[#FFFDF9]/88 hover:bg-[#FFFDF9] border-[#1D1A16]/14 cursor-pointer'
                    }`}
                  >
                    {isSelected && (
                      <span className="absolute top-2.5 right-2.5 w-6 h-6 rounded-full bg-[#D95334] border-[1.5px] border-[#1D1A16] text-[#FFFDF9] flex items-center justify-center">
                        <CheckCircle2 className="w-3.5 h-3.5 stroke-[2.5]" />
                      </span>
                    )}
                    <PlayerAvatar
                      avatarId={p.avatarId}
                      colorIndex={p.colorIndex}
                      size="md"
                      isHost={p.isHost}
                      ringHighlight={isSelected}
                    />
                    <span className="mt-2 font-display font-bold text-base text-[#1D1A16] truncate max-w-full">
                      {p.name}
                    </span>
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider mt-0.5 ${
                        isSelected ? 'text-[#D95334]' : 'text-[#84726B]'
                      }`}
                    >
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
              variant="danger"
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
