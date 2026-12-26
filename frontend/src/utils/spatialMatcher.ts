/**
 * Polus Engine v2.0 — Unified Spatial Matching Kernel:
 * Merrill–Grofman (1999) + Ledoit–Wolf Shrinkage Orthogonalization + User-Asymmetric Salience +
 * Non-Compensatory Sacred-Value Veto (Tetlock, 2003) + Deterministic Halton Uncertainty Propagation.
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import axesMeta from '../../../data/axes.json';
import countryProfiles from '../../../data/countries-profiles.json';
import ideologyProfiles from '../../../data/ideology-profiles.json';
import partyProfiles from '../../../data/parties-profiles.json';
import personalityProfiles from '../../../data/personality-profiles.json';

export const AXIS_IDS_V2: readonly string[] = (axesMeta as Array<{ id: string }>).map((a) => a.id);

const CENTER = 50;
const SPREAD = 50;
const LEDOIT_WOLF_SHRINK = 0.35;
const VETO_OPPOSITE_THRESHOLD = -144; // ambos >= 12 pts em lados opostos
const VETO_GAP_TOLERANCE = 42;

const clamp = (v: number, min: number, max: number): number => Math.min(max, Math.max(min, v));
const round1 = (v: number): number => Math.round(v * 10) / 10;

// Calcula empiricamente a matriz de correlação encolhida de Ledoit–Wolf com peso igual por catálogo (0.25 cada)
function computeUniquenessWeights(): Map<string, number> {
  const groups: Array<Array<Record<string, number>>> = [
    (ideologyProfiles as Array<{ vector: Record<string, number> }>).map((x) => x.vector),
    (partyProfiles as Array<{ vector: Record<string, number> }>).map((x) => x.vector),
    (personalityProfiles as Array<{ vector: Record<string, number> }>).map((x) => x.vector),
    (countryProfiles as Array<{ vector: Record<string, number> }>).map((x) => x.vector)
  ];

  const nonEmptyGroups = groups.filter((g) => g.length > 0);
  const groupWeight = nonEmptyGroups.length > 0 ? 1 / nonEmptyGroups.length : 1;
  const weightedEntries: Array<{ vector: Record<string, number>; w: number }> = [];
  for (const group of nonEmptyGroups) {
    const perItemW = groupWeight / group.length;
    for (const vector of group) {
      weightedEntries.push({ vector, w: perItemW });
    }
  }

  const d = AXIS_IDS_V2.length;
  const means = new Array<number>(d).fill(0);
  for (const { vector, w } of weightedEntries) {
    for (let i = 0; i < d; i++) means[i] += w * (vector[AXIS_IDS_V2[i]] ?? CENTER);
  }

  const vars = new Array<number>(d).fill(0);
  const cov = Array.from({ length: d }, () => new Array<number>(d).fill(0));
  for (const { vector, w } of weightedEntries) {
    for (let i = 0; i < d; i++) {
      const di = (vector[AXIS_IDS_V2[i]] ?? CENTER) - means[i];
      vars[i] += w * di * di;
      for (let j = i; j < d; j++) {
        const dj = (vector[AXIS_IDS_V2[j]] ?? CENTER) - means[j];
        cov[i][j] += w * di * dj;
      }
    }
  }

  const rowSums = new Array<number>(d).fill(0);
  for (let i = 0; i < d; i++) {
    for (let j = 0; j < d; j++) {
      const c = i <= j ? cov[i][j] : cov[j][i];
      const denom = Math.sqrt(Math.max(1e-9, vars[i] * vars[j]));
      const rEmp = c / denom;
      const rReg = i === j ? 1 : (1 - LEDOIT_WOLF_SHRINK) * rEmp;
      rowSums[i] += Math.abs(rReg);
    }
  }

  const out = new Map<string, number>();
  for (let i = 0; i < d; i++) {
    out.set(AXIS_IDS_V2[i], 1 / Math.sqrt(Math.max(1, rowSums[i])));
  }
  return out;
}

export const AXIS_UNIQUENESS_WEIGHTS: ReadonlyMap<string, number> = computeUniquenessWeights();

export interface MatchScoringOptions {
  /** Erro-padrão bayesiano por eixo (0..100). */
  stdErrors?: Record<string, number>;
  /** Taxa de omissão ("Não tenho opinião") por eixo (0..1). */
  skipRates?: Record<string, number>;
  /** Eixos declarados como prioritários pelo usuário (até 3). */
  priorities?: readonly string[];
  /** Eixos declarados como princípios inegociáveis (até 2). */
  vetos?: readonly string[];
}

/**
 * Núcleo espacial unificado Polus v2 (Merrill–Grofman + Ledoit–Wolf + Saliência do Usuário + Veto).
 * Invariante garantida: Simetria Espelho exata Compat(100 - u, 100 - t) === Compat(u, t).
 */
export function scoreVectorsPolusV2(
  userVec: Record<string, number>,
  targetVec: Record<string, number>,
  axisIds: readonly string[] = AXIS_IDS_V2,
  options: MatchScoringOptions = {}
): number {
  const n = axisIds.length;
  if (n === 0) return 50;

  const prioSet = new Set(options.priorities ?? []);
  const vetoSet = new Set(options.vetos ?? []);
  const stdErrors = options.stdErrors ?? {};
  const skipRates = options.skipRates ?? {};

  const weights = new Array<number>(n);
  let weightSum = 0;

  for (let i = 0; i < n; i++) {
    const id = axisIds[i];
    const rawUv = userVec[id];
    const uv = typeof rawUv === 'number' && Number.isFinite(rawUv) ? clamp(rawUv, 0, 100) : CENTER;
    const cuAbs = Math.abs(uv - CENTER) / SPREAD; // [0, 1]
    const sigma = Number.isFinite(stdErrors[id]) ? (stdErrors[id] as number) : 6.5;
    const skip = Number.isFinite(skipRates[id]) ? (skipRates[id] as number) : 0;
    const uWeight = AXIS_UNIQUENESS_WEIGHTS.get(id) ?? 0.52;
    const prioMult = prioSet.has(id) ? 1.75 : 1.0;
    const certainty = 1 / (1 + Math.pow(sigma / 18, 2));
    const convictionTerm = 0.50 + 0.50 * Math.pow(cuAbs, 0.85) * certainty;
    const wi = uWeight * prioMult * convictionTerm * Math.max(0.25, 1 - 0.65 * skip);
    weights[i] = wi;
    weightSum += wi;
  }

  let totalLoss = 0;
  let vetoMultiplier = 1.0;

  for (let i = 0; i < n; i++) {
    const id = axisIds[i];
    const rawUv = userVec[id];
    const rawTv = targetVec[id];
    const uv = typeof rawUv === 'number' && Number.isFinite(rawUv) ? clamp(rawUv, 0, 100) : CENTER;
    const tv = typeof rawTv === 'number' && Number.isFinite(rawTv) ? clamp(rawTv, 0, 100) : CENTER;
    const wn = weightSum > 0 ? weights[i] / weightSum : 1 / n;

    const x = (uv - CENTER) / SPREAD; // [-1, 1]
    const y = (tv - CENTER) / SPREAD; // [-1, 1]

    // Termo de proximidade híbrido L1/L2 normalizado [0, 1] — preserva distância real entre posições moderadas e desenvolvimentistas/estatistas
    const l1Loss = Math.abs(x - y) / 2;
    const l2Loss = Math.pow(x - y, 2) / 4;
    const proxLoss = 0.70 * l1Loss + 0.30 * l2Loss;

    // Termo direcional limitado pela Região de Aceitabilidade: zero quando no mesmo polo ou centro
    const dirTerm = x * y < 0 ? Math.min(1, -x * y) : 0;
    const excessExtremism = Math.max(0, Math.abs(y) - Math.max(0.65, Math.abs(x) + 0.25));
    const dirLoss = dirTerm + 0.25 * excessExtremism * excessExtremism;

    totalLoss += wn * (0.72 * proxLoss + 0.28 * dirLoss);

    // Gate não-compensatório para valores inegociáveis e convicções extremas espontâneas
    const userExtreme = Math.abs(uv - CENTER) >= 34;
    const isExplicitVeto = vetoSet.has(id);
    if (isExplicitVeto || userExtreme) {
      const oppProduct = (uv - CENTER) * (tv - CENTER);
      const gap = Math.abs(uv - tv);
      if (oppProduct < 0 && gap > VETO_GAP_TOLERANCE) {
        const oppGate = clamp(-oppProduct / Math.abs(VETO_OPPOSITE_THRESHOLD), 0, 1);
        const kappa = isExplicitVeto ? 1.80 : 1.15;
        const excess = (gap - VETO_GAP_TOLERANCE) / 38;
        vetoMultiplier *= Math.exp(-kappa * oppGate * excess * excess);
      }
    }
  }

  const baseScore = 100 * Math.exp(-3.50 * totalLoss);
  return round1(clamp(baseScore * vetoMultiplier, 0, 100));
}

export function scorePairArraysV2(first: number[], second: number[], axisIds: readonly string[] = AXIS_IDS_V2): number {
  const n = Math.min(first.length, second.length);
  const usedIds = axisIds.slice(0, n);
  const uMap: Record<string, number> = {};
  const tMap: Record<string, number> = {};
  for (let i = 0; i < n; i++) {
    uMap[usedIds[i]] = first[i] ?? CENTER;
    tMap[usedIds[i]] = second[i] ?? CENTER;
  }
  return round1((scoreVectorsPolusV2(uMap, tMap, usedIds) + scoreVectorsPolusV2(tMap, uMap, usedIds)) / 2);
}

// ── Propagação Determinística de Incerteza Quasi-Monte Carlo (Halton + Beasley-Springer-Moro) ──
const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41];

function vanDerCorput(index: number, base: number): number {
  let result = 0;
  let f = 1 / base;
  let i = index;
  while (i > 0) {
    result += f * (i % base);
    i = Math.floor(i / base);
    f /= base;
  }
  return result;
}

/** Aproximação racional de Acklam para a normal inversa Φ^-1(p). */
function invNormal(p: number): number {
  const x = clamp(p, 1e-4, 1 - 1e-4);
  const a = [-3.969683028665376e1, 2.209460984245205e2, -2.759285104469687e2, 1.38357751867269e2, -3.066479806614716e1, 2.506628277459239];
  const b = [-5.447609879822406e1, 1.615858368580409e2, -1.556989798598866e2, 6.680131188771972e1, -1.328068155288572e1];
  const c = [-7.784894002430293e-3, -3.223964580411365e-1, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
  const d = [7.784695709041462e-3, 3.224671290700398e-1, 2.445134137142996, 3.754408661907416];
  const pLow = 0.02425;
  const pHigh = 1 - pLow;
  if (x < pLow) {
    const q = Math.sqrt(-2 * Math.log(x));
    return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }
  if (x <= pHigh) {
    const q = x - 0.5;
    const r = q * q;
    return ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  }
  const q = Math.sqrt(-2 * Math.log(1 - x));
  return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
}

const QMC_SAMPLES = 48;
const Z_HALTON: number[][] = Array.from({ length: QMC_SAMPLES }, (_, s) =>
  PRIMES.map((base) => invNormal(vanDerCorput(s + 1, base)))
);

export interface ConfidenceEvaluation {
  compatLow95: number;
  compatHigh95: number;
  winProbability: number;
  technicalTie: boolean;
}

/**
 * Propaga incerteza posterior (stdErrors) sobre os melhores candidatos de um ranking
 * para gerar faixas IC 95%, probabilidade de liderança e flag de Empate Técnico.
 */
export function evaluateRankingConfidence<T extends { compatibility: number }>(
  userVec: Record<string, number>,
  candidates: Array<{ item: T; vector: Record<string, number> }>,
  axisIds: readonly string[],
  options: MatchScoringOptions,
  topEvalCount = 8
): Map<number, ConfidenceEvaluation> {
  const out = new Map<number, ConfidenceEvaluation>();
  const slice = candidates.slice(0, Math.min(topEvalCount, candidates.length));
  if (slice.length === 0) return out;

  const hasUncertainty = axisIds.some((id) => (options.stdErrors?.[id] ?? 0) > 1.2);
  if (!hasUncertainty) {
    const topCompat = slice[0].item.compatibility;
    slice.forEach((entry, idx) => {
      const tie = idx < 3 && Math.abs(topCompat - entry.item.compatibility) < 0.8 && slice.length > 1;
      out.set(idx, {
        compatLow95: entry.item.compatibility,
        compatHigh95: entry.item.compatibility,
        winProbability: idx === 0 ? (tie ? 0.52 : 1) : tie ? 0.45 : 0,
        technicalTie: tie
      });
    });
    return out;
  }

  const scoresMatrix: number[][] = slice.map(() => new Array<number>(QMC_SAMPLES));
  const winCounts = new Array<number>(slice.length).fill(0);

  for (let s = 0; s < QMC_SAMPLES; s++) {
    const perturbed: Record<string, number> = {};
    for (let i = 0; i < axisIds.length; i++) {
      const id = axisIds[i];
      const mu = userVec[id] ?? CENTER;
      const sd = options.stdErrors?.[id] ?? 6.5;
      perturbed[id] = clamp(mu + sd * Z_HALTON[s][i % Z_HALTON[s].length], 0, 100);
    }

    let bestScore = -1;
    let bestIdx = 0;
    for (let c = 0; c < slice.length; c++) {
      const sc = scoreVectorsPolusV2(perturbed, slice[c].vector, axisIds, options);
      scoresMatrix[c][s] = sc;
      if (sc > bestScore) {
        bestScore = sc;
        bestIdx = c;
      }
    }
    winCounts[bestIdx] += 1;
  }

  const topWinProb = winCounts[0] / QMC_SAMPLES;
  for (let c = 0; c < slice.length; c++) {
    const sorted = scoresMatrix[c].slice().sort((a, b) => a - b);
    const low = sorted[Math.max(0, Math.floor(0.05 * QMC_SAMPLES))];
    const high = sorted[Math.min(QMC_SAMPLES - 1, Math.ceil(0.95 * QMC_SAMPLES) - 1)];
    const winProb = Math.round((winCounts[c] / QMC_SAMPLES) * 100) / 100;
    const isTie =
      slice.length > 1 &&
      ((c === 0 && topWinProb < 0.78) ||
        (c > 0 && winProb >= 0.18 && high >= scoresMatrix[0].slice().sort((a, b) => a - b)[0]));
    out.set(c, {
      compatLow95: round1(low),
      compatHigh95: round1(high),
      winProbability: winProb,
      technicalTie: isTie
    });
  }

  return out;
}

/**
 * Converte um vetor legado de 12 eixos (Polus v1 / links antigos) para os 13 eixos v2.
 */
export function upgradeLegacy12VectorTo13(raw: Record<string, number>): Record<string, number> {
  const finiteOr = (v: unknown, fb = 50): number => (typeof v === 'number' && Number.isFinite(v) ? clamp(v, 0, 100) : fb);
  const dip = finiteOr(raw.diplomacia, 50);
  const intv = finiteOr(raw.intervencao, 50);
  const com = finiteOr(raw.comercio, 50);
  const tec = finiteOr(raw.tecnologia, 50);
  const mor = finiteOr(raw.moral, 50);
  const pod = finiteOr(raw.poder, 50);

  return {
    estrutura: finiteOr(raw.estrutura, 50),
    representacao: finiteOr(raw.representacao, 50),
    poder: pod,
    imigracao: finiteOr(raw.imigracao, 50),
    geopolitica: Number.isFinite(raw.geopolitica) ? finiteOr(raw.geopolitica) : round1(0.65 * dip + 0.35 * (100 - intv)),
    soberania: Number.isFinite(raw.soberania) ? finiteOr(raw.soberania) : round1(0.60 * (100 - intv) + 0.40 * com),
    economia: finiteOr(raw.economia, 50),
    controle: finiteOr(raw.controle, 50),
    comercio: com,
    religiao: finiteOr(raw.religiao, 50),
    moral: mor,
    ecologia: Number.isFinite(raw.ecologia) ? finiteOr(raw.ecologia) : round1(clamp(0.55 * (100 - tec) + 0.25 * mor + 0.20 * (100 - pod), 4, 96)),
    tecnociencia: Number.isFinite(raw.tecnociencia) ? finiteOr(raw.tecnociencia) : round1(tec)
  };
}
