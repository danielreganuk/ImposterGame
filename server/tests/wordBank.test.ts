import { describe, it, expect } from 'vitest';
import {
  ALL_CATEGORIES,
  ALL_WORDS,
  WORDS_BY_CATEGORY,
} from '../src/data/words.js';
import { isGuessCorrect, selectWordForRound } from '../src/wordSelector.js';
import { DEFAULT_HOST_SETTINGS } from '../../shared/types.js';

describe('Word Bank', () => {
  it('contains at least 1,000 unique words', () => {
    expect(ALL_WORDS.length).toBeGreaterThanOrEqual(1000);

    const seenByCategory = new Map<string, Set<string>>();
    for (const entry of ALL_WORDS) {
      const set = seenByCategory.get(entry.categoryId) ?? new Set<string>();
      const normalized = entry.word.trim().toLowerCase();
      expect(
        set.has(normalized),
        `Duplicate word "${entry.word}" in category "${entry.categoryId}"`
      ).toBe(false);
      set.add(normalized);
      seenByCategory.set(entry.categoryId, set);
    }
  });

  it('includes all required categories and example words from the specification', () => {
    const required: Record<string, string[]> = {
      sport: ['Football', 'Darts', 'Boxing', 'Cricket'],
      food: ['Pizza', 'Lasagne', 'Kebab', 'Roast Dinner'],
      animals: ['Penguin', 'Giraffe', 'Shark', 'Gorilla'],
      movies: ['Shrek', 'Titanic', 'Jurassic Park'],
      places: ['London', 'Disneyland', 'Las Vegas'],
      occupations: ['Dentist', 'Plumber', 'Astronaut'],
      celebrities: ['Gordon Ramsay', 'Taylor Swift', 'David Beckham'],
      household: ['Toilet', 'Kettle', 'Toothbrush'],
      transport: ['Helicopter', 'Tractor', 'Submarine'],
      technology: ['PlayStation', 'iPhone', 'TikTok'],
      british_culture: ['Greggs', 'Wetherspoons', 'Sunday Roast'],
      christmas: ['Santa', 'Mistletoe', 'Snowman'],
      school: ['Detention', 'Homework', 'Assembly'],
    };

    for (const [catId, expectedWords] of Object.entries(required)) {
      const words = (WORDS_BY_CATEGORY.get(catId) ?? []).map((w) => w.word);
      for (const word of expectedWords) {
        expect(
          words,
          `Missing required word "${word}" in category "${catId}"`
        ).toContain(word);
      }
    }
  });

  it('provides non-empty hints that do not directly leak the secret word', () => {
    for (const entry of ALL_WORDS) {
      expect(entry.hint.trim().length).toBeGreaterThan(3);
      // Hints shouldn't just contain the whole multi-letter secret word verbatim
      if (entry.word.length >= 4) {
        const lowerHint = entry.hint.toLowerCase();
        const lowerWord = entry.word.toLowerCase();
        expect(
          lowerHint.includes(lowerWord),
          `Hint "${entry.hint}" leaks secret word "${entry.word}"`
        ).toBe(false);
      }
    }
  });

  it('includes both family-friendly and adult categories', () => {
    const family = ALL_CATEGORIES.filter((c) => !c.isAdult);
    const adult = ALL_CATEGORIES.filter((c) => c.isAdult);
    expect(family.length).toBeGreaterThanOrEqual(13);
    expect(adult.length).toBeGreaterThanOrEqual(2);
  });

  it('prevents repeating words within the same session', () => {
    const used = new Set<string>();
    const settings = {
      ...DEFAULT_HOST_SETTINGS,
      selectedCategories: ['christmas'],
    };
    const christmasCount = WORDS_BY_CATEGORY.get('christmas')!.length;
    const seen = new Set<string>();

    for (let i = 0; i < christmasCount; i++) {
      const picked = selectWordForRound(settings, used);
      expect(picked.poolExhaustedReset).toBe(false);
      expect(seen.has(picked.entry.id)).toBe(false);
      seen.add(picked.entry.id);
    }

    // Next pick resets smoothly once all words in selected category were played
    const next = selectWordForRound(settings, used);
    expect(next.poolExhaustedReset).toBe(true);
  });

  it('matches Imposter guesses accurately with UK/US and typo tolerance', () => {
    expect(isGuessCorrect('football', 'Football')).toBe(true);
    expect(isGuessCorrect('Lasagna', 'Lasagne')).toBe(true);
    expect(isGuessCorrect('the titanic!', 'Titanic')).toBe(true);
    expect(isGuessCorrect('play station', 'PlayStation')).toBe(true);
    expect(isGuessCorrect('Jurrasic Park', 'Jurassic Park')).toBe(true);
    expect(isGuessCorrect('Basketball', 'Football')).toBe(false);
    expect(isGuessCorrect('', 'Pizza')).toBe(false);
  });
});
