import { afterEach, describe, expect, it, vi } from 'vitest';
import { CONSENT_KEY, CONSENT_VERSION } from './consent';
import { track } from './analytics';

afterEach(() => {
  vi.unstubAllGlobals();
});

function stubWindowWithConsent(extra: Record<string, unknown> = {}) {
  const accepted = JSON.stringify({ status: 'accepted', version: CONSENT_VERSION, acceptedAt: '2026-04-01T00:00:00Z' });
  vi.stubGlobal('window', {
    localStorage: {
      getItem: (key: string) => (key === CONSENT_KEY ? accepted : null),
      setItem: () => {},
      removeItem: () => {}
    },
    ...extra
  });
}

describe('track', () => {
  it('bloqueia disparo sem consentimento explícito (LGPD)', () => {
    const gtag = vi.fn();
    vi.stubGlobal('window', { gtag });
    track('quiz_start', { variant: 'short' });
    expect(gtag).not.toHaveBeenCalled();
  });

  it('chama o gtag com o nome e os parâmetros após consentimento', () => {
    const gtag = vi.fn();
    stubWindowWithConsent({ gtag });
    track('quiz_start', { variant: 'short' });
    expect(gtag).toHaveBeenCalledWith('event', 'quiz_start', { variant: 'short' });
  });

  it('sem gtag (bloqueador de anúncios) não faz nada e não quebra', () => {
    stubWindowWithConsent();
    expect(() => track('quiz_complete')).not.toThrow();
  });

  it('se o gtag falhar, a tela não quebra', () => {
    stubWindowWithConsent({
      gtag: () => {
        throw new Error('bloqueado');
      }
    });
    expect(() => track('quiz_complete')).not.toThrow();
  });
});
