// Página /countries (e /en/countries): países atuais e regimes históricos
// agrupados por época, com busca, filtro, bandeira e a faixa de 13 ícones de polo.
// Reaproveita o CSS do catálogo de personalidades e troca o retrato pela bandeira.
import { buildCollectionJsonLd } from './evidence-html.mjs';
import { pluralIndex } from './plural.mjs';
import { siteFooter, siteHeader } from './site-header.mjs';
import { SITE_HOST } from './site-config.mjs';
import { ARROW, INDEX_VIEW_STR, dna, dnaLegend } from './ideologies-index.mjs';
import { poleSprite } from './pole-icons.mjs';
import { PERSONALITIES_CSS, catalogHead } from './personalities-index.mjs';
import { buildCardPoles, renderFilterButton, renderFilterDrawer, renderClientFilterScript } from './catalogue-filters.mjs';
import { ES } from './locales/es.mjs';
import { DE } from './locales/de.mjs';
import { IT } from './locales/it.mjs';
import { RU } from './locales/ru.mjs';
import { FR } from './locales/fr.mjs';

// Épocas, na ordem do catálogo (cores calibradas Studio Obsidian).
const ERAS = [
  { key: 'antiguidade', until: 300, c: '#F5B951', cb: 'rgba(245,185,81,0.14)' },
  { key: 'medieval', until: 1500, c: '#C084FC', cb: 'rgba(192,132,252,0.14)' },
  { key: 'moderna', until: 1800, c: '#38BDF8', cb: 'rgba(56,189,248,0.14)' },
  { key: 'xix', until: 1900, c: '#E08963', cb: 'rgba(224,137,99,0.14)' },
  { key: 'xx', until: Infinity, c: '#EF6B6B', cb: 'rgba(239,107,107,0.14)' }
];
const CURRENT = { key: 'atuais', c: '#34D399', cb: 'rgba(52,211,153,0.14)' };

// Anos de início e fim do período ("c. 900–192 a.C.", "509–27 a.C.",
// "27 a.C.–476 d.C.", "março–maio de 1871", "1922–1991", "2024–"). Anos a.C.
// são negativos; sem ano final, fim = início; sem número nenhum, null.
export function periodRange(period = '') {
  const parts = period.split('–');
  const nums = parts.map((part) => part.match(/\d+/)).map((m) => (m ? Number(m[0]) : null));
  const years = nums.filter((n) => n !== null);
  if (years.length === 0) return null;
  const allBc = period.includes('a.C.') && !period.includes('d.C.');
  const sign = (i) => (allBc || parts[i].includes('a.C.') ? -1 : 1);
  const idx = nums.map((n, i) => (n === null ? -1 : i)).filter((i) => i >= 0);
  const start = sign(idx[0]) * nums[idx[0]];
  const end = sign(idx[idx.length - 1]) * nums[idx[idx.length - 1]];
  return { start, end };
}

const STR = {
  pt: {
    skip: 'Pular para a lista',
    catalogNav: 'Catálogo',
    homeAria: '13 axes, página inicial',
    eyebrow: 'Catálogo',
    lead: (cur, hist) => `${cur} países atuais e ${hist} regimes históricos com perfil completo nos 13 eixos. Da Antiguidade à política de hoje, descubra onde cada um se posiciona.`,
    stats: ['perfis', 'países atuais', 'regimes históricos', 'anos de história'],
    erasAria: 'Épocas',
    searchLabel: 'Buscar país ou regime',
    searchPlaceholder: 'Buscar país, regime ou época',
    filterAria: 'Filtrar por época',
    historicalBlock: 'Regimes históricos',
    countCurrent: ['país', 'países'],
    countHistorical: ['regime', 'regimes'],
    viewProfile: 'Ver perfil',
    dnaNote:
      '<b>Assinatura 13D (barras acima = polo esquerdo · abaixo = polo direito):</b> cada coluna corresponde a um eixo em ordem:',
    legendAria: 'Ordem dos 13 eixos na assinatura vetorial',
    emptyTitle: 'Nenhum país encontrado',
    emptyText: 'Tente outro termo ou limpe os filtros.',
    found: ['perfil encontrado', 'perfis encontrados'],
    clear: 'Limpar filtros',
    flagAlt: (name) => `Bandeira: ${name}`,
    ctaTitle: 'Em que país você se encaixaria?',
    ctaText: 'Responda ao quiz e descubra quais países e regimes históricos mais combinam com você.',
    takeTheTest: 'Fazer o teste',
    footer: `Quiz político independente · ${SITE_HOST} · Polus · GNU AGPLv3`,
    otherLang: { label: 'English', href: '/en/countries' },
    labels: {
      atuais: 'Países atuais',
      antiguidade: 'Antiguidade',
      medieval: 'Idade Média',
      moderna: 'Idade Moderna',
      xix: 'Século XIX',
      xx: 'Séculos XX e XXI'
    },
    descriptions: {
      atuais: 'Estados e regiões autônomas de hoje, cada um com seu regime político e perfil nos 13 eixos.',
      antiguidade: 'Cidades-Estado, repúblicas e impérios do mundo antigo.',
      medieval: 'Impérios, repúblicas mercantes e comunidades medievais.',
      moderna: 'Monarquias, impérios coloniais e repúblicas da era moderna.',
      xix: 'Impérios, nações recém-unificadas e experiências revolucionárias do século XIX.',
      xx: 'Regimes dos séculos XX e XXI: totalitarismos, ditaduras, revoluções e experiências democráticas.'
    }
  },
  en: {
    skip: 'Skip to the list',
    catalogNav: 'Catalog',
    homeAria: '13 axes, home page',
    eyebrow: 'Catalog',
    lead: (cur, hist) => `${cur} modern countries and ${hist} historical regimes with a full profile across the 13 axes. From Antiquity to today's politics, see where each one stands.`,
    stats: ['profiles', 'modern countries', 'historical regimes', 'years of history'],
    erasAria: 'Eras',
    searchLabel: 'Search country or regime',
    searchPlaceholder: 'Search country, regime or era',
    filterAria: 'Filter by era',
    historicalBlock: 'Historical regimes',
    countCurrent: ['country', 'countries'],
    countHistorical: ['regime', 'regimes'],
    viewProfile: 'View profile',
    dnaNote:
      '<b>13D signature sparkline (up = left pole · down = right pole):</b> columns follow the 13 axes in order:',
    legendAria: 'Order of the 13 axes in the vector sparkline',
    emptyTitle: 'No country found',
    emptyText: 'Try another term or clear the filters.',
    found: ['profile found', 'profiles found'],
    clear: 'Clear filters',
    flagAlt: (name) => `Flag: ${name}`,
    ctaTitle: 'Which country would you fit in?',
    ctaText: 'Take the quiz and find out which countries and historical regimes match you best.',
    takeTheTest: 'Take the test',
    footer: `Independent political quiz · ${SITE_HOST} · Polus · GNU AGPLv3`,
    otherLang: { label: 'Português', href: '/countries' },
    labels: {
      atuais: 'Modern countries',
      antiguidade: 'Antiquity',
      medieval: 'Middle Ages',
      moderna: 'Early modern era',
      xix: '19th century',
      xx: '20th and 21st centuries'
    },
    descriptions: {
      atuais: "Today's states and autonomous regions, each with its political regime and profile across the 13 axes.",
      antiguidade: 'City-states, republics and empires of the ancient world.',
      medieval: 'Empires, merchant republics and medieval communities.',
      moderna: 'Monarchies, colonial empires and republics of the early modern era.',
      xix: 'Empires, newly unified nations and revolutionary experiments of the 19th century.',
      xx: 'Regimes of the 20th and 21st centuries: totalitarianisms, dictatorships, revolutions and democratic experiments.'
    }
  }
};
STR.es = { ...STR.en, ...ES.countriesIndex };
STR.de = { ...STR.en, ...DE.countriesIndex };
STR.it = { ...STR.en, ...IT.countriesIndex };
STR.ru = { ...STR.en, ...RU.countriesIndex };
STR.fr = { ...STR.en, ...FR.countriesIndex };

export function countriesIndexPage(L, { locale, site, gaSnippet, escapeHtml, profiles, title, description }) {
  const t = STR[locale];
  const prefix = L.s.prefix;
  const collator = new Intl.Collator(L.s.htmlLang);

  const current = L.countries.filter((c) => !c.historical).sort((a, b) => collator.compare(a.name, b.name));
  const historical = L.countries
    .filter((c) => c.historical)
    .map((c) => ({ c, range: periodRange(c.period) }))
    .map((h) => ({ ...h, start: h.range?.start ?? null }));
  const undated = historical.filter((h) => h.start === null);
  if (undated.length > 0) {
    throw new Error(`countries: regime sem ano no período: ${undated.map((h) => `${h.c.id} (${h.c.period})`).join(', ')}`);
  }
  historical.sort((a, b) => a.start - b.start || collator.compare(a.c.name, b.c.name));

  const groups = [
    { ...CURRENT, items: current, count: t.countCurrent },
    ...ERAS.map((era, i) => ({
      ...era,
      count: t.countHistorical,
      items: historical
        .filter((h) => h.start < era.until && (i === 0 || h.start >= ERAS[i - 1].until))
        .map((h) => h.c)
    }))
  ].filter((g) => g.items.length > 0);

  const earliest = historical.length ? historical[0].start : new Date().getFullYear();
  const years = Math.round((new Date().getFullYear() - earliest) / 100) * 100;
  const n = L.countries.length;

  const vars = (g) => `--c:${g.c};--cb:${g.cb}`;
  const abar = groups
    .map((g) => `<a class="ab${g.key === CURRENT.key ? ' cur' : ''}" href="#${g.key}" style="--c:${g.c}"><b>${g.items.length}</b><span>${escapeHtml(t.labels[g.key])}</span></a>`)
    .join('');
  const chips = groups
    .map((g) => `<button type="button" class="chip" data-cat="${g.key}" style="${vars(g)}" aria-pressed="false"><span class="dot"></span>${escapeHtml(t.labels[g.key])}<em>${g.items.length}</em></button>`)
    .join('');
  const legend = dnaLegend(L.axes, escapeHtml);
  const { drawerHtml, activeFiltersBar } = renderFilterDrawer({ axes: L.axes, locale, type: 'countries', escapeHtml });

  const card = (c) => {
    const text = [c.name, c.category, c.period, c.description].filter(Boolean).join(' ').toLowerCase();
    const vec = profiles.get(c.id);
    const poles = buildCardPoles(L.axes, vec);
    const rels = (c.religions || []).join(' ');
    return `<li class="pc" data-text="${escapeHtml(text)}" data-poles="${escapeHtml(poles)}" data-religions="${escapeHtml(rels)}"><a href="${prefix}/countries/${c.id}"><span class="pc-top"><span class="fl"><img src="${c.flagPath}" alt="${escapeHtml(t.flagAlt(c.name))}" loading="lazy" decoding="async"></span><span class="pc-id"><h3>${escapeHtml(c.name)}</h3><span class="meta">${escapeHtml(c.category)}</span>${c.historical && c.period ? `<span class="life">${escapeHtml(c.period)}</span>` : ''}</span></span><p>${escapeHtml(c.description)}</p><span class="ic-foot">${dna(L.axes, vec, escapeHtml)}<span class="go">${escapeHtml(t.viewProfile)} ${ARROW}</span></span></a></li>`;
  };

  const section = (g) =>
    `<section class="cat" id="${g.key}" data-cat="${g.key}" style="${vars(g)}" aria-labelledby="h-${g.key}"><header class="cat-head"><div class="cat-title"><span class="cat-mark" aria-hidden="true"></span><div><h2 id="h-${g.key}">${escapeHtml(t.labels[g.key])}</h2><p>${escapeHtml(t.descriptions[g.key])}</p></div></div><span class="cat-count" data-one="${escapeHtml(g.count[0])}" ${g.count.length > 2 ? `data-few="${escapeHtml(g.count[1])}" ` : ''}data-many="${escapeHtml(g.count[g.count.length - 1])}"><b class="cc">${g.items.length}</b> <span class="cl">${escapeHtml(g.count[pluralIndex(g.items.length, g.count.length)])}</span></span></header><ul class="grid">${g.items.map(card).join('')}</ul></section>`;

  const currentGroup = groups.filter((g) => g.key === CURRENT.key);
  const eraGroups = groups.filter((g) => g.key !== CURRENT.key);
  const sections =
    currentGroup.map(section).join('') +
    (eraGroups.length ? `<h2 class="block-t" id="historicos-t">${escapeHtml(t.historicalBlock)}</h2>${eraGroups.map(section).join('')}` : '');

  const basePath = '/countries';
  const jsonLd = buildCollectionJsonLd({
    site,
    prefix,
    basePath,
    name: L.s.countriesIndexHeading,
    description,
    htmlLang: L.s.htmlLang,
    navName: L.s.navCountries,
    items: L.countries.map((c) => ({ name: c.name, path: `/countries/${c.id}` }))
  });
  const scriptStrings = JSON.stringify({ found: t.found, clear: t.clear });
  const fmt = new Intl.NumberFormat(L.s.htmlLang);

  const html = `<!doctype html>
<html lang="${L.s.htmlLang}">
  ${catalogHead(L, { site, basePath, title, description, ogType: 'website', ogImage: '/logo.png', css: '/countries.css', jsonLd, gaSnippet, escapeHtml })}
  <body>
${poleSprite(L.axes)}
<a class="skip" href="#lista">${escapeHtml(t.skip)}</a>
${siteHeader({ L, basePath, current: 'countries', webView: '/tree/countries' })}

<div class="wrap hero">
  <p class="crumbs"><a href="${prefix || '/'}">${escapeHtml(L.s.home)}</a> / ${escapeHtml(L.s.navCountries)}</p>
  <p class="eyebrow">${escapeHtml(t.eyebrow)}</p>
  <h1>${escapeHtml(L.s.countriesIndexHeading)}</h1>
  <p class="lead">${escapeHtml(t.lead(current.length, historical.length))}</p>
  <div class="stats"><div><b>${n}</b><span>${escapeHtml(t.stats[0])}</span></div><div><b>${current.length}</b><span>${escapeHtml(t.stats[1])}</span></div><div><b>${historical.length}</b><span>${escapeHtml(t.stats[2])}</span></div><div><b>~${fmt.format(years)}</b><span>${escapeHtml(t.stats[3])}</span></div></div>
  <nav class="abar" aria-label="${escapeHtml(t.erasAria)}">${abar}</nav>
</div>

<div class="tools" role="search"><div class="wrap">
  <label class="search"><span class="sr">${escapeHtml(t.searchLabel)}</span>
    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
    <input id="q" type="search" placeholder="${escapeHtml(t.searchPlaceholder)}" autocomplete="off"><kbd class="search-kbd" aria-hidden="true">/</kbd></label>
  ${renderFilterButton(locale)}
  <div class="chips" role="group" aria-label="${escapeHtml(t.filterAria)}">${chips}</div>
  <nav class="view-toggle" aria-label="${escapeHtml((INDEX_VIEW_STR[locale] ?? INDEX_VIEW_STR.en).viewMode)}"><span class="vt-btn is-active">${escapeHtml((INDEX_VIEW_STR[locale] ?? INDEX_VIEW_STR.en).list)}</span><a class="vt-btn" href="${prefix}/tree/countries">${escapeHtml((INDEX_VIEW_STR[locale] ?? INDEX_VIEW_STR.en).web)}</a></nav>
</div></div>
${drawerHtml}

<main id="lista" class="wrap">
  ${activeFiltersBar}
  <p class="result-info" id="info" aria-live="polite"></p>
  <p class="dna-note">${t.dnaNote}</p>
  <ul class="legend" aria-label="${escapeHtml(t.legendAria)}">${legend}</ul>
  ${sections}
  <div class="empty" id="empty"><h2>${escapeHtml(t.emptyTitle)}</h2><p>${escapeHtml(t.emptyText)}</p></div>
  <aside class="cta"><div><h2>${escapeHtml(t.ctaTitle)}</h2><p>${escapeHtml(t.ctaText)}</p></div><a class="btn" href="${prefix || '/'}">${escapeHtml(t.takeTheTest)} ${ARROW}</a></aside>
</main>
${siteFooter({ L, basePath })}
<script>
window.__SCRIPT_STRINGS__=${scriptStrings};
${renderClientFilterScript({ cardSelector: '.pc', hasHistorical: true, locale })}
</script>
  </body>
</html>`;

  return { basePath, html };
}

export const COUNTRIES_CSS = `${PERSONALITIES_CSS}
.fl{flex:none;width:72px;height:48px;border-radius:8px;overflow:hidden;background:#0F131C;border:1px solid rgba(255,255,255,.10);display:grid;place-items:center}
.fl img{width:100%;height:100%;object-fit:contain;display:block}
.abar{grid-template-columns:1.6fr repeat(5,1fr)}
.ab{border-top:3px solid var(--c);transition:transform .15s,border-color .15s}
.ab:hover{transform:translateY(-2px);border-color:rgba(255,255,255,.22);border-top-color:var(--c)}
.ab b{color:var(--c)}
.ab.cur{background:rgba(123,196,164,.14);border-color:rgba(123,196,164,.40);color:var(--tinta)}.ab.cur b{color:var(--c)}.ab.cur span{color:#C5CBD8}
.block-t{font-family:var(--display);font-weight:600;font-size:clamp(28px,3.6vw,44px);letter-spacing:-.035em;margin:56px 0 -8px;padding-top:24px;border-top:1px solid var(--borda);color:var(--tinta)}
.block-t[hidden]{display:none}
@media (max-width:980px){.abar{grid-template-columns:repeat(3,1fr)}}
@media (max-width:640px){.abar{display:grid;grid-template-columns:repeat(2,1fr)}.fl{width:60px;height:40px}}
`;
