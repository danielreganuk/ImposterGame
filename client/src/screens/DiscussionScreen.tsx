import React from 'react';
import { motion } from 'framer-motion';
import { MessageCircle, RotateCcw, Vote } from 'lucide-react';
import type { ClientGameState } from '@shared/types';
import { CountdownRing } from '../components/CountdownRing';
import { PeekDrawer } from '../components/PeekDrawer';
import { PlayerAvatar } from '../components/PlayerAvatar';
import { TactileButton } from '../components/TactileButton';

interface DiscussionScreenProps {
  state: ClientGameState;
  serverOffsetMs: number;
  onStartVoting: () => void;
  onAnotherClueRound: () => void;
  onCardViewed: () => void;
}

export const DiscussionScreen: React.FC<DiscussionScreenProps> = ({
  state,
  serverOffsetMs,
  onStartVoting,
  onAnotherClueRound,
  onCardViewed,
}) => {
  const isHost = state.youId === state.hostId;
  const activePlayers = state.players.filter((p) => p.inCurrentRound);
  const me = state.players.find((p) => p.id === state.youId);

  return (
    <div className="flex-1 flex flex-col justify-between min-h-0">
      <div className="flex-1 flex flex-col px-5 pt-2 pb-2 overflow-y-auto no-scrollbar">
        {/* Hero Discussion Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-[2rem] bg-gradient-to-b from-fuchsia-500/22 via-violet-500/15 to-black/30 border border-fuchsia-300/35 p-5 text-center shadow-2xl backdrop-blur-md"
        >
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-fuchsia-400/25 border border-fuchsia-300/35 text-xs font-extrabold uppercase tracking-widest text-fuchsia-100 mb-3">
            <MessageCircle className="w-3.5 h-3.5" />
            <span>Debate Time</span>
          </div>

          <h1 className="font-display font-bold text-3xl text-white leading-tight">
            Who’s Faking It?
          </h1>
          <p className="mt-1.5 text-xs sm:text-sm font-semibold text-fuchsia-100/80 max-w-[280px] mx-auto">
            Question the sketchy clues, defend yourself, and spot the{' '}
            {state.imposterCountInRound === 1
              ? 'Imposter'
              : `${state.imposterCountInRound} Imposters`}
            !
          </p>

          <div className="mt-4 flex items-center justify-center gap-4">
            {state.settings.discussionTimeLimit > 0 &&
            state.discussionEndsAt ? (
              <CountdownRing
                endsAt={state.discussionEndsAt}
                totalSeconds={state.settings.discussionTimeLimit}
                serverOffsetMs={serverOffsetMs}
                size={104}
                strokeWidth={8}
                accentColor="#E879F9"
              />
            ) : (
              <div className="px-4 py-2 rounded-2xl bg-black/30 border border-white/15 text-xs font-bold text-fuchsia-200">
                {state.category?.emoji} Category: {state.category?.name} • Open
                Discussion
              </div>
            )}
          </div>
        </motion.div>

        {/* Suspects Roster */}
        <div className="mt-4">
          <div className="flex items-center justify-between px-1 mb-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-fuchsia-200/75">
              Players in This Round ({activePlayers.length})
            </span>
            <span className="text-[11px] font-bold text-white/50">
              {state.category?.emoji} {state.category?.name}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {activePlayers.map((p) => (
              <div
                key={p.id}
                className="flex items-center gap-2.5 p-2.5 rounded-2xl bg-white/8 border border-white/12"
              >
                <PlayerAvatar
                  avatarId={p.avatarId}
                  colorIndex={p.colorIndex}
                  size="sm"
                  isHost={p.isHost}
                  connected={p.connected}
                />
                <span className="font-bold text-sm text-white truncate">
                  {p.name}
                  {p.id === state.youId ? ' (You)' : ''}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Host Controls */}
        <div className="mt-4 space-y-2.5 shrink-0">
          {isHost ? (
            <>
              <TactileButton
                variant="coral"
                size="lg"
                fullWidth
                icon={<Vote className="w-5 h-5" />}
                onClick={onStartVoting}
              >
                Start Secret Voting
              </TactileButton>
              <TactileButton
                variant="glass"
                size="sm"
                fullWidth
                icon={<RotateCcw className="w-4 h-4" />}
                onClick={onAnotherClueRound}
              >
                Do Another Clue Round First
              </TactileButton>
            </>
          ) : (
            <div className="rounded-2xl bg-white/8 border border-white/15 px-4 py-3 text-center text-xs font-bold text-fuchsia-100/80">
              The host will open voting once everyone’s ready.
            </div>
          )}
        </div>
      </div>

      {/* Players can still peek at their card anytime before voting! */}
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
