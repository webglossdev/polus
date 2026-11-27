import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { LANG } from '../../i18n';
import type { Axis } from '../../types/quiz';
import { AxisIcon, PoleIcon } from '../AxisIcon';
import { ArrowIcon } from './primitives';
import { VenomButton } from './VenomButton';
import { BREADCRUMB_HOME } from './SiteNav';

interface HowItWorksPageProps {
  axes: Axis[];
  onStartQuiz: () => void;
  onBackHome: () => void;
}

type PillarKey = 'all' | 'institutions' | 'economy' | 'society';

interface AxisMetadata {
  id: string;
  labelPt: string;
  labelEn: string;
  leftPt: string;
  rightPt: string;
  leftEn: string;
  rightEn: string;
  leftColor: string;
  rightColor: string;
  descPt: string;
  descEn: string;
  sources: string;
}

const AXIS_CATALOG_V2: AxisMetadata[] = [
  {
    id: 'estrutura',
    labelPt: 'Estrutura',
    labelEn: 'Structure',
    leftPt: 'Federal',
    rightPt: 'Unitário',
    leftEn: 'Federal',
    rightEn: 'Unitary',
    leftColor: '#2F6DC0',
    rightColor: '#CF5A22',
    descPt: 'Autonomia fiscal e legislativa de estados, províncias e municípios versus centralização unitária.',
    descEn: 'Subnational fiscal and legislative autonomy for states and regions versus unitary central authority.',
    sources: 'V-Dem v14 · Regional Authority Index'
  },
  {
    id: 'representacao',
    labelPt: 'Representação',
    labelEn: 'Representation',
    leftPt: 'Democracia',
    rightPt: 'Autocracia',
    leftEn: 'Democracy',
    rightEn: 'Autocracy',
    leftColor: '#12907F',
    rightColor: '#B02556',
    descPt: 'Eleições competitivas, alternância e freios institucionais versus concentração autocrática de comando.',
    descEn: 'Competitive elections, pluralism, and checks and balances versus concentrated autocratic rule.',
    sources: 'V-Dem v14 · WVS Wave 7'
  },
  {
    id: 'poder',
    labelPt: 'Poder',
    labelEn: 'Power',
    leftPt: 'Segurança',
    rightPt: 'Liberdade',
    leftEn: 'Security',
    rightEn: 'Liberty',
    leftColor: '#3C5A80',
    rightColor: '#AD7A06',
    descPt: 'Capacidade coercitiva, vigilância e ordem pública versus garantias civis, privacidade e autonomia individual.',
    descEn: 'Coercive policing, surveillance, and public order versus civil liberties, privacy, and individual autonomy.',
    sources: 'V-Dem v14 · WVS Wave 7'
  },
  {
    id: 'geopolitica',
    labelPt: 'Geopolítica',
    labelEn: 'Geopolitics',
    leftPt: 'Militarista',
    rightPt: 'Pacifista',
    leftEn: 'Militarist',
    rightEn: 'Pacifist',
    leftColor: '#6A8425',
    rightColor: '#2D86C8',
    descPt: 'Dissuasão armada, gasto em defesa e projeção estratégica versus pacifismo, desarmamento e diplomacia.',
    descEn: 'Armed deterrence, defense spending, and hard-power projection versus pacifism, disarmament, and diplomacy.',
    sources: 'SIPRI · MARPOR'
  },
  {
    id: 'soberania',
    labelPt: 'Soberania',
    labelEn: 'Sovereignty',
    leftPt: 'Soberanista',
    rightPt: 'Multilateralista',
    leftEn: 'Sovereigntist',
    rightEn: 'Multilateralist',
    leftColor: '#B94A16',
    rightColor: '#2A8C82',
    descPt: 'Decisão nacional autônoma e primazia constitucional versus tratados vinculantes e governança multilateral.',
    descEn: 'Autonomous national decision-making versus binding supranational treaties and multilateral governance.',
    sources: 'V-Dem · MARPOR · WVS 7'
  },
  {
    id: 'economia',
    labelPt: 'Economia',
    labelEn: 'Economy',
    leftPt: 'Público',
    rightPt: 'Privado',
    leftEn: 'Public',
    rightEn: 'Private',
    leftColor: '#D43A28',
    rightColor: '#8E6516',
    descPt: 'Propriedade estatal, previdência pública e serviços universais versus propriedade privada e provisão empresarial.',
    descEn: 'Public ownership, state assets, and universal services versus private property and enterprise provision.',
    sources: 'IMF · FGV IBRE · WVS 7'
  },
  {
    id: 'controle',
    labelPt: 'Controle',
    labelEn: 'Control',
    leftPt: 'Planejamento',
    rightPt: 'Livre mercado',
    leftEn: 'Planning',
    rightEn: 'Free market',
    leftColor: '#8A3AA0',
    rightColor: '#1A8A56',
    descPt: 'Planejamento estatal, regulação de preços e crédito dirigido versus alocação livre por preços e concorrência.',
    descEn: 'State planning, price regulation, and directed credit versus free-market price discovery and competition.',
    sources: 'IMF · FGV IBRE · MARPOR'
  },
  {
    id: 'comercio',
    labelPt: 'Comércio',
    labelEn: 'Trade',
    leftPt: 'Protecionismo',
    rightPt: 'Livre-comércio',
    leftEn: 'Protectionism',
    rightEn: 'Free trade',
    leftColor: '#9C5E2A',
    rightColor: '#0E86B0',
    descPt: 'Tarifas aduaneiras, política industrial e reserva de mercado versus abertura comercial e cadeias globais.',
    descEn: 'Tariff protection, domestic industrial policy, and reshoring versus open trade and global value chains.',
    sources: 'IMF · WTO / MARPOR'
  },
  {
    id: 'imigracao',
    labelPt: 'Imigração',
    labelEn: 'Immigration',
    leftPt: 'Assimilação',
    rightPt: 'Multicultura',
    leftEn: 'Assimilation',
    rightEn: 'Multiculturalism',
    leftColor: '#CC3456',
    rightColor: '#6A45C0',
    descPt: 'Integração cultural e controle fronteiriço seletivo versus pluralismo multicultural e mobilidade aberta.',
    descEn: 'Cultural assimilation and selective border policy versus multicultural pluralism and open mobility.',
    sources: 'WVS Wave 7 · EVS'
  },
  {
    id: 'religiao',
    labelPt: 'Religião',
    labelEn: 'Religion',
    leftPt: 'Laico',
    rightPt: 'Confessional',
    leftEn: 'Secular',
    rightEn: 'Religious',
    leftColor: '#C65E0E',
    rightColor: '#3B50B5',
    descPt: 'Separação estrita entre fé e Estado na legislação pública versus autoridade moral e institucional da religião.',
    descEn: 'Strict separation of church and state in public law versus institutional and moral authority of religion.',
    sources: 'WVS Wave 7 · EVS · V-Dem'
  },
  {
    id: 'moral',
    labelPt: 'Moral',
    labelEn: 'Morality',
    leftPt: 'Progressista',
    rightPt: 'Tradicionalista',
    leftEn: 'Progressive',
    rightEn: 'Traditionalist',
    leftColor: '#D23E84',
    rightColor: '#74502C',
    descPt: 'Autonomia comportamental, equidade identitária e reforma de costumes versus tradição familiar e continuidade moral.',
    descEn: 'Social autonomy, civil rights expansion, and norm reform versus family tradition and moral continuity.',
    sources: 'WVS Wave 7 · EVS · FGV CPDOC'
  },
  {
    id: 'ecologia',
    labelPt: 'Ecologia',
    labelEn: 'Ecology',
    leftPt: 'Preservação',
    rightPt: 'Produtivismo',
    leftEn: 'Conservation',
    rightEn: 'Productivism',
    leftColor: '#2E8B57',
    rightColor: '#A86428',
    descPt: 'Limites biofísicos, conservação de biomas e descarbonização versus expansão extrativa e produtivismo material.',
    descEn: 'Biophysical limits, ecosystem conservation, and decarbonization versus extractive and industrial expansion.',
    sources: 'Yale EPI · WVS Wave 7'
  },
  {
    id: 'tecnociencia',
    labelPt: 'Tecnociência',
    labelEn: 'Technoscience',
    leftPt: 'Aceleração',
    rightPt: 'Precaução',
    leftEn: 'Acceleration',
    rightEn: 'Precaution',
    leftColor: '#4A74B8',
    rightColor: '#7B5EA7',
    descPt: 'Aceleração em IA, energia avançada e biotecnologia versus princípio da precaução e moratórias regulatórias.',
    descEn: 'Rapid deployment of AI, advanced energy, and biotech versus precautionary regulation and ethical restraint.',
    sources: 'WIPO · OECD / EVS'
  }
];

const PILLARS: Array<{
  key: Exclude<PillarKey, 'all'>;
  count: number;
  titlePt: string;
  titleEn: string;
  subPt: string;
  subEn: string;
  axisIds: string[];
}> = [
  {
    key: 'institutions',
    count: 5,
    titlePt: 'Instituições & Geopolítica',
    titleEn: 'Institutions & Geopolitics',
    subPt: 'Arquitetura do Estado, regime político, liberdades civis, defesa e inserção soberana.',
    subEn: 'State architecture, regime legitimacy, civil liberties, defense posture, and sovereignty.',
    axisIds: ['estrutura', 'representacao', 'poder', 'geopolitica', 'soberania']
  },
  {
    key: 'economy',
    count: 3,
    titlePt: 'Economia & Mercado',
    titleEn: 'Economy & Markets',
    subPt: 'Propriedade produtiva, coordenação estatal vs. preços livres e política comercial externa.',
    subEn: 'Productive ownership, state coordination vs. free pricing, and external trade regime.',
    axisIds: ['economia', 'controle', 'comercio']
  },
  {
    key: 'society',
    count: 5,
    titlePt: 'Sociedade, Ecologia & Tecnociência',
    titleEn: 'Society, Ecology & Technoscience',
    subPt: 'Coesão cultural, laicidade, costumes, fronteira ecológica e governança científico-tecnológica.',
    subEn: 'Cultural cohesion, secularism, social norms, ecological limits, and scientific governance.',
    axisIds: ['imigracao', 'religiao', 'moral', 'ecologia', 'tecnociencia']
  }
];

const DATA_SOURCES = [
  { code: 'V-Dem v14', detailPt: 'Regimes, liberdades civis e autonomia territorial', detailEn: 'Regimes, civil liberties & territorial autonomy' },
  { code: 'WVS 7 + EVS', detailPt: 'Valores sociais, confiança institucional e religião', detailEn: 'Social values, institutional trust & religion' },
  { code: 'MARPOR', detailPt: 'Programas partidários comparados e eixo econômico', detailEn: 'Comparative party manifestos & economic policy' },
  { code: 'SIPRI', detailPt: 'Gasto militar e postura estratégica comparada', detailEn: 'Military expenditure & strategic deterrence' },
  { code: 'Yale EPI', detailPt: 'Desempenho ambiental e transição climática', detailEn: 'Environmental performance & climate transition' },
  { code: 'WIPO', detailPt: 'Densidade de patentes, P&D e fronteira tecnológica', detailEn: 'Patent intensity, R&D & technological frontier' },
  { code: 'IMF', detailPt: 'Abertura comercial, gasto público e regulação', detailEn: 'Trade openness, public spending & regulation' },
  { code: 'FGV CPDOC / IBRE', detailPt: 'Historiografia política e séries macro-institucionais', detailEn: 'Political historiography & macro-institutional series' }
];

export function HowItWorksPage({ axes, onStartQuiz, onBackHome }: HowItWorksPageProps) {
  const isPt = LANG === 'pt';
  const [activeSec, setActiveSec] = useState<string>('por-que-falham');
  const [activePillar, setActivePillar] = useState<PillarKey>('all');

  const axisById = useMemo(() => new Map(axes.map((ax) => [ax.id, ax])), [axes]);
  const metaById = useMemo(() => new Map(AXIS_CATALOG_V2.map((ax) => [ax.id, ax])), []);

  useEffect(() => {
    const secs = Array.from(document.querySelectorAll<HTMLElement>('.e-how-sec[id]'));
    if (secs.length === 0 || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((e) => e.isIntersecting);
        if (hit?.target?.id) setActiveSec(hit.target.id);
      },
      { rootMargin: '-18% 0px -68% 0px' }
    );
    secs.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const toc = [
    { id: 'por-que-falham', label: isPt ? 'Por que testes comuns erram' : 'Why ordinary tests mislead' },
    { id: 'eixos-13', label: isPt ? 'Mapa dos 13 eixos' : '13 orthogonal axes map' },
    { id: 'pontuacao-v2', label: isPt ? 'CAT, TRI & Trade-Offs' : 'CAT, IRT & Trade-Offs' },
    { id: 'meta-indices', label: isPt ? '3 Meta-Índices epistêmicos' : '3 Epistemic Meta-Indices' },
    { id: 'integridade-espacial', label: isPt ? 'Matching & Halton QMC' : 'Spatial Matching & QMC' },
    { id: 'comparativo-v2', label: isPt ? 'Tabela comparativa' : 'Comparison matrix' }
  ];

  const comparisonRows = isPt
    ? [
        {
          criterion: 'Dimensionalidade & Desacoplamento',
          polus: '13 eixos ortogonais (Ecologia ≠ Tecnociência; Geopolítica ≠ Soberania)',
          legacy12: '12 eixos colineares com sobreposição ecológica/tecnológica',
          simple2d: '2 a 8 eixos planos com alta perda de variância'
        },
        {
          criterion: 'Modelo de Resposta (TRI)',
          polus: 'Samejima GRM + GGUM Unfolding (81 pontos) + correção ARS/ERS',
          legacy12: 'Soma linear fixa sem parâmetros de discriminação ou dificuldade',
          simple2d: 'Pontuação aditiva simples'
        },
        {
          criterion: 'Seleção de Questões',
          polus: 'CAT Bayesiano em 2 fases (26 âncoras 1L+1R + informação de Fisher)',
          legacy12: 'Lista estática fixa ou corte arbitrário',
          simple2d: 'Bloco fixo sem adaptação'
        },
        {
          criterion: 'Armadilha do Centro',
          polus: '"Não tenho opinião" isolado de "Neutro"; reduz certeza sem puxar para 50%',
          legacy12: 'Omissões somam no centro neutro (inflação centrista)',
          simple2d: 'Omissões tratadas como neutralidade'
        },
        {
          criterion: 'Trade-Offs & Valores Inegociáveis',
          polus: 'Dilemas Conjoint (Benefício vs. Custo) + Prioridades ×1,75 + Veto não-compensatório',
          legacy12: 'Todos os eixos têm peso uniforme e compensação linear',
          simple2d: 'Sem trade-offs nem mecanismo de veto'
        },
        {
          criterion: 'Colinearidade & Simetria',
          polus: 'Shrinkage Ledoit–Wolf (λ = 0,35; κ 198,5 → 11,6) + Simetria Espelho exata',
          legacy12: 'Distância Manhattan/Euclidiana inflada por eixos correlatos',
          simple2d: 'Distância euclidiana bruta'
        },
        {
          criterion: 'Incerteza & Empates',
          polus: '48 amostras Halton QMC → IC 95% por candidato e flag de Empate Técnico',
          legacy12: 'Número pontual sem margem de erro ou intervalo',
          simple2d: 'Número pontual sem margem de erro'
        },
        {
          criterion: 'Auditoria Prática vs. Discurso',
          polus: '1.587 perfis auditados (V-Dem, WVS 7, MARPOR, SIPRI, EPI, WIPO, IMF, FGV)',
          legacy12: 'Perfis editados manualmente sem separação discurso/prática',
          simple2d: 'Sem catálogo histórico/partidário auditado'
        }
      ]
    : [
        {
          criterion: 'Dimensionality & Decoupling',
          polus: '13 orthogonal axes (Ecology ≠ Technoscience; Geopolitics ≠ Sovereignty)',
          legacy12: '12 collinear axes merging ecological & technological stances',
          simple2d: '2 to 8 flat axes with severe variance loss'
        },
        {
          criterion: 'Response Model (IRT)',
          polus: 'Samejima GRM + GGUM Unfolding (81-pt grid) + ARS/ERS correction',
          legacy12: 'Fixed linear sum without discrimination or difficulty calibration',
          simple2d: 'Simple unweighted additive scoring'
        },
        {
          criterion: 'Item Selection',
          polus: '2-Phase Bayesian CAT (26 symmetric 1L+1R anchors + Fisher info)',
          legacy12: 'Static fixed list or arbitrary cutoff',
          simple2d: 'Static unadaptive block'
        },
        {
          criterion: 'Center Trap Protection',
          polus: '"No Opinion" isolated from "Neutral"; scales certainty without pulling to 50%',
          legacy12: 'Skips collapse into 50% neutral (artificial centrist inflation)',
          simple2d: 'Non-attitudes treated as neutral'
        },
        {
          criterion: 'Trade-Offs & Sacred Values',
          polus: 'Conjoint dilemmas (Benefit vs. Cost) + ×1.75 Priorities + Non-compensatory Veto',
          legacy12: 'Uniform weights and full linear compensation across axes',
          simple2d: 'No trade-offs or veto mechanism'
        },
        {
          criterion: 'Collinearity & Symmetry',
          polus: 'Ledoit–Wolf Shrinkage (λ = 0.35; κ 198.5 → 11.6) + Exact Mirror Symmetry',
          legacy12: 'Manhattan/Euclidean distance inflated by correlated dimensions',
          simple2d: 'Raw Euclidean distance'
        },
        {
          criterion: 'Uncertainty & Ties',
          polus: '48 Halton QMC draws → 95% Credible Intervals + Technical Tie detection',
          legacy12: 'Deterministic point score with zero error bands',
          simple2d: 'Deterministic point score only'
        },
        {
          criterion: 'Practice vs. Rhetoric Audit',
          polus: '1,587 audited profiles (V-Dem, WVS 7, MARPOR, SIPRI, EPI, WIPO, IMF, FGV)',
          legacy12: 'Hand-tuned vectors without rhetoric-vs-practice split',
          simple2d: 'No audited historical/party catalog'
        }
      ];

  const colHeaders = isPt
    ? ['Critério', 'Polus Engine v2.0', 'Testes 12-eixos tradicionais', 'Testes 2D / 8values']
    : ['Criterion', 'Polus Engine v2.0', 'Legacy 12-axis tests', '2D / 8values Tests'];

  const visiblePillars = activePillar === 'all' ? PILLARS : PILLARS.filter((p) => p.key === activePillar);

  return (
    <main className="ed e-legal e-how-page" id="conteudo-principal" tabIndex={-1}>
      <div className="e-wrap e-legal-wrap e-how-wrap">
        <header className="e-legal-head e-how-head">
          <div className="e-crumb-row">
            <nav className="e-crumb" aria-label="Breadcrumb">
              <button type="button" onClick={onBackHome}>{BREADCRUMB_HOME[LANG]}</button>
              <span aria-hidden="true">/</span>
              <span>{isPt ? 'Como funciona' : 'How it works'}</span>
            </nav>
            <span className="e-crumb-tag">POLUS ENGINE v2.0 · 13D</span>
          </div>

          <h1>
            {isPt
              ? 'Psicometria empírica e estatística espacial, não um jogo de rótulos'
              : 'Empirical psychometrics and spatial statistics — not an ideological parlor game'}
          </h1>
          <p className="e-lead e-how-lead">
            {isPt
              ? 'O Polus Engine v2.0 substitui somas lineares arbitrárias por Teoria de Resposta ao Item (GRM + GGUM), CAT Bayesiano em 2 fases, dilemas Conjoint de custo real, regularização de Ledoit–Wolf sobre 13 eixos ortogonais e propagação Quasi-Monte Carlo de Halton.'
              : 'Polus Engine v2.0 replaces arbitrary linear sums with Polytomous IRT (Samejima GRM + GGUM), 2-Phase Bayesian CAT, forced Conjoint trade-offs, Ledoit–Wolf shrinkage across 13 orthogonal axes, and deterministic Halton Quasi-Monte Carlo uncertainty bands.'}
          </p>

          <div className="e-how-hero-meta">
            <div className="e-how-pills" aria-label={isPt ? 'Especificações do motor' : 'Engine specifications'}>
              <span>{isPt ? '13 eixos ortogonais' : '13 orthogonal axes'}</span>
              <span>{isPt ? '39 · 52 · 260 questões' : '39 · 52 · 260 items'}</span>
              <span>Ledoit–Wolf λ = 0.35</span>
              <span>Halton QMC · IC 95%</span>
              <span>GNU AGPLv3</span>
            </div>
            <div className="e-how-hero-ctas">
              <VenomButton className="e-btn e-btn-primary" onClick={onStartQuiz}>
                {isPt ? 'Iniciar teste calibrado' : 'Start calibrated quiz'} <ArrowIcon />
              </VenomButton>
              <a className="e-btn e-btn-subtle" href="#eixos-13">
                {isPt ? 'Explorar os 13 eixos' : 'Explore the 13 axes'}
              </a>
            </div>
          </div>
        </header>

        <div className="e-legal-layout e-how-layout">
          <div className="e-legal-body e-how-body">
            {/* Section 1: Why ordinary political tests mislead */}
            <section className="e-legal-sec e-how-sec" id="por-que-falham" aria-labelledby="sec-why-fail">
              <p className="e-eyebrow">{isPt ? '01 · Diagnóstico metodológico' : '01 · Methodological diagnosis'}</p>
              <h2 id="sec-why-fail">
                {isPt ? 'Por que testes políticos comuns induzem ao erro' : 'Why ordinary political tests mislead'}
              </h2>
              <p className="e-how-sec-intro">
                {isPt
                  ? 'A maioria dos testes online herdou formulários de múltipla escolha sem calibração psicométrica. Quatro falhas estruturais distorcem o resultado final:'
                  : 'Most online political quizzes rely on uncalibrated additive Likert forms. Four structural flaws distort their outputs:'}
              </p>

              <div className="e-how-cards-grid">
                <article className="e-how-card">
                  <span className="e-how-card-tag">{isPt ? 'FALHA 01 · AQUIESCÊNCIA' : 'FLAW 01 · ACQUIESCENCE'}</span>
                  <h3>{isPt ? 'Viés de aquiescência e estilo extremo (ARS / ERS)' : 'Acquiescence & extreme response bias (ARS / ERS)'}</h3>
                  <p>
                    {isPt
                      ? 'Quem tende a concordar com frases assertivas ou clicar apenas nos extremos acumula pontuações artificiais. O Polus inicia com 26 âncoras simétricas (1 polo esquerdo + 1 polo direito por eixo) e estima ARS/ERS individuais na verossimilhança da TRI.'
                      : 'Respondents who systematically agree or pick extreme buttons accumulate artificial drift. Polus opens with 26 symmetric 1L+1R anchors and estimates individual ARS/ERS style parameters inside the IRT likelihood.'}
                  </p>
                </article>

                <article className="e-how-card">
                  <span className="e-how-card-tag">{isPt ? 'FALHA 02 · ARMADILHA DO CENTRO' : 'FLAW 02 · CENTER TRAP'}</span>
                  <h3>{isPt ? 'Confusão entre "Neutro" e "Não tenho opinião"' : 'Conflating "Neutral" with "No Opinion"'}</h3>
                  <p>
                    {isPt
                      ? 'Em testes comuns, pular ou desconhecer um tema joga a barra para 50%, aproximando o usuário de ideologias centristas. No Polus v2.0, "Não tenho opinião" não puxa o eixo para 50%: é contabilizado como taxa de omissão (skipRate) e reduz apenas a certeza estatística.'
                      : 'Conventional quizzes map unfamiliarity onto 50% neutral, artificially inflating centrist matches. Polus v2.0 separates "No Opinion" (NO_OPINION) from moderate Neutral: skips never pull scores toward 50%, adjusting only statistical certainty (skipRate).'}
                  </p>
                </article>

                <article className="e-how-card">
                  <span className="e-how-card-tag">{isPt ? 'FALHA 03 · COLINEARIDADE' : 'FLAW 03 · COLLINEARITY'}</span>
                  <h3>{isPt ? 'Inflação colinear na distância Manhattan' : 'Collinear Manhattan distance inflation'}</h3>
                  <p>
                    {isPt
                      ? 'Quando eixos correlatos (como ecologia e tecnologia, ou força militar e soberania) ficam fundidos ou recebem peso bruto idêntico, uma única convicção conta em dobro. Com 13 eixos desacoplados e shrinkage de Ledoit–Wolf (λ = 0,35), o número de condição cai de κ = 198,5 para κ = 11,6.'
                      : 'When correlated constructs are merged or weighted equally in raw Manhattan space, one conviction gets double-counted. Decoupling into 13 axes with Ledoit–Wolf shrinkage (λ = 0.35) cuts the empirical condition number from κ = 198.5 to κ = 11.6.'}
                  </p>
                </article>

                <article className="e-how-card">
                  <span className="e-how-card-tag">{isPt ? 'FALHA 04 · RETÓRICA VS. PRÁTICA' : 'FLAW 04 · RHETORIC VS. RECORD'}</span>
                  <h3>{isPt ? 'Slogan eleitoral no lugar de prática de governo' : 'Campaign slogans mistaken for office practice'}</h3>
                  <p>
                    {isPt
                      ? 'Programas partidários prometem o que governos não praticam. O catálogo do Polus separa o vetor de retórica declarada do vetor auditado de prática institucional (votos nominais, leis aprovadas, orçamento), exibindo divergências por eixo.'
                      : 'Manifestos frequently diverge from roll-call votes and executive decrees. Polus separates declared rhetoric from audited office practice across catalog entities, ranking on real practice while exposing axis-by-axis deltas.'}
                  </p>
                </article>
              </div>
            </section>

            {/* Section 2: 13 Orthogonal Axes Map */}
            <section className="e-legal-sec e-how-sec" id="eixos-13" aria-labelledby="sec-axes-13">
              <p className="e-eyebrow">{isPt ? '02 · Cartografia de 13 dimensões' : '02 · 13-dimensional cartography'}</p>
              <h2 id="sec-axes-13">
                {isPt ? 'Os 13 eixos ortogonais em 3 pilares' : 'The 13 orthogonal axes across 3 pillars'}
              </h2>
              <p className="e-how-sec-intro">
                {isPt
                  ? 'Cada eixo é calibrado de 0 a 100 em polos opostos sem hierarquia moral prévia. Filtre por pilar para inspecionar os 13 constructos:'
                  : 'Each axis spans 0–100 across two poles without built-in ideological bias. Filter by pillar to inspect all 13 constructs:'}
              </p>

              <div className="e-how-pillar-tabs" role="tablist" aria-label={isPt ? 'Filtrar pilares' : 'Filter pillars'}>
                {[
                  { key: 'all' as PillarKey, label: isPt ? 'Todos (13)' : 'All (13)' },
                  { key: 'institutions' as PillarKey, label: isPt ? 'Instituições & Geopolítica (5)' : 'Institutions & Geopolitics (5)' },
                  { key: 'economy' as PillarKey, label: isPt ? 'Economia & Mercado (3)' : 'Economy & Markets (3)' },
                  { key: 'society' as PillarKey, label: isPt ? 'Sociedade, Ecologia & Tecnociência (5)' : 'Society, Ecology & Technoscience (5)' }
                ].map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={activePillar === tab.key}
                    className={activePillar === tab.key ? 'e-how-tab is-active' : 'e-how-tab'}
                    onClick={() => setActivePillar(tab.key)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="e-how-pillars">
                {visiblePillars.map((pillar) => (
                  <div className="e-how-pillar-block" key={pillar.key}>
                    <div className="e-how-pillar-head">
                      <div>
                        <h3>{isPt ? pillar.titlePt : pillar.titleEn}</h3>
                        <p>{isPt ? pillar.subPt : pillar.subEn}</p>
                      </div>
                      <span className="e-how-pillar-badge">[{pillar.count}]</span>
                    </div>

                    <div className="e-how-axes-grid">
                      {pillar.axisIds.map((axisId) => {
                        const propAxis = axisById.get(axisId);
                        const meta = metaById.get(axisId);
                        if (!meta) return null;
                        const label = isPt ? (propAxis?.label ?? meta.labelPt) : meta.labelEn;
                        const leftPole = isPt ? (propAxis?.leftPole ?? meta.leftPt) : meta.leftEn;
                        const rightPole = isPt ? (propAxis?.rightPole ?? meta.rightPt) : meta.rightEn;
                        const leftColor = propAxis?.leftColor ?? meta.leftColor;
                        const rightColor = propAxis?.rightColor ?? meta.rightColor;
                        return (
                          <article className="e-how-axis-card" key={axisId}>
                            <div className="e-how-axis-top">
                              <span className="e-how-axis-ico">
                                <AxisIcon id={axisId} className="e-ico" />
                              </span>
                              <div>
                                <h4>{label}</h4>
                                <code>{axisId}</code>
                              </div>
                            </div>
                            <div className="e-how-axis-poles">
                              <span className="e-how-pole" style={{ '--pole-color': leftColor } as CSSProperties}>
                                <PoleIcon axisId={axisId} side="left" className="e-ico" />
                                {leftPole}
                              </span>
                              <span className="e-how-pole-sep" aria-hidden="true">↔</span>
                              <span className="e-how-pole is-right" style={{ '--pole-color': rightColor } as CSSProperties}>
                                {rightPole}
                                <PoleIcon axisId={axisId} side="right" className="e-ico" />
                              </span>
                            </div>
                            <p className="e-how-axis-desc">{isPt ? meta.descPt : meta.descEn}</p>
                            <p className="e-how-axis-src">{meta.sources}</p>
                          </article>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              <div className="e-how-callout-grid">
                <div className="e-how-callout">
                  <span className="e-how-card-tag">{isPt ? 'DESACOPLAMENTO 01' : 'DECOUPLING 01'}</span>
                  <h3>{isPt ? 'Por que Ecologia foi separada de Tecnociência' : 'Why Ecology was decoupled from Technoscience'}</h3>
                  <p>
                    {isPt
                      ? 'Testes 12-eixos tradicionais fundiam ecologia e tecnologia em um único eixo "Tecnologia ↔ Biologia". Isso tornava impossível distinguir o ecomodernismo pró-nuclear/IA (alta preservação + alta aceleração) do decrescimento preservacionista ou do extrativismo cético. Na v2.0, Ecologia (Preservação ↔ Produtivismo) e Tecnociência (Aceleração ↔ Precaução) são ortogonais.'
                      : 'Legacy 12-axis tests merged ecology and technology into one "Technology ↔ Biology" axis, making it impossible to separate pro-nuclear/AI ecomodernism (high conservation + high acceleration) from precautionary degrowth or industrial productivism. In v2.0, Ecology and Technoscience are independent axes.'}
                  </p>
                </div>
                <div className="e-how-callout">
                  <span className="e-how-card-tag">{isPt ? 'DESACOPLAMENTO 02' : 'DECOUPLING 02'}</span>
                  <h3>{isPt ? 'Por que Geopolítica foi separada de Soberania' : 'Why Geopolitics was decoupled from Sovereignty'}</h3>
                  <p>
                    {isPt
                      ? 'Força armada (Geopolítica: Militarista ↔ Pacifista) não coincide com integração supranacional (Soberania: Soberanista ↔ Multilateralista). Um Estado pode manter alta dissuasão militar com isolacionismo soberanista, ou apoiar coalizões multilaterais de defesa. A separação elimina falsos empates em política externa.'
                      : 'Military posture (Geopolitics: Militarist ↔ Pacifist) is distinct from supranational alignment (Sovereignty: Sovereigntist ↔ Multilateralist). A state or thinker can pair strong deterrence with sovereigntist non-alignment, or pacifism with multilateral institutions.'}
                  </p>
                </div>
              </div>

              <div className="e-how-sources">
                <p className="e-how-sources-label">
                  {isPt ? 'FONTES EMPÍRICAS DE CALIBRAÇÃO' : 'EMPIRICAL CALIBRATION SOURCES'}
                </p>
                <div className="e-how-sources-grid">
                  {DATA_SOURCES.map((src) => (
                    <div className="e-how-source-chip" key={src.code}>
                      <strong>{src.code}</strong>
                      <span>{isPt ? src.detailPt : src.detailEn}</span>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Section 3: How Scoring Works */}
            <section className="e-legal-sec e-how-sec" id="pontuacao-v2" aria-labelledby="sec-scoring">
              <p className="e-eyebrow">{isPt ? '03 · Pipeline psicométrico' : '03 · Psychometric pipeline'}</p>
              <h2 id="sec-scoring">
                {isPt ? 'Como a pontuação funciona em 4 estágios' : 'How scoring works in 4 stages'}
              </h2>

              <ol className="e-how-pipeline">
                <li className="e-how-stage">
                  <span className="e-how-stage-num">01</span>
                  <div>
                    <h3>{isPt ? 'CAT Bayesiano em 2 Fases (39 · 52 · 260 questões)' : '2-Phase Bayesian CAT (39 · 52 · 260 items)'}</h3>
                    <p>
                      {isPt
                        ? 'A Fase 1 aplica exatamente 26 âncoras balanceadas (1 afirmação de polo esquerdo + 1 de polo direito por eixo, alternadas) para zerar o viés de aquiescência. Na Fase 2, o seletor calcula a Informação de Fisher graduada e escolhe sequencialmente o item mais informativo para o eixo com maior desvio-padrão posterior (DP).'
                        : 'Phase 1 delivers 26 balanced anchors (1 left-keyed + 1 right-keyed per axis, interleaved) to eliminate acquiescence asymmetry. Phase 2 computes graded Fisher information and sequentially selects items targeting axes with the highest posterior SD.'}
                    </p>
                  </div>
                </li>

                <li className="e-how-stage">
                  <span className="e-how-stage-num">02</span>
                  <div>
                    <h3>{isPt ? 'TRI Politômica: Samejima GRM + GGUM Unfolding' : 'Polytomous IRT: Samejima GRM + GGUM Unfolding'}</h3>
                    <p>
                      {isPt
                        ? 'Cada eixo é estimado por Esperança a Posteriori (EAP) numa malha de quadratura bayesiana de 81 pontos (θ ∈ [0, 100], passo 1,25, prior σ = 28). Itens de dominância usam o Modelo de Resposta Graduada de Samejima; itens unfolding (modelo dobrado estilo GGUM em torno de b = 50) distinguem moderação pragmática de extremos.'
                        : 'Each axis is estimated via Bayesian EAP over an 81-point quadrature grid (θ ∈ [0, 100], step 1.25, prior σ = 28). Dominance items follow Samejima’s Graded Response Model, while symmetric GGUM-style unfolding items (peaking near b = 50) separate genuine moderation from ambivalence.'}
                    </p>
                  </div>
                </li>

                <li className="e-how-stage">
                  <span className="e-how-stage-num">03</span>
                  <div>
                    <h3>{isPt ? 'Dilemas Conjoint de Trade-Off (Benefício vs. Custo)' : 'Conjoint Policy Trade-Offs (Benefit vs. Cost)'}</h3>
                    <p>
                      {isPt
                        ? 'Concordar com benefícios sem custos custa zero na escala Likert. Os dilemas Conjoint apresentam 3 escolhas reais (A, B ou síntese C) com benefício e custo fiscal/institucional explícitos — refinando o vetor posterior (4, 5 ou 6 dilemas conforme o formato).'
                        : 'Likert statements let respondents endorse benefits without paying costs. Conjoint trade-offs force a choice among three concrete policy packages (A, B, or balanced C) with explicit benefits and costs — updating axis posteriors across 4, 5, or 6 dilemmas.'}
                    </p>
                  </div>
                </li>

                <li className="e-how-stage">
                  <span className="e-how-stage-num">04</span>
                  <div>
                    <h3>{isPt ? 'Prioridades (×1,75) & Veto Não-Compensatório' : 'Priorities (×1.75) & Non-Compensatory Vetos'}</h3>
                    <p>
                      {isPt
                        ? 'Até 3 eixos escolhidos como prioritários recebem multiplicador de saliência ×1,75. Já até 2 eixos marcados como princípios inegociáveis (além de convicções espontâneas extremas |θ − 50| ≥ 34) ativam um gate não-compensatório: se um perfil estiver no polo oposto além da tolerância (gap > 42), sofre penalidade exponencial exp(−κ·excesso²).'
                        : 'Up to 3 user-selected priority axes receive a ×1.75 salience multiplier. Up to 2 sacred-value veto axes (plus spontaneous extremes |θ − 50| ≥ 34) trigger a non-compensatory gate: candidates on the opposite pole beyond tolerance (gap > 42) receive an exponential penalty exp(−κ·excess²).'}
                    </p>
                  </div>
                </li>
              </ol>
            </section>

            {/* Section 4: The 3 Epistemic Meta-Indices */}
            <section className="e-legal-sec e-how-sec" id="meta-indices" aria-labelledby="sec-meta">
              <p className="e-eyebrow">{isPt ? '04 · Camada epistêmica & moral' : '04 · Epistemic & moral layer'}</p>
              <h2 id="sec-meta">
                {isPt ? 'Os 3 meta-índices epistêmicos do seu perfil' : 'The 3 epistemic meta-indices'}
              </h2>

              <div className="e-how-meta-grid">
                <article className="e-how-meta-card">
                  <span className="e-how-card-tag">{isPt ? 'META-ÍNDICE 01 · Π' : 'META-INDEX 01 · Π'}</span>
                  <h3>{isPt ? 'Índice de Pragmatismo vs. Dogmatismo (Π)' : 'Pragmatism vs. Doctrinaire Rigidity (Π)'}</h3>
                  <p>
                    {isPt
                      ? 'Baseado em Tetlock (1983/2003) e Zmigrod (2020), calcula um escore de 5 a 96 ponderando elasticidade nos trade-offs (35%), gradualismo institucional via itens unfolding (25%), calibração de intensidade (20%) e contenção de vetos absolutos (20%).'
                      : 'Grounded in Tetlock (1983/2003) and Zmigrod (2020), outputs a 5–96 score combining trade-off elasticity (35%), institutional gradualism via unfolding items (25%), intensity calibration (20%), and veto restraint (20%).'}
                  </p>
                </article>

                <article className="e-how-meta-card">
                  <span className="e-how-card-tag">{isPt ? 'META-ÍNDICE 02 · Q_d' : 'META-INDEX 02 · Q_d'}</span>
                  <h3>{isPt ? 'Cristalização vs. Sincretismo por Eixo' : 'Axis Crystallization vs. Syncretism'}</h3>
                  <p>
                    {isPt
                      ? 'Mede a tensão interna (Q_d) entre itens do mesmo eixo e a taxa de omissão (skipRate), classificando cada dimensão em 5 estados: polo consistente, moderação consistente, sincrético, baixa saliência ou alta incerteza.'
                      : 'Measures within-axis item tension (Q_d) alongside skipRate to classify every dimension into five epistemic states: consistent pole, consistent moderate, syncretic, low salience, or high uncertainty.'}
                  </p>
                </article>

                <article className="e-how-meta-card">
                  <span className="e-how-card-tag">{isPt ? 'META-ÍNDICE 03 · MFQ-2 + RWA/SDO' : 'META-INDEX 03 · MFQ-2 + RWA/SDO'}</span>
                  <h3>{isPt ? '6 Fundações Morais (MFQ-2) & Processo Dual' : '6-Factor MFQ-2 & Dual-Process RWA/SDO'}</h3>
                  <p>
                    {isPt
                      ? 'Projeta suas respostas nos 6 fatores do Moral Foundations Questionnaire 2 (Atari et al., 2023: Cuidado, Igualdade, Proporcionalidade, Lealdade, Autoridade e Pureza) e nos vetores motivacionais RWA e SDO (Duckitt, 2001).'
                      : 'Projects responses onto the 6 factors of Atari et al. (2023) MFQ-2 (Care, Equality, Proportionality, Loyalty, Authority, Purity) and Duckitt (2001) Dual-Process motivations (RWA threat-security & SDO hierarchy).'}
                  </p>
                </article>
              </div>
            </section>

            {/* Section 5: Spatial Matching & Statistical Integrity */}
            <section className="e-legal-sec e-how-sec" id="integridade-espacial" aria-labelledby="sec-spatial">
              <p className="e-eyebrow">{isPt ? '05 · Núcleo espacial unificado' : '05 · Unified spatial kernel'}</p>
              <h2 id="sec-spatial">
                {isPt ? 'Matching espacial e integridade estatística' : 'Spatial matching & statistical integrity'}
              </h2>

              <div className="e-how-math-grid">
                <article className="e-how-math-card">
                  <h3>{isPt ? 'Núcleo Merrill–Grofman (1999)' : 'Merrill–Grofman Kernel (1999)'}</h3>
                  <p>
                    {isPt
                      ? 'Combina perda de proximidade quadrática (72%) com termo direcional de região de aceitabilidade e penalidade a extremismo excedente (28%), convertido em afinidade via Compat = 100 · exp(−2,35 · L).'
                      : 'Combines normalized quadratic proximity loss (72%) with a directional acceptability-region term and excess-extremism penalty (28%), mapped to compatibility via Compat = 100 · exp(−2.35 · L).'}
                  </p>
                </article>

                <article className="e-how-math-card">
                  <h3>{isPt ? 'Shrinkage Ledoit–Wolf (λ = 0,35)' : 'Ledoit–Wolf Shrinkage (λ = 0.35)'}</h3>
                  <p>
                    {isPt
                      ? 'Pondera cada eixo pela unicidade derivada da matriz de correlação regularizada sobre todos os 1.587 vetores do catálogo, reduzindo o número de condição de 198,5 para 11,6.'
                      : 'Weights every axis by empirical uniqueness from the regularized correlation matrix across all 1,587 catalog vectors, lowering matrix condition number from 198.5 to 11.6.'}
                  </p>
                </article>

                <article className="e-how-math-card">
                  <h3>{isPt ? 'Invariante de Simetria Espelho' : 'Mirror Symmetry Invariant'}</h3>
                  <p>
                    {isPt
                      ? 'Garantia matemática verificada em teste automatizado: Compat(100 − u, 100 − t) === Compat(u, t). Inverter todos os 13 polos preserva identicamente a compatibilidade.'
                      : 'Mathematically enforced invariant: Compat(100 − u, 100 − t) === Compat(u, t). Flipping all 13 poles leaves compatibility strictly unchanged.'}
                  </p>
                </article>

                <article className="e-how-math-card">
                  <h3>{isPt ? 'Halton QMC · IC 95% & Empate Técnico' : 'Halton QMC · 95% CI & Technical Tie'}</h3>
                  <p>
                    {isPt
                      ? 'Propaga o erro-padrão bayesiano de cada eixo por 48 amostras determinísticas de Halton (bases primas 2..41 + Φ⁻¹ de Acklam), calculando intervalos IC 95%, probabilidade de vitória e Empate Técnico.'
                      : 'Propagates per-axis Bayesian standard errors through 48 deterministic Halton QMC draws (primes 2..41 + Acklam Φ⁻¹) to produce 95% credible intervals, win probabilities, and Technical Tie flags.'}
                  </p>
                </article>
              </div>
            </section>

            {/* Section 6: Comparison Table & CTA */}
            <section className="e-legal-sec e-how-sec" id="comparativo-v2" aria-labelledby="how-compare-heading">
              <p className="e-eyebrow">{isPt ? '06 · Síntese comparativa' : '06 · Comparative summary'}</p>
              <h2 id="how-compare-heading">
                {isPt ? 'Polus Engine v2.0 vs. modelos anteriores' : 'Polus Engine v2.0 vs. prior models'}
              </h2>

              <div
                tabIndex={0}
                role="region"
                aria-labelledby="how-compare-heading"
                className="e-how-table-wrap"
              >
                <table
                  className="e-how-table"
                  style={
                    {
                      '--label-2': `"${colHeaders[1]}"`,
                      '--label-3': `"${colHeaders[2]}"`,
                      '--label-4': `"${colHeaders[3]}"`
                    } as CSSProperties
                  }
                >
                  <thead>
                    <tr>
                      <th scope="col">{colHeaders[0]}</th>
                      <th scope="col" className="is-ours">{colHeaders[1]}</th>
                      <th scope="col">{colHeaders[2]}</th>
                      <th scope="col">{colHeaders[3]}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {comparisonRows.map((row) => (
                      <tr key={row.criterion}>
                        <th scope="row">{row.criterion}</th>
                        <td className="is-ours">{row.polus}</td>
                        <td>{row.legacy12}</td>
                        <td>{row.simple2d}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="e-how-cta-panel">
                <div>
                  <span className="e-how-card-tag">{isPt ? 'PRONTO PARA MEDIR?' : 'READY TO MEASURE?'}</span>
                  <h3>
                    {isPt
                      ? 'Descubra sua assinatura em 13 eixos com IC 95%'
                      : 'Map your 13-axis signature with calibrated 95% CIs'}
                  </h3>
                  <p>
                    {isPt
                      ? 'Escolha entre Rápido Adaptativo (39 + 4), Padrão Científico (52 + 5) ou Auditoria Completa (260 + 6) — 100% gratuito, local e auditável.'
                      : 'Choose Quick Adaptive (39 + 4), Scientific Standard (52 + 5), or Complete Audit (260 + 6) — 100% free, local, and auditable.'}
                  </p>
                </div>
                <div className="e-how-cta-actions">
                  <VenomButton className="e-btn e-btn-primary" onClick={onStartQuiz}>
                    {isPt ? 'Fazer o teste agora' : 'Take the test now'} <ArrowIcon />
                  </VenomButton>
                  <button type="button" className="e-btn e-btn-ghost" onClick={onBackHome}>
                    {isPt ? 'Voltar ao início' : 'Back to home'}
                  </button>
                </div>
              </div>
            </section>
          </div>

          <nav className="e-legal-toc e-how-toc" aria-label={isPt ? 'Nesta página' : 'On this page'}>
            <p>{isPt ? 'Nesta página' : 'On this page'}</p>
            {toc.map((item, idx) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={activeSec === item.id ? 'e-on' : undefined}
                onClick={() => setActiveSec(item.id)}
              >
                <span>{String(idx + 1).padStart(2, '0')}</span>
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </main>
  );
}
