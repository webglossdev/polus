// Gera páginas SEO hidratáveis para /como-funciona, /how-it-works e /en/how-it-works
// Mantém estrutura leve no #root para indexação enquanto o app React hidrata <HowItWorksPage />.
import { SITE } from './site-config.mjs';

const esc = (s = '') =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function buildHowItWorksHtml(indexShellHtml, locale, axes) {
  const isPt = locale === 'pt';
  const basePath = isPt ? '/como-funciona' : '/how-it-works';
  const canonical = isPt ? `${SITE}/como-funciona` : `${SITE}/${locale}/how-it-works`;
  const title = isPt
    ? 'Como Funciona o Polus (13 Axes / 13axes & TRI) | vs. 12axes'
    : 'How Polus Works (13 Axes / 13axes & IRT) | vs. 12axes';
  const description = isPt
    ? 'Entenda a arquitetura psicométrica do Polus (13 Axes / 13axes, evolução do 12axes): 13 eixos ortogonais, TRI Bayesiana (Samejima GRM/GGUM), CAT adaptativo, Trade-Offs Conjoint, Índice de Pragmatismo e auditoria real (FGV, V-Dem, WVS 7).'
    : 'Understand how Polus (13 Axes / 13axes, evolution of 12axes) works: 13 orthogonal axes, Bayesian IRT (Samejima GRM/GGUM), adaptive CAT, Conjoint trade-offs, Pragmatism Index, and empirical practice audits.';

  const axesList = axes
    .map((a) => `<li><strong>${esc(a.label)}</strong> (${esc(a.leftPole)} ↔ ${esc(a.rightPole)})</li>`)
    .join('');

  const articleLd = {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: title,
    description,
    url: canonical,
    inLanguage: isPt ? 'pt-BR' : locale,
    author: { '@type': 'Organization', name: 'Polus — webglossdev', url: `${SITE}/` },
    license: 'https://www.gnu.org/licenses/agpl-3.0.html'
  };

  const seoBody = `<main class="seo-home">
    <h1>${esc(isPt ? 'Como funciona o Polus Engine v2.0 (13 Eixos Ortogonais)' : 'How Polus Engine v2.0 Works (13 Orthogonal Axes)')}</h1>
    <p>${esc(description)}</p>
    <h2>${esc(isPt ? 'Os 13 eixos ortogonais' : 'The 13 orthogonal axes')}</h2>
    <ul>${axesList}</ul>
    <p><a href="${isPt ? '/' : `/${locale}`}">${esc(isPt ? 'Ir para o teste' : 'Take the test')}</a></p>
  </main>`;

  let html = indexShellHtml
    .replace(/<html lang="[^"]*">/, `<html lang="${isPt ? 'pt-BR' : locale}">`)
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/<meta\s+name="description"[\s\S]*?\/>/, `<meta name="description" content="${esc(description)}" />`)
    .replace(/<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${canonical}" />`)
    .replace(/<meta property="og:url"[^>]*>/, `<meta property="og:url" content="${canonical}" />`)
    .replace(/<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${esc(title)}" />`)
    .replace(/<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${esc(description)}" />`)
    .replace(/<meta name="twitter:title"[^>]*>/, `<meta name="twitter:title" content="${esc(title)}" />`)
    .replace(/<meta name="twitter:description"[^>]*>/, `<meta name="twitter:description" content="${esc(description)}" />`)
    .replace(/<\/head>/, `<script type="application/ld+json">${JSON.stringify(articleLd)}</script>\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${seoBody}</div>`);

  void basePath;
  return html;
}
