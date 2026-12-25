/**
 * Polus (13 Axes) — Self-Contained Telemetry Sanitizer, Aggregator & Export Core
 * SPDX-License-Identifier: AGPL-3.0-or-later
 *
 * Zero external dependencies so Vercel Serverless Functions under `frontend/api/`
 * can bundle this module independently of files outside `frontend/`.
 */

import crypto from 'node:crypto';

export const MAX_BYTES = 16 * 1024;
export const EXPECTED_CONSENT_VERSION = '2026-04-lgpd-v1';

export const ALLOWED_EVENTS = new Set([
  'session_start',
  'page_view',
  'consent_accepted',
  'quiz_start',
  'quiz_complete'
]);

export const CANONICAL_AXIS_IDS = [
  'estrutura',
  'representacao',
  'poder',
  'imigracao',
  'geopolitica',
  'soberania',
  'economia',
  'controle',
  'comercio',
  'religiao',
  'moral',
  'ecologia',
  'tecnociencia'
];

const CANONICAL_AXIS_SET = new Set(CANONICAL_AXIS_IDS);
const ALLOWED_VARIANTS = ['short', 'extended', 'extreme'];
const ALLOWED_VARIANT_SET = new Set(ALLOWED_VARIANTS);
const IGNORED_COUNTRY_CODES = new Set(['XX', 'T1', 'UNK', 'ZZ']);
const K_ANONYMITY_THRESHOLD = 5;

const SPECTRUM_ALIASES = {
  centro: 'Centro',
  center: 'Centro',
  centre: 'Centro',
  mitte: 'Centro',
  'центр': 'Centro',
  esquerda: 'Esquerda',
  left: 'Esquerda',
  izquierda: 'Esquerda',
  gauche: 'Esquerda',
  sinistra: 'Esquerda',
  linke: 'Esquerda',
  'левые': 'Esquerda',
  direita: 'Direita',
  right: 'Direita',
  derecha: 'Direita',
  droite: 'Direita',
  destra: 'Direita',
  rechte: 'Direita',
  'правые': 'Direita',
  'centro-esquerda': 'Centro-Esquerda',
  'center-left': 'Centro-Esquerda',
  'centre-left': 'Centro-Esquerda',
  'centro esquerda': 'Centro-Esquerda',
  'centro-direita': 'Centro-Direita',
  'center-right': 'Centro-Direita',
  'centre-right': 'Centro-Direita',
  'centro direita': 'Centro-Direita',
  'esquerda radical': 'Esquerda Radical',
  'radical left': 'Esquerda Radical',
  'far-left': 'Esquerda Radical',
  'far left': 'Esquerda Radical',
  'izquierda radical': 'Esquerda Radical',
  'gauche radicale': 'Esquerda Radical',
  'sinistra radicale': 'Esquerda Radical',
  'radikale linke': 'Esquerda Radical',
  'радикальные левые': 'Esquerda Radical',
  'extrema direita': 'Extrema Direita',
  'far-right': 'Extrema Direita',
  'far right': 'Extrema Direita',
  'extrema derecha': 'Extrema Direita',
  'extrême droite': 'Extrema Direita',
  'estrema destra': 'Extrema Direita',
  'extreme rechte': 'Extrema Direita',
  'крайне правые': 'Extrema Direita',
  'terceira posição': 'Terceira Posição',
  'terceira posicao': 'Terceira Posição',
  'third position': 'Terceira Posição',
  'third-position': 'Terceira Posição',
  'tercera posición': 'Terceira Posição',
  'troisième position': 'Terceira Posição',
  'terza posizione': 'Terceira Posição',
  'dritte position': 'Terceira Posição',
  'третья позиция': 'Terceira Posição',
  libertário: 'Libertário',
  libertario: 'Libertário',
  libertarian: 'Libertário',
  libertarien: 'Libertário',
  libertär: 'Libertário',
  'либертарианцы': 'Libertário',
  anarquismo: 'Anarquismo',
  anarquista: 'Anarquismo',
  anarchist: 'Anarquismo',
  anarchism: 'Anarquismo',
  anarchiste: 'Anarquismo',
  anarchico: 'Anarquismo',
  anarchistisch: 'Anarquismo',
  'анархисты': 'Anarquismo'
};

export function normalizeSpectrumCategory(raw) {
  if (typeof raw !== 'string') return '';
  const clean = raw.trim().replace(/\s+/g, ' ');
  if (!clean) return '';
  return SPECTRUM_ALIASES[clean.toLowerCase()] ?? clean;
}

const pickStr = (v, max = 120) => (typeof v === 'string' ? v.slice(0, max) : undefined);
const pickNum = (v, min = 0, max = 1_000_000) =>
  typeof v === 'number' && Number.isFinite(v) ? Math.max(min, Math.min(max, v)) : undefined;
const round1 = (v) => Math.round(v * 10) / 10;

function getHeader(headers, key) {
  if (!headers || typeof headers !== 'object') return undefined;
  const direct = headers[key];
  if (direct !== undefined) return Array.isArray(direct) ? direct[0] : direct;
  const lower = key.toLowerCase();
  for (const [k, v] of Object.entries(headers)) {
    if (k.toLowerCase() === lower) {
      return Array.isArray(v) ? v[0] : v;
    }
  }
  return undefined;
}

function safeDecode(val, max = 64) {
  if (typeof val !== 'string') return null;
  const trimmed = val.trim();
  if (!trimmed) return null;
  try {
    return decodeURIComponent(trimmed).slice(0, max) || null;
  } catch {
    return trimmed.slice(0, max) || null;
  }
}

export function extractEdgeGeo(headers = {}) {
  const countryCandidates = [
    getHeader(headers, 'cf-ipcountry'),
    getHeader(headers, 'x-vercel-ip-country'),
    getHeader(headers, 'x-country-code'),
    getHeader(headers, 'x-appengine-country')
  ];
  let country = null;
  for (const raw of countryCandidates) {
    if (typeof raw !== 'string') continue;
    const code = raw.trim().toUpperCase();
    if (/^[A-Z]{2}$/.test(code) && !IGNORED_COUNTRY_CODES.has(code)) {
      country = code;
      break;
    }
  }

  const region =
    safeDecode(getHeader(headers, 'cf-region'), 64) ||
    safeDecode(getHeader(headers, 'x-vercel-ip-country-region'), 64) ||
    null;

  const city =
    safeDecode(getHeader(headers, 'cf-ipcity'), 64) ||
    safeDecode(getHeader(headers, 'x-vercel-ip-city'), 64) ||
    null;

  return { country, region, city };
}

function extractServerGeo(headers) {
  const geo = extractEdgeGeo(headers);
  const out = {};
  if (geo.country) out.country = geo.country;
  if (geo.region) out.region = geo.region;
  if (geo.city) out.city = geo.city;
  return out;
}

export function sanitizeTelemetryPayload(raw, headers) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, status: 400, error: 'Invalid payload' };
  }
  if (raw.consentAccepted !== true || typeof raw.consentVersion !== 'string' || raw.consentVersion.trim() !== EXPECTED_CONSENT_VERSION) {
    return { ok: false, status: 403, error: 'Consent required before telemetry collection' };
  }
  const event = pickStr(raw.event, 48);
  if (!event || !ALLOWED_EVENTS.has(event)) {
    return { ok: false, status: 400, error: 'Unsupported telemetry event' };
  }

  const device =
    raw.device && typeof raw.device === 'object'
      ? {
          type: pickStr(raw.device.type, 24),
          os: pickStr(raw.device.os, 48),
          browser: pickStr(raw.device.browser, 48),
          viewport: pickStr(raw.device.viewport, 32),
          screen: pickStr(raw.device.screen, 32),
          touch: typeof raw.device.touch === 'boolean' ? raw.device.touch : undefined,
          language: pickStr(raw.device.language, 32)
        }
      : undefined;

  const clientLoc =
    raw.location && typeof raw.location === 'object'
      ? {
          timezone: pickStr(raw.location.timezone, 64),
          locale: pickStr(raw.location.locale, 32)
        }
      : {};
  const serverGeo = extractServerGeo(headers || {});
  const location = { ...clientLoc, ...serverGeo };

  const quizResult =
    raw.quizResult && typeof raw.quizResult === 'object'
      ? {
          topIdeologyId: pickStr(raw.quizResult.topIdeologyId, 64),
          topCategory: pickStr(raw.quizResult.topCategory, 48),
          topCompatibility: pickNum(raw.quizResult.topCompatibility, 0, 100),
          topCountryId: pickStr(raw.quizResult.topCountryId, 64),
          topPersonalityId: pickStr(raw.quizResult.topPersonalityId, 64),
          axes: Array.isArray(raw.quizResult.axes)
            ? raw.quizResult.axes.slice(0, CANONICAL_AXIS_IDS.length).map((a) => ({
                axisId: pickStr(a?.axisId, 32),
                leftPercent: pickNum(a?.leftPercent, 0, 100)
              }))
            : undefined
        }
      : undefined;

  const selfPrediction =
    raw.selfPrediction && typeof raw.selfPrediction === 'object'
      ? {
          declaredIdeologyId: pickStr(raw.selfPrediction.declaredIdeologyId, 64),
          declaredCompatibility: pickNum(raw.selfPrediction.declaredCompatibility, 0, 100),
          likedPersonalityCount: pickNum(raw.selfPrediction.likedPersonalityCount, 0, 10)
        }
      : undefined;

  return {
    ok: true,
    record: {
      receivedAt: new Date().toISOString(),
      consentVersion: pickStr(raw.consentVersion, 64),
      event,
      path: pickStr(raw.path, 200),
      lang: pickStr(raw.lang, 12),
      variant: pickStr(raw.variant, 24),
      durationSeconds: pickNum(raw.durationSeconds, 0, 86_400),
      device,
      location: Object.keys(location).length > 0 ? location : undefined,
      quizResult,
      selfPrediction
    }
  };
}

export function parseNdjson(text) {
  if (typeof text !== 'string' || !text.trim()) return [];
  const records = [];
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
    try {
      const parsed = JSON.parse(line);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        records.push(parsed);
      }
    } catch {
      // Ignora linha malformada sem derrubar a agregação
    }
  }
  return records;
}

function buildRankedDistribution(countsMap, total, keyField = 'label', limit = 0) {
  const entries = Array.from(countsMap.entries()).sort(
    (a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0]))
  );
  const sliced = limit > 0 ? entries.slice(0, limit) : entries;
  return sliced.map(([key, count]) => ({
    [keyField]: key,
    count,
    pct: total > 0 ? round1((count / total) * 100) : 0
  }));
}

function increment(map, key) {
  if (typeof key !== 'string') return;
  const clean = key.trim();
  if (!clean) return;
  map.set(clean, (map.get(clean) ?? 0) + 1);
}

export function aggregateTelemetryEvents(records = [], options = {}) {
  const list = Array.isArray(records) ? records : [];
  const nowMs =
    typeof options?.now === 'number' && Number.isFinite(options.now) ? options.now : Date.now();

  let cutoffMs = null;
  if (options?.days !== undefined && options?.days !== null && options?.days !== '' && options?.days !== 'all') {
    const parsedDays = Number(options.days);
    if (Number.isFinite(parsedDays) && parsedDays > 0) {
      cutoffMs = nowMs - parsedDays * 86_400_000;
    }
  }

  const rawVariant = typeof options?.variant === 'string' ? options.variant.trim().toLowerCase() : '';
  const variantFilter = ALLOWED_VARIANT_SET.has(rawVariant) ? rawVariant : null;

  const dayFiltered =
    cutoffMs === null
      ? list.filter((r) => r && typeof r === 'object')
      : list.filter((r) => {
          if (!r || typeof r !== 'object' || typeof r.receivedAt !== 'string') return false;
          const ts = Date.parse(r.receivedAt);
          return Number.isFinite(ts) && ts >= cutoffMs;
        });

  const quizEvents = variantFilter
    ? dayFiltered.filter((r) => typeof r.variant === 'string' && r.variant.trim().toLowerCase() === variantFilter)
    : dayFiltered;

  const totalEvents = dayFiltered.length;
  const consents = dayFiltered.filter((r) => r.event === 'consent_accepted').length;
  const sessions = dayFiltered.filter((r) => r.event === 'session_start').length;

  const quizStarts = quizEvents.filter((r) => r.event === 'quiz_start').length;
  const quizCompletesList = quizEvents.filter((r) => r.event === 'quiz_complete');
  const quizCompletes = quizCompletesList.length;
  const completionRatePct =
    quizStarts > 0 ? round1(Math.min(100, (quizCompletes / quizStarts) * 100)) : 0;

  const durations = quizCompletesList
    .map((r) => r.durationSeconds)
    .filter((d) => typeof d === 'number' && Number.isFinite(d) && d >= 0)
    .sort((a, b) => a - b);

  let medianDurationSeconds = 0;
  let meanDurationSeconds = 0;
  if (durations.length > 0) {
    const mid = Math.floor(durations.length / 2);
    medianDurationSeconds =
      durations.length % 2 === 1
        ? round1(durations[mid])
        : round1((durations[mid - 1] + durations[mid]) / 2);
    meanDurationSeconds = round1(durations.reduce((acc, v) => acc + v, 0) / durations.length);
  }

  const variantCounts = new Map(ALLOWED_VARIANTS.map((v) => [v, 0]));
  for (const r of quizCompletesList) {
    const v = typeof r.variant === 'string' ? r.variant.trim().toLowerCase() : '';
    if (ALLOWED_VARIANT_SET.has(v)) {
      variantCounts.set(v, (variantCounts.get(v) ?? 0) + 1);
    }
  }
  const variants = ALLOWED_VARIANTS.map((v) => {
    const count = variantCounts.get(v) ?? 0;
    return {
      variant: v,
      count,
      pct: quizCompletes > 0 ? round1((count / quizCompletes) * 100) : 0
    };
  });

  const axisValues = new Map(CANONICAL_AXIS_IDS.map((id) => [id, []]));
  const ideologyCounts = new Map();
  const spectrumCounts = new Map();
  const countryCounts = new Map();
  const personalityCounts = new Map();

  let ideologyTotal = 0;
  let spectrumTotal = 0;
  let countryMatchTotal = 0;
  let personalityTotal = 0;

  let selfPredCount = 0;
  let selfPredCompatSum = 0;
  let selfPredCompatCount = 0;
  let selfPredExactMatches = 0;

  for (const r of quizCompletesList) {
    const qr = r.quizResult;
    if (qr && typeof qr === 'object') {
      if (typeof qr.topIdeologyId === 'string' && qr.topIdeologyId.trim()) {
        increment(ideologyCounts, qr.topIdeologyId);
        ideologyTotal++;
      }
      if (typeof qr.topCategory === 'string' && qr.topCategory.trim()) {
        const canonicalSpectrum = normalizeSpectrumCategory(qr.topCategory);
        if (canonicalSpectrum) {
          increment(spectrumCounts, canonicalSpectrum);
          spectrumTotal++;
        }
      }
      if (typeof qr.topCountryId === 'string' && qr.topCountryId.trim()) {
        increment(countryCounts, qr.topCountryId);
        countryMatchTotal++;
      }
      if (typeof qr.topPersonalityId === 'string' && qr.topPersonalityId.trim()) {
        increment(personalityCounts, qr.topPersonalityId);
        personalityTotal++;
      }
      if (Array.isArray(qr.axes)) {
        for (const ax of qr.axes) {
          const axisId = typeof ax?.axisId === 'string' ? ax.axisId.trim() : '';
          if (!CANONICAL_AXIS_SET.has(axisId)) continue;
          if (typeof ax.leftPercent === 'number' && Number.isFinite(ax.leftPercent)) {
            axisValues.get(axisId).push(Math.max(0, Math.min(100, ax.leftPercent)));
          }
        }
      }
    }

    const sp = r.selfPrediction;
    if (sp && typeof sp === 'object' && typeof sp.declaredIdeologyId === 'string' && sp.declaredIdeologyId.trim()) {
      selfPredCount++;
      if (typeof sp.declaredCompatibility === 'number' && Number.isFinite(sp.declaredCompatibility)) {
        selfPredCompatSum += sp.declaredCompatibility;
        selfPredCompatCount++;
      }
      if (qr?.topIdeologyId && sp.declaredIdeologyId.trim() === String(qr.topIdeologyId).trim()) {
        selfPredExactMatches++;
      }
    }
  }

  const axesMean = CANONICAL_AXIS_IDS.map((axisId) => {
    const vals = axisValues.get(axisId);
    const count = vals.length;
    if (count === 0) {
      return { axisId, count: 0, meanLeftPercent: 0, stdDev: 0 };
    }
    const mean = vals.reduce((acc, v) => acc + v, 0) / count;
    const variance = vals.reduce((acc, v) => acc + (v - mean) * (v - mean), 0) / count;
    return {
      axisId,
      count,
      meanLeftPercent: round1(mean),
      stdDev: round1(Math.sqrt(variance))
    };
  });

  const deviceSource = variantFilter ? quizEvents : dayFiltered;
  const deviceTypeCounts = new Map();
  const deviceOsCounts = new Map();
  const deviceBrowserCounts = new Map();
  const geoCountryCounts = new Map();
  const languageCounts = new Map();

  let deviceTypeTotal = 0;
  let deviceOsTotal = 0;
  let deviceBrowserTotal = 0;
  let geoCountryTotal = 0;
  let languageTotal = 0;

  for (const r of deviceSource) {
    if (r.device && typeof r.device === 'object') {
      if (typeof r.device.type === 'string' && r.device.type.trim()) {
        increment(deviceTypeCounts, r.device.type);
        deviceTypeTotal++;
      }
      if (typeof r.device.os === 'string' && r.device.os.trim()) {
        increment(deviceOsCounts, r.device.os);
        deviceOsTotal++;
      }
      if (typeof r.device.browser === 'string' && r.device.browser.trim()) {
        increment(deviceBrowserCounts, r.device.browser);
        deviceBrowserTotal++;
      }
    }
    if (r.location && typeof r.location === 'object') {
      if (typeof r.location.country === 'string' && r.location.country.trim()) {
        increment(geoCountryCounts, r.location.country.toUpperCase());
        geoCountryTotal++;
      }
    }
    const langRaw =
      (typeof r.lang === 'string' && r.lang.trim()) ||
      (typeof r.device?.language === 'string' && r.device.language.trim()) ||
      '';
    if (langRaw) {
      increment(languageCounts, langRaw);
      languageTotal++;
    }
  }

  const dailyBuckets = new Map();
  let minDayMs = Infinity;
  let maxDayMs = -Infinity;
  for (const r of quizEvents) {
    if (typeof r.receivedAt !== 'string') continue;
    const ts = Date.parse(r.receivedAt);
    if (!Number.isFinite(ts)) continue;
    const d = new Date(ts);
    const dayStr = d.toISOString().slice(0, 10);
    const dayMs = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
    if (dayMs < minDayMs) minDayMs = dayMs;
    if (dayMs > maxDayMs) maxDayMs = dayMs;

    if (r.event === 'quiz_start' || r.event === 'quiz_complete') {
      const entry = dailyBuckets.get(dayStr) ?? { starts: 0, completes: 0 };
      if (r.event === 'quiz_start') entry.starts++;
      else entry.completes++;
      dailyBuckets.set(dayStr, entry);
    }
  }

  const dailySeries = [];
  if (Number.isFinite(minDayMs) && Number.isFinite(maxDayMs)) {
    const windowStart = Math.max(minDayMs, maxDayMs - 29 * 86_400_000);
    for (let t = windowStart; t <= maxDayMs; t += 86_400_000) {
      const dateStr = new Date(t).toISOString().slice(0, 10);
      const bucket = dailyBuckets.get(dateStr) ?? { starts: 0, completes: 0 };
      dailySeries.push({ date: dateStr, starts: bucket.starts, completes: bucket.completes });
    }
  }

  return {
    updatedAt: new Date(nowMs).toISOString(),
    kAnonymityThreshold: K_ANONYMITY_THRESHOLD,
    lowSampleNotice: (quizCompletes > 0 && quizCompletes < K_ANONYMITY_THRESHOLD) || totalEvents < K_ANONYMITY_THRESHOLD,
    totalEvents,
    consents,
    sessions,
    quizStarts,
    quizCompletes,
    completionRatePct,
    medianDurationSeconds,
    meanDurationSeconds,
    variants,
    axesMean,
    topIdeologies: buildRankedDistribution(ideologyCounts, ideologyTotal, 'id', 20),
    spectra: buildRankedDistribution(spectrumCounts, spectrumTotal, 'category'),
    topCountries: buildRankedDistribution(countryCounts, countryMatchTotal, 'id', 20),
    topPersonalities: buildRankedDistribution(personalityCounts, personalityTotal, 'id', 20),
    selfPrediction: {
      count: selfPredCount,
      avgCompatibility: selfPredCompatCount > 0 ? round1(selfPredCompatSum / selfPredCompatCount) : 0,
      exactMatchPct: selfPredCount > 0 ? round1((selfPredExactMatches / selfPredCount) * 100) : 0
    },
    devices: {
      type: buildRankedDistribution(deviceTypeCounts, deviceTypeTotal, 'label'),
      os: buildRankedDistribution(deviceOsCounts, deviceOsTotal, 'label'),
      browser: buildRankedDistribution(deviceBrowserCounts, deviceBrowserTotal, 'label')
    },
    regions: {
      countries: buildRankedDistribution(geoCountryCounts, geoCountryTotal, 'label', 30),
      languages: buildRankedDistribution(languageCounts, languageTotal, 'label', 20)
    },
    dailySeries
  };
}

function escapeCsvCell(value) {
  if (value === undefined || value === null) return '';
  let str = String(value);
  if (typeof value === 'string' && /^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function eventsToCsv(records = []) {
  const headers = [
    'receivedAt',
    'event',
    'path',
    'lang',
    'variant',
    'durationSeconds',
    'country',
    'region',
    'city',
    'timezone',
    'locale',
    'deviceType',
    'deviceOs',
    'deviceBrowser',
    'topIdeologyId',
    'topCategory',
    'topCompatibility',
    'topCountryId',
    'topPersonalityId',
    'declaredIdeologyId',
    'declaredCompatibility',
    ...CANONICAL_AXIS_IDS.map((id) => `axis_${id}`)
  ];

  const lines = [headers.join(',')];
  for (const r of Array.isArray(records) ? records : []) {
    if (!r || typeof r !== 'object') continue;
    const axisMap = new Map();
    if (Array.isArray(r.quizResult?.axes)) {
      for (const a of r.quizResult.axes) {
        if (typeof a?.axisId === 'string' && typeof a?.leftPercent === 'number') {
          axisMap.set(a.axisId, a.leftPercent);
        }
      }
    }
    const row = [
      r.receivedAt ?? '',
      r.event ?? '',
      r.path ?? '',
      r.lang ?? '',
      r.variant ?? '',
      r.durationSeconds ?? '',
      r.location?.country ?? '',
      r.location?.region ?? '',
      r.location?.city ?? '',
      r.location?.timezone ?? '',
      r.location?.locale ?? '',
      r.device?.type ?? '',
      r.device?.os ?? '',
      r.device?.browser ?? '',
      r.quizResult?.topIdeologyId ?? '',
      r.quizResult?.topCategory ?? '',
      r.quizResult?.topCompatibility ?? '',
      r.quizResult?.topCountryId ?? '',
      r.quizResult?.topPersonalityId ?? '',
      r.selfPrediction?.declaredIdeologyId ?? '',
      r.selfPrediction?.declaredCompatibility ?? '',
      ...CANONICAL_AXIS_IDS.map((id) => axisMap.get(id) ?? '')
    ];
    lines.push(row.map(escapeCsvCell).join(','));
  }
  return `${lines.join('\n')}\n`;
}

export function authorizeExportRequest(headers, adminToken) {
  const expected = typeof adminToken === 'string' ? adminToken.trim() : '';
  if (!expected) {
    return { ok: false, status: 503, error: 'Export disabled: POLUS_ADMIN_TOKEN is not configured' };
  }
  const auth = getHeader(headers, 'authorization');
  if (typeof auth !== 'string') {
    return { ok: false, status: 401, error: 'Missing Authorization Bearer token' };
  }
  const match = auth.match(/^Bearer\s+(.+)$/i);
  const provided = match ? match[1].trim() : '';
  if (!provided) {
    return { ok: false, status: 401, error: 'Invalid admin token' };
  }
  const expectedDigest = crypto.createHash('sha256').update(expected, 'utf8').digest();
  const providedDigest = crypto.createHash('sha256').update(provided, 'utf8').digest();
  if (!crypto.timingSafeEqual(expectedDigest, providedDigest)) {
    return { ok: false, status: 401, error: 'Invalid admin token' };
  }
  return { ok: true };
}

export function parseUrlSearchParams(req) {
  if (req?.query && typeof req.query === 'object') {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(req.query)) {
      if (Array.isArray(v)) {
        if (v[0] !== undefined) params.set(k, String(v[0]));
      } else if (v !== undefined) {
        params.set(k, String(v));
      }
    }
    return params;
  }
  try {
    const url = new URL(req?.url || '/', 'http://localhost');
    return url.searchParams;
  } catch {
    return new URLSearchParams();
  }
}
