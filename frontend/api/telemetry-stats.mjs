/**
 * Polus — Vercel Serverless Telemetry Aggregation & Export Endpoint (/api/telemetry-stats)
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  aggregateTelemetryEvents,
  authorizeExportRequest,
  eventsToCsv,
  parseNdjson,
  parseUrlSearchParams
} from './_lib/telemetryCore.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const REDIS_KEY = 'polus:telemetry:events';

function getRedisConfig() {
  const url = (process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '').trim().replace(/\/+$/, '');
  const token = (process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '').trim();
  return url && token ? { url, token } : null;
}

async function loadEvents() {
  const redis = getRedisConfig();
  if (redis) {
    const response = await fetch(redis.url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${redis.token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(['LRANGE', REDIS_KEY, '0', '-1']),
      signal: AbortSignal.timeout(4000)
    });
    if (!response.ok) {
      throw new Error(`Redis REST status ${response.status}`);
    }
    const payload = await response.json();
    const rawItems = Array.isArray(payload?.result) ? payload.result : [];
    const records = [];
    for (const item of rawItems) {
      if (typeof item === 'string') {
        try {
          const parsed = JSON.parse(item);
          if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) records.push(parsed);
        } catch {
          // ignora entrada inválida
        }
      } else if (item && typeof item === 'object' && !Array.isArray(item)) {
        records.push(item);
      }
    }
    return { source: 'redis', records };
  }

  const candidates = [
    path.resolve(__dirname, '../../data/telemetry/events.ndjson'),
    path.resolve(process.cwd(), '../data/telemetry/events.ndjson'),
    path.resolve(process.cwd(), 'data/telemetry/events.ndjson')
  ];
  for (const file of candidates) {
    try {
      const content = await fs.readFile(file, 'utf8');
      return { source: 'local-ndjson', records: parseNdjson(content) };
    } catch (error) {
      if (error?.code !== 'ENOENT') throw error;
    }
  }

  return { source: 'empty', records: [] };
}

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, { Allow: 'GET, HEAD, OPTIONS', 'Cache-Control': 'no-store' });
    res.end();
    return;
  }
  if (req.method && req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, {
      Allow: 'GET, HEAD, OPTIONS',
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    });
    res.end(JSON.stringify({ error: 'Method not allowed' }));
    return;
  }

  const params = parseUrlSearchParams(req);
  const format = (params.get('format') || 'json').trim().toLowerCase();

  if (format === 'csv' || format === 'ndjson') {
    const auth = authorizeExportRequest(req.headers, process.env.POLUS_ADMIN_TOKEN);
    if (!auth.ok) {
      res.writeHead(auth.status, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store'
      });
      res.end(JSON.stringify({ error: auth.error }));
      return;
    }
  }

  let loaded;
  try {
    loaded = await loadEvents();
  } catch (error) {
    console.error('[polus-telemetry] Failed to load telemetry stats:', error);
    res.writeHead(500, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    });
    res.end(JSON.stringify({ error: 'Failed to load telemetry stats' }));
    return;
  }

  if (format === 'csv') {
    const csv = eventsToCsv(loaded.records);
    res.writeHead(200, {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="polus-telemetry.csv"',
      'Cache-Control': 'no-store'
    });
    res.end(req.method === 'HEAD' ? undefined : csv);
    return;
  }

  if (format === 'ndjson') {
    const ndjson = loaded.records.map((r) => JSON.stringify(r)).join('\n') + (loaded.records.length ? '\n' : '');
    res.writeHead(200, {
      'Content-Type': 'application/x-ndjson; charset=utf-8',
      'Content-Disposition': 'attachment; filename="polus-telemetry.ndjson"',
      'Cache-Control': 'no-store'
    });
    res.end(req.method === 'HEAD' ? undefined : ndjson);
    return;
  }

  const days = params.get('days') || undefined;
  const variant = params.get('variant') || undefined;
  const stats = aggregateTelemetryEvents(loaded.records, { days, variant });

  res.writeHead(200, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(req.method === 'HEAD' ? undefined : JSON.stringify({ source: loaded.source, stats }));
}
