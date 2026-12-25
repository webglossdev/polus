import { useEffect, useState, type CSSProperties } from 'react';
import { LANG, t } from '../i18n';
import { pickLocale } from '../i18n/pickLocale';
import type { AnswerOption, AnswerValue, Axis, Question, QuestionHelp } from '../types/quiz';
import {
  getUserCountryLabel,
  loadUserCountry,
  resolveHelpContextForCountry,
  saveUserCountry,
  USER_COUNTRIES,
  type UserCountryId
} from '../utils/userCountry';
import { PoleIcon } from './AxisIcon';
import { GlossaryText } from './GlossaryText';
import { InfoSheet } from './results/InfoSheet';

const answerClassById: Record<AnswerValue, string> = {
  STRONGLY_AGREE: 'answer-button answer-strong-agree',
  AGREE: 'answer-button answer-agree',
  NEUTRAL: 'answer-button answer-neutral',
  DISAGREE: 'answer-button answer-disagree',
  STRONGLY_DISAGREE: 'answer-button answer-strong-disagree',
  NO_OPINION: 'answer-button answer-no-opinion'
};

interface QuestionCardProps {
  question: Question;
  axisLabel?: string;
  /** Eixo da pergunta: icone e cor do polo de concordancia no selo. */
  axis?: Axis;
  /** Numero da pergunta exibido no canto superior direito. */
  number?: number;
  options: AnswerOption[];
  selected?: AnswerValue;
  disabled?: boolean;
  onSelect: (answer: AnswerValue) => void;
  /** id do título; precisa ser único quando várias perguntas aparecem juntas (edição das respostas). */
  titleId?: string;
  userCountry?: UserCountryId;
  onUserCountryChange?: (countryId: UserCountryId) => void;
}

export function QuestionCard({
  question,
  axisLabel,
  axis,
  number: _number,
  options,
  selected,
  disabled = false,
  onSelect,
  titleId = 'question-title',
  userCountry,
  onUserCountryChange
}: QuestionCardProps) {
  const [isAxisInfoOpen, setIsAxisInfoOpen] = useState(false);
  const [localCountry, setLocalCountry] = useState<UserCountryId>(() => userCountry ?? loadUserCountry(LANG));
  useEffect(() => {
    if (userCountry) {
      setLocalCountry(userCountry);
    }
  }, [userCountry]);
  const agreeColor = axis && (question.agreePole === 'LEFT' ? axis.leftColor : axis.rightColor);

  const handleModalCountryChange = (next: UserCountryId) => {
    setLocalCountry(next);
    saveUserCountry(next, true);
    onUserCountryChange?.(next);
  };

  return (
    <article className="question-card" aria-labelledby={titleId}>
      <header className="question-card-header">
        {axis ? (
          <div className="question-axis-help" style={{ '--pole': agreeColor } as CSSProperties}>
            <p className="question-axis-tag" style={{ '--pole': agreeColor } as CSSProperties}>
              <i aria-hidden="true">
                <PoleIcon axisId={axis.id} side={question.agreePole === 'LEFT' ? 'left' : 'right'} className="question-axis-tag-ico" />
              </i>
              <span>{`${axis.label} · ${question.agreePole === 'LEFT' ? axis.leftPole : axis.rightPole}`}</span>
            </p>
            <button
              className="question-help-btn"
              type="button"
              aria-label={question.help ? t.questionHelpAria : t.axisInfoAria(axis.label)}
              onClick={() => setIsAxisInfoOpen(true)}
            >
              <i aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    fillRule="evenodd"
                    d="M12 22C6.477 22 2 17.523 2 12S6.477 2 12 2s10 4.477 10 10s-4.477 10-10 10m0-2a8 8 0 1 0 0-16a8 8 0 0 0 0 16m-1-4h2v2h-2zm0-1.992s2-.008 2 0C13 13.006 16 12 16 10c0-2.21-1.773-4-3.991-4A4 4 0 0 0 8 10h2c0-1.1.9-2 2-2s2 .9 2 2c0 .9-3 2.367-3 4.008"
                  />
                </svg>
              </i>
              <span>{t.questionHelpLabel}</span>
            </button>
          </div>
        ) : (
          <p className="question-axis">{axisLabel ?? question.axisId.replace('-', ' ')}</p>
        )}
        <h2 id={titleId}><GlossaryText text={question.text} terms={question.terms} /></h2>
      </header>
      <div className="answer-grid" role="radiogroup" aria-label={t.answersAria}>
        {options.filter((o) => o.id !== 'NO_OPINION').map((option, idx) => {
          const isSelected = selected === option.id;
          return (
            <button
              key={option.id}
              className={isSelected ? `${answerClassById[option.id]} selected` : answerClassById[option.id]}
              data-answer={option.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={disabled}
              onClick={(event) => {
                // Ancora a onda de confirmacao no ponto exato do clique.
                const target = event.currentTarget;
                const rect = target.getBoundingClientRect();
                const x = event.clientX - rect.left;
                if (rect.width > 0 && Number.isFinite(x)) {
                  target.style.setProperty('--commit-x', `${(x / rect.width) * 100}%`);
                }
                target.blur();
                onSelect(option.id);
              }}
            >
              <AnswerIcon answer={option.id} />
              <AnswerTicks answer={option.id} />
              <span className="answer-label">{option.label}</span>
              <kbd className="answer-key" aria-hidden="true">{idx + 1}</kbd>
            </button>
          );
        })}
        {(() => {
          const noOp = options.find((o) => o.id === 'NO_OPINION');
          if (!noOp) return null;
          const isSelected = selected === 'NO_OPINION';
          return (
            <div className="answer-no-opinion-wrap">
              <button
                key={noOp.id}
                className={isSelected ? `${answerClassById.NO_OPINION} selected` : answerClassById.NO_OPINION}
                data-answer="NO_OPINION"
                type="button"
                role="radio"
                aria-checked={isSelected}
                disabled={disabled}
                onClick={(event) => {
                  const target = event.currentTarget;
                  const rect = target.getBoundingClientRect();
                  const x = event.clientX - rect.left;
                  if (rect.width > 0 && Number.isFinite(x)) {
                    target.style.setProperty('--commit-x', `${(x / rect.width) * 100}%`);
                  }
                  target.blur();
                  onSelect('NO_OPINION');
                }}
              >
                <AnswerIcon answer="NO_OPINION" />
                <span>{noOp.label}</span>
                <kbd className="answer-key" aria-hidden="true">6</kbd>
              </button>
              <p className="answer-no-opinion-hint">
                {pickLocale({
                  pt: 'Neutro = meio-termo real · Sem opinião = pular sem mudar sua nota neste tema.',
                  en: 'Neutral = real balance between poles · No opinion = skip without dragging this axis toward 50%.',
                  es: 'Neutral = punto medio real · Sin opinión = saltar sin arrastrar este eje hacia el 50 %.',
                  de: 'Neutral = echte Mittelposition · Keine Meinung = überspringen, ohne diese Achse zur Mitte zu ziehen.',
                  it: 'Neutrale = reale punto di equilibrio · Nessuna opinione = salta senza spostare questo asse verso il 50%.',
                  ru: 'Нейтрально = реальный баланс между полюсами · Нет мнения = пропустить без сдвига оси к 50%.',
                  fr: 'Neutre = juste milieu réel · Sans opinion = passer sans tirer cet axe vers 50 %.'
                })}
              </p>
            </div>
          );
        })()}
      </div>
      {axis && isAxisInfoOpen && (
        <InfoSheet
          titleId="quiz-axis-sheet-title"
          className="e-question-sheet"
          style={{ '--ac': '#2DD4BF' } as CSSProperties}
          onClose={() => setIsAxisInfoOpen(false)}
        >
          {question.help ? (
            <QuestionHelpContent
              help={question.help}
              countryId={localCountry}
              onCountryChange={handleModalCountryChange}
            />
          ) : (
            <>
              <p className="e-axis-sheet-label">{axis.label}</p>
              <h3 id="quiz-axis-sheet-title">
                {question.agreePole === 'LEFT' ? (
                  <><span>{axis.leftPole}</span> × {axis.rightPole}</>
                ) : (
                  <>{axis.leftPole} × <span>{axis.rightPole}</span></>
                )}
              </h3>
              <p className="e-axis-sheet-text">{t.axisExplanations[axis.id]}</p>
            </>
          )}
        </InfoSheet>
      )}
    </article>
  );
}

// Explicação pedagógica: palavras simples + analogia cotidiana + contexto do país + lados concordar/discordar e fontes.
function QuestionHelpContent({
  help,
  countryId,
  onCountryChange
}: {
  help: QuestionHelp;
  countryId: UserCountryId;
  onCountryChange: (id: UserCountryId) => void;
}) {
  const resolvedContext = resolveHelpContextForCountry(help, countryId, LANG);
  const sides = [
    { key: 'agree', label: t.questionHelpAgree, text: help.agree, example: help.agreeExample },
    { key: 'disagree', label: t.questionHelpDisagree, text: help.disagree, example: help.disagreeExample }
  ];
  return (
    <>
      <h3 id="quiz-axis-sheet-title">{t.questionHelpTitle}</h3>

      {help.plain && (
        <section className="e-qhelp-plain">
          <h4>{t.questionHelpPlain}</h4>
          <p>{help.plain}</p>
        </section>
      )}

      {(help.analogy || resolvedContext.text) && (
        <div className="e-qhelp-pedagogy">
          {help.analogy && (
            <section className="e-qhelp-box is-analogy">
              <h4>{t.questionHelpAnalogy}</h4>
              <p>{help.analogy}</p>
            </section>
          )}
          {resolvedContext.text && (
            <section className="e-qhelp-box is-country">
              <div className="e-qhelp-country-head">
                <h4>{t.questionHelpCountryContext(resolvedContext.countryLabel)}</h4>
                <select
                  className="e-qhelp-country-select"
                  aria-label={t.userCountry.selectAria}
                  value={countryId}
                  onChange={(event) => onCountryChange(event.target.value as UserCountryId)}
                >
                  {USER_COUNTRIES.map((country) => (
                    <option key={country.id} value={country.id}>
                      {getUserCountryLabel(country.id, LANG)}
                    </option>
                  ))}
                </select>
              </div>
              <p>{resolvedContext.text}</p>
            </section>
          )}
        </div>
      )}

      <div className="e-question-sides">
        {sides.map((side) => (
          <section key={side.key} className={`e-question-side is-${side.key}`}>
            <h4>
              <i aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <path d={side.key === 'agree' ? 'm6 12 4 4 8-8' : 'm7 7 10 10M17 7 7 17'} />
                </svg>
              </i>
              {side.label}
            </h4>
            <p>{side.text}</p>
            {side.example && (
              <p className="e-question-example"><strong>{t.questionHelpExample}:</strong> {side.example}</p>
            )}
          </section>
        ))}
      </div>
      {help.note && (
        <p className="e-question-note"><strong>{t.questionHelpNote}:</strong> {help.note}</p>
      )}
      {help.sources && help.sources.length > 0 && (
        <p className="e-question-note e-question-sources">
          <strong>
            {pickLocale({
              pt: 'Fontes e base empírica:',
              en: 'Empirical & institutional sources:',
              es: 'Fuentes y base empírica:',
              de: 'Quellen & empirische Basis:',
              it: 'Fonti e base empirica:',
              ru: 'Эмпирические источники:',
              fr: 'Sources et base empirique :'
            })}
          </strong>{' '}
          {help.sources.map((src, idx) => (
            <span key={src.url + idx}>
              {idx > 0 ? ' · ' : ''}
              <a
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {src.title}
              </a>
            </span>
          ))}
        </p>
      )}
    </>
  );
}

function AnswerTicks({ answer }: { answer: AnswerValue }) {
  if (answer === 'NO_OPINION') return null;
  if (answer === 'NEUTRAL') {
    return (
      <span className="answer-ticks is-neutral" aria-hidden="true">
        <i />
      </span>
    );
  }
  const isStrong = answer === 'STRONGLY_AGREE' || answer === 'STRONGLY_DISAGREE';
  return (
    <span className={isStrong ? 'answer-ticks is-double' : 'answer-ticks is-single'} aria-hidden="true">
      <i />
      {isStrong && <i />}
    </span>
  );
}

function AnswerIcon({ answer }: { answer: AnswerValue }) {
  if (answer === 'NO_OPINION') {
    return (
      <span className="answer-icon is-no-opinion" aria-hidden="true">
        <svg viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="8.5" />
          <path d="M9.75 9.5a2.3 2.3 0 0 1 4.45.7c0 1.5-2.2 2.05-2.2 3.3" />
          <path d="M12 16.8h.01" />
        </svg>
      </span>
    );
  }

  if (answer === 'NEUTRAL') {
    return (
      <span className="answer-icon is-neutral" aria-hidden="true">
        <svg viewBox="0 0 24 24">
          <path d="M6 12h12" />
        </svg>
      </span>
    );
  }

  if (answer === 'STRONGLY_DISAGREE') {
    return (
      <span className="answer-icon is-strong" aria-hidden="true">
        <svg viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="8" />
          <path d="m9.5 9.5 5 5" />
          <path d="m14.5 9.5-5 5" />
        </svg>
      </span>
    );
  }

  if (answer === 'DISAGREE') {
    return (
      <span className="answer-icon is-mild" aria-hidden="true">
        <svg viewBox="0 0 24 24">
          <path d="m7.5 7.5 9 9" />
          <path d="m16.5 7.5-9 9" />
        </svg>
      </span>
    );
  }

  if (answer === 'STRONGLY_AGREE') {
    return (
      <span className="answer-icon is-strong" aria-hidden="true">
        <svg viewBox="0 0 24 24">
          <path d="m2.5 12.5 4 4 7.5-8" />
          <path d="m9.5 12.5 4 4 8-8.5" />
        </svg>
      </span>
    );
  }

  return (
    <span className="answer-icon is-mild" aria-hidden="true">
      <svg viewBox="0 0 24 24">
        <path d="m6 12.5 4 4 8-8" />
      </svg>
    </span>
  );
}
