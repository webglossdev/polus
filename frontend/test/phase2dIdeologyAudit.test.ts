import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { localFetchCompare, localFetchSharedResult } from '../src/services/localEngine';

const readJson = <T,>(relativeFromTest: string): T =>
  JSON.parse(readFileSync(fileURLToPath(new URL(relativeFromTest, import.meta.url)), 'utf8')) as T;

interface IdeologyEvidenceRecord {
  ideologyId: string;
  category: string;
  brazilian: boolean;
  audited: boolean;
  coherenceScore: number;
  rhetoricVector: Record<string, number>;
  practiceVector: Record<string, number>;
  divergentAxes: Array<{ axisId: string; rhetoricLeftPercent: number; practiceLeftPercent: number; delta: number }>;
  practiceSummary: { pt: string; en: string };
  evidence: Array<{ title: string; institution: string; url: string; year?: string }>;
}

describe('Fase 2 (Lote 2D) — Auditoria Científica e Recalibração das Ideologias', () => {
  const ideologies = readJson<Array<{ id: string; name: string; category: string }>>('../../data/ideologies.json');
  const profiles = readJson<Array<{ ideologyId: string; vector: Record<string, number> }>>('../../data/ideology-profiles.json');
  const evidence = readJson<IdeologyEvidenceRecord[]>('../../data/ideologies-evidence.json');

  const profMap = new Map(profiles.map((p) => [p.ideologyId, p.vector]));
  const evMap = new Map(evidence.map((e) => [e.ideologyId, e]));

  it('cobre 100% das 276 ideologias em ideologies-evidence.json com URLs https:// válidas e resumos PT/EN', () => {
    expect(ideologies.length).toBe(276);
    expect(profiles.length).toBe(276);
    expect(evidence.length).toBe(276);

    for (const ideo of ideologies) {
      const rec = evMap.get(ideo.id);
      expect(rec, `Missing ideology evidence for ${ideo.id}`).toBeDefined();
      expect(rec?.practiceVector).toEqual(profMap.get(ideo.id));
      expect(rec?.practiceSummary.pt.length).toBeGreaterThan(20);
      expect(rec?.practiceSummary.en.length).toBeGreaterThan(20);
      expect(rec?.evidence.length).toBeGreaterThan(0);
      for (const src of rec?.evidence ?? []) {
        expect(src.url).toMatch(/^https:\/\//);
        expect(src.institution.length).toBeGreaterThan(2);
      }
    }
  });

  it('todas as ideologias brasileiras citam fontes primárias da FGV (CPDOC/DHBB, IBRE ou EESP)', () => {
    const brazilIdeologies = [
      'social-desenvolvimentismo',
      'nacional-desenvolvimentismo',
      'desenvolvimentismo',
      'trabalhismo',
      'nacionalismo-varguista',
      'social-democracia-brasileira',
      'monarquismo-moderador',
      'integralismo-brasileiro',
      'quilombismo'
    ];

    for (const id of brazilIdeologies) {
      const rec = evMap.get(id)!;
      expect(rec, `Missing evidence record for ${id}`).toBeDefined();
      expect(rec.brazilian, `${id} must be flagged brazilian`).toBe(true);
      const hasFgv = rec.evidence.some(
        (e) => e.institution.includes('FGV CPDOC') || e.institution.includes('FGV IBRE') || e.institution.includes('FGV EESP')
      );
      expect(hasFgv, `${id} must cite FGV CPDOC, FGV IBRE or FGV EESP`).toBe(true);
    }
  });

  it('corrige distorções conceituais em ideologias canônicas e tradições brasileiras preservando o centrismo', () => {
    const ml = profMap.get('marxismo-leninismo')!;
    const socDem = profMap.get('socialismo-democratico')!;
    expect(socDem.economia).toBe(76);
    expect(socDem.economia).toBeLessThan(ml.economia);

    expect(profMap.get('social-democracia')!.comercio).toBe(38);
    expect(profMap.get('social-democracia-nordica')!.controle).toBe(36);
    expect(profMap.get('liberalismo-classico')!.poder).toBe(28);
    expect(profMap.get('liberalismo-classico')!.poder).toBeGreaterThan(profMap.get('anarcocapitalismo')!.poder);

    expect(profMap.get('positivismo')!.economia).toBe(44);
    expect(profMap.get('monarquismo-moderador')!.economia).toBe(38);
    expect(profMap.get('social-desenvolvimentismo')!.economia).toBe(62);
    expect(profMap.get('socialismo-de-mercado')!.controle).toBe(46);
    expect(profMap.get('comunitarismo')!.economia).toBe(58);
    expect(profMap.get('distributismo-georgista')!.economia).toBe(56);

    expect(profMap.get('centrismo')).toEqual({
      estrutura: 50,
      representacao: 60,
      poder: 48,
      imigracao: 48,
      geopolitica: 48,
      soberania: 44,
      economia: 50,
      controle: 50,
      comercio: 48,
      religiao: 50,
      moral: 52,
      ecologia: 54,
      tecnociencia: 54
    });
  });

  it('corrige as 9 associações factuais incorretas em ideologies.json e retorna practiceAudit no localFetchCompare', () => {
    const ideoMeta = readJson<Array<{ id: string; countryId: string; personalityId: string }>>('../../data/ideologies.json');
    const byId = new Map(ideoMeta.map((x) => [x.id, x]));

    expect(byId.get('nacionalismo-budista')?.personalityId).toBe('swrd-bandaranaike');
    expect(byId.get('liberalismo-islamico')?.personalityId).toBe('muhammad-abduh');
    expect(byId.get('democracia-crista')?.countryId).toBe('alemanha');
    expect(evMap.get('democracia-crista')?.brazilian).toBe(false);
    expect(byId.get('nacional-desenvolvimentismo')?.personalityId).toBe('celso-furtado');
    expect(byId.get('positivismo')?.countryId).toBe('brasil-republica-velha');
    expect(byId.get('sindicalismo')?.countryId).toBe('franca');
    expect(byId.get('democracia-securitaria')?.countryId).toBe('alemanha');
    expect(byId.get('conservadorismo-socialista')?.countryId).toBe('imperio-alemao');
    expect(byId.get('paleoconservadorismo')?.personalityId).toBe('russell-kirk');

    for (const type of ['personality', 'country', 'party', 'ideology'] as const) {
      const idMap = {
        personality: 'lula-da-silva',
        country: 'brasil',
        party: 'partido-dos-trabalhadores',
        ideology: 'socialismo-democratico'
      };
      const detail = localFetchCompare(type, idMap[type], new Array(13).fill(50), 'pt');
      expect(detail.practiceAudit, `Missing practiceAudit for ${type}`).toBeDefined();
      expect(detail.practiceAudit?.evidence.length).toBeGreaterThan(0);
    }
  });

  it('anexa practiceAudit completo em IdeologyMatch no localEngine e integra IdeologyAuditBox em PhraseSection e IdeologiesSection', () => {
    const res = localFetchSharedResult([50, 60, 48, 48, 48, 44, 50, 50, 48, 50, 52, 54, 54], 'pt', null);
    expect(res.matches[0].ideologyId).toBe('centrismo');
    expect(res.matches[0].practiceAudit).toBeDefined();
    expect(res.matches[0].practiceAudit?.audited).toBe(true);
    expect(res.matches[0].practiceAudit?.evidence.length).toBeGreaterThan(0);
    expect(res.bottomIdeologyMatch.practiceAudit).toBeDefined();
    expect(res.bottomIdeologyMatch.practiceAudit?.evidence.length).toBeGreaterThan(0);

    const phraseUi = readFileSync(
      fileURLToPath(new URL('../src/components/results/PhraseSection.tsx', import.meta.url)),
      'utf8'
    );
    const ideologiesUi = readFileSync(
      fileURLToPath(new URL('../src/components/results/IdeologiesSection.tsx', import.meta.url)),
      'utf8'
    );
    expect(phraseUi).toContain('IdeologyAuditBox');
    expect(phraseUi).toContain('Calibração Científica · Literatura Canônica vs. Estereótipo');
    expect(ideologiesUi).toContain('IdeologyAuditBox');
  });

  it('script migrate-polus-v2-13axes.mjs é estritamente idempotente para ideologias e evidências', () => {
    const scriptPath = fileURLToPath(new URL('../../scripts/migrate-polus-v2-13axes.mjs', import.meta.url));
    const profPath = fileURLToPath(new URL('../../data/ideology-profiles.json', import.meta.url));
    const evidPath = fileURLToPath(new URL('../../data/ideologies-evidence.json', import.meta.url));

    const hash1Prof = createHash('sha256').update(readFileSync(profPath)).digest('hex');
    const hash1Evid = createHash('sha256').update(readFileSync(evidPath)).digest('hex');

    execFileSync('node', [scriptPath, '--check'], { stdio: 'pipe' });
    const hash2Prof = createHash('sha256').update(readFileSync(profPath)).digest('hex');
    const hash2Evid = createHash('sha256').update(readFileSync(evidPath)).digest('hex');

    expect(hash2Prof).toBe(hash1Prof);
    expect(hash2Evid).toBe(hash1Evid);
  });
});
