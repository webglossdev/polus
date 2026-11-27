import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { AXIS_IDS, compatibility, DIMENSIONS } from '../scripts/profile-match.mjs';
import { computeCompatibility, localFetchSharedResult } from '../src/services/localEngine';
import { upgradeLegacy12VectorTo13 } from '../src/utils/spatialMatcher';

const USER_MAP_13 = upgradeLegacy12VectorTo13({
  estrutura: 40,
  representacao: 88.8,
  poder: 52.5,
  imigracao: 52.5,
  diplomacia: 41.3,
  intervencao: 57.5,
  economia: 66.3,
  controle: 58.8,
  comercio: 50,
  religiao: 58.8,
  moral: 50,
  tecnologia: 42.5
});
const USER_VECTOR = AXIS_IDS.map((id) => USER_MAP_13[id]);

function vecMap(values: number[]): Record<string, number> {
  return Object.fromEntries(AXIS_IDS.map((id, i) => [id, values[i] ?? 50]));
}

describe('Calibração do Algoritmo de Compatibilidade & Perfis (Pilar 1)', () => {
  it('sincroniza computeCompatibility (localEngine) e compatibility (profile-match) em vetores diversos', () => {
    const pairs: Array<[number[], number[]]> = [
      [USER_VECTOR, new Array(13).fill(50)],
      [USER_VECTOR, USER_VECTOR],
      [USER_VECTOR, USER_VECTOR.map((v) => 100 - v)],
      [USER_VECTOR, [42.6, 80, 62, 52, 55, 76, 72, 78, 78, 48, 50, 44, 74]],
      [USER_VECTOR, [29.5, 87, 42.5, 34.3, 37.1, 56.5, 62.7, 54.5, 47.2, 52.4, 64.5, 59.4, 52]],
      [[85, 85, 25, 25, 20, 75, 15, 15, 20, 70, 75, 70, 60], [15, 15, 80, 85, 85, 20, 90, 90, 80, 15, 10, 25, 40]],
      [[52, 74, 56, 38, 36, 58, 58, 64, 66, 38, 44, 58, 54], [50, 60, 48, 48, 48, 44, 50, 50, 48, 50, 52, 54, 54]],
      [[10, 90, 33, 47, 52, 80, 5, 61, 99, 20, 45, 70, 30], [65, 32.5, 10, 90, 50, 0, 100, 44, 12, 70, 33, 51, 68]],
      [[40, 85, 30, 30, 25, 70, 75, 70, 55, 75, 80, 60, 45], [38, 82, 34, 32, 28, 68, 74, 72, 52, 72, 78, 62, 48]],
      [new Array(13).fill(0), new Array(13).fill(100)]
    ];

    for (const [u, t] of pairs) {
      const um = vecMap(u);
      const tm = vecMap(t);
      expect(computeCompatibility(um, tm, AXIS_IDS)).toBe(compatibility(um, tm, AXIS_IDS));
    }
  });

  it('atribui 100 a vetores idênticos e < 35 a vetores diametralmente opostos', () => {
    const identical = computeCompatibility(vecMap(USER_VECTOR), vecMap(USER_VECTOR), AXIS_IDS);
    const opposite = computeCompatibility(
      vecMap(USER_VECTOR),
      vecMap(USER_VECTOR.map((v) => 100 - v)),
      AXIS_IDS
    );
    const extremeOpp = computeCompatibility(
      vecMap(new Array(13).fill(95)),
      vecMap(new Array(13).fill(5)),
      AXIS_IDS
    );

    expect(identical).toBe(100);
    expect(opposite).toBeLessThan(35);
    expect(extremeOpp).toBeLessThan(15);
  });

  it('corrige ranqueamento do vetor do usuário (est=40&rep=88.8...&religion=protestant)', () => {
    const res = localFetchSharedResult(USER_VECTOR, 'pt', 'protestant');
    const profs = JSON.parse(
      readFileSync(fileURLToPath(new URL('../../data/personality-profiles.json', import.meta.url)), 'utf8')
    ) as Array<{ personalityId: string; vector: Record<string, number> }>;
    const pMap = new Map(profs.map((p) => [p.personalityId, p.vector]));

    // Personalidades: Ciro Gomes, Leonel Brizola e Enrico Berlinguer fora do Top 4 visível; Chirac não é #1
    const topPersIds = res.personalityMatches.map((m) => m.personalityId);
    expect(topPersIds).not.toContain('ciro-gomes');
    expect(topPersIds).not.toContain('leonel-brizola');
    expect(topPersIds).not.toContain('enrico-berlinguer');
    expect(res.topPersonalityMatch.personalityId).not.toBe('jacques-chirac');
    const ciroScore = computeCompatibility(vecMap(USER_VECTOR), pMap.get('ciro-gomes')!, AXIS_IDS);
    expect(ciroScore).toBeLessThan(82);

    // Países: Mongólia não lidera o ranking para este vetor
    expect(res.topCountryMatch.countryId).not.toBe('mongolia');

    // Ideologias: Monarquismo Constitucional não aparece entre as 4 principais para perfil 88.8% democrático
    const topIdeoIds = res.matches.map((m) => m.ideologyId);
    expect(topIdeoIds).not.toContain('monarquismo-constitucional');

    // Partidos: casas dinásticas hereditárias não aparecem no pódio partidário
    const topPartyIds = (res.topPartyMatches ?? []).map((m) => m.partyId);
    expect(topPartyIds).not.toContain('casa-de-bourbon-espanha');
    expect(topPartyIds).not.toContain('casa-de-bernadotte');
    expect(topPartyIds).not.toContain('casa-imperial-do-japao');
    expect(topPartyIds).not.toContain('casa-de-windsor');
  });

  it('usa partição ortogonal dos 13 eixos nas dimensões política, social e econômica', () => {
    const combined = DIMENSIONS.flatMap((d) => d.axes);
    expect(combined.length).toBe(13);
    expect(new Set(combined).size).toBe(13);

    const res = localFetchSharedResult(USER_VECTOR, 'pt', 'protestant');
    expect(res.dimensionMatches.length).toBe(3);
    const dimIds = res.dimensionMatches.map((d) => d.match.personalityId);
    expect(new Set(dimIds).size).toBe(3);
    expect(dimIds).not.toContain(res.topPersonalityMatch.personalityId);
  });
});
