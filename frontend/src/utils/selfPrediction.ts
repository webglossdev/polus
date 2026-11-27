/**
 * Open 12 Axes — Pre-Quiz Self-Perception vs. Measured 12D Profile Comparison
 * SPDX-License-Identifier: AGPL-3.0-or-later
 *
 * Pure comparison & persistence utilities. Values declared before taking the quiz
 * MUST NEVER influence quiz scoring or vector calculation.
 */

import { computeCompatibility, getIdeologies, getPersonalities } from '../services/localEngine';
import type { Axis, IdeologyMatch, PersonalityCategory, QuizResult } from '../types/quiz';
import { resolveIdeologyColor } from './ideologyColors';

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
  const declaredIdeologyId = typeof obj.declaredIdeologyId === 'string' && obj.declaredIdeologyId.trim() ? obj.declaredIdeologyId.trim() : null;
  const declaredSpectrum = typeof obj.declaredSpectrum === 'string' && obj.declaredSpectrum.trim() ? obj.declaredSpectrum.trim() : null;
  const likedPersonalityIds = Array.isArray(obj.likedPersonalityIds)
    ? Array.from(new Set(obj.likedPersonalityIds.filter((id): id is string => typeof id === 'string' && id.trim().length > 0))).slice(0, MAX_LIKED_PERSONALITIES)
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

function poleReadout(axis: Axis, leftPct: number): { pole: string; percent: number } {
  const clamped = Math.max(0, Math.min(100, Math.round(leftPct)));
  if (clamped >= 50) return { pole: axis.leftPole, percent: clamped };
  return { pole: axis.rightPole, percent: 100 - clamped };
}

function computeAxisGaps(
  userVec: Record<string, number>,
  targetVec: Record<string, number>,
  axes: Axis[]
): PredictionAxisGap[] {
  return axes.map((axis) => {
    const uLeft = userVec[axis.id] ?? 50;
    const tLeft = targetVec[axis.id] ?? 50;
    const userSide = poleReadout(axis, uLeft);
    const targetSide = poleReadout(axis, tLeft);
    return {
      axisId: axis.id,
      axisLabel: axis.label,
      userPole: userSide.pole,
      userPercent: userSide.percent,
      targetPole: targetSide.pole,
      targetPercent: targetSide.percent,
      gap: Math.round(Math.abs(uLeft - tLeft))
    };
  });
}

export function evaluateSelfPrediction(
  prediction: SelfPrediction | null | undefined,
  result: QuizResult,
  axes: Axis[],
  lang: string
): SelfPredictionEvaluation {
  if (!prediction || !hasAnyPrediction(prediction)) {
    return {
      hasPrediction: false,
      spectrumComparison: null,
      ideologyComparison: null,
      personalityComparisons: []
    };
  }

  const axisIds = axes.map((ax) => ax.id);
  const userVec: Record<string, number> = {};
  for (const ax of result.axes) {
    userVec[ax.axisId] = ax.leftPercent;
  }

  const allIdeologies = getIdeologies(lang).map((item) => ({
    item,
    compatibility: computeCompatibility(userVec, item.vector, axisIds)
  }));
  allIdeologies.sort((a, b) => b.compatibility - a.compatibility);

  const allPersonalities = getPersonalities(lang).map((item) => ({
    item,
    compatibility: computeCompatibility(userVec, item.vector, axisIds)
  }));
  allPersonalities.sort((a, b) => b.compatibility - a.compatibility);

  let spectrumComparison: SpectrumPredictionComparison | null = null;
  if (prediction.declaredSpectrum) {
    const declaredCategoryKey = resolveIdeologyColor(prediction.declaredSpectrum).key;
    const measuredCategoryKey = resolveIdeologyColor(result.topMatch.category).key;
    const bestInSpec = allIdeologies.find(
      (entry) => resolveIdeologyColor(entry.item.category).key === declaredCategoryKey
    );
    spectrumComparison = {
      declaredLabel: prediction.declaredSpectrum,
      declaredCategoryKey,
      measuredCategoryKey,
      matchesTopCategory: declaredCategoryKey === measuredCategoryKey,
      bestWithinSpectrum: bestInSpec
        ? {
            ideologyId: bestInSpec.item.id,
            name: bestInSpec.item.name,
            compatibility: bestInSpec.compatibility
          }
        : null
    };
  }

  let ideologyComparison: IdeologyPredictionComparison | null = null;
  if (prediction.declaredIdeologyId) {
    const rankIdx = allIdeologies.findIndex((entry) => entry.item.id === prediction.declaredIdeologyId);
    if (rankIdx !== -1) {
      const target = allIdeologies[rankIdx];
      const gaps = computeAxisGaps(userVec, target.item.vector, axes);
      const topDivergences = [...gaps].sort((a, b) => b.gap - a.gap).slice(0, 3);
      const strongestAlignments = [...gaps].sort((a, b) => a.gap - b.gap).slice(0, 3);
      ideologyComparison = {
        declaredIdeologyId: target.item.id,
        declaredName: target.item.name,
        declaredCategory: target.item.category,
        declaredDescription: target.item.description,
        declaredPhrase: target.item.phrase,
        compatibility: target.compatibility,
        rank: rankIdx + 1,
        totalIdeologies: allIdeologies.length,
        actualTopIdeology: result.topMatch,
        deltaVsTop: Math.round((result.topMatch.compatibility - target.compatibility) * 10) / 10,
        topDivergences,
        strongestAlignments
      };
    }
  }

  const personalityComparisons: PersonalityPredictionComparison[] = [];
  for (const pid of prediction.likedPersonalityIds.slice(0, MAX_LIKED_PERSONALITIES)) {
    const rankIdx = allPersonalities.findIndex((entry) => entry.item.id === pid);
    if (rankIdx === -1) continue;
    const target = allPersonalities[rankIdx];
    const gaps = computeAxisGaps(userVec, target.item.vector, axes);
    const sortedAsc = [...gaps].sort((a, b) => a.gap - b.gap);
    const bestAxis = sortedAsc[0];
    const sharpestClash = sortedAsc[sortedAsc.length - 1];
    const verdict: PersonalityPredictionComparison['verdict'] =
      target.compatibility >= 74 ? 'aligned' : target.compatibility >= 56 ? 'partial' : 'surprise';
    personalityComparisons.push({
      personalityId: target.item.id,
      name: target.item.name,
      role: target.item.role,
      category: target.item.category,
      imagePath: target.item.imagePath,
      compatibility: target.compatibility,
      rank: rankIdx + 1,
      totalPersonalities: allPersonalities.length,
      verdict,
      bestAxis,
      sharpestClash
    });
  }

  return {
    hasPrediction: Boolean(spectrumComparison || ideologyComparison || personalityComparisons.length > 0),
    spectrumComparison,
    ideologyComparison,
    personalityComparisons
  };
}
