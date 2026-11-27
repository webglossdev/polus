/**
 * Open 12 Axes — Restaura UTF-8 limpo a partir da cópia base em 12axes-main-plagio/frontend
 * e aplica em UTF-8 estrito todas as personalizações de licença (GNU AGPLv3), caminhos (`../data`),
 * remoção de tracking (GA), remoção de carteiras pessoais e URL pública `open-12axes.org`.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FRONTEND = path.resolve(__dirname, '../frontend');
const ORIG_FRONTEND = path.resolve(__dirname, '../../12axes-main-plagio/frontend');

function walk(dir) {
  const out = [];
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    if (fs.statSync(full).isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

function cleanText(text, relPath) {
  let s = text;

  // 1. Data path override (../backend/src/main/resources/data -> ../data)
  if (relPath === 'scripts/catalogue-dev.ts' || relPath === 'scripts/generate-pages.mjs') {
    s = s.replace(/\.\.\/backend\/src\/main\/resources\/data/g, '../data');
  }

  // 2. Remove Google Analytics snippet in generate-pages.mjs
  if (relPath === 'scripts/generate-pages.mjs') {
    s = s.replace(
      /const GOOGLE_ANALYTICS_SNIPPET = `[\s\S]*?`;/,
      "const GOOGLE_ANALYTICS_SNIPPET = '';"
    );
  }

  // 3. Open-source seller identification in seller.mjs
  if (relPath === 'scripts/seller.mjs') {
    s =
      "// Identificação do projeto (código aberto GNU AGPLv3, sem fins lucrativos).\nexport const SELLER = 'Open 12 Axes (GNU AGPLv3 — projeto comunitário de código aberto)';\n";
  }

  // 4. Clear personal donation addresses in src/i18n/*.ts
  if (relPath.startsWith('src/i18n/') && relPath.endsWith('.ts')) {
    s = s.replace(/address:\s*\r?\n?\s*'[^']*'/g, "address: ''");
  }

  // 5. License, repo and domain cleanup in UTF-8
  s = s
    .replace(
      /https:\/\/github\.com\/RomanCypherpunk\/12axes\/blob\/main\/LICENSE/g,
      'https://www.gnu.org/licenses/agpl-3.0.html'
    )
    .replace(/RomanCypherpunk\/12axes/g, 'open-12axes/open-12axes')
    .replace(/12axes\.vercel\.app/g, 'open-12axes.org')
    .replace(/© 2026\. Todos os direitos reservados/g, 'Open 12 Axes · GNU AGPLv3')
    .replace(/© 2026 12 Axes\. All rights reserved/g, 'Open 12 Axes · GNU AGPLv3')
    .replace(/© 2026\. All rights reserved/g, 'Open 12 Axes · GNU AGPLv3')
    .replace(/Todos os direitos reservados/g, 'GNU AGPLv3')
    .replace(/All rights reserved/g, 'GNU AGPLv3');

  return s;
}

function main() {
  if (!fs.existsSync(ORIG_FRONTEND)) {
    throw new Error(`Original frontend not found at ${ORIG_FRONTEND}`);
  }

  const targets = [
    ...walk(path.join(ORIG_FRONTEND, 'scripts')),
    ...walk(path.join(ORIG_FRONTEND, 'src', 'i18n')),
    path.join(ORIG_FRONTEND, 'vite.config.ts')
  ];

  let restored = 0;
  for (const origPath of targets) {
    const rel = path.relative(ORIG_FRONTEND, origPath).replace(/\\/g, '/');
    const dstPath = path.join(FRONTEND, rel);
    const origContent = fs.readFileSync(origPath, 'utf8');
    const cleaned = cleanText(origContent, rel);
    fs.writeFileSync(dstPath, cleaned, 'utf8');
    restored++;
  }

  console.log(`Restaurados e limpos ${restored} arquivos em UTF-8 estrito.`);
}

main();
