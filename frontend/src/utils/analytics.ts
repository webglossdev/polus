import { hasConsent } from './consent';

type Gtag = (command: 'event', name: string, params?: Record<string, string | number | boolean>) => void;

/**
 * Emite métricas anônimas de uso somente após consentimento explícito do usuário (LGPD).
 */
export function track(name: string, params?: Record<string, string | number | boolean>): void {
  if (!hasConsent()) return;
  try {
    const gtag = (window as unknown as { gtag?: Gtag }).gtag;
    if (typeof gtag === 'function') gtag('event', name, params);
  } catch {
    // métrica nunca pode interromper o fluxo
  }
}
