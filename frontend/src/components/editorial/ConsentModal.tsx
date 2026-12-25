import { useEffect, useState } from 'react';
import { LANG, langPrefix } from '../../i18n';
import { pickLocale } from '../../i18n/pickLocale';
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

const CONSENT_COPY = {
  pt: {
    declinedTag: 'ACESSO ENCERRADO',
    declinedTitle: 'Você optou por não aceitar os termos de privacidade',
    declinedBody: 'Nenhum dado pessoal, resultado ou telemetria foi gravado. Se quiser mudar de ideia e acessar o Polus, recarregue a página para responder ao aviso novamente.',
    declinedBtn: 'Voltar ao site e decidir novamente',
    modalTitle: 'Polus · Privacidade & LGPD',
    code: 'LEI Nº 13.709/2018 · ART. 5º & 11º',
    body: 'Opiniões políticas são dados sensíveis. Nada é coletado antes do seu aceite. Ao aceitar, salvamos resultados estatísticos anônimos do quiz, formato, tempo, dispositivo e região aproximada (sem nome, e-mail, CPF ou GPS).',
    privacy: 'Política de Privacidade →',
    terms: 'Termos de Uso →',
    decline: 'Recusar e sair',
    accept: 'Aceitar e continuar'
  },
  en: {
    declinedTag: 'ACCESS DECLINED',
    declinedTitle: 'You declined privacy & telemetry consent',
    declinedBody: 'No personal data, quiz result, or telemetry was saved. If you change your mind and wish to access Polus, reload this page to review the consent notice again.',
    declinedBtn: 'Return & decide again',
    modalTitle: 'Polus · Privacy & LGPD',
    code: 'LGPD ART. 5, II · ART. 11, I',
    body: 'Political opinions are sensitive data. Nothing is collected before your consent. By accepting, we save anonymous quiz statistics, format, time, device info, and approximate region (no name, email, or GPS).',
    privacy: 'Privacy Policy →',
    terms: 'Terms of Use →',
    decline: 'Decline & leave',
    accept: 'Accept & continue'
  },
  es: {
    declinedTag: 'ACCESO CERRADO',
    declinedTitle: 'Decidiste no aceptar el aviso de privacidad',
    declinedBody: 'No se guardaron datos personales, resultados ni telemetría. Si cambias de opinión y quieres acceder a Polus, recarga la página para responder de nuevo.',
    declinedBtn: 'Volver al sitio y decidir de nuevo',
    modalTitle: 'Polus · Privacidad y LGPD',
    code: 'LGPD ART. 5, II · ART. 11, I',
    body: 'Las opiniones políticas son datos sensibles. No se recopila nada antes de tu consentimiento. Al aceptar, guardamos estadísticas anónimas del test, formato, duración, dispositivo y región aproximada (sin nombre, correo ni GPS).',
    privacy: 'Política de Privacidad →',
    terms: 'Términos de Uso →',
    decline: 'Rechazar y salir',
    accept: 'Aceptar y continuar'
  },
  de: {
    declinedTag: 'ZUGRIFF BEENDET',
    declinedTitle: 'Du hast die Datenschutz- und Telemetrie-Einwilligung abgelehnt',
    declinedBody: 'Es wurden keine personenbezogenen Daten, Testergebnisse oder Telemetrie gespeichert. Wenn du dich anders entscheidest, lade die Seite einfach neu.',
    declinedBtn: 'Zurück zur Seite & neu entscheiden',
    modalTitle: 'Polus · Datenschutz & LGPD',
    code: 'LGPD ART. 5, II · ART. 11, I',
    body: 'Politische Meinungen sind sensible Daten. Vor deiner Einwilligung wird nichts erfasst. Mit Zustimmung speichern wir anonyme Quiz-Statistiken, Format, Dauer, Gerät und ungefähre Region (ohne Name, E-Mail oder GPS).',
    privacy: 'Datenschutzrichtlinie →',
    terms: 'Nutzungsbedingungen →',
    decline: 'Ablehnen & verlassen',
    accept: 'Akzeptieren & fortfahren'
  },
  it: {
    declinedTag: 'ACCESSO CHIUSO',
    declinedTitle: 'Hai rifiutato il consenso su privacy e telemetria',
    declinedBody: 'Nessun dato personale, risultato o telemetria è stato salvato. Se cambi idea e vuoi accedere a Polus, ricarica la pagina per rivedere l’informativa.',
    declinedBtn: 'Torna al sito e decidi di nuovo',
    modalTitle: 'Polus · Privacy & LGPD',
    code: 'LGPD ART. 5, II · ART. 11, I',
    body: 'Le opinioni politiche sono dati sensibili. Nulla viene raccolto prima del tuo consenso. Accettando, salviamo statistiche anonime del test, formato, durata, dispositivo e regione approssimativa (senza nome, e-mail o GPS).',
    privacy: 'Informativa sulla Privacy →',
    terms: 'Termini d’Uso →',
    decline: 'Rifiuta ed esci',
    accept: 'Accetta e continua'
  },
  ru: {
    declinedTag: 'ДОСТУП ЗАКРЫТ',
    declinedTitle: 'Вы отклонили согласие на приватность и телеметрию',
    declinedBody: 'Никакие личные данные, результаты или телеметрия не сохранялись. Чтобы пересмотреть решение и открыть Polus, просто перезагрузите страницу.',
    declinedBtn: 'Вернуться и выбрать снова',
    modalTitle: 'Polus · Приватность и LGPD',
    code: 'LGPD СТ. 5, II · СТ. 11, I',
    body: 'Политические взгляды относятся к чувствительным данным. До вашего согласия ничего не собирается. При согласии сохраняется анонимная статистика теста, формат, время, устройство и примерный регион (без имени, почты и GPS).',
    privacy: 'Политика конфиденциальности →',
    terms: 'Условия использования →',
    decline: 'Отклонить и выйти',
    accept: 'Принять и продолжить'
  },
  fr: {
    declinedTag: 'ACCÈS FERMÉ',
    declinedTitle: 'Vous avez refusé le consentement de confidentialité',
    declinedBody: 'Aucune donnée personnelle, aucun résultat ni télémétrie n’a été enregistré. Si vous changez d’avis pour accéder à Polus, rechargez simplement la page.',
    declinedBtn: 'Revenir et décider à nouveau',
    modalTitle: 'Polus · Confidentialité & LGPD',
    code: 'LGPD ART. 5, II · ART. 11, I',
    body: 'Les opinions politiques sont des données sensibles. Rien n’est collecté avant votre accord. En acceptant, nous enregistrons des statistiques anonymes du test, le format, la durée, l’appareil et la région approximative (sans nom, e-mail ni GPS).',
    privacy: 'Politique de confidentialité →',
    terms: 'Conditions d’utilisation →',
    decline: 'Refuser et quitter',
    accept: 'Accepter et continuer'
  }
} as const;

export function ConsentModal({ onOpenPrivacy }: ConsentModalProps) {
  const [consented, setConsented] = useState<boolean>(() => hasConsent());
  const [exitedScreen, setExitedScreen] = useState(false);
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
          <p className="e-consent-tag">{c.declinedTag}</p>
          <h2>{c.declinedTitle}</h2>
          <p className="e-consent-desc">{c.declinedBody}</p>
          <div className="e-consent-actions">
            <button
              type="button"
              className="e-btn e-btn-primary"
              onClick={() => window.location.reload()}
            >
              {c.declinedBtn}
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
