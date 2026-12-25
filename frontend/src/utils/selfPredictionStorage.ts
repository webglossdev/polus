/**
 * Polus — Pre-Quiz Self-Perception Storage Utilities
 * SPDX-License-Identifier: AGPL-3.0-or-later
 *
 * Pure persistence & normalization helpers kept separate from localEngine
 * so initial landing bundles stay small.
 */

import type { IdeologyMatch, PersonalityCategory } from '../types/quiz';

export const SELF_PREDICTION_STORAGE_KEY = '12axes:self-prediction';
export const MAX_LIKED_PERSONALITIES = 5;

export interface SelfPrediction {
  declaredIdeologyId: string | null;
  declaredSpectrum: string | null;
  likedPersonalityIds: string[];
  declaredAt: number;
}

export interface PredictionAxisGap {
  axisId: string;
  axisLabel: string;
  userPole: string;
  userPercent: number;
  targetPole: string;
  targetPercent: number;
  gap: number;
}

export interface SpectrumPredictionComparison {
  declaredLabel: string;
  declaredCategoryKey: string;
  measuredCategoryKey: string;
  matchesTopCategory: boolean;
  bestWithinSpectrum: {
    ideologyId: string;
    name: string;
    compatibility: number;
  } | null;
}

export interface IdeologyPredictionComparison {
  declaredIdeologyId: string;
  declaredName: string;
  declaredCategory: string;
  declaredDescription: string;
  declaredPhrase: string;
  compatibility: number;
  rank: number;
  totalIdeologies: number;
  actualTopIdeology: IdeologyMatch;
  deltaVsTop: number;
  topDivergences: PredictionAxisGap[];
  strongestAlignments: PredictionAxisGap[];
}

export interface PersonalityPredictionComparison {
  personalityId: string;
  name: string;
  role: string;
  category: PersonalityCategory;
  imagePath?: string;
  compatibility: number;
  rank: number;
  totalPersonalities: number;
  verdict: 'aligned' | 'partial' | 'surprise';
  bestAxis: PredictionAxisGap;
  sharpestClash: PredictionAxisGap;
}

export interface SelfPredictionEvaluation {
  hasPrediction: boolean;
  spectrumComparison: SpectrumPredictionComparison | null;
  ideologyComparison: IdeologyPredictionComparison | null;
  personalityComparisons: PersonalityPredictionComparison[];
}

export function createEmptyPrediction(): SelfPrediction {
  return {
    declaredIdeologyId: null,
    declaredSpectrum: null,
    likedPersonalityIds: [],
    declaredAt: Date.now()
  };
}

export function normalizeSelfPrediction(raw: unknown): SelfPrediction | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const obj = raw as Partial<SelfPrediction>;
  const declaredIdeologyId =
    typeof obj.declaredIdeologyId === 'string' && obj.declaredIdeologyId.trim() ? obj.declaredIdeologyId.trim() : null;
  const declaredSpectrum =
    typeof obj.declaredSpectrum === 'string' && obj.declaredSpectrum.trim() ? obj.declaredSpectrum.trim() : null;
  const likedPersonalityIds = Array.isArray(obj.likedPersonalityIds)
    ? Array.from(
        new Set(obj.likedPersonalityIds.filter((id): id is string => typeof id === 'string' && id.trim().length > 0))
      ).slice(0, MAX_LIKED_PERSONALITIES)
    : [];
  const declaredAt = typeof obj.declaredAt === 'number' && Number.isFinite(obj.declaredAt) ? obj.declaredAt : Date.now();
  return { declaredIdeologyId, declaredSpectrum, likedPersonalityIds, declaredAt };
}

export function hasAnyPrediction(pred: SelfPrediction | null | undefined): boolean {
  if (!pred) return false;
  return Boolean(pred.declaredIdeologyId || pred.declaredSpectrum || pred.likedPersonalityIds.length > 0);
}

export function saveSelfPrediction(pred: SelfPrediction): void {
  if (typeof window === 'undefined') return;
  const normalized = normalizeSelfPrediction(pred);
  if (!normalized || !hasAnyPrediction(normalized)) {
    clearSelfPrediction();
    return;
  }
  try {
    window.localStorage?.setItem(SELF_PREDICTION_STORAGE_KEY, JSON.stringify(normalized));
  } catch {
    // storage opcional
  }
}

export function loadSelfPrediction(): SelfPrediction | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage?.getItem(SELF_PREDICTION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = normalizeSelfPrediction(JSON.parse(raw));
    return parsed && hasAnyPrediction(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function clearSelfPrediction(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage?.removeItem(SELF_PREDICTION_STORAGE_KEY);
  } catch {
    // ignora
  }
}
