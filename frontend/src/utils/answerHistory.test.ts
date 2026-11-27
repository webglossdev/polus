import { describe, expect, it } from 'vitest';
import {
  ANSWER_HISTORY_STORAGE_KEY,
  loadAnswersForVector,
  MAX_ANSWER_HISTORY_ENTRIES,
  saveAnswersForVector,
  vectorSignature,
  type StorageLike
} from './answerHistory';
import type { SavedAnswers } from './quizProgress';

function makeMemoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
    removeItem: (key) => {
      map.delete(key);
    }
  };
}

function makeAxes(seed: number) {
  return Array.from({ length: 12 }, (_, idx) => ({
    leftPercent: Number((((seed * 7 + idx * 11) % 90) + 5).toFixed(1))
  }));
}

function makeSaved(tag: number): SavedAnswers {
  return {
    variant: 'short',
    questionIds: [`estrutura_0${tag}`, `representacao_0${tag}`],
    answers: {
      [`estrutura_0${tag}`]: 'AGREE',
      [`representacao_0${tag}`]: 'DISAGREE'
    },
    archetypeChoices: { religiao: 'religion:none' }
  };
}

describe('answerHistory', () => {
  it('computes deterministic vector signatures with optional religion', () => {
    const axes = [{ leftPercent: 40 }, { leftPercent: 88.8 }];
    expect(vectorSignature(axes)).toBe('40,88.8');
    expect(vectorSignature(axes, 'protestant')).toBe('40,88.8|protestant');
  });

  it('saves and loads answers for matching vectors and keeps religion separated', () => {
    const storage = makeMemoryStorage();
    const axes = makeAxes(1);
    const saved = makeSaved(1);

    saveAnswersForVector(axes, saved, 'protestant', storage);

    expect(loadAnswersForVector(axes, 'protestant', storage)).toEqual(saved);
    expect(loadAnswersForVector(axes, 'catholic', storage)).toBeNull();
    // Without religion parameter, vector lookup still recovers the stored session
    expect(loadAnswersForVector(axes, null, storage)).toEqual(saved);
  });

  it('evicts oldest entries beyond LRU limit of 10', () => {
    const storage = makeMemoryStorage();

    for (let i = 1; i <= MAX_ANSWER_HISTORY_ENTRIES + 2; i += 1) {
      saveAnswersForVector(makeAxes(i), makeSaved(i), null, storage);
    }

    expect(loadAnswersForVector(makeAxes(1), null, storage)).toBeNull();
    expect(loadAnswersForVector(makeAxes(2), null, storage)).toBeNull();
    expect(loadAnswersForVector(makeAxes(3), null, storage)).toEqual(makeSaved(3));
    expect(loadAnswersForVector(makeAxes(12), null, storage)).toEqual(makeSaved(12));
  });

  it('tolerates corrupt JSON or invalid entries in storage', () => {
    const storage = makeMemoryStorage();
    storage.setItem(ANSWER_HISTORY_STORAGE_KEY, '{not-valid-json');
    expect(loadAnswersForVector(makeAxes(1), null, storage)).toBeNull();

    storage.setItem(
      ANSWER_HISTORY_STORAGE_KEY,
      JSON.stringify([
        { signature: 'bad', saved: { wrong: true }, savedAt: 10 },
        { signature: '', saved: makeSaved(2), savedAt: 10 }
      ])
    );
    expect(loadAnswersForVector(makeAxes(1), null, storage)).toBeNull();
  });
});
