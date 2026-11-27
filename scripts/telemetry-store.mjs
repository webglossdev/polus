/**
 * Open 12 Axes / Polus — Consented Telemetry Sanitizer, Aggregator & NDJSON Store
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import {
  CANONICAL_AXIS_IDS,
  MAX_BYTES,
  aggregateTelemetryEvents,
  authorizeExportRequest,
  eventsToCsv,
  extractEdgeGeo,
  parseNdjson,
  parseUrlSearchParams,
  sanitizeTelemetryPayload
} from '../frontend/api/_lib/telemetryCore.mjs';

export {
  CANONICAL_AXIS_IDS,
  aggregateTelemetryEvents,
  authorizeExportRequest,
  eventsToCsv,
  extractEdgeGeo,
  parseNdjson,
  sanitizeTelemetryPayload
};

export async function readTelemetryEvents(telemetryFile) {
  try {
    const content = await fs.readFile(telemetryFile, 'utf8');
    return parseNdjson(content);
  } catch (error) {
    if (error?.code === 'ENOENT') return [];
    throw error;
  }
}

export async function handleTelemetryRequest(req, res, telemetryFile) {
  let bytes = 0;
  const chunks = [];
  let aborted = false;

  await new Promise((resolve) => {
    req.on('data', (chunk) => {
      if (aborted) return;
      bytes += chunk.length;
      if (bytes > MAX_BYTES) {
        aborted = true;
        res.writeHead(413, {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'no-store'
        });
        res.end(JSON.stringify({ error: 'Payload too large' }));
        req.destroy();
        resolve();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', resolve);
    req.on('error', resolve);
  });

  if (aborted || res.writableEnded) return;

  let parsed;
  try {
    const bodyText = Buffer.concat(chunks).toString('utf8');
    parsed = bodyText ? JSON.parse(bodyText) : null;
  } catch {
    res.writeHead(400, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    });
    res.end(JSON.stringify({ error: 'Malformed JSON' }));
    return;
  }

  const check = sanitizeTelemetryPayload(parsed, req.headers);
  if (!check.ok) {
    res.writeHead(check.status, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    });
    res.end(JSON.stringify({ error: check.error }));
    return;
  }

  try {
    await fs.mkdir(path.dirname(telemetryFile), { recursive: true });
    await fs.appendFile(telemetryFile, `${JSON.stringify(check.record)}\n`, 'utf8');
    res.writeHead(204, { 'Cache-Control': 'no-store' });
    res.end();
  } catch {
    res.writeHead(500, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    });
    res.end(JSON.stringify({ error: 'Failed to store telemetry' }));
  }
}

export async function handleTelemetryStatsRequest(req, res, telemetryFile) {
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

  const records = await readTelemetryEvents(telemetryFile);

  if (format === 'csv') {
    const csv = eventsToCsv(records);
    res.writeHead(200, {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="polus-telemetry.csv"',
      'Cache-Control': 'no-store'
    });
    res.end(req.method === 'HEAD' ? undefined : csv);
    return;
  }

  if (format === 'ndjson') {
    const ndjson = records.map((r) => JSON.stringify(r)).join('\n') + (records.length ? '\n' : '');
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
  const stats = aggregateTelemetryEvents(records, { days, variant });

  res.writeHead(200, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(
    req.method === 'HEAD'
      ? undefined
      : JSON.stringify({
          source: records.length > 0 ? 'local-ndjson' : 'empty',
          stats
        })
  );
}
