/**
 * Todos os itens-base do corpus da Fase 3 (260 = 13 eixos x 20), na mesma seleção usada
 * por apply-phase3-questions-audit.mjs. Módulo separado para que scripts de apoio
 * (extração, verificação) possam ler o corpus sem executar o gerador.
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */
import { GROUP_1 } from './group1-institutional.mjs';
import { GROUP_2 } from './group2-diplomacy-borders.mjs';
import { GROUP_2B_GEO_SOB } from './group2b-geopolitica-soberania.mjs';
import { GROUP_3 } from './group3-economy.mjs';
import { GROUP_4 } from './group4-society-tech.mjs';
import { GROUP_4B_ECL_TEC } from './group4b-ecologia-tecnociencia.mjs';

export const AXIS_ORDER = [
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

export const RAW_ALL = [
  ...GROUP_1,
  ...GROUP_2.filter((q) => q.axisId === 'imigracao'),
  ...GROUP_2B_GEO_SOB,
  ...GROUP_3,
  ...GROUP_4.filter((q) => q.axisId === 'religiao' || q.axisId === 'moral'),
  ...GROUP_4B_ECL_TEC
];
