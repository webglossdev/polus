import { useEffect, useState } from 'react';
import { LANG, langPrefix } from '../../i18n';
import { pickLocale } from '../../i18n/pickLocale';
import {
  acceptConsent,
  CONSENT_CHANGED_EVENT,
  declineTelemetryLocalOnly,
  hasConsent,
  isLocalOnlyMode,
  isPrivacyRoute,
  isTermsRoute
} from '../../utils/consent';
import { sendTelemetryEvent, trackConsentedSessionStart } from '../../utils/telemetry';

interface ConsentModalProps {
  onOpenPrivacy?: () => void;
}

const CONSENT_COPY = {
  pt: {
    modalTitle: 'Polus · Privacidade & LGPD',
    code: 'LEI Nº 13.709/2018 · ART. 5º & 11º',
    body: 'Opiniões políticas são dados sensíveis. Nada é coletado antes do seu aceite. Ao aceitar, salvamos estatísticas anônimas do quiz, formato, tempo, dispositivo e região aproximada (sem nome, e-mail, CPF ou GPS). Ao recusar, você usa o quiz localmente, sem telemetria ou armazenamento.',
    privacy: 'Política de Privacidade →',
    terms: 'Termos de Uso →',
    decline: 'Continuar sem telemetria',
    accept: 'Aceitar e continuar'
  },
  en: {
    modalTitle: 'Polus · Privacy & LGPD',
    code: 'LGPD ART. 5, II · ART. 11, I',
    body: 'Political opinions are sensitive data. Nothing is collected before your consent. By accepting, we save anonymous quiz statistics, format, time, device info, and approximate region (no name, email, or GPS). Declining lets you use the quiz locally without telemetry or storage.',
    privacy: 'Privacy Policy →',
    terms: 'Terms of Use →',
    decline: 'Continue without telemetry',
    accept: 'Accept & continue'
  },
  es: {
    modalTitle: 'Polus · Privacidad y LGPD',
    code: 'LGPD ART. 5, II · ART. 11, I',
    body: 'Las opiniones políticas son datos sensibles. No se recopila nada antes de tu consentimiento. Al aceptar, guardamos estadísticas anónimas del test, formato, duración, dispositivo y región aproximada (sin nombre, correo ni GPS). Si rechazas, usas el test localmente, sin telemetría ni almacenamiento.',
    privacy: 'Política de Privacidad →',
    terms: 'Términos de Uso →',
    decline: 'Continuar sin telemetría',
    accept: 'Aceptar y continuar'
  },
  de: {
    modalTitle: 'Polus · Datenschutz & LGPD',
    code: 'LGPD ART. 5, II · ART. 11, I',
    body: 'Politische Meinungen sind sensible Daten. Vor deiner Einwilligung wird nichts erfasst. Mit Zustimmung speichern wir anonyme Quiz-Statistiken, Format, Dauer, Gerät und ungefähre Region (ohne Name, E-Mail oder GPS). Wenn du ablehnst, nutzt du das Quiz lokal ohne Telemetrie oder Speicherung.',
    privacy: 'Datenschutzrichtlinie →',
    terms: 'Nutzungsbedingungen →',
    decline: 'Ohne Telemetrie fortfahren',
    accept: 'Akzeptieren & fortfahren'
  },
  it: {
    modalTitle: 'Polus · Privacy & LGPD',
    code: 'LGPD ART. 5, II · ART. 11, I',
    body: 'Le opinioni politiche sono dati sensibili. Nulla viene raccolto prima del tuo consenso. Accettando, salviamo statistiche anonime del test, formato, durata, dispositivo e regione approssimativa (senza nome, e-mail o GPS). Rifiutando, usi il test in locale, senza telemetria né archiviazione.',
    privacy: 'Informativa sulla Privacy →',
    terms: 'Termini d’Uso →',
    decline: 'Continua senza telemetria',
    accept: 'Accetta e continua'
  },
  ru: {
    modalTitle: 'Polus · Приватность и LGPD',
    code: 'LGPD СТ. 5, II · СТ. 11, I',
    body: 'Политические взгляды относятся к чувствительным данным. До вашего согласия ничего не собирается. При согласии сохраняется анонимная статистика теста, формат, время, устройство и примерный регион (без имени, почты и GPS). При отказе вы можете пройти тест локально, без телеметрии и сохранения данных.',
    privacy: 'Политика конфиденциальности →',
    terms: 'Условия использования →',
    decline: 'Продолжить без телеметрии',
    accept: 'Принять и продолжить'
  },
  fr: {
    modalTitle: 'Polus · Confidentialité & LGPD',
    code: 'LGPD ART. 5, II · ART. 11, I',
    body: 'Les opinions politiques sont des données sensibles. Rien n’est collecté avant votre accord. En acceptant, nous enregistrons des statistiques anonymes du test, le format, la durée, l’appareil et la région approximative (sans nom, e-mail ni GPS). En refusant, vous utilisez le test localement, sans télémétrie ni stockage.',
    privacy: 'Politique de confidentialité →',
    terms: 'Conditions d’utilisation →',
    decline: 'Continuer sans télémétrie',
    accept: 'Accepter et continuer'
  }
} as const;

export function ConsentModal({ onOpenPrivacy }: ConsentModalProps) {
  const [consented, setConsented] = useState<boolean>(() => hasConsent());
  const [localOnly, setLocalOnly] = useState<boolean>(() => isLocalOnlyMode());
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );

  const c = pickLocale(CONSENT_COPY);
  const onLegal = isPrivacyRoute(pathname) || isTermsRoute(pathname);
  const privacyHref = `${langPrefix(LANG)}/privacy`;
  const termsHref = `${langPrefix(LANG)}/terms`;

  useEffect(() => {
    const sync = () => {
      const ok = hasConsent();
      setConsented(ok);
      setLocalOnly(isLocalOnlyMode());
      if (ok) {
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

  if (consented || localOnly || onLegal) return null;

  const handleAccept = () => {
    acceptConsent();
    setConsented(true);
    setLocalOnly(false);
    sendTelemetryEvent('consent_accepted');
    trackConsentedSessionStart();
  };

  const handleDecline = () => {
    declineTelemetryLocalOnly();
    setLocalOnly(true);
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
              <b id="consent-modal-title">{c.modalTitle}</b>
            </span>
            <span className="e-consent-code">{c.code}</span>
          </div>
          <p>{c.body}</p>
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
              {c.privacy}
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
              {c.terms}
            </a>
          </p>
        </div>
        <div className="e-consent-bar-actions">
          <button type="button" className="e-btn e-btn-ghost e-btn-sm" onClick={handleDecline}>
            {c.decline}
          </button>
          <button type="button" className="e-btn e-btn-primary e-btn-sm" onClick={handleAccept}>
            {c.accept}
          </button>
        </div>
      </div>
    </div>
  );
}
