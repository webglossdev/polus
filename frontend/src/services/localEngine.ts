/**
 * Polus Engine v2.0 — 100% Client-Side TypeScript, IRT & Spatial Matching Engine
 * SPDX-License-Identifier: AGPL-3.0-or-later
 *
 * Pure browser execution across 13 orthogonal axes, polytomous Bayesian IRT (GRM + GGUM),
 * conjoint trade-offs, Merrill–Grofman spatial matching with Ledoit–Wolf shrinkage,
 * Halton QMC 95% credible intervals, and zero paywalls.
 */

import axesPt from '../../../data/axes.json';
import axesEn from '../../../data/i18n/en/axes.json';
import questionsPt from '../../../data/questions-pool.json';
import questionsEn from '../../../data/i18n/en/questions.json';
import questionHelpPt from '../../../data/question-help.json';
import questionHelpEn from '../../../data/i18n/en/question-help.json';
import glossaryPt from '../../../data/glossary.json';
import glossaryEn from '../../../data/i18n/en/glossary.json';
import archetypeRaw from '../../../data/archetype-questions.json';
import ideologiesPt from '../../../data/ideologies.json';
import ideologiesEn from '../../../data/i18n/en/ideologies.json';
import ideologyProfiles from '../../../data/ideology-profiles.json';
import ideologiesEvidenceRaw from '../../../data/ideologies-evidence.json';
import countriesPt from '../../../data/countries.json';
import countriesEn from '../../../data/i18n/en/countries.json';
import countryProfiles from '../../../data/countries-profiles.json';
import countriesEvidenceRaw from '../../../data/countries-evidence.json';
import partiesPt from '../../../data/parties.json';
import partiesEn from '../../../data/i18n/en/parties.json';
import partyProfiles from '../../../data/parties-profiles.json';
import partiesEvidenceRaw from '../../../data/parties-evidence.json';
import personalitiesPt from '../../../data/personalities.json';
import personalitiesEn from '../../../data/i18n/en/personalities.json';
import personalityProfiles from '../../../data/personality-profiles.json';
import personalitiesEvidenceRaw from '../../../data/personalities-evidence.json';
import booksRaw from '../../../data/books.json';
import politicalValuesPt from '../../../data/political-values.json';
import politicalValuesEn from '../../../data/i18n/en/political-values.json';
import axisAnalysisPt from '../../../data/axis-analysis.json';
import axisAnalysisEn from '../../../data/i18n/en/axis-analysis.json';
import populationStatsRaw from '../../../data/population-stats.json';
import tradeOffDilemmasPt from '../../../data/tradeoff-dilemmas.json';
import tradeOffDilemmasEn from '../../../data/i18n/en/tradeoff-dilemmas.json';

import type {
  AnswerImpact,
  AnswerOption,
  AnswerValue,
  ArchetypeQuestion,
  Axis,
  AxisAnalysis,
  AxisDivergence,
  AxisOutlier,
  AxisResult,
  AxisTension,
  BookRecommendation,
  CompareDetail,
  CompareItem,
  CompareNearest,
  ComparePair,
  CompareProfile,
  CompareProfiles,
  CompareType,
  CountryDimensionMatch,
  CountryMatch,
  DimensionMatch,
  Disagreement,
  EvidenceSource,
  GovernmentSeat,
  IdeologyMatch,
  PartyAxisDivergence,
  PartyDimensionMatch,
  PartyMatch,
  PartyPracticeAudit,
  PersonalityCategory,
  PersonalityMatch,
  Pole,
  PoliticalValue,
  PopulationAxisComparison,
  PopulationComparison,
  PremiumRanking,
  PremiumReport,
  ProfileDimension,
  Question,
  QuestionHelp,
  QuestionTerm,
  QuizPayload,
  QuizResult,
  QuizV2Preferences,
  QuizVariant,
  RankingRow,
  SubmittedAnswer,
  SymbolicAxisComparison,
  SymbolicDimensionComparison,
  SymbolicOperationalComparison,
  TimelineEntry,
  TimelineEra,
  TradeOffDilemma
} from '../types/quiz';
import type { CompareRef } from '../utils/compareUrl';
import { ApiError } from './apiError';
import { computeAxisPosteriors, type AxisPosteriorEstimate } from '../utils/irtEngine';
import { computePragmatismProfile, computePsychologicalProfiles } from '../utils/psychometricsProfile';
import { resolveLang7, pickLocale } from '../i18n/pickLocale';
import { INTL_LOCALE } from '../i18n';
import {
  evaluateRankingConfidence,
  scoreVectorsPolusV2,
  upgradeLegacy12VectorTo13,
  type MatchScoringOptions
} from '../utils/spatialMatcher';
import {
  isCountryEntryInNationalScope,
  isPartyInNationalScope,
  isPersonalityInNationalScope,
  type NationalCountryId
} from '../utils/localScope';

const ANSWER_SCORE: Record<AnswerValue, number> = {
  STRONGLY_AGREE: 1.0,
  AGREE: 0.75,
  NEUTRAL: 0.5,
  DISAGREE: 0.25,
  STRONGLY_DISAGREE: 0.0,
  NO_OPINION: 0.5
};

const round1 = (v: number): number => Math.round(v * 10) / 10;
const clamp = (v: number, min: number, max: number): number => Math.min(max, Math.max(min, v));

const resolveLocale = (lang: string): 'pt' | 'en' | 'es' | 'de' | 'it' | 'ru' | 'fr' => {
  const code = lang.toLowerCase().slice(0, 2);
  if (code === 'pt') return 'pt';
  if (code === 'es' || code === 'de' || code === 'it' || code === 'ru' || code === 'fr') return code;
  return 'en';
};

// Não-PT (es/de/it/ru/fr) cai no corpus auditado EN v2 em vez do português para perguntas/IRT/glossário,
// enquanto catálogos, eixos e análise de eixos usam a tradução do idioma carregada por preloadLocaleData().
const normLang = (lang: string): 'pt' | 'en' => (lang.toLowerCase().startsWith('pt') ? 'pt' : 'en');

interface LocaleOverlayPack {
  axes: Map<string, Partial<Axis>>;
  ideologies: Map<string, Record<string, unknown>>;
  countries: Map<string, Record<string, unknown>>;
  parties: Map<string, Record<string, unknown>>;
  personalities: Map<string, Record<string, unknown>>;
  politicalValues: Map<string, { label?: string; name?: string; description?: string }>;
  axisAnalysis: Record<string, string>;
  tradeOffDilemmas: TradeOffDilemma[] | null;
  populationFindings: Record<string, string>;
  questions: Map<string, string>;
  glossary: Array<{ term: string; definition: string; match: string[] }> | null;
}

const extraLocaleCache = new Map<string, LocaleOverlayPack>();
const extraLocalePromises = new Map<string, Promise<void>>();

const I18N_EXTRA_GLOB = import.meta.glob<unknown>(
  '../../../data/i18n/{es,de,it,ru,fr}/{axes,axis-analysis,countries,glossary,ideologies,parties,personalities,political-values,questions,tradeoff-dilemmas,population-stats}.json'
);

export async function preloadLocaleData(lang: string): Promise<void> {
  const loc = resolveLocale(lang);
  if (loc === 'pt' || loc === 'en' || extraLocaleCache.has(loc)) return;
  const existing = extraLocalePromises.get(loc);
  if (existing) return existing;

  const task = (async () => {
    const loadFile = async <T,>(file: string): Promise<T | null> => {
      const loader = I18N_EXTRA_GLOB[`../../../data/i18n/${loc}/${file}`];
      if (!loader) return null;
      const mod = (await loader()) as { default?: T } | T;
      return (mod && typeof mod === 'object' && 'default' in mod ? (mod as { default: T }).default : mod) as T;
    };

    const [axesArr, ideoArr, ctyArr, partyArr, persArr, pvArr, aaObj, tdArr, popObj, qArr, glossArr] = await Promise.all([
      loadFile<Array<Partial<Axis> & { id: string }>>('axes.json'),
      loadFile<Array<Record<string, unknown> & { id: string }>>('ideologies.json'),
      loadFile<Array<Record<string, unknown> & { id: string }>>('countries.json'),
      loadFile<Array<Record<string, unknown> & { id: string }>>('parties.json'),
      loadFile<Array<Record<string, unknown> & { id: string }>>('personalities.json'),
      loadFile<Array<{ id: string; label?: string; name?: string; description?: string }>>('political-values.json'),
      loadFile<Record<string, string>>('axis-analysis.json'),
      loadFile<TradeOffDilemma[]>('tradeoff-dilemmas.json'),
      loadFile<{ findings?: Record<string, string> }>('population-stats.json'),
      loadFile<Array<{ id: string; text: string }>>('questions.json'),
      loadFile<Array<{ term: string; definition: string; match: string[] }>>('glossary.json')
    ]);

    extraLocaleCache.set(loc, {
      axes: new Map((axesArr ?? []).map((x) => [x.id, x])),
      ideologies: new Map((ideoArr ?? []).map((x) => [x.id, x])),
      countries: new Map((ctyArr ?? []).map((x) => [x.id, x])),
      parties: new Map((partyArr ?? []).map((x) => [x.id, x])),
      personalities: new Map((persArr ?? []).map((x) => [x.id, x])),
      politicalValues: new Map((pvArr ?? []).map((x) => [x.id, x])),
      axisAnalysis: aaObj ?? {},
      tradeOffDilemmas: Array.isArray(tdArr) && tdArr.length > 0 ? tdArr : null,
      populationFindings: popObj?.findings ?? {},
      questions: new Map((qArr ?? []).map((x) => [x.id, x.text])),
      glossary: Array.isArray(glossArr) && glossArr.length > 0 ? glossArr : null
    });
  })().finally(() => {
    extraLocalePromises.delete(loc);
  });

  extraLocalePromises.set(loc, task);
  return task;
}

const axesEnOverlayMap = new Map((axesEn as Array<Partial<Axis> & { id: string }>).map((a) => [a.id, a]));

export function getAxes(lang: string): Axis[] {
  const loc = resolveLocale(lang);
  if (loc === 'pt') return axesPt as Axis[];
  const extra = extraLocaleCache.get(loc);
  return (axesPt as Axis[]).map((ax) => ({
    ...ax,
    ...(axesEnOverlayMap.get(ax.id) ?? {}),
    ...(extra?.axes.get(ax.id) ?? {})
  }));
}

// ============================================================================
// Calibrated 13D Vector Scorer (Polus v2 — Merrill-Grofman + Ledoit-Wolf + Veto)
// ============================================================================
export function computeCompatibility(
  userVec: Record<string, number>,
  targetVec: Record<string, number>,
  axisIds: string[],
  options: MatchScoringOptions = {}
): number {
  return scoreVectorsPolusV2(userVec, targetVec, axisIds, options);
}

const SELECTABLE_RELIGIONS = new Set([
  'catholic',
  'protestant',
  'orthodox',
  'judaism',
  'islam',
  'buddhism',
  'hinduism'
]);

function allowsSingleReligion(list: string[], preference: string | null): boolean {
  if (list.length === 0) return true;
  const hasSelectable = list.some((r) => SELECTABLE_RELIGIONS.has(r));
  if (preference === 'other') return !hasSelectable;
  if (list.includes('only')) {
    return hasSelectable ? preference != null && list.includes(preference) : preference == null;
  }
  if (preference == null) return true;
  return list.includes(preference) || !hasSelectable;
}

export function passesReligion(religions: string[] | undefined, selected: string | null | undefined): boolean {
  const list = religions ?? [];
  const prefs = (selected ?? '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  if (prefs.length === 0) {
    return allowsSingleReligion(list, null);
  }
  return prefs.some((pref) => allowsSingleReligion(list, pref));
}

// ============================================================================
// Catalog Loaders with PT/EN Localization
// ============================================================================
const ideoVecMap = new Map(
  (ideologyProfiles as Array<{ ideologyId: string; vector: Record<string, number> }>).map((p) => [p.ideologyId, p.vector])
);
const ctyVecMap = new Map(
  (countryProfiles as Array<{ countryId: string; vector: Record<string, number> }>).map((p) => [p.countryId, p.vector])
);
const partyVecMap = new Map(
  (partyProfiles as Array<{ partyId: string; vector: Record<string, number> }>).map((p) => [p.partyId, p.vector])
);
const persVecMap = new Map(
  (personalityProfiles as Array<{ personalityId: string; vector: Record<string, number> }>).map((p) => [p.personalityId, p.vector])
);

const ideoEnMap = new Map((ideologiesEn as Array<Record<string, unknown> & { id: string }>).map((x) => [x.id, x]));
const ctyEnMap = new Map((countriesEn as Array<Record<string, unknown> & { id: string }>).map((x) => [x.id, x]));
const partyEnMap = new Map((partiesEn as Array<Record<string, unknown> & { id: string }>).map((x) => [x.id, x]));
const persEnMap = new Map((personalitiesEn as Array<Record<string, unknown> & { id: string }>).map((x) => [x.id, x]));

interface RawIdeology {
  id: string;
  name: string;
  category: string;
  description: string;
  phrase: string;
  countryId: string;
  personalityId: string;
  religions?: string[];
}

interface RawCountry {
  id: string;
  name: string;
  category: string;
  description: string;
  flagPath: string;
  flagKind?: string;
  flagSourceName?: string;
  flagSourceUrl?: string;
  flagNote?: string;
  historical: boolean;
  period: string;
  religions?: string[];
}

interface RawParty {
  id: string;
  name: string;
  category: string;
  description: string;
  logoPath: string;
  logoSourceName?: string;
  logoSourceUrl?: string;
  logoNote?: string;
  countryId: string;
  historical: boolean;
  period: string;
  religions?: string[];
}

interface RawPersonality {
  id: string;
  name: string;
  role: string;
  category: PersonalityCategory;
  lifespan: string;
  description: string;
  imagePath: string;
  imageSourceName?: string;
  imageSourceUrl?: string;
  imageNote?: string;
  religions?: string[];
}

export function getIdeologies(lang: string): Array<RawIdeology & { vector: Record<string, number> }> {
  const loc = resolveLocale(lang);
  const extra = extraLocaleCache.get(loc);
  return (ideologiesPt as RawIdeology[]).map((item) => {
    const enOv = loc === 'pt' ? undefined : (ideoEnMap.get(item.id) as Partial<RawIdeology> | undefined);
    const locOv = extra?.ideologies.get(item.id) as Partial<RawIdeology> | undefined;
    return {
      ...item,
      ...(enOv ?? {}),
      ...(locOv ?? {}),
      religions: item.religions ?? [],
      vector: ideoVecMap.get(item.id) ?? {}
    };
  });
}

function getCountries(lang: string): Array<RawCountry & { vector: Record<string, number> }> {
  const loc = resolveLocale(lang);
  const extra = extraLocaleCache.get(loc);
  return (countriesPt as RawCountry[]).map((item) => {
    const enOv = loc === 'pt' ? undefined : (ctyEnMap.get(item.id) as Partial<RawCountry> | undefined);
    const locOv = extra?.countries.get(item.id) as Partial<RawCountry> | undefined;
    return {
      ...item,
      ...(enOv ?? {}),
      ...(locOv ?? {}),
      religions: item.religions ?? [],
      vector: ctyVecMap.get(item.id) ?? {}
    };
  });
}

function getParties(lang: string): Array<RawParty & { countryName: string; countryFlagPath: string; vector: Record<string, number> }> {
  const loc = resolveLocale(lang);
  const extra = extraLocaleCache.get(loc);
  const cMap = new Map(getCountries(lang).map((c) => [c.id, c]));
  return (partiesPt as RawParty[]).map((item) => {
    const enOv = loc === 'pt' ? undefined : (partyEnMap.get(item.id) as Partial<RawParty> | undefined);
    const locOv = extra?.parties.get(item.id) as Partial<RawParty> | undefined;
    const cty = cMap.get(item.countryId);
    return {
      ...item,
      ...(enOv ?? {}),
      ...(locOv ?? {}),
      countryName: cty?.name ?? item.countryId,
      countryFlagPath: cty?.flagPath ?? '',
      religions: item.religions ?? [],
      vector: partyVecMap.get(item.id) ?? {}
    };
  });
}

export function getPersonalities(lang: string): Array<RawPersonality & { vector: Record<string, number> }> {
  const loc = resolveLocale(lang);
  const extra = extraLocaleCache.get(loc);
  return (personalitiesPt as RawPersonality[]).map((item) => {
    const enOv = loc === 'pt' ? undefined : (persEnMap.get(item.id) as Partial<RawPersonality> | undefined);
    const locOv = extra?.personalities.get(item.id) as Partial<RawPersonality> | undefined;
    return {
      ...item,
      ...(enOv ?? {}),
      ...(locOv ?? {}),
      category: item.category,
      religions: item.religions ?? [],
      vector: persVecMap.get(item.id) ?? {}
    };
  });
}

// ============================================================================
// Quiz Payload Builder
// ============================================================================
function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function findWordBoundMatch(text: string, needle: string): number {
  const trimmed = needle.trim();
  if (!trimmed) return -1;
  // Siglas curtas totalmente em maiúsculas (ex: "IA", "STF", "PIB") exigem correspondência de caixa exata
  // e fronteiras de palavra Unicode para não casar substrings como "ria" em "deveria".
  const exactCaseAcronym = /^[A-ZÁÉÍÓÚÂÊÔÃÕÜÇ]{2,4}$/.test(trimmed);
  const flags = exactCaseAcronym ? 'u' : 'iu';
  const pattern = new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegExp(trimmed)}(?![\\p{L}\\p{N}])`, flags);
  const m = pattern.exec(text);
  return m ? m.index : -1;
}

export function resolveTerms(text: string, lang: string): QuestionTerm[] {
  const loc = resolveLocale(lang);
  const nativeGlossary = loc !== 'pt' && loc !== 'en' ? extraLocaleCache.get(loc)?.glossary : null;
  const entries = (nativeGlossary ?? (loc === 'pt' ? glossaryPt : glossaryEn)) as Array<{
    term: string;
    definition: string;
    match: string[];
  }>;
  const terms: QuestionTerm[] = [];
  for (const entry of entries) {
    for (const m of entry.match ?? []) {
      const idx = findWordBoundMatch(text, m);
      if (idx !== -1) {
        const end = idx + m.trim().length;
        const overlaps = terms.some((t) => !(end <= t.start || idx >= t.end));
        if (!overlaps) {
          terms.push({ start: idx, end, term: entry.term, definition: entry.definition });
          break;
        }
      }
    }
  }
  return terms.sort((a, b) => a.start - b.start);
}

export function getLocalQuizPayload(variant: QuizVariant, lang: string): QuizPayload {
  const l = normLang(lang);
  const loc = resolveLocale(lang);
  const extra = extraLocaleCache.get(loc);
  const axes = getAxes(lang);
  const perAxis = variant === 'extreme' ? 0 : variant === 'extended' ? 4 : 3;

  const qEnMap = new Map((questionsEn as Array<{ id: string; text: string }>).map((q) => [q.id, q.text]));
  const hPtMap = new Map((questionHelpPt as Array<{ id: string } & QuestionHelp>).map((h) => [h.id, h]));
  const hEnMap = new Map((questionHelpEn as Array<{ id: string } & QuestionHelp>).map((h) => [h.id, h]));

  const allQuestions: Question[] = (questionsPt as Array<{ id: string; axisId: string; text: string; agreePole: Pole; weight: number }>).map((q) => {
    const text =
      loc === 'pt' ? q.text : (extra?.questions.get(q.id) ?? qEnMap.get(q.id) ?? q.text);
    const help = l === 'en' ? (hEnMap.get(q.id) ?? hPtMap.get(q.id) ?? null) : (hPtMap.get(q.id) ?? null);
    return {
      id: q.id,
      axisId: q.axisId,
      text,
      agreePole: q.agreePole,
      weight: q.weight ?? 1,
      terms: resolveTerms(text, lang),
      help
    };
  });

  // Retorna o pool completo (260 perguntas intercaladas por eixo) para permitir
  // CAT Bayesiano em 2 fases (short=39, extended=52) e auditoria integral (extreme=260).
  const axisPools = axes.map((ax) => allQuestions.filter((q) => q.axisId === ax.id));
  const maxRounds = Math.max(0, ...axisPools.map((pool) => pool.length));
  const orderedPool: Question[] = [];
  for (let round = 0; round < maxRounds; round++) {
    for (const pool of axisPools) {
      if (pool[round]) orderedPool.push(pool[round]);
    }
  }
  const targetCount = variant === 'extreme' ? orderedPool.length : perAxis * axes.length;
  const answerLabels = pickLocale(
    {
      pt: ['Concordo totalmente', 'Concordo', 'Neutro', 'Discordo', 'Discordo totalmente', 'Não tenho opinião formada'],
      en: ['Strongly Agree', 'Agree', 'Neutral', 'Disagree', 'Strongly Disagree', 'No formed opinion'],
      es: ['Totalmente de acuerdo', 'De acuerdo', 'Neutral', 'En desacuerdo', 'Totalmente en desacuerdo', 'Sin opinión formada'],
      de: ['Stimme voll zu', 'Stimme zu', 'Neutral', 'Stimme nicht zu', 'Stimme überhaupt nicht zu', 'Keine feste Meinung'],
      it: ['Assolutamente d’accordo', 'D’accordo', 'Neutrale', 'In disaccordo', 'Assolutamente in disaccordo', 'Nessuna opinione formata'],
      ru: ['Полностью согласен', 'Согласен', 'Нейтрально', 'Не согласен', 'Категорически не согласен', 'Нет сформированного мнения'],
      fr: ['Tout à fait d’accord', 'D’accord', 'Neutre', 'Pas d’accord', 'Pas du tout d’accord', 'Sans opinion tranchée']
    },
    lang
  );
  const answerOptions: AnswerOption[] = [
    { id: 'STRONGLY_AGREE', label: answerLabels[0], scoreTowardAgreement: 1.0 },
    { id: 'AGREE', label: answerLabels[1], scoreTowardAgreement: 0.75 },
    { id: 'NEUTRAL', label: answerLabels[2], scoreTowardAgreement: 0.5 },
    { id: 'DISAGREE', label: answerLabels[3], scoreTowardAgreement: 0.25 },
    { id: 'STRONGLY_DISAGREE', label: answerLabels[4], scoreTowardAgreement: 0.0 },
    { id: 'NO_OPINION', label: answerLabels[5], scoreTowardAgreement: 0.5 }
  ];

  const archetypeQuestions: ArchetypeQuestion[] = (
    archetypeRaw as Array<{
      id: string;
      label: Record<string, string>;
      text: Record<string, string>;
      options: Array<{ id: string; text: Record<string, string> }>;
    }>
  ).map((aq) => ({
    id: aq.id,
    label: aq.label[loc] ?? aq.label[l] ?? aq.label.pt,
    text: aq.text[loc] ?? aq.text[l] ?? aq.text.pt,
    options: aq.options.map((o) => ({
      id: o.id,
      text: o.text[loc] ?? o.text[l] ?? o.text.pt
    }))
  }));

  const tradeOffDilemmas = (extra?.tradeOffDilemmas ?? (l === 'en' ? tradeOffDilemmasEn : tradeOffDilemmasPt)) as TradeOffDilemma[];

  const payloadDesc = pickLocale(
    {
      pt: '13 dimensões políticas ortogonais',
      en: '13 orthogonal political dimensions',
      es: '13 dimensiones políticas ortogonales',
      de: '13 orthogonale politische Dimensionen',
      it: '13 dimensioni politiche ortogonali',
      ru: '13 ортогональных политических осей',
      fr: '13 dimensions politiques orthogonales'
    },
    lang
  );

  return {
    title: 'Polus',
    description: payloadDesc,
    variant,
    questionCount: targetCount,
    questionsPerAxis: perAxis,
    axes,
    questions: orderedPool,
    answerOptions,
    archetypeQuestions,
    tradeOffDilemmas
  };
}

// ============================================================================
// Scoring & Axis Results (Polus v2.0 — Polytomous IRT + Confidence Intervals)
// ============================================================================
function scoreFromLeftPercents(
  leftPercents: number[],
  lang: string,
  posteriors?: Record<string, AxisPosteriorEstimate>,
  prefs?: QuizV2Preferences
): AxisResult[] {
  const axes = getAxes(lang);
  const prioSet = new Set(prefs?.priorities ?? []);
  const vetoSet = new Set(prefs?.vetos ?? []);
  const intensityWords = pickLocale(
    {
      pt: ['Equilibrado', 'Inclinado', 'Forte', 'Muito forte'],
      en: ['Balanced', 'Leaning', 'Strong', 'Very strong'],
      es: ['Equilibrado', 'Inclinado', 'Fuerte', 'Muy fuerte'],
      de: ['Ausgewogen', 'Tendierend', 'Stark', 'Sehr stark'],
      it: ['Equilibrato', 'Orientato', 'Forte', 'Molto forte'],
      ru: ['Сбалансировано', 'Склонность', 'Сильно', 'Очень сильно'],
      fr: ['Équilibré', 'Incliné', 'Fort', 'Très fort']
    },
    lang
  );
  return axes.map((ax, idx) => {
    const post = posteriors?.[ax.id];
    const leftPercent = round1(clamp(post ? post.mean : (leftPercents[idx] ?? 50), 0, 100));
    const rightPercent = round1(100 - leftPercent);
    const dist = Math.abs(leftPercent - 50);
    const dominantPole = dist < 7.5 ? intensityWords[0] : leftPercent > 50 ? ax.leftPole : ax.rightPole;
    const intensity =
      dist < 7.5 ? intensityWords[0] : dist < 22.5 ? intensityWords[1] : dist < 37.5 ? intensityWords[2] : intensityWords[3];
    return {
      axisId: ax.id,
      label: ax.label,
      leftPole: ax.leftPole,
      rightPole: ax.rightPole,
      leftPercent,
      rightPercent,
      dominantPole,
      intensity,
      ...(post
        ? {
            stdError: post.sd,
            ciLow: post.ciLow,
            ciHigh: post.ciHigh,
            consistencyState: post.consistencyState,
            skipRate: post.skipRate,
            inconsistencyQ: post.consistencyQ
          }
        : {}),
      ...(prioSet.has(ax.id) ? { isPriority: true } : {}),
      ...(vetoSet.has(ax.id) ? { isVeto: true } : {})
    };
  });
}

function computeLeftPercentsFromAnswers(
  answers: SubmittedAnswer[],
  _archetype?: Record<string, string>
): number[] {
  const axes = getAxes('pt');
  const qMap = new Map((questionsPt as Array<{ id: string; axisId: string; agreePole: Pole; weight: number }>).map((q) => [q.id, q]));

  const sums: Record<string, number> = {};
  const weights: Record<string, number> = {};
  for (const ax of axes) {
    sums[ax.id] = 0;
    weights[ax.id] = 0;
  }

  for (const ans of answers) {
    const q = qMap.get(ans.questionId);
    if (!q) continue;
    const score = ANSWER_SCORE[ans.answer] ?? 0.5;
    const leftScore = q.agreePole === 'LEFT' ? score : 1 - score;
    const w = q.weight ?? 1;
    sums[q.axisId] += leftScore * w;
    weights[q.axisId] += w;
  }

  // Opção A (Ellis & Stimson, 2012): perguntas de arquétipo têm peso ZERO (0.0) no cálculo dos 12 eixos.
  // Elas são usadas apenas no espelho comparativo Simbólico vs. Operacional (computeSymbolicComparison).
  return axes.map((ax) => (weights[ax.id] > 0 ? round1((sums[ax.id] / weights[ax.id]) * 100) : 50));
}

export function computeSymbolicComparison(
  axisResults: AxisResult[],
  archetype: Record<string, string> | undefined,
  lang: string
): SymbolicOperationalComparison | null {
  if (!archetype) return null;
  const l = normLang(lang);
  const rawLang = lang.toLowerCase().slice(0, 2);
  const axisMap = new Map(axisResults.map((a) => [a.axisId, a]));

  const dimensions: SymbolicDimensionComparison[] = [];

  for (const aq of archetypeRaw as Array<{
    id: string;
    label: Record<string, string>;
    options: Array<{ id: string; text: Record<string, string>; effects?: Record<string, number> }>;
  }>) {
    const chosenId = archetype[aq.id];
    if (!chosenId) continue;
    const opt = aq.options.find((o) => o.id === chosenId);
    if (!opt?.effects) continue;

    const axisComparisons: SymbolicAxisComparison[] = [];
    for (const [axisId, symbolicVal] of Object.entries(opt.effects)) {
      const opAxis = axisMap.get(axisId);
      if (!opAxis) continue;
      const symbolicLeftPercent = round1(symbolicVal);
      const operationalLeftPercent = round1(opAxis.leftPercent);
      axisComparisons.push({
        axisId,
        axisLabel: opAxis.label,
        leftPole: opAxis.leftPole,
        rightPole: opAxis.rightPole,
        symbolicLeftPercent,
        operationalLeftPercent,
        delta: round1(Math.abs(symbolicLeftPercent - operationalLeftPercent))
      });
    }

    if (axisComparisons.length === 0) continue;

    const symbolicMean = round1(
      axisComparisons.reduce((s, a) => s + a.symbolicLeftPercent, 0) / axisComparisons.length
    );
    const operationalMean = round1(
      axisComparisons.reduce((s, a) => s + a.operationalLeftPercent, 0) / axisComparisons.length
    );
    const meanDelta = round1(
      axisComparisons.reduce((s, a) => s + a.delta, 0) / axisComparisons.length
    );

    dimensions.push({
      questionId: aq.id,
      label: aq.label[rawLang] ?? aq.label[l] ?? aq.label.pt,
      chosenOptionText: opt.text[rawLang] ?? opt.text[l] ?? opt.text.pt,
      symbolicMean,
      operationalMean,
      delta: meanDelta,
      aligned: meanDelta <= 15,
      axes: axisComparisons
    });
  }

  if (dimensions.length === 0) return null;

  const avgDelta = dimensions.reduce((s, d) => s + d.delta, 0) / dimensions.length;
  const alignmentScore = round1(clamp(100 - avgDelta, 0, 100));
  const alignedCount = dimensions.filter((d) => d.aligned).length;

  const summary = pickLocale(
    {
      pt: `As 5 perguntas amplas do final tiveram peso zero na nota dos seus 13 eixos. Comparando sua autopercepção simbólica com suas respostas concretas de políticas públicas, há alinhamento direto em ${alignedCount} de ${dimensions.length} dimensões (coerência global de ${alignmentScore}%).`,
      en: `The 5 final self-description items had zero weight on your 13-axis scores. Compared side-by-side against your concrete policy answers, your symbolic self-identification matches your operational positions in ${alignedCount} of ${dimensions.length} dimensions (${alignmentScore}% overall coherence).`,
      es: `Las 5 preguntas simbólicas del final tuvieron peso cero en tus 13 ejes. Al comparar tu autoidentificación con tus respuestas concretas sobre políticas públicas, hay coincidencia directa en ${alignedCount} de ${dimensions.length} dimensiones (coherencia global del ${alignmentScore}%).`,
      de: `Die 5 abschließenden Selbsteinschätzungsfragen hatten null Gewicht auf deinen 13 Achsen. Im Abgleich mit deinen konkreten Politik-Antworten stimmt dein Selbstbild in ${alignedCount} von ${dimensions.length} Dimensionen überein (${alignmentScore}% Gesamtkohärenz).`,
      it: `Le 5 domande finali di autodescrizione hanno avuto peso zero sui 13 assi. Confrontando la tua autoidentificazione con le risposte operative, c’è allineamento diretto in ${alignedCount} dimensioni su ${dimensions.length} (coerenza globale ${alignmentScore}%).`,
      ru: `5 финальных вопросов о самоопределении имели нулевой вес на ваших 13 осях. При сравнении с конкретными политическими ответами ваша символическая позиция совпадает с операционной в ${alignedCount} из ${dimensions.length} измерений (общая согласованность ${alignmentScore}%).`,
      fr: `Les 5 questions finales d’autodescription ont eu un poids nul sur vos 13 axes. En comparant votre étiquette symbolique à vos choix concrets, il y a alignement sur ${alignedCount} dimensions sur ${dimensions.length} (cohérence globale de ${alignmentScore} %).`
    },
    lang
  );

  const scientificReference = {
    citation: 'Ellis, C. & Stimson, J. A. (2012). Ideology in America. Cambridge University Press.',
    note: pickLocale(
      {
        pt: 'A ciência política distingue ideologia simbólica (rótulos gerais com os quais nos identificamos) de ideologia operacional (escolhas concretas sobre políticas públicas). Separá-las evita que o rótulo distorça a medição real.',
        en: 'Political science distinguishes symbolic ideology (broad identity labels) from operational ideology (concrete policy choices). Keeping them separate prevents self-labeling bias from distorting measurement.',
        es: 'La ciencia política distingue entre ideología simbólica (etiquetas generales) e ideología operativa (elecciones concretas de políticas). Separarlas evita que la etiqueta distorsione la medición.',
        de: 'Die Politikwissenschaft trennt symbolische Ideologie (allgemeine Etiketten) von operativer Ideologie (konkreten Policy-Entscheidungen), damit Selbstetikettierung die Messung nicht verzerrt.',
        it: 'La scienza politica distingue ideologia simbolica (etichette generali) e ideologia operativa (scelte concrete), evitando che l’etichetta distorca la misurazione.',
        ru: 'Политическая наука разделяет символическую идеологию (общие ярлыки) и операционную идеологию (конкретный выбор мер), чтобы самоидентификация не искажала измерение.',
        fr: 'La science politique distingue idéologie symbolique (étiquettes générales) et idéologie opérationnelle (choix concrets), évitant que l’auto-étiquetage ne biaise la mesure.'
      },
      lang
    ),
    url: 'https://doi.org/10.1017/CBO9781139094009'
  };

  return {
    alignmentScore,
    alignedCount,
    totalAnswered: dimensions.length,
    summary,
    scientificReference,
    dimensions
  };
}

// ============================================================================
// Matching Helpers
// ============================================================================
function axisVectorMap(axisResults: AxisResult[]): Record<string, number> {
  const m: Record<string, number> = {};
  for (const r of axisResults) m[r.axisId] = r.leftPercent;
  return m;
}

const POLITICAL_AXES = ['estrutura', 'representacao', 'poder', 'geopolitica', 'soberania'];
const SOCIAL_AXES = ['imigracao', 'religiao', 'moral', 'ecologia', 'tecnociencia'];
const ECONOMIC_AXES = ['economia', 'controle', 'comercio'];

const POLITICAL_CATEGORIES = new Set<PersonalityCategory>(['politico', 'teorico', 'ativista']);
const SOCIAL_CATEGORIES = new Set<PersonalityCategory>(['filosofo', 'religioso', 'intelectual', 'ativista']);
const ECONOMIC_CATEGORIES = new Set<PersonalityCategory>(['politico', 'economista', 'empresario']);

const spectrumCacheByLang = new Map<string, WeakMap<Record<string, number>, string>>();

function spectrumOf(vec: Record<string, number>, lang: string): string {
  const loc = resolveLocale(lang);
  const hasExtra = extraLocaleCache.has(loc);
  const cacheKey = hasExtra ? loc : normLang(loc);
  let langCache = spectrumCacheByLang.get(cacheKey);
  if (!langCache) {
    langCache = new WeakMap();
    spectrumCacheByLang.set(cacheKey, langCache);
  }
  const cached = langCache.get(vec);
  if (cached !== undefined) return cached;

  const axes = getAxes(cacheKey);
  const axisIds = axes.map((a) => a.id);
  const ideologies = getIdeologies(cacheKey);
  let best = ideologies[0];
  let bestScore = -1;
  for (const ideo of ideologies) {
    const s = computeCompatibility(vec, ideo.vector, axisIds);
    if (s > bestScore || (s === bestScore && ideo.name.localeCompare(best.name) < 0)) {
      bestScore = s;
      best = ideo;
    }
  }
  const category = best?.category ?? '';
  langCache.set(vec, category);
  return category;
}

function applyConfidenceBands<T extends { compatibility: number; compatLow95?: number; compatHigh95?: number; winProbability?: number; technicalTie?: boolean; vector?: Record<string, number> }>(
  ranked: T[],
  userVec: Record<string, number>,
  axisIds: string[],
  scoringOpts: MatchScoringOptions,
  enabled: boolean
): T[] {
  if (!enabled || ranked.length === 0) return ranked;
  const topSlice = ranked.slice(0, Math.min(8, ranked.length)).map((item) => ({
    item,
    vector: item.vector ?? {}
  }));
  const confMap = evaluateRankingConfidence(userVec, topSlice, axisIds, scoringOpts, topSlice.length);
  confMap.forEach((conf, idx) => {
    ranked[idx] = {
      ...ranked[idx],
      compatLow95: conf.compatLow95,
      compatHigh95: conf.compatHigh95,
      winProbability: conf.winProbability,
      technicalTie: conf.technicalTie
    };
  });
  return ranked;
}

function buildAllIdeologyMatches(
  userVec: Record<string, number>,
  lang: string,
  religion: string | null,
  scoringOpts: MatchScoringOptions = {},
  withConfidence = true
): IdeologyMatch[] {
  const axisIds = getAxes(lang).map((a) => a.id);
  const ranked = getIdeologies(lang)
    .filter((x) => passesReligion(x.religions, religion))
    .map((x) => ({
      ideologyId: x.id,
      name: x.name,
      category: x.category,
      description: x.description,
      longDescription: x.description,
      phrase: x.phrase,
      compatibility: computeCompatibility(userVec, x.vector, axisIds, scoringOpts),
      vector: x.vector,
      practiceAudit: buildEntityAudit(
        ideologyEvidenceMap.get(x.id),
        x.vector,
        lang,
        'Ideologia calibrada segundo a literatura acadêmica de Ciência Política e Filosofia Política.',
        'Ideology calibrated according to canonical Political Science and Political Philosophy literature.'
      )
    }))
    .sort((a, b) => b.compatibility - a.compatibility || a.name.localeCompare(b.name));
  return applyConfidenceBands(ranked, userVec, axisIds, scoringOpts, withConfidence);
}

interface RawEntityEvidence {
  audited: boolean;
  coherenceScore: number;
  rhetoricVector: Record<string, number>;
  practiceVector: Record<string, number>;
  divergentAxes: Array<{
    axisId: string;
    rhetoricLeftPercent: number;
    practiceLeftPercent: number;
    delta: number;
  }>;
  practiceSummary: { pt: string; en: string };
  evidence: EvidenceSource[];
}

const countryEvidenceMap = new Map(
  (countriesEvidenceRaw as Array<RawEntityEvidence & { countryId: string }>).map((e) => [e.countryId, e])
);
const partyEvidenceMap = new Map(
  (partiesEvidenceRaw as Array<RawEntityEvidence & { partyId: string }>).map((e) => [e.partyId, e])
);
const personalityEvidenceMap = new Map(
  (personalitiesEvidenceRaw as Array<RawEntityEvidence & { personalityId: string }>).map((e) => [e.personalityId, e])
);
const ideologyEvidenceMap = new Map(
  (ideologiesEvidenceRaw as Array<RawEntityEvidence & { ideologyId: string }>).map((e) => [e.ideologyId, e])
);

const countryPtNameById = new Map(
  (countriesPt as Array<{ id: string; name: string }>).map((c) => [c.id, c.name])
);

function resolveAuditLangFallback(lang: string, fallbackPt: string, fallbackEn: string): string {
  const loc = resolveLang7(lang);
  if (loc === 'pt') return fallbackPt;
  if (loc === 'en') return fallbackEn;
  const localizedFallbacks: Record<string, Record<string, string>> = {
    'Perfil calibrado em biografia histórica, atos de ofício ou obra publicada.': {
      es: 'Perfil calibrado a partir de biografía histórica, actos de gobierno u obra publicada.',
      de: 'Profil kalibriert anhand historischer Biografie, Amtsführung oder veröffentlichter Werke.',
      it: 'Profilo calibrato su biografia storica, atti ufficiali o opere pubblicate.',
      ru: 'Профиль откалиброван по исторической биографии, реальным решениям или опубликованным трудам.',
      fr: 'Profil calibré d’après la biographie historique, les actes officiels ou l’œuvre publiée.'
    },
    'Perfil calibrado em indicadores institucionais e econômicos comparados.': {
      es: 'Perfil calibrado con indicadores institucionales y económicos comparados.',
      de: 'Profil kalibriert anhand vergleichender institutioneller und wirtschaftlicher Indikatoren.',
      it: 'Profilo calibrato su indicatori istituzionali ed economici comparati.',
      ru: 'Профиль откалиброван по сравнительным институциональным и экономическим показателям.',
      fr: 'Profil calibré selon des indicateurs institutionnels et économiques comparés.'
    },
    'Vetor calibrado com base na atuação documentada e em séries comparadas.': {
      es: 'Vector calibrado con base en actuaciones documentadas y series comparadas.',
      de: 'Vektor kalibriert auf Basis dokumentierten Handelns und vergleichender Datensätze.',
      it: 'Vettore calibrato su base di azioni documentate e serie storiche comparate.',
      ru: 'Вектор откалиброван на основе задокументированных голосований и сравнительных баз данных.',
      fr: 'Vecteur calibré sur les votes documentés et des séries empiriques comparées.'
    },
    'Ideologia calibrada segundo a literatura acadêmica de Ciência Política e Filosofia Política.': {
      es: 'Ideología calibrada según la literatura académica de Ciencia Política y Filosofía Política.',
      de: 'Ideologie kalibriert nach der Fachliteratur der Politikwissenschaft und Politischen Philosophie.',
      it: 'Ideologia calibrata secondo la letteratura di Scienza Politica e Filosofia Politica.',
      ru: 'Идеология откалибрована по академической литературе по политологии и политической философии.',
      fr: 'Idéologie calibrée selon la littérature académique de science politique et philosophie politique.'
    }
  };
  return localizedFallbacks[fallbackPt]?.[loc] ?? fallbackEn;
}

function buildEntityAudit(
  raw: RawEntityEvidence | undefined,
  practiceVec: Record<string, number>,
  lang: string,
  fallbackPt: string,
  fallbackEn: string,
  localizedCountrySuffix?: { ptName: string; targetName: string }
): PartyPracticeAudit {
  const l = normLang(lang);
  const axisMetaMap = new Map(getAxes(lang).map((a) => [a.id, a]));
  if (!raw) {
    return {
      audited: false,
      coherenceScore: 100,
      rhetoricVector: practiceVec,
      practiceSummary: resolveAuditLangFallback(lang, fallbackPt, fallbackEn),
      divergentAxes: [],
      evidence: []
    };
  }
  const divergentAxes: PartyAxisDivergence[] = raw.divergentAxes.map((d) => {
    const meta = axisMetaMap.get(d.axisId);
    return {
      axisId: d.axisId,
      axisLabel: meta?.label ?? d.axisId,
      leftPole: meta?.leftPole ?? 'Left',
      rightPole: meta?.rightPole ?? 'Right',
      rhetoricLeftPercent: d.rhetoricLeftPercent,
      practiceLeftPercent: d.practiceLeftPercent,
      delta: d.delta
    };
  });
  const evidence =
    localizedCountrySuffix && l !== 'pt' && localizedCountrySuffix.ptName !== localizedCountrySuffix.targetName
      ? raw.evidence.map((ev) => ({
          ...ev,
          title: ev.title.replace(` — ${localizedCountrySuffix.ptName}`, ` — ${localizedCountrySuffix.targetName}`)
        }))
      : raw.evidence;
  return {
    audited: raw.audited,
    coherenceScore: raw.coherenceScore,
    rhetoricVector: raw.rhetoricVector,
    practiceSummary: l === 'en' ? raw.practiceSummary.en : raw.practiceSummary.pt,
    divergentAxes,
    evidence
  };
}

function buildAllCountryMatches(
  userVec: Record<string, number>,
  lang: string,
  religion: string | null,
  activeAxes?: string[],
  localCountryId: NationalCountryId | null = null,
  scoringOpts: MatchScoringOptions = {},
  withConfidence = true
): CountryMatch[] {
  const axisIds = activeAxes ?? getAxes(lang).map((a) => a.id);
  const eligible = getCountries(lang).filter((x) => passesReligion(x.religions, religion));
  const scoped = localCountryId ? eligible.filter((x) => isCountryEntryInNationalScope(x.id, localCountryId)) : eligible;
  const pool = scoped.length > 0 ? scoped : eligible;
  const ranked = pool
    .map((x) => ({
      countryId: x.id,
      name: x.name,
      category: x.category,
      description: x.description,
      flagPath: x.flagPath,
      flagKind: x.flagKind,
      flagSourceName: x.flagSourceName,
      flagSourceUrl: x.flagSourceUrl,
      flagNote: x.flagNote,
      historical: Boolean(x.historical),
      period: x.period ?? '',
      compatibility: computeCompatibility(userVec, x.vector, axisIds, scoringOpts),
      vector: x.vector,
      practiceAudit: buildEntityAudit(
        countryEvidenceMap.get(x.id),
        x.vector,
        lang,
        'Perfil calibrado em indicadores institucionais e econômicos comparados.',
        'Profile calibrated against comparative institutional and economic indicators.',
        countryPtNameById.has(x.id)
          ? { ptName: countryPtNameById.get(x.id)!, targetName: x.name }
          : undefined
      )
    }))
    .sort((a, b) => b.compatibility - a.compatibility || a.name.localeCompare(b.name));
  return applyConfidenceBands(ranked, userVec, axisIds, scoringOpts, withConfidence && !activeAxes);
}

function buildAllPartyMatches(
  userVec: Record<string, number>,
  lang: string,
  religion: string | null,
  activeAxes?: string[],
  localCountryId: NationalCountryId | null = null,
  scoringOpts: MatchScoringOptions = {},
  withConfidence = true
): PartyMatch[] {
  const axisIds = activeAxes ?? getAxes(lang).map((a) => a.id);
  const eligible = getParties(lang).filter((x) => passesReligion(x.religions, religion));
  const scoped = localCountryId ? eligible.filter((x) => isPartyInNationalScope(x.countryId, localCountryId)) : eligible;
  const pool = scoped.length > 0 ? scoped : eligible;
  const ranked = pool
    .map((x) => {
      const practiceAudit = buildEntityAudit(
        partyEvidenceMap.get(x.id),
        x.vector,
        lang,
        'Vetor calibrado com base na atuação documentada e em séries comparadas.',
        'Baseline vector calibrated from recorded coalition behavior and comparative datasets.'
      );
      const compatibility = computeCompatibility(userVec, x.vector, axisIds, scoringOpts);
      const rhetoricCompatibility = practiceAudit.audited
        ? computeCompatibility(userVec, practiceAudit.rhetoricVector, axisIds, scoringOpts)
        : compatibility;
      return {
        partyId: x.id,
        name: x.name,
        category: x.category,
        description: x.description,
        logoPath: x.logoPath,
        logoSourceName: x.logoSourceName,
        logoSourceUrl: x.logoSourceUrl,
        logoNote: x.logoNote,
        countryId: x.countryId,
        countryName: x.countryName,
        countryFlagPath: x.countryFlagPath,
        historical: Boolean(x.historical),
        period: x.period ?? '',
        compatibility,
        rhetoricCompatibility,
        vector: x.vector,
        practiceAudit
      };
    })
    .sort((a, b) => b.compatibility - a.compatibility || a.name.localeCompare(b.name));
  return applyConfidenceBands(ranked, userVec, axisIds, scoringOpts, withConfidence && !activeAxes);
}

function buildAllPersonalityMatches(
  userVec: Record<string, number>,
  lang: string,
  religion: string | null,
  withSpectrum = false,
  activeAxes?: string[],
  localCountryId: NationalCountryId | null = null,
  scoringOpts: MatchScoringOptions = {},
  withConfidence = true
): PersonalityMatch[] {
  const axisIds = activeAxes ?? getAxes(lang).map((a) => a.id);
  const eligible = getPersonalities(lang).filter((x) => passesReligion(x.religions, religion));
  const scoped = localCountryId ? eligible.filter((x) => isPersonalityInNationalScope(x.id, localCountryId)) : eligible;
  const pool = scoped.length > 0 ? scoped : eligible;
  const ranked = pool
    .map((x) => {
      const practiceAudit = buildEntityAudit(
        personalityEvidenceMap.get(x.id),
        x.vector,
        lang,
        'Perfil calibrado em biografia histórica, atos de ofício ou obra publicada.',
        'Profile calibrated from historical biography, acts in office, or published work.'
      );
      const compatibility = computeCompatibility(userVec, x.vector, axisIds, scoringOpts);
      const rhetoricCompatibility = practiceAudit.audited
        ? computeCompatibility(userVec, practiceAudit.rhetoricVector, axisIds, scoringOpts)
        : compatibility;
      return {
        personalityId: x.id,
        name: x.name,
        role: x.role,
        category: x.category,
        lifespan: x.lifespan,
        description: x.description,
        imagePath: x.imagePath,
        imageSourceName: x.imageSourceName,
        imageSourceUrl: x.imageSourceUrl,
        imageNote: x.imageNote,
        compatibility,
        rhetoricCompatibility,
        vector: x.vector,
        spectrum: withSpectrum ? spectrumOf(x.vector, lang) : null,
        practiceAudit
      };
    })
    .sort((a, b) => b.compatibility - a.compatibility || a.name.localeCompare(b.name));
  return applyConfidenceBands(ranked, userVec, axisIds, scoringOpts, withConfidence && !activeAxes);
}

function computeOutliers(axisResults: AxisResult[], lang: string): { unusual: AxisOutlier; common: AxisOutlier } {
  const profiles = (ideologyProfiles as Array<{ vector: Record<string, number> }>).map((p) => p.vector);
  const axes = getAxes(lang);

  const list: AxisOutlier[] = axisResults
    .map((r) => {
      const vals = profiles.map((p) => p[r.axisId] ?? 50).sort((a, b) => a - b);
      const mid = Math.floor(vals.length / 2);
      const median = vals.length % 2 === 1 ? vals[mid] : (vals[mid - 1] + vals[mid]) / 2;
      const balanced = Math.abs(r.leftPercent - 50) < 7.5;
      const ax = axes.find((a) => a.id === r.axisId)!;
      const dominantPole = balanced ? null : r.leftPercent > 50 ? ax.leftPole : ax.rightPole;
      const aboveMedian = r.leftPercent >= median;
      const abovePole = aboveMedian ? ax.leftPole : ax.rightPole;
      const behind = aboveMedian
        ? vals.filter((v) => v < r.leftPercent).length
        : vals.filter((v) => v > r.leftPercent).length;
      return {
        axisId: r.axisId,
        label: r.label,
        userPercent: round1(r.leftPercent),
        catalogMedian: round1(median),
        distanceFromMedian: round1(Math.abs(r.leftPercent - median)),
        dominantPole,
        balanced,
        abovePole,
        abovePercent: round1((100 * behind) / Math.max(1, vals.length))
      };
    })
    .sort((a, b) => b.distanceFromMedian - a.distanceFromMedian || a.label.localeCompare(b.label));

  return { unusual: list[0], common: list[list.length - 1] };
}

function pearson(xs: number[], ys: number[]): number {
  const n = xs.length;
  if (n < 2) return 0;
  let sx = 0;
  let sy = 0;
  for (let i = 0; i < n; i++) {
    sx += xs[i];
    sy += ys[i];
  }
  const mx = sx / n;
  const my = sy / n;
  let num = 0;
  let dx2 = 0;
  let dy2 = 0;
  for (let i = 0; i < n; i++) {
    const dx = xs[i] - mx;
    const dy = ys[i] - my;
    num += dx * dy;
    dx2 += dx * dx;
    dy2 += dy * dy;
  }
  const den = Math.sqrt(dx2 * dy2);
  return den === 0 ? 0 : num / den;
}

function computeTension(axisResults: AxisResult[], lang: string): AxisTension | null {
  const user = axisVectorMap(axisResults);
  const axes = getAxes(lang);
  const ideologies = getIdeologies(lang);
  let best: AxisTension | null = null;
  let bestScore = 0;

  for (let i = 0; i < axes.length; i++) {
    for (let j = i + 1; j < axes.length; j++) {
      const a1 = axes[i];
      const a2 = axes[j];
      const l1 = (user[a1.id] ?? 50) - 50;
      const l2 = (user[a2.id] ?? 50) - 50;
      if (Math.abs(l1) < 15 || Math.abs(l2) < 15) continue;

      const r = pearson(
        ideologies.map((id) => id.vector[a1.id] ?? 50),
        ideologies.map((id) => id.vector[a2.id] ?? 50)
      );
      if (Math.abs(r) < 0.45) continue;

      const sameDir = l1 * l2 > 0;
      if (sameDir === r > 0) continue;

      const s1 = l1 > 0 ? 1 : -1;
      const s2 = l2 > 0 ? 1 : -1;
      const examples: string[] = [];
      let matching = 0;
      for (const ideo of ideologies) {
        const v1 = (ideo.vector[a1.id] ?? 50) - 50;
        const v2 = (ideo.vector[a2.id] ?? 50) - 50;
        if (Math.abs(v1) >= 10 && Math.abs(v2) >= 10 && (v1 > 0 ? 1 : -1) === s1 && (v2 > 0 ? 1 : -1) === s2) {
          matching++;
          if (examples.length < 3) examples.push(ideo.name);
        }
      }
      const rarity = 1 - matching / Math.max(1, ideologies.length);
      const score = Math.abs(r) * rarity;
      if (score > bestScore) {
        bestScore = score;
        best = {
          firstAxisLabel: a1.label,
          firstPole: l1 > 0 ? a1.leftPole : a1.rightPole,
          secondAxisLabel: a2.label,
          secondPole: l2 > 0 ? a2.leftPole : a2.rightPole,
          matchingIdeologies: matching,
          catalogSize: ideologies.length,
          examples
        };
      }
    }
  }
  return best;
}

const politicalValuesEnMap = new Map(
  (politicalValuesEn as Array<{ id: string; label?: string; name?: string; description?: string }>).map((item) => [item.id, item])
);

function computePoliticalValues(userVec: Record<string, number>, lang: string): PoliticalValue[] {
  const loc = resolveLocale(lang);
  const extra = extraLocaleCache.get(loc);
  const groups = politicalValuesPt as Array<{
    id: string;
    label: string;
    axes: string[];
    values: Array<{ id: string; name: string; description: string; profile: Record<string, number>; neutral?: boolean }>;
  }>;

  return groups.map((group) => {
    const groupEn = loc === 'pt' ? undefined : politicalValuesEnMap.get(group.id);
    const groupExtra = extra?.politicalValues.get(group.id);
    const categoryLabel = groupExtra?.label ?? groupEn?.label ?? group.label;
    const neutralItem = group.values.find((v) => v.neutral || v.id === 'equilibrado');
    const allNearCenter = group.axes.every((ax) => Math.abs((userVec[ax] ?? 50) - 50) < 7.5);
    if (allNearCenter && neutralItem) {
      const valEn = loc === 'pt' ? undefined : politicalValuesEnMap.get(neutralItem.id);
      const valExtra = extra?.politicalValues.get(neutralItem.id);
      return {
        categoryId: group.id,
        categoryLabel,
        valueId: neutralItem.id,
        name: valExtra?.name ?? valEn?.name ?? neutralItem.name,
        description: valExtra?.description ?? valEn?.description ?? neutralItem.description,
        neutral: true
      };
    }

    const candidates = group.values.filter((v) => !v.neutral);
    let best = candidates[0] ?? group.values[0];
    let bestScore = -1;
    for (const val of candidates) {
      const keys = Object.keys(val.profile);
      const score = computeCompatibility(userVec, val.profile, keys);
      if (score > bestScore) {
        bestScore = score;
        best = val;
      }
    }

    const bestEn = loc === 'pt' ? undefined : politicalValuesEnMap.get(best.id);
    const bestExtra = extra?.politicalValues.get(best.id);
    return {
      categoryId: group.id,
      categoryLabel,
      valueId: best.id,
      name: bestExtra?.name ?? bestEn?.name ?? best.name,
      description: bestExtra?.description ?? bestEn?.description ?? best.description,
      neutral: false
    };
  });
}

/** Standard normal CDF Φ(z) via Abramowitz & Stegun 7.1.26 erf approximation. */
function normalCdf(z: number): number {
  const sign = z < 0 ? -1 : 1;
  const x = Math.abs(z) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * x);
  const y =
    1 -
    ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) *
      t *
      Math.exp(-x * x);
  return 0.5 * (1 + sign * y);
}

interface RawPopulationAxisStat {
  axisId: string;
  brazilMeanLeftPercent: number;
  brazilStdDev: number;
  globalMeanLeftPercent: number;
  globalStdDev: number;
  sampleSizeBrazil: number;
  sampleSizeGlobal: number;
  surveyFinding: { pt: string; en: string };
  sources: EvidenceSource[];
}

const populationStatsMap = new Map(
  ((populationStatsRaw as { axes: RawPopulationAxisStat[] }).axes ?? []).map((entry) => [entry.axisId, entry])
);

export function computePopulationComparison(axisResults: AxisResult[], lang: string): PopulationComparison {
  const l = normLang(lang);
  const loc = resolveLang7(lang);
  const extraPopFindings = extraLocaleCache.get(loc)?.populationFindings;
  const axesMeta = getAxes(lang);
  const metaMap = new Map(axesMeta.map((a) => [a.id, a]));
  const axisVec: Record<string, number> = {};

  const comparedAxes: PopulationAxisComparison[] = axisResults.map((ar) => {
    axisVec[ar.axisId] = ar.leftPercent;
    const stat = populationStatsMap.get(ar.axisId);
    const meta = metaMap.get(ar.axisId);
    const brazilMean = stat?.brazilMeanLeftPercent ?? 50;
    const brazilSd = Math.max(1, stat?.brazilStdDev ?? 20);
    const globalMean = stat?.globalMeanLeftPercent ?? 50;
    const globalSd = Math.max(1, stat?.globalStdDev ?? 20);

    const diffFromBrazil = round1(ar.leftPercent - brazilMean);
    const diffFromGlobal = round1(ar.leftPercent - globalMean);
    const brazilPercentile = Math.round(clamp(normalCdf(diffFromBrazil / brazilSd) * 100, 1, 99));
    const globalPercentile = Math.round(clamp(normalCdf(diffFromGlobal / globalSd) * 100, 1, 99));

    return {
      axisId: ar.axisId,
      axisLabel: meta?.label ?? ar.label,
      leftPole: meta?.leftPole ?? ar.leftPole,
      rightPole: meta?.rightPole ?? ar.rightPole,
      userLeftPercent: round1(ar.leftPercent),
      brazilMeanLeftPercent: round1(brazilMean),
      globalMeanLeftPercent: round1(globalMean),
      diffFromBrazil,
      diffFromGlobal,
      brazilPercentile,
      globalPercentile,
      sampleSizeBrazil: stat?.sampleSizeBrazil ?? 1762,
      sampleSizeGlobal: stat?.sampleSizeGlobal ?? 129850,
      surveyFinding: extraPopFindings?.[ar.axisId] ?? (l === 'en' ? (stat?.surveyFinding.en ?? '') : (stat?.surveyFinding.pt ?? '')),
      sources: stat?.sources ?? []
    };
  });

  const cmpLocale = INTL_LOCALE[loc];
  const sortedByBrazil = [...comparedAxes].sort(
    (a, b) => Math.abs(b.diffFromBrazil) - Math.abs(a.diffFromBrazil) || a.axisLabel.localeCompare(b.axisLabel, cmpLocale)
  );
  const sortedByGlobal = [...comparedAxes].sort(
    (a, b) => Math.abs(b.diffFromGlobal) - Math.abs(a.diffFromGlobal) || a.axisLabel.localeCompare(b.axisLabel, cmpLocale)
  );

  const meanAbsDiffBrazil = round1(
    comparedAxes.reduce((acc, item) => acc + Math.abs(item.diffFromBrazil), 0) / Math.max(1, comparedAxes.length)
  );
  const meanAbsDiffGlobal = round1(
    comparedAxes.reduce((acc, item) => acc + Math.abs(item.diffFromGlobal), 0) / Math.max(1, comparedAxes.length)
  );

  const econLeft = ((axisVec.economia ?? 50) + (axisVec.controle ?? 50)) / 2;
  const socioProg = ((axisVec.moral ?? 50) + (axisVec.religiao ?? 50) + (100 - (axisVec.poder ?? 50))) / 3;

  const qKey =
    econLeft >= 55 && socioProg < 45
      ? 'modal'
      : econLeft >= 55 && socioProg >= 55
        ? 'progBoth'
        : econLeft < 45 && socioProg < 45
          ? 'rightTrad'
          : econLeft < 45 && socioProg >= 55
            ? 'classicalLib'
            : 'median';

  const QUADRANT_COPY = pickLocale(
    {
      pt: {
        modal: ['Estatismo Social + Tradicionalismo Moral (Quadrante Modal Brasileiro)', 'Seu perfil coincide com o maior agrupamento empírico do eleitorado brasileiro no WVS Onda 7, LAPOP e FGV IBRE: apoio a serviços públicos universais, proteção trabalhista e redistribuição combinado a valores morais tradicionais e demanda por segurança pública.'],
        progBoth: ['Progressismo Econômico e Sociocultural', 'Você acompanha a maioria brasileira na defesa do Estado social e da coordenação pública (~62% Público/Planejamento no WVS Brasil), mas diverge fortemente da média popular nos eixos moral, religioso e de liberdades civis.'],
        rightTrad: ['Liberalismo Econômico + Conservadorismo nos Costumes', 'Você converge com a maioria populacional brasileira nos costumes tradicionais e na demanda por segurança (~67% Tradicionalista/Segurança), mas defende desregulamentação e privatização bem acima da média medida pelo WVS e LAPOP.'],
        classicalLib: ['Liberalismo Clássico / Cosmopolita (Livre Mercado + Liberdades Civis)', 'Combinar abertura de mercado e menor intervenção econômica com autonomia moral e laicidade forma um quadrante minoritário nas pesquisas populacionais brasileiras (WVS Onda 7 / LAPOP), mais comum em estratos urbanos de maior renda/escolaridade e democracias da OCDE.'],
        median: ['Centro Empírico / Perfil Transversal', 'Suas respostas ocupam faixas intermediárias entre coordenação estatal e incentivos de mercado ou entre tradição e autonomia moral, evitando o alinhamento automático aos polos mais rígidos das elites partidárias.']
      },
      en: {
        modal: ['Social-State Economy + Moral Traditionalism (Modal Brazilian Electorate)', 'Your profile matches the largest empirical cluster in Brazilian survey data (WVS Wave 7 / LAPOP / FGV IBRE): strong support for universal public services and labor protection paired with traditional moral norms and tough public security.'],
        progBoth: ['Economic & Sociocultural Progressivism', 'You align with Brazil’s public majority on welfare and state economic coordination (~62% Public/Regulated in WVS Brazil), while diverging sharply from median voters on moral, religious, and civil-liberty axes.'],
        rightTrad: ['Free-Market Economy + Social Conservatism', 'You converge with the Brazilian public majority on traditional moral values and strict public order (~67% Traditionalist/Security), while advocating far more market deregulation and privatization than WVS/LAPOP median respondents.'],
        classicalLib: ['Classical / Cosmopolitan Liberalism (Market Openness + Civil Liberties)', 'Combining economic liberalization with secular, progressive civil autonomy is a statistically rare quadrant in Brazilian mass surveys (WVS Wave 7 / LAPOP), appearing more often among metropolitan university-educated cohorts and OECD democracies.'],
        median: ['Empirical Median / Cross-Cutting Profile', 'Your scores sit near intermediate empirical ranges between state welfare and market incentives or between social tradition and progressive autonomy, avoiding rigid partisan polarization.']
      },
      es: {
        modal: ['Estado Social + Tradicionalismo Moral (Cuadrante Modal Brasileño)', 'Tu perfil coincide con el mayor grupo empírico del electorado brasileño (WVS Onda 7 / LAPOP / FGV IBRE): firme apoyo a servicios públicos universales y protección laboral combinado con valores morales tradicionales y orden público.'],
        progBoth: ['Progresismo Económico y Sociocultural', 'Coincides con la mayoría social en bienestar y coordinación estatal (~62 % Público/Regulado en WVS Brasil), pero te alejas de la mediana popular en moral, religión y libertades civiles.'],
        rightTrad: ['Libre Mercado + Conservadurismo Social', 'Converges con la mayoría poblacional en costumbres tradicionales y demanda de seguridad (~67 % Tradicionalista/Seguridad), pero impulsas mayor desregulación y privatización que la mediana de WVS y LAPOP.'],
        classicalLib: ['Liberalismo Clásico / Cosmopolita (Mercado Abierto + Libertades Civiles)', 'Combinar apertura económica con autonomía moral laica es un cuadrante minoritario en encuestas masivas brasileñas (WVS Onda 7 / LAPOP), más frecuente en cohortes urbanas y democracias de la OCDE.'],
        median: ['Centro Empírico / Perfil Transversal', 'Tus resultados se sitúan en franjas intermedias entre coordinación estatal e incentivos de mercado, o entre tradición y autonomía moral, evitando la polarización partidaria rígida.']
      },
      de: {
        modal: ['Sozialstaatliche Wirtschaft + Moralischer Traditionalismus (Modalfeld)', 'Dein Profil entspricht dem größten empirischen Cluster in brasilianischen Umfragen (WVS Welle 7 / LAPOP / FGV IBRE): Unterstützung für öffentliche Daseinsvorsorge und Arbeitsschutz gepaart mit traditioneller Moral und Sicherheit.'],
        progBoth: ['Wirtschaftlicher & gesellschaftlicher Progressivismus', 'Du teilst die Mehrheitspräferenz für Wohlfahrtsstaat und Steuerung (~62 % Öffentlich im WVS Brasilien), weichst aber bei Moral, Religion und Bürgerrechten deutlich vom Median ab.'],
        rightTrad: ['Freie Marktwirtschaft + Gesellschaftskonservatismus', 'Du teilst die breite Präferenz für traditionelle Werte und Sicherheit (~67 % Traditionalistisch/Sicherheit), vertrittst aber weit stärkere Deregulierung und Privatisierung als der WVS/LAPOP-Median.'],
        classicalLib: ['Klassischer / Kosmopolitischer Liberalismus (Offene Märkte + Bürgerrechte)', 'Wirtschaftliche Liberalisierung mit säkularer, progressiver Autonomie ist in Massenumfragen (WVS / LAPOP) statistisch selten und eher in Großstädten und OECD-Staaten verbreitet.'],
        median: ['Empirische Mitte / Querschnittsprofil', 'Deine Werte liegen zwischen staatlicher Steuerung und Marktanreizen bzw. Tradition und individueller Autonomie jenseits starrer Lagerpolarität.']
      },
      it: {
        modal: ['Economia Sociale + Tradizionalismo Morale (Quadrante Modale Brasiliano)', 'Il tuo profilo coincide con il principale cluster empirico nei sondaggi brasiliani (WVS Ondata 7 / LAPOP / FGV IBRE): sostegno a servizi pubblici universali e tutele del lavoro unito a norme tradizionali e sicurezza.'],
        progBoth: ['Progressismo Economico e Socioculturale', 'Condividi l’orientamento maggioritario verso Stato sociale e regolazione (~62 % Pubblico nel WVS Brasile), ma divergi nettamente dalla mediana popolare su morale, religione e libertà civili.'],
        rightTrad: ['Libero Mercato + Conservatorismo Sociale', 'Convergi con la maggioranza sui valori tradizionali e ordine pubblico (~67 % Tradizionalista/Sicurezza), sostenendo però molta più deregolamentazione e privatizzazione rispetto alla mediana WVS/LAPOP.'],
        classicalLib: ['Liberalismo Classico / Cosmopolita (Mercati Aperti + Libertà Civili)', 'Unire liberalizzazione economica e autonomia morale laica è un quadrante raro nei sondaggi di massa brasiliani (WVS / LAPOP), più diffuso nelle aree urbane e nelle democrazie OCSE.'],
        median: ['Mediana Empirica / Profilo Trasversale', 'I tuoi punteggi si collocano in fasce intermedie tra welfare pubblico e incentivi di mercato, o tra tradizione e autonomia progressista, evitando rigide polarizzazioni.']
      },
      ru: {
        modal: ['Социальное государство + моральный традиционализм (модальный кластер)', 'Ваш профиль совпадает с крупнейшим эмпирическим кластером в опросах Бразилии (WVS Волна 7 / LAPOP / FGV IBRE): поддержка всеобщих госуслуг и защиты труда в сочетании с традиционной моралью и запросом на порядок.'],
        progBoth: ['Экономический и социокультурный прогрессизм', 'Вы совпадаете с большинством в поддержке социального государства и регулирования (~62 % Госсектор в WVS Бразилия), но заметно расходитесь с медианным избирателем по морали, религии и гражданским свободам.'],
        rightTrad: ['Свободный рынок + социальный консерватизм', 'Вы разделяете стремление большинства к традиционным нормам и безопасности (~67 % Традиционализм/Безопасность), но выступаете за гораздо большее дерегулирование и приватизацию, чем медиана WVS/LAPOP.'],
        classicalLib: ['Классический / космополитический либерализм (открытый рынок + свободы)', 'Сочетание экономической свободы со светской прогрессивной автономией статистически редко в массовых опросах Бразилии (WVS / LAPOP) и чаще встречается в крупных городах и странах ОЭСР.'],
        median: ['Эмпирическая медиана / смешанный профиль', 'Ваши оценки лежат в промежуточных диапазонах между госперераспределением и рыночными стимулами, без жёсткой партийной поляризации.']
      },
      fr: {
        modal: ['État social + Traditionalisme moral (Quadrant modal brésilien)', 'Votre profil correspond au plus grand groupe empirique des enquêtes brésiliennes (WVS Vague 7 / LAPOP / FGV IBRE) : soutien fort aux services publics universels et au droit du travail allié aux repères moraux traditionnels et à la sécurité.'],
        progBoth: ['Progressisme économique et socioculturel', 'Vous rejoignez la majorité sur l’État social et la régulation économique (~62 % Public dans WVS Brésil), mais divergez fortement des électeurs médians sur morale, religion et libertés civiles.'],
        rightTrad: ['Libre marché + Conservatisme social', 'Vous convergez avec la majorité sur les valeurs traditionnelles et l’ordre public (~67 % Traditionaliste/Sécurité), tout en prônant bien plus de dérégulation et privatisations que la médiane WVS/LAPOP.'],
        classicalLib: ['Libéralisme classique / cosmopolite (Marché ouvert + Libertés civiles)', 'Associer libéralisation économique et autonomie morale laïque reste rare dans les enquêtes de masse brésiliennes (WVS / LAPOP), apparaissant surtout dans les métropoles et démocraties de l’OCDE.'],
        median: ['Médiane empirique / Profil transversal', 'Vos scores se situent entre coordination publique et incitations de marché, ou entre tradition et autonomie morale, loin des pôles partisans rigides.']
      }
    },
    lang
  );
  const [quadrantLabel, quadrantSummary] = QUADRANT_COPY[qKey];

  return {
    quadrantLabel,
    quadrantSummary,
    closestToBrazilAxis: sortedByBrazil[sortedByBrazil.length - 1],
    furthestFromBrazilAxis: sortedByBrazil[0],
    closestToGlobalAxis: sortedByGlobal[sortedByGlobal.length - 1],
    furthestFromGlobalAxis: sortedByGlobal[0],
    meanAbsDiffBrazil,
    meanAbsDiffGlobal,
    axes: comparedAxes
  };
}

function extractScoringOptions(axisResults: AxisResult[], prefs?: QuizV2Preferences): MatchScoringOptions {
  const stdErrors: Record<string, number> = {};
  const skipRates: Record<string, number> = {};
  const priorities: string[] = [];
  const vetos: string[] = [];

  for (const ax of axisResults) {
    if (typeof ax.stdError === 'number') stdErrors[ax.axisId] = ax.stdError;
    if (typeof ax.skipRate === 'number') skipRates[ax.axisId] = ax.skipRate;
    if (ax.isPriority) priorities.push(ax.axisId);
    if (ax.isVeto) vetos.push(ax.axisId);
  }

  return {
    stdErrors,
    skipRates,
    priorities: prefs?.priorities ?? priorities,
    vetos: prefs?.vetos ?? vetos
  };
}

function buildResultFromAxes(
  axisResults: AxisResult[],
  lang: string,
  religion: string | null,
  localCountryId: NationalCountryId | null = null,
  scoringOpts: MatchScoringOptions = extractScoringOptions(axisResults)
): QuizResult {
  const l = normLang(lang);
  const userVec = axisVectorMap(axisResults);

  const ideologies = buildAllIdeologyMatches(userVec, lang, religion, scoringOpts);
  const countriesAll = buildAllCountryMatches(userVec, lang, religion, undefined, localCountryId, scoringOpts);
  const currentCountries = countriesAll.filter((c) => !c.historical);
  const historicalCountries = countriesAll.filter((c) => c.historical);

  const partiesAll = buildAllPartyMatches(userVec, lang, religion, undefined, localCountryId, scoringOpts);
  const currentParties = partiesAll.filter((p) => !p.historical);
  const historicalParties = partiesAll.filter((p) => p.historical);

  const personalities = buildAllPersonalityMatches(userVec, lang, religion, false, undefined, localCountryId, scoringOpts);

  // Dimension matches (personalities) — ranked strictly on each orthogonal dimension's axes
  const usedPers = new Set<string>(personalities[0] ? [personalities[0].personalityId] : []);
  const pickDimPers = (cats: Set<PersonalityCategory>, dimAxes: string[]): PersonalityMatch | null => {
    const dimRanked = buildAllPersonalityMatches(userVec, lang, religion, false, dimAxes, localCountryId, scoringOpts);
    let found = dimRanked.find((p) => cats.has(p.category) && !usedPers.has(p.personalityId));
    if (!found && localCountryId) {
      const globalRanked = buildAllPersonalityMatches(userVec, lang, religion, false, dimAxes, null, scoringOpts);
      found = globalRanked.find((p) => cats.has(p.category) && !usedPers.has(p.personalityId));
    }
    if (found) usedPers.add(found.personalityId);
    return found ?? null;
  };
  const dimensionMatches: DimensionMatch[] = [];
  const pPol = pickDimPers(POLITICAL_CATEGORIES, POLITICAL_AXES);
  const pSoc = pickDimPers(SOCIAL_CATEGORIES, SOCIAL_AXES);
  const pEco = pickDimPers(ECONOMIC_CATEGORIES, ECONOMIC_AXES);
  if (pPol) dimensionMatches.push({ dimension: 'political', match: pPol });
  if (pSoc) dimensionMatches.push({ dimension: 'social', match: pSoc });
  if (pEco) dimensionMatches.push({ dimension: 'economic', match: pEco });

  // Dimension matches (countries)
  const topCtyId = (currentCountries[0] ?? countriesAll[0])?.countryId;
  const usedCountries = new Set<string>(topCtyId ? [topCtyId] : []);
  const pickCountryDim = (dimAxes: string[]): CountryMatch | undefined => {
    const dim = buildAllCountryMatches(userVec, lang, religion, dimAxes, localCountryId, scoringOpts);
    const current = dim.filter((c) => !c.historical);
    const found =
      current.find((c) => !usedCountries.has(c.countryId)) ??
      dim.find((c) => !usedCountries.has(c.countryId)) ??
      current[0] ??
      dim[0];
    if (found) usedCountries.add(found.countryId);
    return found;
  };
  const cPol = pickCountryDim(POLITICAL_AXES);
  const cSoc = pickCountryDim(SOCIAL_AXES);
  const cEco = pickCountryDim(ECONOMIC_AXES);
  const countryDimensionMatches: CountryDimensionMatch[] = [];
  if (cPol) countryDimensionMatches.push({ dimension: 'political', match: cPol });
  if (cSoc) countryDimensionMatches.push({ dimension: 'social', match: cSoc });
  if (cEco) countryDimensionMatches.push({ dimension: 'economic', match: cEco });

  // Dimension matches (parties)
  const topPartyId = (currentParties[0] ?? partiesAll[0])?.partyId;
  const usedParties = new Set<string>(topPartyId ? [topPartyId] : []);
  const pickPartyDim = (dimAxes: string[]): PartyMatch | undefined => {
    const dim = buildAllPartyMatches(userVec, lang, religion, dimAxes, localCountryId, scoringOpts);
    const current = dim.filter((p) => !p.historical);
    const found =
      current.find((p) => !usedParties.has(p.partyId)) ??
      dim.find((p) => !usedParties.has(p.partyId)) ??
      current[0] ??
      dim[0];
    if (found) usedParties.add(found.partyId);
    return found;
  };
  const paPol = pickPartyDim(POLITICAL_AXES);
  const paSoc = pickPartyDim(SOCIAL_AXES);
  const paEco = pickPartyDim(ECONOMIC_AXES);
  const partyDimensionMatches: PartyDimensionMatch[] = [];
  if (paPol) partyDimensionMatches.push({ dimension: 'political', match: paPol });
  if (paSoc) partyDimensionMatches.push({ dimension: 'social', match: paSoc });
  if (paEco) partyDimensionMatches.push({ dimension: 'economic', match: paEco });

  // Book recommendations
  const bookMap = new Map(
    (booksRaw as Array<{ personalityId: string; title: Record<string, string>; year?: number; url?: Record<string, string> }>).map((b) => [
      b.personalityId,
      b
    ])
  );
  const loc = resolveLocale(lang);
  const collectBooks = (sourceList: PersonalityMatch[]): BookRecommendation[] => {
    const out: BookRecommendation[] = [];
    for (const p of sourceList) {
      if (out.length >= 3) break;
      const b = bookMap.get(p.personalityId);
      if (b) {
        const title = b.title[loc] ?? b.title.en ?? b.title.pt;
        const url = b.url?.[loc] || b.url?.[l] || `https://en.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(`${title} ${p.name}`)}`;
        out.push({
          personalityId: p.personalityId,
          personalityName: p.name,
          imagePath: p.imagePath,
          title,
          year: b.year,
          url,
          compatibility: p.compatibility
        });
      }
    }
    return out;
  };
  let bookRecommendations = collectBooks(personalities);
  if (bookRecommendations.length === 0 && localCountryId) {
    bookRecommendations = collectBooks(buildAllPersonalityMatches(userVec, lang, religion, false, undefined, null, scoringOpts));
  }

  const { unusual, common } = computeOutliers(axisResults, lang);
  const axisTension = computeTension(axisResults, lang);
  const politicalValues = computePoliticalValues(userVec, lang);

  return {
    axes: axisResults,
    topMatch: ideologies[0],
    matches: ideologies.slice(0, 4),
    bottomIdeologyMatch: ideologies[ideologies.length - 1],
    topCountryMatch: currentCountries[0] ?? countriesAll[0],
    topCountryMatches: countriesAll.slice(0, 3),
    topHistoricalCountryMatch: historicalCountries[0] ?? countriesAll[0],
    countryDimensionMatches,
    bottomCountryMatches: [...countriesAll].reverse().slice(0, 3),
    topPersonalityMatch: personalities[0],
    personalityMatches: personalities.slice(0, 4),
    dimensionMatches,
    bottomPersonalityMatches: [...personalities].reverse().slice(0, 3),
    mostUnusualAxis: unusual,
    mostCommonAxis: common,
    axisTension,
    bookRecommendations,
    topPartyMatch: currentParties[0] ?? partiesAll[0],
    topPartyMatches: partiesAll.slice(0, 3),
    topHistoricalPartyMatch: historicalParties[0] ?? partiesAll[0],
    partyDimensionMatches,
    bottomPartyMatches: [...partiesAll].reverse().slice(0, 3),
    politicalValues,
    populationComparison: computePopulationComparison(axisResults, lang)
  };
}

export function localSubmitResults(
  _variant: QuizVariant,
  answers: SubmittedAnswer[],
  archetype: Record<string, string>,
  lang: string,
  religion: string | null,
  prefs?: QuizV2Preferences
): QuizResult {
  const l = normLang(lang);
  const axes = getAxes(lang);
  const axisIds = axes.map((a) => a.id);
  const tradeOffs = prefs?.tradeOffs ?? [];
  const priorities = prefs?.priorities ?? [];
  const vetos = prefs?.vetos ?? [];

  const { style, posteriors } = computeAxisPosteriors(answers, tradeOffs, axisIds);
  const leftPercents = axisIds.map((id) => posteriors[id]?.mean ?? 50);
  const axisResults = scoreFromLeftPercents(leftPercents, lang, posteriors, prefs);
  const scoringOpts = extractScoringOptions(axisResults, prefs);
  const baseResult = buildResultFromAxes(axisResults, lang, religion, null, scoringOpts);

  const pragmatismProfile = computePragmatismProfile({
    answers,
    tradeOffs,
    vetos,
    style,
    axisResults,
    lang
  });
  const { moralFoundations, dualProcess } = computePsychologicalProfiles(axisResults, lang, answers);
  const skippedCount = answers.filter((a) => a.answer === 'NO_OPINION').length;

  return {
    ...baseResult,
    symbolicComparison: computeSymbolicComparison(axisResults, archetype, lang),
    pragmatismProfile,
    moralFoundations,
    dualProcess,
    v2Meta: {
      arsHat: style.arsHat,
      ersHat: style.ersHat,
      answeredLikert: answers.length - skippedCount,
      skippedCount,
      tradeOffCount: tradeOffs.length,
      priorities,
      vetos
    }
  };
}

const LEGACY_12_KEYS = [
  'estrutura',
  'representacao',
  'poder',
  'imigracao',
  'diplomacia',
  'intervencao',
  'economia',
  'controle',
  'comercio',
  'religiao',
  'moral',
  'tecnologia'
] as const;

function normalizeVector13(leftPercents: number[], axes: Axis[]): number[] {
  if (leftPercents.length === 12) {
    const raw12: Record<string, number> = {};
    LEGACY_12_KEYS.forEach((key, idx) => {
      raw12[key] = leftPercents[idx] ?? 50;
    });
    const vec13 = upgradeLegacy12VectorTo13(raw12);
    return axes.map((ax) => vec13[ax.id] ?? 50);
  }
  return leftPercents;
}

export function localFetchSharedResult(
  leftPercents: number[],
  lang: string,
  religion: string | null,
  prefs?: QuizV2Preferences
): QuizResult {
  const axes = getAxes(lang);
  const normalizedPercents = normalizeVector13(leftPercents, axes);
  const axisResults = scoreFromLeftPercents(normalizedPercents, lang, undefined, prefs);
  const scoringOpts = extractScoringOptions(axisResults, prefs);
  const baseResult = buildResultFromAxes(axisResults, lang, religion, null, scoringOpts);
  const { moralFoundations, dualProcess } = computePsychologicalProfiles(axisResults, lang);
  return {
    ...baseResult,
    moralFoundations,
    dualProcess
  };
}

export function recomputeResultWithScope(
  baseResult: QuizResult,
  lang: string,
  religion: string | null,
  localCountryId: NationalCountryId | null
): QuizResult {
  if (!localCountryId) return baseResult;
  const scoringOpts = extractScoringOptions(baseResult.axes, {
    priorities: baseResult.v2Meta?.priorities,
    vetos: baseResult.v2Meta?.vetos
  });
  const scoped = buildResultFromAxes(baseResult.axes, lang, religion, localCountryId, scoringOpts);
  return {
    ...scoped,
    symbolicComparison: baseResult.symbolicComparison ?? null,
    populationComparison: baseResult.populationComparison,
    pragmatismProfile: baseResult.pragmatismProfile,
    moralFoundations: baseResult.moralFoundations,
    dualProcess: baseResult.dualProcess,
    v2Meta: baseResult.v2Meta
  };
}

// ============================================================================
// Full Open Report (Previously Paywalled — 100% Free Forever)
// ============================================================================
function parseYear(raw: string | undefined, fallback = 2010): number {
  if (!raw) return fallback;
  const isBC = /a\.C\.|BC|BCE/i.test(raw);
  const m = raw.match(/\d{1,4}/);
  if (!m) return fallback;
  const yr = parseInt(m[0], 10);
  return isBC ? -yr : yr;
}

export function localFetchPremiumReport(
  vector: number[],
  answers: SubmittedAnswer[] | undefined,
  lang: string,
  religion: string | null,
  localCountryId: NationalCountryId | null = null,
  scoringOpts: MatchScoringOptions = {}
): PremiumReport {
  const l = normLang(lang);
  const loc = resolveLocale(lang);
  const axes = getAxes(lang);
  const normalizedVector = normalizeVector13(vector, axes);
  const axisResults = scoreFromLeftPercents(normalizedVector, lang);
  const userVec = axisVectorMap(axisResults);

  const ideologies = buildAllIdeologyMatches(userVec, lang, religion, scoringOpts, false);
  const countries = buildAllCountryMatches(userVec, lang, religion, undefined, localCountryId, scoringOpts, false);
  const personalities = buildAllPersonalityMatches(userVec, lang, religion, true, undefined, localCountryId, scoringOpts, false);
  let cachedGlobalPersonalities: PersonalityMatch[] | null = localCountryId ? null : personalities;
  const getGlobalPersonalities = (): PersonalityMatch[] => {
    if (!cachedGlobalPersonalities) {
      cachedGlobalPersonalities = buildAllPersonalityMatches(userVec, lang, religion, true, undefined, null, scoringOpts, false);
    }
    return cachedGlobalPersonalities;
  };
  const parties = buildAllPartyMatches(userVec, lang, religion, undefined, localCountryId, scoringOpts, false);

  const topIdeo = ideologies[0];
  const topIdeoVec = topIdeo ? (ideoVecMap.get(topIdeo.ideologyId) ?? {}) : {};
  const topPers = personalities[0];
  const topCty = countries.find((c) => !c.historical) ?? countries[0];

  const extraAnalysis = extraLocaleCache.get(loc)?.axisAnalysis;
  const analysisDict: Record<string, string> =
    loc === 'pt'
      ? (axisAnalysisPt as Record<string, string>)
      : extraAnalysis
        ? { ...(axisAnalysisEn as Record<string, string>), ...extraAnalysis }
        : (axisAnalysisEn as Record<string, string>);
  const qEnMap = new Map((questionsEn as Array<{ id: string; text: string }>).map((q) => [q.id, q.text]));
  const qPtMap = new Map(
    (questionsPt as Array<{ id: string; axisId: string; text: string; agreePole: Pole; weight: number }>).map((q) => [q.id, q])
  );

  const axisAnalysis: AxisAnalysis[] = axisResults.map((ax) => {
    const dist = Math.abs(ax.leftPercent - 50);
    const side: 'left' | 'right' | 'balanced' = dist < 7.5 ? 'balanced' : ax.leftPercent > 50 ? 'left' : 'right';
    const level: 'equilibrado' | 'inclinado' | 'forte' | 'muito_forte' =
      dist < 7.5 ? 'equilibrado' : dist < 22.5 ? 'inclinado' : dist < 37.5 ? 'forte' : 'muito_forte';

    const textKey = side === 'balanced' ? `${ax.axisId}.balanced` : `${ax.axisId}.${side}.${level}`;
    const prosKey = side === 'balanced' ? null : `${ax.axisId}.${side}.pros`;
    const consKey = side === 'balanced' ? null : `${ax.axisId}.${side}.cons`;

    const axisTotalWeight = (answers ?? []).reduce((sum, ans) => {
      if (ans.answer === 'NO_OPINION') return sum;
      const q = qPtMap.get(ans.questionId);
      return q && q.axisId === ax.axisId ? sum + (q.weight ?? 1) : sum;
    }, 0);

    const impacts: AnswerImpact[] = (answers ?? [])
      .map((ans): AnswerImpact | null => {
        if (ans.answer === 'NO_OPINION') return null;
        const q = qPtMap.get(ans.questionId);
        if (!q || q.axisId !== ax.axisId) return null;
        const rawScore = ANSWER_SCORE[ans.answer] ?? 0.5;
        const directed = q.agreePole === 'LEFT' ? rawScore - 0.5 : 0.5 - rawScore;
        const w = q.weight ?? 1;
        return {
          questionId: q.id,
          question:
            loc === 'pt'
              ? q.text
              : (extraLocaleCache.get(loc)?.questions.get(q.id) ?? qEnMap.get(q.id) ?? q.text),
          answer: ans.answer,
          impact: axisTotalWeight > 0 ? round1(((w * directed) / axisTotalWeight) * 100) : 0
        };
      })
      .filter((x): x is AnswerImpact => x !== null && x.impact !== 0)
      .sort((a, b) => Math.abs(b.impact) - Math.abs(a.impact))
      .slice(0, 4);

    return {
      axisId: ax.axisId,
      label: ax.label,
      userLeftPercent: ax.leftPercent,
      side,
      level,
      text: analysisDict[textKey] ?? null,
      pros: prosKey ? (analysisDict[prosKey] ?? null) : null,
      cons: consKey ? (analysisDict[consKey] ?? null) : null,
      impacts,
      ideologyLeftPercent: topIdeoVec[ax.axisId] ?? null,
      personalityLeftPercent: topPers?.vector?.[ax.axisId] ?? null,
      countryLeftPercent: topCty?.vector?.[ax.axisId] ?? null
    };
  });

  const nonHistCountries = countries.filter((c) => !c.historical);
  const topCountries =
    localCountryId && nonHistCountries.length < 4
      ? [...nonHistCountries, ...countries.filter((c) => c.historical)].slice(0, 10)
      : nonHistCountries.slice(0, 10);

  const areaCats: PersonalityCategory[] = ['politico', 'economista', 'filosofo', 'teorico', 'intelectual', 'ativista', 'empresario', 'religioso'];
  const scopedAreas = areaCats
    .map((cat) => personalities.find((p) => p.category === cat))
    .filter((x): x is PersonalityMatch => Boolean(x));
  const personalitiesByArea = (
    scopedAreas.length > 0
      ? scopedAreas
      : areaCats
          .map((cat) => getGlobalPersonalities().find((p) => p.category === cat))
          .filter((x): x is PersonalityMatch => Boolean(x))
  ).sort((a, b) => b.compatibility - a.compatibility);

  const makeDivergences = (targetVec: Record<string, number> | undefined): AxisDivergence[] =>
    axisResults
      .map((ax) => {
        const pv = targetVec?.[ax.axisId] ?? 50;
        return {
          axisId: ax.axisId,
          label: ax.label,
          userLeftPercent: ax.leftPercent,
          profileLeftPercent: round1(pv),
          difference: round1(ax.leftPercent - pv)
        };
      })
      .sort((a, b) => Math.abs(b.difference) - Math.abs(a.difference));

  const disagreements: Disagreement[] = [
    ...(topIdeo
      ? [
          {
            kind: 'ideology' as const,
            profileId: topIdeo.ideologyId,
            profileName: topIdeo.name,
            ideologyCategory: topIdeo.category,
            axes: makeDivergences(topIdeoVec)
          }
        ]
      : []),
    ...(topPers
      ? [
          {
            kind: 'personality' as const,
            profileId: topPers.personalityId,
            profileName: topPers.name,
            ideologyCategory: topPers.spectrum ?? topIdeo?.category ?? '',
            axes: makeDivergences(topPers.vector)
          }
        ]
      : []),
    ...(topCty
      ? [
          {
            kind: 'country' as const,
            profileId: topCty.countryId,
            profileName: topCty.name,
            ideologyCategory: spectrumOf(topCty.vector ?? {}, lang),
            axes: makeDivergences(topCty.vector)
          }
        ]
      : [])
  ];

  const SEAT_DEFS: Array<{ key: GovernmentSeat['seatKey']; cat: PersonalityCategory }> = [
    { key: 'lider', cat: 'politico' },
    { key: 'vice', cat: 'politico' },
    { key: 'economia', cat: 'economista' },
    { key: 'educacao', cat: 'intelectual' },
    { key: 'estrategia', cat: 'teorico' },
    { key: 'filosofia', cat: 'filosofo' },
    { key: 'social', cat: 'ativista' },
    { key: 'industria', cat: 'empresario' },
    { key: 'cultura', cat: 'religioso' }
  ];

  const usedSeats = new Set<string>();
  const idealGovernment: GovernmentSeat[] = SEAT_DEFS.map(({ key, cat }) => {
    const scopedCandidates = personalities.filter((p) => p.category === cat);
    const sameCountryPool = localCountryId
      ? personalities.filter((p) => !usedSeats.has(p.personalityId))
      : [];
    const candidates =
      scopedCandidates.length > 0
        ? scopedCandidates
        : sameCountryPool.length > 0
          ? sameCountryPool
          : getGlobalPersonalities().filter((p) => p.category === cat);
    const holder = candidates.find((p) => !usedSeats.has(p.personalityId)) ?? candidates[0];
    if (holder) usedSeats.add(holder.personalityId);
    return {
      seatKey: key,
      category: cat,
      holder,
      candidates: candidates.slice(0, 6)
    };
  });

  const ERAS: Array<{ key: TimelineEra['key']; fromYear: number | null; toYear: number | null; min: number; max: number }> = [
    { key: 'antiguidade', fromYear: null, toYear: 476, min: -10000, max: 476 },
    { key: 'medieval', fromYear: 476, toYear: 1453, min: 477, max: 1453 },
    { key: 'moderna', fromYear: 1453, toYear: 1789, min: 1454, max: 1789 },
    { key: 'xix', fromYear: 1789, toYear: 1914, min: 1790, max: 1914 },
    { key: 'xx', fromYear: 1914, toYear: 2000, min: 1915, max: 2000 },
    { key: 'xxi', fromYear: 2000, toYear: null, min: 2001, max: 3000 }
  ];

  const timeline: TimelineEra[] = ERAS.map((era) => {
    const candidates: Array<{ year: number; score: number; entry: TimelineEntry }> = [];
    for (const p of personalities) {
      const parts = (p.lifespan || '').split(/[–-]/);
      const yr = parseYear(parts[1] && parts[1].trim() ? parts[1] : '2026', 2026);
      if (yr >= era.min && yr <= era.max) {
        candidates.push({
          year: yr,
          score: p.compatibility,
          entry: { type: 'personality', personality: p, country: null, party: null }
        });
      }
    }
    for (const c of countries) {
      const yr = c.historical ? parseYear(c.period, 2020) : 2020;
      if (yr >= era.min && yr <= era.max) {
        candidates.push({
          year: yr,
          score: c.compatibility,
          entry: { type: 'country', personality: null, country: c, party: null }
        });
      }
    }
    for (const pa of parties) {
      const yr = pa.historical ? parseYear(pa.period, 2020) : 2020;
      if (yr >= era.min && yr <= era.max) {
        candidates.push({
          year: yr,
          score: pa.compatibility,
          entry: { type: 'party', personality: null, country: null, party: pa }
        });
      }
    }
    candidates.sort((a, b) => b.score - a.score);

    const pickLimited = (count: number, caps: { personality: number; country: number; party: number }): TimelineEntry[] => {
      const taken = { personality: 0, country: 0, party: 0 };
      const out: TimelineEntry[] = [];
      for (const c of candidates) {
        if (out.length >= count) break;
        const tp = c.entry.type;
        if (taken[tp] < caps[tp]) {
          taken[tp]++;
          out.push(c.entry);
        }
      }
      return out;
    };

    const avg =
      candidates.length > 0
        ? round1(candidates.slice(0, 10).reduce((s, c) => s + c.score, 0) / Math.min(10, candidates.length))
        : 0;

    return {
      key: era.key,
      fromYear: era.fromYear,
      toYear: era.toYear,
      compatibility: avg,
      entries: pickLimited(4, { personality: 3, country: 3, party: 1 }),
      highlights: pickLimited(2, { personality: 2, country: 1, party: 1 })
    };
  });

  const ranking: PremiumRanking = {
    ideologies: ideologies.map((i): RankingRow => ({ id: i.ideologyId, name: i.name, category: i.category, historical: false, compatibility: i.compatibility })),
    personalities: personalities.map((p): RankingRow => ({ id: p.personalityId, name: p.name, category: p.category, historical: false, compatibility: p.compatibility })),
    countries: countries.map((c): RankingRow => ({ id: c.countryId, name: c.name, category: c.category, historical: c.historical, compatibility: c.compatibility })),
    parties: parties.map((pa): RankingRow => ({ id: pa.partyId, name: pa.name, category: pa.category, historical: pa.historical, compatibility: pa.compatibility }))
  };

  return {
    axisAnalysis,
    topCountries,
    personalitiesByArea,
    disagreements,
    idealGovernment,
    timeline,
    ranking
  };
}

// ============================================================================
// Compare Catalog & Pair Endpoints (Client-Side)
// ============================================================================
export function localFetchCompareCatalog(lang: string): CompareItem[] {
  const items: CompareItem[] = [];
  for (const p of getPersonalities(lang)) {
    items.push({
      type: 'personality',
      id: p.id,
      name: p.name,
      caption: p.role,
      imagePath: p.imagePath,
      category: p.category,
      historical: false
    });
  }
  for (const c of getCountries(lang)) {
    items.push({
      type: 'country',
      id: c.id,
      name: c.name,
      caption: c.historical && c.period ? c.period : c.category,
      imagePath: c.flagPath,
      category: c.category,
      historical: c.historical
    });
  }
  for (const i of getIdeologies(lang)) {
    items.push({
      type: 'ideology',
      id: i.id,
      name: i.name,
      caption: i.category,
      imagePath: null,
      category: i.category,
      historical: false
    });
  }
  for (const pa of getParties(lang)) {
    items.push({
      type: 'party',
      id: pa.id,
      name: pa.name,
      caption: pa.historical && pa.period ? `${pa.countryName} · ${pa.period}` : pa.countryName,
      imagePath: pa.logoPath,
      category: pa.category,
      historical: pa.historical
    });
  }
  return items;
}

function resolveCompareEntity(type: CompareType, id: string, lang: string): {
  item: CompareItem;
  description: string;
  vector: Record<string, number>;
  religions: string[];
  lifespan?: string;
  practiceAudit?: PartyPracticeAudit;
} {
  if (type === 'personality') {
    const p = getPersonalities(lang).find((x) => x.id === id);
    if (!p) throw new ApiError(`Compare entity not found: personality/${id}`, 404);
    return {
      item: { type: 'personality', id: p.id, name: p.name, caption: p.role, imagePath: p.imagePath, category: p.category, historical: false },
      description: p.description,
      vector: p.vector,
      religions: (p.religions ?? []).filter((r) => r !== 'only'),
      lifespan: p.lifespan,
      practiceAudit: buildEntityAudit(
        personalityEvidenceMap.get(p.id),
        p.vector,
        lang,
        'Perfil calibrado em biografia histórica, atos de ofício ou obra publicada.',
        'Profile calibrated from historical biography, acts in office, or published work.'
      )
    };
  }
  if (type === 'country') {
    const c = getCountries(lang).find((x) => x.id === id);
    if (!c) throw new ApiError(`Compare entity not found: country/${id}`, 404);
    return {
      item: { type: 'country', id: c.id, name: c.name, caption: c.historical && c.period ? c.period : c.category, imagePath: c.flagPath, category: c.category, historical: c.historical },
      description: c.description,
      vector: c.vector,
      religions: (c.religions ?? []).filter((r) => r !== 'only'),
      practiceAudit: buildEntityAudit(
        countryEvidenceMap.get(c.id),
        c.vector,
        lang,
        'Perfil calibrado em indicadores institucionais e econômicos comparados.',
        'Profile calibrated against comparative institutional and economic indicators.',
        countryPtNameById.has(c.id)
          ? { ptName: countryPtNameById.get(c.id)!, targetName: c.name }
          : undefined
      )
    };
  }
  if (type === 'party') {
    const pa = getParties(lang).find((x) => x.id === id);
    if (!pa) throw new ApiError(`Compare entity not found: party/${id}`, 404);
    return {
      item: { type: 'party', id: pa.id, name: pa.name, caption: pa.historical && pa.period ? `${pa.countryName} · ${pa.period}` : pa.countryName, imagePath: pa.logoPath, category: pa.category, historical: pa.historical },
      description: pa.description,
      vector: pa.vector,
      religions: (pa.religions ?? []).filter((r) => r !== 'only'),
      practiceAudit: buildEntityAudit(
        partyEvidenceMap.get(pa.id),
        pa.vector,
        lang,
        'Vetor calibrado com base na atuação documentada e em séries comparadas.',
        'Baseline vector calibrated from recorded coalition behavior and comparative datasets.'
      )
    };
  }
  const i = getIdeologies(lang).find((x) => x.id === id);
  if (!i) throw new ApiError(`Compare entity not found: ideology/${id}`, 404);
  return {
    item: { type: 'ideology', id: i.id, name: i.name, caption: i.category, imagePath: null, category: i.category, historical: false },
    description: i.description,
    vector: i.vector,
    religions: (i.religions ?? []).filter((r) => r !== 'only'),
    practiceAudit: buildEntityAudit(
      ideologyEvidenceMap.get(i.id),
      i.vector,
      lang,
      'Ideologia calibrada segundo a literatura acadêmica de Ciência Política e Filosofia Política.',
      'Ideology calibrated according to canonical Political Science and Political Philosophy literature.'
    )
  };
}

export function localFetchCompare(type: CompareType, id: string, leftPercents: number[], lang: string): CompareDetail {
  const axes = getAxes(lang);
  const axisIds = axes.map((a) => a.id);
  const normalizedPercents = normalizeVector13(leftPercents, axes);
  const userVec: Record<string, number> = {};
  axes.forEach((ax, idx) => {
    userVec[ax.id] = normalizedPercents[idx] ?? 50;
  });

  const target = resolveCompareEntity(type, id, lang);
  return {
    item: target.item,
    description: target.description,
    compatibility: computeCompatibility(userVec, target.vector, axisIds),
    vector: target.vector,
    religions: target.religions,
    spectrum: spectrumOf(target.vector, lang),
    lifespan: target.lifespan,
    practiceAudit: target.practiceAudit
  };
}

export function localFetchCompareProfiles(refs: CompareRef[], lang: string): CompareProfiles {
  const axes = getAxes(lang);
  const axisIds = axes.map((a) => a.id);
  const resolved = refs.map((r) => resolveCompareEntity(r.type, r.id, lang));

  const profiles: CompareProfile[] = resolved.map((res, idx) => {
    const ref = refs[idx];
    const nearestIdeo = buildAllIdeologyMatches(res.vector, lang, null, {}, false).find(
      (m) => !(ref.type === 'ideology' && m.ideologyId === ref.id)
    ) ?? null;
    const nearestCty = buildAllCountryMatches(res.vector, lang, null, undefined, null, {}, false).find(
      (m) => !(ref.type === 'country' && m.countryId === ref.id)
    ) ?? null;
    const nearestParty = buildAllPartyMatches(res.vector, lang, null, undefined, null, {}, false).find(
      (m) => !(ref.type === 'party' && m.partyId === ref.id)
    ) ?? null;
    const nearest: CompareNearest = { ideology: nearestIdeo, country: nearestCty, party: nearestParty };
    return { item: res.item, vector: res.vector, nearest };
  });

  const pairs: ComparePair[] = [];
  for (let i = 0; i < profiles.length; i++) {
    for (let j = i + 1; j < profiles.length; j++) {
      pairs.push({
        first: i,
        second: j,
        compatibility: computeCompatibility(profiles[i].vector, profiles[j].vector, axisIds)
      });
    }
  }

  const meanVec: Record<string, number> = {};
  for (const ax of axisIds) {
    meanVec[ax] = resolved.reduce((s, r) => s + (r.vector[ax] ?? 50), 0) / Math.max(1, resolved.length);
  }
  const inCmpIdeologies = new Set(refs.filter((r) => r.type === 'ideology').map((r) => r.id));
  const commonIdeology = buildAllIdeologyMatches(meanVec, lang, null, {}, false).find((m) => !inCmpIdeologies.has(m.ideologyId)) ?? null;

  return { profiles, pairs, commonIdeology };
}
