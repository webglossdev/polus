// Página /ideologies (e /en/ideologies): catálogo agrupado por espectro, com busca,
// filtro por espectro e a "faixa" de 13 ícones de polo que resume o vetor de cada
// ideologia. Tem layout e CSS próprios (ideologies.css), separados do pages.css
// das páginas de detalhe.
import { buildCollectionJsonLd } from './evidence-html.mjs';
import { pluralIndex } from './plural.mjs';
import { renderCatalogHead, siteFooter, siteHeader } from './site-header.mjs';
import { SITE_HOST } from './site-config.mjs';
import { poleSprite, poleUse } from './pole-icons.mjs';
import { buildCardPoles, renderFilterButton, renderFilterDrawer, renderClientFilterScript, FILTERS_CSS } from './catalogue-filters.mjs';
import { ES } from './locales/es.mjs';
import { DE } from './locales/de.mjs';
import { IT } from './locales/it.mjs';
import { RU } from './locales/ru.mjs';
import { FR } from './locales/fr.mjs';

// Paleta calibrada Studio Obsidian, na ordem do espectro.
export const SPECTRUM = [
  { key: 'esq-radical', c: '#EF6B6B', cb: 'rgba(239,107,107,0.14)' },
  { key: 'esquerda', c: '#34D399', cb: 'rgba(52,211,153,0.14)' },
  { key: 'centro', c: '#94A3B8', cb: 'rgba(148,163,184,0.13)' },
  { key: 'direita', c: '#38BDF8', cb: 'rgba(56,189,248,0.14)' },
  { key: 'ext-direita', c: '#6366F1', cb: 'rgba(99,102,241,0.15)' },
  { key: 'terceira', c: '#C084FC', cb: 'rgba(192,132,252,0.14)' },
  { key: 'libertario', c: '#F5B951', cb: 'rgba(245,185,81,0.14)' },
  { key: 'anarquismo', c: '#E2E8F0', cb: 'rgba(226,232,240,0.12)' }
];

export const INDEX_VIEW_STR = {
  pt: { viewMode: 'Modo de visualização', list: 'Lista', web: 'Teia', axisKey: 'Chave dos 13 eixos (ordem da assinatura)', searchIdeology: 'Buscar ideologia…' },
  en: { viewMode: 'View mode', list: 'List', web: 'Web', axisKey: '13-axis key (signature column order)', searchIdeology: 'Search ideology…' },
  es: { viewMode: 'Modo de vista', list: 'Lista', web: 'Red', axisKey: 'Clave de los 13 ejes (orden de la firma)', searchIdeology: 'Buscar ideología…' },
  de: { viewMode: 'Ansichtsmodus', list: 'Liste', web: 'Netz', axisKey: '13-Achsen-Schlüssel (Signatur-Reihenfolge)', searchIdeology: 'Ideologie suchen…' },
  it: { viewMode: 'Modalità di visualizzazione', list: 'Elenco', web: 'Rete', axisKey: 'Chiave dei 13 assi (ordine della firma)', searchIdeology: 'Cerca ideologia…' },
  ru: { viewMode: 'Режим просмотра', list: 'Список', web: 'Сеть', axisKey: 'Ключ 13 осей (порядок подписи)', searchIdeology: 'Найти идеологию…' },
  fr: { viewMode: 'Mode d’affichage', list: 'Liste', web: 'Réseau', axisKey: 'Clé des 13 axes (ordre de la signature)', searchIdeology: 'Rechercher une idéologie…' }
};

export const CATEGORY_KEY = {
  'esquerda radical': 'esq-radical',
  'radical left': 'esq-radical',
  'izquierda radical': 'esq-radical',
  izquierda: 'esquerda',
  derecha: 'direita',
  'extrema derecha': 'ext-direita',
  'tercera posición': 'terceira',
  'radikale linke': 'esq-radical',
  linke: 'esquerda',
  mitte: 'centro',
  rechte: 'direita',
  'extreme rechte': 'ext-direita',
  'dritte position': 'terceira',
  'sinistra radicale': 'esq-radical',
  sinistra: 'esquerda',
  destra: 'direita',
  'estrema destra': 'ext-direita',
  'terza posizione': 'terceira',
  'радикальные левые': 'esq-radical',
  левые: 'esquerda',
  центр: 'centro',
  правые: 'direita',
  'крайне правые': 'ext-direita',
  'третья позиция': 'terceira',
  либертарианцы: 'libertario',
  анархисты: 'anarquismo',
  'gauche radicale': 'esq-radical',
  gauche: 'esquerda',
  centre: 'centro',
  droite: 'direita',
  'extrême droite': 'ext-direita',
  'troisième position': 'terceira',
  libertarien: 'libertario',
  anarchiste: 'anarquismo',
  anarchico: 'anarquismo',
  libertär: 'libertario',
  anarchistisch: 'anarquismo',
  libertario: 'libertario',
  anarquista: 'anarquismo',
  esquerda: 'esquerda',
  left: 'esquerda',
  'esquerda tecnossocialista pós-capitalista': 'esquerda',
  'post-capitalist techno-socialist left': 'esquerda',
  centro: 'centro',
  center: 'centro',
  direita: 'direita',
  right: 'direita',
  'extrema direita': 'ext-direita',
  'far-right': 'ext-direita',
  'terceira posição': 'terceira',
  'third position': 'terceira',
  libertário: 'libertario',
  libertarian: 'libertario',
  anarquismo: 'anarquismo',
  anarchist: 'anarquismo'
};

const STR = {
  pt: {
    skip: 'Pular para a lista',
    catalogNav: 'Catálogo',
    homeAria: '13 axes, página inicial',
    eyebrow: 'Catálogo',
    lead: (n) => `As ${n} correntes políticas mapeadas pelo Polus, organizadas por espectro. Cada uma tem descrição e perfil completo nos 13 eixos.`,
    stats: ['correntes', 'espectros', 'eixos por perfil'],
    distribution: 'Distribuição no espectro',
    distributionAria: (label, n) => `${label}: ${n} ideologias`,
    searchLabel: 'Buscar ideologia',
    searchPlaceholder: 'Buscar ideologia…  ( / )',
    filterAria: 'Filtrar por espectro',
    count: 'correntes',
    viewProfile: 'Ver perfil',
    dnaNote:
      '<b>Assinatura 13D (barras acima = polo esquerdo · abaixo = polo direito):</b> cada coluna corresponde a um eixo em ordem:',
    legendAria: 'Ordem dos 13 eixos na assinatura vetorial',
    emptyTitle: 'Nenhuma ideologia encontrada',
    emptyText: 'Tente outro termo ou limpe os filtros.',
    found: ['ideologia encontrada', 'ideologias encontradas'],
    clear: 'Limpar filtros',
    ctaTitle: 'E você, onde se encaixa?',
    ctaText: (n) => `Responda ao quiz e veja com quais dessas ${n} ideologias você é mais compatível.`,
    takeTheTest: 'Fazer o teste',
    footer: `Quiz político independente · ${SITE_HOST} · Polus · GNU AGPLv3`,
    otherLang: { label: 'English', href: '/en/ideologies' },
    descriptions: {
      'esq-radical': 'Comunismo revolucionário ou de partido único, com economia planificada e forte concentração do poder do Estado.',
      esquerda: 'Social-democracia, progressismo e maior intervenção do Estado na economia dentro da democracia liberal.',
      centro: 'Equilíbrio entre mercado e Estado, reformas e estabilidade, com posicionamento moderado ou pragmático.',
      direita: 'Conservadorismo, liberalismo econômico e nacionalismo moderado dentro da democracia liberal.',
      'ext-direita': 'Rejeição explícita da democracia liberal, nacionalismo radical e concentração autoritária do poder.',
      terceira: 'Síntese nacionalista e corporativista que rejeita tanto o capitalismo liberal quanto o marxismo.',
      libertario: 'Estado mínimo, livre mercado, propriedade privada e liberdades individuais, sem abolir o Estado.',
      anarquismo: 'Rejeição do Estado e de toda autoridade coercitiva, com organização social livre e voluntária.'
    }
  },
  en: {
    skip: 'Skip to the list',
    catalogNav: 'Catalog',
    homeAria: '13 axes, home page',
    eyebrow: 'Catalog',
    lead: (n) => `The ${n} political currents mapped by Polus, organized by spectrum. Each one has a description and a full profile across the 13 axes.`,
    stats: ['currents', 'spectrums', 'axes per profile'],
    distribution: 'Distribution across the spectrum',
    distributionAria: (label, n) => `${label}: ${n} ideologies`,
    searchLabel: 'Search ideology',
    searchPlaceholder: 'Search ideology…  ( / )',
    filterAria: 'Filter by spectrum',
    count: 'currents',
    viewProfile: 'View profile',
    dnaNote:
      '<b>13D signature sparkline (up = left pole · down = right pole):</b> columns follow the 13 axes in order:',
    legendAria: 'Order of the 13 axes in the vector sparkline',
    emptyTitle: 'No ideology found',
    emptyText: 'Try another term or clear the filters.',
    found: ['ideology found', 'ideologies found'],
    clear: 'Clear filters',
    ctaTitle: 'And you, where do you fit?',
    ctaText: (n) => `Take the quiz and see which of these ${n} ideologies you are most compatible with.`,
    takeTheTest: 'Take the test',
    footer: `Independent political quiz · ${SITE_HOST} · Polus · GNU AGPLv3`,
    otherLang: { label: 'Português', href: '/ideologies' },
    descriptions: {
      'esq-radical': 'Revolutionary or one-party communism, with a planned economy and strong concentration of state power.',
      esquerda: 'Social democracy, progressivism and greater state intervention in the economy within liberal democracy.',
      centro: 'Balance between market and state, reform and stability, with a moderate or pragmatic stance.',
      direita: 'Conservatism, economic liberalism and moderate nationalism within liberal democracy.',
      'ext-direita': 'Explicit rejection of liberal democracy, radical nationalism and authoritarian concentration of power.',
      terceira: 'Nationalist and corporatist synthesis that rejects both liberal capitalism and Marxism.',
      libertario: 'Minimal state, free market, private property and individual liberties, without abolishing the state.',
      anarquismo: 'Rejection of the state and of all coercive authority, with free and voluntary social organization.'
    }
  }
};
STR.es = { ...STR.en, ...ES.ideologiesIndex };
STR.de = { ...STR.en, ...DE.ideologiesIndex };
STR.it = { ...STR.en, ...IT.ideologiesIndex };
STR.ru = { ...STR.en, ...RU.ideologiesIndex };
STR.fr = { ...STR.en, ...FR.ideologiesIndex };

export const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>';

// Crisp 13-bar diverging SVG sparkline: up for left pole, down for right pole.
export function dna(axes, vector, escapeHtml) {
  const bars = [];
  const titles = [];
  axes.forEach((axis, idx) => {
    const left = vector?.[axis.id] ?? 50;
    const leansLeft = left >= 50;
    const pct = leansLeft ? left : 100 - left;
    const delta = Math.abs(left - 50) / 50;
    const h = Math.max(3, Math.min(12.5, delta * 12.5));
    const y = leansLeft ? 14 - h : 14;
    const x = 1 + idx * 8;
    const opacity = (0.48 + delta * 0.52).toFixed(2);
    bars.push(
      `<rect x="${x}" y="${y.toFixed(1)}" width="5" height="${h.toFixed(1)}" rx="1" fill="currentColor" fill-opacity="${opacity}"/>`
    );
    titles.push(`${axis.label}: ${leansLeft ? axis.leftPole : axis.rightPole} ${Math.round(pct)}%`);
  });
  const totalWidth = Math.max(96, axes.length * 8 + 2);
  return `<span class="dna" title="${escapeHtml(titles.join(' · '))}" aria-hidden="true"><svg class="dna-spark" viewBox="0 0 ${totalWidth} 28" width="${totalWidth}" height="28"><line x1="0" y1="14" x2="${totalWidth}" y2="14" stroke="rgba(255,255,255,0.28)" stroke-width="1"/>${bars.join('')}</svg></span>`;
}

export function shortSummary(text, max = 165) {
  const clean = String(text ?? '').replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const firstSentenceEnd = clean.search(/[.!?](?:\s|$)/);
  if (firstSentenceEnd > 24 && firstSentenceEnd + 1 <= max) return clean.slice(0, firstSentenceEnd + 1);
  const slice = clean.slice(0, max);
  const lastPeriod = slice.lastIndexOf('.');
  if (lastPeriod > 28) return slice.slice(0, lastPeriod + 1);
  const lastSpace = slice.lastIndexOf(' ');
  const trimmed = (lastSpace > 40 ? slice.slice(0, lastSpace) : slice)
    .replace(/[,;:\s]+$/, '')
    .replace(/\s+(?:e|o|a|os|as|um|uma|de|da|do|das|dos|em|no|na|nos|nas|para|por|com|que|ou|and|or|of|the|a|an|in|on|to|for|with|by)$/i, '');
  return `${trimmed}…`;
}

// Chave compacta dos 13 eixos na ordem da assinatura.
export function dnaLegend(axes, escapeHtml) {
  return axes
    .map((a, idx) => `<li><span>${String(idx + 1).padStart(2, '0')}</span>${escapeHtml(a.label)}</li>`)
    .join('');
}

export function ideologiesIndexPage(L, { locale, site, gaSnippet, escapeHtml, profiles, title, description }) {
  const t = STR[locale];
  const prefix = L.s.prefix;
  const n = L.ideologies.length;
  const collator = new Intl.Collator(L.s.htmlLang);

  const groups = SPECTRUM.map((spec) => {
    const items = L.ideologies
      .filter((i) => CATEGORY_KEY[i.category.trim().toLowerCase()] === spec.key)
      .sort((a, b) => collator.compare(a.name, b.name));
    return { ...spec, label: items[0]?.category ?? spec.key, items };
  }).filter((g) => g.items.length > 0);

  const unmapped = L.ideologies.filter((i) => !CATEGORY_KEY[i.category.trim().toLowerCase()]);
  if (unmapped.length > 0) {
    throw new Error(`ideologies: categoria sem espectro: ${unmapped.map((i) => `${i.id} (${i.category})`).join(', ')}`);
  }

  const vars = (g) => `--c:${g.c};--cb:${g.cb}`;

  const sbarTrack = groups
    .map(
      (g) =>
        `<a class="sb-seg" href="#${g.key}" style="--c:${g.c};flex:${g.items.length}" aria-label="${escapeHtml(t.distributionAria(g.label, g.items.length))}"><span class="sb-fill"></span></a>`
    )
    .join('');

  const sbarLabels = groups
    .map(
      (g) =>
        `<button type="button" class="sb-label-item" data-cat="${g.key}" style="${vars(g)}" aria-pressed="false"><span class="sb-dot" aria-hidden="true"></span><span class="sb-lbl-txt"><b>${escapeHtml(g.label)}</b><em>${g.items.length}</em></span></button>`
    )
    .join('');

  const legend = dnaLegend(L.axes, escapeHtml);

  const { drawerHtml, activeFiltersBar } = renderFilterDrawer({ axes: L.axes, locale, type: 'ideologies', escapeHtml });

  const sections = groups
    .map((g) => {
      const cards = g.items
        .map(
          (i) => {
            const vec = profiles.get(i.id);
            const poles = buildCardPoles(L.axes, vec);
            return `<li class="ic" data-text="${escapeHtml(`${i.name} ${i.description}`.toLowerCase())}" data-poles="${escapeHtml(poles)}"><a href="${prefix}/ideologies/${i.id}"><h3>${escapeHtml(i.name)}</h3><p>${escapeHtml(shortSummary(i.description))}</p><span class="ic-foot">${dna(L.axes, vec, escapeHtml)}<span class="go">${escapeHtml(t.viewProfile)} ${ARROW}</span></span></a></li>`;
          }
        )
        .join('');
      return `<section class="cat" id="${g.key}" data-cat="${g.key}" style="${vars(g)}" aria-labelledby="h-${g.key}"><header class="cat-head"><div class="cat-title"><span class="cat-mark" aria-hidden="true"></span><div><h2 id="h-${g.key}">${escapeHtml(g.label)}</h2><p>${escapeHtml(t.descriptions[g.key])}</p></div></div>${Array.isArray(t.count) ? `<span class="cat-count" data-one="${escapeHtml(t.count[0])}" data-few="${escapeHtml(t.count[1])}" data-many="${escapeHtml(t.count[2])}"><b class="cc">${g.items.length}</b> <span class="cl">${escapeHtml(t.count[pluralIndex(g.items.length, t.count.length)])}</span></span>` : `<span class="cat-count"><b class="cc">${g.items.length}</b> ${escapeHtml(t.count)}</span>`}</header><ul class="grid">${cards}</ul></section>`;
    })
    .join('');

  const basePath = '/ideologies';
  const jsonLd = buildCollectionJsonLd({
    site,
    prefix,
    basePath,
    name: L.s.ideologiesIndexHeading,
    description,
    htmlLang: L.s.htmlLang,
    navName: L.s.navIdeologies,
    items: L.ideologies.map((i) => ({ name: i.name, path: `/ideologies/${i.id}` }))
  });
  const scriptStrings = JSON.stringify({ found: t.found, clear: t.clear });
  const view = INDEX_VIEW_STR[locale] ?? INDEX_VIEW_STR.en;

  const html = `<!doctype html>
<html lang="${L.s.htmlLang}">
  ${renderCatalogHead(L, { site, basePath, title, description, ogType: 'website', ogImage: '/logo.png', css: '/ideologies.css', jsonLd, gaSnippet, escapeHtml })}
  <body>
${poleSprite(L.axes)}
<a class="skip" href="#lista">${escapeHtml(t.skip)}</a>
${siteHeader({ L, basePath, current: 'ideologies', webView: '/tree/ideologies' })}

<div class="wrap hero">
  <div class="hero-top-row">
    <div>
      <p class="crumbs"><a href="${prefix || '/'}">${escapeHtml(L.s.home)}</a> / ${escapeHtml(L.s.navIdeologies)}</p>
      <h1>${escapeHtml(L.s.ideologiesIndexHeading)}</h1>
      <p class="lead">${escapeHtml(t.lead(n))}</p>
    </div>
    <div class="stats"><div><b>${n}</b><span>${escapeHtml(t.stats[0])}</span></div><div><b>${groups.length}</b><span>${escapeHtml(t.stats[1])}</span></div><div><b>${L.axes.length}</b><span>${escapeHtml(t.stats[2])}</span></div></div>
  </div>
  <div class="sbar"><p class="sbar-t">${escapeHtml(t.distribution)}</p><div class="sb-track">${sbarTrack}</div><div class="sb-labels">${sbarLabels}</div></div>
</div>

<div class="tools" role="search"><div class="wrap">
  <label class="search"><span class="sr">${escapeHtml(t.searchLabel)}</span>
    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
    <input id="q" type="search" placeholder="${escapeHtml(view.searchIdeology)}" autocomplete="off"><kbd class="search-kbd" aria-hidden="true">/</kbd></label>
  ${renderFilterButton(locale)}
  <nav class="view-toggle" aria-label="${escapeHtml(view.viewMode)}"><span class="vt-btn is-active">${escapeHtml(view.list)}</span><a class="vt-btn" href="${prefix}/tree/ideologies">${escapeHtml(view.web)}</a></nav>
</div></div>
${drawerHtml}

<main id="lista" class="wrap">
  ${activeFiltersBar}
  <p class="result-info" id="info" aria-live="polite"></p>
  <details class="legend-key">
    <summary>${escapeHtml(view.axisKey)} <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary>
    <div class="legend-key-body">
      <p class="dna-note">${t.dnaNote}</p>
      <ul class="legend" aria-label="${escapeHtml(t.legendAria)}">${legend}</ul>
    </div>
  </details>
  ${sections}
  <div class="empty" id="empty"><h2>${escapeHtml(t.emptyTitle)}</h2><p>${escapeHtml(t.emptyText)}</p></div>
  <aside class="cta"><div><h2>${escapeHtml(t.ctaTitle)}</h2><p>${escapeHtml(t.ctaText(n))}</p></div><a class="btn" href="${prefix || '/'}">${escapeHtml(t.takeTheTest)} ${ARROW}</a></aside>
</main>
${siteFooter({ L, basePath })}
<script>
window.__SCRIPT_STRINGS__=${scriptStrings};
${renderClientFilterScript({ cardSelector: '.ic', hasHistorical: false, locale })}
</script>
  </body>
</html>`;

  return { basePath, html };
}

export const IDEOLOGIES_CSS = `:root{color-scheme:dark;--papel:#06080B;--superficie:#0B0E14;--sup:#0B0E14;--neutro:#10151E;--borda:rgba(226,232,240,0.095);--tinta:#F5F7FA;--suave:#9EA6B6;--texto-suave:#9EA6B6;--floresta:#F5F7FA;--carmim:#F59E0B;--acento:#2DD4BF;--editorial:'Newsreader',Georgia,serif;--display:'Manrope',system-ui,sans-serif;--body:'Manrope',system-ui,sans-serif;--mono:'JetBrains Mono',ui-monospace,monospace}
*{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth;scroll-padding-top:150px;background:var(--papel)}
body{background:var(--papel);color:var(--tinta);font-family:var(--body);font-size:16px;line-height:1.6;-webkit-font-smoothing:antialiased}
a{color:inherit}
:focus-visible{outline:2px solid var(--acento);outline-offset:2px;border-radius:6px}
.skip{position:absolute;left:-999px}.skip:focus{left:16px;top:12px;z-index:99;background:var(--tinta);color:var(--papel);padding:8px 16px;border-radius:8px;font-weight:600}
.sr{position:absolute;left:-999px}
.wrap{max-width:1320px;margin:0 auto;padding:0 24px}
svg{fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:11px 22px;border-radius:6px;background:var(--floresta);color:var(--papel);text-decoration:none;font-weight:600;font-size:14.5px;white-space:nowrap;border:1px solid var(--floresta);cursor:pointer;transition:transform .15s ease,background .15s ease,border-color .15s ease}
.btn:hover{transform:translateY(-1px);background:#FFFFFF;border-color:#FFFFFF}
.btn svg{width:16px;height:16px}
.hero{padding:24px 0 14px}
.hero.wrap{padding-left:24px;padding-right:24px}
.hero-top-row{display:flex;justify-content:space-between;align-items:flex-end;gap:24px;flex-wrap:wrap}
.crumbs{font-size:12.5px;color:var(--suave);margin-bottom:8px}
.crumbs a{text-decoration:none;color:var(--suave)}.crumbs a:hover{color:var(--tinta);text-decoration:underline}
.eyebrow{font-family:var(--mono);font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--acento)}
.eyebrow::before{content:"/ "}
h1{font-family:var(--editorial);font-weight:500;font-size:clamp(36px,4.5vw,56px);letter-spacing:-.025em;line-height:1.05;margin:6px 0 10px;color:var(--tinta)}
.lead{color:var(--suave);font-size:15.5px;max-width:650px}
.stats{display:flex;gap:24px;margin-top:8px;flex-wrap:wrap}
.stats div{display:flex;flex-direction:column}
.stats b{font-family:var(--display);font-size:26px;letter-spacing:-.03em;line-height:1.1;color:var(--tinta);font-variant-numeric:tabular-nums}
.stats span{font-size:12px;color:var(--suave)}
.sbar{margin-top:16px}
.sbar-t{font-size:11px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:var(--suave);margin-bottom:8px}
.sb-track{display:flex;gap:3px;height:10px}
.sb-seg{min-width:16px;text-decoration:none;display:block}
.sb-fill{display:block;height:100%;border-radius:3px;background:var(--c);transition:transform .15s ease,filter .15s ease}
.sb-seg:hover .sb-fill{transform:scaleY(1.35);filter:brightness(1.12)}
.sb-labels{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:6px;margin-top:8px}
.sb-label-item{display:flex;align-items:flex-start;gap:6px;text-decoration:none;text-align:left;min-width:0;padding:6px 8px;border-radius:6px;border:1px solid transparent;background:transparent;font:inherit;color:inherit;cursor:pointer;transition:background .12s ease,border-color .12s ease}
.sb-label-item:hover{background:rgba(255,255,255,.04);border-color:rgba(255,255,255,.12)}
.sb-label-item[aria-pressed=true]{background:var(--cb);border-color:var(--c)}
.sb-dot{width:8px;height:8px;border-radius:50%;background:var(--c);flex:none;margin-top:4px}
.sb-lbl-txt{display:flex;flex-direction:column;line-height:1.2;font-size:12px;min-width:0}
.sb-lbl-txt b{font-weight:600;color:var(--tinta)}
.sb-lbl-txt em{font-style:normal;color:var(--suave);font-size:11.5px;font-variant-numeric:tabular-nums}
.sb-label-item[aria-pressed=true] b,.sb-label-item[aria-pressed=true] em{color:var(--c)}
.tools{position:sticky;top:56px;z-index:19;background:rgba(5,6,8,.92);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);border-top:1px solid var(--borda);border-bottom:1px solid var(--borda);margin-top:12px}
.tools .wrap{display:flex;gap:12px;align-items:center;padding-top:9px;padding-bottom:9px}
.search{position:relative;flex:0 0 280px}
.search svg{position:absolute;left:12px;top:50%;width:16px;height:16px;transform:translateY(-50%);color:var(--suave);pointer-events:none}
.search input{width:100%;font:inherit;font-size:13.5px;padding:8px 34px 8px 36px;border:1px solid rgba(255,255,255,.14);border-radius:6px;background:var(--sup);color:var(--tinta);transition:border-color .15s ease,box-shadow .15s ease}
.search input::placeholder{color:#7B8395}
.search input:focus{outline:none;border-color:var(--acento);box-shadow:0 0 0 3px rgba(86,214,196,.22)}
.search-kbd{position:absolute;right:10px;top:50%;transform:translateY(-50%);display:inline-grid;place-items:center;min-width:20px;height:20px;padding:0 5px;border-radius:4px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.04);font-family:ui-monospace,"SF Mono",Menlo,Consolas,monospace;font-size:10.5px;font-weight:600;color:#9BAAC0;pointer-events:none}
.view-toggle{margin-left:auto;display:inline-flex;align-items:center;padding:2px;border-radius:7px;border:1px solid rgba(255,255,255,.15);background:var(--sup);gap:2px;flex:none}
.vt-btn{display:inline-flex;align-items:center;justify-content:center;padding:5px 12px;border-radius:5px;font-size:12.5px;font-weight:600;text-decoration:none;color:var(--suave);transition:background .12s,color .12s;white-space:nowrap}
.vt-btn:hover{color:var(--tinta)}
.vt-btn.is-active{background:rgba(86,214,196,.14);color:#56D6C4;box-shadow:inset 0 0 0 1px rgba(86,214,196,.39)}
.chips{display:flex;flex-wrap:wrap;gap:6px;padding:2px}
.chips::-webkit-scrollbar{display:none}
.chip{flex:none;display:inline-flex;align-items:center;gap:6px;font:500 12px var(--body);padding:5px 10px;border-radius:4px;border:1px solid var(--borda);background:var(--sup);color:var(--tinta);cursor:pointer;transition:all .15s ease}
.chip .dot{width:7px;height:7px;border-radius:50%;background:var(--c)}
.chip em{font-style:normal;font-size:11.5px;color:var(--suave)}
.chip:hover{border-color:var(--c);background:var(--neutro)}
.chip[aria-pressed=true]{background:var(--cb);border-color:var(--c);color:var(--c);font-weight:600}
.chip[aria-pressed=true] em{color:var(--c)}
.result-info{font-size:13px;color:var(--suave);padding:12px 0 0}
.result-info:empty{padding:0}
.result-info b{color:var(--tinta)}
.result-info button{font:inherit;color:var(--acento);text-decoration:underline;background:none;border:0;cursor:pointer;margin-left:8px}
main{padding-bottom:40px}
.cat{padding:18px 0 12px}
.cat-head{display:flex;justify-content:space-between;align-items:flex-end;gap:20px;padding-bottom:12px;margin-bottom:14px;border-bottom:1px solid color-mix(in srgb,var(--c) 40%,var(--borda))}
.cat-title{display:flex;gap:16px;align-items:flex-start}
.cat-mark{width:10px;height:42px;border-radius:4px;background:var(--c);flex:none;margin-top:4px}
.cat h2{font-family:var(--display);font-weight:600;font-size:clamp(26px,3vw,36px);letter-spacing:-.03em;line-height:1.1;color:var(--c)}
.cat-head p{font-size:14.5px;color:var(--suave);max-width:620px;margin-top:6px}
.cat-count{flex:none;font-size:13px;color:var(--c);background:var(--cb);border:1px solid color-mix(in srgb,var(--c) 30%,transparent);padding:6px 14px;border-radius:999px;white-space:nowrap}
.cat-count b{font-family:var(--display)}
.grid{list-style:none;display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
.ic a{height:100%;display:flex;flex-direction:column;gap:8px;text-decoration:none;background:var(--sup);border:1px solid var(--borda);border-radius:8px;padding:20px 20px 16px;position:relative;overflow:hidden;transition:transform .16s ease,border-color .16s ease,background .16s ease,box-shadow .16s ease}
.ic a::before{content:"";position:absolute;left:0;top:14px;bottom:14px;width:3px;border-radius:0 3px 3px 0;background:var(--c);opacity:.9}
.ic a:hover{transform:translateY(-3px);background:#0D1018;border-color:color-mix(in srgb,var(--c) 45%,var(--borda));box-shadow:0 14px 32px rgba(0,0,0,.5)}
.ic h3{font-family:var(--display);font-weight:600;font-size:18px;letter-spacing:-.015em;line-height:1.25;color:var(--tinta)}
.ic p{font-size:14px;color:var(--suave);line-height:1.55;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden;flex:1}
.ic-foot{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:6px;padding-top:12px;border-top:1px solid var(--borda)}
.dna{display:inline-flex;align-items:center;color:var(--c)}
.dna-spark{display:block;width:96px;height:28px;fill:none;stroke:none;overflow:visible}
.legend svg{fill:currentColor;stroke:none;display:block}
.go{display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:600;color:var(--c);white-space:nowrap}
.go svg{width:15px;height:15px;transition:transform .15s ease}
.ic a:hover .go svg{transform:translateX(3px)}
.ic[hidden],.cat[hidden]{display:none}
mark{background:rgba(86,214,196,.24);color:var(--tinta);border-radius:3px;padding:0 2px}
.empty{display:none;text-align:center;padding:64px 16px;color:var(--suave)}
.empty h2{font-family:var(--display);color:var(--tinta);font-size:24px;margin-bottom:6px}
.empty.show{display:block}
.legend-key{margin-top:12px;margin-bottom:4px;border:1px solid var(--borda);border-radius:8px;background:var(--sup)}
.legend-key summary{list-style:none;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 14px;font-family:ui-monospace,"SF Mono",Menlo,Consolas,monospace;font-size:11px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:#B8C4D8}
.legend-key summary::-webkit-details-marker{display:none}
.legend-key summary svg{width:14px;height:14px;flex:none;transition:transform .16s}
.legend-key[open] summary svg{transform:rotate(180deg)}
.legend-key-body{padding:0 14px 12px;border-top:1px solid var(--borda)}
.legend{margin-top:8px;display:flex;gap:4px 12px;flex-wrap:wrap;font-size:11.5px;color:var(--suave);list-style:none}
.legend li{display:inline-flex;align-items:center;gap:4px}
.legend li span{font-family:ui-monospace,"SF Mono",Menlo,Consolas,monospace;font-size:10px;color:var(--acento);font-weight:600}
.legend svg{width:13px;height:13px;color:var(--tinta)}
.legend li svg+svg{margin-right:5px}
.dna-note{font-size:12px;color:var(--suave);margin-top:10px}
.dna-note b{color:var(--tinta)}
.cta{background:linear-gradient(135deg,rgba(86,214,196,.10) 0%,rgba(16,20,30,.96) 52%);color:var(--tinta);border:1px solid rgba(255,255,255,.14);border-radius:10px;padding:44px;display:flex;justify-content:space-between;align-items:center;gap:24px;margin:48px 0 64px}
.cta h2{font-family:var(--display);font-weight:600;font-size:clamp(26px,3.4vw,38px);letter-spacing:-.03em;line-height:1.1;color:var(--tinta)}
.cta p{color:var(--suave);margin-top:8px}
.cta .btn{background:#F5F7FA;color:#050608;border-color:#F5F7FA;padding:14px 26px;font-size:15px}
.cta .btn:hover{background:#FFFFFF;border-color:#FFFFFF}
@media (max-width:980px){.grid{grid-template-columns:1fr 1fr}.tools .wrap{flex-direction:column;align-items:stretch;gap:10px}.search{flex:auto}.sb-labels{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media (max-width:640px){
  html{scroll-padding-top:170px}
  .wrap,.hero.wrap{padding:0 16px}.hero{padding:24px 0 14px}
  .grid{grid-template-columns:1fr}
  .sb-labels{grid-template-columns:repeat(2,minmax(0,1fr))}
  .cat-head{flex-direction:column;align-items:flex-start;gap:10px}
  .cta{flex-direction:column;align-items:flex-start;padding:28px 22px;border-radius:14px}
}
@media (prefers-reduced-motion:reduce){*{transition:none!important;scroll-behavior:auto!important}}
${FILTERS_CSS}
`;
