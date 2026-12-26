// Motor espacial unificado Polus v2.0 para as páginas estáticas e árvore (/tree).
// Mantém paridade matemática exata com src/utils/spatialMatcher.ts.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = resolve(__dirname, '../../data');
const readData = (file) => JSON.parse(readFileSync(resolve(DATA_DIR, file), 'utf8'));

export const AXIS_IDS = [
  'estrutura',
  'representacao',
  'poder',
  'imigracao',
  'geopolitica',
  'soberania',
  'economia',
  'controle',
  'comercio',
  'religiao',
  'moral',
  'ecologia',
  'tecnociencia'
];

export const DIMENSIONS = [
  { key: 'political', axes: ['estrutura', 'representacao', 'poder', 'geopolitica', 'soberania'] },
  { key: 'social', axes: ['imigracao', 'religiao', 'moral', 'ecologia', 'tecnociencia'] },
  { key: 'economic', axes: ['economia', 'controle', 'comercio'] }
];

const CENTER = 50;
const SPREAD = 50;
const LEDOIT_WOLF_SHRINK = 0.35;
const VETO_OPPOSITE_THRESHOLD = -144;
const VETO_GAP_TOLERANCE = 42;

const round1 = (x) => Math.round(x * 10) / 10;
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

function computeUniquenessWeights() {
  const groups = [
    readData('ideology-profiles.json').map((x) => x.vector),
    readData('parties-profiles.json').map((x) => x.vector),
    readData('personality-profiles.json').map((x) => x.vector),
    readData('countries-profiles.json').map((x) => x.vector)
  ];
  const nonEmptyGroups = groups.filter((g) => g.length > 0);
  const groupWeight = nonEmptyGroups.length > 0 ? 1 / nonEmptyGroups.length : 1;
  const weightedEntries = [];
  for (const group of nonEmptyGroups) {
    const perItemW = groupWeight / group.length;
    for (const vector of group) {
      weightedEntries.push({ vector, w: perItemW });
    }
  }
  const d = AXIS_IDS.length;
  const means = new Array(d).fill(0);
  for (const { vector, w } of weightedEntries) {
    for (let i = 0; i < d; i++) means[i] += w * (vector?.[AXIS_IDS[i]] ?? CENTER);
  }
  const vars = new Array(d).fill(0);
  const cov = Array.from({ length: d }, () => new Array(d).fill(0));
  for (const { vector, w } of weightedEntries) {
    for (let i = 0; i < d; i++) {
      const di = (vector?.[AXIS_IDS[i]] ?? CENTER) - means[i];
      vars[i] += w * di * di;
      for (let j = i; j < d; j++) {
        const dj = (vector?.[AXIS_IDS[j]] ?? CENTER) - means[j];
        cov[i][j] += w * di * dj;
      }
    }
  }
  const out = new Map();
  for (let i = 0; i < d; i++) {
    let rowSum = 0;
    for (let j = 0; j < d; j++) {
      const c = i <= j ? cov[i][j] : cov[j][i];
      const denom = Math.sqrt(Math.max(1e-9, vars[i] * vars[j]));
      const rReg = i === j ? 1 : (1 - LEDOIT_WOLF_SHRINK) * (c / denom);
      rowSum += Math.abs(rReg);
    }
    out.set(AXIS_IDS[i], 1 / Math.sqrt(Math.max(1, rowSum)));
  }
  return out;
}

const UNIQUENESS = computeUniquenessWeights();

export function compatibility(user, target, axisIds = AXIS_IDS) {
  const n = axisIds.length;
  if (n === 0) return 50;

  const weights = new Array(n);
  let weightSum = 0;
  for (let i = 0; i < n; i++) {
    const id = axisIds[i];
    const uv = user?.[id] ?? CENTER;
    const cuAbs = Math.abs(uv - CENTER) / SPREAD;
    const uWeight = UNIQUENESS.get(id) ?? 0.52;
    const certainty = 1 / (1 + Math.pow(6.5 / 18, 2));
    const wi = uWeight * (0.50 + 0.50 * Math.pow(cuAbs, 0.85) * certainty);
    weights[i] = wi;
    weightSum += wi;
  }

  let totalLoss = 0;
  let vetoMultiplier = 1.0;

  for (let i = 0; i < n; i++) {
    const id = axisIds[i];
    const uv = user?.[id] ?? CENTER;
    const tv = target?.[id] ?? CENTER;
    const wn = weightSum > 0 ? weights[i] / weightSum : 1 / n;
    const x = (uv - CENTER) / SPREAD;
    const y = (tv - CENTER) / SPREAD;

    const l1Loss = Math.abs(x - y) / 2;
    const l2Loss = Math.pow(x - y, 2) / 4;
    const proxLoss = 0.70 * l1Loss + 0.30 * l2Loss;
    const dirTerm = x * y < 0 ? Math.min(1, -x * y) : 0;
    const excessExtremism = Math.max(0, Math.abs(y) - Math.max(0.65, Math.abs(x) + 0.25));
    const dirLoss = dirTerm + 0.25 * excessExtremism * excessExtremism;
    totalLoss += wn * (0.72 * proxLoss + 0.28 * dirLoss);

    if (Math.abs(uv - CENTER) >= 34) {
      const oppProduct = (uv - CENTER) * (tv - CENTER);
      const gap = Math.abs(uv - tv);
      if (oppProduct < 0 && gap > VETO_GAP_TOLERANCE) {
        const oppGate = clamp(-oppProduct / Math.abs(VETO_OPPOSITE_THRESHOLD), 0, 1);
        const excess = (gap - VETO_GAP_TOLERANCE) / 38;
        vetoMultiplier *= Math.exp(-1.15 * oppGate * excess * excess);
      }
    }
  }

  return round1(clamp(100 * Math.exp(-3.50 * totalLoss) * vetoMultiplier, 0, 100));
}

export function rank(user, items, vectorOf, axisIds = AXIS_IDS) {
  return items
    .map((item) => ({ item, score: compatibility(user, vectorOf(item), axisIds) }))
    .sort((a, b) => b.score - a.score || a.item.name.localeCompare(b.item.name));
}

export function dimensionMatches(user, items, vectorOf, excludeIds = []) {
  const excluded = new Set(excludeIds);
  const out = [];
  for (const dim of DIMENSIONS) {
    const best = rank(user, items.filter((i) => !excluded.has(i.id)), vectorOf, dim.axes)[0];
    if (!best) continue;
    out.push({ dimension: dim.key, ...best });
    excluded.add(best.item.id);
  }
  return out;
}

export const SELECTABLE_RELIGIONS = ['catholic', 'protestant', 'orthodox', 'judaism', 'islam', 'buddhism', 'hinduism'];
export const OTHER_RELIGION = 'other';
const ONLY = 'only';

export function religionAllows(religions, preference) {
  if (!religions || religions.length === 0) return true;
  const hasSelectable = religions.some((r) => SELECTABLE_RELIGIONS.includes(r));
  if (preference === OTHER_RELIGION) return !hasSelectable;
  if (religions.includes(ONLY)) {
    return hasSelectable ? preference != null && religions.includes(preference) : preference == null;
  }
  if (preference == null) return true;
  return religions.includes(preference) || !hasSelectable;
}

export function religionVisibility(subject) {
  const religions = subject?.religions ?? [];
  const prefs = religions.filter((r) => SELECTABLE_RELIGIONS.includes(r));
  if (prefs.length === 0) {
    const preference = religions.includes(OTHER_RELIGION) ? OTHER_RELIGION : null;
    return (item) => religionAllows(item.religions, preference);
  }
  return (item) => prefs.some((pref) => religionAllows(item.religions, pref));
}
