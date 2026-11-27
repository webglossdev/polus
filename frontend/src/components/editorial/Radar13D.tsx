import type { Axis, AxisResult } from '../../types/quiz';
import { AXIS_SHORT_CODE } from '../../utils/axisPillars';

export const RADAR_AXIS_ORDER = [
  'estrutura',
  'representacao',
  'poder',
  'imigracao',
  'geopolitica',
  'soberania',
  'economia',
  'controle',
  'comercio',
  'religiao',
  'moral',
  'ecologia',
  'tecnociencia'
] as const;

const LABEL_PT: Record<string, string> = {
  estrutura: 'Estrutura',
  representacao: 'Representação',
  poder: 'Poder',
  imigracao: 'Imigração',
  geopolitica: 'Geopolítica',
  soberania: 'Soberania',
  economia: 'Economia',
  controle: 'Controle',
  comercio: 'Comércio',
  religiao: 'Religião',
  moral: 'Moral',
  ecologia: 'Ecologia',
  tecnociencia: 'Tecnociência'
};

const LABEL_EN: Record<string, string> = {
  estrutura: 'Structure',
  representacao: 'Representation',
  poder: 'Power',
  imigracao: 'Immigration',
  geopolitica: 'Geopolitics',
  soberania: 'Sovereignty',
  economia: 'Economy',
  controle: 'Control',
  comercio: 'Trade',
  religiao: 'Religion',
  moral: 'Morality',
  ecologia: 'Ecology',
  tecnociencia: 'Technoscience'
};

interface Radar13DProps {
  vector?: Record<string, number>;
  /** Opcional: segundo vetor (ex.: comparação em /compare ou IC inferior/superior) */
  compareVector?: Record<string, number>;
  /** Opcional: mapa de resultados completos para renderizar halo IC 95% */
  axisResults?: Map<string, AxisResult>;
  axes: Axis[];
  activeAxisIds?: string[];
  onSelectSpoke?: (axisIndex: number, axisId: string) => void;
  isPt: boolean;
  /** 'code' mostra siglas EST/REP/POD de alta legibilidade em cartões compactos; 'full' mostra nomes completos */
  labelMode?: 'code' | 'full';
  compact?: boolean;
  primaryLabel?: string;
  compareLabel?: string;
}

export function Radar13D({
  vector,
  compareVector,
  axisResults,
  axes,
  activeAxisIds = [],
  onSelectSpoke,
  isPt,
  labelMode = 'code',
  compact = false,
  primaryLabel,
  compareLabel
}: Radar13DProps) {
  const vbW = compact ? 360 : 420;
  const vbH = compact ? 276 : 316;
  const cx = vbW / 2;
  const cy = vbH / 2;
  const maxR = compact ? 92 : 108;
  const labelR = compact ? 114 : 132;
  const activeSet = new Set(activeAxisIds);
  const axisMap = new Map(axes.map((ax) => [ax.id, ax]));

  const points = RADAR_AXIS_ORDER.map((axisId, index) => {
    const res = axisResults?.get(axisId);
    const rawVal = Math.max(6, Math.min(98, res?.leftPercent ?? vector?.[axisId] ?? 50));
    const secVal = compareVector ? Math.max(6, Math.min(98, compareVector[axisId] ?? 50)) : null;
    const lowVal = typeof res?.ciLow === 'number' ? Math.max(6, Math.min(98, res.ciLow)) : null;
    const highVal = typeof res?.ciHigh === 'number' ? Math.max(6, Math.min(98, res.ciHigh)) : null;

    const angle = (index * (360 / 13) - 90) * (Math.PI / 180);
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);
    const radius = (rawVal / 100) * maxR;
    const anchor: 'start' | 'middle' | 'end' =
      Math.abs(cosA) < 0.2 ? 'middle' : cosA > 0 ? 'start' : 'end';
    const xBoost = Math.abs(cosA) > 0.2 ? cosA * 6 : 0;
    const fullLabel = (isPt ? LABEL_PT[axisId] : LABEL_EN[axisId]) ?? axisMap.get(axisId)?.label ?? axisId;
    const codeLabel = AXIS_SHORT_CODE[axisId] ?? fullLabel.slice(0, 3).toUpperCase();

    return {
      index,
      axisId,
      val: Math.round(rawVal),
      secVal: secVal !== null ? Math.round(secVal) : null,
      isActive: activeSet.has(axisId),
      fullLabel,
      shortLabel: labelMode === 'code' ? codeLabel : fullLabel,
      anchor,
      x: cx + cosA * radius,
      y: cy + sinA * radius,
      sx: secVal !== null ? cx + cosA * ((secVal / 100) * maxR) : 0,
      sy: secVal !== null ? cy + sinA * ((secVal / 100) * maxR) : 0,
      lx: lowVal !== null ? cx + cosA * ((lowVal / 100) * maxR) : cx + cosA * radius,
      ly: lowVal !== null ? cy + sinA * ((lowVal / 100) * maxR) : cy + sinA * radius,
      hx: highVal !== null ? cx + cosA * ((highVal / 100) * maxR) : cx + cosA * radius,
      hy: highVal !== null ? cy + sinA * ((highVal / 100) * maxR) : cy + sinA * radius,
      hasCi: lowVal !== null && highVal !== null && highVal - lowVal > 2,
      outerX: cx + cosA * maxR,
      outerY: cy + sinA * maxR,
      labelX: cx + cosA * labelR + xBoost,
      labelY: cy + sinA * (labelR + (Math.abs(sinA) > 0.88 ? 4 : 0))
    };
  });

  const poly = points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const secPoly = compareVector
    ? points.map((p) => `${p.sx.toFixed(1)},${p.sy.toFixed(1)}`).join(' ')
    : '';
  const hasAnyCi = points.some((p) => p.hasCi);
  const ciOuter = hasAnyCi ? points.map((p) => `${p.hx.toFixed(1)},${p.hy.toFixed(1)}`).join(' ') : '';

  return (
    <svg
      className={compact ? 'e-radar-13d is-compact' : 'e-radar-13d'}
      viewBox={`0 0 ${vbW} ${vbH}`}
      role="img"
      aria-label={isPt ? 'Assinatura cartográfica em 13 eixos' : '13-axis cartographic signature'}
    >
      <circle cx={cx} cy={cy} r={maxR * 0.25} className="e-radar-ring" />
      <circle cx={cx} cy={cy} r={maxR * 0.5} className="e-radar-ring is-datum" strokeDasharray="3 3" />
      <circle cx={cx} cy={cy} r={maxR * 0.75} className="e-radar-ring" />
      <circle cx={cx} cy={cy} r={maxR} className="e-radar-ring" />
      <line x1={cx - 5} y1={cy} x2={cx + 5} y2={cy} className="e-radar-cross" />
      <line x1={cx} y1={cy - 5} x2={cx} y2={cy + 5} className="e-radar-cross" />

      {points.map((p) => (
        <line
          key={p.axisId}
          x1={cx}
          y1={cy}
          x2={p.outerX.toFixed(1)}
          y2={p.outerY.toFixed(1)}
          className={p.isActive ? 'e-radar-spoke is-active' : 'e-radar-spoke'}
        />
      ))}

      {ciOuter && <polygon points={ciOuter} className="e-radar-ci-halo" />}
      {secPoly && <polygon points={secPoly} className="e-radar-poly-sec" />}
      <polygon points={poly} className="e-radar-poly" />

      {compareVector &&
        points.map((p) => (
          <circle
            key={`sdot-${p.axisId}`}
            cx={p.sx.toFixed(1)}
            cy={p.sy.toFixed(1)}
            r={2.5}
            className="e-radar-dot-sec"
          />
        ))}

      {points.map((p) => (
        <g key={`dot-${p.axisId}`}>
          {p.isActive && (
            <circle cx={p.x.toFixed(1)} cy={p.y.toFixed(1)} r={6} className="e-radar-dot-halo" />
          )}
          <circle
            cx={p.x.toFixed(1)}
            cy={p.y.toFixed(1)}
            r={p.isActive ? 3.2 : 2.3}
            className={p.isActive ? 'e-radar-dot is-active' : 'e-radar-dot'}
          />
        </g>
      ))}

      {points.map((p) => (
        <text
          key={`lbl-${p.axisId}`}
          x={p.labelX.toFixed(1)}
          y={p.labelY.toFixed(1)}
          textAnchor={p.anchor}
          dominantBaseline="central"
          className={p.isActive ? 'e-radar-label is-active' : 'e-radar-label'}
          onClick={onSelectSpoke ? () => onSelectSpoke(p.index, p.axisId) : undefined}
        >
          <title>
            {`${p.fullLabel}: ${p.val}%${p.secVal !== null ? ` (${primaryLabel ?? 'A'} ${p.val}% · ${compareLabel ?? 'B'} ${p.secVal}%)` : ''}`}
          </title>
          {p.shortLabel}
        </text>
      ))}
    </svg>
  );
}
