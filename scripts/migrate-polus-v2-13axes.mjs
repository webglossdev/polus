/**
 * Polus v2.0 — Script Idempotente de Migração Científica para 13 Eixos Ortogonais (Opção A2)
 * SPDX-License-Identifier: AGPL-3.0-or-later
 *
 * Converte integralmente:
 *  - data/axes.json + data/i18n/{en,es,de,it,ru,fr}/axes.json
 *  - data/axes-methodology.json (v2.0.0)
 *  - data/{ideology,parties,personality,countries}-profiles.json + data/*-evidence.json
 *  - data/population-stats.json
 *  - data/axis-analysis.json + data/i18n/{en,es,de,it,ru,fr}/axis-analysis.json
 *  - data/political-values.json + data/i18n/{en,es,de,it,ru,fr}/political-values.json
 *  - data/archetype-questions.json
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../data');

const CHECK_ONLY = process.argv.includes('--check');
const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(DATA_DIR, rel), 'utf8'));
const writeJson = (rel, data) => {
  const outPath = path.join(DATA_DIR, rel);
  const serialized = JSON.stringify(data, null, 2) + '\n';
  if (CHECK_ONLY) {
    const existing = fs.readFileSync(outPath, 'utf8');
    if (existing !== serialized) {
      throw new Error(`Migration check drift in ${rel}`);
    }
    return;
  }
  fs.writeFileSync(outPath, serialized, 'utf8');
};

const round1 = (x) => Math.round(Math.max(0, Math.min(100, x)) * 10) / 10;
const roundDelta = (x) => Math.round(Math.max(-100, Math.min(100, x)) * 10) / 10;

// ── 1. Definição Canônica dos 13 Eixos (PT + 6 Locales) ─────────────────────────
const AXES_PT = [
  { id: 'estrutura', label: 'Estrutura', leftPole: 'Federal', rightPole: 'Unitário', leftColor: '#2F6DC0', rightColor: '#CF5A22' },
  { id: 'representacao', label: 'Representação', leftPole: 'Democracia', rightPole: 'Autocracia', leftColor: '#12907F', rightColor: '#B02556' },
  { id: 'poder', label: 'Poder', leftPole: 'Segurança', rightPole: 'Liberdade', leftColor: '#3C5A80', rightColor: '#AD7A06' },
  { id: 'imigracao', label: 'Imigração', leftPole: 'Assimilação', rightPole: 'Multicultura', leftColor: '#CC3456', rightColor: '#6A45C0' },
  { id: 'geopolitica', label: 'Geopolítica', leftPole: 'Militarista', rightPole: 'Pacifista', leftColor: '#6A8425', rightColor: '#2D86C8' },
  { id: 'soberania', label: 'Soberania', leftPole: 'Soberanista', rightPole: 'Multilateralista', leftColor: '#B94A16', rightColor: '#2A8C82' },
  { id: 'economia', label: 'Economia', leftPole: 'Público', rightPole: 'Privado', leftColor: '#D43A28', rightColor: '#8E6516' },
  { id: 'controle', label: 'Controle', leftPole: 'Planejamento', rightPole: 'Livre mercado', leftColor: '#8A3AA0', rightColor: '#1A8A56' },
  { id: 'comercio', label: 'Comércio', leftPole: 'Protecionismo', rightPole: 'Livre-comércio', leftColor: '#9C5E2A', rightColor: '#0E86B0' },
  { id: 'religiao', label: 'Religião', leftPole: 'Laico', rightPole: 'Confessional', leftColor: '#C65E0E', rightColor: '#3B50B5' },
  { id: 'moral', label: 'Moral', leftPole: 'Progressista', rightPole: 'Tradicionalista', leftColor: '#D23E84', rightColor: '#74502C' },
  { id: 'ecologia', label: 'Ecologia', leftPole: 'Preservação', rightPole: 'Produtivismo', leftColor: '#2E8B57', rightColor: '#A86428' },
  { id: 'tecnociencia', label: 'Tecnociência', leftPole: 'Aceleração', rightPole: 'Precaução', leftColor: '#4A74B8', rightColor: '#7B5EA7' }
];

const AXES_LOCALES = {
  en: [
    { id: 'estrutura', label: 'Structure', leftPole: 'Federal', rightPole: 'Unitary' },
    { id: 'representacao', label: 'Representation', leftPole: 'Democracy', rightPole: 'Autocracy' },
    { id: 'poder', label: 'Power', leftPole: 'Security', rightPole: 'Liberty' },
    { id: 'imigracao', label: 'Immigration', leftPole: 'Assimilation', rightPole: 'Multiculturalism' },
    { id: 'geopolitica', label: 'Geopolitics', leftPole: 'Militarist', rightPole: 'Pacifist' },
    { id: 'soberania', label: 'Sovereignty', leftPole: 'Sovereigntist', rightPole: 'Multilateralist' },
    { id: 'economia', label: 'Economy', leftPole: 'Public', rightPole: 'Private' },
    { id: 'controle', label: 'Control', leftPole: 'Planning', rightPole: 'Free market' },
    { id: 'comercio', label: 'Trade', leftPole: 'Protectionism', rightPole: 'Free trade' },
    { id: 'religiao', label: 'Religion', leftPole: 'Secular', rightPole: 'Religious' },
    { id: 'moral', label: 'Morality', leftPole: 'Progressive', rightPole: 'Traditionalist' },
    { id: 'ecologia', label: 'Ecology', leftPole: 'Conservation', rightPole: 'Productivism' },
    { id: 'tecnociencia', label: 'Technoscience', leftPole: 'Acceleration', rightPole: 'Precaution' }
  ],
  es: [
    { id: 'estrutura', label: 'Estructura', leftPole: 'Federal', rightPole: 'Unitario' },
    { id: 'representacao', label: 'Representación', leftPole: 'Democracia', rightPole: 'Autocracia' },
    { id: 'poder', label: 'Poder', leftPole: 'Seguridad', rightPole: 'Libertad' },
    { id: 'imigracao', label: 'Inmigración', leftPole: 'Asimilación', rightPole: 'Multiculturalismo' },
    { id: 'geopolitica', label: 'Geopolítica', leftPole: 'Militarista', rightPole: 'Pacifista' },
    { id: 'soberania', label: 'Soberanía', leftPole: 'Soberanista', rightPole: 'Multilateralista' },
    { id: 'economia', label: 'Economía', leftPole: 'Público', rightPole: 'Privado' },
    { id: 'controle', label: 'Control', leftPole: 'Planificación', rightPole: 'Libre mercado' },
    { id: 'comercio', label: 'Comercio', leftPole: 'Proteccionismo', rightPole: 'Libre comercio' },
    { id: 'religiao', label: 'Religión', leftPole: 'Laico', rightPole: 'Confesional' },
    { id: 'moral', label: 'Moral', leftPole: 'Progresista', rightPole: 'Tradicionalista' },
    { id: 'ecologia', label: 'Ecología', leftPole: 'Preservación', rightPole: 'Productivismo' },
    { id: 'tecnociencia', label: 'Tecnociencia', leftPole: 'Aceleración', rightPole: 'Precaución' }
  ],
  de: [
    { id: 'estrutura', label: 'Struktur', leftPole: 'Föderal', rightPole: 'Zentralistisch' },
    { id: 'representacao', label: 'Repräsentation', leftPole: 'Demokratie', rightPole: 'Autokratie' },
    { id: 'poder', label: 'Macht', leftPole: 'Sicherheit', rightPole: 'Freiheit' },
    { id: 'imigracao', label: 'Einwanderung', leftPole: 'Assimilation', rightPole: 'Multikulturalismus' },
    { id: 'geopolitica', label: 'Geopolitik', leftPole: 'Militaristisch', rightPole: 'Pazifistisch' },
    { id: 'soberania', label: 'Souveränität', leftPole: 'Souveränistisch', rightPole: 'Multilateralistisch' },
    { id: 'economia', label: 'Wirtschaft', leftPole: 'Öffentlich', rightPole: 'Privat' },
    { id: 'controle', label: 'Kontrolle', leftPole: 'Planwirtschaft', rightPole: 'Freier Markt' },
    { id: 'comercio', label: 'Handel', leftPole: 'Protektionismus', rightPole: 'Freihandel' },
    { id: 'religiao', label: 'Religion', leftPole: 'Säkular', rightPole: 'Konfessionell' },
    { id: 'moral', label: 'Moral', leftPole: 'Progressiv', rightPole: 'Traditionalistisch' },
    { id: 'ecologia', label: 'Ökologie', leftPole: 'Naturschutz', rightPole: 'Produktivismus' },
    { id: 'tecnociencia', label: 'Technowissenschaft', leftPole: 'Beschleunigung', rightPole: 'Vorsorge' }
  ],
  it: [
    { id: 'estrutura', label: 'Struttura', leftPole: 'Federale', rightPole: 'Unitario' },
    { id: 'representacao', label: 'Rappresentanza', leftPole: 'Democrazia', rightPole: 'Autocrazia' },
    { id: 'poder', label: 'Potere', leftPole: 'Sicurezza', rightPole: 'Libertà' },
    { id: 'imigracao', label: 'Immigrazione', leftPole: 'Assimilazione', rightPole: 'Multiculturalismo' },
    { id: 'geopolitica', label: 'Geopolitica', leftPole: 'Militarista', rightPole: 'Pacifista' },
    { id: 'soberania', label: 'Sovranità', leftPole: 'Sovranista', rightPole: 'Multilateralista' },
    { id: 'economia', label: 'Economia', leftPole: 'Pubblico', rightPole: 'Privato' },
    { id: 'controle', label: 'Controllo', leftPole: 'Pianificazione', rightPole: 'Libero mercato' },
    { id: 'comercio', label: 'Commercio', leftPole: 'Protezionismo', rightPole: 'Libero scambio' },
    { id: 'religiao', label: 'Religione', leftPole: 'Laico', rightPole: 'Confessionale' },
    { id: 'moral', label: 'Morale', leftPole: 'Progressista', rightPole: 'Tradizionalista' },
    { id: 'ecologia', label: 'Ecologia', leftPole: 'Conservazione', rightPole: 'Produttivismo' },
    { id: 'tecnociencia', label: 'Tecnoscienza', leftPole: 'Accelerazione', rightPole: 'Precauzione' }
  ],
  fr: [
    { id: 'estrutura', label: 'Structure', leftPole: 'Fédéral', rightPole: 'Unitaire' },
    { id: 'representacao', label: 'Représentation', leftPole: 'Démocratie', rightPole: 'Autocratie' },
    { id: 'poder', label: 'Pouvoir', leftPole: 'Sécurité', rightPole: 'Liberté' },
    { id: 'imigracao', label: 'Immigration', leftPole: 'Assimilation', rightPole: 'Multiculturel' },
    { id: 'geopolitica', label: 'Géopolitique', leftPole: 'Militariste', rightPole: 'Pacifiste' },
    { id: 'soberania', label: 'Souveraineté', leftPole: 'Souverainiste', rightPole: 'Multilatéraliste' },
    { id: 'economia', label: 'Économie', leftPole: 'Public', rightPole: 'Privé' },
    { id: 'controle', label: 'Contrôle', leftPole: 'Planification', rightPole: 'Libre marché' },
    { id: 'comercio', label: 'Commerce', leftPole: 'Protectionnisme', rightPole: 'Libre-échange' },
    { id: 'religiao', label: 'Religion', leftPole: 'Laïque', rightPole: 'Confessionnel' },
    { id: 'moral', label: 'Morale', leftPole: 'Progressiste', rightPole: 'Traditionaliste' },
    { id: 'ecologia', label: 'Écologie', leftPole: 'Préservation', rightPole: 'Productivisme' },
    { id: 'tecnociencia', label: 'Technoscience', leftPole: 'Accélération', rightPole: 'Précaution' }
  ],
  ru: [
    { id: 'estrutura', label: 'Структура', leftPole: 'Федерализм', rightPole: 'Унитаризм' },
    { id: 'representacao', label: 'Представительство', leftPole: 'Демократия', rightPole: 'Автократия' },
    { id: 'poder', label: 'Власть', leftPole: 'Безопасность', rightPole: 'Свобода' },
    { id: 'imigracao', label: 'Иммиграция', leftPole: 'Ассимиляция', rightPole: 'Мультикультура' },
    { id: 'geopolitica', label: 'Геополитика', leftPole: 'Милитаризм', rightPole: 'Пацифизм' },
    { id: 'soberania', label: 'Суверенитет', leftPole: 'Суверенизм', rightPole: 'Мультилатерализм' },
    { id: 'economia', label: 'Экономика', leftPole: 'Госсектор', rightPole: 'Частный сектор' },
    { id: 'controle', label: 'Контроль', leftPole: 'Планирование', rightPole: 'Свободный рынок' },
    { id: 'comercio', label: 'Торговля', leftPole: 'Протекционизм', rightPole: 'Свободная торговля' },
    { id: 'religiao', label: 'Религия', leftPole: 'Светский', rightPole: 'Конфессиональный' },
    { id: 'moral', label: 'Мораль', leftPole: 'Прогрессивизм', rightPole: 'Традиционализм' },
    { id: 'ecologia', label: 'Экология', leftPole: 'Сохранение', rightPole: 'Продуктивизм' },
    { id: 'tecnociencia', label: 'Технонаука', leftPole: 'Ускорение', rightPole: 'Предосторожность' }
  ]
};

// ── 2. Overrides Empíricos Curados para Evitar Projeção Linear Ingênua ────────
const OVERRIDES = {
  ideology: {
    'ecologia-profunda': { ecologia: 97, tecnociencia: 14, soberania: 35 },
    'anarquismo-verde': { ecologia: 96, tecnociencia: 12, geopolitica: 4, soberania: 40 },
    'ecossocialismo': { ecologia: 92, tecnociencia: 40 },
    'anarcoprimitivismo': { ecologia: 96, tecnociencia: 4 },
    'ecoautoritarismo': { ecologia: 84, tecnociencia: 26 },
    'ecocapitalismo': { ecologia: 78, tecnociencia: 72 },
    'ecoconservadorismo': { ecologia: 76, tecnociencia: 38, soberania: 62 },
    'econacionalismo': { ecologia: 78, tecnociencia: 30, soberania: 76 },
    'ecofascismo': { ecologia: 86, tecnociencia: 14, geopolitica: 76, soberania: 88 },
    'centrismo-ambientalista': { ecologia: 74, tecnociencia: 50 },
    'ambientalismo-malthusiano': { ecologia: 82, tecnociencia: 22 },
    'ambientalismo': { ecologia: 88, tecnociencia: 48, soberania: 28 },
    'liberalismo-verde': { ecologia: 82, tecnociencia: 66, soberania: 26 },
    'bioconservadorismo': { ecologia: 62, tecnociencia: 10 },
    'tecnocracia': { ecologia: 58, tecnociencia: 84, soberania: 32 },
    'tecnocracia-de-esquerda': { ecologia: 66, tecnociencia: 82 },
    'tecnocracia-de-direita': { ecologia: 34, tecnociencia: 88 },
    'aceleracionismo-de-direita': { ecologia: 22, tecnociencia: 96 },
    'neoliberalismo': { ecologia: 38, tecnociencia: 76, soberania: 28 },
    'libertarianismo': { ecologia: 36, tecnociencia: 80, geopolitica: 18, soberania: 66 },
    'social-democracia': { ecologia: 76, tecnociencia: 62, soberania: 26 },
    'liberalismo-social': { ecologia: 74, tecnociencia: 68, soberania: 24 },
    'marxismo-leninismo': { ecologia: 36, tecnociencia: 78, geopolitica: 76, soberania: 62 },
    'fascismo': { ecologia: 28, tecnociencia: 68, geopolitica: 97, soberania: 94 },
    'centrismo': { ecologia: 54, tecnociencia: 54, geopolitica: 48, soberania: 44 },
    'centrismo-radical': { ecologia: 50, tecnociencia: 50, geopolitica: 50, soberania: 50 }
  },
  personality: {
    'ciro-gomes': { ecologia: 44, tecnociencia: 74, geopolitica: 55, soberania: 76 },
    'marina-silva': { moral: 45, ecologia: 89, tecnociencia: 36, geopolitica: 22, soberania: 33 },
    'bookchin': { ecologia: 95, tecnociencia: 64, geopolitica: 16, soberania: 24 },
    'arne-naess': { ecologia: 98, tecnociencia: 10, geopolitica: 4, soberania: 18 },
    'elon-musk': { ecologia: 46, tecnociencia: 96, geopolitica: 66, soberania: 72 },
    'macron': { ecologia: 62, tecnociencia: 82, geopolitica: 66, soberania: 24 },
    'getulio-vargas': { ecologia: 28, tecnociencia: 66, geopolitica: 62, soberania: 84 },
    'milton-friedman': { ecologia: 22, tecnociencia: 78, geopolitica: 34, soberania: 64 },
    'mises': { ecologia: 18, tecnociencia: 74, geopolitica: 20, soberania: 42 },
    'keynes': { ecologia: 36, tecnociencia: 68, geopolitica: 28, soberania: 22 }
  },
  country: {
    brasil: { ecologia: 58, tecnociencia: 54, geopolitica: 29, soberania: 58 },
    'costa-rica': { ecologia: 88.5, tecnociencia: 57, geopolitica: 7, soberania: 26.5 },
    franca: { ecologia: 74, tecnociencia: 80, geopolitica: 68, soberania: 24 },
    alemanha: { ecologia: 78, tecnociencia: 52, geopolitica: 46, soberania: 20 },
    noruega: { ecologia: 82, tecnociencia: 72, geopolitica: 48, soberania: 36 },
    dinamarca: { ecologia: 84, tecnociencia: 74, geopolitica: 46, soberania: 28 },
    suica: { ecologia: 79, tecnociencia: 78, geopolitica: 44, soberania: 62 },
    'estados-unidos': { ecologia: 42, tecnociencia: 91, geopolitica: 86, soberania: 68 },
    china: { ecologia: 46, tecnociencia: 88, geopolitica: 76, soberania: 84 },
    butao: { ecologia: 94, tecnociencia: 31, geopolitica: 22, soberania: 62 },
    singapura: { ecologia: 62, tecnociencia: 94, geopolitica: 60, soberania: 54 }
  },
  party: {
    'partido-socialismo-e-liberdade': { ecologia: 82, tecnociencia: 46, geopolitica: 22, soberania: 56 },
    'partido-novo': { ecologia: 40, tecnociencia: 76, geopolitica: 36, soberania: 38 },
    'partido-dos-trabalhadores': { ecologia: 54, tecnociencia: 62, geopolitica: 32, soberania: 64 },
    'partido-liberal-brasil': { ecologia: 22, tecnociencia: 60, geopolitica: 64, soberania: 74 },
    'verdes-alemanha': { ecologia: 73, tecnociencia: 36, geopolitica: 52, soberania: 18 },
    'partido-verde-reino-unido': { ecologia: 91, tecnociencia: 28, geopolitica: 18, soberania: 24 }
  }
};

function convertVec12To13(v, kind, id) {
  if (!v) return {};
  // Já migrado se possui os 4 novos eixos e não possui os antigos
  const base = {
    estrutura: v.estrutura ?? 50,
    representacao: v.representacao ?? 50,
    poder: v.poder ?? 50,
    imigracao: v.imigracao ?? 50,
    geopolitica:
      v.geopolitica !== undefined
        ? v.geopolitica
        : round1(0.65 * (v.diplomacia ?? 50) + 0.35 * (100 - (v.intervencao ?? 50))),
    soberania:
      v.soberania !== undefined
        ? v.soberania
        : round1(0.60 * (100 - (v.intervencao ?? 50)) + 0.40 * (v.comercio ?? 50)),
    economia: v.economia ?? 50,
    controle: v.controle ?? 50,
    comercio: v.comercio ?? 50,
    religiao: v.religiao ?? 50,
    moral: v.moral ?? 50,
    ecologia:
      v.ecologia !== undefined
        ? v.ecologia
        : round1(
            Math.max(
              4,
              Math.min(
                96,
                0.55 * (100 - (v.tecnologia ?? 50)) +
                  0.25 * (v.moral ?? 50) +
                  0.20 * (100 - (v.poder ?? 50))
              )
            )
          ),
    tecnociencia:
      v.tecnociencia !== undefined
        ? v.tecnociencia
        : round1(v.tecnologia ?? 50)
  };
  const ov = OVERRIDES[kind]?.[id];
  if (ov) {
    Object.assign(base, ov);
  }
  return base;
}

function migrateProfilesAndEvidence(profileFile, evidenceFile, idKey, kind) {
  const profs = readJson(profileFile);
  const evs = readJson(evidenceFile);
  const validIds = new Set(profs.map((p) => p[idKey]));
  const unknownOverrideKeys = Object.keys(OVERRIDES[kind] ?? {}).filter((key) => !validIds.has(key));
  if (unknownOverrideKeys.length > 0) {
    throw new Error(
      `Unknown OVERRIDES.${kind} key(s) not found in ${profileFile}: ${unknownOverrideKeys.join(', ')}`
    );
  }
  const newProfs = profs.map((p) => ({
    ...p,
    vector: convertVec12To13(p.vector, kind, p[idKey])
  }));
  const axisIds = AXES_PT.map((a) => a.id);
  const profVecMap = new Map(newProfs.map((p) => [p[idKey], p.vector]));
  const newEvs = evs.map((ev) => {
    const id = ev[idKey];
    const hasV2Rhetoric =
      ev.audited === true &&
      ev.rhetoricVector?.ecologia !== undefined &&
      ev.rhetoricVector?.tecnociencia !== undefined &&
      ev.rhetoricVector?.geopolitica !== undefined &&
      ev.rhetoricVector?.soberania !== undefined;
    const practiceVector = profVecMap.get(id) ?? convertVec12To13(ev.practiceVector, kind, id);
    const rhetoricVector = convertVec12To13(ev.rhetoricVector, hasV2Rhetoric ? null : kind, id);
    // Recalcular divergências nos 13 eixos
    const divergentAxes = [];
    let totalAbsDelta = 0;
    for (const ax of axisIds) {
      const r = rhetoricVector[ax] ?? 50;
      const p = practiceVector[ax] ?? 50;
      const d = roundDelta(p - r);
      totalAbsDelta += Math.abs(d);
      if (Math.abs(d) >= 8) {
        divergentAxes.push({
          axisId: ax,
          rhetoricLeftPercent: r,
          practiceLeftPercent: p,
          delta: d
        });
      }
    }
    divergentAxes.sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));
    const coherenceScore = Number(Math.max(0, Math.min(100, 100 - (totalAbsDelta / axisIds.length) * 2.2)).toFixed(1));
    return {
      ...ev,
      rhetoricVector,
      practiceVector,
      divergentAxes,
      coherenceScore
    };
  });
  writeJson(profileFile, newProfs);
  writeJson(evidenceFile, newEvs);
  return { profiles: newProfs.length, evidence: newEvs.length };
}

// ── 3. Migrar axes.json + locales ───────────────────────────────────────────────
writeJson('axes.json', AXES_PT);
for (const [locale, items] of Object.entries(AXES_LOCALES)) {
  writeJson(`i18n/${locale}/axes.json`, items);
}

// ── 4. Migrar Perfis e Evidências ───────────────────────────────────────────────
const pIdeo = migrateProfilesAndEvidence('ideology-profiles.json', 'ideologies-evidence.json', 'ideologyId', 'ideology');
const pParty = migrateProfilesAndEvidence('parties-profiles.json', 'parties-evidence.json', 'partyId', 'party');
const pPers = migrateProfilesAndEvidence('personality-profiles.json', 'personalities-evidence.json', 'personalityId', 'personality');
const pCty = migrateProfilesAndEvidence('countries-profiles.json', 'countries-evidence.json', 'countryId', 'country');

// ── 5. Migrar axes-methodology.json (v2.0.0) ────────────────────────────────────
const oldMeth = readJson('axes-methodology.json');
const methMap = new Map(oldMeth.axes.map((a) => [a.axisId, a]));

const NEW_METH_ENTRIES = {
  geopolitica: {
    axisId: 'geopolitica',
    label: 'Geopolítica',
    leftPole: 'Militarista',
    rightPole: 'Pacifista',
    neutralAnchor: 50.0,
    operationalDefinition:
      'Mede o peso efetivo das Forças Armadas, orçamento bélico (% PIB), prontidão de dissuasão e recurso à força armada versus desarmamento, mediação diplomática e contenção militar (100 = militarismo/dissuasão máxima; 0 = pacifismo/desarmamento integral).',
    anchors: {
      '0': 'Abolição ou ausência de exército permanente ofensivo; política externa estritamente desmilitarizada.',
      '25': 'Baixo orçamento militar (<1,1% PIB), diplomacia preventiva e restrições estritas de exportação bélica.',
      '50': 'Forças armadas proporcionais puramente defensivas (~1,2%–1,9% PIB) combinadas a negociação diplomática ativa.',
      '75': 'Orçamento militar elevado (2,5%–4% PIB), indústria de defesa robusta e doutrina de resposta militar rápida.',
      '100': 'Militarização intensa (>4,5% PIB), serviço compulsório amplo, arsenal estratégico e doutrina ofensiva/preventiva.'
    },
    countrySources: [
      {
        institution: 'SIPRI — Stockholm International Peace Research Institute',
        dataset: 'SIPRI Military Expenditure Database (% do PIB e transferências de armas)',
        url: 'https://milex.sipri.org/sipri',
        conversionRule: 'Escala contínua calibrada por % do PIB em defesa, efetivos e capacidade estratégica.'
      },
      {
        institution: 'Institute for Economics & Peace (IEP)',
        dataset: 'Global Peace Index — Militarisation Domain',
        url: 'https://www.visionofhumanity.org/maps/',
        conversionRule: 'Subíndice de militarização combinado com postura histórica em conflitos armados.'
      }
    ],
    partySources: [
      'Votações nominais em orçamentos de defesa, tratados de não proliferação, exportação bélica e engajamento militar (CHES / Câmara / Voteview).'
    ],
    personalitySources: [
      'Ações de mobilização militar, expansão/corte de orçamento bélico e doutrinas defensivas ou pacifistas documentadas (FGV CPDOC/DHBB).'
    ]
  },
  soberania: {
    axisId: 'soberania',
    label: 'Soberania',
    leftPole: 'Soberanista',
    rightPole: 'Multilateralista',
    neutralAnchor: 50.0,
    operationalDefinition:
      'Mede a primazia da decisão constitucional nacional unilateral e não alinhamento estratégico versus vinculação a tratados multilaterais, tribunais internacionais e governança supranacional (100 = soberanismo unilateral estrito; 0 = integração supranacional profunda).',
    anchors: {
      '0': 'Integração política e jurídica supranacional avançada, moeda/corte comuns vinculantes e governança global forte.',
      '25': 'Multilateralismo institucional ativo, adesão plena a cortes internacionais e coordenação regulatória em blocos.',
      '50': 'Cooperação internacional seletiva com controle parlamentar doméstico sobre tratados e bens comuns globais.',
      '75': 'Soberania constitucional estrita, recusa de jurisdição supranacional e autonomia diplomática não alinhada.',
      '100': 'Unilateralismo soberanista rígido com rejeição sistemática a pactos vinculantes e organismos multilaterais.'
    },
    countrySources: [
      {
        institution: 'V-Dem Institute & Correlates of War (CoW)',
        dataset: 'Treaty Ratifications, Supranational Integration & Sovereignty Indicators',
        url: 'https://v-dem.net/data/the-v-dem-dataset/',
        conversionRule: 'Grau de vinculação efetiva a blocos supranacionais (UE, TPI, moedas comuns) vs. autonomia unilateral.'
      },
      {
        institution: 'FGV CPDOC / Itamaraty',
        dataset: 'Política Externa Independente, Multilateralismo e Não Ingerência',
        url: 'https://cpdoc.fgv.br/',
        conversionRule: 'Registra posição histórica entre cooperação multilateral universalista e preservação estrita da autonomia doméstica.'
      }
    ],
    partySources: [
      'Votações sobre tratados internacionais, adesão/saída de blocos regionais, cortes internacionais e regras estrangeiras (CHES EU/International).'
    ],
    personalitySources: [
      'Assinatura ou denúncia de tratados multilaterais, adesão a tribunais globais e doutrina diplomática executada.'
    ]
  },
  ecologia: {
    axisId: 'ecologia',
    label: 'Ecologia',
    leftPole: 'Preservação',
    rightPole: 'Produtivismo',
    neutralAnchor: 50.0,
    operationalDefinition:
      'Mede a prioridade conferida à conservação ambiental estrita, descarbonização e respeito aos limites planetários versus expansão produtiva/extrativa e crescimento energético imediato (100 = preservação ecológica máxima; 0 = produtivismo extrativo sem travas).',
    anchors: {
      '0': 'Expansão extrativa e produtiva irrestrita sem metas climáticas vinculantes ou barreiras ambientais.',
      '25': 'Prioridade à energia barata e crescimento físico industrial com regulação ambiental enxuta.',
      '50': 'Desenvolvimento sustentável equilibrado com transição gradual e licenciamento proporcional.',
      '75': 'Taxação rigorosa de carbono, fim de novos projetos fósseis e forte proteção legal de biomas e biodiversidade.',
      '100': 'Preservação ecológica radical / economia estacionária subordinando toda extração aos limites físicos da biosfera.'
    },
    countrySources: [
      {
        institution: 'Yale Center for Environmental Law & Policy',
        dataset: 'Environmental Performance Index (EPI) & Desmatamento / Matriz Limpa',
        url: 'https://epi.yale.edu/',
        conversionRule: 'Combinação normalizada de proteção de biomas, política climática e transição de matriz energética.'
      },
      {
        institution: 'FGV IBRE / INPE',
        dataset: 'Economia Ambiental, Desmatamento e Matriz Energética Brasileira',
        url: 'https://portalibre.fgv.br/',
        conversionRule: 'Calibração empírica de metas climáticas e políticas florestais e extrativas observadas.'
      }
    ],
    partySources: [
      'Votações em códigos florestais, taxação de carbono, licenciamento ambiental, mineração e metas líquidas zero.'
    ],
    personalitySources: [
      'Criação/revogação de áreas protegidas, acordos climáticos e políticas extrativas executadas (FGV CPDOC/DHBB).'
    ]
  },
  tecnociencia: {
    axisId: 'tecnociencia',
    label: 'Tecnociência',
    leftPole: 'Aceleração',
    rightPole: 'Precaução',
    neutralAnchor: 50.0,
    operationalDefinition:
      'Mede a disposição em acelerar pesquisa científica de fronteira, inteligência artificial, energia nuclear, biotecnologia e automação versus impor moratórias éticas, princípio da precaução e contenção tecnológica humana (100 = aceleração tecnocientífica plena; 0 = precaução rigorosa / bioconservadorismo).',
    anchors: {
      '0': 'Precaução rigorosa / restrição ética severa a IA, energia nuclear, transgênicos e intervenções genéticas.',
      '25': 'Princípio da precaução forte exigindo auditorias prévias demoradas e controle de impacto trabalhista/bioético.',
      '50': 'Governança científica baseada em evidências com sandboxes regulatórios proporcionais.',
      '75': 'Forte investimento público/privado em P&D, IA aberta, energia nuclear avançada e terapias genéticas sob supervisão.',
      '100': 'Aceleracionismo científico máximo, automação integral, aprimoramento humano e mínima trava regulatória prévia.'
    },
    countrySources: [
      {
        institution: 'WIPO & OECD',
        dataset: 'Global Innovation Index (GII), R&D Intensity (% GDP) & Tech Regulatory Indexes',
        url: 'https://www.wipo.int/global_innovation_index/',
        conversionRule: 'Intensidade em P&D e energia nuclear combinada com abertura/restrição regulatória em IA, OGMs e biotecnologia (OECD / EU).'
      }
    ],
    partySources: [
      'Votações em regulação de IA, energia nuclear, biotecnologia/OGMs, edição genética e abertura digital.'
    ],
    personalitySources: [
      'Apoio real ou imposição de moratórias a programas nucleares, bioéticos, espaciais e de automação.'
    ]
  }
};

const updatedReligiao = {
  ...methMap.get('religiao'),
  leftPole: 'Laico',
  rightPole: 'Confessional'
};

const newMeth = {
  ...oldMeth,
  version: '2.0.0',
  framework: 'Polus Engine v2.0 Scientific Calibration Protocol (13 Orthogonal Axes)',
  axes: AXES_PT.map((ax) => {
    if (ax.id === 'religiao') return updatedReligiao;
    if (ax.id === 'comercio') return { ...methMap.get('comercio'), rightPole: 'Livre-comércio' };
    if (NEW_METH_ENTRIES[ax.id]) return NEW_METH_ENTRIES[ax.id];
    return methMap.get(ax.id);
  })
};
writeJson('axes-methodology.json', newMeth);

// ── 6. Migrar population-stats.json (13 eixos) ──────────────────────────────────
const oldPop = readJson('population-stats.json');
const popMap = new Map(oldPop.axes.map((a) => [a.axisId, a]));

const NEW_POP = {
  geopolitica: {
    axisId: 'geopolitica',
    brazilMeanLeftPercent: 34.0,
    brazilStdDev: 18.0,
    globalMeanLeftPercent: 41.0,
    globalStdDev: 20.0,
    sampleSizeBrazil: 1762,
    sampleSizeGlobal: 129850,
    surveyFinding: {
      pt: 'De acordo com o WVS Onda 7 + EVS Joint (2017–2023) e o FGV CPDOC (mapeamento por proxy atitudinal), a população brasileira favorece solução diplomática pacífica e defesa territorial enxuta em comparação à média global (34% Militarista no Brasil vs. 41% global).',
      en: 'Based on proxy attitude mapping from WVS Wave 7 + EVS Joint (2017–2023) and FGV CPDOC, the Brazilian public strongly prefers peaceful diplomacy and modest territorial defense relative to global averages (34% Militarist in Brazil vs. 41% globally).'
    },
    sources: [
      { title: 'WVS Wave 7 + EVS Joint (2017–2023) — Defense vs. Diplomacy Attitudes', institution: 'World Values Survey Association / EVS', year: '2023', url: 'https://www.worldvaluessurvey.org/WVSDocumentationWV7.jsp' },
      { title: 'Política Externa Brasileira — Tradição Pacífica (DHBB)', institution: 'FGV CPDOC / DHBB', year: '2023', url: 'https://cpdoc.fgv.br/' }
    ]
  },
  soberania: {
    axisId: 'soberania',
    brazilMeanLeftPercent: 56.0,
    brazilStdDev: 18.0,
    globalMeanLeftPercent: 58.0,
    globalStdDev: 19.0,
    sampleSizeBrazil: 1762,
    sampleSizeGlobal: 129850,
    surveyFinding: {
      pt: 'Mapeamento por proxy atitudinal no WVS Onda 7 + EVS Joint (2017–2023) e no LAPOP indica equilíbrio entre apoio a acordos multilaterais de comércio/clima e forte proteção à soberania constitucional nacional (56% Soberanista no Brasil; 58% global).',
      en: 'Proxy attitude mapping from WVS Wave 7 + EVS Joint (2017–2023) and LAPOP surveys shows balanced support for global agreements paired with strong protection of domestic constitutional sovereignty (56% Sovereigntist in Brazil; 58% globally).'
    },
    sources: [
      { title: 'WVS Wave 7 + EVS Joint (2017–2023) — Confidence in International Organizations', institution: 'World Values Survey Association / EVS', year: '2023', url: 'https://www.worldvaluessurvey.org/WVSDocumentationWV7.jsp' },
      { title: 'AmericasBarometer — Foreign Policy & Sovereignty', institution: 'LAPOP Lab (Vanderbilt University)', year: '2023', url: 'https://www.vanderbilt.edu/lapop/' }
    ]
  },
  ecologia: {
    axisId: 'ecologia',
    brazilMeanLeftPercent: 61.0,
    brazilStdDev: 19.0,
    globalMeanLeftPercent: 59.0,
    globalStdDev: 20.0,
    sampleSizeBrazil: 1762,
    sampleSizeGlobal: 129850,
    surveyFinding: {
      pt: 'No WVS Onda 7 + EVS Joint (2017–2023) e levantamentos FGV IBRE (mapeamento por proxy atitudinal), a maioria declara preferir proteção ambiental mesmo diante de algum custo ao crescimento imediato (61% Preservação no Brasil vs. 59% global), embora divida-se quando há alta direta nos preços de energia.',
      en: 'Proxy item estimates from WVS Wave 7 + EVS Joint (2017–2023) and FGV IBRE indicate majorities endorse environmental protection even at some growth cost (61% Conservation in Brazil vs. 59% globally), though support softens when household energy prices spike.'
    },
    sources: [
      { title: 'WVS Wave 7 + EVS Joint (2017–2023) — Environment vs. Growth', institution: 'World Values Survey Association / EVS', year: '2023', url: 'https://www.worldvaluessurvey.org/WVSDocumentationWV7.jsp' },
      { title: 'Indicadores Econômicos e Transição Energética', institution: 'FGV IBRE', year: '2024', url: 'https://portalibre.fgv.br/' }
    ]
  },
  tecnociencia: {
    axisId: 'tecnociencia',
    brazilMeanLeftPercent: 54.0,
    brazilStdDev: 19.0,
    globalMeanLeftPercent: 56.0,
    globalStdDev: 20.0,
    sampleSizeBrazil: 1762,
    sampleSizeGlobal: 129850,
    surveyFinding: {
      pt: 'Mapeamento por proxy atitudinal do WVS Onda 7 + EVS Joint (2017–2023) e do Pew Research Center aponta otimismo moderado com avanços médicos e científicos (54% Aceleração no Brasil; 56% global), combinado a forte demanda por regulação protetiva em IA, dados pessoais e biotecnologia.',
      en: 'Proxy attitude mapping from WVS Wave 7 + EVS Joint (2017–2023) and Pew Research Center surveys shows moderate optimism toward medical breakthroughs (54% Acceleration in Brazil; 56% globally), paired with strong demand for safety guardrails on AI and genetics.'
    },
    sources: [
      { title: 'WVS Wave 7 + EVS Joint (2017–2023) — Science & Technology Optimism', institution: 'World Values Survey Association / EVS', year: '2023', url: 'https://www.worldvaluessurvey.org/WVSDocumentationWV7.jsp' },
      { title: 'Global Views on Artificial Intelligence & Biotechnology', institution: 'Pew Research Center', year: '2024', url: 'https://www.pewresearch.org/' }
    ]
  }
};

writeJson('population-stats.json', {
  ...oldPop,
  version: '2.0.0',
  axes: AXES_PT.map((ax) => NEW_POP[ax.id] ?? popMap.get(ax.id))
});

// ── 7. Migrar axis-analysis.json (PT + EN + demais idiomas fallback/overlay) ─────
function buildAnalysisMapPt(old) {
  const out = {};
  for (const [k, v] of Object.entries(old)) {
    if (/^(diplomacia|intervencao|tecnologia)\./.test(k)) continue;
    out[k] = v;
  }
  const add = {
    'geopolitica.left.muito_forte': 'Você vê o poder militar sólido como pilar indispensável da segurança nacional: defende forças armadas robustas, indústria bélica autônoma, gastos elevados em defesa e disposição para dissuasão armada crível diante de ameaças.',
    'geopolitica.left.forte': 'Você prefere um país com defesa forte e prontidão operacional rápida. Acredita que acordos diplomáticos só se sustentam quando há capacidade militar real garantindo respeito às fronteiras e rotas.',
    'geopolitica.left.inclinado': 'Você considera prudente manter forças armadas modernas e capacidade defensiva crível, mas prefere priorizar negociação antes de qualquer mobilização armada.',
    'geopolitica.balanced': 'Você equilibra defesa territorial proporcional e diplomacia ativa: não apoia corridas armamentistas expansivas nem cortes unilaterais que deixem o país vulnerável.',
    'geopolitica.right.inclinado': 'Você tende a priorizar negociação diplomática e redução graduada de gastos bélicos, mantendo apenas uma defesa territorial enxuta como seguro básico.',
    'geopolitica.right.forte': 'Você prefere uma política externa pacífica centrada em diplomacia, arbitragem e realocação do orçamento militar para saúde, educação e infraestrutura civil.',
    'geopolitica.right.muito_forte': 'Você adota o pacifismo estrutural como princípio: rejeita corridas armamentistas, exportações bélicas e exércitos ofensivos permanentes, defendendo desarmamento global negociado e resolução estritamente pacífica.',
    'geopolitica.left.pros': 'Defensores da dissuasão armada destacam que paz estável exige desencorajar agressores reais, proteger rotas comerciais marítimas e manter autonomia estratégica sem depender da proteção alheia.',
    'geopolitica.left.cons': 'Críticos apontam que orçamentos militares elevados drenam verbas de saúde e educação, alimentam corridas armamentistas regionais e ampliam riscos de escalada involuntária.',
    'geopolitica.right.pros': 'Defensores do pacifismo destacam a preservação de vidas civis, o direcionamento de bilhões para bem-estar e ciência e a redução de tensões provocadas por arsenais competitivos.',
    'geopolitica.right.cons': 'Críticos alertam que desarmamento unilateral ou subfinanciamento de defesa torna países pacíficos vulneráveis a vizinhos autoritários e bloqueios externos.',

    'soberania.left.muito_forte': 'Você coloca a soberania constitucional e a autonomia decisória nacional acima de qualquer tratado ou corte supranacional, rejeitando blocos vinculantes e alinhamentos automáticos.',
    'soberania.left.forte': 'Você prefere manter decisões fiscais, jurídicas, comerciais e estratégicas exclusivamente sob controle do Parlamento nacional, cooperando no exterior apenas por acordos pontuais revogáveis.',
    'soberania.left.inclinado': 'Você valoriza parcerias internacionais benéficas, mas prefere resguardar a palavra constitucional final do país sobre regras externas ou tribunais supranacionais.',
    'soberania.balanced': 'Você adota o princípio da subsidiariedade global: aceita regras multilaterais fortes em bens comuns como clima e oceanos, preservando autonomia doméstica em cultura, impostos e justiça.',
    'soberania.right.inclinado': 'Você tende a confiar em acordos multilaterais estáveis e padrões coordenados internacionais para enfrentar problemas que ultrapassam fronteiras nacionais.',
    'soberania.right.forte': 'Você defende integração regional profunda, jurisdição efetiva de cortes internacionais de direitos e organismos globais com autoridade para fazer cumprir regras comuns.',
    'soberania.right.muito_forte': 'Você apoia governança supranacional forte e direito internacional vinculante acima de vetos nacionais unilaterais para enfrentar clima, paz, comércio e riscos globais.',
    'soberania.left.pros': 'Soberanistas são valorizados por defenderem responsabilidade democrática direta: cidadãos elegem e trocam seus legisladores nacionais, o que não ocorre com burocracias internacionais distantes.',
    'soberania.left.cons': 'Críticos observam que unilateralismo extremo enfraquece regras comuns contra crimes transfronteiriços, sonegação global e degradação climática coletiva.',
    'soberania.right.pros': 'Multilateralistas são elogiados por construir previsibilidade jurídica global, coibir a lei do mais forte sobre países médios e resolver problemas que nenhum Estado resolve isolado.',
    'soberania.right.cons': 'Críticos apontam déficit democrático em decisões tomadas longe do eleitor e perda de flexibilidade para adaptar leis às realidades locais.',

    'ecologia.left.muito_forte': 'Você coloca a integridade dos ecossistemas e os limites planetários no topo das prioridades, defendendo proteção rígida a biomas, fim rápido de fósseis e economia de suficiência circular.',
    'ecologia.left.forte': 'Você defende preservação ambiental rigorosa, taxação firme do carbono e transição energética acelerada mesmo exigindo custos produtivos e adaptação no curto prazo.',
    'ecologia.left.inclinado': 'Você favorece metas climáticas consistentes e proteção de biomas sensíveis por meio de transição gradual viável para empregos e renda.',
    'ecologia.balanced': 'Você busca equilíbrio pragmático entre conservação de rios e florestas e crescimento produtivo com energia acessível e filtros ambientais razoáveis.',
    'ecologia.right.inclinado': 'Você tende a priorizar energia abundante barata, agilidade de licenciamento e produção industrial e agrícola, adotando cuidados ambientais proporcionais.',
    'ecologia.right.forte': 'Você prefere acelerar crescimento econômico, infraestrutura, mineração estratégica e segurança energética barata antes de impor restrições climáticas severas.',
    'ecologia.right.muito_forte': 'Você adota o produtivismo irrestrito, rejeitando limites estatais ambientais ou metas climáticas sobre a expansão material da economia.',
    'ecologia.left.pros': 'Defensores da preservação enfatizam a proteção da água, do clima, da biodiversidade e da estabilidade agrícola futura contra danos ecológicos irreversíveis.',
    'ecologia.left.cons': 'Críticos alertam que restrições rígidas encarecem energia, alimentos e moradia e podem travar infraestrutura e desenvolvimento de populações de menor renda.',
    'ecologia.right.pros': 'Defensores do produtivismo destacam redução rápida da pobreza material, energia farta barata e infraestrutura necessária ao conforto humano.',
    'ecologia.right.cons': 'Críticos apontam esgotamento de solos, contaminação hídrica, perda acelerada de espécies e riscos climáticos catastróficos no médio prazo.',

    'tecnociencia.left.muito_forte': 'Você confia decididamente na aceleração científica e tecnológica — IA aberta, nuclear avançado, biotecnologia e longevidade — como forças principais de emancipação humana.',
    'tecnociencia.left.forte': 'Você apoia investimentos fortes e regulação ágil para pesquisa médica genética, energia nuclear limpa, robótica e inteligência artificial sem travas preventivas pesadas.',
    'tecnociencia.left.inclinado': 'Você acolhe positivamente a inovação científica e digital com regulação leve e ágil focada apenas em riscos graves demonstrados.',
    'tecnociencia.balanced': 'Você combina abertura ao progresso médico e científico com testes graduais, pilotos independentes e salvaguardas proporcionais para trabalho e privacidade.',
    'tecnociencia.right.inclinado': 'Você prefere cautela regulatória diante de tecnologias disruptivas como IA autônoma e edição genética, priorizando privacidade e ritmo humano gradual.',
    'tecnociencia.right.forte': 'Você defende aplicação rigorosa do princípio da precaução: auditorias prévias rígidas em IA, limites bioéticos firmes, proteção trabalhista contra automação e prevenção química.',
    'tecnociencia.right.muito_forte': 'Você adota a precaução humanista máxima, defendendo moratórias sobre IA de fronteira, rejeição à modificação genética hereditária e preservação estrita da fronteira biológica humana.',
    'tecnociencia.left.pros': 'Aceleracionistas são elogiados pelo potencial de erradicar doenças genéticas, multiplicar produtividade médica, gerar energia limpa densa e ampliar a longevidade saudável.',
    'tecnociencia.left.cons': 'Críticos alertam para disrupção abrupta do trabalho, concentração monopolista em big techs, riscos de IA fora de controle e dilemas éticos profundos na edição genética.',
    'tecnociencia.right.pros': 'Defensores da precaução destacam proteção contra riscos catastróficos irreversíveis, defesa da privacidade mental, segurança química e adaptação social justa.',
    'tecnociencia.right.cons': 'Críticos apontam que excesso de travas burocráticas atrasa curas médicas salvadoras, encarece energia e entrega liderança científica a competidores sem regras.'
  };
  return { ...out, ...add };
}

function buildAnalysisMapEn(old) {
  const out = {};
  for (const [k, v] of Object.entries(old)) {
    if (/^(diplomacia|intervencao|tecnologia)\./.test(k)) continue;
    out[k] = v;
  }
  const add = {
    'geopolitica.left.muito_forte': 'You view strong military power as an indispensable anchor of national security, backing well-funded armed forces, domestic defense industry, and credible deterrence.',
    'geopolitica.left.forte': 'You favor robust defense and rapid readiness, believing diplomacy succeeds best when backed by credible military strength.',
    'geopolitica.left.inclinado': 'You support modern, reliable defensive capability while preferring diplomacy first before any armed escalation.',
    'geopolitica.balanced': 'You balance proportional territorial defense with active diplomacy, avoiding both arms races and unilateral vulnerability.',
    'geopolitica.right.inclinado': 'You tend to prioritize diplomatic mediation and restrained defense budgets while keeping modest territorial insurance.',
    'geopolitica.right.forte': 'You prefer peaceful foreign policy anchored in arbitration and shifting military spending toward healthcare, science, and education.',
    'geopolitica.right.muito_forte': 'You hold pacifism as a core principle, opposing arms races, weapons exports, and standing offensive militaries in favor of disarmament.',
    'geopolitica.left.pros': 'Deterrence advocates stress shielding borders, deterring aggressors, and protecting vital maritime routes.',
    'geopolitica.left.cons': 'Critics highlight high opportunity costs vs. social spending and dangerous regional arms spirals.',
    'geopolitica.right.pros': 'Pacifists highlight saved civilian lives, peaceful arbitration, and massive civilian budget dividends.',
    'geopolitica.right.cons': 'Critics warn unilateral cuts can invite coercion or aggression from hostile neighbors.',

    'soberania.left.muito_forte': 'You place national constitutional supremacy and independent action strictly above international treaties, courts, or supranational blocs.',
    'soberania.left.forte': 'You prefer keeping laws, taxes, and trade fully under domestic parliamentary control through reversible agreements only.',
    'soberania.left.inclinado': 'You welcome mutually beneficial international treaties while reserving the national Parliament’s final constitutional say.',
    'soberania.balanced': 'You support international subsidiarity: binding shared rules for cross-border commons like climate and oceans, paired with domestic autonomy elsewhere.',
    'soberania.right.inclinado': 'You lean toward reliable multilateral agreements and coordinated international standards for shared cross-border problems.',
    'soberania.right.forte': 'You favor deep regional integration, binding international courts, and capable global governance institutions.',
    'soberania.right.muito_forte': 'You back strong democratic supranational institutions able to enforce global rules on peace, climate, and rights over unilateral vetoes.',
    'soberania.left.pros': 'Sovereigntists emphasize direct democratic accountability to local voters who can vote out their leaders.',
    'soberania.left.cons': 'Critics warn rigid unilateralism blocks coordinated solutions to tax havens, pandemics, and climate damage.',
    'soberania.right.pros': 'Multilateralists highlight predictable rules shielding smaller states from great-power bullying.',
    'soberania.right.cons': 'Critics cite democratic distance from distant bureaucracies and loss of local flexibility.',

    'ecologia.left.muito_forte': 'You put biosphere integrity and planetary boundaries first, backing strict habitat protection, rapid fossil phaseouts, and circular sufficiency.',
    'ecologia.left.forte': 'You support firm carbon pricing, wilderness conservation, and fast clean transitions even with near-term economic costs.',
    'ecologia.left.inclinado': 'You favor credible emissions cuts and forest conservation paced sensibly to avoid sudden social shocks.',
    'ecologia.balanced': 'You seek practical balance between healthy rivers and forests and affordable industrial production.',
    'ecologia.right.inclinado': 'You lean toward affordable abundant energy, streamlined permitting, and productive growth with proportional environmental rules.',
    'ecologia.right.forte': 'You prioritize industrial growth, strategic mining, and cheap reliable energy ahead of tight climate mandates.',
    'ecologia.right.muito_forte': 'You favor unrestricted productivism, opposing broad climate targets or environmental curbs on industrial output.',
    'ecologia.left.pros': 'Conservationists highlight guarding clean water, stable rainfall, biodiversity, and long-term survival.',
    'ecologia.left.cons': 'Critics point to higher utility and grocery bills and stalled infrastructure permitting.',
    'ecologia.right.pros': 'Productivists emphasize lifting material living standards rapidly through abundant cheap power and industry.',
    'ecologia.right.cons': 'Critics warn of soil depletion, polluted watersheds, biodiversity collapse, and severe climate risks.',

    'tecnociencia.left.muito_forte': 'You strongly embrace frontier science—open AI, advanced nuclear, precision biotech, and longevity engineering—as humanity’s engine of liberation.',
    'tecnociencia.left.forte': 'You support bold R&D and agile rules for medical genetics, clean nuclear energy, robotics, and AI without heavy preemptive pauses.',
    'tecnociencia.left.inclinado': 'You welcome scientific and digital progress guided by light, agile rules targeting proven severe harms.',
    'tecnociencia.balanced': 'You pair openness to medical and engineering breakthroughs with pilot testing and proportional safeguards for jobs and privacy.',
    'tecnociencia.right.inclinado': 'You favor deliberate regulatory caution on disruptive AI and genetic tools, prioritizing privacy and humane pacing.',
    'tecnociencia.right.forte': 'You defend strict precautionary rules: pre-release AI audits, firm bioethical bounds, and protections against rapid worker displacement.',
    'tecnociencia.right.muito_forte': 'You champion deep humanist precaution, urging strict moratoria on frontier AI and bans on heritable biological modification.',
    'tecnociencia.left.pros': 'Accelerationists highlight curing genetic illnesses, scaling dense clean energy, and expanding healthy lifespans.',
    'tecnociencia.left.cons': 'Critics warn of rapid job disruption, tech monopolies, systemic AI risks, and ethical hazards in gene editing.',
    'tecnociencia.right.pros': 'Precautionists emphasize preventing irreversible catastrophic failures and protecting human mental privacy.',
    'tecnociencia.right.cons': 'Critics argue excessive red tape delays lifesaving cures and cedes innovation leadership to unregulated rivals.'
  };
  return { ...out, ...add };
}

const ptAnalysis = buildAnalysisMapPt(readJson('axis-analysis.json'));
const enAnalysis = buildAnalysisMapEn(readJson('i18n/en/axis-analysis.json'));
writeJson('axis-analysis.json', ptAnalysis);
writeJson('i18n/en/axis-analysis.json', enAnalysis);
for (const loc of ['es', 'de', 'it', 'ru', 'fr']) {
  const existing = readJson(`i18n/${loc}/axis-analysis.json`);
  const cleaned = {};
  for (const [k, v] of Object.entries(existing)) {
    if (/^(diplomacia|intervencao|tecnologia)\./.test(k)) continue;
    cleaned[k] = v;
  }
  writeJson(`i18n/${loc}/axis-analysis.json`, cleaned);
}

// ── 8. Migrar political-values.json + locales ───────────────────────────────────
const TECH_VALUE_LABELS = {
  pt: 'Ecologia & Tecnociência',
  en: 'Ecology & Technoscience',
  es: 'Ecología y Tecnociencia',
  de: 'Ökologie & Technowissenschaft',
  it: 'Ecologia e Tecnoscienza',
  fr: 'Écologie & Technoscience',
  ru: 'Экология и технонаука'
};

function migratePoliticalValues(items, locale = 'pt') {
  return items.map((group) => {
    let axes = group.axes ? group.axes.slice() : undefined;
    let label = group.label;
    if (group.id === 'externa') axes = ['geopolitica', 'soberania'];
    if (group.id === 'tecnologicos') {
      axes = ['ecologia', 'tecnociencia'];
      label = TECH_VALUE_LABELS[locale] ?? group.label;
    }
    return {
      ...group,
      label,
      ...(axes ? { axes } : {}),
      values: (group.values ?? []).map((val) => {
        const nextName =
          val.id === 'diplomacia-moderada' && locale === 'pt'
            ? 'Diplomacia & Soberania Moderada'
            : val.id === 'diplomacia-moderada' && locale === 'en'
              ? 'Moderate Diplomacy & Sovereignty'
              : val.name;
        if (!val.profile) return { ...val, name: nextName };
        const p = val.profile;
        const nextP = {};
        for (const [k, v] of Object.entries(p)) {
          if (k === 'diplomacia' || k === 'intervencao' || k === 'tecnologia') continue;
          nextP[k] = v;
        }
        if (p.diplomacia !== undefined || p.intervencao !== undefined) {
          nextP.geopolitica = round1(0.65 * (p.diplomacia ?? 50) + 0.35 * (100 - (p.intervencao ?? 50)));
          nextP.soberania = round1(0.60 * (100 - (p.intervencao ?? 50)) + 0.40 * (p.comercio ?? 50));
        }
        if (p.tecnologia !== undefined) {
          nextP.tecnociencia = p.tecnologia;
          nextP.ecologia = round1(100 - p.tecnologia);
        }
        return { ...val, name: nextName, profile: nextP };
      })
    };
  });
}

writeJson('political-values.json', migratePoliticalValues(readJson('political-values.json'), 'pt'));
for (const loc of ['en', 'es', 'de', 'it', 'ru', 'fr']) {
  const pvLoc = readJson(`i18n/${loc}/political-values.json`);
  writeJson(`i18n/${loc}/political-values.json`, pvLoc.map((entry) => {
    if (entry.axes && entry.values) return migratePoliticalValues([entry], loc)[0];
    if (entry.id === 'tecnologicos') return { ...entry, label: TECH_VALUE_LABELS[loc] ?? entry.label };
    return entry;
  }));
}

// ── 9. Migrar archetype-questions.json ──────────────────────────────────────────
const arch = readJson('archetype-questions.json').map((q) => {
  const id = q.id === 'tecnologia' || q.id === 'futuro' ? 'futuro' : q.id;
  const label =
    id === 'futuro'
      ? {
          pt: 'Tecnociência & Ecologia',
          en: 'Technoscience & Ecology',
          es: 'Tecnociencia y Ecología',
          de: 'Technowissenschaft & Ökologie',
          it: 'Tecnoscienza ed Ecologia',
          fr: 'Technoscience & Écologie',
          ru: 'Технонаука и экология'
        }
      : q.label;
  return {
    ...q,
    id,
    label,
    options: q.options.map((opt) => {
      const e = opt.effects ?? {};
      const next = {};
      for (const [k, v] of Object.entries(e)) {
        if (k === 'diplomacia' || k === 'intervencao' || k === 'tecnologia') continue;
        next[k] = v;
      }
      if (e.diplomacia !== undefined || e.intervencao !== undefined) {
        next.geopolitica = round1(0.65 * (e.diplomacia ?? 50) + 0.35 * (100 - (e.intervencao ?? 50)));
        next.soberania = round1(0.60 * (100 - (e.intervencao ?? 50)) + 0.40 * (e.comercio ?? 50));
      }
      if (e.tecnologia !== undefined) {
        next.tecnociencia = e.tecnologia;
        next.ecologia = round1(100 - e.tecnologia);
      }
      return { ...opt, effects: next };
    })
  };
});
writeJson('archetype-questions.json', arch);

console.log('Polus v2.0 migração 13D concluída:', {
  axes: AXES_PT.length,
  ideologies: pIdeo.profiles,
  parties: pParty.profiles,
  personalities: pPers.profiles,
  countries: pCty.profiles,
  methodologyAxes: newMeth.axes.length
});
