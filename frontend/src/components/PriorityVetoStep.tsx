import { LANG, t } from '../i18n';
import type { Axis } from '../types/quiz';
import { AxisIcon } from './AxisIcon';

interface PriorityVetoStepProps {
  axes: Axis[];
  priorities: string[];
  vetos: string[];
  disabled?: boolean;
  onTogglePriority: (axisId: string) => void;
  onToggleVeto: (axisId: string) => void;
  onContinue: () => void;
  onSkip: () => void;
  onBack: () => void;
}

export const MAX_PRIORITIES = 3;
export const MAX_VETOS = 2;

export function PriorityVetoStep({
  axes,
  priorities,
  vetos,
  disabled = false,
  onTogglePriority,
  onToggleVeto,
  onContinue,
  onSkip,
  onBack
}: PriorityVetoStepProps) {
  const isEn = LANG === 'en';
  const prioSet = new Set(priorities);
  const vetoSet = new Set(vetos);

  return (
    <>
      <div className="question-stage" data-direction="forward">
        <article className="question-card e-prio-card" aria-labelledby="prio-title">
          <header className="question-card-header">
            <p className="e-tradeoff-kicker">
              <span className="e-tradeoff-badge">
                {isEn ? 'Optional calibration' : 'Escolha opcional'}
              </span>
              <span>{isEn ? 'Salience & Veto Gates' : 'Prioridades e Limites'}</span>
            </p>
            <h2 id="prio-title">
              {isEn
                ? 'Which topics matter most to your vote—or are non-negotiable?'
                : 'Quais temas importam mais para você ou não têm acordo?'}
            </h2>
            <p className="e-tradeoff-sub">
              {isEn
                ? 'By default all 13 axes count proportionally. Mark up to 3 top priorities (×1.75 weight) or up to 2 deal-breakers (strong penalty for opposite candidates). Or skip cleanly.'
                : 'Sem marcar nada, todos os 13 temas têm o mesmo peso. Marque até 3 prioridades (valem quase o dobro) ou até 2 limites que você não aceita negociar. Se quiser, pule esta etapa.'}
            </p>
            <div className="e-prio-counters" aria-live="polite">
              <span className="e-prio-count is-prio">
                {isEn
                  ? `Priorities: ${priorities.length}/${MAX_PRIORITIES}`
                  : `Prioridades: ${priorities.length}/${MAX_PRIORITIES}`}
              </span>
              <span className="e-prio-count is-veto">
                {isEn
                  ? `Non-negotiables: ${vetos.length}/${MAX_VETOS}`
                  : `Inegociáveis: ${vetos.length}/${MAX_VETOS}`}
              </span>
            </div>
          </header>

          <div className="e-prio-grid">
            {axes.map((ax) => {
              const isPrio = prioSet.has(ax.id);
              const isVeto = vetoSet.has(ax.id);
              const prioLimitHit = !isPrio && priorities.length >= MAX_PRIORITIES;
              const vetoLimitHit = !isVeto && vetos.length >= MAX_VETOS;

              return (
                <div
                  key={ax.id}
                  className={`e-prio-row${isPrio ? ' has-prio' : ''}${isVeto ? ' has-veto' : ''}`}
                >
                  <div className="e-prio-axis">
                    <span className="e-prio-ico" style={{ color: ax.leftColor }}>
                      <AxisIcon id={ax.id} />
                    </span>
                    <div>
                      <strong>{ax.label}</strong>
                      <small>{ax.leftPole} ↔ {ax.rightPole}</small>
                    </div>
                  </div>
                  <div className="e-prio-btns">
                    <button
                      type="button"
                      className={isPrio ? 'e-prio-btn is-prio active' : 'e-prio-btn is-prio'}
                      aria-pressed={isPrio}
                      disabled={disabled || prioLimitHit}
                      onClick={() => onTogglePriority(ax.id)}
                    >
                      {isEn ? 'Priority' : 'Prioridade'}
                    </button>
                    <button
                      type="button"
                      className={isVeto ? 'e-prio-btn is-veto active' : 'e-prio-btn is-veto'}
                      aria-pressed={isVeto}
                      disabled={disabled || vetoLimitHit}
                      onClick={() => onToggleVeto(ax.id)}
                    >
                      {isEn ? 'Deal-breaker' : 'Inegociável'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </article>
      </div>

      <nav className="quiz-actions e-prio-actions" aria-label={t.quizNavAria}>
        <button className="secondary-button" type="button" onClick={onBack} disabled={disabled}>
          <svg className="btn-arrow" viewBox="0 0 24 24" aria-hidden="true" style={{ transform: 'rotate(180deg)' }}>
            <path d="M5 12h14" />
            <path d="m13 6 6 6-6 6" />
          </svg>
          {t.back}
        </button>
        <button className="secondary-button" type="button" onClick={onSkip} disabled={disabled}>
          {isEn ? 'Skip step' : 'Pular etapa'}
        </button>
        <button className="primary-button" type="button" onClick={onContinue} disabled={disabled}>
          {isEn ? 'Continue' : 'Continuar'}
          <svg className="btn-arrow" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 12h14" />
            <path d="m13 6 6 6-6 6" />
          </svg>
        </button>
      </nav>
    </>
  );
}
