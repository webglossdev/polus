// Shared GEO Answer-First Summary, Scientific Audit HTML & Schema.org Citation Helpers

const AUDIT_LABELS = {
  pt: {
    eyebrow: 'Resumo analítico & Auditoria científica',
    title: 'Síntese nos 13 eixos e fontes primárias',
    coherence: (s) => `Coerência Discurso × Prática: ${Math.round(s)}%`,
    baselineBadge: 'Referência metodológica verificada',
    divTitle: 'Divergências entre retórica/estereótipo e prática documentada',
    axisCol: 'Eixo',
    rhetCol: 'Discurso / Anterior',
    pracCol: 'Prática Auditada',
    deltaCol: 'Desvio',
    sourcesTitle: 'Fontes primárias e bases científicas',
    kindDesc: {
      personality: (name, spectrum, topAxes) =>
        `${name} posiciona-se no espectro ${spectrum} segundo calibração empírica nos 13 eixos. Principais inclinações medidas: ${topAxes}.`,
      ideology: (name, spectrum, topAxes) =>
        `${name} integra a família política ${spectrum} no modelo Polus (13 Axes). Posições centrais medidas nos 13 eixos: ${topAxes}.`,
      country: (name, spectrum, topAxes) =>
        `${name} apresenta perfil institucional predominante ${spectrum} na comparação empírica. Traços principais nos 13 eixos: ${topAxes}.`,
      party: (name, spectrum, topAxes) =>
        `${name} alinha-se historicamente ao espectro ${spectrum}. Indicadores principais nos 13 eixos: ${topAxes}.`
    }
  },
  en: {
    eyebrow: 'Analytical Summary & Scientific Audit',
    title: '13-Axis Synthesis & Primary Sources',
    coherence: (s) => `Rhetoric vs. Practice Coherence: ${Math.round(s)}%`,
    baselineBadge: 'Verified Methodological Grounding',
    divTitle: 'Recorded divergence between rhetoric/stereotype and practice',
    axisCol: 'Axis',
    rhetCol: 'Rhetoric / Prior',
    pracCol: 'Audited Practice',
    deltaCol: 'Delta',
    sourcesTitle: 'Primary sources & scientific datasets',
    kindDesc: {
      personality: (name, spectrum, topAxes) =>
        `${name} maps to the ${spectrum} spectrum under Polus 13 Axes empirical calibration. Defining measured leanings: ${topAxes}.`,
      ideology: (name, spectrum, topAxes) =>
        `${name} belongs to the ${spectrum} political family across the Polus 13 Axes framework. Core measured positions: ${topAxes}.`,
      country: (name, spectrum, topAxes) =>
        `${name} exhibits a predominantly ${spectrum} institutional profile on comparative datasets. Core measured traits: ${topAxes}.`,
      party: (name, spectrum, topAxes) =>
        `${name} aligns with the ${spectrum} political family based on recorded legislative and historical behavior. Key measured positions: ${topAxes}.`
    }
  }
};

function topAxisSummary(vector, axes) {
  return axes
    .map((ax) => {
      const left = Number(vector?.[ax.id] ?? 50);
      const dist = Math.abs(left - 50);
      const pole = left >= 50 ? ax.leftPole : ax.rightPole;
      const pct = Math.round(left >= 50 ? left : 100 - left);
      return { dist, label: `${ax.label}: ${pct}% ${pole}` };
    })
    .sort((a, b) => b.dist - a.dist)
    .slice(0, 4)
    .map((x) => x.label)
    .join('; ');
}

export function renderEntityAuditSection({ kind, name, spectrumName, vector, evidenceRecord, axes, locale, esc }) {
  const langKey = locale === 'pt' ? 'pt' : 'en';
  const lbl = AUDIT_LABELS[langKey];
  const topAxes = topAxisSummary(vector, axes);
  const answerSummary = lbl.kindDesc[kind](name, spectrumName || 'Centro', topAxes);
  const axisMap = new Map(axes.map((a) => [a.id, a]));

  const summaryText = evidenceRecord?.practiceSummary?.[langKey] || evidenceRecord?.practiceSummary?.pt || '';
  const coherence = evidenceRecord?.coherenceScore ?? 100;
  const divergent = evidenceRecord?.divergentAxes ?? [];
  const sources = evidenceRecord?.evidence ?? [];

  const badgeHtml = evidenceRecord?.audited
    ? `<span class="tag tag-cat">${esc(lbl.coherence(coherence))}</span>`
    : `<span class="tag tag-neutral">${esc(lbl.baselineBadge)}</span>`;

  const divRows = divergent
    .map((d) => {
      const ax = axisMap.get(d.axisId);
      const axisName = ax?.label ?? d.axisId;
      return `<tr><td><strong>${esc(axisName)}</strong></td><td>${Math.round(d.rhetoricLeftPercent)}%</td><td>${Math.round(d.practiceLeftPercent)}%</td><td>${d.delta > 0 ? '+' : ''}${Math.round(d.delta)} pts</td></tr>`;
    })
    .join('');

  const divTableHtml = divRows
    ? `<div class="seo-div-wrap"><p class="sub">${esc(lbl.divTitle)}</p><table class="seo-div-table"><thead><tr><th>${esc(lbl.axisCol)}</th><th>${esc(lbl.rhetCol)}</th><th>${esc(lbl.pracCol)}</th><th>${esc(lbl.deltaCol)}</th></tr></thead><tbody>${divRows}</tbody></table></div>`
    : '';

  const sourcesHtml = sources.length
    ? `<div class="seo-sources"><p class="sub">${esc(lbl.sourcesTitle)}</p><ul>${sources
        .map(
          (s) =>
            `<li><cite><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)}</a></cite> <small>— ${esc(s.institution)}${s.year ? ` (${esc(s.year)})` : ''}</small></li>`
        )
        .join('')}</ul></div>`
    : '';

  return `<section class="panel seo-audit" aria-labelledby="seo-audit-h">
    <div class="seo-audit-head">
      <div><p class="eyebrow">${esc(lbl.eyebrow)}</p><h2 id="seo-audit-h">${esc(lbl.title)}</h2></div>
      ${badgeHtml}
    </div>
    <p class="seo-answer-block">${esc(answerSummary)}</p>
    ${summaryText ? `<p class="seo-practice-text">${esc(summaryText)}</p>` : ''}
    ${divTableHtml}
    ${sourcesHtml}
  </section>`;
}

export function buildCitationsJsonLd(evidenceRecord) {
  const list = evidenceRecord?.evidence ?? [];
  return list
    .filter((s) => typeof s?.url === 'string' && s.url.startsWith('https://'))
    .map((s) => ({
      '@type': 'CreativeWork',
      name: s.title,
      publisher: { '@type': 'Organization', name: s.institution },
      ...(s.year ? { datePublished: String(s.year) } : {}),
      url: s.url
    }));
}

export function buildCollectionJsonLd({ site, prefix, basePath, name, description, htmlLang, navName, items }) {
  const url = `${site}${prefix}${basePath}`;
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Polus', item: `${site}${prefix || '/'}` },
        { '@type': 'ListItem', position: 2, name: navName, item: url }
      ]
    },
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name,
      description,
      inLanguage: htmlLang,
      url,
      isPartOf: { '@type': 'WebSite', name: 'Polus', url: site },
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: items.length,
        itemListElement: items.slice(0, 20).map((item, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: item.name,
          url: `${site}${prefix}${item.path}`
        }))
      }
    }
  ];
}
