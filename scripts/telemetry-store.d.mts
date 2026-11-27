import type { IncomingMessage, ServerResponse } from 'node:http';

export interface TelemetryRecord {
  receivedAt?: string;
  consentVersion?: string;
  event?: string;
  path?: string;
  lang?: string;
  variant?: string;
  durationSeconds?: number;
  device?: {
    type?: string;
    os?: string;
    browser?: string;
    viewport?: string;
    screen?: string;
    touch?: boolean;
    language?: string;
  };
  location?: {
    timezone?: string;
    locale?: string;
    country?: string;
    region?: string;
    city?: string;
  };
  quizResult?: {
    topIdeologyId?: string;
    topCategory?: string;
    topCompatibility?: number;
    topCountryId?: string;
    topPersonalityId?: string;
    axes?: Array<{ axisId?: string; leftPercent?: number }>;
  };
  selfPrediction?: {
    declaredIdeologyId?: string;
    declaredCompatibility?: number;
    likedPersonalityCount?: number;
  };
}

export interface TelemetryAggregateStats {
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

export const CANONICAL_AXIS_IDS: readonly string[];

export function sanitizeTelemetryPayload(
  raw: unknown,
  headers?: IncomingMessage['headers'] | Record<string, string | string[] | undefined>
): { ok: true; record: TelemetryRecord } | { ok: false; status: number; error: string };

export function parseNdjson(text: string): TelemetryRecord[];

export function readTelemetryEvents(telemetryFile: string): Promise<TelemetryRecord[]>;

export function aggregateTelemetryEvents(
  records: TelemetryRecord[],
  options?: { days?: string | number | null; variant?: string | null; now?: number }
): TelemetryAggregateStats;

export function eventsToCsv(records: TelemetryRecord[]): string;

export function handleTelemetryRequest(
  req: IncomingMessage,
  res: ServerResponse,
  telemetryFile: string
): Promise<void>;

export function handleTelemetryStatsRequest(
  req: IncomingMessage,
  res: ServerResponse,
  telemetryFile: string
): Promise<void>;
