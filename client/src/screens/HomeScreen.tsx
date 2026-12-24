import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  Palette,
  RefreshCw,
  Sparkles,
  Users,
} from 'lucide-react';
import { PlayerAvatar } from '../components/PlayerAvatar';
import { TactileButton } from '../components/TactileButton';
import { AVATAR_COUNT, COLOR_COUNT } from '../lib/avatars';
import { haptics } from '../lib/haptics';

interface HomeScreenProps {
  initialName: string;
  initialAvatarId: number;
  initialColorIndex: number;
  initialJoinCode: string;
  busy: boolean;
  error: string | null;
  onCreateRoom: (name: string, avatarId: number, colorIndex: number) => void;
  onJoinRoom: (
    roomCode: string,
    name: string,
    avatarId: number,
    colorIndex: number
  ) => void;
  onOpenHelp: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  initialName,
  initialAvatarId,
  initialColorIndex,
  initialJoinCode,
  busy,
  error,
  onCreateRoom,
  onJoinRoom,
  onOpenHelp,
}) => {
  const [mode, setMode] = useState<'join' | 'host'>(
    initialJoinCode ? 'join' : 'host'
  );
  const [name, setName] = useState(initialName);
  const [roomCode, setRoomCode] = useState(initialJoinCode.toUpperCase());
  const [avatarId, setAvatarId] = useState(initialAvatarId);
  const [colorIndex, setColorIndex] = useState(initialColorIndex);

  const cycleAvatar = () => {
    haptics.light();
    setAvatarId((prev) => (prev + 1) % AVATAR_COUNT);
  };

  const cycleColor = () => {
    haptics.light();
    setColorIndex((prev) => (prev + 1) % COLOR_COUNT);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || busy) return;
    if (mode === 'host') {
      onCreateRoom(name.trim(), avatarId, colorIndex);
    } else {
      onJoinRoom(roomCode.trim().toUpperCase(), name.trim(), avatarId, colorIndex);
    }
  };

  return (
    <div className="flex-1 flex flex-col justify-between px-5 pb-safe pt-2 overflow-y-auto no-scrollbar">
      {/* Editorial Tabletop Brand Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col items-center text-center pt-3"
      >
        <div className="relative mb-3">
          <div className="w-[74px] h-[74px] rounded-[1.35rem] bg-[#D95334] border-2 border-[#1D1A16] shadow-[0_4px_0_#1D1A16] flex items-center justify-center rotate-[-3deg]">
            {/* Printed tabletop mask stamp */}
            <svg viewBox="0 0 80 80" className="w-13 h-13" fill="none">
              <circle cx="40" cy="40" r="29" fill="#FFFDF9" />
              <path
                d="M16 34C23 27 33 29 40 33.5C47 29 57 27 64 34L60 46.5C52.5 50 46 46.5 40 42C34 46.5 27.5 50 20 46.5L16 34Z"
                fill="#1D1A16"
              />
              <ellipse cx="29" cy="39" rx="5.2" ry="3.5" fill="#FFFDF9" />
              <ellipse cx="51" cy="39" rx="5.2" ry="3.5" fill="#FFFDF9" />
              <circle cx="30.5" cy="39" r="1.9" fill="#1D1A16" />
              <circle cx="52.5" cy="39" r="1.9" fill="#1D1A16" />
              <path
                d="M32 55C36 58 44 58 48 55"
                stroke="#1D1A16"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <span className="absolute -bottom-2 -right-8 whitespace-nowrap px-2.5 py-0.5 rounded-full bg-[#E8B243] border-[1.5px] border-[#1D1A16] text-[#1D1A16] font-bold text-[10px] tracking-wider uppercase shadow-[0_2px_0_#1D1A16] rotate-[3deg]">
            3–20 Players
          </span>
        </div>

        <h1 className="font-display font-bold text-[2.85rem] leading-[0.98] tracking-tight text-[#1D1A16] mt-2">
          Imposter
        </h1>
        <p className="mt-2 text-sm font-medium text-[#5E5447] max-w-[275px] leading-snug">
          One secret word. One clever bluffer. Spot who’s faking it before they
          blend in.
        </p>
      </motion.div>

      {/* Main Cardstock Play Panel */}
      <motion.form
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.06, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        onSubmit={handleSubmit}
        className="mt-4 card-paper-ink rounded-[1.75rem] p-4 space-y-4"
      >
        {/* Mode Switcher */}
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-[#EFE8DA] border border-[#1D1A16]/12">
          <button
            type="button"
            onClick={() => {
              haptics.light();
              setMode('host');
            }}
            className={`py-2.5 rounded-xl font-bold text-sm transition cursor-pointer flex items-center justify-center gap-1.5 ${
              mode === 'host'
                ? 'bg-[#1D1A16] text-[#FFFDF9] shadow-xs'
                : 'text-[#5E5447] hover:text-[#1D1A16]'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Host Game</span>
          </button>
          <button
            type="button"
            onClick={() => {
              haptics.light();
              setMode('join');
            }}
            className={`py-2.5 rounded-xl font-bold text-sm transition cursor-pointer flex items-center justify-center gap-1.5 ${
              mode === 'join'
                ? 'bg-[#1D1A16] text-[#FFFDF9] shadow-xs'
                : 'text-[#5E5447] hover:text-[#1D1A16]'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Join Game</span>
          </button>
        </div>

        {/* Avatar & Name Row */}
        <div className="flex items-center gap-3 bg-[#F7F2E8] rounded-2xl p-3 border border-[#1D1A16]/12">
          <button
            type="button"
            onClick={cycleAvatar}
            aria-label="Change character avatar"
            className="relative cursor-pointer"
          >
            <PlayerAvatar
              avatarId={avatarId}
              colorIndex={colorIndex}
              size="lg"
            />
            <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-[#FFFDF9] border-[1.5px] border-[#1D1A16] text-[#1D1A16] flex items-center justify-center shadow-xs">
              <RefreshCw className="w-3 h-3" />
            </span>
          </button>

          <div className="flex-1 min-w-0">
            <label
              htmlFor="player-name-input"
              className="block text-[11px] font-bold uppercase tracking-wider text-[#6B6153] mb-1"
            >
              Your Display Name
            </label>
            <input
              id="player-name-input"
              type="text"
              maxLength={18}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Maya"
              autoComplete="nickname"
              className="w-full bg-[#FFFDF9] border-[1.5px] border-[#1D1A16]/22 focus:border-[#1D1A16] rounded-xl px-3.5 py-2.5 font-bold text-base text-[#1D1A16] placeholder:text-[#A89E8E] outline-none transition"
            />
          </div>

          <button
            type="button"
            onClick={cycleColor}
            aria-label="Change avatar colour"
            title="Change colour"
            className="w-10 h-10 rounded-xl bg-[#FFFDF9] hover:bg-[#EFE8DA] border-[1.5px] border-[#1D1A16]/18 flex items-center justify-center text-[#1D1A16] shrink-0 cursor-pointer transition"
          >
            <Palette className="w-4 h-4" />
          </button>
        </div>

        {/* Join Code Input (Join Mode) */}
        {mode === 'join' && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="overflow-hidden"
          >
            <label
              htmlFor="join-code-input"
              className="block text-[11px] font-bold uppercase tracking-wider text-[#6B6153] mb-1.5"
            >
              6-Character Join Code
            </label>
            <input
              id="join-code-input"
              type="text"
              maxLength={6}
              value={roomCode}
              onChange={(e) =>
                setRoomCode(
                  e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '')
                )
              }
              placeholder="ABC234"
              autoCapitalize="characters"
              autoCorrect="off"
              spellCheck={false}
              className="w-full text-center font-mono-code font-bold text-2xl tracking-[0.35em] bg-[#F7F2E8] border-2 border-[#1D1A16]/25 focus:border-[#1D1A16] rounded-2xl py-3 text-[#1D1A16] placeholder:text-[#BEB4A4] outline-none transition uppercase"
            />
          </motion.div>
        )}

        {error && (
          <div className="rounded-xl bg-[#F6DCD8] border border-[#A82B2B]/35 px-3.5 py-2.5 text-xs font-bold text-[#7A1E1E] text-center">
            {error}
          </div>
        )}

        <TactileButton
          type="submit"
          variant={mode === 'host' ? 'primary' : 'forest'}
          size="lg"
          fullWidth
          disabled={
            busy ||
            !name.trim() ||
            (mode === 'join' && roomCode.trim().length !== 6)
          }
          icon={<ArrowRight className="w-5 h-5" />}
        >
          {busy
            ? 'Connecting...'
            : mode === 'host'
            ? 'Create Private Lobby'
            : 'Join Lobby'}
        </TactileButton>
      </motion.form>

      {/* Bottom Quick Guide */}
      <div className="pt-4 pb-1 flex flex-col items-center gap-2">
        <button
          type="button"
          onClick={() => {
            haptics.light();
            onOpenHelp();
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#FFFDF9] hover:bg-[#FAF3E6] border border-[#1D1A16]/15 text-xs font-bold text-[#3A3228] transition cursor-pointer shadow-2xs"
        >
          <BookOpen className="w-3.5 h-3.5 text-[#D95334]" />
          <span>First time? Learn how to play in 30s</span>
        </button>
        <p className="text-[11px] font-medium text-[#847968]">
          No accounts • 1,240+ words • Play together on phones
        </p>
      </div>
    </div>
  );
};
