/**
 * Open 12 Axes — Server-side hosts.txt Allowlist Validator
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import fs from 'node:fs';

/**
 * Extracts normalized allowlist rules from hosts.txt content.
 */
export function parseHostsFile(content) {
  if (!content) return [];
  const rules = [];
  for (const rawLine of String(content).split(/\r?\n/)) {
    const noComment = rawLine.replace(/#.*$/, '').trim();
    if (!noComment) continue;
    for (const token of noComment.split(/\s+/)) {
      const normalized = token.trim().toLowerCase().replace(/\.+$/, '');
      if (normalized) rules.push(normalized);
    }
  }
  return Array.from(new Set(rules));
}

function splitHostAndPort(rawHost) {
  const value = String(rawHost || '').trim().toLowerCase();
  if (!value) return { host: '', hostPort: '' };
  if (value.startsWith('[')) {
    const endIdx = value.indexOf(']');
    if (endIdx !== -1) {
      const ipv6 = value.slice(0, endIdx + 1).replace(/\.+$/, '');
      const rest = value.slice(endIdx + 1);
      const port = rest.startsWith(':') ? rest.slice(1) : '';
      return { host: ipv6, hostPort: port ? `${ipv6}:${port}` : ipv6 };
    }
  }
  const colonIdx = value.indexOf(':');
  if (colonIdx !== -1) {
    const h = value.slice(0, colonIdx).replace(/\.+$/, '');
    const p = value.slice(colonIdx + 1);
    return { host: h, hostPort: p ? `${h}:${p}` : h };
  }
  const clean = value.replace(/\.+$/, '');
  return { host: clean, hostPort: clean };
}

function ruleHasPort(rule) {
  if (rule.startsWith('[')) return rule.includes(']:');
  return rule.includes(':');
}

/**
 * Checks whether an incoming HTTP Host header or browser hostname is permitted by parsed rules.
 */
export function isHostAllowed(hostHeader, rules) {
  if (!Array.isArray(rules) || rules.length === 0) return false;
  const { host, hostPort } = splitHostAndPort(hostHeader);
  if (!host) return false;

  for (const rawRule of rules) {
    const rule = String(rawRule || '').trim().toLowerCase().replace(/\.+$/, '');
    if (!rule) continue;
    if (rule === '*') return true;

    if (ruleHasPort(rule)) {
      if (hostPort === rule) return true;
      continue;
    }

    if (rule.startsWith('*.')) {
      const suffix = rule.slice(1); // ".example.com"
      if (host.endsWith(suffix) && host.length > suffix.length) return true;
      continue;
    }

    if (host === rule) return true;
  }

  return false;
}

const cache = new Map();

/**
 * Loads and parses hosts.txt with mtimeMs invalidation so runtime edits take effect immediately.
 */
export function loadAllowedHosts(filePath) {
  try {
    const stat = fs.statSync(filePath);
    const cached = cache.get(filePath);
    if (cached && cached.mtimeMs === stat.mtimeMs) {
      return cached.rules;
    }
    const content = fs.readFileSync(filePath, 'utf8');
    const rules = parseHostsFile(content);
    cache.set(filePath, { mtimeMs: stat.mtimeMs, rules });
    return rules;
  } catch {
    return ['localhost', '127.0.0.1', '[::1]'];
  }
}

export function buildForbiddenHostHtml(hostHeader) {
  const safeHost = String(hostHeader || 'unknown').replace(/[<>&"]/g, '');
  return `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>403 — Host não autorizado | 12 Axes</title>
  <style>
    :root{color-scheme:dark}
    body{margin:0;min-height:100vh;display:grid;place-items:center;background:#050608;color:#F5F7FA;font-family:system-ui,-apple-system,sans-serif;padding:24px}
    .card{max-width:520px;width:100%;border:1px solid rgba(255,255,255,.12);background:#0A0C12;padding:32px}
    .tag{font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:#C87A72;font-weight:700;margin:0 0 12px}
    h1{font-size:24px;margin:0 0 12px;letter-spacing:-.02em}
    p{margin:0;color:#9EA6B6;line-height:1.6;font-size:14px}
    code{color:#F5F7FA;background:rgba(255,255,255,.06);padding:2px 6px}
  </style>
</head>
<body>
  <main class="card">
    <p class="tag">HTTP 403 · hosts.txt</p>
    <h1>Domínio não autorizado</h1>
    <p>O endereço <code>${safeHost}</code> não consta na lista de hosts permitidos em <code>hosts.txt</code>.</p>
  </main>
</body>
</html>`;
}
