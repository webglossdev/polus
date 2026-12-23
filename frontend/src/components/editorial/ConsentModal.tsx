import { useEffect, useState } from 'react';
import { LANG, langPrefix } from '../../i18n';
import {
  acceptConsent,
  CONSENT_CHANGED_EVENT,
  declineConsentAndExit,
  hasConsent,
  isPrivacyRoute,
  isTermsRoute
} from '../../utils/consent';
import { sendTelemetryEvent, trackConsentedSessionStart } from '../../utils/telemetry';

interface ConsentModalProps {
  onOpenPrivacy?: () => void;
}

export function ConsentModal({ onOpenPrivacy }: ConsentModalProps) {
  const [consented, setConsented] = useState<boolean>(() => hasConsent());
  const [exitedScreen, setExitedScreen] = useState(false);
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );

  const isPt = LANG === 'pt';
  const onLegal = isPrivacyRoute(pathname) || isTermsRoute(pathname);
  const privacyHref = `${langPrefix(LANG)}/privacy`;
  const termsHref = `${langPrefix(LANG)}/terms`;

  useEffect(() => {
    const sync = () => {
      const ok = hasConsent();
      setConsented(ok);
      if (ok) {
        setExitedScreen(false);
        trackConsentedSessionStart();
      }
    };
    const syncPath = () => {
      if (typeof window !== 'undefined') {
        setPathname(window.location.pathname);
      }
    };
    const onOpenLegal = (event: Event) => {
      const detail = (event as CustomEvent<unknown>).detail;
      if (detail === 'privacy' || detail === 'terms') {
        setPathname(`${langPrefix(LANG)}/${detail}`);
      }
    };
    if (hasConsent()) {
      trackConsentedSessionStart();
    }
    window.addEventListener(CONSENT_CHANGED_EVENT, sync);
    window.addEventListener('popstate', syncPath);
    window.addEventListener('12axes:route-changed', syncPath);
    window.addEventListener('12axes:open-legal', onOpenLegal);
    return () => {
      window.removeEventListener(CONSENT_CHANGED_EVENT, sync);
      window.removeEventListener('popstate', syncPath);
      window.removeEventListener('12axes:route-changed', syncPath);
      window.removeEventListener('12axes:open-legal', onOpenLegal);
    };
  }, []);

  if (exitedScreen) {
    return (
      <div className="e-consent-exited" role="status" aria-live="polite">
        <div className="e-consent-card">
          <p className="e-consent-tag">{isPt ? 'ACESSO ENCERRADO' : 'ACCESS DECLINED'}</p>
          <h2>{isPt ? 'Você optou por não aceitar os termos de privacidade' : 'You declined privacy & telemetry consent'}</h2>
          <p className="e-consent-desc">
            {isPt
              ? 'Nenhum dado pessoal, resultado ou telemetria foi gravado. Se quiser mudar de ideia e acessar o Polus, recarregue a página para responder ao aviso novamente.'
              : 'No personal data, quiz result, or telemetry was saved. If you change your mind and wish to access Polus, reload this page to review the consent notice again.'}
          </p>
          <div className="e-consent-actions">
            <button
              type="button"
              className="e-btn e-btn-primary"
              onClick={() => window.location.reload()}
            >
              {isPt ? 'Voltar ao site e decidir novamente' : 'Return & decide again'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (consented || onLegal) return null;

  const handleAccept = () => {
    acceptConsent();
    setConsented(true);
    setExitedScreen(false);
    sendTelemetryEvent('consent_accepted');
    trackConsentedSessionStart();
  };

  const handleDecline = () => {
    declineConsentAndExit();
    setExitedScreen(true);
  };

  return (
    <div
      className="e-consent-bar"
      role="region"
      aria-live="polite"
      aria-labelledby="consent-modal-title"
    >
      <div className="e-consent-bar-inner">
        <div className="e-consent-bar-copy">
          <div className="e-consent-bar-head">
            <span className="e-consent-brand">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <polygon points="12,2.2 18.9,5.1 21.8,12 18.9,18.9 12,21.8 5.1,18.9 2.2,12 5.1,5.1" opacity=".48" />
                <line x1="12" y1="3" x2="12" y2="21" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" />
              </svg>
              <b id="consent-modal-title">{isPt ? 'Polus · Privacidade & LGPD' : 'Polus · Privacy & LGPD'}</b>
            </span>
            <span className="e-consent-code">{isPt ? 'LEI Nº 13.709/2018 · ART. 5º & 11º' : 'LGPD ART. 5, II · ART. 11, I'}</span>
          </div>
          <p>
            {isPt
              ? 'Opiniões políticas são dados sensíveis. Nada é coletado antes do seu aceite. Ao aceitar, salvamos resultados estatísticos anônimos do quiz, formato, tempo, dispositivo e região aproximada (sem nome, e-mail, CPF ou GPS).'
              : 'Political opinions are sensitive data. Nothing is collected before your consent. By accepting, we save anonymous quiz statistics, format, time, device info, and approximate region (no name, email, or GPS).'}
          </p>
          <p className="e-consent-bar-links">
            <a
              href={privacyHref}
              onClick={(event) => {
                if (onOpenPrivacy) {
                  event.preventDefault();
                  setPathname(privacyHref);
                  onOpenPrivacy();
                }
              }}
            >
              {isPt ? 'Política de Privacidade →' : 'Privacy Policy →'}
            </a>
            {' · '}
            <a
              href={termsHref}
              onClick={(event) => {
                if (typeof window !== 'undefined' && !/^\/(?:(?:en|es|de|it|ru|fr)\/)?tree(?:\/|$)/.test(pathname)) {
                  event.preventDefault();
                  setPathname(termsHref);
                  window.dispatchEvent(new CustomEvent('12axes:open-legal', { detail: 'terms' }));
                }
              }}
            >
              {isPt ? 'Termos de Uso →' : 'Terms of Use →'}
            </a>
          </p>
        </div>
        <div className="e-consent-bar-actions">
          <button type="button" className="e-btn e-btn-ghost e-btn-sm" onClick={handleDecline}>
            {isPt ? 'Recusar e sair' : 'Decline & leave'}
          </button>
          <button type="button" className="e-btn e-btn-primary e-btn-sm" onClick={handleAccept}>
            {isPt ? 'Aceitar e continuar' : 'Accept & continue'}
          </button>
        </div>
      </div>
    </div>
  );
}
