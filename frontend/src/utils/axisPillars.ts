/**
 * Polus Observatory — Taxonomia Canônica em 4 Macro-Pilares para os 13 eixos ortogonais.
 * Elimina grades assimétricas/órfãs em Home, Quiz, Resultados e Comparador.
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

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
