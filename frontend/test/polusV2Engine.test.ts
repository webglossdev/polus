import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { AXIS_IDS, compatibility } from '../scripts/profile-match.mjs';
import { ApiError } from '../src/services/apiError';
import { getAxes, getLocalQuizPayload, localFetchCompare, localFetchCompareProfiles, localFetchPremiumReport, localFetchSharedResult, localSubmitResults, passesReligion, preloadLocaleData } from '../src/services/localEngine';
import { fetchCompare, fetchCompareProfiles } from '../src/services/quizApi';
import type { AnswerValue, SubmittedAnswer } from '../src/types/quiz';
import { initAdaptiveQuizPayload, selectNextAdaptiveQuestion } from '../src/utils/adaptiveSelector';
import { computeAxisPosteriors } from '../src/utils/irtEngine';
import { midpoint } from '../src/utils/peopleCompare';
import { buildAnswerReview } from '../src/utils/answerReview';
import {
  scoreVectorsPolusV2,
  upgradeLegacy12VectorTo13
} from '../src/utils/spatialMatcher';

describe('Polus Engine v2.0 — Invariantes Científicas & Adaptativas', () => {
  it('garante Simetria Espelho exata: scoreVectorsPolusV2(100 - u, 100 - t) === scoreVectorsPolusV2(u, t)', () => {
    const vectors: Record<string, number>[] = [
      Object.fromEntries(AXIS_IDS.map((id, i) => [id, (15 + i * 6) % 100])),
      Object.fromEntries(AXIS_IDS.map((id, i) => [id, i % 2 === 0 ? 82 : 24])),
      Object.fromEntries(AXIS_IDS.map((id) => [id, 50])),
      Object.fromEntries(AXIS_IDS.map((id, i) => [id, i < 5 ? 92 : 12]))
    ];

    for (let i = 0; i < vectors.length; i++) {
      for (let j = 0; j < vectors.length; j++) {
        const u = vectors[i];
        const t = vectors[j];
        const invU = Object.fromEntries(AXIS_IDS.map((id) => [id, 100 - u[id]]));
        const invT = Object.fromEntries(AXIS_IDS.map((id) => [id, 100 - t[id]]));
        expect(scoreVectorsPolusV2(invU, invT, AXIS_IDS)).toBe(scoreVectorsPolusV2(u, t, AXIS_IDS));
      }
    }
  });

  it('mantém paridade matemática exata entre spatialMatcher (scoreVectorsPolusV2) e scripts/profile-match.mjs', () => {
    const u = Object.fromEntries(AXIS_IDS.map((id, i) => [id, 20 + ((i * 11) % 70)]));
    const t = Object.fromEntries(AXIS_IDS.map((id, i) => [id, 85 - ((i * 9) % 75)]));
    expect(scoreVectorsPolusV2(u, t, AXIS_IDS)).toBe(compatibility(u, t, AXIS_IDS));
  });

  it('resolve o vetor legado de 12 eixos do usuário (Ciro Gomes < 82% e fora do Top 4)', () => {
    const upgraded = upgradeLegacy12VectorTo13({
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
    const vecArr = AXIS_IDS.map((id) => upgraded[id]);
    const res = localFetchSharedResult(vecArr, 'pt', 'protestant');
    expect(res.axes).toHaveLength(13);

    const topIds = res.personalityMatches.map((p) => p.personalityId);
    expect(topIds).not.toContain('ciro-gomes');

    const persProfiles = JSON.parse(
      readFileSync(fileURLToPath(new URL('../../data/personality-profiles.json', import.meta.url)), 'utf8')
    ) as Array<{ personalityId: string; vector: Record<string, number> }>;
    const ciro = persProfiles.find((p) => p.personalityId === 'ciro-gomes')!;
    expect(scoreVectorsPolusV2(upgraded, ciro.vector, AXIS_IDS)).toBeLessThan(82);
  });

  it('aplica penalidade não-compensatória de veto (gate de princípios inegociáveis)', () => {
    const u = Object.fromEntries(AXIS_IDS.map((id) => [id, id === 'representacao' ? 92 : 60]));
    const matchingTarget = { ...u, representacao: 85 };
    const violatingTarget = { ...u, representacao: 10 };

    const scoreNoVeto = scoreVectorsPolusV2(u, violatingTarget, AXIS_IDS, {});
    const scoreWithVeto = scoreVectorsPolusV2(u, violatingTarget, AXIS_IDS, {
      vetos: ['representacao']
    });
    expect(scoreWithVeto).toBeLessThan(scoreNoVeto);
    expect(scoreWithVeto).toBeLessThan(35);
    expect(scoreVectorsPolusV2(u, matchingTarget, AXIS_IDS, { vetos: ['representacao'] })).toBeGreaterThan(95);
  });

  it('NO_OPINION amplia a incerteza posterior (stdError) sem puxar a média do eixo para 50%', () => {
    const payload = getLocalQuizPayload('short', 'pt');
    const ecoQs = payload.questions.filter((q) => q.axisId === 'economia').slice(0, 6);

    const twoClear: SubmittedAnswer[] = [
      { questionId: ecoQs[0].id, answer: (ecoQs[0].agreePole === 'LEFT' ? 'STRONGLY_AGREE' : 'STRONGLY_DISAGREE') as AnswerValue },
      { questionId: ecoQs[1].id, answer: (ecoQs[1].agreePole === 'LEFT' ? 'STRONGLY_AGREE' : 'STRONGLY_DISAGREE') as AnswerValue }
    ];
    const withSkips: SubmittedAnswer[] = [
      ...twoClear,
      { questionId: ecoQs[2].id, answer: 'NO_OPINION' },
      { questionId: ecoQs[3].id, answer: 'NO_OPINION' },
      { questionId: ecoQs[4].id, answer: 'NO_OPINION' }
    ];
    const withNeutrals: SubmittedAnswer[] = [
      ...twoClear,
      { questionId: ecoQs[2].id, answer: 'NEUTRAL' },
      { questionId: ecoQs[3].id, answer: 'NEUTRAL' },
      { questionId: ecoQs[4].id, answer: 'NEUTRAL' }
    ];

    const postClear = computeAxisPosteriors(twoClear, [], ['economia']).posteriors.economia;
    const postSkips = computeAxisPosteriors(withSkips, [], ['economia']).posteriors.economia;
    const postNeutrals = computeAxisPosteriors(withNeutrals, [], ['economia']).posteriors.economia;

    expect(postSkips.mean).toBe(postClear.mean);
    expect(postSkips.skipRate).toBeCloseTo(3 / 5, 2);
    expect(postSkips.sd).toBeGreaterThanOrEqual(postNeutrals.sd);
    expect(Math.abs(postNeutrals.mean - 50)).toBeLessThanOrEqual(Math.abs(postSkips.mean - 50));
  });

  it('CAT de 2 fases inicia com 26 âncoras balanceadas (1L+1R por eixo) e converge para 39 (short) e 52 (extended)', () => {
    const shortInit = initAdaptiveQuizPayload(getLocalQuizPayload('short', 'pt'), 'short');
    expect(shortInit.questions).toHaveLength(26);
    expect(shortInit.questionCount).toBe(39);

    const extInit = initAdaptiveQuizPayload(getLocalQuizPayload('extended', 'pt'), 'extended');
    expect(extInit.questions).toHaveLength(26);
    expect(extInit.questionCount).toBe(52);

    const pool = getLocalQuizPayload('short', 'pt').questions;
    const current = [...shortInit.questions];
    const askedIds = new Set(current.map((q) => q.id));
    const answers: SubmittedAnswer[] = current.map((q) => ({ questionId: q.id, answer: 'AGREE' }));
    while (current.length < 39) {
      const nextQ = selectNextAdaptiveQuestion({
        pool,
        askedIds,
        answers,
        axisIds: AXIS_IDS,
        variant: 'short'
      });
      expect(nextQ).not.toBeNull();
      if (!nextQ) break;
      current.push(nextQ);
      askedIds.add(nextQ.id);
      answers.push({ questionId: nextQ.id, answer: 'DISAGREE' });
    }
    expect(current).toHaveLength(39);
    expect(new Set(current.map((q) => q.id)).size).toBe(39);

    const res = localSubmitResults(
      'short',
      answers,
      {},
      'pt',
      null
    );
    expect(res.axes).toHaveLength(13);
    expect(res.pragmatismProfile).toBeDefined();
    expect(res.moralFoundations?.foundations).toHaveLength(6);
    expect(res.dualProcess).toBeDefined();
  });

  it('rejeita entidades inexistentes com ApiError 404 na comparação ao vivo', async () => {
    expect(() => localFetchCompare('ideology', 'nao-existe-polus-404', new Array(13).fill(50), 'pt')).toThrowError(ApiError);
    expect(() => localFetchCompareProfiles([{ type: 'personality', id: 'nao-existe-polus-404' }, { type: 'country', id: 'brasil' }], 'pt')).toThrowError(ApiError);
    await expect(fetchCompare('country', 'nao-existe-polus-404', new Array(13).fill(50))).rejects.toMatchObject({ status: 404 });
    await expect(fetchCompareProfiles([{ type: 'ideology', id: 'nao-existe-polus-404' }, { type: 'country', id: 'brasil' }])).rejects.toMatchObject({ status: 404 });
  });

  it('mantém paridade exata de passesReligion com religionAllows (incl. other+only e lista dupla)', () => {
    expect(passesReligion(['other', 'only'], null)).toBe(true);
    expect(passesReligion(['other', 'only'], 'catholic')).toBe(false);
    expect(passesReligion(['other', 'only'], 'other')).toBe(true);
    expect(passesReligion(['islam', 'other'], 'other')).toBe(false);
    expect(passesReligion(['hinduism', 'only'], null)).toBe(false);
    expect(passesReligion(['hinduism', 'only'], 'hinduism')).toBe(true);
    expect(passesReligion(['protestant', 'only'], 'catholic,protestant')).toBe(true);
    expect(passesReligion(['islam', 'only'], 'catholic,protestant')).toBe(false);
  });

  it('suporta idiomas secundários (es/ru) no motor local com corpus EN auditado e metadados traduzidos', async () => {
    await Promise.all([preloadLocaleData('es'), preloadLocaleData('ru')]);

    const esPayload = getLocalQuizPayload('short', 'es');
    const enPayload = getLocalQuizPayload('short', 'en');
    expect(esPayload.questions[0].text).toBe(enPayload.questions[0].text);
    expect(esPayload.axes[0].label).toBe('Estructura');
    expect(getAxes('es')[0].label).toBe('Estructura');
    expect(getAxes('ru')[0].label).toBe('Структура');

    const resEs = localFetchSharedResult(new Array(13).fill(50), 'es', null);
    expect(resEs.axes[0].label).toBe('Estructura');
    expect(resEs.topMatch.name).toBeTruthy();

    const repEs = localFetchPremiumReport(new Array(13).fill(50), undefined, 'es', null);
    expect(repEs.axisAnalysis[0].label).toBe('Estructura');
  });

  it('mantém paridade de scoringOpts em localFetchPremiumReport, lida com NaN/soberania=0, midpoint assimétrico e NO_OPINION em answerReview', () => {
    const vector = AXIS_IDS.map((id, i) => (id === 'representacao' ? 92 : 45 + (i % 5) * 4));
    const resVeto = localSubmitResults(
      'short',
      [],
      {},
      'pt',
      null,
      null,
      { vetos: ['representacao'], priorities: ['representacao'] }
    );
    const repNoOpts = localFetchPremiumReport(vector, undefined, 'pt', null);
    const repWithVeto = localFetchPremiumReport(vector, undefined, 'pt', null, null, {
      vetos: ['representacao'],
      priorities: ['representacao']
    });
    expect(resVeto.axes).toHaveLength(13);
    expect(repWithVeto.ranking.ideologies.length).toBe(repNoOpts.ranking.ideologies.length);
    const autocracy = repWithVeto.ranking.ideologies.find((i) => i.id === 'autocracia' || i.compatibility < 50);
    expect(autocracy).toBeDefined();
    expect(
      repWithVeto.ranking.ideologies.some((item, idx) => item.compatibility !== repNoOpts.ranking.ideologies[idx]?.compatibility)
    ).toBe(true);

    // Resiliência a NaN/Infinity em scoreVectorsPolusV2 e soberania: 0 em upgradeLegacy12VectorTo13
    const nanScore = scoreVectorsPolusV2({ economia: Number.NaN }, { economia: 80 }, AXIS_IDS);
    expect(Number.isFinite(nanScore)).toBe(true);
    const upgZero = upgradeLegacy12VectorTo13({ diplomacia: 40, intervencao: 70, tecnologia: 60, soberania: 0 });
    expect(upgZero.soberania).toBe(0);
    const fullV2Zero = upgradeLegacy12VectorTo13({ geopolitica: 40, soberania: 0, ecologia: 80, tecnociencia: 25 });
    expect(fullV2Zero.soberania).toBe(0);

    // midpoint em comprimentos diferentes usa Math.min
    expect(midpoint([10, 20, 30, 40], [50, 60])).toEqual([30, 40]);

    // answerReview ignora peso de NO_OPINION no denominador do impacto
    const payload = getLocalQuizPayload('short', 'pt');
    const ecoQs = payload.questions.filter((q) => q.axisId === 'economia').slice(0, 2);
    const review = buildAnswerReview(
      {
        version: 2,
        variant: 'short',
        stage: 'quiz',
        index: 0,
        questionIds: ecoQs.map((q) => q.id),
        answers: {
          [ecoQs[0].id]: ecoQs[0].agreePole === 'LEFT' ? 'STRONGLY_AGREE' : 'STRONGLY_DISAGREE',
          [ecoQs[1].id]: 'NO_OPINION'
        },
        archetypeChoices: {}
      },
      'pt'
    );
    const item0 = review.items.find((it) => it.questionId === ecoQs[0].id);
    const item1 = review.items.find((it) => it.questionId === ecoQs[1].id);
    expect(item0?.impactPercent).toBe(50);
    expect(item1?.impactPercent).toBe(0);
  });
});
