import axesMethodology from '../../../data/axes-methodology.json';
import { pickLocale, resolveLang7 } from '../i18n/pickLocale';
import { getLocalQuizPayload } from '../services/localEngine';
import type {
  Axis,
  AxisAnalysis,
  AxisConsistencyState,
  AxisResult,
  BookRecommendation,
  CountryMatch,
  Disagreement,
  EvidenceSource,
  GovernmentSeat,
  IdeologyMatch,
  PartyMatch,
  PersonalityMatch,
  PoliticalValue,
  PopulationComparison,
  PremiumReport,
  QuizResult,
  SymbolicOperationalComparison,
  TimelineEra
} from '../types/quiz';
import {
  buildAnswerReview,
  groupReviewedAnswersByAxis,
  type AnswerReviewSummary
} from './answerReview';
import { PARTIES_ENABLED } from './partyLogos';
import { computeCompass, type CompassPosition } from './politicalCompass';
import type { SavedAnswers } from './quizProgress';
import type { Religion } from './religion';
import { evaluateSelfPrediction, type SelfPrediction, type SelfPredictionEvaluation } from './selfPrediction';
import { PUBLIC_ORIGIN } from './shortLinks';

export interface CompleteDossierInput {
  result: QuizResult;
  axes: Axis[];
  axisResults: Map<string, AxisResult>;
  premium?: PremiumReport | null;
  savedAnswers?: SavedAnswers | null;
  selfPrediction?: SelfPrediction | null;
  religion?: Religion | null;
  lang: string;
  generatedAt?: Date;
}

export interface DossierMethodologySource {
  institution: string;
  dataset: string;
  url: string;
  conversionRule?: string;
}

export interface DossierAxisDetail {
  axisId: string;
  label: string;
  leftPole: string;
  rightPole: string;
  leftPercent: number;
  rightPercent: number;
  dominantPole: string;
  intensity: string;
  analysis: AxisAnalysis | null;
  operationalDefinition: string;
  anchors: Record<string, string>;
  ciLow?: number;
  ciHigh?: number;
  consistencyState?: AxisConsistencyState;
  isPriority?: boolean;
  isVeto?: boolean;
  countrySources: DossierMethodologySource[];
  partySources: string[];
  personalitySources: string[];
}

export interface DossierBibliographyEntry {
  institution: string;
  title: string;
  url: string | null;
  year?: string;
  context: string;
}

export interface CompleteDossierData {
  metadata: {
    site: string;
    domainHost: string;
    generatedAtIso: string;
    lang: string;
    variant: string | null;
    answeredCount: number | null;
    religion: Religion | null;
    framework: string;
    archetypePolicy: {
      mode: string;
      axisWeight: number;
      scientificBasis: string;
    };
    primaryBrazilianSources: Array<{
      institution: string;
      name: string;
      url: string;
    }>;
  };
  axes: DossierAxisDetail[];
  selfPerception: {
    declared: SelfPredictionEvaluation;
    symbolicOperational: SymbolicOperationalComparison | null;
  };
  populationComparison: PopulationComparison | null;
  matches: {
    topIdeology: IdeologyMatch;
    topIdeologies: IdeologyMatch[];
    distantIdeology: IdeologyMatch;
    topPersonality: PersonalityMatch;
    topPersonalities: PersonalityMatch[];
    personalitiesByArea: PersonalityMatch[];
    topParty: PartyMatch | null;
    topParties: PartyMatch[];
    historicalParty: PartyMatch | null;
    topCountry: CountryMatch;
    topCountries: CountryMatch[];
    historicalCountry: CountryMatch | null;
  };
  valuesAndCompass: {
    compass: CompassPosition | null;
    politicalValues: PoliticalValue[];
    disagreements: Disagreement[];
    idealGovernment: GovernmentSeat[];
    timeline: TimelineEra[];
    books: BookRecommendation[];
  };
  answerReview: AnswerReviewSummary | null;
  psychometrics: {
    pragmatism: QuizResult['pragmatismProfile'] | null;
    moralFoundations: QuizResult['moralFoundations'] | null;
    dualProcess: QuizResult['dualProcess'] | null;
    v2Meta: QuizResult['v2Meta'] | null;
  } | null;
  bibliography: DossierBibliographyEntry[];
}

interface RawAxisMethodologyEntry {
  axisId: string;
  label: string;
  leftPole: string;
  rightPole: string;
  operationalDefinition: string;
  anchors: Record<string, string>;
  ciLow?: number;
  ciHigh?: number;
  consistencyState?: AxisConsistencyState;
  isPriority?: boolean;
  isVeto?: boolean;
  countrySources: DossierMethodologySource[];
  partySources: string[];
  personalitySources: string[];
}

export function escapeHtml(value: unknown): string {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function safeHttpUrl(url: string | undefined | null): string | null {
  if (typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (!trimmed || !/^https?:\/\//i.test(trimmed)) {
    return null;
  }
  return trimmed;
}

function addBibEntry(
  map: Map<string, DossierBibliographyEntry>,
  entry: { institution?: string; title?: string; url?: string | null; year?: string; context: string }
): void {
  const institution = (entry.institution ?? '').trim();
  const title = (entry.title ?? '').trim();
  const safeUrl = safeHttpUrl(entry.url);
  if (!institution && !title) return;
  const key = safeUrl ? `url:${safeUrl.toLowerCase()}` : `txt:${institution.toLowerCase()}::${title.toLowerCase()}`;
  const existing = map.get(key);
  if (existing) {
    if (!existing.context.includes(entry.context)) {
      existing.context = `${existing.context}; ${entry.context}`;
    }
    return;
  }
  map.set(key, {
    institution: institution || 'Institutional source',
    title: title || safeUrl || institution,
    url: safeUrl,
    year: entry.year,
    context: entry.context
  });
}

function collectEvidenceList(
  map: Map<string, DossierBibliographyEntry>,
  sources: readonly EvidenceSource[] | undefined,
  context: string
): void {
  if (!sources) return;
  for (const src of sources) {
    addBibEntry(map, {
      institution: src.institution,
      title: src.title,
      url: src.url,
      year: src.year,
      context
    });
  }
}

export function buildCompleteDossier({
  result,
  axes,
  axisResults,
  premium = null,
  savedAnswers = null,
  selfPrediction = null,
  religion = null,
  lang,
  generatedAt = new Date()
}: CompleteDossierInput): CompleteDossierData {
  const methodologyAxes = new Map<string, RawAxisMethodologyEntry>(
    (axesMethodology.axes as RawAxisMethodologyEntry[]).map((entry) => [entry.axisId, entry])
  );
  const analysisByAxis = new Map<string, AxisAnalysis>(
    (premium?.axisAnalysis ?? []).map((item) => [item.axisId, item])
  );

  const axisDetails: DossierAxisDetail[] = result.axes.map((axRes) => {
    const meta = axes.find((a) => a.id === axRes.axisId);
    const meth = methodologyAxes.get(axRes.axisId);
    return {
      axisId: axRes.axisId,
      label: axRes.label || meta?.label || meth?.label || axRes.axisId,
      leftPole: axRes.leftPole || meta?.leftPole || meth?.leftPole || '',
      rightPole: axRes.rightPole || meta?.rightPole || meth?.rightPole || '',
      leftPercent: axRes.leftPercent,
      rightPercent: axRes.rightPercent,
      dominantPole: axRes.dominantPole,
      intensity: axRes.intensity,
      analysis: analysisByAxis.get(axRes.axisId) ?? null,
      operationalDefinition: meth?.operationalDefinition ?? '',
      anchors: meth?.anchors ?? {},
      ciLow: axRes.ciLow,
      ciHigh: axRes.ciHigh,
      consistencyState: axRes.consistencyState,
      isPriority: axRes.isPriority,
      isVeto: axRes.isVeto,
      countrySources: meth?.countrySources ?? [],
      partySources: meth?.partySources ?? [],
      personalitySources: meth?.personalitySources ?? []
    };
  });

  const answerReview = savedAnswers ? buildAnswerReview(savedAnswers, lang, religion) : null;
  const declaredEval = evaluateSelfPrediction(selfPrediction, result, axes, lang);

  const topParties = PARTIES_ENABLED ? result.topPartyMatches ?? [] : [];
  const topParty = PARTIES_ENABLED ? result.topPartyMatch ?? topParties[0] ?? null : null;
  const historicalParty = PARTIES_ENABLED ? result.topHistoricalPartyMatch ?? null : null;

  const lang7 = resolveLang7(lang);
  const c = DOSSIER_COPY[lang7];
  const bibMap = new Map<string, DossierBibliographyEntry>();
  for (const src of axesMethodology.matchingPolicy.primaryBrazilianSources) {
    addBibEntry(bibMap, {
      institution: src.institution,
      title: src.name,
      url: src.url,
      context: c.bibMethodContext
    });
  }
  for (const ax of axisDetails) {
    for (const src of ax.countrySources) {
      addBibEntry(bibMap, {
        institution: src.institution,
        title: src.dataset,
        url: src.url,
        context: `${c.bibAxisPrefix}: ${ax.label}`
      });
    }
  }
  if (result.symbolicComparison?.scientificReference) {
    const ref = result.symbolicComparison.scientificReference;
    addBibEntry(bibMap, {
      institution: 'Cambridge University Press',
      title: `${ref.citation} — ${ref.note}`,
      url: ref.url,
      context: c.bibSymbolicContext
    });
  }
  for (const popAx of result.populationComparison?.axes ?? []) {
    collectEvidenceList(bibMap, popAx.sources, `${c.bibPopPrefix} (${popAx.axisLabel})`);
  }

  for (const idMatch of [result.topMatch, ...result.matches.slice(0, 6), result.bottomIdeologyMatch]) {
    collectEvidenceList(bibMap, idMatch.practiceAudit?.evidence, `${c.ideologyWord}: ${idMatch.name}`);
  }
  for (const pers of result.personalityMatches.slice(0, 8)) {
    collectEvidenceList(bibMap, pers.practiceAudit?.evidence, `${c.personalityWord}: ${pers.name}`);
  }
  for (const dimPers of result.dimensionMatches ?? []) {
    collectEvidenceList(bibMap, dimPers.match.practiceAudit?.evidence, `${c.personalityWord} (${dimPers.dimension}): ${dimPers.match.name}`);
  }
  for (const cty of [result.topCountryMatch, ...result.topCountryMatches.slice(0, 6), result.topHistoricalCountryMatch]) {
    if (!cty) continue;
    collectEvidenceList(bibMap, cty.practiceAudit?.evidence, `${c.countryWord}: ${cty.name}`);
  }
  for (const party of [topParty, ...topParties.slice(0, 6), historicalParty]) {
    if (!party) continue;
    collectEvidenceList(bibMap, party.practiceAudit?.evidence, `${c.partyWord}: ${party.name}`);
  }
  for (const item of answerReview?.items ?? []) {
    if (item.help?.sources) {
      collectEvidenceList(bibMap, item.help.sources, `${c.questionWord} ${item.questionId}`);
    }
  }

  const host = PUBLIC_ORIGIN.replace(/^https?:\/\//i, '');

  return {
    metadata: {
      site: PUBLIC_ORIGIN,
      domainHost: host,
      generatedAtIso: generatedAt.toISOString(),
      lang,
      variant: savedAnswers?.variant ?? null,
      answeredCount: answerReview?.totalAnswered ?? null,
      religion: religion ?? null,
      framework: axesMethodology.framework,
      archetypePolicy: axesMethodology.archetypePolicy,
      primaryBrazilianSources: axesMethodology.matchingPolicy.primaryBrazilianSources
    },
    axes: axisDetails,
    selfPerception: {
      declared: declaredEval,
      symbolicOperational: result.symbolicComparison ?? null
    },
    populationComparison: result.populationComparison ?? null,
    matches: {
      topIdeology: result.topMatch,
      topIdeologies: result.matches.slice(0, 6),
      distantIdeology: result.bottomIdeologyMatch,
      topPersonality: result.topPersonalityMatch,
      topPersonalities: result.personalityMatches.slice(0, 8),
      personalitiesByArea: premium?.personalitiesByArea ?? [],
      topParty,
      topParties: topParties.slice(0, 6),
      historicalParty,
      topCountry: result.topCountryMatch,
      topCountries: result.topCountryMatches.slice(0, 6),
      historicalCountry: result.topHistoricalCountryMatch ?? null
    },
    valuesAndCompass: {
      compass: computeCompass(axisResults),
      politicalValues: result.politicalValues ?? [],
      disagreements: premium?.disagreements ?? [],
      idealGovernment: premium?.idealGovernment ?? [],
      timeline: premium?.timeline ?? [],
      books: result.bookRecommendations ?? []
    },
    answerReview,
    psychometrics:
      result.pragmatismProfile || result.moralFoundations || result.dualProcess || result.v2Meta
        ? {
            pragmatism: result.pragmatismProfile ?? null,
            moralFoundations: result.moralFoundations ?? null,
            dualProcess: result.dualProcess ?? null,
            v2Meta: result.v2Meta ?? null
          }
        : null,
    bibliography: Array.from(bibMap.values())
  };
}

type DossierCopy = {
  intlTag: string;
  bibMethodContext: string;
  bibAxisPrefix: string;
  bibSymbolicContext: string;
  bibPopPrefix: string;
  ideologyWord: string;
  personalityWord: string;
  countryWord: string;
  partyWord: string;
  questionWord: string;
  verifiedSources: string;
  divergences: string;
  rhetoric: string;
  practice: string;
  coherence: string;
  highestImpact: string;
  priority: string;
  veto: string;
  ci95: string;
  strengths: string;
  critiques: string;
  opDef: string;
  topIdeology: string;
  topPersonality: string;
  topCountry: string;
  topParty: string;
  closestIdeologies: string;
  distantIdeology: string;
  closestPersonalities: string;
  closestCountries: string;
  historicalCountry: string;
  closestParties: string;
  historicalParty: string;
  pragmatismTitle: string;
  tradeOffElasticity: string;
  gradualism: string;
  intensityCalibration: string;
  vetoRestraint: string;
  mfqTitle: string;
  dualTitle: string;
  psychometricsHeading: string;
  selfPredHeading: string;
  declIdeoLabel: string;
  compatRank: (r: number, total: number) => string;
  measuredTop: string;
  admiredFiguresHeading: string;
  bestAlign: string;
  biggestGap: string;
  symbolicMirrorHeading: string;
  popHeading: string;
  thAxis: string;
  thYou: string;
  thBrazil: string;
  thGlobal: string;
  thPercentile: string;
  thFinding: string;
  answersHeading: (n: number) => string;
  neutralImpact: string;
  agree: string;
  disagree: string;
  note: string;
  archetypesHeading: string;
  bibHeading: string;
  docTitleSuffix: string;
  axesCount: string;
  printBtn: string;
  coverKicker: string;
  compatTitle: string;
  generated: string;
  countryShort: string;
  personalityShort: string;
  answersWord: string;
  tocAxes: string;
  tocMatches: string;
  tocPsychometrics: string;
  tocSelfPred: string;
  tocPop: string;
  tocAnswers: string;
  tocBib: string;
  axesSecHeading: string;
  matchesSecHeading: string;
};

const DOSSIER_COPY: Record<'pt' | 'en' | 'es' | 'de' | 'it' | 'ru' | 'fr', DossierCopy> = {
  pt: {
    intlTag: 'pt-BR',
    bibMethodContext: 'Protocolo metodológico brasileiro',
    bibAxisPrefix: 'Calibração do eixo',
    bibSymbolicContext: 'Espelho simbólico vs. operacional',
    bibPopPrefix: 'Comparação populacional',
    ideologyWord: 'Ideologia',
    personalityWord: 'Personalidade',
    countryWord: 'País/Regime',
    partyWord: 'Partido',
    questionWord: 'Pergunta',
    verifiedSources: 'Fontes verificadas',
    divergences: 'Divergências Discurso vs. Prática',
    rhetoric: 'discurso',
    practice: 'prática',
    coherence: 'Coerência Discurso × Prática Real',
    highestImpact: 'Afirmações de maior impacto neste eixo',
    priority: 'Prioridade ×1,75',
    veto: 'Inegociável (Veto)',
    ci95: 'IC 95%',
    strengths: 'Argumentos favoráveis / ênfase',
    critiques: 'Críticas frequentes / trade-offs',
    opDef: 'Definição operacional',
    topIdeology: 'Ideologia mais compatível',
    topPersonality: 'Personalidade mais compatível',
    topCountry: 'País / Sistema mais compatível',
    topParty: 'Partido / Movimento mais compatível',
    closestIdeologies: 'Ideologias mais próximas',
    distantIdeology: 'Ideologia mais distante',
    closestPersonalities: 'Personalidades mais próximas',
    closestCountries: 'Países mais próximos',
    historicalCountry: 'Estado histórico mais compatível',
    closestParties: 'Partidos mais próximos (Prática Real)',
    historicalParty: 'Partido/movimento histórico',
    pragmatismTitle: 'Índice de Pragmatismo & Realpolitik (Π)',
    tradeOffElasticity: 'Elasticidade em dilemas',
    gradualism: 'Gradualismo',
    intensityCalibration: 'Calibração de intensidade',
    vetoRestraint: 'Parcimônia em vetos',
    mfqTitle: 'Fundamentos Morais (MFQ-2)',
    dualTitle: 'Perfil Dual-Process (Duckitt)',
    psychometricsHeading: 'Meta-Perfil Psicométrico & Moral (Polus v2.0)',
    selfPredHeading: 'Autopercepção Pré-Quiz & Espelho Simbólico vs. Operacional',
    declIdeoLabel: 'Ideologia declarada antes do quiz',
    compatRank: (r, total) => `de compatibilidade medida, posição #${r}/${total}`,
    measuredTop: 'Resultado medido',
    admiredFiguresHeading: 'Figuras declaradas antes do quiz vs. resultado',
    bestAlign: 'Maior sintonia',
    biggestGap: 'Maior divergência',
    symbolicMirrorHeading: 'Espelho Simbólico vs. Operacional',
    popHeading: 'Comparação com a População Real (Brasil & Mundo · WVS 7 / LAPOP / FGV IBRE)',
    thAxis: 'Eixo',
    thYou: 'Você',
    thBrazil: 'Média Brasil',
    thGlobal: 'Média Global',
    thPercentile: 'Percentil BR',
    thFinding: 'Achado empírico',
    answersHeading: (n) => `Apêndice Completo: Todas as ${n} Perguntas Respondidas`,
    neutralImpact: 'Neutro (0 pp)',
    agree: 'Concordar',
    disagree: 'Discordar',
    note: 'Obs.',
    archetypesHeading: 'Arquétipos Simbólicos & Religião (peso 0% nos eixos)',
    bibHeading: 'Bibliografia Científica & Fontes Primárias Auditadas',
    docTitleSuffix: 'Dossiê Completo Polus · 13 Eixos',
    axesCount: '13 Eixos',
    printBtn: 'Imprimir / Salvar PDF',
    coverKicker: 'Dossiê Ideológico Completo & Auditado',
    compatTitle: 'de Compatibilidade',
    generated: 'Gerado em',
    countryShort: 'País',
    personalityShort: 'Personalidade',
    answersWord: 'respostas',
    tocAxes: '13 Eixos & Fontes',
    tocMatches: 'Correspondências Auditadas',
    tocPsychometrics: 'Meta-Perfil Psicométrico',
    tocSelfPred: 'Autopercepção',
    tocPop: 'População',
    tocAnswers: 'Todas as Respostas',
    tocBib: 'Bibliografia',
    axesSecHeading: 'Os 13 Eixos Políticos, Análise & Fontes de Calibração',
    matchesSecHeading: 'Correspondências Principais — Auditoria Discurso × Prática Real'
  },
  en: {
    intlTag: 'en-US',
    bibMethodContext: 'Brazilian methodological protocol',
    bibAxisPrefix: 'Axis calibration',
    bibSymbolicContext: 'Symbolic vs. operational comparison',
    bibPopPrefix: 'Population benchmark',
    ideologyWord: 'Ideology',
    personalityWord: 'Personality',
    countryWord: 'Country/Regime',
    partyWord: 'Party',
    questionWord: 'Question',
    verifiedSources: 'Verified sources',
    divergences: 'Rhetoric vs. Practice divergences',
    rhetoric: 'rhetoric',
    practice: 'practice',
    coherence: 'Discourse–Practice Coherence',
    highestImpact: 'Highest-impact statements',
    priority: 'Priority ×1.75',
    veto: 'Deal-breaker Veto',
    ci95: '95% CI',
    strengths: 'Strengths / Arguments in favor',
    critiques: 'Critiques / Trade-offs',
    opDef: 'Operational definition',
    topIdeology: 'Ideology Match',
    topPersonality: 'Top Personality',
    topCountry: 'Top Country / System',
    topParty: 'Top Party / Movement',
    closestIdeologies: 'Closest Ideologies',
    distantIdeology: 'Most distant ideology',
    closestPersonalities: 'Closest Personalities',
    closestCountries: 'Closest Countries',
    historicalCountry: 'Historical state match',
    closestParties: 'Closest Parties (Real Practice)',
    historicalParty: 'Historical party/movement',
    pragmatismTitle: 'Pragmatism & Realpolitik Index (Π)',
    tradeOffElasticity: 'Trade-off elasticity',
    gradualism: 'Gradualism',
    intensityCalibration: 'Intensity calibration',
    vetoRestraint: 'Veto restraint',
    mfqTitle: 'Moral Foundations (MFQ-2)',
    dualTitle: 'Dual-Process Attitude Profile (Duckitt)',
    psychometricsHeading: 'Psychometric & Moral Meta-Profile (Polus v2.0)',
    selfPredHeading: 'Self-Perception & Symbolic Mirror',
    declIdeoLabel: 'Declared ideology before test',
    compatRank: (r, total) => `measured compatibility, rank #${r}/${total}`,
    measuredTop: 'Measured top',
    admiredFiguresHeading: 'Admired figures vs. measured vector',
    bestAlign: 'Strongest alignment',
    biggestGap: 'Biggest gap',
    symbolicMirrorHeading: 'Symbolic vs. Operational Mirror',
    popHeading: 'Population Benchmark (Brazil & Global)',
    thAxis: 'Axis',
    thYou: 'Your score',
    thBrazil: 'Brazil mean',
    thGlobal: 'Global mean',
    thPercentile: 'BR Percentile',
    thFinding: 'Finding',
    answersHeading: (n) => `Complete Appendix: All ${n} Answered Questions`,
    neutralImpact: 'Neutral (0 pp)',
    agree: 'Agree',
    disagree: 'Disagree',
    note: 'Note',
    archetypesHeading: 'Symbolic Archetypes & Religion (0% axis weight)',
    bibHeading: 'Primary Academic Sources & Audit Bibliography',
    docTitleSuffix: 'Complete Polus 13-Axis Dossier',
    axesCount: '13 Axes',
    printBtn: 'Print / Save PDF',
    coverKicker: 'Complete Audited Ideological Dossier',
    compatTitle: 'Compatibility',
    generated: 'Generated',
    countryShort: 'Country',
    personalityShort: 'Personality',
    answersWord: 'answers',
    tocAxes: '13 Axes & Sources',
    tocMatches: 'Audited Matches',
    tocPsychometrics: 'Psychometric Profile',
    tocSelfPred: 'Self-Perception',
    tocPop: 'Population Benchmark',
    tocAnswers: 'All Answered Questions',
    tocBib: 'Bibliography',
    axesSecHeading: 'The 13 Political Axes, Analysis & Calibration Sources',
    matchesSecHeading: 'Top Matches — Discourse vs. Practice Audit'
  },
  es: {
    intlTag: 'es-ES',
    bibMethodContext: 'Protocolo metodológico de referencia',
    bibAxisPrefix: 'Calibración del eje',
    bibSymbolicContext: 'Espejo simbólico vs. operativo',
    bibPopPrefix: 'Referencia poblacional',
    ideologyWord: 'Ideología',
    personalityWord: 'Personalidad',
    countryWord: 'País/Régimen',
    partyWord: 'Partido',
    questionWord: 'Pregunta',
    verifiedSources: 'Fuentes verificadas',
    divergences: 'Divergencias Discurso vs. Práctica',
    rhetoric: 'discurso',
    practice: 'práctica',
    coherence: 'Coherencia Discurso × Práctica Real',
    highestImpact: 'Afirmaciones de mayor impacto en este eje',
    priority: 'Prioridad ×1,75',
    veto: 'Veto innegociable',
    ci95: 'IC 95%',
    strengths: 'Argumentos a favor / énfasis',
    critiques: 'Críticas frecuentes / concesiones',
    opDef: 'Definición operativa',
    topIdeology: 'Ideología más compatible',
    topPersonality: 'Personalidad más compatible',
    topCountry: 'País / Sistema más compatible',
    topParty: 'Partido / Movimiento más compatible',
    closestIdeologies: 'Ideologías más cercanas',
    distantIdeology: 'Ideología más distante',
    closestPersonalities: 'Personalidades más cercanas',
    closestCountries: 'Países más cercanos',
    historicalCountry: 'Estado histórico más compatible',
    closestParties: 'Partidos más cercanos (Práctica Real)',
    historicalParty: 'Partido/movimiento histórico',
    pragmatismTitle: 'Índice de Pragmatismo y Realpolitik (Π)',
    tradeOffElasticity: 'Elasticidad en dilemas',
    gradualism: 'Gradualismo',
    intensityCalibration: 'Calibración de intensidad',
    vetoRestraint: 'Moderación en vetos',
    mfqTitle: 'Fundamentos Morales (MFQ-2)',
    dualTitle: 'Perfil Dual-Process (Duckitt)',
    psychometricsHeading: 'Metaperfil Psicométrico y Moral (Polus v2.0)',
    selfPredHeading: 'Autopercepción Previa y Espejo Simbólico',
    declIdeoLabel: 'Ideología declarada antes del test',
    compatRank: (r, total) => `de compatibilidad medida, puesto #${r}/${total}`,
    measuredTop: 'Resultado medido',
    admiredFiguresHeading: 'Figuras declaradas vs. vector medido',
    bestAlign: 'Mayor sintonía',
    biggestGap: 'Mayor divergencia',
    symbolicMirrorHeading: 'Espejo Simbólico vs. Operativo',
    popHeading: 'Comparación con la Población Real (Brasil y Global)',
    thAxis: 'Eje',
    thYou: 'Tu puntuación',
    thBrazil: 'Media Brasil',
    thGlobal: 'Media Global',
    thPercentile: 'Percentil BR',
    thFinding: 'Hallazgo empírico',
    answersHeading: (n) => `Apéndice Completo: Todas las ${n} Preguntas Respondidas`,
    neutralImpact: 'Neutro (0 pp)',
    agree: 'A favor',
    disagree: 'En contra',
    note: 'Nota',
    archetypesHeading: 'Arquetipos Simbólicos y Religión (0% peso en ejes)',
    bibHeading: 'Bibliografía Científica y Fuentes Primarias Auditadas',
    docTitleSuffix: 'Dosier Completo Polus · 13 Ejes',
    axesCount: '13 Ejes',
    printBtn: 'Imprimir / Guardar PDF',
    coverKicker: 'Dosier Ideológico Completo y Auditado',
    compatTitle: 'de Compatibilidad',
    generated: 'Generado',
    countryShort: 'País',
    personalityShort: 'Personalidad',
    answersWord: 'respuestas',
    tocAxes: '13 Ejes y Fuentes',
    tocMatches: 'Coincidencias Auditadas',
    tocPsychometrics: 'Perfil Psicométrico',
    tocSelfPred: 'Autopercepción',
    tocPop: 'Población',
    tocAnswers: 'Todas las Respuestas',
    tocBib: 'Bibliografía',
    axesSecHeading: 'Los 13 Ejes Políticos, Análisis y Fuentes',
    matchesSecHeading: 'Principales Coincidencias — Auditoría Discurso × Práctica'
  },
  de: {
    intlTag: 'de-DE',
    bibMethodContext: 'Methodisches Referenzprotokoll',
    bibAxisPrefix: 'Achsenkalibrierung',
    bibSymbolicContext: 'Symbolischer vs. operativer Spiegel',
    bibPopPrefix: 'Bevölkerungsvergleich',
    ideologyWord: 'Ideologie',
    personalityWord: 'Persönlichkeit',
    countryWord: 'Land/Regime',
    partyWord: 'Partei',
    questionWord: 'Frage',
    verifiedSources: 'Belegte Quellen',
    divergences: 'Unterschiede Rhetorik vs. Praxis',
    rhetoric: 'Rhetorik',
    practice: 'Praxis',
    coherence: 'Kohärenz Rhetorik × Reale Praxis',
    highestImpact: 'Aussagen mit größtem Einfluss auf diese Achse',
    priority: 'Priorität ×1,75',
    veto: 'Veto (Ausschlusskriterium)',
    ci95: '95%-KI',
    strengths: 'Argumente / Schwerpunkt',
    critiques: 'Häufige Kritik / Zielkonflikte',
    opDef: 'Operationale Definition',
    topIdeology: 'Passendste Ideologie',
    topPersonality: 'Passendste Persönlichkeit',
    topCountry: 'Passendstes Land / System',
    topParty: 'Passendste Partei / Bewegung',
    closestIdeologies: 'Nächstgelegene Ideologien',
    distantIdeology: 'Entfernteste Ideologie',
    closestPersonalities: 'Nächstgelegene Persönlichkeiten',
    closestCountries: 'Nächstgelegene Länder',
    historicalCountry: 'Passendstes historisches System',
    closestParties: 'Nächstgelegene Parteien (Reale Praxis)',
    historicalParty: 'Historische Partei/Bewegung',
    pragmatismTitle: 'Pragmatismus- & Realpolitik-Index (Π)',
    tradeOffElasticity: 'Elastizität bei Zielkonflikten',
    gradualism: 'Gradualismus',
    intensityCalibration: 'Intensitätskalibrierung',
    vetoRestraint: 'Veto-Zurückhaltung',
    mfqTitle: 'Moralische Fundamente (MFQ-2)',
    dualTitle: 'Dual-Process-Profil (Duckitt)',
    psychometricsHeading: 'Psychometrisches & Moralisches Metaprofil (Polus v2.0)',
    selfPredHeading: 'Selbsteinschätzung & Symbolischer Spiegel',
    declIdeoLabel: 'Vorab gewählte Ideologie',
    compatRank: (r, total) => `gemessene Übereinstimmung, Rang #${r}/${total}`,
    measuredTop: 'Gemessenes Top-Ergebnis',
    admiredFiguresHeading: 'Vorab genannte Vorbilder vs. Messvektor',
    bestAlign: 'Stärkste Übereinstimmung',
    biggestGap: 'Größte Abweichung',
    symbolicMirrorHeading: 'Symbolischer vs. Operativer Spiegel',
    popHeading: 'Bevölkerungsvergleich (Brasilien & Global)',
    thAxis: 'Achse',
    thYou: 'Ihr Wert',
    thBrazil: 'Mittel Brasilien',
    thGlobal: 'Mittel Global',
    thPercentile: 'BR-Perzentil',
    thFinding: 'Empirischer Befund',
    answersHeading: (n) => `Vollständiger Anhang: Alle ${n} beantworteten Fragen`,
    neutralImpact: 'Neutral (0 Pkt.)',
    agree: 'Zustimmung',
    disagree: 'Ablehnung',
    note: 'Hinweis',
    archetypesHeading: 'Symbolische Archetypen & Religion (0 % Achsengewicht)',
    bibHeading: 'Wissenschaftliche Quellen & Geprüfte Bibliografie',
    docTitleSuffix: 'Vollständiges Polus-13-Achsen-Dossier',
    axesCount: '13 Achsen',
    printBtn: 'Drucken / Als PDF speichern',
    coverKicker: 'Vollständiges Geprüftes Ideologie-Dossier',
    compatTitle: 'Übereinstimmung',
    generated: 'Erstellt am',
    countryShort: 'Land',
    personalityShort: 'Persönlichkeit',
    answersWord: 'Antworten',
    tocAxes: '13 Achsen & Quellen',
    tocMatches: 'Geprüfte Treffer',
    tocPsychometrics: 'Psychometrie',
    tocSelfPred: 'Selbstbild',
    tocPop: 'Bevölkerung',
    tocAnswers: 'Alle Antworten',
    tocBib: 'Bibliografie',
    axesSecHeading: 'Die 13 Politischen Achsen, Analyse & Quellen',
    matchesSecHeading: 'Top-Treffer — Prüfung Rhetorik × Reale Praxis'
  },
  it: {
    intlTag: 'it-IT',
    bibMethodContext: 'Protocollo metodologico di riferimento',
    bibAxisPrefix: 'Calibrazione dell’asse',
    bibSymbolicContext: 'Specchio simbolico vs. operativo',
    bibPopPrefix: 'Confronto con la popolazione',
    ideologyWord: 'Ideologia',
    personalityWord: 'Personalità',
    countryWord: 'Paese/Regime',
    partyWord: 'Partito',
    questionWord: 'Domanda',
    verifiedSources: 'Fonti verificate',
    divergences: 'Divergenze Discorso vs. Pratica',
    rhetoric: 'retorica',
    practice: 'pratica',
    coherence: 'Coerenza Discorso × Pratica Reale',
    highestImpact: 'Affermazioni di maggiore impatto su questo asse',
    priority: 'Priorità ×1,75',
    veto: 'Veto irrinunciabile',
    ci95: 'IC 95%',
    strengths: 'Punti di forza / argomenti',
    critiques: 'Critiche frequenti / compromessi',
    opDef: 'Definizione operativa',
    topIdeology: 'Ideologia più compatibile',
    topPersonality: 'Personalità più compatibile',
    topCountry: 'Paese / Sistema più compatibile',
    topParty: 'Partito / Movimento più compatibile',
    closestIdeologies: 'Ideologie più vicine',
    distantIdeology: 'Ideologia più distante',
    closestPersonalities: 'Personalità più vicine',
    closestCountries: 'Paesi più vicini',
    historicalCountry: 'Stato storico più compatibile',
    closestParties: 'Partiti più vicini (Pratica Reale)',
    historicalParty: 'Partito/movimento storico',
    pragmatismTitle: 'Indice di Pragmatismo e Realpolitik (Π)',
    tradeOffElasticity: 'Elasticità nei dilemmi',
    gradualism: 'Gradualismo',
    intensityCalibration: 'Calibrazione dell’intensità',
    vetoRestraint: 'Moderazione nei veti',
    mfqTitle: 'Fondamenti Morali (MFQ-2)',
    dualTitle: 'Profilo Dual-Process (Duckitt)',
    psychometricsHeading: 'Meta-Profilo Psicometrico e Morale (Polus v2.0)',
    selfPredHeading: 'Autopercezione e Specchio Simbolico',
    declIdeoLabel: 'Ideologia dichiarata prima del test',
    compatRank: (r, total) => `di compatibilità misurata, pos. #${r}/${total}`,
    measuredTop: 'Risultato misurato',
    admiredFiguresHeading: 'Figure dichiarate vs. vettore misurato',
    bestAlign: 'Maggiore sintonia',
    biggestGap: 'Maggiore divergenza',
    symbolicMirrorHeading: 'Specchio Simbolico vs. Operativo',
    popHeading: 'Confronto con la Popolazione Reale (Brasile e Globale)',
    thAxis: 'Asse',
    thYou: 'Tu',
    thBrazil: 'Media Brasile',
    thGlobal: 'Media Globale',
    thPercentile: 'Percentile BR',
    thFinding: 'Riscontro empirico',
    answersHeading: (n) => `Appendice Completa: Tutte le ${n} Domande`,
    neutralImpact: 'Neutro (0 pt)',
    agree: 'D’accordo',
    disagree: 'In disaccordo',
    note: 'Nota',
    archetypesHeading: 'Archetipi Simbolici e Religione (peso 0% sugli assi)',
    bibHeading: 'Bibliografia Scientifica e Fonti Primarie Verificate',
    docTitleSuffix: 'Dossier Completo Polus · 13 Assi',
    axesCount: '13 Assi',
    printBtn: 'Stampa / Salva PDF',
    coverKicker: 'Dossier Ideologico Completo e Verificato',
    compatTitle: 'di Compatibilità',
    generated: 'Generato il',
    countryShort: 'Paese',
    personalityShort: 'Personalità',
    answersWord: 'risposte',
    tocAxes: '13 Assi e Fonti',
    tocMatches: 'Corrispondenze Verificate',
    tocPsychometrics: 'Profilo Psicometrico',
    tocSelfPred: 'Autopercezione',
    tocPop: 'Popolazione',
    tocAnswers: 'Tutte le Risposte',
    tocBib: 'Bibliografia',
    axesSecHeading: 'I 13 Assi Politici, Analisi e Fonti',
    matchesSecHeading: 'Principali Corrispondenze — Audit Discorso × Pratica'
  },
  ru: {
    intlTag: 'ru-RU',
    bibMethodContext: 'Базовый методологический протокол',
    bibAxisPrefix: 'Калибровка оси',
    bibSymbolicContext: 'Символическое vs. операциональное зеркало',
    bibPopPrefix: 'Сравнение с населением',
    ideologyWord: 'Идеология',
    personalityWord: 'Деятель',
    countryWord: 'Страна/Режим',
    partyWord: 'Партия',
    questionWord: 'Вопрос',
    verifiedSources: 'Проверенные источники',
    divergences: 'Расхождения риторики и практики',
    rhetoric: 'риторика',
    practice: 'практика',
    coherence: 'Согласованность риторики и реальной практики',
    highestImpact: 'Утверждения с наибольшим вкладом по этой оси',
    priority: 'Приоритет ×1,75',
    veto: 'Принципиальное вето',
    ci95: '95% ДИ',
    strengths: 'Аргументы за / акценты',
    critiques: 'Частая критика / компромиссы',
    opDef: 'Операциональное определение',
    topIdeology: 'Наиболее близкая идеология',
    topPersonality: 'Наиболее близкий деятель',
    topCountry: 'Наиболее близкая страна / система',
    topParty: 'Наиболее близкая партия / движение',
    closestIdeologies: 'Ближайшие идеологии',
    distantIdeology: 'Самая далёкая идеология',
    closestPersonalities: 'Ближайшие деятели',
    closestCountries: 'Ближайшие страны',
    historicalCountry: 'Ближайшее историческое государство',
    closestParties: 'Ближайшие партии (реальная практика)',
    historicalParty: 'Историческая партия/движение',
    pragmatismTitle: 'Индекс прагматизма и Realpolitik (Π)',
    tradeOffElasticity: 'Гибкость в дилеммах',
    gradualism: 'Градуализм',
    intensityCalibration: 'Тонкость оценок',
    vetoRestraint: 'Умеренность в вето',
    mfqTitle: 'Моральные основания (MFQ-2)',
    dualTitle: 'Двухпроцессный профиль (Duckitt)',
    psychometricsHeading: 'Психометрический и моральный мета-профиль (Polus v2.0)',
    selfPredHeading: 'Самооценка до теста и символическое зеркало',
    declIdeoLabel: 'Идеология, указанная до теста',
    compatRank: (r, total) => `совместимости, место #${r}/${total}`,
    measuredTop: 'Измеренный лидер',
    admiredFiguresHeading: 'Указанные деятели vs. измеренный вектор',
    bestAlign: 'Максимальное совпадение',
    biggestGap: 'Наибольшее расхождение',
    symbolicMirrorHeading: 'Символическое vs. операциональное зеркало',
    popHeading: 'Сравнение с реальным населением (Бразилия и мир)',
    thAxis: 'Ось',
    thYou: 'Вы',
    thBrazil: 'Среднее Бразилия',
    thGlobal: 'Среднее мир',
    thPercentile: 'Перцентиль BR',
    thFinding: 'Эмпирический факт',
    answersHeading: (n) => `Полное приложение: все ${n} вопросов с ответами`,
    neutralImpact: 'Нейтрально (0 п.)',
    agree: 'Согласие',
    disagree: 'Несогласие',
    note: 'Прим.',
    archetypesHeading: 'Символические архетипы и религия (вес 0%)',
    bibHeading: 'Научная библиография и первоисточники',
    docTitleSuffix: 'Полное досье Polus · 13 осей',
    axesCount: '13 осей',
    printBtn: 'Печать / Сохранить PDF',
    coverKicker: 'Полное верифицированное идеологическое досье',
    compatTitle: 'совместимости',
    generated: 'Создано',
    countryShort: 'Страна',
    personalityShort: 'Деятель',
    answersWord: 'ответов',
    tocAxes: '13 осей и источники',
    tocMatches: 'Аудит совпадений',
    tocPsychometrics: 'Психометрия',
    tocSelfPred: 'Самооценка',
    tocPop: 'Население',
    tocAnswers: 'Все ответы',
    tocBib: 'Библиография',
    axesSecHeading: '13 политических осей, анализ и источники калибровки',
    matchesSecHeading: 'Главные совпадения — аудит риторики и практики'
  },
  fr: {
    intlTag: 'fr-FR',
    bibMethodContext: 'Protocole méthodologique de référence',
    bibAxisPrefix: 'Calibration de l’axe',
    bibSymbolicContext: 'Miroir symbolique vs. opérationnel',
    bibPopPrefix: 'Référence démographique',
    ideologyWord: 'Idéologie',
    personalityWord: 'Personnalité',
    countryWord: 'Pays/Régime',
    partyWord: 'Parti',
    questionWord: 'Question',
    verifiedSources: 'Sources vérifiées',
    divergences: 'Divergences Discours vs. Pratique',
    rhetoric: 'discours',
    practice: 'pratique',
    coherence: 'Cohérence Discours × Pratique Réelle',
    highestImpact: 'Affirmations au plus fort impact sur cet axe',
    priority: 'Priorité ×1,75',
    veto: 'Veto rédhibitoire',
    ci95: 'IC 95 %',
    strengths: 'Arguments favorables / points forts',
    critiques: 'Critiques fréquentes / arbitrages',
    opDef: 'Définition opérationnelle',
    topIdeology: 'Idéologie la plus proche',
    topPersonality: 'Personnalité la plus proche',
    topCountry: 'Pays / Système le plus proche',
    topParty: 'Parti / Mouvement le plus proche',
    closestIdeologies: 'Idéologies les plus proches',
    distantIdeology: 'Idéologie la plus éloignée',
    closestPersonalities: 'Personnalités les plus proches',
    closestCountries: 'Pays les plus proches',
    historicalCountry: 'État historique le plus proche',
    closestParties: 'Partis les plus proches (Pratique Réelle)',
    historicalParty: 'Parti/mouvement historique',
    pragmatismTitle: 'Indice de Pragmatisme & Realpolitik (Π)',
    tradeOffElasticity: 'Élasticité face aux dilemmes',
    gradualism: 'Gradualisme',
    intensityCalibration: 'Calibration de l’intensité',
    vetoRestraint: 'Retenue sur les vetos',
    mfqTitle: 'Fondements Moraux (MFQ-2)',
    dualTitle: 'Profil Dual-Process (Duckitt)',
    psychometricsHeading: 'Méta-Profil Psychométrique & Moral (Polus v2.0)',
    selfPredHeading: 'Autoperception & Miroir Symbolique',
    declIdeoLabel: 'Idéologie déclarée avant le test',
    compatRank: (r, total) => `de compatibilité mesurée, rang #${r}/${total}`,
    measuredTop: 'Résultat mesuré',
    admiredFiguresHeading: 'Figures déclarées vs. vecteur mesuré',
    bestAlign: 'Meilleur accord',
    biggestGap: 'Plus grand écart',
    symbolicMirrorHeading: 'Miroir Symbolique vs. Opérationnel',
    popHeading: 'Comparaison à la Population Réelle (Brésil & Monde)',
    thAxis: 'Axe',
    thYou: 'Votre score',
    thBrazil: 'Moy. Brésil',
    thGlobal: 'Moy. Monde',
    thPercentile: 'Centile BR',
    thFinding: 'Constat empirique',
    answersHeading: (n) => `Annexe Complète : L’ensemble des ${n} Réponses`,
    neutralImpact: 'Neutre (0 pp)',
    agree: 'Pour',
    disagree: 'Contre',
    note: 'Note',
    archetypesHeading: 'Archétypes Symboliques & Religion (poids 0 %)',
    bibHeading: 'Sources Académiques Primaires & Bibliographie',
    docTitleSuffix: 'Dossier Complet Polus · 13 Axes',
    axesCount: '13 Axes',
    printBtn: 'Imprimer / Enregistrer PDF',
    coverKicker: 'Dossier Idéologique Complet & Audité',
    compatTitle: 'de Compatibilité',
    generated: 'Généré le',
    countryShort: 'Pays',
    personalityShort: 'Personnalité',
    answersWord: 'réponses',
    tocAxes: '13 Axes & Sources',
    tocMatches: 'Correspondances Auditées',
    tocPsychometrics: 'Profil Psychométrique',
    tocSelfPred: 'Autoperception',
    tocPop: 'Population',
    tocAnswers: 'Toutes les Réponses',
    tocBib: 'Bibliographie',
    axesSecHeading: 'Les 13 Axes Politiques, Analyse & Sources',
    matchesSecHeading: 'Meilleures Correspondances — Audit Discours × Pratique'
  }
};

function renderEvidenceLinksHtml(evidence: readonly EvidenceSource[] | undefined, c: DossierCopy): string {
  if (!evidence || evidence.length === 0) return '';
  const items = evidence
    .map((src) => {
      const href = safeHttpUrl(src.url);
      const label = `${escapeHtml(src.institution)} — ${escapeHtml(src.title)}${src.year ? ` (${escapeHtml(src.year)})` : ''}`;
      return href
        ? `<li><a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${label}</a></li>`
        : `<li>${label}</li>`;
    })
    .join('');
  return `<div class="ev-box"><strong>${c.verifiedSources}:</strong><ul>${items}</ul></div>`;
}

function renderAuditBlockHtml(
  audit: {
    audited: boolean;
    coherenceScore: number;
    practiceSummary: string;
    divergentAxes: Array<{
      axisLabel: string;
      leftPole: string;
      rightPole: string;
      rhetoricLeftPercent: number;
      practiceLeftPercent: number;
      delta: number;
    }>;
    evidence: EvidenceSource[];
  } | undefined,
  c: DossierCopy
): string {
  if (!audit) return '';
  const divs =
    audit.divergentAxes && audit.divergentAxes.length > 0
      ? `<p class="muted"><strong>${c.divergences}:</strong> ${audit.divergentAxes
          .map(
            (d) =>
              `${escapeHtml(d.axisLabel)} (${escapeHtml(d.leftPole)}/${escapeHtml(d.rightPole)}: ${c.rhetoric} ${Math.round(d.rhetoricLeftPercent)}% vs. ${c.practice} ${Math.round(d.practiceLeftPercent)}%)`
          )
          .join(' · ')}</p>`
      : '';
  return `<div class="audit">
    <p class="audit-score">${c.coherence}: <strong>${Math.round(audit.coherenceScore)}%</strong></p>
    <p>${escapeHtml(audit.practiceSummary)}</p>
    ${divs}
    ${renderEvidenceLinksHtml(audit.evidence, c)}
  </div>`;
}

export function renderCompleteDossierHtml(data: CompleteDossierData): string {
  const c = DOSSIER_COPY[resolveLang7(data.metadata.lang)];
  const dateLabel = new Date(data.metadata.generatedAtIso).toLocaleDateString(c.intlTag, {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });
  const top = data.matches.topIdeology;

  const axisRowsHtml = data.axes
    .map((ax) => {
      const analysis = ax.analysis;
      const impactsHtml =
        analysis && analysis.impacts.length > 0
          ? `<div class="impacts"><strong>${c.highestImpact}:</strong><ul>${analysis.impacts
              .map(
                (imp) =>
                  `<li><span>${imp.impact > 0 ? `+${imp.impact}` : imp.impact} pp</span> ${escapeHtml(imp.question)}</li>`
              )
              .join('')}</ul></div>`
          : '';
      const sourcesHtml =
        ax.countrySources.length > 0
          ? `<ul class="src-inline">${ax.countrySources
              .map((src) => {
                const href = safeHttpUrl(src.url);
                const text = `${escapeHtml(src.institution)} — ${escapeHtml(src.dataset)}`;
                return `<li>${href ? `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${text}</a>` : text}${src.conversionRule ? ` <span class="muted">(${escapeHtml(src.conversionRule)})</span>` : ''}</li>`;
              })
              .join('')}</ul>`
          : '';

      const flags = [
        ax.isPriority ? `<span class="ans-choice">${c.priority}</span>` : '',
        ax.isVeto ? `<span class="ans-choice">${c.veto}</span>` : '',
        typeof ax.ciLow === 'number' && typeof ax.ciHigh === 'number'
          ? `<span class="mono muted">${c.ci95}: ${Math.round(ax.ciLow)}%–${Math.round(ax.ciHigh)}%</span>`
          : ''
      ]
        .filter(Boolean)
        .join(' ');

      return `<article class="card axis-card">
        <div class="card-head">
          <div>
            <span class="kicker">${escapeHtml(ax.leftPole)} ↔ ${escapeHtml(ax.rightPole)}</span>
            <h3>${escapeHtml(ax.label)} — ${Math.round(Math.max(ax.leftPercent, ax.rightPercent))}% ${escapeHtml(ax.dominantPole)} (${escapeHtml(ax.intensity)})</h3>
            ${flags ? `<div class="ans-top">${flags}</div>` : ''}
          </div>
          <div class="mono">${Math.round(ax.leftPercent)}% / ${Math.round(ax.rightPercent)}%</div>
        </div>
        <div class="bar-wrap" aria-hidden="true">
          <div class="bar-fill" style="width:${Math.max(0, Math.min(100, ax.leftPercent))}%"></div>
        </div>
        ${analysis?.text ? `<p>${escapeHtml(analysis.text)}</p>` : ''}
        ${(analysis?.pros || analysis?.cons) ? `<div class="pros-cons">${analysis?.pros ? `<p><strong>${c.strengths}:</strong> ${escapeHtml(analysis.pros)}</p>` : ''}${analysis?.cons ? `<p><strong>${c.critiques}:</strong> ${escapeHtml(analysis.cons)}</p>` : ''}</div>` : ''}
        ${ax.operationalDefinition ? `<p class="muted"><strong>${c.opDef}:</strong> ${escapeHtml(ax.operationalDefinition)}</p>` : ''}
        ${impactsHtml}
        ${sourcesHtml}
      </article>`;
    })
    .join('');

  const matchCardsHtml = [
    `<article class="card">
      <div class="card-head"><div><span class="kicker">${c.topIdeology} · ${escapeHtml(top.category)}</span><h3>${escapeHtml(top.name)}</h3></div><div class="score-big">${Math.round(top.compatibility)}%</div></div>
      <p>${escapeHtml(top.longDescription || top.description)}</p>
      ${renderAuditBlockHtml(top.practiceAudit, c)}
    </article>`,
    `<article class="card">
      <div class="card-head"><div><span class="kicker">${c.topPersonality} · ${escapeHtml(data.matches.topPersonality.role)} (${escapeHtml(data.matches.topPersonality.lifespan)})</span><h3>${escapeHtml(data.matches.topPersonality.name)}</h3></div><div class="score-big">${Math.round(data.matches.topPersonality.compatibility)}%</div></div>
      <p>${escapeHtml(data.matches.topPersonality.description)}</p>
      ${renderAuditBlockHtml(data.matches.topPersonality.practiceAudit, c)}
    </article>`,
    `<article class="card">
      <div class="card-head"><div><span class="kicker">${c.topCountry} · ${escapeHtml(data.matches.topCountry.period)}</span><h3>${escapeHtml(data.matches.topCountry.name)}</h3></div><div class="score-big">${Math.round(data.matches.topCountry.compatibility)}%</div></div>
      <p>${escapeHtml(data.matches.topCountry.description)}</p>
      ${renderAuditBlockHtml(data.matches.topCountry.practiceAudit, c)}
    </article>`,
    data.matches.topParty
      ? `<article class="card">
          <div class="card-head"><div><span class="kicker">${c.topParty} · ${escapeHtml(data.matches.topParty.countryName)} (${escapeHtml(data.matches.topParty.period)})</span><h3>${escapeHtml(data.matches.topParty.name)}</h3></div><div class="score-big">${Math.round(data.matches.topParty.compatibility)}%</div></div>
          <p>${escapeHtml(data.matches.topParty.description)}</p>
          ${renderAuditBlockHtml(data.matches.topParty.practiceAudit, c)}
        </article>`
      : ''
  ].join('');

  const topIdeologiesTable = `<div class="grid-2">
    <div class="card">
      <h3>${c.closestIdeologies}</h3>
      <ol class="rank-list">${data.matches.topIdeologies
        .map((m) => `<li><span>${escapeHtml(m.name)} <small class="muted">(${escapeHtml(m.category)})</small></span><strong>${Math.round(m.compatibility)}%</strong></li>`)
        .join('')}</ol>
      <p class="muted"><strong>${c.distantIdeology}:</strong> ${escapeHtml(data.matches.distantIdeology.name)} (${Math.round(data.matches.distantIdeology.compatibility)}%)</p>
    </div>
    <div class="card">
      <h3>${c.closestPersonalities}</h3>
      <ol class="rank-list">${data.matches.topPersonalities
        .map((m) => `<li><span>${escapeHtml(m.name)} <small class="muted">· ${escapeHtml(m.role)}</small></span><strong>${Math.round(m.compatibility)}%</strong></li>`)
        .join('')}</ol>
    </div>
    <div class="card">
      <h3>${c.closestCountries}</h3>
      <ol class="rank-list">${data.matches.topCountries
        .map((m) => `<li><span>${escapeHtml(m.name)} <small class="muted">· ${escapeHtml(m.period)}</small></span><strong>${Math.round(m.compatibility)}%</strong></li>`)
        .join('')}</ol>
      ${data.matches.historicalCountry ? `<p class="muted"><strong>${c.historicalCountry}:</strong> ${escapeHtml(data.matches.historicalCountry.name)} (${Math.round(data.matches.historicalCountry.compatibility)}%)</p>` : ''}
    </div>
    ${
      data.matches.topParties.length > 0
        ? `<div class="card">
            <h3>${c.closestParties}</h3>
            <ol class="rank-list">${data.matches.topParties
              .map((m) => `<li><span>${escapeHtml(m.name)} <small class="muted">· ${escapeHtml(m.countryName)}</small></span><strong>${Math.round(m.compatibility)}%</strong></li>`)
              .join('')}</ol>
            ${data.matches.historicalParty ? `<p class="muted"><strong>${c.historicalParty}:</strong> ${escapeHtml(data.matches.historicalParty.name)} (${Math.round(data.matches.historicalParty.compatibility)}%)</p>` : ''}
          </div>`
        : ''
    }
  </div>`;

  let psychometricsHtml = '';
  if (data.psychometrics) {
    const { pragmatism, moralFoundations, dualProcess } = data.psychometrics;
    const pragBlock = pragmatism
      ? `<div class="card">
          <h3>${c.pragmatismTitle}: <strong>${Math.round(pragmatism.score)}/100</strong> (${escapeHtml(pragmatism.label)})</h3>
          ${pragmatism.summary ? `<p>${escapeHtml(pragmatism.summary)}</p>` : ''}
          <p class="muted">${c.tradeOffElasticity}: ${Math.round(pragmatism.components.tradeOffElasticity)} · ${c.gradualism}: ${Math.round(pragmatism.components.gradualism)} · ${c.intensityCalibration}: ${Math.round(pragmatism.components.intensityCalibration)} · ${c.vetoRestraint}: ${Math.round(pragmatism.components.vetoRestraint)}</p>
        </div>`
      : '';
    const mfqBlock =
      moralFoundations && moralFoundations.foundations.length > 0
        ? `<div class="card">
            <h3>${c.mfqTitle}</h3>
            <p class="muted">${moralFoundations.foundations.map((f) => `${escapeHtml(f.label)}: ${Math.round(f.score)}%`).join(' · ')}</p>
            <p class="muted">${escapeHtml(moralFoundations.citation)}</p>
          </div>`
        : '';
    const dualBlock = dualProcess
      ? `<div class="card">
          <h3>${c.dualTitle}</h3>
          <p>RWA: <strong>${Math.round(dualProcess.rwaScore)}%</strong> · SDO: <strong>${Math.round(dualProcess.sdoScore)}%</strong></p>
          ${dualProcess.summary ? `<p class="muted">${escapeHtml(dualProcess.summary)} (${escapeHtml(dualProcess.citation)})</p>` : ''}
        </div>`
      : '';
    if (pragBlock || mfqBlock || dualBlock) {
      psychometricsHtml = `<section id="sec-psicometria" class="sec">
        <h2>${c.psychometricsHeading}</h2>
        ${pragBlock}${mfqBlock}${dualBlock}
      </section>`;
    }
  }

  let selfPredHtml = '';
  if (data.selfPerception.declared.hasPrediction || data.selfPerception.symbolicOperational) {
    const decl = data.selfPerception.declared;
    const sym = data.selfPerception.symbolicOperational;
    selfPredHtml = `<section id="sec-autopercepcao" class="sec">
      <h2>${c.selfPredHeading}</h2>
      ${decl.ideologyComparison ? `<div class="card"><p><strong>${c.declIdeoLabel}:</strong> ${escapeHtml(decl.ideologyComparison.declaredName)} (${Math.round(decl.ideologyComparison.compatibility)}% ${c.compatRank(decl.ideologyComparison.rank, decl.ideologyComparison.totalIdeologies)}). <strong>${c.measuredTop}:</strong> ${escapeHtml(decl.ideologyComparison.actualTopIdeology.name)} (${Math.round(decl.ideologyComparison.actualTopIdeology.compatibility)}%).</p></div>` : ''}
      ${decl.personalityComparisons.length > 0 ? `<div class="card"><h3>${c.admiredFiguresHeading}</h3><ul class="src-inline">${decl.personalityComparisons.map((p) => `<li><strong>${escapeHtml(p.name)}</strong> (${escapeHtml(p.role)}): <strong>${Math.round(p.compatibility)}%</strong> · ${c.bestAlign}: ${escapeHtml(p.bestAxis.axisLabel)} · ${c.biggestGap}: ${escapeHtml(p.sharpestClash.axisLabel)} (${Math.round(p.sharpestClash.gap)} pp)</li>`).join('')}</ul></div>` : ''}
      ${sym ? `<div class="card"><h3>${c.symbolicMirrorHeading} (${Math.round(sym.alignmentScore)}%)</h3><p>${escapeHtml(sym.summary)}</p><p class="muted">${escapeHtml(sym.scientificReference.citation)} — ${escapeHtml(sym.scientificReference.note)}</p></div>` : ''}
    </section>`;
  }

  let popHtml = '';
  if (data.populationComparison) {
    const pop = data.populationComparison;
    popHtml = `<section id="sec-populacao" class="sec">
      <h2>${c.popHeading}</h2>
      <p class="lead">${escapeHtml(pop.quadrantLabel)} — ${escapeHtml(pop.quadrantSummary)}</p>
      <div class="table-wrap">
        <table>
          <thead><tr><th>${c.thAxis}</th><th>${c.thYou}</th><th>${c.thBrazil}</th><th>${c.thGlobal}</th><th>${c.thPercentile}</th><th>${c.thFinding}</th></tr></thead>
          <tbody>${pop.axes
            .map(
              (a) =>
                `<tr><td><strong>${escapeHtml(a.axisLabel)}</strong><br><small>${escapeHtml(a.leftPole)} / ${escapeHtml(a.rightPole)}</small></td><td class="mono">${Math.round(a.userLeftPercent)}%</td><td class="mono">${Math.round(a.brazilMeanLeftPercent)}%</td><td class="mono">${Math.round(a.globalMeanLeftPercent)}%</td><td class="mono">P${Math.round(a.brazilPercentile)}</td><td>${escapeHtml(a.surveyFinding)}</td></tr>`
            )
            .join('')}</tbody>
        </table>
      </div>
    </section>`;
  }

  let answersHtml = '';
  if (data.answerReview) {
    const rev = data.answerReview;
    const grouped = groupReviewedAnswersByAxis(rev.items, data.axes);
    answersHtml = `<section id="sec-respostas" class="sec page-break">
      <h2>${c.answersHeading(rev.totalAnswered)}</h2>
      <p class="lead">${escapeHtml(rev.variantLabel)} · STRONGLY_AGREE: ${rev.counts.STRONGLY_AGREE} · AGREE: ${rev.counts.AGREE} · NEUTRAL: ${rev.counts.NEUTRAL} · DISAGREE: ${rev.counts.DISAGREE} · STRONGLY_DISAGREE: ${rev.counts.STRONGLY_DISAGREE}</p>
      ${grouped
        .map(
          (grp) => `<div class="axis-group">
            <h3>${escapeHtml(grp.label)} (${grp.items.length})</h3>
            <ol class="ans-list">${grp.items
              .map((item) => {
                const impactDesc =
                  item.pushedSide === 'neutral' || !item.pushedPole
                    ? c.neutralImpact
                    : `+${item.absImpactPercent.toFixed(1)} pp → ${escapeHtml(item.pushedPole)}`;
                return `<li>
                  <div class="ans-top">
                    <span class="mono">#${String(item.index).padStart(2, '0')} · ${escapeHtml(item.questionId)}</span>
                    <span class="ans-choice">${escapeHtml(item.answerLabel)}</span>
                    <span class="mono muted">${impactDesc}</span>
                  </div>
                  <p class="ans-q">${escapeHtml(item.text)}</p>
                  ${item.help ? `<p class="muted ans-help">${item.help.agree ? `<strong>${c.agree}:</strong> ${escapeHtml(item.help.agree)} ` : ''}${item.help.disagree ? `<strong>${c.disagree}:</strong> ${escapeHtml(item.help.disagree)} ` : ''}${item.help.note ? `<strong>${c.note}:</strong> ${escapeHtml(item.help.note)}` : ''}</p>` : ''}
                </li>`;
              })
              .join('')}</ol>
          </div>`
        )
        .join('')}
      ${
        rev.archetypes.length > 0
          ? `<div class="card"><h3>${c.archetypesHeading}</h3><ul class="src-inline">${rev.archetypes
              .map((a) => `<li><strong>${escapeHtml(a.label)}:</strong> ${escapeHtml(a.chosenText)} <span class="muted">(${escapeHtml(a.weightNote)})</span></li>`)
              .join('')}</ul></div>`
          : ''
      }
    </section>`;
  }

  const bibHtml = `<section id="sec-fontes" class="sec page-break">
    <h2>${c.bibHeading}</h2>
    <p class="lead">${escapeHtml(data.metadata.framework)} · ${escapeHtml(data.metadata.archetypePolicy.scientificBasis)}</p>
    <ol class="bib-list">${data.bibliography
      .map((b) => {
        const href = safeHttpUrl(b.url);
        return `<li><strong>${escapeHtml(b.institution)}</strong> — ${href ? `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(b.title)}</a>` : escapeHtml(b.title)}${b.year ? ` (${escapeHtml(b.year)})` : ''} <span class="muted">[${escapeHtml(b.context)}]</span></li>`;
      })
      .join('')}</ol>
  </section>`;

  const domainHref = safeHttpUrl(data.metadata.site) ?? 'https://polus.webglossdev.tech';

  return `<!doctype html>
<html lang="${escapeHtml(data.metadata.lang)}">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${escapeHtml(top.name)} (${Math.round(top.compatibility)}%) — ${c.docTitleSuffix}</title>
<style>
  :root{--bg:#f8fafc;--card:#ffffff;--ink:#0f172a;--muted:#475569;--line:#cbd5e1;--accent:#0d9488;--accent-bg:#f0fdfa}
  *{box-sizing:border-box}
  body{margin:0;background:var(--bg);color:var(--ink);font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;line-height:1.55;font-size:14px}
  .toolbar{position:sticky;top:0;z-index:10;background:#07090f;color:#f5f7fa;padding:10px 24px;display:flex;justify-content:space-between;align-items:center;gap:12px;border-bottom:1px solid #1e293b}
  .toolbar a{color:#56d6c4;text-decoration:none;font-weight:600}
  .toolbar button{background:#56d6c4;color:#050608;border:0;padding:8px 14px;border-radius:6px;font-weight:700;cursor:pointer}
  .wrap{max-width:980px;margin:0 auto;padding:28px 20px 60px}
  .cover{background:#07090f;color:#f8fafc;padding:28px;border-radius:12px;margin-bottom:24px}
  .cover .kicker{color:#56d6c4;font-family:ui-monospace,monospace;font-size:11px;text-transform:uppercase;letter-spacing:.12em}
  .cover h1{margin:8px 0 6px;font-size:32px;line-height:1.15}
  .cover p{margin:8px 0;color:#cbd5e1}
  .meta-row{display:flex;flex-wrap:wrap;gap:14px;margin-top:16px;font-family:ui-monospace,monospace;font-size:12px;color:#94a3b8}
  .toc{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:16px 20px;margin-bottom:24px}
  .toc a{color:#0f766e;text-decoration:none;margin-right:16px;font-weight:600}
  .sec{margin-top:28px}
  h2{font-size:21px;border-bottom:2px solid var(--ink);padding-bottom:6px;margin:0 0 14px}
  h3{font-size:16px;margin:0 0 8px}
  .lead{color:var(--muted);margin:0 0 14px}
  .muted{color:var(--muted);font-size:12.5px}
  .mono{font-family:ui-monospace,monospace;font-size:12px}
  .card{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:16px 18px;margin-bottom:14px;break-inside:avoid}
  .card-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}
  .kicker{font-family:ui-monospace,monospace;font-size:11px;text-transform:uppercase;letter-spacing:.08em;color:#0f766e}
  .score-big{font-size:24px;font-weight:800;color:#0f766e}
  .bar-wrap{height:8px;background:#e2e8f0;border-radius:99px;overflow:hidden;margin:10px 0}
  .bar-fill{height:100%;background:linear-gradient(90deg,#0d9488,#0f172a)}
  .grid-2{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px}
  .rank-list{margin:0;padding-left:18px;display:grid;gap:6px}
  .rank-list li{display:flex;justify-content:space-between;gap:10px;border-bottom:1px dashed #e2e8f0;padding-bottom:4px}
  .audit{background:var(--accent-bg);border-left:3px solid var(--accent);padding:10px 14px;margin-top:10px;border-radius:4px}
  .audit-score{margin:0 0 6px}
  .ev-box ul,.src-inline,.impacts ul{margin:6px 0 0;padding-left:18px}
  .ev-box a,.src-inline a,.bib-list a{color:#0f766e;word-break:break-word}
  .table-wrap{overflow-x:auto}
  table{width:100%;border-collapse:collapse;background:var(--card);font-size:12.5px}
  th,td{border:1px solid var(--line);padding:8px 10px;text-align:left;vertical-align:top}
  th{background:#f1f5f9;font-weight:700}
  .axis-group{margin-bottom:18px}
  .ans-list{margin:0;padding:0;list-style:none;display:grid;gap:8px}
  .ans-list li{background:var(--card);border:1px solid var(--line);border-radius:8px;padding:10px 14px;break-inside:avoid}
  .ans-top{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;margin-bottom:4px}
  .ans-choice{background:#0f172a;color:#f8fafc;padding:2px 8px;border-radius:4px;font-size:11.5px;font-weight:600}
  .ans-q{margin:4px 0;font-weight:500}
  .ans-help{margin:4px 0 0}
  .bib-list{padding-left:20px;display:grid;gap:6px;font-size:12.5px}
  @media print{
    .no-print{display:none!important}
    body{background:#fff;font-size:11.5px}
    .wrap{max-width:none;padding:0}
    .page-break{page-break-before:always;break-before:page}
  }
</style>
</head>
<body>
  <div class="toolbar no-print">
    <span><strong>Polus · ${c.axesCount}</strong> · ${escapeHtml(data.metadata.domainHost)}</span>
    <div>
      <a href="${escapeHtml(domainHref)}" target="_blank" rel="noopener noreferrer">${escapeHtml(data.metadata.domainHost)}</a>
      &nbsp;&nbsp;
      <button type="button" onclick="window.print()">${c.printBtn}</button>
    </div>
  </div>
  <main class="wrap">
    <header class="cover">
      <div class="kicker">${c.coverKicker} · Polus Engine v2.0</div>
      <h1>${escapeHtml(top.name)} — ${Math.round(top.compatibility)}% ${c.compatTitle}</h1>
      <p>${escapeHtml(top.longDescription || top.description)}</p>
      <div class="meta-row">
        <span>${c.generated}: ${escapeHtml(dateLabel)}</span>
        <span>${c.countryShort}: ${escapeHtml(data.matches.topCountry.name)} (${Math.round(data.matches.topCountry.compatibility)}%)</span>
        <span>${c.personalityShort}: ${escapeHtml(data.matches.topPersonality.name)} (${Math.round(data.matches.topPersonality.compatibility)}%)</span>
        ${data.answerReview ? `<span>${escapeHtml(data.answerReview.variantLabel)} · ${data.answerReview.totalAnswered} ${c.answersWord}</span>` : ''}
      </div>
    </header>

    <nav class="toc no-print">
      <a href="#sec-eixos">${c.tocAxes}</a>
      <a href="#sec-matches">${c.tocMatches}</a>
      ${psychometricsHtml ? `<a href="#sec-psicometria">${c.tocPsychometrics}</a>` : ''}
      ${selfPredHtml ? `<a href="#sec-autopercepcao">${c.tocSelfPred}</a>` : ''}
      ${popHtml ? `<a href="#sec-populacao">${c.tocPop}</a>` : ''}
      ${answersHtml ? `<a href="#sec-respostas">${c.tocAnswers}</a>` : ''}
      <a href="#sec-fontes">${c.tocBib}</a>
    </nav>

    <section id="sec-eixos" class="sec">
      <h2>${c.axesSecHeading}</h2>
      ${axisRowsHtml}
    </section>

    <section id="sec-matches" class="sec">
      <h2>${c.matchesSecHeading}</h2>
      ${matchCardsHtml}
      ${topIdeologiesTable}
    </section>

    ${psychometricsHtml}
    ${selfPredHtml}
    ${popHtml}
    ${answersHtml}
    ${bibHtml}

    <footer class="sec muted">
      <p>© 2026 webglossdev · Polus Engine v2.0 · GNU AGPLv3 · <a href="${escapeHtml(domainHref)}">${escapeHtml(data.metadata.domainHost)}</a></p>
    </footer>
  </main>
</body>
</html>`;
}

function triggerFileDownload(filename: string, content: string, mimeType: string): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function fileSlug(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48) || 'perfil';
}

export function downloadCompleteDossierHtml(input: CompleteDossierInput): CompleteDossierData {
  const dossier = buildCompleteDossier(input);
  const html = renderCompleteDossierHtml(dossier);
  const datePart = new Date(dossier.metadata.generatedAtIso).toISOString().slice(0, 10);
  const slug = fileSlug(dossier.matches.topIdeology.name);
  triggerFileDownload(`polus-dossie-completo-${slug}-${datePart}.html`, html, 'text/html;charset=utf-8');
  return dossier;
}

export function downloadCompleteDossierJson(input: CompleteDossierInput): CompleteDossierData {
  const dossier = buildCompleteDossier(input);
  const json = JSON.stringify(dossier, null, 2);
  const datePart = new Date(dossier.metadata.generatedAtIso).toISOString().slice(0, 10);
  const slug = fileSlug(dossier.matches.topIdeology.name);
  triggerFileDownload(`polus-dossie-completo-${slug}-${datePart}.json`, json, 'application/json;charset=utf-8');
  return dossier;
}

export function getQuestionCountFromAnswers(saved: SavedAnswers | null | undefined, lang: string): number | null {
  if (!saved) return null;
  const payload = getLocalQuizPayload(saved.variant, lang);
  const validIds = new Set(payload.questions.map((q) => q.id));
  let count = 0;
  for (const id of saved.questionIds) {
    if (validIds.has(id) && saved.answers[id]) count += 1;
  }
  return count > 0 ? count : null;
}
