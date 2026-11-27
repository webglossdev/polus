import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { SITE_HOST } from './site-config.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = resolve(__dirname, '../public');

function buildSvg({ kicker, title, subtitle, metrics, bars, footer }) {
  const esc = (s) =>
    String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const barMarkup = bars
    .map((b, i) => {
      const y = 390 + i * 44;
      const w = Math.round((426 * b.pct) / 100);
      return `
        <g>
          <rect x="668" y="${y}" width="426" height="10" rx="5" fill="#171C29" />
          <rect x="668" y="${y}" width="${w}" height="10" rx="5" fill="${b.color}" />
          <circle cx="${668 + w}" cy="${y + 5}" r="7" fill="#050608" stroke="${b.color}" stroke-width="3" />
          <text x="668" y="${y - 9}" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="14" font-weight="600" fill="#9EA6B6">${esc(b.label)}</text>
          <text x="1094" y="${y - 9}" text-anchor="end" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="14" font-weight="700" fill="#F5F7FA">${b.pct}%</text>
        </g>`;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#050608"/>
      <stop offset="55%" stop-color="#0A0E17"/>
      <stop offset="100%" stop-color="#0D1524"/>
    </linearGradient>
    <radialGradient id="glow1" cx="22%" cy="22%" r="48%">
      <stop offset="0%" stop-color="#8CB4E0" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#050608" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glow2" cx="84%" cy="74%" r="45%">
      <stop offset="0%" stop-color="#56D6C4" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="#050608" stop-opacity="0"/>
    </radialGradient>
  </defs>

  <rect width="1200" height="630" fill="url(#bg)"/>
  <rect width="1200" height="630" fill="url(#glow1)"/>
  <rect width="1200" height="630" fill="url(#glow2)"/>

  <!-- Subtle architectural grid -->
  <g stroke="#FFFFFF" stroke-opacity="0.04" stroke-width="1">
    <line x1="80" y1="0" x2="80" y2="630"/>
    <line x1="600" y1="0" x2="600" y2="630"/>
    <line x1="1120" y1="0" x2="1120" y2="630"/>
    <line x1="0" y1="90" x2="1200" y2="90"/>
    <line x1="0" y1="545" x2="1200" y2="545"/>
  </g>

  <!-- Outer Obsidian panel frame -->
  <rect x="44" y="40" width="1112" height="550" rx="28" fill="#080B12" fill-opacity="0.72" stroke="#FFFFFF" stroke-opacity="0.12" stroke-width="1.5"/>

  <!-- Brand reticle & wordmark -->
  <g transform="translate(88, 84)">
    <polygon points="24,3 38.8,9.2 45,24 38.8,38.8 24,45 9.2,38.8 3,24 9.2,9.2" fill="none" stroke="#8CB4E0" stroke-width="2" stroke-opacity="0.72"/>
    <line x1="24" y1="5" x2="24" y2="43" stroke="#F5F7FA" stroke-width="1.8" stroke-opacity="0.8"/>
    <line x1="5" y1="24" x2="43" y2="24" stroke="#F5F7FA" stroke-width="1.8" stroke-opacity="0.8"/>
    <circle cx="24" cy="24" r="4.5" fill="#56D6C4"/>
    <text x="64" y="34" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="30" font-weight="800" fill="#F5F7FA">Polus<tspan fill="#8CB4E0" font-weight="500" font-size="22"> · 13 axes</tspan></text>
  </g>

  <!-- Kicker pill -->
  <rect x="88" y="164" width="480" height="36" rx="18" fill="#8CB4E0" fill-opacity="0.14" stroke="#8CB4E0" stroke-opacity="0.35"/>
  <text x="108" y="187" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="14.5" font-weight="700" letter-spacing="1.4" fill="#8CB4E0">${esc(kicker)}</text>

  <!-- Headline -->
  <text x="88" y="260" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="43" font-weight="800" letter-spacing="-1" fill="#F5F7FA">${esc(title[0])}</text>
  <text x="88" y="314" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="43" font-weight="800" letter-spacing="-1" fill="#56D6C4">${esc(title[1])}</text>

  <!-- Subtitle -->
  <text x="88" y="370" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="20" font-weight="500" fill="#9EA6B6">${esc(subtitle[0])}</text>
  <text x="88" y="400" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="20" font-weight="500" fill="#9EA6B6">${esc(subtitle[1])}</text>

  <!-- Metrics strip -->
  <g transform="translate(88, 456)">
    ${metrics
      .map(
        (m, idx) => `
      <g transform="translate(${idx * 130}, 0)">
        <rect width="118" height="68" rx="12" fill="#101522" stroke="#FFFFFF" stroke-opacity="0.1"/>
        <text x="14" y="33" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="24" font-weight="800" fill="#F5F7FA">${esc(m[0])}</text>
        <text x="14" y="54" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="13" font-weight="600" fill="#9EA6B6">${esc(m[1])}</text>
      </g>`
      )
      .join('')}
  </g>

  <!-- Right radar/bar card -->
  <rect x="638" y="84" width="490" height="456" rx="22" fill="#0B0F1A" stroke="#FFFFFF" stroke-opacity="0.11"/>
  <text x="668" y="130" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="13.5" font-weight="700" letter-spacing="1.5" fill="#56D6C4">SCIENTIFIC AUDIT · FGV · V-DEM · WVS 7</text>

  <!-- Stylized 12-axis octagon -->
  <g transform="translate(883, 246)">
    <circle cx="0" cy="0" r="88" fill="none" stroke="#FFFFFF" stroke-opacity="0.09" stroke-width="1"/>
    <circle cx="0" cy="0" r="56" fill="none" stroke="#FFFFFF" stroke-opacity="0.09" stroke-width="1"/>
    <polygon points="0,-78 52,-46 72,0 44,58 0,68 -48,46 -70,0 -42,-52" fill="#56D6C4" fill-opacity="0.18" stroke="#56D6C4" stroke-width="2.5"/>
    <polygon points="0,-64 60,-30 58,18 28,64 -18,54 -62,18 -54,-34" fill="#8CB4E0" fill-opacity="0.12" stroke="#8CB4E0" stroke-width="2" stroke-dasharray="5 4"/>
    <circle cx="0" cy="0" r="4" fill="#F5F7FA"/>
  </g>

  ${barMarkup}

  <!-- Footer -->
  <text x="88" y="566" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="15" font-weight="600" fill="#8CB4E0">${esc(SITE_HOST)}</text>
  <text x="1112" y="566" text-anchor="end" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="14" font-weight="500" fill="#9EA6B6">${esc(footer)}</text>
</svg>`;
}

const ptSvg = buildSvg({
  kicker: 'TESTE DE IDEOLOGIA POLÍTICA · POLUS ENGINE V2.0',
  title: ['Descubra seu perfil nos', '13 Eixos Políticos'],
  subtitle: ['Quiz adaptativo gratuito (39, 52 ou 260 perguntas) sem paywall,', 'com TRI Bayesiana, IC 95% e dossiê completo por fontes.'],
  metrics: [
    ['276', 'Ideologias'],
    ['784', 'Figuras'],
    ['320', 'Países'],
    ['207', 'Partidos']
  ],
  bars: [
    { label: 'Federal · Unitário', pct: 64, color: '#38BDF8' },
    { label: 'Democracia · Autocracia', pct: 86, color: '#34D399' },
    { label: 'Público · Privado', pct: 68, color: '#F5B951' },
    { label: 'Preservação · Extrativismo', pct: 74, color: '#C084FC' }
  ],
  footer: '100% Gratuito · Sem Paywall · GNU AGPLv3'
});

const enSvg = buildSvg({
  kicker: 'FREE POLITICAL IDEOLOGY TEST · POLUS ENGINE V2.0',
  title: ['Map Your Stance Across', '13 Political Axes'],
  subtitle: ['Free adaptive quiz (39, 52, or 260 questions) with zero paywall,', 'Bayesian IRT, 95% CI & source-backed analytical dossier.'],
  metrics: [
    ['276', 'Ideologies'],
    ['784', 'Figures'],
    ['320', 'Countries'],
    ['207', 'Parties']
  ],
  bars: [
    { label: 'Federal · Unitary', pct: 64, color: '#38BDF8' },
    { label: 'Democracy · Autocracy', pct: 86, color: '#34D399' },
    { label: 'Public · Private', pct: 68, color: '#F5B951' },
    { label: 'Preservation · Extractivism', pct: 74, color: '#C084FC' }
  ],
  footer: '100% Free · Zero Paywall · GNU AGPLv3'
});

await sharp(Buffer.from(ptSvg)).png({ compressionLevel: 9 }).toFile(resolve(PUBLIC_DIR, 'og-cover-pt.png'));
await sharp(Buffer.from(enSvg)).png({ compressionLevel: 9 }).toFile(resolve(PUBLIC_DIR, 'og-cover-en.png'));

console.log('Generated public/og-cover-pt.png and public/og-cover-en.png (1200x630).');
