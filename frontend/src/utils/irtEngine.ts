/**
 * Polus Engine v2.0 — Polytomous IRT (Samejima GRM + GGUM Unfolding), Response Style (ARS/ERS),
 * Bayesian EAP Estimator with 95% Credible Intervals & Conjoint Trade-Off Integration.
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import irtParamsRaw from '../../../data/questions-irt-params.json';
import tradeOffDilemmasPt from '../../../data/tradeoff-dilemmas.json';
import type {
  AnswerValue,
  AxisConsistencyState,
  Pole,
  SubmittedAnswer,
  SubmittedTradeOff,
  TradeOffDilemma
} from '../types/quiz';

export interface IrtItemParam {
  id: string;
  axisId: string;
  agreePole: Pole;
  type: 'dominance' | 'unfolding';
  phase1Anchor: boolean;
  level: number;
  a: number;
  b: number;
  mfq2: {
    care: number;
    equality: number;
    proportionality: number;
    loyalty: number;
    authority: number;
    purity: number;
  };
  dualProcess: {
    rwa: number;
    sdo: number;
  };
}

export interface AxisPosteriorEstimate {
  axisId: string;
  mean: number;
  sd: number;
  ciLow: number;
  ciHigh: number;
  skipRate: number;
  consistencyQ: number;
  consistencyState: AxisConsistencyState;
  likertCount: number;
  noOpinionCount: number;
}

export interface ResponseStyleEstimate {
  arsHat: number;
  ersHat: number;
}

const IRT_PARAMS = irtParamsRaw as IrtItemParam[];
export const IRT_PARAM_MAP = new Map<string, IrtItemParam>(IRT_PARAMS.map((item) => [item.id, item]));

const DILEMMAS = tradeOffDilemmasPt as TradeOffDilemma[];
export const TRADEOFF_DILEMMA_MAP = new Map<string, TradeOffDilemma>(DILEMMAS.map((d) => [d.id, d]));

// Malha uniforme de quadratura Bayesiana (0, 1.25, ..., 100 -> 81 pontos)
export const THETA_GRID: readonly number[] = Array.from({ length: 81 }, (_, idx) => idx * 1.25);
const PRIOR_SIGMA = 28;
const LOG_PRIOR: readonly number[] = THETA_GRID.map(
  (theta) => -0.5 * Math.pow((theta - 50) / PRIOR_SIGMA, 2)
);

// Parâmetros do Samejima Graded Response Model
const GRM_SCALE = 14;
const GRM_THRESHOLDS: readonly number[] = [-1.65, -0.5, 0.5, 1.65];
const UNFOLDING_PEAK = 1.35;

const clamp = (v: number, min: number, max: number): number => Math.min(max, Math.max(min, v));
const round1 = (v: number): number => Math.round(v * 10) / 10;
const sigmoid = (x: number): number => 1 / (1 + Math.exp(-clamp(x, -30, 30)));

export function answerToLikertIndex(answer: AnswerValue): number | null {
  switch (answer) {
    case 'STRONGLY_DISAGREE':
      return 0;
    case 'DISAGREE':
      return 1;
    case 'NEUTRAL':
      return 2;
    case 'AGREE':
      return 3;
    case 'STRONGLY_AGREE':
      return 4;
    case 'NO_OPINION':
      return null;
  }
}

export function likertCategoryProb(
  theta: number,
  param: IrtItemParam,
  k: number,
  arsHat = 0,
  ersHat = 1
): number {
  let eta: number;
  if (param.type === 'unfolding') {
    // Modelo dobrado de ponto ideal (GGUM simplificado simétrico em torno de b = 50):
    // concordância atinge o pico próximo a theta = b e cai simetricamente nos dois extremos.
    eta = -ersHat * param.a * (Math.abs(theta - param.b) / GRM_SCALE) + UNFOLDING_PEAK + arsHat;
  } else {
    const dir = param.agreePole === 'LEFT' ? theta - param.b : param.b - theta;
    eta = ersHat * param.a * (dir / GRM_SCALE) + arsHat;
  }

  const pGe = (c: number): number => {
    if (c <= 0) return 1;
    if (c >= 5) return 0;
    return sigmoid(eta - GRM_THRESHOLDS[c - 1]);
  };
  return Math.max(1e-7, pGe(k) - pGe(k + 1));
}

function pointFisherInfo(theta: number, param: IrtItemParam, arsHat = 0): number {
  let eta: number;
  let dEtaDTheta: number;
  if (param.type === 'unfolding') {
    const diff = theta - param.b;
    const smoothSign = diff / Math.sqrt(diff * diff + 16);
    eta = -param.a * (Math.abs(diff) / GRM_SCALE) + UNFOLDING_PEAK + arsHat;
    dEtaDTheta = -smoothSign * (param.a / GRM_SCALE);
  } else {
    const dir = param.agreePole === 'LEFT' ? theta - param.b : param.b - theta;
    const sign = param.agreePole === 'LEFT' ? 1 : -1;
    eta = param.a * (dir / GRM_SCALE) + arsHat;
    dEtaDTheta = sign * (param.a / GRM_SCALE);
  }

  const pStar = (c: number): number => (c <= 0 ? 1 : c >= 5 ? 0 : sigmoid(eta - GRM_THRESHOLDS[c - 1]));
  const dStar = (c: number): number => {
    if (c <= 0 || c >= 5) return 0;
    const p = pStar(c);
    return dEtaDTheta * p * (1 - p);
  };

  let info = 0;
  for (let k = 0; k < 5; k++) {
    const pk = Math.max(1e-7, pStar(k) - pStar(k + 1));
    const dk = dStar(k) - dStar(k + 1);
    info += (dk * dk) / pk;
  }
  return info;
}

/**
 * Informação de Fisher politômica exata de Samejima I_i(theta) para roteamento CAT.
 */
export function gradedFisherInfo(theta: number, param: IrtItemParam, arsHat = 0): number {
  if (param.type === 'unfolding' && Math.abs(theta - param.b) < 1e-6) {
    return 0.5 * (
      pointFisherInfo(theta - 4, param, arsHat) +
      pointFisherInfo(theta + 4, param, arsHat)
    );
  }
  return pointFisherInfo(theta, param, arsHat);
}

const EFI_Z_POINTS = [-1.5, -0.75, 0, 0.75, 1.5] as const;
const EFI_RAW_WEIGHTS = EFI_Z_POINTS.map((z) => Math.exp(-0.5 * z * z));
const EFI_WEIGHT_SUM = EFI_RAW_WEIGHTS.reduce((a, b) => a + b, 0);
const EFI_WEIGHTS = EFI_RAW_WEIGHTS.map((w) => w / EFI_WEIGHT_SUM);

/**
 * Informação de Fisher esperada ponderada pela distribuição posterior (quadratura de 5 pontos).
 */
export function expectedGradedFisherInfo(
  mean: number,
  sd: number,
  param: IrtItemParam,
  arsHat = 0
): number {
  const safeSd = Number.isFinite(sd) ? Math.max(0, sd) : 0;
  let total = 0;
  for (let i = 0; i < EFI_Z_POINTS.length; i++) {
    const theta = clamp(mean + EFI_Z_POINTS[i] * safeSd, 0, 100);
    total += EFI_WEIGHTS[i] * gradedFisherInfo(theta, param, arsHat);
  }
  return total;
}

/**
 * Estima Aquiescência (ARS) e Estilo de Resposta Extrema (ERS) sobre pares balanceados L/R.
 * Pares de polos opostos cancelam a posição política substantiva e isolam o estilo humano.
 */
export function estimateResponseStyle(answers: SubmittedAnswer[]): ResponseStyleEstimate {
  const byAxis = new Map<string, { leftSum: number; leftN: number; rightSum: number; rightN: number }>();
  const allLikert: number[] = [];

  for (const ans of answers) {
    const k = answerToLikertIndex(ans.answer);
    if (k === null) continue;
    allLikert.push(k);
    const param = IRT_PARAM_MAP.get(ans.questionId);
    if (!param || param.type === 'unfolding') continue;
    const entry = byAxis.get(param.axisId) ?? { leftSum: 0, leftN: 0, rightSum: 0, rightN: 0 };
    if (param.agreePole === 'LEFT') {
      entry.leftSum += k;
      entry.leftN += 1;
    } else {
      entry.rightSum += k;
      entry.rightN += 1;
    }
    byAxis.set(param.axisId, entry);
  }

  // Média simétrica equilibrada por eixo com pelo menos 1L + 1R
  let pairedMeanSum = 0;
  let pairedAxes = 0;
  for (const entry of byAxis.values()) {
    if (entry.leftN > 0 && entry.rightN > 0) {
      const mL = entry.leftSum / entry.leftN;
      const mR = entry.rightSum / entry.rightN;
      pairedMeanSum += 0.5 * (mL + mR);
      pairedAxes += 1;
    }
  }

  const balancedMean = pairedAxes >= 3 ? pairedMeanSum / pairedAxes : 2.0;
  const arsHat = clamp((balancedMean - 2.0) * 0.65, -0.45, 0.45);

  let ersHat = 1.0;
  if (allLikert.length >= 12) {
    const extremeShare = allLikert.filter((k) => k === 0 || k === 4).length / allLikert.length;
    // Esperado sob uso calibrado ~ 0.28..0.38; ajusta levemente para evitar inflar variância
    ersHat = clamp(0.85 + extremeShare * 0.45, 0.82, 1.22);
  }

  return { arsHat: round1(arsHat * 10) / 10, ersHat: Math.round(ersHat * 100) / 100 };
}

/**
 * Resolve o conjunto completo de estimativas Bayesianas EAP para os eixos informados.
 */
export function computeAxisPosteriors(
  answers: SubmittedAnswer[],
  tradeOffs: SubmittedTradeOff[] = [],
  axisIds: readonly string[],
  knownStyle?: ResponseStyleEstimate
): {
  style: ResponseStyleEstimate;
  posteriors: Record<string, AxisPosteriorEstimate>;
} {
  const style = knownStyle ?? estimateResponseStyle(answers);
  const logPosts = new Map<string, number[]>();
  const likertByAxis = new Map<string, Array<{ param: IrtItemParam; k: number }>>();
  const skipCounts = new Map<string, number>();

  for (const id of axisIds) {
    logPosts.set(id, LOG_PRIOR.slice());
    likertByAxis.set(id, []);
    skipCounts.set(id, 0);
  }

  for (const ans of answers) {
    const param = IRT_PARAM_MAP.get(ans.questionId);
    if (!param || !logPosts.has(param.axisId)) continue;
    const k = answerToLikertIndex(ans.answer);
    if (k === null) {
      skipCounts.set(param.axisId, (skipCounts.get(param.axisId) ?? 0) + 1);
      continue;
    }
    const lp = logPosts.get(param.axisId)!;
    for (let g = 0; g < THETA_GRID.length; g++) {
      lp[g] += Math.log(likertCategoryProb(THETA_GRID[g], param, k, style.arsHat, style.ersHat));
    }
    likertByAxis.get(param.axisId)!.push({ param, k });
  }

  // Atualização Bayesiana suave a partir dos dilemas Conjoint de Trade-Off
  for (const pick of tradeOffs) {
    const dilemma = TRADEOFF_DILEMMA_MAP.get(pick.dilemmaId);
    const opt = dilemma?.options.find((o) => o.id === pick.optionId);
    if (!opt) continue;
    for (const [axisId, delta] of Object.entries(opt.effects)) {
      const lp = logPosts.get(axisId);
      if (!lp) continue;
      if (delta === 0) {
        // Escolha de síntese pragmática fornece evidência moderada para região central (50)
        for (let g = 0; g < THETA_GRID.length; g++) {
          lp[g] -= 0.14 * Math.pow((THETA_GRID[g] - 50) / 18, 2);
        }
      } else {
        // Escolha direcional Bradley–Terry monotônica: nunca puxa extremos de volta para 78/22
        const weight = Math.min(1, Math.abs(delta) / 10) * 0.45;
        if (delta > 0) {
          for (let g = 0; g < THETA_GRID.length; g++) {
            lp[g] += weight * Math.log(sigmoid((THETA_GRID[g] - 50) / 18));
          }
        } else {
          for (let g = 0; g < THETA_GRID.length; g++) {
            lp[g] += weight * Math.log(sigmoid((50 - THETA_GRID[g]) / 18));
          }
        }
      }
    }
  }

  const posteriors: Record<string, AxisPosteriorEstimate> = {};
  for (const axisId of axisIds) {
    const lp = logPosts.get(axisId)!;
    const maxLp = Math.max(...lp);
    let Z = 0;
    const weights = new Array<number>(THETA_GRID.length);
    for (let g = 0; g < THETA_GRID.length; g++) {
      const w = Math.exp(lp[g] - maxLp);
      weights[g] = w;
      Z += w;
    }

    let mean = 0;
    for (let g = 0; g < THETA_GRID.length; g++) {
      mean += (weights[g] / Z) * THETA_GRID[g];
    }
    let varSum = 0;
    for (let g = 0; g < THETA_GRID.length; g++) {
      varSum += (weights[g] / Z) * Math.pow(THETA_GRID[g] - mean, 2);
    }
    const sd = Math.sqrt(varSum);
    const ciLow = round1(clamp(mean - 1.96 * sd, 0, 100));
    const ciHigh = round1(clamp(mean + 1.96 * sd, 0, 100));

    const items = likertByAxis.get(axisId)!;
    const noOpinionCount = skipCounts.get(axisId) ?? 0;
    const totalCount = items.length + noOpinionCount;
    const skipRate = totalCount > 0 ? noOpinionCount / totalCount : 0;

    // Índice Q_d de tensão interna / sincretismo: mede dispersão padronizada entre itens L/R ajustados ao theta estimado
    let consistencyQ = 0;
    if (items.length >= 2) {
      let devSq = 0;
      for (const it of items) {
        let expK = 0;
        for (let k = 0; k < 5; k++) {
          expK += k * likertCategoryProb(mean, it.param, k, style.arsHat, style.ersHat);
        }
        devSq += Math.pow(it.k - expK, 2);
      }
      consistencyQ = Math.round(Math.sqrt(devSq / items.length) * 100) / 100;
    }

    // Classificação epistêmica para desfazer a "Armadilha dos 50%"
    let consistencyState: AxisConsistencyState = 'consistent_pole';
    if (totalCount === 0 || skipRate >= 0.5) {
      consistencyState = 'low_salience';
    } else if (Math.abs(mean - 50) < 12 && consistencyQ > 1.35 && items.length >= 3) {
      consistencyState = 'syncretic';
    } else if (sd >= 12.5 && items.length < 4) {
      consistencyState = 'high_uncertainty';
    } else if (Math.abs(mean - 50) < 10) {
      consistencyState = 'consistent_moderate';
    }

    // Se todas as respostas dadas tiveram polaridade perfeitamente balanceada e idêntica (ex: 100% AGREE ou 100% NEUTRAL),
    // fixa exatamente 50.0 para evitar micro-resíduos numéricos de quadratura.
    const exactMean = Math.abs(mean - 50) < 0.15 ? 50.0 : round1(clamp(mean, 0, 100));

    posteriors[axisId] = {
      axisId,
      mean: exactMean,
      sd: round1(sd),
      ciLow,
      ciHigh,
      skipRate: Math.round(skipRate * 100) / 100,
      consistencyQ,
      consistencyState,
      likertCount: items.length,
      noOpinionCount
    };
  }

  return { style, posteriors };
}
