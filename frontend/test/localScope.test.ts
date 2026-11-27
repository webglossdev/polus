import { describe, expect, it } from 'vitest';
import {
  localFetchPremiumReport,
  localFetchSharedResult,
  recomputeResultWithScope
} from '../src/services/localEngine';
import {
  detectDefaultNationalCountry,
  isCountryEntryInNationalScope,
  isPartyInNationalScope,
  isPersonalityInNationalScope,
  NATIONAL_COUNTRIES
} from '../src/utils/localScope';

const USER_VECTOR = [40, 88.8, 52.5, 52.5, 41.3, 57.5, 66.3, 58.8, 50, 58.8, 50, 42.5];

describe('Modo Local (Global <-> Nacional)', () => {
  it('detecta brasil como fallback padrão para pt-BR quando timezone não corresponde a outro país', () => {
    const detected = detectDefaultNationalCountry('pt');
    expect(NATIONAL_COUNTRIES.some((c) => c.id === detected)).toBe(true);
    expect(detectDefaultNationalCountry('ru')).toBeTruthy();
  });

  it('recomputa personalidades, partidos e países para o Brasil mantendo os 12 eixos e a ideologia idênticos', () => {
    const globalResult = localFetchSharedResult(USER_VECTOR, 'pt', 'protestant');
    const brazilResult = recomputeResultWithScope(globalResult, 'pt', 'protestant', 'brasil');

    expect(brazilResult.axes).toEqual(globalResult.axes);
    expect(brazilResult.topMatch.ideologyId).toBe(globalResult.topMatch.ideologyId);

    // Personalidade principal e top 4 passam a ser 100% brasileiras
    expect(isPersonalityInNationalScope(brazilResult.topPersonalityMatch.personalityId, 'brasil')).toBe(true);
    for (const p of brazilResult.personalityMatches) {
      expect(isPersonalityInNationalScope(p.personalityId, 'brasil')).toBe(true);
    }

    // Dimensões política, social e econômica passam a usar perfis brasileiros
    expect(brazilResult.dimensionMatches.length).toBe(3);
    for (const dim of brazilResult.dimensionMatches) {
      expect(isPersonalityInNationalScope(dim.match.personalityId, 'brasil')).toBe(true);
    }

    // Partidos principais e histórico são todos do Brasil (atuais e históricos)
    expect(brazilResult.topPartyMatch).toBeDefined();
    expect(isPartyInNationalScope(brazilResult.topPartyMatch!.countryId, 'brasil')).toBe(true);
    for (const party of brazilResult.topPartyMatches ?? []) {
      expect(isPartyInNationalScope(party.countryId, 'brasil')).toBe(true);
    }

    // País/estado/regime são todos recortes brasileiros
    expect(isCountryEntryInNationalScope(brazilResult.topCountryMatch.countryId, 'brasil')).toBe(true);
    expect(isCountryEntryInNationalScope(brazilResult.topHistoricalCountryMatch.countryId, 'brasil')).toBe(true);
    for (const c of brazilResult.topCountryMatches) {
      expect(isCountryEntryInNationalScope(c.countryId, 'brasil')).toBe(true);
    }

    // Modo Global restaurado retorna exatamente o objeto original
    expect(recomputeResultWithScope(globalResult, 'pt', 'protestant', null)).toBe(globalResult);
  });

  it('gera PremiumReport completo no modo Brasil com os 9 cargos do Governo Ideal preenchidos por brasileiros', () => {
    const report = localFetchPremiumReport(USER_VECTOR, undefined, 'pt', 'protestant', 'brasil');
    expect(report.idealGovernment.length).toBe(9);
    for (const seat of report.idealGovernment) {
      expect(seat.holder).toBeDefined();
      expect(isPersonalityInNationalScope(seat.holder.personalityId, 'brasil')).toBe(true);
    }
    expect(report.topCountries.length).toBeGreaterThanOrEqual(10);
    for (const c of report.topCountries) {
      expect(isCountryEntryInNationalScope(c.countryId, 'brasil')).toBe(true);
    }
  });

  it('produz resultados e relatórios válidos para todos os 11 países nacionais suportados', () => {
    const base = localFetchSharedResult(USER_VECTOR, 'en', null);
    for (const country of NATIONAL_COUNTRIES) {
      const scoped = recomputeResultWithScope(base, 'en', null, country.id);
      expect(scoped.topMatch.name).toBeTruthy();
      expect(scoped.topPersonalityMatch.name).toBeTruthy();
      expect(scoped.topCountryMatch.name).toBeTruthy();
      expect(scoped.topPartyMatch?.name).toBeTruthy();

      const report = localFetchPremiumReport(USER_VECTOR, undefined, 'en', null, country.id);
      expect(report.idealGovernment.length).toBe(9);
      expect(report.ranking.personalities.length).toBeGreaterThan(0);
    }
  }, 15_000);
});
