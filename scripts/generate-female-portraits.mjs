/**
 * Generates clean, cohesive editorial SVG portraits with subtle radial shading,
 * concentric reticle rings, and serif monograms for the newly added female
 * political leaders, economists, and philosophers.
 */
import fs from 'node:fs';
import path from 'node:path';
import { FEMALE_PERSONALITIES } from './female-leaders-data.mjs';

const PORTRAITS_DIR = path.resolve(import.meta.dirname, '..', 'public', 'personalities', 'portraits');
fs.mkdirSync(PORTRAITS_DIR, { recursive: true });

const PALETTES = [
  ['#25356e', '#141c3d', '#e4ecf9', '#d97757'],
  ['#1b4d3e', '#0f2b23', '#e2f3ec', '#e8a87c'],
  ['#6a2c2c', '#361515', '#fae8e6', '#f2b880'],
  ['#462a68', '#241438', '#efe8fb', '#7dd3c8'],
  ['#2e465c', '#182430', '#e6eff6', '#e08b67'],
  ['#513c28', '#2a1f14', '#f7efe6', '#8db3f2']
];

for (let i = 0; i < FEMALE_PERSONALITIES.length; i++) {
  const person = FEMALE_PERSONALITIES[i];
  const [bgA, bgB, fg, accent] = PALETTES[i % PALETTES.length];
  const initials = person.name.pt
    .split(/\s+/)
    .filter((w) => !['de', 'da', 'do', 'dos', 'das'].includes(w.toLowerCase()))
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');

  const svgPath = path.join(PORTRAITS_DIR, `${person.id}.svg`);
  const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="240" height="240">
  <defs>
    <radialGradient id="rg-${person.id}" cx="30%" cy="24%" r="85%">
      <stop offset="0%" stop-color="${bgA}" />
      <stop offset="100%" stop-color="${bgB}" />
    </radialGradient>
  </defs>
  <rect width="240" height="240" rx="28" fill="url(#rg-${person.id})" />
  <circle cx="120" cy="116" r="88" fill="none" stroke="${fg}" stroke-opacity="0.14" stroke-width="1.2" stroke-dasharray="4 4" />
  <circle cx="120" cy="116" r="74" fill="none" stroke="${accent}" stroke-opacity="0.35" stroke-width="1.5" />
  <path d="M52 240 C58 192, 182 192, 188 240" fill="${fg}" fill-opacity="0.06" />
  <text x="120" y="130" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="64" font-weight="700" fill="${fg}" letter-spacing="3">${initials}</text>
  <rect x="64" y="184" width="112" height="24" rx="12" fill="${bgB}" fill-opacity="0.7" stroke="${accent}" stroke-opacity="0.45" stroke-width="1" />
  <text x="120" y="200" text-anchor="middle" font-family="ui-monospace, monospace" font-size="11.5" font-weight="600" fill="${fg}" fill-opacity="0.9" letter-spacing="1">${person.lifespan}</text>
</svg>`;
  fs.writeFileSync(svgPath, svgContent, 'utf8');
}

console.log(`Generated ${FEMALE_PERSONALITIES.length} refined SVG portraits in ${PORTRAITS_DIR}`);
