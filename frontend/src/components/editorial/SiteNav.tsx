import { Children, cloneElement, isValidElement, useEffect, useRef, type AnchorHTMLAttributes, type ReactNode } from 'react';
import { LANG, langPrefix, setLang, t, type Lang } from '../../i18n';
import { PARTIES_ENABLED } from '../../utils/partyLogos';

export function getHowItWorksHref(lang: Lang = LANG): string {
  return lang === 'en' ? '/en/how-it-works' : '/como-funciona';
}

function isHowItWorksPath(): boolean {
  if (typeof window === 'undefined') return false;
  const normalized = window.location.pathname.replace(/\.html$/, '').replace(/\/+$/, '') || '/';
  return normalized === '/como-funciona' || normalized === '/en/how-it-works' || normalized === '/how-it-works';
}

export function HowItWorksLink({
  current,
  className,
  onClick
}: {
  current?: boolean;
  className?: string;
  onClick?: () => void;
}) {
  const isCurrent = current ?? isHowItWorksPath();
  return (
    <a
      href={getHowItWorksHref(LANG)}
      className={className}
      aria-current={isCurrent ? 'page' : undefined}
      onClick={onClick}
    >
      {t.navHow}
    </a>
  );
}

export const BREADCRUMB_HOME: Record<Lang, string> = {
  pt: 'Início',
  en: 'Home',
  es: 'Inicio',
  de: 'Startseite',
  it: 'Home',
  ru: 'Главная',
  fr: 'Accueil'
};

/** Links dos catálogos e da comparação, na mesma ordem do menu das páginas estáticas. */
export function CatalogLinks({ current, showCompare = true }: { current?: 'compare'; showCompare?: boolean }) {
  const prefix = langPrefix(LANG);
  return (
    <>
      <a href={`${prefix}/books`}>{t.navBooks}</a>
      <a href={`${prefix}/ideologies`}>{t.navIdeologies}</a>
      <a href={`${prefix}/personalities`}>{t.navPersonalities}</a>
      <a href={`${prefix}/countries`}>{t.navCountries}</a>
      {PARTIES_ENABLED && <a href={`${prefix}/parties`}>{t.navParties}</a>}
      {/* Na própria /compare o link fica sem destino: recarregar apagaria os perfis escolhidos. */}
      {current === 'compare' ? (
        <a aria-current="page">{t.navCompare}</a>
      ) : (
        showCompare && <a href={`${prefix}/compare`}>{t.navCompare}</a>
      )}
    </>
  );
}

const LANG_OPTIONS: { code: Lang; label: string; short: string }[] = [
  { code: 'pt', label: 'Português', short: 'PT' },
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'es', label: 'Español', short: 'ES' },
  { code: 'fr', label: 'Français', short: 'FR' },
  { code: 'ru', label: 'Русский', short: 'RU' },
  { code: 'it', label: 'Italiano', short: 'IT' },
  { code: 'de', label: 'Deutsch', short: 'DE' }
];

const LangGlobeIcon = () => (
  <svg className="e-lang-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    <circle cx="12" cy="12" r="9" />
    <path d="M3.6 9h16.8M3.6 15h16.8" />
    <path d="M12 3a13.5 13.5 0 0 1 0 18a13.5 13.5 0 0 1 0-18Z" />
  </svg>
);

/**
 * Seletor de idioma compacto: ícone monocromático de globo, sigla e seta; ao abrir, a lista dos idiomas. Ocupa o mesmo
 * espaço com qualquer número de idiomas. Clicar fora ou apertar Esc fecha.
 */
export function LangToggle() {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const close = (event: Event) => {
      const details = ref.current;
      if (!details?.open) return;
      if (event instanceof KeyboardEvent ? event.key === 'Escape' : !details.contains(event.target as Node)) details.open = false;
    };
    // O clique dentro do seletor não chega aqui (stopPropagation, para não fechar o menu do celular); qualquer outro fecha a lista.
    document.addEventListener('click', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('click', close);
      document.removeEventListener('keydown', close);
    };
  }, []);
  const current = LANG_OPTIONS.find((option) => option.code === LANG) ?? LANG_OPTIONS[0];
  return (
    <details className="e-lang" ref={ref} onClick={(event) => event.stopPropagation()}>
      <summary aria-label={`${t.langToggleAria}: ${current.label}`} title={current.label}>
        <LangGlobeIcon />
        <span className="e-lang-code">{current.short}</span>
        <svg className="e-lang-caret" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </summary>
      <ul className="e-lang-menu">
        {LANG_OPTIONS.map((option) => (
          <li key={option.code}>
            <button type="button" lang={option.code} aria-current={option.code === LANG ? 'true' : undefined} onClick={() => setLang(option.code)}>
              <span className="e-lang-tag">{option.short}</span>
              <span>{option.label}</span>
            </button>
          </li>
        ))}
      </ul>
    </details>
  );
}

export function AtlasDropdown({ showCompare = true }: { showCompare?: boolean }) {
  const ref = useRef<HTMLDetailsElement>(null);
  const prefix = langPrefix(LANG);
  useEffect(() => {
    const close = (event: Event) => {
      const details = ref.current;
      if (!details?.open) return;
      if (event instanceof KeyboardEvent ? event.key === 'Escape' : !details.contains(event.target as Node)) {
        details.open = false;
      }
    };
    document.addEventListener('click', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('click', close);
      document.removeEventListener('keydown', close);
    };
  }, []);

  return (
    <details className="e-atlas" ref={ref} onClick={(event) => event.stopPropagation()}>
      <summary>
        <span>{t.footerExplore}</span>
        <svg className="e-lang-caret" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </summary>
      <div className="e-atlas-menu" role="menu">
        <a href={`${prefix}/ideologies`} role="menuitem">{t.navIdeologies}</a>
        <a href={`${prefix}/countries`} role="menuitem">{t.navCountries}</a>
        {PARTIES_ENABLED && <a href={`${prefix}/parties`} role="menuitem">{t.navParties}</a>}
        <a href={`${prefix}/personalities`} role="menuitem">{t.navPersonalities}</a>
        <a href={`${prefix}/books`} role="menuitem">{t.navBooks}</a>
        {showCompare && <a href={`${prefix}/compare`} role="menuitem">{t.navCompare}</a>}
      </div>
    </details>
  );
}

/** Menu principal: em linha no desktop e, no celular, aberto pelo MenuButton; qualquer clique nele o fecha. */
export function NavLinks({ open, onClose, children }: { open: boolean; onClose: () => void; children: ReactNode }) {
  const howHref = getHowItWorksHref(LANG);
  const isCurrent = isHowItWorksPath();
  let hasHowLink = false;

  const normalizedChildren = Children.toArray(children).map((child) => {
    if (!isValidElement(child)) return child;
    if (child.type === HowItWorksLink) {
      hasHowLink = true;
      return child;
    }
    if (child.type === 'a') {
      const props = child.props as AnchorHTMLAttributes<HTMLAnchorElement>;
      const href = props.href ?? '';
      if (href === '#como-funciona' || href.endsWith('/como-funciona') || href.endsWith('/how-it-works')) {
        hasHowLink = true;
        return cloneElement(child as React.ReactElement<AnchorHTMLAttributes<HTMLAnchorElement>>, {
          href: howHref,
          'aria-current': isCurrent ? 'page' : props['aria-current']
        });
      }
    }
    return child;
  });

  return (
    <nav className={open ? 'e-nav-links e-open' : 'e-nav-links'} aria-label={t.mainNavAria} onClick={onClose}>
      {!hasHowLink && <HowItWorksLink key="how-it-works" />}
      {normalizedChildren}
    </nav>
  );
}

export function MenuButton({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  return (
    <button className="e-menu-btn" type="button" aria-label={t.menuAria} aria-expanded={open} onClick={onToggle}>
      <span />
      <span />
      <span />
    </button>
  );
}
