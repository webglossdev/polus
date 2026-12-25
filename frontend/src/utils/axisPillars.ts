/**
 * Polus Observatory — Taxonomia Canônica em 4 Macro-Pilares para os 13 eixos ortogonais.
 * Elimina grades assimétricas/órfãs em Home, Quiz, Resultados e Comparador.
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import type { Lang } from '../i18n';
import { resolveLang7 } from '../i18n/pickLocale';

export type AxisPillarId = 'estado' | 'economia' | 'mundo' | 'futuro';

export interface AxisPillar {
  id: AxisPillarId;
  roman: 'I' | 'II' | 'III' | 'IV';
  labelPt: string;
  labelEn: string;
  shortPt: string;
  shortEn: string;
  descPt: string;
  descEn: string;
  axisIds: readonly string[];
}

export const AXIS_PILLARS: readonly AxisPillar[] = [
  {
    id: 'estado',
    roman: 'I',
    labelPt: 'Estado & Poder',
    labelEn: 'State & Power',
    shortPt: 'Estado',
    shortEn: 'State',
    descPt: 'Arquitetura federativa, legitimidade democrática e limites coercitivos sobre liberdades civis.',
    descEn: 'Territorial distribution, democratic accountability, and civil liberties vs. state coercion.',
    axisIds: ['estrutura', 'representacao', 'poder']
  },
  {
    id: 'economia',
    roman: 'II',
    labelPt: 'Economia & Mercado',
    labelEn: 'Economy & Markets',
    shortPt: 'Economia',
    shortEn: 'Economy',
    descPt: 'Propriedade produtiva, coordenação regulatória e grau de abertura ao comércio externo.',
    descEn: 'Productive ownership, regulatory direction vs. price discovery, and external trade regime.',
    axisIds: ['economia', 'controle', 'comercio']
  },
  {
    id: 'mundo',
    roman: 'III',
    labelPt: 'Fronteiras & Mundo',
    labelEn: 'Borders & World',
    shortPt: 'Mundo',
    shortEn: 'World',
    descPt: 'Coesão cultural migratória, dissuasão militar e soberania frente a blocos supranacionais.',
    descEn: 'Cultural integration policy, military deterrence, and national vs. multilateral authority.',
    axisIds: ['imigracao', 'geopolitica', 'soberania']
  },
  {
    id: 'futuro',
    roman: 'IV',
    labelPt: 'Cultura & Futuro',
    labelEn: 'Culture & Future',
    shortPt: 'Futuro',
    shortEn: 'Future',
    descPt: 'Laicidade institucional, costumes sociais, preservação ecológica e governança tecnocientífica.',
    descEn: 'Church-state separation, social norms, ecological limits, and scientific-technological governance.',
    axisIds: ['religiao', 'moral', 'ecologia', 'tecnociencia']
  }
];

export const AXIS_SHORT_CODE: Record<string, string> = {
  estrutura: 'EST',
  representacao: 'REP',
  poder: 'POD',
  imigracao: 'IMI',
  geopolitica: 'GEO',
  soberania: 'SOB',
  economia: 'ECO',
  controle: 'CON',
  comercio: 'COM',
  religiao: 'REL',
  moral: 'MOR',
  ecologia: 'ECL',
  tecnociencia: 'TEC'
};

export function findPillarForAxis(axisId: string): AxisPillar {
  return AXIS_PILLARS.find((p) => p.axisIds.includes(axisId)) ?? AXIS_PILLARS[0];
}

const PILLAR_I18N: Record<Lang, Record<AxisPillarId, { label: string; short: string; desc: string }>> = {
  pt: {
    estado: { label: AXIS_PILLARS[0].labelPt, short: AXIS_PILLARS[0].shortPt, desc: AXIS_PILLARS[0].descPt },
    economia: { label: AXIS_PILLARS[1].labelPt, short: AXIS_PILLARS[1].shortPt, desc: AXIS_PILLARS[1].descPt },
    mundo: { label: AXIS_PILLARS[2].labelPt, short: AXIS_PILLARS[2].shortPt, desc: AXIS_PILLARS[2].descPt },
    futuro: { label: AXIS_PILLARS[3].labelPt, short: AXIS_PILLARS[3].shortPt, desc: AXIS_PILLARS[3].descPt }
  },
  en: {
    estado: { label: AXIS_PILLARS[0].labelEn, short: AXIS_PILLARS[0].shortEn, desc: AXIS_PILLARS[0].descEn },
    economia: { label: AXIS_PILLARS[1].labelEn, short: AXIS_PILLARS[1].shortEn, desc: AXIS_PILLARS[1].descEn },
    mundo: { label: AXIS_PILLARS[2].labelEn, short: AXIS_PILLARS[2].shortEn, desc: AXIS_PILLARS[2].descEn },
    futuro: { label: AXIS_PILLARS[3].labelEn, short: AXIS_PILLARS[3].shortEn, desc: AXIS_PILLARS[3].descEn }
  },
  es: {
    estado: { label: 'Estado y Poder', short: 'Estado', desc: 'Arquitectura territorial, legitimidad democrática y límites coercitivos sobre las libertades civiles.' },
    economia: { label: 'Economía y Mercado', short: 'Economía', desc: 'Propiedad productiva, dirección regulatoria frente al mercado y grado de apertura comercial.' },
    mundo: { label: 'Fronteras y Mundo', short: 'Mundo', desc: 'Integración migratoria, disuasión militar y soberanía nacional frente a bloques multilaterales.' },
    futuro: { label: 'Cultura y Futuro', short: 'Futuro', desc: 'Laicidad estatal, valores sociales, límites ecológicos y gobernanza tecnocientífica.' }
  },
  de: {
    estado: { label: 'Staat & Macht', short: 'Staat', desc: 'Territoriale Gewaltenteilung, demokratische Kontrolle und Freiheitsrechte gegenüber Staatszwang.' },
    economia: { label: 'Wirtschaft & Markt', short: 'Wirtschaft', desc: 'Eigentumsordnung, Regulierung gegenüber Preisbildung und Öffnung zum Außenhandel.' },
    mundo: { label: 'Grenzen & Welt', short: 'Welt', desc: 'Migrationsintegration, militärische Abschreckung und nationale Souveränität gegenüber Bündnissen.' },
    futuro: { label: 'Kultur & Zukunft', short: 'Zukunft', desc: 'Trennung von Kirche und Staat, Gesellschaftsnormen, Ökologie und Technikregulierung.' }
  },
  it: {
    estado: { label: 'Stato e Potere', short: 'Stato', desc: 'Assetto territoriale, legittimità democratica e limiti coercitivi sulle libertà civili.' },
    economia: { label: 'Economia e Mercato', short: 'Economia', desc: 'Proprietà produttiva, direzione regolatoria vs. mercato e apertura agli scambi esteri.' },
    mundo: { label: 'Confini e Mondo', short: 'Mondo', desc: 'Integrazione migratoria, deterrenza militare e sovranità nazionale rispetto ai blocchi multilaterali.' },
    futuro: { label: 'Cultura e Futuro', short: 'Futuro', desc: 'Laicità delle istituzioni, costumi sociali, limiti ecologici e governance tecnoscientifica.' }
  },
  ru: {
    estado: { label: 'Государство и власть', short: 'Власть', desc: 'Территориальное устройство, демократическая легитимность и границы государственного принуждения.' },
    economia: { label: 'Экономика и рынок', short: 'Экономика', desc: 'Формы собственности, государственное регулирование или свободный рынок и внешняя торговля.' },
    mundo: { label: 'Границы и мир', short: 'Мир', desc: 'Миграционная политика, военное сдерживание и суверенитет перед многосторонними союзами.' },
    futuro: { label: 'Культура и будущее', short: 'Будущее', desc: 'Светскость, общественные нормы, экологические пределы и регулирование технологий.' }
  },
  fr: {
    estado: { label: 'État & Pouvoir', short: 'État', desc: 'Architecture territoriale, légitimité démocratique et limites coercitives face aux libertés civiles.' },
    economia: { label: 'Économie & Marché', short: 'Économie', desc: 'Propriété productive, pilotage public ou libre marché et degré d’ouverture commerciale.' },
    mundo: { label: 'Frontières & Monde', short: 'Monde', desc: 'Intégration migratoire, dissuasion militaire et souveraineté face aux blocs multilatéraux.' },
    futuro: { label: 'Culture & Avenir', short: 'Avenir', desc: 'Laïcité institutionnelle, mœurs sociales, limites écologiques et gouvernance technoscientifique.' }
  }
};

export function getPillarText(pillar: AxisPillar, lang: string): { label: string; short: string; desc: string } {
  return PILLAR_I18N[resolveLang7(lang)][pillar.id];
}
