import { getLocalQuizPayload } from '../services/localEngine';
import type { AnswerValue, Axis, AxisResult, Pole, Question, QuestionHelp, QuizVariant } from '../types/quiz';
import type { SavedAnswers } from './quizProgress';
import type { Religion } from './religion';

export const ANSWER_SCORE: Record<AnswerValue, number> = {
  STRONGLY_AGREE: 1.0,
  AGREE: 0.75,
  NEUTRAL: 0.5,
  DISAGREE: 0.25,
  STRONGLY_DISAGREE: 0.0,
  NO_OPINION: 0.5
};

export const ANSWER_STANCE_ORDER: readonly AnswerValue[] = [
  'STRONGLY_AGREE',
  'AGREE',
  'NEUTRAL',
  'DISAGREE',
  'STRONGLY_DISAGREE',
  'NO_OPINION'
];

export interface ReviewedAnswerItem {
  index: number;
  questionId: string;
  text: string;
  axisId: string;
  axisLabel: string;
  leftPole: string;
  rightPole: string;
  leftColor: string;
  rightColor: string;
  agreePole: Pole;
  weight: number;
  answer: AnswerValue;
  answerLabel: string;
  /** Signed contribution in percentage points toward leftPole (+ = leftPole, - = rightPole, 0 = neutral). */
  impactPercent: number;
  absImpactPercent: number;
  pushedPole: string | null;
  pushedSide: 'left' | 'right' | 'neutral';
  help: QuestionHelp | null;
}

export interface ReviewedArchetypeItem {
  questionId: string;
  label: string;
  questionText: string;
  chosenId: string;
  chosenText: string;
  weightNote: string;
}

export interface AnswerReviewSummary {
  variant: QuizVariant;
  variantLabel: string;
  totalAnswered: number;
  counts: Record<AnswerValue, number>;
  items: ReviewedAnswerItem[];
  axesPresent: Axis[];
  archetypes: ReviewedArchetypeItem[];
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

function resolveReligionLabel(
  religion: Religion | null | undefined,
  archetypeChoices: Record<string, string>,
  lang: string
): string | null {
  const isEn = lang.startsWith('en');
  if (religion === 'catholic') return isEn ? 'Catholic (Christianity)' : 'Católica (Cristianismo)';
  if (religion === 'protestant') return isEn ? 'Protestant (Christianity)' : 'Protestante (Cristianismo)';
  if (religion === 'orthodox') return isEn ? 'Orthodox (Christianity)' : 'Ortodoxa (Cristianismo)';
  if (religion === 'judaism') return isEn ? 'Judaism' : 'Judaísmo';
  if (religion === 'islam') return isEn ? 'Islam' : 'Islamismo';
  if (religion === 'buddhism') return isEn ? 'Buddhism' : 'Budismo';
  if (religion === 'hinduism') return isEn ? 'Hinduism' : 'Hinduísmo';
  if (religion === 'other') return isEn ? 'Other religion' : 'Outra religião';

  const relChoice = archetypeChoices.religiao;
  const denChoice = archetypeChoices.denominacao;
  if (relChoice === 'F') return isEn ? 'No religion, agnostic or atheist' : 'Sem religião, agnóstico ou ateu';
  if (relChoice === 'G') return isEn ? 'Other religion' : 'Outra religião';
  if (relChoice === 'B') return isEn ? 'Judaism' : 'Judaísmo';
  if (relChoice === 'C') return isEn ? 'Islam' : 'Islamismo';
  if (relChoice === 'D') return isEn ? 'Buddhism' : 'Budismo';
  if (relChoice === 'E') return isEn ? 'Hinduism' : 'Hinduísmo';
  if (relChoice === 'A') {
    if (denChoice === 'A') return isEn ? 'Catholic (Christianity)' : 'Católica (Cristianismo)';
    if (denChoice === 'B') return isEn ? 'Protestant (Christianity)' : 'Protestante (Cristianismo)';
    if (denChoice === 'C') return isEn ? 'Orthodox (Christianity)' : 'Ortodoxa (Cristianismo)';
    return isEn ? 'Christianity' : 'Cristianismo';
  }
  return null;
}

function resolveVariantLabel(variant: QuizVariant, lang: string): string {
  const isEn = lang.startsWith('en');
  if (variant === 'short') return isEn ? 'Quick Adaptive (39 questions + 4 trade-offs)' : 'Rápido Adaptativo (39 questões + 4 trade-offs)';
  if (variant === 'extreme') return isEn ? 'Complete Audit (260 questions + 6 trade-offs)' : 'Auditoria Completa (260 questões + 6 trade-offs)';
  return isEn ? 'Scientific Standard (52 questions + 5 trade-offs)' : 'Padrão Científico (52 questões + 5 trade-offs)';
}

export function buildAnswerReview(
  saved: SavedAnswers,
  lang: string,
  religion?: Religion | null
): AnswerReviewSummary {
  const payload = getLocalQuizPayload(saved.variant, lang);
  const questionMap = new Map<string, Question>();
  for (const q of payload.questions) {
    questionMap.set(q.id, q);
  }
  const axisMap = new Map<string, Axis>();
  for (const ax of payload.axes) {
    axisMap.set(ax.id, ax);
  }
  const answerLabelMap = new Map<AnswerValue, string>();
  for (const opt of payload.answerOptions) {
    answerLabelMap.set(opt.id, opt.label);
  }

  const orderedPairs: Array<{ question: Question; answer: AnswerValue }> = [];
  const seenIds = new Set<string>();
  for (const qId of saved.questionIds) {
    const ans = saved.answers[qId];
    const q = questionMap.get(qId);
    if (q && ans && !seenIds.has(qId)) {
      seenIds.add(qId);
      orderedPairs.push({ question: q, answer: ans });
    }
  }
  for (const [qId, ans] of Object.entries(saved.answers)) {
    if (seenIds.has(qId)) continue;
    const q = questionMap.get(qId);
    if (q && ans) {
      seenIds.add(qId);
      orderedPairs.push({ question: q, answer: ans });
    }
  }

  const axisTotalWeights = new Map<string, number>();
  for (const { question, answer } of orderedPairs) {
    if (answer === 'NO_OPINION') continue;
    const prev = axisTotalWeights.get(question.axisId) ?? 0;
    axisTotalWeights.set(question.axisId, prev + (question.weight ?? 1));
  }

  const counts: Record<AnswerValue, number> = {
    STRONGLY_AGREE: 0,
    AGREE: 0,
    NEUTRAL: 0,
    DISAGREE: 0,
    STRONGLY_DISAGREE: 0,
    NO_OPINION: 0
  };

  const items: ReviewedAnswerItem[] = orderedPairs.map(({ question, answer }, idx) => {
    counts[answer] = (counts[answer] ?? 0) + 1;
    const axis = axisMap.get(question.axisId);
    const axisTotalWeight = axisTotalWeights.get(question.axisId) ?? 0;
    const isNoOp = answer === 'NO_OPINION';
    const rawScore = ANSWER_SCORE[answer] ?? 0.5;
    const directed = isNoOp ? 0 : question.agreePole === 'LEFT' ? rawScore - 0.5 : 0.5 - rawScore;
    const w = question.weight ?? 1;
    const impactPercent = axisTotalWeight > 0 && !isNoOp ? round1(((w * directed) / axisTotalWeight) * 100) : 0;
    const leftPole = axis?.leftPole ?? '';
    const rightPole = axis?.rightPole ?? '';
    const pushedSide: 'left' | 'right' | 'neutral' =
      impactPercent > 0 ? 'left' : impactPercent < 0 ? 'right' : 'neutral';
    const pushedPole = pushedSide === 'left' ? leftPole : pushedSide === 'right' ? rightPole : null;

    return {
      index: idx + 1,
      questionId: question.id,
      text: question.text,
      axisId: question.axisId,
      axisLabel: axis?.label ?? question.axisId,
      leftPole,
      rightPole,
      leftColor: axis?.leftColor ?? '#56D6C4',
      rightColor: axis?.rightColor ?? '#D99B52',
      agreePole: question.agreePole,
      weight: w,
      answer,
      answerLabel: answerLabelMap.get(answer) ?? answer,
      impactPercent,
      absImpactPercent: round1(Math.abs(impactPercent)),
      pushedPole,
      pushedSide,
      help: question.help ?? null
    };
  });

  const axesPresent = payload.axes.filter((ax) => axisTotalWeights.has(ax.id));

  const zeroWeightLabel = lang.startsWith('en') ? '0% axis weight (symbolic mirror only)' : '0% nos eixos (espelho simbólico)';
  const archetypes: ReviewedArchetypeItem[] = [];
  for (const aq of payload.archetypeQuestions ?? []) {
    const chosenId = saved.archetypeChoices[aq.id];
    if (!chosenId) continue;
    const chosenOpt = aq.options.find((opt) => opt.id === chosenId);
    archetypes.push({
      questionId: aq.id,
      label: aq.label,
      questionText: aq.text,
      chosenId,
      chosenText: chosenOpt?.text ?? chosenId,
      weightNote: zeroWeightLabel
    });
  }

  const relDisplay = resolveReligionLabel(religion, saved.archetypeChoices, lang);
  if (relDisplay) {
    archetypes.push({
      questionId: 'religiao',
      label: lang.startsWith('en') ? 'Religion / Tradition' : 'Religião / Vertente',
      questionText: lang.startsWith('en') ? 'Do you follow a religion? We only use this to tailor your recommendations.' : 'Você segue alguma religião? Usamos isso só para ajustar as recomendações.',
      chosenId: religion ?? saved.archetypeChoices.religiao ?? '',
      chosenText: relDisplay,
      weightNote: zeroWeightLabel
    });
  }

  return {
    variant: saved.variant,
    variantLabel: resolveVariantLabel(saved.variant, lang),
    totalAnswered: items.length,
    counts,
    items,
    axesPresent,
    archetypes
  };
}

export function groupReviewedAnswersByAxis(
  items: readonly ReviewedAnswerItem[],
  axes: readonly Axis[] | readonly AxisResult[]
): Array<{ axisId: string; label: string; items: ReviewedAnswerItem[] }> {
  const byAxis = new Map<string, ReviewedAnswerItem[]>();
  for (const item of items) {
    const list = byAxis.get(item.axisId) ?? [];
    list.push(item);
    byAxis.set(item.axisId, list);
  }
  const groups: Array<{ axisId: string; label: string; items: ReviewedAnswerItem[] }> = [];
  for (const ax of axes) {
    const axisId = 'axisId' in ax ? ax.axisId : ax.id;
    const list = byAxis.get(axisId);
    if (list && list.length > 0) {
      groups.push({ axisId, label: ax.label, items: list });
    }
  }
  return groups;
}
