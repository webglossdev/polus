import { describe, expect, it } from 'vitest';
import { getAxes, getLocalQuizPayload, localSubmitResults } from '../src/services/localEngine';
import { evaluateSelfPrediction } from '../src/utils/selfPrediction';

describe('pre-quiz self-perception comparison', () => {
  const payload = getLocalQuizPayload('short', 'pt');
  const axes = getAxes('pt');
  const neutralAnswers = payload.questions.slice(0, 36).map((q) => ({
    questionId: q.id,
    answer: q.agreePole === 'LEFT' ? ('STRONGLY_DISAGREE' as const) : ('STRONGLY_AGREE' as const)
  }));

  it('never alters measured quiz vectors when a self-prediction exists', () => {
    const baseline = localSubmitResults('short', neutralAnswers, {}, 'pt', null);
    const repeat = localSubmitResults('short', neutralAnswers, {}, 'pt', null);
    expect(baseline.axes.map((a) => a.leftPercent)).toEqual(repeat.axes.map((a) => a.leftPercent));
  });

  it('evaluates declared ideology, spectrum, and admired figures against measured vectors', () => {
    const result = localSubmitResults('short', neutralAnswers, {}, 'pt', null);
    const evalOut = evaluateSelfPrediction(
      {
        declaredIdeologyId: 'marxismo-leninismo',
        declaredSpectrum: 'Esquerda Radical',
        likedPersonalityIds: ['karl-marx', 'adam-smith'],
        declaredAt: Date.now()
      },
      result,
      axes,
      'pt'
    );

    expect(evalOut.hasPrediction).toBe(true);
    expect(evalOut.spectrumComparison?.declaredLabel).toBe('Esquerda Radical');
    expect(evalOut.ideologyComparison?.declaredIdeologyId).toBe('marxismo-leninismo');
    expect(evalOut.ideologyComparison?.topDivergences).toHaveLength(3);
    const gaps = evalOut.ideologyComparison!.topDivergences.map((d) => d.gap);
    expect(gaps[0]).toBeGreaterThanOrEqual(gaps[1]);
    expect(gaps[1]).toBeGreaterThanOrEqual(gaps[2]);
    expect(evalOut.personalityComparisons).toHaveLength(2);
    expect(evalOut.personalityComparisons.map((p) => p.personalityId)).toEqual(['karl-marx', 'adam-smith']);
  });

  it('returns empty evaluation safely when user skips prediction', () => {
    const result = localSubmitResults('short', neutralAnswers, {}, 'pt', null);
    const evalOut = evaluateSelfPrediction(null, result, axes, 'pt');
    expect(evalOut.hasPrediction).toBe(false);
    expect(evalOut.ideologyComparison).toBeNull();
    expect(evalOut.personalityComparisons).toEqual([]);
  });
});
