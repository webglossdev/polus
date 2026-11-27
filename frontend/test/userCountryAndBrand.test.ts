import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { beforeEach, describe, expect, it } from 'vitest';
import { extractEdgeCountryCode } from '../../scripts/geo.mjs';
import { acceptConsent, revokeConsent } from '../src/utils/consent';
import { loadSavedNationalCountry } from '../src/utils/localScope';
import {
  mapIsoCodeToUserCountry,
  resetUserCountryCacheForTests,
  resolveDefaultUserCountry,
  resolveHelpContextForCountry,
  saveUserCountry,
  USER_COUNTRY_SESSION_KEY
} from '../src/utils/userCountry';
import type { QuestionHelp } from '../src/types/quiz';

describe('Pre-quiz Country IP Detection, Pedagogical Context & Polus Legal Brand Notice', () => {
  beforeEach(() => {
    resetUserCountryCacheForTests();
    const store = new Map<string, string>();
    const sessionMock = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
      removeItem: (k: string) => {
        store.delete(k);
      }
    };
    const localMock = {
      getItem: (k: string) => store.get(`l:${k}`) ?? null,
      setItem: (k: string, v: string) => {
        store.set(`l:${k}`, v);
      },
      removeItem: (k: string) => {
        store.delete(`l:${k}`);
      }
    };
    Object.defineProperty(globalThis, 'window', {
      value: {
        location: { protocol: 'http:', origin: 'http://127.0.0.1' },
        sessionStorage: sessionMock,
        localStorage: localMock,
        dispatchEvent: () => true
      },
      configurable: true
    });
    Object.defineProperty(globalThis, 'document', {
      value: { cookie: '' },
      configurable: true
    });
  });

  it('extracts valid ISO-2 edge headers and rejects anonymous/reserved codes', () => {
    expect(extractEdgeCountryCode({ 'cf-ipcountry': 'pt' })).toBe('PT');
    expect(extractEdgeCountryCode({ 'x-vercel-ip-country': 'US' })).toBe('US');
    expect(extractEdgeCountryCode({ 'cf-ipcountry': 'XX', 'x-country-code': 'BR' })).toBe('BR');
    expect(extractEdgeCountryCode({ 'cf-ipcountry': 'T1' })).toBeNull();
    expect(extractEdgeCountryCode({})).toBeNull();
  });

  it('maps ISO codes and locale/timezone fallbacks to UserCountryId accurately', () => {
    expect(mapIsoCodeToUserCountry('BR')).toBe('brasil');
    expect(mapIsoCodeToUserCountry('PT')).toBe('portugal');
    expect(mapIsoCodeToUserCountry('GB')).toBe('reino-unido');
    expect(mapIsoCodeToUserCountry('CL')).toBe('chile');
    expect(mapIsoCodeToUserCountry('ZZ')).toBeNull();

    expect(resolveDefaultUserCountry('pt', 'America/Sao_Paulo', ['pt-BR'])).toBe('brasil');
    expect(resolveDefaultUserCountry('pt', 'Europe/Lisbon', ['pt-PT'])).toBe('portugal');
    expect(resolveDefaultUserCountry('en', 'America/Toronto', ['en-CA'])).toBe('canada');
  });

  it('syncs selected userCountry with Modo Nacional and wipes on revokeConsent', () => {
    acceptConsent();
    saveUserCountry('portugal', true);
    expect(window.sessionStorage.getItem(USER_COUNTRY_SESSION_KEY)).toBe('portugal');
    expect(loadSavedNationalCountry()).toBe('portugal');

    revokeConsent();
    expect(window.sessionStorage.getItem(USER_COUNTRY_SESSION_KEY)).toBeNull();
    expect(loadSavedNationalCountry()).toBeNull();
  });

  it('resolves tailored regional/global context entries for every selected country', () => {
    const sampleHelp: QuestionHelp = {
      plain: 'Explicação simples.',
      analogy: 'Analogia cotidiana.',
      countryContexts: {
        brasil: 'Contexto Brasil (SUS/Pacto Federativo).',
        portugal: 'Contexto Portugal (SNS/Assembleia).',
        'america-latina': 'Contexto América Latina.',
        europa: 'Contexto União Europeia.',
        global: 'Contexto global padrão.'
      },
      agree: 'Lado A.',
      disagree: 'Lado B.'
    };

    expect(resolveHelpContextForCountry(sampleHelp, 'brasil', 'pt').text).toContain('Contexto Brasil');
    expect(resolveHelpContextForCountry(sampleHelp, 'portugal', 'pt').text).toContain('Contexto Portugal');
    expect(resolveHelpContextForCountry(sampleHelp, 'chile', 'pt').text).toContain('América Latina');
    expect(resolveHelpContextForCountry(sampleHelp, 'alemanha', 'pt').text).toContain('União Europeia');
    expect(resolveHelpContextForCountry(sampleHelp, 'japao', 'pt').text).toContain('Contexto global');
  });

  it('verifies NOTICE.md declares Polus trademark, Brazilian copyright, and AGPLv3 Section 7 terms', () => {
    const noticePath = fileURLToPath(new URL('../../NOTICE.md', import.meta.url));
    expect(existsSync(noticePath)).toBe(true);
    const notice = readFileSync(noticePath, 'utf8');
    expect(notice).toContain('Polus');
    expect(notice).toContain('Section 7');
    expect(notice).toContain('9.610/1998');
    expect(notice).toContain('9.279/1996');
  });
});
