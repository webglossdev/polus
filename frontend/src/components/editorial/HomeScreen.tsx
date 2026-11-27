import { useMemo, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { LANG, langPrefix, t } from '../../i18n';
import countriesProfiles from '../../../../data/countries-profiles.json';
import ideologyProfiles from '../../../../data/ideology-profiles.json';
import type { ExampleResult } from '../../data/exampleResult';
import type { Axis, AxisResult, QuizVariant } from '../../types/quiz';
import { AxisIcon, PoleIcon } from '../AxisIcon';
import { resolveCountryFlagSrc } from '../../utils/countryFlags';
import { personalityInitials, resolvePersonalityImageSrc } from '../../utils/personalityImage';
import { catStyle, localCatStyle, resolveIdeologyColor } from '../../utils/ideologyColors';
import { AXIS_PILLARS, AXIS_SHORT_CODE, findPillarForAxis, type AxisPillarId } from '../../utils/axisPillars';
import { QUIZ_FORMATS } from './formats';
import { CalibrationFormatColumn } from './VariantScreen';
import Globe, { type GlobeArc, type GlobeMarker, type GlobeRegionAffinity } from './Globe';
import { Radar13D, RADAR_AXIS_ORDER } from './Radar13D';
import { ArrowIcon, pct, SafeImg } from './primitives';
import { VenomButton } from './VenomButton';

interface HomeScreenProps {
  example: ExampleResult | null;
  /** Todos os exemplos: o herói os alterna como um baralho. `example` é o que abre o baralho. */
  examples: ExampleResult[];
  axes: Axis[];
  showBelowFold: boolean;
  onOpenChooser: () => void;
  onStart: (variant: QuizVariant) => void;
}

const COUNTRY_COORDS: Record<
  string,
  {
    lat: number;
    lng: number;
    coordLabelPt: string;
    coordLabelEn: string;
    displayNameEn: string;
    displayNamePt: string;
  }
> = {
  'eua-new-hampshire': {
    lat: 43.21,
    lng: -71.54,
    coordLabelPt: '43.2°N · 71.5°O · CONCORD, EUA',
    coordLabelEn: '43.2°N · 71.5°W · CONCORD, US',
    displayNameEn: 'New Hampshire, US',
    displayNamePt: 'New Hampshire, EUA'
  },
  'eua-nova-york': {
    lat: 40.71,
    lng: -74.01,
    coordLabelPt: '40.7°N · 74.0°O · NOVA YORK, EUA',
    coordLabelEn: '40.7°N · 74.0°W · NEW YORK, US',
    displayNameEn: 'New York, US',
    displayNamePt: 'Nova York, EUA'
  },
  cuba: {
    lat: 23.13,
    lng: -82.36,
    coordLabelPt: '23.1°N · 82.4°O · HAVANA, CU',
    coordLabelEn: '23.1°N · 82.4°W · HAVANA, CU',
    displayNameEn: 'Cuba',
    displayNamePt: 'Cuba'
  },
  inglaterra: {
    lat: 51.51,
    lng: -0.13,
    coordLabelPt: '51.5°N · 0.1°O · LONDRES, RU',
    coordLabelEn: '51.5°N · 0.1°W · LONDON, UK',
    displayNameEn: 'United Kingdom',
    displayNamePt: 'Reino Unido'
  },
  hungria: {
    lat: 47.5,
    lng: 19.04,
    coordLabelPt: '47.5°N · 19.0°L · BUDAPESTE, HU',
    coordLabelEn: '47.5°N · 19.0°E · BUDAPEST, HU',
    displayNameEn: 'Hungary',
    displayNamePt: 'Hungria'
  },
  'hong-kong': {
    lat: 22.32,
    lng: 114.17,
    coordLabelPt: '22.3°N · 114.2°L · HONG KONG',
    coordLabelEn: '22.3°N · 114.2°E · HONG KONG',
    displayNameEn: 'Hong Kong',
    displayNamePt: 'Hong Kong'
  },
  'burkina-faso': {
    lat: 12.37,
    lng: -1.52,
    coordLabelPt: '12.4°N · 1.5°O · UAGADUGU, BF',
    coordLabelEn: '12.4°N · 1.5°W · OUAGADOUGOU, BF',
    displayNameEn: 'Burkina Faso',
    displayNamePt: 'Burkina Faso'
  },
  rojava: {
    lat: 37.05,
    lng: 41.22,
    coordLabelPt: '37.1°N · 41.2°L · QAMISHLI, SY',
    coordLabelEn: '37.1°N · 41.2°E · QAMISHLI, SY',
    displayNameEn: 'Rojava, Syria',
    displayNamePt: 'Rojava, Síria'
  }
};

const WORLD_CAPITALS: Array<{ id: string; lat: number; lng: number }> = [
  { id: 'inglaterra', lat: 51.51, lng: -0.13 },
  { id: 'franca', lat: 48.86, lng: 2.35 },
  { id: 'alemanha', lat: 52.52, lng: 13.4 },
  { id: 'suecia', lat: 59.33, lng: 18.07 },
  { id: 'noruega', lat: 59.91, lng: 10.75 },
  { id: 'suica', lat: 46.95, lng: 7.45 },
  { id: 'portugal', lat: 38.72, lng: -9.14 },
  { id: 'espanha', lat: 40.42, lng: -3.7 },
  { id: 'italia', lat: 41.9, lng: 12.5 },
  { id: 'polonia', lat: 52.23, lng: 21.01 },
  { id: 'hungria', lat: 47.5, lng: 19.04 },
  { id: 'russia', lat: 55.75, lng: 37.62 },
  { id: 'turquia', lat: 39.93, lng: 32.86 },
  { id: 'israel', lat: 31.77, lng: 35.21 },
  { id: 'rojava', lat: 37.05, lng: 41.22 },
  { id: 'burkina-faso', lat: 12.37, lng: -1.52 },
  { id: 'africa-do-sul', lat: -25.75, lng: 28.19 },
  { id: 'estados-unidos', lat: 38.9, lng: -77.04 },
  { id: 'eua-nova-york', lat: 40.71, lng: -74.01 },
  { id: 'eua-new-hampshire', lat: 43.21, lng: -71.54 },
  { id: 'canada', lat: 45.42, lng: -75.7 },
  { id: 'mexico', lat: 19.43, lng: -99.13 },
  { id: 'cuba', lat: 23.13, lng: -82.36 },
  { id: 'brasil', lat: -15.79, lng: -47.88 },
  { id: 'argentina', lat: -34.6, lng: -58.38 },
  { id: 'chile', lat: -33.45, lng: -70.67 },
  { id: 'india', lat: 28.61, lng: 77.21 },
  { id: 'china', lat: 39.9, lng: 116.41 },
  { id: 'hong-kong', lat: 22.32, lng: 114.17 },
  { id: 'singapura', lat: 1.35, lng: 103.82 },
  { id: 'japao', lat: 35.68, lng: 139.65 },
  { id: 'coreia-do-sul', lat: 37.57, lng: 126.98 },
  { id: 'australia', lat: -35.28, lng: 149.13 }
];

const FIGURE_COORDS: Record<string, { lat: number; lng: number }> = {
  macron: { lat: 48.86, lng: 2.35 },
  'justin-trudeau': { lat: 45.42, lng: -75.7 },
  lenin: { lat: 55.75, lng: 37.62 },
  'donald-trump': { lat: 38.9, lng: -77.04 },
  mises: { lat: 48.21, lng: 16.37 },
  'plinio-salgado': { lat: -23.55, lng: -46.63 },
  'curtis-yarvin': { lat: 37.77, lng: -122.42 },
  bakunin: { lat: 55.75, lng: 37.62 }
};

const COUNTRY_PROFILE_MAP = new Map(
  (countriesProfiles as Array<{ countryId: string; vector: Record<string, number> }>).map((c) => [c.countryId, c.vector])
);

const PROFILE_13D_MAP = new Map(
  (ideologyProfiles as Array<{ ideologyId: string; vector: Record<string, number> }>).map((p) => [p.ideologyId, p.vector])
);

export const RADAR_ORDER = RADAR_AXIS_ORDER;

const RADAR_POLE_EN: Record<string, string> = {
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

const RADAR_POLE_PT: Record<string, string> = {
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

const AXIS_POLE_EN: Record<string, { leftPole: string; rightPole: string }> = {
  estrutura: { leftPole: 'Federal', rightPole: 'Unitary' },
  representacao: { leftPole: 'Democracy', rightPole: 'Autocracy' },
  poder: { leftPole: 'Security', rightPole: 'Liberty' },
  imigracao: { leftPole: 'Assimilation', rightPole: 'Multiculturalism' },
  geopolitica: { leftPole: 'Militarist', rightPole: 'Pacifist' },
  soberania: { leftPole: 'Sovereigntist', rightPole: 'Multilateralist' },
  economia: { leftPole: 'Public', rightPole: 'Private' },
  controle: { leftPole: 'Planning', rightPole: 'Free market' },
  comercio: { leftPole: 'Protectionism', rightPole: 'Free trade' },
  religiao: { leftPole: 'Secular', rightPole: 'Religious' },
  moral: { leftPole: 'Progressive', rightPole: 'Traditionalist' },
  ecologia: { leftPole: 'Conservation', rightPole: 'Productivism' },
  tecnociencia: { leftPole: 'Acceleration', rightPole: 'Precaution' }
};

const AXIS_EXPLANATION_V2_PT: Record<string, string> = {
  geopolitica:
    'Analisa postura estratégica entre dissuasão militar, investimento em defesa e projeção armada contra pacifismo, diplomacia preventiva e desarmamento.',
  soberania:
    'Mede a prioridade dada à soberania nacional e decisão autônoma contra multilateralismo, governança supranacional e integração institucional entre Estados.',
  ecologia:
    'Avalia preservação ambiental, transição climática e limites biofísicos contra produtivismo extrativo, crescimento industrial irrestrito e exploração intensiva.',
  tecnociencia:
    'Compara aceleração tecnológica, IA, biotecnologia e inovação produtiva com princípio da precaução, moratórias regulatórias e controle ético-social.'
};

const AXIS_EXPLANATION_V2_EN: Record<string, string> = {
  geopolitica:
    'Measures strategic posture between military deterrence, defense capacity, and hard power versus pacifism, preventive diplomacy, and disarmament.',
  soberania:
    'Evaluates priority given to national sovereignty and autonomous decision-making versus multilateralism, supranational treaties, and institutional integration.',
  ecologia:
    'Balances ecological conservation, climate transition, and biophysical limits against productivism, resource extraction, and unconstrained industrial output.',
  tecnociencia:
    'Compares technological acceleration in AI, biotech, and automation with the precautionary principle, regulatory safeguards, and socio-ethical restraint.'
};

const AXIS_SOURCE_TAGS: Record<string, string> = {
  estrutura: 'V-Dem · OECD Fiscal',
  representacao: 'V-Dem Electoral · Freedom House',
  poder: 'V-Dem Civil Liberties · WJP',
  economia: 'Fraser EFW · FGV IBRE',
  controle: 'OECD PMR · MARPOR',
  comercio: 'WTO · FGV IBRE',
  imigracao: 'WVS 7 · MIPEX',
  geopolitica: 'SIPRI · MARPOR',
  soberania: 'V-Dem · MARPOR',
  religiao: 'Pew Global · WVS 7',
  moral: 'WVS 7 · MFQ-2',
  ecologia: 'Yale EPI · MARPOR',
  tecnociencia: 'OECD AI · UNESCO'
};

const SPECIMEN_PRIORITY_IDS = [
  'terceira-via',
  'liberalismo-social',
  'liberalismo-classico',
  'marxismo-leninismo'
];

const TOPOGRAPHY_COORDS: Record<string, { x: number; y: number; dx?: number; dy?: number; anchor?: 'start' | 'middle' | 'end' }> = {
  'left-radical': { x: 16, y: 22, dx: 0, dy: -12, anchor: 'middle' },
  left: { x: 30, y: 66, dx: 0, dy: -12, anchor: 'middle' },
  center: { x: 50, y: 48, dx: 0, dy: -12, anchor: 'middle' },
  right: { x: 74, y: 38, dx: 0, dy: -12, anchor: 'middle' },
  'right-extreme': { x: 68, y: 15, dx: 0, dy: 18, anchor: 'middle' },
  'third-position': { x: 42, y: 18, dx: 0, dy: 18, anchor: 'middle' },
  libertarian: { x: 84, y: 76, dx: 0, dy: -12, anchor: 'middle' },
  anarchist: { x: 24, y: 86, dx: 0, dy: 18, anchor: 'middle' }
};

function mergeVector13(sample: ExampleResult | null): Record<string, number> {
  const base = sample ? PROFILE_13D_MAP.get(sample.ideology.ideologyId) : undefined;
  const copy: Record<string, number> = { ...(base ?? {}) };
  sample?.axes.forEach((ax) => {
    copy[ax.axisId] = ax.leftPercent;
  });
  return copy;
}

function buildAll13Axes(
  sample: ExampleResult | null,
  axes: Axis[],
  isPt: boolean,
  vec13: Record<string, number>
): AxisResult[] {
  const featuredById = new Map((sample?.axes ?? []).map((ax) => [ax.axisId, ax]));
  const axisMap = new Map(axes.map((ax) => [ax.id, ax]));
  const ordered: AxisResult[] = [];
  for (const axisId of RADAR_ORDER) {
    const existing = featuredById.get(axisId);
    const enPoles = !isPt ? AXIS_POLE_EN[axisId] : undefined;
    if (existing) {
      ordered.push(
        enPoles
          ? {
              ...existing,
              label: RADAR_POLE_EN[axisId] ?? existing.label,
              leftPole: enPoles.leftPole,
              rightPole: enPoles.rightPole,
              dominantPole: existing.leftPercent >= existing.rightPercent ? enPoles.leftPole : enPoles.rightPole
            }
          : existing
      );
      continue;
    }
    const meta = axisMap.get(axisId);
    const label = isPt
      ? (meta?.label ?? RADAR_POLE_PT[axisId] ?? axisId)
      : (RADAR_POLE_EN[axisId] ?? meta?.label ?? axisId);
    const leftPole = enPoles?.leftPole ?? meta?.leftPole ?? '';
    const rightPole = enPoles?.rightPole ?? meta?.rightPole ?? '';
    const leftPercent = Math.round(vec13[axisId] ?? 50);
    const rightPercent = 100 - leftPercent;
    const leftWins = leftPercent >= rightPercent;
    ordered.push({
      axisId,
      label,
      leftPole,
      rightPole,
      leftPercent,
      rightPercent,
      dominantPole: leftWins ? leftPole : rightPole,
      intensity: ''
    });
  }
  return ordered;
}

function greatCircleAngleRad(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const toRad = Math.PI / 180;
  const lat1 = a.lat * toRad;
  const lng1 = a.lng * toRad;
  const lat2 = b.lat * toRad;
  const lng2 = b.lng * toRad;
  const dot =
    Math.cos(lat1) * Math.cos(lat2) * Math.cos(lng1 - lng2) +
    Math.sin(lat1) * Math.sin(lat2);
  return Math.acos(Math.max(-1, Math.min(1, dot)));
}

function vectorSimilarity(a: Record<string, number> | undefined, b: Record<string, number> | undefined): number {
  if (!a || !b) return 50;
  let sumDiff = 0;
  for (const key of RADAR_ORDER) {
    sumDiff += Math.abs((a[key] ?? 50) - (b[key] ?? 50));
  }
  return Math.max(0, 100 - sumDiff / RADAR_ORDER.length);
}

export function HomeScreen({ example, examples, axes, showBelowFold, onOpenChooser, onStart }: HomeScreenProps) {
  const pool = useMemo(() => (examples.length > 0 ? examples : example ? [example] : []), [examples, example]);
  const [manualIdx, setManualIdx] = useState<number | null>(null);
  const [activePillarId, setActivePillarId] = useState<AxisPillarId>('estado');
  const [specimenId, setSpecimenId] = useState<string>('terceira-via');
  const [selectedGuideAxisId, setSelectedGuideAxisId] = useState<string>('estrutura');
  const [activeFamilyId, setActiveFamilyId] = useState<string>('center');
  const [showAllFaq, setShowAllFaq] = useState(false);

  const sovereignIdx = pool.findIndex((item) => item.ideology.ideologyId === 'terceira-via');
  const fallbackIdx = example
    ? Math.max(0, pool.findIndex((item) => item.ideology.ideologyId === example.ideology.ideologyId))
    : 0;
  const activeIndex = manualIdx ?? (sovereignIdx >= 0 ? sovereignIdx : fallbackIdx);
  const activeSample = pool[activeIndex % Math.max(1, pool.length)] ?? example ?? null;

  const style = (activeSample ? catStyle(activeSample.ideology.category) : undefined) as CSSProperties | undefined;
  const isPt = LANG === 'pt';
  const prefix = langPrefix(LANG);

  const metrics = isPt
    ? [
        { value: '276', label: 'Ideologias mapeadas', href: `${prefix}/ideologies` },
        { value: '784', label: 'Figuras históricas', href: `${prefix}/personalities` },
        { value: '320', label: 'Países e regimes', href: `${prefix}/countries` },
        { value: '207', label: 'Partidos reais', href: `${prefix}/parties` }
      ]
    : [
        { value: '276', label: 'Mapped ideologies', href: `${prefix}/ideologies` },
        { value: '784', label: 'Political figures', href: `${prefix}/personalities` },
        { value: '320', label: 'Countries & regimes', href: `${prefix}/countries` },
        { value: '207', label: 'Audited parties', href: `${prefix}/parties` }
      ];

  const howItWorksHref = prefix === '/en' ? '/en/how-it-works' : '/como-funciona';

  const mergedVec13 = useMemo(() => mergeVector13(activeSample), [activeSample]);
  const all13Axes = useMemo(
    () => buildAll13Axes(activeSample, axes, isPt, mergedVec13),
    [activeSample, axes, isPt, mergedVec13]
  );

  const activePillar = useMemo(
    () => AXIS_PILLARS.find((p) => p.id === activePillarId) ?? AXIS_PILLARS[0],
    [activePillarId]
  );

  const visibleAxes = useMemo(
    () => all13Axes.filter((ax) => activePillar.axisIds.includes(ax.axisId)),
    [all13Axes, activePillar]
  );

  const handlePillarTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let nextIdx: number | null = null;
    if (event.key === 'ArrowRight') nextIdx = (idx + 1) % AXIS_PILLARS.length;
    else if (event.key === 'ArrowLeft') nextIdx = (idx - 1 + AXIS_PILLARS.length) % AXIS_PILLARS.length;
    else if (event.key === 'Home') nextIdx = 0;
    else if (event.key === 'End') nextIdx = AXIS_PILLARS.length - 1;
    if (nextIdx !== null) {
      event.preventDefault();
      const target = AXIS_PILLARS[nextIdx];
      setActivePillarId(target.id);
      const tabEl = document.getElementById(`hero-pillar-tab-${target.id}`);
      tabEl?.focus();
    }
  };

  // Specimens for #exemplo Live Specimen Observatory
  const featuredSpecimens = useMemo(() => {
    const picked: ExampleResult[] = [];
    const seen = new Set<string>();
    for (const id of SPECIMEN_PRIORITY_IDS) {
      const found = pool.find((item) => item.ideology.ideologyId === id);
      if (found && !seen.has(found.ideology.ideologyId)) {
        seen.add(found.ideology.ideologyId);
        picked.push(found);
      }
    }
    for (const item of pool) {
      if (picked.length >= 4) break;
      if (!seen.has(item.ideology.ideologyId)) {
        seen.add(item.ideology.ideologyId);
        picked.push(item);
      }
    }
    return picked;
  }, [pool]);

  const activeSpecimen =
    featuredSpecimens.find((s) => s.ideology.ideologyId === specimenId) ?? featuredSpecimens[0] ?? activeSample;

  const specimenVec13 = useMemo(() => mergeVector13(activeSpecimen), [activeSpecimen]);
  const specimenAxes13 = useMemo(
    () => buildAll13Axes(activeSpecimen, axes, isPt, specimenVec13),
    [activeSpecimen, axes, isPt, specimenVec13]
  );
  const specimenExtremes = useMemo(
    () =>
      [...specimenAxes13]
        .sort((a, b) => Math.abs(b.leftPercent - 50) - Math.abs(a.leftPercent - 50))
        .slice(0, 3),
    [specimenAxes13]
  );

  // Cartografia dos 13 Eixos (#guia-eixos)
  const guideAxesMap = useMemo(() => {
    const map = new Map<string, { axis: AxisResult; index: number }>();
    const rawMap = new Map(axes.map((ax) => [ax.id, ax]));
    RADAR_ORDER.forEach((axisId, idx) => {
      const meta = rawMap.get(axisId);
      const enPoles = !isPt ? AXIS_POLE_EN[axisId] : undefined;
      const label = isPt
        ? (meta?.label ?? RADAR_POLE_PT[axisId] ?? axisId)
        : (RADAR_POLE_EN[axisId] ?? meta?.label ?? axisId);
      const leftPole = enPoles?.leftPole ?? meta?.leftPole ?? '';
      const rightPole = enPoles?.rightPole ?? meta?.rightPole ?? '';
      map.set(axisId, {
        index: idx + 1,
        axis: {
          axisId,
          label,
          leftPole,
          rightPole,
          leftPercent: 50,
          rightPercent: 50,
          dominantPole: leftPole,
          intensity: ''
        }
      });
    });
    return map;
  }, [axes, isPt]);

  const selectedGuideEntry = guideAxesMap.get(selectedGuideAxisId) ?? guideAxesMap.get('estrutura')!;
  const selectedGuidePillar = findPillarForAxis(selectedGuideEntry.axis.axisId);
  const selectedGuideExplanation =
    (isPt
      ? AXIS_EXPLANATION_V2_PT[selectedGuideEntry.axis.axisId]
      : AXIS_EXPLANATION_V2_EN[selectedGuideEntry.axis.axisId]) ??
    t.axisExplanations[selectedGuideEntry.axis.axisId] ??
    '';

  const activeGeo = (activeSample && COUNTRY_COORDS[activeSample.country.countryId]) ?? {
    lat: 51.51,
    lng: -0.13,
    coordLabelPt: '51.5°N · 0.1°O · LONDRES, RU',
    coordLabelEn: '51.5°N · 0.1°W · LONDON, UK',
    displayNameEn: activeSample?.country.name ?? 'United Kingdom',
    displayNamePt: activeSample?.country.name ?? 'Reino Unido'
  };
  const displayCountry = isPt ? activeGeo.displayNamePt : activeGeo.displayNameEn;
  const activeCoordLabel = isPt ? activeGeo.coordLabelPt : activeGeo.coordLabelEn;
  const specimenNum = String((activeIndex % Math.max(1, pool.length)) + 1).padStart(2, '0');
  const specimenTotal = String(Math.max(1, pool.length)).padStart(2, '0');

  const { globeMarkers, globeArcs, globeRegions } = useMemo(() => {
    const ranked = WORLD_CAPITALS.map((cap) => {
      const sim = vectorSimilarity(mergedVec13, COUNTRY_PROFILE_MAP.get(cap.id));
      return { ...cap, sim };
    });
    const sims = ranked.map((r) => r.sim);
    const minSim = Math.min(...sims);
    const maxSim = Math.max(...sims);
    const span = Math.max(10, maxSim - minSim);

    const regions: GlobeRegionAffinity[] = ranked.map((cap) => ({
      lat: cap.lat,
      lng: cap.lng,
      affinity: Math.max(0, Math.min(1, (cap.sim - minSim) / span))
    }));

    const figureTarget = activeSample ? FIGURE_COORDS[activeSample.personality.personalityId] : undefined;
    const markers: GlobeMarker[] = ranked.map((cap) => {
      const norm = (cap.sim - minSim) / span;
      const color = norm >= 0.62 ? '#56D6C4' : norm >= 0.34 ? '#7E8BA0' : '#E5984B';
      const weight = norm >= 0.62 ? 0.96 : norm >= 0.34 ? 0.56 : 0.72;
      return {
        lat: cap.lat,
        lng: cap.lng,
        color,
        weight
      };
    });

    const arcs: GlobeArc[] = [];
    if (
      figureTarget &&
      activeSample &&
      greatCircleAngleRad(activeGeo, figureTarget) > 0.18 &&
      greatCircleAngleRad(activeGeo, figureTarget) < 1.15
    ) {
      arcs.push({ from: { lat: activeGeo.lat, lng: activeGeo.lng }, to: figureTarget, primary: true });
      markers.push({
        lat: figureTarget.lat,
        lng: figureTarget.lng,
        color: '#56D6C4',
        weight: 0.9
      });
    }

    const regionalPeers = ranked
      .filter((cap) => cap.id !== activeSample?.country.countryId)
      .filter((cap) => {
        const ang = greatCircleAngleRad(activeGeo, cap);
        return ang > 0.18 && ang < 1.08;
      })
      .sort((a, b) => b.sim - a.sim)
      .slice(0, 3);
    regionalPeers.forEach((peer) => {
      arcs.push({
        from: { lat: activeGeo.lat, lng: activeGeo.lng },
        to: { lat: peer.lat, lng: peer.lng },
        primary: false
      });
    });

    return { globeMarkers: markers, globeArcs: arcs, globeRegions: regions };
  }, [activeGeo, activeSample, mergedVec13]);

  const stepSample = (delta: number) => {
    if (pool.length <= 1) return;
    setManualIdx((activeIndex + delta + pool.length) % pool.length);
  };

  const whyCardsV2 = isPt
    ? [
        {
          tag: 'TRI POLITÔMICA · GRM + GGUM',
          title: 'Samejima GRM + itens dobrados (unfolding)',
          text: 'Diferencia moderação genuína de ruptura extrema com quadratura bayesiana em 81 pontos, ajustada pelo estilo individual de resposta (ARS/ERS).'
        },
        {
          tag: 'FIM DA ARMADILHA DO CENTRO',
          title: '"Não tenho opinião" separado de Neutro',
          text: 'Omissões reais não inflam falsamente o ponto 50% de centro; cada eixo mede taxa de omissão e ajusta o peso de certeza no cálculo.'
        },
        {
          tag: 'CAT BAYESIANO + TRADE-OFFS',
          title: '26 âncoras + dilemas Conjoint e vetos',
          text: 'A Fase 2 seleciona perguntas pela informação de Fisher onde o perfil ainda está incerto, seguida por trade-offs reais, prioridades (×1,75) e veto.'
        },
        {
          tag: 'PRÁTICA REAL VS. DISCURSO',
          title: 'Perfis auditados por votos e atos, não slogans',
          text: 'Partidos, líderes e Estados são calibrados em V-Dem, WVS 7, MARPOR e FGV CPDOC/IBRE, expondo desvios entre retórica eleitoral e prática de governo.'
        },
        {
          tag: 'HALTON QMC · IC 95% & EMPATE',
          title: 'Ledoit–Wolf (λ = 0,35) e incerteza propagada',
          text: 'Reduz colinearidade (κ 198,5 → 11,6), garante simetria espelho exata e propaga 48 amostras Halton para exibir IC 95% e Empate Técnico.'
        },
        {
          tag: 'ZERO PAYWALL · GNU AGPLv3',
          title: 'Relatório integral aberto e privacidade LGPD',
          text: 'Fundações Morais MFQ-2, RWA/SDO, Pragmatismo Π, governo ideal e exportação HTML/PDF/JSON rodam localmente sem cadastro ou paywall.'
        }
      ]
    : [
        {
          tag: 'POLYTOMOUS IRT · GRM + GGUM',
          title: 'Samejima GRM + unfolding ideal-point items',
          text: 'Distinguishes genuine moderation from extreme rupture across an 81-point Bayesian quadrature grid, corrected for ARS/ERS response styles.'
        },
        {
          tag: 'NO CENTER TRAP',
          title: '"No Opinion" separated from Neutral',
          text: 'Non-attitudes never artificially inflate a 50% centrist score; each axis tracks skip rates independently and scales certainty accordingly.'
        },
        {
          tag: 'BAYESIAN CAT + TRADE-OFFS',
          title: '26 balanced anchors + Conjoint dilemmas & vetos',
          text: 'Phase 2 adapts via Fisher information on uncertain axes, paired with forced benefit-vs-cost trade-offs, ×1.75 priorities, and sacred-value vetos.'
        },
        {
          tag: 'PRACTICE VS. DISCOURSE',
          title: 'Entities audited by record, not campaign slogans',
          text: 'Parties, rulers, and states are coded against V-Dem, WVS 7, MARPOR, and FGV CPDOC/IBRE, surfacing gaps between rhetoric and office practice.'
        },
        {
          tag: 'HALTON QMC · 95% CI & TIES',
          title: 'Ledoit–Wolf (λ = 0.35) + uncertainty bands',
          text: 'Cuts matrix collinearity (κ 198.5 → 11.6), enforces exact mirror symmetry, and runs 48 Halton QMC draws for 95% CIs and Technical Tie flags.'
        },
        {
          tag: 'ZERO PAYWALL · GNU AGPLv3',
          title: 'Full analytical report & LGPD privacy by design',
          text: '6-factor MFQ-2, RWA/SDO, Pragmatism Π, Ideal Government, and HTML/PDF/JSON exports run locally with zero login or paywall.'
        }
      ];

  const whyMatrixV2 = isPt
    ? {
        cols: ['Critério', 'Polus v2.0', 'Testes 12-eixos tradicionais', 'Testes 2D / 8values'],
        rows: [
          {
            label: 'Espaço dimensional',
            ours: '13 eixos ortogonais (Ecologia ≠ Tecnociência)',
            legacy: '12 eixos colineares (sem separar Ecologia/Tech)',
            simple: '2 a 8 eixos planos'
          },
          {
            label: 'Motor psicométrico',
            ours: 'CAT Bayesiano + Samejima GRM + GGUM + ARS/ERS',
            legacy: 'Soma linear fixa sem calibração de itens',
            simple: 'Soma aritmética simples'
          },
          {
            label: 'Neutro vs. Sem opinião',
            ours: 'Separados (NO_OPINION ajusta certeza sem inflar centro)',
            legacy: 'Confundidos no meio (armadilha do centro)',
            simple: 'Confundidos no meio'
          },
          {
            label: 'Trade-offs & Vetos',
            ours: 'Dilemas Conjoint + Prioridades (×1,75) + Veto',
            legacy: 'Peso uniforme para todas as respostas',
            simple: 'Ausente'
          },
          {
            label: 'Incerteza & Empate',
            ours: 'Halton QMC (48 amostras) → IC 95% + Empate Técnico',
            legacy: 'Pontuação única determinística sem margem',
            simple: 'Pontuação única sem margem'
          },
          {
            label: 'Discurso vs. Prática',
            ours: 'Auditoria empírica (V-Dem, WVS 7, MARPOR, FGV)',
            legacy: 'Perfis manuais sem auditoria de prática',
            simple: 'Sem perfis reais auditados'
          },
          {
            label: 'Acesso & Licença',
            ours: '100% gratuito · GNU AGPLv3 · LGPD local',
            legacy: 'Clones fechados ou relatórios com paywall',
            simple: 'Gratuito, sem dossiê científico'
          }
        ]
      }
    : {
        cols: ['Capability', 'Polus v2.0', 'Legacy 12-axis tests', '2D / 8values Tests'],
        rows: [
          {
            label: 'Dimensional space',
            ours: '13 orthogonal axes (Ecology ≠ Technoscience)',
            legacy: '12 collinear axes (merged Ecology/Tech)',
            simple: '2 to 8 flat axes'
          },
          {
            label: 'Psychometric engine',
            ours: 'Bayesian CAT + Samejima GRM + GGUM + ARS/ERS',
            legacy: 'Fixed linear sum without item calibration',
            simple: 'Simple arithmetic sum'
          },
          {
            label: 'Neutral vs. No Opinion',
            ours: 'Separated (NO_OPINION scales certainty, no center trap)',
            legacy: 'Collapsed into 50% center inflation',
            simple: 'Collapsed into center'
          },
          {
            label: 'Trade-offs & Vetos',
            ours: 'Conjoint dilemmas + Priorities (×1.75) + Veto gate',
            legacy: 'Uniform weight on every item',
            simple: 'Absent'
          },
          {
            label: 'Uncertainty & Ties',
            ours: 'Halton QMC (48 draws) → 95% CI + Technical Tie',
            legacy: 'Deterministic point score, zero error band',
            simple: 'Point score, no error band'
          },
          {
            label: 'Practice vs. Rhetoric',
            ours: 'Empirical audit (V-Dem, WVS 7, MARPOR, FGV)',
            legacy: 'Uncalibrated profiles without practice audit',
            simple: 'No audited real-world entities'
          },
          {
            label: 'Access & License',
            ours: '100% free · GNU AGPLv3 · client-side LGPD',
            legacy: 'Closed clones or paywalled reports',
            simple: 'Free, no scientific dossier'
          }
        ]
      };

  const activeFamily =
    t.spectrumItems.find((item) => item.id === activeFamilyId) ?? t.spectrumItems[0];

  const visibleFaqItems = showAllFaq ? t.faqItems : t.faqItems.slice(0, 6);

  // SVG plot geometry for Topografia Ideológica
  const plotLeft = 44;
  const plotRight = 416;
  const plotTop = 32;
  const plotBottom = 300;
  const plotW = plotRight - plotLeft;
  const plotH = plotBottom - plotTop;
  const toPlotX = (xPct: number) => plotLeft + (xPct / 100) * plotW;
  const toPlotY = (yPct: number) => plotBottom - (yPct / 100) * plotH;

  const activeTopoPos = TOPOGRAPHY_COORDS[activeFamily.id] ?? { x: 50, y: 50 };

  return (
    <div className="ed" style={style}>
      <section className="e-hero" id="inicio">
        <div className="e-atlas-frame">
          <div className="e-atlas-stage">
            <div className="e-hero-left">
              <div className="e-hero-copy">
                <p className="e-hero-kicker">
                  {isPt ? 'Observatório Político · 13 Dimensões · Engine v2.0' : 'Political Observatory · 13 Dimensions · Engine v2.0'}
                </p>
                <h1>
                  {t.h1Pre}
                  {t.h1Em}
                  {t.h1Post}
                </h1>
                <p className="e-lead">{t.introLead}</p>
                <div className="e-hero-actions">
                  <VenomButton className="e-btn e-btn-primary" onClick={onOpenChooser}>
                    {t.startQuiz} <ArrowIcon />
                  </VenomButton>
                  <a className="e-btn e-btn-ghost" href={howItWorksHref}>
                    <span>{isPt ? 'Como funciona' : 'How it works'}</span>
                  </a>
                </div>
                <ul className="e-hero-meta-strip">
                  <li>{isPt ? '39 · 52 · 260 questões' : '39 · 52 · 260 items'}</li>
                  <li>{isPt ? 'CAT Bayesiano + Trade-Offs' : 'Bayesian CAT + Trade-Offs'}</li>
                  <li>GNU AGPLv3</li>
                </ul>
              </div>

              <div className="e-hero-specs">
                <dl className="e-hero-spec-cols">
                  <div>
                    <dt>{isPt ? 'METODOLOGIA' : 'METHODOLOGY'}</dt>
                    <dd>
                      <strong>V-Dem · WVS 7 · MARPOR</strong>
                      <span>
                        {isPt
                          ? '13 eixos ortogonais · TRI + Ledoit–Wolf'
                          : '13 orthogonal axes · IRT + Ledoit–Wolf'}
                      </span>
                    </dd>
                  </div>
                  <div>
                    <dt>{isPt ? 'AUTOPERCEPÇÃO' : 'SELF-PERCEPTION'}</dt>
                    <dd>
                      <strong>{isPt ? '0% viés de rotulagem' : '0% labeling bias'}</strong>
                      <span>
                        {isPt
                          ? 'Expectativa registrada antes sem afetar o cálculo'
                          : 'Declared stance logged upfront with zero score weight'}
                      </span>
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            <div className="e-observatory" aria-label={t.heroTeaserTag}>
              <div className="e-obs-bar">
                <div className="e-inst-loc">
                  <span className="e-inst-dot" aria-hidden="true" />
                  <span>{activeCoordLabel}</span>
                </div>
                {pool.length > 1 && (
                  <div className="e-inst-switcher">
                    <span className="e-obs-spec">
                      {isPt ? `EXEMPLO ${specimenNum} / ${specimenTotal}` : `SPECIMEN ${specimenNum} / ${specimenTotal}`}
                    </span>
                    <div className="e-inst-nav">
                      <button
                        type="button"
                        className="e-hud-step"
                        aria-label={isPt ? 'Exemplo anterior' : 'Previous profile'}
                        onClick={() => stepSample(-1)}
                      >
                        ‹
                      </button>
                      <button
                        type="button"
                        className="e-hud-step"
                        aria-label={isPt ? 'Próximo exemplo' : 'Next profile'}
                        onClick={() => stepSample(1)}
                      >
                        ›
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="e-obs-globe-bay">
                <div className="e-obs-canvas-wrap">
                  <Globe
                    speed={0.08}
                    scale={8.3}
                    focusCoords={{ lat: activeGeo.lat, lng: activeGeo.lng }}
                    markers={globeMarkers}
                    arcs={globeArcs}
                    regions={globeRegions}
                  />
                </div>

                {activeSample && (
                  <>
                    <div className="e-obs-corner-tl">
                      <span className="e-inst-kicker">
                        {isPt ? 'EXEMPLAR · CENTROIDE 13D' : 'EXEMPLAR · 13D CENTROID'}
                      </span>
                      <strong className="e-globe-hud-title">{activeSample.ideology.name}</strong>
                      <span className="e-inst-cat">{activeSample.ideology.category}</span>
                    </div>

                    <div className="e-obs-corner-tr">
                      <dl className="e-obs-neighbors">
                        <div>
                          <dt>{isPt ? 'PAÍS MAIS PRÓXIMO' : 'CLOSEST COUNTRY'}</dt>
                          <dd>
                            {displayCountry} <em>{pct(activeSample.country.compatibility)}%</em>
                          </dd>
                        </div>
                        <div>
                          <dt>{isPt ? 'LÍDER MAIS PRÓXIMO' : 'CLOSEST FIGURE'}</dt>
                          <dd>
                            {activeSample.personality.name} <em>{pct(activeSample.personality.compatibility)}%</em>
                          </dd>
                        </div>
                      </dl>
                    </div>
                  </>
                )}

                <div className="e-globe-legend">
                  <span className="is-near">{isPt ? 'Alta proximidade 13D' : 'High 13D similarity'}</span>
                  <span className="is-mid">{isPt ? 'Intermediário' : 'Intermediate'}</span>
                  <span className="is-far">{isPt ? 'Distante' : 'Distant'}</span>
                </div>
              </div>

              {activeSample && (
                <div className="e-obs-data">
                  <div className="e-obs-radar-cell">
                    <div className="e-obs-cell-top">
                      <span className="e-obs-cell-head">
                        {isPt ? 'ASSINATURA 13D' : '13D SIGNATURE'}
                      </span>
                      <span className="e-obs-cell-key">
                        {isPt ? '50% = NEUTRO' : '50% = NEUTRAL'}
                      </span>
                    </div>
                    <Radar13D
                      vector={mergedVec13}
                      axes={axes}
                      activeAxisIds={[...activePillar.axisIds]}
                      onSelectSpoke={(_idx, axisId) => {
                        setActivePillarId(findPillarForAxis(axisId).id);
                      }}
                      isPt={isPt}
                      labelMode="code"
                    />
                  </div>

                  <div className="e-obs-axes-cell">
                    <div className="e-obs-cell-top">
                      <span className="e-obs-cell-head">
                        {isPt ? `PILAR ${activePillar.roman}` : `PILLAR ${activePillar.roman}`}
                      </span>
                      <div
                        className="e-pillar-tabs"
                        role="tablist"
                        aria-label={isPt ? 'Pilares dimensionais' : 'Dimensional pillars'}
                      >
                        {AXIS_PILLARS.map((pillar, idx) => (
                          <button
                            key={pillar.id}
                            id={`hero-pillar-tab-${pillar.id}`}
                            type="button"
                            role="tab"
                            aria-selected={activePillar.id === pillar.id}
                            tabIndex={activePillar.id === pillar.id ? 0 : -1}
                            className="e-pillar-tab"
                            onClick={() => setActivePillarId(pillar.id)}
                            onKeyDown={(e) => handlePillarTabKeyDown(e, idx)}
                          >
                            {isPt ? pillar.shortPt : pillar.shortEn}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div
                      className="e-globe-hud-bars"
                      role="tabpanel"
                      aria-labelledby={`hero-pillar-tab-${activePillar.id}`}
                    >
                      {visibleAxes.map((ax) => {
                        const leftWins = ax.leftPercent >= ax.rightPercent;
                        const spread = Math.max(3, Math.abs(ax.leftPercent - 50));
                        const winPct = leftWins ? pct(ax.leftPercent) : pct(ax.rightPercent);
                        const markerPos = Math.max(4, Math.min(96, 100 - ax.leftPercent));
                        const code = AXIS_SHORT_CODE[ax.axisId] ?? ax.axisId.slice(0, 3).toUpperCase();
                        return (
                          <div className="e-globe-hud-axis" key={ax.axisId}>
                            <div className="e-globe-hud-axis-head">
                              <span className="e-hud-axis-title">
                                <span className="e-hud-axis-code">{code}</span>
                                <span>{ax.label}</span>
                              </span>
                              <b>{winPct}%</b>
                            </div>
                            <div className="e-hud-bitrack" aria-hidden="true">
                              <span
                                className={leftWins ? 'e-hud-bfill is-left' : 'e-hud-bfill is-right'}
                                style={
                                  leftWins
                                    ? { right: '50%', width: `${spread}%` }
                                    : { left: '50%', width: `${spread}%` }
                                }
                              />
                              <span className="e-hud-mid" />
                              <span className="e-hud-needle" style={{ left: `${markerPos}%` }} />
                            </div>
                            <div className="e-hud-poles">
                              <span className={leftWins ? 'is-win' : undefined}>{ax.leftPole}</span>
                              <span className={!leftWins ? 'is-win' : undefined}>{ax.rightPole}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <nav className="e-atlas-ledger" aria-label={isPt ? 'Catálogos de referência' : 'Reference catalogs'}>
            {metrics.map((m) => (
              <a className="e-rail-cell" key={m.label} href={m.href}>
                <div className="e-rail-top">
                  <span className="e-rail-num">{m.value}</span>
                  <span className="e-rail-arrow" aria-hidden="true">↗</span>
                </div>
                <span className="e-rail-lbl">{m.label}</span>
              </a>
            ))}
          </nav>
        </div>
      </section>

      {showBelowFold && (
        <>
          <section className="e-sec e-example" id="exemplo">
            <div className="e-wrap" data-reveal>
              <div className="e-spec-obs-head">
                <div className="e-sec-head">
                  <p className="e-eyebrow">
                    {isPt ? 'Observatório de Espécimes' : 'Specimen Observatory'}
                  </p>
                  <h2>{t.exampleTitle}</h2>
                </div>
                {featuredSpecimens.length > 1 && (
                  <div
                    className="e-spec-tabs"
                    role="tablist"
                    aria-label={isPt ? 'Selecionar arquétipo de exemplo' : 'Select specimen archetype'}
                  >
                    {featuredSpecimens.map((sp, spIdx) => {
                      const isSel = activeSpecimen?.ideology.ideologyId === sp.ideology.ideologyId;
                      return (
                        <button
                          key={sp.ideology.ideologyId}
                          id={`specimen-tab-${sp.ideology.ideologyId}`}
                          type="button"
                          role="tab"
                          aria-selected={isSel}
                          tabIndex={isSel ? 0 : -1}
                          className="e-spec-tab"
                          style={localCatStyle(sp.ideology.category) as CSSProperties}
                          onClick={() => setSpecimenId(sp.ideology.ideologyId)}
                          onKeyDown={(e) => {
                            let nextIdx: number | null = null;
                            if (e.key === 'ArrowRight') nextIdx = (spIdx + 1) % featuredSpecimens.length;
                            else if (e.key === 'ArrowLeft') nextIdx = (spIdx - 1 + featuredSpecimens.length) % featuredSpecimens.length;
                            else if (e.key === 'Home') nextIdx = 0;
                            else if (e.key === 'End') nextIdx = featuredSpecimens.length - 1;
                            if (nextIdx !== null) {
                              e.preventDefault();
                              const next = featuredSpecimens[nextIdx];
                              setSpecimenId(next.ideology.ideologyId);
                              document.getElementById(`specimen-tab-${next.ideology.ideologyId}`)?.focus();
                            }
                          }}
                        >
                          <span className="e-spec-tab-dot" aria-hidden="true" />
                          <span>{sp.ideology.name}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {activeSpecimen && (
                <div
                  className="e-spec-obs-panel"
                  role={featuredSpecimens.length > 1 ? 'tabpanel' : undefined}
                  aria-labelledby={
                    featuredSpecimens.length > 1
                      ? `specimen-tab-${activeSpecimen.ideology.ideologyId}`
                      : undefined
                  }
                  style={catStyle(activeSpecimen.ideology.category) as CSSProperties}
                >
                  <div className="e-spec-obs-left">
                    <div className="e-spec-obs-radar">
                      <div className="e-spec-obs-radar-head">
                        <span className="e-obs-cell-head">
                          {isPt ? 'VETOR CARTOGRÁFICO 13D' : '13D CARTOGRAPHIC VECTOR'}
                        </span>
                        <span className="e-obs-cell-key">
                          {isPt ? '3 EXTREMOS EM DESTAQUE' : 'TOP 3 EXTREMES HIGHLIGHTED'}
                        </span>
                      </div>
                      <Radar13D
                        vector={specimenVec13}
                        axes={axes}
                        activeAxisIds={specimenExtremes.map((ax) => ax.axisId)}
                        isPt={isPt}
                        labelMode="code"
                      />
                    </div>

                    <div className="e-spec-obs-pillars">
                      {AXIS_PILLARS.map((pillar) => (
                        <div className="e-spec-pillar-strip" key={pillar.id}>
                          <div className="e-spec-pillar-head">
                            <span className="e-spec-pillar-name">
                              {isPt ? pillar.labelPt : pillar.labelEn}
                            </span>
                            <span className="e-spec-pillar-roman">{pillar.roman}</span>
                          </div>
                          <div className="e-spec-pillar-axes">
                            {pillar.axisIds.map((axisId) => {
                              const val = Math.round(specimenVec13[axisId] ?? 50);
                              const code = AXIS_SHORT_CODE[axisId] ?? axisId.slice(0, 3).toUpperCase();
                              return (
                                <span className="e-spec-axis-chip" key={axisId}>
                                  {code} <b>{val}%</b>
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="e-spec-obs-right">
                    <div className="e-spec-obs-telemetry-top">
                      <div>
                        <span className="e-spec-obs-cat">
                          <i aria-hidden="true" />
                          {activeSpecimen.ideology.category}
                        </span>
                        <h3 className="e-spec-obs-title">{activeSpecimen.ideology.name}</h3>
                      </div>
                      <div className="e-spec-obs-compat">
                        <div className="e-spec-obs-compat-row">
                          <span className="e-spec-obs-compat-lbl">
                            {isPt ? 'COMPATIBILIDADE MODELO' : 'MODEL COMPATIBILITY'}
                          </span>
                          <span className="e-spec-obs-compat-val">
                            {pct(activeSpecimen.ideology.compatibility)}%
                          </span>
                        </div>
                        <div className="e-spec-obs-compat-track" aria-hidden="true">
                          <span style={{ width: `${pct(activeSpecimen.ideology.compatibility)}%` }} />
                        </div>
                      </div>
                    </div>

                    {activeSpecimen.ideology.phrase && (
                      <blockquote className="e-spec-obs-quote">
                        “{activeSpecimen.ideology.phrase}”
                      </blockquote>
                    )}

                    <p className="e-spec-obs-desc">{activeSpecimen.ideology.description}</p>

                    <div className="e-spec-obs-matches">
                      <div className="e-spec-obs-match">
                        <SafeImg
                          className="e-spec-obs-flag"
                          src={resolveCountryFlagSrc(activeSpecimen.country.flagPath)}
                          alt={t.flagAlt(t.flagLabel, activeSpecimen.country.name)}
                          fallback={t.flagUnavailable}
                        />
                        <div className="e-spec-obs-match-body">
                          <div className="e-spec-obs-match-top">
                            <span className="e-spec-obs-match-kicker">{t.countryKicker}</span>
                            <span className="e-spec-obs-match-pct">
                              {pct(activeSpecimen.country.compatibility)}%
                            </span>
                          </div>
                          <strong>{activeSpecimen.country.name}</strong>
                          <small>
                            {activeSpecimen.country.historical && activeSpecimen.country.period
                              ? activeSpecimen.country.period
                              : activeSpecimen.country.category}
                          </small>
                        </div>
                      </div>

                      <div className="e-spec-obs-match">
                        <SafeImg
                          className="e-spec-obs-portrait"
                          src={resolvePersonalityImageSrc(activeSpecimen.personality.imagePath)}
                          alt={t.portraitAlt(activeSpecimen.personality.name)}
                          fallback={personalityInitials(activeSpecimen.personality.name)}
                        />
                        <div className="e-spec-obs-match-body">
                          <div className="e-spec-obs-match-top">
                            <span className="e-spec-obs-match-kicker">{t.personalityKicker}</span>
                            <span className="e-spec-obs-match-pct">
                              {pct(activeSpecimen.personality.compatibility)}%
                            </span>
                          </div>
                          <strong>{activeSpecimen.personality.name}</strong>
                          <small>
                            {[activeSpecimen.personality.role, activeSpecimen.personality.lifespan]
                              .filter(Boolean)
                              .join(' · ')}
                          </small>
                        </div>
                      </div>
                    </div>

                    <div className="e-spec-obs-extremes">
                      <span className="e-obs-cell-key">
                        {isPt ? 'EXTREMOS AXIAIS DOMINANTES' : 'DOMINANT AXIAL EXTREMES'}
                      </span>
                      <div className="e-spec-obs-extremes-grid">
                        {specimenExtremes.map((ax) => {
                          const leftWins = ax.leftPercent >= ax.rightPercent;
                          const winPct = leftWins ? pct(ax.leftPercent) : pct(ax.rightPercent);
                          const code = AXIS_SHORT_CODE[ax.axisId] ?? ax.axisId.slice(0, 3).toUpperCase();
                          return (
                            <div className="e-spec-extreme-pill" key={ax.axisId}>
                              <div className="e-spec-extreme-top">
                                <span>
                                  {code} · {ax.label}
                                </span>
                                <b>{winPct}%</b>
                              </div>
                              <span className="e-spec-extreme-pole">{ax.dominantPole}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="e-ex-foot">
                <p>{t.exampleCaption}</p>
                <VenomButton className="e-btn e-btn-primary" onClick={onOpenChooser}>
                  {t.exampleCta} <ArrowIcon />
                </VenomButton>
              </div>
            </div>
          </section>

          <section className="e-sec e-why" id="por-que-polus" aria-labelledby="por-que-polus-title">
            <div className="e-wrap" data-reveal>
              <div className="e-split-head">
                <div>
                  <p className="e-eyebrow">
                    {isPt ? 'Engenharia & Rigor Científico' : 'Engineering & Scientific Rigor'}
                  </p>
                  <h2 id="por-que-polus-title">
                    {isPt
                      ? 'Por que o Polus v2.0 supera testes políticos comuns'
                      : 'Why Polus v2.0 stands in a league of its own'}
                  </h2>
                </div>
                <p className="e-lead">
                  {isPt
                    ? 'Testes 2D achatam posições reais e testes 12-eixos tradicionais confundem centro com omissão. O Polus v2.0 combina 13 eixos ortogonais, TRI politômica, trade-offs reais e auditoria empírica sem paywall.'
                    : '2D tests flatten real policy positions, while legacy 12-axis clones confuse center scores with non-attitude. Polus v2.0 pairs 13 orthogonal axes, polytomous IRT, real trade-offs, and empirical audits with zero paywall.'}
                </p>
              </div>

              <div className="e-why-grid">
                {whyCardsV2.map((card, idx) => (
                  <article className="e-why-card" key={card.tag}>
                    <div className="e-why-top">
                      <span className="e-why-num">{String(idx + 1).padStart(2, '0')}</span>
                      <span className="e-why-tag">{card.tag}</span>
                    </div>
                    <h3>{card.title}</h3>
                    <p>{card.text}</p>
                  </article>
                ))}
              </div>

              <div className="e-why-matrix-panel">
                <div className="e-why-matrix-head">
                  <h3>
                    {isPt
                      ? 'Comparativo direto de engenharia e transparência'
                      : 'Direct methodology & transparency comparison'}
                  </h3>
                  <div className="e-why-matrix-actions">
                    <a className="e-btn e-btn-subtle" href={howItWorksHref}>
                      {isPt ? 'Metodologia completa' : 'Full methodology'}
                    </a>
                    <VenomButton className="e-btn e-btn-primary" onClick={onOpenChooser}>
                      {t.whySection.cta} <ArrowIcon />
                    </VenomButton>
                  </div>
                </div>
                <div
                  className="e-why-table-scroll"
                  tabIndex={0}
                  role="region"
                  aria-label={isPt ? 'Tabela comparativa de metodologias' : 'Methodology comparison table'}
                >
                  <table className="e-why-table">
                    <thead>
                      <tr>
                        <th scope="col">{whyMatrixV2.cols[0]}</th>
                        <th scope="col" className="is-ours">{whyMatrixV2.cols[1]}</th>
                        <th scope="col">{whyMatrixV2.cols[2]}</th>
                        <th scope="col">{whyMatrixV2.cols[3]}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {whyMatrixV2.rows.map((row) => (
                        <tr key={row.label}>
                          <th scope="row">{row.label}</th>
                          <td className="is-ours">{row.ours}</td>
                          <td>{row.legacy}</td>
                          <td>{row.simple}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </section>

          <section className="e-sec e-dark" id="como-funciona">
            <div className="e-wrap" data-reveal>
              <div className="e-split-head">
                <div>
                  <p className="e-eyebrow">{t.howEyebrow}</p>
                  <h2>{t.howTitle}</h2>
                  <p className="e-lead">{t.howLead}</p>
                </div>
                <a className="e-btn e-btn-subtle" href={howItWorksHref}>
                  {isPt ? 'Ler arquitetura v2.0 completa' : 'Read full v2.0 architecture'} <ArrowIcon />
                </a>
              </div>
              <ol className="e-steps">
                {t.steps.map((step, index) => (
                  <li className="e-step" key={step.title}>
                    <span className="e-n">{String(index + 1).padStart(2, '0')}</span>
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <section className="e-sec" id="guia-eixos">
            <div className="e-wrap" data-reveal>
              <div className="e-split-head">
                <div>
                  <p className="e-eyebrow">
                    {isPt ? 'Cartografia dos 13 Eixos' : '13-Axis Cartography'}
                  </p>
                  <h2>{t.axesGuideTitle}</h2>
                </div>
                <p className="e-lead">{t.axesGuideLead}</p>
              </div>

              <div className="e-carto-grid">
                <div className="e-carto-rail" role="region" aria-label={isPt ? 'Lista dos 13 eixos por pilar' : '13 axes grouped by pillar'}>
                  {AXIS_PILLARS.map((pillar) => (
                    <div className="e-carto-group" key={pillar.id}>
                      <div className="e-carto-group-head">
                        <span>
                          {isPt ? `PILAR ${pillar.roman}` : `PILLAR ${pillar.roman}`} ·{' '}
                          {isPt ? pillar.labelPt : pillar.labelEn}
                        </span>
                        <span>{pillar.axisIds.length}</span>
                      </div>
                      <div className="e-carto-list">
                        {pillar.axisIds.map((axisId) => {
                          const entry = guideAxesMap.get(axisId);
                          if (!entry) return null;
                          const isSelected = selectedGuideEntry.axis.axisId === axisId;
                          const code = AXIS_SHORT_CODE[axisId] ?? axisId.slice(0, 3).toUpperCase();
                          return (
                            <button
                              key={axisId}
                              type="button"
                              aria-pressed={isSelected}
                              className={isSelected ? 'e-carto-row is-active' : 'e-carto-row'}
                              onClick={() => setSelectedGuideAxisId(axisId)}
                            >
                              <span className="e-carto-num">{String(entry.index).padStart(2, '0')}</span>
                              <span className="e-carto-row-main">
                                <span className="e-carto-row-title">{entry.axis.label}</span>
                                <span className="e-carto-row-poles">
                                  {entry.axis.leftPole} ↔ {entry.axis.rightPole}
                                </span>
                              </span>
                              <span className="e-carto-code">{code}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                <article className="e-carto-stage" aria-live="polite">
                  <div className="e-carto-stage-top">
                    <span className="e-carto-stage-pillar">
                      {isPt ? `PILAR ${selectedGuidePillar.roman}` : `PILLAR ${selectedGuidePillar.roman}`} ·{' '}
                      {isPt ? selectedGuidePillar.labelPt : selectedGuidePillar.labelEn}
                    </span>
                    <span className="e-carto-stage-source">
                      {AXIS_SOURCE_TAGS[selectedGuideEntry.axis.axisId] ?? 'V-Dem · WVS 7'}
                    </span>
                  </div>

                  <div className="e-carto-stage-head">
                    <span className="e-carto-stage-icon" aria-hidden="true">
                      <AxisIcon id={selectedGuideEntry.axis.axisId} className="e-ico" />
                    </span>
                    <div>
                      <h3 className="e-carto-stage-title">{selectedGuideEntry.axis.label}</h3>
                    </div>
                    <span className="e-carto-stage-idx">
                      {String(selectedGuideEntry.index).padStart(2, '0')} / 13
                    </span>
                  </div>

                  <div className="e-carto-pole-box">
                    <div className="e-carto-pole-ends">
                      <span className="e-carto-pole-end">
                        <PoleIcon axisId={selectedGuideEntry.axis.axisId} side="left" className="e-ico" />
                        <span>{selectedGuideEntry.axis.leftPole}</span>
                      </span>
                      <span className="e-carto-pole-end">
                        <span>{selectedGuideEntry.axis.rightPole}</span>
                        <PoleIcon axisId={selectedGuideEntry.axis.axisId} side="right" className="e-ico" />
                      </span>
                    </div>
                    <div className="e-carto-ruler" aria-hidden="true" />
                    <div className="e-carto-pole-scale">
                      <span>100% {selectedGuideEntry.axis.leftPole.toUpperCase()}</span>
                      <span>50%</span>
                      <span>100% {selectedGuideEntry.axis.rightPole.toUpperCase()}</span>
                    </div>
                  </div>

                  <p className="e-carto-desc">{selectedGuideExplanation}</p>

                  <p className="e-carto-pillar-note">
                    {isPt ? selectedGuidePillar.descPt : selectedGuidePillar.descEn}
                  </p>
                </article>
              </div>
            </div>
          </section>

          <section className="e-sec e-spectrum" id="espectro-politico">
            <div className="e-wrap" data-reveal>
              <div className="e-sec-head">
                <p className="e-eyebrow">
                  {isPt ? 'Topografia Ideológica' : 'Ideological Topography'}
                </p>
                <h2>{t.spectrumTitle}</h2>
                <p className="e-lead">{t.spectrumLead}</p>
              </div>

              <div className="e-topo-grid">
                <div className="e-topo-map-panel">
                  <div className="e-topo-map-head">
                    <span className="e-obs-cell-head">
                      {isPt ? 'PLANO TOPOGRÁFICO 2D' : '2D TOPOGRAPHIC PLANE'}
                    </span>
                    <span className="e-obs-cell-key">
                      {isPt ? 'CLIQUE OU PASSE O CURSOR NOS NÓS' : 'HOVER OR CLICK NODES'}
                    </span>
                  </div>

                  <svg
                    className="e-topo-svg"
                    viewBox="0 0 460 332"
                    role="img"
                    aria-label={t.spectrumBarAria}
                  >
                    <rect x={plotLeft} y={plotTop} width={plotW} height={plotH} rx={4} className="e-topo-bg-rect" />

                    {[25, 50, 75].map((pctTick) => (
                      <g key={pctTick}>
                        <line
                          x1={toPlotX(pctTick)}
                          y1={plotTop}
                          x2={toPlotX(pctTick)}
                          y2={plotBottom}
                          className={pctTick === 50 ? 'e-topo-axis' : 'e-topo-gridline'}
                        />
                        <line
                          x1={plotLeft}
                          y1={toPlotY(pctTick)}
                          x2={plotRight}
                          y2={toPlotY(pctTick)}
                          className={pctTick === 50 ? 'e-topo-axis' : 'e-topo-gridline'}
                        />
                      </g>
                    ))}

                    <text x={(plotLeft + plotRight) / 2} y={18} textAnchor="middle" className="e-topo-axis-lbl">
                      {isPt ? '↑ EMANCIPAÇÃO / AUTONOMIA' : '↑ EMANCIPATION / AUTONOMY'}
                    </text>
                    <text x={(plotLeft + plotRight) / 2} y={322} textAnchor="middle" className="e-topo-axis-lbl">
                      {isPt ? '↓ INSTITUCIONAL / AUTORIDADE' : '↓ INSTITUTIONAL / AUTHORITY'}
                    </text>
                    <text x={plotLeft - 22} y={(plotTop + plotBottom) / 2} textAnchor="middle" transform={`rotate(-90 ${plotLeft - 22} ${(plotTop + plotBottom) / 2})`} className="e-topo-axis-lbl">
                      {isPt ? '← ESTADO' : '← STATE'}
                    </text>
                    <text x={plotRight + 22} y={(plotTop + plotBottom) / 2} textAnchor="middle" transform={`rotate(90 ${plotRight + 22} ${(plotTop + plotBottom) / 2})`} className="e-topo-axis-lbl">
                      {isPt ? 'MERCADO →' : 'MARKET →'}
                    </text>

                    <line
                      x1={toPlotX(activeTopoPos.x)}
                      y1={plotTop}
                      x2={toPlotX(activeTopoPos.x)}
                      y2={plotBottom}
                      className="e-topo-crosshair"
                    />
                    <line
                      x1={plotLeft}
                      y1={toPlotY(activeTopoPos.y)}
                      x2={plotRight}
                      y2={toPlotY(activeTopoPos.y)}
                      className="e-topo-crosshair"
                    />

                    {t.spectrumItems.map((item) => {
                      const pos = TOPOGRAPHY_COORDS[item.id] ?? { x: 50, y: 50, dx: 0, dy: -12, anchor: 'middle' as const };
                      const cx = toPlotX(pos.x);
                      const cy = toPlotY(pos.y);
                      const color = resolveIdeologyColor(item.id).base;
                      const isActive = activeFamily.id === item.id;
                      return (
                        <g
                          key={item.id}
                          className={isActive ? 'e-topo-node is-active' : 'e-topo-node'}
                          tabIndex={0}
                          role="button"
                          aria-pressed={isActive}
                          aria-label={item.label}
                          onMouseEnter={() => setActiveFamilyId(item.id)}
                          onFocus={() => setActiveFamilyId(item.id)}
                          onClick={() => setActiveFamilyId(item.id)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setActiveFamilyId(item.id);
                            }
                          }}
                        >
                          {isActive && (
                            <circle cx={cx} cy={cy} r={13} fill={color} fillOpacity={0.16} stroke={color} strokeWidth={1} />
                          )}
                          <circle
                            cx={cx}
                            cy={cy}
                            r={isActive ? 6.5 : 5}
                            fill={color}
                            stroke="#06080D"
                            strokeWidth={1.5}
                          />
                          <text
                            x={cx + (pos.dx ?? 0)}
                            y={cy + (pos.dy ?? -12)}
                            textAnchor={pos.anchor ?? 'middle'}
                            className="e-topo-node-lbl"
                          >
                            {item.label}
                          </text>
                        </g>
                      );
                    })}
                  </svg>

                  <div className="e-topo-active-strip" style={localCatStyle(activeFamily.id) as CSSProperties}>
                    <strong>{activeFamily.label}</strong>
                    <p>{activeFamily.description}</p>
                  </div>
                </div>

                <div className="e-topo-ledger" role="region" aria-label={isPt ? 'Famílias ideológicas' : 'Ideological families'}>
                  {t.spectrumItems.map((item) => {
                    const isActive = activeFamily.id === item.id;
                    const coords = TOPOGRAPHY_COORDS[item.id] ?? { x: 50, y: 50 };
                    return (
                      <button
                        key={item.id}
                        type="button"
                        aria-pressed={isActive}
                        className={isActive ? 'e-topo-row is-active' : 'e-topo-row'}
                        style={localCatStyle(item.id) as CSSProperties}
                        onMouseEnter={() => setActiveFamilyId(item.id)}
                        onFocus={() => setActiveFamilyId(item.id)}
                        onClick={() => setActiveFamilyId(item.id)}
                      >
                        <span className="e-topo-row-dot" aria-hidden="true" />
                        <div>
                          <div className="e-topo-row-head">
                            <h3>{item.label}</h3>
                            <span className="e-topo-row-coords">
                              X:{coords.x} · Y:{coords.y}
                            </span>
                          </div>
                          <p className="e-topo-row-desc">{item.description}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          <section className="e-sec e-faq" id="faq">
            <div className="e-wrap" data-reveal>
              <div>
                <p className="e-eyebrow">{t.navFaq}</p>
                <h2>{t.faqTitle}</h2>
                <p className="e-lead">{t.faqLead}</p>
              </div>
              <div>
                <div className="e-faq-list">
                  {visibleFaqItems.map((item) => (
                    <details key={item.question}>
                      <summary>
                        {item.question}
                        <span className="e-plus" aria-hidden="true" />
                      </summary>
                      <p>{item.answer}</p>
                    </details>
                  ))}
                </div>
                {t.faqItems.length > 6 && (
                  <div className="e-faq-actions">
                    <button
                      type="button"
                      className="e-btn e-btn-subtle"
                      aria-expanded={showAllFaq}
                      onClick={() => setShowAllFaq((prev) => !prev)}
                    >
                      {showAllFaq
                        ? (isPt ? 'Mostrar menos perguntas' : 'Show fewer questions')
                        : (isPt
                            ? `Mostrar todas as ${t.faqItems.length} perguntas`
                            : `Show all ${t.faqItems.length} questions`)}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </section>

          <section className="e-sec e-dark" id="versoes">
            <div className="e-wrap" data-reveal>
              <div className="e-sec-head">
                <p className="e-eyebrow">{t.versionsEyebrow}</p>
                <h2>{t.versionsTitle}</h2>
                <p className="e-lead">{t.versionsLead}</p>
              </div>
              <ul className="e-cal-matrix">
                {QUIZ_FORMATS.map((format) => (
                  <CalibrationFormatColumn
                    key={format.variant}
                    format={format}
                    onStart={onStart}
                    headingAs="h3"
                  />
                ))}
              </ul>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
