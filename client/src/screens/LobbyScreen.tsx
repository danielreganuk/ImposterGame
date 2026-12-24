import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Check,
  Copy,
  Crown,
  MoreHorizontal,
  Play,
  Share2,
  SlidersHorizontal,
  Users,
} from 'lucide-react';
import type { ClientGameState, PublicPlayer } from '@shared/types';
import { PlayerAvatar } from '../components/PlayerAvatar';
import { TactileButton } from '../components/TactileButton';
import { haptics } from '../lib/haptics';

interface LobbyScreenProps {
  state: ClientGameState;
  onStartGame: () => void;
  onOpenSettings: () => void;
  onSelectPlayerForMenu: (player: PublicPlayer) => void;
}

export const LobbyScreen: React.FC<LobbyScreenProps> = ({
  state,
  onStartGame,
  onOpenSettings,
  onSelectPlayerForMenu,
}) => {
  const [copied, setCopied] = useState(false);

  const isHost = state.youId === state.hostId;
  const connectedCount = state.players.filter((p) => p.connected).length;
  const canStart = connectedCount >= 3;

  const shareUrl = `${window.location.origin}/?code=${state.roomCode}`;

  const copyCode = async () => {
    haptics.tap();
    try {
      await navigator.clipboard.writeText(state.roomCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  const shareInvite = async () => {
    haptics.tap();
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Join my Imposter game!',
          text: `Join our Imposter party lobby with code ${state.roomCode}`,
          url: shareUrl,
        });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  const contentLabel =
    state.settings.contentRating === 'family'
      ? 'Family'
      : state.settings.contentRating === 'adult'
      ? '18+ Adult'
      : 'All Packs';

  const roundsLabel =
    state.settings.totalRounds === 0
      ? 'Endless'
      : `${state.settings.totalRounds} Rounds`;

  return (
    <div className="flex-1 flex flex-col px-4 pb-safe pt-1 min-h-0">
      {/* Ticket-Style Join Code Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative rounded-[1.75rem] bg-gradient-to-br from-white/15 to-white/6 border border-white/20 p-4 shadow-xl backdrop-blur-md shrink-0"
      >
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-sky-200/80">
            Room Join Code
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={copyCode}
              className="px-2.5 py-1 rounded-full bg-white/12 hover:bg-white/20 text-[11px] font-bold text-white inline-flex items-center gap-1 transition cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3 h-3 text-emerald-300" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span>Copy</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={shareInvite}
              className="px-2.5 py-1 rounded-full bg-sky-400/25 hover:bg-sky-400/35 border border-sky-300/30 text-[11px] font-bold text-sky-100 inline-flex items-center gap-1 transition cursor-pointer"
            >
              <Share2 className="w-3 h-3" />
              <span>Share</span>
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={copyCode}
          className="w-full py-1.5 text-center font-display font-bold text-4xl sm:text-[2.75rem] tracking-[0.26em] text-white drop-shadow-[0_3px_10px_rgba(0,0,0,0.35)] cursor-pointer select-all"
        >
          {state.roomCode}
        </button>

        {/* Compact Settings Summary Chips */}
        <div className="mt-2.5 pt-2.5 border-t border-white/12 flex flex-wrap items-center justify-center gap-1.5">
          <span className="px-2.5 py-1 rounded-full bg-rose-500/25 border border-rose-300/25 text-[11px] font-bold text-rose-100">
            {state.settings.imposterCount}{' '}
            {state.settings.imposterCount === 1 ? 'Imposter' : 'Imposters'}
          </span>
          <span className="px-2.5 py-1 rounded-full bg-amber-400/20 border border-amber-300/25 text-[11px] font-bold text-amber-100">
            {roundsLabel}
          </span>
          <span className="px-2.5 py-1 rounded-full bg-emerald-400/20 border border-emerald-300/25 text-[11px] font-bold text-emerald-100">
            {contentLabel}
          </span>
          {state.settings.imposterHint && (
            <span className="px-2.5 py-1 rounded-full bg-violet-400/25 border border-violet-300/25 text-[11px] font-bold text-violet-100">
              Hint On
            </span>
          )}
        </div>
      </motion.div>

      {/* Players Header */}
      <div className="mt-4 mb-2 flex items-center justify-between px-1 shrink-0">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-sky-300" />
          <h2 className="font-display font-bold text-lg text-white">
            Players ({state.players.length}/20)
          </h2>
        </div>
        {isHost ? (
          <span className="text-[11px] font-bold text-white/55">
            Tap a player to manage
          </span>
        ) : (
          <span className="text-[11px] font-bold text-sky-200/75">
            Waiting for host...
          </span>
        )}
      </div>

      {/* Live Connected Player Grid */}
      <div className="flex-1 overflow-y-auto no-scrollbar pb-3">
        <div className="grid grid-cols-2 gap-2.5">
          {state.players.map((p) => {
            const isYou = p.id === state.youId;
            const clickable = isHost && !isYou;
            return (
              <motion.button
                key={p.id}
                layout
                initial={{ opacity: 0, scale: 0.88 }}
                animate={{ opacity: 1, scale: 1 }}
                type="button"
                disabled={!clickable}
                onClick={() => clickable && onSelectPlayerForMenu(p)}
                className={`flex items-center gap-2.5 p-2.5 rounded-2xl border text-left transition ${
                  isYou
                    ? 'bg-sky-400/18 border-sky-300/45 shadow-md'
                    : 'bg-white/8 border-white/12'
                } ${
                  clickable
                    ? 'hover:bg-white/15 cursor-pointer active:scale-[0.98]'
                    : 'cursor-default'
                }`}
              >
                <PlayerAvatar
                  avatarId={p.avatarId}
                  colorIndex={p.colorIndex}
                  size="sm"
                  isHost={p.isHost}
                  connected={p.connected}
                />
                <div className="min-w-0 flex-1">
                  <div className="font-bold text-sm text-white truncate flex items-center gap-1">
                    <span className="truncate">{p.name}</span>
                    {isYou && (
                      <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-sky-400/30 text-sky-100 shrink-0">
                        YOU
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] font-semibold text-white/50 truncate">
                    {!p.connected
                      ? 'Reconnecting...'
                      : p.isHost
                      ? 'Lobby Host'
                      : 'Ready'}
                  </div>
                </div>
                {clickable && (
                  <MoreHorizontal className="w-4 h-4 text-white/45 shrink-0" />
                )}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="pt-2 space-y-2.5 shrink-0">
        {isHost ? (
          <>
            <div className="flex gap-2.5">
              <TactileButton
                variant="glass"
                size="md"
                icon={<SlidersHorizontal className="w-4 h-4" />}
                onClick={onOpenSettings}
                className="shrink-0"
              >
                Settings
              </TactileButton>
              <TactileButton
                variant="emerald"
                size="md"
                fullWidth
                disabled={!canStart}
                icon={<Play className="w-5 h-5 fill-current" />}
                onClick={onStartGame}
              >
                {canStart
                  ? 'Start Game'
                  : `Need ${3 - connectedCount} More`}
              </TactileButton>
            </div>
          </>
        ) : (
          <div className="rounded-2xl bg-white/8 border border-white/15 px-4 py-3.5 text-center flex items-center justify-center gap-2">
            <Crown className="w-4 h-4 text-amber-300 shrink-0" />
            <span className="text-sm font-bold text-white/85">
              Waiting for{' '}
              <span className="text-amber-300">
                {state.players.find((p) => p.isHost)?.name ?? 'Host'}
              </span>{' '}
              to start the game...
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
