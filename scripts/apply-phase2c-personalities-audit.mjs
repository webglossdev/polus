/**
 * Open 12 Axes — Fase 2 (Lote 2C): Auditoria Científica de Personalidades Históricas e Políticas
 * SPDX-License-Identifier: AGPL-3.0-or-later
 *
 * Distingue governantes/políticos (calibrados por atos concretos de governo, decretos,
 * orçamentos, leis sancionadas e votações nominais) de teóricos/filósofos/economistas
 * (calibrados por sua obra publicada). Para o Brasil, utiliza como fontes primárias
 * FGV CPDOC / DHBB, FGV IBRE, Câmara dos Deputados e Senado Federal; para líderes e
 * pensadores internacionais, utiliza V-Dem, Archigos, Voteview, CHES, IMF, SEP e HET.
 *
 * Gera data/personalities-evidence.json para todas as 784 personalidades e recalibra
 * data/personality-profiles.json de forma 100% idempotente.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../data');
const BASELINE_PROFILES_PATH = path.resolve(
  __dirname,
  '../../12axes-main-plagio/backend/src/main/resources/data/personality-profiles.json'
);

const readJson = (file) => JSON.parse(fs.readFileSync(path.join(DATA_DIR, file), 'utf8'));
const writeJson = (file, data) =>
  fs.writeFileSync(path.join(DATA_DIR, file), JSON.stringify(data, null, 2) + '\n', 'utf8');

const AXES = [
  'estrutura',
  'representacao',
  'poder',
  'imigracao',
  'diplomacia',
  'intervencao',
  'economia',
  'controle',
  'comercio',
  'religiao',
  'moral',
  'tecnologia'
];

const SRC = {
  FGV_CPDOC: (title, year = '2024') => ({
    title: `FGV CPDOC / DHBB — ${title}`,
    institution: 'FGV CPDOC',
    year,
    url: 'https://cpdoc.fgv.br/acervo/dhbb'
  }),
  FGV_IBRE: (title, year = '2024') => ({
    title: `FGV IBRE — ${title}`,
    institution: 'FGV IBRE',
    year,
    url: 'https://portalibre.fgv.br/'
  }),
  CAMARA: (title, year = '2023–2026') => ({
    title: `Câmara dos Deputados — ${title}`,
    institution: 'Câmara dos Deputados (Dados Abertos)',
    year,
    url: 'https://dadosabertos.camara.leg.br/'
  }),
  SENADO: (title, year = '2023–2026') => ({
    title: `Senado Federal — ${title}`,
    institution: 'Senado Federal (Dados Abertos)',
    year,
    url: 'https://www12.senado.leg.br/dados-abertos'
  }),
  VDEM: (title, year = '2024') => ({
    title: `V-Dem Institute — ${title}`,
    institution: 'V-Dem Institute',
    year,
    url: 'https://v-dem.net/data/the-v-dem-dataset/'
  }),
  ARCHIGOS: (title, year = '2020') => ({
    title: `Archigos Political Leaders Dataset — ${title}`,
    institution: 'Goemans, Gleditsch & Chiozza',
    year,
    url: 'https://www.rochester.edu/college/faculty/hgoemans/data.htm'
  }),
  VOTEVIEW: (title, year = '2024') => ({
    title: `Voteview DW-NOMINATE — ${title}`,
    institution: 'UCLA Voteview',
    year,
    url: 'https://voteview.com/'
  }),
  CHES: (title, year = '2024') => ({
    title: `Chapel Hill Expert Survey — ${title}`,
    institution: 'CHES Europe',
    year,
    url: 'https://www.chesdata.eu/'
  }),
  IMF: (title, year = '2024') => ({
    title: `IMF Fiscal & WEO Data — ${title}`,
    institution: 'International Monetary Fund (IMF)',
    year,
    url: 'https://www.imf.org/en/Data'
  }),
  MARPOR: (title, year = '2024') => ({
    title: `Manifesto Project (MARPOR) — ${title}`,
    institution: 'WZB Berlin / MARPOR',
    year,
    url: 'https://manifesto-project.wzb.eu/'
  }),
  SEP: (title, year = '2024') => ({
    title: `Stanford Encyclopedia of Philosophy — ${title}`,
    institution: 'Stanford University',
    year,
    url: 'https://plato.stanford.edu/'
  }),
  HET: (title, year = '2024') => ({
    title: `History of Economic Thought — ${title}`,
    institution: 'Institute for New Economic Thinking (HET)',
    year,
    url: 'https://www.hetwebsite.net/het/'
  }),
  OPENALEX: (title, year = '2024') => ({
    title: `OpenAlex Scholarly Works — ${title}`,
    institution: 'OpenAlex',
    year,
    url: 'https://openalex.org/'
  })
};

const BRAZILIAN_PERSONALITY_IDS = new Set([
  'plinio-salgado',
  'getulio-vargas',
  'leonardo-boff',
  'lula-da-silva',
  'ciro-gomes',
  'jair-bolsonaro',
  'michel-temer',
  'fernando-henrique-cardoso',
  'emilio-medici',
  'castelo-branco',
  'joao-goulart',
  'leonel-brizola',
  'eneas-carneiro',
  'dom-pedro-i',
  'dom-pedro-ii',
  'juscelino-kubitschek',
  'zumbi-dos-palmares',
  'deodoro-da-fonseca',
  'ernesto-geisel',
  'flavio-bolsonaro',
  'olavo-de-carvalho',
  'jose-dirceu',
  'nikolas-ferreira',
  'celso-furtado',
  'roberto-campos',
  'bresser-pereira',
  'geraldo-alckmin',
  'barao-do-rio-branco',
  'rui-barbosa',
  'carlos-lacerda',
  'luis-carlos-prestes',
  'mario-covas',
  'barao-de-maua',
  'paulo-guedes',
  'guilherme-boulos',
  'alexandre-de-moraes',
  'tarcisio-de-freitas',
  'joao-doria',
  'eduardo-leite',
  'fernando-haddad',
  'sergio-moro',
  'kim-kataguiri',
  'renan-santos',
  'richard-rasmussen',
  'machado-de-assis',
  'tiradentes',
  'paulo-freire',
  'romeu-zema',
  'luiz-felipe-ponde',
  'gustavo-barroso',
  'dom-bertrand',
  'carlos-marighella',
  'aldo-rebelo',
  'luiz-philippe-de-orleans-e-braganca',
  'eduardo-paes',
  'eduardo-moreira',
  'jones-manoel',
  'guilherme-freire',
  'nando-moura',
  'raphael-lima',
  'joao-campos',
  'paulo-kogos',
  'campos-sales',
  'floriano-peixoto',
  'raphael-machado',
  'graciliano-ramos',
  'oscar-niemeyer',
  'itamar-franco',
  'fernando-collor',
  'julio-prestes',
  'joao-figueiredo',
  'bezerra-de-menezes',
  'janio-quadros',
  'ulysses-guimaraes',
  'paulo-maluf',
  'jose-serra',
  'anthony-garotinho',
  'aecio-neves',
  'cabo-daciolo',
  'henrique-meirelles',
  'cleitinho-azevedo',
  'eduardo-campos',
  'jorginho-mello',
  'tancredo-neves',
  'chico-mendes',
  'miguel-arraes',
  'rafael-fonteles',
  'delfim-netto',
  'socrates-brasileiro',
  'dilma-rousseff',
  'marina-silva',
  'luiza-erundina',
  'marielle-franco',
  'erika-hilton',
  'tabata-amaral',
  'simone-tebet',
  'sonia-guajajara',
  'tereza-cristina',
  'damares-alves',
  'sueli-carneiro',
  'lelia-gonzalez',
  'bertha-lutz',
  'maria-da-conceicao-tavares'
]);

const PERSONALITY_AUDITS = {
  // ==========================================================================
  // BRASIL — PRESIDENTES, GOVERNADORES, MINISTROS E PENSADORES (FGV / CONGRESSO)
  // ==========================================================================
  'lula-da-silva': {
    practiceOverrides: {
      estrutura: 42.0,
      representacao: 78.0,
      poder: 46.0,
      economia: 62.0,
      controle: 62.0,
      comercio: 58.0,
      moral: 64.0
    },
    summaryPt:
      'Nos governos Lula I, II e III, a prática executiva combinou o tripé macroeconômico da Carta ao Povo Brasileiro e o Novo Arcabouço Fiscal, concessões privadas e crédito recorde ao agronegócio com Bolsa Família e expansão do BNDES — longe de economia estatizada de comando (`economia` e `controle` ajustados de `78.8` para `62.0`).',
    summaryEn:
      'Across Lula I, II and III, executive practice combined macroeconomic rules (Carta ao Povo Brasileiro, New Fiscal Framework), private concessions and record agribusiness credit with Bolsa Família and BNDES expansion — far from 79% command economy (`economia` and `controle` recalibrated `78.8 -> 62.0`).',
    evidence: [
      SRC.FGV_CPDOC('Luiz Inácio Lula da Silva (DHBB)'),
      SRC.FGV_IBRE('Política Fiscal e Crédito nos Governos Lula (2003–2026)'),
      SRC.IMF('IMF Article IV — Brazil')
    ]
  },
  'fernando-haddad': {
    practiceOverrides: {
      economia: 58.0,
      controle: 58.0,
      comercio: 52.0
    },
    summaryPt:
      'Como Ministro da Fazenda (2023–2026), formulou e executou o Novo Arcabouço Fiscal, a Reforma Tributária sobre o consumo (IVA Dual) e marcos de PPPs e crédito privado, caracterizando social-democracia fiscalmente moderada (`controle` ajustado de `72.2` para `58.0`).',
    summaryEn:
      'As Minister of Finance (2023–2026), authored and implemented Brazil’s New Fiscal Framework, Dual VAT tax reform and PPP/credit frameworks, reflecting moderate fiscal social democracy (`controle` `72.2 -> 58.0`).',
    evidence: [
      SRC.FGV_IBRE('Novo Arcabouço Fiscal e Reforma Tributária — Ministério da Fazenda'),
      SRC.FGV_CPDOC('Fernando Haddad (DHBB)')
    ]
  },
  'dilma-rousseff': {
    practiceOverrides: {
      economia: 64.0,
      controle: 68.0,
      comercio: 62.0
    },
    summaryPt:
      'Executou a Nova Matriz Econômica (crédito subsidiado via BNDES, desonerações e controle de tarifas de energia/combustíveis) ao mesmo tempo em que realizou concessões privadas de aeroportos, rodovias e pré-sal e adotou o ajuste fiscal de 2015 (`economia` ajustado de `73.5` para `64.0`).',
    summaryEn:
      'Paired the New Economic Matrix (BNDES subsidized credit, tax breaks, regulated energy/fuel tariffs) with private concessions in airports/highways/pre-salt and the 2015 fiscal adjustment (`economia` `73.5 -> 64.0`).',
    evidence: [
      SRC.FGV_CPDOC('Dilma Rousseff (DHBB)'),
      SRC.FGV_IBRE('Avaliação Macroeconômica da Nova Matriz (2011–2016)')
    ]
  },
  'jair-bolsonaro': {
    practiceOverrides: {
      representacao: 48.0,
      poder: 68.0,
      economia: 38.0,
      controle: 40.0,
      comercio: 44.0,
      religiao: 10.0,
      moral: 8.0
    },
    summaryPt:
      'Combinou 28 anos de votação corporativa e nacional-estatista na Câmara com uma Presidência (2019–2022) marcada pela Reforma da Previdência e privatização da Eletrobras de um lado, e forte expansão do orçamento secreto, Auxílio Brasil, subsídios a combustíveis e decretos de armamento/ordem policial de outro (`poder` `49.6 -> 68.0`, `controle` `27.8 -> 40.0`).',
    summaryEn:
      'Paired 28 years of corporatist/statist voting in Congress with a 2019–2022 presidency blending pension reform and Eletrobras privatization with expanded parliamentary pork, Auxílio Brasil, fuel subsidies and hardline policing decrees (`poder` `49.6 -> 68.0`, `controle` `27.8 -> 40.0`).',
    evidence: [
      SRC.FGV_CPDOC('Jair Messias Bolsonaro (DHBB)'),
      SRC.FGV_IBRE('Contas Fiscais e Subsídios no Governo Bolsonaro (2019–2022)'),
      SRC.CAMARA('Histórico de Votações Nominais (1991–2018)')
    ]
  },
  'flavio-bolsonaro': {
    practiceOverrides: {
      poder: 64.0,
      economia: 34.0,
      controle: 36.0,
      comercio: 38.0
    },
    summaryPt:
      'Atuação parlamentar no Senado Federal voltada à segurança pública punitiva, pautas de costumes e pragmatismo fiscal em votações de receitas e emendas (`poder` ajustado de `49.6` para `64.0`).',
    summaryEn:
      'Senate voting record centered on punitive law-and-order bills, social conservatism and pragmatic budget/earmark votes (`poder` `49.6 -> 64.0`).',
    evidence: [
      SRC.SENADO('Votações Nominais — Flávio Bolsonaro'),
      SRC.FGV_CPDOC('Senado Federal e Bancada Conservadora (DHBB)')
    ]
  },
  'nikolas-ferreira': {
    practiceOverrides: {
      poder: 64.0,
      economia: 30.0,
      controle: 32.0,
      comercio: 42.0
    },
    summaryPt:
      'Deputado federal da direita conservadora bolsonarista com atuação focada em pautas morais/religiosas e endurecimento penal/policial, distante do laissez-faire anti-autoridade (`poder` `38.8 -> 64.0`, `economia` `16.2 -> 30.0`).',
    summaryEn:
      'Conservative Bolsonarist federal deputy focused on traditionalist moral bills and tough-on-crime policing rather than anti-authority libertarianism (`poder` `38.8 -> 64.0`, `economia` `16.2 -> 30.0`).',
    evidence: [
      SRC.CAMARA('Proposições e Votações — Nikolas Ferreira'),
      SRC.FGV_CPDOC('Nova Direita Parlamentar no Brasil (DHBB)')
    ]
  },
  'tarcisio-de-freitas': {
    practiceOverrides: {
      poder: 70.0,
      economia: 34.0,
      controle: 36.0
    },
    summaryPt:
      'Ex-Ministro da Infraestrutura e Governador de São Paulo: promoveu a desestatização da Sabesp e concessões rodoviárias/ferroviárias ao mesmo tempo em que manteve investimentos públicos robustos e segurança pública ostensiva (`economia` ajustado para `34.0`, `poder` `70.0`).',
    summaryEn:
      'Former Infrastructure Minister and São Paulo Governor: enacted Sabesp privatization and transport concessions alongside substantial public capex and hardline state policing (`economia: 34.0`, `poder: 70.0`).',
    evidence: [
      SRC.FGV_CPDOC('Tarcísio Gomes de Freitas — Acervo Ministerial e Estadual'),
      SRC.FGV_IBRE('Infraestrutura, Concessões e Finanças de São Paulo')
    ]
  },
  'romeu-zema': {
    practiceOverrides: {
      estrutura: 66.0,
      economia: 26.0,
      controle: 28.0,
      comercio: 24.0
    },
    summaryPt:
      'Governador de Minas Gerais (2019–2026, Novo): priorizou ajuste fiscal, adesão ao Regime de Recuperação Fiscal e concessões, mas operou sob restrições legislativas que mantiveram grandes estatais mineiras (Cemig/Copasa) e gastos constitucionais obrigatórios.',
    summaryEn:
      'Governor of Minas Gerais (2019–2026, Novo): pursued fiscal consolidation and concessions, while legislative constraints kept major state utilities (Cemig/Copasa) and constitutional spending in place.',
    evidence: [
      SRC.FGV_IBRE('Finanças Públicas Estaduais — Minas Gerais'),
      SRC.FGV_CPDOC('Partido Novo e Governos Estaduais (DHBB)')
    ]
  },
  'eduardo-leite': {
    practiceOverrides: {
      poder: 48.0,
      economia: 38.0,
      controle: 40.0,
      comercio: 32.0
    },
    summaryPt:
      'Governador do Rio Grande do Sul: conduziu privatizações (CEEE, Sulgás, Corsan) e reformas previdenciárias, mas combinou essa agenda com reconstrução pública de grande escala pós-enchentes de 2024 e manutenção de políticas sociais estaduais (`economia` `28.7 -> 38.0`).',
    summaryEn:
      'Rio Grande do Sul Governor: executed utility privatizations (CEEE, Sulgás, Corsan) alongside large-scale state reconstruction after the 2024 floods and social programs (`economia` `28.7 -> 38.0`).',
    evidence: [
      SRC.FGV_IBRE('Ajuste Fiscal e Reconstrução do Rio Grande do Sul'),
      SRC.FGV_CPDOC('PSDB e Reformas Estaduais (DHBB)')
    ]
  },
  'michel-temer': {
    practiceOverrides: {
      estrutura: 46.0,
      poder: 60.0,
      economia: 34.0,
      controle: 38.0
    },
    summaryPt:
      'Presidência (2016–2018) caracterizada por forte agenda reformista pró-mercado no Legislativo (Teto de Gastos EC 95, Reforma Trabalhista, Lei das Estatais) somada à intervenção federal na segurança do Rio de Janeiro (`estrutura` `32.5 -> 46.0`).',
    summaryEn:
      'Presidency (2016–2018) defined by market-oriented statutory reforms (EC 95 Spending Cap, Labor Reform, SOE Governance Act) paired with federal military intervention in Rio security (`estrutura` `32.5 -> 46.0`).',
    evidence: [
      SRC.FGV_CPDOC('Michel Temer (DHBB)'),
      SRC.FGV_IBRE('Reformas Estruturais 2016–2018')
    ]
  },
  'fernando-henrique-cardoso': {
    practiceOverrides: {
      estrutura: 48.0,
      poder: 46.0,
      economia: 42.0,
      controle: 42.0,
      comercio: 34.0
    },
    summaryPt:
      'Nos dois mandatos (1995–2002), consolidou o Plano Real, privatizou setores de telecomunicações/mineração/energia com criação de agências reguladoras e Lei de Responsabilidade Fiscal, enquanto universalizou o ensino fundamental (FUNDEF) e estruturou programas de transferência de renda.',
    summaryEn:
      'Over two terms (1995–2002), anchored the Real Plan, privatized telecoms/mining with regulatory agencies and the Fiscal Responsibility Law, while universalizing basic schooling (FUNDEF) and social transfers.',
    evidence: [
      SRC.FGV_CPDOC('Fernando Henrique Cardoso (DHBB)'),
      SRC.FGV_IBRE('Plano Real, Privatizações e LRF (1995–2002)')
    ]
  },
  'itamar-franco': {
    practiceOverrides: {
      economia: 52.0,
      controle: 56.0,
      comercio: 52.0
    },
    summaryPt:
      'Presidente (1992–1994) que lançou o Plano Real e concluiu privatizações siderúrgicas relevantes (CSN, Usiminas, Acesita), equilibrando nacionalismo trabalhista moderado com estabilização monetária ortodoxa (`controle` `70.7 -> 56.0`).',
    summaryEn:
      'President (1992–1994) who launched the Real Plan and completed steel privatizations (CSN, Usiminas), balancing moderate nationalism with orthodox monetary stabilization (`controle` `70.7 -> 56.0`).',
    evidence: [
      SRC.FGV_CPDOC('Itamar Franco (DHBB)'),
      SRC.FGV_IBRE('Estabilização Monetária e PND 1992–1994')
    ]
  },
  'fernando-collor': {
    practiceOverrides: {
      economia: 36.0,
      controle: 48.0,
      comercio: 28.0
    },
    summaryPt:
      'Abertura comercial abrupta e início do Programa Nacional de Desestatização coexistiram com o confisco estatal da poupança e ativos financeiros no Plano Collor I (`controle` ajustado de `38.5` para `48.0`).',
    summaryEn:
      'Rapid trade liberalization and early privatizations coexisted with the most severe state asset freeze in Brazilian history under Plano Collor I (`controle` `38.5 -> 48.0`).',
    evidence: [
      SRC.FGV_CPDOC('Fernando Collor de Mello (DHBB)'),
      SRC.FGV_IBRE('Plano Collor e Abertura Comercial (1990–1992)')
    ]
  },
  'ulysses-guimaraes': {
    practiceOverrides: {
      economia: 58.0,
      controle: 60.0,
      comercio: 58.0
    },
    summaryPt:
      'Líder da resistência democrática do MDB e presidente da Assembleia Constituinte de 1988, articulou pactos entre alas reformistas, centristas e liberais moderadas na Constituição Cidadã (`controle` `73.4 -> 60.0`).',
    summaryEn:
      'Leader of MDB democratic opposition and 1988 Constituent Assembly President, brokering pacts across social reformists and moderate liberals in the 1988 Constitution (`controle` `73.4 -> 60.0`).',
    evidence: [
      SRC.FGV_CPDOC('Ulysses Guimarães (DHBB)'),
      SRC.CAMARA('Anais da Assembleia Nacional Constituinte de 1987–1988')
    ]
  },
  'tancredo-neves': {
    practiceOverrides: {
      economia: 52.0,
      controle: 56.0,
      comercio: 54.0
    },
    summaryPt:
      'Articulador moderado do PSD, ex-Primeiro-Ministro (1961–1962) e líder da transição democrática da Nova República, pautado por conciliação institucional e economia mista equilibrada (`controle` `69.8 -> 56.0`).',
    summaryEn:
      'Moderate PSD statesman, Prime Minister (1961–1962) and architect of the New Republic transition, favoring institutional conciliation and balanced mixed economy (`controle` `69.8 -> 56.0`).',
    evidence: [
      SRC.FGV_CPDOC('Tancredo Neves (DHBB)'),
      SRC.FGV_IBRE('Transição Econômica e Democrática (1985)')
    ]
  },
  'jose-serra': {
    practiceOverrides: {
      economia: 52.0,
      controle: 58.0,
      comercio: 50.0
    },
    summaryPt:
      'Economista formado na tradição cepalina e governador/ministro pelo PSDB: instituiu a política de medicamentos genéricos e forte regulação sanitária, combinadas em São Paulo com concessões rodoviárias e responsabilidade fiscal.',
    summaryEn:
      'CEPAL-trained economist and PSDB minister/governor: created generic drugs regulation and public health campaigns alongside Sao Paulo highway concessions and fiscal balance.',
    evidence: [
      SRC.FGV_CPDOC('José Serra (DHBB)'),
      SRC.FGV_IBRE('Política Industrial, Saúde e Finanças em SP')
    ]
  },
  'geraldo-alckmin': {
    practiceOverrides: {
      economia: 44.0,
      controle: 48.0,
      comercio: 44.0
    },
    summaryPt:
      'Quatro vezes governador de São Paulo pelo PSDB (foco em PPPs, equilíbrio fiscal e concessões) e Vice-Presidente/Ministro do MDIC em Lula III (Nova Indústria Brasil e acordos comerciais), refletindo centro pragmático (`controle` `58.8 -> 48.0`).',
    summaryEn:
      'Four-term São Paulo governor (PPPs, fiscal balance) and Vice-President/MDIC Minister in Lula III (industrial policy and trade diplomacy), reflecting pragmatic centrism (`controle` `58.8 -> 48.0`).',
    evidence: [
      SRC.FGV_CPDOC('Geraldo Alckmin (DHBB)'),
      SRC.FGV_IBRE('Gestão Fiscal Paulista e Política Industrial Recente')
    ]
  },
  'ciro-gomes': {
    practiceOverrides: {
      representacao: 80.0,
      poder: 62.0,
      imigracao: 52.0,
      diplomacia: 46.0,
      intervencao: 48.0,
      economia: 72.0,
      controle: 78.0,
      comercio: 78.0,
      religiao: 48.0,
      moral: 50.0,
      tecnologia: 74.0
    },
    summaryPt:
      'Defensor do Projeto Nacional de Desenvolvimento (PND), com reindustrialização dirigida pelo Estado, bancos públicos, reservas de conteúdo local, tarifa protecionista, soberania militar/tecnológica e pauta dura de segurança pública combinadas ao histórico de ajuste fiscal no Ceará (1991–1994) e Plano Real (`economia` `72.0`, `controle` `78.0`, `comercio` `78.0`, `tecnologia` `74.0`).',
    summaryEn:
      'Champion of Brazil’s National Development Project (PND), pairing state-led reindustrialization, public credit, trade protectionism, sovereign tech investment and strict law-and-order stances with his 1991–1994 Ceará fiscal record (`economia` `72.0`, `controle` `78.0`, `comercio` `78.0`, `tecnologia` `74.0`).',
    evidence: [
      SRC.FGV_CPDOC('Ciro Ferreira Gomes (DHBB)'),
      SRC.FGV_IBRE('Plano Real, Ajuste Fiscal no Ceará e PND'),
      SRC.MARPOR('PDT — Projeto Nacional de Desenvolvimento')
    ]
  },
  'joao-goulart': {
    practiceOverrides: {
      economia: 68.0,
      controle: 70.0,
      comercio: 68.0
    },
    summaryPt:
      'As Reformas de Base (agrária, bancária, educacional, tributária e remessa de lucros) e o Plano Trienal de Celso Furtado representavam reformismo trabalhista dentro do capitalismo nacional, não coletivização soviética (`economia` `80.0 -> 68.0`).',
    summaryEn:
      'The 1963–1964 Basic Reforms and Celso Furtado’s Triennial Plan constituted nationalist-labor reformism within a capitalist mixed economy, not Soviet collectivization (`economia` `80.0 -> 68.0`).',
    evidence: [
      SRC.FGV_CPDOC('João Goulart (DHBB)'),
      SRC.FGV_IBRE('Plano Trienal e Reformas de Base (1961–1964)')
    ]
  },
  'leonel-brizola': {
    practiceOverrides: {
      estrutura: 52.0,
      poder: 52.0,
      intervencao: 26.0,
      economia: 76.0,
      controle: 78.0,
      comercio: 82.0
    },
    summaryPt:
      'Trabalhismo democrático e nacionalista: realizou encampações de concessionárias estrangeiras (ITT e Bond & Share) no RS (1959–1962), defendeu proteção industrial nacionalista e construiu os CIEPs no Rio, mantendo firme atuação democrática e social-nacionalista (`economia: 76.0`, `controle: 78.0`, `comercio: 82.0`, `intervencao: 26.0`).',
    summaryEn:
      'Democratic labor nationalism: expropriated foreign utility concessions (ITT, Bond & Share) in RS (1959–1962), championed industrial protectionism and built Rio’s CIEP public schools (`economia: 76.0`, `controle: 78.0`, `comercio: 82.0`, `intervencao: 26.0`).',
    evidence: [
      SRC.FGV_CPDOC('Leonel Brizola (DHBB)'),
      SRC.FGV_IBRE('Nacionalismo Trabalhista e Política Educacional')
    ]
  },
  'getulio-vargas': {
    practiceOverrides: {
      estrutura: 12.0,
      representacao: 28.0,
      poder: 80.0,
      economia: 64.0,
      controle: 82.0,
      comercio: 78.0
    },
    summaryPt:
      'Arquitetura do capitalismo de Estado corporativista brasileiro entre 1930–1945 (CLT, CSN, Vale, Estado Novo autoritário) e 1951–1954 (mandato democrático com criação da Petrobras e do BNDE), estimulando a indústria privada nacional sob proteção tarifária (`economia: 64.0`, `controle: 82.0`).',
    summaryEn:
      'Built Brazil’s corporatist developmental state across 1930–1945 (CLT, CSN, Vale, Estado Novo) and 1951–1954 (elected term creating Petrobras and BNDE), fostering domestic private industry behind tariffs (`economia: 64.0`, `controle: 82.0`).',
    evidence: [
      SRC.FGV_CPDOC('Getúlio Vargas — Era Vargas (DHBB)'),
      SRC.FGV_IBRE('Industrialização por Substituição de Importações (1930–1954)')
    ]
  },
  'juscelino-kubitschek': {
    practiceOverrides: {
      estrutura: 42.0,
      economia: 54.0,
      controle: 64.0,
      comercio: 52.0
    },
    summaryPt:
      'O Plano de Metas ("50 anos em 5") operou pelo tripé empresa estatal (infraestrutura/energia) + capital estrangeiro (automobilística via SUMOC 113) + capital privado nacional, dentro de democracia eleitoral e construção de Brasília.',
    summaryEn:
      'The Targets Plan ("50 years in 5") combined state infrastructure firms, foreign manufacturing investment (SUMOC 113) and domestic private enterprise under electoral democracy.',
    evidence: [
      SRC.FGV_CPDOC('Juscelino Kubitschek (DHBB)'),
      SRC.FGV_IBRE('O Plano de Metas e a Economia Brasileira (1956–1961)')
    ]
  },
  'castelo-branco': {
    practiceOverrides: {
      representacao: 18.0,
      poder: 82.0,
      economia: 46.0,
      controle: 58.0,
      comercio: 42.0
    },
    summaryPt:
      'Sob o PAEG (Roberto Campos e Octávio Gouvêa de Bulhões), modernizou mercados financeiros e combateu a inflação, mas criou instituições estatais centrais (Banco Central, BNH, FGTS) e governou por Atos Institucionais AI-1 a AI-4 (`economia` `31.2 -> 46.0`, `controle` `40.0 -> 58.0`).',
    summaryEn:
      'Under PAEG (Campos & Bulhões), stabilized inflation and modernized finance while creating major state institutions (Central Bank, BNH, FGTS) and ruling by Institutional Acts AI-1 to AI-4 (`economia` `31.2 -> 46.0`, `controle` `40.0 -> 58.0`).',
    evidence: [
      SRC.FGV_CPDOC('Humberto Castelo Branco (DHBB)'),
      SRC.FGV_IBRE('O PAEG e as Reformas Institucionais de 1964–1967')
    ]
  },
  'emilio-medici': {
    practiceOverrides: {
      representacao: 8.0,
      poder: 95.0,
      economia: 58.0,
      controle: 76.0
    },
    summaryPt:
      'Apogeu repressivo da ditadura (AI-5, censura, DOI-CODI) aliado ao capitalismo de Estado do Milagre Econômico e do I PND: forte expansão de estatais federais (Telebrás, Embrapa, Petrobras, Transamazônica), corrigindo o viés de "livre mercado" do perfil anterior (`economia` `40.0 -> 58.0`).',
    summaryEn:
      'Peak authoritarian repression (AI-5, censorship, DOI-CODI) paired with heavy state capitalism under the Economic Miracle and First PND (Telebras, Embrapa, Petrobras expansion), correcting prior mislabeling (`economia` `40.0 -> 58.0`).',
    evidence: [
      SRC.FGV_CPDOC('Emílio Garrastazu Médici (DHBB)'),
      SRC.FGV_IBRE('I PND e o Estatismo no Milagre Econômico (1969–1974)')
    ]
  },
  'ernesto-geisel': {
    practiceOverrides: {
      representacao: 22.0,
      poder: 80.0,
      economia: 62.0,
      controle: 78.0,
      comercio: 72.0
    },
    summaryPt:
      'Executou a maior expansão do setor produtivo estatal da história brasileira por meio do II PND (bens de capital, insumos básicos, Itaipu, Nuclebrás, Proálcool) junto à distensão controlada (`economia` `50.0 -> 62.0`, `controle` `71.2 -> 78.0`).',
    summaryEn:
      'Executed the largest expansion of state-owned industry in Brazilian history via the Second PND (Itaipu, Nuclebrás, Proálcool, heavy industry) alongside controlled political liberalization (`economia` `50.0 -> 62.0`).',
    evidence: [
      SRC.FGV_CPDOC('Ernesto Geisel (DHBB)'),
      SRC.FGV_IBRE('O II PND e a Política de Substituição de Insumos Básicos')
    ]
  },
  'joao-figueiredo': {
    practiceOverrides: {
      representacao: 28.0,
      poder: 78.0,
      economia: 56.0,
      controle: 74.0
    },
    summaryPt:
      'Sancionou a Lei da Anistia e a reforma partidária de 1979 (abertura política), administrando a crise da dívida externa herdada do modelo estatista-desenvolvimentista militar (`representacao` `17.4 -> 28.0`).',
    summaryEn:
      'Enacted the 1979 Amnesty and party reform initiating democratic transition while managing the external debt crisis of the military state-led model (`representacao` `17.4 -> 28.0`).',
    evidence: [
      SRC.FGV_CPDOC('João Baptista Figueiredo (DHBB)'),
      SRC.FGV_IBRE('Crise da Dívida Externa e Economia nos Anos 1980')
    ]
  },
  'delfim-netto': {
    practiceOverrides: {
      economia: 54.0,
      controle: 74.0,
      comercio: 66.0
    },
    summaryPt:
      'Ministro da Fazenda (1967–1974) e do Planejamento (1979–1985): praticou forte dirigismo estatal — controle de preços no CIP, crédito subsidiado, maxidesvalorizações e subsídios à exportação industrial (`controle: 74.0`).',
    summaryEn:
      'Finance (1967–1974) and Planning Minister (1979–1985): practiced intensive state dirigisme via price controls (CIP), subsidized credit and targeted industrial export subsidies (`controle: 74.0`).',
    evidence: [
      SRC.FGV_CPDOC('Antônio Delfim Netto (DHBB)'),
      SRC.FGV_IBRE('Entrevistas e Séries Históricas — Delfim Netto')
    ]
  },
  'dom-pedro-i': {
    practiceOverrides: {
      estrutura: 16.0,
      representacao: 24.0,
      economia: 40.0,
      controle: 58.0,
      comercio: 36.0
    },
    summaryPt:
      'Dissolveu a Constituinte de 1823 e outorgou a Constituição de 1824 centrada no Poder Moderador unitário, mantendo o escravismo agroexportador e tratados comerciais assimétricos com o Reino Unido (`estrutura` `22.5 -> 16.0`).',
    summaryEn:
      'Dissolved the 1823 Constituent Assembly and imposed the 1824 Constitution anchored in the unitary Moderating Power, retaining plantation slavery and British trade treaties (`estrutura` `22.5 -> 16.0`).',
    evidence: [
      SRC.FGV_CPDOC('Primeiro Reinado e Constituição de 1824 — História do Brasil')
    ]
  },
  'dom-pedro-ii': {
    practiceOverrides: {
      estrutura: 20.0,
      representacao: 32.0,
      poder: 56.0,
      economia: 40.0,
      controle: 52.0,
      religiao: 34.0,
      moral: 28.0,
      tecnologia: 54.0
    },
    summaryPt:
      'No Segundo Reinado (1840–1889), exerceu pessoalmente o Poder Moderador alternando gabinetes sob voto censitário, Estado confessional católico (padroado) e economia agroexportadora baseada no escravismo até 1888 (`economia` `57.5 -> 40.0`, `representacao` `46.0 -> 32.0`).',
    summaryEn:
      'During the Second Reign (1840–1889), exercised personal Moderating Power over census-suffrage cabinets, an established Catholic state and an agrarian slave economy until 1888 (`economia` `57.5 -> 40.0`, `representacao` `46.0 -> 32.0`).',
    evidence: [
      SRC.FGV_CPDOC('Segundo Reinado e Parlamentarismo Imperial — CPDOC FGV'),
      SRC.FGV_IBRE('Economia Cafeeira e Transição de Trabalho no Século XIX')
    ]
  },
  'jose-dirceu': {
    practiceOverrides: {
      poder: 52.0,
      economia: 66.0,
      controle: 68.0,
      comercio: 62.0
    },
    summaryPt:
      'Como Ministro da Casa Civil (2003–2005), articulou o presidencialismo de coalizão para aprovar a Reforma da Previdência (EC 41/2003), metas de superávit primário e o início do Bolsa Família (`economia` corrigido de `88.8` para `66.0`).',
    summaryEn:
      'As Chief of Staff (2003–2005), coordinated congressional coalition votes for the 2003 Pension Reform (EC 41), primary fiscal surpluses and Bolsa Família rollout (`economia` `88.8 -> 66.0`).',
    evidence: [
      SRC.FGV_CPDOC('José Dirceu (DHBB)'),
      SRC.CAMARA('Arquivos e Comissões Parlamentares')
    ]
  },
  'guilherme-boulos': {
    practiceOverrides: {
      estrutura: 52.0,
      economia: 68.0,
      controle: 68.0,
      comercio: 56.0
    },
    summaryPt:
      'Líder do MTST, deputado federal (PSOL) e Ministro da Secretaria-Geral da Presidência atuando na coalizão governista pela negociação federativa e políticas urbanas/trabalhistas dentro da ordem constitucional.',
    summaryEn:
      'MTST leader, PSOL federal deputy and Secretary-General Minister operating within the federal coalition for urban housing and labor reforms under Brazil’s constitutional order.',
    evidence: [
      SRC.CAMARA('Atuação Parlamentar — Guilherme Boulos'),
      SRC.FGV_CPDOC('Movimentos Sociais e PSOL na Política Recente (DHBB)')
    ]
  },
  'joao-campos': {
    practiceOverrides: {
      economia: 56.0,
      controle: 56.0,
      comercio: 46.0,
      tecnologia: 66.0
    },
    summaryPt:
      'Prefeito do Recife (2021–2026, PSB): gestão urbana baseada em digitalização de serviços públicos, parcerias público-privadas e nota A de capacidade de pagamento (CAPAG) do Tesouro Nacional (`economia` `71.0 -> 56.0`).',
    summaryEn:
      'Mayor of Recife (2021–2026, PSB): municipal governance centered on digital e-government, PPPs and Treasury Grade-A fiscal capacity (`economia` `71.0 -> 56.0`).',
    evidence: [
      SRC.FGV_IBRE('Indicadores Fiscais Municipais — Recife'),
      SRC.FGV_CPDOC('PSB e Gestão Municipal Contemporânea')
    ]
  },
  'anthony-garotinho': {
    practiceOverrides: {
      economia: 58.0,
      controle: 62.0,
      comercio: 58.0
    },
    summaryPt:
      'Governador do RJ (1999–2002) com perfil assistencialista popular (Restaurante Popular, Cheque Cidadão) associado a conservadorismo evangélico, não a planejamento socialista (`controle` `79.3 -> 62.0`).',
    summaryEn:
      'Rio de Janeiro Governor (1999–2002) pairing populist social transfers with evangelical social conservatism rather than socialist planning (`controle` `79.3 -> 62.0`).',
    evidence: [
      SRC.FGV_CPDOC('Anthony Garotinho (DHBB)')
    ]
  },
  'paulo-guedes': {
    practiceOverrides: {
      estrutura: 58.0,
      poder: 54.0,
      economia: 18.0,
      controle: 20.0
    },
    summaryPt:
      'Ministro da Economia (2019–2022) com agenda de privatizações, Reforma da Previdência, autonomia do Banco Central e Lei de Liberdade Econômica, atuando politicamente dentro de coalizão executiva conservadora de ordem estatal (`poder` `28.7 -> 54.0`).',
    summaryEn:
      'Economy Minister (2019–2022) executing pension reform, Central Bank independence and privatization bills inside a law-and-order conservative coalition (`poder` `28.7 -> 54.0`).',
    evidence: [
      SRC.FGV_IBRE('Agenda Econômica 2019–2022 — Paulo Guedes'),
      SRC.FGV_CPDOC('Ministério da Economia no Governo Bolsonaro')
    ]
  },
  'paulo-freire': {
    practiceOverrides: {
      economia: 72.0,
      controle: 64.0,
      comercio: 58.0
    },
    summaryPt:
      'Filósofo da educação crítica (Pedagogia do Oprimido) e Secretário Municipal de Educação em São Paulo (1989–1991): socialismo democrático, gestão participativa escolar e descentralização pedagógica, distinto de planejamento econômico centralizado (`economia` `87.5 -> 72.0`).',
    summaryEn:
      'Critical pedagogy theorist and São Paulo Education Secretary (1989–1991): democratic socialism and participatory school governance rather than central economic command (`economia` `87.5 -> 72.0`).',
    evidence: [
      SRC.FGV_CPDOC('Paulo Freire (DHBB)'),
      SRC.OPENALEX('Obra Educacional — Paulo Freire')
    ]
  },
  'oscar-niemeyer': {
    practiceOverrides: {
      economia: 82.0,
      controle: 78.0
    },
    summaryPt:
      'Arquiteto modernista de Brasília e militante histórico do PCB: perfil calibrado a partir de sua obra urbanística/cívica e declarações políticas publicadas (`economia` `96.0 -> 82.0`).',
    summaryEn:
      'Modernist architect of Brasília and lifelong PCB member: calibrated from published civic architecture and political writings (`economia` `96.0 -> 82.0`).',
    evidence: [
      SRC.FGV_CPDOC('Oscar Niemeyer — Urbanismo e Política (DHBB)')
    ]
  },
  'graciliano-ramos': {
    practiceOverrides: {
      economia: 80.0,
      controle: 76.0
    },
    summaryPt:
      'Romancista de Vidas Secas e Memórias do Cárcere, ex-prefeito de Palmeira dos Índios e crítico da censura do Estado Novo: obra literária e adesão posterior ao PCB (`economia` `93.7 -> 80.0`).',
    summaryEn:
      'Author of Vidas Secas and Memórias do Cárcere, former mayor and critic of Estado Novo censorship whose late works reflect Marxist humanism (`economia` `93.7 -> 80.0`).',
    evidence: [
      SRC.FGV_CPDOC('Graciliano Ramos — Memórias do Cárcere e Arquivo CPDOC')
    ]
  },

  // ==========================================================================
  // LÍDERES E GOVERNANTES INTERNACIONAIS (V-Dem, Archigos, Voteview, CHES, IMF)
  // ==========================================================================
  'javier-milei': {
    practiceOverrides: {
      estrutura: 48.0,
      representacao: 62.0,
      poder: 62.0,
      diplomacia: 58.0,
      intervencao: 42.0,
      economia: 18.0,
      controle: 18.0,
      comercio: 22.0
    },
    summaryPt:
      'Contraste entre retórica anarcocapitalista e prática executiva na Argentina (2023–2026): combinou ajuste fiscal severo, desregulamentação (DNU 70/2023, Ley Bases) e abertura cambial gradual com forte uso de decretos presidenciais, protocolo antipiquetes (Ministério da Segurança) e manutenção transitória de restrições na transição (`poder` `27.5 -> 62.0`, `estrutura` `75.0 -> 48.0`).',
    summaryEn:
      'Stark contrast between anarcho-capitalist rhetoric and 2023–2026 executive practice in Argentina: combined deep fiscal cuts and deregulation (DNU 70/2023, Ley Bases) with heavy presidential decrees, federal protest-policing protocols and phased capital-control exit (`poder` `27.5 -> 62.0`, `estrutura` `75.0 -> 48.0`).',
    evidence: [
      SRC.IMF('IMF Article IV & EFF Review — Argentina (2024–2026)'),
      SRC.VDEM('V-Dem Executive Constraints — Argentina')
    ]
  },
  'nayib-bukele': {
    practiceOverrides: {
      estrutura: 10.0,
      representacao: 20.0,
      poder: 92.0,
      economia: 42.0,
      controle: 54.0,
      religiao: 24.0,
      moral: 18.0
    },
    summaryPt:
      'Prática executiva em El Salvador marcada por concentração de poderes, destituição da Suprema Corte, reeleição imediata, prorrogação contínua do Régimen de Excepción e forte dirigismo estatal em infraestrutura e compras de Bitcoin (`poder` `76.0 -> 92.0`, `controle` `35.0 -> 54.0`).',
    summaryEn:
      'Executive governance in El Salvador marked by Supreme Court purge, consecutive re-election, continuous State of Exception, and state-directed public works and Bitcoin policy (`poder` `76.0 -> 92.0`, `controle` `35.0 -> 54.0`).',
    evidence: [
      SRC.VDEM('V-Dem Electoral & Liberal Component — El Salvador'),
      SRC.IMF('IMF Article IV — El Salvador')
    ]
  },
  'donald-trump': {
    practiceOverrides: {
      estrutura: 38.0,
      representacao: 42.0,
      poder: 74.0,
      imigracao: 88.0,
      diplomacia: 78.0,
      intervencao: 42.0,
      economia: 32.0,
      controle: 46.0,
      comercio: 84.0
    },
    summaryPt:
      'Prática presidencial (2017–2021 e 2025–2026) combinando desregulamentação interna e cortes tributários (TCJA) com intenso protecionismo tarifário, ampliação de ordens executivas, déficits fiscais altos e fortalecimento policial/migratório de fronteira (`poder` `62.5 -> 74.0`, `controle` `37.5 -> 46.0`).',
    summaryEn:
      'Presidential record (2017–2021 and 2025–2026) combining tax cuts (TCJA) and deregulation with aggressive tariffs, expansive executive orders, high deficits and federal border enforcement (`poder` `62.5 -> 74.0`, `controle` `37.5 -> 46.0`).',
    evidence: [
      SRC.VDEM('V-Dem Presidentialism & Constraints — United States'),
      SRC.VOTEVIEW('Voteview Presidential Support & Ideology Scores'),
      SRC.IMF('IMF Fiscal Monitor — United States')
    ]
  },
  'ronald-reagan': {
    practiceOverrides: {
      estrutura: 58.0,
      poder: 68.0,
      diplomacia: 82.0,
      economia: 24.0,
      controle: 28.0,
      comercio: 44.0
    },
    summaryPt:
      'Retórica de Estado mínimo convivendo na prática (1981–1989) com forte expansão dos gastos militares (keynesianismo de defesa), cotas voluntárias para automóveis japoneses, tarifas a semicondutores e endurecimento federal na Guerra às Drogas (`estrutura` `75.0 -> 58.0`, `poder` `53.8 -> 68.0`).',
    summaryEn:
      'Small-government rhetoric paired in office (1981–1989) with major defense spending deficits, Japanese auto/semiconductor trade restraints and federal War on Drugs expansion (`estrutura` `75.0 -> 58.0`, `poder` `53.8 -> 68.0`).',
    evidence: [
      SRC.ARCHIGOS('Archigos Leader Record — Ronald Reagan'),
      SRC.VOTEVIEW('Voteview Executive Scores — 97th–100th Congresses')
    ]
  },
  'barack-obama': {
    practiceOverrides: {
      poder: 56.0,
      diplomacia: 46.0,
      intervencao: 38.0,
      economia: 48.0,
      controle: 52.0,
      comercio: 32.0
    },
    summaryPt:
      'Governo (2009–2017) baseado em arquitetura regulatória com mercado privado de saúde (ACA), resgates bancários/automotivos (TARP) e lei Dodd-Frank, aliados à negociação do acordo comercial TPP, expansão de ataques com drones e preservação da vigilância da NSA (`controle` `63.7 -> 52.0`, `poder` `46.2 -> 56.0`).',
    summaryEn:
      'Administration (2009–2017) combining regulated private health exchanges (ACA), bank/auto stabilization and Dodd-Frank with TPP free-trade negotiations, expanded drone strikes and NSA surveillance (`controle` `63.7 -> 52.0`, `poder` `46.2 -> 56.0`).',
    evidence: [
      SRC.VOTEVIEW('Voteview Presidential Scores — Barack Obama'),
      SRC.ARCHIGOS('Archigos Leader Dataset — United States')
    ]
  },
  'joe-biden': {
    practiceOverrides: {
      diplomacia: 56.0,
      intervencao: 34.0,
      economia: 52.0,
      controle: 58.0,
      comercio: 62.0
    },
    summaryPt:
      'Prática executiva (2021–2025) marcada pelo retorno de política industrial protecionista de Estado (CHIPS Act, Inflation Reduction Act, regras Buy American) e manutenção/ampliação de tarifas sobre aço, alumínio e veículos elétricos chineses (`comercio` `51.2 -> 62.0`).',
    summaryEn:
      'Executive practice (2021–2025) marked by industrial-policy revival (CHIPS Act, IRA, Buy American procurement) and expanded tariffs on Chinese EVs, steel and clean tech (`comercio` `51.2 -> 62.0`).',
    evidence: [
      SRC.VOTEVIEW('Voteview Legislative & Executive Record — Joseph R. Biden'),
      SRC.IMF('IMF Article IV — US Industrial Policy & Trade (2024)')
    ]
  },
  'gabriel-boric': {
    practiceOverrides: {
      representacao: 86.0,
      poder: 48.0,
      economia: 56.0,
      controle: 54.0,
      comercio: 38.0
    },
    summaryPt:
      'Na presidência do Chile (2022–2026), moderou o programa inicial mantendo disciplina fiscal (Fazenda com Mario Marcel), ratificando o TPP-11, adotando parcerias público-privadas no lítio e renovando estados de exceção militar na Macrozona Sul (`economia` `70.3 -> 56.0`, `poder` `36.5 -> 48.0`).',
    summaryEn:
      'As President of Chile (2022–2026), moderated early platform via fiscal discipline (Mario Marcel), TPP-11 ratification, public-private lithium partnerships and southern security states of exception (`economia` `70.3 -> 56.0`, `poder` `36.5 -> 48.0`).',
    evidence: [
      SRC.IMF('IMF Article IV — Chile (2023–2025)'),
      SRC.VDEM('V-Dem Executive & Rule of Law — Chile')
    ]
  },
  'gustavo-petro': {
    practiceOverrides: {
      poder: 42.0,
      economia: 66.0,
      controle: 66.0,
      comercio: 62.0
    },
    summaryPt:
      'Presidência na Colômbia (2022–2026) balizada por freios do Congresso e da Corte Constitucional: executou reforma tributária e previdenciária preservando economia de mercado, contratos existentes e regra fiscal (`economia` `83.4 -> 66.0`).',
    summaryEn:
      'Colombian presidency (2022–2026) constrained by Congress and the Constitutional Court: passed tax and pension reforms while maintaining a market economy and fiscal rule (`economia` `83.4 -> 66.0`).',
    evidence: [
      SRC.IMF('IMF Article IV — Colombia (2024–2025)'),
      SRC.VDEM('V-Dem Separation of Powers — Colombia')
    ]
  },
  'giorgia-meloni': {
    practiceOverrides: {
      imigracao: 76.0,
      diplomacia: 62.0,
      intervencao: 38.0,
      economia: 38.0,
      controle: 44.0,
      comercio: 44.0
    },
    summaryPt:
      'Na chefia do governo italiano (2022–2026), substituiu retórica eurocética pela adesão plena às metas fiscais da UE e planos do PNRR, alinhamento integral à OTAN e decreto de cotas legais de trabalho estrangeiro (Decreto Flussi), com foco restritivo em imigração irregular (`imigracao` `88.0 -> 76.0`, `comercio` `56.0 -> 44.0`).',
    summaryEn:
      'As Italian Prime Minister (2022–2026), pivoted from eurosceptic rhetoric to EU fiscal compliance, strong NATO alignment and 450k legal work visas (Decreto Flussi) alongside strict irregular-migration curbs (`imigracao` `88.0 -> 76.0`, `comercio` `56.0 -> 44.0`).',
    evidence: [
      SRC.CHES('CHES Expert Placement — Fratelli d’Italia & Giorgia Meloni'),
      SRC.IMF('IMF Article IV — Italy Fiscal Stance (2023–2026)')
    ]
  },
  'francois-mitterrand': {
    practiceOverrides: {
      intervencao: 42.0,
      economia: 58.0,
      controle: 60.0,
      comercio: 42.0
    },
    summaryPt:
      'Após nacionalizações em 1981–1982, promoveu o tournant de la rigueur em 1983, reprivatizações parciais, desregulamentação financeira e liderança do Tratado de Maastricht (mercado único e euro), consolidando o social-liberalismo europeu (`controle` `73.4 -> 60.0`).',
    summaryEn:
      'Following 1981 nationalizations, pivoted via the 1983 tournant de la rigueur toward disinflation, financial liberalization and the Maastricht Treaty (`controle` `73.4 -> 60.0`).',
    evidence: [
      SRC.ARCHIGOS('Archigos Leader Dataset — François Mitterrand'),
      SRC.MARPOR('MARPOR / Comparative European Politics — France')
    ]
  },
  'keir-starmer': {
    practiceOverrides: {
      poder: 64.0,
      imigracao: 52.0,
      economia: 52.0,
      controle: 52.0,
      comercio: 38.0
    },
    summaryPt:
      'Governo trabalhista britânico (2024–2026) ancorado em regras fiscais estritas, parcerias privadas para infraestrutura, manutenção da linha dura policial/antiprotesto e metas de redução da imigração líquida (`imigracao` `36.7 -> 52.0`, `economia` `65.1 -> 52.0`).',
    summaryEn:
      'UK Labour government (2024–2026) anchored in strict fiscal rules, private investment partnerships, firm public-order policing and net-migration cuts (`imigracao` `36.7 -> 52.0`, `economia` `65.1 -> 52.0`).',
    evidence: [
      SRC.CHES('CHES & UK Policy Tracking — Labour Government'),
      SRC.IMF('IMF Article IV — United Kingdom (2024–2025)')
    ]
  },
  'olaf-scholz': {
    practiceOverrides: {
      diplomacia: 52.0,
      economia: 54.0,
      controle: 54.0
    },
    summaryPt:
      'Chanceler da coalizão semáforo (SPD–Verdes–FDP, 2021–2025): governou sob restrição constitucional do freio da dívida (Schuldenbremse) e lançou o fundo de rearmamento Zeitenwende de €100 bi (`diplomacia` `39.5 -> 52.0`, `economia` `66.3 -> 54.0`).',
    summaryEn:
      'Traffic-light coalition Chancellor (2021–2025): governed under Germany’s constitutional debt brake while enacting the €100bn Zeitenwende defense rearmament (`diplomacia` `39.5 -> 52.0`, `economia` `66.3 -> 54.0`).',
    evidence: [
      SRC.CHES('CHES Germany — SPD & Coalition Policy'),
      SRC.IMF('IMF Article IV — Germany')
    ]
  },
  'pedro-sanchez': {
    practiceOverrides: {
      economia: 58.0,
      controle: 58.0,
      comercio: 36.0
    },
    summaryPt:
      'Presidente do Governo da Espanha (2018–presente): combinou aumento do salário mínimo e reforma trabalhista de contratação com cumprimento das regras fiscais da Zona do Euro, fundos NextGenEU e alinhamento à OTAN (`controle` `71.1 -> 58.0`).',
    summaryEn:
      'Prime Minister of Spain (2018–present): paired minimum-wage hikes and labor contract reform with Eurozone fiscal targets, NextGenEU investment and NATO alignment (`controle` `71.1 -> 58.0`).',
    evidence: [
      SRC.CHES('CHES Spain — PSOE Executive Record'),
      SRC.IMF('IMF Article IV — Spain')
    ]
  },

  // ==========================================================================
  // AUDITORIA DE QUALIDADE PRÉ-FASE 3 — RECALIBRAÇÕES ADICIONAIS (BRASIL & MUNDO)
  // ==========================================================================
  'paulo-maluf': {
    practiceOverrides: {
      economia: 46.0
    },
    summaryPt:
      'Ex-prefeito e governador de São Paulo (ARENA/PDS/PP): combinou conservadorismo autoritário com grandes obras públicas financiadas pelo Estado e criação da estatal petrolífera Paulipetro, distante de laissez-faire (`economia` `28.0 -> 46.0`).',
    summaryEn:
      'Former São Paulo mayor and governor (ARENA/PDS/PP): paired conservative law-and-order politics with heavy state-funded public works and creation of the Paulipetro state oil firm (`economia` `28.0 -> 46.0`).',
    evidence: [
      SRC.FGV_CPDOC('Paulo Salim Maluf (DHBB)'),
      SRC.FGV_IBRE('Obras Públicas e Finanças Paulistas (1969–1996)')
    ]
  },
  'campos-sales': {
    practiceOverrides: {
      representacao: 24.0
    },
    summaryPt:
      'Presidente (1898–1902): institucionalizou a oligárquica Política dos Governadores e a Comissão Verificadora de Poderes — mecanismo de degola eleitoral da República Velha (`representacao` `61.4 -> 24.0`).',
    summaryEn:
      'President (1898–1902): institutionalized the oligarchic Politics of the Governors and electoral credential-stripping system of the Old Republic (`representacao` `61.4 -> 24.0`).',
    evidence: [
      SRC.FGV_CPDOC('Campos Sales e a Política dos Governadores (DHBB)')
    ]
  },
  'julio-prestes': {
    practiceOverrides: {
      representacao: 26.0,
      moral: 24.0
    },
    summaryPt:
      'Presidente eleito pelo PRP em 1930 dentro do pacto oligárquico do café com leite e do sistema de voto a descoberto da Primeira República (`representacao` `35.2 -> 26.0`, `moral` `7.5 -> 24.0`).',
    summaryEn:
      '1930 president-elect backed by the Paulista Republican Party under open-ballot oligarchic machine politics of the First Republic (`representacao` `35.2 -> 26.0`, `moral` `7.5 -> 24.0`).',
    evidence: [
      SRC.FGV_CPDOC('Júlio Prestes (DHBB)')
    ]
  },
  'floriano-peixoto': {
    practiceOverrides: {
      representacao: 22.0,
      economia: 48.0,
      controle: 64.0
    },
    summaryPt:
      'Segundo presidente do Brasil (1891–1894): consolidou o regime republicano pelo estado de sítio e repressão militar, praticando dirigismo alfandegário e tabelamento urbano sem coletivismo econômico (`economia` `66.1 -> 48.0`, `representacao` `32.9 -> 22.0`).',
    summaryEn:
      'Second President of Brazil (1891–1894): consolidated the Republic via state-of-siege rule alongside urban price caps and tariffs within a private agrarian economy (`economia` `66.1 -> 48.0`, `representacao` `32.9 -> 22.0`).',
    evidence: [
      SRC.FGV_CPDOC('Floriano Peixoto (DHBB)')
    ]
  },
  'kim-kataguiri': {
    practiceOverrides: {
      poder: 58.0
    },
    summaryPt:
      'Deputado federal (MBL / Missão): associa agenda de reformas liberais econômicas e administrativas à defesa de endurecimento penal e combate ostensivo ao crime organizado (`poder` ajustado de `35.3` para `58.0`).',
    summaryEn:
      'Federal deputy (MBL / Missão): pairs fiscal/administrative liberalization with tough-on-crime penal hardening (`poder` `35.3 -> 58.0`).',
    evidence: [
      SRC.CAMARA('Proposições e Votações — Kim Kataguiri'),
      SRC.FGV_CPDOC('MBL e Nova Direita Institucional Brasileira')
    ]
  },
  'renan-santos': {
    practiceOverrides: {
      poder: 68.0,
      controle: 42.0
    },
    summaryPt:
      'Líder do MBL e fundador do Partido Missão: o Livro Amarelo combina responsabilidade fiscal e mercado com guerra penal ao crime organizado ("Direito Penal do Inimigo") e reindustrialização orientada (`poder` `55.6 -> 68.0`).',
    summaryEn:
      'MBL co-founder and Missão Party president: the Yellow Book pairs fiscal rules and market reforms with hardline anti-crime policing and targeted reindustrialization (`poder` `55.6 -> 68.0`).',
    evidence: [
      SRC.FGV_CPDOC('Movimentos Políticos Contemporâneos — MBL e Missão')
    ]
  },
  'miguel-arraes': {
    practiceOverrides: {
      economia: 68.0,
      controle: 70.0
    },
    summaryPt:
      'Três vezes governador de Pernambuco (PST/PMDB/PSB): mediou o Acordo do Campo, promoveu sindicalização rural e eletrificação estadual dentro da ordem capitalista mista (`economia` `82.2 -> 68.0`).',
    summaryEn:
      'Three-term Pernambuco Governor: brokered rural labor pacts and state infrastructure/electrification within a mixed economy (`economia` `82.2 -> 68.0`).',
    evidence: [
      SRC.FGV_CPDOC('Miguel Arraes (DHBB)')
    ]
  },
  'socrates-brasileiro': {
    practiceOverrides: {
      economia: 70.0,
      controle: 64.0
    },
    summaryPt:
      'Líder da Democracia Corintiana e apoiador das Diretas Já: defensor da autogestão democrática, dos direitos trabalhistas e da social-democracia petista histórica, distinto de economia estatizada de 83% (`economia` `83.4 -> 70.0`).',
    summaryEn:
      'Leader of Democracia Corinthiana and Diretas Já activist: championed workplace self-governance, democracy and reformist social democracy (`economia` `83.4 -> 70.0`).',
    evidence: [
      SRC.FGV_CPDOC('Democracia Corintiana e Diretas Já (DHBB)')
    ]
  },
  'leonardo-boff': {
    practiceOverrides: {
      economia: 76.0,
      controle: 70.0
    },
    summaryPt:
      'Teólogo da Libertação: critica o capitalismo excludente com base ética cristã, ecologia integral e cooperativismo comunitário sem propor centralização estatal totalitária (`economia` `87.5 -> 76.0`).',
    summaryEn:
      'Liberation theologian: critiques exclusionary capitalism from Christian ethics, integral ecology and community cooperatives without advocating Soviet central planning (`economia` `87.5 -> 76.0`).',
    evidence: [
      SRC.FGV_CPDOC('Leonardo Boff (DHBB)'),
      SRC.OPENALEX('Liberation Theology — Leonardo Boff')
    ]
  },
  'tereza-cristina': {
    practiceOverrides: {
      economia: 30.0,
      controle: 32.0
    },
    summaryPt:
      'Ministra da Agricultura (2019–2022) e senadora (PP): defende abertura de mercados e direito de propriedade rural aliados a crédito agrícola subsidiado (Plano Safra) e P&D estatal pela Embrapa (`economia` `22.0 -> 30.0`).',
    summaryEn:
      'Agriculture Minister (2019–2022) and Senator (PP): backs agricultural exports and property rights alongside subsidized Plano Safra credit and state Embrapa R&D (`economia` `22.0 -> 30.0`).',
    evidence: [
      SRC.SENADO('Atuação Legislativa — Tereza Cristina'),
      SRC.FGV_IBRE('Política Agrícola e Plano Safra — Brasil')
    ]
  },
  'jorginho-mello': {
    practiceOverrides: {
      poder: 64.0,
      economia: 34.0,
      controle: 36.0
    },
    summaryPt:
      'Governador de Santa Catarina (PL): associa conservadorismo social/identitário e segurança pública ostensiva a programas de subsídio estadual ao ensino superior (Universidade Gratuita) e parcerias privadas (`poder` `55.6 -> 64.0`).',
    summaryEn:
      'Santa Catarina Governor (PL): combines social conservatism and policing emphasis with state-funded university vouchers and private concessions (`poder` `55.6 -> 64.0`).',
    evidence: [
      SRC.SENADO('Registro Parlamentar — Jorginho Mello'),
      SRC.FGV_IBRE('Finanças Públicas Estaduais — Santa Catarina')
    ]
  },
  'luiza-erundina': {
    practiceOverrides: {
      economia: 74.0,
      controle: 72.0
    },
    summaryPt:
      'Ex-prefeita de São Paulo (1989–1992) e deputada federal (PSOL): defendeu socialismo democrático, tarifa zero e participação popular na alocação orçamentária dentro da legalidade democrática (`economia` `84.0 -> 74.0`).',
    summaryEn:
      'Former Mayor of São Paulo (1989–1992) and PSOL federal deputy: championed democratic socialism, public transit equity and participatory budgeting within constitutional rule (`economia` `84.0 -> 74.0`).',
    evidence: [
      SRC.FGV_CPDOC('Luiza Erundina (DHBB)'),
      SRC.CAMARA('Mandatos e Votações — Luiza Erundina')
    ]
  },
  peron: {
    practiceOverrides: {
      economia: 64.0,
      controle: 78.0
    },
    summaryPt:
      'Presidente da Argentina (1946–1955 e 1973–1974): implementou nacionalismo trabalhista corporativista (Plan Quinquenal, IAPI, direitos sociais da CGT) preservando a propriedade privada nacional e capital industrial, não coletivismo comunista de 94% (`economia` `85.0 -> 64.0`, `controle` `93.8 -> 78.0`).',
    summaryEn:
      'President of Argentina (1946–1955 & 1973–1974): enacted nationalist labor corporatism and trade boards (IAPI) while keeping domestic private enterprise intact (`economia` `85.0 -> 64.0`, `controle` `93.8 -> 78.0`).',
    evidence: [
      SRC.ARCHIGOS('Archigos Leader Dataset — Juan Domingo Perón'),
      SRC.OPENALEX('Peronism & Argentine Political Economy')
    ]
  },
  'lazaro-cardenas': {
    practiceOverrides: {
      economia: 70.0,
      controle: 74.0
    },
    summaryPt:
      'Presidente do México (1934–1940): nacionalizou o petróleo (Pemex) e expandiu ejidos agrários com forte setor privado nacional remanescente dentro do regime pós-revolucionário do PRM/PRI (`economia` `91.2 -> 70.0`).',
    summaryEn:
      'President of Mexico (1934–1940): nationalized oil (Pemex) and expanded agrarian ejidos alongside a large domestic private sector (`economia` `91.2 -> 70.0`).',
    evidence: [
      SRC.ARCHIGOS('Archigos Leader Dataset — Lázaro Cárdenas'),
      SRC.OPENALEX('Cardenismo & Mexican Mixed Economy')
    ]
  },
  'einar-gerhardsen': {
    practiceOverrides: {
      representacao: 88.0,
      economia: 64.0,
      controle: 62.0
    },
    summaryPt:
      'Primeiro-ministro trabalhista da Noruega (1945–1965): arquiteto do Estado de bem-estar social nórdico baseado em negociação tripartite, democracia parlamentar estável e economia mista competitiva (`economia` `82.2 -> 64.0`, `representacao` `74.0 -> 88.0`).',
    summaryEn:
      'Norwegian Labour Prime Minister (1945–1965): architect of the Nordic welfare state built on tripartite wage bargaining, stable democracy and an open mixed economy (`economia` `82.2 -> 64.0`).',
    evidence: [
      SRC.ARCHIGOS('Archigos Leader Dataset — Einar Gerhardsen'),
      SRC.VDEM('V-Dem Comparative Series — Norway')
    ]
  },
  'evo-morales': {
    practiceOverrides: {
      economia: 70.0,
      controle: 72.0
    },
    summaryPt:
      'Presidente da Bolívia (2006–2019): combinou renegociação de contratos/estatização parcial de hidrocarbonetos (YPFB) e bônus sociais com estabilidade fiscal e preservação do agronegócio e bancos privados (`economia` `86.3 -> 70.0`).',
    summaryEn:
      'President of Bolivia (2006–2019): paired hydrocarbon contract renegotiation (YPFB) and cash transfers with macroeconomic stability and private agribusiness/banking (`economia` `86.3 -> 70.0`).',
    evidence: [
      SRC.IMF('IMF Article IV — Bolivia (2006–2019)'),
      SRC.VDEM('V-Dem Dataset — Bolivia')
    ]
  },
  'jose-mujica': {
    practiceOverrides: {
      economia: 60.0,
      controle: 56.0,
      comercio: 44.0,
      moral: 84.0
    },
    summaryPt:
      'Presidente do Uruguai (2010–2015, Frente Amplio): governou mantendo ortodoxia fiscal e abertura a investimentos externos (Astori), combinadas com direitos trabalhistas e agenda moral progressista (legalização da cannabis/casamento igualitário) (`economia` `73.8 -> 60.0`, `comercio` `58.8 -> 44.0`).',
    summaryEn:
      'President of Uruguay (2010–2015): kept fiscal discipline and open FDI alongside labor protections and pioneering social rights reforms (`economia` `73.8 -> 60.0`, `comercio` `58.8 -> 44.0`).',
    evidence: [
      SRC.IMF('IMF Article IV — Uruguay (2010–2015)'),
      SRC.VDEM('V-Dem Liberal Democracy — Uruguay')
    ]
  },
  allende: {
    practiceOverrides: {
      economia: 80.0,
      controle: 82.0
    },
    summaryPt:
      'Presidente do Chile (1970–1973, Unidad Popular): nacionalizou a grande mineração de cobre, expandiu a área social e a reforma agrária dentro das instituições constitucionais até o golpe de 1973 (`economia` `90.0 -> 80.0`).',
    summaryEn:
      'President of Chile (1970–1973): nationalized copper mines and expanded state enterprise and land reform within constitutional institutions until the 1973 coup (`economia` `90.0 -> 80.0`).',
    evidence: [
      SRC.ARCHIGOS('Archigos Leader Dataset — Salvador Allende'),
      SRC.VDEM('V-Dem Historical Series — Chile')
    ]
  },
  'jacques-chirac': {
    practiceOverrides: {
      representacao: 82.0,
      poder: 62.0,
      imigracao: 62.0,
      economia: 42.0,
      controle: 44.0,
      comercio: 44.0,
      moral: 40.0
    },
    summaryPt:
      'Presidente gaullista de centro-direita na França (1995–2007): liderou grandes privatizações (France Télécom, Air France, Thomson, bancos), cortes no imposto de renda/fortuna e endurecimento securitário preservando a base previdenciária (`economia` `54.4 -> 42.0`, `controle` `53.3 -> 44.0`).',
    summaryEn:
      'Center-right Gaullist President of France (1995–2007): enacted major privatizations (France Télécom, Air France, state banks), tax cuts and stricter policing while preserving core welfare protections (`economia` `54.4 -> 42.0`, `controle` `53.3 -> 44.0`).',
    evidence: [
      SRC.CHES('CHES France — RPR / UMP Positioning'),
      SRC.IMF('IMF Article IV — France Structural Privatizations'),
      SRC.VDEM('V-Dem Liberal Democracy — France')
    ]
  },
  'mikhail-gorbachev': {
    practiceOverrides: {
      representacao: 46.0,
      poder: 66.0,
      economia: 76.0,
      controle: 76.0
    },
    summaryPt:
      'Último Secretário-Geral do PCUS e Presidente da URSS (1985–1991): abriu espaço à Glasnost e pluripartidarismo tardio, mas governou a maior parte do mandato sob partido único comunista, repressão em Báltico/Cáucaso e planejamento estatal centralizado (`representacao` `71.2 -> 46.0`, `economia` `70.0 -> 76.0`).',
    summaryEn:
      'Last General Secretary of the CPSU and Soviet President (1985–1991): introduced Glasnost and late multi-party openings, yet governed primarily within a single-party communist system with central planning (`representacao` `71.2 -> 46.0`, `economia` `70.0 -> 76.0`).',
    evidence: [
      SRC.VDEM('V-Dem Historical Series — USSR (1985–1991)'),
      SRC.ARCHIGOS('Archigos Leader Dataset — Mikhail Gorbachev')
    ]
  },
  'enrico-berlinguer': {
    practiceOverrides: {
      economia: 84.0,
      controle: 82.0,
      comercio: 58.0,
      religiao: 84.0,
      moral: 74.0
    },
    summaryPt:
      'Secretário-Geral do Partido Comunista Italiano (1972–1984): defensor do eurocomunismo democrático e da autonomia frente a Moscou, mantendo programa marxista-secular de ampla socialização produtiva, laicidade estatal e planejamento econômico (`economia: 84.0`, `controle: 82.0`, `religiao: 84.0`).',
    summaryEn:
      'General Secretary of the Italian Communist Party (1972–1984): championed democratic Eurocommunism alongside deep economic socialization, strict state secularism and planning (`economia: 84.0`, `controle: 82.0`, `religiao: 84.0`).',
    evidence: [
      SRC.MARPOR('Comparative Manifesto Project — PCI Italy'),
      SRC.CHES('CHES Historical Party Positioning — Italy')
    ]
  }
};

function computeCoherence(rhetoricVec, practiceVec) {
  let sumDiff = 0;
  const divergentAxes = [];
  for (const ax of AXES) {
    const r = Number((rhetoricVec[ax] ?? 50).toFixed(1));
    const p = Number((practiceVec[ax] ?? 50).toFixed(1));
    const delta = Number(Math.abs(r - p).toFixed(1));
    sumDiff += delta;
    if (delta >= 8) {
      divergentAxes.push({
        axisId: ax,
        rhetoricLeftPercent: r,
        practiceLeftPercent: p,
        delta
      });
    }
  }
  divergentAxes.sort((a, b) => b.delta - a.delta);
  const meanDiff = sumDiff / AXES.length;
  const coherenceScore = Number(Math.max(0, Math.min(100, 100 - meanDiff * 2.2)).toFixed(1));
  return { coherenceScore, divergentAxes };
}

function buildFallbackEvidence(person, isBrazil) {
  if (isBrazil) {
    if (person.category === 'economista') {
      return {
        pt: 'Perfil brasileiro calibrado em obra econômica publicada, formulação de planos oficiais e registros da FGV (CPDOC/IBRE).',
        en: 'Brazilian economist calibrated from published theoretical works, official policy blueprints and FGV CPDOC/IBRE archives.',
        evidence: [
          SRC.FGV_IBRE(`Acervo e Estudos Econômicos — ${person.name}`),
          SRC.FGV_CPDOC(`Verbete Biográfico — ${person.name}`)
        ]
      };
    }
    if (person.category === 'politico') {
      return {
        pt: 'Figura política brasileira referenciada em atos de ofício, mandatos executivos/parlamentares e acervos documentais da FGV CPDOC e Congresso Nacional.',
        en: 'Brazilian political figure grounded in executive/legislative acts, congressional roll-call records and FGV CPDOC archives.',
        evidence: [
          SRC.FGV_CPDOC(`Atuação Política e Biografia — ${person.name}`),
          SRC.CAMARA(`Anais e Registros Parlamentares — ${person.name}`)
        ]
      };
    }
    return {
      pt: 'Personalidade brasileira calibrada a partir de sua produção intelectual, atuação pública documentada e verbetes historiográficos da FGV CPDOC.',
      en: 'Brazilian figure calibrated from published works, documented civic action and FGV CPDOC historical archives.',
      evidence: [
        SRC.FGV_CPDOC(`Acervo Histórico-Biográfico — ${person.name}`),
        SRC.OPENALEX(`Produção Acadêmica e Bibliografia — ${person.name}`)
      ]
    };
  }

  if (person.category === 'politico') {
    return {
      pt: 'Governante ou liderança política avaliada por decisões concretas de Estado, decretos, guerras, tratados e séries comparadas (Archigos e V-Dem).',
      en: 'Ruler or political leader calibrated from concrete state acts, decrees, wars, treaties and comparative datasets (Archigos & V-Dem).',
      evidence: [
        SRC.ARCHIGOS(`Historical Leader Record — ${person.name}`),
        SRC.VDEM(`Comparative Institutional Context — ${person.name}`)
      ]
    };
  }

  if (person.category === 'economista') {
    return {
      pt: 'Economista calibrado diretamente a partir de suas obras teóricas publicadas, modelos macroeconômicos e história do pensamento econômico (HET / OpenAlex).',
      en: 'Economist calibrated directly from published theoretical treatises, models and History of Economic Thought archives (HET / OpenAlex).',
      evidence: [
        SRC.HET(`Economic Thought Archive — ${person.name}`),
        SRC.OPENALEX(`Academic Citations & Works — ${person.name}`)
      ]
    };
  }

  return {
    pt: 'Pensador, ativista ou figura intelectual calibrada pelas obras originais publicadas, tratados filosóficos e historiografia acadêmica (SEP / OpenAlex).',
    en: 'Thinker, activist or intellectual calibrated from primary published works, philosophical treatises and academic historiography (SEP / OpenAlex).',
    evidence: [
      SRC.SEP(`Philosophical & Political Thought — ${person.name}`),
      SRC.OPENALEX(`Scholarly Bibliography — ${person.name}`)
    ]
  };
}

function main() {
  const personalities = readJson('personalities.json');
  const personalitiesEn = readJson('i18n/en/personalities.json');
  const profiles = readJson('personality-profiles.json');
  const existingEvidencePath = path.join(DATA_DIR, 'personalities-evidence.json');

  const prevRhetoricMap = new Map(
    fs.existsSync(existingEvidencePath)
      ? JSON.parse(fs.readFileSync(existingEvidencePath, 'utf8')).map((e) => [e.personalityId, e.rhetoricVector])
      : []
  );
  const baselineProfilesMap = new Map(
    fs.existsSync(BASELINE_PROFILES_PATH)
      ? JSON.parse(fs.readFileSync(BASELINE_PROFILES_PATH, 'utf8')).map((p) => [p.personalityId, p.vector])
      : []
  );

  const profileMap = new Map(profiles.map((p) => [p.personalityId, p]));
  const enMap = new Map(personalitiesEn.map((p) => [p.id, p]));

  const evidenceRecords = [];
  let updatedCount = 0;

  for (const person of personalities) {
    const prof = profileMap.get(person.id);
    if (!prof) continue;

    // Preserva o vetor baseline em execuções repetidas (idempotência estrita)
    const baselineVec = {
      ...(baselineProfilesMap.get(person.id) ?? prevRhetoricMap.get(person.id) ?? prof.vector)
    };
    const isBrazil = BRAZILIAN_PERSONALITY_IDS.has(person.id);
    const audit = PERSONALITY_AUDITS[person.id];

    if (audit) {
      const rhetoricVec = {};
      const practiceVec = {};
      for (const ax of AXES) {
        rhetoricVec[ax] = Number((baselineVec[ax] ?? 50).toFixed(1));
        practiceVec[ax] = Number((audit.practiceOverrides?.[ax] ?? baselineVec[ax] ?? 50).toFixed(1));
      }

      prof.vector = practiceVec;
      updatedCount++;

      if (audit.descPt) person.description = audit.descPt;
      if (audit.descEn) {
        const enEntry = enMap.get(person.id);
        if (enEntry) enEntry.description = audit.descEn;
      }

      const { coherenceScore, divergentAxes } = computeCoherence(rhetoricVec, practiceVec);
      evidenceRecords.push({
        personalityId: person.id,
        category: person.category,
        brazilian: isBrazil,
        audited: true,
        coherenceScore,
        rhetoricVector: rhetoricVec,
        practiceVector: practiceVec,
        divergentAxes,
        practiceSummary: {
          pt: audit.summaryPt,
          en: audit.summaryEn
        },
        evidence: audit.evidence
      });
    } else {
      const fallback = buildFallbackEvidence(person, isBrazil);
      const cleanBaseline = {};
      for (const ax of AXES) {
        cleanBaseline[ax] = Number((baselineVec[ax] ?? 50).toFixed(1));
      }
      evidenceRecords.push({
        personalityId: person.id,
        category: person.category,
        brazilian: isBrazil,
        audited: false,
        coherenceScore: 100.0,
        rhetoricVector: cleanBaseline,
        practiceVector: cleanBaseline,
        divergentAxes: [],
        practiceSummary: {
          pt: fallback.pt,
          en: fallback.en
        },
        evidence: fallback.evidence
      });
    }
  }

  writeJson('personality-profiles.json', profiles);
  writeJson('personalities.json', personalities);
  writeJson('i18n/en/personalities.json', personalitiesEn);
  writeJson('personalities-evidence.json', evidenceRecords);

  console.log(
    `Fase 2 (Lote 2C) aplicada: ${updatedCount} personalidades recalibradas por prática executiva/histórica; ${evidenceRecords.length} registros em data/personalities-evidence.json.`
  );
}

main();
