import { useState } from 'react';
import { LANG } from '../../i18n';
import type { PopulationAxisComparison, PopulationComparison } from '../../types/quiz';
import { formatAxisPole } from '../results/PartiesSection';

interface PopulationStatsSectionProps {
  comparison?: PopulationComparison;
}

type SampleKind = 'brazil' | 'global';

const clamp100 = (value: number): number => Math.max(0, Math.min(100, value));

function describeDirectionFromMean(
  axis: PopulationAxisComparison,
  sample: SampleKind,
  isEn: boolean
): string {
  const diff = sample === 'brazil' ? axis.diffFromBrazil : axis.diffFromGlobal;
  const pctLeft = sample === 'brazil' ? axis.brazilPercentile : axis.globalPercentile;
  const sampleLabel = sample === 'brazil' ? (isEn ? 'Brazilian sample' : 'amostra brasileira') : isEn ? 'global sample' : 'amostra global';

  if (Math.abs(diff) < 1.5) {
    return isEn
      ? `Matches the ${sampleLabel} median (P${pctLeft}).`
      : `Praticamente na mediana da ${sampleLabel} (P${pctLeft}).`;
  }

  const pole = diff > 0 ? axis.leftPole : axis.rightPole;
  const beyondPct = Math.max(50, Math.min(99, diff > 0 ? pctLeft : 100 - pctLeft));
  return isEn
    ? `More ${pole} than ~${beyondPct}% of the ${sampleLabel}.`
    : `Mais ${pole} que ~${beyondPct}% da ${sampleLabel}.`;
}

function PopulationHighlightCard({
  axis,
  sample,
  strong,
  tagLabel,
  isEn
}: {
  axis: PopulationAxisComparison;
  sample: SampleKind;
  strong: boolean;
  tagLabel: string;
  isEn: boolean;
}) {
  const mean = sample === 'brazil' ? axis.brazilMeanLeftPercent : axis.globalMeanLeftPercent;
  const diff = Math.abs(sample === 'brazil' ? axis.diffFromBrazil : axis.diffFromGlobal);
  const sampleN = sample === 'brazil' ? axis.sampleSizeBrazil : axis.sampleSizeGlobal;
  const medianPos = clamp100(100 - mean);
  const youPos = clamp100(100 - axis.userLeftPercent);

  const userStr = formatAxisPole(axis.userLeftPercent, axis.leftPole, axis.rightPole, isEn);
  const meanStr = formatAxisPole(mean, axis.leftPole, axis.rightPole, isEn);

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
          {isEn
            ? `You: ${userStr} · Population mean: ${meanStr} (N = ${sampleN.toLocaleString('en-US')}). ${describeDirectionFromMean(axis, sample, isEn)}`
            : `Você: ${userStr} · Média real: ${meanStr} (N = ${sampleN.toLocaleString('pt-BR')}). ${describeDirectionFromMean(axis, sample, isEn)}`}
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

  const isEn = LANG === 'en';
  const eyebrow = isEn
    ? 'Empirical Benchmark · Real Electorate Surveys'
    : 'Comparação Empírica · População Real (WVS · LAPOP · FGV)';
  const title = isEn ? 'Where You Stand in the Real Population' : 'Seu Resultado na População Real';

  const furthest = sample === 'brazil' ? comparison.furthestFromBrazilAxis : comparison.furthestFromGlobalAxis;
  const closest = sample === 'brazil' ? comparison.closestToBrazilAxis : comparison.closestToGlobalAxis;
  const meanDiff = sample === 'brazil' ? comparison.meanAbsDiffBrazil : comparison.meanAbsDiffGlobal;

  const orderedAxes = [...comparison.axes].sort((a, b) => {
    const da = Math.abs(sample === 'brazil' ? a.diffFromBrazil : a.diffFromGlobal);
    const db = Math.abs(sample === 'brazil' ? b.diffFromBrazil : b.diffFromGlobal);
    return db - da || a.axisLabel.localeCompare(b.axisLabel);
  });
  const visibleAxes = showAllAxes ? orderedAxes : orderedAxes.slice(0, 6);

  return (
    <section className="e-panel" id="populacao-real" aria-labelledby="populacao-real-titulo">
      <div className="e-sec-head" style={{ marginBottom: '12px' }}>
        <div>
          <p className="e-eyebrow" style={{ margin: '0 0 6px' }}>
            {eyebrow}
          </p>
          <h2 className="e-sec-title" id="populacao-real-titulo">
            {title}
          </h2>
        </div>

        <div role="tablist" aria-label={isEn ? 'Reference sample' : 'Amostra de referência'} style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          <button
            type="button"
            role="tab"
            aria-selected={sample === 'brazil'}
            className={sample === 'brazil' ? 'e-btn e-btn-primary' : 'e-btn e-btn-ghost'}
            style={{ padding: '8px 14px', fontSize: '13px' }}
            onClick={() => setSample('brazil')}
          >
            {isEn ? 'Brazil (WVS / LAPOP · N = 1,762)' : 'Brasil (WVS / LAPOP · N = 1.762)'}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={sample === 'global'}
            className={sample === 'global' ? 'e-btn e-btn-primary' : 'e-btn e-btn-ghost'}
            style={{ padding: '8px 14px', fontSize: '13px' }}
            onClick={() => setSample('global')}
          >
            {isEn ? 'Global (WVS Wave 7 · N = 129k)' : 'Global (WVS Onda 7 · 90 países)'}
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
          <span className="e-tag e-tag-cat">
            {isEn ? `Avg. distance across 12 axes: ${meanDiff} pts` : `Distância média nos 12 eixos: ${meanDiff} pts`}
          </span>
        </div>
        <p style={{ margin: 0, fontSize: '14px', lineHeight: 1.5, color: 'var(--texto-suave)' }}>
          {comparison.quadrantSummary}
        </p>
      </div>

      <div className="e-sec-head" style={{ marginBottom: '4px' }}>
        <p className="e-mleg" aria-hidden="true">
          <span>
            <i className="e-k-m" />
            {sample === 'brazil'
              ? isEn
                ? 'Brazilian population mean'
                : 'Média da população brasileira'
              : isEn
                ? 'Global population mean'
                : 'Média global (WVS)'}
          </span>
          <span>
            <i className="e-k-y" />
            {isEn ? 'Your position' : 'Sua posição'}
          </span>
        </p>
      </div>

      <div className="e-dist">
        <PopulationHighlightCard
          axis={furthest}
          sample={sample}
          strong
          tagLabel={isEn ? 'Largest gap vs. public' : 'Maior divergência da população'}
          isEn={isEn}
        />
        <PopulationHighlightCard
          axis={closest}
          sample={sample}
          strong={false}
          tagLabel={isEn ? 'Closest to public mean' : 'Mais próximo da média popular'}
          isEn={isEn}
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
          const userLabel = formatAxisPole(ax.userLeftPercent, ax.leftPole, ax.rightPole, isEn);
          const meanLabel = formatAxisPole(mean, ax.leftPole, ax.rightPole, isEn);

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
                <span className="e-tag e-tag-neutral" style={{ fontSize: '11.5px', padding: '3px 10px' }} title={`Percentil no polo ${ax.leftPole}: P${pct}`}>
                  {describeDirectionFromMean(ax, sample, isEn)}
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', fontSize: '13px' }}>
                <span>
                  {isEn ? 'You' : 'Você'}: <strong>{userLabel}</strong>
                </span>
                <span style={{ color: 'var(--texto-suave)' }}>
                  {isEn ? 'Mean' : 'Média'}: <strong>{meanLabel}</strong>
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
            {showAllAxes
              ? isEn
                ? 'Show top 6 axes'
                : 'Mostrar apenas os 6 principais eixos'
              : isEn
                ? `Show all ${orderedAxes.length} empirical axes`
                : `Ver todos os ${orderedAxes.length} eixos na população real`}
          </button>
        </div>
      )}
    </section>
  );
}
