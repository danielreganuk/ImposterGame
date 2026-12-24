import React from 'react';
import type { CategoryInfo, PlayerRole } from '@shared/types';
import { SlideRevealCard } from './SlideRevealCard';

interface PeekDrawerProps {
  role: PlayerRole | null;
  secretWord: string | null;
  hint: string | null;
  category: CategoryInfo | null;
  imposterCountInRound: number;
  hasViewed: boolean;
  onRevealed?: () => void;
}

/**
 * Discreet bottom page-lift strip during Clues & Discussion
 * so players can lift slightly to re-check their secret word anytime before voting.
 */
export const PeekDrawer: React.FC<PeekDrawerProps> = ({
  role,
  secretWord,
  hint,
  category,
  imposterCountInRound,
  hasViewed,
  onRevealed,
}) => {
  if (!role) return null;

  return (
    <div className="relative shrink-0 px-4 pb-safe pt-2">
      <SlideRevealCard
        role={role}
        secretWord={secretWord}
        hint={hint}
        category={category}
        imposterCountInRound={imposterCountInRound}
        hasViewed={hasViewed}
        onRevealed={onRevealed}
        compact
      />
    </div>
  );
};
