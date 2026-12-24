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
      // Switching from "All" -> pick all except this one, or just this one?
      // Picking just this one is super intuitive when tapping a category from "All"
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
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[430px] max-h-[90dvh] bg-gradient-to-b from-[#171E4F] to-[#0E1334] border-t sm:border border-white/20 rounded-t-[2rem] sm:rounded-[2rem] flex flex-col overflow-hidden shadow-2xl"
          >
            {/* Header */}
            <div className="px-5 pt-5 pb-3.5 flex items-center justify-between border-b border-white/10 shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-400/20 border border-amber-300/40 flex items-center justify-center text-amber-300">
                  <SlidersHorizontal className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="font-display font-bold text-xl text-white leading-tight">
                    Game Settings
                  </h2>
                  <p className="text-[11px] font-semibold text-white/55">
                    Customise rules for your group
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="p-5 space-y-5 overflow-y-auto no-scrollbar">
              {/* Number of Imposters */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-extrabold uppercase tracking-wider text-white/75 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-rose-400" />
                    <span>Number of Imposters</span>
                  </label>
                  <span className="text-[11px] font-semibold text-white/50">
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
                        className={`py-2.5 rounded-xl font-display font-bold text-base border transition cursor-pointer ${
                          active
                            ? 'bg-rose-500 text-white border-rose-300 shadow-[0_3px_0_#9F1239]'
                            : 'bg-white/8 text-white/80 border-white/12 hover:bg-white/14'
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
                <label className="text-xs font-extrabold uppercase tracking-wider text-white/75 mb-2 flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-amber-400" />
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
                        className={`py-2 rounded-xl font-display font-bold text-sm border transition cursor-pointer ${
                          active
                            ? 'bg-amber-400 text-[#261400] border-amber-200 shadow-[0_3px_0_#B45309]'
                            : 'bg-white/8 text-white/80 border-white/12 hover:bg-white/14'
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
                  <label className="text-xs font-extrabold uppercase tracking-wider text-white/75 mb-2 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-sky-400" />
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
                          className={`py-2 rounded-xl font-bold text-xs border transition cursor-pointer ${
                            active
                              ? 'bg-sky-400 text-[#051B2C] border-sky-200 shadow-[0_3px_0_#0369A1]'
                              : 'bg-white/8 text-white/80 border-white/12 hover:bg-white/14'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-extrabold uppercase tracking-wider text-white/75 mb-2 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-fuchsia-400" />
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
                          className={`py-2 rounded-xl font-bold text-xs border transition cursor-pointer ${
                            active
                              ? 'bg-fuchsia-400 text-[#26072E] border-fuchsia-200 shadow-[0_3px_0_#86198F]'
                              : 'bg-white/8 text-white/80 border-white/12 hover:bg-white/14'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Toggles: Imposter Hint & Competitive Scoring */}
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    haptics.light();
                    onUpdate({ imposterHint: !settings.imposterHint });
                  }}
                  className="w-full p-3.5 rounded-2xl bg-white/8 border border-white/12 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-white/12 transition"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-amber-400/20 text-amber-300 flex items-center justify-center shrink-0">
                      <Lightbulb className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-bold text-sm text-white">
                        Imposter Hint
                      </div>
                      <div className="text-[11px] text-white/60">
                        Gives the Imposter a subtle clue to help bluff
                      </div>
                    </div>
                  </div>
                  <div
                    className={`w-12 h-7 rounded-full p-1 transition-colors shrink-0 ${
                      settings.imposterHint ? 'bg-emerald-400' : 'bg-white/20'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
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
                  className="w-full p-3.5 rounded-2xl bg-white/8 border border-white/12 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-white/12 transition"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-emerald-400/20 text-emerald-300 flex items-center justify-center shrink-0">
                      <Trophy className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-bold text-sm text-white">
                        Competitive Scoring
                      </div>
                      <div className="text-[11px] text-white/60">
                        Track points and show cumulative leaderboard
                      </div>
                    </div>
                  </div>
                  <div
                    className={`w-12 h-7 rounded-full p-1 transition-colors shrink-0 ${
                      settings.competitiveScoring
                        ? 'bg-emerald-400'
                        : 'bg-white/20'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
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
                  <label className="text-xs font-extrabold uppercase tracking-wider text-white/75">
                    Category Pack
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      haptics.light();
                      onUpdate({ selectedCategories: [] });
                    }}
                    className="text-[11px] font-bold text-amber-300 hover:underline cursor-pointer"
                  >
                    {isAllSelected ? 'All Selected ✓' : 'Select All'}
                  </button>
                </div>

                {/* Family vs Mix vs Adult */}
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
                        className={`py-2 rounded-xl font-bold text-xs border transition cursor-pointer ${
                          active
                            ? opt.value === 'adult'
                              ? 'bg-rose-500 text-white border-rose-300'
                              : 'bg-emerald-400 text-[#05261D] border-emerald-200'
                            : 'bg-white/8 text-white/75 border-white/12'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                {/* Individual Category Pills */}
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
                        className={`px-3 py-1.5 rounded-full text-xs font-bold border inline-flex items-center gap-1.5 transition cursor-pointer ${
                          selected
                            ? 'bg-white/20 text-white border-white/40 shadow-sm'
                            : 'bg-white/5 text-white/45 border-white/10'
                        }`}
                      >
                        <span>{cat.emoji}</span>
                        <span>{cat.name}</span>
                        {cat.isAdult && (
                          <span className="text-[9px] px-1 py-0.2 rounded bg-rose-500/80 text-white font-extrabold">
                            18+
                          </span>
                        )}
                        {selected && <Check className="w-3 h-3 text-emerald-300" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 pb-safe border-t border-white/10 bg-black/25 shrink-0">
              <TactileButton
                variant="emerald"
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
