import type { CategoryInfo, ContentRating } from '../../../shared/types.js';
import { CATEGORIES } from './categories.js';
import { FAMILY_A_WORDS } from './wordLists/familyA.js';
import { FAMILY_B_WORDS } from './wordLists/familyB.js';
import { FAMILY_C_WORDS } from './wordLists/familyC.js';
import { ADULT_WORDS } from './wordLists/adult.js';

export interface WordEntry {
  id: string;
  word: string;
  hint: string;
  categoryId: string;
}

const RAW_WORD_MAP: Record<string, Array<[string, string]>> = {
  ...FAMILY_A_WORDS,
  ...FAMILY_B_WORDS,
  ...FAMILY_C_WORDS,
  ...ADULT_WORDS,
};

export const ALL_WORDS: WordEntry[] = [];
export const WORDS_BY_CATEGORY = new Map<string, WordEntry[]>();
export const CATEGORY_MAP = new Map<string, CategoryInfo>();

for (const cat of CATEGORIES) {
  const raw = RAW_WORD_MAP[cat.id] ?? [];
  const entries: WordEntry[] = raw.map(([word, hint], idx) => ({
    id: `${cat.id}:${idx}:${word.toLowerCase()}`,
    word,
    hint,
    categoryId: cat.id,
  }));
  WORDS_BY_CATEGORY.set(cat.id, entries);
  ALL_WORDS.push(...entries);
  CATEGORY_MAP.set(cat.id, {
    id: cat.id,
    name: cat.name,
    emoji: cat.emoji,
    description: cat.description,
    isAdult: cat.isAdult,
    wordCount: entries.length,
    color: cat.color,
  });
}

export const ALL_CATEGORIES: CategoryInfo[] = CATEGORIES.map(
  (c) => CATEGORY_MAP.get(c.id)!
);

export function getAllowedCategories(
  contentRating: ContentRating,
  selectedCategories: string[]
): CategoryInfo[] {
  const byRating = ALL_CATEGORIES.filter((cat) => {
    if (contentRating === 'family') return !cat.isAdult;
    if (contentRating === 'adult') return cat.isAdult;
    return true;
  });

  if (selectedCategories.length === 0) {
    return byRating;
  }

  const selectedSet = new Set(selectedCategories);
  const filtered = byRating.filter((c) => selectedSet.has(c.id));
  return filtered.length > 0 ? filtered : byRating;
}
