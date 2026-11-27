// Cabeçalho único, rodapé e <head> das páginas geradas (catálogos, perfis, livros, políticas).
// Visual em site-header.css; a teia (src/tree/TreePage.tsx) usa as mesmas classes `sh-*`.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { iconLinks } from './cdn.mjs';
import { SITE_HOST } from './site-config.mjs';

export const SITE_HEADER_CSS = readFileSync(fileURLToPath(new URL('./site-header.css', import.meta.url)), 'utf8');

export const MAINTAINER = 'webglossdev';
export const MAINTAINER_URL = 'https://github.com/webglossdev';
export const REPO_URL = 'https://github.com/webglossdev/open-12axes';
export const LICENSE_URL = 'https://www.gnu.org/licenses/agpl-3.0.html';

const CARET = '<svg class="sh-caret" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>';
const GLOBE_SVG = '<svg class="sh-lang-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8"/><path d="M12 3a13.5 13.5 0 0 1 0 18a13.5 13.5 0 0 1 0-18Z"/></svg>';
const RETICLE_MARK = (cls) =>
  `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><polygon points="12,2.2 18.9,5.1 21.8,12 18.9,18.9 12,21.8 5.1,18.9 2.2,12 5.1,5.1" opacity=".48"/><line x1="12" y1="3" x2="12" y2="21"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="5.6" y1="5.6" x2="18.4" y2="18.4" opacity=".52"/><line x1="18.4" y1="5.6" x2="5.6" y2="18.4" opacity=".52"/><circle cx="12" cy="12" r="2.2" class="${cls === 'sh-logo-mark' ? 'sh-logo-core' : 'logo-core'}"/></svg>`;

const LANG_OPTIONS = [
  { code: 'pt', prefix: '', hreflang: 'pt-BR', label: 'Português', short: 'PT' },
  { code: 'en', prefix: '/en', hreflang: 'en', label: 'English', short: 'EN' },
  { code: 'es', prefix: '/es', hreflang: 'es', label: 'Español', short: 'ES' },
  { code: 'fr', prefix: '/fr', hreflang: 'fr', label: 'Français', short: 'FR' },
  { code: 'ru', prefix: '/ru', hreflang: 'ru', label: 'Русский', short: 'RU' },
  { code: 'it', prefix: '/it', hreflang: 'it', label: 'Italiano', short: 'IT' },
  { code: 'de', prefix: '/de', hreflang: 'de', label: 'Deutsch', short: 'DE' }
];

const FOOTER_STRINGS = {
  pt: {
    privacy: 'Privacidade',
    terms: 'Termos de uso',
    legalNav: 'Links institucionais e legais',
    upstreamPrefix: 'Baseado nos projetos originais'
  },
  en: {
    privacy: 'Privacy',
    terms: 'Terms of use',
    legalNav: 'Project and legal links',
    upstreamPrefix: 'Modified from the original'
  },
  es: {
    privacy: 'Privacidad',
    terms: 'Términos de uso',
    legalNav: 'Enlaces del proyecto y legales',
    upstreamPrefix: 'Basado en los proyectos originales'
  },
  de: {
    privacy: 'Datenschutz',
    terms: 'Nutzungsbedingungen',
    legalNav: 'Projekt- und Rechtslinks',
    upstreamPrefix: 'Basierend auf den ursprünglichen Projekten'
  },
  it: {
    privacy: 'Privacy',
    terms: "Termini d'uso",
    legalNav: 'Link del progetto e legali',
    upstreamPrefix: 'Basato sui progetti originali'
  },
  ru: {
    privacy: 'Конфиденциальность',
    terms: 'Условия использования',
    legalNav: 'Ссылки проекта и правовая информация',
    upstreamPrefix: 'На основе оригинальных проектов'
  },
  fr: {
    privacy: 'Confidentialité',
    terms: 'Conditions d’utilisation',
    legalNav: 'Liens du projet et mentions légales',
    upstreamPrefix: 'Basé sur les projets originaux'
  }
};

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** <head> Studio Obsidian compartilhado por todas as páginas estáticas (catálogos, perfis e políticas). */
export function renderCatalogHead(L, { site, basePath, title, description, ogType, ogImage, css, jsonLd, gaSnippet, escapeHtml }) {
  const e = escapeHtml ?? esc;
  const url = `${site}${L.s.prefix}${basePath}`;
  const blocks = Array.isArray(jsonLd) ? jsonLd : [jsonLd];
  const ld = blocks.map((block) => `<script type="application/ld+json">${JSON.stringify(block)}</script>`).join('\n    ');
  const resolvedOgImage = !ogImage || ogImage === '/logo.png'
    ? (L.locale === 'pt' ? '/og-cover-pt.png' : '/og-cover-en.png')
    : ogImage;
  const isCover = resolvedOgImage.startsWith('/og-cover-');
  const twCard = isCover || ogType === 'profile' ? 'summary_large_image' : 'summary';
  const ogDims = isCover
    ? '\n    <meta property="og:image:width" content="1200" />\n    <meta property="og:image:height" content="630" />\n    <meta property="og:image:type" content="image/png" />'
    : '';
  return `<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <meta name="color-scheme" content="dark" />
    <meta name="theme-color" content="#050608" />
    <title>${e(title)}</title>
    <meta name="description" content="${e(description)}" />
    <meta name="copyright" content="© 2026 webglossdev · Polus (Open 12 Axes) · GNU AGPLv3" />
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
    <link rel="canonical" href="${url}" />
    <link rel="alternate" hreflang="pt-BR" href="${site}${basePath}" />
    <link rel="alternate" hreflang="en" href="${site}/en${basePath}" />
    <link rel="alternate" hreflang="es" href="${site}/es${basePath}" />
    <link rel="alternate" hreflang="de" href="${site}/de${basePath}" />
    <link rel="alternate" hreflang="it" href="${site}/it${basePath}" />
    <link rel="alternate" hreflang="ru" href="${site}/ru${basePath}" />
    <link rel="alternate" hreflang="fr" href="${site}/fr${basePath}" />
    <link rel="alternate" hreflang="x-default" href="${site}/en${basePath}" />
    ${iconLinks()}
    <meta property="og:type" content="${ogType}" />
    <meta property="og:site_name" content="Polus · 12 Axes" />
    <meta property="og:locale" content="${L.s.ogLocale}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:title" content="${e(title)}" />
    <meta property="og:description" content="${e(description)}" />
    <meta property="og:image" content="${site}${resolvedOgImage}" />${ogDims}
    <meta name="twitter:card" content="${twCard}" />
    <meta name="twitter:title" content="${e(title)}" />
    <meta name="twitter:description" content="${e(description)}" />
    <meta name="twitter:image" content="${site}${resolvedOgImage}" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;0,6..72,600&display=swap" />
    <link rel="stylesheet" href="${css}" />
    ${ld}
    ${gaSnippet || ''}
    <script defer src="/site-guard.js"></script>
  </head>`;
}

/**
 * @param {object} o
 * @param {object} o.L        contexto do idioma (L.s com os rótulos de navegação)
 * @param {string} o.basePath caminho da página sem prefixo de idioma (ex.: /ideologies/anarquismo)
 * @param {string} [o.current] books | ideologies | personalities | countries | parties
 * @param {string} [o.webView] caminho da teia sem prefixo (ex.: /tree/ideologies?id=anarquismo)
 */
export function siteHeader({ L, basePath, current, webView }) {
  const prefix = L.s.prefix;
  const home = prefix || '/';
  const howHref = L.locale === 'en' ? '/en/how-it-works' : `${prefix}/como-funciona`;
  const howLabel = L.locale === 'en' ? 'How it works' : L.locale === 'es' ? 'Cómo funciona' : L.locale === 'de' ? 'Wie es funktioniert' : L.locale === 'it' ? 'Come funziona' : L.locale === 'ru' ? 'Как это работает' : L.locale === 'fr' ? 'Comment ça marche' : 'Como funciona';
  const axesLabel = L.locale === 'pt' ? 'Eixos' : L.locale === 'es' ? 'Ejes' : L.locale === 'de' ? 'Achsen' : L.locale === 'it' ? 'Assi' : L.locale === 'ru' ? 'Оси' : 'Axes';
  const exploreLabel = L.locale === 'pt' || L.locale === 'es' ? 'Explorar' : L.locale === 'de' ? 'Entdecken' : L.locale === 'it' ? 'Esplora' : L.locale === 'fr' ? 'Explorer' : L.locale === 'ru' ? 'Каталог' : 'Explore';
  const isCatalogCurrent = ['books', 'ideologies', 'personalities', 'countries', 'parties'].includes(current ?? '');
  const catalogMenu = [
    ['books', L.s.navBooks],
    ['ideologies', L.s.navIdeologies],
    ['personalities', L.s.navPersonalities],
    ['countries', L.s.navCountries],
    ['parties', L.s.navParties]
  ]
    .map(([key, label]) => `<li><a href="${prefix}/${key}"${key === current ? ' aria-current="page"' : ''}>${esc(label)}</a></li>`)
    .join('');
  const links =
    `<a href="${howHref}"${current === 'how' ? ' aria-current="page"' : ''}>${esc(howLabel)}</a>` +
    `<a href="${home}#guia-eixos">${esc(axesLabel)}</a>` +
    `<a href="${esc(L.s.compareHref)}">${esc(L.s.navCompare)}</a>` +
    `<details class="sh-atlas"><summary${isCatalogCurrent ? ' aria-current="page"' : ''}>${esc(exploreLabel)} ${CARET}</summary><ul class="sh-atlas-menu">${catalogMenu}</ul></details>`;
  const mobileCatalogLinks = [
    ['books', L.s.navBooks],
    ['ideologies', L.s.navIdeologies],
    ['personalities', L.s.navPersonalities],
    ['countries', L.s.navCountries],
    ['parties', L.s.navParties]
  ]
    .map(([key, label]) => `<a href="${prefix}/${key}"${key === current ? ' aria-current="page"' : ''}>${esc(label)}</a>`)
    .join('');
  const mobileNav =
    `<details class="sh-mobile">` +
    `<summary aria-label="${esc(L.s.navCatalog)}"><svg class="sh-burger" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 7h16M4 12h16M4 17h16"/></svg></summary>` +
    `<div class="sh-mobile-menu" role="menu">` +
    `<a href="${howHref}"${current === 'how' ? ' aria-current="page"' : ''}>${esc(howLabel)}</a>` +
    `<a href="${home}#guia-eixos">${esc(axesLabel)}</a>` +
    `<a href="${esc(L.s.compareHref)}">${esc(L.s.navCompare)}</a>` +
    `<div class="sh-mobile-group"><span>${esc(exploreLabel)}</span>${mobileCatalogLinks}</div>` +
    `<a class="sh-mobile-cta" href="${home}">${esc(L.s.navStart)} ${ARROW}</a>` +
    `</div></details>`;
  // Seletor compacto: globo monocromático e sigla ISO do idioma atual; lista abre num <details> (sem depender de JS).
  const currentIndex = Math.max(0, LANG_OPTIONS.findIndex((option) => option.code === L.locale));
  const currentLang = LANG_OPTIONS[currentIndex];
  const langMenu = LANG_OPTIONS.map(
    (option, index) =>
      `<li><a href="${option.prefix}${basePath}" hreflang="${option.hreflang}" lang="${option.code}"${index === currentIndex ? ' aria-current="true"' : ''}><span class="sh-lang-tag">${option.short}</span><span>${option.label}</span></a></li>`
  ).join('');
  const langLinks = `<details class="sh-lang"><summary aria-label="${esc(currentLang.label)}" title="${esc(currentLang.label)}">${GLOBE_SVG}<span class="sh-lang-code">${currentLang.short}</span>${CARET}</summary><ul class="sh-lang-menu">${langMenu}</ul></details>`;
  const axisBadge = L.locale === 'pt' ? '13 eixos' : '13 axes';
  return `<header class="sh"><div class="sh-wrap">
  <a class="sh-logo" href="${home}" aria-label="Polus">${RETICLE_MARK('sh-logo-mark')}<b>Polus</b><span>${axisBadge}</span></a>
  <nav class="sh-links" aria-label="${esc(L.s.navCatalog)}">${links}</nav>
  <div class="sh-actions">${langLinks}<a class="sh-btn sh-btn-primary" href="${home}">${esc(L.s.navStart)} ${ARROW}</a>${mobileNav}</div>
</div></header>`;
}

/** Rodapé padrão das páginas geradas, com atribuição AGPLv3, créditos upstream e links LGPD. */
export function siteFooter({ L, basePath }) {
  const prefix = L.s.prefix;
  const home = prefix || '/';
  const f = FOOTER_STRINGS[L.locale] ?? FOOTER_STRINGS.en;
  const altHref = prefix === '' ? `/en${basePath}` : basePath;
  const altLabel = prefix === '' ? 'English' : 'Português';
  const axisBadge = L.locale === 'pt' ? '13 eixos' : '13 axes';
  return `<footer class="foot"><div class="wrap foot-in">
  <div class="foot-brand">
    <a class="logo" href="${home}" aria-label="Polus">${RETICLE_MARK('logo-mark')}<b>Polus</b><span>${axisBadge}</span></a>
    <p class="foot-copy">© 2026 webglossdev · Polus · GNU AGPLv3</p>
    <p class="foot-upstream">${esc(f.upstreamPrefix)} <a href="https://github.com/Peacoke/twelve-axes" target="_blank" rel="noopener noreferrer">Peacoke/twelve-axes</a> &amp; <a href="https://github.com/atsince/12axes" target="_blank" rel="noopener noreferrer">atsince/12axes</a></p>
  </div>
  <nav class="foot-links" aria-label="${esc(f.legalNav)}">
    <a href="${MAINTAINER_URL}" target="_blank" rel="noopener noreferrer">GitHub (@${MAINTAINER})</a>
    <a href="${prefix}/privacy">${esc(f.privacy)}</a>
    <a href="${prefix}/terms">${esc(f.terms)}</a>
    <a href="${altHref}">${esc(altLabel)}</a>
  </nav>
</div></footer>`;
}
