/**
 * Open 12 Axes — Zero-Dependency Static Bundler & Dev Server
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { buildForbiddenHostHtml, isHostAllowed, loadAllowedHosts } from './hosts.mjs';
import { handleGeoRequest } from './geo.mjs';
import { handleTelemetryRequest, handleTelemetryStatsRequest } from './telemetry-store.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const DIST_DIR = path.join(ROOT, 'frontend', 'dist');
const HOSTS_FILE = path.join(ROOT, 'hosts.txt');
const TELEMETRY_FILE = path.join(ROOT, 'data', 'telemetry', 'events.ndjson');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.wasm': 'application/wasm',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.ico': 'image/x-icon',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8'
};

function resolveDistFile(urlPath) {
  const rel = urlPath.replace(/^\/+/, '').replace(/\/+$/, '');
  const candidates = rel
    ? [
        path.join(DIST_DIR, rel),
        path.join(DIST_DIR, `${rel}.html`),
        path.join(DIST_DIR, rel, 'index.html')
      ]
    : [path.join(DIST_DIR, 'index.html')];

  for (const candidate of candidates) {
    if (!candidate.startsWith(DIST_DIR)) continue;
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      return candidate;
    }
  }
  const hasExtension = path.posix.basename(urlPath).includes('.');
  if (!hasExtension) {
    const spaFallback = path.join(DIST_DIR, 'index.html');
    if (fs.existsSync(spaFallback)) return spaFallback;
  }
  return null;
}

export function createOpenServer(port = 4180) {
  const server = http.createServer(async (req, res) => {
    const allowedRules = loadAllowedHosts(HOSTS_FILE);
    const hostHeader = req.headers.host;
    const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);

    if (!isHostAllowed(hostHeader, allowedRules)) {
      if (urlPath.startsWith('/api/')) {
        res.writeHead(403, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: 'Host not allowed' }));
      } else {
        res.writeHead(403, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(buildForbiddenHostHtml(hostHeader));
      }
      return;
    }

    if (urlPath === '/api/geo' && (req.method === 'GET' || req.method === 'HEAD')) {
      handleGeoRequest(req, res);
      return;
    }

    if (urlPath === '/api/telemetry') {
      if (req.method === 'OPTIONS') {
        res.writeHead(204);
        res.end();
        return;
      }
      if (req.method !== 'POST') {
        res.writeHead(405, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: 'Method not allowed' }));
        return;
      }
      await handleTelemetryRequest(req, res, TELEMETRY_FILE);
      return;
    }

    if (urlPath === '/api/telemetry-stats') {
      if (req.method === 'OPTIONS') {
        res.writeHead(204, { 'Cache-Control': 'no-store' });
        res.end();
        return;
      }
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        res.writeHead(405, {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'no-store'
        });
        res.end(JSON.stringify({ error: 'Method not allowed' }));
        return;
      }
      await handleTelemetryStatsRequest(req, res, TELEMETRY_FILE);
      return;
    }

    if (urlPath === '/hosts.txt' && (req.method === 'GET' || req.method === 'HEAD')) {
      if (fs.existsSync(HOSTS_FILE)) {
        res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
        if (req.method === 'HEAD') res.end();
        else fs.createReadStream(HOSTS_FILE).pipe(res);
        return;
      }
    }

    const filePath = resolveDistFile(urlPath);

    if (!filePath) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const mime = MIME_TYPES[ext] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': mime });
    if (req.method === 'HEAD') {
      res.end();
      return;
    }
    fs.createReadStream(filePath).pipe(res);
  });

  return new Promise((resolve) => {
    server.listen(port, '127.0.0.1', () => {
      console.log(`Open 12 Axes server running at http://127.0.0.1:${port}`);
      resolve(server);
    });
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) {
  const port = parseInt(process.argv[2] || process.env.PORT || '4180', 10);
  createOpenServer(port);
}
