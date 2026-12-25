/**
 * Polus — Vercel Serverless Consented Telemetry Collector (/api/telemetry)
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MAX_BYTES, sanitizeTelemetryPayload } from './_lib/telemetryCore.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REDIS_KEY = 'polus:telemetry:events';
const MAX_REDIS_EVENTS = 50000;
const RATE_LIMIT_WINDOW_SECONDS = 60;
const RATE_LIMIT_MAX_EVENTS = 120;

const ALLOWED_ORIGIN_HOSTS = new Set([
  'localhost',
  '127.0.0.1',
  '[::1]',
  'polus.webglossdev.tech',
  'www.polus.webglossdev.tech',
  '12axes.webglossdev.tech',
  'webglossdev.github.io',
  'open-12axes.org',
  'www.open-12axes.org'
]);

function isOriginAllowed(originHeader) {
  if (!originHeader || typeof originHeader !== 'string') return true;
  try {
    const parsed = new URL(originHeader);
    const host = parsed.hostname.toLowerCase();
    if (ALLOWED_ORIGIN_HOSTS.has(host) || host.endsWith('.open-12axes.org')) return true;
    const vercelHosts = [process.env.VERCEL_URL, process.env.VERCEL_BRANCH_URL, process.env.VERCEL_PROJECT_PRODUCTION_URL]
      .filter(Boolean)
      .map((h) => String(h).trim().toLowerCase());
    return vercelHosts.includes(host);
  } catch {
    return false;
  }
}

function getRedisConfig() {
  const url = (process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '').trim().replace(/\/+$/, '');
  const token = (process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '').trim();
  return url && token ? { url, token } : null;
}

async function redisCommand(redis, command) {
  const response = await fetch(redis.url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${redis.token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(command),
    signal: AbortSignal.timeout(4000)
  });
  if (!response.ok) {
    throw new Error(`Redis REST status ${response.status}`);
  }
  return response.json();
}

async function checkRateLimit(redis, headers) {
  const rawIp = String(headers?.['x-forwarded-for'] || headers?.['x-real-ip'] || '').split(',')[0].trim();
  if (!rawIp) return true;
  const ipHash = crypto.createHash('sha256').update(rawIp).digest('hex').slice(0, 16);
  const key = `polus:rl:telemetry:${ipHash}`;
  try {
    const res = await redisCommand(redis, ['INCR', key]);
    const count = Number(res?.result ?? 1);
    if (count === 1) {
      await redisCommand(redis, ['EXPIRE', key, String(RATE_LIMIT_WINDOW_SECONDS)]);
    }
    return count <= RATE_LIMIT_MAX_EVENTS;
  } catch {
    return true;
  }
}

async function readJsonBody(req) {
  let preParsed;
  try {
    preParsed = req.body;
  } catch {
    return { errorStatus: 400, error: 'Malformed JSON' };
  }

  if (preParsed !== undefined && preParsed !== null) {
    if (Buffer.isBuffer(preParsed)) {
      if (preParsed.byteLength > MAX_BYTES) {
        return { errorStatus: 413, error: 'Payload too large' };
      }
      try {
        const text = preParsed.toString('utf8');
        return { parsed: text ? JSON.parse(text) : null };
      } catch {
        return { errorStatus: 400, error: 'Malformed JSON' };
      }
    }
    if (typeof preParsed === 'string') {
      if (Buffer.byteLength(preParsed, 'utf8') > MAX_BYTES) {
        return { errorStatus: 413, error: 'Payload too large' };
      }
      try {
        return { parsed: preParsed ? JSON.parse(preParsed) : null };
      } catch {
        return { errorStatus: 400, error: 'Malformed JSON' };
      }
    }
    if (typeof preParsed === 'object') {
      const serialized = JSON.stringify(preParsed);
      if (Buffer.byteLength(serialized, 'utf8') > MAX_BYTES) {
        return { errorStatus: 413, error: 'Payload too large' };
      }
      return { parsed: preParsed };
    }
  }

  if (req.readableEnded || req.complete) {
    return { parsed: null };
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
    res.writeHead(204, { Allow: 'POST, OPTIONS', 'Cache-Control': 'no-store' });
    res.end();
    return;
  }
  if (req.method !== 'POST') {
    res.writeHead(405, {
      Allow: 'POST, OPTIONS',
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    });
    res.end(JSON.stringify({ error: 'Method not allowed' }));
    return;
  }

  if (!isOriginAllowed(req.headers?.origin)) {
    res.writeHead(403, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    });
    res.end(JSON.stringify({ error: 'Origin not allowed' }));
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
      const withinLimit = await checkRateLimit(redis, req.headers);
      if (!withinLimit) {
        res.writeHead(429, {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'no-store',
          'Retry-After': String(RATE_LIMIT_WINDOW_SECONDS)
        });
        res.end(JSON.stringify({ error: 'Rate limit exceeded' }));
        return;
      }
      await redisCommand(redis, ['RPUSH', REDIS_KEY, line]);
      await redisCommand(redis, ['LTRIM', REDIS_KEY, String(-MAX_REDIS_EVENTS), '-1']).catch(() => {});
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

  const localFile = path.resolve(__dirname, '../../data/telemetry/events.ndjson');
  try {
    await fs.mkdir(path.dirname(localFile), { recursive: true });
    await fs.appendFile(localFile, `${line}\n`, 'utf8');
    res.writeHead(204, { 'Cache-Control': 'no-store' });
    res.end();
  } catch (error) {
    if (error?.code === 'EROFS' || error?.code === 'EACCES') {
      console.warn('[polus-telemetry] Local NDJSON filesystem unavailable; returning 204:', error.code);
      res.writeHead(204, { 'Cache-Control': 'no-store' });
      res.end();
      return;
    }
    console.error('[polus-telemetry] Failed to persist local NDJSON telemetry:', error);
    res.writeHead(500, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    });
    res.end(JSON.stringify({ error: 'Failed to store telemetry' }));
  }
}
