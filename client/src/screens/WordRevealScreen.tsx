import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Eye, Lock } from 'lucide-react';
import type { ClientGameState } from '@shared/types';
import { PlayerAvatar } from '../components/PlayerAvatar';
import { SlideRevealCard } from '../components/SlideRevealCard';
import { TactileButton } from '../components/TactileButton';

interface WordRevealScreenProps {
  state: ClientGameState;
  onCardViewed: () => void;
  onStartClues: () => void;
}

export const WordRevealScreen: React.FC<WordRevealScreenProps> = ({
  state,
  onCardViewed,
  onStartClues,
}) => {
  const isHost = state.youId === state.hostId;
  const activePlayers = state.players.filter((p) => p.inCurrentRound);
  const viewedCount = activePlayers.filter((p) => p.hasViewedCard).length;
  const allViewed =
    activePlayers.length > 0 && viewedCount === activePlayers.length;
  const me = state.players.find((p) => p.id === state.youId);

  return (
    <div className="flex-1 flex flex-col justify-between min-h-0">
      {/* Top & Middle Content */}
      <div className="flex-1 flex flex-col px-4 pt-2 pb-2 overflow-y-auto no-scrollbar">
        {/* Printed Category Card */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="card-paper-ink rounded-[1.5rem] p-5 text-center"
        >
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#7A6F5E] mb-1">
            <Lock className="w-3 h-3" />
            <span>Round {state.roundNumber} Category</span>
          </span>
          <div className="flex items-center justify-center gap-2.5 mt-1">
            <span className="text-3xl">{state.category?.emoji ?? '🎯'}</span>
            <h1 className="font-display font-bold text-3xl text-[#1D1A16] tracking-tight">
              {state.category?.name ?? 'Category'}
            </h1>
          </div>
          <p className="mt-2 text-xs font-medium text-[#6B6153]">
            Everyone sees the category —{' '}
            <span className="font-bold text-[#1D1A16]">
              {state.imposterCountInRound === 1
                ? '1 Imposter'
                : `${state.imposterCountInRound} Imposters`}
            </span>{' '}
            will have to bluff.
          </p>
        </motion.div>

        {/* Live Card-View Tracker (shows who has peeked, never roles) */}
        <div className="mt-5">
          <div className="flex items-center justify-between px-1 mb-2.5">
            <span className="text-xs font-bold uppercase tracking-wider text-[#5E5447] flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5 text-[#2F6F73]" />
              <span>Who’s Peeked</span>
            </span>
            <span
              className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                allViewed
                  ? 'bg-[#DCEAD9] border-[#255C43]/30 text-[#1D4E37]'
                  : 'bg-[#FFFDF9] border-[#1D1A16]/12 text-[#5E5447]'
              }`}
            >
              {viewedCount} / {activePlayers.length} ready
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {activePlayers.map((p) => (
              <div
                key={p.id}
                className={`inline-flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-full border transition-all ${
                  p.hasViewedCard
                    ? 'bg-[#FFFDF9] border-[#255C43] text-[#1D1A16] shadow-2xs'
                    : 'bg-[#E5DEC9]/65 border-[#1D1A16]/10 text-[#6B6153]'
                }`}
              >
                <PlayerAvatar
                  avatarId={p.avatarId}
                  colorIndex={p.colorIndex}
                  size="xs"
                  connected={p.connected}
                />
                <span className="text-xs font-bold max-w-[88px] truncate">
                  {p.name}
                </span>
                {p.hasViewedCard ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#255C43] shrink-0" />
                ) : (
                  <span className="w-2 h-2 rounded-full bg-[#B5AA9A] animate-pulse shrink-0" />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Host Action Button */}
        {isHost && (
          <div className="mt-5">
            <TactileButton
              variant={allViewed ? 'forest' : 'paper'}
              size="md"
              fullWidth
              icon={<ArrowRight className="w-5 h-5" />}
              onClick={onStartClues}
            >
              {allViewed
                ? 'Everyone Peeked — Start Clues'
                : 'Start Clues Anyway'}
            </TactileButton>
          </div>
        )}

        {!me?.inCurrentRound && (
          <div className="mt-4 rounded-2xl bg-[#FFFDF9] border border-[#1D1A16]/15 p-4 text-center text-sm font-semibold text-[#5E5447]">
            You joined mid-round — you’ll be dealt in automatically next round!
          </div>
        )}
      </div>

      {/* Compact, Discreet Page-Lift Reveal Strip at the Bottom */}
      {state.yourRole && (
        <div className="px-4 pb-safe pt-2 shrink-0">
          <SlideRevealCard
            role={state.yourRole}
            secretWord={state.yourSecretWord}
            hint={state.yourHint}
            category={state.category}
            imposterCountInRound={state.imposterCountInRound}
            hasViewed={me?.hasViewedCard ?? false}
            onRevealed={onCardViewed}
          />
        </div>
      )}
    </div>
  );
};
