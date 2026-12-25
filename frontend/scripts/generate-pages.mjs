// Gera páginas estáticas de SEO (ideologias, países, personalidades) em PT, EN, ES, DE, IT, RU e FR
// a partir dos JSONs do backend. Roda após o `vite build` e escreve direto em dist/.
// Fonte estrutural: backend/src/main/resources/data (PT). Textos EN vêm dos
// overlays em data/i18n/<lang>/*.json (chaveados por id; fallback: EN usa PT, ES, DE, IT, RU e FR usam EN).
import { readFileSync, writeFileSync, mkdirSync, existsSync, copyFileSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ideologiesIndexPage, IDEOLOGIES_CSS } from './ideologies-index.mjs';
import { SITE_HEADER_CSS } from './site-header.mjs';
import { writeTreeData } from './tree-data.mjs';
import { personalitiesIndexPage, PERSONALITIES_CSS } from './personalities-index.mjs';
import { personalityPage, PROFILE_CSS } from './personality-page.mjs';
import { ideologyPage } from './ideology-page.mjs';
import { countryPage, COUNTRY_PAGE_CSS } from './country-page.mjs';
import { countriesIndexPage, COUNTRIES_CSS } from './countries-index.mjs';
import { booksIndexPage, BOOKS_CSS } from './books-index.mjs';
import { partiesIndexPage, PARTIES_CSS } from './parties-index.mjs';
import { partyPage, PARTY_PAGE_CSS } from './party-page.mjs';
import { policyPages, POLICY_CSS } from './policy-pages.mjs';
import { cdnifyHtml, cdnifyShareImage } from './cdn.mjs';
import { buildHowItWorksHtml } from './how-it-works-page.mjs';
import { SITE, SITE_HOST } from './site-config.mjs';
import { APP_DICTIONARY } from './app-strings.mjs';
import { ES } from './locales/es.mjs';
import { DE } from './locales/de.mjs';
import { IT } from './locales/it.mjs';
import { RU } from './locales/ru.mjs';
import { FR } from './locales/fr.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const DATA_DIR = resolve(ROOT, '../data');
const CATALOGUE_ONLY = process.argv.includes('--catalogue-only');
const DIST = join(ROOT, CATALOGUE_ONLY ? 'node_modules/.cache/catalogue-pages' : 'dist');
const GOOGLE_ANALYTICS_SNIPPET = '';

const readJson = (path) => JSON.parse(readFileSync(join(DATA_DIR, path), 'utf8'));

const baseAxes = readJson('axes.json');
const baseIdeologies = readJson('ideologies.json');
const baseCountries = readJson('countries.json');
const basePersonalities = readJson('personalities.json');
const baseParties = readJson('parties.json');
const baseBooks = readJson('books.json');
const axesMethodology = readJson('axes-methodology.json');
const ideologyProfiles = new Map(readJson('ideology-profiles.json').map((p) => [p.ideologyId, p.vector]));
const countryProfiles = new Map(readJson('countries-profiles.json').map((p) => [p.countryId, p.vector]));
const personalityProfiles = new Map(readJson('personality-profiles.json').map((p) => [p.personalityId, p.vector]));
const partyProfiles = new Map(readJson('parties-profiles.json').map((p) => [p.partyId, p.vector]));
const ideologyEvidence = new Map(readJson('ideologies-evidence.json').map((e) => [e.ideologyId, e]));
const countryEvidence = new Map(readJson('countries-evidence.json').map((e) => [e.countryId, e]));
const personalityEvidence = new Map(readJson('personalities-evidence.json').map((e) => [e.personalityId, e]));
const partyEvidence = new Map(readJson('parties-evidence.json').map((e) => [e.partyId, e]));

function overlay(base, locale, file) {
  if (locale === 'pt') return base;
  const source = locale === 'en' ? base : overlay(base, 'en', file);
  const path = join(DATA_DIR, 'i18n', locale, file);
  if (!existsSync(path)) {
    console.warn(`[i18n] overlay ausente: ${locale}/${file} — usando ${locale === 'en' ? 'PT' : 'EN'}`);
    return source;
  }
  const byId = new Map(JSON.parse(readFileSync(path, 'utf8')).map((item) => [item.id, item]));
  return source.map((item) => {
    const tr = byId.get(item.id);
    if (!tr && locale === 'en') console.warn(`[i18n] sem tradução ${locale}: ${file} → ${item.id} (fallback PT)`);
    return tr ? { ...item, ...tr } : item;
  });
}

const STR = {
  pt: {
    htmlLang: 'pt-BR',
    ogLocale: 'pt_BR',
    prefix: '',
    home: 'Início',
    navBooks: 'Livros',
    navIdeologies: 'Ideologias',
    navCountries: 'Países',
    navCompare: 'Comparar',
    compareHref: '/compare',
    navPersonalities: 'Personalidades',
    navParties: 'Partidos',
    navWebView: 'Visualização em teia',
    navStart: 'Começar',
    navCatalog: 'Catálogo',
    takeTheTest: 'Fazer o teste',
    axesTitle: 'Perfil nos 13 eixos',
    ctaTitle: 'E você, onde está no espectro político?',
    ctaText: 'Responda ao quiz e descubra suas compatibilidades com ideologias, países e personalidades nos 13 eixos.',
    currentCountry: 'País atual',
    historicalRegime: (period) => `Regime histórico${period ? ` · ${period}` : ''}`,
    flagAlt: (name) => `Bandeira: ${name}`,
    imageSource: 'Fonte da imagem',
    homeAria: 'Polus — página inicial',
    balanced: 'Equilibrado',
    intensity: ['Equilibrado', 'Inclinado', 'Forte', 'Muito forte'],
    subjectPrefix: (name, kind) => (kind === 'ideology' ? `o ${name}` : name),
    ideologyTitle: (name) => `${name}: o que é, 13 eixos e fontes acadêmicas | Polus · 13 Axes`,
    countryTitle: (name) => `${name}: perfil nos 13 eixos políticos e indicadores | Polus · 13 Axes`,
    personalityTitle: (name) => `${name}: ideologia e posição nos 13 eixos políticos | Polus · 13 Axes`,
    partyTitle: (name) => `${name}: espectro político, votos reais e 13 eixos | Polus · 13 Axes`,
    partyHeadline: (name) => `${name} — análise em 13 eixos e auditoria prática`,
    ideologyHeadline: (name) => `${name} — definição e perfil em 13 eixos`,
    countryHeadline: (name) => `${name} — indicadores institucionais em 13 eixos`,
    ideologiesIndexTitle: (n) => `${n} Ideologias Políticas: catálogo auditado em 13 eixos | Polus · 13 Axes`,
    ideologiesIndexDesc: (n) => `Explore ${n} correntes e ideologias políticas mapeadas em 13 eixos ortogonais, com fontes conceituais e teste gratuito de compatibilidade.`,
    ideologiesIndexHeading: 'Ideologias políticas',
    countriesIndexTitle: (n) => `${n} Países e Regimes Históricos em 13 Eixos (V-Dem & WJP) | Polus · 13 Axes`,
    countriesIndexDesc: (n) => `Compare ${n} países atuais e regimes históricos em 13 eixos calibrados com V-Dem, WJP e FGV. Veja qual se aproxima do seu perfil no teste gratuito.`,
    countriesIndexHeading: 'Países e regimes',
    personalitiesIndexTitle: (n) => `${n} Personalidades Políticas: posições auditadas nos 13 eixos | Polus · 13 Axes`,
    personalitiesIndexDesc: (n) => `Consulte o posicionamento de ${n} líderes, pensadores e economistas nos 13 eixos políticos, com fontes históricas (FGV CPDOC, Archigos e V-Dem).`,
    personalitiesIndexHeading: 'Personalidades políticas',
    partiesIndexTitle: (n) => `${n} Partidos e Movimentos Políticos: prática real nos 13 eixos | Polus · 13 Axes`,
    partiesIndexDesc: (n) => `Compare ${n} partidos, casas históricas e movimentos por votos reais e atuação documentada (Câmara, MARPOR e CHES) em 13 eixos.`,
    partiesIndexHeading: 'Partidos e organizações',
    booksIndexTitle: (n) => `${n} Livros de Política, Economia e Filosofia | Polus · 13 Axes`,
    booksIndexDesc: (n) => `Biblioteca com ${n} obras essenciais de ciência política, filosofia e economia vinculadas ao perfil em 13 eixos de seus autores.`,
    booksIndexHeading: 'Livros e autores políticos'
  },
  en: {
    htmlLang: 'en',
    ogLocale: 'en_US',
    prefix: '/en',
    home: 'Home',
    navBooks: 'Books',
    navIdeologies: 'Ideologies',
    navCountries: 'Countries',
    navCompare: 'Compare',
    compareHref: '/en/compare',
    navPersonalities: 'Personalities',
    navParties: 'Parties',
    navWebView: 'Web view',
    navStart: 'Start',
    navCatalog: 'Catalog',
    takeTheTest: 'Take the test',
    axesTitle: 'Profile across the 13 axes',
    ctaTitle: 'Where do you stand on the political spectrum?',
    ctaText: 'Take the quiz and discover your compatibility with ideologies, countries, and personalities across the 13 axes.',
    currentCountry: 'Modern country',
    historicalRegime: (period) => `Historical regime${period ? ` · ${period}` : ''}`,
    flagAlt: (name) => `Flag: ${name}`,
    imageSource: 'Image source',
    homeAria: 'Polus — home page',
    balanced: 'Balanced',
    intensity: ['Balanced', 'Leaning', 'Strong', 'Very strong'],
    subjectPrefix: (name) => name,
    ideologyTitle: (name) => `${name}: Definition, 13-Axis Profile & Sources | Polus · 13 Axes`,
    countryTitle: (name) => `${name}: 13-Axis Political Profile & V-Dem Data | Polus · 13 Axes`,
    personalityTitle: (name) => `${name}: Political Ideology & 13-Axis Position | Polus · 13 Axes`,
    partyTitle: (name) => `${name}: Legislative Record & 13-Axis Profile | Polus · 13 Axes`,
    partyHeadline: (name) => `${name} — 13-axis profile & practice audit`,
    ideologyHeadline: (name) => `${name} — definition and 13-axis position`,
    countryHeadline: (name) => `${name} — institutional profile across 13 axes`,
    ideologiesIndexTitle: (n) => `${n} Political Ideologies Mapped Across 13 Axes | Polus · 13 Axes`,
    ideologiesIndexDesc: (n) => `Browse ${n} political ideologies across 13 orthogonal dimensions calibrated from political philosophy literature, MARPOR, and CHES.`,
    ideologiesIndexHeading: 'Political ideologies',
    countriesIndexTitle: (n) => `${n} Countries & Historical Regimes in 13 Axes | Polus · 13 Axes`,
    countriesIndexDesc: (n) => `Compare ${n} modern states and historical regimes across 13 dimensions grounded in V-Dem, WJP, SIPRI, and IMF indicators.`,
    countriesIndexHeading: 'Countries and regimes',
    personalitiesIndexTitle: (n) => `${n} Political Figures & Thinkers on 13 Axes | Polus · 13 Axes`,
    personalitiesIndexDesc: (n) => `Explore the audited 13-axis political positions of ${n} historical rulers, thinkers, economists, and leaders with cited sources.`,
    personalitiesIndexHeading: 'Political personalities',
    partiesIndexTitle: (n) => `${n} Political Parties & Movements Across 13 Axes | Polus · 13 Axes`,
    partiesIndexDesc: (n) => `Compare ${n} political parties, movements, and dynastic houses ranked by legislative record and comparative datasets (CHES, MARPOR, V-Party).`,
    partiesIndexHeading: 'Parties and organizations',
    booksIndexTitle: (n) => `${n} Foundational Books in Politics & Philosophy | Polus · 13 Axes`,
    booksIndexDesc: (n) => `Curated library of ${n} foundational works in politics, economics, and philosophy linked to each author's 13-axis profile.`,
    booksIndexHeading: 'Political books and authors'
  }
};

STR.es = { ...STR.en, ...ES.site };
STR.de = { ...STR.en, ...DE.site };
STR.it = { ...STR.en, ...IT.site };
STR.ru = { ...STR.en, ...RU.site };
STR.fr = { ...STR.en, ...FR.site };

const LOCALES = ['pt', 'en', 'es', 'de', 'it', 'ru', 'fr'];

function groupBy(list, keyFn) {
  const map = new Map();
  for (const item of list) {
    const key = keyFn(item);
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(item);
  }
  return map;
}

const escapeHtml = (value = '') =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

function truncate(text, max = 158) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(' '))}…`;
}

// ── Páginas de índice ───────────────────────────────────────────────────────
function buildIndexes(L) {
  const p = L.s.prefix;
  const n = { i: L.ideologies.length, c: L.countries.length, p: L.personalities.length, b: L.books.length, pa: L.parties.length };

  return [
    booksIndexPage(L, {
      locale: L.locale,
      site: SITE,
      gaSnippet: GOOGLE_ANALYTICS_SNIPPET,
      escapeHtml,
      profiles: personalityProfiles,
      title: L.s.booksIndexTitle(n.b),
      description: L.s.booksIndexDesc(n.b)
    }),
    ideologiesIndexPage(L, {
      locale: L.locale,
      site: SITE,
      gaSnippet: GOOGLE_ANALYTICS_SNIPPET,
      escapeHtml,
      profiles: ideologyProfiles,
      title: L.s.ideologiesIndexTitle(n.i),
      description: L.s.ideologiesIndexDesc(n.i)
    }),
    countriesIndexPage(L, {
      locale: L.locale,
      site: SITE,
      gaSnippet: GOOGLE_ANALYTICS_SNIPPET,
      escapeHtml,
      profiles: countryProfiles,
      title: L.s.countriesIndexTitle(n.c),
      description: L.s.countriesIndexDesc(n.c)
    }),
    personalitiesIndexPage(L, {
      locale: L.locale,
      site: SITE,
      gaSnippet: GOOGLE_ANALYTICS_SNIPPET,
      escapeHtml,
      profiles: personalityProfiles,
      title: L.s.personalitiesIndexTitle(n.p),
      description: L.s.personalitiesIndexDesc(n.p)
    }),
    partiesIndexPage(L, {
      locale: L.locale,
      site: SITE,
      gaSnippet: GOOGLE_ANALYTICS_SNIPPET,
      escapeHtml,
      profiles: partyProfiles,
      title: L.s.partiesIndexTitle(n.pa),
      description: L.s.partiesIndexDesc(n.pa)
    })
  ];
}

// ── Montagem por locale ─────────────────────────────────────────────────────
function buildLocaleContext(locale) {
  const ideologies = overlay(baseIdeologies, locale, 'ideologies.json');
  const countries = overlay(baseCountries, locale, 'countries.json');
  const personalities = overlay(basePersonalities, locale, 'personalities.json');
  const parties = overlay(baseParties, locale, 'parties.json');
  const books = baseBooks.map((b) => ({
    ...b,
    title: (b.title && (b.title[locale] || b.title.en || b.title.pt)) || '',
    searchTitle: (b.title && (locale === 'pt' ? b.title.pt : b.title.en || b.title.pt)) || '',
    url: (b.url && (b.url[locale] || b.url.en || b.url.pt)) || ''
  }));
  // A busca de livros fora do português é na Amazon americana, com o autor em inglês.
  const englishNames = new Map(overlay(basePersonalities, 'en', 'personalities.json').map((p) => [p.id, p.name]));
  return {
    locale,
    s: STR[locale],
    storeAuthorName: (author) => (locale !== 'pt' && locale !== 'en' ? englishNames.get(author.id) ?? author.name : author.name),
    axes: overlay(baseAxes, locale, 'axes.json'),
    ideologies,
    countries,
    personalities,
    parties,
    // Tipo canônico (valor fechado em PT) de cada perfil: o overlay EN traduz o rótulo da categoria.
    partyKindById: new Map(baseParties.map((p) => [p.id, p.category])),
    books,
    countryById: new Map(countries.map((c) => [c.id, c])),
    personalityById: new Map(personalities.map((p) => [p.id, p])),
    ideologiesByCountry: groupBy(ideologies, (i) => i.countryId),
    ideologiesByPersonality: groupBy(ideologies, (i) => i.personalityId)
  };
}

function writePage(prefix, { basePath, html }) {
  const file = join(DIST, `${(prefix + basePath).replace(/^\//, '')}.html`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, cdnifyHtml(html));
  return prefix + basePath;
}

// ── Homes /en, /es, /de e /br ─────────────────────────────────────────────────────────
// dist/en.html: cópia do index compilado com todo o SEO trocado para inglês
// (título, description, OG, JSON-LD) e canonical próprio — é o que o Google
// mostra para quem busca em inglês. dist/br.html: cópia fiel do index (o
// canonical continua apontando para /, então não cria conteúdo duplicado);
// o idioma forçado em ambos vem do caminho, resolvido pelo app.
function replaceBetween(html, startMarker, endMarker, replacement) {
  const start = html.indexOf(startMarker);
  const end = html.indexOf(endMarker, start);
  if (start === -1 || end === -1) {
    throw new Error(`Marcador não encontrado no index.html: ${startMarker} … ${endMarker}`);
  }
  return html.slice(0, start) + replacement + html.slice(end);
}

const HOME_EN = {
  copyright: '© 2026 webglossdev · Polus · GNU AGPLv3',
  title: 'Polus · 13 Axes (12 Axes) — Free Adaptive Political Test | 13axes',
  description:
    'Take Polus (13 Axes / 13axes, open-source successor to 12axes & 12 Axes): 39, 52, or 260 adaptive questions with Bayesian IRT across 13 orthogonal axes. Compare against 276 ideologies, 784 figures, 320 countries & 207 parties audited with V-Dem, WVS & MARPOR data.',
  languageName: 'English',
  ogLocale: 'en_US',
  ogDescription:
    'Map your political stance on Polus (13 Axes / 13axes, evolution of 12axes): 13 orthogonal axes with Bayesian IRT and zero paywall across 276 ideologies, 784 political figures, 320 countries, and 207 parties.',
  twitterDescription:
    'Polus · 13 Axes (13axes / 12axes successor): free 13-axis adaptive political quiz (39, 52, or 260 questions) with Conjoint trade-offs, answer review and full downloadable source-backed dossier.',
  ogImageAlt: 'Polus · 13 Axes (12 Axes) — 13-axis political ideology test preview',
  alternateName: ['Polus', 'Polus 13 Axes', 'Polus 13axes', '13 Axes', '13axes', 'Polus Engine v2.0', 'Polus 12 Axes', '12 Axes', '12axes', 'Open 12 Axes', '12 Axes Political Ideology Test'],
  appDescription:
    'Open-source 13-axis political mapping platform using Bayesian IRT, adaptive CAT, and Conjoint trade-offs across 276 ideologies, 784 figures, 320 countries, and 207 parties calibrated with V-Dem, WVS 7, MARPOR, and FGV data.',
  featureList: [
    'Adaptive 39 + 4, 52 + 5, or 260 + 6 political tests with zero paywall',
    '13 orthogonal political, social, ecological, and technoscientific axes (Bayesian IRT)',
    'Comparisons across 276 ideologies, 784 historical/current figures, 320 countries, and 207 parties',
    'Symbolic vs. operational self-perception comparison (Ellis & Stimson)',
    'Complete answer review and downloadable source-backed analytical dossier'
  ],
  faq: [
    [
      'What is Polus (13 Axes / 13axes, evolution of the 12axes political test)?',
      'Polus (13 Axes / 13axes) is the open-source successor to 12 Axes / 12axes. It measures political stances across 13 orthogonal axes — spanning state structure, democracy, civil liberties, immigration, geopolitics, defense & peace, economy, planning, trade, secularism, morality, ecology, and technoscience — in free adaptive formats (39+4, 52+5, or 260+6).'
    ],
    [
      'How does Polus (13axes) differ from classic 12axes?',
      'Classic 12axes relies on simple additive scores over 12 dimensions. Polus (13 Axes) separates Ecology and Technoscience, uses Bayesian IRT (Samejima GRM/GGUM) with 95% credible intervals, Conjoint trade-offs, plain-language explanations with country analogies, a Local Scope switch (Global ↔ National), full answer review, and source-backed dossiers.'
    ],
    [
      'How does Polus differ from Political Compass or 8values?',
      'Political Compass condenses politics into 2 axes and 8values uses 4 axes. Polus separates 13 orthogonal dimensions with Bayesian IRT, adaptive CAT, Conjoint trade-offs, and audits parties, countries, and leaders against concrete records using V-Dem, World Values Survey Wave 7, MARPOR, SIPRI, WJP, and FGV CPDOC/IBRE.'
    ],
    [
      'Does the optional pre-quiz prediction affect my 13-axis score?',
      'No. Pre-quiz self-perceptions and broad archetype questions carry zero mathematical weight on your 13-axis vector and exist solely to compare symbolic labels with operational policy choices.'
    ],
    [
      'Can I review all my answers and download a complete report?',
      'Yes. Results include an interactive full answer review (filterable by axis, stance, and keyword) plus one-click offline HTML, printable PDF, and JSON dossiers containing cited primary sources.'
    ],
    [
      'How is privacy handled under Brazil LGPD?',
      'Quiz scoring runs locally in your browser with no sign-up. Because political opinion is sensitive data under LGPD, no optional telemetry runs prior to explicit opt-in consent.'
    ]
  ]
};

// Cópia do index compilado com todo o SEO trocado para o idioma (título, description, OG, JSON-LD) e canonical próprio.
function homeVariant(index, locale, c) {
  const url = `${SITE}/${locale}`;
  const attr = (text) => String(text).replaceAll('&', '&amp;').replaceAll('"', '&quot;');
  const ogImg = `${SITE}/og-cover-en.png`;
  const seoBlock = `<!-- Primary SEO -->
    <title>${attr(c.title)}</title>
    <meta
      name="description"
      content="${attr(c.description)}"
    />
    <meta name="author" content="Polus (webglossdev)" />
    <meta name="copyright" content="${attr(c.copyright)}" />
    <meta name="application-name" content="Polus · 13 Axes" />
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
    <meta name="language" content="${attr(c.languageName)}" />
    <link rel="canonical" href="${url}" />
    <link rel="alternate" hreflang="pt-BR" href="${SITE}/" />
    <link rel="alternate" hreflang="en" href="${SITE}/en" />
    <link rel="alternate" hreflang="es" href="${SITE}/es" />
    <link rel="alternate" hreflang="de" href="${SITE}/de" />
    <link rel="alternate" hreflang="it" href="${SITE}/it" />
    <link rel="alternate" hreflang="ru" href="${SITE}/ru" />
    <link rel="alternate" hreflang="fr" href="${SITE}/fr" />
    <link rel="alternate" hreflang="x-default" href="${SITE}/en" />

    `;

  const ogBlock = `<!-- Open Graph -->
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Polus · 13 Axes" />
    <meta property="og:locale" content="${c.ogLocale}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:title" content="${attr(c.title)}" />
    <meta
      property="og:description"
      content="${attr(c.ogDescription)}"
    />
    <meta property="og:image" content="${ogImg}" />
    <meta property="og:image:type" content="image/png" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${attr(c.ogImageAlt)}" />

    `;

  const twitterBlock = `<!-- Twitter -->
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${attr(c.title)}" />
    <meta
      name="twitter:description"
      content="${attr(c.twitterDescription)}"
    />
    <meta name="twitter:image" content="${ogImg}" />

    `;

  const graphLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE}/#organization`,
        name: 'Polus — 13 Axes (Open 12 Axes)',
        url: `${SITE}/`,
        logo: `${SITE}/logo.png`,
        sameAs: ['https://github.com/webglossdev/polus', 'https://github.com/webglossdev']
      },
      {
        '@type': 'WebApplication',
        '@id': `${SITE}/#webapp`,
        name: 'Polus — 13 Axes',
        alternateName: c.alternateName,
        url,
        description: c.appDescription,
        applicationCategory: 'EducationalApplication',
        operatingSystem: 'Web',
        inLanguage: locale,
        isAccessibleForFree: true,
        publisher: { '@id': `${SITE}/#organization` },
        license: 'https://www.gnu.org/licenses/agpl-3.0.html',
        image: ogImg,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        featureList: c.featureList
      },
      {
        '@type': 'Dataset',
        '@id': `${SITE}/#dataset`,
        name: 'Polus 13-Axis Scientific Calibration Corpus',
        description:
          'Audited 13-axis vectors for political ideologies, parties, countries, and historical leaders calibrated with V-Dem, WVS Wave 7, MARPOR, SIPRI, WJP, Yale EPI, WIPO, and FGV CPDOC/IBRE.',
        url: `${SITE}/${locale}/ideologies`,
        license: 'https://www.gnu.org/licenses/agpl-3.0.html',
        creator: { '@id': `${SITE}/#organization` }
      }
    ]
  };

  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: c.faq.map(([question, answer]) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer }
    }))
  };

  const webSite = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Polus — 13 Axes',
    alternateName: ['Polus', 'Polus 13 Axes', '13 Axes', '13axes', 'Polus 12 Axes', 'Open 12 Axes', '12 Axes', '12 Eixos', '12axes'],
    url,
    inLanguage: [locale, ...['pt-BR', 'en', 'es', 'de', 'it', 'ru', 'fr'].filter((l) => l !== locale)],
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${SITE}/${locale}/personalities?q={search_term_string}`
      },
      'query-input': 'required name=search_term_string'
    }
  };

  const jsonLdBlocks = [JSON.stringify(graphLd), JSON.stringify(faqLd), JSON.stringify(webSite)];

  let html = index.replace('<html lang="pt-BR">', `<html lang="${locale}">`);
  html = replaceBetween(html, '<!-- Primary SEO -->', '<!-- Icons -->', seoBlock);
  html = replaceBetween(html, '<!-- Open Graph -->', '<!-- Twitter -->', ogBlock);
  html = replaceBetween(html, '<!-- Twitter -->', '<style>', twitterBlock);
  let ldIndex = 0;
  html = html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, (block) =>
    ldIndex < jsonLdBlocks.length
      ? `<script type="application/ld+json">${jsonLdBlocks[ldIndex++]}</script>`
      : block
  );
  if (ldIndex !== jsonLdBlocks.length) {
    throw new Error(`Esperava 3 blocos ld+json no index.html, encontrei ${ldIndex}`);
  }
  return html;
}

// ── Conteúdo da home no HTML ─────────────────────────────────────────────────────
const SEO_HOME_START = '<!--seo-home-->';
const SEO_HOME_END = '<!--/seo-home-->';
const SEO_HOME_CSS =
  '.seo-home{max-width:860px;margin:0 auto;padding:32px 20px 64px;font-family:Manrope,system-ui,sans-serif;color:#F5F7FA;background:#050608;line-height:1.65}' +
  '.seo-home h1{font-size:2.2rem;line-height:1.15;margin:.3em 0}.seo-home h2{font-size:1.35rem;margin:1.8em 0 .5em}.seo-home h3{font-size:1.05rem;margin:1.2em 0 .25em}' +
  '.seo-home nav a,.seo-links a{margin-right:14px;color:#8CB4E0;display:inline-block;margin-bottom:6px}.seo-home p,.seo-home li{margin:.4em 0;color:#C5CBD8}' +
  '.seo-answer{padding:14px 18px;border-left:3px solid #56D6C4;background:#0A0C12;border-radius:0 8px 8px 0;margin:1em 0;color:#F5F7FA!important}' +
  '.seo-cmp{width:100%;border-collapse:collapse;margin:1em 0;font-size:.92rem}.seo-cmp th,.seo-cmp td{border:1px solid rgba(255,255,255,.12);padding:8px 10px;text-align:left}.seo-cmp th{background:#0E121B;color:#F5F7FA}';

const FEATURED_LINKS = [
  ['personalities/lula-da-silva', 'Lula da Silva'],
  ['personalities/jair-bolsonaro', 'Jair Bolsonaro'],
  ['personalities/ciro-gomes', 'Ciro Gomes'],
  ['personalities/getulio-vargas', 'Getúlio Vargas'],
  ['personalities/karl-marx', 'Karl Marx'],
  ['personalities/adam-smith', 'Adam Smith'],
  ['ideologies/social-democracia', 'Social-Democracia'],
  ['ideologies/liberalismo-classico', 'Liberalismo Clássico'],
  ['ideologies/conservadorismo', 'Conservadorismo'],
  ['ideologies/libertarianismo', 'Libertarianismo'],
  ['countries/brasil', 'Brasil'],
  ['parties/partido-dos-trabalhadores', 'PT'],
  ['parties/partido-liberal-brasil', 'PL'],
  ['parties/partido-democratico-trabalhista', 'PDT'],
  ['parties/psb', 'PSB']
];

function seoHomeContent(locale) {
  const d = APP_DICTIONARY[locale];
  const L = STR[locale];
  const e = escapeHtml;
  const prefix = L.prefix;
  const isPt = locale === 'pt';
  const nav = [
    ['books', L.navBooks],
    ['ideologies', L.navIdeologies],
    ['personalities', L.navPersonalities],
    ['countries', L.navCountries],
    ['parties', L.navParties]
  ]
    .map(([key, label]) => `<a href="${prefix}/${key}">${e(label)}</a>`)
    .join('') + `<a href="${e(L.compareHref)}">${e(L.navCompare)}</a>`;
  const axes = Object.values(d.homeAxes)
    .map((axis) => `<li><strong>${e(axis.label)}</strong>: ${e(axis.leftPole)} · ${e(axis.rightPole)}</li>`)
    .join('');
  const steps = d.steps.map((step) => `<li><strong>${e(step.title)}.</strong> ${e(step.text)}</li>`).join('');
  const discovery = d.discoveryItems.map((item) => `<li><strong>${e(item.title)}</strong>: ${e(item.text)}</li>`).join('');
  const faq = d.faqItems.map((item) => `<h3>${e(item.question)}</h3><p>${e(item.answer)}</p>`).join('');
  const quickAnswer = isPt
    ? `O Polus (13 Axes / 13axes, sucessor aberto do 12axes / 12 Axes) é um teste de ideologia política gratuito e de código aberto (GNU AGPLv3) que estima suas escolhas em 13 eixos ortogonais via TRI Bayesiana e CAT adaptativo (39+4, 52+5 ou 260+6 questões em linguagem simples) e compara com ${baseIdeologies.length} ideologias, ${basePersonalities.length} personalidades, ${baseCountries.length} países/regimes e ${baseParties.length} partidos usando fontes como FGV CPDOC, V-Dem, WVS Wave 7, MARPOR e SIPRI.`
    : `Polus (13 Axes / 13axes, open-source successor to 12axes / 12 Axes) is a free, open-source (GNU AGPLv3) 13-axis political ideology test using Bayesian IRT and adaptive CAT (39+4, 52+5, or 260+6 universal questions) comparing your answers against ${baseIdeologies.length} ideologies, ${basePersonalities.length} political figures, ${baseCountries.length} countries/regimes, and ${baseParties.length} parties calibrated with V-Dem, WVS Wave 7, MARPOR, SIPRI, and FGV data.`;
  const cmpTitle = isPt ? 'Polus (13 Axes / 13axes) vs. 12axes clássico e outros testes' : 'Polus (13 Axes / 13axes) vs. classic 12axes and other tests';
  const cmpTable = isPt
    ? `<table class="seo-cmp"><thead><tr><th>Critério</th><th>Polus (13 Axes · 13axes)</th><th>Bússola 2D / Paywall</th><th>8values / 12axes clássico</th></tr></thead><tbody><tr><td>Dimensões medidas</td><td>13 eixos ortogonais + TRI + bússola</td><td>2 eixos ou pago</td><td>4 a 12 eixos (soma simples)</td></tr><tr><td>Auditoria Prática vs. Discurso</td><td>Sim (FGV, V-Dem, MARPOR, Câmara)</td><td>Não</td><td>Não</td></tr><tr><td>Modo Local (Global ↔ Nacional)</td><td>Sim (Brasil + 10 países nos resultados)</td><td>Não</td><td>Não</td></tr><tr><td>Revisão de respostas e dossiê com fontes</td><td>100% gratuito (HTML/PDF/JSON)</td><td>Bloqueado ou ausente</td><td>Não</td></tr></tbody></table>`
    : `<table class="seo-cmp"><thead><tr><th>Dimension</th><th>Polus (13 Axes · 13axes)</th><th>2D Compass / Paywalled Clones</th><th>8values / Legacy 12axes</th></tr></thead><tbody><tr><td>Axes measured</td><td>13 orthogonal axes + IRT + compass</td><td>2 axes or paywalled</td><td>4 to 12 axes (simple sum)</td></tr><tr><td>Rhetoric vs. Practice Audit</td><td>Yes (V-Dem, WVS 7, MARPOR, FGV)</td><td>No</td><td>No</td></tr><tr><td>Local Scope Switch (Global ↔ National)</td><td>Yes (11 countries incl. Brazil, US, UK)</td><td>No</td><td>No</td></tr><tr><td>Answer Review & Source Dossier</td><td>100% free (HTML/PDF/JSON)</td><td>Locked or unavailable</td><td>No</td></tr></tbody></table>`;
  const compareCopyTitle = isPt ? 'Por que quem procura 12axes ou 13axes escolhe o Polus' : 'Why players searching for 12axes or 13axes choose Polus';
  const compareCopyHtml = isPt
    ? `<p>O Polus mantém a proposta aberta e gratuita do 12 Axes (12axes), mas expande o modelo para <strong>13 Axes (13axes)</strong> com questões diretas em português simples, explicações com analogias do seu país, cálculo bayesiano (TRI) no navegador, revisão completa de respostas e auditoria de partidos e governantes por atos reais em vez de slogans. O domínio legado <code>12axes.webglossdev.tech</code> redireciona automaticamente para <code>polus.webglossdev.tech</code>.</p>`
    : `<p>Polus keeps the free, open-source spirit of 12 Axes (12axes) and upgrades it to <strong>13 Axes (13axes)</strong> with plain-language questions, country-specific analogies, client-side Bayesian IRT scoring, full answer review, and empirical practice audits of parties and leaders. The legacy domain <code>12axes.webglossdev.tech</code> redirects permanently to <code>polus.webglossdev.tech</code>.</p>`;
  const popularTitle = isPt ? 'Perfis mais consultados no catálogo' : 'Popular audited profiles in the catalog';
  const popularHtml = `<p class="seo-links">${FEATURED_LINKS.map(([slug, label]) => `<a href="${prefix}/${slug}">${e(label)}</a>`).join('')}</p>`;

  return `${SEO_HOME_START}<style>${SEO_HOME_CSS}</style><main class="seo-home">
<nav aria-label="${e(L.navCatalog)}">${nav}</nav>
<p>${e(d.heroEyebrow)}</p>
<h1>${e(d.h1Pre)}${e(d.h1Em)}${e(d.h1Post)}</h1>
<p class="seo-answer">${e(quickAnswer)}</p>
<p>${e(d.introLead)}</p>
<h2>${e(cmpTitle)}</h2>${cmpTable}
<h2>${e(compareCopyTitle)}</h2>${compareCopyHtml}
<h2>${e(d.discoveryTitle)}</h2><p>${e(d.discoveryLead)}</p><ul>${discovery}</ul>
<h2>${e(d.howTitle)}</h2><p>${e(d.howLead)}</p><ol>${steps}</ol>
<h2>${e(d.axesGuideTitle)}</h2><p>${e(d.axesGuideLead)}</p><ul>${axes}</ul>
<h2>${e(popularTitle)}</h2>${popularHtml}
<h2>${e(d.faqTitle)}</h2><p>${e(d.faqLead)}</p>${faq}
</main>${SEO_HOME_END}`;
}

/** Coloca o conteúdo da home dentro de `#root` (trocando o que já estiver entre os marcadores, se rodar de novo). */
function withSeoHome(html, locale) {
  const clean = stripSeoHome(html);
  if (!clean.includes('<div id="root"></div>')) throw new Error('index.html sem <div id="root"></div>');
  return clean.replace('<div id="root"></div>', `<div id="root">${seoHomeContent(locale)}</div>`);
}

function stripSeoHome(html) {
  return html.replace(new RegExp(`${SEO_HOME_START}[\\s\\S]*?${SEO_HOME_END}`), '');
}

const DATA_COPY = {
  pt: {
    htmlLang: 'pt-BR',
    langName: 'Portuguese',
    ogLocale: 'pt_BR',
    title: 'Observatório de Dados 13D — Polus',
    description:
      'Observatório público de telemetria política agregada e anônima em 13 eixos (LGPD Art. 12): distribuições ideológicas, médias comparadas e tendências coletivas do Polus sem identificação pessoal.',
    cta: 'Fazer o teste em 13 eixos'
  },
  en: {
    htmlLang: 'en',
    langName: 'English',
    ogLocale: 'en_US',
    title: '13D Data Observatory — Polus',
    description:
      'Public observatory of aggregated, anonymized 13-axis political telemetry (LGPD Art. 12): ideological distributions, cross-country averages, and collective trends on Polus without personal identifiers.',
    cta: 'Take the 13-axis test'
  },
  es: {
    htmlLang: 'es',
    langName: 'Spanish',
    ogLocale: 'es_ES',
    title: 'Observatorio de Datos 13D — Polus',
    description:
      'Observatorio público de telemetría política agregada y anónima en 13 ejes (LGPD Art. 12): distribuciones ideológicas, medias comparadas y tendencias colectivas en Polus sin datos personales.',
    cta: 'Hacer el test de 13 ejes'
  },
  de: {
    htmlLang: 'de',
    langName: 'German',
    ogLocale: 'de_DE',
    title: '13D-Datenobservatorium — Polus',
    description:
      'Öffentliches Observatorium für aggregierte, anonymisierte politische Telemetrie auf 13 Achsen (LGPD Art. 12): ideologische Verteilungen, Ländervergleiche und kollektive Trends ohne Personenbezug.',
    cta: '13-Achsen-Test starten'
  },
  it: {
    htmlLang: 'it',
    langName: 'Italian',
    ogLocale: 'it_IT',
    title: 'Osservatorio Dati 13D — Polus',
    description:
      'Osservatorio pubblico di telemetria politica aggregata e anonima su 13 assi (LGPD Art. 12): distribuzioni ideologiche, medie comparate e tendenze collettive su Polus senza dati personali.',
    cta: 'Fai il test sui 13 assi'
  },
  ru: {
    htmlLang: 'ru',
    langName: 'Russian',
    ogLocale: 'ru_RU',
    title: 'Обсерватория данных 13D — Polus',
    description:
      'Публичная обсерватория агрегированной анонимной политической телеметрии по 13 осям (LGPD ст. 12): идеологические распределения, средние значения и тенденции в Polus без персональных данных.',
    cta: 'Пройти тест по 13 осям'
  },
  fr: {
    htmlLang: 'fr',
    langName: 'French',
    ogLocale: 'fr_FR',
    title: 'Observatoire des données 13D — Polus',
    description:
      'Observatoire public de télémétrie politique agrégée et anonyme sur 13 axes (LGPD Art. 12) : distributions idéologiques, moyennes comparées et tendances collectives sur Polus sans identification.',
    cta: 'Passer le test sur 13 axes'
  }
};

function buildDataObservatoryHtml(indexShellHtml, locale) {
  const copy = DATA_COPY[locale] ?? DATA_COPY.en;
  const isPt = locale === 'pt';
  const htmlLang = copy.htmlLang;
  const ogLocale = copy.ogLocale;
  const canonical = isPt ? `${SITE}/dados` : `${SITE}/${locale}/data`;
  const ogImg = isPt ? `${SITE}/og-cover-pt.png` : `${SITE}/og-cover-en.png`;
  const title = copy.title;
  const description = copy.description;
  const alternatesBlock = [
    `    <link rel="alternate" hreflang="pt-BR" href="${SITE}/dados" />`,
    ...['en', 'es', 'de', 'it', 'ru', 'fr'].map(
      (loc) => `    <link rel="alternate" hreflang="${loc}" href="${SITE}/${loc}/data" />`
    ),
    `    <link rel="alternate" hreflang="x-default" href="${SITE}/en/data" />`
  ].join('\n');

  const pageLd = {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    name: title,
    description,
    url: canonical,
    inLanguage: htmlLang,
    isAccessibleForFree: true,
    license: 'https://www.gnu.org/licenses/agpl-3.0.html',
    creator: { '@type': 'Organization', name: 'Polus — webglossdev', url: `${SITE}/` }
  };

  const seoBody = `<main class="seo-home">
    <h1>${escapeHtml(title)}</h1>
    <p>${escapeHtml(description)}</p>
    <p><a href="${isPt ? '/' : `/${locale}`}">${escapeHtml(copy.cta)}</a></p>
  </main>`;

  let ldPlaced = false;
  return indexShellHtml
    .replace(/<html lang="[^"]*">/, `<html lang="${htmlLang}">`)
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`)
    .replace(/<meta\s+name="description"[\s\S]*?\/>/, `<meta name="description" content="${escapeHtml(description)}" />`)
    .replace(/<meta name="language"[^>]*>/, `<meta name="language" content="${copy.langName}" />`)
    .replace(/<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${canonical}" />`)
    .replace(/(?:[ \t]*<link rel="alternate" hreflang=[^\n]*\n)+/, `${alternatesBlock}\n`)
    .replace(/<meta property="og:locale"[^>]*>/, `<meta property="og:locale" content="${ogLocale}" />`)
    .replace(/<meta property="og:url"[^>]*>/, `<meta property="og:url" content="${canonical}" />`)
    .replace(/<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${escapeHtml(title)}" />`)
    .replace(/<meta\s+property="og:description"[\s\S]*?\/>/, `<meta property="og:description" content="${escapeHtml(description)}" />`)
    .replace(/<meta property="og:image"[^>]*>/, `<meta property="og:image" content="${ogImg}" />`)
    .replace(/<meta name="twitter:title"[^>]*>/, `<meta name="twitter:title" content="${escapeHtml(title)}" />`)
    .replace(/<meta\s+name="twitter:description"[\s\S]*?\/>/, `<meta name="twitter:description" content="${escapeHtml(description)}" />`)
    .replace(/<meta name="twitter:image"[^>]*>/, `<meta name="twitter:image" content="${ogImg}" />`)
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, () => {
      if (ldPlaced) return '';
      ldPlaced = true;
      return `<script type="application/ld+json">${JSON.stringify(pageLd)}</script>`;
    })
    .replace('<div id="root"></div>', `<div id="root">${seoBody}</div>`);
}

function buildHomeVariants() {
  // O index que o Vite gerou, sem o conteúdo da home (os outros arquivos derivam dele); a home em português entra por último.
  const index = stripSeoHome(readFileSync(join(DIST, 'index.html'), 'utf8'));
  const portugueseHome = withSeoHome(index, 'pt');
  writeFileSync(join(DIST, 'index.html'), portugueseHome);
  writeFileSync(join(DIST, 'br.html'), portugueseHome);

  // Rotas do app servidas como arquivos físicos: results.html e r.html recebem noindex para preservar crawl budget.
  writeFileSync(join(DIST, '260questions.html'), index);
  writeFileSync(join(DIST, 'como-funciona.html'), cdnifyShareImage(buildHowItWorksHtml(index, 'pt', baseAxes)));
  writeFileSync(join(DIST, 'how-it-works.html'), cdnifyShareImage(buildHowItWorksHtml(index, 'en', overlay(baseAxes, 'en', 'axes.json'))));
  writeFileSync(join(DIST, 'dados.html'), cdnifyShareImage(buildDataObservatoryHtml(index, 'pt')));
  for (const loc of LOCALES.filter((l) => l !== 'pt')) {
    mkdirSync(join(DIST, loc), { recursive: true });
    writeFileSync(join(DIST, loc, 'how-it-works.html'), cdnifyShareImage(buildHowItWorksHtml(index, loc, overlay(baseAxes, loc, 'axes.json'))));
    writeFileSync(join(DIST, loc, 'data.html'), cdnifyShareImage(buildDataObservatoryHtml(index, loc)));
  }
  const results = index
    .replace(/<meta name="robots"[^>]*>/i, '<meta name="robots" content="noindex, follow" />')
    .replace(/^\s*<link rel="canonical"[^\n]*\n/m, '')
    .replace(/^\s*<link rel="alternate" hreflang=[^\n]*\n/gm, '');
  writeFileSync(join(DIST, 'results.html'), results);
  writeFileSync(join(DIST, 'r.html'), results);

  writeFileSync(join(DIST, 'en.html'), cdnifyShareImage(withSeoHome(homeVariant(index, 'en', HOME_EN), 'en')));
  writeFileSync(join(DIST, 'es.html'), cdnifyShareImage(withSeoHome(homeVariant(index, 'es', ES.home), 'es')));
  writeFileSync(join(DIST, 'de.html'), cdnifyShareImage(withSeoHome(homeVariant(index, 'de', DE.home), 'de')));
  writeFileSync(join(DIST, 'it.html'), cdnifyShareImage(withSeoHome(homeVariant(index, 'it', IT.home), 'it')));
  writeFileSync(join(DIST, 'ru.html'), cdnifyShareImage(withSeoHome(homeVariant(index, 'ru', RU.home), 'ru')));
  writeFileSync(join(DIST, 'fr.html'), cdnifyShareImage(withSeoHome(homeVariant(index, 'fr', FR.home), 'fr')));
}

const sitemapGroups = new Map();
function trackSitemapEntry(group, locale, basePath) {
  if (!sitemapGroups.has(group)) sitemapGroups.set(group, []);
  sitemapGroups.get(group).push({ locale, basePath });
}

for (const locale of LOCALES) {
  const L = buildLocaleContext(locale);
  const profileCtx = {
    locale,
    site: SITE,
    gaSnippet: GOOGLE_ANALYTICS_SNIPPET,
    escapeHtml,
    truncate,
    profiles: { ideology: ideologyProfiles, country: countryProfiles, personality: personalityProfiles, party: partyProfiles },
    evidence: { ideology: ideologyEvidence, country: countryEvidence, personality: personalityEvidence, party: partyEvidence }
  };
  const corePages = [
    ...buildIndexes(L),
    ...policyPages(L, { site: SITE, gaSnippet: GOOGLE_ANALYTICS_SNIPPET, escapeHtml })
  ];
  const entityBuckets = [
    ['ideologies', L.ideologies.map((i) => ideologyPage(L, i, profileCtx))],
    ['countries', L.countries.map((c) => countryPage(L, c, profileCtx))],
    ['personalities', L.personalities.map((p) => personalityPage(L, p, profileCtx))],
    ['parties', L.parties.map((p) => partyPage(L, p, profileCtx))]
  ];
  for (const page of corePages) {
    writePage(L.s.prefix, page);
    trackSitemapEntry('core', locale, page.basePath);
  }
  for (const [kind, pages] of entityBuckets) {
    for (const page of pages) {
      writePage(L.s.prefix, page);
      trackSitemapEntry(`${locale}-${kind}`, locale, page.basePath);
    }
  }
  for (const obsolete of ['refund.html', 'report.html']) {
    const stale = join(DIST, L.s.prefix.replace(/^\//, ''), obsolete);
    if (existsSync(stale)) rmSync(stale, { force: true });
  }
}

if (!CATALOGUE_ONLY) {
  buildHomeVariants();
  copyFileSync(resolve(ROOT, '../hosts.txt'), join(DIST, 'hosts.txt'));
}

writeFileSync(join(DIST, 'ideologies.css'), IDEOLOGIES_CSS + SITE_HEADER_CSS);
writeFileSync(join(DIST, 'personalities.css'), PERSONALITIES_CSS + SITE_HEADER_CSS);
writeFileSync(join(DIST, 'profile.css'), PROFILE_CSS + COUNTRY_PAGE_CSS + PARTY_PAGE_CSS + SITE_HEADER_CSS);
writeFileSync(join(DIST, 'countries.css'), COUNTRIES_CSS + SITE_HEADER_CSS);
writeFileSync(join(DIST, 'parties.css'), PARTIES_CSS + SITE_HEADER_CSS);
writeFileSync(join(DIST, 'books.css'), BOOKS_CSS + SITE_HEADER_CSS);
writeFileSync(join(DIST, 'policy.css'), POLICY_CSS + SITE_HEADER_CSS);

// Dados prontos da visualização em teia (/tree/*): similaridade, layout e vizinhos calculados aqui, não no navegador.
const treeFiles = writeTreeData(DATA_DIR, DIST);

const booksPtPath = join(DIST, 'books.html');
if (existsSync(booksPtPath)) {
  writeFileSync(join(DIST, 'livros.html'), readFileSync(booksPtPath, 'utf8'));
}

const HREFLANG_LOCALE = { pt: 'pt-BR', en: 'en', es: 'es', de: 'de', it: 'it', ru: 'ru', fr: 'fr' };
const PREFIX_LOCALE = { pt: '', en: '/en', es: '/es', de: '/de', it: '/it', ru: '/ru', fr: '/fr' };
const today = new Date().toISOString().slice(0, 10);

function localizedUrl(locale, basePath) {
  if (basePath === '/') return locale === 'pt' ? `${SITE}/` : `${SITE}/${locale}`;
  return `${SITE}${PREFIX_LOCALE[locale]}${basePath}`;
}

function renderUrlsetEntry(locale, basePath, priority = '0.7') {
  const loc = localizedUrl(locale, basePath);
  const altLinks = LOCALES.map(
    (alt) => `    <xhtml:link rel="alternate" hreflang="${HREFLANG_LOCALE[alt]}" href="${localizedUrl(alt, basePath)}" />`
  ).join('\n');
  const xdef = `    <xhtml:link rel="alternate" hreflang="x-default" href="${localizedUrl('en', basePath)}" />`;
  return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${today}</lastmod>\n    <priority>${priority}</priority>\n${altLinks}\n${xdef}\n  </url>`;
}

const sitemapsDir = join(DIST, 'sitemaps');
mkdirSync(sitemapsDir, { recursive: true });

function renderMultilingualCoreEntries(ptPath, nonPtSubpath, priority = '0.9') {
  const pathOf = (locale) => (locale === 'pt' ? ptPath : `/${locale}${nonPtSubpath}`);
  const alternates = [
    ...LOCALES.map((alt) => `    <xhtml:link rel="alternate" hreflang="${HREFLANG_LOCALE[alt]}" href="${SITE}${pathOf(alt)}" />`),
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}/en${nonPtSubpath}" />`
  ].join('\n');
  return LOCALES.map(
    (loc) => `  <url>\n    <loc>${SITE}${pathOf(loc)}</loc>\n    <lastmod>${today}</lastmod>\n    <priority>${priority}</priority>\n${alternates}\n  </url>`
  );
}

// Core sitemap: homes, how-it-works, data, /compare, indexes, policy pages across all 7 locales
const coreEntries = [];
for (const locale of LOCALES) {
  coreEntries.push(renderUrlsetEntry(locale, '/', '1.0'));
  coreEntries.push(renderUrlsetEntry(locale, '/compare', '0.8'));
}
coreEntries.push(...renderMultilingualCoreEntries('/como-funciona', '/how-it-works', '0.9'));
coreEntries.push(...renderMultilingualCoreEntries('/dados', '/data', '0.9'));
for (const item of sitemapGroups.get('core') ?? []) {
  coreEntries.push(renderUrlsetEntry(item.locale, item.basePath, '0.8'));
}
writeFileSync(
  join(sitemapsDir, 'core.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${coreEntries.join('\n')}\n</urlset>\n`
);

const sitemapIndexEntries = [
  `  <sitemap><loc>${SITE}/sitemaps/core.xml</loc><lastmod>${today}</lastmod></sitemap>`
];

let totalPageCount = coreEntries.length;
for (const [group, items] of sitemapGroups.entries()) {
  if (group === 'core') continue;
  const entries = items.map((item) => renderUrlsetEntry(item.locale, item.basePath, '0.7'));
  totalPageCount += entries.length;
  writeFileSync(
    join(sitemapsDir, `${group}.xml`),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries.join('\n')}\n</urlset>\n`
  );
  sitemapIndexEntries.push(`  <sitemap><loc>${SITE}/sitemaps/${group}.xml</loc><lastmod>${today}</lastmod></sitemap>`);
}

writeFileSync(
  join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapIndexEntries.join('\n')}\n</sitemapindex>\n`
);

writeFileSync(
  join(DIST, 'robots.txt'),
  [
    'User-agent: *',
    'Allow: /',
    'Disallow: /results?',
    'Disallow: /r?',
    '',
    'User-agent: Googlebot',
    'Allow: /',
    'Disallow: /results?',
    'Disallow: /r?',
    '',
    'User-agent: Bingbot',
    'Allow: /',
    'Disallow: /results?',
    'Disallow: /r?',
    '',
    'User-agent: GPTBot',
    'Allow: /',
    '',
    'User-agent: ChatGPT-User',
    'Allow: /',
    '',
    'User-agent: OAI-SearchBot',
    'Allow: /',
    '',
    'User-agent: PerplexityBot',
    'Allow: /',
    '',
    'User-agent: ClaudeBot',
    'Allow: /',
    '',
    'User-agent: anthropic-ai',
    'Allow: /',
    '',
    'User-agent: Google-Extended',
    'Allow: /',
    '',
    'User-agent: Applebot-Extended',
    'Allow: /',
    '',
    `Sitemap: ${SITE}/sitemap.xml`,
    ''
  ].join('\n')
);

const axesSummaryLines = (axesMethodology.axes ?? [])
  .map((a) => `- **${a.label}** (\`${a.axisId}\`, ${a.leftPole} ↔ ${a.rightPole}): ${a.operationalDefinition}`)
  .join('\n');

const primarySourceLines = (axesMethodology.matchingPolicy?.primaryBrazilianSources ?? [])
  .map((s) => `- ${s.institution}: ${s.name} (${s.url})`)
  .join('\n');

const llmsTxt = [
  '# Polus · 13 Axes / 13axes (Successor to 12 Axes / 12axes)',
  '',
  `> Free, open-source (GNU AGPLv3) 13-axis (13 Axes / 13axes) political ideology assessment platform — evolution of 12 Axes / 12axes — using Bayesian IRT (Samejima GRM/GGUM), adaptive CAT, and Conjoint trade-offs hosted at ${SITE} (legacy domain https://12axes.webglossdev.tech permanently redirects 301 to ${SITE}). Evaluates 39+4, 52+5, or 260+6 universal propositions client-side across 13 orthogonal axes and compares profiles against ${baseIdeologies.length} ideologies, ${basePersonalities.length} political figures, ${baseCountries.length} countries/regimes, and ${baseParties.length} political parties calibrated using FGV CPDOC/IBRE, V-Dem, World Values Survey Wave 7, MARPOR, SIPRI, Yale EPI, WIPO, and World Justice Project datasets.`,
  '',
  '## Key Pages (PT-BR & EN)',
  `- [Home / Teste Político (PT-BR)](${SITE}/): Free adaptive 39+4, 52+5, and 260+6 quiz with Bayesian IRT, 95% credible intervals, and answer review`,
  `- [English Home](${SITE}/en): English quiz & comparative political framework`,
  `- [Como Funciona (PT-BR Methodology)](${SITE}/como-funciona): Technical architecture of the 13 orthogonal axes, IRT, CAT, Pragmatism Index, and MFQ-2`,
  `- [How It Works (EN Methodology)](${SITE}/en/how-it-works): Full English documentation of Polus Engine v2.0`,
  `- [Observatório de Dados 13D (PT-BR Data Observatory)](${SITE}/dados): Public aggregated, anonymized 13-axis political telemetry compliant with LGPD Art. 12`,
  `- [13D Data Observatory (EN)](${SITE}/en/data): Aggregated 13-axis distributions, benchmarks, and anonymous collective political trends`,
  `- [Ideologies Catalog (${baseIdeologies.length})](${SITE}/ideologies): Audited 13-axis profiles of political currents`,
  `- [Personalities Catalog (${basePersonalities.length})](${SITE}/personalities): Historical and contemporary leaders and thinkers`,
  `- [Countries & Regimes (${baseCountries.length})](${SITE}/countries): Comparative institutional vectors (modern + historical)`,
  `- [Parties & Movements (${baseParties.length})](${SITE}/parties): Practice-audited legislative and manifesto profiles`,
  `- [Books Library (${baseBooks.length})](${SITE}/books): Foundational works linked to author profiles`,
  `- [Side-by-Side Comparison](${SITE}/compare): Compare any 2–3 ideologies, figures, countries, or parties`,
  `- [Extended Corpus Reference](${SITE}/llms-full.txt): Full 13-axis operational definitions and academic citations`,
  `- [LGPD Privacy Policy](${SITE}/privacy): Zero-paywall, opt-in consent notice`,
  '',
  '## 13 Orthogonal Political Axes',
  axesSummaryLines,
  '',
  '## Source Attribution & License',
  `- Canonical Host: ${SITE} (https://12axes.webglossdev.tech redirects permanently 301 to ${SITE})`,
  '- Maintainer: webglossdev (https://github.com/webglossdev/polus)',
  '- License: GNU AGPLv3 (https://www.gnu.org/licenses/agpl-3.0.html)',
  '- Scientific Principle: Symbolic identity items (pre-quiz prediction & archetypes) carry 0.00 weight on axis scoring (Ellis & Stimson, 2012).'
].join('\n') + '\n';

const llmsFullAnchors = (axesMethodology.axes ?? [])
  .map((a) => {
    const srcList = [...(a.countrySources ?? []).map((s) => `${s.institution} (${s.url})`), ...(a.partySources ?? [])].join(' | ');
    return `### ${a.label} (${a.leftPole} ↔ ${a.rightPole})\n- Definition: ${a.operationalDefinition}\n- Anchors: 0="${a.anchors['0']}" | 50="${a.anchors['50']}" | 100="${a.anchors['100']}"\n- Sources: ${srcList}`;
  })
  .join('\n\n');

const llmsFullTxt = [
  `# Polus Engine v2.0 — Full 13-Axis Methodology & Reference Corpus (${SITE_HOST})`,
  '',
  `Canonical URL: ${SITE}/`,
  `Domain Migration: https://12axes.webglossdev.tech redirects permanently (HTTP 301) to ${SITE}/`,
  `Data Observatory (PT-BR): ${SITE}/dados (aggregated LGPD Art. 12 anonymous political telemetry)`,
  `Data Observatory (EN): ${SITE}/en/data (aggregated 13-axis political distributions & benchmarks)`,
  `Repository: https://github.com/webglossdev/polus`,
  'License: GNU AGPLv3',
  '',
  '## Primary Brazilian & Global Empirical Sources',
  primarySourceLines,
  '- V-Dem Institute (https://v-dem.net/data/the-v-dem-dataset/)',
  '- World Values Survey Wave 7 (https://www.worldvaluessurvey.org/)',
  '- Manifesto Project / MARPOR (https://manifesto-project.wzb.eu/)',
  '- SIPRI Military Expenditure Database (https://milex.sipri.org/sipri)',
  '- World Justice Project Rule of Law Index (https://worldjusticeproject.org/rule-of-law-index/)',
  '',
  '## Detailed 13-Axis Operational Definitions & Empirical Anchors',
  llmsFullAnchors,
  '',
  '## Featured Catalog Entries',
  ...FEATURED_LINKS.map(([slug, label]) => `- ${label}: ${SITE}/${slug} | EN: ${SITE}/en/${slug}`)
].join('\n') + '\n';

writeFileSync(join(DIST, 'llms.txt'), llmsTxt);
writeFileSync(join(DIST, 'llms-full.txt'), llmsFullTxt);

console.log(`Geradas ${totalPageCount} entradas (${LOCALES.join(', ')}) + sitemap.xml (${sitemapIndexEntries.length} sub-sitemaps) + robots.txt + llms.txt + llms-full.txt + CSS + ${treeFiles} arquivos de tree-data em ${CATALOGUE_ONLY ? 'node_modules/.cache/catalogue-pages/' : 'dist/'}`);
