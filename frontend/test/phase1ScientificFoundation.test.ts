import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { getLocalQuizPayload, localSubmitResults } from '../src/services/localEngine';
import type { AnswerValue, SubmittedAnswer } from '../src/types/quiz';

const readJson = <T,>(relativeFromTest: string): T =>
  JSON.parse(readFileSync(fileURLToPath(new URL(relativeFromTest, import.meta.url)), 'utf8')) as T;

describe('Fase 1 — Base Científica e Desacoplamento Psicométrico (Opção A)', () => {
  const shortQuiz = getLocalQuizPayload('short', 'pt');
  const extremeQuiz = getLocalQuizPayload('extreme', 'pt');

  const neutralAnswersFor = (questionIds: string[]): SubmittedAnswer[] =>
    questionIds.map((questionId) => ({ questionId, answer: 'NEUTRAL' as AnswerValue }));

  it('perguntas de arquétipo têm peso ZERO sobre as notas dos 13 eixos (Opção A)', () => {
    const sampleAnswers: SubmittedAnswer[] = shortQuiz.questions.map((q, idx) => ({
      questionId: q.id,
      answer: (idx % 2 === 0 ? 'AGREE' : 'DISAGREE') as AnswerValue
    }));

    const baseline = localSubmitResults('short', sampleAnswers, {}, 'pt', null);
    const authoritarianSymbolic = localSubmitResults(
      'short',
      sampleAnswers,
      { sociedade: 'A', poder: 'A', economia: 'A', mundo: 'A', futuro: 'E' },
      'pt',
      null
    );
    const libertarianSymbolic = localSubmitResults(
      'short',
      sampleAnswers,
      { sociedade: 'D', poder: 'E', economia: 'F', mundo: 'E', futuro: 'A' },
      'pt',
      null
    );

    expect(authoritarianSymbolic.axes.map((a) => a.leftPercent)).toEqual(baseline.axes.map((a) => a.leftPercent));
    expect(libertarianSymbolic.axes.map((a) => a.leftPercent)).toEqual(baseline.axes.map((a) => a.leftPercent));
  });

  it('gera espelho Simbólico vs. Operacional com referência científica a Ellis & Stimson (2012)', () => {
    const neutralAnswers = neutralAnswersFor(shortQuiz.questions.map((q) => q.id));
    const result = localSubmitResults(
      'short',
      neutralAnswers,
      { sociedade: 'A', economia: 'F' },
      'pt',
      null
    );

    expect(result.symbolicComparison).toBeTruthy();
    expect(result.symbolicComparison?.totalAnswered).toBe(2);
    expect(result.symbolicComparison?.scientificReference.citation).toContain('Ellis');
    expect(result.symbolicComparison?.scientificReference.citation).toContain('Stimson');
    expect(result.symbolicComparison?.dimensions[0].operationalMean).toBe(50);
    expect(result.symbolicComparison?.dimensions[0].axes[0].leftPole).toBeTruthy();
    expect(result.symbolicComparison?.dimensions[0].axes[0].rightPole).toBeTruthy();
  });

  it('respostas 100% NEUTRAL colocam Centrismo Radical (#1 = 100%) e Centrismo (#2 > 95%) no topo nas variantes', () => {
    for (const [variant, quiz] of [
      ['short', shortQuiz],
      ['extreme', extremeQuiz]
    ] as const) {
      const answers = neutralAnswersFor(quiz.questions.map((q) => q.id));
      const res = localSubmitResults(variant, answers, {}, 'pt', null);

      for (const ax of res.axes) {
        expect(ax.leftPercent, `${variant}:${ax.axisId}`).toBe(50);
      }
      expect(res.matches[0].ideologyId, `${variant} top 1`).toBe('centrismo-radical');
      expect(res.matches[0].compatibility, `${variant} top 1 score`).toBe(100);
      expect(res.matches[1].ideologyId, `${variant} top 2`).toBe('centrismo');
      expect(res.matches[1].compatibility, `${variant} top 2 score`).toBeGreaterThan(95);
    }
  });

  it('axes-methodology.json cobre todos os 12 eixos com âncoras, fontes globais e fontes da FGV', () => {
    const axes = readJson<Array<{ id: string }>>('../../data/axes.json');
    const methodology = readJson<{
      archetypePolicy: { mode: string; axisWeight: number };
      matchingPolicy: { primaryBrazilianSources: Array<{ institution: string; url: string }> };
      axes: Array<{
        axisId: string;
        neutralAnchor: number;
        anchors: Record<string, string>;
        countrySources: Array<{ institution: string; url: string; conversionRule: string }>;
        partySources: string[];
        personalitySources: string[];
      }>;
    }>('../../data/axes-methodology.json');

    expect(methodology.archetypePolicy.mode).toBe('OPTION_A_ZERO_WEIGHT_MIRROR');
    expect(methodology.archetypePolicy.axisWeight).toBe(0);

    const institutions = methodology.matchingPolicy.primaryBrazilianSources.map((s) => s.institution);
    expect(institutions.some((i) => i.includes('FGV CPDOC'))).toBe(true);
    expect(institutions.some((i) => i.includes('FGV IBRE'))).toBe(true);

    const byId = new Map(methodology.axes.map((a) => [a.axisId, a]));
    for (const ax of axes) {
      const entry = byId.get(ax.id);
      expect(entry, `Missing axis in methodology: ${ax.id}`).toBeDefined();
      expect(entry?.neutralAnchor).toBe(50);
      for (const mark of ['0', '25', '50', '75', '100']) {
        expect(entry?.anchors[mark]?.length).toBeGreaterThan(10);
      }
      expect(entry?.countrySources.length).toBeGreaterThan(0);
      expect(entry?.partySources.length).toBeGreaterThan(0);
      expect(entry?.personalitySources.length).toBeGreaterThan(0);
      for (const src of entry?.countrySources ?? []) {
        expect(src.url).toMatch(/^https:\/\//);
      }
    }
  });
});
