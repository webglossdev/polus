import { LANG, t } from '../i18n';
import type { TradeOffDilemma } from '../types/quiz';

interface TradeOffStepProps {
  dilemma: TradeOffDilemma;
  index: number;
  total: number;
  selected?: 'A' | 'B' | 'C';
  disabled?: boolean;
  onSelect: (optionId: 'A' | 'B' | 'C') => void;
  onBack: () => void;
}

export function TradeOffStep({
  dilemma,
  index,
  total,
  selected,
  disabled = false,
  onSelect,
  onBack
}: TradeOffStepProps) {
  const isEn = LANG === 'en';

  return (
    <>
      <div className="question-stage" data-direction="forward">
        <article className="question-card e-tradeoff-card" aria-labelledby="tradeoff-title">
          <header className="question-card-header">
            <p className="e-tradeoff-kicker">
              <span className="e-tradeoff-badge">
                {isEn ? `Trade-off ${index + 1} of ${total}` : `Dilema ${index + 1} de ${total}`}
              </span>
              <span>{dilemma.category}</span>
            </p>
            <h2 id="tradeoff-title">{dilemma.prompt}</h2>
            <p className="e-tradeoff-sub">
              {isEn
                ? 'Every real policy choice carries a trade-off. Select the balance whose direct gain and cost you accept best.'
                : 'Toda decisão na vida real tem um ganho e um preço. Escolha a opção que você aceita melhor.'}
            </p>
          </header>

          <div className="e-tradeoff-grid" role="radiogroup" aria-label={dilemma.category}>
            {dilemma.options.map((opt, idx) => {
              const isSelected = selected === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={disabled}
                  data-option={opt.id}
                  className={isSelected ? 'e-tradeoff-opt is-selected' : 'e-tradeoff-opt'}
                  onClick={() => onSelect(opt.id)}
                >
                  <div className="e-tradeoff-opt-head">
                    <span className="e-tradeoff-opt-letter">{opt.id}</span>
                    <strong>{opt.title}</strong>
                    <kbd className="answer-key" aria-hidden="true">{idx + 1}</kbd>
                  </div>
                  <div className="e-tradeoff-split">
                    <div className="e-tradeoff-gain">
                      <span>{isEn ? 'Direct gain' : 'Ganho direto'}</span>
                      <p>{opt.benefit}</p>
                    </div>
                    <div className="e-tradeoff-cost">
                      <span>{isEn ? 'Real cost' : 'Custo real'}</span>
                      <p>{opt.cost}</p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </article>
      </div>

      <nav className="quiz-actions" aria-label={t.quizNavAria}>
        <button className="secondary-button" type="button" onClick={onBack} disabled={disabled}>
          <svg className="btn-arrow" viewBox="0 0 24 24" aria-hidden="true" style={{ transform: 'rotate(180deg)' }}>
            <path d="M5 12h14" />
            <path d="m13 6 6 6-6 6" />
          </svg>
          {t.back}
        </button>
      </nav>
    </>
  );
}
