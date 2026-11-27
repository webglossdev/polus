import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { localFetchCompare, localFetchSharedResult } from '../src/services/localEngine';

const readJson = <T,>(relativeFromTest: string): T =>
  JSON.parse(readFileSync(fileURLToPath(new URL(relativeFromTest, import.meta.url)), 'utf8')) as T;

interface PersonalityEvidenceRecord {
  personalityId: string;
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

describe('Fase 2 (Lote 2C) — Auditoria Científica de Personalidades Históricas e Políticas', () => {
  const personalities = readJson<Array<{ id: string; name: string; category: string }>>('../../data/personalities.json');
  const profiles = readJson<Array<{ personalityId: string; vector: Record<string, number> }>>('../../data/personality-profiles.json');
  const evidence = readJson<PersonalityEvidenceRecord[]>('../../data/personalities-evidence.json');

  const profMap = new Map(profiles.map((p) => [p.personalityId, p.vector]));
  const evMap = new Map(evidence.map((e) => [e.personalityId, e]));

  it('cobre 100% das 784 personalidades em personalities-evidence.json com URLs https:// e resumos PT/EN', () => {
    expect(personalities.length).toBe(784);
    expect(profiles.length).toBe(784);
    expect(evidence.length).toBe(784);

    for (const p of personalities) {
      const rec = evMap.get(p.id);
      expect(rec, `Missing personality evidence for ${p.id}`).toBeDefined();
      expect(rec?.practiceVector).toEqual(profMap.get(p.id));
      expect(rec?.practiceSummary.pt.length).toBeGreaterThan(20);
      expect(rec?.practiceSummary.en.length).toBeGreaterThan(20);
      expect(rec?.evidence.length).toBeGreaterThan(0);
      for (const src of rec?.evidence ?? []) {
        expect(src.url).toMatch(/^https:\/\//);
        expect(src.institution.length).toBeGreaterThan(2);
      }
    }
  });

  it('todas as personalidades políticas, históricas e econômicas brasileiras citam FGV CPDOC / DHBB ou FGV IBRE', () => {
    const brazilTargets = [
      'lula-da-silva',
      'jair-bolsonaro',
      'getulio-vargas',
      'fernando-haddad',
      'fernando-henrique-cardoso',
      'dilma-rousseff',
      'michel-temer',
      'emilio-medici',
      'ernesto-geisel',
      'dom-pedro-ii',
      'tarcisio-de-freitas',
      'celso-furtado',
      'roberto-campos'
    ];

    for (const id of brazilTargets) {
      const rec = evMap.get(id)!;
      expect(rec, `Missing evidence record for ${id}`).toBeDefined();
      expect(rec.brazilian, `${id} must be flagged brazilian`).toBe(true);
      const hasFgv = rec.evidence.some((e) => e.institution.includes('FGV CPDOC') || e.institution.includes('FGV IBRE'));
      expect(hasFgv, `${id} must cite FGV CPDOC or FGV IBRE`).toBe(true);
    }
  });

  it('recalibra distorções ideológicas em governantes brasileiros e internacionais conforme a prática real', () => {
    expect(profMap.get('lula-da-silva')!.economia).toBe(62);
    expect(profMap.get('lula-da-silva')!.controle).toBe(62);
    expect(profMap.get('fernando-haddad')!.controle).toBe(58);
    expect(profMap.get('jair-bolsonaro')!.poder).toBe(68);
    expect(profMap.get('jair-bolsonaro')!.controle).toBe(40);
    expect(profMap.get('emilio-medici')!.economia).toBe(58);
    expect(profMap.get('ernesto-geisel')!.economia).toBe(62);
    expect(profMap.get('dom-pedro-ii')!.representacao).toBe(32);
    expect(profMap.get('dom-pedro-ii')!.economia).toBe(40);

    expect(profMap.get('javier-milei')!.poder).toBe(62);
    expect(profMap.get('javier-milei')!.estrutura).toBe(48);
    expect(profMap.get('nayib-bukele')!.poder).toBe(92);
    expect(profMap.get('donald-trump')!.poder).toBe(74);
    expect(profMap.get('donald-trump')!.comercio).toBe(84);
    expect(profMap.get('gabriel-boric')!.economia).toBe(56);
    expect(profMap.get('giorgia-meloni')!.imigracao).toBe(76);

    expect(profMap.get('paulo-maluf')!.economia).toBe(46);
    expect(profMap.get('campos-sales')!.representacao).toBe(24);
    expect(profMap.get('kim-kataguiri')!.poder).toBe(58);
    expect(profMap.get('renan-santos')!.poder).toBe(68);
    expect(profMap.get('peron')!.economia).toBe(64);
    expect(profMap.get('peron')!.controle).toBe(78);
    expect(profMap.get('einar-gerhardsen')!.economia).toBe(64);
    expect(profMap.get('einar-gerhardsen')!.controle).toBe(62);
    expect(profMap.get('einar-gerhardsen')!.representacao).toBe(88);
  });

  it('retorna practiceAudit e lifespan em localFetchCompare e propaga no Governo Ideal e Comparação', () => {
    const persDetail = localFetchCompare('personality', 'lula-da-silva', new Array(12).fill(50), 'pt');
    expect(persDetail.lifespan).toBeTruthy();
    expect(persDetail.practiceAudit?.audited).toBe(true);
    expect(persDetail.practiceAudit?.evidence.some((e) => e.institution.includes('FGV'))).toBe(true);

    const govPanel = readFileSync(
      fileURLToPath(new URL('../src/components/results/premium/GovernmentPanel.tsx', import.meta.url)),
      'utf8'
    );
    expect(govPanel).toContain('PersonalityAuditBox');
    const comparePanel = readFileSync(
      fileURLToPath(new URL('../src/components/results/CompareSection.tsx', import.meta.url)),
      'utf8'
    );
    expect(comparePanel).toContain('PartyPracticeAuditBox');
  });

  it('anexa practiceAudit completo em PersonalityMatch no localEngine e integra PersonalityAuditBox na UI', () => {
    const res = localFetchSharedResult([42, 78, 46, 24, 25, 61, 62, 62, 58, 50, 64, 45], 'pt', null);
    expect(res.topPersonalityMatch).toBeDefined();
    expect(res.topPersonalityMatch.practiceAudit).toBeDefined();
    expect(res.topPersonalityMatch.practiceAudit?.evidence.length).toBeGreaterThan(0);

    const auditedMatch = res.topPersonalities?.find((p) => p.practiceAudit?.audited);
    if (auditedMatch?.practiceAudit && auditedMatch.practiceAudit.divergentAxes.length > 0) {
      expect(auditedMatch.practiceAudit.divergentAxes[0].leftPole).toBeTruthy();
      expect(auditedMatch.practiceAudit.divergentAxes[0].rightPole).toBeTruthy();
    }

    const uiSource = readFileSync(
      fileURLToPath(new URL('../src/components/results/PersonalitiesSection.tsx', import.meta.url)),
      'utf8'
    );
    expect(uiSource).toContain('PersonalityAuditBox');
    expect(uiSource).toContain('Prática Histórica & Governamental');
    expect(uiSource).toContain('Fundamentação Biográfica & Obra Publicada');
  });

  it('script migrate-polus-v2-13axes.mjs é estritamente idempotente para personalidades e evidências', () => {
    const scriptPath = fileURLToPath(new URL('../../scripts/migrate-polus-v2-13axes.mjs', import.meta.url));
    const profPath = fileURLToPath(new URL('../../data/personality-profiles.json', import.meta.url));
    const evidPath = fileURLToPath(new URL('../../data/personalities-evidence.json', import.meta.url));

    const hash1Prof = createHash('sha256').update(readFileSync(profPath)).digest('hex');
    const hash1Evid = createHash('sha256').update(readFileSync(evidPath)).digest('hex');

    execFileSync('node', [scriptPath, '--check'], { stdio: 'pipe' });
    const hash2Prof = createHash('sha256').update(readFileSync(profPath)).digest('hex');
    const hash2Evid = createHash('sha256').update(readFileSync(evidPath)).digest('hex');

    expect(hash2Prof).toBe(hash1Prof);
    expect(hash2Evid).toBe(hash1Evid);
  });
});
