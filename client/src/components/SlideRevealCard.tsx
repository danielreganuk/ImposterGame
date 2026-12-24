import React, { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { ChevronUp, EyeOff, ShieldAlert, Sparkles } from 'lucide-react';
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

/**
 * Tactile "page-lift" secret reveal:
 * A compact cardstock flap rests flush over a small secret slip at the bottom.
 * Lifting the cover upwards by just ~100px peeks discreetly underneath,
 * like lifting the corner of a physical playing card on a table.
 * Releasing drops the cover right back shut.
 */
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
  const maxLift = compact ? 92 : 114;
  const revealThreshold = 0.34;

  const liftY = useMotionValue(0);
  const smoothY = useSpring(liftY, {
    stiffness: 460,
    damping: 36,
    mass: 0.7,
  });

  const [isRevealed, setIsRevealed] = useState(false);

  const isDraggingRef = useRef<boolean>(false);
  const startYRef = useRef<number>(0);
  const revealedThisDragRef = useRef<boolean>(false);

  // Secret underneath stays blurred/masked until the flap actually lifts
  const secretOpacity = useTransform(
    smoothY,
    [-12, -maxLift * 0.45],
    [0, 1]
  );
  const coverShadowOpacity = useTransform(smoothY, [0, -maxLift], [0, 1]);
  const coverTilt = useTransform(smoothY, [0, -maxLift], [0, -1.2]);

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
    const deltaY = e.clientY - startYRef.current; // negative when lifting UP
    const clamped =
      deltaY > 0
        ? Math.min(8, deltaY * 0.14)
        : Math.max(-maxLift, deltaY);
    liftY.set(clamped);

    const progress = Math.max(0, -clamped / maxLift);
    if (progress >= revealThreshold && !revealedThisDragRef.current) {
      revealedThisDragRef.current = true;
      setIsRevealed(true);
      haptics.reveal();
      sound.cardSlide();
      onRevealed?.();
    } else if (progress < revealThreshold * 0.65 && revealedThisDragRef.current) {
      revealedThisDragRef.current = false;
      setIsRevealed(false);
    }
  };

  const handleRelease = () => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    setIsRevealed(false);
    revealedThisDragRef.current = false;
    liftY.set(0);
  };

  return (
    <div
      className={`relative w-full select-none ${
        compact ? 'h-[90px]' : 'h-[116px]'
      }`}
    >
      {/* UNDERNEATH LAYER: Small, private letterpress slip revealed only as the page lifts */}
      <div
        className={`absolute inset-0 rounded-2xl border-2 overflow-hidden flex items-center justify-center px-4 text-center ${
          isImposter
            ? 'bg-[#3A161A] border-[#1D1A16] text-[#F7EFE4]'
            : 'bg-[#FFFDF9] border-[#1D1A16] text-[#1D1A16]'
        }`}
      >
        <motion.div
          style={{ opacity: secretOpacity }}
          className={`w-full flex flex-col items-center justify-center transition-[filter] duration-150 ${
            isRevealed ? 'blur-0' : 'blur-sm'
          }`}
        >
          {isImposter ? (
            <>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#E8B243]">
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>You are the</span>
              </div>
              <div className="font-display font-bold text-2xl sm:text-[1.7rem] leading-tight tracking-tight text-[#FFFDF9] mt-0.5">
                IMPOSTER!
              </div>
              {hint ? (
                <div className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#F4D99B]">
                  <Sparkles className="w-3 h-3 shrink-0" />
                  <span className="truncate">Hint: “{hint}”</span>
                </div>
              ) : (
                <p className="text-[11px] font-medium text-[#E9CFCB] mt-0.5">
                  Blend in — you only know {category?.name ?? 'the category'}
                  {imposterCountInRound > 1
                    ? ` (${imposterCountInRound} Imposters)`
                    : ''}
                </p>
              )}
            </>
          ) : (
            <>
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#7A6F5E]">
                Secret Word
              </span>
              <div
                data-testid="secret-word-value"
                className="font-display font-bold text-2xl sm:text-[1.75rem] leading-tight text-[#1D1A16] mt-0.5 truncate max-w-full"
              >
                {secretWord}
              </div>
              {!compact && (
                <span className="text-[11px] font-medium text-[#7A6F5E] mt-0.5">
                  Keep your clue subtle
                </span>
              )}
            </>
          )}
        </motion.div>
      </div>

      {/* TOP LAYER: Tactile cardstock flap that lifts up slightly to peek underneath */}
      <motion.div
        data-testid="slide-reveal-card"
        style={{ y: smoothY, rotate: coverTilt }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handleRelease}
        onPointerCancel={handleRelease}
        onLostPointerCapture={handleRelease}
        className="absolute inset-0 z-20 touch-none cursor-grab active:cursor-grabbing rounded-2xl bg-[#23201C] border-2 border-[#1D1A16] text-[#F5EFE4] flex flex-col items-center justify-center px-4"
      >
        {/* Realistic paper-lift shadow cast under the bottom edge as it rises */}
        <motion.div
          style={{ opacity: coverShadowOpacity }}
          className="pointer-events-none absolute -bottom-3 inset-x-3 h-4 rounded-full bg-black/45 blur-md"
        />

        {/* Subtle tactile notch & dashed perforation line */}
        <div className="absolute top-2.5 w-10 h-1 rounded-full bg-[#F5EFE4]/30" />
        <div className="pointer-events-none absolute inset-x-4 bottom-2 border-b border-dashed border-[#F5EFE4]/18" />

        {compact ? (
          <div className="flex items-center gap-2 pt-1.5">
            <ChevronUp className="w-4 h-4 text-[#E8B243] animate-gentle-bob" />
            <span className="text-sm font-bold tracking-tight text-[#F5EFE4]">
              Lift gently to peek your card
            </span>
            <ChevronUp className="w-4 h-4 text-[#E8B243] animate-gentle-bob" />
          </div>
        ) : (
          <div className="flex flex-col items-center text-center pt-2">
            <div className="inline-flex items-center gap-1.5 text-[#E8B243] mb-0.5">
              <ChevronUp className="w-4 h-4 animate-gentle-bob" />
              <span className="font-display font-bold text-lg text-[#F5EFE4] tracking-tight">
                Lift Edge to Peek
              </span>
              <ChevronUp className="w-4 h-4 animate-gentle-bob" />
            </div>
            <p className="text-[11px] font-medium text-[#F5EFE4]/65 flex items-center gap-1.5">
              <EyeOff className="w-3 h-3" />
              <span>
                {hasViewed
                  ? 'Slide up slightly to re-check • Drops shut on release'
                  : 'Slide up slightly & hold • Drops shut when you let go'}
              </span>
            </p>
          </div>
        )}
      </motion.div>
    </div>
  );
};
