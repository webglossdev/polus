/**
 * Polus Engine v2.0 — Psychological & Epistemic Meta-Indices:
 * 1. Pragmatism vs. Doctrinaire Rigidity Index (Tetlock 1983/2003; Zmigrod 2020)
 * 2. 6-Factor Moral Foundations Profile (Atari et al., 2023 — MFQ-2)
 * 3. Dual-Process Motivational Profile RWA / SDO (Duckitt, 2001)
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import { pickLocale } from '../i18n/pickLocale';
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
  lang: string;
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

  const pragTexts = pickLocale(
    {
      pt: {
        pragmatic: ['Pragmático / Orientado a Evidências', 'Você pondera custos de oportunidade nos dilemas práticos, aceita concessões entre objetivos concorrentes e prioriza reformas viáveis sobre rigidez doutrinária.'],
        doctrinaire: ['Principista / Doutrinário', 'Você prioriza coerência teórica rigorosa e princípios fundamentais inegociáveis acima de concessões incrementais de curto prazo.'],
        balanced: ['Contextual / Equilibrado', 'Você combina convicções firmes em temas escolhidos com flexibilidade pragmática diante de custos orçamentários ou institucionais concretos.']
      },
      en: {
        pragmatic: ['Pragmatic / Evidence-Oriented', 'You weigh policy trade-offs explicitly, accept compromises across competing goals, and prefer viable incremental reforms over rigid ideological purity.'],
        doctrinaire: ['Principled / Doctrinaire', 'You prioritize strict internal ideological coherence and non-negotiable core principles over incremental compromises.'],
        balanced: ['Contextual / Balanced', 'You combine firm core convictions on selected issues with pragmatic flexibility when concrete costs arise.']
      },
      es: {
        pragmatic: ['Pragmático / Orientado a Evidencia', 'Sopesas explícitamente los costos de cada disyuntiva, aceptas concesiones entre metas y priorizas reformas viables sobre la rigidez doctrinal.'],
        doctrinaire: ['Principista / Doctrinario', 'Priorizas una coherencia ideológica estricta y principios innegociables por encima de acuerdos incrementales.'],
        balanced: ['Contextual / Equilibrado', 'Combinas convicciones firmes en temas elegidos con flexibilidad pragmática ante costos presupuestarios o institucionales reales.']
      },
      de: {
        pragmatic: ['Pragmatisch / Evidenzorientiert', 'Du wägst Zielkonflikte explizit ab, akzeptierst Kompromisse und bevorzugst umsetzbare schrittweise Reformen vor starrer Dogmatik.'],
        doctrinaire: ['Prinzipienfest / Doktrinär', 'Du stellst strenge ideologische Kohärenz und unverhandelbare Grundsätze über schrittweise Kompromisse.'],
        balanced: ['Kontextuell / Ausgewogen', 'Du verbindest feste Grundüberzeugungen in Kernthemen mit pragmatischer Flexibilität bei konkreten Kosten.']
      },
      it: {
        pragmatic: ['Pragmatico / Orientato alle Evidenze', 'Valuti esplicitamente i compromessi tra costi e benefici, accetti mediazioni e preferisci riforme graduali praticabili alla rigidità dottrinale.'],
        doctrinaire: ['Di Principio / Dottrinario', 'Dai priorità alla coerenza teorica rigorosa e a principi non negoziabili rispetto ai compromessi incrementali.'],
        balanced: ['Contestuale / Equilibrato', 'Unici convinzioni salde su temi scelti e flessibilità pragmatica davanti ai costi concreti.']
      },
      ru: {
        pragmatic: ['Прагматичный / доказательный', 'Вы явно взвешиваете издержки альтернатив, допускаете компромиссы между целями и предпочитаете реализуемые реформы догматизму.'],
        doctrinaire: ['Принципиальный / доктринальный', 'Вы ставите строгую идейную цельность и незыблемые принципы выше постепенных уступок и компромиссов.'],
        balanced: ['Контекстуальный / сбалансированный', 'Вы сочетаете твёрдые убеждения по ключевым темам с прагматичной гибкостью при реальных ограничениях.']
      },
      fr: {
        pragmatic: ['Pragmatique / Orienté preuves', 'Vous pesez explicitement les arbitrages coût-bénéfice, acceptez les compromis et privilégiez les réformes viables sur la rigidité doctrinale.'],
        doctrinaire: ['De principe / Doctrinal', 'Vous privilégiez la cohérence doctrinale stricte et les principes non négociables face aux compromis graduels.'],
        balanced: ['Contextuel / Équilibré', 'Vous combinez des convictions fermes sur des thèmes choisis avec une souplesse pragmatique face aux coûts concrets.']
      }
    },
    lang
  );
  const [label, summary] = pragTexts[tier];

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
  lang: string,
  answers?: SubmittedAnswer[]
): { moralFoundations: MoralFoundationsProfile; dualProcess: DualProcessProfile } {
  const vec = Object.fromEntries(axisResults.map((a) => [a.axisId, a.leftPercent]));
  const g = (id: string): number => (vec[id] ?? 50) / 100; // [0, 1] onde 1 = polo LEFT, 0 = polo RIGHT
  const inv = (id: string): number => 1 - g(id);
  const toPct = (v: number): number => round1(clamp(v * 100, 5, 95));

  const axisCare = toPct(0.32 * g('economia') + 0.28 * g('ecologia') + 0.22 * inv('geopolitica') + 0.18 * g('representacao'));
  const axisEquality = toPct(0.38 * g('economia') + 0.24 * g('moral') + 0.20 * g('representacao') + 0.18 * g('controle'));
  const axisProportionality = toPct(0.42 * inv('economia') + 0.34 * inv('controle') + 0.14 * g('tecnociencia') + 0.10 * inv('comercio'));
  const axisLoyalty = toPct(0.34 * g('soberania') + 0.26 * g('imigracao') + 0.22 * g('geopolitica') + 0.18 * g('comercio'));
  const axisAuthority = toPct(0.32 * g('poder') + 0.26 * inv('representacao') + 0.22 * inv('moral') + 0.20 * inv('religiao'));
  const axisPurity = toPct(0.40 * inv('religiao') + 0.35 * inv('moral') + 0.15 * inv('tecnociencia') + 0.10 * g('ecologia'));

  // Modelo Dual-Process (Duckitt, 2001): RWA (coesão normativa/segurança) & SDO (competição/hierarquia)
  const axisRwaScore = toPct(0.30 * g('poder') + 0.25 * inv('moral') + 0.25 * inv('religiao') + 0.20 * g('imigracao'));
  const axisSdoScore = toPct(0.34 * inv('economia') + 0.26 * inv('controle') + 0.22 * inv('representacao') + 0.18 * g('geopolitica'));

  let care = axisCare;
  let equality = axisEquality;
  let proportionality = axisProportionality;
  let loyalty = axisLoyalty;
  let authority = axisAuthority;
  let purity = axisPurity;
  let rwaScore = axisRwaScore;
  let sdoScore = axisSdoScore;

  if (answers && answers.length >= 10) {
    const validItems: Array<{ signed: number; mfq2: Record<string, number>; dualProcess: Record<string, number> }> = [];
    for (const ans of answers) {
      const k = answerToLikertIndex(ans.answer);
      if (k === null) continue;
      const param = IRT_PARAM_MAP.get(ans.questionId);
      if (!param) continue;
      validItems.push({
        signed: (k - 2) / 2,
        mfq2: param.mfq2,
        dualProcess: param.dualProcess
      });
    }

    if (validItems.length >= 10) {
      const itemFactorScore = (readLoading: (it: (typeof validItems)[number]) => number): number | null => {
        let weightedSum = 0;
        let absSum = 0;
        for (const it of validItems) {
          const loading = readLoading(it);
          if (!Number.isFinite(loading) || loading === 0) continue;
          weightedSum += it.signed * loading;
          absSum += Math.abs(loading);
        }
        if (absSum <= 1e-9) return null;
        return toPct(0.5 + 0.5 * (weightedSum / absSum));
      };
      const blend = (axisVal: number, itemVal: number | null): number =>
        itemVal === null ? axisVal : round1(clamp(0.65 * axisVal + 0.35 * itemVal, 5, 95));

      care = blend(axisCare, itemFactorScore((it) => it.mfq2.care));
      equality = blend(axisEquality, itemFactorScore((it) => it.mfq2.equality));
      proportionality = blend(axisProportionality, itemFactorScore((it) => it.mfq2.proportionality));
      loyalty = blend(axisLoyalty, itemFactorScore((it) => it.mfq2.loyalty));
      authority = blend(axisAuthority, itemFactorScore((it) => it.mfq2.authority));
      purity = blend(axisPurity, itemFactorScore((it) => it.mfq2.purity));
      rwaScore = blend(axisRwaScore, itemFactorScore((it) => it.dualProcess.rwa));
      sdoScore = blend(axisSdoScore, itemFactorScore((it) => it.dualProcess.sdo));
    }
  }

  const mfqCopy = pickLocale(
    {
      pt: {
        care: ['Cuidado e Proteção', 'Sensibilidade à proteção de vulneráveis e prevenção de danos sociais e ecológicos.'],
        equality: ['Igualdade', 'Ênfase moral em equidade material, inclusão civil e redução de desigualdades.'],
        proportionality: ['Proporcionalidade e Mérito', 'Prioridade moral a recompensas proporcionais ao esforço individual, mérito e contribuição.'],
        loyalty: ['Lealdade Comunitária', 'Compromisso com soberania nacional, coesão cívica e proteção da comunidade.'],
        authority: ['Ordem e Autoridade', 'Valorização da ordem pública, respeito institucional, hierarquia e dissuasão.'],
        purity: ['Santidade e Integridade', 'Preservação de tradições morais, patrimônio religioso ou fronteiras biológicas naturais.'],
        dualBoth: 'Forte orientação para coesão normativa e segurança combinada a hierarquia competitiva.',
        dualRwa: 'Prioridade elevada em ordem social e proteção coletiva, sem forte elitismo econômico.',
        dualSdo: 'Orientação competitiva e meritocrático-hierárquica na economia com autonomia nos costumes.',
        dualLow: 'Alta motivação por autonomia individual, pluralismo social e igualitarismo institucional.'
      },
      en: {
        care: ['Care & Harm Reduction', 'Sensitivity to preventing vulnerability, suffering, and ecological or social harm.'],
        equality: ['Equality', 'Moral emphasis on equal outcomes, civil inclusion, and flattening structural disparities.'],
        proportionality: ['Proportionality & Desert', 'Moral priority on rewards proportional to individual effort, risk, and contribution.'],
        loyalty: ['Community Loyalty', 'Commitment to national sovereignty, shared civic identity, and mutual protection.'],
        authority: ['Order & Authority', 'Respect for institutional hierarchy, public order, deterrence, and rule compliance.'],
        purity: ['Sanctity & Integrity', 'Preservation of moral traditions, spiritual heritage, or natural biological boundaries.'],
        dualBoth: 'High normative-order preference paired with competitive hierarchical structure.',
        dualRwa: 'Strong orientation toward social cohesion and protective order without strong economic elitism.',
        dualSdo: 'Competitive merit/hierarchy orientation paired with personal social autonomy.',
        dualLow: 'High personal autonomy and egalitarian pluralist motivation across social and economic life.'
      },
      es: {
        care: ['Cuidado y Protección', 'Sensibilidad para prevenir sufrimiento, vulnerabilidad y daños sociales o ecológicos.'],
        equality: ['Igualdad', 'Énfasis moral en equidad material, inclusión civil y reducción de desigualdades.'],
        proportionality: ['Proporcionalidad y Mérito', 'Prioridad moral a recompensas proporcionales al esfuerzo individual y la contribución.'],
        loyalty: ['Lealtad Comunitaria', 'Compromiso con la soberanía nacional, cohesión cívica y protección mutua.'],
        authority: ['Orden y Autoridad', 'Respeto por el orden público, jerarquía institucional, disuasión y cumplimiento de normas.'],
        purity: ['Santidad e Integridad', 'Preservación de tradiciones morales, legado espiritual o límites biológicos naturales.'],
        dualBoth: 'Alta preferencia por orden normativo unida a una estructura competitiva jerárquica.',
        dualRwa: 'Fuerte orientación hacia cohesión social y orden protector sin elitismo económico acusado.',
        dualSdo: 'Orientación competitiva meritocrático-jerárquica combinada con autonomía social individual.',
        dualLow: 'Alta motivación por autonomía personal, pluralismo social e igualitarismo institucional.'
      },
      de: {
        care: ['Fürsorge & Schutz', 'Sensibilität für die Verhütung von Leid, Verwundbarkeit sowie sozialen und ökologischen Schäden.'],
        equality: ['Gleichheit', 'Moralischer Schwerpunkt auf Chancengleichheit, Teilhabe und Abbau struktureller Ungleichheit.'],
        proportionality: ['Leistungsgerechtigkeit', 'Vorrang von Erträgen, die individuellem Einsatz, Risiko und Beitrag entsprechen.'],
        loyalty: ['Gemeinschaftstreue', 'Bindung an nationale Souveränität, bürgerlichen Zusammenhalt und gemeinsamen Schutz.'],
        authority: ['Ordnung & Autorität', 'Achtung vor öffentlicher Ordnung, Institutionen, Hierarchie und Abschreckung.'],
        purity: ['Reinheit & Integrität', 'Bewahrung moralischer Traditionen, religiösen Erbes oder natürlicher biologischer Grenzen.'],
        dualBoth: 'Starke Präferenz für normative Ordnung verbunden mit wettbewerbsorientierter Hierarchie.',
        dualRwa: 'Ausgeprägte Orientierung an sozialem Zusammenhalt und Schutzordnung ohne ausgeprägten Wirtschaftselitismus.',
        dualSdo: 'Wettbewerbs- und Leistungs­orientierung in der Wirtschaft bei persönlicher Freiheit in Lebensfragen.',
        dualLow: 'Hohe persönliche Autonomie, gesellschaftlicher Pluralismus und institutioneller Egalitarismus.'
      },
      it: {
        care: ['Cura e Protezione', 'Sensibilità nel prevenire sofferenza, vulnerabilità e danni sociali o ecologici.'],
        equality: ['Uguaglianza', 'Accento morale su equità materiale, inclusione civile e riduzione delle disuguaglianze.'],
        proportionality: ['Proporzionalità e Merito', 'Priorità morale a ricompense proporzionali a impegno individuale, rischio e contributo.'],
        loyalty: ['Lealtà Comunitaria', 'Impegno per sovranità nazionale, coesione civica e protezione condivisa.'],
        authority: ['Ordine e Autorità', 'Rispetto per ordine pubblico, gerarchia istituzionale, deterrenza e regole.'],
        purity: ['Santità e Integrità', 'Salvaguardia di tradizioni morali, eredità spirituale o confini biologici naturali.'],
        dualBoth: 'Forte preferenza per ordine normativo unita a struttura competitiva e gerarchica.',
        dualRwa: 'Forte orientamento a coesione sociale e ordine protettivo senza marcato elitismo economico.',
        dualSdo: 'Orientamento competitivo e meritocratico unito ad autonomia individuale sui costumi.',
        dualLow: 'Forte spinta verso autonomia personale, pluralismo sociale ed egualitarismo istituzionale.'
      },
      ru: {
        care: ['Забота и защита', 'Внимание к защите уязвимых групп и предотвращению социального и экологического ущерба.'],
        equality: ['Равенство', 'Моральный акцент на материальном равенстве, инклюзии и сокращении разрывов.'],
        proportionality: ['Пропорциональность и заслуга', 'Приоритет вознаграждения соразмерно личному вкладу, риску и усилиям.'],
        loyalty: ['Лояльность общности', 'Приверженность национальному суверенитету, гражданской сплочённости и взаимной защите.'],
        authority: ['Порядок и авторитет', 'Уважение к общественному порядку, иерархии, институтам и сдерживанию.'],
        purity: ['Чистота и целостность', 'Сохранение нравственных традиций, духовного наследия или естественных границ.'],
        dualBoth: 'Высокая тяга к нормативному порядку в сочетании с конкурентной иерархией.',
        dualRwa: 'Выраженный приоритет социальной сплочённости и защитного порядка без экономического элитизма.',
        dualSdo: 'Конкурентная и иерархическая установка в экономике при личной социальной автономии.',
        dualLow: 'Высокая мотивация к личной автономии, плюрализму и институциональному равенству.'
      },
      fr: {
        care: ['Soin & Protection', 'Sensibilité à la protection des vulnérables et à la prévention des dommages sociaux et écologiques.'],
        equality: ['Égalité', 'Accent moral sur l’équité matérielle, l’inclusion civique et la réduction des inégalités.'],
        proportionality: ['Proportionnalité & Mérite', 'Priorité morale aux rétributions proportionnelles à l’effort, au risque et à l’apport.'],
        loyalty: ['Loyauté communautaire', 'Attachement à la souveraineté nationale, à la cohésion civique et à la défense mutuelle.'],
        authority: ['Ordre & Autorité', 'Respect de l’ordre public, de la hiérarchie institutionnelle, des règles et de la dissuasion.'],
        purity: ['Pureté & Intégrité', 'Préservation des traditions morales, du patrimoine spirituel ou des limites biologiques naturelles.'],
        dualBoth: 'Forte préférence pour l’ordre normatif alliée à une structure hiérarchique compétitive.',
        dualRwa: 'Forte orientation vers la cohésion sociale et l’ordre protecteur sans élitisme économique marqué.',
        dualSdo: 'Orientation compétitive et méritocratique dans l’économie alliée à une autonomie sociale personnelle.',
        dualLow: 'Forte motivation pour l’autonomie personnelle, le pluralisme social et l’égalitarisme institutionnel.'
      }
    },
    lang
  );

  const foundations: MoralFoundationScore[] = [
    { id: 'care', label: mfqCopy.care[0], score: care, description: mfqCopy.care[1] },
    { id: 'equality', label: mfqCopy.equality[0], score: equality, description: mfqCopy.equality[1] },
    { id: 'proportionality', label: mfqCopy.proportionality[0], score: proportionality, description: mfqCopy.proportionality[1] },
    { id: 'loyalty', label: mfqCopy.loyalty[0], score: loyalty, description: mfqCopy.loyalty[1] },
    { id: 'authority', label: mfqCopy.authority[0], score: authority, description: mfqCopy.authority[1] },
    { id: 'purity', label: mfqCopy.purity[0], score: purity, description: mfqCopy.purity[1] }
  ];

  const dualSummary =
    rwaScore >= 60 && sdoScore >= 60
      ? mfqCopy.dualBoth
      : rwaScore >= 60
        ? mfqCopy.dualRwa
        : sdoScore >= 60
          ? mfqCopy.dualSdo
          : mfqCopy.dualLow;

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
