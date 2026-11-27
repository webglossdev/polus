import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { PopulationStatsSection } from '../src/components/editorial/PopulationStatsSection';
import {
  computePopulationComparison,
  getLocalQuizPayload,
  localFetchSharedResult,
  localSubmitResults
} from '../src/services/localEngine';
import type { AnswerValue, AxisResult, SubmittedAnswer } from '../src/types/quiz';

const readJson = <T,>(relativeFromTest: string): T =>
  JSON.parse(readFileSync(fileURLToPath(new URL(relativeFromTest, import.meta.url)), 'utf8')) as T;

const readText = (relativeFromTest: string): string =>
  readFileSync(fileURLToPath(new URL(relativeFromTest, import.meta.url)), 'utf8');

describe('Fase 4 — Estatísticas Empíricas sobre a População Real (WVS · LAPOP · FGV)', () => {
  const axesMeta = readJson<Array<{ id: string; label: string; leftPole: string; rightPole: string }>>(
    '../../data/axes.json'
  );
  const populationStats = readJson<{
    version: string;
    samples: {
      brazil: { sampleSize: number; institutions: string };
      global: { sampleSize: number; institutions: string };
    };
    axes: Array<{
      axisId: string;
      brazilMeanLeftPercent: number;
      brazilStdDev: number;
      globalMeanLeftPercent: number;
      globalStdDev: number;
      sampleSizeBrazil: number;
      sampleSizeGlobal: number;
      surveyFinding: { pt: string; en: string };
      sources: Array<{ title: string; institution: string; year: string; url: string }>;
    }>;
  }>('../../data/population-stats.json');

  it('population-stats.json cobre todos os 13 eixos com amostras reais, WVS, LAPOP e FGV', () => {
    expect(populationStats.samples.brazil.sampleSize).toBeGreaterThan(1000);
    expect(populationStats.samples.global.sampleSize).toBeGreaterThan(50000);

    const expectedAxisIds = new Set(axesMeta.map((a) => a.id));
    const statsAxisIds = new Set(populationStats.axes.map((a) => a.axisId));
    expect(statsAxisIds).toEqual(expectedAxisIds);

    const allInstitutions = new Set<string>();
    for (const entry of populationStats.axes) {
      expect(entry.brazilMeanLeftPercent).toBeGreaterThanOrEqual(0);
      expect(entry.brazilMeanLeftPercent).toBeLessThanOrEqual(100);
      expect(entry.globalMeanLeftPercent).toBeGreaterThanOrEqual(0);
      expect(entry.globalMeanLeftPercent).toBeLessThanOrEqual(100);
      expect(entry.brazilStdDev).toBeGreaterThan(0);
      expect(entry.globalStdDev).toBeGreaterThan(0);
      expect(entry.sampleSizeBrazil).toBeGreaterThan(1000);
      expect(entry.sampleSizeGlobal).toBeGreaterThan(50000);
      expect(entry.surveyFinding.pt.trim().length).toBeGreaterThan(40);
      expect(entry.surveyFinding.en.trim().length).toBeGreaterThan(40);
      expect(entry.sources.length).toBeGreaterThanOrEqual(2);

      for (const src of entry.sources) {
        expect(src.title.trim().length).toBeGreaterThan(5);
        expect(src.url).toMatch(/^https:\/\//);
        allInstitutions.add(src.institution);
      }
    }

    const joined = [...allInstitutions].join(' | ');
    expect(joined).toContain('World Values Survey');
    expect(joined).toContain('LAPOP');
    expect(joined).toMatch(/FGV (CPDOC|IBRE)/);
  });

  it('calcula deltas, percentis [1..99] e quadrante modal brasileiro corretamente', () => {
    const brazilModalVector: Record<string, number> = {
      estrutura: 56,
      representacao: 74,
      poder: 66,
      imigracao: 47,
      geopolitica: 34,
      soberania: 56,
      economia: 61,
      controle: 63,
      comercio: 58,
      religiao: 34,
      moral: 32,
      ecologia: 61,
      tecnociencia: 54
    };

    const modalAxisResults: AxisResult[] = axesMeta.map((ax) => ({
      axisId: ax.id,
      label: ax.label,
      leftPole: ax.leftPole,
      rightPole: ax.rightPole,
      leftPercent: brazilModalVector[ax.id],
      rightPercent: 100 - brazilModalVector[ax.id]
    }));

    const modalComp = computePopulationComparison(modalAxisResults, 'pt');
    expect(modalComp.axes).toHaveLength(13);
    expect(modalComp.quadrantLabel).toContain('Quadrante Modal Brasileiro');
    expect(modalComp.meanAbsDiffBrazil).toBeLessThan(1.0);
    expect(modalComp.closestToBrazilAxis.brazilPercentile).toBe(50);

    const cosmopolitanVector: Record<string, number> = {
      estrutura: 65,
      representacao: 85,
      poder: 20,
      imigracao: 15,
      geopolitica: 33,
      soberania: 24,
      economia: 20,
      controle: 18,
      comercio: 15,
      religiao: 90,
      moral: 88,
      ecologia: 58,
      tecnociencia: 75
    };
    const cosmoAxisResults: AxisResult[] = axesMeta.map((ax) => ({
      axisId: ax.id,
      label: ax.label,
      leftPole: ax.leftPole,
      rightPole: ax.rightPole,
      leftPercent: cosmopolitanVector[ax.id],
      rightPercent: 100 - cosmopolitanVector[ax.id]
    }));

    const cosmoComp = computePopulationComparison(cosmoAxisResults, 'pt');
    expect(cosmoComp.quadrantLabel).toContain('Liberalismo');
    expect(['moral', 'religiao', 'poder']).toContain(cosmoComp.furthestFromBrazilAxis.axisId);
    for (const ax of cosmoComp.axes) {
      expect(ax.brazilPercentile).toBeGreaterThanOrEqual(1);
      expect(ax.brazilPercentile).toBeLessThanOrEqual(99);
      expect(ax.globalPercentile).toBeGreaterThanOrEqual(1);
      expect(ax.globalPercentile).toBeLessThanOrEqual(99);
    }

    const cosmoCompEn = computePopulationComparison(cosmoAxisResults, 'en');
    expect(cosmoCompEn.quadrantLabel).toContain('Liberalism');
  });

  it('localSubmitResults e localFetchSharedResult incluem populationComparison e UI renderiza corretamente', () => {
    const shortQuiz = getLocalQuizPayload('short', 'pt');
    const answers: SubmittedAnswer[] = shortQuiz.questions.map((q) => ({
      questionId: q.id,
      answer: 'NEUTRAL' as AnswerValue
    }));

    const submitted = localSubmitResults('short', answers, {}, 'pt', null);
    expect(submitted.populationComparison).toBeTruthy();
    expect(submitted.populationComparison?.axes).toHaveLength(13);

    const shared = localFetchSharedResult(
      submitted.axes.map((a) => a.leftPercent),
      'pt',
      null
    );
    expect(shared.populationComparison).toBeTruthy();
    expect(shared.populationComparison?.axes).toHaveLength(13);

    const html = renderToStaticMarkup(createElement(PopulationStatsSection, { comparison: submitted.populationComparison }));
    expect(html).toContain('Seu Resultado na População Real');
    expect(html).toContain('Brasil (WVS / LAPOP');
    expect(html).toContain('Global (WVS Onda 7');
    expect(html).toContain('https://');

    const resultsScreenSource = readText('../src/components/editorial/ResultsScreen.tsx');
    expect(resultsScreenSource).toContain("import { PopulationStatsSection } from './PopulationStatsSection'");
    expect(resultsScreenSource).toContain('<PopulationStatsSection comparison={result.populationComparison} />');
  });
});
