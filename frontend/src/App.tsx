import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { pickReplacement, replacementCandidates } from './utils/quizSelection';
import { getTradeOffQuotaForVariant, initAdaptiveQuizPayload, selectNextAdaptiveQuestion } from './utils/adaptiveSelector';
import { AXIS_IDS_V2, upgradeLegacy12VectorTo13 } from './utils/spatialMatcher';
import { HOME_AXES } from './data/homeAxes';
import type { ExampleResult } from './data/exampleResult';
import { LANG, langPrefix, t } from './i18n';
import { pickLocale } from './i18n/pickLocale';
import { fetchQuiz, fetchSharedResult, submitResults } from './services/quizApi';
import type { AnswerValue, ArchetypeQuestion, QuizPayload, QuizResult, QuizVariant, SubmittedAnswer, SubmittedTradeOff } from './types/quiz';
import { HomeScreen } from './components/editorial/HomeScreen';
import { ArrowIcon, Logo, SiteFooter } from './components/editorial/primitives';
import { AtlasDropdown, getHowItWorksHref, LangToggle, MenuButton, NavLinks } from './components/editorial/SiteNav';
import { useScrollReveal } from './hooks/useScrollReveal';
import { useQuizTheme } from './hooks/useQuizTheme';
import { loadLastResult, saveLastResult, type LastResult } from './utils/lastResult';
import { loadAnswersForVector, saveAnswersForVector } from './utils/answerHistory';
import { parseReligionCode, parseShortResult, SHORT_RESULT_PATH } from './utils/shortLinks';
import { track } from './utils/analytics';
import { isPrivacyRoute, isTermsRoute } from './utils/consent';
import {
  clearSelfPrediction,
  loadSelfPrediction,
  saveSelfPrediction,
  type SelfPrediction
} from './utils/selfPredictionStorage';
import { sendTelemetryEvent } from './utils/telemetry';
import {
  detectUserCountryFromIp,
  loadUserCountry,
  saveUserCountry,
  type UserCountryId
} from './utils/userCountry';
import type { AnswerSet } from './utils/editAnswers';
import { CHRISTIAN_DENOMINATIONS, parseReligion, type Religion } from './utils/religion';
import { PEOPLE_COMPARE_PATH, LEGACY_URL_KEYS, RESULT_URL_KEYS } from './utils/peopleCompare';
import {
  answeredCount as savedAnsweredCount,
  clearProgress,
  loadProgress,
  restoreQuiz,
  saveProgress,
  type SavedAnswers,
  type SavedProgress
} from './utils/quizProgress';
import { InfoSheet } from './components/results/InfoSheet';
import { RELIGION_ICONS, RELIGION_QUESTION_ICON } from './data/religionIcons';
import { InteractiveLines } from './components/InteractiveLines';

const MAX_PRIORITIES = 3;
const MAX_VETOS = 2;

type Screen = 'home' | 'how' | 'data' | 'variant' | 'predict' | 'quiz' | 'tradeoff' | 'priorities' | 'archetype' | 'results' | 'privacy' | 'terms';

const HowItWorksPage = lazy(() =>
  import('./components/editorial/HowItWorksPage').then((module) => ({ default: module.HowItWorksPage }))
);

const LegalPage = lazy(() =>
  import('./components/editorial/LegalPage').then((module) => ({ default: module.LegalPage }))
);

const PreQuizPredictionStep = lazy(() =>
  import('./components/editorial/PreQuizPredictionStep').then((module) => ({ default: module.PreQuizPredictionStep }))
);

const VariantScreen = lazy(() =>
  import('./components/editorial/VariantScreen').then((module) => ({ default: module.VariantScreen }))
);

const TradeOffStep = lazy(() =>
  import('./components/TradeOffStep').then((module) => ({ default: module.TradeOffStep }))
);

const PriorityVetoStep = lazy(() =>
  import('./components/PriorityVetoStep').then((module) => ({ default: module.PriorityVetoStep }))
);

const TelemetryDashboardPage = lazy(() =>
  import('./components/editorial/TelemetryDashboardPage').then((module) => ({ default: module.TelemetryDashboardPage }))
);

// A tela de resultados (com todas as seções) só carrega quando há um resultado para mostrar: quem só abre a home
// não baixa esse código.
const ResultsScreen = lazy(() =>
  import('./components/editorial/ResultsScreen').then((module) => ({ default: module.ResultsScreen }))
);

// A edição das respostas só carrega quando alguém clica em "Editar respostas".
const EditAnswersSheet = lazy(() =>
  import('./components/results/EditAnswersSheet').then((module) => ({ default: module.EditAnswersSheet }))
);

const ProgressHeader = lazy(() =>
  import('./components/ProgressHeader').then((module) => ({ default: module.ProgressHeader }))
);
const ArchetypeCard = lazy(() =>
  import('./components/ArchetypeCard').then((module) => ({ default: module.ArchetypeCard }))
);

const QuestionCard = lazy(() =>
  import('./components/QuestionCard').then((module) => ({ default: module.QuestionCard }))
);

// Mantém compatibilidade com a rota direta antiga (/240questions e /260questions).
const FULL_MODE =
  typeof window !== 'undefined' &&
  (window.location.pathname.replace(/\/+$/, '').endsWith('/240questions') ||
    window.location.pathname.replace(/\/+$/, '').endsWith('/260questions'));

const INITIAL_VARIANT: QuizVariant = FULL_MODE ? 'extreme' : 'short';

// /compare, /en/compare, /es/compare, /de/compare, /it/compare, /ru/compare e /fr/compare (comparação entre perfis do catálogo) são uma página à parte, carregada sob
// demanda: o catálogo inteiro só é baixado por quem abre essa rota.
const COMPARE_MODE =
  typeof window !== 'undefined' &&
  ['/compare', '/en/compare', '/es/compare', '/de/compare', '/it/compare', '/ru/compare', '/fr/compare'].includes(window.location.pathname.replace(/\.html$/, '').replace(/\/+$/, '') || '/');

// /compare/people: duas pessoas pelo link do resultado de cada uma (vetores na própria URL).
const COMPARE_PEOPLE_MODE =
  typeof window !== 'undefined' &&
  (window.location.pathname.replace(/\.html$/, '').replace(/\/+$/, '') || '/') === PEOPLE_COMPARE_PATH;

const ComparePeoplePage = lazy(() =>
  import('./components/compare/ComparePeoplePage').then((module) => ({ default: module.ComparePeoplePage }))
);

const ComparePage = lazy(() =>
  import('./components/compare/ComparePage').then((module) => ({ default: module.ComparePage }))
);

// URL de resultado compartilhável: /results?est=65&rep=32.5&... (uma chave por
// eixo, valor = % do polo esquerdo, na mesma ordem de axes.json).
const AXIS_URL_KEYS = RESULT_URL_KEYS;

const LEGACY_12_AXIS_IDS = [
  'estrutura',
  'representacao',
  'poder',
  'imigracao',
  'diplomacia',
  'intervencao',
  'economia',
  'controle',
  'comercio',
  'religiao',
  'moral',
  'tecnologia'
] as const;

function parseSharedResultUrl(): number[] | null {
  if (typeof window === 'undefined') {
    return null;
  }
  const path = window.location.pathname.replace(/\.html$/, '').replace(/\/+$/, '') || '/';
  if (/^\/(?:(?:en|es|de|it|ru|fr)\/)?r$/.test(path)) {
    // Link curto do QR code do cartão: /r?v=70-80-20-… (ver utils/shortLinks.ts).
    return parseShortResult(window.location.search)?.values ?? null;
  }
  if (!/^\/(?:(?:en|es|de|it|ru|fr)\/)?results$/.test(path)) {
    return null;
  }
  const params = new URLSearchParams(window.location.search);
  const rawValues = AXIS_URL_KEYS.map((key) => params.get(key));
  if (!rawValues.some((raw) => raw === null || raw.trim() === '')) {
    const values = rawValues.map((raw) => Number(raw));
    if (values.some((value) => !Number.isFinite(value) || value < 0 || value > 100)) {
      return null;
    }
    return values;
  }

  // Retrocompatibilidade com links antigos de 12 eixos (dip, int, tec) -> converte para 13 eixos:
  const rawLegacy = LEGACY_URL_KEYS.map((key) => params.get(key));
  if (rawLegacy.some((raw) => raw === null || raw.trim() === '')) {
    return null;
  }
  const legacyNums = rawLegacy.map((raw) => Number(raw));
  if (legacyNums.some((value) => !Number.isFinite(value) || value < 0 || value > 100)) {
    return null;
  }
  const vec12 = Object.fromEntries(LEGACY_12_AXIS_IDS.map((id, i) => [id, legacyNums[i]]));
  const vec13 = upgradeLegacy12VectorTo13(vec12);
  return AXIS_IDS_V2.map((id) => vec13[id] ?? 50);
}

const SHARED_RESULT_VALUES = parseSharedResultUrl();
// Link sem religion (ou com valor desconhecido) = ranking geral, sem filtro.
const SHARED_RELIGION: Religion | null =
  SHARED_RESULT_VALUES && typeof window !== 'undefined'
    ? parseReligionCode(new URLSearchParams(window.location.search).get('religion') ?? new URLSearchParams(window.location.search).get('r'))
    : null;

function sharedResultUrl(result: QuizResult, religion: Religion | null = null): string {
  const query = result.axes
    .map((axis, index) => `${AXIS_URL_KEYS[index] ?? `x${index}`}=${axis.leftPercent}`)
    .join('&');
  // O idioma vai na URL: um reload ou a volta do pagamento não dependem do que está salvo no navegador.
  return `/results?${query}${religion ? `&religion=${religion}` : ''}${LANG === 'pt' ? '' : `&lang=${LANG}`}`;
}

// Últimas perguntas do bloco de arquétipos: religião e, só para quem escolhe cristianismo, a vertente
// (católica, protestante ou ortodoxa). Nenhuma das duas vai para o backend como arquétipo; viram o
// parâmetro religion do resultado. As letras são fixas para não invalidar progresso salvo: "sem
// religião" já foi E (antes do hinduísmo; utils/quizProgress.ts migra esse valor) e ficou F, e
// "outra religião" entrou depois como G, mas aparece antes de "sem religião" na tela.
const RELIGION_STEP_ID = 'religiao';
const RELIGION_OPTIONS = [
  { choice: 'christianity', id: 'A' },
  { choice: 'judaism', id: 'B' },
  { choice: 'islam', id: 'C' },
  { choice: 'buddhism', id: 'D' },
  { choice: 'hinduism', id: 'E' },
  { choice: 'other', id: 'G' },
  { choice: 'none', id: 'F' }
] as const;
const DENOMINATION_STEP_ID = 'denominacao';
const DENOMINATION_OPTION_IDS = ['A', 'B', 'C'];

function religionQuestion(): ArchetypeQuestion {
  return {
    id: RELIGION_STEP_ID,
    label: t.religionLabel,
    text: t.religionQuestion,
    icon: RELIGION_QUESTION_ICON,
    layout: 'tiles',
    options: RELIGION_OPTIONS.map(({ choice, id }) => ({
      id,
      text: choice === 'none' ? t.religionNone : t.religionNames[choice],
      icon: RELIGION_ICONS[choice],
      // "Sem religião" fica numa faixa própria, separada das religiões da grade.
      wide: choice === 'none'
    }))
  };
}

function denominationQuestion(): ArchetypeQuestion {
  return {
    id: DENOMINATION_STEP_ID,
    label: t.denominationLabel,
    text: t.denominationQuestion,
    icon: RELIGION_QUESTION_ICON,
    layout: 'tiles',
    options: CHRISTIAN_DENOMINATIONS.map((id, index) => ({
      id: DENOMINATION_OPTION_IDS[index],
      text: t.denominationNames[id],
      icon: RELIGION_ICONS[id]
    }))
  };
}

// Escolheu cristianismo na pergunta de religião? Então vem a pergunta da vertente.
function chosenChristianity(choices: Record<string, string>): boolean {
  return choices[RELIGION_STEP_ID] === RELIGION_OPTIONS.find((option) => option.choice === 'christianity')?.id;
}

function buildArchetypeSteps(
  archetypes: ArchetypeQuestion[] | undefined,
  choices: Record<string, string>
): ArchetypeQuestion[] {
  return [
    ...(archetypes ?? []),
    religionQuestion(),
    ...(chosenChristianity(choices) ? [denominationQuestion()] : [])
  ];
}

// Religião usada no filtro do resultado: a vertente cristã escolhida ou a outra religião.
function resolveReligion(choices: Record<string, string>): Religion | null {
  if (chosenChristianity(choices)) {
    return CHRISTIAN_DENOMINATIONS[DENOMINATION_OPTION_IDS.indexOf(choices[DENOMINATION_STEP_ID] ?? '')] ?? null;
  }
  const choice = RELIGION_OPTIONS.find((option) => option.id === choices[RELIGION_STEP_ID])?.choice;
  return choice && choice !== 'christianity' && choice !== 'none' ? choice : null;
}

function LoadingPanel({ message }: { message: string }) {
  return (
    <div className="loading-panel">
      <div className="loading-mark" aria-hidden="true">
        <div className="loading-spinner" />
      </div>
      <div>
        <h1>Polus</h1>
        <p>{message}</p>
      </div>
    </div>
  );
}

// Esqueleto com a forma real do que vai chegar (enunciado + cinco respostas),
// em vez de um spinner que nao diz nada sobre o conteudo.
function QuizSkeleton({ message }: { message: string }) {
  return (
    <div className="skeleton-stack" role="status" aria-live="polite">
      <span className="sr-only">{message}</span>
      <div className="skeleton-bar" data-w="45" aria-hidden="true" />
      <div className="skeleton-bar" data-w="70" aria-hidden="true" />
      <div className="skeleton-bar" data-tall="true" aria-hidden="true" />
      <div className="skeleton-bar" data-tall="true" aria-hidden="true" />
      <div className="skeleton-bar" data-tall="true" aria-hidden="true" />
    </div>
  );
}

function buildQuizForVariant(payload: QuizPayload, variant: QuizVariant): QuizPayload {
  return initAdaptiveQuizPayload(payload, variant);
}

// Sorteia um índice aleatório dentro de EXAMPLE_RESULTS.
function randomExampleIndex(length: number): number {
  return Math.floor(Math.random() * length);
}

function isHowItWorksRoute(pathname: string): boolean {
  const clean = pathname.replace(/\.html$/, '').replace(/\/+$/, '') || '/';
  return /^\/(?:(?:en|es|de|it|ru|fr)\/)?(?:como-funciona|how-it-works)$/.test(clean);
}

function isDataRoute(pathname: string): boolean {
  const clean = pathname.replace(/\.html$/, '').replace(/\/+$/, '') || '/';
  return /^\/(?:(?:en|es|de|it|ru|fr)\/)?(?:dados|data)$/.test(clean);
}

function resolveInitialLegalScreen(): Screen {
  if (typeof window === 'undefined') return 'home';
  if (isPrivacyRoute(window.location.pathname)) return 'privacy';
  if (isTermsRoute(window.location.pathname)) return 'terms';
  if (isHowItWorksRoute(window.location.pathname)) return 'how';
  if (isDataRoute(window.location.pathname)) return 'data';
  return 'home';
}

function MainApp() {
  const [quiz, setQuiz] = useState<QuizPayload | null>(null);
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [screen, setScreen] = useState<Screen>(() => resolveInitialLegalScreen());
  const [selectedVariant, setSelectedVariant] = useState<QuizVariant>(INITIAL_VARIANT);
  const [selfPrediction, setSelfPrediction] = useState<SelfPrediction | null>(() => loadSelfPrediction());
  const [userCountry, setUserCountry] = useState<UserCountryId>(() => loadUserCountry(LANG));
  const [countryAutoDetected, setCountryAutoDetected] = useState(true);
  const [result, setResult] = useState<QuizResult | null>(null);
  const [isLoading, setIsLoading] = useState(FULL_MODE || SHARED_RESULT_VALUES !== null);
  const [isSharedView, setIsSharedView] = useState(false);
  const [religion, setReligion] = useState<Religion | null>(SHARED_RELIGION);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAdvancing, setIsAdvancing] = useState(false);
  // Toggle do desktop; no mobile fica escondido e sempre ligado.
  const [autoAdvance, setAutoAdvance] = useState(true);
  // Perguntas que o usuário trocou por outras: não voltam a ser sorteadas neste quiz.
  const [swappedIds, setSwappedIds] = useState<ReadonlySet<string>>(() => new Set());
  // 'forward' | 'back': define de que lado a proxima pergunta entra.
  const [navDirection, setNavDirection] = useState<'forward' | 'back'>('forward');
  const [isSharing, setIsSharing] = useState(false);
  const [isHomeSeoReady, setIsHomeSeoReady] = useState(false);
  const [currentExample, setCurrentExample] = useState<ExampleResult | null>(null);
  const [allExamples, setAllExamples] = useState<ExampleResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [archetypeIndex, setArchetypeIndex] = useState(0);
  const [archetypeChoices, setArchetypeChoices] = useState<Record<string, string>>({});
  const [tradeOffIndex, setTradeOffIndex] = useState(0);
  const [tradeOffChoices, setTradeOffChoices] = useState<Record<string, 'A' | 'B' | 'C'>>({});
  const [priorities, setPriorities] = useState<string[]>([]);
  const [vetos, setVetos] = useState<string[]>([]);
  const quizTheme = useQuizTheme(screen === 'quiz' || screen === 'tradeoff' || screen === 'priorities' || screen === 'archetype');
  const [archetypeDone, setArchetypeDone] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  // Quiz deixado pela metade em outra visita (ou antes de um erro/recarga).
  const [savedProgress, setSavedProgress] = useState<SavedProgress | null>(() =>
    SHARED_RESULT_VALUES ? null : loadProgress()
  );
  // Último resultado concluído neste navegador: a home avisa que o teste já foi feito e, ao ver esse mesmo
  // resultado (inclusive por recarga ou pelo link), "Editar respostas" usa as respostas guardadas.
  const [lastResult, setLastResult] = useState<LastResult | null>(() => loadLastResult());
  // Edição das respostas do quiz já feito: o quiz reconstruído (null enquanto carrega) e o estado do salvamento.
  const [editOpen, setEditOpen] = useState(false);
  const [editQuiz, setEditQuiz] = useState<QuizPayload | null>(null);
  const [editLoadError, setEditLoadError] = useState(false);
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const advanceTimerRef = useRef<number | null>(null);
  const isAdvancingRef = useRef(false);
  const quizElapsedMsRef = useRef(0);
  const quizActiveStartRef = useRef<number | null>(null);
  // Pool completo (240 perguntas) recebido do backend, guardado para poder
  // sortear as 24 questões extras da extensão sem repetir as já respondidas.
  const poolRef = useRef<QuizPayload | null>(null);

  const flushActiveQuizMs = () => {
    if (quizActiveStartRef.current !== null) {
      quizElapsedMsRef.current += Math.max(0, Date.now() - quizActiveStartRef.current);
      quizActiveStartRef.current = null;
    }
  };

  useEffect(() => {
    if (screen !== 'quiz' && screen !== 'tradeoff' && screen !== 'priorities' && screen !== 'archetype') {
      flushActiveQuizMs();
      return;
    }
    if (!document.hidden && quizActiveStartRef.current === null) {
      quizActiveStartRef.current = Date.now();
    }
    const onVis = () => {
      if (document.hidden) {
        flushActiveQuizMs();
      } else if (quizActiveStartRef.current === null) {
        quizActiveStartRef.current = Date.now();
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      flushActiveQuizMs();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [screen]);

  useEffect(() => {
    const syncFromUrl = () => {
      const next = resolveInitialLegalScreen();
      if (next === 'privacy' || next === 'terms' || next === 'how' || next === 'data') {
        setScreen(next);
      } else if (screen === 'privacy' || screen === 'terms' || screen === 'how' || screen === 'data') {
        setScreen('home');
      }
    };
    const onOpenLegal = (event: Event) => {
      const kind = (event as CustomEvent<'privacy' | 'terms'>).detail;
      if (kind === 'privacy' || kind === 'terms') {
        navigateLegal(kind);
      }
    };
    window.addEventListener('popstate', syncFromUrl);
    window.addEventListener('12axes:open-legal', onOpenLegal);
    return () => {
      window.removeEventListener('popstate', syncFromUrl);
      window.removeEventListener('12axes:open-legal', onOpenLegal);
    };
  }, [screen]);

  // Perguntas de arquétipo do backend + a de religião, no mesmo bloco e na mesma barra.
  const archetypeSteps = useMemo(
    () => buildArchetypeSteps(quiz?.archetypeQuestions, archetypeChoices),
    [quiz, archetypeChoices]
  );

  useEffect(() => {
    if (SHARED_RESULT_VALUES) {
      fetchSharedResult(SHARED_RESULT_VALUES, SHARED_RELIGION)
        .then((sharedResult) => {
          setResult(sharedResult);
          setIsSharedView(true);
          setScreen('results');
        })
        .catch((err: Error) => setError(err.message))
        .finally(() => setIsLoading(false));
      return;
    }

    if (!FULL_MODE) {
      return;
    }

    fetchQuiz(INITIAL_VARIANT)
      .then((payload) => {
        poolRef.current = payload;
        // Quem recarrega /240questions no meio do quiz continua de onde parou.
        const saved = loadProgress();
        const restored = saved && saved.variant === INITIAL_VARIANT ? restoreQuiz(payload, saved) : null;
        if (saved && restored) {
          applyProgress(restored, saved);
          return;
        }
        if (saved) {
          clearProgress();
          setSavedProgress(null);
        }
        setQuiz(buildQuizForVariant(payload, INITIAL_VARIANT));
        setScreen('quiz');
      })
      .catch((err: Error) => setError(err.message && err.message !== 'Failed to fetch' ? err.message : t.errLoadQuiz))
      .finally(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    let cancelled = false;
    detectUserCountryFromIp(LANG).then(({ countryId, source }) => {
      if (cancelled) return;
      if (source === 'ip') {
        setUserCountry(countryId);
        setCountryAutoDetected(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  function handleUserCountryChange(next: UserCountryId) {
    saveUserCountry(next, true);
    setUserCountry(next);
    setCountryAutoDetected(false);
  }

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current !== null) {
        window.clearTimeout(advanceTimerRef.current);
      }
    };
  }, []);

  // Carrega os exemplos sob demanda (import dinâmico) em vez de embuti-los no
  // bundle inicial — cada visitante só usa 1 dos 16 exemplos por sessão, então
  // não faz sentido baixar o texto de todos de cara. Sorteia um índice fixo
  // pelo resto da sessão assim que o módulo resolve.
  useEffect(() => {
    let cancelled = false;
    import('./data/exampleResult').then(({ EXAMPLE_RESULTS }) => {
      if (cancelled) {
        return;
      }
      const index = randomExampleIndex(EXAMPLE_RESULTS.length);
      setCurrentExample(EXAMPLE_RESULTS[index] ?? null);
      setAllExamples(EXAMPLE_RESULTS);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (screen !== 'home') {
      setIsHomeSeoReady(false);
      return;
    }

    setIsHomeSeoReady(false);
    const idleWindow = window as Window & {
      requestIdleCallback?: (callback: IdleRequestCallback, options?: IdleRequestOptions) => number;
      cancelIdleCallback?: (handle: number) => void;
    };

    if (idleWindow.requestIdleCallback) {
      const idleId = idleWindow.requestIdleCallback(() => setIsHomeSeoReady(true), { timeout: 1600 });
      return () => idleWindow.cancelIdleCallback?.(idleId);
    }

    const timeoutId = window.setTimeout(() => setIsHomeSeoReady(true), 900);
    return () => window.clearTimeout(timeoutId);
  }, [screen]);

  // Home: blocos abaixo da dobra entram ao rolar (conteudo editorial longo).
  useScrollReveal(screen === 'home', [screen, isHomeSeoReady, currentExample]);

  // Resultados: cada secao entra ao alcancar a viewport. A pagina e longa e a
  // leitura e sequencial, entao o conteudo se revela conforme o usuario desce.
  useScrollReveal(screen === 'results' && Boolean(result), [screen, result]);


  const tradeOffSteps = useMemo(() => {
    const quota = getTradeOffQuotaForVariant(quiz?.variant ?? selectedVariant);
    return (quiz?.tradeOffDilemmas ?? []).slice(0, quota);
  }, [quiz, selectedVariant]);

  const currentQuestion = quiz?.questions[currentIndex];
  const answeredCount = Object.keys(answers).length;
  const targetQuestionTotal = quiz ? quiz.questionCount : 0;
  const canFinish = Boolean(quiz && answeredCount >= targetQuestionTotal && answeredCount === quiz.questions.length);
  const canSwapQuestions = Boolean(quiz && quiz.variant !== 'extreme' && poolRef.current);
  const swapsLeft =
    quiz && currentQuestion && canSwapQuestions && poolRef.current
      ? replacementCandidates(poolRef.current.questions, quiz.questions, swappedIds, currentQuestion).length
      : 0;

  // Guarda o andamento a cada resposta: se a página recarregar ou quebrar, dá para continuar.
  useEffect(() => {
    if (!quiz || (screen !== 'quiz' && screen !== 'tradeoff' && screen !== 'priorities' && screen !== 'archetype')) {
      return;
    }
    if (
      Object.keys(answers).length === 0 &&
      Object.keys(archetypeChoices).length === 0 &&
      Object.keys(tradeOffChoices).length === 0
    ) {
      return;
    }
    saveProgress({
      variant: quiz.variant ?? selectedVariant,
      questionIds: quiz.questions.map((question) => question.id),
      answers,
      archetypeChoices,
      tradeOffChoices,
      priorities,
      vetos,
      stage:
        screen === 'archetype'
          ? 'archetype'
          : screen === 'tradeoff'
            ? 'tradeoff'
            : screen === 'priorities'
              ? 'priorities'
              : 'quiz',
      index:
        screen === 'archetype'
          ? archetypeIndex
          : screen === 'tradeoff'
            ? tradeOffIndex
            : currentIndex
    });
  }, [quiz, screen, answers, archetypeChoices, tradeOffChoices, priorities, vetos, currentIndex, tradeOffIndex, archetypeIndex, selectedVariant]);

  const resultByAxis = useMemo(() => {
    if (!result) {
      return new Map<string, QuizResult['axes'][number]>();
    }
    return new Map(result.axes.map((axis) => [axis.axisId, axis]));
  }, [result]);
  const homeAxes = useMemo(
    () => quiz?.axes ?? HOME_AXES.map((axis) => ({ ...axis, ...(t.homeAxes[axis.id] ?? {}) })),
    [quiz]
  );
  const initialHeadRef = useRef<{ title: string; description: string } | null>(null);

  useEffect(() => {
    document.documentElement.lang = t.htmlLang;
    if (!initialHeadRef.current) {
      const descEl = document.querySelector('meta[name="description"]');
      initialHeadRef.current = {
        title: document.title || t.docTitle,
        description: descEl?.getAttribute('content') ?? ''
      };
    }
  }, []);

  useEffect(() => {
    const initial = initialHeadRef.current;
    const baseTitle = initial?.title || t.docTitle;
    const baseDesc = initial?.description || '';
    const totalQ = quiz?.questionCount ?? 52;
    const topPct = result ? Math.round(result.topMatch.compatibility) : 0;
    const topName = result?.topMatch.name ?? '';

    const headByScreen = pickLocale({
      pt: {
        variant: ['Escolher Formato do Teste (39, 52 ou 260 Perguntas) | Polus · 13 Eixos', 'Escolha entre a versão Rápido Adaptativo (39 + 4 trade-offs), Padrão Científico (52 + 5) ou Auditoria Completa (260 + 6) no motor Polus (evolução do 12 Axes).'],
        predict: ['Autopercepção Política Antes do Quiz | Polus', 'Declare antes do teste quais ideologias e figuras públicas você admira para comparar sua autopercepção com o resultado real.'],
        quiz: [`Quiz Político em Andamento (${totalQ} Perguntas) | Polus`, 'Responda às afirmações adaptativas e dilemas de troca nos 13 eixos ortogonais do modelo Polus.'],
        results: [`${topName} (${topPct}%) — Meu Resultado | Polus`, `Perfil político de 13 eixos: ${topName} (${topPct}%). Veja intervalo de confiança 95%, personalidades, países, partidos e todas as respostas com fontes.`],
        how: ['Como Funciona o Polus Engine v2.0 (13 Eixos & TRI) | Polus', 'Entenda como o Polus funciona por dentro: 13 eixos ortogonais, TRI Bayesiana (GRM/GGUM), CAT adaptativo, Trade-Offs Conjoint, Índice de Pragmatismo e auditoria real.'],
        data: ['Observatório Público de Dados 13D | Polus', 'Estatísticas públicas anônimas (LGPD Art. 12) do modelo Polus de 13 eixos: perfil médio, distribuição ideológica, formatos e atividade.'],
        privacy: ['Política de Privacidade, Cookies e LGPD | Polus', 'Transparência LGPD do Polus: funcionamento offline dos resultados, consentimento explícito e coleta opcional anônima.'],
        terms: ['Termos de Uso, Marca & Licença GNU AGPLv3 | Polus', 'Termos de uso, licença livre GNU AGPLv3 Seção 7, marca Polus e créditos científicos do projeto.']
      },
      en: {
        variant: ['Choose Test Length (39, 52 or 260 Questions) | Polus · 13 Axes', 'Choose between Quick Adaptive (39 + 4 trade-offs), Scientific Standard (52 + 5), or Complete Audit (260 + 6) on the Polus 13-axis engine (successor to 12 Axes).'],
        predict: ['Political Self-Perception Before Quiz | Polus', 'Declare your political stance and admired figures before the quiz to compare your self-perception against measured results.'],
        quiz: [`Political Quiz in Progress (${totalQ} Questions) | Polus`, 'Answer adaptive political statements and policy trade-offs across the 13 orthogonal axes of Polus.'],
        results: [`${topName} (${topPct}%) — My Result | Polus`, `13-axis political profile: ${topName} (${topPct}%). Explore 95% confidence bands, personalities, countries, parties and full sourced breakdown.`],
        how: ['How Polus Engine v2.0 Works (13 Axes & IRT) | Polus', 'Understand how Polus works under the hood: 13 orthogonal axes, Bayesian IRT (GRM/GGUM), adaptive CAT, Conjoint trade-offs, Pragmatism Index, and empirical practice audits.'],
        data: ['13D Public Data Observatory | Polus', 'Anonymous public statistics (LGPD Art. 12) from the Polus 13-axis model: population mean profile, ideological distribution, formats, and activity.'],
        privacy: ['Privacy Policy, Cookies & Data Protection | Polus', 'Polus privacy & consent documentation: client-side scoring, zero forced tracking and explicit opt-in analytics.'],
        terms: ['Terms of Use, Brand & GNU AGPLv3 License | Polus', 'Terms of use, GNU AGPLv3 Section 7 license, Polus brand notice and academic methodology credits.']
      },
      es: {
        variant: ['Elegir Formato del Test (39, 52 o 260 Preguntas) | Polus · 13 Ejes', 'Elige entre Test Rápido Adaptativo (39 + 4 dilemas), Estándar Científico (52 + 5) o Auditoría Completa (260 + 6) en el motor Polus.'],
        predict: ['Autopercepción Política Antes del Test | Polus', 'Declara tu postura e figuras admiradas antes del test para comparar tu autopercepción con el resultado medido.'],
        quiz: [`Test Político en Curso (${totalQ} Preguntas) | Polus`, 'Responde a afirmaciones adaptativas y dilemas de concesión en los 13 ejes ortogonales de Polus.'],
        results: [`${topName} (${topPct}%) — Mi Resultado | Polus`, `Perfil político en 13 ejes: ${topName} (${topPct}%). Explora intervalos del 95%, personalidades, países, partidos y respuestas con fuentes.`],
        how: ['Cómo Funciona Polus Engine v2.0 (13 Ejes y TRI) | Polus', 'Descubre cómo funciona Polus por dentro: 13 ejes ortogonales, TRI bayesiana (GRM/GGUM), CAT adaptativo y dilemas conjoint.'],
        data: ['Observatorio Público de Datos 13D | Polus', 'Estadísticas públicas anónimas (LGPD Art. 12) del modelo Polus de 13 ejes: perfil medio, distribución ideológica y formatos.'],
        privacy: ['Política de Privacidad y Cookies | Polus', 'Documentación de privacidad de Polus: cálculo en el cliente, sin rastreo obligatorio y consentimiento explícito.'],
        terms: ['Términos de Uso y Licencia GNU AGPLv3 | Polus', 'Términos de uso, licencia libre GNU AGPLv3 Sección 7, marca Polus y créditos científicos.']
      },
      de: {
        variant: ['Testumfang Wählen (39, 52 oder 260 Fragen) | Polus · 13 Achsen', 'Wähle zwischen Schnell-Adaptiv (39 + 4 Zielkonflikte), Wissenschaftlichem Standard (52 + 5) oder Vollprüfung (260 + 6) in Polus.'],
        predict: ['Politisches Selbstbild vor dem Test | Polus', 'Halte vor dem Test deine Selbsteinschätzung und Vorbilder fest, um sie mit den gemessenen Ergebnissen zu vergleichen.'],
        quiz: [`Politischer Test läuft (${totalQ} Fragen) | Polus`, 'Beantworte adaptive Aussagen und Zielkonflikte entlang der 13 orthogonalen Achsen von Polus.'],
        results: [`${topName} (${topPct}%) — Mein Ergebnis | Polus`, `Politisches 13-Achsen-Profil: ${topName} (${topPct}%). Mit 95%-KI-Spannen, Persönlichkeiten, Ländern, Parteien und Quellen.`],
        how: ['Wie Polus Engine v2.0 funktioniert (13 Achsen & IRT) | Polus', 'So arbeitet Polus unter der Haube: 13 orthogonale Achsen, bayessche IRT (GRM/GGUM), adaptives CAT und Conjoint-Abwägungen.'],
        data: ['Öffentliches 13D-Datenobservatorium | Polus', 'Anonyme öffentliche Statistiken des 13-Achsen-Modells Polus: Durchschnittsprofil, ideologische Verteilung und Aktivität.'],
        privacy: ['Datenschutzrichtlinie & Cookies | Polus', 'Datenschutz und Einwilligung bei Polus: Berechnung im Browser ohne Tracking-Zwang und klares Opt-in.'],
        terms: ['Nutzungsbedingungen & GNU-AGPLv3-Lizenz | Polus', 'Nutzungsbedingungen, GNU AGPLv3 Abschnitt 7, Marke Polus und wissenschaftliche Quellenangaben.']
      },
      it: {
        variant: ['Scegli Lunghezza del Test (39, 52 o 260 Domande) | Polus · 13 Assi', 'Scegli tra Rapido Adattivo (39 + 4 dilemmi), Standard Scientifico (52 + 5) o Audit Completo (260 + 6) sul motore Polus.'],
        predict: ['Autopercezione Politica Prima del Test | Polus', 'Dichiara prima del test la tua collocazione e le figure ammirate per confrontarle con i risultati misurati.'],
        quiz: [`Test Politico in Corso (${totalQ} Domande) | Polus`, 'Rispondi alle affermazioni adattive e ai dilemmi sui 13 assi ortogonali di Polus.'],
        results: [`${topName} (${topPct}%) — Il Mio Risultato | Polus`, `Profilo politico a 13 assi: ${topName} (${topPct}%). Bande di confidenza 95%, personalità, paesi, partiti e risposte con fonti.`],
        how: ['Come Funziona Polus Engine v2.0 (13 Assi & IRT) | Polus', 'Scopri come funziona Polus: 13 assi ortogonali, IRT bayesiana (GRM/GGUM), CAT adattivo e trade-off conjoint.'],
        data: ['Osservatorio Pubblico Dati 13D | Polus', 'Statistiche pubbliche anonime del modello Polus a 13 assi: profilo medio, distribuzione ideologica e formati.'],
        privacy: ['Informativa sulla Privacy e Cookie | Polus', 'Trasparenza sulla privacy di Polus: calcolo sul client, zero tracciamento forzato e consenso esplicito.'],
        terms: ['Termini d’Uso e Licenza GNU AGPLv3 | Polus', 'Termini d’uso, licenza libera GNU AGPLv3 Sezione 7, marchio Polus e crediti scientifici.']
      },
      ru: {
        variant: ['Выбор формата теста (39, 52 или 260 вопросов) | Polus · 13 осей', 'Выберите быстрый адаптивный тест (39 + 4 дилеммы), научный стандарт (52 + 5) или полный аудит (260 + 6) в движке Polus.'],
        predict: ['Политическая самооценка до теста | Polus', 'Укажите до начала теста ваши взгляды и близких деятелей, чтобы сравнить самооценку с измеренным результатом.'],
        quiz: [`Идёт политический тест (${totalQ} вопросов) | Polus`, 'Отвечайте на адаптивные утверждения и дилеммы по 13 ортогональным осям Polus.'],
        results: [`${topName} (${topPct}%) — Мой результат | Polus`, `Политический профиль по 13 осям: ${topName} (${topPct}%). Доверительные интервалы 95%, персоналии, страны, партии и источники.`],
        how: ['Как работает Polus Engine v2.0 (13 осей и IRT) | Polus', 'Устройство Polus изнутри: 13 ортогональных осей, байесовская IRT (GRM/GGUM), адаптивный CAT и конджойнт-дилеммы.'],
        data: ['Публичная обсерватория данных 13D | Polus', 'Анонимная открытая статистика 13-осевой модели Polus: средний профиль, идеологическое распределение и активность.'],
        privacy: ['Политика конфиденциальности и cookies | Polus', 'Прозрачность Polus: расчёт на стороне клиента, без обязательного трекинга и с явным согласием.'],
        terms: ['Условия использования и лицензия GNU AGPLv3 | Polus', 'Условия использования, лицензия GNU AGPLv3 Раздел 7, бренд Polus и научная методология.']
      },
      fr: {
        variant: ['Choisir la Durée du Test (39, 52 ou 260 Questions) | Polus · 13 Axes', 'Choisissez entre Rapide Adaptatif (39 + 4 dilemmes), Standard Scientifique (52 + 5) ou Audit Complet (260 + 6) sur le moteur Polus.'],
        predict: ['Autoperception Politique Avant le Test | Polus', 'Déclarez votre orientation et vos figures admirées avant le test pour comparer votre perception aux résultats mesurés.'],
        quiz: [`Test Politique en Cours (${totalQ} Questions) | Polus`, 'Répondez aux affirmations adaptatives et aux arbitrages sur les 13 axes orthogonaux de Polus.'],
        results: [`${topName} (${topPct}%) — Mon Résultat | Polus`, `Profil politique sur 13 axes : ${topName} (${topPct}%). Intervalles à 95 %, personnalités, pays, partis et réponses sourcées.`],
        how: ['Comment Fonctionne Polus Engine v2.0 (13 Axes & TRI) | Polus', 'Découvrez les rouages de Polus : 13 axes orthogonaux, TRI bayésienne (GRM/GGUM), CAT adaptatif et arbitrages conjoints.'],
        data: ['Observatoire Public des Données 13D | Polus', 'Statistiques publiques anonymes du modèle Polus à 13 axes : profil moyen, distribution idéologique et formats.'],
        privacy: ['Politique de Confidentialité et Cookies | Polus', 'Documentation confidentialité de Polus : calcul côté client, aucun suivi imposé et consentement explicite.'],
        terms: ['Conditions d’Utilisation et Licence GNU AGPLv3 | Polus', 'Conditions d’utilisation, licence GNU AGPLv3 Section 7, marque Polus et crédits scientifiques.']
      }
    });

    let nextTitle = baseTitle;
    let nextDesc = baseDesc;
    if (screen === 'variant') [nextTitle, nextDesc] = headByScreen.variant;
    else if (screen === 'predict') [nextTitle, nextDesc] = headByScreen.predict;
    else if (screen === 'quiz' || screen === 'tradeoff' || screen === 'priorities' || screen === 'archetype') [nextTitle, nextDesc] = headByScreen.quiz;
    else if (screen === 'results' && result) [nextTitle, nextDesc] = headByScreen.results;
    else if (screen === 'how') [nextTitle, nextDesc] = headByScreen.how;
    else if (screen === 'data') [nextTitle, nextDesc] = headByScreen.data;
    else if (screen === 'privacy') [nextTitle, nextDesc] = headByScreen.privacy;
    else if (screen === 'terms') [nextTitle, nextDesc] = headByScreen.terms;

    document.title = nextTitle;
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl && nextDesc) {
      descEl.setAttribute('content', nextDesc);
    }
  }, [screen, result, quiz?.questions.length]);

  // Cada tela é uma página própria: sem isso a tela nova abre na altura em que
  // o usuário estava rolando a anterior.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen]);

  function goHome() {
    setIsMenuOpen(false);
    const homeUrl = langPrefix(LANG) || '/';
    if (
      isPrivacyRoute(window.location.pathname) ||
      isTermsRoute(window.location.pathname) ||
      isHowItWorksRoute(window.location.pathname) ||
      isDataRoute(window.location.pathname)
    ) {
      window.history.pushState(null, '', homeUrl);
    }
    setScreen('home');
    window.dispatchEvent(new CustomEvent('12axes:route-changed'));
  }

  function navigateHowItWorks() {
    setIsMenuOpen(false);
    const url = getHowItWorksHref(LANG);
    if (window.location.pathname !== url) {
      window.history.pushState(null, '', url);
    }
    setScreen('how');
    window.dispatchEvent(new CustomEvent('12axes:route-changed'));
  }

  function navigateData() {
    setIsMenuOpen(false);
    const url = LANG === 'pt' ? '/dados' : `${langPrefix(LANG)}/data`;
    if (window.location.pathname !== url) {
      window.history.pushState(null, '', url);
    }
    setScreen('data');
    window.dispatchEvent(new CustomEvent('12axes:route-changed'));
  }

  function navigateLegal(kind: 'privacy' | 'terms') {
    setIsMenuOpen(false);
    const url = `${langPrefix(LANG)}/${kind}`;
    if (window.location.pathname !== url) {
      window.history.pushState(null, '', url);
    }
    setScreen(kind);
    window.dispatchEvent(new CustomEvent('12axes:route-changed'));
  }

  function resetSharedUrl() {
    const sharedPath = window.location.pathname.replace(/\.html$/, '').replace(/\/+$/, '') || '/';
    const prefix = langPrefix(LANG);
    if (
      sharedPath === '/results' ||
      sharedPath === `${prefix}/results` ||
      sharedPath === SHORT_RESULT_PATH ||
      sharedPath === `${prefix}${SHORT_RESULT_PATH}`
    ) {
      window.history.replaceState(null, '', prefix || '/');
    }
    setIsSharedView(false);
  }

  function openVariantChooser() {
    clearPendingAdvance();
    resetSharedUrl();
    setAnswers({});
    setResult(null);
    setError(null);
    setCurrentIndex(0);
    setTradeOffIndex(0);
    setTradeOffChoices({});
    setPriorities([]);
    setVetos([]);
    setArchetypeIndex(0);
    setArchetypeChoices({});
    setArchetypeDone(false);
    setScreen('variant');
    window.dispatchEvent(new CustomEvent('12axes:route-changed'));
  }

  function openPredictionStep(variant: QuizVariant) {
    clearPendingAdvance();
    resetSharedUrl();
    setSelectedVariant(variant);
    setSelfPrediction(loadSelfPrediction());
    setScreen('predict');
  }

  async function startQuiz(variant: QuizVariant = selectedVariant) {
    clearPendingAdvance();
    resetSharedUrl();
    clearProgress();
    quizElapsedMsRef.current = 0;
    quizActiveStartRef.current = null;
    setSavedProgress(null);
    setSwappedIds(new Set());
    setSelectedVariant(variant);
    setAnswers({});
    setResult(null);
    setError(null);
    setCurrentIndex(0);
    setTradeOffIndex(0);
    setTradeOffChoices({});
    setPriorities([]);
    setVetos([]);
    setArchetypeIndex(0);
    setArchetypeChoices({});
    setArchetypeDone(false);
    setIsLoading(true);

    try {
      const nextQuiz = await fetchQuiz(variant);
      poolRef.current = nextQuiz;
      setQuiz(buildQuizForVariant(nextQuiz, variant));
      setScreen('quiz');
      track('quiz_start', { variant });
      sendTelemetryEvent('quiz_start', { variant });
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      setError(msg && msg !== 'Failed to fetch' ? msg : t.errLoadQuiz);
    } finally {
      setIsLoading(false);
    }
  }

  // Põe na tela um quiz guardado: mesmas perguntas, respostas e posição.
  function applyProgress(restored: QuizPayload, saved: SavedProgress) {
    const lastQuestion = Math.max(0, restored.questions.length - 1);
    const archetypeCount = (restored.archetypeQuestions?.length ?? 0) + (chosenChristianity(saved.archetypeChoices) ? 2 : 1);
    const quota = getTradeOffQuotaForVariant(saved.variant);
    setSelectedVariant(saved.variant);
    setSwappedIds(new Set());
    setQuiz(restored);
    setAnswers(saved.answers);
    setArchetypeChoices(saved.archetypeChoices);
    setTradeOffChoices(saved.tradeOffChoices ?? {});
    setPriorities(saved.priorities ?? []);
    setVetos(saved.vetos ?? []);
    setArchetypeDone(false);
    setResult(null);
    setError(null);
    if (saved.stage === 'archetype') {
      setCurrentIndex(lastQuestion);
      setArchetypeIndex(Math.min(saved.index, archetypeCount - 1));
      setScreen('archetype');
    } else if (saved.stage === 'priorities') {
      setCurrentIndex(lastQuestion);
      setScreen('priorities');
    } else if (saved.stage === 'tradeoff') {
      setCurrentIndex(lastQuestion);
      setTradeOffIndex(Math.min(saved.index, Math.max(0, quota - 1)));
      setScreen('tradeoff');
    } else {
      setCurrentIndex(Math.min(saved.index, lastQuestion));
      setArchetypeIndex(0);
      setScreen('quiz');
    }
  }

  async function resumeProgress() {
    if (!savedProgress) {
      return;
    }
    clearPendingAdvance();
    setError(null);
    setIsLoading(true);
    try {
      const payload = await fetchQuiz(savedProgress.variant);
      const restored = restoreQuiz(payload, savedProgress);
      if (!restored) {
        // As perguntas mudaram depois de um deploy: não dá para continuar com segurança.
        clearProgress();
        setSavedProgress(null);
        setError(t.resumeUnavailable);
        return;
      }
      poolRef.current = payload;
      resetSharedUrl();
      applyProgress(restored, savedProgress);
      setSavedProgress(null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      setError(msg && msg !== 'Failed to fetch' ? msg : t.errLoadQuiz);
    } finally {
      setIsLoading(false);
    }
  }

  function discardProgress() {
    clearProgress();
    setSavedProgress(null);
  }

  function clearPendingAdvance() {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    isAdvancingRef.current = false;
    setIsAdvancing(false);
  }

  function goToPreviousQuestion() {
    clearPendingAdvance();
    setNavDirection('back');
    setCurrentIndex((index) => Math.max(0, index - 1));
  }

  function ensureNextAdaptiveQuestion(answerMap: Record<string, AnswerValue>, currentQuiz: QuizPayload): QuizPayload {
    if (currentQuiz.variant === 'extreme' || !poolRef.current) return currentQuiz;
    if (currentQuiz.questions.length >= currentQuiz.questionCount) return currentQuiz;

    const askedIds = new Set(currentQuiz.questions.map((q) => q.id));
    const answerList: SubmittedAnswer[] = Object.entries(answerMap).map(([questionId, answer]) => ({ questionId, answer }));
    const nextQ = selectNextAdaptiveQuestion({
      pool: poolRef.current.questions,
      askedIds,
      excludedIds: swappedIds,
      answers: answerList,
      axisIds: currentQuiz.axes.map((a) => a.id),
      variant: currentQuiz.variant
    });
    if (!nextQ) return currentQuiz;
    const nextQuiz = { ...currentQuiz, questions: [...currentQuiz.questions, nextQ] };
    setQuiz(nextQuiz);
    return nextQuiz;
  }

  function goToNextQuestion() {
    if (!currentQuestion || !answers[currentQuestion.id] || isAdvancingRef.current || !quiz) {
      return;
    }
    clearPendingAdvance();
    const updatedQuiz = currentIndex === quiz.questions.length - 1 ? ensureNextAdaptiveQuestion(answers, quiz) : quiz;
    if (currentIndex >= updatedQuiz.questionCount - 1 && updatedQuiz.questions.length >= updatedQuiz.questionCount) {
      handleQuizEnd(answers, updatedQuiz);
      return;
    }
    setNavDirection('forward');
    setCurrentIndex((index) => Math.min(updatedQuiz.questions.length - 1, index + 1));
  }

  // Troca a pergunta atual por outra do mesmo eixo e polo; a trocada sai do quiz e a resposta dela se perde.
  function swapQuestion() {
    if (!quiz || !currentQuestion || !poolRef.current || isSubmitting || isAdvancingRef.current) {
      return;
    }
    const replacement = pickReplacement(poolRef.current.questions, quiz.questions, swappedIds, currentQuestion);
    if (!replacement) {
      return;
    }
    clearPendingAdvance();
    const removedId = currentQuestion.id;
    setSwappedIds((ids) => new Set(ids).add(removedId));
    setAnswers((current) => {
      const { [removedId]: _removed, ...rest } = current;
      return rest;
    });
    setQuiz({ ...quiz, questions: quiz.questions.map((question, index) => (index === currentIndex ? replacement : question)) });
  }

  function selectAnswer(answer: AnswerValue) {
    if (!currentQuestion || !quiz || isSubmitting || isAdvancingRef.current) {
      return;
    }
    const questionIndex = currentIndex;
    const nextAnswers = { ...answers, [currentQuestion.id]: answer };
    setAnswers(nextAnswers);
    setError(null);

    const updatedQuiz =
      questionIndex === quiz.questions.length - 1 ? ensureNextAdaptiveQuestion(nextAnswers, quiz) : quiz;

    if (!autoAdvance) {
      return;
    }

    if (questionIndex >= updatedQuiz.questionCount - 1 && questionIndex === updatedQuiz.questions.length - 1) {
      handleQuizEnd(nextAnswers, updatedQuiz);
      return;
    }

    isAdvancingRef.current = true;
    setNavDirection('forward');
    setIsAdvancing(true);
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
    }
    advanceTimerRef.current = window.setTimeout(() => {
      if (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      setCurrentIndex((index) => (index === questionIndex ? questionIndex + 1 : index));
      isAdvancingRef.current = false;
      setIsAdvancing(false);
      advanceTimerRef.current = null;
    }, 200);
  }

  function handleQuizEnd(answerMap = answers, activeQuiz = quiz) {
    if (!activeQuiz || isSubmitting) {
      return;
    }
    const firstMissingIndex = activeQuiz.questions.findIndex((question) => !answerMap[question.id]);
    if (firstMissingIndex !== -1) {
      setCurrentIndex(firstMissingIndex);
      setError(t.errMissingAnswer);
      return;
    }
    clearPendingAdvance();
    setError(null);
    if (tradeOffSteps.length > 0) {
      setTradeOffIndex(0);
      setScreen('tradeoff');
      return;
    }
    setScreen('priorities');
  }

  function chooseTradeOff(optionId: 'A' | 'B' | 'C') {
    const dilemma = tradeOffSteps[tradeOffIndex];
    if (!dilemma || isAdvancingRef.current || isSubmitting) return;
    setTradeOffChoices((prev) => ({ ...prev, [dilemma.id]: optionId }));
    setNavDirection('forward');
    if (tradeOffIndex >= tradeOffSteps.length - 1) {
      setScreen('priorities');
      return;
    }
    isAdvancingRef.current = true;
    setIsAdvancing(true);
    advanceTimerRef.current = window.setTimeout(() => {
      setTradeOffIndex((i) => i + 1);
      isAdvancingRef.current = false;
      setIsAdvancing(false);
      advanceTimerRef.current = null;
    }, 170);
  }

  function goBackFromTradeOff() {
    clearPendingAdvance();
    if (tradeOffIndex > 0) {
      setTradeOffIndex((i) => i - 1);
      return;
    }
    if (quiz) {
      setScreen('quiz');
      setCurrentIndex(Math.max(0, quiz.questions.length - 1));
    }
  }

  function togglePriority(axisId: string) {
    setPriorities((prev) => {
      if (prev.includes(axisId)) return prev.filter((id) => id !== axisId);
      if (prev.length >= MAX_PRIORITIES) return prev;
      return [...prev, axisId];
    });
    setVetos((prev) => prev.filter((id) => id !== axisId));
  }

  function toggleVeto(axisId: string) {
    setVetos((prev) => {
      if (prev.includes(axisId)) return prev.filter((id) => id !== axisId);
      if (prev.length >= MAX_VETOS) return prev;
      return [...prev, axisId];
    });
    setPriorities((prev) => prev.filter((id) => id !== axisId));
  }

  function proceedFromPriorities(skip = false) {
    if (skip) {
      setPriorities([]);
      setVetos([]);
    }
    if (!archetypeDone) {
      setArchetypeIndex(0);
      setScreen('archetype');
      return;
    }
    void submitQuiz(answers, archetypeChoices, skip ? [] : priorities, skip ? [] : vetos);
  }

  function goBackFromPriorities() {
    if (tradeOffSteps.length > 0) {
      setTradeOffIndex(tradeOffSteps.length - 1);
      setScreen('tradeoff');
    } else if (quiz) {
      setScreen('quiz');
      setCurrentIndex(Math.max(0, quiz.questions.length - 1));
    }
  }

  // Escolher uma alternativa já avança; depois da última, calcula o resultado.
  function chooseArchetype(optionId: string) {
    const question = archetypeSteps[archetypeIndex];
    if (!quiz || !question || isSubmitting || isAdvancingRef.current) {
      return;
    }
    const nextChoices = { ...archetypeChoices, [question.id]: optionId };
    setArchetypeChoices(nextChoices);
    advanceArchetype(nextChoices, true);
  }

  function skipArchetype() {
    const question = archetypeSteps[archetypeIndex];
    if (!question || isSubmitting || isAdvancingRef.current) {
      return;
    }
    const nextChoices = { ...archetypeChoices };
    delete nextChoices[question.id];
    setArchetypeChoices(nextChoices);
    advanceArchetype(nextChoices, false);
  }

  function advanceArchetype(choices: Record<string, string>, withPause: boolean) {
    // A vertente cristã só entra na lista depois de escolher cristianismo, então conta com as novas escolhas.
    if (archetypeIndex >= buildArchetypeSteps(quiz?.archetypeQuestions, choices).length - 1) {
      setArchetypeDone(true);
      void submitQuiz(answers, choices);
      return;
    }
    setNavDirection('forward');
    if (!withPause) {
      setArchetypeIndex((index) => index + 1);
      return;
    }
    isAdvancingRef.current = true;
    setIsAdvancing(true);
    advanceTimerRef.current = window.setTimeout(() => {
      if (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      setArchetypeIndex((index) => index + 1);
      isAdvancingRef.current = false;
      setIsAdvancing(false);
      advanceTimerRef.current = null;
    }, 200);
  }

  function goBackFromArchetype() {
    clearPendingAdvance();
    setNavDirection('back');
    if (archetypeIndex > 0) {
      setArchetypeIndex((index) => index - 1);
      return;
    }
    setScreen('priorities');
  }

  // Mostra um resultado recém-calculado (fim do quiz ou edição das respostas) e guarda, só neste navegador,
  // o link, o nome e as respostas, para a home avisar que o teste foi feito e a edição reabrir tudo preenchido.
  function showFinishedResult(nextResult: QuizResult, chosenReligion: Religion | null, saved: SavedAnswers) {
    setResult(nextResult);
    // Sem quiz em memória (página recarregada ou aberta pelo link), a tela de resultados só existe como visão
    // compartilhada: desligar isso aqui a faria sumir.
    setIsSharedView(quiz === null);
    setReligion(chosenReligion);
    // URL compartilhável: quem abrir este link vê o mesmo resultado.
    const resultUrl = sharedResultUrl(nextResult, chosenReligion);
    window.history.replaceState(null, '', resultUrl);
    saveLastResult({ url: resultUrl, name: nextResult.topMatch.name, answers: saved });
    saveAnswersForVector(nextResult.axes, saved, chosenReligion);
    setLastResult(loadLastResult());
  }

  // Permite revisar e editar respostas tanto do resultado mais recente quanto de resultados anteriores salvos no navegador.
  const editableAnswers = result
    ? lastResult?.answers && sharedResultUrl(result, religion).replace(/&lang=\w+$/, '') === lastResult.url.replace(/&lang=\w+$/, '')
      ? lastResult.answers
      : loadAnswersForVector(result.axes, religion)
    : null;

  async function openEditAnswers() {
    if (!editableAnswers) {
      return;
    }
    setEditOpen(true);
    setEditError(null);
    setEditLoadError(false);
    if (editQuiz) {
      return;
    }
    try {
      const payload = poolRef.current ?? (await fetchQuiz(editableAnswers.variant));
      poolRef.current = payload;
      const restored = restoreQuiz(payload, editableAnswers);
      if (!restored) {
        // As perguntas mudaram depois de um deploy: as respostas guardadas não servem mais.
        setEditLoadError(true);
        return;
      }
      setEditQuiz(restored);
    } catch {
      setEditLoadError(true);
    }
  }

  function closeEditAnswers() {
    setEditOpen(false);
    setEditQuiz(null);
    setEditLoadError(false);
    setEditError(null);
  }

  async function saveEditedAnswers(edited: AnswerSet) {
    if (!editQuiz || !editableAnswers || isSavingEdit) {
      return;
    }
    setIsSavingEdit(true);
    setEditError(null);
    try {
      const payload = editQuiz.questions.map((question) => ({
        questionId: question.id,
        answer: edited.answers[question.id] as AnswerValue
      }));
      const { [RELIGION_STEP_ID]: _religion, [DENOMINATION_STEP_ID]: _denomination, ...archetypeOnly } = edited.archetypeChoices;
      const chosenReligion = resolveReligion(edited.archetypeChoices);
      const nextResult = await submitResults(editableAnswers.variant, payload, archetypeOnly, chosenReligion, {
        priorities: editableAnswers.priorities,
        vetos: editableAnswers.vetos,
        tradeOffs: Object.entries(editableAnswers.tradeOffChoices ?? {}).map(([dilemmaId, optionId]) => ({
          dilemmaId,
          optionId
        }))
      });
      showFinishedResult(nextResult, chosenReligion, {
        variant: editableAnswers.variant,
        questionIds: editableAnswers.questionIds,
        answers: edited.answers,
        archetypeChoices: edited.archetypeChoices,
        tradeOffChoices: editableAnswers.tradeOffChoices,
        priorities: editableAnswers.priorities,
        vetos: editableAnswers.vetos
      });
      closeEditAnswers();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setEditError(err instanceof Error ? err.message : t.errCalc);
    } finally {
      setIsSavingEdit(false);
    }
  }

  async function submitQuiz(
    answerMap = answers,
    archetype = archetypeChoices,
    usedPriorities = priorities,
    usedVetos = vetos
  ) {
    if (!quiz || isSubmitting) {
      return;
    }
    const firstMissingIndex = quiz.questions.findIndex((question) => !answerMap[question.id]);
    if (firstMissingIndex !== -1) {
      setCurrentIndex(firstMissingIndex);
      setError(t.errMissingAnswer);
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      const payload = quiz.questions.map((question) => ({
        questionId: question.id,
        answer: answerMap[question.id] as AnswerValue
      }));
      const tradeOffsPayload: SubmittedTradeOff[] = tradeOffSteps
        .filter((d) => tradeOffChoices[d.id])
        .map((d) => ({ dilemmaId: d.id, optionId: tradeOffChoices[d.id] }));
      const { [RELIGION_STEP_ID]: _religion, [DENOMINATION_STEP_ID]: _denomination, ...archetypeOnly } = archetype;
      const chosenReligion = resolveReligion(archetype);
      const nextResult = await submitResults(
        quiz.variant ?? selectedVariant,
        payload,
        archetypeOnly,
        chosenReligion,
        {
          tradeOffs: tradeOffsPayload,
          priorities: usedPriorities,
          vetos: usedVetos
        }
      );
      clearProgress();
      flushActiveQuizMs();
      const durationSeconds = Math.max(1, Math.round(quizElapsedMsRef.current / 1000));
      const activeVariant = quiz.variant ?? selectedVariant;
      const { evaluateSelfPrediction } = await import('./utils/selfPrediction');
      const predictionEval = evaluateSelfPrediction(selfPrediction, nextResult, homeAxes, LANG);
      showFinishedResult(nextResult, chosenReligion, {
        variant: activeVariant,
        questionIds: quiz.questions.map((question) => question.id),
        answers: answerMap,
        archetypeChoices: archetype,
        tradeOffChoices,
        priorities: usedPriorities,
        vetos: usedVetos
      });
      setScreen('results');
      track('quiz_complete', { variant: activeVariant, durationSeconds });
      sendTelemetryEvent('quiz_complete', {
        variant: activeVariant,
        durationSeconds,
        result: nextResult,
        selfPredictionEvaluation: predictionEval
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : t.errCalc);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function downloadResultsPng() {
    if (!result || isSharing) {
      return;
    }
    setIsSharing(true);
    setError(null);
    try {
      // O módulo do cartão (e o html-to-image) só carrega neste clique.
      const { createSharePng, exportQuizFor } = await import('./utils/shareImage');
      const dataUrl = await createSharePng(result, exportQuizFor(quiz, homeAxes, selectedVariant), religion);

      downloadDataUrl(
        dataUrl,
        `${t.shareFilePrefix}-${new Date().toISOString().slice(0, 10)}.png`
      );
      // Libera o botão antes da folha de compartilhamento: se ela ficar aberta ou
      // nunca resolver, o botão não pode ficar preso em "gerando".
      setIsSharing(false);
      await tryNativeShare(dataUrl, result);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.errImage);
    } finally {
      setIsSharing(false);
    }
  }

  // Atalhos de teclado [1]-[6] nas perguntas Likert e [1]-[3] nos dilemas de troca.
  useEffect(() => {
    if ((screen !== 'quiz' && screen !== 'tradeoff') || editOpen || isAdvancing || isSubmitting) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const tag = (event.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (document.querySelector('[role="dialog"]')) return;

      if (screen === 'quiz' && quiz && currentQuestion) {
        const keyMap: Record<string, AnswerValue> = {
          '1': 'STRONGLY_AGREE',
          '2': 'AGREE',
          '3': 'NEUTRAL',
          '4': 'DISAGREE',
          '5': 'STRONGLY_DISAGREE',
          '6': 'NO_OPINION'
        };
        const chosen = keyMap[event.key];
        if (chosen) {
          event.preventDefault();
          selectAnswer(chosen);
        }
      } else if (screen === 'tradeoff' && tradeOffSteps[tradeOffIndex]) {
        const tradeMap: Record<string, 'A' | 'B' | 'C'> = { '1': 'A', '2': 'B', '3': 'C' };
        const chosen = tradeMap[event.key];
        if (chosen) {
          event.preventDefault();
          chooseTradeOff(chosen);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (isLoading) {
    return (
      <main className="app-shell center-shell">
        <LoadingPanel message={t.loadingAnalysis} />
      </main>
    );
  }

  if (error && !quiz && !result && (FULL_MODE || SHARED_RESULT_VALUES !== null)) {
    return (
      <main className="app-shell center-shell">
        <div className="error-panel">
          <h1>Polus</h1>
          <p>{error}</p>
          <button className="secondary-button" type="button" onClick={() => window.location.reload()}>
            {t.tryAgain}
          </button>
        </div>
      </main>
    );
  }

  if (!quiz && screen === 'quiz') {
    return null;
  }
  if (!quiz && !result && screen === 'results') {
    return null;
  }

  return (
    <div
      className="app-shell"
      data-screen={screen === 'archetype' || screen === 'tradeoff' || screen === 'priorities' ? 'quiz' : screen}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
        const anchor = (event.target as HTMLElement | null)?.closest('a');
        if (!anchor) return;
        const href = anchor.getAttribute('href') ?? '';
        if (href && isHowItWorksRoute(href)) {
          event.preventDefault();
          navigateHowItWorks();
        } else if (href && isDataRoute(href)) {
          event.preventDefault();
          navigateData();
        }
      }}
    >
      <a className="skip-link" href="#conteudo-principal">
        {t.skipToContent}
      </a>
      <header className={screen === 'quiz' || screen === 'tradeoff' || screen === 'priorities' || screen === 'archetype' ? 'ed e-nav e-nav--quiz' : 'ed e-nav'}>
        <div className={screen === 'home' ? 'e-wrap e-nav-home' : 'e-wrap'}>
          {screen === 'home' ? (
            <>
              <div className="e-nav-brand">
                <Logo onClick={goHome} />
              </div>
              <div className="e-nav-bar">
                <NavLinks open={isMenuOpen} onClose={() => setIsMenuOpen(false)}>
                  <a href="#como-funciona">{t.navHow}</a>
                  <a href="#guia-eixos">{pickLocale({ pt: 'Eixos', en: 'Axes', es: 'Ejes', de: 'Achsen', it: 'Assi', ru: 'Оси', fr: 'Axes' })}</a>
                  <a href={`${langPrefix(LANG)}/compare`}>{t.navCompare}</a>
                  <AtlasDropdown showCompare={false} />
                </NavLinks>
                <div className="e-nav-right">
                  <LangToggle />
                  <button className="e-btn e-btn-nav-cta e-btn-sm" type="button" onClick={openVariantChooser}>
                    {t.navStart} <ArrowIcon />
                  </button>
                </div>
                <MenuButton open={isMenuOpen} onToggle={() => setIsMenuOpen((open) => !open)} />
              </div>
            </>
          ) : (
            <Logo onClick={goHome} />
          )}
          {(screen === 'variant' || screen === 'predict') && (
            <div className="e-nav-actions">
              <button
                className="e-back"
                type="button"
                onClick={screen === 'predict' ? openVariantChooser : goHome}
              >
                <ArrowIcon />
                <span>
                  {screen === 'predict'
                    ? pickLocale({
                        pt: 'Trocar formato',
                        en: 'Change format',
                        es: 'Cambiar formato',
                        de: 'Format ändern',
                        it: 'Cambia formato',
                        ru: 'Сменить формат',
                        fr: 'Changer de format'
                      })
                    : t.backToStart}
                </span>
              </button>
              <LangToggle />
            </div>
          )}
          {(screen === 'privacy' || screen === 'terms' || screen === 'how' || screen === 'data') && (
            <>
              <NavLinks open={isMenuOpen} onClose={() => setIsMenuOpen(false)}>
                <a href={getHowItWorksHref(LANG)} aria-current={screen === 'how' ? 'page' : undefined}>{t.navHow}</a>
                <a href={`${langPrefix(LANG)}/#guia-eixos`}>{pickLocale({ pt: 'Eixos', en: 'Axes', es: 'Ejes', de: 'Achsen', it: 'Assi', ru: 'Оси', fr: 'Axes' })}</a>
                <a href={`${langPrefix(LANG)}/compare`}>{t.navCompare}</a>
                <AtlasDropdown showCompare={false} />
              </NavLinks>
              <div className="e-nav-actions">
                <LangToggle />
                <button className="e-btn e-btn-nav-cta e-btn-sm" type="button" onClick={openVariantChooser}>
                  {t.navStart} <ArrowIcon />
                </button>
                <MenuButton open={isMenuOpen} onToggle={() => setIsMenuOpen((open) => !open)} />
              </div>
            </>
          )}
          {(screen === 'quiz' || screen === 'tradeoff' || screen === 'priorities' || screen === 'archetype') && (
            <div className="e-nav-actions e-nav-actions--quiz">
              <LangToggle />
              <button
                className="e-btn e-btn-nav-primary e-btn-sm e-nav-restart"
                type="button"
                aria-label={t.restartQuiz}
                onClick={() => void startQuiz(selectedVariant)}
              >
                <span className="e-nav-label-full">{t.restartQuiz}</span>
                <span className="e-nav-label-short">
                  {pickLocale({ pt: 'Reiniciar', en: 'Restart', es: 'Reiniciar', de: 'Neu', it: 'Ricomincia', ru: 'Сначала', fr: 'Recommencer' })}
                </span>
                <ArrowIcon />
              </button>
            </div>
          )}
          {screen === 'results' && (
            <>
              <NavLinks open={isMenuOpen} onClose={() => setIsMenuOpen(false)}>
                <a href={getHowItWorksHref(LANG)}>{t.navHow}</a>
                <a href={`${langPrefix(LANG)}/#guia-eixos`}>{pickLocale({ pt: 'Eixos', en: 'Axes', es: 'Ejes', de: 'Achsen', it: 'Assi', ru: 'Оси', fr: 'Axes' })}</a>
                <a href={`${langPrefix(LANG)}/compare`}>{t.navCompare}</a>
                <AtlasDropdown showCompare={false} />
              </NavLinks>
              <div className="e-nav-actions">
                <LangToggle />
                <button className="e-btn e-btn-nav-cta e-btn-sm" type="button" onClick={() => void startQuiz(selectedVariant)}>
                  {t.redoQuiz} <ArrowIcon />
                </button>
                <MenuButton open={isMenuOpen} onToggle={() => setIsMenuOpen((open) => !open)} />
              </div>
            </>
          )}
        </div>
      </header>
      <span id="conteudo-principal" className="skip-target" tabIndex={-1} />

      {screen === 'home' && (savedProgress || lastResult || error) && (
        <div className="ed e-resume" role="status" aria-live="polite">
          <div className="e-wrap">
            <div className="e-resume-card e-dark">
              {savedProgress && (
                <>
                  <div className="e-resume-body">
                    <p className="e-eyebrow">{t.resumeEyebrow}</p>
                    <h3>{t.resumeTitle}</h3>
                    <p className="e-resume-text">
                      {t.resumeBody(savedAnsweredCount(savedProgress), savedProgress.questionIds.length)}
                    </p>
                    <div className="e-resume-bar" aria-hidden="true">
                      <span
                        style={{
                          width: `${Math.max(2, Math.round((savedAnsweredCount(savedProgress) / savedProgress.questionIds.length) * 100))}%`
                        }}
                      />
                    </div>
                  </div>
                  <div className="e-resume-actions">
                    <button className="e-btn e-btn-light" type="button" onClick={() => void resumeProgress()}>
                      {t.resumeContinue} <ArrowIcon />
                    </button>
                    <button className="e-btn e-btn-ghost" type="button" onClick={discardProgress}>
                      {t.resumeDiscard}
                    </button>
                  </div>
                </>
              )}
              {!savedProgress && lastResult && (
                <>
                  <div className="e-resume-body">
                    <p className="e-eyebrow">{t.doneEyebrow}</p>
                    <h3>{t.doneTitle}</h3>
                    <p className="e-resume-text">{t.doneBody(lastResult.name)}</p>
                    <div className="e-resume-bar" aria-hidden="true">
                      <span style={{ width: '100%' }} />
                    </div>
                  </div>
                  <div className="e-resume-actions">
                    <a className="e-btn e-btn-light" href={lastResult.url}>
                      {t.doneView} <ArrowIcon />
                    </a>
                    <button className="e-btn e-btn-ghost" type="button" onClick={openVariantChooser}>
                      {t.doneRetake}
                    </button>
                  </div>
                </>
              )}
              {error && <p className="e-resume-error" role="alert">{error}</p>}
            </div>
          </div>
        </div>
      )}

      {screen === 'home' && (
        <HomeScreen
          example={currentExample}
          examples={allExamples}
          axes={homeAxes}
          showBelowFold={isHomeSeoReady}
          onOpenChooser={openVariantChooser}
          onStart={(variant) => openPredictionStep(variant)}
        />
      )}

      {screen === 'variant' && (
        <Suspense fallback={<QuizSkeleton message={t.loadingQuiz} />}>
          <VariantScreen
            error={error}
            userCountry={userCountry}
            countryAutoDetected={countryAutoDetected}
            onUserCountryChange={handleUserCountryChange}
            onBackHome={goHome}
            onStart={(variant) => openPredictionStep(variant)}
          />
        </Suspense>
      )}

      {screen === 'predict' && (
        <Suspense fallback={<QuizSkeleton message={t.loadingQuiz} />}>
          <PreQuizPredictionStep
            variant={selectedVariant}
            initialPrediction={selfPrediction}
            userCountry={userCountry}
            onUserCountryChange={handleUserCountryChange}
            onBackHome={goHome}
            onBackVariants={openVariantChooser}
            onContinue={(nextPrediction) => {
              if (nextPrediction) {
                saveSelfPrediction(nextPrediction);
                setSelfPrediction(nextPrediction);
              } else {
                clearSelfPrediction();
                setSelfPrediction(null);
              }
              void startQuiz(selectedVariant);
            }}
          />
        </Suspense>
      )}

      {screen === 'how' && (
        <Suspense fallback={<QuizSkeleton message={t.loadingQuiz} />}>
          <HowItWorksPage
            axes={homeAxes}
            onStartQuiz={openVariantChooser}
            onBackHome={goHome}
          />
        </Suspense>
      )}

      {screen === 'data' && (
        <Suspense
          fallback={(
            <main className="ed e-obs-dash" id="conteudo-principal">
              <div className="e-wrap">
                <QuizSkeleton
                  message={pickLocale({
                    pt: 'Carregando observatório de dados...',
                    en: 'Loading data observatory...',
                    es: 'Cargando observatorio de datos...',
                    de: 'Datenobservatorium wird geladen...',
                    it: 'Caricamento osservatorio dati...',
                    ru: 'Загрузка обсерватории данных...',
                    fr: 'Chargement de l’observatoire de données...'
                  })}
                />
              </div>
            </main>
          )}
        >
          <TelemetryDashboardPage
            axes={homeAxes}
            onBackHome={goHome}
            onNavigateLegal={navigateLegal}
            onStartQuiz={openVariantChooser}
          />
        </Suspense>
      )}

      {(screen === 'privacy' || screen === 'terms') && (
        <Suspense fallback={<QuizSkeleton message={t.loadingQuiz} />}>
          <LegalPage
            kind={screen}
            onBackHome={goHome}
            onSwitchKind={(next) => navigateLegal(next)}
          />
        </Suspense>
      )}

      {(screen === 'quiz' || screen === 'tradeoff' || screen === 'priorities' || screen === 'archetype') && (
        <div className="quiz-reactive-bg" aria-hidden="true">
          <InteractiveLines />
        </div>
      )}

      {/* Quiz e perguntas de arquétipo dividem o mesmo layout: o cabeçalho e a
          barra não remontam na passagem, só o card troca (sem a animação de
          entrada da tela). */}
      {quiz &&
        ((screen === 'quiz' && currentQuestion) ||
          (screen === 'tradeoff' && tradeOffSteps[tradeOffIndex]) ||
          screen === 'priorities' ||
          (screen === 'archetype' && archetypeSteps[archetypeIndex])) && (
        <Suspense
          fallback={(
            <section className="quiz-layout">
              <QuizSkeleton message={t.loadingQuiz} />
            </section>
          )}
        >
        <section className="quiz-layout">
          <ProgressHeader
            current={
              screen === 'quiz'
                ? Math.min(currentIndex + 1, quiz.questionCount)
                : quiz.questionCount
            }
            total={quiz.questionCount}
            questionsPerAxis={quiz.questionsPerAxis}
            axisCount={quiz.axes.length}
            extraCount={tradeOffSteps.length + 1 + archetypeSteps.length}
            extraCurrent={
              screen === 'tradeoff'
                ? tradeOffIndex + 1
                : screen === 'priorities'
                  ? tradeOffSteps.length + 1
                  : screen === 'archetype'
                    ? tradeOffSteps.length + 1 + archetypeIndex + 1
                    : undefined
            }
          />

          {screen === 'quiz' && currentQuestion ? (
            <>
              <div
                className="question-stage"
                data-direction={navDirection}
                data-leaving={isAdvancing ? 'true' : undefined}
              >
              <QuestionCard
                key={currentQuestion.id}
                question={currentQuestion}
                axisLabel={quiz.axes.find((axis) => axis.id === currentQuestion.axisId)?.label}
                axis={quiz.axes.find((axis) => axis.id === currentQuestion.axisId)}
                number={currentIndex + 1}
                options={quiz.answerOptions}
                selected={answers[currentQuestion.id]}
                disabled={isAdvancing || isSubmitting}
                onSelect={selectAnswer}
                userCountry={userCountry}
                onUserCountryChange={handleUserCountryChange}
              />
              </div>

              <nav className="quiz-actions" aria-label={t.quizNavAria}>
                <button
                  className="secondary-button"
                  type="button"
                  onClick={goToPreviousQuestion}
                  disabled={currentIndex === 0 || isAdvancing}
                >
                  <svg className="btn-arrow" viewBox="0 0 24 24" aria-hidden="true" style={{ transform: 'rotate(180deg)' }}>
                    <path d="M5 12h14" />
                    <path d="m13 6 6 6-6 6" />
                  </svg>
                  {t.back}
                </button>
                <button
                  className="auto-advance-toggle"
                  type="button"
                  role="switch"
                  aria-checked={autoAdvance}
                  onClick={() => setAutoAdvance((value) => !value)}
                >
                  <span className="auto-advance-switch" aria-hidden="true" />
                  {t.autoAdvance}
                </button>
                {canSwapQuestions && (
                  <button
                    className="secondary-button swap-button"
                    type="button"
                    onClick={swapQuestion}
                    disabled={swapsLeft === 0 || isAdvancing || isSubmitting}
                    aria-label={t.swapQuestionAria}
                    title={t.swapQuestionAria}
                  >
                    <svg className="swap-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                      <path
                        fill="currentColor"
                        d="M14.293 2.293a1 1 0 0 1 1.414 0l4 4a1 1 0 0 1 0 1.414l-4 4a1 1 0 0 1-1.414-1.414L16.586 8H5a1 1 0 0 1 0-2h11.586l-2.293-2.293a1 1 0 0 1 0-1.414m-4.586 10a1 1 0 0 1 0 1.414L7.414 16H19a1 1 0 1 1 0 2H7.414l2.293 2.293a1 1 0 0 1-1.414 1.414l-4-4a1 1 0 0 1 0-1.414l4-4a1 1 0 0 1 1.414 0"
                      />
                    </svg>
                    {t.swapQuestion}
                  </button>
                )}
                {currentIndex < quiz.questionCount - 1 ? (
                  <button
                    className="primary-button"
                    type="button"
                    onClick={goToNextQuestion}
                    disabled={!answers[currentQuestion.id] || isAdvancing}
                  >
                    {t.next}
                    <svg className="btn-arrow" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M5 12h14" />
                      <path d="m13 6 6 6-6 6" />
                    </svg>
                  </button>
                ) : (
                  <button className="primary-button" type="button" onClick={() => handleQuizEnd()} disabled={!canFinish || isSubmitting}>
                    {t.next}
                    <svg className="btn-arrow" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M5 12h14" />
                      <path d="m13 6 6 6-6 6" />
                    </svg>
                  </button>
                )}
              </nav>
            </>
          ) : screen === 'tradeoff' && tradeOffSteps[tradeOffIndex] ? (
            <TradeOffStep
              key={tradeOffSteps[tradeOffIndex].id}
              dilemma={tradeOffSteps[tradeOffIndex]}
              index={tradeOffIndex}
              total={tradeOffSteps.length}
              selected={tradeOffChoices[tradeOffSteps[tradeOffIndex].id]}
              disabled={isAdvancing || isSubmitting}
              onSelect={chooseTradeOff}
              onBack={goBackFromTradeOff}
            />
          ) : screen === 'priorities' ? (
            <PriorityVetoStep
              axes={quiz.axes}
              priorities={priorities}
              vetos={vetos}
              disabled={isSubmitting || isAdvancing}
              onTogglePriority={togglePriority}
              onToggleVeto={toggleVeto}
              onContinue={() => proceedFromPriorities(false)}
              onSkip={() => proceedFromPriorities(true)}
              onBack={goBackFromPriorities}
            />
          ) : archetypeSteps[archetypeIndex] ? (
            <>
              <div className="question-stage" data-direction={navDirection} data-leaving={isAdvancing ? 'true' : undefined}>
                {/* Depois da última escolha o resultado está sendo calculado: troca o cartão
                    congelado por um carregamento explícito. */}
                {isSubmitting ? <QuizSkeleton message={t.loadingAnalysis} /> : <ArchetypeCard
                  key={archetypeSteps[archetypeIndex].id}
                  question={archetypeSteps[archetypeIndex]}
                  index={archetypeIndex}
                  selected={archetypeChoices[archetypeSteps[archetypeIndex].id]}
                  disabled={isAdvancing || isSubmitting}
                  onSelect={chooseArchetype}
                />}
              </div>
              <nav className="quiz-actions" aria-label={t.quizNavAria}>
                <button className="secondary-button" type="button" onClick={goBackFromArchetype} disabled={isAdvancing || isSubmitting}>
                  <svg className="btn-arrow" viewBox="0 0 24 24" aria-hidden="true" style={{ transform: 'rotate(180deg)' }}>
                    <path d="M5 12h14" />
                    <path d="m13 6 6 6-6 6" />
                  </svg>
                  {t.back}
                </button>
                <button className="secondary-button archetype-skip" type="button" onClick={skipArchetype} disabled={isAdvancing || isSubmitting}>
                  {isSubmitting ? t.calculating : t.archetypeSkip}
                  <svg className="btn-arrow" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M5 12h14" />
                    <path d="m13 6 6 6-6 6" />
                  </svg>
                </button>
              </nav>
            </>
          ) : null}
          {error && <p className="inline-error" role="alert">{error}</p>}
        </section>
        </Suspense>
      )}

      {screen === 'results' && result && (quiz || isSharedView) && (
        <Suspense fallback={<QuizSkeleton message={t.loadingAnalysis} />}>
          <ResultsScreen
            result={result}
            quiz={quiz}
            axes={homeAxes}
            axisResults={resultByAxis}
            isSharing={isSharing}
            error={error}
            onShare={() => void downloadResultsPng()}
            religion={religion}
            onEditAnswers={editableAnswers ? () => void openEditAnswers() : undefined}
            premiumAnswers={editableAnswers}
            selfPrediction={selfPrediction}
            onUpdateSelfPrediction={(next) => {
              if (next) {
                saveSelfPrediction(next);
                setSelfPrediction(next);
              } else {
                clearSelfPrediction();
                setSelfPrediction(null);
              }
            }}
          />
        </Suspense>
      )}

      {editOpen && screen === 'results' && (
        <Suspense fallback={null}>
          {editQuiz && editableAnswers ? (
            <EditAnswersSheet
              quiz={editQuiz}
              axes={homeAxes}
              axisResults={resultByAxis}
              religion={religion}
              initial={{ answers: editableAnswers.answers, archetypeChoices: editableAnswers.archetypeChoices }}
              buildSteps={(choices) => buildArchetypeSteps(editQuiz.archetypeQuestions, choices)}
              normalizeChoices={(choices) => {
                if (chosenChristianity(choices)) return choices;
                const { [DENOMINATION_STEP_ID]: _denomination, ...rest } = choices;
                return rest;
              }}
              isSaving={isSavingEdit}
              error={editError}
              onSave={(edited) => void saveEditedAnswers(edited)}
              onClose={closeEditAnswers}
            />
          ) : (
            <InfoSheet titleId="e-edit-title" className="e-edit-sheet" onClose={closeEditAnswers}>
              <h3 id="e-edit-title">{t.editAnswersTitle}</h3>
              <p className="e-edit-lead" role="status">
                {editLoadError ? t.editAnswersUnavailable : t.editAnswersLoading}
              </p>
            </InfoSheet>
          )}
        </Suspense>
      )}

      {(screen === 'home' || screen === 'variant' || screen === 'predict' || screen === 'results' || screen === 'privacy' || screen === 'terms' || screen === 'data') && (
        <SiteFooter onNavigateLegal={navigateLegal} />
      )}
    </div>
  );
}

export default function App() {
  if (COMPARE_PEOPLE_MODE) {
    return (
      <Suspense fallback={null}>
        <ComparePeoplePage />
      </Suspense>
    );
  }
  if (COMPARE_MODE) {
    return (
      <Suspense fallback={null}>
        <ComparePage />
      </Suspense>
    );
  }
  return <MainApp />;
}

// Abre a folha de compartilhamento nativa (iPhone/Android) com a imagem do
// resultado e um texto pronto. Em navegadores sem Web Share API (ou se o
// usuário cancelar), fica só o download que já aconteceu antes.
async function tryNativeShare(dataUrl: string, result: QuizResult) {
  if (typeof navigator.share !== 'function') {
    return;
  }
  try {
    const message = t.shareMessage(
      result.topMatch.name,
      Math.round(result.topMatch.compatibility),
      result.topCountryMatch.name,
      Math.round(result.topCountryMatch.compatibility),
      result.topPersonalityMatch.name,
      Math.round(result.topPersonalityMatch.compatibility)
    );

    const blob = await (await fetch(dataUrl)).blob();
    const file = new File([blob], `${t.shareFilePrefix}.png`, { type: 'image/png' });
    const textShare: ShareData = { title: t.shareTitle, text: message };
    const fileShare: ShareData = { ...textShare, files: [file] };

    if (navigator.canShare?.({ files: [file] }) === false) {
      await navigator.share(textShare);
      return;
    }

    try {
      await navigator.share(fileShare);
    } catch (err) {
      if (isShareAbort(err)) {
        return;
      }
      await navigator.share(textShare);
    }
  } catch {
    // Cancelado pelo usuário ou sem permissão — o download já garantiu a imagem.
  }
}

function isShareAbort(err: unknown): boolean {
  return err instanceof DOMException && err.name === 'AbortError';
}

function downloadDataUrl(dataUrl: string, fileName: string) {
  const anchor = document.createElement('a');
  anchor.href = dataUrl;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
}
