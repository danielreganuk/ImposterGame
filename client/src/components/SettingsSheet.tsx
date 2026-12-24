import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Clock,
  Flame,
  Lightbulb,
  SlidersHorizontal,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import type {
  CategoryInfo,
  ContentRating,
  HostSettings,
} from '@shared/types';
import { TactileButton } from './TactileButton';
import { haptics } from '../lib/haptics';

interface SettingsSheetProps {
  open: boolean;
  onClose: () => void;
  settings: HostSettings;
  categories: CategoryInfo[];
  playerCount: number;
  onUpdate: (patch: Partial<HostSettings>) => void;
}

const ROUND_OPTIONS = [
  { label: '3', value: 3 },
  { label: '5', value: 5 },
  { label: '8', value: 8 },
  { label: '10', value: 10 },
  { label: '∞', value: 0 },
];

const CLUE_TIMER_OPTIONS = [
  { label: 'Off', value: 0 },
  { label: '15s', value: 15 },
  { label: '30s', value: 30 },
  { label: '45s', value: 45 },
  { label: '60s', value: 60 },
];

const DISCUSSION_TIMER_OPTIONS = [
  { label: 'Off', value: 0 },
  { label: '1m', value: 60 },
  { label: '2m', value: 120 },
  { label: '3m', value: 180 },
  { label: '5m', value: 300 },
];

const CONTENT_OPTIONS: Array<{ label: string; value: ContentRating }> = [
  { label: 'Family', value: 'family' },
  { label: 'Mix (All)', value: 'all' },
  { label: 'Adults 18+', value: 'adult' },
];

export const SettingsSheet: React.FC<SettingsSheetProps> = ({
  open,
  onClose,
  settings,
  categories,
  playerCount,
  onUpdate,
}) => {
  const maxImposters = playerCount < 5 ? 1 : playerCount < 7 ? 2 : 3;

  const visibleCategories = categories.filter((c) => {
    if (settings.contentRating === 'family') return !c.isAdult;
    if (settings.contentRating === 'adult') return c.isAdult;
    return true;
  });

  const isAllSelected = settings.selectedCategories.length === 0;

  const toggleCategory = (catId: string) => {
    haptics.light();
    if (isAllSelected) {
      onUpdate({ selectedCategories: [catId] });
      return;
    }
    const exists = settings.selectedCategories.includes(catId);
    const next = exists
      ? settings.selectedCategories.filter((id) => id !== catId)
      : [...settings.selectedCategories, catId];
    onUpdate({ selectedCategories: next });
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-[#1D1A16]/65 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 34 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[430px] max-h-[90dvh] bg-[#F7F2E8] text-[#1D1A16] border-t-2 sm:border-2 border-[#1D1A16] rounded-t-[1.75rem] sm:rounded-[1.75rem] flex flex-col overflow-hidden shadow-2xl"
          >
            {/* Header */}
            <div className="px-5 pt-5 pb-3.5 flex items-center justify-between border-b border-[#1D1A16]/12 shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#E8B243] border-[1.5px] border-[#1D1A16] flex items-center justify-center text-[#1D1A16]">
                  <SlidersHorizontal className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="font-display font-bold text-xl text-[#1D1A16] leading-tight">
                    Game Settings
                  </h2>
                  <p className="text-[11px] font-medium text-[#6B6153]">
                    Customise rules for your group
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-9 h-9 rounded-full bg-[#1D1A16]/8 hover:bg-[#1D1A16]/14 flex items-center justify-center text-[#1D1A16] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="p-5 space-y-5 overflow-y-auto no-scrollbar">
              {/* Number of Imposters */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-[#544B3F] flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-[#D95334]" />
                    <span>Number of Imposters</span>
                  </label>
                  <span className="text-[11px] font-medium text-[#7A6F5E]">
                    Max {maxImposters} for {Math.max(playerCount, 3)} players
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {[1, 2, 3].map((count) => {
                    const active = settings.imposterCount === count;
                    const disabled = count > maxImposters;
                    return (
                      <button
                        key={count}
                        type="button"
                        disabled={disabled}
                        onClick={() => {
                          haptics.light();
                          onUpdate({ imposterCount: count });
                        }}
                        className={`py-2.5 rounded-xl font-bold text-sm border-[1.5px] transition cursor-pointer ${
                          active
                            ? 'bg-[#D95334] text-[#FFFDF9] border-[#1D1A16] shadow-[0_3px_0_#1D1A16]'
                            : 'bg-[#FFFDF9] text-[#1D1A16] border-[#1D1A16]/15 hover:border-[#1D1A16]/35'
                        } ${disabled ? 'opacity-35 cursor-not-allowed' : ''}`}
                      >
                        {count} {count === 1 ? 'Imposter' : 'Imposters'}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Number of Rounds */}
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-[#544B3F] mb-2 flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-[#C9881E]" />
                  <span>Rounds per Match</span>
                </label>
                <div className="grid grid-cols-5 gap-1.5">
                  {ROUND_OPTIONS.map((opt) => {
                    const active = settings.totalRounds === opt.value;
                    return (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => {
                          haptics.light();
                          onUpdate({ totalRounds: opt.value });
                        }}
                        className={`py-2 rounded-xl font-bold text-sm border-[1.5px] transition cursor-pointer ${
                          active
                            ? 'bg-[#E8B243] text-[#1D1A16] border-[#1D1A16] shadow-[0_3px_0_#1D1A16]'
                            : 'bg-[#FFFDF9] text-[#1D1A16] border-[#1D1A16]/15 hover:border-[#1D1A16]/35'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Timers */}
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-[#544B3F] mb-2 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#2F6F73]" />
                    <span>Clue Time Limit</span>
                  </label>
                  <div className="grid grid-cols-5 gap-1.5">
                    {CLUE_TIMER_OPTIONS.map((opt) => {
                      const active = settings.clueTimeLimit === opt.value;
                      return (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={() => {
                            haptics.light();
                            onUpdate({ clueTimeLimit: opt.value });
                          }}
                          className={`py-2 rounded-xl font-bold text-xs border-[1.5px] transition cursor-pointer ${
                            active
                              ? 'bg-[#1D1A16] text-[#FFFDF9] border-[#1D1A16]'
                              : 'bg-[#FFFDF9] text-[#1D1A16] border-[#1D1A16]/15'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-[#544B3F] mb-2 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#6C5E96]" />
                    <span>Discussion Time Limit</span>
                  </label>
                  <div className="grid grid-cols-5 gap-1.5">
                    {DISCUSSION_TIMER_OPTIONS.map((opt) => {
                      const active = settings.discussionTimeLimit === opt.value;
                      return (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={() => {
                            haptics.light();
                            onUpdate({ discussionTimeLimit: opt.value });
                          }}
                          className={`py-2 rounded-xl font-bold text-xs border-[1.5px] transition cursor-pointer ${
                            active
                              ? 'bg-[#1D1A16] text-[#FFFDF9] border-[#1D1A16]'
                              : 'bg-[#FFFDF9] text-[#1D1A16] border-[#1D1A16]/15'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Toggles */}
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    haptics.light();
                    onUpdate({ imposterHint: !settings.imposterHint });
                  }}
                  className="w-full p-3.5 rounded-2xl bg-[#FFFDF9] border border-[#1D1A16]/14 flex items-center justify-between gap-3 text-left cursor-pointer hover:border-[#1D1A16]/30 transition"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#F4E6C4] text-[#8A5A0A] flex items-center justify-center shrink-0">
                      <Lightbulb className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-bold text-sm text-[#1D1A16]">
                        Imposter Hint
                      </div>
                      <div className="text-[11px] text-[#6B6153]">
                        Gives the Imposter a subtle clue to help bluff
                      </div>
                    </div>
                  </div>
                  <div
                    className={`w-12 h-7 rounded-full p-1 transition-colors shrink-0 border border-[#1D1A16]/20 ${
                      settings.imposterHint ? 'bg-[#255C43]' : 'bg-[#DDD5C5]'
                    }`}
                  >
                    <div
                      className={`w-4.5 h-4.5 rounded-full bg-[#FFFDF9] shadow-xs transition-transform ${
                        settings.imposterHint ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    haptics.light();
                    onUpdate({
                      competitiveScoring: !settings.competitiveScoring,
                    });
                  }}
                  className="w-full p-3.5 rounded-2xl bg-[#FFFDF9] border border-[#1D1A16]/14 flex items-center justify-between gap-3 text-left cursor-pointer hover:border-[#1D1A16]/30 transition"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#DCEAD9] text-[#255C43] flex items-center justify-center shrink-0">
                      <Trophy className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-bold text-sm text-[#1D1A16]">
                        Competitive Scoring
                      </div>
                      <div className="text-[11px] text-[#6B6153]">
                        Track points and show cumulative leaderboard
                      </div>
                    </div>
                  </div>
                  <div
                    className={`w-12 h-7 rounded-full p-1 transition-colors shrink-0 border border-[#1D1A16]/20 ${
                      settings.competitiveScoring
                        ? 'bg-[#255C43]'
                        : 'bg-[#DDD5C5]'
                    }`}
                  >
                    <div
                      className={`w-4.5 h-4.5 rounded-full bg-[#FFFDF9] shadow-xs transition-transform ${
                        settings.competitiveScoring
                          ? 'translate-x-5'
                          : 'translate-x-0'
                      }`}
                    />
                  </div>
                </button>
              </div>

              {/* Content Rating & Category Selection */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-[#544B3F]">
                    Category Pack
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      haptics.light();
                      onUpdate({ selectedCategories: [] });
                    }}
                    className="text-[11px] font-bold text-[#255C43] hover:underline cursor-pointer"
                  >
                    {isAllSelected ? 'All Selected ✓' : 'Select All'}
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-1.5 mb-3">
                  {CONTENT_OPTIONS.map((opt) => {
                    const active = settings.contentRating === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          haptics.light();
                          onUpdate({
                            contentRating: opt.value,
                            selectedCategories: [],
                          });
                        }}
                        className={`py-2 rounded-xl font-bold text-xs border-[1.5px] transition cursor-pointer ${
                          active
                            ? opt.value === 'adult'
                              ? 'bg-[#A82B2B] text-[#FFFDF9] border-[#1D1A16]'
                              : 'bg-[#255C43] text-[#FFFDF9] border-[#1D1A16]'
                            : 'bg-[#FFFDF9] text-[#1D1A16] border-[#1D1A16]/15'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {visibleCategories.map((cat) => {
                    const selected =
                      isAllSelected ||
                      settings.selectedCategories.includes(cat.id);
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => toggleCategory(cat.id)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold border inline-flex items-center gap-1.5 transition cursor-pointer ${
                          selected
                            ? 'bg-[#FFFDF9] text-[#1D1A16] border-[#1D1A16]/45 shadow-2xs'
                            : 'bg-[#EBE4D6] text-[#7A6F5E] border-transparent'
                        }`}
                      >
                        <span>{cat.emoji}</span>
                        <span>{cat.name}</span>
                        {cat.isAdult && (
                          <span className="text-[9px] px-1 rounded bg-[#A82B2B] text-white font-bold">
                            18+
                          </span>
                        )}
                        {selected && (
                          <Check className="w-3 h-3 text-[#255C43]" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 pb-safe border-t border-[#1D1A16]/12 bg-[#EFE8DA] shrink-0">
              <TactileButton
                variant="forest"
                size="md"
                fullWidth
                onClick={onClose}
              >
                Save Settings
              </TactileButton>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
