import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  CANONICAL_AXIS_IDS,
  aggregateTelemetryEvents,
  authorizeExportRequest,
  eventsToCsv,
  parseNdjson,
  sanitizeTelemetryPayload
} from '../../scripts/telemetry-store.mjs';
import telemetryHandler from '../api/telemetry.mjs';

const CANONICAL_AXES = [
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

function make13Axes(base = 50) {
  return CANONICAL_AXES.map((axisId, idx) => ({
    axisId,
    leftPercent: Math.min(100, Math.max(0, base + (idx % 3 === 0 ? 10 : -5)))
  }));
}

describe('Polus 13-Axis Telemetry Store, Aggregation, Export & Deploy Config', () => {
  it('enforces consent gate (403) and preserves all 13 canonical axes including tecnociencia', () => {
    const denied = sanitizeTelemetryPayload(
      {
        event: 'quiz_complete',
        consentAccepted: false,
        consentVersion: '2026-04-lgpd-v1'
      },
      {}
    );
    expect(denied.ok).toBe(false);
    expect(denied.status).toBe(403);

    const missingVersion = sanitizeTelemetryPayload(
      {
        event: 'session_start',
        consentAccepted: true,
        consentVersion: '   '
      },
      {}
    );
    expect(missingVersion.ok).toBe(false);
    expect(missingVersion.status).toBe(403);

    const accepted = sanitizeTelemetryPayload(
      {
        event: 'quiz_complete',
        consentAccepted: true,
        consentVersion: '2026-04-lgpd-v1',
        path: '/results',
        lang: 'pt',
        variant: 'extended',
        durationSeconds: 420,
        device: { type: 'desktop', os: 'Windows', browser: 'Firefox', language: 'pt-BR' },
        location: { timezone: 'America/Sao_Paulo', locale: 'pt-BR' },
        quizResult: {
          topIdeologyId: 'social-democracia',
          topCategory: 'Centro-Esquerda',
          topCompatibility: 91.5,
          topCountryId: 'brasil',
          topPersonalityId: 'ulisses-guimaraes',
          axes: make13Axes(55)
        },
        selfPrediction: {
          declaredIdeologyId: 'social-democracia',
          declaredCompatibility: 91.5,
          likedPersonalityCount: 2
        }
      },
      {
        'cf-ipcountry': 'BR',
        'cf-region': 'SP',
        'cf-ipcity': 'S%C3%A3o%20Paulo'
      }
    );

    expect(accepted.ok).toBe(true);
    expect(accepted.record.quizResult?.axes).toHaveLength(13);
    expect(accepted.record.quizResult?.axes?.[12]?.axisId).toBe('tecnociencia');
    expect(accepted.record.location?.country).toBe('BR');
    expect(accepted.record.location?.region).toBe('SP');
    expect(accepted.record.location?.city).toBe('São Paulo');
  });

  it('aggregates mixed legacy 12D and Polus v2 13D records into the 13-axis contract', () => {
    const records = [
      {
        receivedAt: '2026-11-20T10:00:00.000Z',
        event: 'session_start',
        lang: 'pt',
        device: { type: 'desktop', os: 'Windows', browser: 'Chrome' },
        location: { country: 'BR' }
      },
      {
        receivedAt: '2026-11-20T10:00:01.000Z',
        event: 'consent_accepted',
        lang: 'pt'
      },
      {
        receivedAt: '2026-11-20T10:01:00.000Z',
        event: 'quiz_start',
        lang: 'pt',
        variant: 'short',
        device: { type: 'desktop', os: 'Windows', browser: 'Chrome' },
        location: { country: 'BR' }
      },
      {
        // Legacy 12D event with diplomacia/intervencao/tecnologia
        receivedAt: '2026-11-20T10:03:00.000Z',
        event: 'quiz_complete',
        lang: 'pt',
        variant: 'short',
        durationSeconds: 120,
        device: { type: 'desktop', os: 'Windows', browser: 'Chrome' },
        location: { country: 'BR' },
        quizResult: {
          topIdeologyId: 'centrismo-radical',
          topCategory: 'Centro',
          topCompatibility: 88,
          topCountryId: 'mexico',
          topPersonalityId: 'jacques-chirac',
          axes: [
            { axisId: 'estrutura', leftPercent: 40 },
            { axisId: 'diplomacia', leftPercent: 25 },
            { axisId: 'intervencao', leftPercent: 50 },
            { axisId: 'tecnologia', leftPercent: 30 }
          ]
        }
      },
      {
        // Polus v2 13D event
        receivedAt: '2026-11-22T12:00:00.000Z',
        event: 'quiz_start',
        lang: 'en',
        variant: 'extended',
        device: { type: 'mobile', os: 'Android', browser: 'Chrome' },
        location: { country: 'PT' }
      },
      {
        receivedAt: '2026-11-22T12:05:00.000Z',
        event: 'quiz_complete',
        lang: 'en',
        variant: 'extended',
        durationSeconds: 300,
        device: { type: 'mobile', os: 'Android', browser: 'Chrome' },
        location: { country: 'PT' },
        quizResult: {
          topIdeologyId: 'liberalismo-social',
          topCategory: 'Center',
          topCompatibility: 90,
          topCountryId: 'portugal',
          topPersonalityId: 'mario-soares',
          axes: CANONICAL_AXES.map((axisId) => ({ axisId, leftPercent: 60 }))
        },
        selfPrediction: {
          declaredIdeologyId: 'liberalismo-social',
          declaredCompatibility: 90,
          likedPersonalityCount: 1
        }
      }
    ];

    const stats = aggregateTelemetryEvents(records, {
      days: 'all',
      variant: 'all',
      now: Date.parse('2026-11-26T00:00:00.000Z')
    });

    expect(stats.kAnonymityThreshold).toBe(5);
    expect(stats.lowSampleNotice).toBe(true);
    expect(stats.totalEvents).toBe(6);
    expect(stats.consents).toBe(1);
    expect(stats.sessions).toBe(1);
    expect(stats.quizStarts).toBe(2);
    expect(stats.quizCompletes).toBe(2);
    expect(stats.completionRatePct).toBe(100);
    expect(stats.medianDurationSeconds).toBe(210);
    expect(stats.meanDurationSeconds).toBe(210);

    expect(stats.axesMean.map((a) => a.axisId)).toEqual(CANONICAL_AXIS_IDS);
    const estrutura = stats.axesMean.find((a) => a.axisId === 'estrutura');
    expect(estrutura).toEqual({ axisId: 'estrutura', count: 2, meanLeftPercent: 50, stdDev: 10 });

    const tecnociencia = stats.axesMean.find((a) => a.axisId === 'tecnociencia');
    expect(tecnociencia).toEqual({ axisId: 'tecnociencia', count: 1, meanLeftPercent: 60, stdDev: 0 });

    expect(stats.selfPrediction).toEqual({ count: 1, avgCompatibility: 90, exactMatchPct: 100 });
    expect(stats.spectra).toEqual([{ category: 'Centro', count: 2, pct: 100 }]);
    expect(stats.dailySeries.map((d) => d.date)).toEqual(['2026-11-20', '2026-11-21', '2026-11-22']);
    expect(stats.dailySeries[0]).toEqual({ date: '2026-11-20', starts: 1, completes: 1 });
    expect(stats.dailySeries[1]).toEqual({ date: '2026-11-21', starts: 0, completes: 0 });
    expect(stats.dailySeries[2]).toEqual({ date: '2026-11-22', starts: 1, completes: 1 });

    // Variant filter consistency
    const extendedOnly = aggregateTelemetryEvents(records, {
      days: 'all',
      variant: 'extended',
      now: Date.parse('2026-11-26T00:00:00.000Z')
    });
    expect(extendedOnly.quizStarts).toBe(1);
    expect(extendedOnly.quizCompletes).toBe(1);
    expect(extendedOnly.completionRatePct).toBe(100);
    expect(extendedOnly.topIdeologies).toEqual([{ id: 'liberalismo-social', count: 1, pct: 100 }]);

    // Days window filter
    const last3Days = aggregateTelemetryEvents(records, {
      days: 4,
      now: Date.parse('2026-11-25T00:00:00.000Z')
    });
    expect(last3Days.quizStarts).toBe(1);
    expect(last3Days.quizCompletes).toBe(1);
  });

  it('parses NDJSON skipping malformed lines, exports safe CSV, and validates admin token', () => {
    const parsed = parseNdjson('{"event":"session_start"}\n{broken json\n\n{"event":"quiz_complete"}\n');
    expect(parsed).toHaveLength(2);

    const csv = eventsToCsv([
      {
        receivedAt: '2026-11-26T00:00:00.000Z',
        event: 'quiz_complete',
        path: '/results',
        lang: 'pt',
        variant: 'short',
        durationSeconds: 95,
        location: { country: 'BR', region: 'SP', city: 'São Paulo' },
        device: { type: 'desktop', os: 'Windows', browser: 'Firefox' },
        quizResult: {
          topIdeologyId: '=CMD()',
          topCategory: 'Centro',
          topCompatibility: 82.5,
          topCountryId: 'brasil',
          topPersonalityId: 'machado',
          axes: make13Axes(50)
        }
      }
    ]);
    expect(csv).toContain('axis_tecnociencia');
    expect(csv).toContain("'=CMD()");

    expect(authorizeExportRequest({}, '').status).toBe(503);
    expect(authorizeExportRequest({}, 'secret-123').status).toBe(401);
    expect(authorizeExportRequest({ authorization: 'Bearer wrong' }, 'secret-123').status).toBe(401);
    expect(authorizeExportRequest({ authorization: 'Bearer secret-123' }, 'secret-123').ok).toBe(true);

    expect(
      sanitizeTelemetryPayload({ event: 'session_start', consentAccepted: true, consentVersion: 'invalid-version' }, {}).status
    ).toBe(403);
  });

  it('handles throwing req.body getters and drained streams in /api/telemetry without 500/504', async () => {
    const runReq = async (req: Record<string, unknown>) => {
      let status = 0;
      let body = '';
      const res = {
        writableEnded: false,
        writeHead(s: number) {
          status = s;
        },
        end(chunk?: string) {
          this.writableEnded = true;
          if (chunk) body = chunk;
        }
      };
      await telemetryHandler(req, res);
      return { status, body };
    };

    const malformedReq = {
      method: 'POST',
      headers: { origin: 'https://polus.webglossdev.tech' },
      get body() {
        throw new SyntaxError('Unexpected token');
      }
    };
    const r1 = await runReq(malformedReq);
    expect(r1.status).toBe(400);

    const drainedReq = {
      method: 'POST',
      headers: {},
      readableEnded: true,
      complete: true
    };
    const r2 = await runReq(drainedReq);
    expect(r2.status).toBe(400);
  });

  it('configures vercel.json 301 redirect, /api/ rewrite exclusion, security headers, and hosts.txt allowlist', () => {
    const vercelPath = resolve(__dirname, '../vercel.json');
    const vercel = JSON.parse(readFileSync(vercelPath, 'utf8'));

    expect(vercel.redirects).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          source: '/:path*',
          has: [{ type: 'host', value: '12axes.webglossdev.tech' }],
          destination: 'https://polus.webglossdev.tech/:path*',
          permanent: true
        })
      ])
    );

    expect(vercel.rewrites).toEqual([{ source: '/((?!api/|assets/)[^.]*)', destination: '/' }]);

    const globalHeaders = vercel.headers.find((h: { source: string }) => h.source === '/(.*)');
    expect(globalHeaders).toBeDefined();
    const headerKeys = globalHeaders.headers.map((h: { key: string }) => h.key);
    expect(headerKeys).toEqual(
      expect.arrayContaining([
        'Strict-Transport-Security',
        'X-Content-Type-Options',
        'X-Frame-Options',
        'Referrer-Policy',
        'Permissions-Policy'
      ])
    );

    const apiHeaders = vercel.headers.find((h: { source: string }) => h.source === '/api/(.*)');
    expect(apiHeaders?.headers).toEqual([{ key: 'Cache-Control', value: 'no-store' }]);

    const rootHosts = readFileSync(resolve(__dirname, '../../hosts.txt'), 'utf8');
    const publicHosts = readFileSync(resolve(__dirname, '../public/hosts.txt'), 'utf8');
    expect(rootHosts).toBe(publicHosts);
    expect(rootHosts).toContain('polus.webglossdev.tech');
    expect(rootHosts).toContain('12axes.webglossdev.tech');
    expect(rootHosts).toContain('localhost');
    expect(rootHosts).toContain('127.0.0.1');
    expect(rootHosts).toContain('[::1]');
  });
});
