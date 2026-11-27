/**
 * Open 12 Axes — Client-Side WebAssembly & Psychometric Vector Engine
 * SPDX-License-Identifier: AGPL-3.0-or-later
 *
 * 100% Free & Open-Source Engine. Zero server calls, zero paywalls, zero telemetry.
 * Computes all 12 axes, catalog matches, empirical sources, outlier statistics,
 * structural tensions, ideal cabinet, historical era timeline, and multi-profile comparisons.
 */

import axesData from '../data/generated/axes.js';
import questionsData from '../data/generated/questions.js';
import archetypesData from '../data/generated/archetypes.js';
import ideologiesData from '../data/generated/ideologies.js';
import countriesData from '../data/generated/countries.js';
import partiesData from '../data/generated/parties.js';
import personalitiesData from '../data/generated/personalities.js';
import politicalValuesData from '../data/generated/political-values.js';
import axisAnalysisData from '../data/generated/axis-analysis.js';
import glossaryData from '../data/generated/glossary.js';

export const AXES = axesData;
export const QUESTIONS = questionsData;
export const ARCHETYPES = archetypesData;
export const IDEOLOGIES = ideologiesData;
export const COUNTRIES = countriesData;
export const PARTIES = partiesData;
export const PERSONALITIES = personalitiesData;
export const POLITICAL_VALUES = politicalValuesData;
export const AXIS_ANALYSIS = axisAnalysisData;
export const GLOSSARY = glossaryData;

export const AXIS_IDS = AXES.map((a) => a.id);

let wasmExports = null;
let wasmF64 = null;

/**
 * Asynchronously initializes the compiled WebAssembly SIMD-style 12D math core.
 * Gracefully falls back to synchronous Float64Array execution if Wasm isn't loaded yet.
 */
export async function initWasmEngine() {
  if (wasmExports) return true;
  try {
    const res = await fetch('/open12axes_math.wasm');
    const bytes = await res.arrayBuffer();
    const { instance } = await WebAssembly.instantiate(bytes);
    wasmExports = instance.exports;
    wasmF64 = new Float64Array(wasmExports.memory.buffer);
    return true;
  } catch {
    return false;
  }
}

export function isWasmActive() {
  return Boolean(wasmExports);
}

/**
 * Selects a balanced subset of statements for the requested quiz mode:
 * - 'short': 36 questions (3 per axis)
 * - 'extended': 60 questions (5 per axis)
 * - 'extreme': 240 questions (20 per axis)
 */
export function selectQuestionsForMode(mode = 'short') {
  const perAxis = mode === 'extreme' ? 20 : mode === 'extended' ? 5 : 3;
  const byAxis = new Map();
  for (const ax of AXES) {
    byAxis.set(ax.id, QUESTIONS.filter((q) => q.axisId === ax.id));
  }
  const interleaved = [];
  for (let round = 0; round < perAxis; round++) {
    for (const ax of AXES) {
      const list = byAxis.get(ax.id) || [];
      if (list[round]) interleaved.push(list[round]);
    }
  }
  return interleaved;
}

/**
 * Answer scale:
 *  2 = Strongly Agree (1.00)
 *  1 = Agree (0.75)
 *  0 = Neutral (0.50)
 * -1 = Disagree (0.25)
 * -2 = Strongly Disagree (0.00)
 */
export function normalizeAnswerTo01(val) {
  if (typeof val !== 'number' || Number.isNaN(val)) return 0.5;
  return Math.max(0, Math.min(1, (val + 2) / 4));
}

/**
 * Computes the 12 axis scores (0..100 toward leftPole) from user answers + optional archetype answers.
 * Also extracts top evidence statements per axis for instant transparency.
 */
export function computeUserAxes(answersMap, archetypeAnswers = {}, lang = 'pt') {
  const sums = {};
  const weights = {};
  const evidenceByAxis = {};

  for (const ax of AXES) {
    sums[ax.id] = 0;
    weights[ax.id] = 0;
    evidenceByAxis[ax.id] = [];
  }

  for (const q of QUESTIONS) {
    const rawAns = answersMap[q.id];
    if (rawAns === undefined || rawAns === null) continue;
    const norm = normalizeAnswerTo01(rawAns);
    const leftScore = q.agreePole === 'LEFT' ? norm : 1 - norm;
    const w = q.weight || 1;
    sums[q.axisId] += leftScore * w;
    weights[q.axisId] += w;

    if (rawAns !== 0) {
      evidenceByAxis[q.axisId].push({
        id: q.id,
        text: q.text[lang] || q.text.pt,
        rawAns,
        leftContribution: Math.round((leftScore - 0.5) * 200)
      });
    }
  }

  // Apply archetype multiple-choice nudges (lightweight calibration weight = 0.35 of a question)
  for (const arch of ARCHETYPES) {
    const chosenId = archetypeAnswers[arch.id];
    if (!chosenId) continue;
    const opt = arch.options.find((o) => o.id === chosenId);
    if (opt && opt.effects) {
      for (const [axisId, targetVal] of Object.entries(opt.effects)) {
        if (sums[axisId] !== undefined) {
          sums[axisId] += (targetVal / 100) * 0.45;
          weights[axisId] += 0.45;
        }
      }
    }
  }

  return AXES.map((ax) => {
    const leftPercent = weights[ax.id] > 0
      ? Math.round((sums[ax.id] / weights[ax.id]) * 1000) / 10
      : 50.0;
    const rightPercent = Math.round((100 - leftPercent) * 10) / 10;
    const dist = Math.abs(leftPercent - 50);
    const tier = dist < 7.5 ? 'balanced' : dist < 22.5 ? 'leaning' : dist < 37.5 ? 'strong' : 'very_strong';
    const side = dist < 7.5 ? 'center' : leftPercent > 50 ? 'left' : 'right';

    const analysisKey = side === 'center'
      ? `${ax.id}.balanced`
      : `${ax.id}.${side}.${tier === 'very_strong' ? 'muito_forte' : tier === 'strong' ? 'forte' : 'inclinado'}`;

    const analysisDict = AXIS_ANALYSIS[lang] || AXIS_ANALYSIS.pt;
    const topEvidence = evidenceByAxis[ax.id]
      .sort((a, b) => Math.abs(b.leftContribution) - Math.abs(a.leftContribution))
      .slice(0, 3);

    return {
      axisId: ax.id,
      code: ax.code,
      category: ax.category,
      categoryLabel: ax.categoryLabel[lang] || ax.categoryLabel.pt,
      label: ax.label[lang] || ax.label.pt,
      leftPole: ax.leftPole[lang] || ax.leftPole.pt,
      rightPole: ax.rightPole[lang] || ax.rightPole.pt,
      leftColor: ax.leftColor,
      rightColor: ax.rightColor,
      leftPercent,
      rightPercent,
      tier,
      side,
      dominantPole: side === 'center'
        ? (lang === 'en' ? 'Balanced' : 'Equilibrado')
        : side === 'left'
          ? (ax.leftPole[lang] || ax.leftPole.pt)
          : (ax.rightPole[lang] || ax.rightPole.pt),
      summary: ax.summary[lang] || ax.summary.pt,
      analysisText: analysisDict[analysisKey] || (ax.summary[lang] || ax.summary.pt),
      academicSource: ax.academicSource,
      evidence: topEvidence
    };
  });
}

/**
 * Hybrid 4-Component 12D Vector Affinity Scorer (uses Wasm memory acceleration when initialized).
 */
export function computeAffinity12D(userVecObj, targetVecObj, activeAxes = AXIS_IDS) {
  const n = activeAxes.length;
  if (n === 0) return 50.0;

  let axisSimSum = 0;
  let dotProd = 0;
  let normUSq = 0;
  let normTSq = 0;
  let intUSum = 0;
  let intTSum = 0;
  let maxDiff = 0;

  const useWasm = wasmExports && wasmF64 && n === 12 && activeAxes === AXIS_IDS;
  if (useWasm) {
    for (let i = 0; i < 12; i++) {
      const k = AXIS_IDS[i];
      wasmF64[i] = userVecObj[k] ?? 50.0;
      wasmF64[12 + i] = targetVecObj[k] ?? 50.0;
      wasmF64[24 + i] = userVecObj[k] ?? 50.0;
    }
    dotProd = wasmExports.dot_centered_12d(0, 12 * 8);
    normUSq = wasmExports.dot_centered_12d(0, 0);
    normTSq = wasmExports.dot_centered_12d(12 * 8, 12 * 8);
  }

  for (let i = 0; i < n; i++) {
    const k = activeAxes[i];
    const uv = userVecObj[k] ?? 50.0;
    const tv = targetVecObj[k] ?? 50.0;
    const diff = Math.abs(uv - tv);
    if (diff > maxDiff) maxDiff = diff;

    const normDiff = diff / 50.0;
    const baseSim = Math.max(0, 1 - normDiff * normDiff);

    const cu = uv - 50.0;
    const ct = tv - 50.0;
    let axisSim = baseSim;
    if (cu * ct < 0) {
      const pen = 1 - 0.45 * Math.tanh(Math.abs(cu) / 25.0) * Math.tanh(Math.abs(ct) / 25.0);
      axisSim = baseSim * pen;
    }
    axisSimSum += axisSim;

    if (!useWasm) {
      dotProd += cu * ct;
      normUSq += cu * cu;
      normTSq += ct * ct;
    }
    intUSum += Math.abs(cu);
    intTSum += Math.abs(ct);
  }

  const compAxis = 100.0 * (axisSimSum / n);
  const kAug = n * 64.0; // R = 8.0 -> R^2 = 64
  const denom = Math.sqrt((normUSq + kAug) * (normTSq + kAug));
  const cosAug = denom > 0 ? (dotProd + kAug) / denom : 1.0;
  const compDir = 50.0 + 50.0 * cosAug;

  const meanIntU = intUSum / n;
  const meanIntT = intTSum / n;
  const rawMag = Math.max(0, 100.0 - 2.0 * Math.abs(meanIntU - meanIntT));
  const compMag = rawMag * Math.max(0, compDir / 100.0);
  const compOutlier = 100.0 * Math.max(0, 1.0 - Math.pow(maxDiff / 100.0, 2.5));

  const raw = 0.42 * compAxis + 0.33 * compDir + 0.18 * compMag + 0.07 * compOutlier;
  return Math.round(Math.max(0, Math.min(100, raw)) * 10) / 10;
}

/**
 * Checks whether a profile passes the optional religion filter.
 */
function passesReligionFilter(itemReligions = [], selectedReligion = 'all') {
  if (!selectedReligion || selectedReligion === 'all') {
    return !itemReligions.includes('only');
  }
  if (!itemReligions || itemReligions.length === 0) return true;
  if (itemReligions.length === 1 && itemReligions[0] === 'other') return true;
  if (selectedReligion === 'christianity') {
    return itemReligions.some((r) => ['catholic', 'protestant', 'orthodox', 'christianity'].includes(r));
  }
  return itemReligions.includes(selectedReligion);
}

/**
 * Computes full, unrestricted, zero-paywall analytical report from a 12-axis vector.
 */
export function buildFullOpenReport(axisResults, options = {}) {
  const { lang = 'pt', religion = 'all', genderFilter = 'all' } = options;

  const userVector = {};
  for (const r of axisResults) {
    userVector[r.axisId] = r.leftPercent;
  }

  // 1. Rank all Ideologies
  const allIdeologies = IDEOLOGIES
    .filter((item) => passesReligionFilter(item.religions, religion))
    .map((item) => ({
      ...item,
      displayName: item.name[lang] || item.name.pt,
      displayCategory: item.category[lang] || item.category.pt,
      displayDescription: item.description[lang] || item.description.pt,
      displayPhrase: item.phrase[lang] || item.phrase.pt,
      compatibility: computeAffinity12D(userVector, item.vector)
    }))
    .sort((a, b) => b.compatibility - a.compatibility || a.displayName.localeCompare(b.displayName));

  const idScores = allIdeologies.map((x) => x.compatibility);
  for (const item of allIdeologies) {
    const below = idScores.filter((s) => s < item.compatibility).length;
    item.percentile = Math.round((below / Math.max(1, idScores.length)) * 1000) / 10;
  }

  // 2. Rank all Countries & Historical Regimes
  const allCountries = COUNTRIES
    .filter((item) => passesReligionFilter(item.religions, religion))
    .map((item) => ({
      ...item,
      displayName: item.name[lang] || item.name.pt,
      displayCategory: item.category[lang] || item.category.pt,
      displayDescription: item.description[lang] || item.description.pt,
      compatibility: computeAffinity12D(userVector, item.vector)
    }))
    .sort((a, b) => b.compatibility - a.compatibility || a.displayName.localeCompare(b.displayName));

  const currentCountries = allCountries.filter((c) => !c.historical);
  const historicalRegimes = allCountries.filter((c) => c.historical);

  // 3. Rank all Political Parties & Movements
  const allParties = PARTIES
    .filter((item) => passesReligionFilter(item.religions, religion))
    .map((item) => ({
      ...item,
      displayName: item.name[lang] || item.name.pt,
      displayCategory: item.category[lang] || item.category.pt,
      displayDescription: item.description[lang] || item.description.pt,
      displayCountry: item.countryName[lang] || item.countryName.pt,
      compatibility: computeAffinity12D(userVector, item.vector)
    }))
    .sort((a, b) => b.compatibility - a.compatibility || a.displayName.localeCompare(b.displayName));

  const currentParties = allParties.filter((p) => !p.historical);
  const historicalParties = allParties.filter((p) => p.historical);

  // 4. Rank all Personalities (with optional gender filter to highlight female leaders or all)
  const allPersonalities = PERSONALITIES
    .filter((item) => passesReligionFilter(item.religions, religion))
    .filter((item) => genderFilter === 'all' ? true : item.gender === genderFilter)
    .map((item) => ({
      ...item,
      displayName: item.name[lang] || item.name.pt,
      displayRole: item.role[lang] || item.role.pt,
      displayDescription: item.description[lang] || item.description.pt,
      compatibility: computeAffinity12D(userVector, item.vector)
    }))
    .sort((a, b) => b.compatibility - a.compatibility || a.displayName.localeCompare(b.displayName));

  const femaleMatches = allPersonalities.filter((p) => p.gender === 'female');

  // 5. Sub-dimensional Matches (Economic, Political/Institutional, Social/Cultural)
  const ECON_AXES = ['economia', 'controle', 'comercio'];
  const POL_AXES = ['estrutura', 'representacao', 'poder', 'diplomacia', 'intervencao'];
  const SOC_AXES = ['imigracao', 'religiao', 'moral', 'tecnologia'];

  const bestEconCountry = [...currentCountries]
    .map((c) => ({ ...c, subScore: computeAffinity12D(userVector, c.vector, ECON_AXES) }))
    .sort((a, b) => b.subScore - a.subScore)[0];
  const bestPolCountry = [...currentCountries]
    .map((c) => ({ ...c, subScore: computeAffinity12D(userVector, c.vector, POL_AXES) }))
    .sort((a, b) => b.subScore - a.subScore)[0];
  const bestSocCountry = [...currentCountries]
    .map((c) => ({ ...c, subScore: computeAffinity12D(userVector, c.vector, SOC_AXES) }))
    .sort((a, b) => b.subScore - a.subScore)[0];

  // 6. Statistical Outliers & Structural Tensions across the Ideology Corpus
  const outliers = computeOutliers(axisResults, lang);
  const tensions = computeStructuralTensions(axisResults, lang);

  // 7. Ideal Cabinet / Government Seats (Formerly Paywalled — 100% Free here!)
  const idealCabinet = buildIdealCabinet(allPersonalities, lang);

  // 8. Key Disagreements vs Top Ideology, Country & Leader (Formerly Paywalled — 100% Free!)
  const disagreements = buildDisagreements(
    axisResults,
    allIdeologies[0],
    currentCountries[0],
    allPersonalities[0]
  );

  // 9. Historical Era Timeline Affinity (Formerly Paywalled — 100% Free!)
  const timelineEras = buildTimelineAffinity(allPersonalities, allCountries, allParties, lang);

  // 10. 2D Political Compass + GAL-TAN Social Projection
  const compass = computeCompassProjection(userVector);

  // 11. Named Political Values per Domain
  const namedValues = computeNamedValues(userVector, lang);

  // 12. Recommended Primary Bibliography
  const books = allPersonalities
    .filter((p) => p.book)
    .slice(0, 6)
    .map((p) => ({
      personalityId: p.id,
      authorName: p.displayName,
      authorRole: p.displayRole,
      compatibility: p.compatibility,
      title: p.book.title[lang] || p.book.title.pt,
      year: p.book.year,
      sourceUrl: p.sources?.[0]?.url || 'https://en.wikipedia.org/'
    }));

  return {
    userVector,
    axes: axisResults,
    topIdeology: allIdeologies[0],
    ideologies: allIdeologies,
    bottomIdeology: allIdeologies[allIdeologies.length - 1],
    topCountry: currentCountries[0],
    currentCountries,
    historicalRegimes,
    countryDimensions: {
      economic: bestEconCountry,
      political: bestPolCountry,
      social: bestSocCountry
    },
    topParty: currentParties[0],
    currentParties,
    historicalParties,
    topPersonality: allPersonalities[0],
    personalities: allPersonalities,
    femalePersonalities: femaleMatches,
    outliers,
    tensions,
    idealCabinet,
    disagreements,
    timelineEras,
    compass,
    namedValues,
    books
  };
}

function computeOutliers(axisResults, lang) {
  const ranked = axisResults.map((r) => {
    const vals = IDEOLOGIES.map((i) => i.vector[r.axisId] ?? 50).sort((a, b) => a - b);
    const mid = Math.floor(vals.length / 2);
    const median = vals.length % 2 === 1 ? vals[mid] : (vals[mid - 1] + vals[mid]) / 2;
    const distFromMedian = Math.round(Math.abs(r.leftPercent - median) * 10) / 10;
    const above = r.leftPercent >= median;
    const countBehind = above
      ? vals.filter((v) => v < r.leftPercent).length
      : vals.filter((v) => v > r.leftPercent).length;
    const rarityPct = Math.round((countBehind / vals.length) * 1000) / 10;
    return {
      axisId: r.axisId,
      label: r.label,
      userVal: r.leftPercent,
      catalogMedian: Math.round(median * 10) / 10,
      distFromMedian,
      directionPole: above ? r.leftPole : r.rightPole,
      rarityPct
    };
  }).sort((a, b) => b.distFromMedian - a.distFromMedian);

  return {
    mostUnusual: ranked[0],
    mostCommon: ranked[ranked.length - 1],
    all: ranked
  };
}

function pearson(xs, ys) {
  const n = xs.length;
  if (n < 2) return 0;
  let sx = 0, sy = 0;
  for (let i = 0; i < n; i++) {
    sx += xs[i];
    sy += ys[i];
  }
  const mx = sx / n, my = sy / n;
  let num = 0, dx2 = 0, dy2 = 0;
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

function computeStructuralTensions(axisResults, lang) {
  const userMap = new Map(axisResults.map((a) => [a.axisId, a]));
  const found = [];

  for (let i = 0; i < AXES.length; i++) {
    for (let j = i + 1; j < AXES.length; j++) {
      const a1 = userMap.get(AXES[i].id);
      const a2 = userMap.get(AXES[j].id);
      if (!a1 || !a2) continue;

      const l1 = a1.leftPercent - 50;
      const l2 = a2.leftPercent - 50;
      if (Math.abs(l1) < 14 || Math.abs(l2) < 14) continue;

      const xs = IDEOLOGIES.map((id) => id.vector[a1.axisId] ?? 50);
      const ys = IDEOLOGIES.map((id) => id.vector[a2.axisId] ?? 50);
      const r = pearson(xs, ys);
      if (Math.abs(r) < 0.42) continue;

      const sameSign = l1 * l2 > 0;
      if (sameSign === (r > 0)) continue;

      const s1 = l1 > 0 ? 1 : -1;
      const s2 = l2 > 0 ? 1 : -1;
      const matchingIdeologies = IDEOLOGIES.filter((id) => {
        const v1 = (id.vector[a1.axisId] ?? 50) - 50;
        const v2 = (id.vector[a2.axisId] ?? 50) - 50;
        return Math.abs(v1) >= 10 && Math.abs(v2) >= 10 && (v1 > 0 ? 1 : -1) === s1 && (v2 > 0 ? 1 : -1) === s2;
      });

      const rarity = 1 - matchingIdeologies.length / IDEOLOGIES.length;
      found.push({
        firstAxis: a1.label,
        firstPole: l1 > 0 ? a1.leftPole : a1.rightPole,
        secondAxis: a2.label,
        secondPole: l2 > 0 ? a2.leftPole : a2.rightPole,
        correlation: Math.round(r * 100) / 100,
        matchingCount: matchingIdeologies.length,
        totalCatalog: IDEOLOGIES.length,
        examples: matchingIdeologies.slice(0, 3).map((m) => m.name[lang] || m.name.pt),
        score: Math.abs(r) * rarity
      });
    }
  }

  return found.sort((a, b) => b.score - a.score).slice(0, 3);
}

function buildIdealCabinet(rankedPersonalities, lang) {
  const SEATS = [
    { key: 'lider', category: 'politico', title: { pt: 'Chefe de Governo / Executivo', en: 'Head of Government / Executive' } },
    { key: 'vice', category: 'politico', title: { pt: 'Vice-Liderança / Articulação Política', en: 'Vice Leadership / Political Affairs' } },
    { key: 'economia', category: 'economista', title: { pt: 'Ministério da Fazenda e Economia', en: 'Ministry of Economy & Finance' } },
    { key: 'educacao', category: 'intelectual', title: { pt: 'Educação, Ciência e Cultura', en: 'Education, Science & Culture' } },
    { key: 'estrategia', category: 'teorico', title: { pt: 'Planejamento Estratégico e Doutrina', en: 'Strategic Planning & Doctrine' } },
    { key: 'justica', category: 'filosofo', title: { pt: 'Justiça, Ética e Direitos Constitucionais', en: 'Justice, Ethics & Constitutional Law' } },
    { key: 'social', category: 'ativista', title: { pt: 'Direitos Civis e Mobilização Social', en: 'Civil Rights & Social Mobilization' } },
    { key: 'industria', category: 'empresario', title: { pt: 'Indústria, Infraestrutura e Inovação', en: 'Industry, Infrastructure & Innovation' } }
  ];

  const used = new Set();
  return SEATS.map((seat) => {
    const pool = rankedPersonalities.filter((p) => p.category === seat.category);
    const holder = pool.find((p) => !used.has(p.id)) || pool[0];
    if (holder) used.add(holder.id);
    return {
      key: seat.key,
      seatTitle: seat.title[lang] || seat.title.pt,
      category: seat.category,
      holder,
      alternates: pool.slice(0, 6)
    };
  });
}

function buildDisagreements(axisResults, topIdeology, topCountry, topPersonality) {
  function diffAgainst(target) {
    if (!target) return [];
    return axisResults
      .map((ax) => {
        const targetVal = target.vector[ax.axisId] ?? 50.0;
        const diff = Math.round((ax.leftPercent - targetVal) * 10) / 10;
        return {
          axisId: ax.axisId,
          label: ax.label,
          leftPole: ax.leftPole,
          rightPole: ax.rightPole,
          userVal: ax.leftPercent,
          targetVal: Math.round(targetVal * 10) / 10,
          absDiff: Math.round(Math.abs(diff) * 10) / 10,
          diff
        };
      })
      .sort((a, b) => b.absDiff - a.absDiff);
  }

  return [
    { type: 'ideology', name: topIdeology?.displayName, compatibility: topIdeology?.compatibility, axes: diffAgainst(topIdeology).slice(0, 4) },
    { type: 'country', name: topCountry?.displayName, compatibility: topCountry?.compatibility, axes: diffAgainst(topCountry).slice(0, 4) },
    { type: 'personality', name: topPersonality?.displayName, compatibility: topPersonality?.compatibility, axes: diffAgainst(topPersonality).slice(0, 4) }
  ];
}

function parseStartYear(str = '') {
  if (!str) return 2026;
  const isBC = /a\.C\.|BC|BCE/i.test(str);
  const m = str.match(/(\d{1,4})/);
  if (!m) return 2026;
  const yr = parseInt(m[1], 10);
  return isBC ? -yr : yr;
}

function buildTimelineAffinity(personalities, countries, parties, lang) {
  const ERAS = [
    { key: 'antiguidade', label: { pt: 'Antiguidade e Mundo Clássico (até 476)', en: 'Antiquity & Classical World (to 476)' }, min: -5000, max: 476 },
    { key: 'medieval_moderna', label: { pt: 'Idade Média e Renascimento (477–1788)', en: 'Middle Ages & Early Modern (477–1788)' }, min: 477, max: 1788 },
    { key: 'seculo_xix', label: { pt: 'Revoluções e Século XIX (1789–1913)', en: 'Age of Revolutions & 19th Century (1789–1913)' }, min: 1789, max: 1913 },
    { key: 'entreguerras', label: { pt: 'Guerras Mundiais e Entreguerras (1914–1945)', en: 'World Wars & Interwar Era (1914–1945)' }, min: 1914, max: 1945 },
    { key: 'guerra_fria', label: { pt: 'Guerra Fria e Descolonização (1946–1991)', en: 'Cold War & Decolonization (1946–1991)' }, min: 1946, max: 1991 },
    { key: 'contemporanea', label: { pt: 'Era Contemporânea (1992–Presente)', en: 'Contemporary Era (1992–Present)' }, min: 1992, max: 2100 }
  ];

  return ERAS.map((era) => {
    const eraPers = personalities.filter((p) => {
      const parts = (p.lifespan || '').split(/[–-]/);
      const endStr = parts[1] !== undefined && parts[1].trim() !== '' ? parts[1] : '2026';
      const yr = parseStartYear(endStr);
      return yr >= era.min && yr <= era.max;
    });
    const eraCountries = countries.filter((c) => {
      const yr = c.historical ? parseStartYear(c.period) : 2026;
      return yr >= era.min && yr <= era.max;
    });

    const topCombined = [
      ...eraPers.slice(0, 4).map((p) => ({ type: 'personality', id: p.id, name: p.displayName, subtitle: p.displayRole, compatibility: p.compatibility })),
      ...eraCountries.slice(0, 3).map((c) => ({ type: 'country', id: c.id, name: c.displayName, subtitle: c.period || c.displayCategory, compatibility: c.compatibility }))
    ].sort((a, b) => b.compatibility - a.compatibility);

    const avg = topCombined.length > 0
      ? Math.round((topCombined.slice(0, 5).reduce((s, x) => s + x.compatibility, 0) / Math.min(5, topCombined.length)) * 10) / 10
      : 50.0;

    return {
      key: era.key,
      label: era.label[lang] || era.label.pt,
      eraAffinity: avg,
      highlights: topCombined.slice(0, 4)
    };
  });
}

export function computeCompassProjection(vec) {
  const econRight = 0.6 * (100 - (vec.economia ?? 50)) + 0.4 * (100 - (vec.controle ?? 50));
  const stateAuth = ((vec.poder ?? 50) + (100 - (vec.representacao ?? 50)) + (100 - (vec.estrutura ?? 50))) / 3;
  const culturalTrad = 0.65 * (100 - (vec.moral ?? 50)) + 0.35 * (100 - (vec.religiao ?? 50));
  return {
    economicRight: Math.round(econRight * 10) / 10,
    authoritarian: Math.round(stateAuth * 10) / 10,
    traditional: Math.round(culturalTrad * 10) / 10
  };
}

function computeNamedValues(userVec, lang) {
  const list = POLITICAL_VALUES[lang] || POLITICAL_VALUES.pt;
  return list.map((group) => {
    const scored = group.values.map((val) => {
      const axes = Object.keys(val.profile);
      const score = computeAffinity12D(userVec, val.profile, axes);
      return {
        id: val.id,
        name: val.name,
        description: val.description,
        affinity: score
      };
    }).sort((a, b) => b.affinity - a.affinity);

    return {
      groupId: group.id,
      groupLabel: group.label,
      topValue: scored[0],
      runnerUp: scored[1]
    };
  });
}

/**
 * URL Hash Codec for instant zero-server sharing (`#v=50,50,...&m=short`)
 */
export function encodeVectorToHash(axisResults, mode = 'short') {
  const nums = axisResults.map((a) => Math.round(a.leftPercent)).join(',');
  return `#v=${nums}&m=${mode}`;
}

export function decodeVectorFromHash(hash) {
  if (!hash || !hash.includes('v=')) return null;
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  const vStr = params.get('v');
  if (!vStr) return null;
  const parts = vStr.split(',').map((n) => parseFloat(n));
  if (parts.length !== 12 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 100)) return null;
  const map = {};
  AXES.forEach((ax, i) => {
    map[ax.id] = parts[i];
  });
  return {
    vector: map,
    mode: params.get('m') || 'shared'
  };
}

export function buildAxesFromVector(vecObj, lang = 'pt') {
  const analysisDict = AXIS_ANALYSIS[lang] || AXIS_ANALYSIS.pt;
  return AXES.map((ax) => {
    const leftPercent = Math.round((vecObj[ax.id] ?? 50) * 10) / 10;
    const rightPercent = Math.round((100 - leftPercent) * 10) / 10;
    const dist = Math.abs(leftPercent - 50);
    const tier = dist < 7.5 ? 'balanced' : dist < 22.5 ? 'leaning' : dist < 37.5 ? 'strong' : 'very_strong';
    const side = dist < 7.5 ? 'center' : leftPercent > 50 ? 'left' : 'right';
    const analysisKey = side === 'center'
      ? `${ax.id}.balanced`
      : `${ax.id}.${side}.${tier === 'very_strong' ? 'muito_forte' : tier === 'strong' ? 'forte' : 'inclinado'}`;

    return {
      axisId: ax.id,
      code: ax.code,
      category: ax.category,
      categoryLabel: ax.categoryLabel[lang] || ax.categoryLabel.pt,
      label: ax.label[lang] || ax.label.pt,
      leftPole: ax.leftPole[lang] || ax.leftPole.pt,
      rightPole: ax.rightPole[lang] || ax.rightPole.pt,
      leftColor: ax.leftColor,
      rightColor: ax.rightColor,
      leftPercent,
      rightPercent,
      tier,
      side,
      dominantPole: side === 'center'
        ? (lang === 'en' ? 'Balanced' : 'Equilibrado')
        : side === 'left'
          ? (ax.leftPole[lang] || ax.leftPole.pt)
          : (ax.rightPole[lang] || ax.rightPole.pt),
      summary: ax.summary[lang] || ax.summary.pt,
      analysisText: analysisDict[analysisKey] || (ax.summary[lang] || ax.summary.pt),
      academicSource: ax.academicSource,
      evidence: []
    };
  });
}
