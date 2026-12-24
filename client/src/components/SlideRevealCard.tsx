import React, { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { ChevronsUp, Eye, EyeOff, ShieldAlert, Sparkles } from 'lucide-react';
import type { CategoryInfo, PlayerRole } from '@shared/types';
import { haptics } from '../lib/haptics';
import { sound } from '../lib/sound';

interface SlideRevealCardProps {
  role: PlayerRole;
  secretWord: string | null;
  hint: string | null;
  category: CategoryInfo | null;
  imposterCountInRound: number;
  hasViewed: boolean;
  onRevealed?: () => void;
  /** Compact mode used when tucked at the bottom of Clues/Discussion screens */
  compact?: boolean;
}

const MAX_PULL = 225;
const REVEAL_THRESHOLD = 0.38;

export const SlideRevealCard: React.FC<SlideRevealCardProps> = ({
  role,
  secretWord,
  hint,
  category,
  imposterCountInRound,
  hasViewed,
  onRevealed,
  compact = false,
}) => {
  const pullY = useMotionValue(0);
  const smoothY = useSpring(pullY, {
    stiffness: 420,
    damping: 34,
    mass: 0.75,
  });

  const [isRevealed, setIsRevealed] = useState(false);

  const isDraggingRef = useRef<boolean>(false);
  const startYRef = useRef<number>(0);
  const revealedThisDragRef = useRef<boolean>(false);

  // Derived visual transforms
  const cardScale = useTransform(smoothY, [0, -MAX_PULL], [0.97, 1.02]);
  const contentOpacity = useTransform(
    smoothY,
    [-MAX_PULL * 0.2, -MAX_PULL * 0.55],
    [0, 1]
  );
  const coverOpacity = useTransform(
    smoothY,
    [0, -MAX_PULL * 0.38],
    [1, 0]
  );
  const glowOpacity = useTransform(smoothY, [0, -MAX_PULL], [0, 0.9]);

  const isImposter = role === 'imposter';

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    startYRef.current = e.clientY;
    revealedThisDragRef.current = false;
    isDraggingRef.current = true;
    haptics.light();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const deltaY = e.clientY - startYRef.current; // negative when sliding UP
    // Rubber-band slightly if pulling downward, smooth clamp upwards
    const clamped =
      deltaY > 0
        ? Math.min(14, deltaY * 0.18)
        : Math.max(-MAX_PULL, deltaY);
    pullY.set(clamped);

    const progress = Math.max(0, -clamped / MAX_PULL);
    if (progress >= REVEAL_THRESHOLD && !revealedThisDragRef.current) {
      revealedThisDragRef.current = true;
      setIsRevealed(true);
      haptics.reveal();
      sound.cardSlide();
      onRevealed?.();
    } else if (progress < REVEAL_THRESHOLD * 0.7 && revealedThisDragRef.current) {
      revealedThisDragRef.current = false;
      setIsRevealed(false);
    }
  };

  const handleRelease = () => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    setIsRevealed(false);
    revealedThisDragRef.current = false;
    pullY.set(0);
  };

  return (
    <div
      className={`relative w-full select-none ${
        compact ? 'h-[72px]' : 'h-[155px]'
      }`}
    >
      {/* Ambient spotlight glow behind card as it rises */}
      <motion.div
        style={{ opacity: glowOpacity }}
        className={`pointer-events-none fixed inset-0 z-20 ${
          isImposter
            ? 'bg-gradient-to-t from-rose-950/90 via-rose-950/55 to-transparent'
            : 'bg-gradient-to-t from-emerald-950/90 via-teal-950/50 to-transparent'
        }`}
      />

      {/* Interactive draggable card anchored at the bottom */}
      <motion.div
        data-testid="slide-reveal-card"
        style={{ y: smoothY, scale: cardScale }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handleRelease}
        onPointerCancel={handleRelease}
        onLostPointerCapture={handleRelease}
        className={`absolute left-0 right-0 z-30 touch-none cursor-grab active:cursor-grabbing ${
          compact ? 'top-0 h-[310px]' : 'top-0 h-[355px]'
        }`}
      >
        <div
          className={`relative w-full h-full rounded-[2rem] overflow-hidden border-2 shadow-[0_-12px_45px_rgba(0,0,0,0.55)] transition-colors duration-200 ${
            isRevealed
              ? isImposter
                ? 'border-rose-400/80 bg-gradient-to-b from-[#3A0A1B] via-[#590D27] to-[#240610]'
                : 'border-amber-200/85 bg-gradient-to-b from-[#FFFDF7] via-[#FFF6DF] to-[#FCECC5]'
              : 'border-white/25 bg-gradient-to-b from-[#173A3D] via-[#10292B] to-[#091A1C]'
          }`}
        >
          {/* Decorative top grip handle (always visible) */}
          <div className="pt-3 pb-2 flex flex-col items-center justify-center relative z-20">
            <div
              className={`w-14 h-1.5 rounded-full transition-colors ${
                isRevealed
                  ? isImposter
                    ? 'bg-rose-300/60'
                    : 'bg-amber-900/25'
                  : 'bg-white/40'
              }`}
            />
          </div>

          {/* Concealed Cover Face (fades out as player drags up) */}
          <motion.div
            style={{ opacity: coverOpacity }}
            className={`absolute inset-x-0 top-6 flex flex-col items-center text-center px-6 pointer-events-none z-10 ${
              compact ? 'pt-0.5' : 'pt-3'
            }`}
          >
            {compact ? (
              <div className="flex items-center gap-2.5 text-white/90">
                <ChevronsUp className="w-5 h-5 text-amber-300 animate-bounce" />
                <span className="font-display font-bold text-sm tracking-wide">
                  Slide up &amp; hold to peek your card
                </span>
                <ChevronsUp className="w-5 h-5 text-amber-300 animate-bounce" />
              </div>
            ) : (
              <>
                <motion.div
                  animate={{ y: [0, -6, 0] }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className="w-11 h-11 rounded-2xl bg-emerald-400/20 border border-emerald-300/35 flex items-center justify-center mb-2.5 shadow-inner"
                >
                  <ChevronsUp className="w-6 h-6 text-emerald-200" />
                </motion.div>
                <p className="font-display font-bold text-xl text-white tracking-wide">
                  Slide Up to Peek
                </p>
                <p className="text-xs font-semibold text-emerald-100/70 mt-1 flex items-center gap-1.5">
                  <EyeOff className="w-3.5 h-3.5" />
                  <span>
                    {hasViewed
                      ? 'Peek again anytime • Releases back down automatically'
                      : 'Hold up to view • Slides back down when released'}
                  </span>
                </p>
              </>
            )}
          </motion.div>

          {/* Revealed Secret Face (strictly visible only while pulled up!) */}
          <motion.div
            style={{ opacity: contentOpacity }}
            className={`absolute inset-x-0 top-7 bottom-0 px-6 pb-8 flex flex-col items-center justify-start pt-3 text-center pointer-events-none ${
              !isRevealed ? 'blur-md' : 'blur-0'
            } transition-[filter] duration-150`}
          >
            {/* Shimmer sheen */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              <div className="w-1/2 h-full bg-gradient-to-r from-transparent via-white/15 to-transparent animate-shimmer" />
            </div>

            {isImposter ? (
              <div className="flex flex-col items-center w-full">
                <div className="w-14 h-14 rounded-2xl bg-rose-500/25 border-2 border-rose-400/60 flex items-center justify-center mb-2.5 shadow-[0_0_30px_rgba(244,63,94,0.45)]">
                  <ShieldAlert className="w-8 h-8 text-rose-200" />
                </div>

                <span className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-rose-300 mb-1">
                  Secret Role
                </span>
                <h2 className="font-display font-bold text-3xl sm:text-4xl text-white tracking-wide drop-shadow-[0_2px_12px_rgba(244,63,94,0.5)]">
                  IMPOSTER!
                </h2>

                {category && (
                  <div className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-black/35 border border-rose-300/30 text-xs font-bold text-rose-100">
                    <span>{category.emoji}</span>
                    <span>Category: {category.name}</span>
                  </div>
                )}

                {hint ? (
                  <div className="mt-3 w-full rounded-2xl bg-amber-400/18 border border-amber-300/45 px-4 py-2.5">
                    <div className="text-[10px] font-extrabold uppercase tracking-widest text-amber-200 mb-0.5 flex items-center justify-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      <span>Imposter Hint</span>
                    </div>
                    <p className="font-display font-semibold text-base text-amber-50">
                      “{hint}”
                    </p>
                  </div>
                ) : (
                  <p className="mt-3 text-xs sm:text-sm text-rose-100/80 font-medium max-w-[260px] leading-relaxed">
                    You don’t know the secret word. Listen carefully and bluff
                    your way in!
                    {imposterCountInRound > 1
                      ? ` (${imposterCountInRound} Imposters this round)`
                      : ''}
                  </p>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center w-full text-[#1F1607]">
                {category && (
                  <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-amber-900/10 border border-amber-900/15 text-xs font-extrabold uppercase tracking-wider text-amber-950/80 mb-3">
                    <span>{category.emoji}</span>
                    <span>{category.name}</span>
                  </div>
                )}

                <span className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-amber-800/70 mb-1">
                  Secret Word
                </span>

                <div className="w-full rounded-2xl bg-white/85 border-2 border-amber-400/60 px-4 py-4 shadow-[0_6px_20px_rgba(180,83,9,0.12)]">
                  <h2
                    data-testid="secret-word-value"
                    className="font-display font-bold text-3xl sm:text-4xl text-[#1A1307] leading-tight break-words"
                  >
                    {secretWord}
                  </h2>
                </div>

                <p className="mt-3 text-xs font-bold text-amber-950/65 max-w-[260px] flex items-center justify-center gap-1.5">
                  <Eye className="w-3.5 h-3.5 shrink-0" />
                  <span>Give a clever clue — don’t make it too obvious!</span>
                </p>
              </div>
            )}
          </motion.div>
        </div>
      </motion.div>

      {/* Bottom velvet security lip so the card looks tucked into a real sleeve */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-5 bg-gradient-to-t from-black/65 to-transparent z-30" />
    </div>
  );
};
