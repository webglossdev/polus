import { describe, expect, it } from 'vitest';
import {
  getLocalQuizPayload,
  localFetchPremiumReport,
  localSubmitResults
} from '../services/localEngine';
import type { AnswerValue, AxisResult, QuizVariant, SubmittedAnswer } from '../types/quiz';
import {
  buildCompleteDossier,
  escapeHtml,
  renderCompleteDossierHtml,
  safeHttpUrl
} from './completeDossier';
import type { SavedAnswers } from './quizProgress';

function makeSavedSession(variant: QuizVariant, pattern: AnswerValue[] = ['AGREE', 'DISAGREE', 'STRONGLY_AGREE', 'NEUTRAL']): {
  saved: SavedAnswers;
  submitted: SubmittedAnswer[];
} {
  const payload = getLocalQuizPayload(variant, 'pt');
  const perAxis = variant === 'short' ? 3 : variant === 'extended' ? 5 : 20;
  const selectedIds: string[] = [];
  const counts = new Map<string, number>();

  for (const q of payload.questions) {
    const used = counts.get(q.axisId) ?? 0;
    if (used < perAxis) {
      counts.set(q.axisId, used + 1);
      selectedIds.push(q.id);
    }
  }

  const answers: Record<string, AnswerValue> = {};
  const submitted: SubmittedAnswer[] = selectedIds.map((id, idx) => {
    const ans = pattern[idx % pattern.length];
    answers[id] = ans;
    return { questionId: id, answer: ans };
  });

  return {
    saved: {
      variant,
      questionIds: selectedIds,
      answers,
      archetypeChoices: { religiao: 'A', denominacao: 'B' }
    },
    submitted
  };
}

describe('completeDossier', () => {
  it('builds a full source-backed dossier with all 39 short questions and FGV/V-Dem citations', () => {
    const payload = getLocalQuizPayload('short', 'pt');
    const { saved, submitted } = makeSavedSession('short');
    const result = localSubmitResults('short', submitted, {}, 'pt', 'protestant');
    const axisMap = new Map<string, AxisResult>(result.axes.map((ax) => [ax.axisId, ax]));
    const premium = localFetchPremiumReport(result.axes.map((a) => a.leftPercent), submitted, 'pt', 'protestant');

    const dossier = buildCompleteDossier({
      result,
      axes: payload.axes,
      axisResults: axisMap,
      premium,
      savedAnswers: saved,
      religion: 'protestant',
      lang: 'pt'
    });

    expect(dossier.metadata.site).toBe('https://12axes.webglossdev.tech');
    expect(dossier.answerReview?.totalAnswered).toBe(39);
    expect(dossier.answerReview?.items.length).toBe(39);
    expect(dossier.axes.length).toBe(13);
    expect(dossier.bibliography.length).toBeGreaterThan(10);

    const html = renderCompleteDossierHtml(dossier);
    expect(html).toContain('12axes.webglossdev.tech');
    expect(html).toContain('FGV');
    expect(html).toContain('V-Dem');
    expect(html).toContain('World Values Survey');
    expect(html).toContain('sec-psicometria');
    for (const item of dossier.answerReview?.items ?? []) {
      expect(html).toContain(item.questionId);
      expect(html).toContain(escapeHtml(item.text));
    }

    const roundTripped = JSON.parse(JSON.stringify(dossier)) as typeof dossier;
    expect(roundTripped.answerReview?.items.length).toBe(39);
    expect(roundTripped.axes.length).toBe(13);
  });

  it('includes all 260 questions in extreme mode', () => {
    const payload = getLocalQuizPayload('extreme', 'pt');
    const { saved, submitted } = makeSavedSession('extreme');
    const result = localSubmitResults('extreme', submitted, {}, 'pt', null);
    const axisMap = new Map<string, AxisResult>(result.axes.map((ax) => [ax.axisId, ax]));
    const premium = localFetchPremiumReport(result.axes.map((a) => a.leftPercent), submitted, 'pt', null);

    const dossier = buildCompleteDossier({
      result,
      axes: payload.axes,
      axisResults: axisMap,
      premium,
      savedAnswers: saved,
      lang: 'pt'
    });

    expect(dossier.answerReview?.totalAnswered).toBe(260);
    expect(dossier.answerReview?.items.length).toBe(260);

    const html = renderCompleteDossierHtml(dossier);
    for (const item of dossier.answerReview?.items ?? []) {
      expect(html).toContain(item.questionId);
    }
  });

  it('escapes HTML payloads and blocks non-http(s) URLs against XSS', () => {
    expect(safeHttpUrl('javascript:alert(1)')).toBeNull();
    expect(safeHttpUrl('data:text/html,<script>alert(1)</script>')).toBeNull();
    expect(safeHttpUrl('https://portalibre.fgv.br/')).toBe('https://portalibre.fgv.br/');

    const payload = getLocalQuizPayload('short', 'pt');
    const { saved, submitted } = makeSavedSession('short');
    const result = localSubmitResults('short', submitted, {}, 'pt', null);
    const axisMap = new Map<string, AxisResult>(result.axes.map((ax) => [ax.axisId, ax]));

    const xssPayload = '<script>window.__xss=1</script><img src=x onerror=alert(1)>';
    result.topMatch = {
      ...result.topMatch,
      name: xssPayload,
      practiceAudit: {
        audited: true,
        coherenceScore: 80,
        rhetoricVector: {},
        practiceSummary: `Audit ${xssPayload}`,
        divergentAxes: [],
        evidence: [
          {
            institution: 'Test',
            title: `Evidence ${xssPayload}`,
            url: 'javascript:alert(1)'
          }
        ]
      }
    };

    const dossier = buildCompleteDossier({
      result,
      axes: payload.axes,
      axisResults: axisMap,
      savedAnswers: saved,
      lang: 'pt'
    });

    const html = renderCompleteDossierHtml(dossier);
    expect(html).not.toContain('<script>window.__xss=1</script>');
    expect(html).not.toContain('<img src=x onerror=alert(1)>');
    expect(html).not.toContain('href="javascript:');
    expect(html).toContain('&lt;script&gt;window.__xss=1&lt;/script&gt;');
  });
});
