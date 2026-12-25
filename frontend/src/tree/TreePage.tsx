import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { AxisRow } from '../components/results/AxesSection';
import type { Axis, AxisResult } from '../types/quiz';
import { ideologyColorByKey, SPECTRUM_ORDER, type IdeologyColorKey } from '../utils/ideologyColors';
import { loadTreeData, peekTreeData, prefetchTreeData, TREE_KINDS, type TreeData, type TreeKind, type TreeLocale, type TreeNode } from './data';
import '../../scripts/site-header.css';
import './tree.css';

const STRINGS = {
  pt: {
    kinds: { ideologies: 'Ideologias', personalities: 'Personalidades', countries: 'Países', parties: 'Partidos' },
    title: 'Teia',
    search: { ideologies: 'Buscar ideologia…', personalities: 'Buscar personalidade…', countries: 'Buscar país…', parties: 'Buscar partido…' },
    books: 'Livros',
    compare: 'Comparar',
    zoomIn: 'Ampliar mapa',
    zoomOut: 'Reduzir mapa',
    zoomReset: 'Ajustar à tela',
    projNote: 'Projeção 2D de 13 eixos · arraste e dê zoom',
    start: 'Começar',
    closest: 'Mais próximas',
    viewProfile: 'Ver perfil completo',
    listView: 'Ver em lista',
    viewModeAria: 'Modo de visualização',
    listShort: 'Lista',
    loadError: 'Não foi possível carregar a teia. Recarregue a página.',
    menuLabel: 'Navegação',
    close: 'Fechar',
    loading: 'Montando a teia…',
    top: 'Autoritarismo',
    bottom: 'Antiautoritarismo',
    left: 'Esquerda',
    right: 'Direita',
    regions: {
      'esq-radical': 'Esquerda Radical',
      esquerda: 'Esquerda',
      centro: 'Centro',
      direita: 'Direita',
      'ext-direita': 'Extrema Direita',
      terceira: 'Terceira Posição',
      libertario: 'Libertário',
      anarquismo: 'Anarquismo'
    } as Record<IdeologyColorKey, string>,
    intensity: ['Equilibrado', 'Inclinado', 'Forte', 'Muito forte']
  },
  en: {
    kinds: { ideologies: 'Ideologies', personalities: 'Personalities', countries: 'Countries', parties: 'Parties' },
    title: 'Web',
    search: { ideologies: 'Search ideology…', personalities: 'Search personality…', countries: 'Search country…', parties: 'Search party…' },
    books: 'Books',
    compare: 'Compare',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    zoomReset: 'Fit view',
    projNote: '2D projection of 13 axes · drag & zoom',
    start: 'Start',
    closest: 'Closest',
    viewProfile: 'View full profile',
    listView: 'List view',
    viewModeAria: 'View mode',
    listShort: 'List',
    loadError: 'Could not load the web. Reload the page.',
    menuLabel: 'Navigation',
    close: 'Close',
    loading: 'Building the web…',
    top: 'Authoritarianism',
    bottom: 'Anti-authoritarian',
    left: 'Left',
    right: 'Right',
    regions: {
      'esq-radical': 'Radical Left',
      esquerda: 'Left',
      centro: 'Center',
      direita: 'Right',
      'ext-direita': 'Far Right',
      terceira: 'Third Position',
      libertario: 'Libertarian',
      anarquismo: 'Anarchism'
    } as Record<IdeologyColorKey, string>,
    intensity: ['Balanced', 'Leaning', 'Strong', 'Very strong']
  },
  es: {
    kinds: { ideologies: 'Ideologías', personalities: 'Personalidades', countries: 'Países', parties: 'Partidos' },
    title: 'Red',
    search: { ideologies: 'Buscar ideología…', personalities: 'Buscar personalidad…', countries: 'Buscar país…', parties: 'Buscar partido…' },
    books: 'Libros',
    compare: 'Comparar',
    zoomIn: 'Acercar',
    zoomOut: 'Alejar',
    zoomReset: 'Ajustar',
    projNote: 'Proyección 2D de 13 ejes · arrastra y haz zoom',
    start: 'Empezar',
    closest: 'Más cercanos',
    viewProfile: 'Ver perfil completo',
    listView: 'Vista de lista',
    viewModeAria: 'Modo de vista',
    listShort: 'Lista',
    loadError: 'No se pudo cargar la red. Recarga la página.',
    menuLabel: 'Navegación',
    close: 'Cerrar',
    loading: 'Construyendo la red…',
    top: 'Autoritarismo',
    bottom: 'Antiautoritarismo',
    left: 'Izquierda',
    right: 'Derecha',
    regions: {
      'esq-radical': 'Izquierda radical',
      esquerda: 'Izquierda',
      centro: 'Centro',
      direita: 'Derecha',
      'ext-direita': 'Extrema derecha',
      terceira: 'Tercera posición',
      libertario: 'Libertario',
      anarquismo: 'Anarquismo'
    } as Record<IdeologyColorKey, string>,
    intensity: ['Equilibrado', 'Inclinado', 'Fuerte', 'Muy fuerte']
  },
  de: {
    kinds: { ideologies: 'Ideologien', personalities: 'Persönlichkeiten', countries: 'Länder', parties: 'Parteien' },
    title: 'Netz',
    search: { ideologies: 'Ideologie suchen…', personalities: 'Persönlichkeit suchen…', countries: 'Land suchen…', parties: 'Partei suchen…' },
    books: 'Bücher',
    compare: 'Vergleichen',
    zoomIn: 'Vergrößern',
    zoomOut: 'Verkleinern',
    zoomReset: 'Einpassen',
    projNote: '2D-Projektion über 13 Achsen · ziehen & zoomen',
    start: 'Starten',
    closest: 'Am nächsten',
    viewProfile: 'Ganzes Profil ansehen',
    listView: 'Listenansicht',
    viewModeAria: 'Ansichtsmodus',
    listShort: 'Liste',
    loadError: 'Netz konnte nicht geladen werden. Seite neu laden.',
    menuLabel: 'Navigation',
    close: 'Schließen',
    loading: 'Netz wird aufgebaut…',
    top: 'Autoritarismus',
    bottom: 'Antiautoritarismus',
    left: 'Links',
    right: 'Rechts',
    regions: {
      'esq-radical': 'Radikale Linke',
      esquerda: 'Links',
      centro: 'Mitte',
      direita: 'Rechts',
      'ext-direita': 'Extreme Rechte',
      terceira: 'Dritte Position',
      libertario: 'Libertär',
      anarquismo: 'Anarchismus'
    } as Record<IdeologyColorKey, string>,
    intensity: ['Ausgeglichen', 'Tendenz', 'Stark', 'Sehr stark']
  },
  it: {
    kinds: { ideologies: 'Ideologie', personalities: 'Personalità', countries: 'Paesi', parties: 'Partiti' },
    title: 'Rete',
    search: { ideologies: 'Cerca ideologia…', personalities: 'Cerca personalità…', countries: 'Cerca paese…', parties: 'Cerca partito…' },
    books: 'Libri',
    compare: 'Confronta',
    zoomIn: 'Ingrandisci',
    zoomOut: 'Riduci',
    zoomReset: 'Adatta',
    projNote: 'Proiezione 2D a 13 assi · trascina e zooma',
    start: 'Inizia',
    closest: 'Più vicini',
    viewProfile: 'Vedi il profilo completo',
    listView: 'Vista a elenco',
    viewModeAria: 'Modalità di visualizzazione',
    listShort: 'Elenco',
    loadError: 'Impossibile caricare la rete. Ricarica la pagina.',
    menuLabel: 'Navigazione',
    close: 'Chiudi',
    loading: 'Costruzione della rete…',
    top: 'Autoritarismo',
    bottom: 'Antiautoritarismo',
    left: 'Sinistra',
    right: 'Destra',
    regions: {
      'esq-radical': 'Sinistra radicale',
      esquerda: 'Sinistra',
      centro: 'Centro',
      direita: 'Destra',
      'ext-direita': 'Estrema destra',
      terceira: 'Terza posizione',
      libertario: 'Libertario',
      anarquismo: 'Anarchismo'
    } as Record<IdeologyColorKey, string>,
    intensity: ['Equilibrato', 'Tendente', 'Forte', 'Molto forte']
  },
  ru: {
    kinds: { ideologies: 'Идеологии', personalities: 'Личности', countries: 'Страны', parties: 'Партии' },
    title: 'Сеть',
    search: { ideologies: 'Найти идеологию…', personalities: 'Найти личность…', countries: 'Найти страну…', parties: 'Найти партию…' },
    books: 'Книги',
    compare: 'Сравнить',
    zoomIn: 'Приблизить',
    zoomOut: 'Отдалить',
    zoomReset: 'По экрану',
    projNote: '2D-проекция 13 осей · перетаскивание и зум',
    start: 'Начать',
    closest: 'Ближайшие',
    viewProfile: 'Открыть полный профиль',
    listView: 'Список',
    viewModeAria: 'Режим просмотра',
    listShort: 'Список',
    loadError: 'Не удалось загрузить сеть. Перезагрузите страницу.',
    menuLabel: 'Навигация',
    close: 'Закрыть',
    loading: 'Строим сеть…',
    top: 'Авторитаризм',
    bottom: 'Антиавторитаризм',
    left: 'Левые',
    right: 'Правые',
    regions: {
      'esq-radical': 'Радикальные левые',
      esquerda: 'Левые',
      centro: 'Центр',
      direita: 'Правые',
      'ext-direita': 'Крайне правые',
      terceira: 'Третья позиция',
      libertario: 'Либертарианцы',
      anarquismo: 'Анархисты'
    } as Record<IdeologyColorKey, string>,
    intensity: ['Сбалансированно', 'Умеренно', 'Сильно', 'Очень сильно']
  },
  fr: {
    kinds: { ideologies: 'Idéologies', personalities: 'Personnalités', countries: 'Pays', parties: 'Partis' },
    title: 'Réseau',
    search: { ideologies: 'Rechercher une idéologie…', personalities: 'Rechercher une personnalité…', countries: 'Rechercher un pays…', parties: 'Rechercher un parti…' },
    books: 'Livres',
    compare: 'Comparer',
    zoomIn: 'Zoomer',
    zoomOut: 'Dézoomer',
    zoomReset: 'Ajuster',
    projNote: 'Projection 2D de 13 axes · glisser et zoomer',
    start: 'Commencer',
    closest: 'Les plus proches',
    viewProfile: 'Voir le profil complet',
    listView: 'Vue en liste',
    viewModeAria: 'Mode d’affichage',
    listShort: 'Liste',
    loadError: 'Impossible de charger le réseau. Rechargez la page.',
    menuLabel: 'Navigation',
    close: 'Fermer',
    loading: 'Construction du réseau…',
    top: 'Autoritarisme',
    bottom: 'Antiautoritarisme',
    left: 'Gauche',
    right: 'Droite',
    regions: {
      'esq-radical': 'Gauche radicale',
      esquerda: 'Gauche',
      centro: 'Centre',
      direita: 'Droite',
      'ext-direita': 'Extrême droite',
      terceira: 'Troisième position',
      libertario: 'Libertarien',
      anarquismo: 'Anarchiste'
    } as Record<IdeologyColorKey, string>,
    intensity: ['Équilibré', 'Tendance', 'Fort', 'Très fort']
  }
};

/** Mesma faixa de intensidade do backend (ScoringService.intensityFor). */
function intensityIndex(distanceFromCenter: number): number {
  if (distanceFromCenter < 7.5) return 0;
  if (distanceFromCenter < 22.5) return 1;
  if (distanceFromCenter < 37.5) return 2;
  return 3;
}

/** O vetor guarda o % do polo esquerdo; devolve no formato que a página de resultados usa. */
function axisResultFor(axis: Axis, leftPercent: number, intensities: string[]): AxisResult {
  const rightPercent = 100 - leftPercent;
  return {
    axisId: axis.id,
    label: axis.label,
    leftPole: axis.leftPole,
    rightPole: axis.rightPole,
    leftPercent,
    rightPercent,
    dominantPole: leftPercent >= rightPercent ? axis.leftPole : axis.rightPole,
    intensity: intensities[intensityIndex(Math.abs(leftPercent - 50))]
  };
}

/** Centro de cada região da bússola (direita, autoritário), em 0–100. */
const REGION_CENTERS: Record<IdeologyColorKey, [number, number]> = {
  'esq-radical': [15, 85],
  terceira: [50, 85],
  'ext-direita': [85, 85],
  esquerda: [15, 50],
  centro: [50, 50],
  direita: [85, 50],
  anarquismo: [20, 12],
  libertario: [80, 12]
};

interface View {
  x: number;
  y: number;
  k: number;
}

const MAX_ZOOM_FACTOR = 16;
const PAPER = '5,6,8';
const INK = '186,200,222';
const IMAGE_ZOOM = 2.4;

const TREE_NODE_DARK_HEX: Record<IdeologyColorKey, string> = {
  'esq-radical': '#EF6B6B',
  esquerda: '#34D399',
  centro: '#94A3B8',
  direita: '#38BDF8',
  'ext-direita': '#6366F1',
  terceira: '#C084FC',
  libertario: '#F5B951',
  anarquismo: '#E2E8F0'
};

export default function TreePage({ kind: initialKind, locale }: { kind: TreeKind; locale: TreeLocale }) {
  const [kind, setKind] = useState<TreeKind>(initialKind);
  const [data, setData] = useState<TreeData | null>(() => peekTreeData(initialKind, locale));
  const [failed, setFailed] = useState(false);
  const s = STRINGS[locale];
  const prefix = locale === 'pt' ? '' : `/${locale}`;

  useEffect(() => {
    let alive = true;
    setFailed(false);
    const cached = peekTreeData(kind, locale);
    if (cached) {
      setData(cached);
      return undefined;
    }
    setData(null);
    loadTreeData(kind, locale).then(
      (loaded) => {
        if (alive) setData(loaded);
      },
      () => {
        if (alive) setFailed(true);
      }
    );
    return () => {
      alive = false;
    };
  }, [kind, locale]);

  // Com a aba atual pronta, aquece as outras: a troca de catálogo fica instantânea.
  useEffect(() => {
    if (data) prefetchTreeData(locale, kind);
  }, [data, kind, locale]);

  // Trocar de aba não recarrega a página: só o histórico e o estado mudam (e o cache de dados é reaproveitado).
  const navigate = useCallback(
    (next: TreeKind) => {
      if (next === kind) return;
      window.history.pushState(null, '', `${prefix}/tree/${next}`);
      setKind(next);
    },
    [kind, prefix]
  );
  useEffect(() => {
    const onPop = () => {
      const match = /\/tree\/(ideologies|personalities|countries|parties)\/?$/.exec(window.location.pathname);
      setKind((match?.[1] as TreeKind | undefined) ?? 'ideologies');
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Não indexar: o conteúdo é desenhado em canvas e a página é só uma visão alternativa do catálogo.
  useEffect(() => {
    const previousTitle = document.title;
    const previousLang = document.documentElement.lang;
    document.title = `${s.title} · ${s.kinds[kind]} — Polus · 13 Axes`;
    document.documentElement.lang = locale === 'pt' ? 'pt-BR' : locale;
    let meta = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    const previousRobots = meta?.content ?? null;
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'robots';
      document.head.appendChild(meta);
    }
    meta.content = 'noindex, follow';
    return () => {
      document.title = previousTitle;
      document.documentElement.lang = previousLang;
      if (meta) {
        if (previousRobots === null) meta.remove();
        else meta.content = previousRobots;
      }
    };
  }, [kind, locale, s]);

  return (
    <div className="ed tree-page">
      {data && data.kind === kind ? (
        <TreeView key={`${locale}-${kind}`} kind={kind} locale={locale} data={data} onNavigate={navigate} />
      ) : (
        <>
          <TreeHeader kind={kind} locale={locale} onNavigate={navigate} />
          <p className="tree-loading">{failed ? s.loadError : s.loading}</p>
        </>
      )}
    </div>
  );
}

interface HeaderProps {
  kind: TreeKind;
  locale: TreeLocale;
  onNavigate: (kind: TreeKind) => void;
}

function TreeHeader({ kind, locale, onNavigate }: HeaderProps) {
  const s = STRINGS[locale];
  const prefix = locale === 'pt' ? '' : `/${locale}`;
  const langDetailsRef = useRef<HTMLDetailsElement>(null);
  const mobileDetailsRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const closeMenus = () => {
      if (langDetailsRef.current) langDetailsRef.current.open = false;
      if (mobileDetailsRef.current) mobileDetailsRef.current.open = false;
    };
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node | null;
      if (langDetailsRef.current && target && !langDetailsRef.current.contains(target)) {
        langDetailsRef.current.open = false;
      }
      if (mobileDetailsRef.current && target && !mobileDetailsRef.current.contains(target)) {
        mobileDetailsRef.current.open = false;
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeMenus();
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [kind, locale]);

  return (
    <header className="sh tree-sh">
      <div className="sh-wrap">
        <a className="sh-logo" href={prefix || '/'} aria-label="Polus">
          <svg className="sh-logo-mark" viewBox="0 0 24 24" aria-hidden="true">
            <polygon points="12,2.2 18.9,5.1 21.8,12 18.9,18.9 12,21.8 5.1,18.9 2.2,12 5.1,5.1" opacity=".48" />
            <line x1="12" y1="3" x2="12" y2="21" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="5.6" y1="5.6" x2="18.4" y2="18.4" opacity=".52" />
            <line x1="18.4" y1="5.6" x2="5.6" y2="18.4" opacity=".52" />
            <circle cx="12" cy="12" r="2.2" className="sh-logo-core" />
          </svg>
          <b>Polus</b>
          <span>{locale === 'pt' ? '13 eixos' : '13 axes'}</span>
        </a>
        <nav className="sh-links" aria-label={s.title}>
          <a href={`${prefix}/books`}>{s.books}</a>
          {TREE_KINDS.map((k) => (
            <a
              key={k}
              href={`${prefix}/tree/${k}`}
              aria-current={k === kind ? 'page' : undefined}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                e.preventDefault();
                onNavigate(k);
              }}
            >
              {s.kinds[k]}
            </a>
          ))}
          <a href={`${prefix}/compare`}>{s.compare}</a>
        </nav>
        <div className="sh-actions">
          {(() => {
            const options = [
              { code: 'pt', prefix: '', hreflang: 'pt-BR', label: 'Português', short: 'PT' },
              { code: 'en', prefix: '/en', hreflang: 'en', label: 'English', short: 'EN' },
              { code: 'es', prefix: '/es', hreflang: 'es', label: 'Español', short: 'ES' },
              { code: 'fr', prefix: '/fr', hreflang: 'fr', label: 'Français', short: 'FR' },
              { code: 'ru', prefix: '/ru', hreflang: 'ru', label: 'Русский', short: 'RU' },
              { code: 'it', prefix: '/it', hreflang: 'it', label: 'Italiano', short: 'IT' },
              { code: 'de', prefix: '/de', hreflang: 'de', label: 'Deutsch', short: 'DE' }
            ];
            const current = options.find((option) => option.code === locale) ?? options[0];
            return (
              <details className="sh-lang" ref={langDetailsRef}>
                <summary aria-label={current.label} title={current.label}>
                  <svg className="sh-lang-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="9" />
                    <path d="M3.6 9h16.8M3.6 15h16.8" />
                    <path d="M12 3a13.5 13.5 0 0 1 0 18a13.5 13.5 0 0 1 0-18Z" />
                  </svg>
                  <span className="sh-lang-code">{current.short}</span>
                  <svg className="sh-caret" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </summary>
                <ul className="sh-lang-menu">
                  {options.map((option) => (
                    <li key={option.code}>
                      <a href={`${option.prefix}/tree/${kind}`} hrefLang={option.hreflang} lang={option.code} aria-current={option.code === locale ? 'true' : undefined}>
                        <span className="sh-lang-tag">{option.short}</span>
                        {option.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </details>
            );
          })()}
          <a className="sh-btn sh-btn-primary" href={prefix || '/'}>
            {s.start}
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 12h14" />
              <path d="m13 6 6 6-6 6" />
            </svg>
          </a>
          <details className="sh-mobile" ref={mobileDetailsRef}>
            <summary aria-label={s.menuLabel}>
              <svg className="sh-burger" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            </summary>
            <div className="sh-mobile-menu" role="menu">
              <a href={`${prefix}/compare`}>{s.compare}</a>
              <div className="sh-mobile-group">
                <span>{s.title}</span>
                <a href={`${prefix}/books`}>{s.books}</a>
                {TREE_KINDS.map((k) => (
                  <a
                    key={k}
                    href={`${prefix}/tree/${k}`}
                    aria-current={k === kind ? 'page' : undefined}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                      e.preventDefault();
                      if (mobileDetailsRef.current) mobileDetailsRef.current.open = false;
                      onNavigate(k);
                    }}
                  >
                    {s.kinds[k]}
                  </a>
                ))}
              </div>
              <a className="sh-mobile-cta" href={prefix || '/'}>
                {s.start}{' '}
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M5 12h14" />
                  <path d="m13 6 6 6-6 6" />
                </svg>
              </a>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}

function TreeView({
  kind,
  locale,
  data,
  onNavigate
}: {
  kind: TreeKind;
  locale: TreeLocale;
  data: TreeData;
  onNavigate: (kind: TreeKind) => void;
}) {
  const s = STRINGS[locale];
  const prefix = locale === 'pt' ? '' : `/${locale}`;

  const { nodes, axes, layout, worldX, worldY, scale } = data;
  const n = nodes.length;
  // Espaçamento médio entre itens no mundo (mesma ideia do layout).
  const spacing = Math.sqrt((4 * worldX * worldY) / n);
  const toWorld = useCallback(
    (right: number, authoritarian: number): [number, number] => [((right - 50) / 50) * worldX, (-(authoritarian - 50) / 50) * worldY],
    [worldX, worldY]
  );

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const sizeRef = useRef({ w: 1, h: 1, dpr: 1 });
  const viewRef = useRef<View>({ x: 0, y: 0, k: 1 });
  const fitKRef = useRef(1);
  const hoverRef = useRef(-1);
  const selectedRef = useRef(-1);
  const rafRef = useRef(0);
  const flyRef = useRef(0);
  const animateRef = useRef(true);
  const imagesRef = useRef(new Map<string, HTMLImageElement>());
  const drawRef = useRef<() => void>(() => undefined);

  const [selected, setSelected] = useState(-1);
  const [query, setQuery] = useState('');

  const colors = useMemo(() => nodes.map((node) => TREE_NODE_DARK_HEX[node.key] ?? ideologyColorByKey(node.key).base), [nodes]);

  const rank = useMemo(() => {
    const order = nodes.map((_, i) => i).sort((a, b) => layout.degree[b] - layout.degree[a] || a - b);
    const out = new Array<number>(n);
    order.forEach((idx, position) => {
      out[idx] = position;
    });
    return out;
  }, [nodes, layout, n]);

  const categoryCenters = useMemo(() => {
    const acc = new Map<IdeologyColorKey, { x: number; y: number; n: number }>();
    nodes.forEach((node, i) => {
      const cur = acc.get(node.key) ?? { x: 0, y: 0, n: 0 };
      cur.x += layout.x[i];
      cur.y += layout.y[i];
      cur.n += 1;
      acc.set(node.key, cur);
    });
    return Array.from(acc, ([key, v]) => ({ key, x: v.x / v.n, y: v.y / v.n }));
  }, [nodes, layout]);

  // Fases fixas por nó: cada item "respira" no seu próprio ritmo.
  const phases = useMemo(
    () =>
      nodes.map((_, i) => ({
        a: (i * 2.399963) % (Math.PI * 2),
        b: (i * 1.618034 + 1.3) % (Math.PI * 2),
        r: (i * 0.7548) % (Math.PI * 2)
      })),
    [nodes]
  );

  /** Deslocamento (px de tela) do nó no instante t: deriva lenta e suave, sem sair do lugar. */
  const wobble = useCallback(
    (i: number, t: number): [number, number] => {
      if (!animateRef.current) return [0, 0];
      const p = phases[i];
      return [
        Math.sin(t / 1900 + p.a) * 2.6 + Math.sin(t / 4700 + p.b) * 3.4,
        Math.cos(t / 2300 + p.b) * 2.6 + Math.sin(t / 5300 + p.a) * 3.4
      ];
    },
    [phases]
  );

  const schedule = useCallback(() => {
    if (!rafRef.current) rafRef.current = requestAnimationFrame(() => drawRef.current());
  }, []);

  const imageFor = useCallback(
    (src: string): HTMLImageElement | null => {
      const cache = imagesRef.current;
      let img = cache.get(src);
      if (!img) {
        img = new Image();
        img.decoding = 'async';
        img.onload = () => schedule();
        img.src = src;
        cache.set(src, img);
      }
      return img.complete && img.naturalWidth > 0 ? img : null;
    },
    [schedule]
  );

  /** Raio do ponto em px: com imagem (retrato, bandeira, logo) fica maior quando se aproxima. */
  const radiusAt = useCallback(
    (i: number, z: number) => {
      const base = (2.8 + layout.degree[i] * 0.6) * Math.min(2.2, Math.pow(Math.max(z, 0.4), 0.35));
      return nodes[i].image && z >= IMAGE_ZOOM ? Math.max(base, 13 + Math.min(z - IMAGE_ZOOM, 4) * 2) : base;
    },
    [layout, nodes]
  );

  drawRef.current = () => {
    rafRef.current = 0;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const t = performance.now();
    const { w, h, dpr } = sizeRef.current;
    const { x: tx, y: ty, k } = viewRef.current;
    const z = k / fitKRef.current;
    const hover = hoverRef.current;
    const sel = selectedRef.current;
    const focus = sel >= 0 ? sel : hover;
    // O foco mostra os mais compatíveis dele (a mesma lista do painel), não as ligações que outros itens fazem até ele.
    const focusSet = new Set<number>();
    const focusSimilar = focus >= 0 ? data.similar[focus] : [];
    if (focus >= 0) {
      focusSet.add(focus);
      for (const [j] of focusSimilar) focusSet.add(j);
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const px = new Float64Array(n);
    const py = new Float64Array(n);
    for (let i = 0; i < n; i += 1) {
      const [ox, oy] = wobble(i, t);
      px[i] = layout.x[i] * k + tx + ox;
      py[i] = layout.y[i] * k + ty + oy;
    }
    const breathe = (i: number) => (animateRef.current ? 1 + 0.09 * Math.sin(t / 1100 + phases[i].r) : 1);
    const radius = (i: number) => radiusAt(i, z) * (nodes[i].image && z >= IMAGE_ZOOM ? 1 : breathe(i));

    // Ligações cartográficas sutis
    ctx.lineWidth = Math.min(1.4, 0.55 + z * 0.1);
    const shimmer = animateRef.current ? 0.025 : 0;
    for (let ei = 0; ei < layout.edges.length; ei += 1) {
      const e = layout.edges[ei];
      const x1 = px[e.a];
      const y1 = py[e.a];
      const x2 = px[e.b];
      const y2 = py[e.b];
      if ((x1 < -50 && x2 < -50) || (x1 > w + 50 && x2 > w + 50) || (y1 < -50 && y2 < -50) || (y1 > h + 50 && y2 > h + 50)) {
        continue;
      }
      const dim = focus >= 0;
      const pulse = shimmer * Math.sin(t / 1600 + ei * 0.9);
      // ligações longas (vizinhos que a bússola separa) ficam bem mais discretas
      const lengthFade = Math.max(0.2, 1 - Math.hypot(layout.x[e.a] - layout.x[e.b], layout.y[e.a] - layout.y[e.b]) / (5 * spacing));
      const alpha = dim ? 0.035 : (0.05 + 0.08 * e.similarity + pulse) * lengthFade;
      ctx.strokeStyle = `rgba(${INK},${Math.max(0.02, alpha)})`;
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Linhas do foco até os seus mais compatíveis: mais fortes quanto maior a pontuação
    if (focus >= 0) {
      ctx.lineWidth = 2;
      for (const [j, score] of focusSimilar) {
        ctx.globalAlpha = 0.35 + 0.55 * Math.max(0, Math.min(1, (score - 50) / 50));
        ctx.strokeStyle = colors[focus];
        ctx.beginPath();
        ctx.moveTo(px[focus], py[focus]);
        ctx.lineTo(px[j], py[j]);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    // Pulsos de luz viajando pelas ligações (a teia "pensando")
    if (animateRef.current && focus < 0 && layout.edges.length > 0) {
      const PULSES = 16;
      const CYCLE = 3400;
      for (let j = 0; j < PULSES; j += 1) {
        const cycle = Math.floor(t / CYCLE + j * 0.37);
        const progress = (t / CYCLE + j * 0.37) % 1;
        const e = layout.edges[(j * 131 + cycle * 977) % layout.edges.length];
        const from = j % 2 === 0 ? e.a : e.b;
        const to = from === e.a ? e.b : e.a;
        const x = px[from] + (px[to] - px[from]) * progress;
        const y = py[from] + (py[to] - py[from]) * progress;
        if (x < -10 || x > w + 10 || y < -10 || y > h + 10) continue;
        ctx.globalAlpha = Math.sin(progress * Math.PI) * 0.9;
        ctx.fillStyle = colors[from];
        ctx.beginPath();
        ctx.arc(x, y, 2.4 + Math.min(z, 3) * 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    // Rótulos quietos de espectro ao fundo (antes dos nós)
    const catAlpha = Math.max(0, Math.min(1, 1.8 - z));
    if (catAlpha > 0.08 && focus < 0) {
      ctx.font = '700 12.5px ui-monospace, Menlo, Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const c of categoryCenters) {
        const cx = c.x * k + tx;
        const cy = c.y * k + ty;
        if (cx < 60 || cx > w - 60 || cy < 48 || cy > h - 48) continue;
        const label = s.regions[c.key].toUpperCase();
        ctx.globalAlpha = catAlpha * 0.26;
        ctx.fillStyle = TREE_NODE_DARK_HEX[c.key] ?? '#94A3B8';
        ctx.fillText(label, cx, cy);
      }
      ctx.globalAlpha = 1;
    }

    // Nós (sem halos difusos; contornos nítidos #050608)
    for (let i = 0; i < n; i += 1) {
      if (px[i] < -30 || px[i] > w + 30 || py[i] < -30 || py[i] > h + 30) continue;
      const dim = focus >= 0 && !focusSet.has(i);
      const r = radius(i);
      const src = nodes[i].image;
      const asImage = Boolean(src) && z >= IMAGE_ZOOM;
      const img = asImage && src ? imageFor(src) : null;
      ctx.globalAlpha = dim ? 0.22 : 1;
      if (img) {
        // retrato / bandeira / logo recortado em círculo, com aro na cor da região
        ctx.save();
        ctx.beginPath();
        ctx.arc(px[i], py[i], r, 0, Math.PI * 2);
        ctx.closePath();
        ctx.fillStyle = `rgb(${PAPER})`;
        ctx.fill();
        ctx.clip();
        const side = Math.min(img.naturalWidth, img.naturalHeight);
        const sx = (img.naturalWidth - side) / 2;
        const sy = kind === 'personalities' ? 0 : (img.naturalHeight - side) / 2;
        ctx.drawImage(img, sx, sy, side, side, px[i] - r, py[i] - r, r * 2, r * 2);
        ctx.restore();
        ctx.strokeStyle = colors[i];
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(px[i], py[i], r, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.fillStyle = colors[i];
        ctx.beginPath();
        ctx.arc(px[i], py[i], r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#050608';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      if (i === sel || i === hover) {
        const ring = i === sel && animateRef.current ? 3 + Math.sin(t / 380) * 1.2 : 3;
        ctx.globalAlpha = 1;
        ctx.strokeStyle = colors[i];
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(px[i], py[i], r + ring + 1, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;

    // 1–2 rótulos de referência por espectro + nós prioritários no zoom, com anti-colisão.
    const drawPill = (bx: number, by: number, bw: number, bh: number, r: number, fill: string, stroke: string) => {
      ctx.beginPath();
      ctx.moveTo(bx + r, by);
      ctx.lineTo(bx + bw - r, by);
      ctx.quadraticCurveTo(bx + bw, by, bx + bw, by + r);
      ctx.lineTo(bx + bw, by + bh - r);
      ctx.quadraticCurveTo(bx + bw, by + bh, bx + bw - r, by + bh);
      ctx.lineTo(bx + r, by + bh);
      ctx.quadraticCurveTo(bx, by + bh, bx, by + bh - r);
      ctx.lineTo(bx, by + r);
      ctx.quadraticCurveTo(bx, by, bx + r, by);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1;
      ctx.stroke();
    };

    const placed: [number, number, number, number][] = [];
    const labeledSet = new Set<number>();
    ctx.font = '600 11.5px Manrope, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    const tryDrawNodeLabel = (i: number, ignoreCollision: boolean) => {
      if (px[i] < 40 || px[i] > w - 150 || py[i] < 48 || py[i] > h - 48) return false;
      const text = nodes[i].name;
      const tw = ctx.measureText(text).width;
      const lx = px[i] + radius(i) + 6;
      const pw = tw + 12;
      const ph = 20;
      const box: [number, number, number, number] = [lx - 4, py[i] - ph / 2 - 2, lx + pw + 2, py[i] + ph / 2 + 2];
      if (!ignoreCollision && placed.some((p) => box[0] < p[2] && box[2] > p[0] && box[1] < p[3] && box[3] > p[1])) {
        return false;
      }
      placed.push(box);
      labeledSet.add(i);
      const dim = focus >= 0 && !focusSet.has(i);
      const isHighlighted = i === sel || i === hover;
      ctx.globalAlpha = dim ? 0.35 : 0.96;
      drawPill(lx - 4, py[i] - ph / 2, pw, ph, 4, 'rgba(8, 11, 17, 0.9)', isHighlighted ? `${colors[i]}AA` : 'rgba(255, 255, 255, 0.16)');
      ctx.fillStyle = isHighlighted ? '#FFFFFF' : '#DCE4F2';
      ctx.fillText(text, lx + 2, py[i] + 0.5);
      return true;
    };

    if (focus < 0 && z >= 0.65) {
      const perSpecCount = new Map<IdeologyColorKey, number>();
      const byRank = nodes.map((_, i) => i).sort((a, b) => rank[a] - rank[b]);
      for (const i of byRank) {
        const key = nodes[i].key;
        const count = perSpecCount.get(key) ?? 0;
        if (count >= 2) continue;
        if (tryDrawNodeLabel(i, false)) perSpecCount.set(key, count + 1);
      }
    }

    const order = nodes.map((_, i) => i).sort((a, b) => {
      const fa = focusSet.has(a) ? 0 : 1;
      const fb = focusSet.has(b) ? 0 : 1;
      return fa - fb || rank[a] - rank[b];
    });
    for (const i of order) {
      if (labeledSet.has(i)) continue;
      const forced = focusSet.has(i) && focus >= 0;
      const threshold = 0.88 + (rank[i] / n) * 3.4;
      if (!forced && z < threshold) continue;
      tryDrawNodeLabel(i, forced);
    }
    ctx.globalAlpha = 1;

    if (animateRef.current && !document.hidden) rafRef.current = requestAnimationFrame(() => drawRef.current());
  };

  const fit = useCallback(() => {
    const { w, h } = sizeRef.current;
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (let i = 0; i < n; i += 1) {
      minX = Math.min(minX, layout.x[i]);
      maxX = Math.max(maxX, layout.x[i]);
      minY = Math.min(minY, layout.y[i]);
      maxY = Math.max(maxY, layout.y[i]);
    }
    const bw = Math.max(1, maxX - minX);
    const bh = Math.max(1, maxY - minY);
    const k = Math.min(w / bw, h / bh) * 0.88;
    fitKRef.current = k;
    viewRef.current = { k, x: w / 2 - ((minX + maxX) / 2) * k, y: h / 2 - ((minY + maxY) / 2) * k };
  }, [layout, n]);

  const flyTo = useCallback(
    (index: number) => {
      cancelAnimationFrame(flyRef.current);
      const { w, h } = sizeRef.current;
      const from = { ...viewRef.current };
      const targetK = Math.max(from.k, fitKRef.current * 4.5);
      const panelOffset = w > 820 ? 230 : 0;
      const to = {
        k: targetK,
        x: (w - panelOffset) / 2 - layout.x[index] * targetK,
        y: (w > 820 ? h / 2 : h * 0.28) - layout.y[index] * targetK
      };
      const start = performance.now();
      const DURATION = 800;
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / DURATION);
        const e = 1 - Math.pow(1 - t, 3);
        // interpola o zoom em escala logarítmica para não "saltar" no começo
        const k = Math.exp(Math.log(from.k) + (Math.log(to.k) - Math.log(from.k)) * e);
        viewRef.current = { k, x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e };
        schedule();
        if (t < 1) flyRef.current = requestAnimationFrame(step);
      };
      flyRef.current = requestAnimationFrame(step);
    },
    [layout, schedule]
  );

  const select = useCallback(
    (index: number, fly: boolean) => {
      selectedRef.current = index;
      setSelected(index);
      if (index >= 0 && fly) flyTo(index);
      schedule();
    },
    [flyTo, schedule]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return undefined;

    // Quem pede menos movimento no sistema recebe a teia parada.
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    animateRef.current = !motionQuery.matches;
    const onMotion = () => {
      animateRef.current = !motionQuery.matches;
      schedule();
    };
    motionQuery.addEventListener('change', onMotion);
    const onVisibility = () => {
      if (!document.hidden) schedule();
    };
    document.addEventListener('visibilitychange', onVisibility);

    const resize = () => {
      const w = wrap.clientWidth;
      const h = wrap.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const first = sizeRef.current.w === 1;
      sizeRef.current = { w, h, dpr };
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      if (first) fit();
      schedule();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(wrap);
    resize();

    const pointers = new Map<number, { x: number; y: number }>();
    let dragStart: { x: number; y: number; vx: number; vy: number } | null = null;
    let moved = 0;
    let pinch: { dist: number; k: number } | null = null;

    const local = (e: { clientX: number; clientY: number }) => {
      const rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };
    const hit = (mx: number, my: number) => {
      const { x: tx, y: ty, k } = viewRef.current;
      const z = k / fitKRef.current;
      const t = performance.now();
      let best = -1;
      let bestD = Infinity;
      for (let i = 0; i < n; i += 1) {
        const r = radiusAt(i, z) + 6;
        const [ox, oy] = wobble(i, t);
        const d = Math.hypot(layout.x[i] * k + tx + ox - mx, layout.y[i] * k + ty + oy - my);
        if (d <= r && d < bestD) {
          best = i;
          bestD = d;
        }
      }
      return best;
    };
    const zoomAt = (mx: number, my: number, factor: number) => {
      const v = viewRef.current;
      const minK = fitKRef.current * 0.6;
      const maxK = fitKRef.current * MAX_ZOOM_FACTOR;
      const k = Math.max(minK, Math.min(maxK, v.k * factor));
      const real = k / v.k;
      viewRef.current = { k, x: mx - (mx - v.x) * real, y: my - (my - v.y) * real };
      schedule();
    };

    const onDown = (e: PointerEvent) => {
      cancelAnimationFrame(flyRef.current);
      canvas.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, local(e));
      if (pointers.size === 1) {
        const p = local(e);
        dragStart = { x: p.x, y: p.y, vx: viewRef.current.x, vy: viewRef.current.y };
        moved = 0;
      } else if (pointers.size === 2) {
        const [a, b] = Array.from(pointers.values());
        pinch = { dist: Math.hypot(a.x - b.x, a.y - b.y), k: viewRef.current.k };
        dragStart = null;
      }
    };
    const onMove = (e: PointerEvent) => {
      const p = local(e);
      if (pointers.has(e.pointerId)) pointers.set(e.pointerId, p);
      if (pointers.size === 2 && pinch) {
        const [a, b] = Array.from(pointers.values());
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        zoomAt((a.x + b.x) / 2, (a.y + b.y) / 2, (pinch.k * (dist / pinch.dist)) / viewRef.current.k);
        return;
      }
      if (dragStart && pointers.size === 1) {
        const dx = p.x - dragStart.x;
        const dy = p.y - dragStart.y;
        moved = Math.max(moved, Math.hypot(dx, dy));
        viewRef.current = { ...viewRef.current, x: dragStart.vx + dx, y: dragStart.vy + dy };
        schedule();
      } else if (e.pointerType === 'mouse') {
        const idx = hit(p.x, p.y);
        if (idx !== hoverRef.current) {
          hoverRef.current = idx;
          canvas.style.cursor = idx >= 0 ? 'pointer' : 'grab';
          schedule();
        }
      }
    };
    const onUp = (e: PointerEvent) => {
      const wasSingle = pointers.size === 1;
      pointers.delete(e.pointerId);
      if (pointers.size < 2) pinch = null;
      if (wasSingle && dragStart && moved < 5) {
        const p = local(e);
        const idx = hit(p.x, p.y);
        select(idx, idx >= 0);
      }
      if (pointers.size === 0) dragStart = null;
    };
    const onLeave = () => {
      if (hoverRef.current !== -1) {
        hoverRef.current = -1;
        schedule();
      }
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      cancelAnimationFrame(flyRef.current);
      const p = local(e);
      zoomAt(p.x, p.y, Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0016)));
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        select(-1, false);
        return;
      }
      if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT' && searchInputRef.current) {
          e.preventDefault();
          searchInputRef.current.focus();
        }
      }
    };

    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);
    canvas.addEventListener('pointerleave', onLeave);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKey);
    return () => {
      observer.disconnect();
      motionQuery.removeEventListener('change', onMotion);
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
      canvas.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKey);
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
      cancelAnimationFrame(flyRef.current);
    };
  }, [fit, layout, n, radiusAt, schedule, select, wobble]);

  // ?id=<item> abre direto num item.
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get('id');
    const index = wanted ? nodes.findIndex((node) => node.id === wanted) : -1;
    if (index >= 0) {
      const timer = window.setTimeout(() => select(index, true), 60);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [nodes, select]);

  const current = selected >= 0 ? nodes[selected] : null;

  const similar = useMemo(
    () => (selected < 0 ? [] : data.similar[selected].map(([i, score]) => ({ i, score }))),
    [data, selected]
  );

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    return nodes
      .map((node, i) => ({ node, i }))
      .filter(({ node }) => node.name.toLowerCase().includes(q))
      .slice(0, 6);
  }, [nodes, query]);

  const legend = useMemo(() => {
    const present = new Set(nodes.map((node) => node.key));
    return SPECTRUM_ORDER.filter((color) => present.has(color.key)).map((color) => ({ key: color.key, base: color.base }));
  }, [nodes]);

  const zoomBy = useCallback(
    (factor: number) => {
      cancelAnimationFrame(flyRef.current);
      const { w, h } = sizeRef.current;
      const mx = w / 2;
      const my = h / 2;
      const v = viewRef.current;
      const minK = fitKRef.current * 0.6;
      const maxK = fitKRef.current * MAX_ZOOM_FACTOR;
      const k = Math.max(minK, Math.min(maxK, v.k * factor));
      const real = k / v.k;
      viewRef.current = { k, x: mx - (mx - v.x) * real, y: my - (my - v.y) * real };
      schedule();
    },
    [schedule]
  );

  const resetFit = useCallback(() => {
    cancelAnimationFrame(flyRef.current);
    fit();
    schedule();
  }, [fit, schedule]);

  return (
    <>
      <TreeHeader kind={kind} locale={locale} onNavigate={onNavigate} />

      <main className="tree-stage">
        <div className="tree-canvas-wrap" ref={wrapRef}>
          <canvas ref={canvasRef} className="tree-canvas" aria-label={`${s.title} · ${s.kinds[kind]}`} />
        </div>

        <div className="tree-hud-tl">
          <div className="tree-search">
            <svg className="tree-search-ico" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              ref={searchInputRef}
              type="search"
              placeholder={s.search[kind]}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label={s.search[kind]}
            />
            <kbd className="tree-search-kbd" aria-hidden="true">/</kbd>
            {matches.length > 0 && (
              <ul className="tree-suggestions">
                {matches.map(({ node, i }) => (
                  <li key={node.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setQuery('');
                        select(i, true);
                      }}
                    >
                      <span className="tree-dot" style={{ background: TREE_NODE_DARK_HEX[node.key] ?? ideologyColorByKey(node.key).base }} />
                      {node.name}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <nav className="tree-view-toggle" aria-label={s.viewModeAria}>
          <a className="tvt-btn" href={`${prefix}/${kind}`}>
            {s.listShort}
          </a>
          <span className="tvt-btn is-active">{s.title}</span>
        </nav>

        <span className="tree-compass tree-compass-top">{s.top}</span>
        <span className="tree-compass tree-compass-bottom">{s.bottom}</span>
        <span className="tree-compass tree-compass-left">{s.left}</span>
        <span className="tree-compass tree-compass-right">{s.right}</span>

        <ul className="tree-legend">
          {legend.map((item) => (
            <li key={item.key}>
              <span className="tree-dot" style={{ background: TREE_NODE_DARK_HEX[item.key] ?? item.base }} />
              {s.regions[item.key]}
            </li>
          ))}
        </ul>

        <div className="tree-hud-br">
          <div className="tree-zoom-group" role="group" aria-label="Zoom">
            <button type="button" onClick={() => zoomBy(0.75)} aria-label={s.zoomOut} title={s.zoomOut}>
              −
            </button>
            <button type="button" className="is-fit" onClick={resetFit} aria-label={s.zoomReset} title={s.zoomReset}>
              Fit
            </button>
            <button type="button" onClick={() => zoomBy(1.35)} aria-label={s.zoomIn} title={s.zoomIn}>
              +
            </button>
          </div>
          <p className="tree-proj-note">{s.projNote}</p>
        </div>

        {current && (
          <aside className="e-panel tree-panel" aria-label={current.name}>
            <button type="button" className="tree-close" onClick={() => select(-1, false)} aria-label={s.close}>
              ×
            </button>
            <div className="tree-id">
              {current.image && <img className="tree-avatar" src={current.image} alt="" loading="lazy" />}
              <span
                className="e-tag e-tag-cat"
                style={{ '--cat': `var(--i-${current.key})`, '--cat-bg': `var(--i-${current.key}-bg)` } as CSSProperties}
              >
                {s.regions[current.key]}
              </span>
            </div>
            <h2 className="tree-title">{current.name}</h2>
            {current.subtitle && <p className="tree-subtitle">{current.subtitle}</p>}
            <p className="tree-desc">{current.description}</p>
            <a className="e-btn e-btn-ghost e-btn-sm tree-profile" href={`${prefix}/${kind}/${current.id}`}>
              {s.viewProfile}
            </a>

            <ul className="e-axes-list">
              {axes.map((axis, i) => (
                <AxisRow key={axis.id} axis={axis} result={axisResultFor(axis, current.vector[i], s.intensity)} />
              ))}
            </ul>

            <p className="e-eyebrow tree-eyebrow">{s.closest}</p>
            <ul className="tree-similar">
              {similar.map(({ i, score }) => (
                <li key={nodes[i].id}>
                  <button type="button" onClick={() => select(i, true)}>
                    <span className="tree-dot" style={{ background: colors[i] }} />
                    <span className="tree-similar-name">{nodes[i].name}</span>
                    <span className="tree-similar-pct">{score.toFixed(1).replace('.0', '')}%</span>
                  </button>
                </li>
              ))}
            </ul>
          </aside>
        )}
      </main>
    </>
  );
}
