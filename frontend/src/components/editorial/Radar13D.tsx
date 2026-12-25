import { LANG, type Lang } from '../../i18n';
import { pickLocale, resolveLang7 } from '../../i18n/pickLocale';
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

const AXIS_LABELS_7: Record<Lang, Record<string, string>> = {
  pt: {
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
  },
  en: {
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
  },
  es: {
    estrutura: 'Estructura',
    representacao: 'Representación',
    poder: 'Poder',
    imigracao: 'Inmigración',
    geopolitica: 'Geopolítica',
    soberania: 'Soberanía',
    economia: 'Economía',
    controle: 'Control',
    comercio: 'Comercio',
    religiao: 'Religión',
    moral: 'Moral',
    ecologia: 'Ecología',
    tecnociencia: 'Tecnociencia'
  },
  de: {
    estrutura: 'Struktur',
    representacao: 'Repräsentation',
    poder: 'Macht',
    imigracao: 'Einwanderung',
    geopolitica: 'Geopolitik',
    soberania: 'Souveränität',
    economia: 'Wirtschaft',
    controle: 'Kontrolle',
    comercio: 'Handel',
    religiao: 'Religion',
    moral: 'Moral',
    ecologia: 'Ökologie',
    tecnociencia: 'Technowissenschaft'
  },
  it: {
    estrutura: 'Struttura',
    representacao: 'Rappresentanza',
    poder: 'Potere',
    imigracao: 'Immigrazione',
    geopolitica: 'Geopolitica',
    soberania: 'Sovranità',
    economia: 'Economia',
    controle: 'Controllo',
    comercio: 'Commercio',
    religiao: 'Religione',
    moral: 'Morale',
    ecologia: 'Ecologia',
    tecnociencia: 'Tecnoscienza'
  },
  ru: {
    estrutura: 'Структура',
    representacao: 'Представительство',
    poder: 'Власть',
    imigracao: 'Иммиграция',
    geopolitica: 'Геополитика',
    soberania: 'Суверенитет',
    economia: 'Экономика',
    controle: 'Контроль',
    comercio: 'Торговля',
    religiao: 'Религия',
    moral: 'Мораль',
    ecologia: 'Экология',
    tecnociencia: 'Технонаука'
  },
  fr: {
    estrutura: 'Structure',
    representacao: 'Représentation',
    poder: 'Pouvoir',
    imigracao: 'Immigration',
    geopolitica: 'Géopolitique',
    soberania: 'Souveraineté',
    economia: 'Économie',
    controle: 'Contrôle',
    comercio: 'Commerce',
    religiao: 'Religion',
    moral: 'Morale',
    ecologia: 'Écologie',
    tecnociencia: 'Technoscience'
  }
};

interface Radar13DProps {
  vector?: Record<string, number>;
  /** Opcional: segundo vetor (ex.: comparação em /compare ou IC inferior/superior) */
  compareVector?: Record<string, number>;
  /** Opcional: terceiro vetor (ex.: 3. perfil selecionado em /compare) */
  thirdVector?: Record<string, number>;
  /** Opcional: mapa de resultados completos para renderizar halo IC 95% */
  axisResults?: Map<string, AxisResult>;
  axes: Axis[];
  activeAxisIds?: string[];
  onSelectSpoke?: (axisIndex: number, axisId: string) => void;
  isPt?: boolean;
  lang?: string;
  /** 'code' mostra siglas EST/REP/POD de alta legibilidade em cartões compactos; 'full' mostra nomes completos */
  labelMode?: 'code' | 'full';
  compact?: boolean;
  primaryLabel?: string;
  compareLabel?: string;
  thirdLabel?: string;
}

export function Radar13D({
  vector,
  compareVector,
  thirdVector,
  axisResults,
  axes,
  activeAxisIds = [],
  onSelectSpoke,
  isPt,
  lang,
  labelMode = 'code',
  compact = false,
  primaryLabel,
  compareLabel,
  thirdLabel
}: Radar13DProps) {
  const effectiveLang: Lang = lang
    ? resolveLang7(lang)
    : isPt === false && LANG === 'pt'
      ? 'en'
      : resolveLang7(LANG);
  const labelMap = AXIS_LABELS_7[effectiveLang];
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
    const thirdVal = thirdVector ? Math.max(6, Math.min(98, thirdVector[axisId] ?? 50)) : null;
    const lowVal = typeof res?.ciLow === 'number' ? Math.max(6, Math.min(98, res.ciLow)) : null;
    const highVal = typeof res?.ciHigh === 'number' ? Math.max(6, Math.min(98, res.ciHigh)) : null;

    const angle = (index * (360 / 13) - 90) * (Math.PI / 180);
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);
    const radius = (rawVal / 100) * maxR;
    const anchor: 'start' | 'middle' | 'end' =
      Math.abs(cosA) < 0.2 ? 'middle' : cosA > 0 ? 'start' : 'end';
    const xBoost = Math.abs(cosA) > 0.2 ? cosA * 6 : 0;
    const fullLabel = labelMap[axisId] ?? axisMap.get(axisId)?.label ?? axisId;
    const codeLabel = AXIS_SHORT_CODE[axisId] ?? fullLabel.slice(0, 3).toUpperCase();

    return {
      index,
      axisId,
      val: Math.round(rawVal),
      secVal: secVal !== null ? Math.round(secVal) : null,
      thirdVal: thirdVal !== null ? Math.round(thirdVal) : null,
      isActive: activeSet.has(axisId),
      fullLabel,
      shortLabel: labelMode === 'code' ? codeLabel : fullLabel,
      anchor,
      x: cx + cosA * radius,
      y: cy + sinA * radius,
      sx: secVal !== null ? cx + cosA * ((secVal / 100) * maxR) : 0,
      sy: secVal !== null ? cy + sinA * ((secVal / 100) * maxR) : 0,
      tx: thirdVal !== null ? cx + cosA * ((thirdVal / 100) * maxR) : 0,
      ty: thirdVal !== null ? cy + sinA * ((thirdVal / 100) * maxR) : 0,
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
  const thirdPoly = thirdVector
    ? points.map((p) => `${p.tx.toFixed(1)},${p.ty.toFixed(1)}`).join(' ')
    : '';
  const hasAnyCi = points.some((p) => p.hasCi);
  const ciOuter = hasAnyCi ? points.map((p) => `${p.hx.toFixed(1)},${p.hy.toFixed(1)}`).join(' ') : '';

  return (
    <svg
      className={compact ? 'e-radar-13d is-compact' : 'e-radar-13d'}
      viewBox={`0 0 ${vbW} ${vbH}`}
      role="img"
      aria-label={pickLocale(
        {
          pt: 'Assinatura cartográfica em 13 eixos',
          en: '13-axis cartographic signature',
          es: 'Firma cartográfica de 13 ejes',
          de: 'Kartografische 13-Achsen-Signatur',
          it: 'Firma cartografica a 13 assi',
          ru: 'Картографическая подпись по 13 осям',
          fr: 'Signature cartographique sur 13 axes'
        },
        effectiveLang
      )}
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
      {thirdPoly && <polygon points={thirdPoly} className="e-radar-poly-third" />}
      {secPoly && <polygon points={secPoly} className="e-radar-poly-sec" />}
      <polygon points={poly} className="e-radar-poly" />

      {thirdVector &&
        points.map((p) => (
          <circle
            key={`tdot-${p.axisId}`}
            cx={p.tx.toFixed(1)}
            cy={p.ty.toFixed(1)}
            r={2.4}
            className="e-radar-dot-third"
          />
        ))}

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

      {points.map((p) => {
        const spokeTitle = `${p.fullLabel}: ${p.val}%${p.secVal !== null ? ` (${primaryLabel ?? 'A'} ${p.val}% · ${compareLabel ?? 'B'} ${p.secVal}%${p.thirdVal !== null ? ` · ${thirdLabel ?? 'C'} ${p.thirdVal}%` : ''})` : ''}`;
        return (
          <text
            key={`lbl-${p.axisId}`}
            x={p.labelX.toFixed(1)}
            y={p.labelY.toFixed(1)}
            textAnchor={p.anchor}
            dominantBaseline="central"
            className={p.isActive ? 'e-radar-label is-active' : 'e-radar-label'}
            role={onSelectSpoke ? 'button' : undefined}
            tabIndex={onSelectSpoke ? 0 : undefined}
            aria-pressed={onSelectSpoke ? p.isActive : undefined}
            aria-label={onSelectSpoke ? spokeTitle : undefined}
            onClick={onSelectSpoke ? () => onSelectSpoke(p.index, p.axisId) : undefined}
            onKeyDown={
              onSelectSpoke
                ? (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectSpoke(p.index, p.axisId);
                    }
                  }
                : undefined
            }
          >
            <title>{spokeTitle}</title>
            {p.shortLabel}
          </text>
        );
      })}
    </svg>
  );
}
