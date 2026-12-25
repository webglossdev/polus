import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useScrollReveal } from '../../hooks/useScrollReveal';
import { HOME_AXES } from '../../data/homeAxes';
import { LANG, langPrefix, t } from '../../i18n';
import { ApiError, fetchCompareCatalog, fetchCompareProfiles } from '../../services/quizApi';
import type { CompareItem, CompareProfiles } from '../../types/quiz';
import {
  compareUrl,
  MAX_COMPARE,
  MIN_COMPARE,
  parseCompareUrl,
  refKey,
  serializeCompareItems,
  type CompareRef
} from '../../utils/compareUrl';
import { compassPoints } from '../../utils/politicalCompass';
import { ArrowIcon, Logo, SiteFooter } from '../editorial/primitives';
import { Radar13D } from '../editorial/Radar13D';
import { AXIS_PILLARS } from '../../utils/axisPillars';
import { AtlasDropdown, BREADCRUMB_HOME, HowItWorksLink, LangToggle, MenuButton, NavLinks } from '../editorial/SiteNav';
import { CompareSearchField, ProfileFace, searchItems } from '../results/CompareSection';
import { CompassChart, SocialStrip, compassOutlines, socialStripCells } from '../results/PoliticalCompassSection';
import { PARTIES_ENABLED } from '../../utils/partyLogos';
import { CompareAxes, profileColor } from './CompareAxes';
import { CompareCountries, CompareIdeologies, CompareParties } from './CompareNearby';
import { CompareSignature } from './CompareSignature';
import { buildDetail, usePairResults, usePairShare } from './PairDetail';
import { SharePhoneStage } from '../results/SharePhoneStage';
import type { PersonResult } from '../../utils/peopleCompare';
import { colorOf, PROFILE_COLORS, spectrumColor } from './profileColors';

const INITIAL = typeof window === 'undefined' ? { refs: [], religion: null } : parseCompareUrl(window.location.search);

type ComparePreset = {
  id: string;
  label: { pt: string; en: string };
  title: { pt: string; en: string };
  refs: CompareRef[];
};

const COMPARE_PRESETS: ComparePreset[] = [
  {
    id: 'marx-hayek',
    label: { pt: 'Personalidades', en: 'Figures' },
    title: { pt: 'Karl Marx × Friedrich Hayek', en: 'Karl Marx × Friedrich Hayek' },
    refs: [{ type: 'personality', id: 'karl-marx' }, { type: 'personality', id: 'hayek' }]
  },
  {
    id: 'socdem-libclass',
    label: { pt: 'Ideologias', en: 'Ideologies' },
    title: { pt: 'Social-Democracia × Liberalismo Clássico', en: 'Social Democracy × Classical Liberalism' },
    refs: [{ type: 'ideology', id: 'social-democracia' }, { type: 'ideology', id: 'liberalismo-classico' }]
  },
  {
    id: 'br-se',
    label: { pt: 'Países', en: 'Countries' },
    title: { pt: 'Brasil × Suécia', en: 'Brazil × Sweden' },
    refs: [{ type: 'country', id: 'brasil' }, { type: 'country', id: 'suecia' }]
  },
  {
    id: 'locke-rousseau',
    label: { pt: 'Filosofia Política', en: 'Political Philosophy' },
    title: { pt: 'John Locke × Jean-Jacques Rousseau', en: 'John Locke × Jean-Jacques Rousseau' },
    refs: [{ type: 'personality', id: 'john-locke' }, { type: 'personality', id: 'rousseau' }]
  }
];

type Status = 'idle' | 'loading' | 'ready' | 'notFound' | 'error';

/**
 * /compare: de 2 a 3 perfis do catálogo lado a lado (12 eixos, bússola e compatibilidade entre pares).
 * Fica numa rota própria para o catálogo só carregar aqui, e não na página de resultados.
 */
export function ComparePage() {
  const axes = useMemo(() => HOME_AXES.map((axis) => ({ ...axis, ...(t.homeAxes[axis.id] ?? {}) })), []);
  const religion = INITIAL.religion;
  const [refs, setRefs] = useState<CompareRef[]>(() =>
    INITIAL.refs.length > 0 ? INITIAL.refs : COMPARE_PRESETS[0].refs
  );
  const [catalog, setCatalog] = useState<CompareItem[] | null>(null);
  const [catalogError, setCatalogError] = useState(false);
  const catalogRequested = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  // Depois de escolher ou remover um perfil o elemento em foco some; o foco volta para a busca
  // (ou para o título, quando a busca some por já haver 3 perfis).
  const restoreFocus = useRef(false);
  const [query, setQuery] = useState('');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [data, setData] = useState<{ key: string; profiles: CompareProfiles } | null>(null);
  const [status, setStatus] = useState<Status>('idle');
  const requestRef = useRef(0);
  const key = serializeCompareItems(refs);

  useEffect(() => {
    document.documentElement.lang = t.htmlLang;
    document.title = t.comparePageDocTitle;
    const desc = document.querySelector('meta[name="description"]');
    if (desc) {
      desc.setAttribute(
        'content',
        LANG === 'pt'
          ? 'Compare 2 ou 3 ideologias, personalidades políticas, países ou partidos lado a lado nos 13 eixos e na bússola política.'
          : 'Compare 2 or 3 political ideologies, figures, countries, or parties side by side across 13 axes and the political compass.'
      );
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey) return;
      const tag = (event.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (inputRef.current) {
        event.preventDefault();
        inputRef.current.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // O catálogo (mais de mil perfis) só é baixado quando faz falta: ao usar a busca, para dar nome
  // a um perfil sozinho (antes de haver comparação) ou para apontar qual id do link não existe.
  const loadCatalog = () => {
    if (catalogRequested.current) return;
    catalogRequested.current = true;
    setCatalogError(false);
    fetchCompareCatalog(religion)
      .then(setCatalog)
      .catch(() => {
        catalogRequested.current = false;
        setCatalogError(true);
      });
  };

  // Depois de uma falha só a busca tenta de novo (ao focar ou digitar), para não repetir sem parar.
  useEffect(() => {
    if (!catalogError && (refs.length < MIN_COMPARE || status === 'notFound')) loadCatalog();
  });

  useEffect(() => {
    if (!restoreFocus.current) return;
    restoreFocus.current = false;
    (inputRef.current ?? headingRef.current)?.focus();
  }, [refs]);

  // O link sempre reflete a comparação na tela, para recarregar ou compartilhar.
  useEffect(() => {
    window.history.replaceState(null, '', compareUrl(refs, religion, LANG));
  }, [refs, religion]);

  useEffect(() => {
    if (refs.length === 0) {
      // Invalida uma busca ainda em andamento, que não vale mais para o conjunto atual.
      requestRef.current += 1;
      setStatus('idle');
      return;
    }
    if (data?.key === key) {
      setStatus('ready');
      return;
    }
    const request = ++requestRef.current;
    setStatus('loading');
    fetchCompareProfiles(refs)
      .then((profiles) => {
        if (request !== requestRef.current) return;
        setData({ key, profiles });
        setStatus('ready');
      })
      .catch((err: unknown) => {
        if (request !== requestRef.current) return;
        setStatus(err instanceof ApiError && err.status === 404 ? 'notFound' : 'error');
      });
    // `data` fica de fora de propósito: só uma troca no conjunto escolhido dispara uma nova busca.
  }, [key]);

  // Nome, retrato e legenda de cada perfil: da resposta da comparação ou, antes dela, do catálogo.
  const itemFor = (ref: CompareRef): CompareItem | null =>
    data?.profiles.profiles.find((profile) => refKey(profile.item) === refKey(ref))?.item ??
    catalog?.find((item) => refKey(item) === refKey(ref)) ??
    null;

  // Cor do espectro de cada perfil escolhido (o vetor vem da API; até lá vale a cor da posição).
  const refColor = (ref: CompareRef, index: number): string =>
    spectrumColor(data?.profiles.profiles.find((profile) => refKey(profile.item) === refKey(ref))?.vector, PROFILE_COLORS[index]);

  const chosen = new Set(refs.map(refKey));
  const options = catalog ? searchItems(catalog.filter((item) => !chosen.has(refKey(item))), query) : [];
  // Enquanto a nova comparação carrega, a anterior continua na tela (esmaecida) em vez de sumir.
  const shown = refs.length >= MIN_COMPARE && data && (status === 'ready' || status === 'loading') ? data.profiles : null;

  // Com dois perfis a página é a da comparação entre pessoas: o mesmo endpoint dos resultados traz países,
  // personalidades, partidos e valores de cada um. Com três, ficam as seções do catálogo.
  const pair = shown && shown.profiles.length === 2 ? shown : null;
  const pairPeople = useMemo<[PersonResult, PersonResult] | null>(
    () =>
      pair
        ? ([pair.profiles[0], pair.profiles[1]].map((profile) => ({
            values: axes.map((axis) => profile.vector[axis.id] ?? 50),
            religion: null
          })) as [PersonResult, PersonResult])
        : null,
    [pair, axes]
  );
  const pairLoaded = usePairResults(pairPeople);
  useScrollReveal(true, [pairLoaded.loaded, shown]);
  const firstName = pair?.profiles[0].item.name ?? '';
  const secondName = pair?.profiles[1].item.name ?? '';
  // Estável entre renders: o cartão de compartilhamento só é refeito quando os dados mudam de verdade.
  const pairNames = useMemo<[string, string]>(() => [firstName, secondName], [firstName, secondName]);
  const { actions: shareActions, stage } = usePairShare(pairLoaded.loaded, pair, pairNames, pairPeople, axes);
  const detail = pair && pairPeople && pairLoaded.loaded ? buildDetail(pairLoaded.loaded, pair, pairNames, pairPeople) : null;

  const add = (item: CompareItem) => {
    restoreFocus.current = true;
    setRefs((current) => (current.length >= MAX_COMPARE ? current : [...current, { type: item.type, id: item.id }]));
    setQuery('');
  };
  const remove = (ref: CompareRef) => {
    restoreFocus.current = true;
    setRefs((current) => current.filter((other) => refKey(other) !== refKey(ref)));
  };

  const home = langPrefix(LANG) || '/';

  return (
    <div className="app-shell" data-screen="compare">
      <a className="skip-link" href="#conteudo-principal">
        {t.skipToContent}
      </a>
      <header className="ed e-nav e-cmpp-nav">
        <div className="e-wrap">
          <Logo href={home} />
          <NavLinks open={isMenuOpen} onClose={() => setIsMenuOpen(false)}>
            <HowItWorksLink />
            <a href={`${home}#guia-eixos`}>{LANG === 'pt' ? 'Eixos' : 'Axes'}</a>
            <a aria-current="page">{t.navCompare}</a>
            <AtlasDropdown showCompare={false} />
          </NavLinks>
          <div className="e-nav-actions">
            <LangToggle />
            <a className="e-btn e-btn-nav-cta e-btn-sm" href={home}>
              {t.navStart} <ArrowIcon />
            </a>
          </div>
          <MenuButton open={isMenuOpen} onToggle={() => setIsMenuOpen((open) => !open)} />
        </div>
      </header>

      <main className="ed e-res e-cmpp" id="conteudo-principal" tabIndex={-1}>
        <div className={shown ? 'e-wrap e-res-grid' : 'e-wrap e-res-grid e-res-grid--single'}>
          <div className="e-res-main">
            <header className="e-res-head">
              <div className="e-crumb-row">
                <nav className="e-crumb" aria-label="Breadcrumb">
                  <a href={home}>{BREADCRUMB_HOME[LANG]}</a>
                  <span aria-hidden="true">/</span>
                  <span>{t.navCompare}</span>
                </nav>
                <span className="e-crumb-tag">{LANG === 'pt' ? 'MATRIZ 13D' : '13D MATRIX'}</span>
              </div>
              <div className="e-cmp-head-row">
                <h1>{t.comparePageTitle}</h1>
                {detail && shareActions('e-actions e-ppl-share')}
              </div>
            </header>

            <section className="e-panel" id="cmp-perfis">
              <h2 className="sr-only" ref={headingRef} tabIndex={-1}>
                {t.comparePageProfilesTitle}
              </h2>
              {refs.length > 0 && (
                <ul className="e-cp-cards">
                  {refs.map((ref, index) => {
                    const item = itemFor(ref);
                    const name = item?.name ?? ref.id;
                    return (
                      <li className="e-cp-card" key={refKey(ref)} style={profileColor(refColor(ref, index))}>
                        <button
                          className="e-cp-remove"
                          type="button"
                          aria-label={t.comparePageRemoveAria(name)}
                          title={t.comparePageRemove}
                          onClick={() => remove(ref)}
                        >
                          <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M6 6l12 12M18 6 6 18" />
                          </svg>
                        </button>
                        <span className="e-cmpp-ring e-cp-face">
                          {item ? <ProfileFace item={item} className="e-avatar" /> : <span className="e-avatar e-cmp-dot" aria-hidden="true" />}
                        </span>
                        <div className="e-cp-text">
                          <span className="e-cp-type">{t.compareTypeLabels[ref.type]}</span>
                          <strong>{name}</strong>
                          {!item && status === 'notFound' && catalog && <small>{t.comparePageUnknown}</small>}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}

              {refs.length < MAX_COMPARE && (
                <div className="e-cmp-bar">
                  <div className="e-cmp-search-shell">
                    <svg className="e-cmp-search-ico" viewBox="0 0 24 24" aria-hidden="true">
                      <circle cx="11" cy="11" r="7" />
                      <path d="m20 20-3.5-3.5" />
                    </svg>
                    <CompareSearchField
                      listId="e-cmpp-options"
                      query={query}
                      options={options}
                      showEmpty={Boolean(catalog) && query.trim().length > 0 && options.length === 0}
                      inputRef={inputRef}
                      onFocus={loadCatalog}
                      onQueryChange={(value) => {
                        loadCatalog();
                        setQuery(value);
                      }}
                      onChoose={add}
                    />
                    <kbd className="e-cmp-kbd" aria-hidden="true">/</kbd>
                  </div>
                </div>
              )}
              <div className="e-cmp-quick-presets" aria-label={LANG === 'pt' ? 'Comparações rápidas' : 'Quick comparisons'}>
                {COMPARE_PRESETS.map((preset) => {
                  const isActive = serializeCompareItems(preset.refs) === key;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      className={isActive ? 'e-cmp-preset-pill is-active' : 'e-cmp-preset-pill'}
                      onClick={() => {
                        setQuery('');
                        setRefs(preset.refs);
                      }}
                    >
                      <span>{LANG === 'pt' ? preset.label.pt : preset.label.en}</span>
                      <strong>{LANG === 'pt' ? preset.title.pt : preset.title.en}</strong>
                    </button>
                  );
                })}
              </div>
              {refs.length < MIN_COMPARE && (
                <div className="e-cmp-workbench">
                  <div className="e-cmp-slots" aria-hidden="true">
                    <div className={refs[0] ? 'e-cmp-slot is-filled' : 'e-cmp-slot'}>
                      <span>{refs[0] ? `01 / ${t.compareTypeLabels[refs[0].type].toUpperCase()}` : (LANG === 'pt' ? '01 / PERFIL A' : '01 / PROFILE A')}</span>
                      <b>{refs[0] ? (itemFor(refs[0])?.name ?? refs[0].id) : (LANG === 'pt' ? 'Selecione o primeiro perfil na busca' : 'Pick first profile above')}</b>
                    </div>
                    <div className="e-cmp-vs">VS</div>
                    <div className="e-cmp-slot">
                      <span>02 / {LANG === 'pt' ? 'PERFIL B' : 'PROFILE B'}</span>
                      <b>{LANG === 'pt' ? 'Adicione um segundo perfil para cruzar 13 eixos' : 'Add a second profile to intersect all 13 axes'}</b>
                    </div>
                  </div>
                  <div className="e-cmp-empty-grid" aria-hidden="true">
                    <div className="e-cmp-empty-cell">
                      <span>{LANG === 'pt' ? '01 · 13 EIXOS' : '01 · 13 AXES'}</span>
                      <strong>{LANG === 'pt' ? 'Barras espelhadas' : 'Mirrored axis bars'}</strong>
                      <small>{LANG === 'pt' ? 'Distância exata por dimensão política.' : 'Exact distance on each dimension.'}</small>
                    </div>
                    <div className="e-cmp-empty-cell">
                      <span>{LANG === 'pt' ? '02 · AFINIDADE' : '02 · OVERLAP'}</span>
                      <strong>{LANG === 'pt' ? 'Convergência global' : 'Global convergence'}</strong>
                      <small>{LANG === 'pt' ? 'Compatibilidade vetorial combinada.' : 'Combined vector compatibility.'}</small>
                    </div>
                    <div className="e-cmp-empty-cell">
                      <span>{LANG === 'pt' ? '03 · CONTRASTE' : '03 · GAPS'}</span>
                      <strong>{LANG === 'pt' ? 'Maiores divergências' : 'Largest divergences'}</strong>
                      <small>{LANG === 'pt' ? 'Onde os dois perfis mais se afastam.' : 'Where both profiles diverge most.'}</small>
                    </div>
                    <div className="e-cmp-empty-cell">
                      <span>{LANG === 'pt' ? '04 · CATÁLOGO' : '04 · CROSS-TYPE'}</span>
                      <strong>{LANG === 'pt' ? 'Perfis cruzados' : 'Cross-catalog'}</strong>
                      <small>{LANG === 'pt' ? 'Ideologias, países, líderes e partidos.' : 'Ideologies, nations, figures & parties.'}</small>
                    </div>
                  </div>
                  <p className="e-cmp-presets-label">
                    {LANG === 'pt' ? 'EXEMPLOS PRONTOS · CLIQUE PARA COMPARAR' : 'READY COMPARISONS · ONE CLICK TO LOAD'}
                  </p>
                  <div className="e-cmp-presets">
                    {COMPARE_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        className="e-cmp-preset"
                        onClick={() => {
                          setQuery('');
                          setRefs(preset.refs);
                        }}
                      >
                        <span className="e-cmp-preset-kind">{LANG === 'pt' ? preset.label.pt : preset.label.en}</span>
                        <strong>{LANG === 'pt' ? preset.title.pt : preset.title.en}</strong>
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {refs.length >= MAX_COMPARE && <p className="e-cmp-empty">{t.comparePageFull}</p>}
              {status === 'loading' && <p className="e-cmp-empty" role="status">{t.compareLoading}</p>}
              {status === 'notFound' && <p className="inline-error" role="alert">{t.comparePageNotFound}</p>}
              {(status === 'error' || catalogError) && <p className="inline-error" role="alert">{t.compareLoadError}</p>}
            </section>

            {shown && (
              <div className="e-cmpp-results" aria-busy={status === 'loading'}>
                <CompareResults profiles={shown} axes={axes} nearby={detail?.nearby} tags={Boolean(pair)} />
              </div>
            )}

            {detail && stage && <SharePhoneStage id="cmp-cartao" title={t.sharePreviewCompareTitle} {...stage} />}

            {detail && shareActions('e-actions')}
          </div>

          {shown && (
            <aside className="e-side" aria-label={t.navOnThisPage}>
              <CompareNav data={shown} middle={detail?.nav} />
            </aside>
          )}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

export type NavSection = { id: string; label: () => string };

/** Índice lateral da página, no mesmo molde do índice dos resultados (com a seção em foco destacada). */
export function CompareNav({ data, middle }: { data: CompareProfiles | null; middle?: NavSection[] }) {
  const sections: NavSection[] = [];
  if (data) {
    sections.push(
      { id: 'cmp-ideologia', label: () => t.comparePageNavIdeologies },
      { id: 'cmp-eixos', label: () => t.comparePageNavAxes },
      { id: 'cmp-assinatura', label: () => t.comparePageNavSignature }
    );
    if (middle) {
      // Comparação entre pessoas: as seções de países, personalidades, partidos e valores vêm de fora.
      sections.push(...middle);
    } else {
      if (data.profiles.some((profile) => profile.nearest?.country)) {
        sections.push({ id: 'cmp-paises', label: () => t.comparePageNavCountries });
      }
      if (PARTIES_ENABLED && data.profiles.some((profile) => profile.nearest?.party)) {
        sections.push({ id: 'cmp-partidos', label: () => t.comparePageNavParties });
      }
    }
    sections.push({ id: 'cmp-bussola', label: () => t.comparePageNavCompass }, { id: 'cmp-pares', label: () => t.comparePageNavCompatibility });
  }
  const ids = sections.map((section) => section.id).join(',');
  const [active, setActive] = useState<string | undefined>(sections[0]?.id);

  useEffect(() => {
    if (!ids) return;
    setActive((current) => (current && ids.split(',').includes(current) ? current : ids.split(',')[0]));
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting);
        if (visible.length > 0) setActive(visible[0].target.id);
      },
      { rootMargin: '-40% 0px -55% 0px' }
    );
    ids.split(',').forEach((id) => {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    });
    return () => observer.disconnect();
  }, [ids]);

  if (sections.length === 0) return null;
  return (
    <nav className="e-panel e-toc" aria-label={t.navOnThisPage}>
      <p>{t.navOnThisPage}</p>
      {sections.map(({ id, label }, index) => (
        <a key={id} href={`#${id}`} className={active === id ? 'e-on' : undefined}>
          <span>{String(index + 1).padStart(2, '0')}</span>
          {label()}
        </a>
      ))}
    </nav>
  );
}

export function CompareResults({ profiles: { profiles, pairs, commonIdeology = null }, axes, nearby, pairsTitle, people = false, tags = people }: { profiles: CompareProfiles; axes: typeof HOME_AXES; nearby?: ReactNode; pairsTitle?: string; people?: boolean; tags?: boolean }) {
  const moralAxis = axes.find((axis) => axis.id === 'moral');
  const itemByKey = new Map(profiles.map((profile) => [refKey(profile.item), profile.item]));
  const points = compassPoints(
    profiles.map((profile, index) => ({
      key: refKey(profile.item),
      label: profile.item.name,
      color: colorOf(profile, index),
      vector: profile.vector
    }))
  ).map((point) => ({ ...point, item: itemByKey.get(point.key)!, outlines: compassOutlines(point.position, moralAxis) }));
  const compassLabel = t.comparePageCompassAria(
    points
      .map(({ label, position }) =>
        t.comparePagePointAria(label, Math.round(position.right), Math.round(position.authoritarian), Math.round(position.traditional))
      )
      .join('; ')
  );
  const face = (item: CompareItem) => <ProfileFace item={item} className="e-compass-img" />;

  return (
    <>
      {profiles.length >= 2 && (
        <section className="e-panel e-cmp-radar-panel" id="cmp-radar">
          <div className="e-cmp-radar-grid">
            <div className="e-cmp-radar-viz">
              <div className="e-cmp-radar-head">
                <p className="e-eyebrow">{LANG === 'pt' ? 'SOBREPOSIÇÃO VETORIAL · 13D' : 'VECTOR OVERLAY · 13D'}</p>
                <h2>{LANG === 'pt' ? 'Radar Cartográfico Comparado' : 'Comparative 13D Radar'}</h2>
                <div className="e-cmp-radar-legend">
                  {profiles.map((prof, idx) => (
                    <span key={`${prof.item.type}:${prof.item.id}`} className={`is-p${idx + 1}`}>
                      {prof.item.name}
                    </span>
                  ))}
                </div>
              </div>
              <Radar13D
                vector={profiles[0].vector}
                compareVector={profiles[1].vector}
                thirdVector={profiles[2]?.vector}
                axes={axes}
                isPt={LANG === 'pt'}
                labelMode="code"
                primaryLabel={profiles[0].item.name}
                compareLabel={profiles[1].item.name}
                thirdLabel={profiles[2]?.item.name}
              />
            </div>
            <div className="e-cmp-pillar-deltas">
              <h3>{LANG === 'pt' ? 'Convergência por Macro-Pilar' : 'Macro-Pillar Convergence'}</h3>
              <ul className="e-cmp-pillar-list">
                {AXIS_PILLARS.map((pillar) => {
                  const meanGap =
                    pillar.axisIds.reduce((acc, axId) => {
                      const vals = profiles.map((p) => p.vector[axId] ?? 50);
                      return acc + (Math.max(...vals) - Math.min(...vals));
                    }, 0) / pillar.axisIds.length;
                  const affinity = Math.round(Math.max(0, 100 - meanGap));
                  return (
                    <li key={pillar.id} className="e-cmp-pillar-row">
                      <div className="e-cmp-pillar-top">
                        <span>{`${pillar.roman}. ${LANG === 'pt' ? pillar.labelPt : pillar.labelEn}`}</span>
                        <b>{affinity}%</b>
                      </div>
                      <div className="e-cmp-pillar-track" aria-hidden="true">
                        <span style={{ width: `${affinity}%` }} />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </section>
      )}
      <CompareIdeologies profiles={profiles} common={commonIdeology} />
      <CompareAxes axes={axes} profiles={profiles} tags={tags} />
      <CompareSignature axes={axes} profiles={profiles} people={people} />
      {nearby ?? (
        <>
          <CompareCountries profiles={profiles} />
          {PARTIES_ENABLED && <CompareParties profiles={profiles} />}
        </>
      )}

      {points.length > 0 && (
        <section className="e-panel e-compass" id="cmp-bussola">
          <h2>{t.compassTitle}</h2>
          <div className="e-compass-body">
            <CompassChart
              ariaLabel={compassLabel}
              markers={points.map((point) => ({
                key: point.key,
                left: point.position.right,
                top: 100 - point.position.authoritarian,
                face: face(point.item),
                outline: point.outlines.region,
                title: point.label
              }))}
            />

            <div className="e-compass-read">
              <ul className="e-cmpp-legend" aria-label={t.comparePageLegendAria}>
                {points.map((point) => (
                  <li key={point.key}>
                    <span className="e-compass-x e-compass-face is-static" style={{ '--oc': point.outlines.region } as CSSProperties}>
                      {face(point.item)}
                    </span>
                    {point.label}
                  </li>
                ))}
              </ul>
              <SocialStrip
                cells={socialStripCells(moralAxis)}
                markers={points.map((point) => ({
                  key: point.key,
                  left: point.position.traditional,
                  face: face(point.item),
                  outline: point.outlines.social,
                  title: point.label
                }))}
              />
            </div>
          </div>
        </section>
      )}

      <section className="e-panel" id="cmp-pares">
        <h2>{pairsTitle ?? t.comparePagePairsTitle}</h2>
        <ul className="e-cp-pairs">
          {pairs.map((pair) => {
            const first = profiles[pair.first].item;
            const second = profiles[pair.second].item;
            const value = Math.round(pair.compatibility);
            const colors = `${colorOf(profiles[pair.first], pair.first)}, ${colorOf(profiles[pair.second], pair.second)}`;
            return (
              <li className="e-cp-pair" key={`${pair.first}-${pair.second}`}>
                <span className="e-cp-duo">
                  <span className="e-cmpp-ring" style={profileColor(colorOf(profiles[pair.first], pair.first))}>
                    <ProfileFace item={first} className="e-avatar" />
                  </span>
                  <span className="e-cmpp-ring" style={profileColor(colorOf(profiles[pair.second], pair.second))}>
                    <ProfileFace item={second} className="e-avatar" />
                  </span>
                </span>
                <div className="e-cp-pair-main">
                  <strong>
                    {first.name} <span aria-hidden="true">×</span> {second.name}
                  </strong>
                  <span className="e-cp-meter" role="img" aria-label={t.compatibilityAria(String(value))}>
                    <i style={{ width: `${value}%`, background: `linear-gradient(90deg, ${colors})` }} />
                  </span>
                </div>
                <p className="e-cp-pair-pct">
                  {value}
                  <small>%</small>
                </p>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
