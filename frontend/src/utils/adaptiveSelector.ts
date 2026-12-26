/**
 * Polus Engine v2.0 — Bayesian Computerized Adaptive Testing (CAT) Selector in 2 Phases.
 * Phase 1: Exact 1L + 1R discriminating anchor per axis (26 items, zero acquiescence asymmetry).
 * Phase 2: Sequential Fisher Information selection targeting highest posterior uncertainty.
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import type { Question, QuizPayload, QuizVariant, SubmittedAnswer } from '../types/quiz';
import { computeAxisPosteriors, expectedGradedFisherInfo, IRT_PARAM_MAP } from './irtEngine';

export function getTargetCountForVariant(variant: QuizVariant, axisCount = 13, poolLength = 260): number {
  if (variant === 'extreme') return poolLength;
  if (variant === 'extended') return axisCount * 4; // 52 questões (26 âncoras + 26 adaptativas)
  return axisCount * 3; // 39 questões (26 âncoras + 13 adaptativas)
}

export function getTradeOffQuotaForVariant(variant: QuizVariant): number {
  if (variant === 'extreme') return 6;
  if (variant === 'extended') return 5;
  return 4;
}

function shuffleWithRng<T>(items: T[], rng: () => number): T[] {
  const arr = items.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function interleaveAlternatingPoles(items: Question[], rng: () => number): Question[] {
  const left = items.filter((q) => q.agreePole === 'LEFT');
  const right = items.filter((q) => q.agreePole === 'RIGHT');
  const ordered: Question[] = [];
  let li = 0;
  let ri = 0;
  let pickLeft = rng() < 0.5;
  while (li < left.length || ri < right.length) {
    if (pickLeft && li < left.length) ordered.push(left[li++]);
    else if (!pickLeft && ri < right.length) ordered.push(right[ri++]);
    else if (li < left.length) ordered.push(left[li++]);
    else ordered.push(right[ri++]);
    pickLeft = !pickLeft;
  }
  return ordered;
}

/**
 * Constrói a Fase 1 simétrica (26 âncoras: 1 LEFT + 1 RIGHT por eixo com alta discriminação central).
 */
export function buildPhase1Anchors(
  pool: Question[],
  axisIds: readonly string[],
  rng: () => number = Math.random
): Question[] {
  const anchors: Question[] = [];
  for (const axisId of axisIds) {
    const axisQs = pool.filter((q) => q.axisId === axisId);
    const paramOf = (q: Question) => IRT_PARAM_MAP.get(q.id);
    const flagged = axisQs.filter((q) => paramOf(q)?.phase1Anchor);
    const left = flagged.find((q) => q.agreePole === 'LEFT') ?? axisQs.find((q) => q.agreePole === 'LEFT');
    const right = flagged.find((q) => q.agreePole === 'RIGHT') ?? axisQs.find((q) => q.agreePole === 'RIGHT');
    if (left) anchors.push(left);
    if (right) anchors.push(right);
  }
  // Embaralha respeitando alternância de polos para não agrupar perguntas do mesmo eixo em sequência
  return interleaveAlternatingPoles(shuffleWithRng(anchors, rng), rng);
}

/**
 * Seleciona dinamicamente a próxima pergunta mais informativa da Fase 2 (CAT Bayesiano).
 */
export function selectNextAdaptiveQuestion(params: {
  pool: Question[];
  askedIds: ReadonlySet<string>;
  excludedIds?: ReadonlySet<string>;
  answers: SubmittedAnswer[];
  axisIds: readonly string[];
  variant: QuizVariant;
}): Question | null {
  const { pool, askedIds, excludedIds, answers, axisIds, variant } = params;
  const maxPerAxis = variant === 'short' ? 5 : variant === 'extended' ? 7 : 20;

  // Conta itens já apresentados (ou respondidos) por eixo e polo
  const countsByAxis = new Map<string, { left: number; right: number; total: number }>();
  for (const ax of axisIds) countsByAxis.set(ax, { left: 0, right: 0, total: 0 });
  const qMap = new Map(pool.map((q) => [q.id, q]));

  for (const id of askedIds) {
    const q = qMap.get(id);
    if (!q) continue;
    const entry = countsByAxis.get(q.axisId);
    if (!entry) continue;
    entry.total += 1;
    if (q.agreePole === 'LEFT') entry.left += 1;
    else entry.right += 1;
  }

  const { style, posteriors } = computeAxisPosteriors(answers, [], axisIds);

  // Ordena eixos por prioridade estatística: SD * boost na zona central (50) * bônus se tiver menos questões
  const rankedAxes = axisIds
    .map((axisId) => {
      const counts = countsByAxis.get(axisId)!;
      const post = posteriors[axisId];
      const available = pool.filter(
        (q) => q.axisId === axisId && !askedIds.has(q.id) && !excludedIds?.has(q.id)
      );
      if (available.length === 0 || counts.total >= maxPerAxis) {
        return { axisId, priority: -1, available };
      }
      const boundaryBoost = 1 + 0.2 * Math.exp(-Math.pow((post.mean - 50) / 15, 2));
      const balanceFactor = 1 + 0.15 / Math.max(1, counts.total);
      const uncertaintyBoost = post.consistencyState === 'syncretic' ? 1.15 : 1.0;
      const priority = post.sd * boundaryBoost * balanceFactor * uncertaintyBoost;
      return { axisId, priority, available };
    })
    .filter((entry) => entry.priority > 0)
    .sort((a, b) => b.priority - a.priority);

  if (rankedAxes.length === 0) return null;

  const chosen = rankedAxes[0];
  const counts = countsByAxis.get(chosen.axisId)!;
  const post = posteriors[chosen.axisId];

  // Mantém paridade entre polos |left - right| <= 1 sempre que possível
  let candidates = chosen.available;
  if (counts.left > counts.right) {
    const rights = candidates.filter((q) => q.agreePole === 'RIGHT');
    if (rights.length > 0) candidates = rights;
  } else if (counts.right > counts.left) {
    const lefts = candidates.filter((q) => q.agreePole === 'LEFT');
    if (lefts.length > 0) candidates = lefts;
  }

  let bestQ = candidates[0];
  let bestInfo = -1;
  for (const q of candidates) {
    const p = IRT_PARAM_MAP.get(q.id);
    const info = p ? expectedGradedFisherInfo(post.mean, post.sd, p, style.arsHat) : 0.1;
    if (info > bestInfo) {
      bestInfo = info;
      bestQ = q;
    }
  }
  return bestQ;
}

/**
 * Monta um lote completo inicial (Fase 1 âncoras; no modo extremo, todas as 260 intercaladas).
 */
export function initAdaptiveQuizPayload(
  fullPoolPayload: QuizPayload,
  variant: QuizVariant,
  rng: () => number = Math.random
): QuizPayload {
  const axisIds = fullPoolPayload.axes.map((a) => a.id);
  const targetCount = getTargetCountForVariant(variant, axisIds.length, fullPoolPayload.questions.length);

  if (variant === 'extreme') {
    const ordered = interleaveAlternatingPoles(shuffleWithRng(fullPoolPayload.questions, rng), rng);
    return {
      ...fullPoolPayload,
      variant: 'extreme',
      questions: ordered,
      questionCount: ordered.length,
      questionsPerAxis: 20
    };
  }

  // Inicializa com as 26 âncoras da Fase 1; a Fase 2 é injetada adaptativamente resposta a resposta em App.tsx
  const anchors = buildPhase1Anchors(fullPoolPayload.questions, axisIds, rng);
  return {
    ...fullPoolPayload,
    variant,
    questions: anchors,
    questionCount: targetCount,
    questionsPerAxis: variant === 'extended' ? 4 : 3
  };
}
