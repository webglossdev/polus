// Gera páginas SEO hidratáveis para /como-funciona e /(en|es|de|it|ru|fr)/how-it-works
// Mantém estrutura leve no #root para indexação enquanto o app React hidrata <HowItWorksPage />.
import { SITE } from './site-config.mjs';

const esc = (s = '') =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const HOW_COPY = {
  pt: {
    htmlLang: 'pt-BR',
    languageName: 'Portuguese',
    ogLocale: 'pt_BR',
    ogImg: '/og-cover-pt.png',
    title: 'Como Funciona o Polus (13 Axes / 13axes & TRI) | vs. 12axes',
    description:
      'Entenda a arquitetura psicométrica do Polus (13 Axes / 13axes, evolução do 12axes): 13 eixos ortogonais, TRI Bayesiana (Samejima GRM/GGUM), CAT adaptativo, Trade-Offs Conjoint, Índice de Pragmatismo e auditoria real (FGV, V-Dem, WVS 7).',
    hero: 'Como funciona o Polus Engine v2.0 (13 Eixos Ortogonais)',
    axesHeading: 'Os 13 eixos ortogonais',
    cta: 'Ir para o teste'
  },
  en: {
    htmlLang: 'en',
    languageName: 'English',
    ogLocale: 'en_US',
    ogImg: '/og-cover-en.png',
    title: 'How Polus Works (13 Axes / 13axes & IRT) | vs. 12axes',
    description:
      'Understand how Polus (13 Axes / 13axes, evolution of 12axes) works: 13 orthogonal axes, Bayesian IRT (Samejima GRM/GGUM), adaptive CAT, Conjoint trade-offs, Pragmatism Index, and empirical practice audits.',
    hero: 'How Polus Engine v2.0 Works (13 Orthogonal Axes)',
    axesHeading: 'The 13 orthogonal axes',
    cta: 'Take the test'
  },
  es: {
    htmlLang: 'es',
    languageName: 'Spanish',
    ogLocale: 'es_ES',
    ogImg: '/og-cover-en.png',
    title: 'Cómo funciona Polus (13 Axes / 13axes y TRI) | vs. 12axes',
    description:
      'Conoce la arquitectura psicométrica de Polus (13 Axes / 13axes, evolución de 12axes): 13 ejes ortogonales, TRI Bayesiana (Samejima GRM/GGUM), CAT adaptativo, compensaciones conjoint y auditoría empírica.',
    hero: 'Cómo funciona Polus Engine v2.0 (13 Ejes Ortogonales)',
    axesHeading: 'Los 13 ejes ortogonales',
    cta: 'Hacer el test'
  },
  de: {
    htmlLang: 'de',
    languageName: 'German',
    ogLocale: 'de_DE',
    ogImg: '/og-cover-en.png',
    title: 'Wie Polus funktioniert (13 Axes / 13axes & IRT) | vs. 12axes',
    description:
      'Wie Polus Engine v2.0 funktioniert: 13 orthogonale Achsen, bayessche IRT (Samejima GRM/GGUM), adaptives CAT, Conjoint-Abwägungen, Pragmatismus-Index und empirische Praxis-Audits.',
    hero: 'Wie Polus Engine v2.0 funktioniert (13 Orthogonale Achsen)',
    axesHeading: 'Die 13 orthogonalen Achsen',
    cta: 'Test starten'
  },
  it: {
    htmlLang: 'it',
    languageName: 'Italian',
    ogLocale: 'it_IT',
    ogImg: '/og-cover-en.png',
    title: 'Come funziona Polus (13 Axes / 13axes & IRT) | vs. 12axes',
    description:
      'Scopri come funziona Polus Engine v2.0: 13 assi ortogonali, IRT bayesiano (Samejima GRM/GGUM), CAT adattivo, compromessi conjoint, Indice di Pragmatismo e audit empirici.',
    hero: 'Come funziona Polus Engine v2.0 (13 Assi Ortogonali)',
    axesHeading: 'I 13 assi ortogonali',
    cta: 'Fai il test'
  },
  ru: {
    htmlLang: 'ru',
    languageName: 'Russian',
    ogLocale: 'ru_RU',
    ogImg: '/og-cover-en.png',
    title: 'Как работает Polus (13 Axes / 13axes и IRT) | vs. 12axes',
    description:
      'Психометрическая архитектура Polus Engine v2.0: 13 ортогональных осей, байесовская IRT (Samejima GRM/GGUM), адаптивный подбор CAT, компромиссы conjoint и эмпирический аудит.',
    hero: 'Как работает Polus Engine v2.0 (13 Ортогональных Осей)',
    axesHeading: '13 ортогональных осей',
    cta: 'Пройти тест'
  },
  fr: {
    htmlLang: 'fr',
    languageName: 'French',
    ogLocale: 'fr_FR',
    ogImg: '/og-cover-en.png',
    title: 'Comment fonctionne Polus (13 Axes / 13axes & TRI) | vs. 12axes',
    description:
      'Comment fonctionne Polus Engine v2.0 : 13 axes orthogonaux, TRI bayésienne (Samejima GRM/GGUM), sélection adaptative CAT, compromis conjoints et audits empiriques.',
    hero: 'Comment fonctionne Polus Engine v2.0 (13 Axes Orthogonaux)',
    axesHeading: 'Les 13 axes orthogonaux',
    cta: 'Passer le test'
  }
};

export function buildHowItWorksHtml(indexShellHtml, locale, axes) {
  const c = HOW_COPY[locale] ?? HOW_COPY.en;
  const isPt = locale === 'pt';
  const canonical = isPt ? `${SITE}/como-funciona` : `${SITE}/${locale}/how-it-works`;
  const ogImg = `${SITE}${c.ogImg}`;
  const alternatesBlock = [
    `    <link rel="alternate" hreflang="pt-BR" href="${SITE}/como-funciona" />`,
    ...['en', 'es', 'de', 'it', 'ru', 'fr'].map(
      (loc) => `    <link rel="alternate" hreflang="${loc}" href="${SITE}/${loc}/how-it-works" />`
    ),
    `    <link rel="alternate" hreflang="x-default" href="${SITE}/en/how-it-works" />`
  ].join('\n');

  const axesList = axes
    .map((a) => `<li><strong>${esc(a.label)}</strong> (${esc(a.leftPole)} ↔ ${esc(a.rightPole)})</li>`)
    .join('');

  const articleLd = {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: c.title,
    description: c.description,
    url: canonical,
    inLanguage: c.htmlLang,
    author: { '@type': 'Organization', name: 'Polus — webglossdev', url: `${SITE}/` },
    license: 'https://www.gnu.org/licenses/agpl-3.0.html'
  };

  const seoBody = `<main class="seo-home">
    <h1>${esc(c.hero)}</h1>
    <p>${esc(c.description)}</p>
    <h2>${esc(c.axesHeading)}</h2>
    <ul>${axesList}</ul>
    <p><a href="${isPt ? '/' : `/${locale}`}">${esc(c.cta)}</a></p>
  </main>`;

  let ldPlaced = false;
  return indexShellHtml
    .replace(/<html lang="[^"]*">/, `<html lang="${c.htmlLang}">`)
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(c.title)}</title>`)
    .replace(/<meta\s+name="description"[\s\S]*?\/>/, `<meta name="description" content="${esc(c.description)}" />`)
    .replace(/<meta name="language"[^>]*>/, `<meta name="language" content="${c.languageName}" />`)
    .replace(/<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${canonical}" />`)
    .replace(/(?:[ \t]*<link rel="alternate" hreflang=[^\n]*\n)+/, `${alternatesBlock}\n`)
    .replace(/<meta property="og:locale"[^>]*>/, `<meta property="og:locale" content="${c.ogLocale}" />`)
    .replace(/<meta property="og:url"[^>]*>/, `<meta property="og:url" content="${canonical}" />`)
    .replace(/<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${esc(c.title)}" />`)
    .replace(/<meta\s+property="og:description"[\s\S]*?\/>/, `<meta property="og:description" content="${esc(c.description)}" />`)
    .replace(/<meta property="og:image"[^>]*>/, `<meta property="og:image" content="${ogImg}" />`)
    .replace(/<meta name="twitter:title"[^>]*>/, `<meta name="twitter:title" content="${esc(c.title)}" />`)
    .replace(/<meta\s+name="twitter:description"[\s\S]*?\/>/, `<meta property="og:description" content="${esc(c.description)}" />`.replace('og:description', 'twitter:description'))
    .replace(/<meta name="twitter:image"[^>]*>/, `<meta name="twitter:image" content="${ogImg}" />`)
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, () => {
      if (ldPlaced) return '';
      ldPlaced = true;
      return `<script type="application/ld+json">${JSON.stringify(articleLd)}</script>`;
    })
    .replace('<div id="root"></div>', `<div id="root">${seoBody}</div>`);
}
