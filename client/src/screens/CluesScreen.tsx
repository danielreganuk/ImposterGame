import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  Check,
  FastForward,
  MessageSquare,
  Mic,
  RotateCcw,
} from 'lucide-react';
import type { ClientGameState } from '@shared/types';
import { CountdownRing } from '../components/CountdownRing';
import { PeekDrawer } from '../components/PeekDrawer';
import { PlayerAvatar } from '../components/PlayerAvatar';
import { TactileButton } from '../components/TactileButton';
import { haptics } from '../lib/haptics';
import { sound } from '../lib/sound';

interface CluesScreenProps {
  state: ClientGameState;
  serverOffsetMs: number;
  onFinishTurn: () => void;
  onSkipTurn: () => void;
  onAnotherClueRound: () => void;
  onGoToDiscussion: () => void;
  onCardViewed: () => void;
}

export const CluesScreen: React.FC<CluesScreenProps> = ({
  state,
  serverOffsetMs,
  onFinishTurn,
  onSkipTurn,
  onAnotherClueRound,
  onGoToDiscussion,
  onCardViewed,
}) => {
  const isHost = state.youId === state.hostId;
  const activePlayerId = state.turnOrder[state.currentTurnIndex] ?? null;
  const nextPlayerId = state.turnOrder[state.currentTurnIndex + 1] ?? null;
  const activePlayer =
    state.players.find((p) => p.id === activePlayerId) ?? null;
  const nextPlayer = state.players.find((p) => p.id === nextPlayerId) ?? null;
  const isMyTurn = activePlayerId === state.youId;
  const me = state.players.find((p) => p.id === state.youId);

  const prevTurnKeyRef = useRef<string>('');
  useEffect(() => {
    const turnKey = `${state.roundNumber}-${state.clueRoundNumber}-${state.currentTurnIndex}`;
    if (turnKey !== prevTurnKeyRef.current) {
      prevTurnKeyRef.current = turnKey;
      if (isMyTurn) {
        haptics.yourTurn();
        sound.yourTurn();
      }
    }
  }, [
    isMyTurn,
    state.roundNumber,
    state.clueRoundNumber,
    state.currentTurnIndex,
  ]);

  return (
    <div className="flex-1 flex flex-col justify-between min-h-0">
      <div className="flex-1 flex flex-col px-4 pt-1 pb-1 overflow-y-auto no-scrollbar">
        {/* Category + Turn Counter */}
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFFDF9] border border-[#1D1A16]/15 text-xs font-bold text-[#1D1A16]">
            <span>{state.category?.emoji}</span>
            <span>{state.category?.name}</span>
          </div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#6E4D19]">
            Clue {state.currentTurnIndex + 1} of {state.turnOrder.length}
            {state.clueRoundNumber > 1 ? ` • Lap ${state.clueRoundNumber}` : ''}
          </span>
        </div>

        {/* Turn Order Pill Track */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2">
          {state.turnOrder.map((pid, idx) => {
            const p = state.players.find((x) => x.id === pid);
            if (!p) return null;
            const done = idx < state.currentTurnIndex;
            const current = idx === state.currentTurnIndex;
            return (
              <div
                key={pid}
                className={`inline-flex items-center gap-1.5 pl-1 pr-2.5 py-1 rounded-full border shrink-0 transition-all ${
                  current
                    ? 'bg-[#1D1A16] text-[#FFFDF9] border-[#1D1A16] shadow-xs'
                    : done
                    ? 'bg-[#DCEAD9] text-[#1D4E37] border-[#255C43]/30 opacity-85'
                    : 'bg-[#FFFDF9]/75 text-[#6B6153] border-[#1D1A16]/12'
                }`}
              >
                <PlayerAvatar
                  avatarId={p.avatarId}
                  colorIndex={p.colorIndex}
                  size="xs"
                />
                <span className="text-xs font-bold max-w-[76px] truncate">
                  {p.name}
                </span>
                {done && <Check className="w-3 h-3 shrink-0" />}
              </div>
            );
          })}
        </div>

        {/* Spotlight Active Speaker Card */}
        <motion.div
          key={`${state.clueRoundNumber}-${state.currentTurnIndex}`}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className={`mt-1.5 flex-1 min-h-[215px] rounded-[1.75rem] p-5 flex flex-col items-center justify-center text-center relative ${
            isMyTurn
              ? 'card-paper-ink'
              : 'bg-[#FFFDF9]/90 border-[1.5px] border-[#1D1A16]/16 shadow-sm'
          }`}
        >
          {isMyTurn && (
            <motion.div
              animate={{ scale: [1, 1.04, 1] }}
              transition={{ duration: 1.6, repeat: Infinity }}
              className="mb-3 px-4 py-1.5 rounded-full bg-[#D95334] border-[1.5px] border-[#1D1A16] text-[#FFFDF9] font-bold text-xs uppercase tracking-[0.14em] shadow-[0_2px_0_#1D1A16] flex items-center gap-1.5"
            >
              <Mic className="w-3.5 h-3.5" />
              <span>Your Turn!</span>
            </motion.div>
          )}

          {activePlayer && (
            <div className="mb-3">
              <PlayerAvatar
                avatarId={activePlayer.avatarId}
                colorIndex={activePlayer.colorIndex}
                size="xl"
                isHost={activePlayer.isHost}
                ringHighlight={isMyTurn}
              />
            </div>
          )}

          <h2 className="font-display font-bold text-3xl text-[#1D1A16] leading-tight">
            {isMyTurn
              ? 'Give Your Clue!'
              : `${activePlayer?.name ?? 'Player'}’s Turn`}
          </h2>
          <p className="mt-1.5 text-sm font-medium text-[#5E5447] max-w-[265px]">
            {isMyTurn
              ? 'Say a short clue out loud to the group, then tap Done below.'
              : 'Listen closely — do they actually know the secret word?'}
          </p>

          {state.settings.clueTimeLimit > 0 && state.turnEndsAt && (
            <div className="mt-3.5">
              <CountdownRing
                endsAt={state.turnEndsAt}
                totalSeconds={state.settings.clueTimeLimit}
                serverOffsetMs={serverOffsetMs}
                size={76}
                strokeWidth={6}
                accentColor="#D95334"
              />
            </div>
          )}

          {nextPlayer && (
            <div className="mt-3 text-[11px] font-semibold text-[#7A6F5E]">
              Up next:{' '}
              <span className="font-bold text-[#1D1A16]">
                {nextPlayer.name}
              </span>
            </div>
          )}
        </motion.div>

        {/* Action Buttons */}
        <div className="mt-3 space-y-2 shrink-0">
          {isMyTurn && (
            <TactileButton
              variant="forest"
              size="lg"
              fullWidth
              icon={<Check className="w-5 h-5 stroke-[2.75]" />}
              onClick={onFinishTurn}
            >
              Done Giving Clue
            </TactileButton>
          )}

          {isHost && (
            <div className="grid grid-cols-3 gap-2">
              <TactileButton
                variant="subtle"
                size="sm"
                icon={<FastForward className="w-3.5 h-3.5" />}
                onClick={onSkipTurn}
              >
                Skip
              </TactileButton>
              <TactileButton
                variant="subtle"
                size="sm"
                icon={<RotateCcw className="w-3.5 h-3.5" />}
                onClick={onAnotherClueRound}
              >
                New Lap
              </TactileButton>
              <TactileButton
                variant="subtle"
                size="sm"
                icon={<MessageSquare className="w-3.5 h-3.5" />}
                onClick={onGoToDiscussion}
              >
                Discuss
              </TactileButton>
            </div>
          )}
        </div>
      </div>

      {/* Compact page-lift peek strip */}
      <PeekDrawer
        role={state.yourRole}
        secretWord={state.yourSecretWord}
        hint={state.yourHint}
        category={state.category}
        imposterCountInRound={state.imposterCountInRound}
        hasViewed={me?.hasViewedCard ?? false}
        onRevealed={onCardViewed}
      />
    </div>
  );
};
