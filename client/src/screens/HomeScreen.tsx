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
      {/* Playful Hero Brand */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center text-center pt-4"
      >
        <div className="relative mb-3 animate-float-slow">
          <div className="w-20 h-20 rounded-[1.75rem] bg-gradient-to-br from-rose-500 via-pink-500 to-amber-400 p-[3px] shadow-[0_14px_38px_rgba(244,63,94,0.45)] rotate-[-3deg]">
            <div className="w-full h-full rounded-[1.55rem] bg-[#181238] flex items-center justify-center relative overflow-hidden">
              {/* Custom peeking imposter mask emblem */}
              <svg viewBox="0 0 80 80" className="w-14 h-14" fill="none">
                <circle cx="40" cy="40" r="30" fill="#2A1F5D" />
                <path
                  d="M15 35C23 27 33 29 40 34C47 29 57 27 65 35L61 48C53 52 46 48 40 43C34 48 27 52 19 48L15 35Z"
                  fill="#F43F5E"
                />
                <ellipse cx="29" cy="40" rx="5.5" ry="3.8" fill="#FFFBEB" />
                <ellipse cx="51" cy="40" rx="5.5" ry="3.8" fill="#FFFBEB" />
                <circle cx="30.5" cy="40" r="2" fill="#181238" />
                <circle cx="52.5" cy="40" r="2" fill="#181238" />
                <path
                  d="M32 56C36 59 44 59 48 56"
                  stroke="#FDE047"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>
          <div className="absolute -top-2 left-1/2 translate-x-6 whitespace-nowrap px-2.5 py-0.5 rounded-full bg-amber-300 text-[#261400] font-display font-bold text-[11px] shadow-md rotate-[6deg]">
            3–20 PLAYERS
          </div>
        </div>

        <h1 className="font-display font-bold text-[2.65rem] leading-none tracking-tight text-white drop-shadow-[0_4px_16px_rgba(0,0,0,0.4)]">
          IMPOSTER
        </h1>
        <p className="mt-1.5 text-sm font-semibold text-indigo-100/75 max-w-[290px]">
          One secret word. One clever bluffer. Can your group spot who’s faking
          it?
        </p>
      </motion.div>

      {/* Main Play Card */}
      <motion.form
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08 }}
        onSubmit={handleSubmit}
        className="mt-4 bg-white/8 backdrop-blur-xl border border-white/15 rounded-[2rem] p-4 shadow-[0_20px_50px_rgba(0,0,0,0.35)] space-y-4"
      >
        {/* Mode Switcher */}
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-black/30 border border-white/10">
          <button
            type="button"
            onClick={() => {
              haptics.light();
              setMode('host');
            }}
            className={`py-2.5 rounded-xl font-display font-bold text-sm transition cursor-pointer flex items-center justify-center gap-1.5 ${
              mode === 'host'
                ? 'bg-gradient-to-b from-amber-300 to-amber-400 text-[#261400] shadow-md'
                : 'text-white/70 hover:text-white'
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
            className={`py-2.5 rounded-xl font-display font-bold text-sm transition cursor-pointer flex items-center justify-center gap-1.5 ${
              mode === 'join'
                ? 'bg-gradient-to-b from-rose-400 to-rose-500 text-white shadow-md'
                : 'text-white/70 hover:text-white'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Join Game</span>
          </button>
        </div>

        {/* Avatar Picker Row */}
        <div className="flex items-center gap-3.5 bg-black/20 rounded-2xl p-3 border border-white/10">
          <button
            type="button"
            onClick={cycleAvatar}
            aria-label="Change character avatar"
            className="relative group cursor-pointer"
          >
            <PlayerAvatar
              avatarId={avatarId}
              colorIndex={colorIndex}
              size="lg"
            />
            <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-white text-[#181238] flex items-center justify-center shadow">
              <RefreshCw className="w-3.5 h-3.5" />
            </span>
          </button>

          <div className="flex-1 min-w-0">
            <label
              htmlFor="player-name-input"
              className="block text-[11px] font-extrabold uppercase tracking-wider text-white/60 mb-1"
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
              className="w-full bg-white/12 border border-white/20 focus:border-amber-300 focus:bg-white/16 rounded-xl px-3.5 py-2.5 font-bold text-base text-white placeholder:text-white/35 outline-none transition"
            />
          </div>

          <button
            type="button"
            onClick={cycleColor}
            aria-label="Change avatar colour"
            title="Change colour"
            className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/18 border border-white/15 flex items-center justify-center text-white/85 shrink-0 cursor-pointer"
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
              className="block text-[11px] font-extrabold uppercase tracking-wider text-white/60 mb-1.5"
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
              className="w-full text-center font-display font-bold text-3xl tracking-[0.35em] bg-black/30 border-2 border-white/20 focus:border-rose-400 rounded-2xl py-3 text-white placeholder:text-white/20 outline-none transition uppercase"
            />
          </motion.div>
        )}

        {error && (
          <div className="rounded-xl bg-rose-500/20 border border-rose-400/45 px-3.5 py-2.5 text-xs font-bold text-rose-100 text-center">
            {error}
          </div>
        )}

        <TactileButton
          type="submit"
          variant={mode === 'host' ? 'gold' : 'coral'}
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

      {/* Bottom Quick Guide Pill */}
      <div className="pt-4 pb-1 flex flex-col items-center gap-2">
        <button
          type="button"
          onClick={() => {
            haptics.light();
            onOpenHelp();
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/8 hover:bg-white/15 border border-white/12 text-xs font-bold text-white/80 transition cursor-pointer"
        >
          <BookOpen className="w-3.5 h-3.5 text-amber-300" />
          <span>First time? Learn how to play in 30s</span>
        </button>
        <p className="text-[11px] font-semibold text-white/35">
          No accounts • 1,240+ words • Play together on phones
        </p>
      </div>
    </div>
  );
};
