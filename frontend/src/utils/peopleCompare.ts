import { parseReligion, parseReligionList, type Religion } from './religion';
import { parseShortResult } from './shortLinks';
import { scorePairArrays } from './vectorCompatibility';
import { AXIS_IDS_V2, upgradeLegacy12VectorTo13 } from './spatialMatcher';

// Comparação entre duas pessoas: /compare/people?an=Você&a=65,32,...&bn=Julia&b=40,51,...
// (a e b = % do polo esquerdo dos 13 eixos, na ordem de RESULT_URL_KEYS; aceita também 12 chaves legadas v1).
export const PEOPLE_COMPARE_PATH = '/compare/people';

// URL de resultado compartilhável Polus v2 (13 eixos):
export const RESULT_URL_KEYS = ['est', 'rep', 'pod', 'imi', 'geo', 'sob', 'eco', 'con', 'com', 'rel', 'mor', 'ecl', 'tec'] as const;

// URL legada de 12 eixos (Polus v1 / links compartilhados anteriormente) para retrocompatibilidade total:
export const LEGACY_URL_KEYS = ['est', 'rep', 'pod', 'imi', 'dip', 'int', 'eco', 'con', 'com', 'rel', 'mor', 'tec'] as const;
const LEGACY_AXIS_IDS = [
  'estrutura', 'representacao', 'poder', 'imigracao', 'diplomacia', 'intervencao',
  'economia', 'controle', 'comercio', 'religiao', 'moral', 'tecnologia'
] as const;

export const MAX_NAME_LENGTH = 40;

// Dois perfis ficam em lados opostos de um eixo quando cada um passa do centro (50%) por pelo menos esta folga,
// cada um para um polo. Ficar perto do centro mas já do outro lado conta: o ponto na trilha cruza a linha do meio.
export const OPPOSITE_SIDE_MARGIN = 2;

export interface PersonResult {
  values: number[];
  /** A religião (a primeira, quando há várias): usada nos ícones e nos valores. */
  religion: Religion | null;
  /** Todas as religiões, separadas por vírgula ("catholic,protestant"), quando o perfil tem mais de uma; o filtro usa todas. */
  religionFilter?: string | null;
}

/** O que vai para a API como preferência religiosa: todas as religiões da pessoa, ou a única. */
export function religionPreference(person: PersonResult): string | null {
  return person.religionFilter ?? person.religion;
}

function personReligion(raw: string | null): Pick<PersonResult, 'religion' | 'religionFilter'> {
  const list = parseReligionList(raw);
  return list.length > 1 ? { religion: list[0], religionFilter: list.join(',') } : { religion: list[0] ?? null };
}

export type ResultLinkProblem = { kind: 'empty' } | { kind: 'missing'; keys: string[] } | { kind: 'invalid'; keys: string[] };

export type ResultLinkParse = ({ ok: true } & PersonResult) | { ok: false; problem: ResultLinkProblem };

/**
 * Lê o link de resultado de qualquer jeito que a pessoa o cole: URL completa, só o caminho
 * (/results?est=...), só a query (?est=... ou est=...), com #âncora, com &amp; ou com espaços em volta.
 * Só importa o que vem depois do "?": domínio, caminho e idioma são ignorados e a ordem das chaves
 * não conta. Chaves desconhecidas passam; faltar um eixo ou trazer valor fora de 0 a 100 é erro.
 */
export function parseResultLink(raw: string): ResultLinkParse {
  const text = raw.trim().replace(/&amp;/gi, '&').replace(/#.*$/, '');
  if (!text) return { ok: false, problem: { kind: 'empty' } };
  const query = text.includes('?') ? text.slice(text.indexOf('?') + 1) : text;
  const params = new URLSearchParams(query);
  const byKey = new Map<string, string>();
  params.forEach((value, key) => byKey.set(key.trim().toLowerCase(), value.trim()));

  const missingV2 = RESULT_URL_KEYS.filter((key) => !byKey.get(key));
  // Link curto do QR do cartão (/r?v=70-80-…&r=c): aceita 13 valores (v2) ou 12 valores (v1 legado).
  if (missingV2.length === RESULT_URL_KEYS.length && byKey.has('v')) {
    const short = parseShortResult(query);
    if (short) return { ok: true, ...short };
    return { ok: false, problem: { kind: 'invalid', keys: ['v'] } };
  }
  if (missingV2.length === 0) {
    const values = RESULT_URL_KEYS.map((key) => Number((byKey.get(key) ?? '').replace(',', '.')));
    const invalid = RESULT_URL_KEYS.filter((_, index) => !Number.isFinite(values[index]) || values[index] < 0 || values[index] > 100);
    if (invalid.length > 0) return { ok: false, problem: { kind: 'invalid', keys: invalid } };
    return { ok: true, values, religion: parseReligion(byKey.get('religion')) };
  }

  // Fallback retrocompatível para URLs antigas de 12 eixos (ex.: dip & int):
  const missingV1 = LEGACY_URL_KEYS.filter((key) => !byKey.get(key));
  if (missingV1.length === 0) {
    const raw12 = LEGACY_URL_KEYS.map((key) => Number((byKey.get(key) ?? '').replace(',', '.')));
    const invalidV1 = LEGACY_URL_KEYS.filter((_, index) => !Number.isFinite(raw12[index]) || raw12[index] < 0 || raw12[index] > 100);
    if (invalidV1.length > 0) return { ok: false, problem: { kind: 'invalid', keys: invalidV1 } };
    const map12 = Object.fromEntries(LEGACY_AXIS_IDS.map((id, i) => [id, raw12[i]]));
    const map13 = upgradeLegacy12VectorTo13(map12);
    const values13 = AXIS_IDS_V2.map((id) => map13[id] ?? 50);
    return { ok: true, values: values13, religion: parseReligion(byKey.get('religion')) };
  }

  return { ok: false, problem: { kind: 'missing', keys: missingV2 } };
}

export interface PeopleCompareLink {
  names: [string, string];
  people: [PersonResult, PersonResult];
}

const round1 = (value: number): number => Math.round(value * 10) / 10;

function parseVector(raw: string | null): number[] | null {
  const values = (raw ?? '').split(',').map((part) => (part.trim() === '' ? Number.NaN : Number(part)));
  if (values.some((value) => !Number.isFinite(value) || value < 0 || value > 100)) return null;
  if (values.length === RESULT_URL_KEYS.length) return values;
  if (values.length === LEGACY_URL_KEYS.length) {
    const map12 = Object.fromEntries(LEGACY_AXIS_IDS.map((id, i) => [id, values[i]]));
    const map13 = upgradeLegacy12VectorTo13(map12);
    return AXIS_IDS_V2.map((id) => map13[id] ?? 50);
  }
  return null;
}

export function cleanName(raw: string | null | undefined, fallback: string): string {
  return (raw ?? '').trim().replace(/\s+/g, ' ').slice(0, MAX_NAME_LENGTH) || fallback;
}

/** "E" para "Enzo"; "EX" para "Enzo Xavier" (e para mais de duas palavras, só as duas primeiras). */
export function personInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean).slice(0, 2);
  return words.map((word) => Array.from(word)[0]).join('').toUpperCase() || '?';
}

/** Primeiro nome, para as etiquetas pequenas ("Enzo" para "Enzo Xavier Santos"). */
export function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] || name;
}

export function peopleCompareUrl({ names, people }: PeopleCompareLink): string {
  const params = new URLSearchParams();
  params.set('an', names[0]);
  params.set('a', people[0].values.map(round1).join(','));
  if (religionPreference(people[0])) params.set('ra', religionPreference(people[0]) as string);
  params.set('bn', names[1]);
  params.set('b', people[1].values.map(round1).join(','));
  if (religionPreference(people[1])) params.set('rb', religionPreference(people[1]) as string);
  return `${PEOPLE_COMPARE_PATH}?${params.toString()}`;
}

/** Null quando o link não traz os dois vetores completos. */
export function parsePeopleCompareUrl(search: string, fallbackNames: [string, string]): PeopleCompareLink | null {
  const params = new URLSearchParams(search);
  const first = parseVector(params.get('a'));
  const second = parseVector(params.get('b'));
  if (!first || !second) return null;
  return {
    names: [cleanName(params.get('an'), fallbackNames[0]), cleanName(params.get('bn'), fallbackNames[1])],
    people: [
      { values: first, ...personReligion(params.get('ra')) },
      { values: second, ...personReligion(params.get('rb')) }
    ]
  };
}

// Compatibilidade entre dois vetores: compartilha a mesma fórmula calibrada de localEngine.
export function pairCompatibility(first: number[], second: number[]): number {
  return scorePairArrays(first, second);
}

/** Vetor médio das duas pessoas, para achar a ideologia que têm em comum. */
export function midpoint(first: number[], second: number[]): number[] {
  const len = Math.min(first.length, second.length);
  return first.slice(0, len).map((value, index) => round1((value + second[index]) / 2));
}
