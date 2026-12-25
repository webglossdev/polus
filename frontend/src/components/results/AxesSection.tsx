import type { CSSProperties } from 'react';
import { LANG, t } from '../../i18n';
import { pickLocale } from '../../i18n/pickLocale';
import type { Axis, AxisResult } from '../../types/quiz';
import { AXIS_PILLARS, AXIS_SHORT_CODE, getPillarText } from '../../utils/axisPillars';
import type { Religion } from '../../utils/religion';
import { PoleIcon } from '../AxisIcon';
import { pct } from '../editorial/primitives';

// Ordem de exibição em duas colunas (leitura por linhas): esquerda | direita (13 eixos v2).
export const DISPLAY_ORDER = [
  'estrutura', 'economia',
  'representacao', 'controle',
  'poder', 'comercio',
  'imigracao', 'religiao',
  'geopolitica', 'moral',
  'soberania', 'ecologia',
  'tecnociencia'
];

// Posicao na grade de duas colunas (desktop); no mobile vale a ordem original.
export function displayRank(axisId: string) {
  const index = DISPLAY_ORDER.indexOf(axisId);
  return index === -1 ? DISPLAY_ORDER.length : index;
}

const OBSERVATORY_EMERALD = '#2DD4BF';
const OBSERVATORY_AMBER = '#F59E0B';
const OBSERVATORY_SLATE = '#94A3B8';

interface AxesSectionProps {
  axes: Axis[];
  results: Map<string, AxisResult>;
  religion?: Religion | null;
  /** Quando a pessoa tem as respostas guardadas neste navegador, abre a edição delas. */
  onEditAnswers?: () => void;
}

export function AxesSection({ axes, results, religion, onEditAnswers }: AxesSectionProps) {
  const ui = pickLocale({
    pt: { eyebrow: 'Matriz Ortogonal · 4 Macro-Pilares', leftPole: 'Polo Esquerdo', balanced: 'Centro', rightPole: 'Polo Direito' },
    en: { eyebrow: 'Orthogonal Matrix · 4 Macro-Pillars', leftPole: 'Left Pole', balanced: 'Balanced', rightPole: 'Right Pole' },
    es: { eyebrow: 'Matriz Ortogonal · 4 Macro-Pilares', leftPole: 'Polo Izquierdo', balanced: 'Centro', rightPole: 'Polo Derecho' },
    de: { eyebrow: 'Orthogonale Matrix · 4 Makro-Säulen', leftPole: 'Linker Pol', balanced: 'Ausgewogen', rightPole: 'Rechter Pol' },
    it: { eyebrow: 'Matrice Ortogonale · 4 Macro-Pilastri', leftPole: 'Polo Sinistro', balanced: 'Centro', rightPole: 'Polo Destro' },
    ru: { eyebrow: 'Ортогональная матрица · 4 макроопоры', leftPole: 'Левый полюс', balanced: 'Центр', rightPole: 'Правый полюс' },
    fr: { eyebrow: 'Matrice Orthogonale · 4 Macro-Piliers', leftPole: 'Pôle Gauche', balanced: 'Centre', rightPole: 'Pôle Droit' }
  });
  const axisMap = new Map(axes.map((ax) => [ax.id, ax]));
  const assignedIds = new Set<string>();

  const pillarGroups = AXIS_PILLARS.map((pillar) => {
    const items = pillar.axisIds
      .map((id) => {
        const axis = axisMap.get(id);
        const result = results.get(id);
        if (!axis || !result) return null;
        assignedIds.add(id);
        return { axis, result };
      })
      .filter((entry): entry is { axis: Axis; result: AxisResult } => entry !== null);

    return { pillar, items };
  });

  // Fallback defensivo caso exista algum eixo fora dos 4 pilares canônicos.
  const remaining = axes
    .filter((axis) => !assignedIds.has(axis.id) && results.has(axis.id))
    .map((axis) => ({ axis, result: results.get(axis.id)! }));

  if (remaining.length > 0 && pillarGroups.length > 0) {
    pillarGroups[pillarGroups.length - 1].items.push(...remaining);
  }

  return (
    <section className="e-panel" id="eixos-resultado" data-reveal>
      <div className="e-axes-sec-head">
        <div>
          <p className="e-eyebrow">{ui.eyebrow}</p>
          <h2 className="e-sec-title">{t.axesSectionTitle}</h2>
        </div>
        <div className="e-axes-legend" aria-hidden="true">
          <span className="is-left-key"><i />{ui.leftPole}</span>
          <span className="is-mid-key"><i />{ui.balanced}</span>
          <span className="is-right-key"><i />{ui.rightPole}</span>
        </div>
      </div>

      <div className="e-pillars-grid">
        {pillarGroups.map(({ pillar, items }) => {
          if (items.length === 0) return null;
          const pillarText = getPillarText(pillar, LANG);
          return (
            <div key={pillar.id} className="e-pillar-card">
              <header className="e-pillar-head">
                <div className="e-pillar-title-row">
                  <span className="e-pillar-roman">{pillar.roman}</span>
                  <h3>{pillarText.label}</h3>
                  <span className="e-pillar-count">{items.length}</span>
                </div>
                <p className="e-pillar-desc">{pillarText.desc}</p>
              </header>
              <ul className="e-axes-list e-axes-list--pillar">
                {items.map(({ axis, result }) => (
                  <AxisRow key={axis.id} axis={axis} result={result} religion={religion} />
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      {onEditAnswers && (
        <div className="e-axes-edit">
          <a className="e-axes-edit-btn" href="#suas-respostas">
            {t.viewAllAnswersButton}
          </a>
          <button className="e-axes-edit-btn" type="button" onClick={onEditAnswers}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="m5 16l-1 4l4-1L19.586 7.414a2 2 0 0 0 0-2.828l-.172-.172a2 2 0 0 0-2.828 0zM15 6l3 3m-5 11h8"
              />
            </svg>
            {t.editAnswersButton}
          </button>
        </div>
      )}
    </section>
  );
}

// Mesma regra do backend (distância < 7.5 do centro) — independe do idioma do rótulo.
export function axisLeaning(_axis: Axis, result: AxisResult) {
  const balanced = Math.abs(result.rightPercent - 50) < 7.5;
  const rightWins = !balanced && result.dominantPole === result.rightPole;
  const leftWins = !balanced && !rightWins;
  const accent = balanced ? OBSERVATORY_SLATE : OBSERVATORY_EMERALD;
  return { balanced, rightWins, leftWins, accent };
}

export function AxisRow({
  axis,
  result,
  religion
}: {
  axis: Axis;
  result: AxisResult;
  religion?: Religion | null;
}) {
  const { balanced, rightWins, leftWins, accent } = axisLeaning(axis, result);
  const winnerPct = pct(rightWins ? result.rightPercent : result.leftPercent);
  const dotAt = Math.max(0, Math.min(100, result.rightPercent));
  const rowUi = pickLocale({
    pt: {
      syncretic: 'Sincrético',
      lowSalience: 'Baixa saliência',
      highUncertainty: 'Alta incerteza',
      consistentModerate: 'Moderado estável',
      priority: 'Prioridade ×1,75',
      veto: 'Inegociável',
      ciTitle: (lo: number, hi: number) => `IC 95%: ${lo}%–${hi}%`
    },
    en: {
      syncretic: 'Syncretic',
      lowSalience: 'Low salience',
      highUncertainty: 'Wide CI',
      consistentModerate: 'Balanced',
      priority: 'Priority ×1.75',
      veto: 'Deal-breaker',
      ciTitle: (lo: number, hi: number) => `95% Credible Interval: ${lo}%–${hi}%`
    },
    es: {
      syncretic: 'Sincrético',
      lowSalience: 'Baja saliencia',
      highUncertainty: 'Alta incertidumbre',
      consistentModerate: 'Moderado estable',
      priority: 'Prioridad ×1,75',
      veto: 'Innegociable',
      ciTitle: (lo: number, hi: number) => `IC 95%: ${lo}%–${hi}%`
    },
    de: {
      syncretic: 'Synkretistisch',
      lowSalience: 'Geringe Salienz',
      highUncertainty: 'Breites KI',
      consistentModerate: 'Stabil moderat',
      priority: 'Priorität ×1,75',
      veto: 'Ausschlusskriterium',
      ciTitle: (lo: number, hi: number) => `95%-Kredibilitätsintervall: ${lo}%–${hi}%`
    },
    it: {
      syncretic: 'Sincretico',
      lowSalience: 'Bassa salienza',
      highUncertainty: 'Alta incertezza',
      consistentModerate: 'Moderato stabile',
      priority: 'Priorità ×1,75',
      veto: 'Irrinunciabile',
      ciTitle: (lo: number, hi: number) => `IC 95%: ${lo}%–${hi}%`
    },
    ru: {
      syncretic: 'Синкретичный',
      lowSalience: 'Низкая значимость',
      highUncertainty: 'Широкий ДИ',
      consistentModerate: 'Умеренный стабильный',
      priority: 'Приоритет ×1,75',
      veto: 'Принципиально (вето)',
      ciTitle: (lo: number, hi: number) => `95% ДИ: ${lo}%–${hi}%`
    },
    fr: {
      syncretic: 'Syncrétique',
      lowSalience: 'Faible saillance',
      highUncertainty: 'IC large',
      consistentModerate: 'Modéré stable',
      priority: 'Priorité ×1,75',
      veto: 'Rédhibitoire',
      ciTitle: (lo: number, hi: number) => `IC à 95 % : ${lo}%–${hi}%`
    }
  });
  const shortCode = AXIS_SHORT_CODE[axis.id];

  // Converte IC 95% de leftPercent (0..100, esquerda = 100) para a coordenada da trilha (rightPercent: esquerda=0, direita=100)
  const hasCi = typeof result.ciLow === 'number' && typeof result.ciHigh === 'number' && (result.stdError ?? 0) > 1.2;
  const ciTrackLeft = hasCi ? Math.max(0, Math.min(100, 100 - (result.ciHigh as number))) : dotAt;
  const ciTrackRight = hasCi ? Math.max(0, Math.min(100, 100 - (result.ciLow as number))) : dotAt;
  const ciTrackWidth = Math.max(0, ciTrackRight - ciTrackLeft);

  const stateBadge =
    result.consistencyState === 'syncretic'
      ? rowUi.syncretic
      : result.consistencyState === 'low_salience'
        ? rowUi.lowSalience
        : result.consistencyState === 'high_uncertainty'
          ? rowUi.highUncertainty
          : result.consistencyState === 'consistent_moderate'
            ? rowUi.consistentModerate
            : null;

  const polarityClass = balanced ? 'is-balanced' : rightWins ? 'is-right' : 'is-left';
  const fillDirClass = dotAt < 50 ? 'is-left-fill' : 'is-right-fill';
  const style = {
    '--ac': accent,
    '--al': OBSERVATORY_AMBER,
    '--ar': OBSERVATORY_EMERALD,
    '--rank': displayRank(axis.id)
  } as CSSProperties;

  return (
    <li className={`e-axis-row ${polarityClass}`} style={style}>
      <div className="e-axis-row-head">
        <h3>
          {shortCode && <span className="e-axis-code">{shortCode}</span>}
          <span>{result.label}</span>
          {stateBadge && <span className={`e-axis-inline-badge is-state-${result.consistencyState}`}>{stateBadge}</span>}
        </h3>
        <span className="e-axis-value">
          {balanced ? result.intensity : `${winnerPct}% ${result.dominantPole}`}
          {hasCi && result.stdError ? ` (±${Math.round(result.stdError * 1.96)})` : ''}
        </span>
      </div>
      {(result.isPriority || result.isVeto) && (
        <div className="e-axis-badges">
          {result.isPriority && (
            <span className="e-axis-badge is-prio">
              ★ {rowUi.priority}
            </span>
          )}
          {result.isVeto && (
            <span className="e-axis-badge is-veto">
              ⊘ {rowUi.veto}
            </span>
          )}
        </div>
      )}
      <div
        className="e-atrack"
        role="img"
        aria-label={`${result.label}: ${result.leftPole} ${pct(result.leftPercent)}%, ${result.rightPole} ${pct(result.rightPercent)}%${hasCi ? ` (95% CI ${Math.round(result.ciLow as number)}-${Math.round(result.ciHigh as number)}%)` : ''}`}
      >
        {hasCi && ciTrackWidth > 1 && (
          <span
            className="e-axis-ci-band"
            style={{ left: `${ciTrackLeft}%`, width: `${ciTrackWidth}%` }}
            title={rowUi.ciTitle(Math.round(result.ciLow as number), Math.round(result.ciHigh as number))}
          />
        )}
        <i className={`e-afill ${fillDirClass}`} style={{ left: `${Math.min(dotAt, 50)}%`, width: `${Math.abs(dotAt - 50)}%` }} />
        <span className="e-amid" />
        <span className="e-adot" style={{ left: `${dotAt}%` }} />
      </div>
      <div className="e-axis-poles">
        <div className={leftWins ? 'e-pole e-left e-win' : 'e-pole e-left'}>
          <PoleIcon axisId={axis.id} side="left" className="e-ico" />
          <b>{result.leftPole}</b>
        </div>
        <div className={rightWins ? 'e-pole e-right e-win' : 'e-pole e-right'}>
          <b>{result.rightPole}</b>
          <PoleIcon axisId={axis.id} side="right" className="e-ico" religion={religion} />
        </div>
      </div>
    </li>
  );
}
