import { t } from '../i18n';
import { pickLocale } from '../i18n/pickLocale';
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

const TRADEOFF_COPY = {
  pt: {
    badge: (i: number, n: number) => `Dilema ${i} de ${n}`,
    sub: 'Toda decisão na vida real tem um ganho e um preço. Escolha a opção que você aceita melhor.',
    gain: 'Ganho direto',
    cost: 'Custo real'
  },
  en: {
    badge: (i: number, n: number) => `Trade-off ${i} of ${n}`,
    sub: 'Every real policy choice carries a trade-off. Select the balance whose direct gain and cost you accept best.',
    gain: 'Direct gain',
    cost: 'Real cost'
  },
  es: {
    badge: (i: number, n: number) => `Dilema ${i} de ${n}`,
    sub: 'Toda decisión real conlleva un beneficio y un costo. Elige la opción cuyo equilibrio aceptes mejor.',
    gain: 'Ganancia directa',
    cost: 'Costo real'
  },
  de: {
    badge: (i: number, n: number) => `Zielkonflikt ${i} von ${n}`,
    sub: 'Jede reale politische Wahl hat Nutzen und Kosten. Wähle die Balance, die du am ehesten akzeptierst.',
    gain: 'Direkter Nutzen',
    cost: 'Reale Kosten'
  },
  it: {
    badge: (i: number, n: number) => `Dilemma ${i} di ${n}`,
    sub: 'Ogni scelta reale comporta un vantaggio e un prezzo. Scegli l’opzione il cui equilibrio accetti meglio.',
    gain: 'Vantaggio diretto',
    cost: 'Costo reale'
  },
  ru: {
    badge: (i: number, n: number) => `Дилемма ${i} из ${n}`,
    sub: 'Любой реальный выбор имеет и выгоду, и цену. Выберите вариант, баланс которого вам ближе.',
    gain: 'Прямая выгода',
    cost: 'Реальная цена'
  },
  fr: {
    badge: (i: number, n: number) => `Arbitrage ${i} sur ${n}`,
    sub: 'Tout choix public réel a un gain et un prix. Choisissez l’équilibre que vous acceptez le mieux.',
    gain: 'Gain direct',
    cost: 'Coût réel'
  }
} as const;

export function TradeOffStep({
  dilemma,
  index,
  total,
  selected,
  disabled = false,
  onSelect,
  onBack
}: TradeOffStepProps) {
  const c = pickLocale(TRADEOFF_COPY);

  return (
    <>
      <div className="question-stage" data-direction="forward">
        <article className="question-card e-tradeoff-card" aria-labelledby="tradeoff-title">
          <header className="question-card-header">
            <p className="e-tradeoff-kicker">
              <span className="e-tradeoff-badge">{c.badge(index + 1, total)}</span>
              <span>{dilemma.category}</span>
            </p>
            <h2 id="tradeoff-title">{dilemma.prompt}</h2>
            <p className="e-tradeoff-sub">{c.sub}</p>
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
                      <span>{c.gain}</span>
                      <p>{opt.benefit}</p>
                    </div>
                    <div className="e-tradeoff-cost">
                      <span>{c.cost}</span>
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
