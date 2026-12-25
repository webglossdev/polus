import { useMemo, useState } from 'react';
import { LANG, langPrefix } from '../../i18n';
import { getIdeologies, getPersonalities } from '../../services/localEngine';
import type { Axis, QuizResult } from '../../types/quiz';
import { personalityInitials, resolvePersonalityImageSrc } from '../../utils/personalityImage';
import {
  createEmptyPrediction,
  evaluateSelfPrediction,
  hasAnyPrediction,
  MAX_LIKED_PERSONALITIES,
  saveSelfPrediction,
  type SelfPrediction
} from '../../utils/selfPrediction';
import { SafeImg } from '../editorial/primitives';

interface SelfPerceptionComparisonSectionProps {
  result: QuizResult;
  axes: Axis[];
  prediction: SelfPrediction | null;
  onUpdatePrediction?: (next: SelfPrediction | null) => void;
}

export function SelfPerceptionComparisonSection({
  result,
  axes,
  prediction,
  onUpdatePrediction
}: SelfPerceptionComparisonSectionProps) {
  const isPt = LANG === 'pt';
  const base = langPrefix(LANG);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<SelfPrediction>(
    () => prediction ?? createEmptyPrediction()
  );
  const [ideoFilter, setIdeoFilter] = useState('');
  const [personFilter, setPersonFilter] = useState('');

  const allIdeologies = useMemo(() => getIdeologies(LANG), []);
  const allPersonalities = useMemo(() => getPersonalities(LANG), []);

  const evaluation = useMemo(
    () => evaluateSelfPrediction(prediction, result, axes, LANG),
    [prediction, result, axes]
  );

  const axisMap = useMemo(() => new Map(axes.map((a) => [a.id, a])), [axes]);

  const filteredIdeos = useMemo(() => {
    const q = ideoFilter.trim().toLowerCase();
    return (q
      ? allIdeologies.filter(
          (i) => i.name.toLowerCase().includes(q) || i.category.toLowerCase().includes(q)
        )
      : allIdeologies
    ).slice(0, 12);
  }, [allIdeologies, ideoFilter]);

  const filteredPeople = useMemo(() => {
    const q = personFilter.trim().toLowerCase();
    return (q
      ? allPersonalities.filter(
          (p) => p.name.toLowerCase().includes(q) || p.role.toLowerCase().includes(q)
        )
      : allPersonalities
    ).slice(0, 10);
  }, [allPersonalities, personFilter]);

  const saveDraft = () => {
    const next = hasAnyPrediction(draft) ? { ...draft, declaredAt: Date.now() } : null;
    if (next) saveSelfPrediction(next);
    onUpdatePrediction?.(next);
    setEditing(false);
  };

  if (!evaluation.hasPrediction && !editing) {
    return (
      <section className="e-panel e-selfpred e-selfpred-empty" id="autopercepcao" aria-labelledby="selfpred-title">
        <p className="e-eyebrow">{isPt ? 'COMPARAÇÃO DE IDEOLOGIA' : 'IDEOLOGY COMPARISON'}</p>
        <div className="e-selfpred-empty-row">
          <div>
            <h2 id="selfpred-title">
              {isPt ? 'Compare o que você apoia com o seu resultado real' : 'Compare what you support vs. your measured profile'}
            </h2>
            <p className="e-lead">
              {isPt
                ? 'Você não registrou uma expectativa antes deste quiz (ou abriu um link compartilhado). Se quiser testar agora, escolha uma ideologia ou figuras que você admira para medir a compatibilidade exata.'
                : 'No pre-quiz stance was recorded for this session. Pick an ideology or public figures below to measure how closely they actually align with your 13-axis vector.'}
            </p>
          </div>
          <button
            type="button"
            className="e-btn e-btn-ghost e-btn-sm"
            onClick={() => {
              setDraft(prediction ?? createEmptyPrediction());
              setEditing(true);
            }}
          >
            {isPt ? 'Escolher para comparar' : 'Select & compare'}
          </button>
        </div>
      </section>
    );
  }

  const ideoCmp = evaluation.ideologyComparison;
  const specCmp = evaluation.spectrumComparison;

  return (
    <section className="e-panel e-selfpred" id="autopercepcao" aria-labelledby="selfpred-title">
      <div className="e-selfpred-head">
        <div>
          <p className="e-eyebrow">
            {isPt ? 'AUTOPERCEPÇÃO × RESULTADO MEDIDO' : 'DECLARED STANCE × MEASURED RESULT'}
          </p>
          <h2 id="selfpred-title">
            {isPt ? 'O que você declarou apoiar vs. o que realmente combina com você' : 'What you declared vs. what truly fits your profile'}
          </h2>
        </div>
        <button
          type="button"
          className="e-btn e-btn-ghost e-btn-sm"
          onClick={() => {
            setDraft(prediction ?? createEmptyPrediction());
            setEditing((v) => !v);
          }}
        >
          {editing ? (isPt ? 'Fechar edição' : 'Close editor') : (isPt ? 'Ajustar comparação' : 'Adjust comparison')}
        </button>
      </div>

      {editing && (
        <div className="e-selfpred-editor">
          <div className="e-selfpred-editor-cols">
            <div>
              <label className="e-selfpred-label" htmlFor="sp-ideo-search">
                {isPt ? 'Ideologia que você achava apoiar' : 'Ideology you expected'}
              </label>
              <input
                id="sp-ideo-search"
                type="search"
                className="e-pred-input"
                value={ideoFilter}
                onChange={(e) => setIdeoFilter(e.target.value)}
                placeholder={isPt ? 'Filtrar ideologia...' : 'Filter ideology...'}
              />
              <div className="e-selfpred-mini-list">
                {filteredIdeos.map((i) => (
                  <button
                    key={i.id}
                    type="button"
                    className={draft.declaredIdeologyId === i.id ? 'is-on' : undefined}
                    onClick={() =>
                      setDraft((d) => ({
                        ...d,
                        declaredIdeologyId: d.declaredIdeologyId === i.id ? null : i.id,
                        declaredSpectrum: d.declaredSpectrum ?? i.category
                      }))
                    }
                  >
                    <span>{i.name}</span>
                    <small>{i.category}</small>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="e-selfpred-label" htmlFor="sp-person-search">
                {isPt
                  ? `Figuras admiradas (${draft.likedPersonalityIds.length}/${MAX_LIKED_PERSONALITIES})`
                  : `Admired figures (${draft.likedPersonalityIds.length}/${MAX_LIKED_PERSONALITIES})`}
              </label>
              <input
                id="sp-person-search"
                type="search"
                className="e-pred-input"
                value={personFilter}
                onChange={(e) => setPersonFilter(e.target.value)}
                placeholder={isPt ? 'Filtrar personalidade...' : 'Filter personality...'}
              />
              <div className="e-selfpred-mini-list">
                {filteredPeople.map((p) => {
                  const on = draft.likedPersonalityIds.includes(p.id);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      disabled={!on && draft.likedPersonalityIds.length >= MAX_LIKED_PERSONALITIES}
                      className={on ? 'is-on' : undefined}
                      onClick={() =>
                        setDraft((d) => ({
                          ...d,
                          likedPersonalityIds: on
                            ? d.likedPersonalityIds.filter((id) => id !== p.id)
                            : [...d.likedPersonalityIds, p.id].slice(0, MAX_LIKED_PERSONALITIES)
                        }))
                      }
                    >
                      <span>{p.name}</span>
                      <small>{on ? (isPt ? 'Selecionada' : 'Selected') : p.role}</small>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
          <div className="e-selfpred-editor-foot">
            <button type="button" className="e-btn e-btn-primary e-btn-sm" onClick={saveDraft}>
              {isPt ? 'Atualizar comparação' : 'Update comparison'}
            </button>
          </div>
        </div>
      )}

      <div className="e-selfpred-matrix">
        {specCmp && (
          <div className="e-selfpred-spec-banner">
            <div className="e-selfpred-spec-cell">
              <span className="e-selfpred-kicker">{isPt ? '01 / ESPECTRO DECLARADO' : '01 / DECLARED SPECTRUM'}</span>
              <strong>{specCmp.declaredLabel}</strong>
            </div>
            <div className="e-selfpred-spec-arrow" aria-hidden="true">
              {specCmp.matchesTopCategory ? '=' : '→'}
            </div>
            <div className="e-selfpred-spec-cell">
              <span className="e-selfpred-kicker">{isPt ? '02 / ESPECTRO MEDIDO (12D)' : '02 / MEASURED SPECTRUM (12D)'}</span>
              <strong>{result.topMatch.category}</strong>
            </div>
            <div className="e-selfpred-verdict">
              <span className={specCmp.matchesTopCategory ? 'e-selfpred-pill is-match' : 'e-selfpred-pill is-shift'}>
                {specCmp.matchesTopCategory
                  ? isPt
                    ? 'ESPECTRO CONFIRMADO'
                    : 'CONFIRMED SPECTRUM'
                  : isPt
                  ? 'DESLOCAMENTO DE ESPECTRO'
                  : 'SHIFTED FROM EXPECTATION'}
              </span>
              {specCmp.bestWithinSpectrum && (
                <small>
                  {isPt
                    ? `Mais próxima em ${specCmp.declaredLabel}: ${specCmp.bestWithinSpectrum.name} (${Math.round(specCmp.bestWithinSpectrum.compatibility)}%)`
                    : `Closest inside ${specCmp.declaredLabel}: ${specCmp.bestWithinSpectrum.name} (${Math.round(specCmp.bestWithinSpectrum.compatibility)}%)`}
                </small>
              )}
            </div>
          </div>
        )}

        {ideoCmp && (
          <div className="e-selfpred-duo">
            <div className="e-selfpred-card">
              <div className="e-selfpred-card-top">
                <div>
                  <span className="e-selfpred-kicker">{isPt ? 'VOCÊ DECLAROU APOIAR' : 'YOU DECLARED SUPPORT FOR'}</span>
                  <h3>
                    <a href={`${base}/ideologies/${ideoCmp.declaredIdeologyId}`}>{ideoCmp.declaredName}</a>
                  </h3>
                  <p className="e-selfpred-sub">
                    {ideoCmp.declaredCategory} · #{ideoCmp.rank} {isPt ? `de ${ideoCmp.totalIdeologies}` : `of ${ideoCmp.totalIdeologies}`}
                  </p>
                </div>
                <div className="e-selfpred-score">
                  <strong>{Math.round(ideoCmp.compatibility)}%</strong>
                  <span>{isPt ? 'ADERÊNCIA 12D' : '12D FIT'}</span>
                </div>
              </div>
              <div className="e-selfpred-linetrack" aria-hidden="true">
                <span style={{ width: `${Math.max(4, Math.min(100, ideoCmp.compatibility))}%` }} />
              </div>
              {ideoCmp.declaredPhrase && <blockquote>“{ideoCmp.declaredPhrase}”</blockquote>}
            </div>

            <div className="e-selfpred-card is-measured">
              <div className="e-selfpred-card-top">
                <div>
                  <span className="e-selfpred-kicker">{isPt ? 'O QUE MAIS SE ENCAIXA COM VOCÊ' : 'YOUR ACTUAL BEST FIT'}</span>
                  <h3>
                    <a href={`${base}/ideologies/${ideoCmp.actualTopIdeology.ideologyId}`}>
                      {ideoCmp.actualTopIdeology.name}
                    </a>
                  </h3>
                  <p className="e-selfpred-sub">
                    {ideoCmp.actualTopIdeology.category} · #1 {isPt ? 'compatibilidade real' : 'overall match'}
                  </p>
                </div>
                <div className="e-selfpred-score is-measured">
                  <strong>{Math.round(ideoCmp.actualTopIdeology.compatibility)}%</strong>
                  <span>{isPt ? 'MATCH #1' : '#1 MATCH'}</span>
                </div>
              </div>
              <div className="e-selfpred-linetrack is-measured" aria-hidden="true">
                <span style={{ width: `${Math.max(4, Math.min(100, ideoCmp.actualTopIdeology.compatibility))}%` }} />
              </div>
              <p className="e-selfpred-delta">
                {ideoCmp.declaredIdeologyId === ideoCmp.actualTopIdeology.ideologyId
                  ? isPt
                    ? 'Coincidência exata: sua autopercepção bateu com o #1 do quiz.'
                    : 'Exact match: your self-perception matched your #1 measured result.'
                  : (() => {
                      const deltaRounded =
                        Math.round(ideoCmp.actualTopIdeology.compatibility) - Math.round(ideoCmp.compatibility);
                      return isPt
                        ? `${ideoCmp.actualTopIdeology.name} supera sua escolha declarada em +${deltaRounded} pontos de compatibilidade.`
                        : `${ideoCmp.actualTopIdeology.name} scores +${deltaRounded} pts higher than your declared choice.`;
                    })()}
              </p>
            </div>

            <div className="e-selfpred-gaps">
              <div className="e-selfpred-gaps-bar">
                <p className="e-selfpred-kicker">
                  {isPt
                    ? `MAIORES DIVERGÊNCIAS VETORIAIS × ${ideoCmp.declaredName.toUpperCase()}`
                    : `LARGEST AXIS DIVERGENCES × ${ideoCmp.declaredName.toUpperCase()}`}
                </p>
                <div className="e-selfpred-gap-legend" aria-hidden="true">
                  <span className="is-you">{isPt ? 'Você' : 'You'}</span>
                  <span className="is-target">{ideoCmp.declaredName}</span>
                </div>
              </div>
              <div className="e-selfpred-gap-list">
                {ideoCmp.topDivergences.map((gap) => {
                  const ax = axisMap.get(gap.axisId);
                  const leftPole = ax?.leftPole ?? gap.userPole;
                  const rightPole = ax?.rightPole ?? gap.targetPole;
                  const userPos = Math.max(4, Math.min(96, gap.userPole === leftPole ? 100 - gap.userPercent : gap.userPercent));
                  const targetPos = Math.max(4, Math.min(96, gap.targetPole === leftPole ? 100 - gap.targetPercent : gap.targetPercent));
                  const spanLeft = Math.min(userPos, targetPos);
                  const spanWidth = Math.max(2, Math.abs(userPos - targetPos));
                  return (
                    <div className="e-selfpred-gap-row" key={gap.axisId}>
                      <div className="e-selfpred-gap-head">
                        <strong>{gap.axisLabel}</strong>
                        <span>Δ {gap.gap} pts</span>
                      </div>
                      <div className="e-selfpred-delta-track" aria-hidden="true">
                        <span className="e-selfpred-delta-mid" />
                        <span
                          className="e-selfpred-delta-span"
                          style={{ left: `${spanLeft}%`, width: `${spanWidth}%` }}
                        />
                        <span className="e-selfpred-delta-dot is-target" style={{ left: `${targetPos}%` }} />
                        <span className="e-selfpred-delta-dot is-you" style={{ left: `${userPos}%` }} />
                      </div>
                      <div className="e-selfpred-gap-poles">
                        <span>
                          {isPt ? 'Você:' : 'You:'} <b>{gap.userPercent}% {gap.userPole}</b>
                        </span>
                        <span>
                          {ideoCmp.declaredName}: <b>{gap.targetPercent}% {gap.targetPole}</b>
                        </span>
                      </div>
                      <div className="e-selfpred-gap-ends" aria-hidden="true">
                        <small>{leftPole}</small>
                        <small>{rightPole}</small>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {evaluation.personalityComparisons.length > 0 && (
          <div className="e-selfpred-people-block">
            <div className="e-selfpred-people-top">
              <p className="e-selfpred-kicker">
                {isPt ? 'FIGURAS ADMIRADAS × COMPATIBILIDADE MEDIDA' : 'ADMIRED FIGURES × MEASURED COMPATIBILITY'}
              </p>
              <p className="e-selfpred-note">
                {isPt
                  ? `#1 geral no catálogo: ${result.topPersonalityMatch.name} (${Math.round(result.topPersonalityMatch.compatibility)}%)`
                  : `True #1 catalog match: ${result.topPersonalityMatch.name} (${Math.round(result.topPersonalityMatch.compatibility)}%)`}
              </p>
            </div>

            <ul className="e-selfpred-people-grid">
              {evaluation.personalityComparisons.map((person) => {
                const src = resolvePersonalityImageSrc(person.imagePath);
                const badgeLabel =
                  person.verdict === 'aligned'
                    ? isPt
                      ? 'ALTA SINTONIA'
                      : 'HIGH ALIGNMENT'
                    : person.verdict === 'partial'
                    ? isPt
                      ? 'SINTONIA PARCIAL'
                      : 'PARTIAL FIT'
                    : isPt
                    ? 'DIVERGÊNCIA'
                    : 'SURPRISING GAP';
                return (
                  <li className="e-selfpred-person-card" key={person.personalityId}>
                    <div className="e-selfpred-person-head">
                      <div className="e-selfpred-avatar">
                        <SafeImg
                          src={src}
                          alt={person.name}
                          className=""
                          fallback={<span>{personalityInitials(person.name)}</span>}
                        />
                      </div>
                      <div className="e-selfpred-person-meta">
                        <h3>
                          <a href={`${base}/personalities/${person.personalityId}`}>{person.name}</a>
                        </h3>
                        <p>{person.role}</p>
                      </div>
                      <div className="e-selfpred-pct">
                        <strong>{Math.round(person.compatibility)}%</strong>
                        <small>{`${badgeLabel} · #${person.rank}/${allPersonalities.length}`}</small>
                      </div>
                    </div>
                    <div className="e-selfpred-person-axes">
                      <div className="is-you">
                        <span>{isPt ? 'Você · Convergência' : 'You · Convergence'}</span>
                        <b>
                          {person.bestAxis.axisLabel.trim().toLowerCase() === person.bestAxis.userPole.trim().toLowerCase()
                            ? `${person.bestAxis.axisLabel} (${person.bestAxis.userPercent}%)`
                            : `${person.bestAxis.axisLabel} · ${person.bestAxis.userPole}`}
                        </b>
                      </div>
                      <div className="is-target">
                        <span>{isPt ? 'Alvo · Divergência' : 'Target · Contrast'}</span>
                        <b>
                          {person.sharpestClash.axisLabel} · {person.sharpestClash.userPole} × {person.sharpestClash.targetPole}
                        </b>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
