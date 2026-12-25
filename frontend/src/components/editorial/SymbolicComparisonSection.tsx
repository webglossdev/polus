import { LANG } from '../../i18n';
import { pickLocale } from '../../i18n/pickLocale';
import type { SymbolicOperationalComparison } from '../../types/quiz';
import { formatAxisPole } from '../results/PartiesSection';

interface SymbolicComparisonSectionProps {
  comparison?: SymbolicOperationalComparison | null;
}

export function SymbolicComparisonSection({ comparison }: SymbolicComparisonSectionProps) {
  if (!comparison || comparison.dimensions.length === 0) return null;

  const copy = pickLocale({
    pt: {
      eyebrow: 'Espelho Psicométrico · Peso Zero nos Eixos',
      title: 'Autopercepção Simbólica vs. Posição Prática',
      badge: `${comparison.alignmentScore}% de coerência`,
      alignedLabel: 'Alinhado',
      gapLabel: 'Diverge das respostas concretas',
      symbolicLabel: 'Rótulo amplo escolhido',
      operationalLabel: 'Média real das respostas',
      sourceLabel: 'Base científica',
      diffWord: 'diferença',
      symbWord: 'simb.'
    },
    en: {
      eyebrow: 'Psychometric Mirror · Zero Axis Weight',
      title: 'Symbolic Self-Label vs. Operational Reality',
      badge: `${comparison.alignmentScore}% coherence`,
      alignedLabel: 'Aligned',
      gapLabel: 'Diverges from concrete answers',
      symbolicLabel: 'Broad label chosen',
      operationalLabel: 'Measured policy average',
      sourceLabel: 'Scientific basis',
      diffWord: 'diff',
      symbWord: 'symb.'
    },
    es: {
      eyebrow: 'Espejo Psicométrico · Peso Cero en los Ejes',
      title: 'Autopercepción Simbólica vs. Realidad Práctica',
      badge: `${comparison.alignmentScore}% de coherencia`,
      alignedLabel: 'Alineado',
      gapLabel: 'Diverge de las respuestas concretas',
      symbolicLabel: 'Etiqueta amplia elegida',
      operationalLabel: 'Promedio real de respuestas',
      sourceLabel: 'Base científica',
      diffWord: 'dif.',
      symbWord: 'simb.'
    },
    de: {
      eyebrow: 'Psychometrischer Spiegel · Null Achsengewicht',
      title: 'Symbolische Selbstzuschreibung vs. Praktische Realität',
      badge: `${comparison.alignmentScore}% Kohärenz`,
      alignedLabel: 'Stimmig',
      gapLabel: 'Weicht von konkreten Antworten ab',
      symbolicLabel: 'Gewähltes Gesamtlable',
      operationalLabel: 'Gemessener Positionsdurchschnitt',
      sourceLabel: 'Wissenschaftliche Basis',
      diffWord: 'Diff.',
      symbWord: 'symb.'
    },
    it: {
      eyebrow: 'Specchio Psicometrico · Peso Zero sugli Assi',
      title: 'Autopercezione Simbolica vs. Realtà Operativa',
      badge: `${comparison.alignmentScore}% di coerenza`,
      alignedLabel: 'Allineato',
      gapLabel: 'Diverge dalle risposte concrete',
      symbolicLabel: 'Etichetta ampia scelta',
      operationalLabel: 'Media reale delle risposte',
      sourceLabel: 'Base scientifica',
      diffWord: 'diff.',
      symbWord: 'simb.'
    },
    ru: {
      eyebrow: 'Психометрическое зеркало · Нулевой вес по осям',
      title: 'Символический ярлык vs. практическая позиция',
      badge: `Согласованность ${comparison.alignmentScore}%`,
      alignedLabel: 'Согласовано',
      gapLabel: 'Расходится с конкретными ответами',
      symbolicLabel: 'Выбранный общий ярлык',
      operationalLabel: 'Измеренное среднее ответов',
      sourceLabel: 'Научная база',
      diffWord: 'разн.',
      symbWord: 'симв.'
    },
    fr: {
      eyebrow: 'Miroir Psychométrique · Poids Zéro sur les Axes',
      title: 'Autoperception Symbolique vs. Réalité Pratique',
      badge: `${comparison.alignmentScore}% de cohérence`,
      alignedLabel: 'Aligné',
      gapLabel: 'Diverge des réponses concrètes',
      symbolicLabel: 'Étiquette large choisie',
      operationalLabel: 'Moyenne mesurée des réponses',
      sourceLabel: 'Base scientifique',
      diffWord: 'écart',
      symbWord: 'symb.'
    }
  });
  const { eyebrow, title, badge, alignedLabel, gapLabel, symbolicLabel, operationalLabel, sourceLabel, diffWord, symbWord } = copy;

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
              <strong>{dim.symbolicMean}%</strong> ({diffWord} {dim.delta} pts)
            </div>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '4px', fontSize: '12.5px' }}>
              {dim.axes.map((ax) => (
                <li key={ax.axisId} style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                  <span>{ax.axisLabel}</span>
                  <span>
                    {formatAxisPole(ax.operationalLeftPercent, ax.leftPole, ax.rightPole, LANG)}{' '}
                    <span style={{ opacity: 0.68 }}>
                      ({symbWord} {formatAxisPole(ax.symbolicLeftPercent, ax.leftPole, ax.rightPole, LANG)})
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
