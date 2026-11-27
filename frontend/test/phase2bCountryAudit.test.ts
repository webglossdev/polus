import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { localFetchSharedResult } from '../src/services/localEngine';
import { PUBLIC_ORIGIN } from '../src/utils/shortLinks';

const readJson = <T,>(relativeFromTest: string): T =>
  JSON.parse(readFileSync(fileURLToPath(new URL(relativeFromTest, import.meta.url)), 'utf8')) as T;

interface CountryEvidenceRecord {
  countryId: string;
  historical: boolean;
  audited: boolean;
  coherenceScore: number;
  rhetoricVector: Record<string, number>;
  practiceVector: Record<string, number>;
  divergentAxes: Array<{ axisId: string; rhetoricLeftPercent: number; practiceLeftPercent: number; delta: number }>;
  practiceSummary: { pt: string; en: string };
  evidence: Array<{ title: string; institution: string; url: string; year?: string }>;
}

describe('Fase 2 (Lote 2B) — Auditoria Científica de Países e Regimes Históricos', () => {
  const countries = readJson<Array<{ id: string; name: string }>>('../../data/countries.json');
  const profiles = readJson<Array<{ countryId: string; vector: Record<string, number> }>>('../../data/countries-profiles.json');
  const evidence = readJson<CountryEvidenceRecord[]>('../../data/countries-evidence.json');

  const profMap = new Map(profiles.map((c) => [c.countryId, c.vector]));
  const evMap = new Map(evidence.map((e) => [e.countryId, e]));

  it('cobre 100% dos 320 países e regimes históricos em countries-evidence.json com URLs válidas', () => {
    expect(countries.length).toBe(320);
    expect(evidence.length).toBe(countries.length);
    for (const c of countries) {
      const rec = evMap.get(c.id);
      expect(rec, `Missing country evidence for ${c.id}`).toBeDefined();
      expect(rec?.practiceVector).toEqual(profMap.get(c.id));
      expect(rec?.evidence.length).toBeGreaterThan(0);
      for (const src of rec?.evidence ?? []) {
        expect(src.url).toMatch(/^https:\/\//);
        expect(src.institution.length).toBeGreaterThan(2);
      }
    }
  });

  it('todas as entradas brasileiras usam fontes primárias FGV CPDOC e/ou FGV IBRE', () => {
    const brazilIds = [
      'brasil',
      'imperio-do-brasil',
      'brasil-republica-velha',
      'brasil-era-vargas',
      'brasil-de-juscelino-kubitschek',
      'brasil-regime-militar',
      'brasil-de-fernando-henrique-cardoso'
    ];
    for (const id of brazilIds) {
      const rec = evMap.get(id)!;
      expect(rec.audited, `${id} should be audited`).toBe(true);
      const hasFgv = rec.evidence.some((e) => e.institution.includes('FGV CPDOC') || e.institution.includes('FGV IBRE'));
      expect(hasFgv, `${id} must cite FGV CPDOC or FGV IBRE`).toBe(true);
    }
  });

  it('corrige a romantização do Império do Brasil e o dirigismo do Regime Militar', () => {
    const imperio = profMap.get('imperio-do-brasil')!;
    expect(imperio.representacao).toBeLessThanOrEqual(25);
    expect(imperio.estrutura).toBeLessThanOrEqual(20);
    expect(imperio.poder).toBeGreaterThanOrEqual(65);

    const militar = profMap.get('brasil-regime-militar')!;
    expect(militar.economia).toBeGreaterThanOrEqual(58);
    expect(militar.controle).toBeGreaterThanOrEqual(74);
  });

  it('separa Welfare State nórdico de dirigismo regulatório segundo OECD PMR e Fraser EFW', () => {
    for (const id of ['suecia', 'noruega', 'dinamarca', 'finlandia']) {
      const vec = profMap.get(id)!;
      expect(vec.economia, `${id}.economia (gasto público/social alto)`).toBeGreaterThanOrEqual(54);
      expect(vec.controle, `${id}.controle (ambiente empresarial desregulado)`).toBeLessThanOrEqual(36);
      expect(vec.comercio, `${id}.comercio (alto livre-comércio KOF)`).toBeLessThanOrEqual(28);
    }
  });

  it('corrige fechamento comercial real de Brasil e Argentina e anexa auditoria no resultado do quiz', () => {
    expect(profMap.get('brasil')!.comercio).toBeGreaterThanOrEqual(62);
    expect(profMap.get('argentina')!.comercio).toBeGreaterThanOrEqual(48);
    expect(profMap.get('chile')!.economia).toBeLessThanOrEqual(40);

    const res = localFetchSharedResult([52, 74, 56, 38, 36, 58, 58, 64, 66, 38, 44, 50], 'pt', null);
    expect(res.topCountryMatch.countryId).toBe('brasil');
    expect(res.topCountryMatch.practiceAudit?.audited).toBe(true);
    expect(res.topCountryMatch.practiceAudit?.evidence.some((e) => e.institution.includes('FGV'))).toBe(true);
    expect(res.topCountryMatch.practiceAudit?.divergentAxes[0].leftPole).toBeTruthy();
    expect(res.topCountryMatch.practiceAudit?.divergentAxes[0].rightPole).toBeTruthy();
  });

  it('todos os 10 estados brasileiros possuem audited=true com fontes FGV (nunca IMF)', () => {
    const stateIds = [
      'sao-paulo',
      'rio-de-janeiro',
      'santa-catarina',
      'parana',
      'rio-grande-do-sul',
      'minas-gerais',
      'bahia',
      'pernambuco',
      'ceara',
      'goias'
    ];
    for (const id of stateIds) {
      const rec = evMap.get(id)!;
      expect(rec, `Missing state ${id}`).toBeDefined();
      expect(rec.audited, `${id} should be audited`).toBe(true);
      const institutions = rec.evidence.map((e) => e.institution);
      expect(institutions.some((i) => i.includes('FGV')), `${id} must cite FGV`).toBe(true);
      expect(institutions.some((i) => i.includes('IMF')), `${id} should not fall back to IMF`).toBe(false);
    }
  });

  it('preserva fatos verificados de 2026 na Colômbia com vetor institucional coerente', () => {
    const colCountry = countries.find((c) => c.id === 'colombia') as { id: string; description?: string } | undefined;
    expect(colCountry).toBeDefined();
    expect(colCountry?.description).toContain('2026');
    expect(colCountry?.description).toContain('Abelardo de la Espriella');
    expect(profMap.get('colombia')!.poder).toBeGreaterThanOrEqual(60);
    expect(evMap.get('colombia')!.audited).toBe(true);
  });

  it('zero ocorrências residuais de 12axes.vercel.app em scripts/, PdfReport.tsx e shortLinks.ts', () => {
    expect(PUBLIC_ORIGIN).toBe('https://12axes.webglossdev.tech');
    const pdf = readFileSync(fileURLToPath(new URL('../src/components/report/PdfReport.tsx', import.meta.url)), 'utf8');
    expect(pdf).not.toContain('12axes.vercel.app');

    const scriptsDir = fileURLToPath(new URL('../scripts', import.meta.url));
    const walk = (dir: string): string[] =>
      readdirSync(dir).flatMap((name) => {
        const p = join(dir, name);
        return statSync(p).isDirectory() ? walk(p) : [p];
      });
    for (const file of walk(scriptsDir)) {
      if (file.endsWith('.mjs') || file.endsWith('.ts')) {
        const content = readFileSync(file, 'utf8');
        expect(content, `Residual 12axes.vercel.app in ${file}`).not.toContain('12axes.vercel.app');
      }
    }
  });
});
