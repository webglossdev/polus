import { useMemo, useState } from 'react';
import { LANG, langPrefix, t } from '../../i18n';
import { pickLocale } from '../../i18n/pickLocale';
import type { AnswerValue, Axis, AxisResult } from '../../types/quiz';
import { ANSWER_STANCE_ORDER, buildAnswerReview } from '../../utils/answerReview';
import type { SavedAnswers } from '../../utils/quizProgress';
import type { Religion } from '../../utils/religion';
import { DISPLAY_ORDER } from './AxesSection';

interface AnswersReviewSectionProps {
  savedAnswers: SavedAnswers | null;
  axes: Axis[];
  axisResults: Map<string, AxisResult>;
  religion?: Religion | null;
  onEditAnswers?: () => void;
}

const PAGE_SIZE = 30;

function stanceToneClass(answer: AnswerValue): string {
  if (answer === 'STRONGLY_AGREE') return 'is-sa';
  if (answer === 'AGREE') return 'is-a';
  if (answer === 'NEUTRAL') return 'is-n';
  if (answer === 'NO_OPINION') return 'is-noop';
  if (answer === 'DISAGREE') return 'is-d';
  return 'is-sd';
}

export function AnswersReviewSection({
  savedAnswers,
  axes,
  axisResults,
  religion,
  onEditAnswers
}: AnswersReviewSectionProps) {
  const ar = t.answersReview;
  const [selectedAxis, setSelectedAxis] = useState<string>('all');
  const [selectedStance, setSelectedStance] = useState<AnswerValue | 'all'>('all');
  const [query, setQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const review = useMemo(() => {
    if (!savedAnswers) return null;
    return buildAnswerReview(savedAnswers, LANG, religion);
  }, [savedAnswers, religion]);

  const orderedAxes = useMemo(() => {
    const rank = new Map(DISPLAY_ORDER.map((id, idx) => [id, idx]));
    return [...axes].sort((a, b) => (rank.get(a.id) ?? 99) - (rank.get(b.id) ?? 99));
  }, [axes]);

  const stanceLabels = useMemo(() => {
    const map = new Map<AnswerValue, string>();
    if (!review) return map;
    for (const item of review.items) {
      if (!map.has(item.answer)) map.set(item.answer, item.answerLabel);
    }
    return map;
  }, [review]);

  const filteredItems = useMemo(() => {
    if (!review) return [];
    const normalizedQuery = query.trim().toLowerCase();
    return review.items.filter((item) => {
      if (selectedAxis !== 'all' && item.axisId !== selectedAxis) return false;
      if (selectedStance !== 'all' && item.answer !== selectedStance) return false;
      if (!normalizedQuery) return true;
      return (
        item.text.toLowerCase().includes(normalizedQuery) ||
        item.axisLabel.toLowerCase().includes(normalizedQuery) ||
        item.leftPole.toLowerCase().includes(normalizedQuery) ||
        item.rightPole.toLowerCase().includes(normalizedQuery) ||
        (item.help?.plain?.toLowerCase().includes(normalizedQuery) ?? false) ||
        (item.help?.analogy?.toLowerCase().includes(normalizedQuery) ?? false) ||
        (item.help?.note?.toLowerCase().includes(normalizedQuery) ?? false) ||
        (item.help?.agree?.toLowerCase().includes(normalizedQuery) ?? false) ||
        (item.help?.disagree?.toLowerCase().includes(normalizedQuery) ?? false)
      );
    });
  }, [review, selectedAxis, selectedStance, query]);

  const shownItems = filteredItems.slice(0, visibleCount);
  const hasMore = shownItems.length < filteredItems.length;

  const axisCounts = useMemo(() => {
    const map = new Map<string, number>();
    if (!review) return map;
    for (const item of review.items) {
      map.set(item.axisId, (map.get(item.axisId) ?? 0) + 1);
    }
    return map;
  }, [review]);

  const selectAxisFilter = (axisId: string) => {
    setSelectedAxis(axisId);
    setVisibleCount(PAGE_SIZE);
  };

  const selectStanceFilter = (stance: AnswerValue | 'all') => {
    setSelectedStance(stance);
    setVisibleCount(PAGE_SIZE);
  };

  return (
    <section id="suas-respostas" className="e-section e-ans" aria-labelledby="suas-respostas-title">
      <div className="e-ans-head">
        <div>
          <p className="e-eyebrow">{ar.eyebrow}</p>
          <h2 id="suas-respostas-title">{ar.title}</h2>
          <p className="e-lead">
            {review ? ar.subtitle(review.totalAnswered, review.variantLabel) : ar.sharedUnavailableBody}
          </p>
        </div>
        {review && onEditAnswers && (
          <button className="e-btn e-btn-ghost" type="button" onClick={onEditAnswers}>
            {t.editAnswersButton}
          </button>
        )}
      </div>

      {!review ? (
        <div className="e-ans-empty">
          <h3>{ar.sharedUnavailableTitle}</h3>
          <p>{ar.sharedUnavailableBody}</p>
          <a className="e-btn e-btn-primary" href={`${langPrefix(LANG) || '/'}`}>
            {ar.sharedRetakeCta}
          </a>
        </div>
      ) : (
        <>
          <div className="e-ans-summary">
            <div className="e-ans-kpis">
              <div className="e-ans-kpi">
                <span>{ar.summaryVariant}</span>
                <strong>{review.variantLabel}</strong>
              </div>
              <div className="e-ans-kpi">
                <span>{ar.summaryTotal}</span>
                <strong>{review.totalAnswered}</strong>
              </div>
            </div>

            <div className="e-ans-stances" role="group" aria-label={ar.summaryAllStances}>
              <button
                type="button"
                className={`e-ans-chip${selectedStance === 'all' ? ' is-active' : ''}`}
                onClick={() => selectStanceFilter('all')}
              >
                <span>{ar.summaryAllStances}</span>
                <b>{review.totalAnswered}</b>
              </button>
              {ANSWER_STANCE_ORDER.map((stance) => {
                const count = review.counts[stance] ?? 0;
                const label = stanceLabels.get(stance) ?? stance;
                return (
                  <button
                    key={stance}
                    type="button"
                    className={`e-ans-chip ${stanceToneClass(stance)}${selectedStance === stance ? ' is-active' : ''}`}
                    onClick={() => selectStanceFilter(selectedStance === stance ? 'all' : stance)}
                  >
                    <span>{label}</span>
                    <b>{count}</b>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="e-ans-controls">
            <div className="e-ans-axes" role="group" aria-label={ar.summaryAllAxes}>
              <button
                type="button"
                className={`e-ans-axis-pill${selectedAxis === 'all' ? ' is-active' : ''}`}
                onClick={() => selectAxisFilter('all')}
              >
                {ar.summaryAllAxes} ({review.totalAnswered})
              </button>
              {orderedAxes.map((ax) => {
                const count = axisCounts.get(ax.id) ?? 0;
                if (count === 0) return null;
                const res = axisResults.get(ax.id);
                const pctText = res ? `${Math.round(Math.max(res.leftPercent, res.rightPercent))}%` : '';
                return (
                  <button
                    key={ax.id}
                    type="button"
                    className={`e-ans-axis-pill${selectedAxis === ax.id ? ' is-active' : ''}`}
                    onClick={() => selectAxisFilter(selectedAxis === ax.id ? 'all' : ax.id)}
                  >
                    <span>{ax.label}</span>
                    <small>{pctText ? `${pctText} · ${count}` : count}</small>
                  </button>
                );
              })}
            </div>

            <div className="e-ans-search-row">
              <input
                type="search"
                className="e-ans-search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
                placeholder={ar.searchPlaceholder}
                aria-label={ar.searchPlaceholder}
              />
              <span className="e-ans-count">{ar.showingCount(shownItems.length, filteredItems.length)}</span>
            </div>
          </div>

          {filteredItems.length === 0 ? (
            <div className="e-ans-empty">
              <p>{ar.noMatchesFilter}</p>
            </div>
          ) : (
            <ol className="e-ans-list">
              {shownItems.map((item) => {
                const impactText =
                  item.answer === 'NO_OPINION'
                    ? pickLocale({
                        pt: 'Sem opinião formada · ignorada sem puxar para 50%',
                        en: 'No formed opinion · skipped (0% distortion)',
                        es: 'Sin opinión formada · omitida (0% de distorsión)',
                        de: 'Keine feste Meinung · übersprungen (0% Verzerrung)',
                        it: 'Nessuna opinione formata · saltata (0% distorsione)',
                        ru: 'Нет сформированного мнения · пропущено (0% искажения)',
                        fr: 'Aucune opinion arrêtée · ignorée (0 % de distorsion)',
                      })
                    : item.pushedSide === 'neutral' || !item.pushedPole
                      ? ar.neutralImpact
                      : ar.impactToward(item.pushedPole, item.absImpactPercent.toFixed(1));
                const poleColor =
                  item.pushedSide === 'left'
                    ? item.leftColor
                    : item.pushedSide === 'right'
                      ? item.rightColor
                      : '#8E9DB3';

                return (
                  <li key={item.questionId} className="e-ans-item">
                    <div className="e-ans-item-top">
                      <span className="e-ans-num">#{String(item.index).padStart(2, '0')}</span>
                      <span className="e-ans-axis-tag">
                        {item.axisLabel} · {item.leftPole} / {item.rightPole}
                      </span>
                      <span className={`e-ans-badge ${stanceToneClass(item.answer)}`}>{item.answerLabel}</span>
                    </div>

                    <p className="e-ans-question">{item.text}</p>

                    <div className="e-ans-item-meta">
                      <span className="e-ans-impact" style={{ color: poleColor }}>
                        {impactText}
                      </span>
                    </div>

                    {item.help && (
                      <details className="e-ans-help">
                        <summary>{ar.contextToggle}</summary>
                        <div className="e-ans-help-body">
                          {item.help.plain && (
                            <p>
                              <strong>{t.questionHelpPlain}:</strong> {item.help.plain}
                            </p>
                          )}
                          {item.help.analogy && (
                            <p>
                              <strong>{t.questionHelpAnalogy}:</strong> {item.help.analogy}
                            </p>
                          )}
                          {item.help.agree && (
                            <p>
                              <strong>{ar.agreeLabel}:</strong> {item.help.agree}
                            </p>
                          )}
                          {item.help.disagree && (
                            <p>
                              <strong>{ar.disagreeLabel}:</strong> {item.help.disagree}
                            </p>
                          )}
                          {item.help.note && (
                            <p>
                              <strong>{ar.noteLabel}:</strong> {item.help.note}
                            </p>
                          )}
                          {item.help.sources && item.help.sources.length > 0 && (
                            <p className="e-ans-help-sources">
                              <strong>{ar.sourcesLabel}:</strong>{' '}
                              {item.help.sources.map((src, sIdx) => (
                                <span key={`${src.url}-${sIdx}`}>
                                  {sIdx > 0 ? ' · ' : ''}
                                  <a href={src.url} target="_blank" rel="noopener noreferrer">
                                    {src.institution} — {src.title}
                                  </a>
                                </span>
                              ))}
                            </p>
                          )}
                        </div>
                      </details>
                    )}
                  </li>
                );
              })}
            </ol>
          )}

          {(hasMore || visibleCount > PAGE_SIZE) && filteredItems.length > PAGE_SIZE && (
            <div className="e-ans-more">
              {hasMore && (
                <>
                  <button
                    type="button"
                    className="e-btn e-btn-ghost"
                    onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                  >
                    {ar.showMore(Math.min(PAGE_SIZE, filteredItems.length - shownItems.length))}
                  </button>
                  <button
                    type="button"
                    className="e-btn e-btn-primary"
                    onClick={() => setVisibleCount(filteredItems.length)}
                  >
                    {ar.showAll(filteredItems.length)}
                  </button>
                </>
              )}
              {visibleCount > PAGE_SIZE && (
                <button type="button" className="e-btn e-btn-ghost" onClick={() => setVisibleCount(PAGE_SIZE)}>
                  {ar.showFewer}
                </button>
              )}
            </div>
          )}

          {review.archetypes.length > 0 && (
            <div className="e-ans-archetypes">
              <div className="e-ans-arch-head">
                <h3>{ar.archetypeTitle}</h3>
                <p>{ar.archetypeZeroWeight}</p>
              </div>
              <dl className="e-ans-arch-grid">
                {review.archetypes.map((arch) => (
                  <div key={arch.questionId} className="e-ans-arch-card">
                    <dt>{arch.label}</dt>
                    <dd>{arch.chosenText}</dd>
                    <span>{arch.weightNote}</span>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </>
      )}
    </section>
  );
}
