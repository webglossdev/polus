import { useCallback, useEffect, useMemo, useState, type CSSProperties } from 'react';
import { HOME_AXES } from '../../data/homeAxes';
import { INTL_LOCALE, LANG, langPrefix, t } from '../../i18n';
import { localFetchCompareCatalog } from '../../services/localEngine';
import type { Axis, CompareItem, QuizVariant } from '../../types/quiz';
import { AXIS_PILLARS, AXIS_SHORT_CODE } from '../../utils/axisPillars';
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

const PERIOD_OPTIONS: Array<{ value: DaysFilter; pt: string; en: string }> = [
  { value: '7', pt: '7 dias', en: '7 days' },
  { value: '30', pt: '30 dias', en: '30 days' },
  { value: '90', pt: '90 dias', en: '90 days' },
  { value: 'all', pt: 'Tudo', en: 'All time' }
];

const VARIANT_OPTIONS: Array<{ value: VariantFilter; pt: string; en: string }> = [
  { value: 'all', pt: 'Todos', en: 'All' },
  { value: 'short', pt: '39+4', en: '39+4' },
  { value: 'extended', pt: '52+5', en: '52+5' },
  { value: 'extreme', pt: '260+6', en: '260+6' }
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

function storageBadgeLabel(source: TelemetryStorageSource | null, isPt: boolean): string {
  if (source === 'redis') return 'Vercel KV';
  if (source === 'local-ndjson') return 'Local NDJSON';
  if (source === 'empty') return isPt ? 'Sem registros' : 'Empty store';
  return isPt ? 'Conectando...' : 'Connecting...';
}

function variantDisplayLabel(variant: 'short' | 'extended' | 'extreme', isPt: boolean): string {
  if (variant === 'short') return isPt ? 'Rápido · 39+4' : 'Quick · 39+4';
  if (variant === 'extended') return isPt ? 'Padrão · 52+5' : 'Standard · 52+5';
  return isPt ? 'Auditoria · 260+6' : 'Full Audit · 260+6';
}

function bucketLabel(raw: string, isPt: boolean): string {
  const norm = raw.trim().toLowerCase();
  if (norm === 'other' || norm === 'outros' || norm === 'outras') return isPt ? 'Outros' : 'Other';
  if (norm === 'suppressed' || norm === 'suprimido') return isPt ? 'Suprimido (k < 5)' : 'Suppressed (k < 5)';
  if (norm === 'unknown' || norm === 'desconhecido') return isPt ? 'Desconhecido' : 'Unknown';
  if (norm === 'desktop') return 'Desktop';
  if (norm === 'mobile') return isPt ? 'Celular' : 'Mobile';
  if (norm === 'tablet') return 'Tablet';
  if (norm === 'centro' || norm === 'center' || norm === 'centre') return isPt ? 'Centro' : 'Center';
  if (norm === 'esquerda' || norm === 'left') return isPt ? 'Esquerda' : 'Left';
  if (norm === 'direita' || norm === 'right') return isPt ? 'Direita' : 'Right';
  if (norm === 'centro-esquerda' || norm === 'center-left') return isPt ? 'Centro-Esquerda' : 'Center-Left';
  if (norm === 'centro-direita' || norm === 'center-right') return isPt ? 'Centro-Direita' : 'Center-Right';
  if (norm === 'esquerda radical' || norm === 'radical left' || norm === 'far-left') {
    return isPt ? 'Esquerda Radical' : 'Radical Left';
  }
  if (norm === 'extrema direita' || norm === 'far-right' || norm === 'far right') {
    return isPt ? 'Extrema Direita' : 'Far-Right';
  }
  if (norm === 'terceira posição' || norm === 'terceira posicao' || norm === 'third position') {
    return isPt ? 'Terceira Posição' : 'Third Position';
  }
  if (norm === 'libertário' || norm === 'libertario' || norm === 'libertarian') {
    return isPt ? 'Libertário' : 'Libertarian';
  }
  if (norm === 'anarquismo' || norm === 'anarchist' || norm === 'anarquista') {
    return isPt ? 'Anarquismo' : 'Anarchism';
  }
  return raw;
}

export function TelemetryDashboardPage({
  axes,
  onBackHome,
  onNavigateLegal,
  onStartQuiz
}: TelemetryDashboardPageProps) {
  const isPt = LANG === 'pt';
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
          throw new Error(isPt ? 'Resposta inválida do servidor.' : 'Invalid server response.');
        }
        setPayload(json);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        const msg = err instanceof Error ? err.message : String(err);
        setError(
          msg ||
            (isPt
              ? 'Não foi possível carregar os agregados de telemetria.'
              : 'Could not load telemetry aggregates.')
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [days, variant, reloadTick, isPt]);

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
          message: isPt ? 'Informe o token Bearer administrativo.' : 'Enter the admin Bearer token.'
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
            message: isPt
              ? `Não autorizado (${res.status}): token Bearer inválido ou sem permissão.`
              : `Unauthorized (${res.status}): invalid or rejected Bearer token.`
          });
          return;
        }
        if (res.status === 503) {
          setAdminFeedback({
            tone: 'error',
            message: isPt
              ? 'Exportação bruta indisponível (503): token administrativo não configurado no servidor.'
              : 'Raw export unavailable (503): admin token is not configured on the server.'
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
        setAdminFeedback({
          tone: 'ok',
          message: isPt
            ? `Exportação ${format.toUpperCase()} concluída.`
            : `${format.toUpperCase()} export downloaded.`
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        setAdminFeedback({
          tone: 'error',
          message: msg || (isPt ? 'Falha de rede na exportação.' : 'Network error during export.')
        });
      } finally {
        setAdminBusy(null);
      }
    },
    [adminToken, isPt]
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
                {BREADCRUMB_HOME[LANG]}
              </button>
              <span aria-hidden="true">/</span>
              <span>{isPt ? 'Observatório de Dados' : 'Data Observatory'}</span>
            </nav>
            <div className="e-obs-dash-badges">
              <span className="e-crumb-tag">
                {isPt ? 'LGPD ART. 12 · ANÔNIMO' : 'LGPD ART. 12 · ANONYMOUS'}
              </span>
              <span
                className={`e-obs-source-badge ${source === 'redis' ? 'is-kv' : source === 'local-ndjson' ? 'is-ndjson' : 'is-empty'}`}
              >
                <span className="e-obs-source-dot" aria-hidden="true" />
                {storageBadgeLabel(source, isPt)}
              </span>
            </div>
          </div>

          <h1>{isPt ? 'Observatório Público de Dados 13D' : '13D Public Data Observatory'}</h1>
          <p className="e-obs-dash-lead">
            {isPt ? (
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
            ) : (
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
            )}
          </p>

          {formattedUpdatedAt && (
            <p className="e-obs-dash-updated">
              {isPt ? 'Última agregação:' : 'Last aggregated:'} <time dateTime={stats?.updatedAt}>{formattedUpdatedAt}</time>
            </p>
          )}
        </header>

        {/* TSE / LGPD Notice Strip */}
        <aside
          className={`e-obs-notice ${stats?.lowSampleNotice || axisInsights?.hasSparseAxes ? 'has-warning' : ''}`}
          role="note"
          aria-label={isPt ? 'Aviso metodológico e LGPD' : 'Methodological and LGPD notice'}
        >
          <div className="e-obs-notice-main">
            <span className="e-obs-notice-kicker">
              {isPt ? 'TRANSPARÊNCIA ESTATÍSTICA · LEI Nº 9.504/1997 & LGPD ART. 12' : 'STATISTICAL NOTICE · LGPD ART. 12'}
            </span>
            <p>
              {isPt ? (
                <>
                  Amostra voluntária e autoselecionada de participantes que aceitaram a telemetria. NÃO constitui pesquisa eleitoral (Lei nº 9.504/1997, art. 33). Dados irreversivelmente anonimizados sem identificadores diretos (LGPD Art. 12), com referência mínima de <span className="e-obs-nowrap">k&#8209;anonimato</span> (k ≥ {stats?.kAnonymityThreshold ?? 5}).
                </>
              ) : (
                <>
                  Voluntary, self-selected sample of opted-in respondents. NOT an electoral poll (Brazilian Law No. 9.504/1997, Art. 33). Irreversibly anonymized aggregates with zero direct identifiers (LGPD Art. 12) and <span className="e-obs-nowrap">k&#8209;anonymity</span> reliability threshold (k ≥ {stats?.kAnonymityThreshold ?? 5}).
                </>
              )}
            </p>
          </div>
          {(stats?.lowSampleNotice || axisInsights?.hasSparseAxes) && (
            <div className="e-obs-low-sample" role="status">
              <span className="e-obs-low-dot" aria-hidden="true" />
              <span>
                {isPt
                  ? `Baixa amostra (n < ${stats?.kAnonymityThreshold ?? 5}) detectada em parte dos recortes nesta janela — interprete distribuições pequenas com cautela.`
                  : `Low sample size (n < ${stats?.kAnonymityThreshold ?? 5}) detected in some slices of this filter — interpret small counts with caution.`}
              </span>
            </div>
          )}
        </aside>

        {/* Controls Toolbar */}
        <section className="e-obs-toolbar" aria-label={isPt ? 'Filtros e exportação' : 'Filters and exports'}>
          <div className="e-obs-filter-groups">
            <div className="e-obs-filter-group">
              <span className="e-obs-filter-label">{isPt ? 'Período' : 'Period'}</span>
              <div className="e-obs-pills" role="group" aria-label={isPt ? 'Período' : 'Period'}>
                {PERIOD_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    className={`e-obs-pill ${days === opt.value ? 'is-active' : ''}`}
                    aria-pressed={days === opt.value}
                    onClick={() => setDays(opt.value)}
                  >
                    {isPt ? opt.pt : opt.en}
                  </button>
                ))}
              </div>
            </div>

            <div className="e-obs-filter-group">
              <span className="e-obs-filter-label">{isPt ? 'Formato' : 'Format'}</span>
              <div className="e-obs-pills" role="group" aria-label={isPt ? 'Formato' : 'Format'}>
                {VARIANT_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    className={`e-obs-pill ${variant === opt.value ? 'is-active' : ''}`}
                    aria-pressed={variant === opt.value}
                    onClick={() => setVariant(opt.value)}
                  >
                    {isPt ? opt.pt : opt.en}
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
              <span>{isPt ? 'Atualizar' : 'Refresh'}</span>
            </button>
            <button
              type="button"
              className="e-btn e-btn-ghost e-btn-sm"
              onClick={handleDownloadJson}
              disabled={!payload || loading}
            >
              <DownloadIcon />
              <span>{isPt ? 'Baixar JSON' : 'Download JSON'}</span>
            </button>
            <button
              type="button"
              className="e-btn e-btn-ghost e-btn-sm"
              onClick={handleDownloadCsv}
              disabled={!stats || loading}
            >
              <CsvIcon />
              <span>{isPt ? 'Baixar CSV' : 'Download CSV'}</span>
            </button>
            <button
              type="button"
              className={`e-obs-admin-toggle ${adminOpen ? 'is-open' : ''}`}
              aria-expanded={adminOpen}
              onClick={() => setAdminOpen((open) => !open)}
            >
              {isPt ? 'Exportação Admin (Bruto)' : 'Admin Export (Raw)'}
            </button>
          </div>

          {adminOpen && (
            <div className="e-obs-admin-drawer">
              <div className="e-obs-admin-fields">
                <label className="e-obs-admin-label" htmlFor="obs-admin-token">
                  {isPt ? 'Token Bearer Administrativo' : 'Admin Bearer Token'}
                </label>
                <div className="e-obs-admin-row">
                  <input
                    id="obs-admin-token"
                    type="password"
                    autoComplete="off"
                    className="e-obs-admin-input"
                    placeholder={isPt ? 'Cole o POLUS_ADMIN_TOKEN...' : 'Paste POLUS_ADMIN_TOKEN...'}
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
              <h2>{isPt ? 'Falha ao consultar agregados' : 'Failed to load aggregates'}</h2>
              <p>{error}</p>
            </div>
            <button
              type="button"
              className="e-btn e-btn-primary e-btn-sm"
              onClick={() => setReloadTick((n) => n + 1)}
            >
              <RefreshIcon />
              <span>{isPt ? 'Tentar novamente' : 'Retry'}</span>
            </button>
          </section>
        )}

        {/* Skeleton Loading State */}
        {loading && (
          <div className="e-obs-skeleton" aria-busy="true" aria-live="polite">
            <span className="sr-only">
              {isPt ? 'Carregando dados do observatório...' : 'Loading observatory data...'}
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
            <p className="e-eyebrow">{isPt ? 'SEM REGISTROS NO PERÍODO' : 'NO RECORDS IN WINDOW'}</p>
            <h2>
              {isPt
                ? 'Nenhum evento consentido encontrado para este filtro.'
                : 'No consented telemetry events match this filter yet.'}
            </h2>
            <p>
              {isPt
                ? 'Tente ampliar o período para "Tudo" ou realize o teste com telemetria anônima habilitada para contribuir com os primeiros registros públicos.'
                : 'Try expanding the period filter to "All time", or complete the quiz with anonymous telemetry enabled to contribute the first public records.'}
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
                  {isPt ? 'Ver todo o histórico' : 'View all time'}
                </button>
              ) : null}
              <VenomButton className="e-btn e-btn-primary e-btn-sm" size={38} onClick={onStartQuiz}>
                <span>{isPt ? 'Fazer o teste agora' : 'Take the test'}</span>
                <ArrowIcon />
              </VenomButton>
            </div>
          </section>
        )}

        {/* Dashboard Content */}
        {!loading && !error && stats && stats.totalEvents > 0 && (
          <>
            {/* KPI Strip (5 cards) */}
            <section className="e-obs-kpi-grid" aria-label={isPt ? 'Indicadores principais' : 'Key telemetry metrics'}>
              <article className="e-obs-kpi-card">
                <span className="e-obs-kpi-label">{isPt ? 'Eventos Consentidos' : 'Consented Events'}</span>
                <strong className="e-obs-kpi-val">{intFmt.format(stats.totalEvents)}</strong>
                <span className="e-obs-kpi-sub">
                  {intFmt.format(stats.consents)} {isPt ? 'aceites' : 'consents'} · {intFmt.format(stats.sessions)}{' '}
                  {isPt ? 'sessões' : 'sessions'}
                </span>
              </article>

              <article className="e-obs-kpi-card">
                <span className="e-obs-kpi-label">{isPt ? 'Testes Concluídos' : 'Completed Quizzes'}</span>
                <strong className="e-obs-kpi-val is-emerald">{intFmt.format(stats.quizCompletes)}</strong>
                <span className="e-obs-kpi-sub">
                  {intFmt.format(stats.quizStarts)} {isPt ? 'iniciados' : 'started'}
                </span>
              </article>

              <article className="e-obs-kpi-card">
                <span className="e-obs-kpi-label">{isPt ? 'Taxa de Conclusão' : 'Completion Rate'}</span>
                <strong className="e-obs-kpi-val">{pctFmt.format(stats.completionRatePct)}%</strong>
                <span className="e-obs-kpi-sub">
                  {isPt ? 'concluídos / iniciados' : 'completes / starts'}
                </span>
              </article>

              <article className="e-obs-kpi-card">
                <span className="e-obs-kpi-label">{isPt ? 'Duração Mediana' : 'Median Duration'}</span>
                <strong className="e-obs-kpi-val">{formatDuration(stats.medianDurationSeconds)}</strong>
                <span className="e-obs-kpi-sub">
                  {isPt ? 'média' : 'mean'} {formatDuration(stats.meanDurationSeconds)}
                </span>
              </article>

              <article className="e-obs-kpi-card">
                <span className="e-obs-kpi-label">{isPt ? 'Autopercepção' : 'Self-Prediction'}</span>
                <strong className="e-obs-kpi-val is-amber">
                  {pctFmt.format(stats.selfPrediction.avgCompatibility)}%
                </strong>
                <span className="e-obs-kpi-sub">
                  {pctFmt.format(stats.selfPrediction.exactMatchPct)}% {isPt ? 'acerto exato' : 'exact match'} · n=
                  {intFmt.format(stats.selfPrediction.count)}
                </span>
              </article>
            </section>

            {/* Population 13D Cartography Grid */}
            <section
              className="e-obs-carto-grid"
              aria-label={isPt ? 'Cartografia média da população em 13 eixos' : 'Population 13-axis cartography'}
            >
              {/* Left: Live Radar13D */}
              <div className="e-obs-panel e-obs-radar-panel">
                <div className="e-obs-panel-head">
                  <div>
                    <p className="e-eyebrow">{isPt ? 'ASSINATURA MÉDIA 13D' : '13D MEAN SIGNATURE'}</p>
                    <h2>{isPt ? 'Perfil Médio vs. Centro Neutro' : 'Population Mean vs. 50% Neutral'}</h2>
                  </div>
                </div>

                <div className="e-obs-radar-legend">
                  <span className="is-mean">{isPt ? 'Média observada' : 'Observed mean'}</span>
                  <span className="is-neutral">{isPt ? 'Referência neutra (50%)' : 'Neutral datum (50%)'}</span>
                </div>

                <div className="e-obs-radar-stage">
                  <Radar13D
                    vector={meanVector}
                    compareVector={neutralVector}
                    axes={mergedAxes}
                    activeAxisIds={selectedAxisId ? [selectedAxisId] : []}
                    onSelectSpoke={(_idx, axisId) => setSelectedAxisId((prev) => (prev === axisId ? null : axisId))}
                    isPt={isPt}
                    labelMode="code"
                    primaryLabel={isPt ? 'Média' : 'Mean'}
                    compareLabel={isPt ? 'Neutro' : 'Neutral'}
                  />
                </div>

                <p className="e-obs-radar-hint">
                  {selectedAxisId
                    ? (() => {
                        const ax = axesById.get(selectedAxisId);
                        const stat = axesMeanMap.get(selectedAxisId);
                        if (!stat || stat.count === 0) {
                          return `${ax?.label ?? selectedAxisId}: ${isPt ? 'Sem amostras registradas neste período (n=0).' : 'No samples recorded in this window (n=0).'}`;
                        }
                        const meanVal = pctFmt.format(stat.meanLeftPercent);
                        const sdVal = pctFmt.format(stat.stdDev);
                        return `${ax?.label ?? selectedAxisId}: ${meanVal}% ${ax?.leftPole ?? ''} · σ ±${sdVal} pp (n=${intFmt.format(stat.count)})`;
                      })()
                    : isPt
                      ? 'Clique em qualquer sigla do radar para inspecionar o eixo nos 4 macro-pilares.'
                      : 'Click any radar code to highlight that axis across the 4 macro-pillars.'}
                </p>

                {axisInsights && (
                  <div className="e-obs-radar-insights">
                    <div className="e-obs-insight-item">
                      <span>{isPt ? 'Cobertura 13D' : '13D Coverage'}</span>
                      <strong>
                        {axisInsights.populatedCount}/{axisInsights.totalAxes} {isPt ? 'eixos' : 'axes'}
                      </strong>
                    </div>
                    <div className="e-obs-insight-item">
                      <span>{isPt ? 'Maior dispersão (σ)' : 'Highest spread (σ)'}</span>
                      <strong>
                        {axisInsights.mostPolarized
                          ? `${axisInsights.mostPolarized.label} (±${pctFmt.format(axisInsights.mostPolarized.stdDev)})`
                          : '—'}
                      </strong>
                    </div>
                    <div className="e-obs-insight-item">
                      <span>{isPt ? 'Maior consenso' : 'Tightest consensus'}</span>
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
                    <p className="e-eyebrow">{isPt ? '4 MACRO-PILARES · 13 EIXOS' : '4 MACRO-PILLARS · 13 AXES'}</p>
                    <h2>{isPt ? 'Médias e Dispersão por Eixo' : 'Axis Means & Dispersion (σ)'}</h2>
                  </div>
                </div>

                <div className="e-obs-pillars-grid">
                  {AXIS_PILLARS.map((pillar) => (
                    <div className="e-obs-pillar-card" key={pillar.id}>
                      <div className="e-obs-pillar-head">
                        <span className="e-obs-pillar-roman">{pillar.roman}</span>
                        <h3>{isPt ? pillar.labelPt : pillar.labelEn}</h3>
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
                                      <small title={isPt ? 'Desvio padrão' : 'Standard deviation'}>
                                        σ ±{pctFmt.format(stdDev)}
                                      </small>
                                    </>
                                  ) : (
                                    <>
                                      <b className="is-muted">—</b>
                                      <small>{isPt ? 'sem dados' : 'no data'}</small>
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
                                    ? `n=${intFmt.format(count)} · ${isPt ? 'baixa' : 'low'}`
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
              aria-label={isPt ? 'Distribuições e atividade' : 'Distributions and activity'}
            >
              {/* Top Ideologies */}
              <article className="e-obs-panel">
                <div className="e-obs-panel-head">
                  <div>
                    <p className="e-eyebrow">{isPt ? 'RESULTADOS FREQUENTES' : 'TOP MATCHES'}</p>
                    <h3>{isPt ? 'Ideologias Mais Frequentes' : 'Most Frequent Ideologies'}</h3>
                  </div>
                </div>
                {stats.topIdeologies.length === 0 ? (
                  <p className="e-obs-card-empty">{isPt ? 'Sem dados suficientes.' : 'Insufficient data.'}</p>
                ) : (
                  <ul className="e-obs-meter-list">
                    {stats.topIdeologies.map((item) => {
                      const entry = catalogMaps.ideologies.get(item.id);
                      const displayName = entry?.name ?? (item.id === 'other' ? bucketLabel(item.id, isPt) : prettifySlug(item.id));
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
                    <p className="e-eyebrow">{isPt ? 'ESPECTRO POLÍTICO' : 'POLITICAL SPECTRUM'}</p>
                    <h3>{isPt ? 'Distribuição por Espectro' : 'Distribution by Spectrum'}</h3>
                  </div>
                </div>
                {stats.spectra.length === 0 ? (
                  <p className="e-obs-card-empty">{isPt ? 'Sem dados suficientes.' : 'Insufficient data.'}</p>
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
                              <span>{bucketLabel(item.category, isPt)}</span>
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
                    <p className="e-eyebrow">{isPt ? 'REFERÊNCIAS EMPÍRICAS' : 'EMPIRICAL REFERENCES'}</p>
                    <h3>{isPt ? 'Países Mais Compatíveis' : 'Top Compatible Countries'}</h3>
                  </div>
                </div>
                {stats.topCountries.length === 0 ? (
                  <p className="e-obs-card-empty">{isPt ? 'Sem dados suficientes.' : 'Insufficient data.'}</p>
                ) : (
                  <ul className="e-obs-meter-list">
                    {stats.topCountries.map((item) => {
                      const entry = catalogMaps.countries.get(item.id);
                      const displayName = entry?.name ?? (item.id === 'other' ? bucketLabel(item.id, isPt) : prettifySlug(item.id));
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
                    <p className="e-eyebrow">{isPt ? 'FIGURAS HISTÓRICAS & ATUAIS' : 'HISTORICAL & CURRENT FIGURES'}</p>
                    <h3>{isPt ? 'Personalidades Mais Compatíveis' : 'Top Compatible Personalities'}</h3>
                  </div>
                </div>
                {stats.topPersonalities.length === 0 ? (
                  <p className="e-obs-card-empty">{isPt ? 'Sem dados suficientes.' : 'Insufficient data.'}</p>
                ) : (
                  <ul className="e-obs-meter-list">
                    {stats.topPersonalities.map((item) => {
                      const entry = catalogMaps.personalities.get(item.id);
                      const displayName = entry?.name ?? (item.id === 'other' ? bucketLabel(item.id, isPt) : prettifySlug(item.id));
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
                    <p className="e-eyebrow">{isPt ? 'SÉRIE TEMPORAL' : 'TIME SERIES'}</p>
                    <h3>{isPt ? 'Atividade Diária (Inícios vs. Conclusões)' : 'Daily Activity (Starts vs. Completes)'}</h3>
                  </div>
                  <div className="e-obs-chart-legend">
                    <span className="is-starts">{isPt ? 'Inícios' : 'Starts'}</span>
                    <span className="is-completes">{isPt ? 'Conclusões' : 'Completes'}</span>
                  </div>
                </div>

                {stats.dailySeries.length === 0 ? (
                  <p className="e-obs-card-empty">{isPt ? 'Sem série diária disponível.' : 'No daily series available.'}</p>
                ) : (
                  <div className="e-obs-daily-wrap">
                    <div
                      className="e-obs-daily-bars"
                      role="group"
                      aria-label={
                        isPt
                          ? 'Gráfico de barras diário comparando testes iniciados e concluídos'
                          : 'Daily bar chart comparing quiz starts and completions'
                      }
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
                        const labelText = `${day.date} · ${isPt ? 'Inícios' : 'Starts'}: ${day.starts} · ${isPt ? 'Conclusões' : 'Completes'}: ${day.completes}`;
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
                    <p className="e-eyebrow">{isPt ? 'CALIBRAÇÃO' : 'CALIBRATION'}</p>
                    <h3>{isPt ? 'Formatos Escolhidos' : 'Quiz Formats'}</h3>
                  </div>
                </div>
                {stats.variants.length === 0 ? (
                  <p className="e-obs-card-empty">{isPt ? 'Sem dados suficientes.' : 'Insufficient data.'}</p>
                ) : (
                  <ul className="e-obs-meter-list">
                    {stats.variants.map((item) => (
                      <li className="e-obs-meter-item" key={item.variant}>
                        <div className="e-obs-meter-top">
                          <span className="e-obs-meter-name">{variantDisplayLabel(item.variant, isPt)}</span>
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
                    <p className="e-eyebrow">{isPt ? 'TELEMETRIA TÉCNICA' : 'CLIENT ENVIRONMENT'}</p>
                    <h3>{isPt ? 'Dispositivos & Navegadores' : 'Devices & Browsers'}</h3>
                  </div>
                  <div className="e-obs-subtabs" role="tablist" aria-label={isPt ? 'Dimensão técnica' : 'Device dimension'}>
                    {(
                      [
                        ['type', isPt ? 'Tipo' : 'Type'],
                        ['os', 'OS'],
                        ['browser', isPt ? 'Nav.' : 'Browser']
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
                  <p className="e-obs-card-empty">{isPt ? 'Sem dados suficientes.' : 'Insufficient data.'}</p>
                ) : (
                  <ul className="e-obs-meter-list">
                    {activeDevices.map((item) => (
                      <li className="e-obs-meter-item" key={item.label}>
                        <div className="e-obs-meter-top">
                          <span className="e-obs-meter-name">{bucketLabel(item.label, isPt)}</span>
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
                    <p className="e-eyebrow">{isPt ? 'ORIGEM AGREGADA' : 'AGGREGATED ORIGIN'}</p>
                    <h3>{isPt ? 'Regiões & Idiomas' : 'Regions & Languages'}</h3>
                  </div>
                  <div className="e-obs-subtabs" role="tablist" aria-label={isPt ? 'Dimensão regional' : 'Region dimension'}>
                    {(
                      [
                        ['countries', isPt ? 'Países' : 'Countries'],
                        ['languages', isPt ? 'Idiomas' : 'Languages']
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
                  <p className="e-obs-card-empty">{isPt ? 'Sem dados suficientes.' : 'Insufficient data.'}</p>
                ) : (
                  <ul className="e-obs-meter-list">
                    {activeRegions.map((item) => (
                      <li className="e-obs-meter-item" key={item.label}>
                        <div className="e-obs-meter-top">
                          <span className="e-obs-meter-name">{bucketLabel(item.label, isPt)}</span>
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
