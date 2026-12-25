/**
 * Open 12 Axes — Client-side hosts.txt Allowlist Guard
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

export const FALLBACK_ALLOWED_HOSTS = [
  'localhost',
  '127.0.0.1',
  '[::1]',
  'polus.webglossdev.tech',
  'www.polus.webglossdev.tech',
  'open-12axes.org',
  'www.open-12axes.org',
  '*.open-12axes.org',
  'webglossdev.github.io',
  '12axes.webglossdev.tech'
];

export function parseHostsFile(content: string): string[] {
  if (!content) return [];
  const rules: string[] = [];
  for (const rawLine of content.split(/\r?\n/)) {
    const noComment = rawLine.replace(/#.*$/, '').trim();
    if (!noComment) continue;
    for (const token of noComment.split(/\s+/)) {
      const normalized = token.trim().toLowerCase().replace(/\.+$/, '');
      if (normalized) rules.push(normalized);
    }
  }
  return Array.from(new Set(rules));
}

function splitHostAndPort(rawHost: string): { host: string; hostPort: string } {
  const value = rawHost.trim().toLowerCase();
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

function ruleHasPort(rule: string): boolean {
  if (rule.startsWith('[')) return rule.includes(']:');
  return rule.includes(':');
}

export function isHostAllowed(hostInput: string | null | undefined, rules: string[]): boolean {
  if (!Array.isArray(rules) || rules.length === 0) return false;
  const { host, hostPort } = splitHostAndPort(hostInput ?? '');
  if (!host) return false;

  for (const rawRule of rules) {
    const rule = rawRule.trim().toLowerCase().replace(/\.+$/, '');
    if (!rule) continue;
    if (rule === '*') return true;

    if (ruleHasPort(rule)) {
      if (hostPort === rule) return true;
      continue;
    }

    if (rule.startsWith('*.')) {
      const suffix = rule.slice(1);
      if (host.endsWith(suffix) && host.length > suffix.length) return true;
      continue;
    }

    if (host === rule) return true;
  }

  return false;
}

export async function checkCurrentHost(): Promise<{ allowed: boolean; hostname: string }> {
  if (typeof window === 'undefined') {
    return { allowed: true, hostname: 'localhost' };
  }
  const currentHost = window.location.host || window.location.hostname || '';
  const hostname = window.location.hostname || currentHost;

  try {
    const res = await fetch('/hosts.txt', { cache: 'no-store' });
    if (res.ok) {
      const text = await res.text();
      const rules = parseHostsFile(text);
      if (rules.length > 0) {
        return { allowed: isHostAllowed(currentHost, rules), hostname };
      }
    }
  } catch {
    // Offline fallback below
  }

  return { allowed: isHostAllowed(currentHost, FALLBACK_ALLOWED_HOSTS), hostname };
}
