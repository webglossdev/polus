import { useState } from 'react';
import { LANG, type Lang } from '../../i18n';
import { pickLocale, resolveLang7 } from '../../i18n/pickLocale';
import type { PopulationAxisComparison, PopulationComparison } from '../../types/quiz';
import { formatAxisPole } from '../results/PartiesSection';

interface PopulationStatsSectionProps {
  comparison?: PopulationComparison;
}

type SampleKind = 'brazil' | 'global';

const clamp100 = (value: number): number => Math.max(0, Math.min(100, value));

const INTL_LOCALES: Record<Lang, string> = {
  pt: 'pt-BR',
  en: 'en-US',
  es: 'es-ES',
  de: 'de-DE',
  it: 'it-IT',
  ru: 'ru-RU',
  fr: 'fr-FR'
};

function describeDirectionFromMean(
  axis: PopulationAxisComparison,
  sample: SampleKind,
  lang: string
): string {
  const diff = sample === 'brazil' ? axis.diffFromBrazil : axis.diffFromGlobal;
  const pctLeft = sample === 'brazil' ? axis.brazilPercentile : axis.globalPercentile;
  const ui = pickLocale(
    {
      pt: {
        sampleName: sample === 'brazil' ? 'amostra brasileira' : 'amostra global',
        median: (p: number, s: string) => `Praticamente na mediana da ${s} (P${p}).`,
        more: (pole: string, b: number, s: string) => `Mais ${pole} que ~${b}% da ${s}.`
      },
      en: {
        sampleName: sample === 'brazil' ? 'Brazilian sample' : 'global sample',
        median: (p: number, s: string) => `Matches the ${s} median (P${p}).`,
        more: (pole: string, b: number, s: string) => `More ${pole} than ~${b}% of the ${s}.`
      },
      es: {
        sampleName: sample === 'brazil' ? 'muestra brasileña' : 'muestra global',
        median: (p: number, s: string) => `Prácticamente en la mediana de la ${s} (P${p}).`,
        more: (pole: string, b: number, s: string) => `Más ${pole} que ~${b}% de la ${s}.`
      },
      de: {
        sampleName: sample === 'brazil' ? 'brasilianischen Stichprobe' : 'globalen Stichprobe',
        median: (p: number, s: string) => `Nahe am Median der ${s} (P${p}).`,
        more: (pole: string, b: number, s: string) => `Stärker ${pole} als ~${b}% der ${s}.`
      },
      it: {
        sampleName: sample === 'brazil' ? 'campione brasiliano' : 'campione globale',
        median: (p: number, s: string) => `Vicino alla mediana del ${s} (P${p}).`,
        more: (pole: string, b: number, s: string) => `Più ${pole} di ~${b}% del ${s}.`
      },
      ru: {
        sampleName: sample === 'brazil' ? 'бразильской выборки' : 'глобальной выборки',
        median: (p: number, s: string) => `Почти на медиане ${s} (P${p}).`,
        more: (pole: string, b: number, s: string) => `Более «${pole}», чем ~${b}% ${s}.`
      },
      fr: {
        sampleName: sample === 'brazil' ? 'l’échantillon brésilien' : 'l’échantillon mondial',
        median: (p: number, s: string) => `Proche de la médiane de ${s} (P${p}).`,
        more: (pole: string, b: number, s: string) => `Plus ${pole} que ~${b}% de ${s}.`
      }
    },
    lang
  );

  if (Math.abs(diff) < 1.5) {
    return ui.median(pctLeft, ui.sampleName);
  }

  const pole = diff > 0 ? axis.leftPole : axis.rightPole;
  const beyondPct = Math.max(50, Math.min(99, diff > 0 ? pctLeft : 100 - pctLeft));
  return ui.more(pole, beyondPct, ui.sampleName);
}

function PopulationHighlightCard({
  axis,
  sample,
  strong,
  tagLabel,
  lang
}: {
  axis: PopulationAxisComparison;
  sample: SampleKind;
  strong: boolean;
  tagLabel: string;
  lang: string;
}) {
  const mean = sample === 'brazil' ? axis.brazilMeanLeftPercent : axis.globalMeanLeftPercent;
  const diff = Math.abs(sample === 'brazil' ? axis.diffFromBrazil : axis.diffFromGlobal);
  const sampleN = sample === 'brazil' ? axis.sampleSizeBrazil : axis.sampleSizeGlobal;
  const medianPos = clamp100(100 - mean);
  const youPos = clamp100(100 - axis.userLeftPercent);

  const userStr = formatAxisPole(axis.userLeftPercent, axis.leftPole, axis.rightPole, lang);
  const meanStr = formatAxisPole(mean, axis.leftPole, axis.rightPole, lang);
  const intlTag = INTL_LOCALES[resolveLang7(lang)];
  const summaryFmt = pickLocale(
    {
      pt: (u: string, m: string, n: string, d: string) => `Você: ${u} · Média real: ${m} (N = ${n}). ${d}`,
      en: (u: string, m: string, n: string, d: string) => `You: ${u} · Population mean: ${m} (N = ${n}). ${d}`,
      es: (u: string, m: string, n: string, d: string) => `Tú: ${u} · Media real: ${m} (N = ${n}). ${d}`,
      de: (u: string, m: string, n: string, d: string) => `Sie: ${u} · Bevölkerungsmittel: ${m} (N = ${n}). ${d}`,
      it: (u: string, m: string, n: string, d: string) => `Tu: ${u} · Media reale: ${m} (N = ${n}). ${d}`,
      ru: (u: string, m: string, n: string, d: string) => `Вы: ${u} · Среднее по выборке: ${m} (N = ${n}). ${d}`,
      fr: (u: string, m: string, n: string, d: string) => `Vous : ${u} · Moyenne réelle : ${m} (N = ${n}). ${d}`
    },
    lang
  );

  return (
    <article className={strong ? 'e-dcard e-strong' : 'e-dcard'}>
      <div className="e-dcard-head">
        <span className={strong ? 'e-tag e-tag-white' : 'e-tag e-tag-cat'}>{tagLabel}</span>
        <h3>{axis.axisLabel}</h3>
      </div>
      <div className="e-dcard-body">
        <p className="e-big">
          {diff.toFixed(0)}
          <small> pts</small>
        </p>
        <p className="e-cap">
          {summaryFmt(userStr, meanStr, sampleN.toLocaleString(intlTag), describeDirectionFromMean(axis, sample, lang))}
        </p>
      </div>
      <div className="e-mbar" aria-hidden="true">
        <span className="e-mtrack" />
        <span
          className="e-mfill"
          style={{ left: `${Math.min(medianPos, youPos)}%`, width: `${Math.abs(youPos - medianPos)}%` }}
        />
        <span className="e-mmed" style={{ left: `${medianPos}%` }} />
        <span className={strong ? 'e-myou e-strong' : 'e-myou'} style={{ left: `${youPos}%` }} />
      </div>
      <div className="e-mlab">
        <span>{axis.leftPole}</span>
        <span>{axis.rightPole}</span>
      </div>
    </article>
  );
}

export function PopulationStatsSection({ comparison }: PopulationStatsSectionProps) {
  const [sample, setSample] = useState<SampleKind>('brazil');
  const [showAllAxes, setShowAllAxes] = useState(false);

  if (!comparison || comparison.axes.length === 0) return null;

  const ui = pickLocale({
    pt: {
      eyebrow: 'Comparação Empírica · População Real (WVS · LAPOP · FGV)',
      title: 'Seu Resultado na População Real',
      sampleAria: 'Amostra de referência',
      tabBrazil: 'Brasil (WVS / LAPOP · N = 1.762)',
      tabGlobal: 'Global (WVS Onda 7 · 90 países)',
      avgDist: (d: number) => `Distância média nos 13 eixos: ${d} pts`,
      meanBrazil: 'Média da população brasileira',
      meanGlobal: 'Média global (WVS)',
      yourPos: 'Sua posição',
      furthestTag: 'Maior divergência da população',
      closestTag: 'Mais próximo da média popular',
      pctTitle: (p: string, pct: number) => `Percentil no polo ${p}: P${pct}`,
      youLbl: 'Você',
      meanLbl: 'Média',
      showTop6: 'Mostrar apenas os 6 principais eixos',
      showAll: (n: number) => `Ver todos os ${n} eixos na população real`
    },
    en: {
      eyebrow: 'Empirical Benchmark · Real Electorate Surveys',
      title: 'Where You Stand in the Real Population',
      sampleAria: 'Reference sample',
      tabBrazil: 'Brazil (WVS / LAPOP · N = 1,762)',
      tabGlobal: 'Global (WVS Wave 7 · N = 129k)',
      avgDist: (d: number) => `Avg. distance across 13 axes: ${d} pts`,
      meanBrazil: 'Brazilian population mean',
      meanGlobal: 'Global population mean',
      yourPos: 'Your position',
      furthestTag: 'Largest gap vs. public',
      closestTag: 'Closest to public mean',
      pctTitle: (p: string, pct: number) => `${p} percentile: P${pct}`,
      youLbl: 'You',
      meanLbl: 'Mean',
      showTop6: 'Show top 6 axes',
      showAll: (n: number) => `Show all ${n} empirical axes`
    },
    es: {
      eyebrow: 'Comparación Empírica · Encuestas Reales de Electorado',
      title: 'Tu Posición Frente a la Población Real',
      sampleAria: 'Muestra de referencia',
      tabBrazil: 'Brasil (WVS / LAPOP · N = 1.762)',
      tabGlobal: 'Global (WVS Ola 7 · 90 países)',
      avgDist: (d: number) => `Distancia media en los 13 ejes: ${d} pts`,
      meanBrazil: 'Media de la población brasileña',
      meanGlobal: 'Media global (WVS)',
      yourPos: 'Tu posición',
      furthestTag: 'Mayor brecha respecto al público',
      closestTag: 'Más cercano a la media social',
      pctTitle: (p: string, pct: number) => `Percentil en el polo ${p}: P${pct}`,
      youLbl: 'Tú',
      meanLbl: 'Media',
      showTop6: 'Mostrar solo los 6 ejes principales',
      showAll: (n: number) => `Ver los ${n} ejes en la población real`
    },
    de: {
      eyebrow: 'Empirischer Vergleich · Reale Bevölkerungsumfragen',
      title: 'Ihr Standpunkt im Bevölkerungsvergleich',
      sampleAria: 'Referenzstichprobe',
      tabBrazil: 'Brasilien (WVS / LAPOP · N = 1.762)',
      tabGlobal: 'Global (WVS Welle 7 · 90 Länder)',
      avgDist: (d: number) => `Mittlerer Abstand über 13 Achsen: ${d} Pkt.`,
      meanBrazil: 'Brasilianischer Bevölkerungsdurchschnitt',
      meanGlobal: 'Globaler Durchschnitt (WVS)',
      yourPos: 'Ihre Position',
      furthestTag: 'Größter Abstand zur Bevölkerung',
      closestTag: 'Am nächsten am Bevölkerungsmittel',
      pctTitle: (p: string, pct: number) => `Perzentil am Pol ${p}: P${pct}`,
      youLbl: 'Sie',
      meanLbl: 'Mittel',
      showTop6: 'Nur die 6 Hauptachsen zeigen',
      showAll: (n: number) => `Alle ${n} empirischen Achsen anzeigen`
    },
    it: {
      eyebrow: 'Confronto Empirico · Sondaggi Reali sulla Popolazione',
      title: 'La Tua Posizione Rispetto alla Popolazione Reale',
      sampleAria: 'Campione di riferimento',
      tabBrazil: 'Brasile (WVS / LAPOP · N = 1.762)',
      tabGlobal: 'Globale (WVS Onda 7 · 90 paesi)',
      avgDist: (d: number) => `Distanza media sui 13 assi: ${d} pt`,
      meanBrazil: 'Media della popolazione brasiliana',
      meanGlobal: 'Media globale (WVS)',
      yourPos: 'La tua posizione',
      furthestTag: 'Maggiore divario dal pubblico',
      closestTag: 'Più vicino alla media popolare',
      pctTitle: (p: string, pct: number) => `Percentile sul polo ${p}: P${pct}`,
      youLbl: 'Tu',
      meanLbl: 'Media',
      showTop6: 'Mostra solo i 6 assi principali',
      showAll: (n: number) => `Mostra tutti i ${n} assi empirici`
    },
    ru: {
      eyebrow: 'Эмпирическое сравнение · Реальные опросы населения',
      title: 'Ваша позиция на фоне реального населения',
      sampleAria: 'Справочная выборка',
      tabBrazil: 'Бразилия (WVS / LAPOP · N = 1 762)',
      tabGlobal: 'Мир (WVS Волна 7 · 90 стран)',
      avgDist: (d: number) => `Средняя дистанция по 13 осям: ${d} п.`,
      meanBrazil: 'Среднее по населению Бразилии',
      meanGlobal: 'Мировое среднее (WVS)',
      yourPos: 'Ваша позиция',
      furthestTag: 'Наибольшее отличие от большинства',
      closestTag: 'Ближе всего к среднему уровню',
      pctTitle: (p: string, pct: number) => `Перцентиль по полюсу «${p}»: P${pct}`,
      youLbl: 'Вы',
      meanLbl: 'Среднее',
      showTop6: 'Показать топ-6 осей',
      showAll: (n: number) => `Показать все ${n} осей`
    },
    fr: {
      eyebrow: 'Comparaison Empirique · Enquêtes Électorales Réelles',
      title: 'Votre Position Face à la Population Réelle',
      sampleAria: 'Échantillon de référence',
      tabBrazil: 'Brésil (WVS / LAPOP · N = 1 762)',
      tabGlobal: 'Monde (WVS Vague 7 · 90 pays)',
      avgDist: (d: number) => `Écart moyen sur 13 axes : ${d} pts`,
      meanBrazil: 'Moyenne de la population brésilienne',
      meanGlobal: 'Moyenne mondiale (WVS)',
      yourPos: 'Votre position',
      furthestTag: 'Plus grand écart avec le public',
      closestTag: 'Le plus proche de la moyenne',
      pctTitle: (p: string, pct: number) => `Centile au pôle ${p} : P${pct}`,
      youLbl: 'Vous',
      meanLbl: 'Moyenne',
      showTop6: 'Afficher les 6 axes principaux',
      showAll: (n: number) => `Afficher les ${n} axes empiriques`
    }
  });

  const furthest = sample === 'brazil' ? comparison.furthestFromBrazilAxis : comparison.furthestFromGlobalAxis;
  const closest = sample === 'brazil' ? comparison.closestToBrazilAxis : comparison.closestToGlobalAxis;
  const meanDiff = sample === 'brazil' ? comparison.meanAbsDiffBrazil : comparison.meanAbsDiffGlobal;

  const orderedAxes = [...comparison.axes].sort((a, b) => {
    const da = Math.abs(sample === 'brazil' ? a.diffFromBrazil : a.diffFromGlobal);
    const db = Math.abs(sample === 'brazil' ? b.diffFromBrazil : b.diffFromGlobal);
    return db - da || a.axisLabel.localeCompare(b.axisLabel, INTL_LOCALES[resolveLang7(LANG)]);
  });
  const visibleAxes = showAllAxes ? orderedAxes : orderedAxes.slice(0, 6);

  return (
    <section className="e-panel" id="populacao-real" aria-labelledby="populacao-real-titulo">
      <div className="e-sec-head" style={{ marginBottom: '12px' }}>
        <div>
          <p className="e-eyebrow" style={{ margin: '0 0 6px' }}>
            {ui.eyebrow}
          </p>
          <h2 className="e-sec-title" id="populacao-real-titulo">
            {ui.title}
          </h2>
        </div>

        <div role="tablist" aria-label={ui.sampleAria} style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          <button
            type="button"
            role="tab"
            aria-selected={sample === 'brazil'}
            className={sample === 'brazil' ? 'e-btn e-btn-primary' : 'e-btn e-btn-ghost'}
            style={{ padding: '8px 14px', fontSize: '13px' }}
            onClick={() => setSample('brazil')}
          >
            {ui.tabBrazil}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={sample === 'global'}
            className={sample === 'global' ? 'e-btn e-btn-primary' : 'e-btn e-btn-ghost'}
            style={{ padding: '8px 14px', fontSize: '13px' }}
            onClick={() => setSample('global')}
          >
            {ui.tabGlobal}
          </button>
        </div>
      </div>

      <div
        style={{
          border: '1px solid var(--borda)',
          borderRadius: '18px',
          padding: '16px 18px',
          background: 'var(--papel, #F4F1E8)',
          marginBottom: '16px'
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
          <strong style={{ fontSize: '15.5px' }}>{comparison.quadrantLabel}</strong>
          <span className="e-tag e-tag-cat">{ui.avgDist(meanDiff)}</span>
        </div>
        <p style={{ margin: 0, fontSize: '14px', lineHeight: 1.5, color: 'var(--texto-suave)' }}>
          {comparison.quadrantSummary}
        </p>
      </div>

      <div className="e-sec-head" style={{ marginBottom: '4px' }}>
        <p className="e-mleg" aria-hidden="true">
          <span>
            <i className="e-k-m" />
            {sample === 'brazil' ? ui.meanBrazil : ui.meanGlobal}
          </span>
          <span>
            <i className="e-k-y" />
            {ui.yourPos}
          </span>
        </p>
      </div>

      <div className="e-dist">
        <PopulationHighlightCard
          axis={furthest}
          sample={sample}
          strong
          tagLabel={ui.furthestTag}
          lang={LANG}
        />
        <PopulationHighlightCard
          axis={closest}
          sample={sample}
          strong={false}
          tagLabel={ui.closestTag}
          lang={LANG}
        />
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '12px',
          marginTop: '18px'
        }}
      >
        {visibleAxes.map((ax) => {
          const mean = sample === 'brazil' ? ax.brazilMeanLeftPercent : ax.globalMeanLeftPercent;
          const pct = sample === 'brazil' ? ax.brazilPercentile : ax.globalPercentile;
          const medianPos = clamp100(100 - mean);
          const youPos = clamp100(100 - ax.userLeftPercent);
          const userLabel = formatAxisPole(ax.userLeftPercent, ax.leftPole, ax.rightPole, LANG);
          const meanLabel = formatAxisPole(mean, ax.leftPole, ax.rightPole, LANG);

          return (
            <article
              key={ax.axisId}
              style={{
                border: '1px solid var(--borda)',
                borderRadius: '16px',
                padding: '14px 16px',
                background: 'var(--papel, #F4F1E8)',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <strong style={{ fontSize: '15px' }}>{ax.axisLabel}</strong>
                <span className="e-tag e-tag-neutral" style={{ fontSize: '11.5px', padding: '3px 10px' }} title={ui.pctTitle(ax.leftPole, pct)}>
                  {describeDirectionFromMean(ax, sample, LANG)}
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', fontSize: '13px' }}>
                <span>
                  {ui.youLbl}: <strong>{userLabel}</strong>
                </span>
                <span style={{ color: 'var(--texto-suave)' }}>
                  {ui.meanLbl}: <strong>{meanLabel}</strong>
                </span>
              </div>

              <div className="e-mbar" style={{ margin: '6px 0 0' }} aria-hidden="true">
                <span className="e-mtrack" />
                <span
                  className="e-mfill"
                  style={{ left: `${Math.min(medianPos, youPos)}%`, width: `${Math.abs(youPos - medianPos)}%` }}
                />
                <span className="e-mmed" style={{ left: `${medianPos}%` }} />
                <span className="e-myou" style={{ left: `${youPos}%` }} />
              </div>

              <div className="e-mlab" style={{ marginTop: '4px' }}>
                <span>{ax.leftPole}</span>
                <span>{ax.rightPole}</span>
              </div>

              {ax.surveyFinding && (
                <p style={{ margin: '4px 0 0', fontSize: '12.5px', lineHeight: 1.45, color: 'var(--texto-suave)' }}>
                  {ax.surveyFinding}
                </p>
              )}

              {ax.sources.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 12px', fontSize: '11.5px', marginTop: 'auto' }}>
                  {ax.sources.map((src) => (
                    <a
                      key={`${ax.axisId}-${src.url}-${src.title}`}
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: 'inherit', textDecoration: 'underline', opacity: 0.85 }}
                    >
                      {src.institution} ({src.year})
                    </a>
                  ))}
                </div>
              )}
            </article>
          );
        })}
      </div>

      {orderedAxes.length > 6 && (
        <div className="e-actions" style={{ marginTop: '14px', marginBottom: 0 }}>
          <button
            type="button"
            className="e-btn e-btn-ghost"
            onClick={() => setShowAllAxes((prev) => !prev)}
          >
            {showAllAxes ? ui.showTop6 : ui.showAll(orderedAxes.length)}
          </button>
        </div>
      )}
    </section>
  );
}
