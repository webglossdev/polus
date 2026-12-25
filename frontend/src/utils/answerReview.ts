import { pickLocale } from '../i18n/pickLocale';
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
  const labels = pickLocale(
    {
      pt: {
        catholic: 'Católica (Cristianismo)', protestant: 'Protestante (Cristianismo)', orthodox: 'Ortodoxa (Cristianismo)',
        christianity: 'Cristianismo', judaism: 'Judaísmo', islam: 'Islamismo', buddhism: 'Budismo', hinduism: 'Hinduísmo',
        other: 'Outra religião', none: 'Sem religião, agnóstico ou ateu'
      },
      en: {
        catholic: 'Catholic (Christianity)', protestant: 'Protestant (Christianity)', orthodox: 'Orthodox (Christianity)',
        christianity: 'Christianity', judaism: 'Judaism', islam: 'Islam', buddhism: 'Buddhism', hinduism: 'Hinduism',
        other: 'Other religion', none: 'No religion, agnostic or atheist'
      },
      es: {
        catholic: 'Católica (Cristianismo)', protestant: 'Protestante (Cristianismo)', orthodox: 'Ortodoxa (Cristianismo)',
        christianity: 'Cristianismo', judaism: 'Judaísmo', islam: 'Islam', buddhism: 'Budismo', hinduism: 'Hinduismo',
        other: 'Otra religión', none: 'Sin religión, agnóstico o ateo'
      },
      de: {
        catholic: 'Katholisch (Christentum)', protestant: 'Protestantisch (Christentum)', orthodox: 'Orthodox (Christentum)',
        christianity: 'Christentum', judaism: 'Judentum', islam: 'Islam', buddhism: 'Buddhismus', hinduism: 'Hinduismus',
        other: 'Andere Religion', none: 'Keine Religion, agnostisch oder atheistisch'
      },
      it: {
        catholic: 'Cattolica (Cristianesimo)', protestant: 'Protestante (Cristianesimo)', orthodox: 'Ortodossa (Cristianesimo)',
        christianity: 'Cristianesimo', judaism: 'Ebraismo', islam: 'Islam', buddhism: 'Buddhismo', hinduism: 'Induismo',
        other: 'Altra religione', none: 'Nessuna religione, agnostico o ateo'
      },
      ru: {
        catholic: 'Католичество (христианство)', protestant: 'Протестантизм (христианство)', orthodox: 'Православие (христианство)',
        christianity: 'Христианство', judaism: 'Иудаизм', islam: 'Ислам', buddhism: 'Буддизм', hinduism: 'Индуизм',
        other: 'Другая религия', none: 'Без религии, агностик или атеист'
      },
      fr: {
        catholic: 'Catholique (Christianisme)', protestant: 'Protestante (Christianisme)', orthodox: 'Orthodoxe (Christianisme)',
        christianity: 'Christianisme', judaism: 'Judaïsme', islam: 'Islam', buddhism: 'Bouddhisme', hinduism: 'Hindouisme',
        other: 'Autre religion', none: 'Sans religion, agnostique ou athée'
      }
    },
    lang
  );
  if (religion && religion in labels) return labels[religion as keyof typeof labels];

  const relChoice = archetypeChoices.religiao;
  const denChoice = archetypeChoices.denominacao;
  if (relChoice === 'F') return labels.none;
  if (relChoice === 'G') return labels.other;
  if (relChoice === 'B') return labels.judaism;
  if (relChoice === 'C') return labels.islam;
  if (relChoice === 'D') return labels.buddhism;
  if (relChoice === 'E') return labels.hinduism;
  if (relChoice === 'A') {
    if (denChoice === 'A') return labels.catholic;
    if (denChoice === 'B') return labels.protestant;
    if (denChoice === 'C') return labels.orthodox;
    return labels.christianity;
  }
  return null;
}

function resolveVariantLabel(variant: QuizVariant, lang: string): string {
  const names = pickLocale(
    {
      pt: { short: 'Rápido Adaptativo (39 questões + 4 trade-offs)', extended: 'Padrão Científico (52 questões + 5 trade-offs)', extreme: 'Auditoria Completa (260 questões + 6 trade-offs)' },
      en: { short: 'Quick Adaptive (39 questions + 4 trade-offs)', extended: 'Scientific Standard (52 questions + 5 trade-offs)', extreme: 'Complete Audit (260 questions + 6 trade-offs)' },
      es: { short: 'Rápido Adaptativo (39 preguntas + 4 dilemas)', extended: 'Estándar Científico (52 preguntas + 5 dilemas)', extreme: 'Auditoría Completa (260 preguntas + 6 dilemas)' },
      de: { short: 'Adaptiver Schnelltest (39 Fragen + 4 Zielkonflikte)', extended: 'Wissenschaftlicher Standard (52 Fragen + 5 Zielkonflikte)', extreme: 'Vollständiges Audit (260 Fragen + 6 Zielkonflikte)' },
      it: { short: 'Rapido Adattivo (39 domande + 4 dilemmi)', extended: 'Standard Scientifico (52 domande + 5 dilemmi)', extreme: 'Audit Completo (260 domande + 6 dilemmi)' },
      ru: { short: 'Быстрый адаптивный (39 вопросов + 4 дилеммы)', extended: 'Научный стандарт (52 вопроса + 5 дилемм)', extreme: 'Полный аудит (260 вопросов + 6 дилемм)' },
      fr: { short: 'Rapide Adaptatif (39 questions + 4 arbitrages)', extended: 'Standard Scientifique (52 questions + 5 arbitrages)', extreme: 'Audit Complet (260 questions + 6 arbitrages)' }
    },
    lang
  );
  return names[variant === 'short' ? 'short' : variant === 'extreme' ? 'extreme' : 'extended'];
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

  const zeroWeightLabel = pickLocale(
    {
      pt: '0% nos eixos (espelho simbólico)',
      en: '0% axis weight (symbolic mirror only)',
      es: '0% en los ejes (espejo simbólico)',
      de: '0 % Achsengewicht (nur symbolischer Spiegel)',
      it: '0% sugli assi (solo specchio simbolico)',
      ru: '0% веса на осях (только символическое зеркало)',
      fr: '0 % de poids sur les axes (miroir symbolique)',
    },
    lang
  );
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
      label: pickLocale(
        {
          pt: 'Religião / Vertente',
          en: 'Religion / Tradition',
          es: 'Religión / Vertiente',
          de: 'Religion / Strömung',
          it: 'Religione / Tradizione',
          ru: 'Религия / Традиция',
          fr: 'Religion / Tradition',
        },
        lang
      ),
      questionText: pickLocale(
        {
          pt: 'Você segue alguma religião? Usamos isso só para ajustar as recomendações.',
          en: 'Do you follow a religion? We only use this to tailor your recommendations.',
          es: '¿Sigues alguna religión? Lo usamos solo para ajustar tus recomendaciones.',
          de: 'Folgen Sie einer Religion? Wir nutzen dies nur zur Anpassung Ihrer Empfehlungen.',
          it: 'Segui qualche religione? La usiamo solo per adattare i tuoi consigli.',
          ru: 'Вы придерживаетесь какой-либо религии? Мы используем это только для настройки рекомендаций.',
          fr: 'Suivez-vous une religion ? Nous utilisons cela uniquement pour ajuster vos recommandations.',
        },
        lang
      ),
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
