/**
 * Polus Engine v2.0 — Psychological & Epistemic Meta-Indices:
 * 1. Pragmatism vs. Doctrinaire Rigidity Index (Tetlock 1983/2003; Zmigrod 2020)
 * 2. 6-Factor Moral Foundations Profile (Atari et al., 2023 — MFQ-2)
 * 3. Dual-Process Motivational Profile RWA / SDO (Duckitt, 2001)
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import type {
  AxisResult,
  DualProcessProfile,
  MoralFoundationScore,
  MoralFoundationsProfile,
  PragmatismProfile,
  SubmittedAnswer,
  SubmittedTradeOff
} from '../types/quiz';
import {
  answerToLikertIndex,
  IRT_PARAM_MAP,
  TRADEOFF_DILEMMA_MAP,
  type ResponseStyleEstimate
} from './irtEngine';

const clamp = (v: number, min: number, max: number): number => Math.min(max, Math.max(min, v));
const round1 = (v: number): number => Math.round(v * 10) / 10;

export function computePragmatismProfile(params: {
  answers: SubmittedAnswer[];
  tradeOffs: SubmittedTradeOff[];
  vetos: readonly string[];
  style: ResponseStyleEstimate;
  axisResults: AxisResult[];
  lang: 'pt' | 'en';
}): PragmatismProfile {
  const { answers, tradeOffs, vetos, axisResults, lang } = params;

  // 1. Elasticidade nos trade-offs (escolher sínteses pragmáticas C vs soluções de canto A/B)
  let tradeOffElasticity = 0.55;
  if (tradeOffs.length > 0) {
    let sum = 0;
    let count = 0;
    for (const pick of tradeOffs) {
      const opt = TRADEOFF_DILEMMA_MAP.get(pick.dilemmaId)?.options.find((o) => o.id === pick.optionId);
      if (opt) {
        sum += opt.pragmatismDelta;
        count += 1;
      }
    }
    if (count > 0) tradeOffElasticity = clamp(sum / count, 0, 1);
  }

  // 2. Gradualismo institucional: endosso a itens unfolding/moderados vs adesão irrestrita a ruptura (nível 5)
  let unfSum = 0;
  let unfCount = 0;
  let lev5Extreme = 0;
  let lev5Count = 0;
  let moderateLikertCount = 0;
  let answeredLikert = 0;

  for (const ans of answers) {
    const k = answerToLikertIndex(ans.answer);
    if (k === null) continue;
    answeredLikert += 1;
    if (k === 1 || k === 2 || k === 3) moderateLikertCount += 1;

    const p = IRT_PARAM_MAP.get(ans.questionId);
    if (!p) continue;
    if (p.type === 'unfolding') {
      unfSum += k / 4; // 1 = concorda totalmente com equilíbrio gradual
      unfCount += 1;
    } else if (p.level >= 5) {
      lev5Count += 1;
      if (k === 4 || k === 0) lev5Extreme += 1;
    }
  }

  const unfoldingScore = unfCount > 0 ? unfSum / unfCount : 0.55;
  const antiRupture = lev5Count > 0 ? 1 - lev5Extreme / lev5Count : 0.65;
  // Também considera moderação operacional média sem penalizar quem tem algumas convicções firmes
  const poleSpread =
    axisResults.length > 0
      ? axisResults.reduce((s, a) => s + Math.abs(a.leftPercent - 50) / 50, 0) / axisResults.length
      : 0.3;
  const gradualism = clamp(0.55 * unfoldingScore + 0.30 * antiRupture + 0.15 * (1 - poleSpread), 0, 1);

  // 3. Calibração de intensidade (uso discriminado vs absolutismo sistemático em todos os itens)
  const intensityCalibration = answeredLikert > 0 ? clamp(moderateLikertCount / answeredLikert + 0.12, 0.1, 1) : 0.55;

  // 4. Contenção de vetos absolutos (1-2 vetos pontuais preserva alta ponderação; excesso de rigidez reduz)
  const extremeAxesCount = axisResults.filter((a) => Math.abs(a.leftPercent - 50) >= 38).length;
  const vetoExcess = clamp((vetos.length * 0.18 + Math.max(0, extremeAxesCount - 4) * 0.12), 0, 1);
  const vetoRestraint = 1 - vetoExcess;

  const raw =
    100 *
    (0.35 * tradeOffElasticity + 0.25 * gradualism + 0.20 * intensityCalibration + 0.20 * vetoRestraint);
  const score = Math.round(clamp(raw, 5, 96));

  const tier: PragmatismProfile['tier'] =
    score >= 65 ? 'pragmatic' : score <= 36 ? 'doctrinaire' : 'balanced';

  const isEn = lang === 'en';
  const label =
    tier === 'pragmatic'
      ? isEn
        ? 'Pragmatic / Evidence-Oriented'
        : 'Pragmático / Orientado a Evidências'
      : tier === 'doctrinaire'
        ? isEn
          ? 'Principled / Doctrinaire'
          : 'Principista / Doutrinário'
        : isEn
          ? 'Contextual / Balanced'
          : 'Contextual / Equilibrado';

  const summary =
    tier === 'pragmatic'
      ? isEn
        ? 'You weigh policy trade-offs explicitly, accept compromises across competing goals, and prefer viable incremental reforms over rigid ideological purity.'
        : 'Você pondera custos de oportunidade nos dilemas práticos, aceita concessões entre objetivos concorrentes e prioriza reformas viáveis sobre rigidez doutrinária.'
      : tier === 'doctrinaire'
        ? isEn
          ? 'You prioritize strict internal ideological coherence and non-negotiable core principles over incremental compromises.'
          : 'Você prioriza coerência teórica rigorosa e princípios fundamentais inegociáveis acima de concessões incrementais de curto prazo.'
        : isEn
          ? 'You combine firm core convictions on selected issues with pragmatic flexibility when concrete costs arise.'
          : 'Você combina convicções firmes em temas escolhidos com flexibilidade pragmática diante de custos orçamentários ou institucionais concretos.';

  return {
    score,
    tier,
    label,
    summary,
    components: {
      tradeOffElasticity: Math.round(tradeOffElasticity * 100),
      gradualism: Math.round(gradualism * 100),
      intensityCalibration: Math.round(intensityCalibration * 100),
      vetoRestraint: Math.round(vetoRestraint * 100)
    }
  };
}

/**
 * Calcula as 6 Fundações Morais (MFQ-2 — Atari et al., 2023) e o Modelo Dual RWA/SDO (Duckitt, 2001)
 * diretamente dos escores nos 13 eixos com cargas teóricas documentadas.
 */
export function computePsychologicalProfiles(
  axisResults: AxisResult[],
  lang: 'pt' | 'en'
): { moralFoundations: MoralFoundationsProfile; dualProcess: DualProcessProfile } {
  const vec = Object.fromEntries(axisResults.map((a) => [a.axisId, a.leftPercent]));
  const g = (id: string): number => (vec[id] ?? 50) / 100; // [0, 1] onde 1 = polo LEFT, 0 = polo RIGHT
  const inv = (id: string): number => 1 - g(id);
  const toPct = (v: number): number => round1(clamp(v * 100, 5, 95));

  const care = toPct(0.32 * g('economia') + 0.28 * g('ecologia') + 0.22 * inv('geopolitica') + 0.18 * g('representacao'));
  const equality = toPct(0.38 * g('economia') + 0.24 * g('moral') + 0.20 * g('representacao') + 0.18 * g('controle'));
  const proportionality = toPct(0.42 * inv('economia') + 0.34 * inv('controle') + 0.14 * g('tecnociencia') + 0.10 * inv('comercio'));
  const loyalty = toPct(0.34 * g('soberania') + 0.26 * g('imigracao') + 0.22 * g('geopolitica') + 0.18 * g('comercio'));
  const authority = toPct(0.32 * g('poder') + 0.26 * inv('representacao') + 0.22 * inv('moral') + 0.20 * inv('religiao'));
  const purity = toPct(0.40 * inv('religiao') + 0.35 * inv('moral') + 0.15 * inv('tecnociencia') + 0.10 * g('ecologia'));

  const isEn = lang === 'en';
  const foundations: MoralFoundationScore[] = [
    {
      id: 'care',
      label: isEn ? 'Care & Harm Reduction' : 'Cuidado e Proteção',
      score: care,
      description: isEn
        ? 'Sensitivity to preventing vulnerability, suffering, and ecological or social harm.'
        : 'Sensibilidade à proteção de vulneráveis e prevenção de danos sociais e ecológicos.'
    },
    {
      id: 'equality',
      label: isEn ? 'Equality' : 'Igualdade',
      score: equality,
      description: isEn
        ? 'Moral emphasis on equal outcomes, civil inclusion, and flattening structural disparities.'
        : 'Ênfase moral em equidade material, inclusão civil e redução de desigualdades.'
    },
    {
      id: 'proportionality',
      label: isEn ? 'Proportionality & Desert' : 'Proporcionalidade e Mérito',
      score: proportionality,
      description: isEn
        ? 'Moral priority on rewards proportional to individual effort, risk, and contribution.'
        : 'Prioridade moral a recompensas proporcionais ao esforço individual, mérito e contribuição.'
    },
    {
      id: 'loyalty',
      label: isEn ? 'Community Loyalty' : 'Lealdade Comunitária',
      score: loyalty,
      description: isEn
        ? 'Commitment to national sovereignty, shared civic identity, and mutual protection.'
        : 'Compromisso com soberania nacional, coesão cívica e proteção da comunidade.'
    },
    {
      id: 'authority',
      label: isEn ? 'Order & Authority' : 'Ordem e Autoridade',
      score: authority,
      description: isEn
        ? 'Respect for institutional hierarchy, public order, deterrence, and rule compliance.'
        : 'Valorização da ordem pública, respeito institucional, hierarquia e dissuasão.'
    },
    {
      id: 'purity',
      label: isEn ? 'Sanctity & Integrity' : 'Santidade e Integridade',
      score: purity,
      description: isEn
        ? 'Preservation of moral traditions, spiritual heritage, or natural biological boundaries.'
        : 'Preservação de tradições morais, patrimônio religioso ou fronteiras biológicas naturais.'
    }
  ];

  // Modelo Dual-Process (Duckitt, 2001): RWA (coesão normativa/segurança) & SDO (competição/hierarquia)
  const rwaScore = toPct(0.30 * g('poder') + 0.25 * inv('moral') + 0.25 * inv('religiao') + 0.20 * g('imigracao'));
  const sdoScore = toPct(0.34 * inv('economia') + 0.26 * inv('controle') + 0.22 * inv('representacao') + 0.18 * g('geopolitica'));

  const dualSummary = isEn
    ? rwaScore >= 60 && sdoScore >= 60
      ? 'High normative-order preference paired with competitive hierarchical structure.'
      : rwaScore >= 60
        ? 'Strong orientation toward social cohesion and protective order without strong economic elitism.'
        : sdoScore >= 60
          ? 'Competitive merit/hierarchy orientation paired with personal social autonomy.'
          : 'High personal autonomy and egalitarian pluralist motivation across social and economic life.'
    : rwaScore >= 60 && sdoScore >= 60
      ? 'Forte orientação para coesão normativa e segurança combinada a hierarquia competitiva.'
      : rwaScore >= 60
        ? 'Prioridade elevada em ordem social e proteção coletiva, sem forte elitismo econômico.'
        : sdoScore >= 60
          ? 'Orientação competitiva e meritocrático-hierárquica na economia com autonomia nos costumes.'
          : 'Alta motivação por autonomia individual, pluralismo social e igualitarismo institucional.';

  return {
    moralFoundations: {
      citation: 'Atari, Haidt et al. (2023), Morality Beyond the WEIRD (MFQ-2), JPSP',
      foundations
    },
    dualProcess: {
      citation: 'Duckitt (2001) & Duckitt & Sibley (2010), Dual-Process Motivational Model',
      rwaScore,
      sdoScore,
      summary: dualSummary
    }
  };
}
