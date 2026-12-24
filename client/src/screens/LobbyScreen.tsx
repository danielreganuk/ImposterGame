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
      {/* Printed Ticket Join Code Card */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="card-paper-ink rounded-[1.5rem] p-4 shrink-0"
      >
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#6B6153]">
            Room Join Code
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={copyCode}
              className="px-2.5 py-1 rounded-full bg-[#EFE8DA] hover:bg-[#E5DCCB] border border-[#1D1A16]/15 text-[11px] font-bold text-[#1D1A16] inline-flex items-center gap-1 transition cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3 h-3 text-[#255C43]" />
                  <span>Copied</span>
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
              className="px-2.5 py-1 rounded-full bg-[#255C43] hover:bg-[#1E4D38] text-[11px] font-bold text-[#FFFDF9] inline-flex items-center gap-1 transition cursor-pointer"
            >
              <Share2 className="w-3 h-3" />
              <span>Share</span>
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={copyCode}
          className="w-full py-2 text-center font-mono-code font-bold text-4xl tracking-[0.26em] text-[#1D1A16] cursor-pointer select-all"
        >
          {state.roomCode}
        </button>

        {/* Compact Settings Summary Tags */}
        <div className="mt-2 pt-2.5 border-t border-dashed border-[#1D1A16]/15 flex flex-wrap items-center justify-center gap-1.5">
          <span className="px-2.5 py-1 rounded-full bg-[#F6DCD5] text-[11px] font-bold text-[#7A2B18]">
            {state.settings.imposterCount}{' '}
            {state.settings.imposterCount === 1 ? 'Imposter' : 'Imposters'}
          </span>
          <span className="px-2.5 py-1 rounded-full bg-[#F5E7C6] text-[11px] font-bold text-[#6B4A09]">
            {roundsLabel}
          </span>
          <span className="px-2.5 py-1 rounded-full bg-[#DCEAD9] text-[11px] font-bold text-[#1D4E37]">
            {contentLabel}
          </span>
          {state.settings.imposterHint && (
            <span className="px-2.5 py-1 rounded-full bg-[#E5E0EE] text-[11px] font-bold text-[#3D2E5E]">
              Hint On
            </span>
          )}
        </div>
      </motion.div>

      {/* Players Header */}
      <div className="mt-4 mb-2 flex items-center justify-between px-1 shrink-0">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-[#255C43]" />
          <h2 className="font-display font-bold text-lg text-[#1D1A16]">
            Players ({state.players.length}/20)
          </h2>
        </div>
        {isHost ? (
          <span className="text-[11px] font-semibold text-[#5C6B5E]">
            Tap a player to manage
          </span>
        ) : (
          <span className="text-[11px] font-semibold text-[#5C6B5E]">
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
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                type="button"
                disabled={!clickable}
                onClick={() => clickable && onSelectPlayerForMenu(p)}
                className={`flex items-center gap-2.5 p-2.5 rounded-2xl border-[1.5px] text-left transition ${
                  isYou
                    ? 'bg-[#FFFDF9] border-[#1D1A16] shadow-[0_3px_0_#1D1A16]'
                    : 'bg-[#FFFDF9]/85 border-[#1D1A16]/14 shadow-2xs'
                } ${
                  clickable
                    ? 'hover:bg-[#FFFDF9] hover:border-[#1D1A16]/40 cursor-pointer active:scale-[0.98]'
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
                  <div className="font-bold text-sm text-[#1D1A16] truncate flex items-center gap-1">
                    <span className="truncate">{p.name}</span>
                    {isYou && (
                      <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-[#DCEAD9] text-[#1D4E37] shrink-0">
                        You
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] font-medium text-[#6B6153] truncate">
                    {!p.connected
                      ? 'Reconnecting...'
                      : p.isHost
                      ? 'Lobby Host'
                      : 'Ready'}
                  </div>
                </div>
                {clickable && (
                  <MoreHorizontal className="w-4 h-4 text-[#8B8173] shrink-0" />
                )}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="pt-2 space-y-2.5 shrink-0">
        {isHost ? (
          <div className="flex gap-2.5">
            <TactileButton
              variant="paper"
              size="md"
              icon={<SlidersHorizontal className="w-4 h-4" />}
              onClick={onOpenSettings}
              className="shrink-0"
            >
              Settings
            </TactileButton>
            <TactileButton
              variant="forest"
              size="md"
              fullWidth
              disabled={!canStart}
              icon={<Play className="w-4 h-4 fill-current" />}
              onClick={onStartGame}
            >
              {canStart ? 'Start Game' : `Need ${3 - connectedCount} More`}
            </TactileButton>
          </div>
        ) : (
          <div className="rounded-2xl bg-[#FFFDF9] border border-[#1D1A16]/15 px-4 py-3.5 text-center flex items-center justify-center gap-2 shadow-2xs">
            <Crown className="w-4 h-4 text-[#C9881E] shrink-0" />
            <span className="text-sm font-semibold text-[#3A3228]">
              Waiting for{' '}
              <span className="font-bold text-[#1D1A16]">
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
