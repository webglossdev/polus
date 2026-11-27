/**
 * Polus — Vercel Serverless Consented Telemetry Collector (/api/telemetry)
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { MAX_BYTES, sanitizeTelemetryPayload } from './_lib/telemetryCore.mjs';

const REDIS_KEY = 'polus:telemetry:events';

function getRedisConfig() {
  const url = (process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '').trim().replace(/\/+$/, '');
  const token = (process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '').trim();
  return url && token ? { url, token } : null;
}

async function readJsonBody(req) {
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === 'string') {
      if (Buffer.byteLength(req.body, 'utf8') > MAX_BYTES) {
        return { errorStatus: 413, error: 'Payload too large' };
      }
      try {
        return { parsed: req.body ? JSON.parse(req.body) : null };
      } catch {
        return { errorStatus: 400, error: 'Malformed JSON' };
      }
    }
    if (typeof req.body === 'object') {
      const serialized = JSON.stringify(req.body);
      if (Buffer.byteLength(serialized, 'utf8') > MAX_BYTES) {
        return { errorStatus: 413, error: 'Payload too large' };
      }
      return { parsed: req.body };
    }
  }

  let bytes = 0;
  const chunks = [];
  let tooLarge = false;

  await new Promise((resolve) => {
    req.on('data', (chunk) => {
      if (tooLarge) return;
      bytes += chunk.length;
      if (bytes > MAX_BYTES) {
        tooLarge = true;
        if (typeof req.destroy === 'function') req.destroy();
        resolve();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', resolve);
    req.on('error', resolve);
  });

  if (tooLarge) {
    return { errorStatus: 413, error: 'Payload too large' };
  }

  try {
    const bodyText = Buffer.concat(chunks).toString('utf8');
    return { parsed: bodyText ? JSON.parse(bodyText) : null };
  } catch {
    return { errorStatus: 400, error: 'Malformed JSON' };
  }
}

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, { 'Cache-Control': 'no-store' });
    res.end();
    return;
  }
  if (req.method !== 'POST') {
    res.writeHead(405, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    });
    res.end(JSON.stringify({ error: 'Method not allowed' }));
    return;
  }

  const bodyResult = await readJsonBody(req);
  if (bodyResult.errorStatus) {
    res.writeHead(bodyResult.errorStatus, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    });
    res.end(JSON.stringify({ error: bodyResult.error }));
    return;
  }

  const check = sanitizeTelemetryPayload(bodyResult.parsed, req.headers);
  if (!check.ok) {
    res.writeHead(check.status, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    });
    res.end(JSON.stringify({ error: check.error }));
    return;
  }

  const line = JSON.stringify(check.record);
  const redis = getRedisConfig();

  if (redis) {
    try {
      const response = await fetch(redis.url, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${redis.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(['RPUSH', REDIS_KEY, line])
      });
      if (!response.ok) {
        throw new Error(`Redis REST status ${response.status}`);
      }
      res.writeHead(204, { 'Cache-Control': 'no-store' });
      res.end();
      return;
    } catch (error) {
      console.error('[polus-telemetry] Failed to persist event to Redis:', error);
      res.writeHead(500, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store'
      });
      res.end(JSON.stringify({ error: 'Failed to store telemetry' }));
      return;
    }
  }

  if (process.env.VERCEL === '1') {
    console.warn('[polus-telemetry] UPSTASH_REDIS_REST_URL/KV_REST_API_URL not configured; event not persisted on ephemeral serverless.');
    res.writeHead(204, { 'Cache-Control': 'no-store' });
    res.end();
    return;
  }

  const localFile = path.resolve(process.cwd(), '../data/telemetry/events.ndjson');
  try {
    await fs.mkdir(path.dirname(localFile), { recursive: true });
    await fs.appendFile(localFile, `${line}\n`, 'utf8');
    res.writeHead(204, { 'Cache-Control': 'no-store' });
    res.end();
  } catch (error) {
    console.warn('[polus-telemetry] Local NDJSON filesystem unavailable; returning 204:', error?.code || error);
    res.writeHead(204, { 'Cache-Control': 'no-store' });
    res.end();
  }
}
