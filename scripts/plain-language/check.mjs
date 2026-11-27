/**
 * Verificador de linguagem simples do quiz do Polus.
 *
 *   node scripts/plain-language/check.mjs scripts/plain-language/pt/estrutura.json
 *       Valida o arquivo de reescrita de UM eixo (20 itens). Saída 1 se houver FAIL.
 *
 *   node scripts/plain-language/check.mjs --corpus
 *       Valida o que o quiz realmente mostra hoje (data/*.json): perguntas, ajuda,
 *       contextos por país, dilemas e arquétipos, mais as médias de legibilidade.
 *
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { LIMITS, MEAN_FRE_TARGET, checkText, mean, pct } from './lib.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const DATA = path.join(ROOT, 'data');
const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));

export const ITEM_FIELDS = ['q', 'plain', 'analogy', 'agree', 'disagree', 'agreeEx', 'disagreeEx', 'note'];
export const CTX_KEYS = ['brasil', 'estados-unidos', 'portugal', 'reino-unido', 'europa', 'america-latina', 'global'];

const args = process.argv.slice(2);
const corpusMode = args.includes('--corpus');
const quiet = args.includes('--quiet');
const file = args.find((a) => !a.startsWith('--'));

let totalFails = 0;
let totalWarns = 0;
const log = (...m) => { if (!quiet) console.log(...m); };

function report(label, field, text, collect) {
  const r = checkText(field, text);
  if (r.a) collect?.[field]?.push(r.a);
  if (r.fails.length) {
    totalFails += r.fails.length;
    log(`  FAIL  ${label} [${field}]: ${r.fails.join(' ; ')}\n        "${String(text).slice(0, 160)}"`);
  }
  if (r.warns.length) {
    totalWarns += r.warns.length;
    if (process.env.SHOW_WARN !== '0') log(`  warn  ${label} [${field}]: ${r.warns.join(' ; ')}`);
  }
  return r;
}

function printMeans(collect) {
  const rows = {};
  let meanFails = 0;
  for (const [field, list] of Object.entries(collect)) {
    if (!list.length) continue;
    const m = mean(list.map((a) => a.fre));
    const target = MEAN_FRE_TARGET[field];
    const ok = target === undefined || m >= target;
    if (!ok) meanFails++;
    rows[field] = {
      n: list.length,
      'palavras (média)': +mean(list.map((a) => a.words)).toFixed(1),
      'FRE-PT (média)': +m.toFixed(1),
      'meta': target ?? '-',
      '% acima de 16 palavras': pct(list.filter((a) => a.words > 16).length, list.length),
      status: ok ? 'ok' : 'ABAIXO DA META'
    };
  }
  console.table(rows);
  return meanFails;
}

const newCollector = () => Object.fromEntries(Object.keys(LIMITS).map((k) => [k, []]));

if (!corpusMode) {
  if (!file) {
    console.error('Uso: node check.mjs <arquivo-do-eixo.json> | --corpus');
    process.exit(2);
  }
  const data = readJson(path.resolve(file));
  const pool = readJson(path.join(DATA, 'questions-pool.json'));
  const expected = pool.filter((q) => q.axisId === data.axisId);
  if (!data.axisId || expected.length !== 20) {
    console.error(`axisId inválido: "${data.axisId}"`);
    process.exit(2);
  }
  const collect = newCollector();
  const seenQ = new Map();
  const expIds = new Set(expected.map((q) => q.id));
  for (const id of expIds) if (!data.items?.[id]) { totalFails++; log(`  FAIL  ${id}: item ausente`); }
  for (const id of Object.keys(data.items ?? {})) if (!expIds.has(id)) { totalFails++; log(`  FAIL  ${id}: id inexistente no eixo ${data.axisId}`); }

  const ctxCount = new Map();
  for (const q of expected) {
    const it = data.items?.[q.id];
    if (!it) continue;
    log(`\n${q.id} (${q.agreePole})`);
    for (const f of ITEM_FIELDS) report(q.id, f, it[f], collect);
    if (typeof it.q === 'string') {
      const key = it.q.trim().toLowerCase();
      if (seenQ.has(key)) { totalFails++; log(`  FAIL  ${q.id}: pergunta igual à de ${seenQ.get(key)}`); }
      seenQ.set(key, q.id);
      if (it.q.trim() === q.text.trim()) { totalWarns++; log('  warn  pergunta idêntica à original'); }
    }
    if (typeof it.plain === 'string' && typeof it.q === 'string' && it.plain.trim().toLowerCase() === it.q.trim().toLowerCase()) {
      totalFails++; log('  FAIL  "em palavras simples" repete a pergunta');
    }
    if (typeof it.scopeChange !== 'string') { totalFails++; log('  FAIL  scopeChange ausente (use "" se nada mudou de sentido)'); }
    if (!Array.isArray(it.lowConfidence)) { totalFails++; log('  FAIL  lowConfidence ausente (use [])'); }
    else for (const k of it.lowConfidence) if (!CTX_KEYS.includes(k)) { totalFails++; log(`  FAIL  lowConfidence com chave inválida: ${k}`); }
    for (const k of CTX_KEYS) {
      const v = it.ctx?.[k];
      if (!v) { totalFails++; log(`  FAIL  ctx.${k} ausente`); continue; }
      report(q.id, 'ctx', v, collect);
      const key = `${k}::${v}`;
      ctxCount.set(key, (ctxCount.get(key) || 0) + 1);
    }
    for (const k of Object.keys(it.ctx ?? {})) if (!CTX_KEYS.includes(k)) { totalFails++; log(`  FAIL  ctx com chave inválida: ${k}`); }
  }
  for (const [key, n] of ctxCount) {
    if (n > 3) { totalWarns++; log(`  warn  mesmo contexto repetido em ${n} perguntas (${key.slice(0, 70)}...): escreva um contexto específico para cada pergunta`); }
  }
  console.log(`\n=== ${data.axisId}: ${Object.keys(data.items ?? {}).length}/20 itens ===`);
  const mf = printMeans(collect);
  console.log(`FAIL: ${totalFails} | warn: ${totalWarns} | médias abaixo da meta: ${mf}`);
  const pass = totalFails === 0 && mf === 0;
  console.log(pass ? 'PASS' : 'REPROVADO — corrija os FAIL (e as médias) e rode de novo.');
  process.exit(pass ? 0 : 1);
}

// ── modo --corpus ──────────────────────────────────────────────────────────────
const pool = readJson(path.join(DATA, 'questions-pool.json'));
const help = readJson(path.join(DATA, 'question-help.json'));
const dil = readJson(path.join(DATA, 'tradeoff-dilemmas.json'));
const arch = readJson(path.join(DATA, 'archetype-questions.json'));
const collect = newCollector();

for (const q of pool) report(q.id, 'q', q.text, collect);
const fmap = { plain: 'plain', analogy: 'analogy', agree: 'agree', disagree: 'disagree', agreeEx: 'agreeExample', disagreeEx: 'disagreeExample', note: 'note' };
for (const h of help) {
  for (const [f, src] of Object.entries(fmap)) report(h.id, f, h[src], collect);
  for (const k of CTX_KEYS) report(`${h.id}.${k}`, 'ctx', h.countryContexts?.[k], collect);
}
for (const d of dil) {
  report(d.id, 'dilPrompt', d.prompt, collect);
  for (const o of d.options) {
    report(`${d.id}:${o.id}`, 'dilTitle', o.title, collect);
    report(`${d.id}:${o.id}`, 'dilLine', o.benefit, collect);
    report(`${d.id}:${o.id}`, 'dilLine', o.cost, collect);
  }
}
for (const q of arch) {
  report(q.id, 'archQ', q.text.pt, collect);
  for (const o of q.options) report(`${q.id}:${o.id}`, 'archOpt', o.text.pt, collect);
}
console.log(`\n=== corpus: ${pool.length} perguntas, ${help.length} ajudas, ${dil.length} dilemas, ${arch.length} arquétipos ===`);
const mf = printMeans(collect);
console.log(`FAIL: ${totalFails} | warn: ${totalWarns} | médias abaixo da meta: ${mf}`);
const pass = totalFails === 0 && mf === 0;
console.log(pass ? 'PASS' : 'REPROVADO');
process.exit(pass ? 0 : 1);
