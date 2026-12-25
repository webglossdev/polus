/**
 * Polus (12 Axes) — Pre-Quiz User Country Preference, IP Auto-Selection & Pedagogical Context Mapping
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import { pickLocale } from '../i18n/pickLocale';
import type { QuestionContextRegion, QuestionHelp } from '../types/quiz';
import { hasConsent } from './consent';
import { saveNationalCountry, type NationalCountryId } from './localScope';

export type UserCountryId =
  | 'brasil'
  | 'portugal'
  | 'estados-unidos'
  | 'argentina'
  | 'chile'
  | 'colombia'
  | 'mexico'
  | 'uruguai'
  | 'canada'
  | 'reino-unido'
  | 'espanha'
  | 'franca'
  | 'alemanha'
  | 'italia'
  | 'suica'
  | 'russia'
  | 'china'
  | 'japao'
  | 'outro';

export interface UserCountryOption {
  id: UserCountryId;
  isoCode: string;
  labelPt: string;
  labelEn: string;
  contextRegion: QuestionContextRegion;
  nationalScopeId: NationalCountryId | null;
}

export const USER_COUNTRY_SESSION_KEY = '12axes:user-country';

export const USER_COUNTRIES: UserCountryOption[] = [
  { id: 'brasil', isoCode: 'BR', labelPt: 'Brasil', labelEn: 'Brazil', contextRegion: 'brasil', nationalScopeId: 'brasil' },
  { id: 'portugal', isoCode: 'PT', labelPt: 'Portugal', labelEn: 'Portugal', contextRegion: 'portugal', nationalScopeId: 'portugal' },
  { id: 'estados-unidos', isoCode: 'US', labelPt: 'Estados Unidos', labelEn: 'United States', contextRegion: 'estados-unidos', nationalScopeId: 'estados-unidos' },
  { id: 'reino-unido', isoCode: 'GB', labelPt: 'Reino Unido', labelEn: 'United Kingdom', contextRegion: 'reino-unido', nationalScopeId: 'reino-unido' },
  { id: 'argentina', isoCode: 'AR', labelPt: 'Argentina', labelEn: 'Argentina', contextRegion: 'america-latina', nationalScopeId: 'argentina' },
  { id: 'chile', isoCode: 'CL', labelPt: 'Chile', labelEn: 'Chile', contextRegion: 'america-latina', nationalScopeId: null },
  { id: 'colombia', isoCode: 'CO', labelPt: 'Colômbia', labelEn: 'Colombia', contextRegion: 'america-latina', nationalScopeId: null },
  { id: 'mexico', isoCode: 'MX', labelPt: 'México', labelEn: 'Mexico', contextRegion: 'america-latina', nationalScopeId: null },
  { id: 'uruguai', isoCode: 'UY', labelPt: 'Uruguai', labelEn: 'Uruguay', contextRegion: 'america-latina', nationalScopeId: null },
  { id: 'canada', isoCode: 'CA', labelPt: 'Canadá', labelEn: 'Canada', contextRegion: 'estados-unidos', nationalScopeId: null },
  { id: 'espanha', isoCode: 'ES', labelPt: 'Espanha', labelEn: 'Spain', contextRegion: 'europa', nationalScopeId: 'espanha' },
  { id: 'franca', isoCode: 'FR', labelPt: 'França', labelEn: 'France', contextRegion: 'europa', nationalScopeId: 'franca' },
  { id: 'alemanha', isoCode: 'DE', labelPt: 'Alemanha', labelEn: 'Germany', contextRegion: 'europa', nationalScopeId: 'alemanha' },
  { id: 'italia', isoCode: 'IT', labelPt: 'Itália', labelEn: 'Italy', contextRegion: 'europa', nationalScopeId: 'italia' },
  { id: 'suica', isoCode: 'CH', labelPt: 'Suíça', labelEn: 'Switzerland', contextRegion: 'europa', nationalScopeId: null },
  { id: 'russia', isoCode: 'RU', labelPt: 'Rússia', labelEn: 'Russia', contextRegion: 'global', nationalScopeId: 'russia' },
  { id: 'china', isoCode: 'CN', labelPt: 'China', labelEn: 'China', contextRegion: 'global', nationalScopeId: 'china' },
  { id: 'japao', isoCode: 'JP', labelPt: 'Japão', labelEn: 'Japan', contextRegion: 'global', nationalScopeId: null },
  { id: 'outro', isoCode: 'XX', labelPt: 'Outro país / Internacional', labelEn: 'Other country / International', contextRegion: 'global', nationalScopeId: null }
];

const BY_ID = new Map<UserCountryId, UserCountryOption>(USER_COUNTRIES.map((c) => [c.id, c]));
const BY_ISO = new Map<string, UserCountryId>([
  ...USER_COUNTRIES.map((c): [string, UserCountryId] => [c.isoCode, c.id]),
  ['UK', 'reino-unido']
]);

let inMemoryUserCountry: UserCountryId | null = null;
let manuallyOverridden = false;

export function isUserCountryId(raw: string | null | undefined): raw is UserCountryId {
  return typeof raw === 'string' && BY_ID.has(raw as UserCountryId);
}

export function getUserCountryOption(id: UserCountryId): UserCountryOption {
  return BY_ID.get(id) ?? BY_ID.get('outro')!;
}

export function getUserCountryLabel(id: UserCountryId, lang: string): string {
  const opt = getUserCountryOption(id);
  const loc = lang.toLowerCase().slice(0, 2);
  if (loc === 'pt') return opt.labelPt;
  if (loc === 'en') return opt.labelEn;
  if (opt.id === 'outro') {
    return pickLocale(
      {
        pt: 'Outro país / Internacional',
        en: 'Other country / International',
        es: 'Otro país / Internacional',
        de: 'Anderes Land / International',
        it: 'Altro paese / Internazionale',
        ru: 'Другая страна / Международный',
        fr: 'Autre pays / International'
      },
      lang
    );
  }
  try {
    const intlTag = loc === 'es' ? 'es' : `${loc}-${loc.toUpperCase()}`;
    const display = new Intl.DisplayNames([intlTag, 'en'], { type: 'region' }).of(opt.isoCode);
    if (display) return display;
  } catch {
    // fallback to EN
  }
  return opt.labelEn;
}

export function mapIsoCodeToUserCountry(isoCode: string | null | undefined): UserCountryId | null {
  if (!isoCode) return null;
  const clean = isoCode.trim().toUpperCase();
  return BY_ISO.get(clean) ?? null;
}

export function resolveDefaultUserCountry(
  lang: string,
  timeZone?: string | null,
  languages?: readonly string[]
): UserCountryId {
  const tz = (
    timeZone ??
    (typeof Intl !== 'undefined' ? Intl.DateTimeFormat().resolvedOptions().timeZone : '') ??
    ''
  ).toLowerCase();

  if (/sao_paulo|fortaleza|recife|belem|manaus|bahia|cuiaba|porto_velho|rio_branco|maceio|aracaju|campo_grande|boa_vista|santarem/.test(tz)) {
    return 'brasil';
  }
  if (/lisbon|madeira|azores/.test(tz)) return 'portugal';
  if (/london/.test(tz)) return 'reino-unido';
  if (/buenos_aires|cordoba|argentina/.test(tz)) return 'argentina';
  if (/santiago/.test(tz)) return 'chile';
  if (/bogota/.test(tz)) return 'colombia';
  if (/mexico_city|monterrey|cancun|tijuana/.test(tz)) return 'mexico';
  if (/montevideo/.test(tz)) return 'uruguai';
  if (/toronto|vancouver|montreal|winnipeg|halifax/.test(tz)) return 'canada';
  if (/new_york|chicago|denver|los_angeles|phoenix|detroit|anchorage|honolulu/.test(tz)) return 'estados-unidos';
  if (/madrid/.test(tz)) return 'espanha';
  if (/paris/.test(tz)) return 'franca';
  if (/berlin/.test(tz)) return 'alemanha';
  if (/rome/.test(tz)) return 'italia';
  if (/zurich/.test(tz)) return 'suica';
  if (/moscow|yekaterinburg|novosibirsk|vladivostok/.test(tz)) return 'russia';
  if (/shanghai|beijing/.test(tz)) return 'china';
  if (/tokyo/.test(tz)) return 'japao';

  const navLangs =
    languages ??
    (typeof navigator !== 'undefined'
      ? navigator.languages ?? (navigator.language ? [navigator.language] : [])
      : []);

  for (const tag of navLangs) {
    const lower = tag.toLowerCase();
    const parts = lower.split('-');
    if (parts.length > 1) {
      const mapped = mapIsoCodeToUserCountry(parts[1]);
      if (mapped && mapped !== 'outro') return mapped;
    }
  }

  const l = lang.toLowerCase();
  if (l.startsWith('pt')) return 'brasil';
  if (l.startsWith('en')) return 'estados-unidos';
  if (l.startsWith('ru')) return 'russia';
  if (l.startsWith('fr')) return 'franca';
  if (l.startsWith('de')) return 'alemanha';
  if (l.startsWith('it')) return 'italia';
  if (l.startsWith('es')) return 'espanha';
  return 'outro';
}

export function loadUserCountry(lang: string): UserCountryId {
  if (inMemoryUserCountry) return inMemoryUserCountry;
  if (typeof window !== 'undefined') {
    try {
      const saved = window.sessionStorage?.getItem(USER_COUNTRY_SESSION_KEY);
      if (isUserCountryId(saved)) {
        inMemoryUserCountry = saved;
        return saved;
      }
    } catch {
      // ignora restrição de storage
    }
  }
  return resolveDefaultUserCountry(lang);
}

export function saveUserCountry(id: UserCountryId, markManual = true): void {
  if (!isUserCountryId(id)) return;
  inMemoryUserCountry = id;
  if (markManual) {
    manuallyOverridden = true;
  }
  const opt = getUserCountryOption(id);
  if (opt.nationalScopeId && hasConsent()) {
    saveNationalCountry(opt.nationalScopeId);
  }
  if (typeof window !== 'undefined' && hasConsent()) {
    try {
      window.sessionStorage?.setItem(USER_COUNTRY_SESSION_KEY, id);
    } catch {
      // ignora restrição de storage
    }
  }
}

export function hasManualUserCountryOverride(): boolean {
  return manuallyOverridden;
}

export function resetUserCountryCacheForTests(): void {
  inMemoryUserCountry = null;
  manuallyOverridden = false;
}

export async function detectUserCountryFromIp(
  lang: string
): Promise<{ countryId: UserCountryId; source: 'ip' | 'locale' }> {
  const fallback = loadUserCountry(lang);
  if (manuallyOverridden || typeof fetch !== 'function') {
    return { countryId: fallback, source: 'locale' };
  }
  try {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 1600) : null;
    const response = await fetch('/api/geo', {
      method: 'GET',
      cache: 'no-store',
      signal: controller?.signal
    });
    if (timer) clearTimeout(timer);
    if (!response.ok) {
      return { countryId: fallback, source: 'locale' };
    }
    const data = (await response.json()) as { countryCode?: string | null } | null;
    const mapped = mapIsoCodeToUserCountry(data?.countryCode);
    if (mapped && !manuallyOverridden) {
      saveUserCountry(mapped, false);
      return { countryId: mapped, source: 'ip' };
    }
  } catch {
    // fallback silencioso offline/local
  }
  return { countryId: fallback, source: 'locale' };
}

export function resolveHelpContextForCountry(
  help: QuestionHelp,
  countryId: UserCountryId,
  lang: string
): { text: string | null; region: QuestionContextRegion; countryLabel: string } {
  const opt = getUserCountryOption(countryId);
  const region = opt.contextRegion;
  const label = getUserCountryLabel(opt.id, lang);
  const ctxMap = help.countryContexts;
  if (!ctxMap) {
    return { text: null, region, countryLabel: label };
  }
  const text = ctxMap[region] ?? ctxMap.global ?? null;
  return { text, region, countryLabel: label };
}
