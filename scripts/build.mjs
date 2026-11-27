/**
 * Open 12 Axes — Static Production Builder (`dist/`)
 * SPDX-License-Identifier: AGPL-3.0-or-later
 *
 * Packages `index.html`, `/src/`, and `/public/` into a clean, self-contained
 * static deployment folder (`dist/`) ready for Cloudflare Pages, GitHub Pages, or Netlify.
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const DIST = path.join(ROOT, 'dist');
const PUBLIC_DIR = path.join(ROOT, 'public');
const SRC_DIR = path.join(ROOT, 'src');

if (fs.existsSync(DIST)) {
  fs.rmSync(DIST, { recursive: true, force: true });
}
fs.mkdirSync(DIST, { recursive: true });

// 1. Copy public assets to root of `dist/`
fs.cpSync(PUBLIC_DIR, DIST, { recursive: true });

// 2. Copy `src/` to `dist/src/`
fs.cpSync(SRC_DIR, path.join(DIST, 'src'), { recursive: true });

// 3. Copy `index.html` and `LICENSE`
fs.copyFileSync(path.join(ROOT, 'index.html'), path.join(DIST, 'index.html'));
if (fs.existsSync(path.join(ROOT, 'LICENSE'))) {
  fs.copyFileSync(path.join(ROOT, 'LICENSE'), path.join(DIST, 'LICENSE'));
}

console.log(`Static production build complete in: ${DIST}`);
