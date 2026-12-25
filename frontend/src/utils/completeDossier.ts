import axesMethodology from '../../../data/axes-methodology.json';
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

  const isEn = !lang.toLowerCase().startsWith('pt');
  const bibMap = new Map<string, DossierBibliographyEntry>();
  for (const src of axesMethodology.matchingPolicy.primaryBrazilianSources) {
    addBibEntry(bibMap, {
      institution: src.institution,
      title: src.name,
      url: src.url,
      context: isEn ? 'Brazilian methodological protocol' : 'Protocolo metodológico brasileiro'
    });
  }
  for (const ax of axisDetails) {
    for (const src of ax.countrySources) {
      addBibEntry(bibMap, {
        institution: src.institution,
        title: src.dataset,
        url: src.url,
        context: isEn ? `Axis calibration: ${ax.label}` : `Calibração do eixo ${ax.label}`
      });
    }
  }
  if (result.symbolicComparison?.scientificReference) {
    const ref = result.symbolicComparison.scientificReference;
    addBibEntry(bibMap, {
      institution: 'Cambridge University Press',
      title: `${ref.citation} — ${ref.note}`,
      url: ref.url,
      context: isEn ? 'Symbolic vs. operational comparison' : 'Espelho simbólico vs. operacional'
    });
  }
  for (const popAx of result.populationComparison?.axes ?? []) {
    collectEvidenceList(bibMap, popAx.sources, isEn ? `Population benchmark (${popAx.axisLabel})` : `Comparação populacional (${popAx.axisLabel})`);
  }

  for (const idMatch of [result.topMatch, ...result.matches.slice(0, 6), result.bottomIdeologyMatch]) {
    collectEvidenceList(bibMap, idMatch.practiceAudit?.evidence, `${isEn ? 'Ideology' : 'Ideologia'}: ${idMatch.name}`);
  }
  for (const pers of result.personalityMatches.slice(0, 8)) {
    collectEvidenceList(bibMap, pers.practiceAudit?.evidence, `${isEn ? 'Personality' : 'Personalidade'}: ${pers.name}`);
  }
  for (const dimPers of result.dimensionMatches ?? []) {
    collectEvidenceList(bibMap, dimPers.match.practiceAudit?.evidence, `${isEn ? 'Personality' : 'Personalidade'} (${dimPers.dimension}): ${dimPers.match.name}`);
  }
  for (const cty of [result.topCountryMatch, ...result.topCountryMatches.slice(0, 6), result.topHistoricalCountryMatch]) {
    if (!cty) continue;
    collectEvidenceList(bibMap, cty.practiceAudit?.evidence, `${isEn ? 'Country/Regime' : 'País/Regime'}: ${cty.name}`);
  }
  for (const party of [topParty, ...topParties.slice(0, 6), historicalParty]) {
    if (!party) continue;
    collectEvidenceList(bibMap, party.practiceAudit?.evidence, `${isEn ? 'Party' : 'Partido'}: ${party.name}`);
  }
  for (const item of answerReview?.items ?? []) {
    if (item.help?.sources) {
      collectEvidenceList(bibMap, item.help.sources, `${isEn ? 'Question' : 'Pergunta'} ${item.questionId}`);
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

function renderEvidenceLinksHtml(evidence: readonly EvidenceSource[] | undefined, isEn: boolean): string {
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
  return `<div class="ev-box"><strong>${isEn ? 'Verified sources' : 'Fontes verificadas'}:</strong><ul>${items}</ul></div>`;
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
  isEn: boolean
): string {
  if (!audit) return '';
  const divs =
    audit.divergentAxes && audit.divergentAxes.length > 0
      ? `<p class="muted"><strong>${isEn ? 'Rhetoric vs. Practice divergences' : 'Divergências Discurso vs. Prática'}:</strong> ${audit.divergentAxes
          .map(
            (d) =>
              `${escapeHtml(d.axisLabel)} (${escapeHtml(d.leftPole)}/${escapeHtml(d.rightPole)}: ${isEn ? 'rhetoric' : 'discurso'} ${Math.round(d.rhetoricLeftPercent)}% vs. ${isEn ? 'practice' : 'prática'} ${Math.round(d.practiceLeftPercent)}%)`
          )
          .join(' · ')}</p>`
      : '';
  return `<div class="audit">
    <p class="audit-score">${isEn ? 'Discourse–Practice Coherence' : 'Coerência Discurso × Prática Real'}: <strong>${Math.round(audit.coherenceScore)}%</strong></p>
    <p>${escapeHtml(audit.practiceSummary)}</p>
    ${divs}
    ${renderEvidenceLinksHtml(audit.evidence, isEn)}
  </div>`;
}

export function renderCompleteDossierHtml(data: CompleteDossierData): string {
  const isEn = !data.metadata.lang.toLowerCase().startsWith('pt');
  const dateLabel = new Date(data.metadata.generatedAtIso).toLocaleDateString(isEn ? 'en-US' : 'pt-BR', {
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
          ? `<div class="impacts"><strong>${isEn ? 'Highest-impact statements' : 'Afirmações de maior impacto neste eixo'}:</strong><ul>${analysis.impacts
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
        ax.isPriority ? `<span class="ans-choice">${isEn ? 'Priority ×1.75' : 'Prioridade ×1,75'}</span>` : '',
        ax.isVeto ? `<span class="ans-choice">${isEn ? 'Deal-breaker Veto' : 'Inegociável (Veto)'}</span>` : '',
        typeof ax.ciLow === 'number' && typeof ax.ciHigh === 'number'
          ? `<span class="mono muted">${isEn ? '95% CI' : 'IC 95%'}: ${Math.round(ax.ciLow)}%–${Math.round(ax.ciHigh)}%</span>`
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
        ${(analysis?.pros || analysis?.cons) ? `<div class="pros-cons">${analysis?.pros ? `<p><strong>${isEn ? 'Strengths / Arguments in favor' : 'Argumentos favoráveis / ênfase'}:</strong> ${escapeHtml(analysis.pros)}</p>` : ''}${analysis?.cons ? `<p><strong>${isEn ? 'Critiques / Trade-offs' : 'Críticas frequentes / trade-offs'}:</strong> ${escapeHtml(analysis.cons)}</p>` : ''}</div>` : ''}
        ${ax.operationalDefinition ? `<p class="muted"><strong>${isEn ? 'Operational definition' : 'Definição operacional'}:</strong> ${escapeHtml(ax.operationalDefinition)}</p>` : ''}
        ${impactsHtml}
        ${sourcesHtml}
      </article>`;
    })
    .join('');

  const matchCardsHtml = [
    `<article class="card">
      <div class="card-head"><div><span class="kicker">${isEn ? 'Ideology Match' : 'Ideologia mais compatível'} · ${escapeHtml(top.category)}</span><h3>${escapeHtml(top.name)}</h3></div><div class="score-big">${Math.round(top.compatibility)}%</div></div>
      <p>${escapeHtml(top.longDescription || top.description)}</p>
      ${renderAuditBlockHtml(top.practiceAudit, isEn)}
    </article>`,
    `<article class="card">
      <div class="card-head"><div><span class="kicker">${isEn ? 'Top Personality' : 'Personalidade mais compatível'} · ${escapeHtml(data.matches.topPersonality.role)} (${escapeHtml(data.matches.topPersonality.lifespan)})</span><h3>${escapeHtml(data.matches.topPersonality.name)}</h3></div><div class="score-big">${Math.round(data.matches.topPersonality.compatibility)}%</div></div>
      <p>${escapeHtml(data.matches.topPersonality.description)}</p>
      ${renderAuditBlockHtml(data.matches.topPersonality.practiceAudit, isEn)}
    </article>`,
    `<article class="card">
      <div class="card-head"><div><span class="kicker">${isEn ? 'Top Country / System' : 'País / Sistema mais compatível'} · ${escapeHtml(data.matches.topCountry.period)}</span><h3>${escapeHtml(data.matches.topCountry.name)}</h3></div><div class="score-big">${Math.round(data.matches.topCountry.compatibility)}%</div></div>
      <p>${escapeHtml(data.matches.topCountry.description)}</p>
      ${renderAuditBlockHtml(data.matches.topCountry.practiceAudit, isEn)}
    </article>`,
    data.matches.topParty
      ? `<article class="card">
          <div class="card-head"><div><span class="kicker">${isEn ? 'Top Party / Movement' : 'Partido / Movimento mais compatível'} · ${escapeHtml(data.matches.topParty.countryName)} (${escapeHtml(data.matches.topParty.period)})</span><h3>${escapeHtml(data.matches.topParty.name)}</h3></div><div class="score-big">${Math.round(data.matches.topParty.compatibility)}%</div></div>
          <p>${escapeHtml(data.matches.topParty.description)}</p>
          ${renderAuditBlockHtml(data.matches.topParty.practiceAudit, isEn)}
        </article>`
      : ''
  ].join('');

  const topIdeologiesTable = `<div class="grid-2">
    <div class="card">
      <h3>${isEn ? 'Closest Ideologies' : 'Ideologias mais próximas'}</h3>
      <ol class="rank-list">${data.matches.topIdeologies
        .map((m) => `<li><span>${escapeHtml(m.name)} <small class="muted">(${escapeHtml(m.category)})</small></span><strong>${Math.round(m.compatibility)}%</strong></li>`)
        .join('')}</ol>
      <p class="muted"><strong>${isEn ? 'Most distant ideology' : 'Ideologia mais distante'}:</strong> ${escapeHtml(data.matches.distantIdeology.name)} (${Math.round(data.matches.distantIdeology.compatibility)}%)</p>
    </div>
    <div class="card">
      <h3>${isEn ? 'Closest Personalities' : 'Personalidades mais próximas'}</h3>
      <ol class="rank-list">${data.matches.topPersonalities
        .map((m) => `<li><span>${escapeHtml(m.name)} <small class="muted">· ${escapeHtml(m.role)}</small></span><strong>${Math.round(m.compatibility)}%</strong></li>`)
        .join('')}</ol>
    </div>
    <div class="card">
      <h3>${isEn ? 'Closest Countries' : 'Países mais próximos'}</h3>
      <ol class="rank-list">${data.matches.topCountries
        .map((m) => `<li><span>${escapeHtml(m.name)} <small class="muted">· ${escapeHtml(m.period)}</small></span><strong>${Math.round(m.compatibility)}%</strong></li>`)
        .join('')}</ol>
      ${data.matches.historicalCountry ? `<p class="muted"><strong>${isEn ? 'Historical state match' : 'Estado histórico mais compatível'}:</strong> ${escapeHtml(data.matches.historicalCountry.name)} (${Math.round(data.matches.historicalCountry.compatibility)}%)</p>` : ''}
    </div>
    ${
      data.matches.topParties.length > 0
        ? `<div class="card">
            <h3>${isEn ? 'Closest Parties (Real Practice)' : 'Partidos mais próximos (Prática Real)'}</h3>
            <ol class="rank-list">${data.matches.topParties
              .map((m) => `<li><span>${escapeHtml(m.name)} <small class="muted">· ${escapeHtml(m.countryName)}</small></span><strong>${Math.round(m.compatibility)}%</strong></li>`)
              .join('')}</ol>
            ${data.matches.historicalParty ? `<p class="muted"><strong>${isEn ? 'Historical party/movement' : 'Partido/movimento histórico'}:</strong> ${escapeHtml(data.matches.historicalParty.name)} (${Math.round(data.matches.historicalParty.compatibility)}%)</p>` : ''}
          </div>`
        : ''
    }
  </div>`;

  let psychometricsHtml = '';
  if (data.psychometrics) {
    const { pragmatism, moralFoundations, dualProcess } = data.psychometrics;
    const pragBlock = pragmatism
      ? `<div class="card">
          <h3>${isEn ? 'Pragmatism & Realpolitik Index (Π)' : 'Índice de Pragmatismo & Realpolitik (Π)'}: <strong>${Math.round(pragmatism.score)}/100</strong> (${escapeHtml(pragmatism.label)})</h3>
          ${pragmatism.summary ? `<p>${escapeHtml(pragmatism.summary)}</p>` : ''}
          <p class="muted">${isEn ? 'Trade-off elasticity' : 'Elasticidade em dilemas'}: ${Math.round(pragmatism.components.tradeOffElasticity)} · ${isEn ? 'Gradualism' : 'Gradualismo'}: ${Math.round(pragmatism.components.gradualism)} · ${isEn ? 'Intensity calibration' : 'Calibração de intensidade'}: ${Math.round(pragmatism.components.intensityCalibration)} · ${isEn ? 'Veto restraint' : 'Parcimônia em vetos'}: ${Math.round(pragmatism.components.vetoRestraint)}</p>
        </div>`
      : '';
    const mfqBlock =
      moralFoundations && moralFoundations.foundations.length > 0
        ? `<div class="card">
            <h3>${isEn ? 'Moral Foundations (MFQ-2)' : 'Fundamentos Morais (MFQ-2)'}</h3>
            <p class="muted">${moralFoundations.foundations.map((f) => `${escapeHtml(f.label)}: ${Math.round(f.score)}%`).join(' · ')}</p>
            <p class="muted">${escapeHtml(moralFoundations.citation)}</p>
          </div>`
        : '';
    const dualBlock = dualProcess
      ? `<div class="card">
          <h3>${isEn ? 'Dual-Process Attitude Profile (Duckitt)' : 'Perfil Dual-Process (Duckitt)'}</h3>
          <p>RWA: <strong>${Math.round(dualProcess.rwaScore)}%</strong> · SDO: <strong>${Math.round(dualProcess.sdoScore)}%</strong></p>
          ${dualProcess.summary ? `<p class="muted">${escapeHtml(dualProcess.summary)} (${escapeHtml(dualProcess.citation)})</p>` : ''}
        </div>`
      : '';
    if (pragBlock || mfqBlock || dualBlock) {
      psychometricsHtml = `<section id="sec-psicometria" class="sec">
        <h2>${isEn ? 'Psychometric & Moral Meta-Profile (Polus v2.0)' : 'Meta-Perfil Psicométrico & Moral (Polus v2.0)'}</h2>
        ${pragBlock}${mfqBlock}${dualBlock}
      </section>`;
    }
  }

  let selfPredHtml = '';
  if (data.selfPerception.declared.hasPrediction || data.selfPerception.symbolicOperational) {
    const decl = data.selfPerception.declared;
    const sym = data.selfPerception.symbolicOperational;
    selfPredHtml = `<section id="sec-autopercepcao" class="sec">
      <h2>${isEn ? 'Self-Perception & Symbolic Mirror' : 'Autopercepção Pré-Quiz & Espelho Simbólico vs. Operacional'}</h2>
      ${decl.ideologyComparison ? `<div class="card"><p><strong>${isEn ? 'Declared ideology before test' : 'Ideologia declarada antes do quiz'}:</strong> ${escapeHtml(decl.ideologyComparison.declaredName)} (${Math.round(decl.ideologyComparison.compatibility)}% ${isEn ? 'measured compatibility, rank #' : 'de compatibilidade medida, posição #'}${decl.ideologyComparison.rank}/${decl.ideologyComparison.totalIdeologies}). <strong>${isEn ? 'Measured top' : 'Resultado medido'}:</strong> ${escapeHtml(decl.ideologyComparison.actualTopIdeology.name)} (${Math.round(decl.ideologyComparison.actualTopIdeology.compatibility)}%).</p></div>` : ''}
      ${decl.personalityComparisons.length > 0 ? `<div class="card"><h3>${isEn ? 'Admired figures vs. measured vector' : 'Figuras declaradas antes do quiz vs. resultado'}</h3><ul class="src-inline">${decl.personalityComparisons.map((p) => `<li><strong>${escapeHtml(p.name)}</strong> (${escapeHtml(p.role)}): <strong>${Math.round(p.compatibility)}%</strong> · ${isEn ? 'Strongest alignment' : 'Maior sintonia'}: ${escapeHtml(p.bestAxis.axisLabel)} · ${isEn ? 'Biggest gap' : 'Maior divergência'}: ${escapeHtml(p.sharpestClash.axisLabel)} (${Math.round(p.sharpestClash.gap)} pp)</li>`).join('')}</ul></div>` : ''}
      ${sym ? `<div class="card"><h3>${isEn ? 'Symbolic vs. Operational Mirror' : 'Espelho Simbólico vs. Operacional'} (${Math.round(sym.alignmentScore)}%)</h3><p>${escapeHtml(sym.summary)}</p><p class="muted">${escapeHtml(sym.scientificReference.citation)} — ${escapeHtml(sym.scientificReference.note)}</p></div>` : ''}
    </section>`;
  }

  let popHtml = '';
  if (data.populationComparison) {
    const pop = data.populationComparison;
    popHtml = `<section id="sec-populacao" class="sec">
      <h2>${isEn ? 'Population Benchmark (Brazil & Global)' : 'Comparação com a População Real (Brasil & Mundo · WVS 7 / LAPOP / FGV IBRE)'}</h2>
      <p class="lead">${escapeHtml(pop.quadrantLabel)} — ${escapeHtml(pop.quadrantSummary)}</p>
      <div class="table-wrap">
        <table>
          <thead><tr><th>${isEn ? 'Axis' : 'Eixo'}</th><th>${isEn ? 'Your score' : 'Você'}</th><th>${isEn ? 'Brazil mean' : 'Média Brasil'}</th><th>${isEn ? 'Global mean' : 'Média Global'}</th><th>${isEn ? 'BR Percentile' : 'Percentil BR'}</th><th>${isEn ? 'Finding' : 'Achado empírico'}</th></tr></thead>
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
      <h2>${isEn ? `Complete Appendix: All ${rev.totalAnswered} Answered Questions` : `Apêndice Completo: Todas as ${rev.totalAnswered} Perguntas Respondidas`}</h2>
      <p class="lead">${escapeHtml(rev.variantLabel)} · STRONGLY_AGREE: ${rev.counts.STRONGLY_AGREE} · AGREE: ${rev.counts.AGREE} · NEUTRAL: ${rev.counts.NEUTRAL} · DISAGREE: ${rev.counts.DISAGREE} · STRONGLY_DISAGREE: ${rev.counts.STRONGLY_DISAGREE}</p>
      ${grouped
        .map(
          (grp) => `<div class="axis-group">
            <h3>${escapeHtml(grp.label)} (${grp.items.length})</h3>
            <ol class="ans-list">${grp.items
              .map((item) => {
                const impactDesc =
                  item.pushedSide === 'neutral' || !item.pushedPole
                    ? isEn
                      ? 'Neutral (0 pp)'
                      : 'Neutro (0 pp)'
                    : `+${item.absImpactPercent.toFixed(1)} pp → ${escapeHtml(item.pushedPole)}`;
                return `<li>
                  <div class="ans-top">
                    <span class="mono">#${String(item.index).padStart(2, '0')} · ${escapeHtml(item.questionId)}</span>
                    <span class="ans-choice">${escapeHtml(item.answerLabel)}</span>
                    <span class="mono muted">${impactDesc}</span>
                  </div>
                  <p class="ans-q">${escapeHtml(item.text)}</p>
                  ${item.help ? `<p class="muted ans-help">${item.help.agree ? `<strong>${isEn ? 'Agree' : 'Concordar'}:</strong> ${escapeHtml(item.help.agree)} ` : ''}${item.help.disagree ? `<strong>${isEn ? 'Disagree' : 'Discordar'}:</strong> ${escapeHtml(item.help.disagree)} ` : ''}${item.help.note ? `<strong>${isEn ? 'Note' : 'Obs.'}:</strong> ${escapeHtml(item.help.note)}` : ''}</p>` : ''}
                </li>`;
              })
              .join('')}</ol>
          </div>`
        )
        .join('')}
      ${
        rev.archetypes.length > 0
          ? `<div class="card"><h3>${isEn ? 'Symbolic Archetypes & Religion (0% axis weight)' : 'Arquétipos Simbólicos & Religião (peso 0% nos eixos)'}</h3><ul class="src-inline">${rev.archetypes
              .map((a) => `<li><strong>${escapeHtml(a.label)}:</strong> ${escapeHtml(a.chosenText)} <span class="muted">(${escapeHtml(a.weightNote)})</span></li>`)
              .join('')}</ul></div>`
          : ''
      }
    </section>`;
  }

  const bibHtml = `<section id="sec-fontes" class="sec page-break">
    <h2>${isEn ? 'Primary Academic Sources & Audit Bibliography' : 'Bibliografia Científica & Fontes Primárias Auditadas'}</h2>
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
<title>${escapeHtml(top.name)} (${Math.round(top.compatibility)}%) — ${isEn ? 'Complete Polus 13-Axis Dossier' : 'Dossiê Completo Polus · 13 Eixos'}</title>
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
    <span><strong>Polus · ${isEn ? '13 Axes' : '13 Eixos'}</strong> · ${escapeHtml(data.metadata.domainHost)}</span>
    <div>
      <a href="${escapeHtml(domainHref)}" target="_blank" rel="noopener noreferrer">${escapeHtml(data.metadata.domainHost)}</a>
      &nbsp;&nbsp;
      <button type="button" onclick="window.print()">${isEn ? 'Print / Save PDF' : 'Imprimir / Salvar PDF'}</button>
    </div>
  </div>
  <main class="wrap">
    <header class="cover">
      <div class="kicker">${isEn ? 'Complete Audited Ideological Dossier' : 'Dossiê Ideológico Completo & Auditado'} · Polus Engine v2.0</div>
      <h1>${escapeHtml(top.name)} — ${Math.round(top.compatibility)}% ${isEn ? 'Compatibility' : 'de Compatibilidade'}</h1>
      <p>${escapeHtml(top.longDescription || top.description)}</p>
      <div class="meta-row">
        <span>${isEn ? 'Generated' : 'Gerado em'}: ${escapeHtml(dateLabel)}</span>
        <span>${isEn ? 'Country' : 'País'}: ${escapeHtml(data.matches.topCountry.name)} (${Math.round(data.matches.topCountry.compatibility)}%)</span>
        <span>${isEn ? 'Personality' : 'Personalidade'}: ${escapeHtml(data.matches.topPersonality.name)} (${Math.round(data.matches.topPersonality.compatibility)}%)</span>
        ${data.answerReview ? `<span>${escapeHtml(data.answerReview.variantLabel)} · ${data.answerReview.totalAnswered} ${isEn ? 'answers' : 'respostas'}</span>` : ''}
      </div>
    </header>

    <nav class="toc no-print">
      <a href="#sec-eixos">${isEn ? '13 Axes & Sources' : '13 Eixos & Fontes'}</a>
      <a href="#sec-matches">${isEn ? 'Audited Matches' : 'Correspondências Auditadas'}</a>
      ${psychometricsHtml ? `<a href="#sec-psicometria">${isEn ? 'Psychometric Profile' : 'Meta-Perfil Psicométrico'}</a>` : ''}
      ${selfPredHtml ? `<a href="#sec-autopercepcao">${isEn ? 'Self-Perception' : 'Autopercepção'}</a>` : ''}
      ${popHtml ? `<a href="#sec-populacao">${isEn ? 'Population Benchmark' : 'População'}</a>` : ''}
      ${answersHtml ? `<a href="#sec-respostas">${isEn ? 'All Answered Questions' : 'Todas as Respostas'}</a>` : ''}
      <a href="#sec-fontes">${isEn ? 'Bibliography' : 'Bibliografia'}</a>
    </nav>

    <section id="sec-eixos" class="sec">
      <h2>${isEn ? 'The 13 Political Axes, Analysis & Calibration Sources' : 'Os 13 Eixos Políticos, Análise & Fontes de Calibração'}</h2>
      ${axisRowsHtml}
    </section>

    <section id="sec-matches" class="sec">
      <h2>${isEn ? 'Top Matches — Discourse vs. Practice Audit' : 'Correspondências Principais — Auditoria Discurso × Prática Real'}</h2>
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
