import fs from 'node:fs';
import path from 'node:path';
import https from 'node:https';

const PORTRAITS_DIR = path.resolve(import.meta.dirname, '..', 'public', 'personalities', 'portraits');
fs.mkdirSync(PORTRAITS_DIR, { recursive: true });

export const FEMALE_PERSONALITIES = [
  // === BRAZILIAN POLITICIANS, LEADERS & INTELLECTUALS ===
  {
    id: 'dilma-rousseff',
    name: { pt: 'Dilma Rousseff', en: 'Dilma Rousseff' },
    role: { pt: '36ª Presidente do Brasil e Presidente do NDB', en: '36th President of Brazil & NDB President' },
    category: 'politico',
    lifespan: '1947–',
    gender: 'female',
    wikiTitle: 'Dilma_Rousseff',
    description: {
      pt: 'Economista e política brasileira (PT), primeira mulher eleita presidente do Brasil (2011–2016) e presidente do Novo Banco de Desenvolvimento (Banco dos BRICS). Governou sob matriz neodesenvolvimentista, expandindo programas sociais (Brasil Sem Miséria) e investimentos estatais em energia e infraestrutura.',
      en: 'Brazilian economist and politician (PT), first woman elected President of Brazil (2011–2016) and President of the New Development Bank (BRICS Bank). Governed with a neo-developmentalist agenda, expanding social welfare programs and state energy infrastructure.'
    },
    religions: [],
    vector: {
      estrutura: 41.5, representacao: 79.0, poder: 41.0, imigracao: 31.0,
      diplomacia: 34.0, intervencao: 64.0, economia: 73.5, controle: 74.0,
      comercio: 64.5, religiao: 72.0, moral: 71.0, tecnologia: 62.0
    },
    sources: [
      { title: 'FGV CPDOC — Biografia Política de Dilma Rousseff', url: 'https://www18.fgv.br/cpdoc/acervo/dicionarios/verbete-biografico/rousseff-dilma', type: 'Archive / Academic' },
      { title: 'V-Dem & MARPOR Brazil PT Platform Dataset', url: 'https://manifesto-project.wzb.eu/', type: 'Empirical Index' }
    ],
    book: {
      title: { pt: 'O Futuro em Disputa: Estado, Desenvolvimento e Soberania', en: 'The Future in Dispute' },
      year: 2022
    }
  },
  {
    id: 'marina-silva',
    name: { pt: 'Marina Silva', en: 'Marina Silva' },
    role: { pt: 'Ministra do Meio Ambiente e Líder Ecossocial', en: 'Minister of Environment & Eco-Political Leader' },
    category: 'politico',
    lifespan: '1958–',
    gender: 'female',
    wikiTitle: 'Marina_Silva',
    description: {
      pt: 'Historiadora, ambientalista, ex-senadora e Ministra do Meio Ambiente e Mudança do Clima do Brasil, fundadora da Rede Sustentabilidade. Referência global na defesa da Amazônia, transição energética justa, demarcação de terras indígenas e combinação de sustentabilidade ecológica com responsabilidade institucional.',
      en: 'Brazilian historian, environmentalist, former senator, and Minister of Environment and Climate Change, founder of Rede Sustentabilidade. A global reference in Amazon conservation, climate governance, and sustainable democracy.'
    },
    religions: ['protestant'],
    vector: {
      estrutura: 63.0, representacao: 88.5, poder: 32.0, imigracao: 28.0,
      diplomacia: 19.5, intervencao: 68.0, economia: 58.0, controle: 62.0,
      comercio: 49.0, religiao: 44.0, moral: 58.0, tecnologia: 24.5
    },
    sources: [
      { title: 'Senado Federal / Câmara dos Deputados — Atuação Parlamentar de Marina Silva', url: 'https://www25.senado.leg.br/web/senadores/senador/-/perfil/82', type: 'Legislative Record' },
      { title: 'Goldman Environmental Prize Profile — Marina Silva', url: 'https://www.goldmanprize.org/recipient/marina-silva/', type: 'Primary Record' }
    ]
  },
  {
    id: 'luiza-erundina',
    name: { pt: 'Luiza Erundina', en: 'Luiza Erundina' },
    role: { pt: 'Deputada Federal e Ex-Prefeita de São Paulo', en: 'Federal Deputy & Former Mayor of São Paulo' },
    category: 'politico',
    lifespan: '1934–',
    gender: 'female',
    wikiTitle: 'Luiza_Erundina',
    description: {
      pt: 'Assistente social e deputada federal por sete mandatos (PSOL), foi a primeira mulher eleita prefeita de São Paulo (1989–1992). Defensora histórica do socialismo democrático, orçamento participativo, reforma urbana, direitos humanos e participação direta dos movimentos populares.',
      en: 'Brazilian social worker and seven-term Federal Deputy (PSOL), first female Mayor of São Paulo (1989–1992). Historic advocate for democratic socialism, participatory budgeting, urban reform, and human rights.'
    },
    religions: ['catholic'],
    vector: {
      estrutura: 68.0, representacao: 92.0, poder: 22.0, imigracao: 18.0,
      diplomacia: 16.0, intervencao: 78.0, economia: 84.0, controle: 78.0,
      comercio: 62.0, religiao: 64.0, moral: 82.0, tecnologia: 48.0
    },
    sources: [
      { title: 'Câmara dos Deputados — Votações e Proposições de Luiza Erundina', url: 'https://www.camara.leg.br/deputados/74784', type: 'Legislative Roll-Call' }
    ]
  },
  {
    id: 'marielle-franco',
    name: { pt: 'Marielle Franco', en: 'Marielle Franco' },
    role: { pt: 'Socióloga e Vereadora do Rio de Janeiro', en: 'Sociologist & Rio de Janeiro City Councillor' },
    category: 'ativista',
    lifespan: '1979–2018',
    gender: 'female',
    wikiTitle: 'Marielle_Franco',
    description: {
      pt: 'Socióloga, mestre em administração pública e vereadora do Rio de Janeiro (PSOL), nascida no Complexo da Maré. Destacou-se na fiscalização da letalidade policial, desmilitarização da segurança pública, defesa das mulheres negras, moradores de favelas e população LGBTQIA+, tornando-se símbolo internacional de direitos humanos.',
      en: 'Brazilian sociologist and Rio de Janeiro City Councillor (PSOL) from Complexo da Maré. Renowned for her research on police lethality, demilitarization of public security, and defense of Black women, favela residents, and LGBTQIA+ rights.'
    },
    religions: [],
    vector: {
      estrutura: 72.0, representacao: 91.0, poder: 12.0, imigracao: 14.0,
      diplomacia: 12.0, intervencao: 82.0, economia: 85.0, controle: 76.0,
      comercio: 58.0, religiao: 82.0, moral: 94.0, tecnologia: 54.0
    },
    sources: [
      { title: 'Dissertação de Mestrado UFF (2014) — UPP: A redução da favela a três letras', url: 'https://app.uff.br/riuff/handle/1/2166', type: 'Academic Thesis' },
      { title: 'Instituto Marielle Franco — Acervo Legislativo', url: 'https://www.institutomariellefranco.org/', type: 'Primary Archive' }
    ],
    book: {
      title: { pt: 'UPP: A Redução da Favela a Três Letras', en: 'UPP: The Reduction of the Favela to Three Letters' },
      year: 2018
    }
  },
  {
    id: 'erika-hilton',
    name: { pt: 'Erika Hilton', en: 'Erika Hilton' },
    role: { pt: 'Deputada Federal e Ativista de Direitos Civis', en: 'Federal Deputy & Civil Rights Leader' },
    category: 'politico',
    lifespan: '1992–',
    gender: 'female',
    wikiTitle: 'Erika_Hilton',
    description: {
      pt: 'Política e ativista brasileira (PSOL), primeira deputada federal negra e trans eleita no Brasil e líder da bancada na Câmara. Atua pela redução da jornada de trabalho (fim da escala 6x1), ampliação de direitos civis, políticas públicas antidiscriminatórias e tributação progressiva.',
      en: 'Brazilian politician and civil rights activist (PSOL), Federal Deputy and caucus leader. Advocates for labor workweek reduction (ending the 6x1 schedule), progressive taxation, and universal civil liberties.'
    },
    religions: [],
    vector: {
      estrutura: 64.0, representacao: 90.0, poder: 16.0, imigracao: 15.0,
      diplomacia: 18.0, intervencao: 75.0, economia: 83.0, controle: 77.0,
      comercio: 56.0, religiao: 88.0, moral: 96.0, tecnologia: 58.0
    },
    sources: [
      { title: 'Câmara dos Deputados — Perfil e Votações Nominais de Erika Hilton', url: 'https://www.camara.leg.br/deputados/220645', type: 'Legislative Roll-Call' }
    ]
  },
  {
    id: 'tabata-amaral',
    name: { pt: 'Tabata Amaral', en: 'Tabata Amaral' },
    role: { pt: 'Deputada Federal e Cientista Política', en: 'Federal Deputy & Political Scientist' },
    category: 'politico',
    lifespan: '1993–',
    gender: 'female',
    wikiTitle: 'Tabata_Amaral',
    description: {
      pt: 'Cientista política e astrofísica formada em Harvard e deputada federal por São Paulo (PSB). Representa o social-liberalismo pragmático, combinando defesa da educação pública baseada em evidências e redução de desigualdades com responsabilidade fiscal, reformas microeconômicas e parcerias público-privadas.',
      en: 'Harvard-educated political scientist and Federal Deputy for São Paulo (PSB). Represents pragmatic social liberalism, combining evidence-based public education and anti-poverty policies with fiscal responsibility and market reforms.'
    },
    religions: ['catholic'],
    vector: {
      estrutura: 56.0, representacao: 86.0, poder: 42.0, imigracao: 32.0,
      diplomacia: 35.0, intervencao: 58.0, economia: 48.0, controle: 46.0,
      comercio: 34.0, religiao: 66.0, moral: 74.0, tecnologia: 72.0
    },
    sources: [
      { title: 'Câmara dos Deputados — Votações Nominais de Tabata Amaral', url: 'https://www.camara.leg.br/deputados/204534', type: 'Legislative Roll-Call' }
    ]
  },
  {
    id: 'simone-tebet',
    name: { pt: 'Simone Tebet', en: 'Simone Tebet' },
    role: { pt: 'Ministra do Planejamento e Ex-Senadora', en: 'Minister of Planning & Former Senator' },
    category: 'politico',
    lifespan: '1970–',
    gender: 'female',
    wikiTitle: 'Simone_Tebet',
    description: {
      pt: 'Jurista, professora universitária, ex-senadora (MDB) e Ministra do Planejamento e Orçamento do Brasil. Posiciona-se no centro democrático, defendendo arcabouço fiscal equilibrado, reforma tributária, abertura comercial moderada, proteção institucional da democracia e inclusão social.',
      en: 'Brazilian legal scholar, former Senator (MDB), and Minister of Planning and Budget. Positioned in the democratic center, advocating balanced fiscal rules, tax reform, institutional checks and balances, and targeted social investment.'
    },
    religions: ['catholic'],
    vector: {
      estrutura: 61.0, representacao: 85.0, poder: 46.0, imigracao: 39.0,
      diplomacia: 38.0, intervencao: 55.0, economia: 44.0, controle: 45.0,
      comercio: 38.0, religiao: 56.0, moral: 60.0, tecnologia: 64.0
    },
    sources: [
      { title: 'Senado Federal — Histórico Legislativo de Simone Tebet', url: 'https://www25.senado.leg.br/web/senadores/senador/-/perfil/5527', type: 'Legislative Roll-Call' }
    ]
  },
  {
    id: 'sonia-guajajara',
    name: { pt: 'Sonia Guajajara', en: 'Sonia Guajajara' },
    role: { pt: '1ª Ministra dos Povos Indígenas do Brasil', en: '1st Minister of Indigenous Peoples of Brazil' },
    category: 'politico',
    lifespan: '1974–',
    gender: 'female',
    wikiTitle: 'Sônia_Guajajara',
    description: {
      pt: 'Liderança indígena maranhense do povo Guajajara/Tentehar, deputada federal e primeira titular do Ministério dos Povos Indígenas. Defende a demarcação integral de territórios originários, autonomia comunitária, justiça climática e freio à expansão extrativista sobre biomas protegidos.',
      en: 'Indigenous leader of the Guajajara people, Federal Deputy, and Brazil\'s first Minister of Indigenous Peoples. Advocates territorial demarcation, indigenous self-determination, climate justice, and ecological protection.'
    },
    religions: ['other'],
    vector: {
      estrutura: 78.0, representacao: 89.0, poder: 18.0, imigracao: 16.0,
      diplomacia: 14.0, intervencao: 80.0, economia: 80.0, controle: 74.0,
      comercio: 62.0, religiao: 68.0, moral: 86.0, tecnologia: 18.0
    },
    sources: [
      { title: 'Câmara dos Deputados — Perfil Parlamentar de Sonia Guajajara', url: 'https://www.camara.leg.br/deputados/220646', type: 'Legislative Roll-Call' }
    ]
  },
  {
    id: 'tereza-cristina',
    name: { pt: 'Tereza Cristina', en: 'Tereza Cristina' },
    role: { pt: 'Senadora e Ex-Ministra da Agricultura', en: 'Senator & Former Minister of Agriculture' },
    category: 'politico',
    lifespan: '1954–',
    gender: 'female',
    wikiTitle: 'Tereza_Cristina',
    description: {
      pt: 'Engenheira agrônoma, empresária, senadora pelo Mato Grosso do Sul (PP) e ex-Ministra da Agricultura, Pecuária e Abastecimento (2019–2022). Liderança da Frente Parlamentar da Agropecuária, defende segurança jurídica da propriedade privada rural, abertura de mercados internacionais para exportação agrícola, desburocratização ambiental e valores conservadores.',
      en: 'Agronomist, Senator for Mato Grosso do Sul (PP), and former Minister of Agriculture (2019–2022). Leader of the Parliamentary Agricultural Front, advocating rural property rights, export market access, deregulation, and conservative values.'
    },
    religions: ['catholic'],
    vector: {
      estrutura: 62.0, representacao: 72.0, poder: 64.0, imigracao: 62.0,
      diplomacia: 58.0, intervencao: 42.0, economia: 22.0, controle: 24.0,
      comercio: 28.0, religiao: 32.0, moral: 26.0, tecnologia: 68.0
    },
    sources: [
      { title: 'Senado Federal — Votações e Atuação de Tereza Cristina', url: 'https://www25.senado.leg.br/web/senadores/senador/-/perfil/5736', type: 'Legislative Roll-Call' }
    ]
  },
  {
    id: 'damares-alves',
    name: { pt: 'Damares Alves', en: 'Damares Alves' },
    role: { pt: 'Senadora e Ex-Ministra da Família', en: 'Senator & Former Minister of Family' },
    category: 'politico',
    lifespan: '1964–',
    gender: 'female',
    wikiTitle: 'Damares_Alves',
    description: {
      pt: 'Advogada, pastora evangélica, senadora pelo Distrito Federal (Republicanos) e ex-Ministra da Mulher, da Família e dos Direitos Humanos (2019–2022). Representa o conservadorismo cristão brasileiro, com foco na defesa da família tradicional, oposição ao aborto e à legalização de drogas, e alinhamento à direita religiosa.',
      en: 'Brazilian evangelical pastor, lawyer, Senator (Republicanos), and former Minister of Women, Family and Human Rights. Represents Brazilian Christian conservatism, focusing on traditional family norms and religious public ethics.'
    },
    religions: ['protestant'],
    vector: {
      estrutura: 52.0, representacao: 62.0, poder: 74.0, imigracao: 72.0,
      diplomacia: 66.0, intervencao: 38.0, economia: 26.0, controle: 32.0,
      comercio: 48.0, religiao: 10.0, moral: 8.0, tecnologia: 42.0
    },
    sources: [
      { title: 'Senado Federal — Perfil e Votações de Damares Alves', url: 'https://www25.senado.leg.br/web/senadores/senador/-/perfil/6335', type: 'Legislative Roll-Call' }
    ]
  },
  {
    id: 'sueli-carneiro',
    name: { pt: 'Sueli Carneiro', en: 'Sueli Carneiro' },
    role: { pt: 'Filósofa e Fundadora do Geledés', en: 'Philosopher & Founder of Geledés' },
    category: 'filosofo',
    lifespan: '1950–',
    gender: 'female',
    wikiTitle: 'Sueli_Carneiro',
    description: {
      pt: 'Filósofa, escritora, doutora em Educação pela USP e fundadora do Geledés — Instituto da Mulher Negra. Principal teórica do feminismo negro no Brasil, analisou os conceitos de dispositivo de racialidade e epistemicídio, articulando igualdade racial, gênero e justiça distributiva.',
      en: 'Brazilian philosopher, PhD from USP, and founder of Geledés Black Women\'s Institute. A leading theorist of Black feminism in Latin America, analyzing raciality mechanisms, epistemicide, and redistributive justice.'
    },
    religions: [],
    vector: {
      estrutura: 66.0, representacao: 90.0, poder: 18.0, imigracao: 16.0,
      diplomacia: 15.0, intervencao: 78.0, economia: 82.0, controle: 75.0,
      comercio: 58.0, religiao: 78.0, moral: 92.0, tecnologia: 52.0
    },
    sources: [
      { title: 'Tese de Doutorado USP (2005) — A Construção do Outro como Não-Ser', url: 'https://teses.usp.br/', type: 'Academic Thesis' }
    ],
    book: {
      title: { pt: 'Dispositivo de Racialidade: A Construção do Outro como Não Ser', en: 'Device of Raciality' },
      year: 2023
    }
  },
  {
    id: 'lelia-gonzalez',
    name: { pt: 'Lélia Gonzalez', en: 'Lélia Gonzalez' },
    role: { pt: 'Antropóloga e Teórica da Amefricanidade', en: 'Anthropologist & Theorist of Amefricanity' },
    category: 'intelectual',
    lifespan: '1935–1994',
    gender: 'female',
    wikiTitle: 'Lélia_Gonzalez',
    description: {
      pt: 'Filósofa, antropóloga, professora da PUC-Rio e cofundadora do Movimento Negro Unificado (MNU). Formulou a categoria político-cultural de Amefricanidade e analisou a tripla opressão de classe, raça e gênero na formação social latino-americana.',
      en: 'Brazilian philosopher, anthropologist, professor at PUC-Rio, and co-founder of the Unified Black Movement (MNU). Formulated the concept of Amefricanity and pioneered intersectional analysis of race, class, and gender in Latin America.'
    },
    religions: [],
    vector: {
      estrutura: 70.0, representacao: 90.0, poder: 16.0, imigracao: 12.0,
      diplomacia: 14.0, intervencao: 82.0, economia: 86.0, controle: 78.0,
      comercio: 62.0, religiao: 76.0, moral: 92.0, tecnologia: 50.0
    },
    sources: [
      { title: 'Acervo Lélia Gonzalez / Projeto Memória', url: 'https://www.leliagonzalez.org.br/', type: 'Primary Archive' }
    ],
    book: {
      title: { pt: 'Por um Feminismo Afro-Latino-Americano', en: 'Toward an Afro-Latin American Feminism' },
      year: 1988
    }
  },
  {
    id: 'bertha-lutz',
    name: { pt: 'Bertha Lutz', en: 'Bertha Lutz' },
    role: { pt: 'Cientista, Diplomata e Líder Sufragista', en: 'Scientist, Diplomat & Suffragist Leader' },
    category: 'ativista',
    lifespan: '1894–1976',
    gender: 'female',
    wikiTitle: 'Bertha_Lutz',
    description: {
      pt: 'Bióloga, jurista, deputada federal e diplomata brasileira. Liderou a campanha pelo voto feminino no Brasil (conquistado em 1932) e teve papel decisivo na Conferência de São Francisco (1945) para incluir a igualdade de direitos entre homens e mulheres na Carta das Nações Unidas.',
      en: 'Brazilian biologist, legal scholar, Federal Deputy, and diplomat. Led the women\'s suffrage movement in Brazil (1932) and played a decisive role at the 1945 San Francisco Conference in enshrining gender equality in the UN Charter.'
    },
    religions: [],
    vector: {
      estrutura: 58.0, representacao: 91.0, poder: 28.0, imigracao: 24.0,
      diplomacia: 22.0, intervencao: 62.0, economia: 60.0, controle: 58.0,
      comercio: 44.0, religiao: 82.0, moral: 88.0, tecnologia: 76.0
    },
    sources: [
      { title: 'Arquivo Nacional / Senado Federal — Bertha Lutz e a Carta da ONU', url: 'https://www12.senado.leg.br/noticias/especiais/arquivo-s/bertha-lutz', type: 'Historical Archive' }
    ]
  },
  {
    id: 'maria-da-conceicao-tavares',
    name: { pt: 'Maria da Conceição Tavares', en: 'Maria da Conceição Tavares' },
    role: { pt: 'Economista Estruturalista e Ex-Deputada', en: 'Structuralist Economist & Former Deputy' },
    category: 'economista',
    lifespan: '1930–2024',
    gender: 'female',
    wikiTitle: 'Maria_da_Conceição_Tavares',
    description: {
      pt: 'Economista luso-brasileira, professora titular da Unicamp e da UFRJ, pesquisadora da CEPAL e deputada federal (1995–1999). Figura central do pensamento estruturalista e desenvolvimentista latino-americano, analisou o processo de substituição de importações, a restrição externa e a distribuição de renda.',
      en: 'Portuguese-Brazilian economist, professor at Unicamp and UFRJ, ECLAC researcher, and Federal Deputy. A central figure in Latin American structuralist and developmentalist economics, analyzing import substitution and income distribution.'
    },
    religions: [],
    vector: {
      estrutura: 44.0, representacao: 84.0, poder: 38.0, imigracao: 32.0,
      diplomacia: 32.0, intervencao: 66.0, economia: 78.0, controle: 84.0,
      comercio: 76.0, religiao: 78.0, moral: 72.0, tecnologia: 66.0
    },
    sources: [
      { title: 'CEPAL / Unicamp — Obra Econômica de Maria da Conceição Tavares', url: 'https://www.cepal.org/', type: 'Academic Archive' }
    ],
    book: {
      title: { pt: 'Da Substituição de Importações ao Capitalismo Financeiro', en: 'From Import Substitution to Financial Capitalism' },
      year: 1972
    }
  },

  // === GLOBAL HEADS OF STATE, POLITICAL LEADERS & THEORISTS ===
  {
    id: 'rosa-luxemburgo',
    name: { pt: 'Rosa Luxemburgo', en: 'Rosa Luxemburg' },
    role: { pt: 'Teórica Marxista e Cofundadora Espartaquista', en: 'Marxist Theorist & Spartacist Co-Founder' },
    category: 'teorico',
    lifespan: '1871–1919',
    gender: 'female',
    wikiTitle: 'Rosa_Luxemburg',
    description: {
      pt: 'Filósofa e economista marxista polono-alemã, cofundadora da Liga Espartaquista. Defendeu a revolução socialista impulsionada pela auto-organização espontânea dos trabalhadores e pela democracia conselhista, criticando tanto o reformismo parlamentar quanto o autoritarismo centralista bolchevique.',
      en: 'Polish-German Marxist theorist, economist, and co-founder of the Spartacist League. Advocated revolutionary socialism rooted in worker spontaneity and council democracy, critiquing both parliamentary reformism and Bolshevik centralism.'
    },
    religions: [],
    vector: {
      estrutura: 72.0, representacao: 90.0, poder: 18.0, imigracao: 10.0,
      diplomacia: 10.0, intervencao: 85.0, economia: 95.0, controle: 86.0,
      comercio: 60.0, religiao: 92.0, moral: 88.0, tecnologia: 60.0
    },
    sources: [
      { title: 'Marxists Internet Archive — Rosa Luxemburg Collected Works', url: 'https://www.marxists.org/archive/luxemburg/', type: 'Primary Text Archive' }
    ],
    book: {
      title: { pt: 'Reforma ou Revolução?', en: 'Reform or Revolution?' },
      year: 1900
    }
  },
  {
    id: 'hannah-arendt',
    name: { pt: 'Hannah Arendt', en: 'Hannah Arendt' },
    role: { pt: 'Filósofa Política e Teórica do Totalitarismo', en: 'Political Philosopher & Theorist of Totalitarianism' },
    category: 'filosofo',
    lifespan: '1906–1975',
    gender: 'female',
    wikiTitle: 'Hannah_Arendt',
    description: {
      pt: 'Filósofa política alemã de origem judaica, uma das pensadoras mais influentes do século XX. Investigou as raízes do totalitarismo nazista e stalinista, a banalidade do mal, a pluralidade humana e o republicanismo cívico baseado na esfera pública, liberdade política e conselhos deliberativos.',
      en: 'German-born political philosopher and one of the most influential thinkers of the 20th century. Analyzed the origins of Nazi and Stalinist totalitarianism, human plurality, and civic republicanism grounded in active public deliberation.'
    },
    religions: [],
    vector: {
      estrutura: 78.0, representacao: 92.0, poder: 20.0, imigracao: 22.0,
      diplomacia: 28.0, intervencao: 64.0, economia: 54.0, controle: 52.0,
      comercio: 44.0, religiao: 74.0, moral: 72.0, tecnologia: 42.0
    },
    sources: [
      { title: 'Stanford Encyclopedia of Philosophy — Hannah Arendt', url: 'https://plato.stanford.edu/entries/arendt/', type: 'Academic Encyclopedia' }
    ],
    book: {
      title: { pt: 'As Origens do Totalitarismo', en: 'The Origins of Totalitarianism' },
      year: 1951
    }
  },
  {
    id: 'simone-de-beauvoir',
    name: { pt: 'Simone de Beauvoir', en: 'Simone de Beauvoir' },
    role: { pt: 'Filósofa Existencialista e Autora de O Segundo Sexo', en: 'Existentialist Philosopher & Author of The Second Sex' },
    category: 'filosofo',
    lifespan: '1908–1986',
    gender: 'female',
    wikiTitle: 'Simone_de_Beauvoir',
    description: {
      pt: 'Filósofa existencialista, escritora e intelectual francesa. Sua obra O Segundo Sexo (1949) fundou a filosofia feminista contemporânea ao demonstrar a construção histórica e social dos papéis de gênero, articulando ética da liberdade existencial, emancipação feminina e socialismo.',
      en: 'French existentialist philosopher and writer. Her landmark work The Second Sex (1949) laid the foundation of contemporary feminist philosophy, analyzing the social construction of gender alongside existential freedom and socialism.'
    },
    religions: [],
    vector: {
      estrutura: 52.0, representacao: 82.0, poder: 18.0, imigracao: 16.0,
      diplomacia: 20.0, intervencao: 72.0, economia: 82.0, controle: 76.0,
      comercio: 54.0, religiao: 96.0, moral: 96.0, tecnologia: 64.0
    },
    sources: [
      { title: 'Stanford Encyclopedia of Philosophy — Simone de Beauvoir', url: 'https://plato.stanford.edu/entries/beauvoir/', type: 'Academic Encyclopedia' }
    ],
    book: {
      title: { pt: 'O Segundo Sexo', en: 'The Second Sex' },
      year: 1949
    }
  },
  {
    id: 'emma-goldman',
    name: { pt: 'Emma Goldman', en: 'Emma Goldman' },
    role: { pt: 'Teórica e Militante Anarcocomunista', en: 'Anarcho-Communist Theorist & Activist' },
    category: 'teorico',
    lifespan: '1869–1940',
    gender: 'female',
    wikiTitle: 'Emma_Goldman',
    description: {
      pt: 'Filósofa política e ativista anarcocomunista nascida na Lituânia. Pioneira na integração entre anarquismo, emancipação feminina, liberdade de expressão, antimilitarismo e crítica tanto ao capitalismo quanto à ditadura estatal bolchevique na Rússia.',
      en: 'Lithuanian-born anarcho-communist political philosopher and activist. Pioneered the synthesis of anarchism, gender emancipation, free speech, anti-militarism, and critique of both capitalism and Bolshevik state authoritarianism.'
    },
    religions: [],
    vector: {
      estrutura: 96.0, representacao: 92.0, poder: 4.0, imigracao: 6.0,
      diplomacia: 6.0, intervencao: 94.0, economia: 94.0, controle: 78.0,
      comercio: 48.0, religiao: 98.0, moral: 98.0, tecnologia: 56.0
    },
    sources: [
      { title: 'UC Berkeley Emma Goldman Papers Project & Anarchist Archive', url: 'https://www.lib.berkeley.edu/goldman/', type: 'Primary Archive' }
    ],
    book: {
      title: { pt: 'Anarquismo e Outros Ensaios', en: 'Anarchism and Other Essays' },
      year: 1910
    }
  },
  {
    id: 'ayn-rand',
    name: { pt: 'Ayn Rand', en: 'Ayn Rand' },
    role: { pt: 'Filósofa e Fundadora do Objetivismo', en: 'Philosopher & Founder of Objectivism' },
    category: 'filosofo',
    lifespan: '1905–1982',
    gender: 'female',
    wikiTitle: 'Ayn_Rand',
    description: {
      pt: 'Filósofa e romancista russo-americana, criadora do Objetivismo. Defendeu o egoísmo racional como ética, os direitos individuais e de propriedade privada como absolutos, o ateísmo racionalista e o capitalismo laissez-faire puro com Estado mínimo restrito à polícia, tribunais e defesa.',
      en: 'Russian-American philosopher and novelist, founder of Objectivism. Advocated rational egoism, absolute individual and private property rights, secular reason, and pure laissez-faire capitalism under a night-watchman state.'
    },
    religions: [],
    vector: {
      estrutura: 74.0, representacao: 72.0, poder: 14.0, imigracao: 32.0,
      diplomacia: 58.0, intervencao: 72.0, economia: 2.0, controle: 2.0,
      comercio: 8.0, religiao: 98.0, moral: 72.0, tecnologia: 92.0
    },
    sources: [
      { title: 'Stanford Encyclopedia of Philosophy — Ayn Rand', url: 'https://plato.stanford.edu/entries/ayn-rand/', type: 'Academic Encyclopedia' }
    ],
    book: {
      title: { pt: 'A Revolta de Atlas', en: 'Atlas Shrugged' },
      year: 1957
    }
  },
  {
    id: 'margaret-thatcher',
    name: { pt: 'Margaret Thatcher', en: 'Margaret Thatcher' },
    role: { pt: 'Primeira-Ministra do Reino Unido (1979–1990)', en: 'Prime Minister of the United Kingdom (1979–1990)' },
    category: 'politico',
    lifespan: '1925–2013',
    gender: 'female',
    wikiTitle: 'Margaret_Thatcher',
    description: {
      pt: 'Política britânica do Partido Conservador e primeira mulher a chefiar o governo do Reino Unido. Consolidou o thatcherismo: desregulamentação financeira, privatização de estatais, enfraquecimento do poder sindical, monetarismo anti-inflacionário, valores morais vitorianos, euroceticismo e aliança militar atlântica.',
      en: 'British Conservative statesman and first female Prime Minister of the UK. Defined Thatcherism through privatization, financial deregulation, trade union restrictions, monetarism, traditional moral values, Euroscepticism, and Atlanticist deterrence.'
    },
    religions: ['protestant'],
    vector: {
      estrutura: 24.0, representacao: 78.0, poder: 68.0, imigracao: 78.0,
      diplomacia: 84.0, intervencao: 22.0, economia: 12.0, controle: 12.0,
      comercio: 18.0, religiao: 34.0, moral: 22.0, tecnologia: 70.0
    },
    sources: [
      { title: 'Margaret Thatcher Foundation — Complete Public Speeches & Archive', url: 'https://www.margaretthatcher.org/', type: 'Primary Archive' },
      { title: 'MARPOR UK Conservative Party Manifestos (1979–1987)', url: 'https://manifesto-project.wzb.eu/', type: 'Empirical Index' }
    ],
    book: {
      title: { pt: 'Os Anos de Downing Street', en: 'The Downing Street Years' },
      year: 1993
    }
  },
  {
    id: 'angela-merkel',
    name: { pt: 'Angela Merkel', en: 'Angela Merkel' },
    role: { pt: 'Chanceler da Alemanha (2005–2021)', en: 'Chancellor of Germany (2005–2021)' },
    category: 'politico',
    lifespan: '1954–',
    gender: 'female',
    wikiTitle: 'Angela_Merkel',
    description: {
      pt: 'Física e estadista alemã da União Democrata-Cristã (CDU), chanceler federal por 16 anos. Governou pelo pragmatismo centrista da economia social de mercado alemã, integração europeia, austeridade orçamentária (Schwarze Null), acolhimento humanitário na crise migratória de 2015 e multilateralismo diplomático.',
      en: 'German physicist and Christian Democratic (CDU) stateswoman, Federal Chancellor from 2005 to 2021. Governed through centrist social-market pragmatism, European integration, fiscal discipline, multilateral diplomacy, and the 2015 humanitarian refugee policy.'
    },
    religions: ['protestant'],
    vector: {
      estrutura: 68.0, representacao: 86.0, poder: 46.0, imigracao: 38.0,
      diplomacia: 36.0, intervencao: 48.0, economia: 42.0, controle: 42.0,
      comercio: 26.0, religiao: 44.0, moral: 54.0, tecnologia: 62.0
    },
    sources: [
      { title: 'MARPOR & Chapel Hill Expert Survey — German CDU under Merkel', url: 'https://www.chesdata.eu/', type: 'Empirical Index' }
    ],
    book: {
      title: { pt: 'Liberdade: Memórias 1954–2021', en: 'Freedom: Memoirs 1954–2021' },
      year: 2024
    }
  },
  {
    id: 'elinor-ostrom',
    name: { pt: 'Elinor Ostrom', en: 'Elinor Ostrom' },
    role: { pt: '1ª Mulher Nobel de Economia e Teórica dos Comuns', en: '1st Woman Nobel Laureate in Economics & Commons Theorist' },
    category: 'economista',
    lifespan: '1933–2012',
    gender: 'female',
    wikiTitle: 'Elinor_Ostrom',
    description: {
      pt: 'Cientista política e economista institucionalista americana, primeira mulher laureada com o Prêmio Nobel de Economia (2009). Demonstrou empiricamente como comunidades locais autogerem recursos de uso comum (florestas, águas, pesca) por meio de governança policêntrica, superando a dicotomia rígida entre estatização centralizada e privatização.',
      en: 'American political economist and first woman awarded the Nobel Prize in Economics (2009). Demonstrated empirically how local communities successfully govern common-pool resources through polycentric institutions beyond state centralization or privatization.'
    },
    religions: [],
    vector: {
      estrutura: 88.0, representacao: 92.0, poder: 22.0, imigracao: 32.0,
      diplomacia: 24.0, intervencao: 68.0, economia: 58.0, controle: 52.0,
      comercio: 40.0, religiao: 72.0, moral: 70.0, tecnologia: 50.0
    },
    sources: [
      { title: 'Nobel Prize Lecture (2009) — Beyond Markets and States: Polycentric Governance', url: 'https://www.nobelprize.org/prizes/economic-sciences/2009/ostrom/lecture/', type: 'Primary Academic' }
    ],
    book: {
      title: { pt: 'Governando os Comuns', en: 'Governing the Commons' },
      year: 1990
    }
  },
  {
    id: 'joan-robinson',
    name: { pt: 'Joan Robinson', en: 'Joan Robinson' },
    role: { pt: 'Economista Pós-Keynesiana de Cambridge', en: 'Cambridge Post-Keynesian Economist' },
    category: 'economista',
    lifespan: '1903–1983',
    gender: 'female',
    wikiTitle: 'Joan_Robinson',
    description: {
      pt: 'Economista britânica da Universidade de Cambridge e líder da escola pós-keynesiana. Formulou a teoria da concorrência imperfeita e do monopsônio no mercado de trabalho, liderou a Controvérsia de Cambridge sobre o capital e defendeu o pleno emprego via investimento público e redistribuição de renda.',
      en: 'British economist at the University of Cambridge and pioneer of Post-Keynesian economics. Formulated the theory of imperfect competition and labor monopsony, led the Cambridge Capital Controversy, and advocated full employment and social investment.'
    },
    religions: [],
    vector: {
      estrutura: 46.0, representacao: 80.0, poder: 36.0, imigracao: 28.0,
      diplomacia: 24.0, intervencao: 68.0, economia: 82.0, controle: 84.0,
      comercio: 64.0, religiao: 86.0, moral: 76.0, tecnologia: 62.0
    },
    sources: [
      { title: 'HET / Cambridge Economics Archive — Joan Violet Robinson', url: 'https://www.hetwebsite.net/het/profiles/robinson.htm', type: 'Academic Archive' }
    ],
    book: {
      title: { pt: 'A Economia da Concorrência Imperfeita', en: 'The Economics of Imperfect Competition' },
      year: 1933
    }
  },
  {
    id: 'mariana-mazzucato',
    name: { pt: 'Mariana Mazzucato', en: 'Mariana Mazzucato' },
    role: { pt: 'Economista e Teórica do Estado Empreendedor', en: 'Economist & Theorist of the Entrepreneurial State' },
    category: 'economista',
    lifespan: '1968–',
    gender: 'female',
    wikiTitle: 'Mariana_Mazzucato',
    description: {
      pt: 'Economista ítalo-americana e professora da University College London (UCL). Demonstrou o papel do investimento público de alto risco na criação das tecnologias da internet, biotecnologia e transição verde, propondo políticas industriais orientadas por missões públicas e socialização dos retornos da inovação.',
      en: 'Italian-American economist and professor at UCL. Demonstrated the role of high-risk public investment behind foundational technologies and clean energy, advocating mission-oriented industrial policy and public value creation.'
    },
    religions: [],
    vector: {
      estrutura: 48.0, representacao: 86.0, poder: 34.0, imigracao: 24.0,
      diplomacia: 26.0, intervencao: 62.0, economia: 72.0, controle: 78.0,
      comercio: 54.0, religiao: 78.0, moral: 80.0, tecnologia: 76.0
    },
    sources: [
      { title: 'UCL Institute for Innovation and Public Purpose (IIPP)', url: 'https://www.ucl.ac.uk/bartlett/public-purpose/', type: 'Academic Institute' }
    ],
    book: {
      title: { pt: 'O Estado Empreendedor', en: 'The Entrepreneurial State' },
      year: 2013
    }
  },
  {
    id: 'claudia-goldin',
    name: { pt: 'Claudia Goldin', en: 'Claudia Goldin' },
    role: { pt: 'Economista de Harvard e Nobel de Economia (2023)', en: 'Harvard Economist & 2023 Nobel Laureate' },
    category: 'economista',
    lifespan: '1946–',
    gender: 'female',
    wikiTitle: 'Claudia_Goldin',
    description: {
      pt: 'Historiadora econômica e professora da Universidade Harvard, laureada com o Nobel de Economia em 2023. Investigou dois séculos de participação feminina no mercado de trabalho, o impacto da educação e dos contraceptivos, e as causas estruturais da desigualdade salarial de gênero.',
      en: 'Economic historian and Harvard professor, awarded the 2023 Nobel Prize in Economics. Uncovered the historical drivers of women\'s labor market outcomes, human capital, and the structural causes of the gender earnings gap.'
    },
    religions: [],
    vector: {
      estrutura: 58.0, representacao: 86.0, poder: 32.0, imigracao: 28.0,
      diplomacia: 32.0, intervencao: 58.0, economia: 48.0, controle: 48.0,
      comercio: 30.0, religiao: 82.0, moral: 86.0, tecnologia: 76.0
    },
    sources: [
      { title: 'Nobel Prize in Economic Sciences 2023 — Claudia Goldin Research Summary', url: 'https://www.nobelprize.org/prizes/economic-sciences/2023/goldin/facts/', type: 'Primary Academic' }
    ],
    book: {
      title: { pt: 'Carreira e Família: A Jornada Secular das Mulheres', en: 'Career and Family: Women\'s Century-Long Journey toward Equity' },
      year: 2021
    }
  },
  {
    id: 'indira-gandhi',
    name: { pt: 'Indira Gandhi', en: 'Indira Gandhi' },
    role: { pt: 'Primeira-Ministra da Índia (1966–77, 1980–84)', en: 'Prime Minister of India (1966–77, 1980–84)' },
    category: 'politico',
    lifespan: '1917–1984',
    gender: 'female',
    wikiTitle: 'Indira_Gandhi',
    description: {
      pt: 'Estadista indiana e líder do Congresso Nacional Indiano. Nacionalizou o sistema bancário, impulsionou a Revolução Verde para autossuficiência alimentar, liderou a vitória militar de 1971 que apoiou a independência de Bangladesh e centralizou fortemente o poder executivo durante o Estado de Emergência (1975–1977).',
      en: 'Indian stateswoman and Prime Minister. Nationalized major banks, spearheaded the Green Revolution, led the 1971 war supporting Bangladesh\'s independence, and centralized executive power during the 1975–1977 Emergency.'
    },
    religions: ['hinduism'],
    vector: {
      estrutura: 18.0, representacao: 38.0, poder: 78.0, imigracao: 58.0,
      diplomacia: 76.0, intervencao: 32.0, economia: 76.0, controle: 80.0,
      comercio: 78.0, religiao: 56.0, moral: 46.0, tecnologia: 70.0
    },
    sources: [
      { title: 'V-Dem Historical India Dataset (1966–1984)', url: 'https://www.v-dem.net/', type: 'Empirical Index' }
    ]
  },
  {
    id: 'golda-meir',
    name: { pt: 'Golda Meir', en: 'Golda Meir' },
    role: { pt: 'Primeira-Ministra de Israel (1969–1974)', en: 'Prime Minister of Israel (1969–1974)' },
    category: 'politico',
    lifespan: '1898–1978',
    gender: 'female',
    wikiTitle: 'Golda_Meir',
    description: {
      pt: 'Política trabalhista, signatária da Declaração de Independência de Israel, Ministra do Trabalho e das Relações Exteriores, e quarta Primeira-Ministra do país. Representou o sionismo trabalhista histórico, combinando estado de bem-estar social sindicalizado (Histadrut/Kibutz) com doutrina de defesa militar intransigente.',
      en: 'Labor Zionist politician, signatory of the Israeli Declaration of Independence, and 4th Prime Minister of Israel. Combined cooperative welfare-state policies and labor unionism with uncompromising military deterrence.'
    },
    religions: ['judaism'],
    vector: {
      estrutura: 26.0, representacao: 76.0, poder: 68.0, imigracao: 74.0,
      diplomacia: 86.0, intervencao: 24.0, economia: 70.0, controle: 68.0,
      comercio: 58.0, religiao: 52.0, moral: 58.0, tecnologia: 68.0
    },
    sources: [
      { title: 'Knesset Official Archive — Golda Meir Parliamentary Record', url: 'https://main.knesset.gov.il/', type: 'Legislative Archive' }
    ],
    book: {
      title: { pt: 'Minha Vida', en: 'My Life' },
      year: 1975
    }
  },
  {
    id: 'jacinda-ardern',
    name: { pt: 'Jacinda Ardern', en: 'Jacinda Ardern' },
    role: { pt: 'Primeira-Ministra da Nova Zelândia (2017–2023)', en: 'Prime Minister of New Zealand (2017–2023)' },
    category: 'politico',
    lifespan: '1980–',
    gender: 'female',
    wikiTitle: 'Jacinda_Ardern',
    description: {
      pt: 'Política trabalhista neozelandesa e 40ª Primeira-Ministra da Nova Zelândia. Governou sob a social-democracia progressista, criando o Orçamento de Bem-Estar, restringindo armas semiautomáticas após o atentado de Christchurch, aprovando metas de carbono zero e conduzindo políticas sanitárias rigorosas na pandemia.',
      en: 'New Zealand Labour politician and 40th Prime Minister of New Zealand. Governed as a progressive social democrat, introducing the Wellbeing Budget, passing strict gun control after the Christchurch attacks, and enacting net-zero climate legislation.'
    },
    religions: [],
    vector: {
      estrutura: 34.0, representacao: 88.0, poder: 48.0, imigracao: 24.0,
      diplomacia: 22.0, intervencao: 68.0, economia: 66.0, controle: 64.0,
      comercio: 36.0, religiao: 80.0, moral: 88.0, tecnologia: 54.0
    },
    sources: [
      { title: 'MARPOR New Zealand Labour Party Dataset (2017–2020)', url: 'https://manifesto-project.wzb.eu/', type: 'Empirical Index' }
    ]
  },
  {
    id: 'giorgia-meloni',
    name: { pt: 'Giorgia Meloni', en: 'Giorgia Meloni' },
    role: { pt: 'Primeira-Ministra da Itália (2022–)', en: 'Prime Minister of Italy (2022–)' },
    category: 'politico',
    lifespan: '1977–',
    gender: 'female',
    wikiTitle: 'Giorgia_Meloni',
    description: {
      pt: 'Política italiana, fundadora do partido Irmãos da Itália (Fratelli d\'Italia) e primeira mulher a chefiar o governo italiano. Combina nacional-conservadorismo cultural ("Deus, pátria e família"), restrição dura à imigração irregular e defesa da natalidade com alinhamento estratégico à OTAN e pragmatismo fiscal na União Europeia.',
      en: 'Italian politician, leader of Brothers of Italy (FdI), and first female Prime Minister of Italy. Combines cultural national-conservatism and strict border enforcement with pro-NATO Atlanticism and pragmatic European fiscal policy.'
    },
    religions: ['catholic'],
    vector: {
      estrutura: 38.0, representacao: 72.0, poder: 72.0, imigracao: 88.0,
      diplomacia: 72.0, intervencao: 32.0, economia: 32.0, controle: 38.0,
      comercio: 56.0, religiao: 22.0, moral: 14.0, tecnologia: 54.0
    },
    sources: [
      { title: 'Chapel Hill Expert Survey (CHES) — Fratelli d\'Italia Profile', url: 'https://www.chesdata.eu/', type: 'Empirical Index' }
    ],
    book: {
      title: { pt: 'Eu Sou Giorgia: Minhas Raízes, Minhas Ideias', en: 'I Am Giorgia: My Roots, My Principles' },
      year: 2021
    }
  },
  {
    id: 'alexandria-ocasio-cortez',
    name: { pt: 'Alexandria Ocasio-Cortez', en: 'Alexandria Ocasio-Cortez' },
    role: { pt: 'Deputada dos EUA e Líder do Green New Deal', en: 'U.S. Representative & Green New Deal Proponent' },
    category: 'politico',
    lifespan: '1989–',
    gender: 'female',
    wikiTitle: 'Alexandria_Ocasio-Cortez',
    description: {
      pt: 'Política e ativista americana, deputada federal por Nova York (Partido Democrata / DSA). Principal voz da ala social-democrata e socialista democrática nos EUA, defende saúde pública universal (Medicare for All), o Green New Deal para descarbonização econômica, tributação de grandes fortunas e abolição do complexo prisional privado.',
      en: 'U.S. Representative for New York (Democratic Party / DSA). A prominent voice of American democratic socialism, advocating Medicare for All, the Green New Deal, progressive wealth taxation, and criminal justice reform.'
    },
    religions: ['catholic'],
    vector: {
      estrutura: 58.0, representacao: 90.0, poder: 18.0, imigracao: 16.0,
      diplomacia: 16.0, intervencao: 78.0, economia: 80.0, controle: 76.0,
      comercio: 54.0, religiao: 74.0, moral: 92.0, tecnologia: 44.0
    },
    sources: [
      { title: 'Voteview / U.S. Congress Roll-Call Record — Alexandria Ocasio-Cortez', url: 'https://voteview.com/', type: 'Legislative Roll-Call' }
    ]
  },
  {
    id: 'michelle-bachelet',
    name: { pt: 'Michelle Bachelet', en: 'Michelle Bachelet' },
    role: { pt: 'Presidente do Chile e Alta Comissária da ONU', en: 'President of Chile & UN High Commissioner' },
    category: 'politico',
    lifespan: '1951–',
    gender: 'female',
    wikiTitle: 'Michelle_Bachelet',
    description: {
      pt: 'Médica e política socialista chilena, primeira mulher eleita presidente do Chile por dois mandatos (2006–2010 e 2014–2018) e ex-Alta Comissária das Nações Unidas para os Direitos Humanos. Promoveu reforma tributária e educacional gratuita, expansão previdenciária solidária e institucionalismo multilateral.',
      en: 'Chilean Socialist physician and stateswoman, two-term President of Chile and former UN High Commissioner for Human Rights. Championed pension solidarity, free higher education reform, gender parity, and multilateral human rights.'
    },
    religions: [],
    vector: {
      estrutura: 44.0, representacao: 89.0, poder: 28.0, imigracao: 24.0,
      diplomacia: 24.0, intervencao: 68.0, economia: 68.0, controle: 64.0,
      comercio: 38.0, religiao: 82.0, moral: 84.0, tecnologia: 58.0
    },
    sources: [
      { title: 'Biblioteca del Congreso Nacional de Chile — Reseña Biográfica de Michelle Bachelet', url: 'https://www.bcn.cl/historiapolitica/', type: 'Legislative Archive' }
    ]
  },
  {
    id: 'cristina-kirchner',
    name: { pt: 'Cristina Fernández de Kirchner', en: 'Cristina Fernández de Kirchner' },
    role: { pt: 'Presidente da Argentina (2007–2015)', en: 'President of Argentina (2007–2015)' },
    category: 'politico',
    lifespan: '1953–',
    gender: 'female',
    wikiTitle: 'Cristina_Fernández_de_Kirchner',
    description: {
      pt: 'Advogada e política peronista argentina, presidente (2007–2015) e vice-presidente (2019–2023) da Argentina. Liderou o kirchnerismo com reestatização da YPF e dos fundos de pensão, subsídios tarifários, impostos sobre exportações agrícolas (retenciones), programas de transferência de renda (AUH) e ampliação de direitos civis.',
      en: 'Argentine Peronist lawyer and politician, President (2007–2015) and Vice President (2019–2023) of Argentina. Led Kirchnerism with the renationalization of YPF and pension funds, export tariffs, social transfers, and progressive civil rights laws.'
    },
    religions: ['catholic'],
    vector: {
      estrutura: 38.0, representacao: 68.0, poder: 46.0, imigracao: 28.0,
      diplomacia: 32.0, intervencao: 62.0, economia: 78.0, controle: 84.0,
      comercio: 82.0, religiao: 60.0, moral: 78.0, tecnologia: 56.0
    },
    sources: [
      { title: 'V-Dem & MARPOR Argentina Frente para la Victoria Dataset', url: 'https://manifesto-project.wzb.eu/', type: 'Empirical Index' }
    ]
  },
  {
    id: 'ellen-johnson-sirleaf',
    name: { pt: 'Ellen Johnson Sirleaf', en: 'Ellen Johnson Sirleaf' },
    role: { pt: 'Presidente da Libéria e Nobel da Paz (2011)', en: 'President of Liberia & 2011 Nobel Peace Laureate' },
    category: 'politico',
    lifespan: '1938–',
    gender: 'female',
    wikiTitle: 'Ellen_Johnson_Sirleaf',
    description: {
      pt: 'Economista formada em Harvard e estadista liberiana, primeira mulher eleita chefe de Estado na África (2006–2018) e laureada com o Nobel da Paz em 2011. Conduziu a reconstrução institucional pós-guerra civil da Libéria, renegociação da dívida externa, transparência orçamentária e educação primária gratuita.',
      en: 'Harvard-trained economist and Liberian stateswoman, first elected female Head of State in Africa (2006–2018) and 2011 Nobel Peace Prize laureate. Led post-civil war institutional reconstruction, debt relief, and universal primary education.'
    },
    religions: ['protestant'],
    vector: {
      estrutura: 48.0, representacao: 86.0, poder: 38.0, imigracao: 32.0,
      diplomacia: 22.0, intervencao: 66.0, economia: 50.0, controle: 48.0,
      comercio: 36.0, religiao: 48.0, moral: 68.0, tecnologia: 62.0
    },
    sources: [
      { title: 'Nobel Peace Prize 2011 — Ellen Johnson Sirleaf Biographical & Policy Record', url: 'https://www.nobelprize.org/prizes/peace/2011/johnson_sirleaf/facts/', type: 'Primary Record' }
    ]
  },
  {
    id: 'mary-wollstonecraft',
    name: { pt: 'Mary Wollstonecraft', en: 'Mary Wollstonecraft' },
    role: { pt: 'Filósofa Iluminista e Pioneira do Feminismo', en: 'Enlightenment Philosopher & Feminist Pioneer' },
    category: 'filosofo',
    lifespan: '1759–1797',
    gender: 'female',
    wikiTitle: 'Mary_Wollstonecraft',
    description: {
      pt: 'Filósofa e escritora iluminista britânica. Em Reivindicação dos Direitos da Mulher (1792) e dos Direitos dos Homens (1790), criticou o privilégio aristocrático hereditário e o monarquismo de Burke, defendendo o republicanismo, a educação universal coeducacional e a igualdade racional entre os sexos.',
      en: 'British Enlightenment philosopher and writer. In A Vindication of the Rights of Woman (1792), she critiqued hereditary aristocracy and monarchy, advocating civic republicanism, universal public education, and rational equality of the sexes.'
    },
    religions: ['protestant'],
    vector: {
      estrutura: 64.0, representacao: 90.0, poder: 22.0, imigracao: 28.0,
      diplomacia: 26.0, intervencao: 66.0, economia: 60.0, controle: 52.0,
      comercio: 42.0, religiao: 64.0, moral: 88.0, tecnologia: 68.0
    },
    sources: [
      { title: 'Stanford Encyclopedia of Philosophy — Mary Wollstonecraft', url: 'https://plato.stanford.edu/entries/wollstonecraft/', type: 'Academic Encyclopedia' }
    ],
    book: {
      title: { pt: 'Reivindicação dos Direitos da Mulher', en: 'A Vindication of the Rights of Woman' },
      year: 1792
    }
  },
  {
    id: 'angela-davis',
    name: { pt: 'Angela Davis', en: 'Angela Davis' },
    role: { pt: 'Filósofa e Teórica do Abolicionismo Penal', en: 'Philosopher & Prison Abolitionist Theorist' },
    category: 'filosofo',
    lifespan: '1944–',
    gender: 'female',
    wikiTitle: 'Angela_Davis',
    description: {
      pt: 'Filósofa marxista, professora emérita da Universidade da Califórnia (Santa Cruz) e ativista dos direitos civis. Analisou a interseção histórica entre capitalismo, racismo e patriarcado e formulou a crítica contemporânea ao complexo industrial-prisional, defendendo a descarcerização e investimentos sociais comunitários.',
      en: 'American Marxist philosopher, Professor Emerita at UC Santa Cruz, and civil rights activist. Analyzed the intersection of race, gender, and class and formulated the foundational critique of the prison-industrial complex.'
    },
    religions: [],
    vector: {
      estrutura: 76.0, representacao: 90.0, poder: 6.0, imigracao: 10.0,
      diplomacia: 8.0, intervencao: 88.0, economia: 92.0, controle: 82.0,
      comercio: 58.0, religiao: 88.0, moral: 96.0, tecnologia: 50.0
    },
    sources: [
      { title: 'UC Santa Cruz Feminist Studies & History of Consciousness Archive', url: 'https://hum.ucsc.edu/', type: 'Academic Archive' }
    ],
    book: {
      title: { pt: 'Mulheres, Raça e Classe', en: 'Women, Race & Class' },
      year: 1981
    }
  }
];

console.log('Defined new female personalities:', FEMALE_PERSONALITIES.length);
