import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { join, resolve, sep } from 'node:path';
import { promisify } from 'node:util';
import type { Plugin } from 'vite';
import { buildForbiddenHostHtml, isHostAllowed, loadAllowedHosts } from '../../scripts/hosts.mjs';
import { handleGeoRequest } from '../../scripts/geo.mjs';
import { handleTelemetryRequest } from '../../scripts/telemetry-store.mjs';

const run = promisify(execFile);

// Catalogue pages are generated HTML, so Vite's SPA fallback cannot render them.
export function catalogueDevPlugin(): Plugin {
  return {
    name: 'catalogue-pages-dev',
    apply: 'serve',
    configureServer(server) {
      const root = server.config.root;
      const projectRoot = resolve(root, '..');
      const hostsFile = join(projectRoot, 'hosts.txt');
      const telemetryFile = join(projectRoot, 'data', 'telemetry', 'events.ndjson');
      const scripts = join(root, 'scripts');
      const data = resolve(root, '../data');
      const output = join(root, 'node_modules/.cache/catalogue-pages');
      const telemetryDir = join(data, 'telemetry');
      let generation: Promise<unknown> | undefined =
        existsSync(join(output, 'ideologies.html')) &&
        existsSync(join(output, 'tree-data', 'pt-ideologies.json')) &&
        existsSync(join(output, 'robots.txt')) &&
        existsSync(join(output, 'sitemaps', 'core.xml'))
          ? Promise.resolve()
          : undefined;

      if (!process.env.VITEST) {
        server.watcher.add([scripts, data, hostsFile]);
        const onFsUpdate = (_path: string) => {
          if (_path.startsWith(telemetryDir + sep) || _path === telemetryFile) {
            return;
          }
          if (_path === hostsFile) {
            void server.restart();
            return;
          }
          if (_path.startsWith(scripts + sep) || _path.startsWith(data + sep)) {
            generation = undefined;
            server.ws.send({ type: 'full-reload' });
          }
        };
        server.watcher.on('change', onFsUpdate);
        server.watcher.on('unlink', onFsUpdate);
      }

      server.middlewares.use(async (req, res, next) => {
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

        if (reqPath === '/api/geo' && (req.method === 'GET' || req.method === 'HEAD')) {
          handleGeoRequest(req, res);
          return;
        }

        if (reqPath === '/api/telemetry') {
          if (req.method === 'OPTIONS') {
            res.statusCode = 204;
            res.end();
            return;
          }
          if (req.method !== 'POST') {
            res.statusCode = 405;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(JSON.stringify({ error: 'Method not allowed' }));
            return;
          }
          await handleTelemetryRequest(req, res, telemetryFile);
          return;
        }

        if (reqPath === '/hosts.txt' && (req.method === 'GET' || req.method === 'HEAD')) {
          if (existsSync(hostsFile)) {
            const content = await readFile(hostsFile, 'utf8');
            res.setHeader('Content-Type', 'text/plain; charset=utf-8');
            res.setHeader('Cache-Control', 'no-store');
            res.end(req.method === 'HEAD' ? undefined : content);
            return;
          }
        }

        if (req.method !== 'GET' && req.method !== 'HEAD') return next();
        const path = reqPath === '/' ? '' : reqPath;
        const catalogue = /^\/(?:en\/|es\/|de\/|it\/|ru\/|fr\/)?(?:ideologies|personalities|countries|parties|books|livros|terms|privacy)(?:\/[a-z0-9-]+)?(?:\.html)?$/.test(path);
        const stylesheet = /^\/(?:ideologies|personalities|countries|parties|profile|books|policy)\.css$/.test(path);
        const treeData = /^\/tree-data\/(?:pt|en|es|de|it|ru|fr)-(?:ideologies|personalities|countries|parties)\.json$/.test(path);
        const seoText = /^\/(?:robots|llms|llms-full)\.txt$/.test(path);
        const seoXml = /^\/(?:sitemap\.xml|sitemaps\/[a-z0-9-]+\.xml)$/.test(path);
        if (!catalogue && !stylesheet && !treeData && !seoText && !seoXml) return next();

        try {
          generation ??= run(process.execPath, [join(scripts, 'generate-pages.mjs'), '--catalogue-only']);
          await generation;
          const file = stylesheet || treeData || seoText || seoXml || path.endsWith('.html') ? path : `${path}.html`;
          const content = await readFile(join(output, file));
          res.setHeader(
            'Content-Type',
            stylesheet
              ? 'text/css; charset=utf-8'
              : treeData
                ? 'application/json; charset=utf-8'
                : seoText
                  ? 'text/plain; charset=utf-8'
                  : seoXml
                    ? 'application/xml; charset=utf-8'
                    : 'text/html; charset=utf-8'
          );
          res.setHeader('Cache-Control', 'no-cache');
          const body = stylesheet || treeData || seoText || seoXml ? content : await server.transformIndexHtml(path, content.toString());
          res.end(req.method === 'HEAD' ? undefined : body);
        } catch (error) {
          if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
            res.statusCode = 404;
            res.end('Catalogue page not found');
          } else {
            generation = undefined;
            next(error);
          }
        }
      });
    }
  };
}
