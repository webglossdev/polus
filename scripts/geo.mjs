/**
 * Polus (12 Axes) — Volatile Edge IP-Country Header Reader
 * SPDX-License-Identifier: AGPL-3.0-or-later
 *
 * Reflects coarse ISO-3166 alpha-2 country headers sent by CDN/reverse proxies
 * back to the caller in memory only (zero disk writes, zero logging).
 */

const IGNORED_CODES = new Set(['XX', 'T1', 'UNK', 'ZZ']);

export function extractEdgeCountryCode(headers = {}) {
  const candidates = [
    headers['cf-ipcountry'],
    headers['x-vercel-ip-country'],
    headers['x-country-code'],
    headers['x-appengine-country']
  ];
  for (const raw of candidates) {
    const val = Array.isArray(raw) ? raw[0] : raw;
    if (typeof val !== 'string') continue;
    const code = val.trim().toUpperCase();
    if (/^[A-Z]{2}$/.test(code) && !IGNORED_CODES.has(code)) {
      return code;
    }
  }
  return null;
}

export function handleGeoRequest(req, res) {
  const countryCode = extractEdgeCountryCode(req.headers);
  res.writeHead(200, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  if (req.method === 'HEAD') {
    res.end();
    return;
  }
  res.end(JSON.stringify({ countryCode }));
}
