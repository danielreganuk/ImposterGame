import type { CategoryInfo, HostSettings } from '../../shared/types.js';
import {
  CATEGORY_MAP,
  WORDS_BY_CATEGORY,
  getAllowedCategories,
  type WordEntry,
} from './data/words.js';

export interface SelectedRoundWord {
  entry: WordEntry;
  category: CategoryInfo;
  poolExhaustedReset: boolean;
}

/**
 * Picks a random unused word from the allowed categories.
 * Prevents repeats within a session until every eligible word has been played.
 */
export function selectWordForRound(
  settings: HostSettings,
  usedWordIds: Set<string>
): SelectedRoundWord {
  const allowedCategories = getAllowedCategories(
    settings.contentRating,
    settings.selectedCategories
  );

  // Pick evenly across categories that still have unused words so large categories
  // don't drown out smaller ones, while strictly preventing repeats.
  let categoriesWithUnused = allowedCategories
    .map((cat) => ({
      cat,
      unused: (WORDS_BY_CATEGORY.get(cat.id) ?? []).filter(
        (w) => !usedWordIds.has(w.id)
      ),
    }))
    .filter((item) => item.unused.length > 0);

  let poolExhaustedReset = false;

  if (categoriesWithUnused.length === 0) {
    // All eligible words have been played in this session; reset only eligible pool
    poolExhaustedReset = true;
    for (const cat of allowedCategories) {
      for (const w of WORDS_BY_CATEGORY.get(cat.id) ?? []) {
        usedWordIds.delete(w.id);
      }
    }
    categoriesWithUnused = allowedCategories
      .map((cat) => ({
        cat,
        unused: WORDS_BY_CATEGORY.get(cat.id) ?? [],
      }))
      .filter((item) => item.unused.length > 0);
  }

  const chosenBucket =
    categoriesWithUnused[
      Math.floor(Math.random() * categoriesWithUnused.length)
    ];
  const entry =
    chosenBucket.unused[Math.floor(Math.random() * chosenBucket.unused.length)];
  usedWordIds.add(entry.id);

  return {
    entry,
    category: CATEGORY_MAP.get(entry.categoryId)!,
    poolExhaustedReset,
  };
}

const SPELLING_EQUIVALENTS: Record<string, string> = {
  lasagna: 'lasagne',
  airplane: 'aeroplane',
  pajamas: 'pyjamas',
  doughnut: 'donut',
  whiskey: 'whisky',
  humus: 'hummus',
  barbeque: 'barbecue',
  math: 'maths',
  color: 'colour',
  flavor: 'flavour',
  center: 'centre',
  theater: 'theatre',
  mom: 'mum',
  grey: 'gray',
  tyre: 'tire',
  curb: 'kerb',
  jagerbomb: 'jagerbomb',
};

export function normalizeAnswer(raw: string): string {
  const cleaned = raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[’'`.,!?:/\\()-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^(the|a|an)\s+/i, '');

  const tokens = cleaned
    .split(' ')
    .filter(Boolean)
    .map((t) => SPELLING_EQUIVALENTS[t] ?? t);

  return tokens.join(' ');
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  const prev = new Array<number>(b.length + 1);
  const curr = new Array<number>(b.length + 1);

  for (let j = 0; j <= b.length; j++) prev[j] = j;

  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= b.length; j++) prev[j] = curr[j];
  }
  return prev[b.length];
}

function stripPlural(word: string): string {
  if (word.length > 4 && word.endsWith('es')) return word.slice(0, -2);
  if (word.length > 3 && word.endsWith('s')) return word.slice(0, -1);
  return word;
}

/**
 * Evaluates whether an Imposter's typed guess matches the secret word.
 * Tolerates capitalisation, punctuation, leading articles, UK/US spelling,
 * compound spacing ("spiderman" vs "spider-man"), simple plurals, and tiny typos.
 */
export function isGuessCorrect(guess: string, secretWord: string): boolean {
  const g = normalizeAnswer(guess);
  const s = normalizeAnswer(secretWord);

  if (!g || !s) return false;
  if (g === s) return true;

  const gCompact = g.replace(/\s+/g, '');
  const sCompact = s.replace(/\s+/g, '');
  if (gCompact === sCompact) return true;

  if (stripPlural(gCompact) === stripPlural(sCompact)) return true;

  const maxDist = sCompact.length >= 10 ? 2 : sCompact.length >= 5 ? 1 : 0;
  if (maxDist > 0 && levenshtein(gCompact, sCompact) <= maxDist) {
    return true;
  }

  return false;
}
