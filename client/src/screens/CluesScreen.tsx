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

  // Trigger celebratory haptic + chime when it becomes YOUR turn!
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
      <div className="flex-1 flex flex-col px-4 pt-1 pb-2 overflow-y-auto no-scrollbar">
        {/* Category + Clue Round Header */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/30 border border-amber-300/30 text-xs font-bold text-amber-100">
            <span>{state.category?.emoji}</span>
            <span>{state.category?.name}</span>
          </div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-amber-200/80">
            Clue {state.currentTurnIndex + 1} of {state.turnOrder.length}
            {state.clueRoundNumber > 1 ? ` • Lap ${state.clueRoundNumber}` : ''}
          </span>
        </div>

        {/* Turn Order Track */}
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
                    ? 'bg-amber-400 text-[#261400] border-amber-100 shadow-lg scale-105'
                    : done
                    ? 'bg-emerald-400/20 text-emerald-200 border-emerald-300/30 opacity-75'
                    : 'bg-white/8 text-white/65 border-white/12'
                }`}
              >
                <PlayerAvatar
                  avatarId={p.avatarId}
                  colorIndex={p.colorIndex}
                  size="xs"
                />
                <span className="text-xs font-extrabold max-w-[76px] truncate">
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
          initial={{ opacity: 0, scale: 0.94, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 360, damping: 28 }}
          className={`mt-2 flex-1 min-h-[230px] rounded-[2rem] p-5 flex flex-col items-center justify-center text-center relative overflow-hidden border-2 shadow-2xl ${
            isMyTurn
              ? 'bg-gradient-to-b from-amber-300/28 via-orange-500/22 to-black/35 border-amber-300/80 shadow-[0_0_50px_rgba(251,191,36,0.28)]'
              : 'bg-gradient-to-b from-white/12 to-black/30 border-white/18'
          }`}
        >
          {isMyTurn && (
            <motion.div
              animate={{ scale: [1, 1.06, 1] }}
              transition={{ duration: 1.4, repeat: Infinity }}
              className="mb-3 px-4 py-1.5 rounded-full bg-amber-300 text-[#261400] font-display font-bold text-sm uppercase tracking-widest shadow-lg flex items-center gap-1.5"
            >
              <Mic className="w-4 h-4" />
              <span>YOUR TURN!</span>
            </motion.div>
          )}

          {activePlayer && (
            <div className="relative mb-3">
              {isMyTurn && (
                <div className="absolute -inset-2 rounded-3xl bg-amber-300/40 animate-pulse-ring" />
              )}
              <PlayerAvatar
                avatarId={activePlayer.avatarId}
                colorIndex={activePlayer.colorIndex}
                size="xl"
                isHost={activePlayer.isHost}
                ringHighlight={isMyTurn}
              />
            </div>
          )}

          <h2 className="font-display font-bold text-3xl text-white leading-tight">
            {isMyTurn
              ? 'Give Your Clue!'
              : `${activePlayer?.name ?? 'Player'}’s Turn`}
          </h2>
          <p className="mt-1.5 text-sm font-semibold text-amber-100/80 max-w-[270px]">
            {isMyTurn
              ? 'Say a short clue out loud to the group, then tap Done below.'
              : 'Listen closely to their clue — do they actually know the word?'}
          </p>

          {state.settings.clueTimeLimit > 0 && state.turnEndsAt && (
            <div className="mt-4">
              <CountdownRing
                endsAt={state.turnEndsAt}
                totalSeconds={state.settings.clueTimeLimit}
                serverOffsetMs={serverOffsetMs}
                size={80}
                strokeWidth={6}
                accentColor="#FBBF24"
              />
            </div>
          )}

          {nextPlayer && (
            <div className="mt-3 text-[11px] font-bold text-white/55">
              Up next:{' '}
              <span className="text-amber-200">{nextPlayer.name}</span>
            </div>
          )}
        </motion.div>

        {/* Action Buttons */}
        <div className="mt-3 space-y-2 shrink-0">
          {isMyTurn && (
            <TactileButton
              variant="emerald"
              size="lg"
              fullWidth
              icon={<Check className="w-6 h-6 stroke-[3]" />}
              onClick={onFinishTurn}
            >
              Done Giving Clue
            </TactileButton>
          )}

          {isHost && (
            <div className="grid grid-cols-3 gap-2">
              <TactileButton
                variant="glass"
                size="sm"
                icon={<FastForward className="w-3.5 h-3.5" />}
                onClick={onSkipTurn}
              >
                Skip
              </TactileButton>
              <TactileButton
                variant="glass"
                size="sm"
                icon={<RotateCcw className="w-3.5 h-3.5" />}
                onClick={onAnotherClueRound}
              >
                New Lap
              </TactileButton>
              <TactileButton
                variant="glass"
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

      {/* Discreet bottom pull-up card so players can re-peek anytime before voting */}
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
