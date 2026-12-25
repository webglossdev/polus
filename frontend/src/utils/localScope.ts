/**
 * Open 12 Axes — National Scope ("Modo Local": Global <-> Nacional) Catalog & Detection
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import countriesPt from '../../../data/countries.json';
import personalitiesPt from '../../../data/personalities.json';
import personalitiesEvidenceRaw from '../../../data/personalities-evidence.json';
import { hasConsent } from './consent';

export type ResultScope = 'global' | 'national';

export type NationalCountryId =
  | 'brasil'
  | 'estados-unidos'
  | 'reino-unido'
  | 'franca'
  | 'alemanha'
  | 'russia'
  | 'italia'
  | 'espanha'
  | 'china'
  | 'portugal'
  | 'argentina';

export interface NationalCountryOption {
  id: NationalCountryId;
  flagPath: string;
  labelPt: string;
  labelEn: string;
  code: string;
}

export const NATIONAL_SCOPE_SESSION_KEY = '12axes:national-country';

const COUNTRY_META_MAP = new Map(
  (countriesPt as Array<{ id: string; name: string; flagPath: string }>).map((c) => [c.id, c])
);

const COUNTRY_SPECS: Array<{ id: NationalCountryId; labelPt: string; labelEn: string; code: string }> = [
  { id: 'brasil', labelPt: 'Brasil', labelEn: 'Brazil', code: 'BR' },
  { id: 'estados-unidos', labelPt: 'Estados Unidos', labelEn: 'United States', code: 'US' },
  { id: 'portugal', labelPt: 'Portugal', labelEn: 'Portugal', code: 'PT' },
  { id: 'reino-unido', labelPt: 'Reino Unido', labelEn: 'United Kingdom', code: 'UK' },
  { id: 'franca', labelPt: 'França', labelEn: 'France', code: 'FR' },
  { id: 'alemanha', labelPt: 'Alemanha', labelEn: 'Germany', code: 'DE' },
  { id: 'espanha', labelPt: 'Espanha', labelEn: 'Spain', code: 'ES' },
  { id: 'italia', labelPt: 'Itália', labelEn: 'Italy', code: 'IT' },
  { id: 'argentina', labelPt: 'Argentina', labelEn: 'Argentina', code: 'AR' },
  { id: 'russia', labelPt: 'Rússia', labelEn: 'Russia', code: 'RU' },
  { id: 'china', labelPt: 'China', labelEn: 'China', code: 'CN' }
];

export const NATIONAL_COUNTRIES: NationalCountryOption[] = COUNTRY_META_MAP
  ? COUNTRY_SPECS.map((spec) => ({
      ...spec,
      flagPath: COUNTRY_META_MAP.get(spec.id)?.flagPath ?? `/countries/flags/${spec.id}.png`
    }))
  : [];

const BRAZILIAN_PERSONALITY_IDS = new Set(
  (personalitiesEvidenceRaw as Array<{ personalityId: string; brazilian?: boolean }>)
    .filter((entry) => Boolean(entry.brazilian))
    .map((entry) => entry.personalityId)
);

const PERSONALITY_SCOPE_PATTERNS: Record<Exclude<NationalCountryId, 'brasil'>, RegExp> = {
  'estados-unidos':
    /estados unidos|\beua\b|american[oa]|presidente dos eua|senador[a]? dos eua|suprema corte dos eua|new deal|federalist|confederad|vale do sil[ií]cio/i,
  'reino-unido':
    /reino unido|britânic[oa]|inglês|inglesa|escocês|escocesa|primeiro-ministro britânico|inglaterra|grã-bretanha|londres/i,
  franca: /frança|francês|francesa|revolução francesa|república francesa|paris|napoleão/i,
  alemanha: /alemanha|alemã[o]?|prússia|prussian|weimar|chanceler alem|berlim/i,
  russia: /rússia|russo|russa|união soviética|soviétic[oa]|czar|bolchevique|moscou/i,
  italia: /itália|italian[oa]|florença|república romana|império romano|roma|vaticano/i,
  espanha: /espanha|espanhol[a]?|catalunha|castela|madri/i,
  china: /\bchina\b|chinês|chinesa|dinastia qing|república popular da china|pequim/i,
  portugal: /portugal|português|portuguesa|lisboa|estado novo português/i,
  argentina: /argentin[oa]|buenos aires|peronismo/i
};

const PERSONALITIES_BY_COUNTRY = new Map<NationalCountryId, Set<string>>();

function initPersonalityScopes() {
  PERSONALITIES_BY_COUNTRY.set('brasil', BRAZILIAN_PERSONALITY_IDS);
  const allPersonalities = personalitiesPt as Array<{ id: string; role: string; description: string }>;
  for (const [countryId, regex] of Object.entries(PERSONALITY_SCOPE_PATTERNS) as Array<
    [Exclude<NationalCountryId, 'brasil'>, RegExp]
  >) {
    const ids = new Set<string>();
    for (const person of allPersonalities) {
      if (regex.test(`${person.role} ${person.description}`)) {
        ids.add(person.id);
      }
    }
    PERSONALITIES_BY_COUNTRY.set(countryId, ids);
  }
}

initPersonalityScopes();

const COUNTRY_NAME_TAG: Record<NationalCountryId, string> = {
  brasil: '(Brasil)',
  'estados-unidos': '(Estados Unidos)',
  'reino-unido': '(Reino Unido)',
  franca: '(França)',
  alemanha: '(Alemanha)',
  russia: '(Rússia)',
  italia: '(Itália)',
  espanha: '(Espanha)',
  china: '(China)',
  portugal: '(Portugal)',
  argentina: '(Argentina)'
};

const EXPLICIT_COUNTRY_SCOPES: Record<NationalCountryId, Set<string>> = {
  brasil: new Set([
    'brasil',
    'imperio-do-brasil',
    'brasil-republica-velha',
    'brasil-era-vargas',
    'brasil-de-juscelino-kubitschek',
    'brasil-regime-militar',
    'brasil-de-fernando-henrique-cardoso',
    'sao-paulo',
    'rio-de-janeiro',
    'santa-catarina',
    'parana',
    'rio-grande-do-sul',
    'minas-gerais',
    'bahia',
    'pernambuco',
    'ceara',
    'goias'
  ]),
  'estados-unidos': new Set([
    'estados-unidos',
    'porto-rico',
    'eua-new-deal',
    'estados-confederados',
    'eua-guerra-fria',
    'eua-pais-fundador'
  ]),
  'reino-unido': new Set([
    'reino-unido',
    'inglaterra',
    'escocia',
    'pais-de-gales',
    'reino-da-escocia',
    'reino-unido-vitoriano-imperio-britanico',
    'imperio-britanico'
  ]),
  franca: new Set([
    'franca',
    'reino-da-franca',
    'primeira-republica-francesa',
    'imperio-napoleonico',
    'terceira-republica-francesa',
    'comuna-de-paris',
    'franca-de-vichy'
  ]),
  alemanha: new Set([
    'alemanha',
    'baviera',
    'prussia',
    'republica-de-weimar',
    'alemanha-nazista-terceiro-reich',
    'sacro-imperio-romano-germanico',
    'alemanha-oriental',
    'alemanha-ocidental'
  ]),
  russia: new Set([
    'russia',
    'daguestao',
    'imperio-russo-czarista',
    'uniao-sovietica-urss'
  ]),
  italia: new Set([
    'italia',
    'veneto',
    'reino-de-italia',
    'italia-fascista-mussolini',
    'florenca-renascentista',
    'roma-republicana',
    'imperio-romano'
  ]),
  espanha: new Set([
    'espanha',
    'catalunha',
    'madrid',
    'pais-basco',
    'espanha-franquista',
    'espanha-habsburgos',
    'aragao-e-catalunha-anarquistas-revolucao-espanhola'
  ]),
  china: new Set([
    'china',
    'hong-kong',
    'macau',
    'shenzhen',
    'chongqing',
    'china-qing',
    'china-maoista'
  ]),
  portugal: new Set(['portugal', 'portugal-estado-novo', 'imperio-portugues']),
  argentina: new Set(['argentina'])
};

const COUNTRY_SCOPE_SETS = new Map<NationalCountryId, Set<string>>();

function initCountryScopes() {
  const allCountries = countriesPt as Array<{ id: string; name: string }>;
  for (const spec of COUNTRY_SPECS) {
    const id = spec.id;
    const set = new Set<string>(EXPLICIT_COUNTRY_SCOPES[id]);
    const tag = COUNTRY_NAME_TAG[id];
    for (const c of allCountries) {
      if (
        c.id === id ||
        (id === 'brasil' && c.id.startsWith('brasil-')) ||
        (id === 'estados-unidos' && c.id.startsWith('eua-')) ||
        (c.name && c.name.includes(tag))
      ) {
        set.add(c.id);
      }
    }
    COUNTRY_SCOPE_SETS.set(id, set);
  }
}

initCountryScopes();

export function isNationalCountryId(raw: string | null | undefined): raw is NationalCountryId {
  return Boolean(raw && COUNTRY_SPECS.some((c) => c.id === raw));
}

export function getNationalCountryOption(countryId: NationalCountryId, _lang: string): NationalCountryOption {
  return NATIONAL_COUNTRIES.find((c) => c.id === countryId) ?? NATIONAL_COUNTRIES[0];
}

const COUNTRY_LABELS_7: Record<NationalCountryId, Record<'pt' | 'en' | 'es' | 'de' | 'it' | 'ru' | 'fr', string>> = {
  brasil: { pt: 'Brasil', en: 'Brazil', es: 'Brasil', de: 'Brasilien', it: 'Brasile', ru: 'Бразилия', fr: 'Brésil' },
  'estados-unidos': { pt: 'Estados Unidos', en: 'United States', es: 'Estados Unidos', de: 'Vereinigte Staaten', it: 'Stati Uniti', ru: 'США', fr: 'États-Unis' },
  portugal: { pt: 'Portugal', en: 'Portugal', es: 'Portugal', de: 'Portugal', it: 'Portogallo', ru: 'Португалия', fr: 'Portugal' },
  'reino-unido': { pt: 'Reino Unido', en: 'United Kingdom', es: 'Reino Unido', de: 'Vereinigtes Königreich', it: 'Regno Unito', ru: 'Великобритания', fr: 'Royaume-Uni' },
  franca: { pt: 'França', en: 'France', es: 'Francia', de: 'Frankreich', it: 'Francia', ru: 'Франция', fr: 'France' },
  alemanha: { pt: 'Alemanha', en: 'Germany', es: 'Alemania', de: 'Deutschland', it: 'Germania', ru: 'Германия', fr: 'Allemagne' },
  espanha: { pt: 'Espanha', en: 'Spain', es: 'España', de: 'Spanien', it: 'Spagna', ru: 'Испания', fr: 'Espagne' },
  italia: { pt: 'Itália', en: 'Italy', es: 'Italia', de: 'Italien', it: 'Italia', ru: 'Италия', fr: 'Italie' },
  argentina: { pt: 'Argentina', en: 'Argentina', es: 'Argentina', de: 'Argentinien', it: 'Argentina', ru: 'Аргентина', fr: 'Argentine' },
  russia: { pt: 'Rússia', en: 'Russia', es: 'Rusia', de: 'Russland', it: 'Russia', ru: 'Россия', fr: 'Russie' },
  china: { pt: 'China', en: 'China', es: 'China', de: 'China', it: 'Cina', ru: 'Китай', fr: 'Chine' }
};

export function getNationalCountryLabel(countryId: NationalCountryId, lang: string): string {
  const row = COUNTRY_LABELS_7[countryId];
  if (!row) return countryId;
  const norm = lang.toLowerCase().slice(0, 2) as keyof typeof row;
  return row[norm] ?? row.en;
}

export function isPersonalityInNationalScope(personalityId: string, countryId: NationalCountryId): boolean {
  return PERSONALITIES_BY_COUNTRY.get(countryId)?.has(personalityId) ?? false;
}

export function isCountryEntryInNationalScope(entryCountryId: string, countryId: NationalCountryId): boolean {
  return COUNTRY_SCOPE_SETS.get(countryId)?.has(entryCountryId) ?? false;
}

export function isPartyInNationalScope(partyCountryId: string, countryId: NationalCountryId): boolean {
  return COUNTRY_SCOPE_SETS.get(countryId)?.has(partyCountryId) ?? false;
}

const BRAZIL_TIMEZONES = new Set([
  'America/Sao_Paulo',
  'America/Fortaleza',
  'America/Recife',
  'America/Bahia',
  'America/Belem',
  'America/Manaus',
  'America/Cuiaba',
  'America/Campo_Grande',
  'America/Porto_Velho',
  'America/Boa_Vista',
  'America/Maceio',
  'America/Araguaina',
  'America/Santarem',
  'America/Eirunepe',
  'America/Rio_Branco',
  'America/Noronha'
]);

export function detectDefaultNationalCountry(lang: string): NationalCountryId {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone ?? '';
    if (BRAZIL_TIMEZONES.has(tz)) return 'brasil';
    if (tz === 'Europe/Lisbon' || tz === 'Atlantic/Madeira' || tz === 'Atlantic/Azores') return 'portugal';
    if (tz.startsWith('America/Argentina/') || tz === 'America/Buenos_Aires') return 'argentina';
    if (tz === 'Europe/Madrid' || tz === 'Atlantic/Canary') return 'espanha';
    if (tz === 'Europe/Berlin') return 'alemanha';
    if (tz === 'Europe/Paris') return 'franca';
    if (tz === 'Europe/Rome') return 'italia';
    if (tz === 'Europe/Moscow' || tz === 'Europe/Samara' || tz === 'Asia/Yekaterinburg') return 'russia';
    if (tz === 'Europe/London') return 'reino-unido';
    if (tz === 'Asia/Shanghai' || tz === 'Asia/Chongqing' || tz === 'Asia/Hong_Kong') return 'china';
    if (
      tz === 'America/New_York' ||
      tz === 'America/Chicago' ||
      tz === 'America/Denver' ||
      tz === 'America/Los_Angeles' ||
      tz === 'America/Phoenix' ||
      tz === 'America/Anchorage' ||
      tz === 'Pacific/Honolulu'
    ) {
      return 'estados-unidos';
    }
  } catch {
    // fallback para navegador/locale
  }

  try {
    const navLang = (typeof navigator !== 'undefined' ? navigator.language : '').toLowerCase();
    if (navLang === 'pt-br' || navLang.startsWith('pt-br')) return 'brasil';
    if (navLang === 'pt-pt') return 'portugal';
    if (navLang === 'es-ar') return 'argentina';
    if (navLang === 'en-gb') return 'reino-unido';
    if (navLang === 'en-us') return 'estados-unidos';
  } catch {
    // fallback para lang
  }

  if (lang.startsWith('pt')) return 'brasil';
  if (lang.startsWith('es')) return 'espanha';
  if (lang.startsWith('de')) return 'alemanha';
  if (lang.startsWith('fr')) return 'franca';
  if (lang.startsWith('it')) return 'italia';
  if (lang.startsWith('ru')) return 'russia';
  return 'estados-unidos';
}

export function loadSavedNationalCountry(): NationalCountryId | null {
  if (typeof window === 'undefined') return null;
  try {
    const val = window.sessionStorage?.getItem(NATIONAL_SCOPE_SESSION_KEY);
    return isNationalCountryId(val) ? val : null;
  } catch {
    return null;
  }
}

export function saveNationalCountry(countryId: NationalCountryId): void {
  if (typeof window === 'undefined' || !hasConsent()) return;
  try {
    window.sessionStorage?.setItem(NATIONAL_SCOPE_SESSION_KEY, countryId);
  } catch {
    // storage opcional
  }
}
