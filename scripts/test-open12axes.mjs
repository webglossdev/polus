/**
 * Open 12 Axes — Automated Engine, Assets & UI Verification Suite
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  AXES,
  QUESTIONS,
  IDEOLOGIES,
  COUNTRIES,
  PARTIES,
  PERSONALITIES,
  selectQuestionsForMode,
  computeAffinity12D,
  buildFullOpenReport,
  buildAxesFromVector,
  encodeVectorToHash,
  decodeVectorFromHash
} from '../src/engine/open12axesEngine.js';
import { renderPolarRoseSvg, renderRadarSvg, renderCompassSvg } from '../src/components/charts.js';

const ROOT = path.resolve(import.meta.dirname, '..');

console.log('Running Open 12 Axes Automated Verification Suite...\n');

// 1. Verify Axes & Questions Integrity
assert.equal(AXES.length, 12, 'Must have exactly 12 orthogonal axes');
assert.equal(QUESTIONS.length, 240, 'Must have 240 calibrated statements');
for (const ax of AXES) {
  const qs = QUESTIONS.filter((q) => q.axisId === ax.id);
  assert.equal(qs.length, 20, `Axis ${ax.id} must have 20 questions`);
  assert.ok(ax.academicSource?.url, `Axis ${ax.id} must have a verifiable academic source URL`);
}

// 2. Verify Mode Selection
assert.equal(selectQuestionsForMode('short').length, 36);
assert.equal(selectQuestionsForMode('extended').length, 60);
assert.equal(selectQuestionsForMode('extreme').length, 240);

// 3. Verify Mathematical Invariants of 4-Component 12D Scorer
const neutralVec = Object.fromEntries(AXES.map((a) => [a.id, 50.0]));
assert.equal(computeAffinity12D(neutralVec, neutralVec), 100.0, 'Identical neutral vectors must score 100%');

const radicalLeftVec = {
  estrutura: 75, representacao: 90, poder: 15, imigracao: 10,
  diplomacia: 10, intervencao: 85, economia: 95, controle: 85,
  comercio: 60, religiao: 90, moral: 90, tecnologia: 60
};
assert.equal(computeAffinity12D(radicalLeftVec, radicalLeftVec), 100.0, 'Identical non-neutral vectors must score 100%');

const oppositeVec = Object.fromEntries(Object.entries(radicalLeftVec).map(([k, v]) => [k, 100 - v]));
const oppScore = computeAffinity12D(radicalLeftVec, oppositeVec);
assert.ok(oppScore < 20, `Opposite vectors must have low affinity, got ${oppScore}`);

const moderateLeftVec = Object.fromEntries(Object.entries(radicalLeftVec).map(([k, v]) => [k, 50 + (v - 50) * 0.25]));
const modToMod = computeAffinity12D(moderateLeftVec, moderateLeftVec);
const modToExt = computeAffinity12D(moderateLeftVec, radicalLeftVec);
assert.ok(modToMod > modToExt + 10, 'Moderate user must match moderate profile higher than extreme profile');

// 4. Verify Female Political Leaders & Thinkers Representation + Portrait Files
const women = PERSONALITIES.filter((p) => p.gender === 'female');
assert.ok(women.length >= 35, `Expected at least 35 female leaders/thinkers, found ${women.length}`);
for (const w of women) {
  assert.ok(w.sources && w.sources.length >= 1, `Missing verifiable sources for ${w.id}`);
  const imgFile = path.join(ROOT, 'public', w.imagePath.replace(/^\//, ''));
  assert.ok(fs.existsSync(imgFile), `Missing portrait file: ${imgFile}`);
}

// 5. Verify Full Analytical Report (Zero Paywall — Cabinet, Timeline, Tensions, Outliers)
const sampleAxes = buildAxesFromVector(radicalLeftVec, 'pt');
const fullReport = buildFullOpenReport(sampleAxes, { lang: 'pt' });
assert.ok(fullReport.topIdeology, 'Report must include topIdeology');
assert.ok(fullReport.topCountry, 'Report must include topCountry');
assert.ok(fullReport.topParty, 'Report must include topParty');
assert.ok(fullReport.topPersonality, 'Report must include topPersonality');
assert.equal(fullReport.idealCabinet.length, 8, 'Report must include all 8 Ideal Cabinet seats for free');
assert.equal(fullReport.timelineEras.length, 6, 'Report must include all 6 historical timeline eras for free');
assert.equal(fullReport.disagreements.length, 3, 'Report must include axis disagreements for free');
assert.ok(fullReport.femalePersonalities.length >= 35, 'Report must rank female personalities');

// 6. Verify SVG Chart Generators
assert.ok(renderPolarRoseSvg(sampleAxes, 260).includes('<svg'), 'Polar rose SVG must render');
assert.ok(renderRadarSvg(sampleAxes, 260).includes('<svg'), 'Radar SVG must render');
assert.ok(renderCompassSvg(fullReport.compass, 'pt').includes('<svg'), 'Compass SVG must render');

// 7. Verify URL Hash Codec
const hash = encodeVectorToHash(sampleAxes, 'extended');
const decoded = decodeVectorFromHash(hash);
assert.equal(decoded.mode, 'extended');
assert.equal(decoded.vector.economia, 95);

// 8. Verify Static Assets, CSS Tokens, Bundled Fonts, Favicon & Wasm Integrity
const requiredFiles = [
  'index.html',
  'public/favicon.svg',
  'public/open12axes_math.wasm',
  'public/fonts/sora-600.woff2',
  'public/fonts/poppins-400.woff2',
  'public/fonts/poppins-500.woff2',
  'public/fonts/poppins-600.woff2',
  'src/styles/tokens.css',
  'src/styles/open12axes.css'
];
for (const rel of requiredFiles) {
  assert.ok(fs.existsSync(path.join(ROOT, rel)), `Missing required asset: ${rel}`);
}

const wasmBytes = fs.readFileSync(path.join(ROOT, 'public', 'open12axes_math.wasm'));
const wasmMod = new WebAssembly.Module(wasmBytes);
const wasmInst = new WebAssembly.Instance(wasmMod);
assert.equal(typeof wasmInst.exports.dot_centered_12d, 'function');
assert.equal(typeof wasmInst.exports.sq_dist_12d, 'function');
assert.equal(typeof wasmInst.exports.l1_intensity_12d, 'function');

console.log('✅ All 8 test suites passed! Zero errors.');
console.log(`   - Verified ${IDEOLOGIES.length} ideologies, ${COUNTRIES.length} countries/regimes, ${PARTIES.length} parties, and ${PERSONALITIES.length} personalities (${women.length} women).`);
