/**
 * Open 12 Axes — LGPD Opt-In Consent & Cookie Gate Manager
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

export const CONSENT_VERSION = '2026-04-lgpd-v1';
export const CONSENT_KEY = 'open12axes_consent';
export const CONSENT_COOKIE = 'open12axes_consent';
export const CONSENT_CHANGED_EVENT = '12axes:consent-changed';

export interface ConsentRecord {
  status: 'accepted';
  version: string;
  acceptedAt: string;
}

const NON_ESSENTIAL_LOCAL_KEYS = [
  CONSENT_KEY,
  '12axes-progress',
  '12axes-last-result',
  '12axes-answer-history-v1',
  '12axes:self-prediction',
  '12axes:paywall',
  '12axes-government-swaps',
  '12axes-government-picks',
  '12axes:buyer-email'
];

const NON_ESSENTIAL_LOCAL_PREFIXES = ['12axes:entitlement:'];

const NON_ESSENTIAL_SESSION_KEYS = [
  '12axes:telemetry-session',
  '12axes:self-prediction',
  '12axes:national-country',
  '12axes:user-country'
];

const COOKIE_MAX_AGE_SECONDS = 180 * 24 * 60 * 60; // 180 dias

let localOnlySession = false;

export function isLocalOnlyMode(): boolean {
  return localOnlySession;
}

function readCookie(name: string): string | null {
  if (typeof document === 'undefined' || !document.cookie) return null;
  const prefix = `${name}=`;
  for (const part of document.cookie.split(';')) {
    const trimmed = part.trim();
    if (trimmed.startsWith(prefix)) {
      try {
        return decodeURIComponent(trimmed.slice(prefix.length));
      } catch {
        return null;
      }
    }
  }
  return null;
}

function writeCookie(name: string, value: string, maxAge: number): void {
  if (typeof document === 'undefined') return;
  const secure = typeof window !== 'undefined' && window.location?.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}

export function getConsentRecord(): ConsentRecord | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage?.getItem(CONSENT_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ConsentRecord> | null;
      if (parsed?.status === 'accepted' && parsed.version === CONSENT_VERSION) {
        return {
          status: 'accepted',
          version: parsed.version,
          acceptedAt: typeof parsed.acceptedAt === 'string' ? parsed.acceptedAt : ''
        };
      }
    }
  } catch {
    // fallback para cookie
  }

  const cookieVal = readCookie(CONSENT_COOKIE);
  if (cookieVal === CONSENT_VERSION) {
    return { status: 'accepted', version: CONSENT_VERSION, acceptedAt: '' };
  }
  return null;
}

export function hasConsent(): boolean {
  return getConsentRecord() !== null;
}

function emitConsentChange(): void {
  if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
    try {
      window.dispatchEvent(new CustomEvent(CONSENT_CHANGED_EVENT));
    } catch {
      // ignora em ambientes legados
    }
  }
}

export function acceptConsent(): ConsentRecord {
  localOnlySession = false;
  const record: ConsentRecord = {
    status: 'accepted',
    version: CONSENT_VERSION,
    acceptedAt: new Date().toISOString()
  };
  if (typeof window !== 'undefined') {
    try {
      window.localStorage?.setItem(CONSENT_KEY, JSON.stringify(record));
    } catch {
      // cookie garante o registro quando localStorage estiver restrito
    }
  }
  writeCookie(CONSENT_COOKIE, CONSENT_VERSION, COOKIE_MAX_AGE_SECONDS);
  emitConsentChange();
  return record;
}

/**
 * Remove todos os registros de consentimento, preferências não essenciais e progresso salvo.
 * Nunca grava marca de recusa — se o usuário voltar ao site, o aviso aparece novamente.
 */
export function clearNonEssentialStorage(): void {
  if (typeof window !== 'undefined') {
    for (const key of NON_ESSENTIAL_LOCAL_KEYS) {
      try {
        window.localStorage?.removeItem(key);
      } catch {
        // ignora erro de acesso ao storage
      }
    }
    try {
      const storage = window.localStorage;
      if (storage && typeof storage.length === 'number' && typeof storage.key === 'function') {
        const toRemove: string[] = [];
        for (let i = 0; i < storage.length; i++) {
          const k = storage.key(i);
          if (k && NON_ESSENTIAL_LOCAL_PREFIXES.some((prefix) => k.startsWith(prefix))) {
            toRemove.push(k);
          }
        }
        for (const k of toRemove) storage.removeItem(k);
      }
    } catch {
      // ignora erro de acesso ao storage
    }
    for (const key of NON_ESSENTIAL_SESSION_KEYS) {
      try {
        window.sessionStorage?.removeItem(key);
      } catch {
        // ignora erro de acesso ao storage
      }
    }
  }
  writeCookie(CONSENT_COOKIE, '', 0);
  emitConsentChange();
}

export function revokeConsent(): void {
  clearNonEssentialStorage();
}

/**
 * Recusa telemetria mantendo a sessão atual em modo local-only (em memória).
 * Limpa armazenamento/cookies não essenciais, não grava nenhuma marca de recusa
 * e emite CONSENT_CHANGED_EVENT para dispensar a barra de consentimento.
 */
export function declineTelemetryLocalOnly(): void {
  localOnlySession = true;
  clearNonEssentialStorage();
}

/**
 * Recusa o consentimento sem salvar bloqueio permanente e retira o usuário da página.
 * Retorna o URL de saída sugerido (para testes e fallback caso `location.replace` seja bloqueado).
 */
export function declineConsentAndExit(): string {
  clearNonEssentialStorage();
  if (typeof window === 'undefined') return 'about:blank';

  let exitTarget = 'about:blank';
  try {
    if (typeof document !== 'undefined' && document.referrer) {
      const refUrl = new URL(document.referrer);
      if ((refUrl.protocol === 'http:' || refUrl.protocol === 'https:') && refUrl.origin !== window.location.origin) {
        exitTarget = refUrl.href;
      }
    }
  } catch {
    exitTarget = 'about:blank';
  }

  try {
    window.location.replace(exitTarget);
  } catch {
    // ambiente de teste ou restrição do navegador
  }
  return exitTarget;
}

export function normalizeLegalPath(pathname: string): string {
  return pathname.replace(/\.html$/, '').replace(/\/+$/, '') || '/';
}

export function isPrivacyRoute(pathname: string): boolean {
  const clean = normalizeLegalPath(pathname);
  return /^\/(?:(?:en|es|de|it|ru|fr)\/)?privacy$/.test(clean);
}

export function isTermsRoute(pathname: string): boolean {
  const clean = normalizeLegalPath(pathname);
  return /^\/(?:(?:en|es|de|it|ru|fr)\/)?terms$/.test(clean);
}
