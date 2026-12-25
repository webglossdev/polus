import { lazy, Suspense, useMemo, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { LANG, langPrefix, t, type Lang } from '../../i18n';
import { pickLocale, resolveLang7 } from '../../i18n/pickLocale';
import countriesProfiles from '../../../../data/countries-profiles.json';
import ideologyProfiles from '../../../../data/ideology-profiles.json';
import type { ExampleResult } from '../../data/exampleResult';
import type { Axis, AxisResult, QuizVariant } from '../../types/quiz';
import { AxisIcon, PoleIcon } from '../AxisIcon';
import { resolveCountryFlagSrc } from '../../utils/countryFlags';
import { personalityInitials, resolvePersonalityImageSrc } from '../../utils/personalityImage';
import { catStyle, localCatStyle, resolveIdeologyColor } from '../../utils/ideologyColors';
import { AXIS_PILLARS, AXIS_SHORT_CODE, findPillarForAxis, getPillarText, type AxisPillarId } from '../../utils/axisPillars';
import { QUIZ_FORMATS } from './formats';
import { CalibrationFormatColumn } from './CalibrationFormatColumn';
import { getHowItWorksHref } from './SiteNav';
import type { GlobeArc, GlobeMarker, GlobeRegionAffinity } from './Globe';
const Globe = lazy(() => import('./Globe'));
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
    coordLabel: Record<Lang, string>;
    displayName: Record<Lang, string>;
  }
> = {
  'eua-new-hampshire': {
    lat: 43.21,
    lng: -71.54,
    coordLabel: {
      pt: '43.2°N · 71.5°O · CONCORD, EUA',
      en: '43.2°N · 71.5°W · CONCORD, US',
      es: '43.2°N · 71.5°O · CONCORD, EE. UU.',
      de: '43.2°N · 71.5°W · CONCORD, US',
      it: '43.2°N · 71.5°O · CONCORD, USA',
      ru: '43.2°N · 71.5°W · КОНКОРД, США',
      fr: '43.2°N · 71.5°O · CONCORD, É.-U.'
    },
    displayName: {
      pt: 'New Hampshire, EUA',
      en: 'New Hampshire, US',
      es: 'Nuevo Hampshire, EE. UU.',
      de: 'New Hampshire, US',
      it: 'New Hampshire, USA',
      ru: 'Нью-Гэмпшир, США',
      fr: 'New Hampshire, É.-U.'
    }
  },
  'eua-nova-york': {
    lat: 40.71,
    lng: -74.01,
    coordLabel: {
      pt: '40.7°N · 74.0°O · NOVA YORK, EUA',
      en: '40.7°N · 74.0°W · NEW YORK, US',
      es: '40.7°N · 74.0°O · NUEVA YORK, EE. UU.',
      de: '40.7°N · 74.0°W · NEW YORK, US',
      it: '40.7°N · 74.0°O · NEW YORK, USA',
      ru: '40.7°N · 74.0°W · НЬЮ-ЙОРК, США',
      fr: '40.7°N · 74.0°O · NEW YORK, É.-U.'
    },
    displayName: {
      pt: 'Nova York, EUA',
      en: 'New York, US',
      es: 'Nueva York, EE. UU.',
      de: 'New York, US',
      it: 'New York, USA',
      ru: 'Нью-Йорк, США',
      fr: 'New York, É.-U.'
    }
  },
  cuba: {
    lat: 23.13,
    lng: -82.36,
    coordLabel: {
      pt: '23.1°N · 82.4°O · HAVANA, CU',
      en: '23.1°N · 82.4°W · HAVANA, CU',
      es: '23.1°N · 82.4°O · LA HABANA, CU',
      de: '23.1°N · 82.4°W · HAVANNA, CU',
      it: '23.1°N · 82.4°O · L’AVANA, CU',
      ru: '23.1°N · 82.4°W · ГАВАНА, CU',
      fr: '23.1°N · 82.4°O · LA HAVANE, CU'
    },
    displayName: { pt: 'Cuba', en: 'Cuba', es: 'Cuba', de: 'Kuba', it: 'Cuba', ru: 'Куба', fr: 'Cuba' }
  },
  inglaterra: {
    lat: 51.51,
    lng: -0.13,
    coordLabel: {
      pt: '51.5°N · 0.1°O · LONDRES, RU',
      en: '51.5°N · 0.1°W · LONDON, UK',
      es: '51.5°N · 0.1°O · LONDRES, RU',
      de: '51.5°N · 0.1°W · LONDON, UK',
      it: '51.5°N · 0.1°O · LONDRA, UK',
      ru: '51.5°N · 0.1°W · ЛОНДОН, UK',
      fr: '51.5°N · 0.1°O · LONDRES, R.-U.'
    },
    displayName: {
      pt: 'Reino Unido',
      en: 'United Kingdom',
      es: 'Reino Unido',
      de: 'Vereinigtes Königreich',
      it: 'Regno Unito',
      ru: 'Великобритания',
      fr: 'Royaume-Uni'
    }
  },
  hungria: {
    lat: 47.5,
    lng: 19.04,
    coordLabel: {
      pt: '47.5°N · 19.0°L · BUDAPESTE, HU',
      en: '47.5°N · 19.0°E · BUDAPEST, HU',
      es: '47.5°N · 19.0°E · BUDAPEST, HU',
      de: '47.5°N · 19.0°O · BUDAPEST, HU',
      it: '47.5°N · 19.0°E · BUDAPEST, HU',
      ru: '47.5°N · 19.0°E · БУДАПЕШТ, HU',
      fr: '47.5°N · 19.0°E · BUDAPEST, HU'
    },
    displayName: {
      pt: 'Hungria',
      en: 'Hungary',
      es: 'Hungría',
      de: 'Ungarn',
      it: 'Ungheria',
      ru: 'Венгрия',
      fr: 'Hongrie'
    }
  },
  'hong-kong': {
    lat: 22.32,
    lng: 114.17,
    coordLabel: {
      pt: '22.3°N · 114.2°L · HONG KONG',
      en: '22.3°N · 114.2°E · HONG KONG',
      es: '22.3°N · 114.2°E · HONG KONG',
      de: '22.3°N · 114.2°O · HONGKONG',
      it: '22.3°N · 114.2°E · HONG KONG',
      ru: '22.3°N · 114.2°E · ГОНКОНГ',
      fr: '22.3°N · 114.2°E · HONG KONG'
    },
    displayName: {
      pt: 'Hong Kong',
      en: 'Hong Kong',
      es: 'Hong Kong',
      de: 'Hongkong',
      it: 'Hong Kong',
      ru: 'Гонконг',
      fr: 'Hong Kong'
    }
  },
  'burkina-faso': {
    lat: 12.37,
    lng: -1.52,
    coordLabel: {
      pt: '12.4°N · 1.5°O · UAGADUGU, BF',
      en: '12.4°N · 1.5°W · OUAGADOUGOU, BF',
      es: '12.4°N · 1.5°O · UAGADUGÚ, BF',
      de: '12.4°N · 1.5°W · OUAGADOUGOU, BF',
      it: '12.4°N · 1.5°O · OUAGADOUGOU, BF',
      ru: '12.4°N · 1.5°W · УАГАДУГУ, BF',
      fr: '12.4°N · 1.5°O · OUAGADOUGOU, BF'
    },
    displayName: {
      pt: 'Burkina Faso',
      en: 'Burkina Faso',
      es: 'Burkina Faso',
      de: 'Burkina Faso',
      it: 'Burkina Faso',
      ru: 'Буркина-Фасо',
      fr: 'Burkina Faso'
    }
  },
  rojava: {
    lat: 37.05,
    lng: 41.22,
    coordLabel: {
      pt: '37.1°N · 41.2°L · QAMISHLI, SY',
      en: '37.1°N · 41.2°E · QAMISHLI, SY',
      es: '37.1°N · 41.2°E · QAMISHLI, SY',
      de: '37.1°N · 41.2°O · KAMISCHLI, SY',
      it: '37.1°N · 41.2°E · QAMISHLI, SY',
      ru: '37.1°N · 41.2°E · КАМЫШЛЫ, SY',
      fr: '37.1°N · 41.2°E · QAMICHLI, SY'
    },
    displayName: {
      pt: 'Rojava, Síria',
      en: 'Rojava, Syria',
      es: 'Rojava, Siria',
      de: 'Rojava, Syrien',
      it: 'Rojava, Siria',
      ru: 'Рожава, Сирия',
      fr: 'Rojava, Syrie'
    }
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
  vec13: Record<string, number>
): AxisResult[] {
  const featuredById = new Map((sample?.axes ?? []).map((ax) => [ax.axisId, ax]));
  const axisMap = new Map(axes.map((ax) => [ax.id, ax]));
  const ordered: AxisResult[] = [];
  for (const axisId of RADAR_ORDER) {
    const existing = featuredById.get(axisId);
    const meta = axisMap.get(axisId);
    const i18nAxis = t.homeAxes[axisId];
    const label = i18nAxis?.label ?? meta?.label ?? existing?.label ?? axisId;
    const leftPole = i18nAxis?.leftPole ?? meta?.leftPole ?? existing?.leftPole ?? '';
    const rightPole = i18nAxis?.rightPole ?? meta?.rightPole ?? existing?.rightPole ?? '';
    if (existing) {
      const leftWins = existing.leftPercent >= existing.rightPercent;
      ordered.push({
        ...existing,
        label,
        leftPole,
        rightPole,
        dominantPole: leftWins ? leftPole : rightPole
      });
      continue;
    }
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
  const lang7 = resolveLang7(LANG);
  const prefix = langPrefix(LANG);

  const metrics = pickLocale(
    {
      pt: [
        { value: '276', label: 'Ideologias mapeadas', href: `${prefix}/ideologies` },
        { value: '784', label: 'Figuras históricas', href: `${prefix}/personalities` },
        { value: '320', label: 'Países e regimes', href: `${prefix}/countries` },
        { value: '207', label: 'Partidos reais', href: `${prefix}/parties` }
      ],
      en: [
        { value: '276', label: 'Mapped ideologies', href: `${prefix}/ideologies` },
        { value: '784', label: 'Political figures', href: `${prefix}/personalities` },
        { value: '320', label: 'Countries & regimes', href: `${prefix}/countries` },
        { value: '207', label: 'Audited parties', href: `${prefix}/parties` }
      ],
      es: [
        { value: '276', label: 'Ideologías mapeadas', href: `${prefix}/ideologies` },
        { value: '784', label: 'Figuras históricas', href: `${prefix}/personalities` },
        { value: '320', label: 'Países y regímenes', href: `${prefix}/countries` },
        { value: '207', label: 'Partidos auditados', href: `${prefix}/parties` }
      ],
      de: [
        { value: '276', label: 'Kartierte Ideologien', href: `${prefix}/ideologies` },
        { value: '784', label: 'Politische Figuren', href: `${prefix}/personalities` },
        { value: '320', label: 'Länder & Regime', href: `${prefix}/countries` },
        { value: '207', label: 'Geprüfte Parteien', href: `${prefix}/parties` }
      ],
      it: [
        { value: '276', label: 'Ideologie mappate', href: `${prefix}/ideologies` },
        { value: '784', label: 'Figure storiche', href: `${prefix}/personalities` },
        { value: '320', label: 'Paesi e regimi', href: `${prefix}/countries` },
        { value: '207', label: 'Partiti verificati', href: `${prefix}/parties` }
      ],
      ru: [
        { value: '276', label: 'Идеологий в базе', href: `${prefix}/ideologies` },
        { value: '784', label: 'Исторических фигур', href: `${prefix}/personalities` },
        { value: '320', label: 'Стран и режимов', href: `${prefix}/countries` },
        { value: '207', label: 'Реальных партий', href: `${prefix}/parties` }
      ],
      fr: [
        { value: '276', label: 'Idéologies cartographiées', href: `${prefix}/ideologies` },
        { value: '784', label: 'Figures politiques', href: `${prefix}/personalities` },
        { value: '320', label: 'Pays & régimes', href: `${prefix}/countries` },
        { value: '207', label: 'Partis audités', href: `${prefix}/parties` }
      ]
    },
    lang7
  );

  const howItWorksHref = getHowItWorksHref(lang7);

  const mergedVec13 = useMemo(() => mergeVector13(activeSample), [activeSample]);
  const all13Axes = useMemo(
    () => buildAll13Axes(activeSample, axes, mergedVec13),
    [activeSample, axes, mergedVec13]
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
    () => buildAll13Axes(activeSpecimen, axes, specimenVec13),
    [activeSpecimen, axes, specimenVec13]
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
      const i18nAxis = t.homeAxes[axisId];
      const label = i18nAxis?.label ?? meta?.label ?? axisId;
      const leftPole = i18nAxis?.leftPole ?? meta?.leftPole ?? '';
      const rightPole = i18nAxis?.rightPole ?? meta?.rightPole ?? '';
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
  }, [axes]);

  const selectedGuideEntry = guideAxesMap.get(selectedGuideAxisId) ?? guideAxesMap.get('estrutura')!;
  const selectedGuidePillar = findPillarForAxis(selectedGuideEntry.axis.axisId);
  const selectedGuideExplanation = t.axisExplanations[selectedGuideEntry.axis.axisId] ?? '';

  const fallbackCoordLabel = pickLocale(
    {
      pt: '51.5°N · 0.1°O · LONDRES, RU',
      en: '51.5°N · 0.1°W · LONDON, UK',
      es: '51.5°N · 0.1°O · LONDRES, RU',
      de: '51.5°N · 0.1°W · LONDON, UK',
      it: '51.5°N · 0.1°O · LONDRA, UK',
      ru: '51.5°N · 0.1°W · ЛОНДОН, UK',
      fr: '51.5°N · 0.1°O · LONDRES, R.-U.'
    },
    lang7
  );
  const fallbackCountryName = pickLocale(
    {
      pt: 'Reino Unido',
      en: 'United Kingdom',
      es: 'Reino Unido',
      de: 'Vereinigtes Königreich',
      it: 'Regno Unito',
      ru: 'Великобритания',
      fr: 'Royaume-Uni'
    },
    lang7
  );
  const activeGeoEntry = activeSample ? COUNTRY_COORDS[activeSample.country.countryId] : undefined;
  const displayCountry = activeGeoEntry
    ? activeGeoEntry.displayName[lang7]
    : (activeSample?.country.name ?? fallbackCountryName);
  const activeCoordLabel = activeGeoEntry ? activeGeoEntry.coordLabel[lang7] : fallbackCoordLabel;
  const activeGeo = activeGeoEntry ?? { lat: 51.51, lng: -0.13 };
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

  const whyCardsV2 = pickLocale(
    {
      pt: [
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
      ],
      en: [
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
      ],
      es: [
        {
          tag: 'TRI POLITÓMICA · GRM + GGUM',
          title: 'Samejima GRM + ítems unfolding de punto ideal',
          text: 'Distingue moderación genuina de ruptura extrema con cuadratura bayesiana en 81 puntos, corregida por estilos de respuesta (ARS/ERS).'
        },
        {
          tag: 'FIN DE LA TRAMPA DEL CENTRO',
          title: '"Sin opinión" separado de Neutral',
          text: 'Las omisiones reales no inflan artificialmente el punto medio 50%; cada eje mide su tasa de omisión y ajusta la certeza.'
        },
        {
          tag: 'CAT BAYESIANO + TRADE-OFFS',
          title: '26 anclas + dilemas Conjoint y vetos',
          text: 'La Fase 2 selecciona preguntas por información de Fisher y las combina con dilemas de beneficio vs. costo, prioridades (×1,75) y veto.'
        },
        {
          tag: 'PRÁCTICA REAL VS. DISCURSO',
          title: 'Entidades auditadas por actos, no eslóganes',
          text: 'Partidos, líderes y Estados se calibran con V-Dem, WVS 7, MARPOR y FGV CPDOC/IBRE, exponiendo brechas entre discurso y gestión.'
        },
        {
          tag: 'HALTON QMC · IC 95% Y EMPATE',
          title: 'Ledoit–Wolf (λ = 0,35) e incertidumbre propagada',
          text: 'Reduce la colinealidad (κ 198,5 → 11,6), garantiza simetría especular exacta y propaga 48 muestras Halton para IC 95% y Empate Técnico.'
        },
        {
          tag: 'CERO PAYWALL · GNU AGPLv3',
          title: 'Informe completo abierto y privacidad LGPD',
          text: 'Fundamentos Morales MFQ-2, RWA/SDO, Pragmatismo Π, gobierno ideal y exportaciones HTML/PDF/JSON operan localmente sin registro.'
        }
      ],
      de: [
        {
          tag: 'POLYTOME IRT · GRM + GGUM',
          title: 'Samejima GRM + Unfolding-Idealpunkt-Items',
          text: 'Trennt echte Mäßigung von extremer Ruptur über ein 81-Punkte-Bayes-Gitter, korrigiert um ARS/ERS-Antwortstile.'
        },
        {
          tag: 'KEINE MITTE-FALLE',
          title: '„Keine Meinung“ getrennt von Neutral',
          text: 'Fehlende Meinungen verzerren keinen 50-%-Mittelwert; jede Achse erfasst Auslassungen und skaliert die Gewissheit.'
        },
        {
          tag: 'BAYES-CAT + TRADE-OFFS',
          title: '26 Anker-Items + Conjoint-Dilemmata & Vetos',
          text: 'Phase 2 wählt Fragen per Fisher-Information auf unsicheren Achsen, ergänzt um Kosten-Nutzen-Abwägungen, Prioritäten (×1,75) und Veto.'
        },
        {
          tag: 'PRAXIS VS. RHETORIK',
          title: 'Audit nach Abstimmungs- und Regierungspraxis',
          text: 'Parteien, Staatschefs und Länder stützen sich auf V-Dem, WVS 7, MARPOR und FGV CPDOC/IBRE und zeigen Abweichungen zur Rhetorik.'
        },
        {
          tag: 'HALTON QMC · 95-%-KI & PATT',
          title: 'Ledoit–Wolf (λ = 0,35) + Unsicherheitsbänder',
          text: 'Senkt Kollinearität (κ 198,5 → 11,6), erzwingt Spiegelsymmetrie und zieht 48 Halton-QMC-Stichproben für 95-%-Konfidenzintervalle.'
        },
        {
          tag: 'KEINE PAYWALL · GNU AGPLv3',
          title: 'Vollständiger Bericht & lokaler LGPD-Datenschutz',
          text: 'MFQ-2, RWA/SDO, Pragmatismus Π, ideale Regierung sowie HTML/PDF/JSON-Exporte laufen lokal ohne Login oder Paywall.'
        }
      ],
      it: [
        {
          tag: 'IRT POLITOMICA · GRM + GGUM',
          title: 'Samejima GRM + item unfolding a punto ideale',
          text: 'Distingue moderazione genuina e rottura estrema con quadratura bayesiana a 81 punti, corretta per stili di risposta ARS/ERS.'
        },
        {
          tag: 'FINE DELLA TRAPPOLA DEL CENTRO',
          title: '"Nessuna opinione" separata da Neutro',
          text: 'Le non-risposte non gonfiano artificialmente il 50% centrale; ogni asse misura il tasso di omissione e regola la certezza.'
        },
        {
          tag: 'CAT BAYESIANO + TRADE-OFF',
          title: '26 ancore + dilemmi Conjoint e veti',
          text: 'La Fase 2 seleziona item tramite informazione di Fisher sugli assi incerti, unendo trade-off reali, priorità (×1,75) e veto.'
        },
        {
          tag: 'PRATICA REALE VS. DISCORSO',
          title: 'Profili verificati su atti reali, non slogan',
          text: 'Partiti, leader e Stati sono calibrati su V-Dem, WVS 7, MARPOR e FGV CPDOC/IBRE, evidenziando scarti tra retorica e governo.'
        },
        {
          tag: 'HALTON QMC · IC 95% & PARITÀ',
          title: 'Ledoit–Wolf (λ = 0,35) + bande di incertezza',
          text: 'Riduce la collinearità (κ 198,5 → 11,6), garantisce simmetria speculare esatta ed esegue 48 estrazioni Halton per IC 95% e Pareggio Tecnico.'
        },
        {
          tag: 'ZERO PAYWALL · GNU AGPLv3',
          title: 'Dossier completo aperto e privacy LGPD locale',
          text: 'MFQ-2, RWA/SDO, Pragmatismo Π, governo ideale ed export HTML/PDF/JSON girano localmente senza account né paywall.'
        }
      ],
      ru: [
        {
          tag: 'ПОЛИТОМИЧЕСКАЯ IRT · GRM + GGUM',
          title: 'GRM Самеджимы + модели развёртывания (unfolding)',
          text: 'Отличает подлинную умеренность от радикального разрыва по 81-точечной байесовской сетке с коррекцией стилей ответа (ARS/ERS).'
        },
        {
          tag: 'БЕЗ ЛОВУШКИ ЦЕНТРА',
          title: '«Нет мнения» отделено от «Нейтрально»',
          text: 'Пропуски не завышают искусственно центральные 50%; каждая ось отдельно учитывает долю пропусков и снижает уверенность.'
        },
        {
          tag: 'БАЙЕСОВСКИЙ CAT + TRADE-OFFS',
          title: '26 якорей + дилеммы Conjoint и вето',
          text: 'Фаза 2 подбирает вопросы по информации Фишера для неточных осей, дополняя их дилеммами выбора, приоритетами (×1,75) и вето.'
        },
        {
          tag: 'ПРАКТИКА ПРОТИВ ЛОЗУНГОВ',
          title: 'Аудит по реальным голосованиям и делам',
          text: 'Партии, лидеры и государства калиброваны по V-Dem, WVS 7, MARPOR и FGV CPDOC/IBRE с выявлением расхождений риторики и практики.'
        },
        {
          tag: 'HALTON QMC · ДИ 95% И НИЧЬЯ',
          title: 'Ledoit–Wolf (λ = 0,35) и доверительные интервалы',
          text: 'Снижает коллинеарность (κ 198,5 → 11,6), даёт точную зеркальную симметрию и 48 выборок Холтона для ДИ 95% и технической ничьей.'
        },
        {
          tag: 'БЕЗ PAYWALL · GNU AGPLv3',
          title: 'Полный аналитический отчёт и приватность LGPD',
          text: 'MFQ-2, RWA/SDO, Прагматизм Π, идеальное правительство и экспорт HTML/PDF/JSON работают локально без регистрации и оплаты.'
        }
      ],
      fr: [
        {
          tag: 'TRI POLYTOMIQUE · GRM + GGUM',
          title: 'GRM de Samejima + items unfolding à point idéal',
          text: 'Distingue la modération authentique de la rupture extrême sur une grille bayésienne à 81 points, corrigée des styles ARS/ERS.'
        },
        {
          tag: 'FIN DU PIÈGE DU CENTRE',
          title: '« Sans opinion » séparé de Neutre',
          text: 'Les abstentions réelles ne gonflent jamais le seuil central de 50 % ; chaque axe mesure son taux d’omission et ajuste la certitude.'
        },
        {
          tag: 'CAT BAYÉSIEN + COMPROMIS',
          title: '26 ancres + dilemmes Conjoint et vetos',
          text: 'La Phase 2 choisit les questions par information de Fisher là où l’incertitude demeure, puis applique compromis, priorités (×1,75) et veto.'
        },
        {
          tag: 'PRATIQUE VS. DISCOURS',
          title: 'Entités auditées sur les actes, non les slogans',
          text: 'Partis, dirigeants et États sont codés d’après V-Dem, WVS 7, MARPOR et FGV CPDOC/IBRE, exposant les écarts avec la rhétorique.'
        },
        {
          tag: 'HALTON QMC · IC 95 % & ÉGALITÉ',
          title: 'Ledoit–Wolf (λ = 0,35) et bandes d’incertitude',
          text: 'Réduit la colinéarité (κ 198,5 → 11,6), garantit la symétrie miroir exacte et exécute 48 tirages Halton pour IC 95 % et Égalité Technique.'
        },
        {
          tag: 'ZÉRO PAYWALL · GNU AGPLv3',
          title: 'Rapport complet ouvert et confidentialité LGPD',
          text: 'MFQ-2, RWA/SDO, Pragmatisme Π, gouvernement idéal et exports HTML/PDF/JSON s’exécutent localement sans compte ni paywall.'
        }
      ]
    },
    lang7
  );

  const whyMatrixV2 = pickLocale(
    {
      pt: {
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
      },
      en: {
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
      },
      es: {
        cols: ['Criterio', 'Polus v2.0', 'Tests tradicionales de 12 ejes', 'Tests 2D / 8values'],
        rows: [
          {
            label: 'Espacio dimensional',
            ours: '13 ejes ortogonales (Ecología ≠ Tecnociencia)',
            legacy: '12 ejes colineales (sin separar Ecología/Tecnología)',
            simple: '2 a 8 ejes planos'
          },
          {
            label: 'Motor psicométrico',
            ours: 'CAT Bayesiano + Samejima GRM + GGUM + ARS/ERS',
            legacy: 'Suma lineal fija sin calibración de ítems',
            simple: 'Suma aritmética simple'
          },
          {
            label: 'Neutral vs. Sin opinión',
            ours: 'Separados (NO_OPINION ajusta certeza sin inflar centro)',
            legacy: 'Mezclados al centro (trampa del 50%)',
            simple: 'Mezclados en el centro'
          },
          {
            label: 'Trade-offs y Vetos',
            ours: 'Dilemas Conjoint + Prioridades (×1,75) + Veto',
            legacy: 'Peso uniforme para todas las respuestas',
            simple: 'Ausente'
          },
          {
            label: 'Incertidumbre y Empate',
            ours: 'Halton QMC (48 muestras) → IC 95% + Empate Técnico',
            legacy: 'Puntuación determinista única sin margen',
            simple: 'Puntuación sin margen de error'
          },
          {
            label: 'Práctica vs. Discurso',
            ours: 'Auditoría empírica (V-Dem, WVS 7, MARPOR, FGV)',
            legacy: 'Perfiles sin auditoría práctica',
            simple: 'Sin entidades reales auditadas'
          },
          {
            label: 'Acceso y Licencia',
            ours: '100% gratuito · GNU AGPLv3 · LGPD local',
            legacy: 'Clones cerrados o informes de pago',
            simple: 'Gratuito, sin dosier científico'
          }
        ]
      },
      de: {
        cols: ['Kriterium', 'Polus v2.0', 'Klassische 12-Achsen-Tests', '2D- / 8values-Tests'],
        rows: [
          {
            label: 'Dimensionsraum',
            ours: '13 orthogonale Achsen (Ökologie ≠ Technowissenschaft)',
            legacy: '12 kollineare Achsen (Ökologie/Tech vereint)',
            simple: '2 bis 8 flache Achsen'
          },
          {
            label: 'Psychometrie-Engine',
            ours: 'Bayes-CAT + Samejima GRM + GGUM + ARS/ERS',
            legacy: 'Feste lineare Summe ohne Item-Kalibrierung',
            simple: 'Einfache arithmetische Summe'
          },
          {
            label: 'Neutral vs. Keine Meinung',
            ours: 'Getrennt (NO_OPINION skaliert Sicherheit, keine Mitte-Falle)',
            legacy: 'Auf 50-%-Mitte zusammengemischt',
            simple: 'In der Mitte vermischt'
          },
          {
            label: 'Trade-offs & Vetos',
            ours: 'Conjoint-Dilemmata + Prioritäten (×1,75) + Veto',
            legacy: 'Einheitliches Gewicht für alle Items',
            simple: 'Nicht vorhanden'
          },
          {
            label: 'Unsicherheit & Patt',
            ours: 'Halton QMC (48 Ziehungen) → 95-%-KI + Technisches Patt',
            legacy: 'Deterministischer Punktwert ohne Fehlerband',
            simple: 'Punktwert ohne Fehlerband'
          },
          {
            label: 'Praxis vs. Rhetorik',
            ours: 'Empirisches Audit (V-Dem, WVS 7, MARPOR, FGV)',
            legacy: 'Unkalibrierte Profile ohne Praxisprüfung',
            simple: 'Keine geprüften Real-Entitäten'
          },
          {
            label: 'Zugang & Lizenz',
            ours: '100 % kostenlos · GNU AGPLv3 · lokaler LGPD-Schutz',
            legacy: 'Geschlossene Klone oder Berichte mit Paywall',
            simple: 'Kostenlos, kein Wissenschaftsdossier'
          }
        ]
      },
      it: {
        cols: ['Criterio', 'Polus v2.0', 'Test classici a 12 assi', 'Test 2D / 8values'],
        rows: [
          {
            label: 'Spazio dimensionale',
            ours: '13 assi ortogonali (Ecologia ≠ Tecnoscienza)',
            legacy: '12 assi collineari (Ecologia/Tech fusi)',
            simple: 'Da 2 a 8 assi piatti'
          },
          {
            label: 'Motore psicometrico',
            ours: 'CAT Bayesiano + Samejima GRM + GGUM + ARS/ERS',
            legacy: 'Somma lineare fissa senza calibrazione item',
            simple: 'Somma aritmetica semplice'
          },
          {
            label: 'Neutro vs. Nessuna opinione',
            ours: 'Separati (NO_OPINION regola la certezza, zero trappola)',
            legacy: 'Confusi sul 50% centrale',
            simple: 'Confusi al centro'
          },
          {
            label: 'Trade-off & Veti',
            ours: 'Dilemmi Conjoint + Priorità (×1,75) + Veto',
            legacy: 'Peso uniforme per tutte le risposte',
            simple: 'Assente'
          },
          {
            label: 'Incertezza & Pareggio',
            ours: 'Halton QMC (48 estrazioni) → IC 95% + Pareggio Tecnico',
            legacy: 'Punteggio deterministico senza margine',
            simple: 'Punteggio senza fascia di errore'
          },
          {
            label: 'Pratica vs. Discorso',
            ours: 'Audit empirico (V-Dem, WVS 7, MARPOR, FGV)',
            legacy: 'Profili non calibrati senza audit pratico',
            simple: 'Nessuna entità reale verificata'
          },
          {
            label: 'Accesso & Licenza',
            ours: '100% gratuito · GNU AGPLv3 · LGPD locale',
            legacy: 'Cloni chiusi o report a pagamento',
            simple: 'Gratuito, senza dossier scientifico'
          }
        ]
      },
      ru: {
        cols: ['Критерий', 'Polus v2.0', 'Классические 12-осевые тесты', 'Тесты 2D / 8values'],
        rows: [
          {
            label: 'Пространство измерений',
            ours: '13 ортогональных осей (Экология ≠ Технонаука)',
            legacy: '12 коллинеарных осей (Экология и Тех слиты)',
            simple: 'От 2 до 8 плоских осей'
          },
          {
            label: 'Психометрическое ядро',
            ours: 'Байесовский CAT + Samejima GRM + GGUM + ARS/ERS',
            legacy: 'Линейная сумма без калибровки пунктов',
            simple: 'Простая арифметическая сумма'
          },
          {
            label: 'Нейтрально vs. Нет мнения',
            ours: 'Разделены (NO_OPINION влияет на уверенность, без сдвига к 50%)',
            legacy: 'Смешаны в 50% центре',
            simple: 'Смешаны в центре'
          },
          {
            label: 'Компромиссы и Вето',
            ours: 'Дилеммы Conjoint + Приоритеты (×1,75) + Вето',
            legacy: 'Одинаковый вес всех вопросов',
            simple: 'Отсутствуют'
          },
          {
            label: 'Неопределённость и ничья',
            ours: 'Halton QMC (48 выборок) → ДИ 95% + Техническая ничья',
            legacy: 'Точечная оценка без доверительного интервала',
            simple: 'Оценка без погрешности'
          },
          {
            label: 'Практика vs. Риторика',
            ours: 'Эмпирический аудит (V-Dem, WVS 7, MARPOR, FGV)',
            legacy: 'Некалиброванные профили без проверки дел',
            simple: 'Нет реальных аудированных субъектов'
          },
          {
            label: 'Доступ и лицензия',
            ours: '100% бесплатно · GNU AGPLv3 · локальная LGPD',
            legacy: 'Закрытые клоны или платные отчёты',
            simple: 'Бесплатно, без научного досье'
          }
        ]
      },
      fr: {
        cols: ['Critère', 'Polus v2.0', 'Tests 12-axes classiques', 'Tests 2D / 8values'],
        rows: [
          {
            label: 'Espace dimensionnel',
            ours: '13 axes orthogonaux (Écologie ≠ Technoscience)',
            legacy: '12 axes colinéaires (Écologie/Tech fusionnés)',
            simple: '2 à 8 axes plats'
          },
          {
            label: 'Moteur psychométrique',
            ours: 'CAT Bayésien + GRM Samejima + GGUM + ARS/ERS',
            legacy: 'Somme linéaire fixe sans étalonnage',
            simple: 'Somme arithmétique simple'
          },
          {
            label: 'Neutre vs. Sans opinion',
            ours: 'Séparés (NO_OPINION ajuste la certitude, zéro piège central)',
            legacy: 'Confondus à 50 % au centre',
            simple: 'Confondus au centre'
          },
          {
            label: 'Compromis & Vetos',
            ours: 'Dilemmes Conjoint + Priorités (×1,75) + Veto',
            legacy: 'Poids uniforme pour chaque question',
            simple: 'Absent'
          },
          {
            label: 'Incertitude & Égalité',
            ours: 'Halton QMC (48 tirages) → IC 95 % + Égalité Technique',
            legacy: 'Score déterministe sans marge d’erreur',
            simple: 'Score sans bande d’incertitude'
          },
          {
            label: 'Pratique vs. Discours',
            ours: 'Audit empirique (V-Dem, WVS 7, MARPOR, FGV)',
            legacy: 'Profils non étalonnés sans audit pratique',
            simple: 'Aucune entité réelle auditée'
          },
          {
            label: 'Accès & Licence',
            ours: '100 % gratuit · GNU AGPLv3 · LGPD locale',
            legacy: 'Clones fermés ou rapports payants',
            simple: 'Gratuit, sans dossier scientifique'
          }
        ]
      }
    },
    lang7
  );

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
                  {pickLocale(
                    {
                      pt: 'Observatório Político · 13 Dimensões · Engine v2.0',
                      en: 'Political Observatory · 13 Dimensions · Engine v2.0',
                      es: 'Observatorio Político · 13 Dimensiones · Motor v2.0',
                      de: 'Politisches Observatorium · 13 Dimensionen · Engine v2.0',
                      it: 'Osservatorio Politico · 13 Dimensioni · Motore v2.0',
                      ru: 'Политическая обсерватория · 13 измерений · Engine v2.0',
                      fr: 'Observatoire politique · 13 dimensions · Moteur v2.0'
                    },
                    lang7
                  )}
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
                    <span>{t.navHow}</span>
                  </a>
                </div>
                <ul className="e-hero-meta-strip">
                  <li>
                    {pickLocale(
                      {
                        pt: '39 · 52 · 260 questões',
                        en: '39 · 52 · 260 items',
                        es: '39 · 52 · 260 ítems',
                        de: '39 · 52 · 260 Fragen',
                        it: '39 · 52 · 260 quesiti',
                        ru: '39 · 52 · 260 вопросов',
                        fr: '39 · 52 · 260 questions'
                      },
                      lang7
                    )}
                  </li>
                  <li>
                    {pickLocale(
                      {
                        pt: 'CAT Bayesiano + Trade-Offs',
                        en: 'Bayesian CAT + Trade-Offs',
                        es: 'CAT Bayesiano + Trade-Offs',
                        de: 'Bayes-CAT + Trade-Offs',
                        it: 'CAT Bayesiano + Trade-Off',
                        ru: 'Байесовский CAT + Trade-Offs',
                        fr: 'CAT bayésien + Compromis'
                      },
                      lang7
                    )}
                  </li>
                  <li>GNU AGPLv3</li>
                </ul>
              </div>

              <div className="e-hero-specs">
                <dl className="e-hero-spec-cols">
                  <div>
                    <dt>
                      {pickLocale(
                        {
                          pt: 'METODOLOGIA',
                          en: 'METHODOLOGY',
                          es: 'METODOLOGÍA',
                          de: 'METHODIK',
                          it: 'METODOLOGIA',
                          ru: 'МЕТОДОЛОГИЯ',
                          fr: 'MÉTHODOLOGIE'
                        },
                        lang7
                      )}
                    </dt>
                    <dd>
                      <strong>V-Dem · WVS 7 · MARPOR</strong>
                      <span>
                        {pickLocale(
                          {
                            pt: '13 eixos ortogonais · TRI + Ledoit–Wolf',
                            en: '13 orthogonal axes · IRT + Ledoit–Wolf',
                            es: '13 ejes ortogonales · TRI + Ledoit–Wolf',
                            de: '13 orthogonale Achsen · IRT + Ledoit–Wolf',
                            it: '13 assi ortogonali · IRT + Ledoit–Wolf',
                            ru: '13 ортогональных осей · IRT + Ledoit–Wolf',
                            fr: '13 axes orthogonaux · TRI + Ledoit–Wolf'
                          },
                          lang7
                        )}
                      </span>
                    </dd>
                  </div>
                  <div>
                    <dt>
                      {pickLocale(
                        {
                          pt: 'AUTOPERCEPÇÃO',
                          en: 'SELF-PERCEPTION',
                          es: 'AUTOPERCEPCIÓN',
                          de: 'SELBSTEINSCHÄTZUNG',
                          it: 'AUTOPERCEZIONE',
                          ru: 'САМООЦЕНКА',
                          fr: 'AUTO-PERCEPTION'
                        },
                        lang7
                      )}
                    </dt>
                    <dd>
                      <strong>
                        {pickLocale(
                          {
                            pt: '0% viés de rotulagem',
                            en: '0% labeling bias',
                            es: '0% sesgo de etiquetado',
                            de: '0 % Etikettierungsverzerrung',
                            it: '0% bias di etichettatura',
                            ru: '0% смещения от ярлыков',
                            fr: '0 % biais d’étiquetage'
                          },
                          lang7
                        )}
                      </strong>
                      <span>
                        {pickLocale(
                          {
                            pt: 'Expectativa registrada antes sem afetar o cálculo',
                            en: 'Declared stance logged upfront with zero score weight',
                            es: 'Expectativa registrada antes sin afectar el cálculo',
                            de: 'Vorab erfasste Erwartung ohne Einfluss auf das Ergebnis',
                            it: 'Aspettativa registrata prima senza peso sul punteggio',
                            ru: 'Ожидание фиксируется заранее без влияния на расчёт',
                            fr: 'Attente déclarée au départ sans aucun poids dans le score'
                          },
                          lang7
                        )}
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
                      {pickLocale(
                        {
                          pt: `EXEMPLO ${specimenNum} / ${specimenTotal}`,
                          en: `SPECIMEN ${specimenNum} / ${specimenTotal}`,
                          es: `EJEMPLO ${specimenNum} / ${specimenTotal}`,
                          de: `BEISPIEL ${specimenNum} / ${specimenTotal}`,
                          it: `ESEMPIO ${specimenNum} / ${specimenTotal}`,
                          ru: `ОБРАЗЕЦ ${specimenNum} / ${specimenTotal}`,
                          fr: `SPÉCIMEN ${specimenNum} / ${specimenTotal}`
                        },
                        lang7
                      )}
                    </span>
                    <div className="e-inst-nav">
                      <button
                        type="button"
                        className="e-hud-step"
                        aria-label={pickLocale(
                          {
                            pt: 'Exemplo anterior',
                            en: 'Previous profile',
                            es: 'Perfil anterior',
                            de: 'Vorheriges Profil',
                            it: 'Profilo precedente',
                            ru: 'Предыдущий профиль',
                            fr: 'Profil précédent'
                          },
                          lang7
                        )}
                        onClick={() => stepSample(-1)}
                      >
                        ‹
                      </button>
                      <button
                        type="button"
                        className="e-hud-step"
                        aria-label={pickLocale(
                          {
                            pt: 'Próximo exemplo',
                            en: 'Next profile',
                            es: 'Siguiente perfil',
                            de: 'Nächstes Profil',
                            it: 'Profilo successivo',
                            ru: 'Следующий профиль',
                            fr: 'Profil suivant'
                          },
                          lang7
                        )}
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
                  <Suspense fallback={null}>
                    <Globe
                      speed={0.08}
                      scale={8.3}
                      focusCoords={{ lat: activeGeo.lat, lng: activeGeo.lng }}
                      markers={globeMarkers}
                      arcs={globeArcs}
                      regions={globeRegions}
                    />
                  </Suspense>
                </div>

                {activeSample && (
                  <>
                    <div className="e-obs-corner-tl">
                      <span className="e-inst-kicker">
                        {pickLocale(
                          {
                            pt: 'EXEMPLAR · CENTROIDE 13D',
                            en: 'EXEMPLAR · 13D CENTROID',
                            es: 'EJEMPLAR · CENTROIDE 13D',
                            de: 'EXEMPLAR · 13D-ZENTROID',
                            it: 'ESEMPLARE · CENTROIDE 13D',
                            ru: 'ЭТАЛОН · ЦЕНТРОИД 13D',
                            fr: 'MODÈLE · CENTROÏDE 13D'
                          },
                          lang7
                        )}
                      </span>
                      <strong className="e-globe-hud-title">{activeSample.ideology.name}</strong>
                      <span className="e-inst-cat">{activeSample.ideology.category}</span>
                    </div>

                    <div className="e-obs-corner-tr">
                      <dl className="e-obs-neighbors">
                        <div>
                          <dt>
                            {pickLocale(
                              {
                                pt: 'PAÍS MAIS PRÓXIMO',
                                en: 'CLOSEST COUNTRY',
                                es: 'PAÍS MÁS CERCANO',
                                de: 'NÄCHSTES LAND',
                                it: 'PAESE PIÙ VICINO',
                                ru: 'БЛИЖАЙШАЯ СТРАНА',
                                fr: 'PAYS LE PLUS PROCHE'
                              },
                              lang7
                            )}
                          </dt>
                          <dd>
                            {displayCountry} <em>{pct(activeSample.country.compatibility)}%</em>
                          </dd>
                        </div>
                        <div>
                          <dt>
                            {pickLocale(
                              {
                                pt: 'LÍDER MAIS PRÓXIMO',
                                en: 'CLOSEST FIGURE',
                                es: 'LÍDER MÁS CERCANO',
                                de: 'NÄCHSTE PERSON',
                                it: 'LEADER PIÙ VICINO',
                                ru: 'БЛИЖАЙШИЙ ЛИДЕР',
                                fr: 'FIGURE LA PLUS PROCHE'
                              },
                              lang7
                            )}
                          </dt>
                          <dd>
                            {activeSample.personality.name} <em>{pct(activeSample.personality.compatibility)}%</em>
                          </dd>
                        </div>
                      </dl>
                    </div>
                  </>
                )}

                <div className="e-globe-legend">
                  <span className="is-near">
                    {pickLocale(
                      {
                        pt: 'Alta proximidade 13D',
                        en: 'High 13D similarity',
                        es: 'Alta similitud 13D',
                        de: 'Hohe 13D-Ähnlichkeit',
                        it: 'Alta somiglianza 13D',
                        ru: 'Высокое сходство 13D',
                        fr: 'Forte proximité 13D'
                      },
                      lang7
                    )}
                  </span>
                  <span className="is-mid">
                    {pickLocale(
                      {
                        pt: 'Intermediário',
                        en: 'Intermediate',
                        es: 'Intermedio',
                        de: 'Mittel',
                        it: 'Intermedio',
                        ru: 'Среднее',
                        fr: 'Intermédiaire'
                      },
                      lang7
                    )}
                  </span>
                  <span className="is-far">
                    {pickLocale(
                      {
                        pt: 'Distante',
                        en: 'Distant',
                        es: 'Distante',
                        de: 'Entfernt',
                        it: 'Distante',
                        ru: 'Далёкое',
                        fr: 'Éloigné'
                      },
                      lang7
                    )}
                  </span>
                </div>
              </div>

              {activeSample && (
                <div className="e-obs-data">
                  <div className="e-obs-radar-cell">
                    <div className="e-obs-cell-top">
                      <span className="e-obs-cell-head">
                        {pickLocale(
                          {
                            pt: 'ASSINATURA 13D',
                            en: '13D SIGNATURE',
                            es: 'FIRMA 13D',
                            de: '13D-SIGNATUR',
                            it: 'FIRMA 13D',
                            ru: 'СИГНАТУРА 13D',
                            fr: 'SIGNATURE 13D'
                          },
                          lang7
                        )}
                      </span>
                      <span className="e-obs-cell-key">
                        {pickLocale(
                          {
                            pt: '50% = NEUTRO',
                            en: '50% = NEUTRAL',
                            es: '50% = NEUTRAL',
                            de: '50% = NEUTRAL',
                            it: '50% = NEUTRO',
                            ru: '50% = НЕЙТРАЛ.',
                            fr: '50 % = NEUTRE'
                          },
                          lang7
                        )}
                      </span>
                    </div>
                    <Radar13D
                      vector={mergedVec13}
                      axes={axes}
                      activeAxisIds={[...activePillar.axisIds]}
                      onSelectSpoke={(_idx, axisId) => {
                        setActivePillarId(findPillarForAxis(axisId).id);
                      }}
                      lang={lang7}
                      labelMode="code"
                    />
                  </div>

                  <div className="e-obs-axes-cell">
                    <div className="e-obs-cell-top">
                      <span className="e-obs-cell-head">
                        {`${pickLocale({ pt: 'PILAR', en: 'PILLAR', es: 'PILAR', de: 'SÄULE', it: 'PILASTRO', ru: 'ОПОРА', fr: 'PILIER' }, lang7)} ${activePillar.roman}`}
                      </span>
                      <div
                        className="e-pillar-tabs"
                        role="tablist"
                        aria-label={pickLocale(
                          {
                            pt: 'Pilares dimensionais',
                            en: 'Dimensional pillars',
                            es: 'Pilares dimensionales',
                            de: 'Dimensionale Säulen',
                            it: 'Pilastri dimensionali',
                            ru: 'Опорные измерения',
                            fr: 'Piliers dimensionnels'
                          },
                          lang7
                        )}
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
                            {getPillarText(pillar, lang7).short}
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

          <nav
            className="e-atlas-ledger"
            aria-label={pickLocale(
              {
                pt: 'Catálogos de referência',
                en: 'Reference catalogs',
                es: 'Catálogos de referencia',
                de: 'Referenzkataloge',
                it: 'Cataloghi di riferimento',
                ru: 'Справочные каталоги',
                fr: 'Catalogues de référence'
              },
              lang7
            )}
          >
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
                    {pickLocale(
                      {
                        pt: 'Observatório de Espécimes',
                        en: 'Specimen Observatory',
                        es: 'Observatorio de Especímenes',
                        de: 'Profil-Observatorium',
                        it: 'Osservatorio di Esemplari',
                        ru: 'Обсерватория профилей',
                        fr: 'Observatoire des spécimens'
                      },
                      lang7
                    )}
                  </p>
                  <h2>{t.exampleTitle}</h2>
                </div>
                {featuredSpecimens.length > 1 && (
                  <div
                    className="e-spec-tabs"
                    role="tablist"
                    aria-label={pickLocale(
                      {
                        pt: 'Selecionar arquétipo de exemplo',
                        en: 'Select specimen archetype',
                        es: 'Seleccionar arquetipo de ejemplo',
                        de: 'Beispiel-Archetyp wählen',
                        it: 'Seleziona archetipo di esempio',
                        ru: 'Выберите пример архетипа',
                        fr: 'Sélectionner un archétype'
                      },
                      lang7
                    )}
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
                          {pickLocale(
                            {
                              pt: 'VETOR CARTOGRÁFICO 13D',
                              en: '13D CARTOGRAPHIC VECTOR',
                              es: 'VECTOR CARTOGRÁFICO 13D',
                              de: 'KARTOGRAFISCHER 13D-VEKTOR',
                              it: 'VETTORE CARTOGRAFICO 13D',
                              ru: 'КАРТОГРАФИЧЕСКИЙ 13D-ВЕКТОР',
                              fr: 'VECTEUR CARTOGRAPHIQUE 13D'
                            },
                            lang7
                          )}
                        </span>
                        <span className="e-obs-cell-key">
                          {pickLocale(
                            {
                              pt: '3 EXTREMOS EM DESTAQUE',
                              en: 'TOP 3 EXTREMES HIGHLIGHTED',
                              es: 'TOP 3 EXTREMOS DESTACADOS',
                              de: 'TOP 3 EXTREME MARKIERT',
                              it: 'TOP 3 ESTREMI IN EVIDENZA',
                              ru: '3 КЛЮЧЕВЫХ ЭКСТРЕМУМА',
                              fr: '3 EXTRÊMES DOMINANTS'
                            },
                            lang7
                          )}
                        </span>
                      </div>
                      <Radar13D
                        vector={specimenVec13}
                        axes={axes}
                        activeAxisIds={specimenExtremes.map((ax) => ax.axisId)}
                        lang={lang7}
                        labelMode="code"
                      />
                    </div>

                    <div className="e-spec-obs-pillars">
                      {AXIS_PILLARS.map((pillar) => (
                        <div className="e-spec-pillar-strip" key={pillar.id}>
                          <div className="e-spec-pillar-head">
                            <span className="e-spec-pillar-name">
                              {getPillarText(pillar, lang7).label}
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
                            {pickLocale(
                              {
                                pt: 'COMPATIBILIDADE MODELO',
                                en: 'MODEL COMPATIBILITY',
                                es: 'COMPATIBILIDAD MODELO',
                                de: 'MODELL-KOMPATIBILITÄT',
                                it: 'COMPATIBILITÀ MODELLO',
                                ru: 'СОВМЕСТИМОСТЬ С МОДЕЛЬЮ',
                                fr: 'COMPATIBILITÉ MODÈLE'
                              },
                              lang7
                            )}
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
                        {pickLocale(
                          {
                            pt: 'EXTREMOS AXIAIS DOMINANTES',
                            en: 'DOMINANT AXIAL EXTREMES',
                            es: 'EXTREMOS AXIALES DOMINANTES',
                            de: 'DOMINANTE ACHSENEXTREME',
                            it: 'ESTREMI ASSIALI DOMINANTI',
                            ru: 'ДОМИНИРУЮЩИЕ ЭКСТРЕМУМЫ ОСЕЙ',
                            fr: 'EXTRÊMES AXIAUX DOMINANTS'
                          },
                          lang7
                        )}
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
                    {pickLocale(
                      {
                        pt: 'Engenharia & Rigor Científico',
                        en: 'Engineering & Scientific Rigor',
                        es: 'Ingeniería y Rigor Científico',
                        de: 'Technik & Wissenschaftliche Präzision',
                        it: 'Ingegneria & Rigore Scientifico',
                        ru: 'Инженерия и научная точность',
                        fr: 'Ingénierie & Rigueur scientifique'
                      },
                      lang7
                    )}
                  </p>
                  <h2 id="por-que-polus-title">
                    {pickLocale(
                      {
                        pt: 'Por que o Polus v2.0 supera testes políticos comuns',
                        en: 'Why Polus v2.0 stands in a league of its own',
                        es: 'Por qué Polus v2.0 supera a los tests políticos comunes',
                        de: 'Warum Polus v2.0 gewöhnliche Politiktests übertrifft',
                        it: 'Perché Polus v2.0 supera i comuni test politici',
                        ru: 'Почему Polus v2.0 превосходит обычные тесты',
                        fr: 'Pourquoi Polus v2.0 dépasse les tests politiques classiques'
                      },
                      lang7
                    )}
                  </h2>
                </div>
                <p className="e-lead">
                  {pickLocale(
                    {
                      pt: 'Testes 2D achatam posições reais e testes 12-eixos tradicionais confundem centro com omissão. O Polus v2.0 combina 13 eixos ortogonais, TRI politômica, trade-offs reais e auditoria empírica sem paywall.',
                      en: '2D tests flatten real policy positions, while legacy 12-axis clones confuse center scores with non-attitude. Polus v2.0 pairs 13 orthogonal axes, polytomous IRT, real trade-offs, and empirical audits with zero paywall.',
                      es: 'Los tests 2D aplanan posiciones reales y los de 12 ejes confunden centro con omisión. Polus v2.0 une 13 ejes ortogonales, TRI politómica, dilemas reales y auditoría empírica sin paywall.',
                      de: '2D-Tests verflachen Positionen und klassische 12-Achsen-Klone verwechseln Mitte mit Enthaltung. Polus v2.0 vereint 13 orthogonale Achsen, polytome IRT, echte Trade-offs und Audits ohne Paywall.',
                      it: 'I test 2D appiattiscono le posizioni reali e i 12-assi classici confondono centro e astensione. Polus v2.0 unisce 13 assi ortogonali, IRT politomica, trade-off reali e audit empirici senza paywall.',
                      ru: '2D-тесты упрощают взгляды, а старые 12-осевые смешивают центр с отсутствием мнения. Polus v2.0 объединяет 13 ортогональных осей, IRT, компромиссы и аудит без paywall.',
                      fr: 'Les tests 2D aplatissent les positions et les tests 12-axes confondent centre et abstention. Polus v2.0 réunit 13 axes orthogonaux, TRI polytomique, compromis réels et audit empirique sans paywall.'
                    },
                    lang7
                  )}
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
                    {pickLocale(
                      {
                        pt: 'Comparativo direto de engenharia e transparência',
                        en: 'Direct methodology & transparency comparison',
                        es: 'Comparativa directa de ingeniería y transparencia',
                        de: 'Direkter Vergleich von Methodik & Transparenz',
                        it: 'Confronto diretto di metodologia e trasparenza',
                        ru: 'Прямое сравнение методологии и прозрачности',
                        fr: 'Comparatif direct d’ingénierie et de transparence'
                      },
                      lang7
                    )}
                  </h3>
                  <div className="e-why-matrix-actions">
                    <a className="e-btn e-btn-subtle" href={howItWorksHref}>
                      {pickLocale(
                        {
                          pt: 'Metodologia completa',
                          en: 'Full methodology',
                          es: 'Metodología completa',
                          de: 'Vollständige Methodik',
                          it: 'Metodologia completa',
                          ru: 'Полная методология',
                          fr: 'Méthodologie complète'
                        },
                        lang7
                      )}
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
                  aria-label={pickLocale(
                    {
                      pt: 'Tabela comparativa de metodologias',
                      en: 'Methodology comparison table',
                      es: 'Tabla comparativa de metodologías',
                      de: 'Methodik-Vergleichstabelle',
                      it: 'Tabella comparativa delle metodologie',
                      ru: 'Таблица сравнения методологий',
                      fr: 'Tableau comparatif des méthodologies'
                    },
                    lang7
                  )}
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
                  {pickLocale(
                    {
                      pt: 'Ler arquitetura v2.0 completa',
                      en: 'Read full v2.0 architecture',
                      es: 'Leer arquitectura v2.0 completa',
                      de: 'Komplette v2.0-Architektur lesen',
                      it: 'Leggi l’architettura v2.0 completa',
                      ru: 'Читать полную архитектуру v2.0',
                      fr: 'Lire l’architecture v2.0 complète'
                    },
                    lang7
                  )}{' '}
                  <ArrowIcon />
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
                    {pickLocale(
                      {
                        pt: 'Cartografia dos 13 Eixos',
                        en: '13-Axis Cartography',
                        es: 'Cartografía de los 13 Ejes',
                        de: '13-Achsen-Kartographie',
                        it: 'Cartografia dei 13 Assi',
                        ru: 'Картография 13 осей',
                        fr: 'Cartographie des 13 Axes'
                      },
                      lang7
                    )}
                  </p>
                  <h2>{t.axesGuideTitle}</h2>
                </div>
                <p className="e-lead">{t.axesGuideLead}</p>
              </div>

              <div className="e-carto-grid">
                <div
                  className="e-carto-rail"
                  role="region"
                  aria-label={pickLocale(
                    {
                      pt: 'Lista dos 13 eixos por pilar',
                      en: '13 axes grouped by pillar',
                      es: '13 ejes agrupados por pilar',
                      de: '13 Achsen nach Säule gruppiert',
                      it: '13 assi raggruppati per pilastro',
                      ru: '13 осей по опорам',
                      fr: '13 axes regroupés par pilier'
                    },
                    lang7
                  )}
                >
                  {AXIS_PILLARS.map((pillar) => (
                    <div className="e-carto-group" key={pillar.id}>
                      <div className="e-carto-group-head">
                        <span>
                          {`${pickLocale({ pt: 'PILAR', en: 'PILLAR', es: 'PILAR', de: 'SÄULE', it: 'PILASTRO', ru: 'ОПОРА', fr: 'PILIER' }, lang7)} ${pillar.roman} · ${getPillarText(pillar, lang7).label}`}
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
                      {`${pickLocale({ pt: 'PILAR', en: 'PILLAR', es: 'PILAR', de: 'SÄULE', it: 'PILASTRO', ru: 'ОПОРА', fr: 'PILIER' }, lang7)} ${selectedGuidePillar.roman} · ${getPillarText(selectedGuidePillar, lang7).label}`}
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
                    {getPillarText(selectedGuidePillar, lang7).desc}
                  </p>
                </article>
              </div>
            </div>
          </section>

          <section className="e-sec e-spectrum" id="espectro-politico">
            <div className="e-wrap" data-reveal>
              <div className="e-sec-head">
                <p className="e-eyebrow">
                  {pickLocale(
                    {
                      pt: 'Topografia Ideológica',
                      en: 'Ideological Topography',
                      es: 'Topografía Ideológica',
                      de: 'Ideologische Topographie',
                      it: 'Topografia Ideologica',
                      ru: 'Идеологическая топография',
                      fr: 'Topographie idéologique'
                    },
                    lang7
                  )}
                </p>
                <h2>{t.spectrumTitle}</h2>
                <p className="e-lead">{t.spectrumLead}</p>
              </div>

              <div className="e-topo-grid">
                <div className="e-topo-map-panel">
                  <div className="e-topo-map-head">
                    <span className="e-obs-cell-head">
                      {pickLocale(
                        {
                          pt: 'PLANO TOPOGRÁFICO 2D',
                          en: '2D TOPOGRAPHIC PLANE',
                          es: 'PLANO TOPOGRÁFICO 2D',
                          de: '2D-TOPOGRAPHIEEBENE',
                          it: 'PIANO TOPOGRAFICO 2D',
                          ru: '2D ТОПОГРАФИЧЕСКАЯ ПЛОСКОСТЬ',
                          fr: 'PLAN TOPOGRAPHIQUE 2D'
                        },
                        lang7
                      )}
                    </span>
                    <span className="e-obs-cell-key">
                      {pickLocale(
                        {
                          pt: 'CLIQUE OU PASSE O CURSOR NOS NÓS',
                          en: 'HOVER OR CLICK NODES',
                          es: 'HAZ CLIC O PASA SOBRE LOS NODOS',
                          de: 'KNOTEN ANWÄHLEN ODER KLICKEN',
                          it: 'CLICCA O PASSA SUI NODI',
                          ru: 'НАВЕДИТЕ ИЛИ НАЖМИТЕ НА УЗЛЫ',
                          fr: 'SURVOLEZ OU CLIQUEZ LES NŒUDS'
                        },
                        lang7
                      )}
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
                      {pickLocale(
                        {
                          pt: '↑ EMANCIPAÇÃO / AUTONOMIA',
                          en: '↑ EMANCIPATION / AUTONOMY',
                          es: '↑ EMANCIPACIÓN / AUTONOMÍA',
                          de: '↑ EMANZIPATION / AUTONOMIE',
                          it: '↑ EMANCIPAZIONE / AUTONOMIA',
                          ru: '↑ ЭМАНСИПАЦИЯ / АВТОНОМИЯ',
                          fr: '↑ ÉMANCIPATION / AUTONOMIE'
                        },
                        lang7
                      )}
                    </text>
                    <text x={(plotLeft + plotRight) / 2} y={322} textAnchor="middle" className="e-topo-axis-lbl">
                      {pickLocale(
                        {
                          pt: '↓ INSTITUCIONAL / AUTORIDADE',
                          en: '↓ INSTITUTIONAL / AUTHORITY',
                          es: '↓ INSTITUCIONAL / AUTORIDAD',
                          de: '↓ INSTITUTIONELL / AUTORITÄT',
                          it: '↓ ISTITUZIONALE / AUTORITÀ',
                          ru: '↓ ИНСТИТУТЫ / АВТОРИТЕТ',
                          fr: '↓ INSTITUTIONNEL / AUTORITÉ'
                        },
                        lang7
                      )}
                    </text>
                    <text x={plotLeft - 22} y={(plotTop + plotBottom) / 2} textAnchor="middle" transform={`rotate(-90 ${plotLeft - 22} ${(plotTop + plotBottom) / 2})`} className="e-topo-axis-lbl">
                      {pickLocale({ pt: '← ESTADO', en: '← STATE', es: '← ESTADO', de: '← STAAT', it: '← STATO', ru: '← ГОСУДАРСТВО', fr: '← ÉTAT' }, lang7)}
                    </text>
                    <text x={plotRight + 22} y={(plotTop + plotBottom) / 2} textAnchor="middle" transform={`rotate(90 ${plotRight + 22} ${(plotTop + plotBottom) / 2})`} className="e-topo-axis-lbl">
                      {pickLocale({ pt: 'MERCADO →', en: 'MARKET →', es: 'MERCADO →', de: 'MARKT →', it: 'MERCATO →', ru: 'РЫНОК →', fr: 'MARCHÉ →' }, lang7)}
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

                <div
                  className="e-topo-ledger"
                  role="region"
                  aria-label={pickLocale(
                    {
                      pt: 'Famílias ideológicas',
                      en: 'Ideological families',
                      es: 'Familias ideológicas',
                      de: 'Ideologische Familien',
                      it: 'Famiglie ideologiche',
                      ru: 'Идеологические семьи',
                      fr: 'Familles idéologiques'
                    },
                    lang7
                  )}
                >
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
                        ? pickLocale(
                            {
                              pt: 'Mostrar menos perguntas',
                              en: 'Show fewer questions',
                              es: 'Mostrar menos preguntas',
                              de: 'Weniger Fragen anzeigen',
                              it: 'Mostra meno domande',
                              ru: 'Скрыть часть вопросов',
                              fr: 'Afficher moins de questions'
                            },
                            lang7
                          )
                        : pickLocale(
                            {
                              pt: `Mostrar todas as ${t.faqItems.length} perguntas`,
                              en: `Show all ${t.faqItems.length} questions`,
                              es: `Mostrar las ${t.faqItems.length} preguntas`,
                              de: `Alle ${t.faqItems.length} Fragen anzeigen`,
                              it: `Mostra tutte le ${t.faqItems.length} domande`,
                              ru: `Показать все ${t.faqItems.length} вопросов`,
                              fr: `Afficher les ${t.faqItems.length} questions`
                            },
                            lang7
                          )}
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
