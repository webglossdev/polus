import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useScrollReveal } from '../../hooks/useScrollReveal';
import { HOME_AXES } from '../../data/homeAxes';
import { LANG, langPrefix, t, type Lang } from '../../i18n';
import { pickLocale, resolveLang7 } from '../../i18n/pickLocale';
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
import { AXIS_PILLARS, getPillarText } from '../../utils/axisPillars';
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
  label: Record<Lang, string>;
  title: Record<Lang, string>;
  refs: CompareRef[];
};

const COMPARE_PRESETS: ComparePreset[] = [
  {
    id: 'marx-hayek',
    label: {
      pt: 'Personalidades',
      en: 'Figures',
      es: 'Figuras',
      de: 'Persönlichkeiten',
      it: 'Figure',
      ru: 'Личности',
      fr: 'Figures'
    },
    title: {
      pt: 'Karl Marx × Friedrich Hayek',
      en: 'Karl Marx × Friedrich Hayek',
      es: 'Karl Marx × Friedrich Hayek',
      de: 'Karl Marx × Friedrich Hayek',
      it: 'Karl Marx × Friedrich Hayek',
      ru: 'Карл Маркс × Фридрих Хайек',
      fr: 'Karl Marx × Friedrich Hayek'
    },
    refs: [{ type: 'personality', id: 'karl-marx' }, { type: 'personality', id: 'hayek' }]
  },
  {
    id: 'socdem-libclass',
    label: {
      pt: 'Ideologias',
      en: 'Ideologies',
      es: 'Ideologías',
      de: 'Ideologien',
      it: 'Ideologie',
      ru: 'Идеологии',
      fr: 'Idéologies'
    },
    title: {
      pt: 'Social-Democracia × Liberalismo Clássico',
      en: 'Social Democracy × Classical Liberalism',
      es: 'Socialdemocracia × Liberalismo Clásico',
      de: 'Sozialdemokratie × Klassischer Liberalismus',
      it: 'Socialdemocrazia × Liberalismo Classico',
      ru: 'Социал-демократия × Классический либерализм',
      fr: 'Social-démocratie × Libéralisme classique'
    },
    refs: [{ type: 'ideology', id: 'social-democracia' }, { type: 'ideology', id: 'liberalismo-classico' }]
  },
  {
    id: 'br-se',
    label: {
      pt: 'Países',
      en: 'Countries',
      es: 'Países',
      de: 'Länder',
      it: 'Paesi',
      ru: 'Страны',
      fr: 'Pays'
    },
    title: {
      pt: 'Brasil × Suécia',
      en: 'Brazil × Sweden',
      es: 'Brasil × Suecia',
      de: 'Brasilien × Schweden',
      it: 'Brasile × Svezia',
      ru: 'Бразилия × Швеция',
      fr: 'Brésil × Suède'
    },
    refs: [{ type: 'country', id: 'brasil' }, { type: 'country', id: 'suecia' }]
  },
  {
    id: 'locke-rousseau',
    label: {
      pt: 'Filosofia Política',
      en: 'Political Philosophy',
      es: 'Filosofía Política',
      de: 'Politische Philosophie',
      it: 'Filosofia Politica',
      ru: 'Политическая философия',
      fr: 'Philosophie politique'
    },
    title: {
      pt: 'John Locke × Jean-Jacques Rousseau',
      en: 'John Locke × Jean-Jacques Rousseau',
      es: 'John Locke × Jean-Jacques Rousseau',
      de: 'John Locke × Jean-Jacques Rousseau',
      it: 'John Locke × Jean-Jacques Rousseau',
      ru: 'Джон Локк × Жан-Жак Руссо',
      fr: 'John Locke × Jean-Jacques Rousseau'
    },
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
        pickLocale({
          pt: 'Compare 2 ou 3 ideologias, personalidades políticas, países ou partidos lado a lado nos 13 eixos e na bússola política.',
          en: 'Compare 2 or 3 political ideologies, figures, countries, or parties side by side across 13 axes and the political compass.',
          es: 'Compara 2 o 3 ideologías, figuras políticas, países o partidos lado a lado en los 13 ejes y la brújula política.',
          de: 'Vergleiche 2 oder 3 Ideologien, Persönlichkeiten, Länder oder Parteien entlang aller 13 Achsen und im Kompass.',
          it: 'Confronta 2 o 3 ideologie, figure politiche, paesi o partiti fianco a fianco sui 13 assi e nella bussola politica.',
          ru: 'Сравните 2 или 3 идеологии, политиков, страны или партии по 13 осям и на политическом компасе.',
          fr: 'Comparez 2 ou 3 idéologies, figures politiques, pays ou partis côte à côte sur 13 axes et la boussole.'
        })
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
  const lang7 = resolveLang7(LANG);
  const ui = pickLocale(
    {
      pt: {
        axesNav: 'Eixos',
        matrixTag: 'MATRIZ 13D',
        quickAria: 'Comparações rápidas',
        profileA: '01 / PERFIL A',
        pickA: 'Selecione o primeiro perfil na busca',
        profileB: 'PERFIL B',
        pickB: 'Adicione um segundo perfil para cruzar 13 eixos',
        c1Head: '01 · 13 EIXOS',
        c1Title: 'Barras espelhadas',
        c1Desc: 'Distância exata por dimensão política.',
        c2Head: '02 · AFINIDADE',
        c2Title: 'Convergência global',
        c2Desc: 'Compatibilidade vetorial combinada.',
        c3Head: '03 · CONTRASTE',
        c3Title: 'Maiores divergências',
        c3Desc: 'Onde os dois perfis mais se afastam.',
        c4Head: '04 · CATÁLOGO',
        c4Title: 'Perfis cruzados',
        c4Desc: 'Ideologias, países, líderes e partidos.',
        presetsLabel: 'EXEMPLOS PRONTOS · CLIQUE PARA COMPARAR'
      },
      en: {
        axesNav: 'Axes',
        matrixTag: '13D MATRIX',
        quickAria: 'Quick comparisons',
        profileA: '01 / PROFILE A',
        pickA: 'Pick first profile above',
        profileB: 'PROFILE B',
        pickB: 'Add a second profile to intersect all 13 axes',
        c1Head: '01 · 13 AXES',
        c1Title: 'Mirrored axis bars',
        c1Desc: 'Exact distance on each dimension.',
        c2Head: '02 · OVERLAP',
        c2Title: 'Global convergence',
        c2Desc: 'Combined vector compatibility.',
        c3Head: '03 · GAPS',
        c3Title: 'Largest divergences',
        c3Desc: 'Where both profiles diverge most.',
        c4Head: '04 · CROSS-TYPE',
        c4Title: 'Cross-catalog',
        c4Desc: 'Ideologies, nations, figures & parties.',
        presetsLabel: 'READY COMPARISONS · ONE CLICK TO LOAD'
      },
      es: {
        axesNav: 'Ejes',
        matrixTag: 'MATRIZ 13D',
        quickAria: 'Comparaciones rápidas',
        profileA: '01 / PERFIL A',
        pickA: 'Elige el primer perfil arriba',
        profileB: 'PERFIL B',
        pickB: 'Añade un segundo perfil para cruzar 13 ejes',
        c1Head: '01 · 13 EJES',
        c1Title: 'Barras enfrentadas',
        c1Desc: 'Distancia exacta por dimensión política.',
        c2Head: '02 · AFINIDAD',
        c2Title: 'Convergencia global',
        c2Desc: 'Compatibilidad vectorial combinada.',
        c3Head: '03 · CONTRASTE',
        c3Title: 'Mayores divergencias',
        c3Desc: 'Donde ambos perfiles más se alejan.',
        c4Head: '04 · CATÁLOGO',
        c4Title: 'Cruce entre tipos',
        c4Desc: 'Ideologías, países, figuras y partidos.',
        presetsLabel: 'EJEMPLOS LISTOS · CLIC PARA COMPARAR'
      },
      de: {
        axesNav: 'Achsen',
        matrixTag: '13D-MATRIX',
        quickAria: 'Schnellvergleiche',
        profileA: '01 / PROFIL A',
        pickA: 'Erstes Profil oben auswählen',
        profileB: 'PROFIL B',
        pickB: 'Zweites Profil für 13-Achsen-Vergleich wählen',
        c1Head: '01 · 13 ACHSEN',
        c1Title: 'Gespiegelte Balken',
        c1Desc: 'Exakte Distanz pro Dimension.',
        c2Head: '02 · AFFINITÄT',
        c2Title: 'Globale Konvergenz',
        c2Desc: 'Kombinierte Vektor-Kompatibilität.',
        c3Head: '03 · KONTRAST',
        c3Title: 'Größte Gegensätze',
        c3Desc: 'Wo beide Profile am weitesten auseinanderliegen.',
        c4Head: '04 · KATALOG',
        c4Title: 'Katalogübergreifend',
        c4Desc: 'Ideologien, Länder, Personen & Parteien.',
        presetsLabel: 'BEISPIELE · MIT EINEM KLICK LADEN'
      },
      it: {
        axesNav: 'Assi',
        matrixTag: 'MATRICE 13D',
        quickAria: 'Confronti rapidi',
        profileA: '01 / PROFILO A',
        pickA: 'Seleziona il primo profilo qui sopra',
        profileB: 'PROFILO B',
        pickB: 'Aggiungi un secondo profilo su 13 assi',
        c1Head: '01 · 13 ASSI',
        c1Title: 'Barre specchiate',
        c1Desc: 'Distanza esatta su ogni dimensione.',
        c2Head: '02 · AFFINITÀ',
        c2Title: 'Convergenza globale',
        c2Desc: 'Compatibilità vettoriale combinata.',
        c3Head: '03 · CONTRASTO',
        c3Title: 'Maggiori divergenze',
        c3Desc: 'Dove i due profili divergono di più.',
        c4Head: '04 · CATALOGO',
        c4Title: 'Confronto incrociato',
        c4Desc: 'Ideologie, paesi, figure e partiti.',
        presetsLabel: 'ESEMPI PRONTI · CLICCA PER CONFRONTARE'
      },
      ru: {
        axesNav: 'Оси',
        matrixTag: 'МАТРИЦА 13D',
        quickAria: 'Быстрые сравнения',
        profileA: '01 / ПРОФИЛЬ A',
        pickA: 'Выберите первый профиль выше',
        profileB: 'ПРОФИЛЬ B',
        pickB: 'Добавьте второй профиль для сравнения по 13 осям',
        c1Head: '01 · 13 ОСЕЙ',
        c1Title: 'Зеркальные шкалы',
        c1Desc: 'Точная дистанция по каждому измерению.',
        c2Head: '02 · БЛИЗОСТЬ',
        c2Title: 'Общее сближение',
        c2Desc: 'Совокупная векторная совместимость.',
        c3Head: '03 · КОНТРАСТ',
        c3Title: 'Главные расхождения',
        c3Desc: 'Где профили расходятся сильнее всего.',
        c4Head: '04 · КАТАЛОГ',
        c4Title: 'Сквозной каталог',
        c4Desc: 'Идеологии, страны, деятели и партии.',
        presetsLabel: 'ГОТОВЫЕ ПРИМЕРЫ · НАЖМИТЕ ДЛЯ СРАВНЕНИЯ'
      },
      fr: {
        axesNav: 'Axes',
        matrixTag: 'MATRICE 13D',
        quickAria: 'Comparaisons rapides',
        profileA: '01 / PROFIL A',
        pickA: 'Choisissez le premier profil ci-dessus',
        profileB: 'PROFIL B',
        pickB: 'Ajoutez un second profil pour croiser les 13 axes',
        c1Head: '01 · 13 AXES',
        c1Title: 'Barres en miroir',
        c1Desc: 'Distance exacte sur chaque dimension.',
        c2Head: '02 · AFFINITÉ',
        c2Title: 'Convergence globale',
        c2Desc: 'Compatibilité vectorielle combinée.',
        c3Head: '03 · CONTRASTE',
        c3Title: 'Plus grands écarts',
        c3Desc: 'Là où les deux profils s’éloignent le plus.',
        c4Head: '04 · CATALOGUE',
        c4Title: 'Profils croisés',
        c4Desc: 'Idéologies, pays, figures et partis.',
        presetsLabel: 'EXEMPLES PRÊTS · CLIQUEZ POUR COMPARER'
      }
    },
    lang7
  );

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
            <a href={`${home}#guia-eixos`}>{ui.axesNav}</a>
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
                <span className="e-crumb-tag">{ui.matrixTag}</span>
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
              <div className="e-cmp-quick-presets" aria-label={ui.quickAria}>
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
                      <span>{preset.label[lang7]}</span>
                      <strong>{preset.title[lang7]}</strong>
                    </button>
                  );
                })}
              </div>
              {refs.length < MIN_COMPARE && (
                <div className="e-cmp-workbench">
                  <div className="e-cmp-slots" aria-hidden="true">
                    <div className={refs[0] ? 'e-cmp-slot is-filled' : 'e-cmp-slot'}>
                      <span>{refs[0] ? `01 / ${t.compareTypeLabels[refs[0].type].toUpperCase()}` : ui.profileA}</span>
                      <b>{refs[0] ? (itemFor(refs[0])?.name ?? refs[0].id) : ui.pickA}</b>
                    </div>
                    <div className="e-cmp-vs">VS</div>
                    <div className="e-cmp-slot">
                      <span>02 / {ui.profileB}</span>
                      <b>{ui.pickB}</b>
                    </div>
                  </div>
                  <div className="e-cmp-empty-grid" aria-hidden="true">
                    <div className="e-cmp-empty-cell">
                      <span>{ui.c1Head}</span>
                      <strong>{ui.c1Title}</strong>
                      <small>{ui.c1Desc}</small>
                    </div>
                    <div className="e-cmp-empty-cell">
                      <span>{ui.c2Head}</span>
                      <strong>{ui.c2Title}</strong>
                      <small>{ui.c2Desc}</small>
                    </div>
                    <div className="e-cmp-empty-cell">
                      <span>{ui.c3Head}</span>
                      <strong>{ui.c3Title}</strong>
                      <small>{ui.c3Desc}</small>
                    </div>
                    <div className="e-cmp-empty-cell">
                      <span>{ui.c4Head}</span>
                      <strong>{ui.c4Title}</strong>
                      <small>{ui.c4Desc}</small>
                    </div>
                  </div>
                  <p className="e-cmp-presets-label">{ui.presetsLabel}</p>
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
                        <span className="e-cmp-preset-kind">{preset.label[lang7]}</span>
                        <strong>{preset.title[lang7]}</strong>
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
  const lang7 = resolveLang7(LANG);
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
                <p className="e-eyebrow">
                  {pickLocale(
                    {
                      pt: 'SOBREPOSIÇÃO VETORIAL · 13D',
                      en: 'VECTOR OVERLAY · 13D',
                      es: 'SUPERPOSICIÓN VECTORIAL · 13D',
                      de: 'VEKTOR-ÜBERLAGERUNG · 13D',
                      it: 'SOVRAPPOSIZIONE VETTORIALE · 13D',
                      ru: 'ВЕКТОРНОЕ НАЛОЖЕНИЕ · 13D',
                      fr: 'SUPERPOSITION VECTORIELLE · 13D'
                    },
                    lang7
                  )}
                </p>
                <h2>
                  {pickLocale(
                    {
                      pt: 'Radar Cartográfico Comparado',
                      en: 'Comparative 13D Radar',
                      es: 'Radar Cartográfico Comparado',
                      de: 'Vergleichendes 13D-Radar',
                      it: 'Radar Cartografico Comparato',
                      ru: 'Сравнительный радар 13D',
                      fr: 'Radar Cartographique Comparé'
                    },
                    lang7
                  )}
                </h2>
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
                lang={lang7}
                labelMode="code"
                primaryLabel={profiles[0].item.name}
                compareLabel={profiles[1].item.name}
                thirdLabel={profiles[2]?.item.name}
              />
            </div>
            <div className="e-cmp-pillar-deltas">
              <h3>
                {pickLocale(
                  {
                    pt: 'Convergência por Macro-Pilar',
                    en: 'Macro-Pillar Convergence',
                    es: 'Convergencia por Macro-Pilar',
                    de: 'Konvergenz nach Makro-Säule',
                    it: 'Convergenza per Macro-Pilastro',
                    ru: 'Сближение по макроопорам',
                    fr: 'Convergence par Macro-Pilier'
                  },
                  lang7
                )}
              </h3>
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
                        <span>{`${pillar.roman}. ${getPillarText(pillar, lang7).label}`}</span>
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
