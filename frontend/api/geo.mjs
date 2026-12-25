/**
 * Polus — Vercel Serverless Volatile Geo Endpoint (/api/geo)
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import { extractEdgeGeo } from './_lib/telemetryCore.mjs';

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

  const geo = extractEdgeGeo(req.headers || {});
  res.writeHead(200, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  if (req.method === 'HEAD') {
    res.end();
    return;
  }
  res.end(
    JSON.stringify({
      countryCode: geo.country,
      country: geo.country,
      region: geo.region,
      city: geo.city
    })
  );
}
