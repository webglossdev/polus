import fs from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  acceptConsent,
  CONSENT_CHANGED_EVENT,
  CONSENT_COOKIE,
  CONSENT_KEY,
  declineConsentAndExit,
  declineTelemetryLocalOnly,
  hasConsent,
  isLocalOnlyMode,
  isPrivacyRoute,
  isTermsRoute,
  revokeConsent
} from '../src/utils/consent';
import { saveNationalCountry, NATIONAL_SCOPE_SESSION_KEY } from '../src/utils/localScope';

function installMockBrowser(referrer = '') {
  const lsMap = new Map<string, string>();
  const ssMap = new Map<string, string>();
  let cookieJar = '';
  let replacedWith: string | null = null;

  const mockStorage = (map: Map<string, string>) => ({
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => void map.set(k, v),
    removeItem: (k: string) => void map.delete(k)
  });

  vi.stubGlobal('window', {
    localStorage: mockStorage(lsMap),
    sessionStorage: mockStorage(ssMap),
    location: {
      protocol: 'http:',
      origin: 'http://localhost:5179',
      replace: (url: string) => {
        replacedWith = url;
      }
    },
    dispatchEvent: () => true
  });

  vi.stubGlobal('document', {
    referrer,
    get cookie() {
      return cookieJar;
    },
    set cookie(raw: string) {
      const [kv] = raw.split(';');
      const eq = kv.indexOf('=');
      if (eq === -1) return;
      const name = kv.slice(0, eq).trim();
      const val = kv.slice(eq + 1).trim();
      if (/Max-Age=0/i.test(raw) || val === '') {
        cookieJar = '';
      } else {
        cookieJar = `${name}=${val}`;
      }
    }
  });

  return {
    lsMap,
    ssMap,
    getCookieJar: () => cookieJar,
    getReplacedWith: () => replacedWith
  };
}

describe('LGPD consent manager', () => {
  beforeEach(() => {
    installMockBrowser();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('starts unconsented and persists versioned consent upon acceptance', () => {
    expect(hasConsent()).toBe(false);
    acceptConsent();
    expect(hasConsent()).toBe(true);
    const stored = globalThis.window.localStorage.getItem(CONSENT_KEY);
    expect(stored).toContain('"status":"accepted"');
    expect(document.cookie).toContain(CONSENT_COOKIE);
  });

  it('clears non-essential data with no permanent refusal lock on decline and ejects off-site', () => {
    const env = installMockBrowser('https://duckduckgo.com/');
    acceptConsent();
    env.lsMap.set('12axes-progress', '{}');
    env.lsMap.set('12axes:self-prediction', '{}');

    const target = declineConsentAndExit();
    expect(hasConsent()).toBe(false);
    expect(env.lsMap.size).toBe(0);
    expect(env.getCookieJar()).toBe('');
    expect(target).toBe('https://duckduckgo.com/');
    expect(env.getReplacedWith()).toBe('https://duckduckgo.com/');
  });

  it('falls back to about:blank when referrer is absent or same-origin', () => {
    const env = installMockBrowser('http://localhost:5179/compare');
    acceptConsent();
    const target = declineConsentAndExit();
    expect(hasConsent()).toBe(false);
    expect(target).toBe('about:blank');
    expect(env.getReplacedWith()).toBe('about:blank');
  });

  it('supports Art. 18 revocation cleanly', () => {
    acceptConsent();
    expect(hasConsent()).toBe(true);
    revokeConsent();
    expect(hasConsent()).toBe(false);
  });

  it('identifies privacy and terms routes across languages', () => {
    expect(isPrivacyRoute('/privacy')).toBe(true);
    expect(isPrivacyRoute('/en/privacy.html')).toBe(true);
    expect(isPrivacyRoute('/es/privacy/')).toBe(true);
    expect(isPrivacyRoute('/ideologies')).toBe(false);
    expect(isTermsRoute('/terms')).toBe(true);
    expect(isTermsRoute('/fr/terms')).toBe(true);
    expect(isTermsRoute('/de/terms.html')).toBe(true);
    expect(isTermsRoute('/it/terms/')).toBe(true);
  });

  it('ignores malformed consent cookies without throwing URIError and blocks pre-consent national-scope writes', () => {
    const env = installMockBrowser();
    document.cookie = `${CONSENT_COOKIE}=%E0%A4%A`;
    expect(() => hasConsent()).not.toThrow();
    expect(hasConsent()).toBe(false);

    saveNationalCountry('brasil');
    expect(env.ssMap.get(NATIONAL_SCOPE_SESSION_KEY)).toBeUndefined();
  });

  it('supports non-blocking local-only mode without writing cookies or storage', () => {
    const env = installMockBrowser();
    const events: string[] = [];
    vi.stubGlobal('window', {
      ...globalThis.window,
      dispatchEvent: (e: Event) => {
        events.push(e.type);
        return true;
      }
    });

    acceptConsent();
    env.lsMap.set('12axes-progress', '{}');
    env.lsMap.set('12axes:self-prediction', '{}');
    env.ssMap.set('12axes:telemetry-session', 'abc');
    events.length = 0;

    declineTelemetryLocalOnly();
    expect(hasConsent()).toBe(false);
    expect(isLocalOnlyMode()).toBe(true);
    expect(env.lsMap.size).toBe(0);
    expect(env.ssMap.size).toBe(0);
    expect(env.getCookieJar()).toBe('');
    expect(events).toContain(CONSENT_CHANGED_EVENT);
    expect(env.getReplacedWith()).toBeNull();

    acceptConsent();
    expect(isLocalOnlyMode()).toBe(false);
    expect(hasConsent()).toBe(true);
  });
});

async function runSiteGuard(pathname: string, host = 'polus.webglossdev.tech', withRevokeHost = false) {
  const scriptPath = path.resolve(__dirname, '../public/site-guard.js');
  const scriptSource = fs.readFileSync(scriptPath, 'utf8');

  const lsMap = new Map<string, string>();
  const ssMap = new Map<string, string>();
  let cookieJar = '';
  const elementsById = new Map<string, Record<string, unknown>>();
  const appended: Array<Record<string, unknown>> = [];

  const makeEl = (tag: string): Record<string, unknown> => {
    let _id = '';
    let _innerHTML = '';
    return {
      tagName: tag.toUpperCase(),
      style: { cssText: '' },
      get id() {
        return _id;
      },
      set id(val: string) {
        _id = val;
        if (val) elementsById.set(val, this);
      },
      get innerHTML() {
        return _innerHTML;
      },
      set innerHTML(val: string) {
        _innerHTML = val;
        if (val.includes('id="sg-accept"')) elementsById.set('sg-accept', makeEl('button'));
        if (val.includes('id="sg-decline"')) elementsById.set('sg-decline', makeEl('button'));
        if (val.includes('id="sg-toggle-consent"')) elementsById.set('sg-toggle-consent', makeEl('button'));
      },
      addEventListener: vi.fn(),
      appendChild: vi.fn(),
      remove: vi.fn()
    };
  };

  if (withRevokeHost) {
    const revokeEl = makeEl('div');
    revokeEl.id = 'privacy-consent-controls';
    elementsById.set('privacy-consent-controls', revokeEl);
  }

  const mockWindow = {
    localStorage: {
      getItem: (k: string) => lsMap.get(k) ?? null,
      setItem: (k: string, v: string) => void lsMap.set(k, v),
      removeItem: (k: string) => void lsMap.delete(k)
    },
    sessionStorage: {
      getItem: (k: string) => ssMap.get(k) ?? null,
      setItem: (k: string, v: string) => void ssMap.set(k, v),
      removeItem: (k: string) => void ssMap.delete(k)
    },
    location: {
      protocol: 'https:',
      host,
      hostname: host,
      pathname,
      origin: `https://${host}`,
      replace: vi.fn()
    },
    innerWidth: 1280,
    innerHeight: 800,
    dispatchEvent: () => true
  };

  const mockDocument = {
    readyState: 'complete',
    referrer: '',
    documentElement: { lang: 'pt-BR' },
    body: {
      innerHTML: '',
      appendChild: (el: Record<string, unknown>) => {
        appended.push(el);
        if (typeof el.id === 'string' && el.id) {
          elementsById.set(el.id, el);
        }
      }
    },
    createElement: (tag: string) => makeEl(tag),
    getElementById: (id: string) => elementsById.get(id) ?? null,
    addEventListener: vi.fn(),
    get cookie() {
      return cookieJar;
    },
    set cookie(raw: string) {
      cookieJar = raw;
    }
  };

  vi.stubGlobal('window', mockWindow);
  vi.stubGlobal('document', mockDocument);
  vi.stubGlobal('navigator', { userAgent: 'Vitest', language: 'pt-BR', maxTouchPoints: 0 });
  vi.stubGlobal('screen', { width: 1280, height: 800 });
  vi.stubGlobal('fetch', vi.fn(() => Promise.resolve({ ok: false, text: () => Promise.resolve('') })));

  new Function(scriptSource)();
  for (let i = 0; i < 6; i++) {
    await Promise.resolve();
  }

  return {
    scriptSource,
    elementsById,
    appended
  };
}

describe('public/site-guard.js legal route unblocking & host fallback', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('includes polus.webglossdev.tech and www.polus.webglossdev.tech in FALLBACK_HOSTS without HTTP 403 block', async () => {
    for (const host of ['polus.webglossdev.tech', 'www.polus.webglossdev.tech']) {
      const res = await runSiteGuard('/dados', host);
      expect(res.scriptSource).toContain(`'${host}'`);
      expect(res.elementsById.has('lgpd-consent-gate')).toBe(true);
      expect(res.appended.some((el) => String(el.innerHTML).includes('HTTP 403'))).toBe(false);
    }
  });

  it('exempts privacy and terms routes across languages from #lgpd-consent-gate while keeping inline revoke controls', async () => {
    for (const legalPath of [
      '/privacy',
      '/privacy/',
      '/en/privacy',
      '/es/privacy.html',
      '/terms',
      '/terms/',
      '/de/terms',
      '/it/terms',
      '/ru/terms',
      '/fr/terms.html'
    ]) {
      const res = await runSiteGuard(legalPath, 'polus.webglossdev.tech', true);
      expect(res.elementsById.has('lgpd-consent-gate')).toBe(false);
      expect(String(res.elementsById.get('privacy-consent-controls')?.innerHTML ?? '')).toContain('sg-toggle-consent');
    }
  });

  it('keeps #lgpd-consent-gate active on non-legal static pages', async () => {
    for (const nonLegalPath of ['/', '/dados', '/como-funciona', '/en/ideologies']) {
      const res = await runSiteGuard(nonLegalPath, 'polus.webglossdev.tech');
      expect(res.elementsById.has('lgpd-consent-gate')).toBe(true);
    }
  });
});
