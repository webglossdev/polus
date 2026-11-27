/**
 * Open 12 Axes — Polar Rose, 12D Radar, 2D Compass & High-DPI PNG Card Exporter
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

/**
 * Renders an expressive 12-Petal Polar Rose (Coxcomb) SVG diagram.
 * Each wedge corresponds to one axis, extending proportionally to the dominant pole's intensity,
 * colored by the winning pole hue, with an equilibrium 50% dashed ring.
 */
export function renderPolarRoseSvg(axes, size = 280) {
  const cx = size / 2;
  const cy = size / 2;
  const maxR = size * 0.37;
  const minR = size * 0.08;
  const n = axes.length;
  const step = (Math.PI * 2) / n;

  const rings = [0.25, 0.5, 0.75, 1.0]
    .map((frac) => {
      const r = minR + (maxR - minR) * frac;
      return `<circle cx="${cx}" cy="${cy}" r="${r.toFixed(1)}" fill="none" stroke="currentColor" stroke-opacity="${frac === 0.5 ? 0.32 : 0.12}" stroke-dasharray="${frac === 0.5 ? '3 3' : 'none'}" stroke-width="${frac === 0.5 ? 1.2 : 0.9}" />`;
    })
    .join('');

  const wedges = axes
    .map((ax, i) => {
      const startAngle = i * step - Math.PI / 2 + 0.03;
      const endAngle = (i + 1) * step - Math.PI / 2 - 0.03;
      const midAngle = (startAngle + endAngle) / 2;

      // Radius maps 0..100 leftPercent cleanly inside the rose
      const valFrac = Math.max(0.14, ax.leftPercent / 100);
      const r = minR + (maxR - minR) * valFrac;

      const x1 = cx + Math.cos(startAngle) * r;
      const y1 = cy + Math.sin(startAngle) * r;
      const x2 = cx + Math.cos(endAngle) * r;
      const y2 = cy + Math.sin(endAngle) * r;

      const ix1 = cx + Math.cos(startAngle) * minR;
      const iy1 = cy + Math.sin(startAngle) * minR;
      const ix2 = cx + Math.cos(endAngle) * minR;
      const iy2 = cy + Math.sin(endAngle) * minR;

      const fill = ax.leftPercent >= 50 ? ax.leftColor : ax.rightColor;
      const lx = cx + Math.cos(midAngle) * (maxR + 17);
      const ly = cy + Math.sin(midAngle) * (maxR + 17);

      const d = [
        `M ${ix1.toFixed(2)} ${iy1.toFixed(2)}`,
        `L ${x1.toFixed(2)} ${y1.toFixed(2)}`,
        `A ${r.toFixed(2)} ${r.toFixed(2)} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`,
        `L ${ix2.toFixed(2)} ${iy2.toFixed(2)}`,
        `A ${minR.toFixed(2)} ${minR.toFixed(2)} 0 0 0 ${ix1.toFixed(2)} ${iy1.toFixed(2)}`,
        'Z'
      ].join(' ');

      const shortCode = (ax.code || ax.axisId).replace(/^[A-Z]+-/, '');

      return `
        <g>
          <title>${ax.label}: ${ax.leftPole} ${ax.leftPercent}% / ${ax.rightPole} ${ax.rightPercent}%</title>
          <path d="${d}" fill="${fill}" fill-opacity="0.78" stroke="${fill}" stroke-width="1.2" />
          <text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" dominant-baseline="middle" font-family="ui-monospace, monospace" font-size="8.5" font-weight="700" fill="currentColor" fill-opacity="0.72">${shortCode}</text>
        </g>
      `;
    })
    .join('');

  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" style="max-width:100%;height:auto;display:block;margin:0 auto;" role="img" aria-label="12-Axis Polar Rose">
    ${rings}
    ${wedges}
    <circle cx="${cx}" cy="${cy}" r="${(minR - 2).toFixed(1)}" fill="var(--bg-surface, #ffffff)" stroke="currentColor" stroke-opacity="0.22" stroke-width="1.2" />
  </svg>`;
}

export function renderRadarSvg(axes, size = 320) {
  const cx = size / 2;
  const cy = size / 2;
  const radius = size * 0.34;
  const n = axes.length;

  function polarToXY(angleIdx, rFrac) {
    const angle = (Math.PI * 2 * angleIdx) / n - Math.PI / 2;
    return [cx + Math.cos(angle) * radius * rFrac, cy + Math.sin(angle) * radius * rFrac];
  }

  const rings = [0.25, 0.5, 0.75, 1.0]
    .map((r) => {
      const pts = axes.map((_, i) => polarToXY(i, r).map((v) => v.toFixed(1)).join(',')).join(' ');
      return `<polygon points="${pts}" fill="none" stroke="currentColor" stroke-opacity="${r === 0.5 ? 0.35 : 0.14}" stroke-dasharray="${r === 0.5 ? '3,3' : 'none'}" stroke-width="1" />`;
    })
    .join('');

  const spokes = axes
    .map((ax, i) => {
      const [x2, y2] = polarToXY(i, 1.0);
      const [lx, ly] = polarToXY(i, 1.19);
      const shortCode = (ax.code || ax.axisId).replace(/^[A-Z]+-/, '');
      return `
        <line x1="${cx}" y1="${cy}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="currentColor" stroke-opacity="0.16" stroke-width="1" />
        <text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" dominant-baseline="middle" font-family="ui-monospace, monospace" font-size="9.5" font-weight="700" fill="currentColor" fill-opacity="0.75">${shortCode}</text>
      `;
    })
    .join('');

  const userPts = axes.map((ax, i) => polarToXY(i, ax.leftPercent / 100).map((v) => v.toFixed(1)).join(',')).join(' ');
  const dots = axes
    .map((ax, i) => {
      const [dx, dy] = polarToXY(i, ax.leftPercent / 100);
      return `<circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="4.2" fill="${ax.leftColor}" stroke="var(--bg-surface, #ffffff)" stroke-width="1.5"><title>${ax.label}: ${ax.leftPercent}%</title></circle>`;
    })
    .join('');

  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" style="max-width:100%;height:auto;margin:0 auto;display:block;" role="img" aria-label="12-Axis Radar">
    <defs>
      <radialGradient id="o12RadarGrad" cx="50%" cy="50%" r="55%">
        <stop offset="0%" stop-color="#d97757" stop-opacity="0.34" />
        <stop offset="100%" stop-color="#3f5efb" stop-opacity="0.22" />
      </radialGradient>
    </defs>
    ${rings}
    ${spokes}
    <polygon points="${userPts}" fill="url(#o12RadarGrad)" stroke="var(--accent-coral, #d97757)" stroke-width="2.2" stroke-linejoin="round" />
    ${dots}
  </svg>`;
}

export function renderCompassSvg(compass, lang = 'pt') {
  const size = 280;
  const pad = 28;
  const inner = size - pad * 2;
  const px = pad + (compass.economicRight / 100) * inner;
  const py = pad + (compass.authoritarian / 100) * inner;

  const lblLeft = lang === 'en' ? 'Social / Left' : 'Social / Esquerda';
  const lblRight = lang === 'en' ? 'Market / Right' : 'Mercado / Direita';
  const lblAuth = lang === 'en' ? 'Authoritarian / Unitary' : 'Autoritário / Central';
  const lblLib = lang === 'en' ? 'Libertarian / Federal' : 'Libertário / Federal';

  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" style="max-width:100%;height:auto;margin:0 auto;display:block;" role="img" aria-label="2D Political Compass">
    <rect x="${pad}" y="${pad}" width="${inner / 2}" height="${inner / 2}" fill="#e11d48" fill-opacity="0.14" />
    <rect x="${pad + inner / 2}" y="${pad}" width="${inner / 2}" height="${inner / 2}" fill="#2563eb" fill-opacity="0.14" />
    <rect x="${pad}" y="${pad + inner / 2}" width="${inner / 2}" height="${inner / 2}" fill="#059669" fill-opacity="0.14" />
    <rect x="${pad + inner / 2}" y="${pad + inner / 2}" width="${inner / 2}" height="${inner / 2}" fill="#d97706" fill-opacity="0.15" />
    <rect x="${pad}" y="${pad}" width="${inner}" height="${inner}" rx="10" fill="none" stroke="currentColor" stroke-opacity="0.28" stroke-width="1.5" />
    <line x1="${pad + inner / 2}" y1="${pad}" x2="${pad + inner / 2}" y2="${pad + inner}" stroke="currentColor" stroke-opacity="0.35" stroke-dasharray="4,4" />
    <line x1="${pad}" y1="${pad + inner / 2}" x2="${pad + inner}" y2="${pad + inner / 2}" stroke="currentColor" stroke-opacity="0.35" stroke-dasharray="4,4" />
    <text x="${size / 2}" y="16" text-anchor="middle" font-family="ui-monospace, monospace" font-size="9.5" font-weight="700" fill="currentColor">${lblAuth}</text>
    <text x="${size / 2}" y="${size - 8}" text-anchor="middle" font-family="ui-monospace, monospace" font-size="9.5" font-weight="700" fill="currentColor">${lblLib}</text>
    <text x="11" y="${size / 2}" text-anchor="middle" font-family="ui-monospace, monospace" font-size="9" font-weight="700" fill="currentColor" transform="rotate(-90, 11, ${size / 2})">${lblLeft}</text>
    <text x="${size - 11}" y="${size / 2}" text-anchor="middle" font-family="ui-monospace, monospace" font-size="9" font-weight="700" fill="currentColor" transform="rotate(90, ${size - 11}, ${size / 2})">${lblRight}</text>
    <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="13" fill="#d97757" fill-opacity="0.24" />
    <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="7" fill="#d97757" stroke="#ffffff" stroke-width="2.5" />
  </svg>`;
}

/**
 * Generates and downloads a crisp 1200x1540 PNG Editorial Dossier Card using HTML5 Canvas.
 */
export function downloadReportCardPng(report, lang = 'pt') {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 1540;
  const ctx = canvas.getContext('2d');

  // Seed-aligned Midnight Indigo Background (#14182b)
  ctx.fillStyle = '#14182b';
  ctx.fillRect(0, 0, 1200, 1540);

  // Subtle ambient glow top-left & top-right
  const g1 = ctx.createRadialGradient(180, 140, 20, 180, 140, 520);
  g1.addColorStop(0, 'rgba(84, 112, 232, 0.22)');
  g1.addColorStop(1, 'rgba(20, 24, 43, 0)');
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, 1200, 700);

  const g2 = ctx.createRadialGradient(1040, 180, 20, 1040, 180, 460);
  g2.addColorStop(0, 'rgba(217, 119, 87, 0.20)');
  g2.addColorStop(1, 'rgba(20, 24, 43, 0)');
  ctx.fillStyle = g2;
  ctx.fillRect(0, 0, 1200, 700);

  // Double-Bezel Header Tray
  ctx.fillStyle = '#1b213a';
  ctx.beginPath();
  ctx.roundRect(44, 44, 1112, 256, 26);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.1)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#222845';
  ctx.beginPath();
  ctx.roundRect(52, 52, 1096, 240, 20);
  ctx.fill();

  ctx.fillStyle = '#e08b67';
  ctx.font = 'bold 18px monospace';
  ctx.fillText('OPEN 12 AXES · GNU AGPLv3 · MULTIDIMENSIONAL POLITICAL OBSERVATORY', 88, 98);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 48px sans-serif';
  ctx.fillText(report.topIdeology?.displayName || 'Centrismo', 88, 162);

  ctx.fillStyle = '#4ad295';
  ctx.font = 'bold 26px monospace';
  ctx.fillText(
    `${report.topIdeology?.compatibility || 50}% Match · ${report.topIdeology?.displayCategory || ''}`,
    88,
    208
  );

  ctx.fillStyle = '#a8b3cf';
  ctx.font = '19px sans-serif';
  const phrase = (report.topIdeology?.displayPhrase || '').slice(0, 92);
  ctx.fillText(phrase, 88, 252);

  // Top Matches Row
  const cards = [
    {
      kicker: lang === 'en' ? 'CLOSEST COUNTRY' : 'PAÍS MAIS PRÓXIMO',
      title: report.topCountry?.displayName || '-',
      pct: `${report.topCountry?.compatibility || 0}%`
    },
    {
      kicker: lang === 'en' ? 'CLOSEST PARTY' : 'PARTIDO MAIS PRÓXIMO',
      title: report.topParty?.displayName || '-',
      pct: `${report.topParty?.compatibility || 0}%`
    },
    {
      kicker: lang === 'en' ? 'CLOSEST LEADER / THINKER' : 'LIDERANÇA MAIS PRÓXIMA',
      title: report.topPersonality?.displayName || '-',
      pct: `${report.topPersonality?.compatibility || 0}%`
    }
  ];

  cards.forEach((c, idx) => {
    const x = 44 + idx * 378;
    ctx.fillStyle = '#1b213a';
    ctx.beginPath();
    ctx.roundRect(x, 324, 356, 136, 20);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.stroke();

    ctx.fillStyle = '#8b98b8';
    ctx.font = 'bold 15px monospace';
    ctx.fillText(c.kicker, x + 24, 360);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 23px sans-serif';
    ctx.fillText(c.title.slice(0, 22), x + 24, 400);
    ctx.fillStyle = '#e08b67';
    ctx.font = 'bold 22px monospace';
    ctx.fillText(c.pct, x + 24, 434);
  });

  // 12 Axes Section
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(lang === 'en' ? '12 ORTHOGONAL DIMENSIONS' : 'OS 12 EIXOS ORTOGONAIS', 44, 514);

  report.axes.forEach((ax, idx) => {
    const col = idx < 6 ? 0 : 1;
    const row = idx % 6;
    const x = 44 + col * 566;
    const y = 542 + row * 144;

    ctx.fillStyle = '#1b213a';
    ctx.beginPath();
    ctx.roundRect(x, y, 546, 124, 18);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.07)';
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 19px sans-serif';
    ctx.fillText(`${ax.code} · ${ax.label}`, x + 22, y + 36);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '15px sans-serif';
    ctx.fillText(`${ax.leftPole} (${ax.leftPercent}%)`, x + 22, y + 66);
    ctx.textAlign = 'right';
    ctx.fillText(`(${ax.rightPercent}%) ${ax.rightPole}`, x + 524, y + 66);
    ctx.textAlign = 'left';

    const barW = 502;
    const leftW = Math.round((ax.leftPercent / 100) * barW);
    ctx.fillStyle = ax.leftColor;
    ctx.beginPath();
    ctx.roundRect(x + 22, y + 82, leftW, 18, [9, 0, 0, 9]);
    ctx.fill();

    ctx.fillStyle = ax.rightColor;
    ctx.beginPath();
    ctx.roundRect(x + 22 + leftW, y + 82, barW - leftW, 18, [0, 9, 9, 0]);
    ctx.fill();

    // Center marker
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x + 22 + barW / 2 - 1, y + 79, 2, 24);
  });

  // Footer
  ctx.fillStyle = '#7c89a8';
  ctx.font = 'bold 17px monospace';
  ctx.fillText(
    'Open 12 Axes · Licensed under GNU AGPLv3 · Grounded in V-Dem, MARPOR & CHES Open Data',
    44,
    1482
  );

  const link = document.createElement('a');
  link.download = `open-12axes-${report.topIdeology?.id || 'report'}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
