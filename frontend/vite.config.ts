import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { defineConfig, loadEnv, type Connect, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { catalogueDevPlugin } from './scripts/catalogue-dev';
import { buildForbiddenHostHtml, isHostAllowed, loadAllowedHosts } from '../scripts/hosts.mjs';
import { handleGeoRequest } from '../scripts/geo.mjs';
import { handleTelemetryRequest, handleTelemetryStatsRequest } from '../scripts/telemetry-store.mjs';

function resolveViteAllowedHosts(cwd: string): string[] | true {
  const rootHosts = resolve(cwd, '..', 'hosts.txt');
  const publicHosts = resolve(cwd, 'public', 'hosts.txt');
  const hostsPath = existsSync(rootHosts) ? rootHosts : publicHosts;
  const rules = loadAllowedHosts(hostsPath);
  if (rules.includes('*')) return true;

  const out: string[] = [];
  for (const rawRule of rules) {
    const rule = String(rawRule || '').trim().toLowerCase().replace(/\.+$/, '');
    if (!rule) continue;
    if (rule.startsWith('[')) {
      const endIdx = rule.indexOf(']');
      const bracketed = endIdx !== -1 ? rule.slice(0, endIdx + 1) : rule;
      const bare = bracketed.slice(1, -1);
      if (bracketed) out.push(bracketed);
      if (bare) out.push(bare);
      continue;
    }
    const colonIdx = rule.indexOf(':');
    const host = (colonIdx !== -1 ? rule.slice(0, colonIdx) : rule).replace(/\.+$/, '');
    if (!host) continue;
    if (host.startsWith('*.')) {
      out.push(host.slice(1));
    } else {
      out.push(host);
    }
  }
  return Array.from(new Set(out));
}

function asyncCssLinkPlugin() {
  return {
    name: 'async-css-link',
    apply: 'build' as const,
    transformIndexHtml(html: string) {
      return html.replace(
        /<link rel="stylesheet" crossorigin href="([^"]+\.css)">/g,
        `<link rel="stylesheet" crossorigin href="$1" media="print" onload="this.media='all'">
    <noscript><link rel="stylesheet" crossorigin href="$1"></noscript>`
      );
    }
  };
}

// Com VITE_ASSETS_CDN, o HTML pede o script e o CSS principais à CDN e, se o pedido falhar (CDN fora do ar, ou deploy
// da CDN e da hospedagem ainda fora de sincronia), repete o pedido no próprio site, que também publica /assets.
// window.__ASSET_BASE diz de onde vêm os arquivos carregados depois (telas sob demanda): a CDN, ou '' após uma falha.
function assetFallbackPlugin(cdn: string) {
  return {
    name: 'asset-cdn-fallback',
    apply: 'build' as const,
    enforce: 'post' as const,
    transformIndexHtml(html: string) {
      if (!cdn) return html;
      const base = cdn.replace(/\/+$/, '');
      const escaped = base.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const script = new RegExp(`<script type="module" crossorigin src="${escaped}(/assets/[^"]+)"`, 'g');
      const style = new RegExp(`(<link rel="stylesheet" crossorigin href="${escaped}(/assets/[^"]+)"[^>]*?)>`, 'g');
      return html
        .replace(
          `<head>`,
          `<head>
    <script>window.__ASSET_BASE=${JSON.stringify(base)}</script>`
        )
        .replace(
          script,
          (_match, path) =>
            `<script type="module" crossorigin src="${base}${path}" onerror="window.__ASSET_BASE='';var s=document.createElement('script');s.type='module';s.src='${path}';document.head.appendChild(s)"`
        )
        .replace(style, (match, tag, path) =>
          match.includes('<noscript>') ? match : `${tag} onerror="this.onerror=null;this.href='${path}'">`
        );
    }
  };
}

function siteOriginPlugin(siteUrl: string) {
  return {
    name: 'site-origin-replace',
    apply: 'build' as const,
    transformIndexHtml(html: string) {
      return html.replace(/https:\/\/(?:open-12axes\.org|12axes\.webglossdev\.tech|polus\.webglossdev\.tech)/g, siteUrl);
    }
  };
}

// Com VITE_ASSETS_CDN, os ícones do <head> (favicon e apple-touch-icon) e o logo das metatags de compartilhamento
// (og:image, twitter:image, JSON-LD) também saem da CDN: cada visita pede de 3 a 4 ícones, e na Vercel todo pedido é cobrado.
function iconCdnPlugin(cdn: string) {
  return {
    name: 'icon-cdn',
    apply: 'build' as const,
    transformIndexHtml(html: string) {
      if (!cdn) return html;
      const base = cdn.replace(/\/+$/, '');
      return html
        .replace(/(<link rel="(?:icon|shortcut icon|apple-touch-icon)"[^>]*? href=")(\/[^"]+)(")/g, `$1${base}$2$3`)
        .replace(/https:\/\/(?:open-12axes\.org|12axes\.webglossdev\.tech|polus\.webglossdev\.tech)\/(logo\.png|og-cover-[a-z]+\.png)/g, `${base}/$1`);
    }
  };
}

function createPolusApiMiddleware(rootDir: string): Connect.NextHandleFunction {
  const projectRoot = resolve(rootDir, '..');
  const hostsFile = join(projectRoot, 'hosts.txt');
  const telemetryFile = join(projectRoot, 'data', 'telemetry', 'events.ndjson');

  return async (req: IncomingMessage, res: ServerResponse, next: Connect.NextFunction) => {
    const reqPath = (req.url ?? '/').split('?')[0].replace(/\/+$/, '') || '/';

    if (existsSync(hostsFile)) {
      const rules = loadAllowedHosts(hostsFile);
      if (!isHostAllowed(req.headers.host, rules)) {
        res.statusCode = 403;
        if (reqPath.startsWith('/api/')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify({ error: 'Host not allowed' }));
        } else {
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.end(buildForbiddenHostHtml(req.headers.host));
        }
        return;
      }
    }

    if (reqPath === '/api/geo') {
      if (req.method === 'OPTIONS') {
        res.writeHead(204, { Allow: 'GET, HEAD, OPTIONS', 'Cache-Control': 'no-store' });
        res.end();
        return;
      }
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        res.writeHead(405, { Allow: 'GET, HEAD, OPTIONS', 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
        res.end(JSON.stringify({ error: 'Method not allowed' }));
        return;
      }
      handleGeoRequest(req, res);
      return;
    }

    if (reqPath === '/api/telemetry') {
      if (req.method === 'OPTIONS') {
        res.writeHead(204, { Allow: 'POST, OPTIONS', 'Cache-Control': 'no-store' });
        res.end();
        return;
      }
      if (req.method !== 'POST') {
        res.writeHead(405, { Allow: 'POST, OPTIONS', 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
        res.end(JSON.stringify({ error: 'Method not allowed' }));
        return;
      }
      await handleTelemetryRequest(req, res, telemetryFile);
      return;
    }

    if (reqPath === '/api/telemetry-stats') {
      if (req.method === 'OPTIONS') {
        res.writeHead(204, { Allow: 'GET, HEAD, OPTIONS', 'Cache-Control': 'no-store' });
        res.end();
        return;
      }
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        res.writeHead(405, { Allow: 'GET, HEAD, OPTIONS', 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
        res.end(JSON.stringify({ error: 'Method not allowed' }));
        return;
      }
      await handleTelemetryStatsRequest(req, res, telemetryFile);
      return;
    }

    next();
  };
}

function polusLocalApiPlugin(): Plugin {
  return {
    name: 'polus-local-api',
    configureServer(server) {
      server.middlewares.use(createPolusApiMiddleware(server.config.root));
    },
    configurePreviewServer(server) {
      server.middlewares.use(createPolusApiMiddleware(server.config.root));
    }
  };
}

export default defineConfig(({ mode }) => {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const cwd = (globalThis as { process?: { cwd: () => string } }).process?.cwd?.() ?? '.';
  const env = loadEnv(mode, cwd, '');
  const siteUrl = (env.SITE_URL || env.VITE_SITE_URL || 'https://polus.webglossdev.tech').trim().replace(/\/+$/, '');
  const proxyTarget = env.VITE_API_PROXY_TARGET || 'http://localhost:8080';
  const assetsCdn = (env.VITE_ASSETS_CDN || '').trim().replace(/\/+$/, '');
  // Commit em build: só fixa SHA nos nomes quando VITE_ASSETS_CDN espelha Vercel + Cloudflare Pages;
  // em build single-origin na Vercel o hash de conteúdo do Vite evita colisão de chunks e cache vencido.
  const commitSha = assetsCdn ? (env.VERCEL_GIT_COMMIT_SHA || env.CF_PAGES_COMMIT_SHA || '').slice(0, 10) : '';
  const allowedHosts = resolveViteAllowedHosts(cwd);

  return {
    plugins: [
      react(),
      asyncCssLinkPlugin(),
      siteOriginPlugin(siteUrl),
      assetFallbackPlugin((env.VITE_ASSETS_CDN || '').replace(/\/+$/, '')),
      iconCdnPlugin((env.VITE_ASSETS_CDN || '').replace(/\/+$/, '')),
      polusLocalApiPlugin(),
      catalogueDevPlugin()
    ],
    experimental: {
      // Com VITE_ASSETS_CDN, os arquivos de /assets (JS, CSS e fontes com hash) são pedidos a essa CDN e a hospedagem
      // do site entrega só o HTML. Os arquivos de public/ (favicon etc.) continuam no próprio site.
      renderBuiltUrl(filename, { type, hostType }) {
        const cdn = (env.VITE_ASSETS_CDN || '').replace(/\/+$/, '');
        if (!cdn || type !== 'asset') return undefined;
        // HTML: direto na CDN (com fallback, ver assetFallbackPlugin). CSS: relativo, as fontes acompanham o CSS que carregou.
        // JS (telas sob demanda): a base é decidida na hora, em window.__ASSET_BASE.
        if (hostType === 'html') return `${cdn}/${filename}`;
        if (hostType === 'css') return { relative: true };
        return { runtime: `(window.__ASSET_BASE||"")+${JSON.stringify(`/${filename}`)}` };
      }
    },
    // Bibliotecas carregadas sob demanda (cartão de compartilhar e planilha): sem isto o servidor de desenvolvimento só as
    // descobre ao clicar, re-otimiza no meio da sessão e o navegador fica com um arquivo desatualizado (504 "Outdated Optimize Dep").
    optimizeDeps: { include: ['html-to-image', 'exceljs'] },
    // es2022: o dicionário de idioma é carregado com await no topo do módulo (src/i18n).
    build: {
      target: 'es2022',
      // A Vercel (HTML) e o Cloudflare Pages (/assets) fazem builds separados do mesmo commit, e o hash de conteúdo do Vite
      // sai diferente em cada um: o HTML da Vercel pedia à CDN arquivos que só existiam na própria Vercel, o pedido falhava
      // e todo o JS voltava a ser servido (e cobrado) pela Vercel. Com o SHA do commit no nome, JS e CSS têm o mesmo nome
      // nos dois lugares. Sem SHA (build local), vale o hash de sempre.
      rollupOptions: {
        output: {
          manualChunks(id: string) {
            const norm = id.replace(/\\/g, '/');
            if (norm.includes('/node_modules/three/')) return 'vendor-three';
            if (norm.includes('/node_modules/d3-')) return 'vendor-geo';
            if (
              norm.includes('/node_modules/react/') ||
              norm.includes('/node_modules/react-dom/') ||
              norm.includes('/node_modules/scheduler/')
            ) {
              return 'vendor-react';
            }
            if (norm.endsWith('/data/personalities-evidence.json')) return 'data-evidence-personalities';
            if (norm.endsWith('/data/countries-evidence.json')) return 'data-evidence-countries';
            if (norm.endsWith('/data/ideologies-evidence.json')) return 'data-evidence-ideologies';
            if (norm.endsWith('/data/parties-evidence.json')) return 'data-evidence-parties';
            if (norm.endsWith('/data/question-help.json')) return 'data-help-pt';
            if (norm.endsWith('/data/i18n/en/question-help.json')) return 'data-help-en';
            if (norm.endsWith('/data/personalities.json')) return 'data-pers-pt';
            if (norm.endsWith('/data/i18n/en/personalities.json')) return 'data-pers-en';
            if (norm.endsWith('/data/personality-profiles.json')) return 'data-pers-profiles';
            if (norm.endsWith('/data/countries-profiles.json')) return 'data-country-profiles';
            if (norm.endsWith('/data/ideology-profiles.json')) return 'data-ideology-profiles';
            if (norm.endsWith('/data/countries.json') || norm.endsWith('/data/i18n/en/countries.json')) {
              return 'data-catalog-countries';
            }
            if (norm.endsWith('/data/ideologies.json') || norm.endsWith('/data/i18n/en/ideologies.json')) {
              return 'data-catalog-ideologies';
            }
            if (
              norm.endsWith('/data/parties.json') ||
              norm.endsWith('/data/i18n/en/parties.json') ||
              norm.endsWith('/data/parties-profiles.json')
            ) {
              return 'data-catalog-parties';
            }
            if (norm.endsWith('/data/books.json')) return 'data-books';
            if (
              norm.endsWith('/data/questions-pool.json') ||
              norm.endsWith('/data/i18n/en/questions.json') ||
              norm.endsWith('/data/questions-irt-params.json') ||
              norm.endsWith('/data/archetype-questions.json')
            ) {
              return 'data-questions';
            }
            return undefined;
          },
          ...(commitSha
            ? {
                entryFileNames: `assets/[name]-${commitSha}.js`,
                chunkFileNames: `assets/[name]-${commitSha}.js`,
                assetFileNames: (info: { name?: string }) =>
                  info.name?.endsWith('.css') ? `assets/[name]-${commitSha}[extname]` : 'assets/[name]-[hash][extname]'
              }
            : {})
        }
      }
    },
    test: {
      environment: 'node',
    },
    server: {
      // The backend's OriginEnforcementFilter allowlists http://localhost:5173 and
      // http://127.0.0.1:5173 and rejects /api requests without Origin/Referer, so
      // the dev server must stay on 5173 and the proxy must forward the browser's
      // own Origin/Referer headers untouched.
      allowedHosts,
      fs: { allow: ['..'] },
      port: 5173,
      strictPort: true,
      proxy: {
        '/api': {
          target: proxyTarget,
          changeOrigin: true,
          secure: true
        }
      }
    },
    preview: {
      allowedHosts
    }
  };
});
