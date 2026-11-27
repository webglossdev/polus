import { LANG } from '../../i18n';
import type { SymbolicOperationalComparison } from '../../types/quiz';
import { formatAxisPole } from '../results/PartiesSection';

interface SymbolicComparisonSectionProps {
  comparison?: SymbolicOperationalComparison | null;
}

export function SymbolicComparisonSection({ comparison }: SymbolicComparisonSectionProps) {
  if (!comparison || comparison.dimensions.length === 0) return null;

  const isEn = LANG === 'en';
  const eyebrow = isEn ? 'Psychometric Mirror · Zero Axis Weight' : 'Espelho Psicométrico · Peso Zero nos Eixos';
  const title = isEn ? 'Symbolic Self-Label vs. Operational Reality' : 'Autopercepção Simbólica vs. Posição Prática';
  const badge = isEn ? `${comparison.alignmentScore}% coherence` : `${comparison.alignmentScore}% de coerência`;
  const alignedLabel = isEn ? 'Aligned' : 'Alinhado';
  const gapLabel = isEn ? 'Diverges from concrete answers' : 'Diverge das respostas concretas';
  const symbolicLabel = isEn ? 'Broad label chosen' : 'Rótulo amplo escolhido';
  const operationalLabel = isEn ? 'Measured policy average' : 'Média real das respostas';
  const sourceLabel = isEn ? 'Scientific basis' : 'Base científica';

  return (
    <section className="e-panel" id="simbolico-vs-operacional" aria-labelledby="simbolico-op-titulo">
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
          marginBottom: '10px'
        }}
      >
        <p className="e-eyebrow" style={{ margin: 0 }}>
          {eyebrow}
        </p>
        <span className="e-tag e-tag-cat">{badge}</span>
      </div>

      <h2 className="e-sec-title" id="simbolico-op-titulo" style={{ marginBottom: '12px' }}>
        {title}
      </h2>
      <p className="e-lead" style={{ marginBottom: '20px' }}>
        {comparison.summary}
      </p>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '14px'
        }}
      >
        {comparison.dimensions.map((dim) => (
          <article
            key={dim.questionId}
            style={{
              border: '1px solid var(--borda)',
              borderRadius: 'var(--r-md, 10px)',
              padding: '16px',
              background: 'var(--papel, #F4F1E8)'
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '8px',
                marginBottom: '8px'
              }}
            >
              <strong style={{ fontSize: '15px' }}>{dim.label}</strong>
              <span className={dim.aligned ? 'e-tag e-tag-cat' : 'e-tag e-tag-neutral'}>
                {dim.aligned ? alignedLabel : gapLabel}
              </span>
            </div>
            <p style={{ fontSize: '13.5px', color: 'var(--texto-suave)', margin: '0 0 10px' }}>
              {symbolicLabel}: <strong>“{dim.chosenOptionText}”</strong>
            </p>
            <div style={{ fontSize: '12.5px', color: 'var(--texto-suave)', marginBottom: '8px' }}>
              {operationalLabel}: <strong>{dim.operationalMean}%</strong> vs.{' '}
              <strong>{dim.symbolicMean}%</strong> ({isEn ? 'diff' : 'diferença'} {dim.delta} pts)
            </div>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '4px', fontSize: '12.5px' }}>
              {dim.axes.map((ax) => (
                <li key={ax.axisId} style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                  <span>{ax.axisLabel}</span>
                  <span>
                    {formatAxisPole(ax.operationalLeftPercent, ax.leftPole, ax.rightPole, isEn)}{' '}
                    <span style={{ opacity: 0.68 }}>
                      ({isEn ? 'symb.' : 'simb.'} {formatAxisPole(ax.symbolicLeftPercent, ax.leftPole, ax.rightPole, isEn)})
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>

      <p style={{ marginTop: '18px', marginBottom: 0, fontSize: '12.5px', color: 'var(--texto-suave)' }}>
        <strong>{sourceLabel}:</strong> {comparison.scientificReference.note}{' '}
        <a
          href={comparison.scientificReference.url}
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: 'inherit', textDecoration: 'underline' }}
        >
          {comparison.scientificReference.citation}
        </a>
      </p>
    </section>
  );
}
