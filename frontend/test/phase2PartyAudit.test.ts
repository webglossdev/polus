import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { localFetchSharedResult } from '../src/services/localEngine';

const readJson = <T,>(relativeFromTest: string): T =>
  JSON.parse(readFileSync(fileURLToPath(new URL(relativeFromTest, import.meta.url)), 'utf8')) as T;

interface PartyEvidenceRecord {
  partyId: string;
  countryId: string;
  audited: boolean;
  coherenceScore: number;
  rhetoricVector: Record<string, number>;
  practiceVector: Record<string, number>;
  divergentAxes: Array<{ axisId: string; rhetoricLeftPercent: number; practiceLeftPercent: number; delta: number }>;
  practiceSummary: { pt: string; en: string };
  evidence: Array<{ title: string; institution: string; url: string; year?: string }>;
}

describe('Fase 2 (Lote 2A) — Auditoria de Partidos Políticos ("Prática Real vs. Discurso")', () => {
  const parties = readJson<Array<{ id: string; countryId: string; name: string }>>('../../data/parties.json');
  const profiles = readJson<Array<{ partyId: string; vector: Record<string, number> }>>('../../data/parties-profiles.json');
  const evidence = readJson<PartyEvidenceRecord[]>('../../data/parties-evidence.json');

  const profMap = new Map(profiles.map((p) => [p.partyId, p.vector]));
  const evMap = new Map(evidence.map((e) => [e.partyId, e]));

  it('cobre todos os partidos do catálogo em parties-evidence.json com URLs válidas', () => {
    expect(evidence.length).toBe(parties.length);
    for (const party of parties) {
      const rec = evMap.get(party.id);
      expect(rec, `Missing evidence record for ${party.id}`).toBeDefined();
      expect(rec?.practiceVector).toEqual(profMap.get(party.id));
      expect(rec?.evidence.length).toBeGreaterThan(0);
      for (const src of rec?.evidence ?? []) {
        expect(src.url).toMatch(/^https:\/\//);
        expect(src.institution.length).toBeGreaterThan(2);
      }
    }
  });

  it('corrige o viés de Centrão/Direita brasileira em economia/controle (não mais livre-mercado radical < 30%)', () => {
    for (const id of ['partido-liberal-brasil', 'progressistas', 'uniao-brasil', 'republicanos', 'psd']) {
      const vec = profMap.get(id)!;
      expect(vec.economia, `${id}.economia`).toBeGreaterThanOrEqual(44);
      expect(vec.controle, `${id}.controle`).toBeGreaterThanOrEqual(46);
    }

    // O discurso original de PL, PP e União Brasil ainda fica registrado em rhetoricVector com divergência explícita
    const ppAudit = evMap.get('progressistas')!;
    expect(ppAudit.audited).toBe(true);
    expect(ppAudit.rhetoricVector.economia).toBeLessThan(30);
    expect(ppAudit.practiceVector.economia).toBeGreaterThanOrEqual(50);
    expect(ppAudit.coherenceScore).toBeLessThan(85);
    expect(ppAudit.divergentAxes.some((d) => d.axisId === 'economia')).toBe(true);
  });

  it('corrige PT/PSB para economia mista real e corrige scores irreais de Representação (PCdoB, PSUV, PCCh, AKP)', () => {
    const pt = profMap.get('partido-dos-trabalhadores')!;
    expect(pt.economia).toBeGreaterThanOrEqual(58);
    expect(pt.economia).toBeLessThanOrEqual(66);
    expect(pt.controle).toBeLessThanOrEqual(65);

    const psb = profMap.get('psb')!;
    expect(psb.economia).toBeLessThanOrEqual(60);

    expect(profMap.get('partido-comunista-do-brasil')!.representacao).toBeLessThanOrEqual(55);
    expect(profMap.get('partido-socialista-unido-da-venezuela')!.representacao).toBeLessThanOrEqual(20);
    expect(profMap.get('partido-comunista-da-china')!.representacao).toBeLessThanOrEqual(15);
    expect(profMap.get('akp')!.representacao).toBeLessThanOrEqual(35);
  });

  it('todos os partidos e movimentos ligados ao Brasil possuem fontes FGV CPDOC/IBRE ou Câmara/Senado verificáveis', () => {
    const brazilParties = parties.filter((p) => p.countryId.includes('brasil') || p.countryId === 'imperio-do-brasil');
    expect(brazilParties.length).toBeGreaterThanOrEqual(30);

    for (const bp of brazilParties) {
      const rec = evMap.get(bp.id)!;
      const institutions = rec.evidence.map((e) => e.institution);
      const hasPrimaryBrazilianSource = institutions.some(
        (inst) =>
          inst.includes('FGV CPDOC') ||
          inst.includes('FGV IBRE') ||
          inst.includes('Câmara dos Deputados') ||
          inst.includes('Senado Federal') ||
          inst.includes('V-Dem')
      );
      expect(hasPrimaryBrazilianSource, `${bp.id} missing FGV/Congress/V-Dem source`).toBe(true);
    }
  });

  it('usuário pró-livre-mercado clássico não cai mais em partidos fisiológicos do Centrão no topo do ranking', () => {
    // axes order: estrutura, representacao, poder, imigracao, diplomacia, intervencao, economia, controle, comercio, religiao, moral, tecnologia
    const classicalLiberal = [75, 85, 15, 30, 25, 80, 12, 10, 12, 70, 65, 75];
    const res = localFetchSharedResult(classicalLiberal, 'pt', null);
    const topIds = (res.topPartyMatches ?? []).map((m) => m.partyId);

    expect(topIds).not.toContain('progressistas');
    expect(topIds).not.toContain('uniao-brasil');
    expect(topIds).not.toContain('partido-liberal-brasil');
    expect(res.topPartyMatch?.practiceAudit).toBeDefined();
    expect(res.topPartyMatch?.practiceAudit?.evidence.length).toBeGreaterThan(0);

    // Verifica que divergentAxes no runtime inclui leftPole/rightPole para legibilidade clara na UI
    const brConservative = [50, 58, 66, 72, 66, 36, 46, 48, 56, 12, 12, 66];
    const brRes = localFetchSharedResult(brConservative, 'pt', null);
    const auditedWithDiv = brRes.topPartyMatches?.find((p) => (p.practiceAudit?.divergentAxes.length ?? 0) > 0);
    expect(auditedWithDiv).toBeDefined();
    expect(auditedWithDiv?.practiceAudit?.divergentAxes[0].leftPole).toBeTruthy();
    expect(auditedWithDiv?.practiceAudit?.divergentAxes[0].rightPole).toBeTruthy();
  });
});
