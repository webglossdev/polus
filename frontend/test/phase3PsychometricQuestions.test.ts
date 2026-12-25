import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { getLocalQuizPayload, localSubmitResults } from '../src/services/localEngine';
import type { AnswerValue, QuestionHelp, SubmittedAnswer } from '../src/types/quiz';
import { replacementCandidates, selectAllQuestionsBalanced, selectAndBalanceQuestions } from '../src/utils/quizSelection';

const readJson = <T,>(relativeFromTest: string): T =>
  JSON.parse(readFileSync(fileURLToPath(new URL(relativeFromTest, import.meta.url)), 'utf8')) as T;

describe('Fase 3 — Reconstrução Psicométrica de Perguntas e Explicações Científicas', () => {
  const axes = readJson<Array<{ id: string }>>('../../data/axes.json');
  const poolPt = readJson<Array<{ id: string; axisId: string; text: string; agreePole: 'LEFT' | 'RIGHT'; weight: number }>>(
    '../../data/questions-pool.json'
  );
  const poolEn = readJson<Array<{ id: string; text: string }>>('../../data/i18n/en/questions.json');
  const helpPt = readJson<Array<{ id: string } & QuestionHelp>>('../../data/question-help.json');
  const helpEn = readJson<Array<{ id: string } & QuestionHelp>>('../../data/i18n/en/question-help.json');

  it('mantém 260 perguntas com paridade exata de 10 LEFT / 10 RIGHT e pesos 10/10 em todos os 13 eixos', () => {
    expect(poolPt.length).toBe(260);
    expect(poolEn.length).toBe(260);

    const enIds = new Set(poolEn.map((q) => q.id));
    for (const ax of axes) {
      const group = poolPt.filter((q) => q.axisId === ax.id);
      expect(group.length, `axis ${ax.id} count`).toBe(20);
      const left = group.filter((q) => q.agreePole === 'LEFT');
      const right = group.filter((q) => q.agreePole === 'RIGHT');
      expect(left.length, `axis ${ax.id} LEFT count`).toBe(10);
      expect(right.length, `axis ${ax.id} RIGHT count`).toBe(10);
      expect(
        left.reduce((s, q) => s + q.weight, 0),
        `axis ${ax.id} LEFT weight sum`
      ).toBe(10);
      expect(
        right.reduce((s, q) => s + q.weight, 0),
        `axis ${ax.id} RIGHT weight sum`
      ).toBe(10);
      for (const q of group) {
        expect(enIds.has(q.id), `missing EN translation for ${q.id}`).toBe(true);
      }
    }
  });

  it('getLocalQuizPayload entrega o pool completo (260) habilitando sorteio balanceado e troca de perguntas', () => {
    const shortPayload = getLocalQuizPayload('short', 'pt');
    expect(shortPayload.questions.length).toBe(260);
    expect(shortPayload.questionsPerAxis).toBe(3);
    expect(shortPayload.questionCount).toBe(39);

    const extPayload = getLocalQuizPayload('extended', 'en');
    expect(extPayload.questions.length).toBe(260);
    expect(extPayload.questionsPerAxis).toBe(4);
    expect(extPayload.questionCount).toBe(52);

    const extremePayload = getLocalQuizPayload('extreme', 'pt');
    expect(extremePayload.questions.length).toBe(260);
    expect(extremePayload.questionsPerAxis).toBe(0);
    expect(extremePayload.questionCount).toBe(260);

    const selectedShort = selectAndBalanceQuestions(shortPayload);
    expect(selectedShort.questions.length).toBe(39);
    expect(selectedShort.questions.filter((q) => q.agreePole === 'LEFT').length).toBeGreaterThanOrEqual(19);
    expect(selectedShort.questions.filter((q) => q.agreePole === 'RIGHT').length).toBeGreaterThanOrEqual(19);

    const selectedExt = selectAndBalanceQuestions(extPayload);
    expect(selectedExt.questions.length).toBe(52);
    expect(selectedExt.questions.filter((q) => q.agreePole === 'LEFT').length).toBe(26);
    expect(selectedExt.questions.filter((q) => q.agreePole === 'RIGHT').length).toBe(26);

    const selectedExtreme = selectAllQuestionsBalanced(extremePayload);
    expect(selectedExtreme.questions.length).toBe(260);

    for (const q of selectedShort.questions) {
      const candidates = replacementCandidates(shortPayload.questions, selectedShort.questions, new Set(), q);
      expect(candidates.length, `No swap candidates for ${q.id}`).toBeGreaterThan(0);
    }
  });

  it('elimina viés de aquiescência: responder AGREE em tudo resulta exatamente 50.0% em cada eixo (260) e média equilibrada no curto', () => {
    const extremePayload = getLocalQuizPayload('extreme', 'pt');
    const allAgree260: SubmittedAnswer[] = extremePayload.questions.map((q) => ({
      questionId: q.id,
      answer: 'AGREE' as AnswerValue
    }));
    const res260 = localSubmitResults('extreme', allAgree260, {}, 'pt', null);
    for (const ax of res260.axes) {
      expect(ax.leftPercent, `acquiescence bias on ${ax.axisId}`).toBe(50);
    }

    const shortSelected = selectAndBalanceQuestions(getLocalQuizPayload('short', 'pt'));
    const allAgreeShort: SubmittedAnswer[] = shortSelected.questions.map((q) => ({
      questionId: q.id,
      answer: 'STRONGLY_AGREE' as AnswerValue
    }));
    const resShort = localSubmitResults('short', allAgreeShort, {}, 'pt', null);
    const meanLeft = resShort.axes.reduce((s, a) => s + a.leftPercent, 0) / resShort.axes.length;
    expect(Math.abs(meanLeft - 50)).toBeLessThan(4.5);
  });

  it('todas as 260 perguntas são inéditas, universais (sem termos presos ao Brasil) e sem formulações caricatas', () => {
    const allPtText = poolPt.map((q) => q.text).join('\n');
    expect(allPtText).not.toContain('impostos deveriam ser voluntários');
    expect(allPtText).not.toContain('extinguir suas Forças Armadas');
    expect(allPtText).not.toContain('vida nas grandes cidades');
    expect(allPtText).not.toContain('vida simples no campo');
    expect(allPtText).not.toContain('buscar na fé religiosa o sentido da minha vida');
    expect(allPtText).not.toContain('revolução para redistribuir');
    expect(allPtText).not.toContain('consumo de carne');
    expect(allPtText).not.toContain('cocaína');

    const brazilLockedPattern = /\b(SUS|STF|CLT|Brasília|Congresso Nacional|governo federal|estados e municípios|Brasil|brasileiro|reais)\b/i;
    for (const q of poolPt) {
      expect(q.text, `Brazil-specific token in ${q.id}`).not.toMatch(brazilLockedPattern);
    }

    const baselinePath = fileURLToPath(
      new URL('../../../12axes-main-plagio/backend/src/main/resources/data/questions-pool.json', import.meta.url)
    );
    if (existsSync(baselinePath)) {
      const legacy = JSON.parse(readFileSync(baselinePath, 'utf8')) as Array<{ text: string }>;
      const legacyTexts = new Set(legacy.map((x) => x.text.trim().toLowerCase()));
      for (const q of poolPt) {
        expect(legacyTexts.has(q.text.trim().toLowerCase()), `copied question text on ${q.id}`).toBe(false);
      }
    }
  });

  it('cobre todas as 260 perguntas em question-help.json (PT/EN) com linguagem simples, analogia, contexto nacional e URLs https://', () => {
    expect(helpPt.length).toBe(260);
    expect(helpEn.length).toBe(260);

    const checkHelpList = (list: Array<{ id: string } & QuestionHelp>, label: string) => {
      for (const h of list) {
        expect((h.plain ?? '').length, `${label} ${h.id} plain`).toBeGreaterThan(20);
        expect((h.analogy ?? '').length, `${label} ${h.id} analogy`).toBeGreaterThan(20);
        expect((h.countryContexts?.brasil ?? '').length, `${label} ${h.id} ctx brasil`).toBeGreaterThan(20);
        expect((h.countryContexts?.global ?? '').length, `${label} ${h.id} ctx global`).toBeGreaterThan(20);
        expect(h.agree.length, `${label} ${h.id} agree`).toBeGreaterThan(15);
        expect(h.disagree.length, `${label} ${h.id} disagree`).toBeGreaterThan(15);
        expect((h.agreeExample ?? '').length, `${label} ${h.id} agreeExample`).toBeGreaterThan(5);
        expect((h.disagreeExample ?? '').length, `${label} ${h.id} disagreeExample`).toBeGreaterThan(5);
        expect((h.note ?? '').length, `${label} ${h.id} note`).toBeGreaterThan(10);
        expect(h.sources?.length, `${label} ${h.id} sources`).toBeGreaterThan(0);
        for (const src of h.sources ?? []) {
          expect(src.url, `${label} ${h.id} source url`).toMatch(/^https:\/\//);
        }
      }
    };

    checkHelpList(helpPt, 'PT');
    checkHelpList(helpEn, 'EN');

    const ecoHelp = helpPt.find((h) => h.id === 'economia_01')!;
    expect(ecoHelp.sources?.some((s) => s.institution.includes('FGV IBRE'))).toBe(true);

    const uiCard = readFileSync(
      fileURLToPath(new URL('../src/components/QuestionCard.tsx', import.meta.url)),
      'utf8'
    );
    expect(uiCard).toContain('help.sources');
    expect(uiCard).toContain('help.plain');
    expect(uiCard).toContain('help.analogy');
    expect(uiCard).toContain('resolveHelpContextForCountry');
  });

  it('script apply-phase3-questions-audit.mjs é estritamente idempotente', () => {
    const scriptPath = fileURLToPath(new URL('../../scripts/apply-phase3-questions-audit.mjs', import.meta.url));
    const files = [
      '../../data/questions-pool.json',
      '../../data/i18n/en/questions.json',
      '../../data/question-help.json',
      '../../data/i18n/en/question-help.json'
    ].map((p) => fileURLToPath(new URL(p, import.meta.url)));

    execFileSync('node', [scriptPath, '--check'], { stdio: 'pipe' });
    const hashes1 = files.map((f) => createHash('sha256').update(readFileSync(f)).digest('hex'));

    execFileSync('node', [scriptPath, '--check'], { stdio: 'pipe' });
    const hashes2 = files.map((f) => createHash('sha256').update(readFileSync(f)).digest('hex'));

    expect(hashes2).toEqual(hashes1);
  });
});
