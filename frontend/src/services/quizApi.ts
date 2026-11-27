import { LANG, t } from '../i18n';
import type {
  CompareDetail,
  CompareItem,
  CompareProfiles,
  CompareType,
  QuizPayload,
  QuizResult,
  QuizV2Preferences,
  QuizVariant,
  SubmittedAnswer
} from '../types/quiz';
import { serializeCompareItems, type CompareRef } from '../utils/compareUrl';
import {
  getLocalQuizPayload,
  localFetchCompare,
  localFetchCompareCatalog,
  localFetchCompareProfiles,
  localFetchSharedResult,
  localSubmitResults
} from './localEngine';

const API_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');

/** Erro HTTP do backend; o status deixa a tela distinguir, por exemplo, um perfil inexistente (404). */
export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function request<T>(path: string, options?: RequestInit, retries = 1): Promise<T> {
  // Content-Type só quando há corpo: num GET ele transforma a chamada entre origens em uma
  // requisição "não simples", e o navegador gasta uma ida e volta extra (preflight OPTIONS).
  const headers = options?.body ? { 'Content-Type': 'application/json', ...options.headers } : options?.headers;
  try {
    const response = await fetch(`${API_URL}${path}`, { ...options, headers });

    if (!response.ok) {
      const message = await response.text();
      throw new ApiError(formatApiError(message, response.status), response.status);
    }

    return response.json() as Promise<T>;
  } catch (err) {
    const isGet = !options?.method || options.method.toUpperCase() === 'GET';
    if (isGet && retries > 0 && err instanceof TypeError) {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      return request<T>(path, options, retries - 1);
    }
    throw err;
  }
}

function formatApiError(message: string, status: number): string {
  if (!message) {
    return t.errHttp(status);
  }

  try {
    const payload = JSON.parse(message) as { error?: unknown; message?: unknown };
    if (typeof payload.message === 'string' && payload.message.trim()) {
      return payload.message;
    }
    if (typeof payload.error === 'string' && payload.error.trim()) {
      return payload.error;
    }
  } catch {
    // The backend may return plain text for non-Spring errors.
  }

  return message;
}

export function fetchQuiz(variant: QuizVariant = 'short'): Promise<QuizPayload> {
  return Promise.resolve(getLocalQuizPayload(variant, LANG));
}

export function submitResults(
  variant: QuizVariant,
  answers: SubmittedAnswer[],
  archetype: Record<string, string> = {},
  religion: string | null = null,
  prefs?: QuizV2Preferences
): Promise<QuizResult> {
  return Promise.resolve(localSubmitResults(variant, answers, archetype, LANG, religion, prefs));
}

// Versão do contrato local de resultados (v4 = Polus 2.0: 13 eixos, CAT/TRI, Trade-Offs, IC 95%).
const SHARED_RESULT_VERSION = 4;

export function fetchSharedResult(
  leftPercents: number[],
  religion: string | null = null,
  prefs?: Pick<QuizV2Preferences, 'priorities' | 'vetos'> & { stdErrors?: Record<string, number> }
): Promise<QuizResult> {
  return Promise.resolve(localFetchSharedResult(leftPercents, LANG, religion, prefs));
}


// A busca de perfis acha qualquer um do catálogo: o filtro de religião dos rankings não vale aqui, porque quem digita o nome
// de um perfil (Distributismo, que é só para cristãos nos rankings) quer encontrá-lo.
export function fetchCompareCatalog(_religion: string | null = null): Promise<CompareItem[]> {
  return Promise.resolve(localFetchCompareCatalog(LANG));
}

export function fetchCompare(type: CompareType, id: string, leftPercents: number[]): Promise<CompareDetail> {
  try {
    return Promise.resolve(localFetchCompare(type, id, leftPercents, LANG));
  } catch (err) {
    return Promise.reject(err instanceof ApiError ? err : new ApiError(String(err), 404));
  }
}

export function fetchCompareProfiles(refs: CompareRef[]): Promise<CompareProfiles> {
  return Promise.resolve(localFetchCompareProfiles(refs, LANG));
}
