import { useCallback, useEffect, useMemo, useState, type CSSProperties } from 'react';
import { HOME_AXES } from '../../data/homeAxes';
import { INTL_LOCALE, LANG, langPrefix, t, type Lang } from '../../i18n';
import { pickLocale, resolveLang7 } from '../../i18n/pickLocale';
import { localFetchCompareCatalog } from '../../services/localEngine';
import type { Axis, CompareItem, QuizVariant } from '../../types/quiz';
import { AXIS_PILLARS, AXIS_SHORT_CODE, getPillarText } from '../../utils/axisPillars';
import { resolveIdeologyColor } from '../../utils/ideologyColors';
import { Radar13D } from './Radar13D';
import { ArrowIcon, CsvIcon, DownloadIcon, RefreshIcon } from './primitives';
import { VenomButton } from './VenomButton';
import { BREADCRUMB_HOME } from './SiteNav';

export type TelemetryStorageSource = 'redis' | 'local-ndjson' | 'empty';

export interface TelemetryStats {
  updatedAt: string;
  kAnonymityThreshold: number;
  lowSampleNotice: boolean;
  totalEvents: number;
  consents: number;
  sessions: number;
  quizStarts: number;
  quizCompletes: number;
  completionRatePct: number;
  medianDurationSeconds: number;
  meanDurationSeconds: number;
  variants: Array<{ variant: 'short' | 'extended' | 'extreme'; count: number; pct: number }>;
  axesMean: Array<{ axisId: string; count: number; meanLeftPercent: number; stdDev: number }>;
  topIdeologies: Array<{ id: string; count: number; pct: number }>;
  spectra: Array<{ category: string; count: number; pct: number }>;
  topCountries: Array<{ id: string; count: number; pct: number }>;
  topPersonalities: Array<{ id: string; count: number; pct: number }>;
  selfPrediction: { count: number; avgCompatibility: number; exactMatchPct: number };
  devices: {
    type: Array<{ label: string; count: number; pct: number }>;
    os: Array<{ label: string; count: number; pct: number }>;
    browser: Array<{ label: string; count: number; pct: number }>;
  };
  regions: {
    countries: Array<{ label: string; count: number; pct: number }>;
    languages: Array<{ label: string; count: number; pct: number }>;
  };
  dailySeries: Array<{ date: string; starts: number; completes: number }>;
}

interface TelemetryStatsResponse {
  source: TelemetryStorageSource;
  stats: TelemetryStats;
}

type DaysFilter = '7' | '30' | '90' | 'all';
type VariantFilter = 'all' | QuizVariant;
type DeviceTab = 'type' | 'os' | 'browser';
type RegionTab = 'countries' | 'languages';

interface TelemetryDashboardPageProps {
  axes: Axis[];
  onBackHome: () => void;
  onNavigateLegal: (kind: 'privacy' | 'terms') => void;
  onStartQuiz: () => void;
}

const API_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');

const PERIOD_OPTIONS: Array<{ value: DaysFilter; labels: Record<Lang, string> }> = [
  { value: '7', labels: { pt: '7 dias', en: '7 days', es: '7 días', de: '7 Tage', it: '7 giorni', ru: '7 дней', fr: '7 jours' } },
  { value: '30', labels: { pt: '30 dias', en: '30 days', es: '30 días', de: '30 Tage', it: '30 giorni', ru: '30 дней', fr: '30 jours' } },
  { value: '90', labels: { pt: '90 dias', en: '90 days', es: '90 días', de: '90 Tage', it: '90 giorni', ru: '90 дней', fr: '90 jours' } },
  { value: 'all', labels: { pt: 'Tudo', en: 'All time', es: 'Todo', de: 'Gesamt', it: 'Tutto', ru: 'Всё время', fr: 'Tout' } }
];

const VARIANT_OPTIONS: Array<{ value: VariantFilter; labels: Record<Lang, string> }> = [
  { value: 'all', labels: { pt: 'Todos', en: 'All', es: 'Todos', de: 'Alle', it: 'Tutti', ru: 'Все', fr: 'Tous' } },
  { value: 'short', labels: { pt: '39+4', en: '39+4', es: '39+4', de: '39+4', it: '39+4', ru: '39+4', fr: '39+4' } },
  { value: 'extended', labels: { pt: '52+5', en: '52+5', es: '52+5', de: '52+5', it: '52+5', ru: '52+5', fr: '52+5' } },
  { value: 'extreme', labels: { pt: '260+6', en: '260+6', es: '260+6', de: '260+6', it: '260+6', ru: '260+6', fr: '260+6' } }
];

function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0m 0s';
  const rounded = Math.round(seconds);
  const mins = Math.floor(rounded / 60);
  const secs = rounded % 60;
  if (mins >= 60) {
    const hrs = Math.floor(mins / 60);
    const remMins = mins % 60;
    return `${hrs}h ${remMins}m`;
  }
  return `${mins}m ${secs}s`;
}

function prettifySlug(raw: string): string {
  return raw
    .split(/[-_]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function escapeCsvCell(value: string | number | boolean): string {
  const str = String(value);
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

function buildSummaryCsv(
  stats: TelemetryStats,
  days: DaysFilter,
  variant: VariantFilter,
  axesById: Map<string, Axis>,
  ideologyNames: Map<string, string>,
  countryNames: Map<string, string>,
  personalityNames: Map<string, string>
): string {
  const rows: Array<Array<string | number | boolean>> = [
    ['section', 'key', 'label', 'value', 'secondary', 'tertiary']
  ];

  rows.push(['meta', 'updatedAt', 'Updated At', stats.updatedAt, days, variant]);
  rows.push(['meta', 'kAnonymityThreshold', 'k-Anonymity Threshold', stats.kAnonymityThreshold, stats.lowSampleNotice, '']);
  rows.push(['kpi', 'totalEvents', 'Consented Events', stats.totalEvents, '', '']);
  rows.push(['kpi', 'consents', 'Consents', stats.consents, '', '']);
  rows.push(['kpi', 'sessions', 'Sessions', stats.sessions, '', '']);
  rows.push(['kpi', 'quizStarts', 'Quiz Starts', stats.quizStarts, '', '']);
  rows.push(['kpi', 'quizCompletes', 'Quiz Completes', stats.quizCompletes, '', '']);
  rows.push(['kpi', 'completionRatePct', 'Completion Rate %', stats.completionRatePct, '', '']);
  rows.push(['kpi', 'medianDurationSeconds', 'Median Duration (s)', stats.medianDurationSeconds, '', '']);
  rows.push(['kpi', 'meanDurationSeconds', 'Mean Duration (s)', stats.meanDurationSeconds, '', '']);
  rows.push([
    'kpi',
    'selfPrediction',
    'Self Prediction',
    stats.selfPrediction.avgCompatibility,
    stats.selfPrediction.exactMatchPct,
    stats.selfPrediction.count
  ]);

  for (const v of stats.variants) {
    rows.push(['variant', v.variant, v.variant, v.count, v.pct, '']);
  }
  for (const ax of stats.axesMean) {
    const meta = axesById.get(ax.axisId);
    rows.push(['axis_mean', ax.axisId, meta?.label ?? ax.axisId, ax.meanLeftPercent, ax.stdDev, ax.count]);
  }
  for (const item of stats.topIdeologies) {
    rows.push(['top_ideology', item.id, ideologyNames.get(item.id) ?? item.id, item.count, item.pct, '']);
  }
  for (const item of stats.spectra) {
    rows.push(['spectrum', item.category, item.category, item.count, item.pct, '']);
  }
  for (const item of stats.topCountries) {
    rows.push(['top_country', item.id, countryNames.get(item.id) ?? item.id, item.count, item.pct, '']);
  }
  for (const item of stats.topPersonalities) {
    rows.push(['top_personality', item.id, personalityNames.get(item.id) ?? item.id, item.count, item.pct, '']);
  }
  for (const item of stats.devices.type) {
    rows.push(['device_type', item.label, item.label, item.count, item.pct, '']);
  }
  for (const item of stats.devices.os) {
    rows.push(['device_os', item.label, item.label, item.count, item.pct, '']);
  }
  for (const item of stats.devices.browser) {
    rows.push(['device_browser', item.label, item.label, item.count, item.pct, '']);
  }
  for (const item of stats.regions.countries) {
    rows.push(['region_country', item.label, item.label, item.count, item.pct, '']);
  }
  for (const item of stats.regions.languages) {
    rows.push(['region_language', item.label, item.label, item.count, item.pct, '']);
  }
  for (const day of stats.dailySeries) {
    rows.push(['daily', day.date, day.date, day.starts, day.completes, '']);
  }

  return `\uFEFF${rows.map((row) => row.map(escapeCsvCell).join(',')).join('\r\n')}`;
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function storageBadgeLabel(source: TelemetryStorageSource | null, lang: Lang): string {
  if (source === 'redis') return 'Vercel KV';
  if (source === 'local-ndjson') return 'Local NDJSON';
  if (source === 'empty') {
    return pickLocale(
      {
        pt: 'Sem registros',
        en: 'Empty store',
        es: 'Sin registros',
        de: 'Leer',
        it: 'Nessun dato',
        ru: 'Нет записей',
        fr: 'Vide'
      },
      lang
    );
  }
  return pickLocale(
    {
      pt: 'Conectando...',
      en: 'Connecting...',
      es: 'Conectando...',
      de: 'Verbinde...',
      it: 'Connessione...',
      ru: 'Подключение...',
      fr: 'Connexion...'
    },
    lang
  );
}

function variantDisplayLabel(variant: 'short' | 'extended' | 'extreme', lang: Lang): string {
  if (variant === 'short') {
    return pickLocale(
      {
        pt: 'Rápido · 39+4',
        en: 'Quick · 39+4',
        es: 'Rápido · 39+4',
        de: 'Schnell · 39+4',
        it: 'Rapido · 39+4',
        ru: 'Быстрый · 39+4',
        fr: 'Rapide · 39+4'
      },
      lang
    );
  }
  if (variant === 'extended') {
    return pickLocale(
      {
        pt: 'Padrão · 52+5',
        en: 'Standard · 52+5',
        es: 'Estándar · 52+5',
        de: 'Standard · 52+5',
        it: 'Standard · 52+5',
        ru: 'Стандарт · 52+5',
        fr: 'Standard · 52+5'
      },
      lang
    );
  }
  return pickLocale(
    {
      pt: 'Auditoria · 260+6',
      en: 'Full Audit · 260+6',
      es: 'Auditoría · 260+6',
      de: 'Voll-Audit · 260+6',
      it: 'Audit · 260+6',
      ru: 'Аудит · 260+6',
      fr: 'Audit complet · 260+6'
    },
    lang
  );
}

function bucketLabel(raw: string, lang: Lang): string {
  const norm = raw.trim().toLowerCase();
  if (norm === 'other' || norm === 'outros' || norm === 'outras') {
    return pickLocale({ pt: 'Outros', en: 'Other', es: 'Otros', de: 'Sonstige', it: 'Altro', ru: 'Другие', fr: 'Autres' }, lang);
  }
  if (norm === 'suppressed' || norm === 'suprimido') {
    return pickLocale(
      {
        pt: 'Suprimido (k < 5)',
        en: 'Suppressed (k < 5)',
        es: 'Suprimido (k < 5)',
        de: 'Unterdrückt (k < 5)',
        it: 'Soppresso (k < 5)',
        ru: 'Скрыто (k < 5)',
        fr: 'Masqué (k < 5)'
      },
      lang
    );
  }
  if (norm === 'unknown' || norm === 'desconhecido') {
    return pickLocale({ pt: 'Desconhecido', en: 'Unknown', es: 'Desconocido', de: 'Unbekannt', it: 'Sconosciuto', ru: 'Неизвестно', fr: 'Inconnu' }, lang);
  }
  if (norm === 'desktop') return 'Desktop';
  if (norm === 'mobile') {
    return pickLocale({ pt: 'Celular', en: 'Mobile', es: 'Móvil', de: 'Mobil', it: 'Mobile', ru: 'Смартфон', fr: 'Mobile' }, lang);
  }
  if (norm === 'tablet') return 'Tablet';
  if (norm === 'centro' || norm === 'center' || norm === 'centre') {
    return pickLocale({ pt: 'Centro', en: 'Center', es: 'Centro', de: 'Mitte', it: 'Centro', ru: 'Центр', fr: 'Centre' }, lang);
  }
  if (norm === 'esquerda' || norm === 'left') {
    return pickLocale({ pt: 'Esquerda', en: 'Left', es: 'Izquierda', de: 'Links', it: 'Sinistra', ru: 'Левые', fr: 'Gauche' }, lang);
  }
  if (norm === 'direita' || norm === 'right') {
    return pickLocale({ pt: 'Direita', en: 'Right', es: 'Derecha', de: 'Rechts', it: 'Destra', ru: 'Правые', fr: 'Droite' }, lang);
  }
  if (norm === 'centro-esquerda' || norm === 'center-left') {
    return pickLocale(
      { pt: 'Centro-Esquerda', en: 'Center-Left', es: 'Centroizquierda', de: 'Mitte-Links', it: 'Centro-sinistra', ru: 'Левоцентристы', fr: 'Centre gauche' },
      lang
    );
  }
  if (norm === 'centro-direita' || norm === 'center-right') {
    return pickLocale(
      { pt: 'Centro-Direita', en: 'Center-Right', es: 'Centroderecha', de: 'Mitte-Rechts', it: 'Centro-destra', ru: 'Правоцентристы', fr: 'Centre droit' },
      lang
    );
  }
  if (norm === 'esquerda radical' || norm === 'radical left' || norm === 'far-left') {
    return pickLocale(
      { pt: 'Esquerda Radical', en: 'Radical Left', es: 'Izquierda radical', de: 'Radikale Linke', it: 'Sinistra radicale', ru: 'Радикальные левые', fr: 'Gauche radicale' },
      lang
    );
  }
  if (norm === 'extrema direita' || norm === 'far-right' || norm === 'far right') {
    return pickLocale(
      { pt: 'Extrema Direita', en: 'Far-Right', es: 'Extrema derecha', de: 'Rechtsaußen', it: 'Estrema destra', ru: 'Ультраправые', fr: 'Extrême droite' },
      lang
    );
  }
  if (norm === 'terceira posição' || norm === 'terceira posicao' || norm === 'third position') {
    return pickLocale(
      { pt: 'Terceira Posição', en: 'Third Position', es: 'Tercera posición', de: 'Dritte Position', it: 'Terza posizione', ru: 'Третья позиция', fr: 'Troisième voie' },
      lang
    );
  }
  if (norm === 'libertário' || norm === 'libertario' || norm === 'libertarian') {
    return pickLocale(
      { pt: 'Libertário', en: 'Libertarian', es: 'Libertario', de: 'Libertär', it: 'Libertario', ru: 'Либертарианцы', fr: 'Libertarien' },
      lang
    );
  }
  if (norm === 'anarquismo' || norm === 'anarchist' || norm === 'anarquista') {
    return pickLocale(
      { pt: 'Anarquismo', en: 'Anarchism', es: 'Anarquismo', de: 'Anarchismus', it: 'Anarchismo', ru: 'Анархизм', fr: 'Anarchisme' },
      lang
    );
  }
  return raw;
}

export function TelemetryDashboardPage({
  axes,
  onBackHome,
  onNavigateLegal,
  onStartQuiz
}: TelemetryDashboardPageProps) {
  const lang7 = resolveLang7(LANG);
  const base = langPrefix(LANG);
  const intlLocale = INTL_LOCALE[LANG] ?? 'en-US';

  const [days, setDays] = useState<DaysFilter>('30');
  const [variant, setVariant] = useState<VariantFilter>('all');
  const [reloadTick, setReloadTick] = useState(0);

  const [payload, setPayload] = useState<TelemetryStatsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedAxisId, setSelectedAxisId] = useState<string | null>(null);
  const [deviceTab, setDeviceTab] = useState<DeviceTab>('type');
  const [regionTab, setRegionTab] = useState<RegionTab>('countries');

  const [adminOpen, setAdminOpen] = useState(false);
  const [adminToken, setAdminToken] = useState('');
  const [adminBusy, setAdminBusy] = useState<'csv' | 'ndjson' | null>(null);
  const [adminFeedback, setAdminFeedback] = useState<{ tone: 'error' | 'ok'; message: string } | null>(null);

  const intFmt = useMemo(() => new Intl.NumberFormat(intlLocale), [intlLocale]);
  const pctFmt = useMemo(
    () => new Intl.NumberFormat(intlLocale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }),
    [intlLocale]
  );
  const dateTimeFmt = useMemo(
    () =>
      new Intl.DateTimeFormat(intlLocale, {
        dateStyle: 'medium',
        timeStyle: 'short'
      }),
    [intlLocale]
  );

  const mergedAxes = useMemo<Axis[]>(() => {
    const incoming = new Map(axes.map((a) => [a.id, a]));
    return HOME_AXES.map((baseAxis) => {
      const fromProps = incoming.get(baseAxis.id);
      const fromI18n = t.homeAxes[baseAxis.id];
      return {
        ...baseAxis,
        ...(fromProps ?? {}),
        ...(fromI18n ?? {})
      };
    });
  }, [axes]);

  const axesById = useMemo(() => new Map(mergedAxes.map((ax) => [ax.id, ax])), [mergedAxes]);

  const catalogMaps = useMemo(() => {
    const catalog = localFetchCompareCatalog(LANG);
    const ideologies = new Map<string, CompareItem>();
    const countries = new Map<string, CompareItem>();
    const personalities = new Map<string, CompareItem>();
    for (const item of catalog) {
      if (item.type === 'ideology') ideologies.set(item.id, item);
      else if (item.type === 'country') countries.set(item.id, item);
      else if (item.type === 'personality') personalities.set(item.id, item);
    }
    return { ideologies, countries, personalities };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    const url = `${API_URL}/api/telemetry-stats?days=${encodeURIComponent(days)}&variant=${encodeURIComponent(variant)}`;
    fetch(url, { signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) {
          const text = await res.text().catch(() => '');
          throw new Error(text || `HTTP ${res.status}`);
        }
        return res.json() as Promise<TelemetryStatsResponse>;
      })
      .then((json) => {
        if (!json || !json.stats) {
          throw new Error(
            pickLocale(
              {
                pt: 'Resposta inválida do servidor.',
                en: 'Invalid server response.',
                es: 'Respuesta no válida del servidor.',
                de: 'Ungültige Serverantwort.',
                it: 'Risposta del server non valida.',
                ru: 'Некорректный ответ сервера.',
                fr: 'Réponse invalide du serveur.'
              },
              lang7
            )
          );
        }
        setPayload(json);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        const msg = err instanceof Error ? err.message : String(err);
        setError(
          msg ||
            pickLocale(
              {
                pt: 'Não foi possível carregar os agregados de telemetria.',
                en: 'Could not load telemetry aggregates.',
                es: 'No se pudieron cargar los agregados de telemetría.',
                de: 'Telemetrie-Aggregate konnten nicht geladen werden.',
                it: 'Impossibile caricare gli aggregati di telemetria.',
                ru: 'Не удалось загрузить агрегированные данные телеметрии.',
                fr: 'Impossible de charger les agrégats de télémétrie.'
              },
              lang7
            )
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [days, variant, reloadTick, lang7]);

  const stats = payload?.stats ?? null;
  const source = payload?.source ?? null;

  const meanVector = useMemo(() => {
    const vec: Record<string, number> = {};
    for (const ax of mergedAxes) {
      vec[ax.id] = 50;
    }
    if (stats) {
      for (const item of stats.axesMean) {
        if (item.count > 0 && Number.isFinite(item.meanLeftPercent)) {
          vec[item.axisId] = item.meanLeftPercent;
        }
      }
    }
    return vec;
  }, [mergedAxes, stats]);

  const axisInsights = useMemo(() => {
    if (!stats) return null;
    const populated = stats.axesMean.filter((item) => item.count > 0);
    if (populated.length === 0) {
      return {
        populatedCount: 0,
        totalAxes: mergedAxes.length,
        hasSparseAxes: false,
        mostPolarized: null as null | { label: string; stdDev: number },
        mostConsensual: null as null | { label: string; stdDev: number }
      };
    }
    const sortedByStd = [...populated].sort((a, b) => b.stdDev - a.stdDev);
    const topPol = sortedByStd[0];
    const topCon = sortedByStd[sortedByStd.length - 1];
    const hasSparseAxes = stats.axesMean.some(
      (item) => item.count === 0 || item.count < (stats.kAnonymityThreshold || 5)
    );
    return {
      populatedCount: populated.length,
      totalAxes: mergedAxes.length,
      hasSparseAxes,
      mostPolarized: topPol
        ? { label: axesById.get(topPol.axisId)?.label ?? topPol.axisId, stdDev: topPol.stdDev }
        : null,
      mostConsensual: topCon
        ? { label: axesById.get(topCon.axisId)?.label ?? topCon.axisId, stdDev: topCon.stdDev }
        : null
    };
  }, [stats, mergedAxes.length, axesById]);

  const neutralVector = useMemo(() => {
    const vec: Record<string, number> = {};
    for (const ax of mergedAxes) {
      vec[ax.id] = 50;
    }
    return vec;
  }, [mergedAxes]);

  const axesMeanMap = useMemo(() => {
    const map = new Map<string, TelemetryStats['axesMean'][number]>();
    if (stats) {
      for (const item of stats.axesMean) {
        map.set(item.axisId, item);
      }
    }
    return map;
  }, [stats]);

  const handleDownloadJson = useCallback(() => {
    if (!payload) return;
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    triggerDownload(blob, `polus-observatory-${days}-${variant}.json`);
  }, [payload, days, variant]);

  const handleDownloadCsv = useCallback(() => {
    if (!stats) return;
    const ideologyNames = new Map(Array.from(catalogMaps.ideologies.entries()).map(([k, v]) => [k, v.name]));
    const countryNames = new Map(Array.from(catalogMaps.countries.entries()).map(([k, v]) => [k, v.name]));
    const personalityNames = new Map(Array.from(catalogMaps.personalities.entries()).map(([k, v]) => [k, v.name]));
    const csv = buildSummaryCsv(stats, days, variant, axesById, ideologyNames, countryNames, personalityNames);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    triggerDownload(blob, `polus-observatory-${days}-${variant}.csv`);
  }, [stats, days, variant, axesById, catalogMaps]);

  const handleAdminExport = useCallback(
    async (format: 'csv' | 'ndjson') => {
      const token = adminToken.trim();
      if (!token) {
        setAdminFeedback({
          tone: 'error',
          message: pickLocale(
            {
              pt: 'Informe o token Bearer administrativo.',
              en: 'Enter the admin Bearer token.',
              es: 'Ingresa el token Bearer de administrador.',
              de: 'Admin-Bearer-Token eingeben.',
              it: 'Inserisci il token Bearer amministrativo.',
              ru: 'Введите административный Bearer-токен.',
              fr: 'Saisissez le jeton Bearer administrateur.'
            },
            lang7
          )
        });
        return;
      }
      setAdminBusy(format);
      setAdminFeedback(null);
      try {
        const res = await fetch(`${API_URL}/api/telemetry-stats?format=${format}`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        if (res.status === 401 || res.status === 403) {
          setAdminFeedback({
            tone: 'error',
            message: pickLocale(
              {
                pt: `Não autorizado (${res.status}): token Bearer inválido ou sem permissão.`,
                en: `Unauthorized (${res.status}): invalid or rejected Bearer token.`,
                es: `No autorizado (${res.status}): token Bearer inválido o sin permiso.`,
                de: `Nicht autorisiert (${res.status}): ungültiges Bearer-Token.`,
                it: `Non autorizzato (${res.status}): token Bearer non valido.`,
                ru: `Нет доступа (${res.status}): недействительный Bearer-токен.`,
                fr: `Non autorisé (${res.status}) : jeton Bearer invalide ou refusé.`
              },
              lang7
            )
          });
          return;
        }
        if (res.status === 503) {
          setAdminFeedback({
            tone: 'error',
            message: pickLocale(
              {
                pt: 'Exportação bruta indisponível (503): token administrativo não configurado no servidor.',
                en: 'Raw export unavailable (503): admin token is not configured on the server.',
                es: 'Exportación bruta no disponible (503): token de administrador no configurado.',
                de: 'Rohdatenexport nicht verfügbar (503): Admin-Token nicht konfiguriert.',
                it: 'Esportazione grezza non disponibile (503): token admin non configurato.',
                ru: 'Сырой экспорт недоступен (503): токен администратора не настроен на сервере.',
                fr: 'Export brut indisponible (503) : jeton administrateur non configuré.'
              },
              lang7
            )
          });
          return;
        }
        if (!res.ok) {
          const text = await res.text().catch(() => '');
          setAdminFeedback({
            tone: 'error',
            message: text || `HTTP ${res.status}`
          });
          return;
        }
        const blob = await res.blob();
        triggerDownload(blob, `polus-telemetry-raw.${format}`);
        const fmtUpper = format.toUpperCase();
        setAdminFeedback({
          tone: 'ok',
          message: pickLocale(
            {
              pt: `Exportação ${fmtUpper} concluída.`,
              en: `${fmtUpper} export downloaded.`,
              es: `Exportación ${fmtUpper} descargada.`,
              de: `${fmtUpper}-Export heruntergeladen.`,
              it: `Esportazione ${fmtUpper} scaricata.`,
              ru: `Экспорт ${fmtUpper} загружен.`,
              fr: `Export ${fmtUpper} téléchargé.`
            },
            lang7
          )
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        setAdminFeedback({
          tone: 'error',
          message:
            msg ||
            pickLocale(
              {
                pt: 'Falha de rede na exportação.',
                en: 'Network error during export.',
                es: 'Error de red durante la exportación.',
                de: 'Netzwerkfehler beim Export.',
                it: 'Errore di rete durante l’esportazione.',
                ru: 'Сетевая ошибка при экспорте.',
                fr: 'Erreur réseau lors de l’export.'
              },
              lang7
            )
        });
      } finally {
        setAdminBusy(null);
      }
    },
    [adminToken, lang7]
  );

  const formattedUpdatedAt = useMemo(() => {
    if (!stats?.updatedAt) return null;
    const parsed = new Date(stats.updatedAt);
    if (Number.isNaN(parsed.getTime())) return stats.updatedAt;
    return dateTimeFmt.format(parsed);
  }, [stats?.updatedAt, dateTimeFmt]);

  const dailyMax = useMemo(() => {
    if (!stats?.dailySeries?.length) return 1;
    return Math.max(1, ...stats.dailySeries.map((d) => Math.max(d.starts, d.completes)));
  }, [stats?.dailySeries]);

  const activeDevices = stats ? stats.devices[deviceTab] : [];
  const activeRegions = stats ? stats.regions[regionTab] : [];

  const handleLegalClick = (event: React.MouseEvent<HTMLAnchorElement>, kind: 'privacy' | 'terms') => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    onNavigateLegal(kind);
  };

  return (
    <main className="ed e-obs-dash" id="conteudo-principal">
      <div className="e-wrap e-obs-dash-wrap">
        {/* Header */}
        <header className="e-obs-dash-head">
          <div className="e-crumb-row">
            <nav className="e-crumb" aria-label="Breadcrumb">
              <button type="button" onClick={onBackHome}>
                {BREADCRUMB_HOME[lang7]}
              </button>
              <span aria-hidden="true">/</span>
              <span>
                {pickLocale(
                  {
                    pt: 'Observatório de Dados',
                    en: 'Data Observatory',
                    es: 'Observatorio de Datos',
                    de: 'Daten-Observatorium',
                    it: 'Osservatorio Dati',
                    ru: 'Обсерватория данных',
                    fr: 'Observatoire des données'
                  },
                  lang7
                )}
              </span>
            </nav>
            <div className="e-obs-dash-badges">
              <span className="e-crumb-tag">
                {pickLocale(
                  {
                    pt: 'LGPD ART. 12 · ANÔNIMO',
                    en: 'LGPD ART. 12 · ANONYMOUS',
                    es: 'LGPD ART. 12 · ANÓNIMO',
                    de: 'LGPD ART. 12 · ANONYM',
                    it: 'LGPD ART. 12 · ANONIMO',
                    ru: 'LGPD СТ. 12 · АНОНИМНО',
                    fr: 'LGPD ART. 12 · ANONYME'
                  },
                  lang7
                )}
              </span>
              <span
                className={`e-obs-source-badge ${source === 'redis' ? 'is-kv' : source === 'local-ndjson' ? 'is-ndjson' : 'is-empty'}`}
              >
                <span className="e-obs-source-dot" aria-hidden="true" />
                {storageBadgeLabel(source, lang7)}
              </span>
            </div>
          </div>

          <h1>
            {pickLocale(
              {
                pt: 'Observatório Público de Dados 13D',
                en: '13D Public Data Observatory',
                es: 'Observatorio Público de Datos 13D',
                de: 'Öffentliches 13D-Datenobservatorium',
                it: 'Osservatorio Pubblico Dati 13D',
                ru: 'Публичная обсерватория данных 13D',
                fr: 'Observatoire public de données 13D'
              },
              lang7
            )}
          </h1>
          <p className="e-obs-dash-lead">
            {pickLocale(
              {
                pt: (
                  <>
                    Agregados estatísticos anônimos e públicos de sessões consentidas nos 13 eixos ortogonais do Polus —
                    sem identificadores pessoais, em conformidade com a{' '}
                    <a href={`${base}/privacy`} onClick={(e) => handleLegalClick(e, 'privacy')}>
                      Política de Privacidade (LGPD)
                    </a>{' '}
                    e os{' '}
                    <a href={`${base}/terms`} onClick={(e) => handleLegalClick(e, 'terms')}>
                      Termos de Uso
                    </a>
                    .
                  </>
                ),
                en: (
                  <>
                    Public anonymous statistical aggregates from opted-in sessions across the 13 orthogonal Polus axes —
                    zero personal identifiers, governed by our{' '}
                    <a href={`${base}/privacy`} onClick={(e) => handleLegalClick(e, 'privacy')}>
                      Privacy Policy (LGPD)
                    </a>{' '}
                    and{' '}
                    <a href={`${base}/terms`} onClick={(e) => handleLegalClick(e, 'terms')}>
                      Terms of Use
                    </a>
                    .
                  </>
                ),
                es: (
                  <>
                    Agregados estadísticos anónimos y públicos de sesiones con consentimiento en los 13 ejes ortogonales de Polus —
                    sin identificadores personales, conforme a nuestra{' '}
                    <a href={`${base}/privacy`} onClick={(e) => handleLegalClick(e, 'privacy')}>
                      Política de Privacidad (LGPD)
                    </a>{' '}
                    y los{' '}
                    <a href={`${base}/terms`} onClick={(e) => handleLegalClick(e, 'terms')}>
                      Términos de Uso
                    </a>
                    .
                  </>
                ),
                de: (
                  <>
                    Öffentliche anonyme Statistik-Aggregate aus freigegebenen Sitzungen über die 13 orthogonalen Polus-Achsen —
                    ohne Personenkennungen, gemäß unserer{' '}
                    <a href={`${base}/privacy`} onClick={(e) => handleLegalClick(e, 'privacy')}>
                      Datenschutzrichtlinie (LGPD)
                    </a>{' '}
                    und den{' '}
                    <a href={`${base}/terms`} onClick={(e) => handleLegalClick(e, 'terms')}>
                      Nutzungsbedingungen
                    </a>
                    .
                  </>
                ),
                it: (
                  <>
                    Aggregati statistici anonimi e pubblici di sessioni autorizzate sui 13 assi ortogonali Polus —
                    zero identificatori personali, regolati dalla{' '}
                    <a href={`${base}/privacy`} onClick={(e) => handleLegalClick(e, 'privacy')}>
                      Privacy Policy (LGPD)
                    </a>{' '}
                    e dai{' '}
                    <a href={`${base}/terms`} onClick={(e) => handleLegalClick(e, 'terms')}>
                      Termini di Servizio
                    </a>
                    .
                  </>
                ),
                ru: (
                  <>
                    Публичная анонимная статистика по добровольным сессиям на 13 ортогональных осях Polus —
                    без персональных идентификаторов, согласно{' '}
                    <a href={`${base}/privacy`} onClick={(e) => handleLegalClick(e, 'privacy')}>
                      Политике конфиденциальности (LGPD)
                    </a>{' '}
                    и{' '}
                    <a href={`${base}/terms`} onClick={(e) => handleLegalClick(e, 'terms')}>
                      Условиям использования
                    </a>
                    .
                  </>
                ),
                fr: (
                  <>
                    Agrégats statistiques anonymes et publics issus de sessions consenties sur les 13 axes orthogonaux Polus —
                    sans identifiants personnels, régis par la{' '}
                    <a href={`${base}/privacy`} onClick={(e) => handleLegalClick(e, 'privacy')}>
                      Politique de confidentialité (LGPD)
                    </a>{' '}
                    et les{' '}
                    <a href={`${base}/terms`} onClick={(e) => handleLegalClick(e, 'terms')}>
                      Conditions d’utilisation
                    </a>
                    .
                  </>
                )
              },
              lang7
            )}
          </p>

          {formattedUpdatedAt && (
            <p className="e-obs-dash-updated">
              {pickLocale(
                {
                  pt: 'Última agregação:',
                  en: 'Last aggregated:',
                  es: 'Última agregación:',
                  de: 'Zuletzt aggregiert:',
                  it: 'Ultimo aggiornamento:',
                  ru: 'Последняя агрегация:',
                  fr: 'Dernière agrégation :'
                },
                lang7
              )}{' '}
              <time dateTime={stats?.updatedAt}>{formattedUpdatedAt}</time>
            </p>
          )}
        </header>

        {/* TSE / LGPD Notice Strip */}
        <aside
          className={`e-obs-notice ${stats?.lowSampleNotice || axisInsights?.hasSparseAxes ? 'has-warning' : ''}`}
          role="note"
          aria-label={pickLocale(
            {
              pt: 'Aviso metodológico e LGPD',
              en: 'Methodological and LGPD notice',
              es: 'Aviso metodológico y LGPD',
              de: 'Methodischer und LGPD-Hinweis',
              it: 'Avviso metodologico e LGPD',
              ru: 'Методологическое уведомление и LGPD',
              fr: 'Notice méthodologique et LGPD'
            },
            lang7
          )}
        >
          <div className="e-obs-notice-main">
            <span className="e-obs-notice-kicker">
              {pickLocale(
                {
                  pt: 'TRANSPARÊNCIA ESTATÍSTICA · LEI Nº 9.504/1997 & LGPD ART. 12',
                  en: 'STATISTICAL NOTICE · LGPD ART. 12',
                  es: 'TRANSPARENCIA ESTADÍSTICA · LEY BR. 9.504/1997 & LGPD ART. 12',
                  de: 'STATISTISCHER HINWEIS · LGPD ART. 12',
                  it: 'TRASPARENZA STATISTICA · LGPD ART. 12',
                  ru: 'СТАТИСТИЧЕСКАЯ ПРОЗРАЧНОСТЬ · LGPD СТ. 12',
                  fr: 'TRANSPARENCE STATISTIQUE · LGPD ART. 12'
                },
                lang7
              )}
            </span>
            <p>
              {pickLocale(
                {
                  pt: (
                    <>
                      Amostra voluntária e autoselecionada de participantes que aceitaram a telemetria. NÃO constitui pesquisa eleitoral (Lei nº 9.504/1997, art. 33). Dados irreversivelmente anonimizados sem identificadores diretos (LGPD Art. 12), com referência mínima de <span className="e-obs-nowrap">k&#8209;anonimato</span> (k ≥ {stats?.kAnonymityThreshold ?? 5}).
                    </>
                  ),
                  en: (
                    <>
                      Voluntary, self-selected sample of opted-in respondents. NOT an electoral poll (Brazilian Law No. 9.504/1997, Art. 33). Irreversibly anonymized aggregates with zero direct identifiers (LGPD Art. 12) and <span className="e-obs-nowrap">k&#8209;anonymity</span> reliability threshold (k ≥ {stats?.kAnonymityThreshold ?? 5}).
                    </>
                  ),
                  es: (
                    <>
                      Muestra voluntaria y autoseleccionada de participantes con consentimiento. NO es una encuesta electoral (Ley brasileña nº 9.504/1997, art. 33). Agregados anonimizados de forma irreversible sin identificadores directos (LGPD Art. 12) y umbral de <span className="e-obs-nowrap">k&#8209;anonimato</span> (k ≥ {stats?.kAnonymityThreshold ?? 5}).
                    </>
                  ),
                  de: (
                    <>
                      Freiwillige, selbstselektierte Stichprobe teilnehmender Personen. KEINE Wahlumfrage (bras. Gesetz Nr. 9.504/1997, Art. 33). Irreversibel anonymisierte Aggregate ohne direkte Kennungen (LGPD Art. 12) mit <span className="e-obs-nowrap">k&#8209;Anonymität</span> (k ≥ {stats?.kAnonymityThreshold ?? 5}).
                    </>
                  ),
                  it: (
                    <>
                      Campione volontario e autoselezionato di partecipanti consenzienti. NON è un sondaggio elettorale (Legge br. 9.504/1997, art. 33). Aggregati anonimizzati irreversibilmente senza identificatori diretti (LGPD Art. 12) e soglia di <span className="e-obs-nowrap">k&#8209;anonimato</span> (k ≥ {stats?.kAnonymityThreshold ?? 5}).
                    </>
                  ),
                  ru: (
                    <>
                      Добровольная самоотборная выборка участников. НЕ является предвыборным опросом (Закон Бразилии № 9.504/1997, ст. 33). Необратимо анонимизированные агрегаты без прямых идентификаторов (LGPD ст. 12) с порогом <span className="e-obs-nowrap">k&#8209;анонимности</span> (k ≥ {stats?.kAnonymityThreshold ?? 5}).
                    </>
                  ),
                  fr: (
                    <>
                      Échantillon volontaire et autosélectionné de répondants consentants. N’EST PAS un sondage électoral (Loi br. nº 9.504/1997, art. 33). Agrégats irréversiblement anonymisés sans identifiants directs (LGPD Art. 12) avec seuil de <span className="e-obs-nowrap">k&#8209;anonymat</span> (k ≥ {stats?.kAnonymityThreshold ?? 5}).
                    </>
                  )
                },
                lang7
              )}
            </p>
          </div>
          {(stats?.lowSampleNotice || axisInsights?.hasSparseAxes) && (
            <div className="e-obs-low-sample" role="status">
              <span className="e-obs-low-dot" aria-hidden="true" />
              <span>
                {(() => {
                  const k = stats?.kAnonymityThreshold ?? 5;
                  return pickLocale(
                    {
                      pt: `Baixa amostra (n < ${k}) detectada em parte dos recortes nesta janela — interprete distribuições pequenas com cautela.`,
                      en: `Low sample size (n < ${k}) detected in some slices of this filter — interpret small counts with caution.`,
                      es: `Muestra baja (n < ${k}) detectada en algunos segmentos — interpreta los conteos pequeños con cautela.`,
                      de: `Geringe Stichprobe (n < ${k}) in einigen Teilmengen — kleine Zahlen vorsichtig interpretieren.`,
                      it: `Campione ridotto (n < ${k}) in alcune sezioni — interpretare i conteggi bassi con cautela.`,
                      ru: `Малая выборка (n < ${k}) в отдельных срезах — интерпретируйте малые значения осторожно.`,
                      fr: `Faible échantillon (n < ${k}) détecté sur certains segments — interprétez les petits effectifs avec prudence.`
                    },
                    lang7
                  );
                })()}
              </span>
            </div>
          )}
        </aside>

        {/* Controls Toolbar */}
        <section
          className="e-obs-toolbar"
          aria-label={pickLocale(
            {
              pt: 'Filtros e exportação',
              en: 'Filters and exports',
              es: 'Filtros y exportación',
              de: 'Filter & Export',
              it: 'Filtri ed esportazione',
              ru: 'Фильтры и экспорт',
              fr: 'Filtres et exports'
            },
            lang7
          )}
        >
          <div className="e-obs-filter-groups">
            <div className="e-obs-filter-group">
              <span className="e-obs-filter-label">
                {pickLocale({ pt: 'Período', en: 'Period', es: 'Período', de: 'Zeitraum', it: 'Periodo', ru: 'Период', fr: 'Période' }, lang7)}
              </span>
              <div
                className="e-obs-pills"
                role="group"
                aria-label={pickLocale({ pt: 'Período', en: 'Period', es: 'Período', de: 'Zeitraum', it: 'Periodo', ru: 'Период', fr: 'Période' }, lang7)}
              >
                {PERIOD_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    className={`e-obs-pill ${days === opt.value ? 'is-active' : ''}`}
                    aria-pressed={days === opt.value}
                    onClick={() => setDays(opt.value)}
                  >
                    {opt.labels[lang7]}
                  </button>
                ))}
              </div>
            </div>

            <div className="e-obs-filter-group">
              <span className="e-obs-filter-label">
                {pickLocale({ pt: 'Formato', en: 'Format', es: 'Formato', de: 'Format', it: 'Formato', ru: 'Формат', fr: 'Format' }, lang7)}
              </span>
              <div
                className="e-obs-pills"
                role="group"
                aria-label={pickLocale({ pt: 'Formato', en: 'Format', es: 'Formato', de: 'Format', it: 'Formato', ru: 'Формат', fr: 'Format' }, lang7)}
              >
                {VARIANT_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    className={`e-obs-pill ${variant === opt.value ? 'is-active' : ''}`}
                    aria-pressed={variant === opt.value}
                    onClick={() => setVariant(opt.value)}
                  >
                    {opt.labels[lang7]}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="e-obs-toolbar-actions">
            <button
              type="button"
              className="e-btn e-btn-ghost e-btn-sm"
              onClick={() => setReloadTick((n) => n + 1)}
              disabled={loading}
            >
              <RefreshIcon />
              <span>
                {pickLocale({ pt: 'Atualizar', en: 'Refresh', es: 'Actualizar', de: 'Aktualisieren', it: 'Aggiorna', ru: 'Обновить', fr: 'Actualiser' }, lang7)}
              </span>
            </button>
            <button
              type="button"
              className="e-btn e-btn-ghost e-btn-sm"
              onClick={handleDownloadJson}
              disabled={!payload || loading}
            >
              <DownloadIcon />
              <span>
                {pickLocale({ pt: 'Baixar JSON', en: 'Download JSON', es: 'Descargar JSON', de: 'JSON laden', it: 'Scarica JSON', ru: 'Скачать JSON', fr: 'Télécharger JSON' }, lang7)}
              </span>
            </button>
            <button
              type="button"
              className="e-btn e-btn-ghost e-btn-sm"
              onClick={handleDownloadCsv}
              disabled={!stats || loading}
            >
              <CsvIcon />
              <span>
                {pickLocale({ pt: 'Baixar CSV', en: 'Download CSV', es: 'Descargar CSV', de: 'CSV laden', it: 'Scarica CSV', ru: 'Скачать CSV', fr: 'Télécharger CSV' }, lang7)}
              </span>
            </button>
            <button
              type="button"
              className={`e-obs-admin-toggle ${adminOpen ? 'is-open' : ''}`}
              aria-expanded={adminOpen}
              onClick={() => setAdminOpen((open) => !open)}
            >
              {pickLocale(
                {
                  pt: 'Exportação Admin (Bruto)',
                  en: 'Admin Export (Raw)',
                  es: 'Exportar Admin (Bruto)',
                  de: 'Admin-Export (Rohdaten)',
                  it: 'Export Admin (Grezzo)',
                  ru: 'Экспорт админа (сырые)',
                  fr: 'Export Admin (Brut)'
                },
                lang7
              )}
            </button>
          </div>

          {adminOpen && (
            <div className="e-obs-admin-drawer">
              <div className="e-obs-admin-fields">
                <label className="e-obs-admin-label" htmlFor="obs-admin-token">
                  {pickLocale(
                    {
                      pt: 'Token Bearer Administrativo',
                      en: 'Admin Bearer Token',
                      es: 'Token Bearer de Administrador',
                      de: 'Admin-Bearer-Token',
                      it: 'Token Bearer Amministrativo',
                      ru: 'Административный Bearer-токен',
                      fr: 'Jeton Bearer administrateur'
                    },
                    lang7
                  )}
                </label>
                <div className="e-obs-admin-row">
                  <input
                    id="obs-admin-token"
                    type="password"
                    autoComplete="off"
                    className="e-obs-admin-input"
                    placeholder={pickLocale(
                      {
                        pt: 'Cole o POLUS_ADMIN_TOKEN...',
                        en: 'Paste POLUS_ADMIN_TOKEN...',
                        es: 'Pega POLUS_ADMIN_TOKEN...',
                        de: 'POLUS_ADMIN_TOKEN einfügen...',
                        it: 'Incolla POLUS_ADMIN_TOKEN...',
                        ru: 'Вставьте POLUS_ADMIN_TOKEN...',
                        fr: 'Collez POLUS_ADMIN_TOKEN...'
                      },
                      lang7
                    )}
                    value={adminToken}
                    onChange={(e) => setAdminToken(e.target.value)}
                  />
                  <button
                    type="button"
                    className="e-btn e-btn-ghost e-btn-sm"
                    disabled={adminBusy !== null}
                    onClick={() => void handleAdminExport('csv')}
                  >
                    {adminBusy === 'csv' ? '...' : 'CSV'}
                  </button>
                  <button
                    type="button"
                    className="e-btn e-btn-ghost e-btn-sm"
                    disabled={adminBusy !== null}
                    onClick={() => void handleAdminExport('ndjson')}
                  >
                    {adminBusy === 'ndjson' ? '...' : 'NDJSON'}
                  </button>
                </div>
              </div>
              {adminFeedback && (
                <p
                  className={`e-obs-admin-feedback ${adminFeedback.tone === 'error' ? 'is-error' : 'is-ok'}`}
                  role="status"
                >
                  {adminFeedback.message}
                </p>
              )}
            </div>
          )}
        </section>

        {/* Error State */}
        {error && !loading && (
          <section className="e-obs-error" role="alert">
            <div>
              <h2>
                {pickLocale(
                  {
                    pt: 'Falha ao consultar agregados',
                    en: 'Failed to load aggregates',
                    es: 'Error al consultar los agregados',
                    de: 'Aggregate konnten nicht geladen werden',
                    it: 'Errore nel caricamento degli aggregati',
                    ru: 'Не удалось загрузить агрегированные данные',
                    fr: 'Échec du chargement des agrégats'
                  },
                  lang7
                )}
              </h2>
              <p>{error}</p>
            </div>
            <button
              type="button"
              className="e-btn e-btn-primary e-btn-sm"
              onClick={() => setReloadTick((n) => n + 1)}
            >
              <RefreshIcon />
              <span>
                {pickLocale(
                  {
                    pt: 'Tentar novamente',
                    en: 'Retry',
                    es: 'Reintentar',
                    de: 'Erneut versuchen',
                    it: 'Riprova',
                    ru: 'Повторить',
                    fr: 'Réessayer'
                  },
                  lang7
                )}
              </span>
            </button>
          </section>
        )}

        {/* Skeleton Loading State */}
        {loading && (
          <div className="e-obs-skeleton" aria-busy="true" aria-live="polite">
            <span className="sr-only">
              {pickLocale(
                {
                  pt: 'Carregando dados do observatório...',
                  en: 'Loading observatory data...',
                  es: 'Cargando datos del observatorio...',
                  de: 'Observatoriumsdaten werden geladen...',
                  it: 'Caricamento dei dati dell’osservatorio...',
                  ru: 'Загрузка данных обсерватории...',
                  fr: 'Chargement des données de l’observatoire...'
                },
                lang7
              )}
            </span>
            <div className="e-obs-kpi-grid">
              {Array.from({ length: 5 }).map((_, i) => (
                <div className="e-obs-skel-card" key={i}>
                  <span className="e-obs-skel-line is-sm" />
                  <span className="e-obs-skel-line is-lg" />
                  <span className="e-obs-skel-line is-md" />
                </div>
              ))}
            </div>
            <div className="e-obs-carto-grid">
              <div className="e-obs-skel-panel" />
              <div className="e-obs-skel-panel" />
            </div>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && stats && stats.totalEvents === 0 && (
          <section className="e-obs-empty">
            <p className="e-eyebrow">
              {pickLocale(
                {
                  pt: 'SEM REGISTROS NO PERÍODO',
                  en: 'NO RECORDS IN WINDOW',
                  es: 'SIN REGISTROS EN EL PERÍODO',
                  de: 'KEINE EINTRÄGE IM ZEITRAUM',
                  it: 'NESSUN DATO NEL PERIODO',
                  ru: 'НЕТ ЗАПИСЕЙ ЗА ПЕРИОД',
                  fr: 'AUCUN ENREGISTREMENT SUR LA PÉRIODE'
                },
                lang7
              )}
            </p>
            <h2>
              {pickLocale(
                {
                  pt: 'Nenhum evento consentido encontrado para este filtro.',
                  en: 'No consented telemetry events match this filter yet.',
                  es: 'No hay eventos con consentimiento para este filtro todavía.',
                  de: 'Noch keine freigegebenen Telemetrie-Ereignisse für diesen Filter.',
                  it: 'Nessun evento autorizzato trovato per questo filtro.',
                  ru: 'По этому фильтру пока нет событий с согласием.',
                  fr: 'Aucun événement consenti trouvé pour ce filtre.'
                },
                lang7
              )}
            </h2>
            <p>
              {pickLocale(
                {
                  pt: 'Tente ampliar o período para "Tudo" ou realize o teste com telemetria anônima habilitada para contribuir com os primeiros registros públicos.',
                  en: 'Try expanding the period filter to "All time", or complete the quiz with anonymous telemetry enabled to contribute the first public records.',
                  es: 'Prueba ampliar el período a "Todo" o completa el cuestionario con telemetría anónima habilitada para aportar los primeros registros.',
                  de: 'Erweitern Sie den Zeitraum auf „Gesamt“ oder schließen Sie das Quiz mit anonymer Telemetrie ab.',
                  it: 'Prova ad ampliare il periodo a "Tutto" o completa il test con la telemetria anonima attiva.',
                  ru: 'Расширьте фильтр периода до «Всё время» или пройдите тест с анонимной телеметрией.',
                  fr: 'Essayez d’élargir la période à « Tout » ou terminez le quiz avec la télémétrie anonyme activée.'
                },
                lang7
              )}
            </p>
            <div className="e-obs-empty-actions">
              {days !== 'all' || variant !== 'all' ? (
                <button
                  type="button"
                  className="e-btn e-btn-ghost e-btn-sm"
                  onClick={() => {
                    setDays('all');
                    setVariant('all');
                  }}
                >
                  {pickLocale(
                    {
                      pt: 'Ver todo o histórico',
                      en: 'View all time',
                      es: 'Ver todo el historial',
                      de: 'Gesamten Verlauf',
                      it: 'Vedi tutto lo storico',
                      ru: 'Показать всё время',
                      fr: 'Voir tout l’historique'
                    },
                    lang7
                  )}
                </button>
              ) : null}
              <VenomButton className="e-btn e-btn-primary e-btn-sm" size={38} onClick={onStartQuiz}>
                <span>
                  {pickLocale(
                    {
                      pt: 'Fazer o teste agora',
                      en: 'Take the test',
                      es: 'Hacer el test ahora',
                      de: 'Test jetzt starten',
                      it: 'Fai il test ora',
                      ru: 'Пройти тест сейчас',
                      fr: 'Passer le test'
                    },
                    lang7
                  )}
                </span>
                <ArrowIcon />
              </VenomButton>
            </div>
          </section>
        )}

        {/* Dashboard Content */}
        {!loading && !error && stats && stats.totalEvents > 0 && (
          <>
            {/* KPI Strip (5 cards) */}
            <section
              className="e-obs-kpi-grid"
              aria-label={pickLocale(
                {
                  pt: 'Indicadores principais',
                  en: 'Key telemetry metrics',
                  es: 'Indicadores principales',
                  de: 'Wichtigste Telemetrie-Kennzahlen',
                  it: 'Indicatori principali',
                  ru: 'Ключевые показатели',
                  fr: 'Indicateurs clés'
                },
                lang7
              )}
            >
              <article className="e-obs-kpi-card">
                <span className="e-obs-kpi-label">
                  {pickLocale(
                    {
                      pt: 'Eventos Consentidos',
                      en: 'Consented Events',
                      es: 'Eventos Consentidos',
                      de: 'Freigegebene Events',
                      it: 'Eventi Autorizzati',
                      ru: 'Событий с согласием',
                      fr: 'Événements consentis'
                    },
                    lang7
                  )}
                </span>
                <strong className="e-obs-kpi-val">{intFmt.format(stats.totalEvents)}</strong>
                <span className="e-obs-kpi-sub">
                  {intFmt.format(stats.consents)}{' '}
                  {pickLocale({ pt: 'aceites', en: 'consents', es: 'aceptaciones', de: 'Einwilligungen', it: 'consensi', ru: 'согласий', fr: 'consentements' }, lang7)} ·{' '}
                  {intFmt.format(stats.sessions)}{' '}
                  {pickLocale({ pt: 'sessões', en: 'sessions', es: 'sesiones', de: 'Sitzungen', it: 'sessioni', ru: 'сессий', fr: 'sessions' }, lang7)}
                </span>
              </article>

              <article className="e-obs-kpi-card">
                <span className="e-obs-kpi-label">
                  {pickLocale(
                    {
                      pt: 'Testes Concluídos',
                      en: 'Completed Quizzes',
                      es: 'Tests Completados',
                      de: 'Abgeschlossene Tests',
                      it: 'Test Completati',
                      ru: 'Завершённые тесты',
                      fr: 'Tests terminés'
                    },
                    lang7
                  )}
                </span>
                <strong className="e-obs-kpi-val is-emerald">{intFmt.format(stats.quizCompletes)}</strong>
                <span className="e-obs-kpi-sub">
                  {intFmt.format(stats.quizStarts)}{' '}
                  {pickLocale({ pt: 'iniciados', en: 'started', es: 'iniciados', de: 'gestartet', it: 'avviati', ru: 'начато', fr: 'lancés' }, lang7)}
                </span>
              </article>

              <article className="e-obs-kpi-card">
                <span className="e-obs-kpi-label">
                  {pickLocale(
                    {
                      pt: 'Taxa de Conclusão',
                      en: 'Completion Rate',
                      es: 'Tasa de Finalización',
                      de: 'Abschlussrate',
                      it: 'Tasso di Completamento',
                      ru: 'Доля завершений',
                      fr: 'Taux d’achèvement'
                    },
                    lang7
                  )}
                </span>
                <strong className="e-obs-kpi-val">{pctFmt.format(stats.completionRatePct)}%</strong>
                <span className="e-obs-kpi-sub">
                  {pickLocale(
                    {
                      pt: 'concluídos / iniciados',
                      en: 'completes / starts',
                      es: 'completados / iniciados',
                      de: 'abgeschlossen / gestartet',
                      it: 'completati / avviati',
                      ru: 'завершено / начато',
                      fr: 'terminés / lancés'
                    },
                    lang7
                  )}
                </span>
              </article>

              <article className="e-obs-kpi-card">
                <span className="e-obs-kpi-label">
                  {pickLocale(
                    {
                      pt: 'Duração Mediana',
                      en: 'Median Duration',
                      es: 'Duración Mediana',
                      de: 'Mediandauer',
                      it: 'Durata Mediana',
                      ru: 'Медианная длительность',
                      fr: 'Durée médiane'
                    },
                    lang7
                  )}
                </span>
                <strong className="e-obs-kpi-val">{formatDuration(stats.medianDurationSeconds)}</strong>
                <span className="e-obs-kpi-sub">
                  {pickLocale({ pt: 'média', en: 'mean', es: 'media', de: 'Schnitt', it: 'media', ru: 'средн.', fr: 'moy.' }, lang7)}{' '}
                  {formatDuration(stats.meanDurationSeconds)}
                </span>
              </article>

              <article className="e-obs-kpi-card">
                <span className="e-obs-kpi-label">
                  {pickLocale(
                    {
                      pt: 'Autopercepção',
                      en: 'Self-Prediction',
                      es: 'Autopercepción',
                      de: 'Selbsteinschätzung',
                      it: 'Autopercezione',
                      ru: 'Самооценка',
                      fr: 'Auto-perception'
                    },
                    lang7
                  )}
                </span>
                <strong className="e-obs-kpi-val is-amber">
                  {pctFmt.format(stats.selfPrediction.avgCompatibility)}%
                </strong>
                <span className="e-obs-kpi-sub">
                  {pctFmt.format(stats.selfPrediction.exactMatchPct)}%{' '}
                  {pickLocale(
                    {
                      pt: 'acerto exato',
                      en: 'exact match',
                      es: 'acierto exacto',
                      de: 'Volltreffer',
                      it: 'corrispondenza esatta',
                      ru: 'точное совпадение',
                      fr: 'correspondance exacte'
                    },
                    lang7
                  )}{' '}
                  · n={intFmt.format(stats.selfPrediction.count)}
                </span>
              </article>
            </section>

            {/* Population 13D Cartography Grid */}
            <section
              className="e-obs-carto-grid"
              aria-label={pickLocale(
                {
                  pt: 'Cartografia média da população em 13 eixos',
                  en: 'Population 13-axis cartography',
                  es: 'Cartografía media de la población en 13 ejes',
                  de: '13-Achsen-Populationskartographie',
                  it: 'Cartografia media della popolazione su 13 assi',
                  ru: 'Средняя 13-мерная картография выборки',
                  fr: 'Cartographie moyenne sur 13 axes'
                },
                lang7
              )}
            >
              {/* Left: Live Radar13D */}
              <div className="e-obs-panel e-obs-radar-panel">
                <div className="e-obs-panel-head">
                  <div>
                    <p className="e-eyebrow">
                      {pickLocale(
                        {
                          pt: 'ASSINATURA MÉDIA 13D',
                          en: '13D MEAN SIGNATURE',
                          es: 'FIRMA MEDIA 13D',
                          de: '13D-MITTELWERTPROFIL',
                          it: 'FIRMA MEDIA 13D',
                          ru: 'СРЕДНЯЯ СИГНАТУРА 13D',
                          fr: 'SIGNATURE MOYENNE 13D'
                        },
                        lang7
                      )}
                    </p>
                    <h2>
                      {pickLocale(
                        {
                          pt: 'Perfil Médio vs. Centro Neutro',
                          en: 'Population Mean vs. 50% Neutral',
                          es: 'Perfil Medio vs. Centro Neutro',
                          de: 'Populationsmittel vs. 50 % Neutral',
                          it: 'Profilo Medio vs. Centro Neutro',
                          ru: 'Средний профиль vs. 50% нейтрали',
                          fr: 'Profil moyen vs. Neutre 50 %'
                        },
                        lang7
                      )}
                    </h2>
                  </div>
                </div>

                <div className="e-obs-radar-legend">
                  <span className="is-mean">
                    {pickLocale(
                      {
                        pt: 'Média observada',
                        en: 'Observed mean',
                        es: 'Media observada',
                        de: 'Beobachteter Mittelwert',
                        it: 'Media osservata',
                        ru: 'Наблюдаемое среднее',
                        fr: 'Moyenne observée'
                      },
                      lang7
                    )}
                  </span>
                  <span className="is-neutral">
                    {pickLocale(
                      {
                        pt: 'Referência neutra (50%)',
                        en: 'Neutral datum (50%)',
                        es: 'Referencia neutra (50%)',
                        de: 'Neutralreferenz (50 %)',
                        it: 'Riferimento neutro (50%)',
                        ru: 'Нейтральный уровень (50%)',
                        fr: 'Référence neutre (50 %)'
                      },
                      lang7
                    )}
                  </span>
                </div>

                <div className="e-obs-radar-stage">
                  <Radar13D
                    vector={meanVector}
                    compareVector={neutralVector}
                    axes={mergedAxes}
                    activeAxisIds={selectedAxisId ? [selectedAxisId] : []}
                    onSelectSpoke={(_idx, axisId) => setSelectedAxisId((prev) => (prev === axisId ? null : axisId))}
                    lang={lang7}
                    labelMode="code"
                    primaryLabel={pickLocale({ pt: 'Média', en: 'Mean', es: 'Media', de: 'Schnitt', it: 'Media', ru: 'Среднее', fr: 'Moyenne' }, lang7)}
                    compareLabel={pickLocale({ pt: 'Neutro', en: 'Neutral', es: 'Neutro', de: 'Neutral', it: 'Neutro', ru: 'Нейтрал.', fr: 'Neutre' }, lang7)}
                  />
                </div>

                <p className="e-obs-radar-hint">
                  {selectedAxisId
                    ? (() => {
                        const ax = axesById.get(selectedAxisId);
                        const stat = axesMeanMap.get(selectedAxisId);
                        if (!stat || stat.count === 0) {
                          return `${ax?.label ?? selectedAxisId}: ${pickLocale(
                            {
                              pt: 'Sem amostras registradas neste período (n=0).',
                              en: 'No samples recorded in this window (n=0).',
                              es: 'Sin muestras registradas en este período (n=0).',
                              de: 'Keine Stichproben in diesem Zeitraum (n=0).',
                              it: 'Nessun campione registrato in questo periodo (n=0).',
                              ru: 'Нет записей за этот период (n=0).',
                              fr: 'Aucun échantillon enregistré sur cette période (n=0).'
                            },
                            lang7
                          )}`;
                        }
                        const meanVal = pctFmt.format(stat.meanLeftPercent);
                        const sdVal = pctFmt.format(stat.stdDev);
                        return `${ax?.label ?? selectedAxisId}: ${meanVal}% ${ax?.leftPole ?? ''} · σ ±${sdVal} pp (n=${intFmt.format(stat.count)})`;
                      })()
                    : pickLocale(
                        {
                          pt: 'Clique em qualquer sigla do radar para inspecionar o eixo nos 4 macro-pilares.',
                          en: 'Click any radar code to highlight that axis across the 4 macro-pillars.',
                          es: 'Haz clic en cualquier sigla del radar para inspeccionar el eje en los 4 macro-pilares.',
                          de: 'Klicken Sie auf ein Radarkürzel, um die Achse in den 4 Makro-Säulen hervorzuheben.',
                          it: 'Clicca su una sigla del radar per evidenziare l’asse nei 4 macro-pilastri.',
                          ru: 'Нажмите на код на радаре, чтобы выделить ось в 4 макро-опорах.',
                          fr: 'Cliquez sur un code du radar pour inspecter l’axe dans les 4 macro-piliers.'
                        },
                        lang7
                      )}
                </p>

                {axisInsights && (
                  <div className="e-obs-radar-insights">
                    <div className="e-obs-insight-item">
                      <span>
                        {pickLocale(
                          {
                            pt: 'Cobertura 13D',
                            en: '13D Coverage',
                            es: 'Cobertura 13D',
                            de: '13D-Abdeckung',
                            it: 'Copertura 13D',
                            ru: 'Покрытие 13D',
                            fr: 'Couverture 13D'
                          },
                          lang7
                        )}
                      </span>
                      <strong>
                        {axisInsights.populatedCount}/{axisInsights.totalAxes}{' '}
                        {pickLocale({ pt: 'eixos', en: 'axes', es: 'ejes', de: 'Achsen', it: 'assi', ru: 'осей', fr: 'axes' }, lang7)}
                      </strong>
                    </div>
                    <div className="e-obs-insight-item">
                      <span>
                        {pickLocale(
                          {
                            pt: 'Maior dispersão (σ)',
                            en: 'Highest spread (σ)',
                            es: 'Mayor dispersión (σ)',
                            de: 'Größte Streuung (σ)',
                            it: 'Dispersione massima (σ)',
                            ru: 'Макс. разброс (σ)',
                            fr: 'Plus forte dispersion (σ)'
                          },
                          lang7
                        )}
                      </span>
                      <strong>
                        {axisInsights.mostPolarized
                          ? `${axisInsights.mostPolarized.label} (±${pctFmt.format(axisInsights.mostPolarized.stdDev)})`
                          : '—'}
                      </strong>
                    </div>
                    <div className="e-obs-insight-item">
                      <span>
                        {pickLocale(
                          {
                            pt: 'Maior consenso',
                            en: 'Tightest consensus',
                            es: 'Mayor consenso',
                            de: 'Stärkster Konsens',
                            it: 'Consenso più stretto',
                            ru: 'Наибольший консенсус',
                            fr: 'Plus fort consensus'
                          },
                          lang7
                        )}
                      </span>
                      <strong>
                        {axisInsights.mostConsensual
                          ? `${axisInsights.mostConsensual.label} (±${pctFmt.format(axisInsights.mostConsensual.stdDev)})`
                          : '—'}
                      </strong>
                    </div>
                  </div>
                )}
              </div>

              {/* Right: 4 Macro-Pillar Mean Sliders (All 13 Axes) */}
              <div className="e-obs-panel e-obs-pillars-panel">
                <div className="e-obs-panel-head">
                  <div>
                    <p className="e-eyebrow">
                      {pickLocale(
                        {
                          pt: '4 MACRO-PILARES · 13 EIXOS',
                          en: '4 MACRO-PILLARS · 13 AXES',
                          es: '4 MACRO-PILARES · 13 EJES',
                          de: '4 MAKRO-SÄULEN · 13 ACHSEN',
                          it: '4 MACRO-PILASTRI · 13 ASSI',
                          ru: '4 МАКРО-ОПОРЫ · 13 ОСЕЙ',
                          fr: '4 MACRO-PILIERS · 13 AXES'
                        },
                        lang7
                      )}
                    </p>
                    <h2>
                      {pickLocale(
                        {
                          pt: 'Médias e Dispersão por Eixo',
                          en: 'Axis Means & Dispersion (σ)',
                          es: 'Medias y Dispersión por Eje (σ)',
                          de: 'Achsenmittel & Streuung (σ)',
                          it: 'Medie e Dispersione per Asse (σ)',
                          ru: 'Средние и разброс по осям (σ)',
                          fr: 'Moyennes et dispersion par axe (σ)'
                        },
                        lang7
                      )}
                    </h2>
                  </div>
                </div>

                <div className="e-obs-pillars-grid">
                  {AXIS_PILLARS.map((pillar) => (
                    <div className="e-obs-pillar-card" key={pillar.id}>
                      <div className="e-obs-pillar-head">
                        <span className="e-obs-pillar-roman">{pillar.roman}</span>
                        <h3>{getPillarText(pillar, lang7).label}</h3>
                      </div>

                      <div className="e-obs-axis-list">
                        {pillar.axisIds.map((axisId) => {
                          const ax = axesById.get(axisId);
                          const stat = axesMeanMap.get(axisId);
                          const count = stat?.count ?? 0;
                          const hasData = count > 0;
                          const isLowSample = hasData && count < (stats?.kAnonymityThreshold ?? 5);
                          const meanLeft = hasData ? Math.max(0, Math.min(100, stat?.meanLeftPercent ?? 50)) : 50;
                          const meanRight = 100 - meanLeft;
                          const stdDev = stat?.stdDev ?? 0;
                          const leftWins = meanLeft >= 50;
                          const spread = hasData ? Math.max(2, Math.abs(meanLeft - 50)) : 0;
                          const markerPos = Math.max(3, Math.min(97, 100 - meanLeft));
                          const code = AXIS_SHORT_CODE[axisId] ?? axisId.slice(0, 3).toUpperCase();
                          const isSelected = selectedAxisId === axisId;

                          return (
                            <button
                              key={axisId}
                              type="button"
                              aria-pressed={isSelected}
                              className={`e-obs-axis-row ${isSelected ? 'is-selected' : ''} ${!hasData ? 'is-empty' : ''}`}
                              onClick={() => setSelectedAxisId((prev) => (prev === axisId ? null : axisId))}
                            >
                              <span className="e-obs-axis-head">
                                <span className="e-hud-axis-title">
                                  <span className="e-hud-axis-code">{code}</span>
                                  <span className="e-obs-axis-name">{ax?.label ?? axisId}</span>
                                </span>
                                <span className="e-obs-axis-metrics">
                                  {hasData ? (
                                    <>
                                      <b className={leftWins ? 'is-left' : 'is-right'}>
                                        {pctFmt.format(leftWins ? meanLeft : meanRight)}%
                                      </b>
                                      <small
                                        title={pickLocale(
                                          {
                                            pt: 'Desvio padrão',
                                            en: 'Standard deviation',
                                            es: 'Desviación estándar',
                                            de: 'Standardabweichung',
                                            it: 'Deviazione standard',
                                            ru: 'Стандартное отклонение',
                                            fr: 'Écart-type'
                                          },
                                          lang7
                                        )}
                                      >
                                        σ ±{pctFmt.format(stdDev)}
                                      </small>
                                    </>
                                  ) : (
                                    <>
                                      <b className="is-muted">—</b>
                                      <small>
                                        {pickLocale(
                                          {
                                            pt: 'sem dados',
                                            en: 'no data',
                                            es: 'sin datos',
                                            de: 'keine Daten',
                                            it: 'nessun dato',
                                            ru: 'нет данных',
                                            fr: 'aucune donnée'
                                          },
                                          lang7
                                        )}
                                      </small>
                                    </>
                                  )}
                                </span>
                              </span>

                              <span className="e-hud-bitrack" aria-hidden="true">
                                {hasData && (
                                  <>
                                    <span
                                      className={leftWins ? 'e-hud-bfill is-left' : 'e-hud-bfill is-right'}
                                      style={
                                        leftWins
                                          ? { right: '50%', width: `${spread}%` }
                                          : { left: '50%', width: `${spread}%` }
                                      }
                                    />
                                    <span className="e-hud-needle" style={{ left: `${markerPos}%` }} />
                                  </>
                                )}
                                <span className="e-hud-mid" />
                              </span>

                              <span className="e-obs-axis-poles">
                                <span className={hasData && leftWins ? 'is-win' : undefined}>
                                  {hasData ? `${ax?.leftPole ?? ''} (${Math.round(meanLeft)}%)` : ax?.leftPole ?? ''}
                                </span>
                                <span className={`e-obs-axis-n ${isLowSample ? 'is-low' : ''}`}>
                                  {isLowSample
                                    ? `n=${intFmt.format(count)} · ${pickLocale({ pt: 'baixa', en: 'low', es: 'baja', de: 'gering', it: 'bassa', ru: 'мало', fr: 'faible' }, lang7)}`
                                    : `n=${intFmt.format(count)}`}
                                </span>
                                <span className={hasData && !leftWins ? 'is-win' : undefined}>
                                  {hasData ? `${ax?.rightPole ?? ''} (${Math.round(meanRight)}%)` : ax?.rightPole ?? ''}
                                </span>
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Distributions Grid */}
            <section
              className="e-obs-dist-grid"
              aria-label={pickLocale(
                {
                  pt: 'Distribuições e atividade',
                  en: 'Distributions and activity',
                  es: 'Distribuciones y actividad',
                  de: 'Verteilungen und Aktivität',
                  it: 'Distribuzioni e attività',
                  ru: 'Распределения и активность',
                  fr: 'Distributions et activité'
                },
                lang7
              )}
            >
              {/* Top Ideologies */}
              <article className="e-obs-panel">
                <div className="e-obs-panel-head">
                  <div>
                    <p className="e-eyebrow">
                      {pickLocale(
                        {
                          pt: 'RESULTADOS FREQUENTES',
                          en: 'TOP MATCHES',
                          es: 'RESULTADOS FRECUENTES',
                          de: 'HÄUFIGSTE TREFFER',
                          it: 'RISULTATI FREQUENTI',
                          ru: 'ЧАСТЫЕ РЕЗУЛЬТАТЫ',
                          fr: 'RÉSULTATS FRÉQUENTS'
                        },
                        lang7
                      )}
                    </p>
                    <h3>
                      {pickLocale(
                        {
                          pt: 'Ideologias Mais Frequentes',
                          en: 'Most Frequent Ideologies',
                          es: 'Ideologías Más Frecuentes',
                          de: 'Häufigste Ideologien',
                          it: 'Ideologie Più Frequenti',
                          ru: 'Самые частые идеологии',
                          fr: 'Idéologies les plus fréquentes'
                        },
                        lang7
                      )}
                    </h3>
                  </div>
                </div>
                {stats.topIdeologies.length === 0 ? (
                  <p className="e-obs-card-empty">
                    {pickLocale({ pt: 'Sem dados suficientes.', en: 'Insufficient data.', es: 'Datos insuficientes.', de: 'Unzureichende Daten.', it: 'Dati insufficienti.', ru: 'Недостаточно данных.', fr: 'Données insuffisantes.' }, lang7)}
                  </p>
                ) : (
                  <ul className="e-obs-meter-list">
                    {stats.topIdeologies.map((item) => {
                      const entry = catalogMaps.ideologies.get(item.id);
                      const displayName = entry?.name ?? (item.id === 'other' ? bucketLabel(item.id, lang7) : prettifySlug(item.id));
                      const color = entry ? resolveIdeologyColor(entry.category).base : '#2DD4BF';
                      const widthPct = Math.max(3, Math.min(100, item.pct));
                      return (
                        <li className="e-obs-meter-item" key={item.id}>
                          <div className="e-obs-meter-top">
                            <span className="e-obs-meter-name">
                              <span className="e-obs-dot" style={{ background: color }} aria-hidden="true" />
                              {entry ? (
                                <a href={`${base}/ideologies/${item.id}`}>{displayName}</a>
                              ) : (
                                <span>{displayName}</span>
                              )}
                            </span>
                            <span className="e-obs-meter-stat">
                              <b>{pctFmt.format(item.pct)}%</b>
                              <small>({intFmt.format(item.count)})</small>
                            </span>
                          </div>
                          <div className="e-obs-meter-track" aria-hidden="true">
                            <span style={{ width: `${widthPct}%`, background: color } as CSSProperties} />
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </article>

              {/* Political Spectra */}
              <article className="e-obs-panel">
                <div className="e-obs-panel-head">
                  <div>
                    <p className="e-eyebrow">
                      {pickLocale(
                        {
                          pt: 'ESPECTRO POLÍTICO',
                          en: 'POLITICAL SPECTRUM',
                          es: 'ESPECTRO POLÍTICO',
                          de: 'POLITISCHES SPEKTRUM',
                          it: 'SPETTRO POLITICO',
                          ru: 'ПОЛИТИЧЕСКИЙ СПЕКТР',
                          fr: 'SPECTRE POLITIQUE'
                        },
                        lang7
                      )}
                    </p>
                    <h3>
                      {pickLocale(
                        {
                          pt: 'Distribuição por Espectro',
                          en: 'Distribution by Spectrum',
                          es: 'Distribución por Espectro',
                          de: 'Verteilung nach Spektrum',
                          it: 'Distribuzione per Spettro',
                          ru: 'Распределение по спектру',
                          fr: 'Distribution par spectre'
                        },
                        lang7
                      )}
                    </h3>
                  </div>
                </div>
                {stats.spectra.length === 0 ? (
                  <p className="e-obs-card-empty">
                    {pickLocale({ pt: 'Sem dados suficientes.', en: 'Insufficient data.', es: 'Datos insuficientes.', de: 'Unzureichende Daten.', it: 'Dati insufficienti.', ru: 'Недостаточно данных.', fr: 'Données insuffisantes.' }, lang7)}
                  </p>
                ) : (
                  <ul className="e-obs-meter-list">
                    {stats.spectra.map((item) => {
                      const color = resolveIdeologyColor(item.category).base;
                      const widthPct = Math.max(3, Math.min(100, item.pct));
                      return (
                        <li className="e-obs-meter-item" key={item.category}>
                          <div className="e-obs-meter-top">
                            <span className="e-obs-meter-name">
                              <span className="e-obs-dot" style={{ background: color }} aria-hidden="true" />
                              <span>{bucketLabel(item.category, lang7)}</span>
                            </span>
                            <span className="e-obs-meter-stat">
                              <b>{pctFmt.format(item.pct)}%</b>
                              <small>({intFmt.format(item.count)})</small>
                            </span>
                          </div>
                          <div className="e-obs-meter-track" aria-hidden="true">
                            <span style={{ width: `${widthPct}%`, background: color }} />
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </article>

              {/* Top Countries & Personalities */}
              <article className="e-obs-panel">
                <div className="e-obs-panel-head">
                  <div>
                    <p className="e-eyebrow">
                      {pickLocale(
                        {
                          pt: 'REFERÊNCIAS EMPÍRICAS',
                          en: 'EMPIRICAL REFERENCES',
                          es: 'REFERENCIAS EMPÍRICAS',
                          de: 'EMPIRISCHE REFERENZEN',
                          it: 'RIFERIMENTI EMPIRICI',
                          ru: 'ЭМПИРИЧЕСКИЕ ОРИЕНТИРЫ',
                          fr: 'RÉFÉRENCES EMPIRIQUES'
                        },
                        lang7
                      )}
                    </p>
                    <h3>
                      {pickLocale(
                        {
                          pt: 'Países Mais Compatíveis',
                          en: 'Top Compatible Countries',
                          es: 'Países Más Compatibles',
                          de: 'Kompatibelste Länder',
                          it: 'Paesi Più Compatibili',
                          ru: 'Наиболее близкие страны',
                          fr: 'Pays les plus compatibles'
                        },
                        lang7
                      )}
                    </h3>
                  </div>
                </div>
                {stats.topCountries.length === 0 ? (
                  <p className="e-obs-card-empty">
                    {pickLocale({ pt: 'Sem dados suficientes.', en: 'Insufficient data.', es: 'Datos insuficientes.', de: 'Unzureichende Daten.', it: 'Dati insufficienti.', ru: 'Недостаточно данных.', fr: 'Données insuffisantes.' }, lang7)}
                  </p>
                ) : (
                  <ul className="e-obs-meter-list">
                    {stats.topCountries.map((item) => {
                      const entry = catalogMaps.countries.get(item.id);
                      const displayName = entry?.name ?? (item.id === 'other' ? bucketLabel(item.id, lang7) : prettifySlug(item.id));
                      return (
                        <li className="e-obs-meter-item" key={item.id}>
                          <div className="e-obs-meter-top">
                            <span className="e-obs-meter-name">
                              {entry ? (
                                <a href={`${base}/countries/${item.id}`}>{displayName}</a>
                              ) : (
                                <span>{displayName}</span>
                              )}
                            </span>
                            <span className="e-obs-meter-stat">
                              <b>{pctFmt.format(item.pct)}%</b>
                              <small>({intFmt.format(item.count)})</small>
                            </span>
                          </div>
                          <div className="e-obs-meter-track" aria-hidden="true">
                            <span style={{ width: `${Math.max(3, Math.min(100, item.pct))}%` }} />
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </article>

              <article className="e-obs-panel">
                <div className="e-obs-panel-head">
                  <div>
                    <p className="e-eyebrow">
                      {pickLocale(
                        {
                          pt: 'FIGURAS HISTÓRICAS & ATUAIS',
                          en: 'HISTORICAL & CURRENT FIGURES',
                          es: 'FIGURAS HISTÓRICAS Y ACTUALES',
                          de: 'HISTORISCHE & AKTUELLE FIGUREN',
                          it: 'FIGURE STORICHE E ATTUALI',
                          ru: 'ИСТОРИЧЕСКИЕ И СОВРЕМЕННЫЕ ФИГУРЫ',
                          fr: 'FIGURES HISTORIQUES & ACTUELLES'
                        },
                        lang7
                      )}
                    </p>
                    <h3>
                      {pickLocale(
                        {
                          pt: 'Personalidades Mais Compatíveis',
                          en: 'Top Compatible Personalities',
                          es: 'Personalidades Más Compatibles',
                          de: 'Kompatibelste Persönlichkeiten',
                          it: 'Personalità Più Compatibili',
                          ru: 'Наиболее близкие деятели',
                          fr: 'Personnalités les plus compatibles'
                        },
                        lang7
                      )}
                    </h3>
                  </div>
                </div>
                {stats.topPersonalities.length === 0 ? (
                  <p className="e-obs-card-empty">
                    {pickLocale({ pt: 'Sem dados suficientes.', en: 'Insufficient data.', es: 'Datos insuficientes.', de: 'Unzureichende Daten.', it: 'Dati insufficienti.', ru: 'Недостаточно данных.', fr: 'Données insuffisantes.' }, lang7)}
                  </p>
                ) : (
                  <ul className="e-obs-meter-list">
                    {stats.topPersonalities.map((item) => {
                      const entry = catalogMaps.personalities.get(item.id);
                      const displayName = entry?.name ?? (item.id === 'other' ? bucketLabel(item.id, lang7) : prettifySlug(item.id));
                      return (
                        <li className="e-obs-meter-item" key={item.id}>
                          <div className="e-obs-meter-top">
                            <span className="e-obs-meter-name">
                              {entry ? (
                                <a href={`${base}/personalities/${item.id}`}>{displayName}</a>
                              ) : (
                                <span>{displayName}</span>
                              )}
                            </span>
                            <span className="e-obs-meter-stat">
                              <b>{pctFmt.format(item.pct)}%</b>
                              <small>({intFmt.format(item.count)})</small>
                            </span>
                          </div>
                          <div className="e-obs-meter-track" aria-hidden="true">
                            <span className="is-amber" style={{ width: `${Math.max(3, Math.min(100, item.pct))}%` }} />
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </article>

              {/* Daily Activity Chart */}
              <article className="e-obs-panel e-obs-panel-wide">
                <div className="e-obs-panel-head e-obs-panel-head--row">
                  <div>
                    <p className="e-eyebrow">
                      {pickLocale(
                        { pt: 'SÉRIE TEMPORAL', en: 'TIME SERIES', es: 'SERIE TEMPORAL', de: 'ZEITREIHE', it: 'SERIE TEMPORALE', ru: 'ВРЕМЕННОЙ РЯД', fr: 'SÉRIE TEMPORELLE' },
                        lang7
                      )}
                    </p>
                    <h3>
                      {pickLocale(
                        {
                          pt: 'Atividade Diária (Inícios vs. Conclusões)',
                          en: 'Daily Activity (Starts vs. Completes)',
                          es: 'Actividad Diaria (Inicios vs. Finalizaciones)',
                          de: 'Tägliche Aktivität (Starts vs. Abschlüsse)',
                          it: 'Attività Giornaliera (Avvii vs. Completamenti)',
                          ru: 'Активность по дням (Начато vs. Завершено)',
                          fr: 'Activité quotidienne (Lancements vs. Fins)'
                        },
                        lang7
                      )}
                    </h3>
                  </div>
                  <div className="e-obs-chart-legend">
                    <span className="is-starts">
                      {pickLocale({ pt: 'Inícios', en: 'Starts', es: 'Inicios', de: 'Starts', it: 'Avvii', ru: 'Начато', fr: 'Lancements' }, lang7)}
                    </span>
                    <span className="is-completes">
                      {pickLocale({ pt: 'Conclusões', en: 'Completes', es: 'Finalizaciones', de: 'Abschlüsse', it: 'Completamenti', ru: 'Завершено', fr: 'Fins' }, lang7)}
                    </span>
                  </div>
                </div>

                {stats.dailySeries.length === 0 ? (
                  <p className="e-obs-card-empty">
                    {pickLocale(
                      {
                        pt: 'Sem série diária disponível.',
                        en: 'No daily series available.',
                        es: 'No hay serie diaria disponible.',
                        de: 'Keine tägliche Zeitreihe verfügbar.',
                        it: 'Nessuna serie giornaliera disponibile.',
                        ru: 'Дневной ряд недоступен.',
                        fr: 'Aucune série quotidienne disponible.'
                      },
                      lang7
                    )}
                  </p>
                ) : (
                  <div className="e-obs-daily-wrap">
                    <div
                      className="e-obs-daily-bars"
                      role="group"
                      aria-label={pickLocale(
                        {
                          pt: 'Gráfico de barras diário comparando testes iniciados e concluídos',
                          en: 'Daily bar chart comparing quiz starts and completions',
                          es: 'Gráfico diario comparando cuestionarios iniciados y completados',
                          de: 'Tägliches Balkendiagramm: gestartete vs. abgeschlossene Tests',
                          it: 'Grafico giornaliero tra test avviati e completati',
                          ru: 'Дневная диаграмма начатых и завершённых тестов',
                          fr: 'Graphique quotidien des tests lancés et terminés'
                        },
                        lang7
                      )}
                    >
                      {stats.dailySeries.map((day, idx) => {
                        const startsH = Math.max(day.starts > 0 ? 6 : 0, Math.round((day.starts / dailyMax) * 100));
                        const completesH = Math.max(
                          day.completes > 0 ? 6 : 0,
                          Math.round((day.completes / dailyMax) * 100)
                        );
                        const showLabel =
                          stats.dailySeries.length <= 14 ||
                          idx === 0 ||
                          idx === stats.dailySeries.length - 1 ||
                          idx % Math.ceil(stats.dailySeries.length / 7) === 0;
                        const startsLbl = pickLocale({ pt: 'Inícios', en: 'Starts', es: 'Inicios', de: 'Starts', it: 'Avvii', ru: 'Начато', fr: 'Lancements' }, lang7);
                        const completesLbl = pickLocale({ pt: 'Conclusões', en: 'Completes', es: 'Finalizaciones', de: 'Abschlüsse', it: 'Completamenti', ru: 'Завершено', fr: 'Fins' }, lang7);
                        const labelText = `${day.date} · ${startsLbl}: ${day.starts} · ${completesLbl}: ${day.completes}`;
                        return (
                          <button
                            type="button"
                            className="e-obs-day-col"
                            key={day.date}
                            aria-label={labelText}
                            title={labelText}
                          >
                            <span className="e-obs-day-pair">
                              <span className="e-obs-day-bar is-starts" style={{ height: `${startsH}%` }} />
                              <span className="e-obs-day-bar is-completes" style={{ height: `${completesH}%` }} />
                            </span>
                            <span className="e-obs-day-date">{showLabel ? day.date.slice(5) : ''}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </article>

              {/* Formats */}
              <article className="e-obs-panel">
                <div className="e-obs-panel-head">
                  <div>
                    <p className="e-eyebrow">
                      {pickLocale({ pt: 'CALIBRAÇÃO', en: 'CALIBRATION', es: 'CALIBRACIÓN', de: 'KALIBRIERUNG', it: 'CALIBRAZIONE', ru: 'КАЛИБРОВКА', fr: 'CALIBRATION' }, lang7)}
                    </p>
                    <h3>
                      {pickLocale({ pt: 'Formatos Escolhidos', en: 'Quiz Formats', es: 'Formatos Elegidos', de: 'Gewählte Formate', it: 'Formati Scelti', ru: 'Выбранные форматы', fr: 'Formats choisis' }, lang7)}
                    </h3>
                  </div>
                </div>
                {stats.variants.length === 0 ? (
                  <p className="e-obs-card-empty">
                    {pickLocale({ pt: 'Sem dados suficientes.', en: 'Insufficient data.', es: 'Datos insuficientes.', de: 'Unzureichende Daten.', it: 'Dati insufficienti.', ru: 'Недостаточно данных.', fr: 'Données insuffisantes.' }, lang7)}
                  </p>
                ) : (
                  <ul className="e-obs-meter-list">
                    {stats.variants.map((item) => (
                      <li className="e-obs-meter-item" key={item.variant}>
                        <div className="e-obs-meter-top">
                          <span className="e-obs-meter-name">{variantDisplayLabel(item.variant, lang7)}</span>
                          <span className="e-obs-meter-stat">
                            <b>{pctFmt.format(item.pct)}%</b>
                            <small>({intFmt.format(item.count)})</small>
                          </span>
                        </div>
                        <div className="e-obs-meter-track" aria-hidden="true">
                          <span style={{ width: `${Math.max(3, Math.min(100, item.pct))}%` }} />
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </article>

              {/* Devices / OS / Browser */}
              <article className="e-obs-panel">
                <div className="e-obs-panel-head e-obs-panel-head--row">
                  <div>
                    <p className="e-eyebrow">
                      {pickLocale(
                        { pt: 'TELEMETRIA TÉCNICA', en: 'CLIENT ENVIRONMENT', es: 'ENTORNO DEL CLIENTE', de: 'CLIENT-UMGEBUNG', it: 'AMBIENTE CLIENT', ru: 'КЛИЕНТСКАЯ СРЕДА', fr: 'ENVIRONNEMENT CLIENT' },
                        lang7
                      )}
                    </p>
                    <h3>
                      {pickLocale(
                        { pt: 'Dispositivos & Navegadores', en: 'Devices & Browsers', es: 'Dispositivos y Navegadores', de: 'Geräte & Browser', it: 'Dispositivi e Browser', ru: 'Устройства и браузеры', fr: 'Appareils & Navigateurs' },
                        lang7
                      )}
                    </h3>
                  </div>
                  <div
                    className="e-obs-subtabs"
                    role="tablist"
                    aria-label={pickLocale(
                      { pt: 'Dimensão técnica', en: 'Device dimension', es: 'Dimensión técnica', de: 'Technische Dimension', it: 'Dimensione tecnica', ru: 'Технический срез', fr: 'Dimension technique' },
                      lang7
                    )}
                  >
                    {(
                      [
                        ['type', pickLocale({ pt: 'Tipo', en: 'Type', es: 'Tipo', de: 'Typ', it: 'Tipo', ru: 'Тип', fr: 'Type' }, lang7)],
                        ['os', 'OS'],
                        ['browser', pickLocale({ pt: 'Nav.', en: 'Browser', es: 'Nav.', de: 'Browser', it: 'Browser', ru: 'Браузер', fr: 'Nav.' }, lang7)]
                      ] as const
                    ).map(([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        role="tab"
                        aria-selected={deviceTab === key}
                        className={`e-obs-subtab ${deviceTab === key ? 'is-active' : ''}`}
                        onClick={() => setDeviceTab(key)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {activeDevices.length === 0 ? (
                  <p className="e-obs-card-empty">
                    {pickLocale({ pt: 'Sem dados suficientes.', en: 'Insufficient data.', es: 'Datos insuficientes.', de: 'Unzureichende Daten.', it: 'Dati insufficienti.', ru: 'Недостаточно данных.', fr: 'Données insuffisantes.' }, lang7)}
                  </p>
                ) : (
                  <ul className="e-obs-meter-list">
                    {activeDevices.map((item) => (
                      <li className="e-obs-meter-item" key={item.label}>
                        <div className="e-obs-meter-top">
                          <span className="e-obs-meter-name">{bucketLabel(item.label, lang7)}</span>
                          <span className="e-obs-meter-stat">
                            <b>{pctFmt.format(item.pct)}%</b>
                            <small>({intFmt.format(item.count)})</small>
                          </span>
                        </div>
                        <div className="e-obs-meter-track" aria-hidden="true">
                          <span style={{ width: `${Math.max(3, Math.min(100, item.pct))}%` }} />
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </article>

              {/* Regions / Languages */}
              <article className="e-obs-panel">
                <div className="e-obs-panel-head e-obs-panel-head--row">
                  <div>
                    <p className="e-eyebrow">
                      {pickLocale(
                        { pt: 'ORIGEM AGREGADA', en: 'AGGREGATED ORIGIN', es: 'ORIGEN AGREGADO', de: 'AGGREGIERTE HERKUNFT', it: 'ORIGINE AGGREGATA', ru: 'ГЕОГРАФИЯ И ЯЗЫКИ', fr: 'ORIGINE AGRÉGÉE' },
                        lang7
                      )}
                    </p>
                    <h3>
                      {pickLocale(
                        { pt: 'Regiões & Idiomas', en: 'Regions & Languages', es: 'Regiones e Idiomas', de: 'Regionen & Sprachen', it: 'Regioni e Lingue', ru: 'Регионы и языки', fr: 'Régions & Langues' },
                        lang7
                      )}
                    </h3>
                  </div>
                  <div
                    className="e-obs-subtabs"
                    role="tablist"
                    aria-label={pickLocale(
                      { pt: 'Dimensão regional', en: 'Region dimension', es: 'Dimensión regional', de: 'Regionale Dimension', it: 'Dimensione regionale', ru: 'Региональный срез', fr: 'Dimension régionale' },
                      lang7
                    )}
                  >
                    {(
                      [
                        ['countries', pickLocale({ pt: 'Países', en: 'Countries', es: 'Países', de: 'Länder', it: 'Paesi', ru: 'Страны', fr: 'Pays' }, lang7)],
                        ['languages', pickLocale({ pt: 'Idiomas', en: 'Languages', es: 'Idiomas', de: 'Sprachen', it: 'Lingue', ru: 'Языки', fr: 'Langues' }, lang7)]
                      ] as const
                    ).map(([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        role="tab"
                        aria-selected={regionTab === key}
                        className={`e-obs-subtab ${regionTab === key ? 'is-active' : ''}`}
                        onClick={() => setRegionTab(key)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {activeRegions.length === 0 ? (
                  <p className="e-obs-card-empty">
                    {pickLocale({ pt: 'Sem dados suficientes.', en: 'Insufficient data.', es: 'Datos insuficientes.', de: 'Unzureichende Daten.', it: 'Dati insufficienti.', ru: 'Недостаточно данных.', fr: 'Données insuffisantes.' }, lang7)}
                  </p>
                ) : (
                  <ul className="e-obs-meter-list">
                    {activeRegions.map((item) => (
                      <li className="e-obs-meter-item" key={item.label}>
                        <div className="e-obs-meter-top">
                          <span className="e-obs-meter-name">{bucketLabel(item.label, lang7)}</span>
                          <span className="e-obs-meter-stat">
                            <b>{pctFmt.format(item.pct)}%</b>
                            <small>({intFmt.format(item.count)})</small>
                          </span>
                        </div>
                        <div className="e-obs-meter-track" aria-hidden="true">
                          <span className="is-amber" style={{ width: `${Math.max(3, Math.min(100, item.pct))}%` }} />
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            </section>
          </>
        )}
      </div>
    </main>
  );
}
