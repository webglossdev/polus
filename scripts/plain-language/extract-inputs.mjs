/**
 * Gera, para cada eixo, o arquivo de entrada que quem reescreve recebe:
 * texto atual (PT e EN), polo que a concordância representa, intensidade e os
 * contextos por país atuais (material de referência: fatos já revisados em fases anteriores).
 *
 *   node scripts/plain-language/extract-inputs.mjs <pasta-de-saida>
 *
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { RAW_ALL, AXIS_ORDER } from '../phase3-corpus/all-items.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const DATA = path.join(ROOT, 'data');
const out = path.resolve(process.argv[2] || path.join(ROOT, 'scripts/plain-language/work'));
fs.mkdirSync(out, { recursive: true });

const axes = JSON.parse(fs.readFileSync(path.join(DATA, 'axes.json'), 'utf8'));
const irt = new Map(JSON.parse(fs.readFileSync(path.join(DATA, 'questions-irt-params.json'), 'utf8')).map((r) => [r.id, r]));

for (const axisId of AXIS_ORDER) {
  const axis = axes.find((a) => a.id === axisId);
  const items = RAW_ALL.filter((q) => q.axisId === axisId).map((it) => {
    const p = irt.get(it.id);
    return {
      id: it.id,
      agreePole: it.agreePole,
      concordarSignificaFicarDoLado: it.agreePole === 'LEFT' ? axis.leftPole : axis.rightPole,
      intensidade_1a5: p?.level ?? null,
      textoAtual: {
        q: it.textPt,
        plain: it.helpPt.plain,
        analogy: it.helpPt.analogy,
        agree: it.helpPt.agree,
        disagree: it.helpPt.disagree,
        agreeEx: it.helpPt.agreeExample,
        disagreeEx: it.helpPt.disagreeExample,
        note: it.helpPt.note
      },
      contextosAtuais_materialDeReferencia: it.helpPt.countryContexts,
      englishQuestion: it.textEn
    };
  });
  const payload = {
    axisId,
    eixo: { nome: axis.label, ladoEsquerdo_LEFT: axis.leftPole, ladoDireito_RIGHT: axis.rightPole },
    observacao: 'Itens 01/02, 03/04... formam pares de lados opostos do mesmo tema: mantenha cada lado fiel ao seu polo.',
    items
  };
  fs.writeFileSync(path.join(out, `${axisId}.input.json`), JSON.stringify(payload, null, 2) + '\n', 'utf8');
}
console.log(`Entradas geradas em ${out} (${AXIS_ORDER.length} eixos).`);
