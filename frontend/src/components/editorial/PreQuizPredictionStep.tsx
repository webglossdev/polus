import { useMemo, useState, type CSSProperties } from 'react';
import { LANG, t } from '../../i18n';
import { getIdeologies, getPersonalities } from '../../services/localEngine';
import type { QuizVariant } from '../../types/quiz';
import { resolveIdeologyColor, SPECTRUM_ORDER } from '../../utils/ideologyColors';
import { retryLocalAsset } from '../../utils/assetUrl';
import { personalityInitials, resolvePersonalityImageSrc } from '../../utils/personalityImage';
import {
  createEmptyPrediction,
  hasAnyPrediction,
  MAX_LIKED_PERSONALITIES,
  type SelfPrediction
} from '../../utils/selfPrediction';
import { ArrowIcon } from './primitives';
import { VenomButton } from './VenomButton';
import { BREADCRUMB_HOME } from './SiteNav';
import { USER_COUNTRIES, type UserCountryId } from '../../utils/userCountry';

interface PreQuizPredictionStepProps {
  variant: QuizVariant;
  initialPrediction: SelfPrediction | null;
  userCountry: UserCountryId;
  onUserCountryChange: (id: UserCountryId) => void;
  onBackHome: () => void;
  onBackVariants: () => void;
  onContinue: (prediction: SelfPrediction | null) => void;
}

const SPECTRUM_OPTIONS = [
  { key: 'esq-radical', pt: 'Esquerda Radical', en: 'Radical Left' },
  { key: 'esquerda', pt: 'Esquerda', en: 'Left' },
  { key: 'centro', pt: 'Centro', en: 'Center' },
  { key: 'direita', pt: 'Direita', en: 'Right' },
  { key: 'ext-direita', pt: 'Extrema Direita', en: 'Far Right' },
  { key: 'terceira', pt: 'Terceira Posição', en: 'Third Position' },
  { key: 'libertario', pt: 'Libertário', en: 'Libertarian' },
  { key: 'anarquismo', pt: 'Anarquismo', en: 'Anarchism' }
] as const;

const FEATURED_PERSON_IDS = [
  'john-locke',
  'adam-smith',
  'karl-marx',
  'keynes',
  'hayek',
  'getulio-vargas',
  'abraham-lincoln',
  'edmund-burke',
  'milton-friedman',
  'chomsky',
  'mahatma-gandhi',
  'nelson-mandela'
];

export function PreQuizPredictionStep({
  variant,
  initialPrediction,
  userCountry,
  onUserCountryChange,
  onBackHome,
  onBackVariants,
  onContinue
}: PreQuizPredictionStepProps) {
  const isPt = LANG === 'pt';
  const [prediction, setPrediction] = useState<SelfPrediction>(
    () => initialPrediction ?? createEmptyPrediction()
  );
  const [ideologyQuery, setIdeologyQuery] = useState('');
  const [spectrumFilter, setSpectrumFilter] = useState<string>('all');
  const [personQuery, setPersonQuery] = useState('');

  const allIdeologies = useMemo(() => getIdeologies(LANG), []);
  const allPersonalities = useMemo(() => getPersonalities(LANG), []);
  const personMap = useMemo(() => new Map(allPersonalities.map((p) => [p.id, p])), [allPersonalities]);

  const filteredIdeologies = useMemo(() => {
    const q = ideologyQuery.trim().toLowerCase();
    return allIdeologies
      .filter((item) => {
        if (prediction.declaredIdeologyId && item.id === prediction.declaredIdeologyId) {
          return false;
        }
        if (spectrumFilter !== 'all' && resolveIdeologyColor(item.category).key !== spectrumFilter) {
          return false;
        }
        if (!q) return true;
        return (
          item.name.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q)
        );
      })
      .slice(0, q || spectrumFilter !== 'all' ? 18 : 6);
  }, [allIdeologies, ideologyQuery, prediction.declaredIdeologyId, spectrumFilter]);

  const suggestedPersonalities = useMemo(() => {
    const q = personQuery.trim().toLowerCase();
    const chosenSet = new Set(prediction.likedPersonalityIds);
    const pool = allPersonalities.filter((p) => !chosenSet.has(p.id));
    if (q) {
      return pool
        .filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.role.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q)
        )
        .slice(0, 12);
    }
    const curated = FEATURED_PERSON_IDS.map((id) => personMap.get(id)).filter(
      (p): p is NonNullable<typeof p> => Boolean(p && !chosenSet.has(p.id))
    );
    const seen = new Set(curated.map((p) => p.id));
    for (const p of pool) {
      if (curated.length >= 12) break;
      if (!seen.has(p.id)) {
        curated.push(p);
        seen.add(p.id);
      }
    }
    return curated.slice(0, 12);
  }, [allPersonalities, personMap, personQuery, prediction.likedPersonalityIds]);

  const selectedIdeology = prediction.declaredIdeologyId
    ? allIdeologies.find((i) => i.id === prediction.declaredIdeologyId) ?? null
    : null;

  const selectedPeople = prediction.likedPersonalityIds
    .map((id) => personMap.get(id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const toggleSpectrum = (specLabel: string, specKey: string) => {
    setPrediction((prev) => ({
      ...prev,
      declaredSpectrum: prev.declaredSpectrum === specLabel ? null : specLabel,
      declaredAt: Date.now()
    }));
    setSpectrumFilter((prev) => (prev === specKey ? 'all' : specKey));
  };

  const selectIdeology = (id: string, category: string) => {
    setPrediction((prev) => ({
      ...prev,
      declaredIdeologyId: prev.declaredIdeologyId === id ? null : id,
      declaredSpectrum: prev.declaredSpectrum ?? category,
      declaredAt: Date.now()
    }));
  };

  const togglePerson = (id: string) => {
    setPrediction((prev) => {
      const exists = prev.likedPersonalityIds.includes(id);
      if (exists) {
        return {
          ...prev,
          likedPersonalityIds: prev.likedPersonalityIds.filter((pid) => pid !== id),
          declaredAt: Date.now()
        };
      }
      if (prev.likedPersonalityIds.length >= MAX_LIKED_PERSONALITIES) return prev;
      return {
        ...prev,
        likedPersonalityIds: [...prev.likedPersonalityIds, id],
        declaredAt: Date.now()
      };
    });
  };

  const variantLabel = t.formats[variant]?.label ?? variant;
  const anyChosen = hasAnyPrediction(prediction);

  return (
    <section className="ed e-pred" aria-labelledby="predict-title">
      <div className="e-wrap">
        <header className="e-pred-head">
          <div className="e-pred-head-main">
            <div className="e-crumb-row">
              <nav className="e-crumb" aria-label="Breadcrumb">
                <button type="button" onClick={onBackHome}>{BREADCRUMB_HOME[LANG]}</button>
                <span aria-hidden="true">/</span>
                <button type="button" onClick={onBackVariants}>{isPt ? 'Formato' : 'Format'}</button>
                <span aria-hidden="true">/</span>
                <span>{isPt ? 'Autopercepção' : 'Self-perception'}</span>
              </nav>
              <span className="e-crumb-tag">
                {isPt ? `OPCIONAL · VERSÃO ${variantLabel.toUpperCase()}` : `OPTIONAL · ${variantLabel.toUpperCase()} VERSION`}
              </span>
              <label className="e-pred-country-pill">
                <span>{t.userCountry.compactLabel}</span>
                <select
                  aria-label={t.userCountry.selectAria}
                  value={userCountry}
                  onChange={(event) => onUserCountryChange(event.target.value as UserCountryId)}
                >
                  {USER_COUNTRIES.map((country) => (
                    <option key={country.id} value={country.id}>
                      {isPt ? country.labelPt : country.labelEn}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <h1 id="predict-title">
              {isPt ? 'O que você acha que defende hoje?' : 'Where do you think you stand today?'}
            </h1>
            <p className="e-lead">
              {isPt
                ? 'Declare seu posicionamento político e até 5 figuras públicas ou pensadores que você admira. No fim do quiz, compararemos o que você declarou com a sua real posição nos 13 eixos.'
                : 'Declare your political stance and up to 5 public figures or thinkers you admire. At the end of the quiz, we compare what you declared against your measured 13-axis profile.'}
            </p>
          </div>
          <div className="e-pred-isolation" role="note">
            <span className="e-pred-iso-tag">{isPt ? 'ISOLAMENTO PSICOMÉTRICO · PESO 0.00' : 'PSYCHOMETRIC ISOLATION · 0.00 WEIGHT'}</span>
            <p>
              {isPt
                ? 'Suas escolhas nesta tela nunca entram nem alteram o cálculo do teste — servem exclusivamente para comparação ao final.'
                : 'Choices made here never enter or influence quiz calculation — they are used strictly for post-quiz comparison.'}
            </p>
          </div>
        </header>

        <div className="e-pred-grid">
          <section className="e-pred-bay" aria-labelledby="pred-ideology-head">
            <div className="e-pred-bay-head">
              <span className="e-pred-step">
                {isPt ? '01 / POSICIONAMENTO & IDEOLOGIA' : '01 / STANCE & IDEOLOGY'}
              </span>
              <h2 id="pred-ideology-head">
                {isPt ? 'Seu posicionamento e ideologia' : 'Your stance & ideology'}
              </h2>
              <p>
                {isPt
                  ? 'Escolha um espectro amplo e/ou busque a corrente com a qual você mais se identifica.'
                  : 'Choose a broad spectrum and/or select the ideology you identify with.'}
              </p>
            </div>

            <div className="e-pred-search-wrap">
              <svg className="e-pred-search-ico" viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <input
                type="search"
                className="e-pred-input"
                value={ideologyQuery}
                onChange={(e) => setIdeologyQuery(e.target.value)}
                placeholder={
                  isPt
                    ? 'Buscar ideologia específica (ex: Liberalismo, Social-Democracia)...'
                    : 'Search specific ideology (e.g. Classical Liberalism, Social Democracy)...'
                }
                aria-label={isPt ? 'Buscar ideologia' : 'Search ideology'}
              />
            </div>

            <div className="e-pred-spectrum-row" role="group" aria-label={isPt ? 'Espectro político' : 'Political spectrum'}>
              {SPECTRUM_OPTIONS.map((spec, idx) => {
                const label = isPt ? spec.pt : spec.en;
                const active = prediction.declaredSpectrum === label;
                const dotColor = `var(--i-${spec.key}, ${SPECTRUM_ORDER[idx]?.base ?? '#56D6C4'})`;
                return (
                  <button
                    key={spec.key}
                    type="button"
                    aria-pressed={active}
                    className={active ? 'e-pred-pill is-active' : 'e-pred-pill'}
                    style={{ '--spec-dot': dotColor } as CSSProperties}
                    onClick={() => toggleSpectrum(label, spec.key)}
                  >
                    <i style={{ background: dotColor }} aria-hidden="true" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>

            {selectedIdeology && (
              <div className="e-pred-chosen">
                <div>
                  <span className="e-pred-chosen-kicker">
                    {isPt ? 'IDEOLOGIA DECLARADA' : 'DECLARED IDEOLOGY'}
                  </span>
                  <strong>{selectedIdeology.name}</strong>
                  <small>{selectedIdeology.category}</small>
                </div>
                <button
                  type="button"
                  className="e-pred-clear"
                  onClick={() =>
                    setPrediction((p) => ({ ...p, declaredIdeologyId: null }))
                  }
                >
                  {isPt ? 'Remover' : 'Clear'}
                </button>
              </div>
            )}

            <ul className="e-pred-list">
              {filteredIdeologies.map((ideo) => {
                const isSelected = prediction.declaredIdeologyId === ideo.id;
                const color = resolveIdeologyColor(ideo.category);
                return (
                  <li key={ideo.id}>
                    <button
                      type="button"
                      className={isSelected ? 'e-pred-opt is-selected' : 'e-pred-opt'}
                      aria-pressed={isSelected}
                      onClick={() => selectIdeology(ideo.id, ideo.category)}
                    >
                      <span className="e-pred-opt-title">
                        <i style={{ background: `var(--i-${color.key}, ${color.base})` }} aria-hidden="true" />
                        <strong>{ideo.name}</strong>
                      </span>
                      <span className="e-pred-opt-meta">{ideo.category}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="e-pred-bay" aria-labelledby="pred-people-head">
            <div className="e-pred-bay-head">
              <span className="e-pred-step">
                {isPt
                  ? `02 / LIDERANÇAS & PENSADORES (${selectedPeople.length}/${MAX_LIKED_PERSONALITIES})`
                  : `02 / LEADERS & THINKERS (${selectedPeople.length}/${MAX_LIKED_PERSONALITIES})`}
              </span>
              <h2 id="pred-people-head">
                {isPt
                  ? 'Pessoas e pensadores que você admira'
                  : 'Figures & thinkers you admire'}
              </h2>
              <p>
                {isPt
                  ? 'Selecione até 5 lideranças históricas, atuais, economistas ou filósofos para testar sua afinidade real.'
                  : 'Pick up to 5 political leaders, economists, or philosophers to test your real alignment.'}
              </p>
            </div>

            <div className="e-pred-search-wrap">
              <svg className="e-pred-search-ico" viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <input
                type="search"
                className="e-pred-input"
                value={personQuery}
                onChange={(e) => setPersonQuery(e.target.value)}
                placeholder={
                  isPt
                    ? 'Buscar líder, pensador ou economista (ex: Keynes, Hayek, Locke)...'
                    : 'Search leader, thinker, or economist (e.g. Keynes, Hayek, Locke)...'
                }
                aria-label={isPt ? 'Buscar personalidade' : 'Search personality'}
              />
            </div>

            {selectedPeople.length > 0 && (
              <div className="e-pred-chips" aria-label={isPt ? 'Personalidades selecionadas' : 'Selected figures'}>
                {selectedPeople.map((person) => {
                  const src = resolvePersonalityImageSrc(person.imagePath);
                  return (
                    <button
                      key={person.id}
                      type="button"
                      className="e-pred-chip"
                      onClick={() => togglePerson(person.id)}
                      title={isPt ? 'Clique para remover' : 'Click to remove'}
                    >
                      <span className="e-pred-chip-avatar">
                        {src ? (
                          <img src={src} alt="" onError={retryLocalAsset} />
                        ) : (
                          <span>{personalityInitials(person.name)}</span>
                        )}
                      </span>
                      <span>{person.name}</span>
                      <span className="e-pred-chip-x" aria-hidden="true">×</span>
                    </button>
                  );
                })}
              </div>
            )}

            <ul className="e-pred-list is-people">
              {suggestedPersonalities.map((person) => {
                const isSelected = prediction.likedPersonalityIds.includes(person.id);
                const full = !isSelected && prediction.likedPersonalityIds.length >= MAX_LIKED_PERSONALITIES;
                const src = resolvePersonalityImageSrc(person.imagePath);
                return (
                  <li key={person.id}>
                    <button
                      type="button"
                      disabled={full}
                      className={isSelected ? 'e-pred-opt is-selected' : 'e-pred-opt'}
                      aria-pressed={isSelected}
                      onClick={() => togglePerson(person.id)}
                    >
                      <span className="e-pred-opt-person">
                        <span className="e-pred-avatar">
                          {src ? (
                            <img src={src} alt="" loading="lazy" onError={retryLocalAsset} />
                          ) : (
                            <span>{personalityInitials(person.name)}</span>
                          )}
                        </span>
                        <span>
                          <strong>{person.name}</strong>
                          <small>{person.role}</small>
                        </span>
                      </span>
                      <span className="e-pred-opt-check">
                        {isSelected ? (isPt ? 'Adicionada' : 'Added') : '+'}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>

        <footer className="e-pred-actions">
          <div className="e-pred-status">
            <span>
              {anyChosen
                ? isPt
                  ? `REGISTRADO: ${selectedIdeology?.name ?? prediction.declaredSpectrum ?? 'Nenhum espectro'} · ${selectedPeople.length} ${selectedPeople.length === 1 ? 'figura' : 'figuras'}`
                  : `DECLARED: ${selectedIdeology?.name ?? prediction.declaredSpectrum ?? 'No spectrum'} · ${selectedPeople.length} ${selectedPeople.length === 1 ? 'figure' : 'figures'}`
                : isPt
                ? 'NENHUMA EXPECTATIVA SELECIONADA AINDA'
                : 'NO EXPECTATION SELECTED YET'}
            </span>
          </div>
          <div className="e-pred-action-btns">
            <button
              type="button"
              className="e-btn e-btn-ghost"
              onClick={() => onContinue(null)}
            >
              {isPt ? 'Pular etapa' : 'Skip step'}
            </button>
            <VenomButton
              className="e-btn e-btn-primary"
              onClick={() => onContinue(anyChosen ? prediction : null)}
            >
              {anyChosen
                ? isPt
                  ? 'Salvar declaração e iniciar quiz'
                  : 'Save declaration & start quiz'
                : isPt
                ? 'Iniciar quiz agora'
                : 'Start quiz now'}
              <ArrowIcon />
            </VenomButton>
          </div>
        </footer>
      </div>
    </section>
  );
}
