// Valida os artefatos de SEO/GEO gerados por `npm run build` em dist/.
// Pulado automaticamente quando dist/ ainda não existe (ex.: CI sem build).
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const DIST = resolve(__dirname, '../dist');
const SITE = 'https://polus.webglossdev.tech';
const hasDist = existsSync(resolve(DIST, 'index.html'));
const read = (rel: string) => readFileSync(resolve(DIST, rel), 'utf8');

function pngSize(rel: string): { width: number; height: number } {
  const buf = readFileSync(resolve(DIST, rel));
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

describe.skipIf(!hasDist)('SEO artifacts in dist/', () => {
  it('sitemap.xml is an index pointing to core and localized sub-sitemaps', () => {
    const xml = read('sitemap.xml');
    expect(xml).toContain('<sitemapindex');
    expect(xml).toContain(`${SITE}/sitemaps/core.xml`);
    expect(xml).toContain(`${SITE}/sitemaps/pt-personalities.xml`);
    const core = read('sitemaps/core.xml');
    expect(core).toContain('xmlns:xhtml');
    expect(core).toContain('hreflang="pt-BR"');
    expect(core).toContain(`<loc>${SITE}/</loc>`);
    expect(core).toContain(`<loc>${SITE}/como-funciona</loc>`);
    expect(core).toContain(`<loc>${SITE}/en/how-it-works</loc>`);
    expect(core).toContain(`<loc>${SITE}/dados</loc>`);
    expect(core).toContain(`<loc>${SITE}/en/data</loc>`);
  });

  it('robots.txt allows AI crawlers, hides result URLs and declares the sitemap', () => {
    const robots = read('robots.txt');
    for (const bot of ['GPTBot', 'OAI-SearchBot', 'ClaudeBot', 'PerplexityBot']) {
      expect(robots).toContain(`User-agent: ${bot}`);
    }
    expect(robots).toContain('Disallow: /results?');
    expect(robots).toContain('Disallow: /r?');
    expect(robots).toContain(`Sitemap: ${SITE}/sitemap.xml`);
  });

  it('llms.txt and llms-full.txt exist and cite sources', () => {
    for (const file of ['llms.txt', 'llms-full.txt']) {
      const text = read(file);
      expect(text.length).toBeGreaterThan(1000);
      expect(text).toContain('FGV');
      expect(text).toContain('V-Dem');
      expect(text).toContain(`${SITE}/dados`);
      expect(text).toContain(`${SITE}/en/data`);
      expect(text).toContain('12axes.webglossdev.tech');
    }
    expect(read('llms.txt')).toContain(SITE);
    expect(read('llms.txt')).toContain('13');
  });

  it('social covers are 1200x630 PNGs', () => {
    expect(pngSize('og-cover-pt.png')).toEqual({ width: 1200, height: 630 });
    expect(pngSize('og-cover-en.png')).toEqual({ width: 1200, height: 630 });
  });

  it('home page has canonical, OG cover, structured data and no keywords meta', () => {
    const html = read('index.html');
    expect(html).toContain(`rel="canonical" href="${SITE}/"`);
    expect(html).toContain('og-cover-pt.png');
    expect(html).toContain('FAQPage');
    expect(html).toContain('WebApplication');
    expect(html).not.toContain('name="keywords"');
    expect(html).not.toContain('vercel.app');
  });

  it('result pages are noindex and how-it-works / data / 260questions pages exist', () => {
    expect(read('results.html')).toContain('content="noindex, follow"');
    expect(read('r.html')).toContain('content="noindex, follow"');
    expect(read('260questions.html')).toContain('<div id="root">');
    expect(read('como-funciona.html')).toContain('Polus Engine v2.0');
    const enHow = read('en/how-it-works.html');
    expect(enHow).toContain('Polus Engine v2.0');
    expect(enHow).toContain('og-cover-en.png');
    expect(enHow.match(/application\/ld\+json/g)?.length).toBe(1);
    expect(read('how-it-works.html')).toContain('<html lang="en">');
    expect(read('es/how-it-works.html')).toContain(`rel="canonical" href="${SITE}/es/how-it-works"`);
    expect(read('es/data.html')).toContain(`rel="canonical" href="${SITE}/es/data"`);
    const esIdeologies = read('es/ideologies.html');
    expect(esIdeologies).toContain('id="fd-match-count"');
    expect(esIdeologies).toContain('href="/es/how-it-works"');
    expect(esIdeologies).not.toContain('/es/como-funciona');
    const dadosPt = read('dados.html');
    expect(dadosPt).toContain(`rel="canonical" href="${SITE}/dados"`);
    expect(dadosPt).toContain('Observatório de Dados 13D — Polus');
    const dadosEn = read('en/data.html');
    expect(dadosEn).toContain(`rel="canonical" href="${SITE}/en/data"`);
    expect(dadosEn).toContain('13D Data Observatory — Polus');
  });

  it('entity pages carry source-backed audit sections and canonicals', () => {
    for (const [file, path] of [
      ['personalities/ciro-gomes.html', '/personalities/ciro-gomes'],
      ['parties/partido-dos-trabalhadores.html', '/parties/partido-dos-trabalhadores']
    ]) {
      const html = read(file);
      expect(html).toContain('seo-audit');
      expect(html).toContain('FGV');
      expect(html).toContain('citation');
      expect(html).toContain(`rel="canonical" href="${SITE}${path}"`);
      expect(html).not.toContain('vercel.app');
    }
  });
});
