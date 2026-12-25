import { t } from '../i18n';
import { pickLocale } from '../i18n/pickLocale';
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

const PRIO_COPY = {
  pt: {
    badge: 'Escolha opcional',
    section: 'Prioridades e Limites',
    title: 'Quais temas importam mais para você ou não têm acordo?',
    sub: 'Sem marcar nada, todos os 13 temas têm o mesmo peso. Marque até 3 prioridades (valem quase o dobro) ou até 2 limites que você não aceita negociar. Se quiser, pule esta etapa.',
    prioCount: (n: number) => `Prioridades: ${n}/${MAX_PRIORITIES}`,
    vetoCount: (n: number) => `Inegociáveis: ${n}/${MAX_VETOS}`,
    prioBtn: 'Prioridade',
    vetoBtn: 'Inegociável',
    skip: 'Pular etapa',
    cont: 'Continuar'
  },
  en: {
    badge: 'Optional calibration',
    section: 'Salience & Veto Gates',
    title: 'Which topics matter most to your vote—or are non-negotiable?',
    sub: 'By default all 13 axes count proportionally. Mark up to 3 top priorities (×1.75 weight) or up to 2 deal-breakers (strong penalty for opposite candidates). Or skip cleanly.',
    prioCount: (n: number) => `Priorities: ${n}/${MAX_PRIORITIES}`,
    vetoCount: (n: number) => `Non-negotiables: ${n}/${MAX_VETOS}`,
    prioBtn: 'Priority',
    vetoBtn: 'Deal-breaker',
    skip: 'Skip step',
    cont: 'Continue'
  },
  es: {
    badge: 'Calibración opcional',
    section: 'Prioridades y Vetos',
    title: '¿Qué temas pesan más en tu decisión — o no son negociables?',
    sub: 'Por defecto todos los 13 ejes cuentan de forma proporcional. Marca hasta 3 prioridades (peso ×1,75) o hasta 2 límites innegociables. O salta este paso.',
    prioCount: (n: number) => `Prioridades: ${n}/${MAX_PRIORITIES}`,
    vetoCount: (n: number) => `Innegociables: ${n}/${MAX_VETOS}`,
    prioBtn: 'Prioridad',
    vetoBtn: 'Innegociable',
    skip: 'Saltar paso',
    cont: 'Continuar'
  },
  de: {
    badge: 'Optionale Kalibrierung',
    section: 'Prioritäten & Vetos',
    title: 'Welche Themen sind für dich entscheidend — oder nicht verhandelbar?',
    sub: 'Standardmäßig zählen alle 13 Achsen gleichgewichtig. Markiere bis zu 3 Prioritäten (×1,75 Gewicht) oder bis zu 2 Ausschlusskriterien (Veto). Oder überspringe diesen Schritt.',
    prioCount: (n: number) => `Prioritäten: ${n}/${MAX_PRIORITIES}`,
    vetoCount: (n: number) => `Unverhandelbar: ${n}/${MAX_VETOS}`,
    prioBtn: 'Priorität',
    vetoBtn: 'Ausschluss',
    skip: 'Überspringen',
    cont: 'Weiter'
  },
  it: {
    badge: 'Calibrazione opzionale',
    section: 'Priorità e Veti',
    title: 'Quali temi contano di più per te — o non sono negoziabili?',
    sub: 'Di base tutti i 13 assi pesano in modo proporzionale. Segna fino a 3 priorità (peso ×1,75) o fino a 2 punti non negoziabili. Oppure salta.',
    prioCount: (n: number) => `Priorità: ${n}/${MAX_PRIORITIES}`,
    vetoCount: (n: number) => `Non negoziabili: ${n}/${MAX_VETOS}`,
    prioBtn: 'Priorità',
    vetoBtn: 'Non negoziabile',
    skip: 'Salta passaggio',
    cont: 'Continua'
  },
  ru: {
    badge: 'Необязательная настройка',
    section: 'Приоритеты и вето',
    title: 'Какие темы для вас важнее всего или не подлежат компромиссу?',
    sub: 'По умолчанию все 13 осей учитываются пропорционально. Отметьте до 3 приоритетов (вес ×1,75) или до 2 принципиальных вето. Или пропустите шаг.',
    prioCount: (n: number) => `Приоритеты: ${n}/${MAX_PRIORITIES}`,
    vetoCount: (n: number) => `Неприемлемо: ${n}/${MAX_VETOS}`,
    prioBtn: 'Приоритет',
    vetoBtn: 'Вето',
    skip: 'Пропустить',
    cont: 'Продолжить'
  },
  fr: {
    badge: 'Calibration optionnelle',
    section: 'Priorités & Vetos',
    title: 'Quels thèmes comptent le plus pour vous — ou sont non négociables ?',
    sub: 'Par défaut, les 13 axes comptent de manière proportionnelle. Cochez jusqu’à 3 priorités (poids ×1,75) ou 2 lignes rouges non négociables. Ou passez cette étape.',
    prioCount: (n: number) => `Priorités : ${n}/${MAX_PRIORITIES}`,
    vetoCount: (n: number) => `Lignes rouges : ${n}/${MAX_VETOS}`,
    prioBtn: 'Priorité',
    vetoBtn: 'Ligne rouge',
    skip: 'Passer',
    cont: 'Continuer'
  }
} as const;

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
  const c = pickLocale(PRIO_COPY);
  const prioSet = new Set(priorities);
  const vetoSet = new Set(vetos);

  return (
    <>
      <div className="question-stage" data-direction="forward">
        <article className="question-card e-prio-card" aria-labelledby="prio-title">
          <header className="question-card-header">
            <p className="e-tradeoff-kicker">
              <span className="e-tradeoff-badge">{c.badge}</span>
              <span>{c.section}</span>
            </p>
            <h2 id="prio-title">{c.title}</h2>
            <p className="e-tradeoff-sub">{c.sub}</p>
            <div className="e-prio-counters" aria-live="polite">
              <span className="e-prio-count is-prio">{c.prioCount(priorities.length)}</span>
              <span className="e-prio-count is-veto">{c.vetoCount(vetos.length)}</span>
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
                      {c.prioBtn}
                    </button>
                    <button
                      type="button"
                      className={isVeto ? 'e-prio-btn is-veto active' : 'e-prio-btn is-veto'}
                      aria-pressed={isVeto}
                      disabled={disabled || vetoLimitHit}
                      onClick={() => onToggleVeto(ax.id)}
                    >
                      {c.vetoBtn}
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
          {c.skip}
        </button>
        <button className="primary-button" type="button" onClick={onContinue} disabled={disabled}>
          {c.cont}
          <svg className="btn-arrow" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 12h14" />
            <path d="m13 6 6 6-6 6" />
          </svg>
        </button>
      </nav>
    </>
  );
}
