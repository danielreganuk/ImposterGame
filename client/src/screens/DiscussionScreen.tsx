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
      <div className="flex-1 flex flex-col px-4 pt-2 pb-1 overflow-y-auto no-scrollbar">
        {/* Hero Discussion Card */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="card-paper-ink rounded-[1.75rem] p-5 text-center"
        >
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E5DEF0] text-[11px] font-bold uppercase tracking-[0.16em] text-[#452F66] mb-2.5">
            <MessageCircle className="w-3.5 h-3.5" />
            <span>Debate Time</span>
          </div>

          <h1 className="font-display font-bold text-3xl text-[#1D1A16] leading-tight">
            Who’s Faking It?
          </h1>
          <p className="mt-1.5 text-xs sm:text-sm font-medium text-[#5E5447] max-w-[275px] mx-auto">
            Question the sketchy clues, defend yourself, and spot the{' '}
            {state.imposterCountInRound === 1
              ? 'Imposter'
              : `${state.imposterCountInRound} Imposters`}
            .
          </p>

          <div className="mt-4 flex items-center justify-center">
            {state.settings.discussionTimeLimit > 0 &&
            state.discussionEndsAt ? (
              <CountdownRing
                endsAt={state.discussionEndsAt}
                totalSeconds={state.settings.discussionTimeLimit}
                serverOffsetMs={serverOffsetMs}
                size={98}
                strokeWidth={7}
                accentColor="#6C5E96"
              />
            ) : (
              <div className="px-4 py-2 rounded-full bg-[#F5EFE4] border border-[#1D1A16]/12 text-xs font-bold text-[#452F66]">
                {state.category?.emoji} {state.category?.name} • Open Discussion
              </div>
            )}
          </div>
        </motion.div>

        {/* Suspects Roster */}
        <div className="mt-4">
          <div className="flex items-center justify-between px-1 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#554769]">
              Players in This Round ({activePlayers.length})
            </span>
            <span className="text-[11px] font-semibold text-[#6E6082]">
              {state.category?.emoji} {state.category?.name}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {activePlayers.map((p) => (
              <div
                key={p.id}
                className="flex items-center gap-2.5 p-2.5 rounded-2xl bg-[#FFFDF9] border border-[#1D1A16]/12 shadow-2xs"
              >
                <PlayerAvatar
                  avatarId={p.avatarId}
                  colorIndex={p.colorIndex}
                  size="sm"
                  isHost={p.isHost}
                  connected={p.connected}
                />
                <span className="font-bold text-sm text-[#1D1A16] truncate">
                  {p.name}
                  {p.id === state.youId ? ' (You)' : ''}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Host Controls */}
        <div className="mt-4 space-y-2 shrink-0">
          {isHost ? (
            <>
              <TactileButton
                variant="primary"
                size="lg"
                fullWidth
                icon={<Vote className="w-5 h-5" />}
                onClick={onStartVoting}
              >
                Start Secret Voting
              </TactileButton>
              <TactileButton
                variant="subtle"
                size="sm"
                fullWidth
                icon={<RotateCcw className="w-4 h-4" />}
                onClick={onAnotherClueRound}
              >
                Do Another Clue Round First
              </TactileButton>
            </>
          ) : (
            <div className="rounded-2xl bg-[#FFFDF9] border border-[#1D1A16]/14 px-4 py-3 text-center text-xs font-semibold text-[#554769]">
              The host will open voting once everyone’s ready.
            </div>
          )}
        </div>
      </div>

      {/* Discreet page-lift peek strip still available before voting */}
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
