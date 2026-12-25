/**
 * Polus v2.0 — Gerador Soberano e Idempotente de 260 Questões Universais (13 × 20),
 * Explicações Pedagógicas e Parâmetros TRI Calibrados (GRM + Unfolding + MFQ-2 / Dual-Process).
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GROUP_1 } from './phase3-corpus/group1-institutional.mjs';
import { GROUP_2 } from './phase3-corpus/group2-diplomacy-borders.mjs';
import { GROUP_2B_GEO_SOB } from './phase3-corpus/group2b-geopolitica-soberania.mjs';
import { GROUP_3 } from './phase3-corpus/group3-economy.mjs';
import { GROUP_4 } from './phase3-corpus/group4-society-tech.mjs';
import { GROUP_4B_ECL_TEC } from './phase3-corpus/group4b-ecologia-tecnociencia.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../data');
const PLAIN_PT_DIR = path.resolve(__dirname, 'plain-language/pt');

function loadPlainPtOverlays() {
  const overlays = new Map();
  if (!fs.existsSync(PLAIN_PT_DIR)) return overlays;
  for (const ax of AXIS_ORDER) {
    const file = path.join(PLAIN_PT_DIR, `${ax}.json`);
    if (!fs.existsSync(file)) continue;
    const doc = JSON.parse(fs.readFileSync(file, 'utf8'));
    for (const [id, entry] of Object.entries(doc.items ?? {})) {
      overlays.set(id, entry);
    }
  }
  return overlays;
}

const checkMode = process.argv.includes('--check');

const writeJson = (dir, file, data) => {
  const targetPath = path.join(dir, file);
  const next = JSON.stringify(data, null, 2) + '\n';
  if (checkMode) {
    const current = fs.existsSync(targetPath)
      ? fs.readFileSync(targetPath, 'utf8').replace(/\r\n/g, '\n')
      : null;
    if (current !== next) {
      console.error(`Drift detected in ${path.relative(path.resolve(__dirname, '..'), targetPath)}`);
      process.exitCode = 1;
    }
    return;
  }
  fs.writeFileSync(targetPath, next, 'utf8');
};

const AXIS_ORDER = [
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

// Perfis de cargas psicológicas (Atari et al., 2023 MFQ-2 + Duckitt, 2001 RWA/SDO)
// quando um usuário pontua alto no polo LEFT (100) ou RIGHT (0) do eixo.
const AXIS_PSYCH_LOADINGS = {
  estrutura:     { care: [0.1, 0.1], eq: [0.2, 0.2], prop: [0.2, 0.2], loy: [0.4, -0.2], auth: [-0.4, 0.5], pur: [0.0, 0.0], rwa: [-0.3, 0.3], sdo: [0.0, 0.1] },
  representacao: { care: [0.4, -0.3], eq: [0.7, -0.7], prop: [0.1, 0.1], loy: [0.0, 0.3], auth: [-0.7, 0.85], pur: [0.0, 0.2], rwa: [-0.75, 0.85], sdo: [-0.6, 0.7] },
  poder:         { care: [0.1, 0.2], eq: [-0.3, 0.4], prop: [0.4, 0.1], loy: [0.6, -0.2], auth: [0.85, -0.75], pur: [0.4, -0.3], rwa: [0.85, -0.8], sdo: [0.3, -0.3] },
  imigracao:     { care: [-0.2, 0.4], eq: [-0.4, 0.5], prop: [0.4, -0.1], loy: [0.8, -0.5], auth: [0.6, -0.3], pur: [0.5, -0.4], rwa: [0.65, -0.6], sdo: [0.45, -0.45] },
  geopolitica:   { care: [-0.4, 0.75], eq: [-0.2, 0.3], prop: [0.3, 0.0], loy: [0.75, -0.3], auth: [0.7, -0.5], pur: [0.2, 0.0], rwa: [0.65, -0.6], sdo: [0.6, -0.55] },
  soberania:     { care: [-0.1, 0.3], eq: [-0.2, 0.3], prop: [0.3, 0.0], loy: [0.85, -0.5], auth: [0.5, -0.3], pur: [0.3, -0.2], rwa: [0.55, -0.5], sdo: [0.3, -0.25] },
  economia:      { care: [0.55, -0.1], eq: [0.85, -0.65], prop: [-0.6, 0.85], loy: [0.1, 0.0], auth: [0.1, 0.0], pur: [0.0, 0.0], rwa: [0.0, 0.0], sdo: [-0.75, 0.8] },
  controle:      { care: [0.3, 0.0], eq: [0.6, -0.45], prop: [-0.45, 0.8], loy: [0.15, -0.1], auth: [0.35, -0.25], pur: [0.0, 0.0], rwa: [0.15, -0.1], sdo: [-0.55, 0.65] },
  comercio:      { care: [0.1, 0.1], eq: [0.2, 0.0], prop: [0.1, 0.45], loy: [0.65, -0.4], auth: [0.3, -0.1], pur: [0.1, 0.0], rwa: [0.35, -0.25], sdo: [-0.1, 0.2] },
  religiao:      { care: [0.1, 0.2], eq: [0.4, -0.3], prop: [0.1, 0.1], loy: [-0.2, 0.55], auth: [-0.55, 0.75], pur: [-0.75, 0.85], rwa: [-0.7, 0.8], sdo: [-0.2, 0.3] },
  moral:         { care: [0.5, 0.0], eq: [0.7, -0.4], prop: [-0.2, 0.4], loy: [-0.3, 0.6], auth: [-0.6, 0.75], pur: [-0.8, 0.9], rwa: [-0.8, 0.85], sdo: [-0.5, 0.55] },
  ecologia:      { care: [0.8, -0.3], eq: [0.35, -0.2], prop: [-0.1, 0.45], loy: [0.0, 0.1], auth: [0.0, 0.0], pur: [0.55, -0.3], rwa: [-0.2, 0.25], sdo: [-0.45, 0.55] },
  tecnociencia:  { care: [0.2, 0.4], eq: [0.0, 0.1], prop: [0.45, 0.0], loy: [-0.1, 0.2], auth: [-0.1, 0.25], pur: [-0.65, 0.7], rwa: [-0.35, 0.4], sdo: [0.25, -0.2] }
};

// Curva estruturada de dificuldade/discriminação nos 20 itens de cada eixo:
// Índices 01..04 -> Nível 1/2 (Âncoras de Fase 1 + moderação)
// Índices 05..12 -> Nível 2/3 (Políticas programáticas)
// Índices 13..18 -> Nível 4/5 (Estruturais / vanguarda)
// Índices 19..20 -> Ponto Ideal (GGUM unfolding para os 4 novos eixos; Nível 3/2 de confirmação nos demais)
const LEVEL_SCHEDULE = [
  { level: 1, bOffset: 6, a: 1.65 },  // 01 (L)
  { level: 1, bOffset: 6, a: 1.65 },  // 02 (R)
  { level: 2, bOffset: 13, a: 1.50 }, // 03 (L)
  { level: 2, bOffset: 13, a: 1.50 }, // 04 (R)
  { level: 2, bOffset: 16, a: 1.45 }, // 05 (L)
  { level: 2, bOffset: 16, a: 1.45 }, // 06 (R)
  { level: 3, bOffset: 22, a: 1.55 }, // 07 (L)
  { level: 3, bOffset: 22, a: 1.55 }, // 08 (R)
  { level: 3, bOffset: 24, a: 1.40 }, // 09 (L)
  { level: 3, bOffset: 24, a: 1.40 }, // 10 (R)
  { level: 3, bOffset: 20, a: 1.35 }, // 11 (L)
  { level: 3, bOffset: 20, a: 1.35 }, // 12 (R)
  { level: 4, bOffset: 30, a: 1.60 }, // 13 (L)
  { level: 4, bOffset: 30, a: 1.60 }, // 14 (R)
  { level: 5, bOffset: 36, a: 1.70 }, // 15 (L)
  { level: 5, bOffset: 36, a: 1.70 }, // 16 (R)
  { level: 4, bOffset: 28, a: 1.45 }, // 17 (L)
  { level: 4, bOffset: 28, a: 1.45 }, // 18 (R)
  { level: 1, bOffset: 0, a: 1.55 },  // 19 (L or unfolding)
  { level: 1, bOffset: 0, a: 1.55 }   // 20 (R or unfolding)
];

const UNFOLDING_REFORMED_AXES = new Set(['geopolitica', 'soberania', 'ecologia', 'tecnociencia']);

function main() {
  const rawAll = [
    ...GROUP_1,
    ...GROUP_2.filter((q) => q.axisId === 'imigracao'),
    ...GROUP_2B_GEO_SOB,
    ...GROUP_3,
    ...GROUP_4.filter((q) => q.axisId === 'religiao' || q.axisId === 'moral'),
    ...GROUP_4B_ECL_TEC
  ];

  // Ordenar na ordem canônica dos 13 eixos
  const allItems = [];
  for (const ax of AXIS_ORDER) {
    const sub = rawAll.filter((q) => q.axisId === ax);
    if (sub.length !== 20) {
      throw new Error(`Esperava 20 itens para o eixo ${ax}, encontrei ${sub.length}`);
    }
    allItems.push(...sub);
  }

  if (allItems.length !== 260) {
    throw new Error(`Esperava exatamente 260 itens universais (13x20), recebi ${allItems.length}`);
  }

  const poolPt = [];
  const poolEn = [];
  const helpPt = [];
  const helpEn = [];
  const irtParams = [];
  const plainOverlays = loadPlainPtOverlays();

  for (const ax of AXIS_ORDER) {
    const axItems = allItems.filter((q) => q.axisId === ax);
    axItems.forEach((item, idx) => {
      const sched = LEVEL_SCHEDULE[idx] ?? { level: 3, bOffset: 20, a: 1.4 };
      const isUnfolding = idx >= 18 && UNFOLDING_REFORMED_AXES.has(ax);
      const b = isUnfolding
        ? 50
        : item.agreePole === 'LEFT'
          ? 50 + sched.bOffset
          : 50 - sched.bOffset;
      const isPhase1Anchor = idx === 0 || idx === 1;
      const plain = plainOverlays.get(item.id);

      poolPt.push({
        id: item.id,
        axisId: item.axisId,
        text: plain?.q ?? item.textPt,
        agreePole: item.agreePole,
        weight: item.weight
      });
      poolEn.push({
        id: item.id,
        text: item.textEn
      });
      helpPt.push(
        plain
          ? {
              id: item.id,
              plain: plain.plain,
              analogy: plain.analogy,
              countryContexts: plain.ctx,
              agree: plain.agree,
              disagree: plain.disagree,
              agreeExample: plain.agreeEx,
              disagreeExample: plain.disagreeEx,
              note: plain.note,
              sources: item.helpPt.sources
            }
          : {
              id: item.id,
              ...item.helpPt
            }
      );
      helpEn.push({
        id: item.id,
        ...item.helpEn
      });

      const psych = AXIS_PSYCH_LOADINGS[ax];
      const sideIdx = item.agreePole === 'LEFT' ? 0 : 1;
      irtParams.push({
        id: item.id,
        axisId: ax,
        agreePole: item.agreePole,
        type: isUnfolding ? 'unfolding' : 'dominance',
        phase1Anchor: isPhase1Anchor,
        level: sched.level,
        a: sched.a,
        b: isUnfolding ? 50 : Math.max(12, Math.min(88, idx >= 18 && !isUnfolding ? (item.agreePole === 'LEFT' ? 68 : 32) : b)),
        mfq2: {
          care: psych.care[sideIdx],
          equality: psych.eq[sideIdx],
          proportionality: psych.prop[sideIdx],
          loyalty: psych.loy[sideIdx],
          authority: psych.auth[sideIdx],
          purity: psych.pur[sideIdx]
        },
        dualProcess: {
          rwa: psych.rwa[sideIdx],
          sdo: psych.sdo[sideIdx]
        }
      });
    });
  }

  writeJson(DATA_DIR, 'questions-pool.json', poolPt);
  writeJson(DATA_DIR, 'i18n/en/questions.json', poolEn);
  writeJson(DATA_DIR, 'question-help.json', helpPt);
  writeJson(DATA_DIR, 'i18n/en/question-help.json', helpEn);
  writeJson(DATA_DIR, 'questions-irt-params.json', irtParams);

  if (checkMode) {
    if (process.exitCode && process.exitCode !== 0) {
      console.error('Polus v2 Corpus drift check failed.');
      process.exit(process.exitCode);
    }
    console.log(
      `Polus v2 Corpus check OK: ${poolPt.length} questões universais (13x20 PT/EN), ${helpPt.length} explicações pedagógicas e ${irtParams.length} calibrações TRI.`
    );
    return;
  }

  console.log(
    `Polus v2 Corpus aplicado: ${poolPt.length} questões universais (13x20 PT/EN), ${helpPt.length} explicações pedagógicas e ${irtParams.length} calibrações TRI geradas.`
  );
}

main();
