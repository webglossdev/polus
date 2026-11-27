/**
 * Multi-result browser persistence for completed quiz answers.
 * Allows revisiting recent results on the same browser and still inspecting all answers or editing them.
 */
import type { AxisResult } from '../types/quiz';
import { parseSavedAnswers, type SavedAnswers } from './quizProgress';
import type { Religion } from './religion';

export const ANSWER_HISTORY_STORAGE_KEY = '12axes-answer-history-v1';
export const MAX_ANSWER_HISTORY_ENTRIES = 10;

export interface StorageLike {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem?: (key: string) => void;
}

interface AnswerHistoryEntry {
  signature: string;
  saved: SavedAnswers;
  savedAt: number;
}

function resolveStorage(customStorage?: StorageLike | null): StorageLike | null {
  if (customStorage !== undefined) {
    return customStorage;
  }
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage;
  }
  if (typeof localStorage !== 'undefined') {
    return localStorage;
  }
  return null;
}

export function vectorSignature(
  axes: readonly Pick<AxisResult, 'leftPercent'>[],
  religion?: Religion | null
): string {
  const vec = axes.map((axis) => Number(axis.leftPercent.toFixed(1))).join(',');
  return religion ? `${vec}|${religion}` : vec;
}

function readEntries(storage: StorageLike | null): AnswerHistoryEntry[] {
  if (!storage) {
    return [];
  }
  try {
    const raw = storage.getItem(ANSWER_HISTORY_STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    const valid: AnswerHistoryEntry[] = [];
    for (const item of parsed) {
      if (!item || typeof item !== 'object') {
        continue;
      }
      const record = item as Partial<AnswerHistoryEntry>;
      if (typeof record.signature !== 'string' || !record.signature.trim()) {
        continue;
      }
      const saved = parseSavedAnswers(record.saved);
      if (!saved) {
        continue;
      }
      const savedAt = typeof record.savedAt === 'number' && Number.isFinite(record.savedAt) ? record.savedAt : 0;
      valid.push({ signature: record.signature, saved, savedAt });
    }
    return valid;
  } catch {
    return [];
  }
}

export function saveAnswersForVector(
  axes: readonly Pick<AxisResult, 'leftPercent'>[],
  saved: SavedAnswers,
  religion?: Religion | null,
  customStorage?: StorageLike | null
): void {
  const validSaved = parseSavedAnswers(saved);
  if (!validSaved || axes.length === 0) {
    return;
  }
  const storage = resolveStorage(customStorage);
  if (!storage) {
    return;
  }
  const signature = vectorSignature(axes, religion);
  const current = readEntries(storage).filter((entry) => entry.signature !== signature);
  const next: AnswerHistoryEntry[] = [
    { signature, saved: validSaved, savedAt: Date.now() },
    ...current
  ].slice(0, MAX_ANSWER_HISTORY_ENTRIES);
  try {
    storage.setItem(ANSWER_HISTORY_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // quota cheia ou storage bloqueado
  }
}

export function loadAnswersForVector(
  axes: readonly Pick<AxisResult, 'leftPercent'>[],
  religion?: Religion | null,
  customStorage?: StorageLike | null
): SavedAnswers | null {
  if (axes.length === 0) {
    return null;
  }
  const storage = resolveStorage(customStorage);
  if (!storage) {
    return null;
  }
  const entries = readEntries(storage);
  if (entries.length === 0) {
    return null;
  }
  const exactSig = vectorSignature(axes, religion);
  const exactMatch = entries.find((entry) => entry.signature === exactSig);
  if (exactMatch) {
    return exactMatch.saved;
  }
  if (!religion) {
    const vectorOnly = vectorSignature(axes, null);
    const vectorMatch = entries.find((entry) => entry.signature.split('|')[0] === vectorOnly);
    if (vectorMatch) {
      return vectorMatch.saved;
    }
  }
  return null;
}
