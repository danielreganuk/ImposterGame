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
      <div className="flex-1 flex flex-col px-5 pt-2 pb-2 overflow-y-auto no-scrollbar">
        {/* Category Showcase Card */}
        <motion.div
          initial={{ opacity: 0, y: -10, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className="rounded-[1.85rem] bg-gradient-to-br from-emerald-400/18 via-teal-400/10 to-black/25 border border-emerald-300/30 p-5 text-center shadow-xl backdrop-blur-md"
        >
          <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.22em] text-emerald-200/80 mb-1.5">
            <Lock className="w-3 h-3" />
            <span>Round {state.roundNumber} Category</span>
          </span>
          <div className="flex items-center justify-center gap-2.5 mt-1">
            <span className="text-4xl">{state.category?.emoji ?? '🎯'}</span>
            <h1 className="font-display font-bold text-3xl text-white tracking-wide">
              {state.category?.name ?? 'Category'}
            </h1>
          </div>
          <p className="mt-2 text-xs font-semibold text-emerald-100/70">
            Everyone knows the category —{' '}
            {state.imposterCountInRound === 1
              ? '1 Imposter'
              : `${state.imposterCountInRound} Imposters`}{' '}
            will have to bluff!
          </p>
        </motion.div>

        {/* Live Card-View Tracker (shows who has peeked, NEVER shows roles!) */}
        <div className="mt-4">
          <div className="flex items-center justify-between px-1 mb-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-100/75 flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5 text-emerald-300" />
              <span>Who’s Peeked</span>
            </span>
            <span
              className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full ${
                allViewed
                  ? 'bg-emerald-400/25 text-emerald-200'
                  : 'bg-white/10 text-white/75'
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
                    ? 'bg-emerald-400/20 border-emerald-300/45 text-emerald-50 shadow-sm'
                    : 'bg-white/6 border-white/12 text-white/60'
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
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                ) : (
                  <span className="w-2 h-2 rounded-full bg-white/30 animate-pulse shrink-0" />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Host Action Button */}
        {isHost && (
          <div className="mt-4 pt-1">
            <TactileButton
              variant={allViewed ? 'gold' : 'glass'}
              size="md"
              fullWidth
              icon={<ArrowRight className="w-5 h-5" />}
              onClick={onStartClues}
            >
              {allViewed
                ? 'Everyone Peeked — Start Clues!'
                : 'Start Clues Anyway'}
            </TactileButton>
          </div>
        )}

        {!me?.inCurrentRound && (
          <div className="mt-4 rounded-2xl bg-white/10 border border-white/15 p-4 text-center text-sm font-bold text-white/85">
            You joined mid-round — sit tight and you’ll be dealt into the very
            next round!
          </div>
        )}
      </div>

      {/* Signature Bottom Tactile Concealed Card */}
      {state.yourRole && (
        <div className="px-3 shrink-0">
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
