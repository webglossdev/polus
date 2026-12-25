import { describe, expect, it } from 'vitest';
import { FALLBACK_ALLOWED_HOSTS, isHostAllowed, parseHostsFile } from '../src/utils/hostGuard';

describe('hostGuard hosts.txt allowlist', () => {
  const rules = parseHostsFile(`
    # comment line
    localhost
    127.0.0.1 # inline comment
    [::1]
    *.open-12axes.org
    preview.example.com:8443
  `);

  it('parses rules ignoring comments, whitespace, and duplicates', () => {
    expect(rules).toEqual(['localhost', '127.0.0.1', '[::1]', '*.open-12axes.org', 'preview.example.com:8443']);
  });

  it('allows exact hosts with or without default/custom ports', () => {
    expect(isHostAllowed('localhost', rules)).toBe(true);
    expect(isHostAllowed('localhost:5179', rules)).toBe(true);
    expect(isHostAllowed('127.0.0.1:4180', rules)).toBe(true);
    expect(isHostAllowed('[::1]:5179', rules)).toBe(true);
  });

  it('supports wildcard subdomains and rejects lookalike/disallowed hosts', () => {
    expect(isHostAllowed('atlas.open-12axes.org', rules)).toBe(true);
    expect(isHostAllowed('sub.atlas.open-12axes.org:443', rules)).toBe(true);
    expect(isHostAllowed('open-12axes.org', rules)).toBe(false);
    expect(isHostAllowed('open-12axes.org.evil.com', rules)).toBe(false);
    expect(isHostAllowed('evil-localhost', rules)).toBe(false);
    expect(isHostAllowed('', rules)).toBe(false);
  });

  it('respects port-bound rules strictly', () => {
    expect(isHostAllowed('preview.example.com:8443', rules)).toBe(true);
    expect(isHostAllowed('preview.example.com:3000', rules)).toBe(false);
    expect(isHostAllowed('preview.example.com', rules)).toBe(false);
  });

  it('allows canonical Polus production domain in offline fallback list', () => {
    expect(isHostAllowed('polus.webglossdev.tech', FALLBACK_ALLOWED_HOSTS)).toBe(true);
    expect(isHostAllowed('www.polus.webglossdev.tech', FALLBACK_ALLOWED_HOSTS)).toBe(true);
  });
});
