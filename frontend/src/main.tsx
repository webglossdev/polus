import React, { Suspense, lazy, useEffect, useState, type ReactNode } from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ConsentModal } from './components/editorial/ConsentModal';
import { LANG, langPrefix } from './i18n';
import { pickLocale } from './i18n/pickLocale';
import { checkCurrentHost } from './utils/hostGuard';
import { protectTranslatedText } from './utils/translationDom';
import type { TreeKind, TreeLocale } from './tree/data';
import '@fontsource/manrope/latin-400.css';
import '@fontsource/manrope/latin-500.css';
import '@fontsource/manrope/latin-600.css';
import '@fontsource/manrope/latin-700.css';
import '@fontsource/sora/latin-400.css';
import '@fontsource/sora/latin-500.css';
import '@fontsource/sora/latin-600.css';
import '@fontsource/sora/latin-700.css';
import '@fontsource/sora/latin-800.css';
// Sora e Poppins não têm cirílico: Manrope e Montserrat (subconjunto cirílico, baixado só quando há letras cirílicas) cobrem o russo.
import '@fontsource/manrope/cyrillic-500.css';
import '@fontsource/manrope/cyrillic-600.css';
import '@fontsource/manrope/cyrillic-700.css';
import '@fontsource/manrope/cyrillic-800.css';
import '@fontsource/montserrat/cyrillic-300.css';
import '@fontsource/montserrat/cyrillic-400.css';
import '@fontsource/montserrat/cyrillic-500.css';
import '@fontsource/montserrat/cyrillic-600.css';
import './styles/tokens.css';
import './styles/app.css';
import './styles/results.css';
import './styles/editorial.css';
import './styles/motion.css';
import './styles/observatory-home.css';
import './styles/observatory-flow.css';
import './styles/observatory-dashboard.css';
import './styles/originkit-effects.css';

// Depois de um deploy, uma aba aberta pede blocos com hash antigo que não existem mais.
// Recarrega uma vez para pegar a versão nova; a trava evita laço se o bloco estiver mesmo quebrado.
window.addEventListener('vite:preloadError', (event) => {
  const KEY = 'chunk-reload-at';
  try {
    const last = Number(window.sessionStorage.getItem(KEY) ?? 0);
    if (Date.now() - last > 10_000) {
      event.preventDefault();
      window.sessionStorage.setItem(KEY, String(Date.now()));
      window.location.reload();
    }
  } catch {
    // sessionStorage indisponível: deixa o erro seguir o fluxo normal.
  }
});

// Visualização em teia dos catálogos: /tree/{ideologies|personalities|countries|parties} (e /en/tree/..., /es/tree/..., /de/tree/..., /it/tree/..., /ru/tree/..., /fr/tree/...).
const TreePage = lazy(() => import('./tree/TreePage'));
const TREE_ROUTE = /^\/(en\/|es\/|de\/|it\/|ru\/|fr\/)?tree(?:\/(ideologies|personalities|countries|parties))?\/?$/.exec(window.location.pathname);

function HostAndConsentGate({ children }: { children: ReactNode }) {
  const [hostStatus, setHostStatus] = useState<{ checked: boolean; allowed: boolean; hostname: string }>({
    checked: false,
    allowed: true,
    hostname: typeof window !== 'undefined' ? window.location.hostname : ''
  });

  useEffect(() => {
    let active = true;
    void checkCurrentHost().then((res) => {
      if (!active) return;
      setHostStatus({ checked: true, allowed: res.allowed, hostname: res.hostname });
    });
    return () => {
      active = false;
    };
  }, []);

  if (hostStatus.checked && !hostStatus.allowed) {
    const blocked = pickLocale({
      pt: {
        title: 'Domínio não autorizado',
        desc: `O endereço "${hostStatus.hostname}" não está autorizado na lista hosts.txt desta instância.`
      },
      en: {
        title: 'Unauthorized host',
        desc: `The hostname "${hostStatus.hostname}" is not listed in hosts.txt for this deployment.`
      },
      es: {
        title: 'Dominio no autorizado',
        desc: `El host "${hostStatus.hostname}" no figura en la lista hosts.txt de esta instancia.`
      },
      de: {
        title: 'Nicht autorisierter Host',
        desc: `Der Hostname "${hostStatus.hostname}" ist in der Datei hosts.txt dieser Instanz nicht freigegeben.`
      },
      it: {
        title: 'Host non autorizzato',
        desc: `L’indirizzo "${hostStatus.hostname}" non è elencato nel file hosts.txt di questa istanza.`
      },
      ru: {
        title: 'Неавторизованный домен',
        desc: `Домен «${hostStatus.hostname}» отсутствует в списке hosts.txt для этого развёртывания.`
      },
      fr: {
        title: 'Domaine non autorisé',
        desc: `Le nom d’hôte « ${hostStatus.hostname} » ne figure pas dans le fichier hosts.txt de cette instance.`
      }
    });
    return (
      <main className="e-host-blocked">
        <div className="e-consent-card">
          <p className="e-consent-tag">HTTP 403 · hosts.txt</p>
          <h1>{blocked.title}</h1>
          <p className="e-consent-desc">{blocked.desc}</p>
        </div>
      </main>
    );
  }

  const handleOpenPrivacy = () => {
    if (TREE_ROUTE) {
      window.location.href = `${langPrefix(LANG)}/privacy`;
      return;
    }
    window.dispatchEvent(new CustomEvent('12axes:open-legal', { detail: 'privacy' }));
  };

  return (
    <>
      {children}
      {(!hostStatus.checked || hostStatus.allowed) && (
        <ConsentModal onOpenPrivacy={handleOpenPrivacy} />
      )}
    </>
  );
}

const root = document.getElementById('root') as HTMLElement;
protectTranslatedText(root);
if (LANG !== 'pt' && LANG !== 'en' && !/^\/(?:en|es|de|it|ru|fr)\/?$/.test(window.location.pathname)) {
  void import('./services/localEngine').then((mod) => mod.preloadLocaleData(LANG));
}

ReactDOM.createRoot(root).render(
  <React.StrictMode>
    <ErrorBoundary>
      <HostAndConsentGate>
        {TREE_ROUTE ? (
          <Suspense fallback={null}>
            <TreePage kind={(TREE_ROUTE[2] as TreeKind | undefined) ?? 'ideologies'} locale={TREE_ROUTE[1] ? (TREE_ROUTE[1].slice(0, 2) as TreeLocale) : 'pt'} />
          </Suspense>
        ) : (
          <App />
        )}
      </HostAndConsentGate>
    </ErrorBoundary>
  </React.StrictMode>
);
