/**
 * Polus (12 Axes) — Group 1: Estrutura, Representação & Poder (60 universal items)
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */
import { buildItems } from './sources.mjs';

const CTX_EST_PT = {
  autonomia: {
    brasil: 'No Brasil, discute-se quanto poder pertence à União em comparação aos estados e às prefeituras no Pacto Federativo.',
    'estados-unidos': 'Nos EUA, cada estado legisla sobre código civil, trânsito e impostos próprios, enquanto Washington cuida da defesa e moeda.',
    portugal: 'Em Portugal, debate-se a criação de regiões administrativas além da autonomia já existente nos Açores e na Madeira.',
    'reino-unido': 'No Reino Unido, Escócia e País de Gales possuem parlamentos próprios para saúde e educação, mantendo Westminster para temas nacionais.',
    europa: 'Na Suíça e na Alemanha, cantões e Länder decidem regras locais; na França, quase tudo parte do governo central em Paris.',
    'america-latina': 'Na América Latina, países federativos (como Argentina e México) dão peso às províncias, enquanto Chile e Uruguai são unitários.',
    global: 'Em muitos países, debate-se se leis locais devem ser criadas por assembleias regionais ou unificadas pela capital nacional.'
  },
  fiscal: {
    brasil: 'No Brasil, maior parte dos tributos federais vai para Brasília e retorna depois via fundos de repasse a estados e municípios.',
    'estados-unidos': 'Nos EUA, cidades e estados cobram seus próprios impostos sobre vendas e propriedades para manter escolas e estradas locais.',
    portugal: 'Em Portugal, os municípios têm orçamento limitado e dependem em grande parte de transferências do Orçamento do Estado.',
    'reino-unido': 'No Reino Unido, quase toda a arrecadação é centralizada pelo Tesouro britânico, deixando pouco espaço fiscal às prefeituras.',
    europa: 'Na Suíça, o cidadão paga o grosso do imposto de renda diretamente ao município e ao cantão, não à confederação.',
    'america-latina': 'Na Argentina, a distribuição de impostos nacionais entre províncias ("coparticipación") é um dos maiores conflitos fiscais.',
    global: 'A divisão de impostos define se prefeituras financiam obras com recursos próprios ou dependem de verba enviada pela capital.'
  },
  justica_policia: {
    brasil: 'No Brasil, o Código Penal é nacional, mas cada estado comanda suas polícias Civil e Militar, enquanto a Polícia Federal atua em crimes federais.',
    'estados-unidos': 'Nos EUA, xerifes de condado, polícias estaduais e o FBI atuam em camadas separadas, e cada estado define suas próprias penas.',
    portugal: 'Em Portugal, o código penal e as forças policiais nacionais (PSP, GNR e PJ) seguem comando central em todo o território.',
    'reino-unido': 'No Reino Unido, há forças policiais regionais independentes, enquanto o sistema criminal da Escócia é distinto do da Inglaterra.',
    europa: 'Na Alemanha, a polícia é de responsabilidade de cada estado (Land); na França, a Polícia Nacional é centralizada.',
    'america-latina': 'No México, debate-se se polícias municipais devem ser mantidas ou integradas em uma única guarda nacional para combater cartéis.',
    global: 'Países divergem entre ter leis criminais e polícias idênticas em todo o território ou adaptar segurança pública às realidades regionais.'
  },
  servicos: {
    brasil: 'No Brasil, o SUS e as diretrizes escolares nacionais tentam garantir padrão único, mas a execução cotidiana fica com estados e prefeituras.',
    'estados-unidos': 'Nos EUA, conselhos escolares locais escolhem currículos e impostos da escola pública de cada distrito, gerando diferenças entre regiões.',
    portugal: 'Em Portugal, o Ministério da Educação define o currículo nacional único e coloca professores em todo o país por concurso central.',
    'reino-unido': 'No Reino Unido, Inglaterra, Escócia e Gales gerem separadamente seus próprios sistemas do NHS e seus currículos escolares.',
    europa: 'Na Alemanha, não há currículo escolar único: cada estado define seu calendário e conteúdos educacionais.',
    'america-latina': 'No Uruguai, a educação pública é gerida centralmente; na Colômbia e no Brasil, divide-se entre níveis nacionais e locais.',
    global: 'O dilema é escolher entre padrão nacional igual em escolas/hospitais ou currículos e redes adaptados a cada região.'
  }
};

const CTX_EST_EN = {
  autonomia: {
    brasil: 'In Brazil, debate centers on how much authority should remain with states and cities versus the central government.',
    'estados-unidos': 'In the US, states write their own civil, traffic, and tax laws while Washington handles defense and currency.',
    portugal: 'In Portugal, debate covers regional devolution beyond the autonomous status of Madeira and the Azores.',
    'reino-unido': 'In the UK, Scotland and Wales operate devolved parliaments for health and schooling while Westminster handles national matters.',
    europa: 'In Switzerland and Germany, cantons and Länder hold broad authority; France governs mostly from Paris.',
    'america-latina': 'In Latin America, federations like Argentina and Mexico empower provinces, whereas Chile and Uruguay use unitary rule.',
    global: 'Countries balance whether everyday rules should be set locally or unified from the national capital.'
  },
  fiscal: {
    brasil: 'In Brazil, most tax revenue flows to the central treasury first and is then redistributed to states and municipalities.',
    'estados-unidos': 'In the US, local school boards and states levy property and sales taxes directly to fund local services.',
    portugal: 'In Portugal, municipal budgets rely heavily on transfers allocated from the central national budget.',
    'reino-unido': 'In the UK, most taxation is collected centrally by the Treasury, leaving local councils with limited tax power.',
    europa: 'In Switzerland, residents pay most income taxes directly to their municipality and canton rather than the federal center.',
    'america-latina': 'In Argentina, revenue sharing between the central government and provinces is a central fiscal dispute.',
    global: 'Fiscal rules decide whether towns spend taxes they collect locally or wait for grants from the capital.'
  },
  justica_policia: {
    brasil: 'In Brazil, criminal law is national, while individual states run regular policing alongside a national federal police force.',
    'estados-unidos': 'In the US, county sheriffs, state troopers, and the FBI operate separately, and states define distinct criminal penalties.',
    portugal: 'In Portugal, criminal statutes and national police forces operate under unified nationwide rules.',
    'reino-unido': 'In the UK, regional police forces work across counties, and Scotland keeps a separate legal system from England.',
    europa: 'In Germany, policing belongs mostly to each state (Land); in France, the National Police follows centralized command.',
    'america-latina': 'In Mexico, lawmakers debate keeping municipal police versus folding them into a unified national guard.',
    global: 'Nations choose between uniform national policing and criminal laws or tailoring law enforcement to local communities.'
  },
  servicos: {
    brasil: 'In Brazil, national education and health standards coexist with daily management by state and municipal authorities.',
    'estados-unidos': 'In the US, local school districts set their own curricula and standards, leading to stark differences across regions.',
    portugal: 'In Portugal, the Ministry of Education sets a uniform national curriculum and assigns public school teachers nationwide.',
    'reino-unido': 'In the UK, England, Scotland, and Wales each run their own health services and school exam curricula.',
    europa: 'In Germany, there is no single national school curriculum—each state designs its own education rules.',
    'america-latina': 'In Uruguay, schooling is centrally administered, while countries like Argentina split it across provinces.',
    global: 'The trade-off lies between uniform nationwide standards in schools/hospitals and locally tailored regional administration.'
  }
};

const CTX_REP_PT = {
  eleicoes: {
    brasil: 'No Brasil, prefeito, governador, presidente e parlamentares são eleitos por voto popular em eleições regulares.',
    'estados-unidos': 'Nos EUA, quase todos os cargos locais e nacionais são eleitos, mas o presidente é escolhido via Colégio Eleitoral.',
    portugal: 'Em Portugal, os cidadãos votam para o Parlamento, Presidente e autarquias, com sistema semipresidencialista.',
    'reino-unido': 'No Reino Unido, o Parlamento é eleito e escolhe o primeiro-ministro, enquanto a Câmara dos Lordes e o Rei não são eleitos.',
    europa: 'Na União Europeia, parlamentos nacionais respondem ao voto direto, enquanto debates discutem maior peso ao Parlamento Europeu.',
    'america-latina': 'Na América Latina, a alternância eleitoral consolidou-se desde os anos 1980-90, embora sofra pressões em alguns países.',
    global: 'O ponto central é se o poder de governar deve vir sempre de eleições livres ou de critérios técnicos/vitalícios.'
  },
  participacao: {
    brasil: 'No Brasil, a Constituição prevê plebiscitos e referendos populares, embora sejam convocados raramente pelo Legislativo.',
    'estados-unidos': 'Nos EUA, dezenas de estados permitem que cidadãos coletem assinaturas e levem leis diretamente à votação na urna.',
    portugal: 'Em Portugal, referendos nacionais decidiram temas como regionalização e aborto mediante consulta direta aos eleitores.',
    'reino-unido': 'No Reino Unido, o referendo do Brexit em 2016 colocou uma grande decisão estratégica diretamente nas mãos dos eleitores.',
    europa: 'Na Suíça, os cidadãos votam várias vezes ao ano em referendos sobre impostos, infraestrutura e leis nacionais.',
    'america-latina': 'No Uruguai, referendos revogatórios e consultas populares fazem parte frequente do processo político.',
    global: 'Democracias diferem entre deixar tudo com representantes eleitos ou convocar o voto direto da população para decidir leis.'
  },
  freios: {
    brasil: 'No Brasil, Judiciário, Ministério Público e Congresso fiscalizam atos do presidente, podendo suspender decretos ou julgar crimes.',
    'estados-unidos': 'Nos EUA, Congresso, Presidência e Suprema Corte têm poderes separados para que nenhum braço governe sem limite.',
    portugal: 'Em Portugal, o Tribunal Constitucional pode vetar leis aprovadas pelo Parlamento se violarem a Constituição.',
    'reino-unido': 'No Reino Unido, o Parlamento tem supremacia formal, mas tribunais independentes e imprensa livre limitam abusos do Executivo.',
    europa: 'Na Hungria e na Polônia, conflitos sobre independência de juízes e imprensa ilustram a disputa sobre freios ao governo.',
    'america-latina': 'Na região, reformas que ampliam mandatos presidenciais ou alteram cortes superiores geram debates intensos sobre equilíbrio de poder.',
    global: 'Trata-se de decidir se governantes devem ter poder ágil e concentrado ou freios rigorosos de tribunais, imprensa e parlamento.'
  }
};

const CTX_REP_EN = {
  eleicoes: {
    brasil: 'In Brazil, presidents, governors, mayors, and legislators are chosen in regular direct popular elections.',
    'estados-unidos': 'In the US, officials from local sheriffs to Congress are elected, while the presidency uses an Electoral College.',
    portugal: 'In Portugal, voters elect Parliament, municipal councils, and the President under a semi-presidential system.',
    'reino-unido': 'In the UK, voters elect Members of Parliament while the House of Lords and monarch remain unelected.',
    europa: 'Across Europe, national parliaments face regular votes while citizens debate giving more direct weight to the EU Parliament.',
    'america-latina': 'Across Latin America, competitive multiparty elections became standard after late-20th-century transitions.',
    global: 'The question asks whether governing authority must always flow from open elections or from appointed/lifelong leadership.'
  },
  participacao: {
    brasil: 'In Brazil, plebiscites and referendums exist in the constitution, though lawmakers rarely trigger them.',
    'estados-unidos': 'In the US, many states allow citizen ballot initiatives where voters pass laws directly by petition.',
    portugal: 'In Portugal, national referendums have settled major institutional and social questions directly at the ballot box.',
    'reino-unido': 'In the UK, the 2016 Brexit referendum placed a historic treaty choice directly before voters.',
    europa: 'In Switzerland, citizens vote directly multiple times a year on national laws, taxes, and constitutional amendments.',
    'america-latina': 'In Uruguay, citizen-triggered referendums frequently ratify or repeal legislation.',
    global: 'Countries vary between leaving decisions to elected lawmakers or calling direct public votes on key laws.'
  },
  freios: {
    brasil: 'In Brazil, courts, prosecutors, and Congress check executive decrees and can overturn unlawful acts.',
    'estados-unidos': 'In the US, Congress, the Presidency, and the Supreme Court hold independent checks to limit concentrated power.',
    portugal: 'In Portugal, the Constitutional Court reviews and can strike down bills passed by Parliament.',
    'reino-unido': 'In the UK, courts, opposition scrutiny, and a free press constrain ministers despite parliamentary sovereignty.',
    europa: 'Debates in Hungary and Poland show how judicial independence and media freedom define institutional checks.',
    'america-latina': 'Regional debates over extending term limits or reshaping high courts test how tightly leaders should be checked.',
    global: 'The trade-off is between swift, concentrated executive leadership and strict checks from courts, parliaments, and press.'
  }
};

const CTX_POD_PT = {
  vigilancia: {
    brasil: 'No Brasil, debate-se a instalação de câmeras com reconhecimento facial nas ruas e a quebra de sigilo em investigações criminais.',
    'estados-unidos': 'Nos EUA, o Patriot Act e programas da NSA ampliaram o debate entre rastreamento antiterror e proteção à privacidade.',
    portugal: 'Em Portugal, a proteção europeia de dados restringe câmeras inteligentes em espaços públicos e retenção automática de metadados.',
    'reino-unido': 'No Reino Unido, Londres possui uma das maiores redes de câmeras públicas do mundo, combinada com monitoramento antifraude.',
    europa: 'Na União Europeia, o AI Act limita fortemente o reconhecimento facial em tempo real pela polícia nas ruas.',
    'america-latina': 'Cidades como Buenos Aires e São Paulo adotam câmeras inteligentes contra furtos, gerando debates sobre erro algorítmico e privacidade.',
    global: 'O dilema opõe prevenção do crime por monitoramento amplo contra o direito à privacidade na vida digital e nas ruas.'
  },
  penal: {
    brasil: 'No Brasil, discute-se o endurecimento da execução penal, progressão de regime e revisão da posse de drogas ou armas.',
    'estados-unidos': 'Nos EUA, leis de pena mínima obrigatória e encarceramento em massa enfrentam propostas de reforma e despenalização.',
    portugal: 'Em Portugal, a descriminalização do porte pessoal de drogas em 2001 substituiu prisão por encaminhamento de saúde.',
    'reino-unido': 'No Reino Unido, debate-se o aumento de penas de prisão contra o investimento em reabilitação e penas alternativas.',
    europa: 'Países nórdicos focam em prisões voltadas à reinserção, reduzindo a reincidência com menor tempo de detenção.',
    'america-latina': 'Em El Salvador, o estado de exceção com prisões em massa derrubou homicídios sob fortes críticas quanto a garantias individuais.',
    global: 'Sociedades escolhem entre punições mais severas para dissuadir crimes ou garantias processuais e penas menores voltadas à reabilitação.'
  },
  liberdades: {
    brasil: 'No Brasil, julgam-se limites à liberdade de expressão em redes sociais, direito de manifestação e mandados de busca.',
    'estados-unidos': 'Nos EUA, a Primeira e a Quarta Emendas protegem discurso impopular e proíbem buscas policiais sem mandado específico.',
    portugal: 'Em Portugal, a Constituição proíbe censura prévia e exige ordem judicial para escutas ou entrada em domicílio.',
    'reino-unido': 'No Reino Unido, leis contra discurso ofensivo e protestos disruptivos geram atritos sobre os limites da liberdade civil.',
    europa: 'Na Alemanha, leis exigem remoção rápida de discurso de ódio online, mantendo forte proteção à privacidade residencial.',
    'america-latina': 'Protestos públicos em vários países levam o debate sobre uso proporcional da força policial versus liberdade de reunião.',
    global: 'Define-se onde termina o poder do Estado de restringir manifestações, falas e suspeitos para preservar a ordem pública.'
  }
};

const CTX_POD_EN = {
  vigilancia: {
    brasil: 'In Brazil, cities debate deploying facial-recognition street cameras and expanding digital data access in crime probes.',
    'estados-unidos': 'In the US, NSA metadata collection and city surveillance tools pit security agencies against privacy advocates.',
    portugal: 'In Portugal, EU data rules strictly limit automated facial recognition and bulk metadata retention by police.',
    'reino-unido': 'In the UK, dense public CCTV networks in cities like London raise ongoing debates over safety versus privacy.',
    europa: 'The European Union AI Act tightly restricts live biometric facial scanning in public spaces.',
    'america-latina': 'Major cities across South America deploy smart cameras against street crime while courts weigh privacy safeguards.',
    global: 'The core choice is between wide state monitoring to stop crime and strict protection of citizen privacy.'
  },
  penal: {
    brasil: 'In Brazil, lawmakers debate harsher sentences and tighter parole rules against rehabilitation-focused reforms.',
    'estados-unidos': 'In the US, mandatory minimum sentences and high incarceration rates clash with decriminalization and bail reform.',
    portugal: 'In Portugal, personal drug possession was decriminalized in 2001, treating it via health panels rather than jail.',
    'reino-unido': 'In the UK, debates balance longer custodial sentences against community service and prison diversion.',
    europa: 'Nordic countries emphasize shorter sentences and open rehabilitation prisons to lower repeat offending.',
    'america-latina': 'Aggressive mass-arrest crackdowns in countries like El Salvador cut violence sharply while raising due-process concerns.',
    global: 'Societies decide between strict punitive deterrence and strong procedural rights with rehabilitative justice.'
  },
  liberdades: {
    brasil: 'In Brazil, courts debate boundaries on online speech regulation, protest policing, and search warrants.',
    'estados-unidos': 'In the US, First and Fourth Amendments strongly shield provocative speech and bar warrantless searches.',
    portugal: 'In Portugal, the Constitution forbids prior censorship and requires judicial approval for wiretaps or home searches.',
    'reino-unido': 'In the UK, new public-order rules on protests and online speech laws divide security and civil-liberty groups.',
    europa: 'In Germany, strict online hate-speech takedown rules coexist with tight safeguards against police searches.',
    'america-latina': 'Public demonstrations frequently spark debate over riot-policing powers versus the right to protest freely.',
    global: 'This tests how far authorities may restrict speech, assembly, or suspects in the name of public safety.'
  }
};

export const GROUP_1 = buildItems([
  // ── ESTRUTURA (20: odd=LEFT/Federal, even=RIGHT/Unitário) ──
  {
    id: 'estrutura_01', axisId: 'estrutura', agreePole: 'LEFT', ctxPt: CTX_EST_PT.autonomia, ctxEn: CTX_EST_EN.autonomia,
    pt: {
      q: 'Regiões e cidades devem ter poder para aprovar leis próprias sobre problemas locais sem depender da autorização do governo nacional.',
      plain: 'Pergunta se governos locais e regionais devem decidir suas próprias regras cotidianas, em vez de pedir permissão à capital do país.',
      analogy: 'É como decidir se cada apartamento pode escolher a própria cor das paredes internas ou se o síndico precisa aprovar tudo.',
      agree: 'Mais poder perto dos moradores facilita soluções adaptadas à realidade de cada região.',
      disagree: 'Leis locais demais criam regras conflitantes e desigualdade de direitos dentro do mesmo país.',
      agreeEx: 'Federações como Suíça e Estados Unidos, onde regiões têm ampla autonomia legislativa.',
      disagreeEx: 'Estados unitários como França e Japão, onde as normas principais vêm do Parlamento nacional.',
      note: 'Mesmo federalistas costumam manter regras mínimas comuns no nível nacional.'
    },
    en: {
      q: 'Regions and cities should have the authority to pass their own local laws without waiting for approval from the national government.',
      plain: 'Asks whether regional and local governments should solve local issues on their own rather than seeking permission from the capital.',
      analogy: 'Like letting each neighborhood decide its own park rules rather than having every rule written at city hall.',
      agree: 'Decisions made closer to residents adapt better to diverse local realities.',
      disagree: 'Too many local rules create legal confusion and unequal rights across the country.',
      agreeEx: 'Swiss cantons and US states writing extensive regional laws independently.',
      disagreeEx: 'Unitary states such as France or Japan setting primary rules centrally.',
      note: 'Most federalists still preserve a shared national floor for basic rights.'
    }
  },
  {
    id: 'estrutura_02', axisId: 'estrutura', agreePole: 'RIGHT', ctxPt: CTX_EST_PT.autonomia, ctxEn: CTX_EST_EN.autonomia,
    pt: {
      q: 'As leis civis e criminais mais importantes devem ser exatamente as mesmas em todo o país, mesmo que uma região prefira regras diferentes.',
      plain: 'Pergunta se todos os cidadãos devem viver sob o mesmo conjunto de leis nacionais, sem variações entre estados ou províncias.',
      analogy: 'É como ter um único código de trânsito no país inteiro para que ninguém seja surpreendido ao cruzar a divisa.',
      agree: 'Garante igualdade jurídica, segurança e previsibilidade para quem viaja ou faz negócios em qualquer parte do país.',
      disagree: 'Impõe um modelo único a regiões com culturas, climas e necessidades muito diferentes.',
      agreeEx: 'Unificação legal em países unitários como Portugal, França e Uruguai.',
      disagreeEx: 'Códigos criminais e civis separados entre estados nos Estados Unidos e na Austrália.',
      note: 'Não impede autonomia administrativa de prefeituras em obras e serviços locais.'
    },
    en: {
      q: 'Core civil and criminal laws should be identical across the entire country, even if a region prefers different rules.',
      plain: 'Asks whether every region should follow one unified national legal code rather than having different rules per state or province.',
      analogy: 'Like using one national traffic code everywhere so rules never change when you cross a regional border.',
      agree: 'Ensures equal legal treatment and predictability regardless of where a citizen lives.',
      disagree: 'Forces one-size-fits-all statutes onto regions with distinct cultures and conditions.',
      agreeEx: 'Unified national legal codes in unitary nations such as France, Portugal, and Japan.',
      disagreeEx: 'Separate state-level criminal and civil codes in the United States and Canada.',
      note: 'Unified law still allows towns to manage local streets and practical services.'
    }
  },
  {
    id: 'estrutura_03', axisId: 'estrutura', agreePole: 'LEFT', ctxPt: CTX_EST_PT.fiscal, ctxEn: CTX_EST_EN.fiscal,
    pt: {
      q: 'A maior parte dos impostos pagos pela população deveria ficar na cidade ou região onde foi arrecadada, em vez de ir primeiro para a capital nacional.',
      plain: 'Pergunta se o dinheiro público deve ficar direto com os governos locais para financiar serviços perto de quem pagou o imposto.',
      analogy: 'É como cada unidade de um condomínio pagar diretamente a manutenção do próprio bloco, em vez de mandar tudo ao caixa geral.',
      agree: 'Diminui desperdícios burocráticos em Brasília ou capitais e aumenta a cobrança direta dos moradores sobre os prefeitos.',
      disagree: 'Regiões mais ricas ficariam muito fortes e áreas mais pobres perderiam verbas essenciais para se desenvolver.',
      agreeEx: 'Cantões suíços que arrecadam e gastam diretamente a maior parcela do imposto de renda.',
      disagreeEx: 'Sistemas fiscais centralizados como o do Reino Unido, que redistribuem receitas pelo Tesouro nacional.',
      note: 'Pode-se defender autonomia fiscal local mantendo um fundo nacional pequeno para regiões pobres.'
    },
    en: {
      q: 'Most tax revenue should stay in the city or region where it is collected rather than going first to the national capital.',
      plain: 'Asks whether local and regional governments should keep most taxes directly instead of relying on transfers from the center.',
      analogy: 'Like letting each local branch keep most of its earnings to maintain its building rather than sending it all to headquarters.',
      agree: 'Keeps spending accountable to local taxpayers and cuts bureaucratic delays at the center.',
      disagree: 'Wealthier regions pull ahead while poorer regions lose equalizing funds.',
      agreeEx: 'Swiss cantons retaining most income tax directly at regional and municipal levels.',
      disagreeEx: 'The UK Treasury collecting nearly all tax centrally before distributing grants.',
      note: 'Fiscal decentralists often still support a smaller solidarity fund for poorer areas.'
    }
  },
  {
    id: 'estrutura_04', axisId: 'estrutura', agreePole: 'RIGHT', ctxPt: CTX_EST_PT.servicos, ctxEn: CTX_EST_EN.servicos,
    pt: {
      q: 'Todas as escolas públicas do país devem seguir um currículo único definido pelo governo central.',
      plain: 'Pergunta se o conteúdo ensinado nas escolas públicas deve ser padronizado nacionalmente pelo ministério central ou variado por região.',
      analogy: 'É como usar a mesma apostila em todas as filiais de uma rede de ensino, em vez de deixar cada unidade montar seu programa.',
      agree: 'Assegura que qualquer estudante receba o mesmo nível de formação, independentemente de onde morar.',
      disagree: 'Ignora a realidade cultural e produtiva local e concentra poder excessivo sobre a educação em um governo central.',
      agreeEx: 'Currículo nacional unificado da França, Portugal e Singapura.',
      disagreeEx: 'Currículos educacionais independentes dos Länder na Alemanha ou dos distritos nos EUA.',
      note: 'Currículo nacional pode reservar uma pequena parte para história e temas regionais.'
    },
    en: {
      q: 'All public schools across the country should follow a single curriculum set by the central government.',
      plain: 'Asks whether public school subjects should be standardized nationwide by the central ministry rather than decided regionally.',
      analogy: 'Like using one shared textbook syllabus across every campus instead of letting each region set its own.',
      agree: 'Guarantees a consistent educational baseline regardless of a child’s postal code.',
      disagree: 'Overlooks local cultural needs and hands sweeping control over education to central officials.',
      agreeEx: 'Centralized national school curricula in France, Portugal, and South Korea.',
      disagreeEx: 'Autonomous regional schooling in German Länder, Swiss cantons, and US school districts.',
      note: 'Even national curricula often reserve a small share for regional history.'
    }
  },
  {
    id: 'estrutura_05', axisId: 'estrutura', agreePole: 'LEFT', ctxPt: CTX_EST_PT.autonomia, ctxEn: CTX_EST_EN.autonomia,
    pt: {
      q: 'Estados ou províncias devem ter o direito de elaborar sua própria constituição regional, desde que respeitem os direitos humanos básicos.',
      plain: 'Pergunta se regiões podem ter sua própria carta de regras políticas e administrativas acima de leis comuns.',
      analogy: 'É como cada clube associado ter seu próprio estatuto interno, seguindo apenas os princípios básicos da liga.',
      agree: 'Consolida um federalismo forte no qual regiões não são meros escritórios do governo central.',
      disagree: 'Constituições regionais geram disputas judiciais sobre qual regra vale e enfraquecem a unidade nacional.',
      agreeEx: 'Estados dos EUA e Länder alemães, que mantêm constituições estaduais próprias há décadas.',
      disagreeEx: 'Países unitários onde apenas a Constituição nacional existe.',
      note: 'Mesmo em federações constitucionais, normas nacionais de direitos civis prevalecem sobre abusos locais.'
    },
    en: {
      q: 'States or provinces should have the right to adopt their own regional constitution, provided they respect basic human rights.',
      plain: 'Asks whether subnational regions should hold constitutional self-rule rather than operating purely under central statutes.',
      analogy: 'Like member leagues keeping their own rulebooks as long as they respect basic tournament safety rules.',
      agree: 'Protects genuine regional self-governance so subnational authorities are not mere central branches.',
      disagree: 'Multiple constitutions spark legal conflicts and weaken national cohesion.',
      agreeEx: 'US states, German Länder, and Swiss cantons maintaining binding regional constitutions.',
      disagreeEx: 'Unitary democracies governed strictly under a single national charter.',
      note: 'National civil rights protections still override abusive regional provisions.'
    }
  },
  {
    id: 'estrutura_06', axisId: 'estrutura', agreePole: 'RIGHT', ctxPt: CTX_EST_PT.justica_policia, ctxEn: CTX_EST_EN.justica_policia,
    pt: {
      q: 'Uma única polícia nacional unificada funciona melhor do que várias polícias estaduais ou municipais separadas.',
      plain: 'Pergunta se a segurança pública deve ter um comando e padrão únicos no país todo ou ser dividida por estados e cidades.',
      analogy: 'É como ter uma única equipe técnica integrada atendendo todas as lojas, em vez de equipes locais que não conversam entre si.',
      agree: 'Evita conflitos entre corporações locais, padroniza o treinamento e combate melhor o crime organizado nacional.',
      disagree: 'Uma polícia única centralizada fica distante das comunidades locais e concentra força coercitiva em um único governante.',
      agreeEx: 'Modelos policiais nacionais integrados como o da Finlândia, Nova Zelândia e Portugal.',
      disagreeEx: 'Policiamento descentralizado nos EUA (condados e estados) ou Alemanha (polícias estaduais).',
      note: 'Cooperação de inteligência pode existir sem fundir todas as polícias em comando único.'
    },
    en: {
      q: 'A single unified national police force works better than separate regional or municipal police forces.',
      plain: 'Asks whether everyday policing should run under one nationwide chain of command instead of local forces.',
      analogy: 'Like having one central security team across an entire company instead of independent guards at each branch.',
      agree: 'Prevents turf wars between jurisdictions and ensures equal training and coordination against organized crime.',
      disagree: 'Centralized policing detaches officers from neighborhoods and places coercive power in single national hands.',
      agreeEx: 'Integrated national police structures in Finland, New Zealand, and Portugal.',
      disagreeEx: 'Decentralized policing across US counties/states or German Länder.',
      note: 'Intelligence sharing can work across local forces without merging command.'
    }
  },
  {
    id: 'estrutura_07', axisId: 'estrutura', agreePole: 'LEFT', ctxPt: CTX_EST_PT.servicos, ctxEn: CTX_EST_EN.servicos,
    pt: {
      q: 'Os governos locais devem decidir como usar o orçamento de saúde e infraestrutura sem depender de regras rígidas impostas pela capital.',
      plain: 'Pergunta se cidades e regiões devem ter liberdade para escolher onde gastar verbas de saúde e obras em vez de seguir carimbos do governo central.',
      analogy: 'É como dar a uma família o valor mensal livre para pagar o que precisa, em vez de vales separados só para certos itens.',
      agree: 'Quem vive na cidade sabe se é mais urgente reformar um posto de saúde ou pavimentar uma estrada.',
      disagree: 'Sem regras centrais firmes, verbas essenciais podem ser desviadas para obras eleitoreiras ou mal geridas.',
      agreeEx: 'Transferências em bloco (block grants) com flexibilidade local na Suécia e no Canadá.',
      disagreeEx: 'Verbas carimbadas com metas rígidas definidas por ministérios nacionais.',
      note: 'Autonomia de gastos costuma vir acompanhada de auditoria pública transparente.'
    },
    en: {
      q: 'Local governments should decide how to allocate health and infrastructure budgets without rigid rules set by the national capital.',
      plain: 'Asks whether towns and regions should allocate public funds based on local priorities rather than central earmarks.',
      analogy: 'Like giving a household flexible budget cash rather than tightly restricted vouchers for pre-chosen items.',
      agree: 'Local officials know better whether a town urgently needs clinic upgrades or bridge repairs.',
      disagree: 'Without central rules, local politicians may divert funds toward short-term pet projects.',
      agreeEx: 'Flexible municipal block-grant autonomy in Canada and Nordic countries.',
      disagreeEx: 'Earmarked central grants conditioned on strict national ministry directives.',
      note: 'Spending autonomy is usually paired with transparent public audits.'
    }
  },
  {
    id: 'estrutura_08', axisId: 'estrutura', agreePole: 'RIGHT', ctxPt: CTX_EST_PT.autonomia, ctxEn: CTX_EST_EN.autonomia,
    pt: {
      q: 'O Parlamento nacional deve ter poder para derrubar leis regionais sempre que elas contradizerem a estratégia geral do país.',
      plain: 'Pergunta se o governo nacional deve poder anular facilmente normas criadas por estados ou províncias.',
      analogy: 'É como o regimento do prédio poder cancelar qualquer regra criada pelo andar caso atrapalhe o conjunto.',
      agree: 'Impede que regiões bloqueiem projetos nacionais essenciais ou criem barreiras internas ao país.',
      disagree: 'Esvazia o voto dos moradores locais, pois qualquer decisão regional pode ser apagada pela capital.',
      agreeEx: 'Cláusulas unitárias em que a legislação parlamentar nacional prevalece sobre estatutos locais.',
      disagreeEx: 'Divisão constitucional estrita em federações como Canadá e Suíça, onde o centro não invade competências regionais.',
      note: 'Diferencia-se do controle judicial de constitucionalidade sobre violações de direitos.'
    },
    en: {
      q: 'The national parliament should have the power to override regional laws whenever they conflict with national policy.',
      plain: 'Asks whether central lawmakers should be able to cancel subnational laws whenever national priorities clash.',
      analogy: 'Like company headquarters having an automatic veto over any regional office policy.',
      agree: 'Stops regions from blocking national infrastructure or creating internal fragmentation.',
      disagree: 'Renders local elections meaningless if central politicians can erase regional decisions at will.',
      agreeEx: 'Unitary parliamentary systems where national statutes override subnational ordinances.',
      disagreeEx: 'Strict constitutional division of powers in Canada and Switzerland.',
      note: 'Distinct from judicial review over basic constitutional rights.'
    }
  },
  {
    id: 'estrutura_09', axisId: 'estrutura', agreePole: 'LEFT', ctxPt: CTX_EST_PT.servicos, ctxEn: CTX_EST_EN.servicos,
    pt: {
      q: 'Cidades e regiões devem ter autonomia para definir regras de zoneamento urbano e licenciamento ambiental local, mesmo divergindo das metas nacionais.',
      plain: 'Pergunta se decisões sobre o uso do solo, construções e licenças ambientais locais cabem à região ou à capital nacional.',
      analogy: 'É como decidir se o bairro define a altura máxima dos prédios ou se o governo nacional fixa isso para todas as cidades.',
      agree: 'Geografia, trânsito e economia de cada território são únicos e precisam de decisões próximas do local.',
      disagree: 'Flexibilizações locais competitivas podem destruir ecossistemas compartilhados que cruzam fronteiras regionais.',
      agreeEx: 'Cantões suíços e municípios americanos definindo planos diretores e zoneamento próprios.',
      disagreeEx: 'Normas ambientais e urbanísticas nacionais rígidas sobre todas as áreas do país.',
      note: 'Rios e florestas entre regiões costumam exigir coordenação conjunta mesmo em sistemas descentralizados.'
    },
    en: {
      q: 'Cities and regions should be free to set local urban zoning and land-use permits even when they diverge from national rules.',
      plain: 'Asks whether land-use, building, and local environmental permitting should be governed locally rather than centrally.',
      analogy: 'Like letting each town decide its own building heights and street layout instead of a central national zoning board.',
      agree: 'Local geography, housing pressure, and terrain vary dramatically and require nearby decision-makers.',
      disagree: 'Regions competing for investment may weaken environmental safeguards affecting neighboring areas.',
      agreeEx: 'Municipal zoning authority in the US and cantonal planning in Switzerland.',
      disagreeEx: 'Centralized national planning and environmental licensing frameworks.',
      note: 'Cross-border rivers and air quality often still require joint regional coordination.'
    }
  },
  {
    id: 'estrutura_10', axisId: 'estrutura', agreePole: 'RIGHT', ctxPt: CTX_EST_PT.fiscal, ctxEn: CTX_EST_EN.fiscal,
    pt: {
      q: 'O governo central deve controlar o orçamento nacional inteiro para transferir verbas às regiões conforme a necessidade de cada uma.',
      plain: 'Pergunta se cabe à capital nacional concentrar os recursos e decidir quanto dinheiro vai para cada região.',
      analogy: 'É como uma empresa centralizar todo o faturamento na matriz e distribuir os orçamentos das filiais conforme a demanda.',
      agree: 'Permite corrigir desigualdades históricas entre regiões ricas e pobres e responder rápido a crises regionais.',
      disagree: 'Favorece troca de favores políticos entre governantes centrais e locais e reduz a eficiência de cada região.',
      agreeEx: 'Orçamentos unitários fortemente redistributivos como os de países europeus unitários.',
      disagreeEx: 'Federalismo fiscal competitivo em que regiões financiam a maior parte do próprio orçamento.',
      note: 'Regras objetivas e transparentes de repasse reduzem, mas não eliminam, o peso do centro.'
    },
    en: {
      q: 'The central government should pool nearly all public revenue and distribute budgets to regions based on need.',
      plain: 'Asks whether the national treasury should collect public funds centrally and allocate grants across regions.',
      analogy: 'Like headquarters pooling all revenues and allocating annual budgets to every regional office.',
      agree: 'Helps bridge regional wealth gaps and speeds aid to areas hit by downturns or disasters.',
      disagree: 'Breeds political favoritism in grant distribution and dulls regional fiscal discipline.',
      agreeEx: 'Centralized unitary treasury distribution in countries like the UK and Portugal.',
      disagreeEx: 'Competitive fiscal federalism where regions raise and keep their own tax bases.',
      note: 'Formula-based transfers reduce political favoritism while still keeping control centralized.'
    }
  },
  {
    id: 'estrutura_11', axisId: 'estrutura', agreePole: 'LEFT', ctxPt: CTX_EST_PT.autonomia, ctxEn: CTX_EST_EN.autonomia,
    pt: {
      q: 'A identidade cultural e o governo próprio da minha região devem ter tanto peso político quanto o sentimento de pertencer ao país inteiro.',
      plain: 'Pergunta o quanto você valoriza a autonomia política da sua região ou província frente ao centralismo do Estado nacional.',
      analogy: 'É como valorizar as tradições e decisões da sua cidade natal tanto quanto as da seleção ou bandeira nacional.',
      agree: 'Reconhece que países amplos são feitos de comunidades regionais distintas que merecem autogoverno.',
      disagree: 'Ênfase excessiva em identidades regionais pode fragmentar a solidariedade cívica do país.',
      agreeEx: 'Regionalismo cívico forte em comunidades da Espanha, Canadá e Alemanha.',
      disagreeEx: 'Tradição cívica republicana unitária como a da França, focada em cidadania nacional única.',
      note: 'Valorizar a autonomia regional não implica necessariamente desejar separação territorial.'
    },
    en: {
      q: 'Regional self-governance and local identity should carry just as much political weight as national unity.',
      plain: 'Asks how strongly regional political autonomy should matter alongside single national governance.',
      analogy: 'Like giving your hometown council real authority equal in respect to the national government.',
      agree: 'Respects that large nations contain distinct regional communities well suited to govern themselves.',
      disagree: 'Overemphasizing regional divisions can erode nationwide solidarity and shared civic trust.',
      agreeEx: 'Strong regional self-identity and devolved governance in Spain, Canada, and Germany.',
      disagreeEx: 'Republican unitary tradition in France emphasizing one undivided national citizenship.',
      note: 'Strong regional autonomy does not automatically imply favoring secession.'
    }
  },
  {
    id: 'estrutura_12', axisId: 'estrutura', agreePole: 'RIGHT', ctxPt: CTX_EST_PT.servicos, ctxEn: CTX_EST_EN.servicos,
    pt: {
      q: 'Os hospitais públicos e as redes de saúde devem seguir gestão e padrões unificados diretamente pelo Ministério da Saúde nacional.',
      plain: 'Pergunta se o sistema público de saúde deve ser administrado de forma unificada pelo centro ou descentralizado por estados e cidades.',
      analogy: 'É como uma grande rede hospitalar operar sob uma única diretoria nacional, em vez de administrações independentes por cidade.',
      agree: 'Evita desigualdade de atendimento entre cidades vizinhas, ganha escala na compra de remédios e agiliza respostas a epidemias.',
      disagree: 'Administrações distantes desconhecem as filas e doenças típicas de cada região, criando lentidão burocrática.',
      agreeEx: 'Serviço Nacional de Saúde português (SNS) ou gestão nacional centralizada de redes hospitalares.',
      disagreeEx: 'Redes de saúde geridas por províncias no Canadá ou comunidades autônomas na Espanha.',
      note: 'Pode-se manter compra centralizada de vacinas enquanto hospitais são geridos localmente.'
    },
    en: {
      q: 'Public hospitals and healthcare networks should be managed under unified rules directly by the national health ministry.',
      plain: 'Asks whether public healthcare is best run centrally from the capital or administered independently by regions.',
      analogy: 'Like running every clinic under one national hospital board instead of separate regional boards.',
      agree: 'Ensures equal care across borders, lowers medicine costs through bulk buying, and speeds pandemic response.',
      disagree: 'Distant national bureaucrats miss local bottlenecks and slow down hospital management.',
      agreeEx: 'Portugal’s centrally coordinated SNS or unified national hospital systems.',
      disagreeEx: 'Provincial healthcare systems in Canada or regional health services in Spain.',
      note: 'Central vaccine purchasing can coexist with regional hospital administration.'
    }
  },
  {
    id: 'estrutura_13', axisId: 'estrutura', agreePole: 'LEFT', ctxPt: CTX_EST_PT.autonomia, ctxEn: CTX_EST_EN.autonomia,
    pt: {
      q: 'Se uma região ou província decidir por ampla maioria em plebiscito tornar-se independente, esse direito deve ser respeitado pelo país.',
      plain: 'Pergunta se populações regionais têm direito legítimo à autodeterminação para formar um país separado por voto pacífico.',
      analogy: 'É como aceitar que um sócio possa sair amigavelmente de uma sociedade se a maioria do seu grupo aprovar.',
      agree: 'Nenhuma população deve ser mantida unida à força contra sua vontade democraticamente expressa.',
      disagree: 'Permitir secessão unilateral ameaça a integridade territorial, a segurança nacional e direitos das minorias locais.',
      agreeEx: 'Referendos pactuados de independência como os realizados no Quebec (1995) e na Escócia (2014).',
      disagreeEx: 'Cláusulas pétreas de indissolubilidade territorial na maioria das constituições nacionais.',
      note: 'Trata-se do limite máximo do princípio de autodeterminação territorial pacífica.'
    },
    en: {
      q: 'If a clear majority in a region votes peacefully in a referendum to become independent, the country should respect that choice.',
      plain: 'Asks whether regions hold a peaceful right of self-determination to separate if a clear local majority votes for it.',
      analogy: 'Like allowing a partner to leave a long-term alliance peacefully when a clear majority agrees.',
      agree: 'Political union should rest on consent rather than permanent territorial compulsion.',
      disagree: 'Permitting unilateral secession destabilizes borders, harms minority protections, and fragments nations.',
      agreeEx: 'Negotiated independence referendums held in Quebec (1995) and Scotland (2014).',
      disagreeEx: 'Unbreakable territorial-integrity clauses in most national constitutions worldwide.',
      note: 'Represents the upper end of territorial self-determination principles.'
    }
  },
  {
    id: 'estrutura_14', axisId: 'estrutura', agreePole: 'RIGHT', ctxPt: CTX_EST_PT.autonomia, ctxEn: CTX_EST_EN.autonomia,
    pt: {
      q: 'Ter um único governo nacional forte é mais eficiente do que dividir poderes entre muitas esferas estaduais e locais.',
      plain: 'Pergunta se concentrar decisões em um nível nacional único traz mais agilidade e responsabilidade do que múltiplos governos.',
      analogy: 'É como um projeto ter um único gerente responsável pelo resultado final em vez de três comitês compartilhando a culpa.',
      agree: 'Quando algo dá errado, o cidadão sabe exatamente a quem cobrar, sem empurra-empurra entre governador, prefeito e presidente.',
      disagree: 'A concentração excessiva facilita o autoritarismo e impede que boas políticas locais sirvam de laboratório para o país.',
      agreeEx: 'Estados unitários compactos como Dinamarca, Irlanda e Japão.',
      disagreeEx: 'Federações em múltiplos níveis como Suíça, Estados Unidos e Alemanha.',
      note: 'Eficiência centralizada costuma ser mais defendida em países territorialmente menores ou homogêneos.'
    },
    en: {
      q: 'Having one strong national government is more efficient than splitting authority across multiple regional and local layers.',
      plain: 'Asks whether a single central authority governs more clearly and effectively than overlapping tiers of government.',
      analogy: 'Like having one clear project director rather than three committees passing blame back and forth.',
      agree: 'Voters know clearly who is accountable, avoiding blame-shifting between mayors, governors, and presidents.',
      disagree: 'Heavy centralization breeds rigidity, weakens local checks, and stifles policy experimentation.',
      agreeEx: 'Compact unitary democracies like Denmark, Ireland, and Japan.',
      disagreeEx: 'Multi-tier federal democracies like Switzerland, Germany, and the US.',
      note: 'Centralized clarity tends to be easier to run in geographically compact countries.'
    }
  },
  {
    id: 'estrutura_15', axisId: 'estrutura', agreePole: 'LEFT', ctxPt: CTX_EST_PT.autonomia, ctxEn: CTX_EST_EN.autonomia,
    pt: {
      q: 'Regiões menores ou menos populosas devem ter representação garantida em uma segunda câmara legislativa para equilibrar o poder das regiões maiores.',
      plain: 'Pergunta se o Parlamento deve ter uma casa (como o Senado) protegendo regiões menores contra o domínio das mais populosas.',
      analogy: 'É como dar a cada departamento de uma empresa um voto igual na diretoria, além da votação proporcional pelo número de funcionários.',
      agree: 'Impede que poucas metrópoles ou regiões populosas aprovem tudo ignorando o resto do território.',
      disagree: 'Faz com que o voto de um morador de região pequena valha muito mais que o de alguém em uma cidade grande.',
      agreeEx: 'Câmaras altas com peso igual por região nos Estados Unidos, Austrália e Brasil.',
      disagreeEx: 'Parlamentos unicamerais puramente proporcionais à população como em Portugal e na Suécia.',
      note: 'Reflete o conflito clássico entre igualdade territorial e igualdade numérica do voto.'
    },
    en: {
      q: 'Smaller or less populated regions should hold guaranteed seats in an upper chamber to balance the power of larger regions.',
      plain: 'Asks whether Parliament should include a territorial upper chamber protecting smaller regions from big-city majorities.',
      analogy: 'Like giving every branch one seat on a board alongside voting proportional to headcount.',
      agree: 'Prevents a handful of densely populated regions from dominating national lawmaking at others’ expense.',
      disagree: 'Gives voters in small regions disproportionately greater weight than citizens in large cities.',
      agreeEx: 'Equal-state representation in upper chambers like the US and Australian Senates.',
      disagreeEx: 'Population-proportional unicameral legislatures in Sweden and Portugal.',
      note: 'Reflects the classic tension between territorial balance and strict one-person-one-vote.'
    }
  },
  {
    id: 'estrutura_16', axisId: 'estrutura', agreePole: 'RIGHT', ctxPt: CTX_EST_PT.justica_policia, ctxEn: CTX_EST_EN.justica_policia,
    pt: {
      q: 'Impostos sobre consumo, empresas e renda devem ter alíquotas uniformes em todo o país, sem competição tributária entre regiões.',
      plain: 'Pergunta se as taxas de impostos devem ser idênticas no território nacional ou se estados/regiões podem baixar impostos para atrair empresas.',
      analogy: 'É como impedir que cada loja da mesma rede faça promoções diferentes que canibalizem as outras filiais.',
      agree: 'Acaba com a guerra fiscal em que regiões oferecem isenções excessivas e ficam sem dinheiro para serviços básicos.',
      disagree: 'A competição tributária estimula regiões periféricas a atrair empregos e força governos a gastar menos.',
      agreeEx: 'Sistemas tributários nacionais harmonizados com alíquota única de IVA e renda.',
      disagreeEx: 'Competição fiscal ativa entre estados americanos e entre cantões suíços.',
      note: 'Mesmo críticos da guerra fiscal costumam permitir pequenos incentivos para regiões muito pobres.'
    },
    en: {
      q: 'Taxes on consumption, businesses, and income should use uniform nationwide rates without tax competition between regions.',
      plain: 'Asks whether tax rates should be equal across the country rather than allowing regions to cut taxes to attract firms.',
      analogy: 'Like banning branch offices from undercutting one another’s prices just to steal each other’s clients.',
      agree: 'Prevents a fiscal race to the bottom where regions give away revenue needed for schools and hospitals.',
      disagree: 'Regional tax competition lets peripheral areas attract jobs and pressures local governments to stay lean.',
      agreeEx: 'Nationwide uniform VAT and income tax schedules in unitary economies.',
      disagreeEx: 'Active tax competition across US states and Swiss cantons.',
      note: 'Advocates of uniform taxes often still allow targeted central credits for lagging zones.'
    }
  },
  {
    id: 'estrutura_17', axisId: 'estrutura', agreePole: 'LEFT', ctxPt: CTX_EST_PT.autonomia, ctxEn: CTX_EST_EN.autonomia,
    pt: {
      q: 'Acordos ou leis regionais que tratem apenas de assuntos internos devem ter mais força na região do que diretrizes genéricas vindas da capital.',
      plain: 'Pergunta se decisões específicas tomadas localmente devem prevalecer sobre orientações gerais do governo central (princípio da subsidiariedade).',
      analogy: 'É como a equipe que atende o cliente decidir a solução rápida, acionando a matriz apenas quando não consegue resolver.',
      agree: 'Respeita o princípio da subsidiariedade: problemas locais são melhor resolvidos por quem está perto deles.',
      disagree: 'Abre brecha para governantes locais ignorarem normas nacionais de interesse coletivo.',
      agreeEx: 'Princípio constitucional de subsidiariedade na Suíça e no direito alemão.',
      disagreeEx: 'Doutrina centralista em que normas ministeriais nacionais prevalecem automaticamente.',
      note: 'Subsidiariedade preserva ao centro tarefas que realmente exigem escala nacional, como defesa e moeda.'
    },
    en: {
      q: 'Local agreements and regional laws on internal matters should carry more weight locally than broad guidelines from the capital.',
      plain: 'Asks whether local governance should follow subsidiarity: handle issues at the lowest practical level first.',
      analogy: 'Like letting front-line teams solve customer problems directly unless headquarters must step in.',
      agree: 'Applies subsidiarity so decisions stay close to the citizens who live with the consequences.',
      disagree: 'Lets local leaders ignore nationwide coordination and standards.',
      agreeEx: 'Subsidiarity clauses embedded in Swiss and German constitutional governance.',
      disagreeEx: 'Top-down unitary doctrines where central ministry orders automatically supersede local ordinances.',
      note: 'Subsidiarity still leaves defense, currency, and national treaties at the center.'
    }
  },
  {
    id: 'estrutura_18', axisId: 'estrutura', agreePole: 'RIGHT', ctxPt: CTX_EST_PT.autonomia, ctxEn: CTX_EST_EN.autonomia,
    pt: {
      q: 'O governo nacional deve poder nomear interventores ou substituir chefes regionais caso uma região entre em colapso financeiro ou descumpra leis nacionais.',
      plain: 'Pergunta se a capital pode assumir temporariamente a gestão de uma província ou estado em crise grave.',
      analogy: 'É como a matriz assumir a direção de uma filial falida até colocar as contas e regras em ordem.',
      agree: 'Evita que o calote, o caos de segurança ou abusos locais prejudiquem o restante do país.',
      disagree: 'Dá ao chefe do governo nacional uma arma perigosa para perseguir e remover adversários políticos eleitos nas regiões.',
      agreeEx: 'Mecanismos de intervenção central usados em crises municipais graves ou Estados unitários.',
      disagreeEx: 'Autonomia estrita em que apenas os eleitores regionais ou a justiça local podem afastar governantes locais.',
      note: 'Constituições democráticas exigem aprovação parlamentar e judicial rígida quando permitem intervenção.'
    },
    en: {
      q: 'The national government should be able to temporarily take over regional administration if a region suffers financial collapse or breaks national law.',
      plain: 'Asks whether the central government should hold emergency power to step in and run a failing local administration.',
      analogy: 'Like headquarters stepping in to manage a bankrupt branch until accounts and operations stabilize.',
      agree: 'Stops local fiscal default, crime breakdowns, or unlawful defiance from spilling across the nation.',
      disagree: 'Hands central leaders a dangerous weapon to remove elected regional rivals on pretexts.',
      agreeEx: 'Central administrative intervention mechanisms in Spain (Article 155) and unitary states.',
      disagreeEx: 'Strict federal immunity where only local voters or courts can replace regional officials.',
      note: 'Democracies typically require high parliamentary thresholds before any central intervention.'
    }
  },
  {
    id: 'estrutura_19', axisId: 'estrutura', agreePole: 'LEFT', ctxPt: CTX_EST_PT.autonomia, ctxEn: CTX_EST_EN.autonomia,
    pt: {
      q: 'Cidades e comunidades rurais devem poder escolher sistemas próprios de governo local e referendos municipais sem pedir autorização a autoridades superiores.',
      plain: 'Pergunta se municípios devem ter autonomia para desenhar seus próprios mecanismos de participação e gestão cidadã.',
      analogy: 'É como cada bairro poder montar seu conselho ou assembleia da maneira que funcionar melhor para os moradores.',
      agree: 'Cidades pequenas e metrópoles têm realidades diferentes e precisam experimentar modelos próprios de gestão.',
      disagree: 'A ausência de um modelo institucional padronizado abre espaço para regras eleitorais confusas e caciquismo local.',
      agreeEx: 'Assembleias municipais autônomas da Nova Inglaterra (EUA) e comunas suíças.',
      disagreeEx: 'Leis orgânicas municipais uniformes impostas nacionalmente a todas as prefeituras.',
      note: 'Autonomia organizacional local costuma manter regras básicas comuns de transparência eleitoral.'
    },
    en: {
      q: 'Cities and rural communities should be free to design their own local governance charters and referendums without higher approval.',
      plain: 'Asks whether municipalities should craft their own local democratic charters rather than using one central template.',
      analogy: 'Like letting each community design its own neighborhood council format rather than following one standard booklet.',
      agree: 'Tiny rural towns and megacities face different needs and benefit from tailored local institutions.',
      disagree: 'Without a uniform framework, local bosses could manipulate municipal rules to cling to power.',
      agreeEx: 'Autonomous town charters in Switzerland and New England town meetings in the US.',
      disagreeEx: 'Uniform national municipal governance codes applied equally to every town.',
      note: 'Local charter freedom still typically requires basic anti-corruption and voting fairness standards.'
    }
  },
  {
    id: 'estrutura_20', axisId: 'estrutura', agreePole: 'RIGHT', ctxPt: CTX_EST_PT.servicos, ctxEn: CTX_EST_EN.servicos,
    pt: {
      q: 'Grandes obras de transporte, energia e telecomunicações devem ser planejadas de forma centralizada pelo Estado nacional.',
      plain: 'Pergunta se rodovias, ferrovias e redes de energia devem seguir um plano nacional único em vez de decisões isoladas por região.',
      analogy: 'É como construir uma malha ferroviária com a mesma bitola de trilhos em todo o país, em vez de cada região usar uma medida.',
      agree: 'Garante integração territorial contínua, reduz custos e impede que uma região bloqueie conexões vizinhas.',
      disagree: 'Planos centrais frequentemente ignoram necessidades locais urgentes e privilegiam regiões mais próximas do poder.',
      agreeEx: 'Planos nacionais centralizados de energia e ferrovias de alta velocidade na França e Japão.',
      disagreeEx: 'Infraestrutura licitada e priorizada por estados e províncias autônomas.',
      note: 'Defensores da coordenação central podem ainda contratar empresas regionais para executar as obras.'
    },
    en: {
      q: 'Major transport, energy, and telecommunications infrastructure should be planned centrally by the national government.',
      plain: 'Asks whether highways, rail lines, and power grids should follow a unified national plan rather than regional priorities.',
      analogy: 'Like ensuring every region builds rail tracks at the exact same gauge so trains run smoothly nationwide.',
      agree: 'Builds cohesive cross-country networks and stops one region from stalling links needed by its neighbors.',
      disagree: 'Central planners frequently overlook local bottlenecks and favor regions politically close to the capital.',
      agreeEx: 'Centrally planned high-speed rail and national grid systems in France and Japan.',
      disagreeEx: 'State and provincial infrastructure planning in decentralized federations.',
      note: 'Central planning of national corridors can still rely on regional execution.'
    }
  },

  // ── REPRESENTAÇÃO (20: odd=LEFT/Democracia, even=RIGHT/Autocracia) ──
  {
    id: 'representacao_01', axisId: 'representacao', agreePole: 'LEFT', ctxPt: CTX_REP_PT.eleicoes, ctxEn: CTX_REP_EN.eleicoes,
    pt: {
      q: 'Todos os governantes com poder de decisão sobre impostos e leis devem ser escolhidos por eleições competitivas com oposição livre.',
      plain: 'Pergunta se a legitimidade para governar deve vir sempre de eleições multipartidárias livres, sem cargos vitalícios ou fechados.',
      analogy: 'É como os moradores votarem livremente no síndico entre vários candidatos em vez de aceitar um administrador imposto.',
      agree: 'Eleições livres garantem que o governo responda à população e possa ser trocado pacificamente.',
      disagree: 'Eleições populares recompensam promessas fáceis de curto prazo em vez de decisões técnicas difíceis.',
      agreeEx: 'Alternância democrática regular avaliada pelo índice V-Dem de democracia eleitoral.',
      disagreeEx: 'Regimes autoritários tecnocráticos ou de partido único sem competição eleitoral real.',
      note: 'O eixo separa competição democrática aberta de concentração autocrática de poder.'
    },
    en: {
      q: 'Everyone who holds power to set taxes and laws should be chosen through competitive elections with free opposition.',
      plain: 'Asks whether governing power must always come from open multiparty elections rather than unelected or lifelong rule.',
      analogy: 'Like homeowners electing their board from competing candidates instead of accepting an unremovable manager.',
      agree: 'Free elections keep leaders accountable and make peaceful transfers of power possible.',
      disagree: 'Popular elections often reward short-term crowd-pleasing over tough long-term expertise.',
      agreeEx: 'Regular multiparty alternation measured in V-Dem electoral democracy benchmarks.',
      disagreeEx: 'Single-party or authoritarian technocratic regimes without open electoral competition.',
      note: 'Measures the core choice between competitive democracy and autocratic concentration.'
    }
  },
  {
    id: 'representacao_02', axisId: 'representacao', agreePole: 'RIGHT', ctxPt: CTX_REP_PT.freios, ctxEn: CTX_REP_EN.freios,
    pt: {
      q: 'Em crises graves, o chefe do governo deve poder governar por decreto sem precisar da aprovação prévia do Parlamento.',
      plain: 'Pergunta se um líder nacional deveria concentrar decisões em momentos de crise sem esperar votações legislativas.',
      analogy: 'É como o capitão de um navio assumir o controle total em uma tempestade, suspendendo reuniões da tripulação.',
      agree: 'Decisões rápidas de um único comando podem salvar vidas e evitar paralisia parlamentar em emergências.',
      disagree: 'Estados de exceção frequentemente viram desculpa permanente para governantes silenciarem o Parlamento.',
      agreeEx: 'Regimes executivos fortes ou governos com amplo poder de decreto emergencial.',
      disagreeEx: 'Democracias parlamentares onde mesmo crises exigem controle contínuo e aprovação do Legislativo.',
      note: 'O risco apontado por cientistas políticos é a normalização permanente de poderes emergenciais.'
    },
    en: {
      q: 'During serious crises, the head of government should be allowed to rule by decree without waiting for parliamentary approval.',
      plain: 'Asks whether national leaders should bypass legislatures with unilateral decrees during major emergencies.',
      analogy: 'Like a ship captain taking total command during a storm without pausing for crew votes.',
      agree: 'Rapid single-leader action prevents deadly legislative deadlock in urgent crises.',
      disagree: 'Emergency decree powers are frequently extended permanently to sideline parliaments.',
      agreeEx: 'Strong executive decree regimes or emergency powers suspended from legislative oversight.',
      disagreeEx: 'Democracies requiring rapid parliamentary ratification and time limits on every emergency decree.',
      note: 'Political scientists flag permanent extension of emergency decrees as a common path to autocracy.'
    }
  },
  {
    id: 'representacao_03', axisId: 'representacao', agreePole: 'LEFT', ctxPt: CTX_REP_PT.participacao, ctxEn: CTX_REP_EN.participacao,
    pt: {
      q: 'Leis de grande impacto nacional deveriam passar por referendo popular antes de entrar em vigor.',
      plain: 'Pergunta se os cidadãos devem votar diretamente sobre grandes reformas, além de eleger representantes.',
      analogy: 'É como o condomínio decidir uma grande reforma de fachada pelo voto de todos, e não só pela palavra do síndico.',
      agree: 'Dá voz direta à sociedade em decisões históricas e reduz a distância entre eleitores e políticos.',
      disagree: 'Temas técnicos complexos exigem debate legislativo detalhado e podem ser distorcidos por campanhas emocionais.',
      agreeEx: 'Democracia semidireta na Suíça, onde referendos nacionais são rotina constitucional.',
      disagreeEx: 'Sistemas puramente representativos onde apenas deputados votam projetos de lei.',
      note: 'Referendos costumam funcionar melhor quando há tempo amplo de debate e informações transparentes.'
    },
    en: {
      q: 'Major laws of national importance should go through a popular referendum before taking effect.',
      plain: 'Asks whether voters should directly approve or reject landmark laws at the ballot box rather than leaving everything to lawmakers.',
      analogy: 'Like asking all building owners to vote directly on a major renovation instead of letting the manager decide alone.',
      agree: 'Gives citizens a direct check on major policies and bridges the gap between voters and politicians.',
      disagree: 'Complex policy trade-offs benefit from careful legislative debate rather than yes/no emotional campaigns.',
      agreeEx: 'Swiss semi-direct democracy where voters regularly decide national laws via referendum.',
      disagreeEx: 'Purely representative systems like Germany where federal referendums are rare.',
      note: 'Referendums work best when backed by balanced voter information and clear wording.'
    }
  },
  {
    id: 'representacao_04', axisId: 'representacao', agreePole: 'RIGHT', ctxPt: CTX_REP_PT.eleicoes, ctxEn: CTX_REP_EN.eleicoes,
    pt: {
      q: 'Um conselho de especialistas técnicos não eleitos tomaria decisões melhores para o país do que políticos submetidos ao voto popular.',
      plain: 'Pergunta se você confia mais em tecnocratas escolhidos por currículo e título do que em representantes eleitos pelo povo.',
      analogy: 'É como preferir que um engenheiro escolha o projeto da ponte em vez de colocar os moradores para votar no desenho.',
      agree: 'Especialistas planejam para décadas com base em dados técnicos, sem medo da próxima eleição.',
      disagree: 'Política envolve valores, não só cálculos; especialistas não eleitos não respondem à população quando erram.',
      agreeEx: 'Modelos tecnocráticos meritocráticos e agências blindadas contra controle eleitoral.',
      disagreeEx: 'Princípio democrático de que técnicos aconselham, mas apenas quem responde ao voto decide.',
      note: 'Mede preferência por tecnocracia não eleita em oposição à soberania popular.'
    },
    en: {
      q: 'A council of unelected technical experts would govern the country better than politicians facing popular elections.',
      plain: 'Asks whether unelected specialists should hold final governing power instead of elected politicians.',
      analogy: 'Like preferring a board of senior engineers to run a city budget rather than elected city councilors.',
      agree: 'Technocrats can make evidence-based long-term decisions free from short-term electioneering.',
      disagree: 'Governing involves competing human values, not just spreadsheets; unelected rulers lack democratic accountability.',
      agreeEx: 'Technocratic governance models prioritizing appointed experts over partisan elections.',
      disagreeEx: 'Democratic accountability where experts advise but elected representatives decide.',
      note: 'Measures preference for unelected technocracy versus popular sovereignty.'
    }
  },
  {
    id: 'representacao_05', axisId: 'representacao', agreePole: 'LEFT', ctxPt: CTX_REP_PT.freios, ctxEn: CTX_REP_EN.freios,
    pt: {
      q: 'Partidos de oposição e veículos de imprensa críticos devem ser protegidos por lei mesmo quando atrapalham os planos do governo eleito.',
      plain: 'Pergunta se quem critica ou faz oposição ao governo deve ter plena garantia legal de existir e fiscalizar o poder.',
      analogy: 'É como garantir um time adversário e árbitros independentes em todo campeonato para o jogo continuar honesto.',
      agree: 'Sem oposição e imprensa livre, não existe fiscalização real e as eleições perdem a validade.',
      disagree: 'Em momentos de reconstrução nacional, ataques constantes da oposição e da mídia paralisam reformas necessárias.',
      agreeEx: 'Proteção constitucional plena à imprensa independente e à oposição parlamentar (V-Dem Liberal Democracy).',
      disagreeEx: 'Restrições a jornais e partidos rivais sob alegação de estabilidade nacional.',
      note: 'Liberdade de oposição é o principal critério que distingue democracias de autocracias eleitorais.'
    },
    en: {
      q: 'Opposition parties and critical news outlets must remain legally protected even when they hinder an elected government’s agenda.',
      plain: 'Asks whether critics and political rivals of the ruling government must keep full legal freedom to organize and publish.',
      analogy: 'Like ensuring the referee and opposing team cannot be banned just because the home team wants to win faster.',
      agree: 'Without free opposition and independent press oversight, elections cease to be genuinely competitive.',
      disagree: 'Relentless partisan obstruction and hostile media can paralyze urgent national reforms.',
      agreeEx: 'Strong opposition and press protections tracked in V-Dem Liberal Democracy indices.',
      disagreeEx: 'Curtailing opposition parties and independent outlets in the name of national stability.',
      note: 'Protected opposition is the defining divider between true democracy and electoral autocracy.'
    }
  },
  {
    id: 'representacao_06', axisId: 'representacao', agreePole: 'RIGHT', ctxPt: CTX_REP_PT.eleicoes, ctxEn: CTX_REP_EN.eleicoes,
    pt: {
      q: 'O direito ao voto deveria ser restrito a quem comprovar conhecimento político básico ou escolaridade mínima.',
      plain: 'Pergunta se todo cidadão adulto deve votar automaticamente ou se deve haver prova/filtro educacional para votar.',
      analogy: 'É como exigir carteira de habilitação para votar sobre leis, em vez de garantir o direito a todos os adultos.',
      agree: 'Eleitores informados sobre o funcionamento do Estado avaliam propostas com mais rigor técnico.',
      disagree: 'Testes para votar historicamente excluíram pobres e minorias e transformam direitos básicos em privilégio de elite.',
      agreeEx: 'Restrições históricas de alfabetização ou propostas contemporâneas de epistocracia.',
      disagreeEx: 'Sufrágio universal adulto consagrado nas democracias modernas.',
      note: 'Todo teste de qualificação eleitoral cria o problema de quem escolhe as perguntas da prova.'
    },
    en: {
      q: 'The right to vote should be restricted to citizens who pass a basic civics test or meet an education threshold.',
      plain: 'Asks whether voting should remain universal for all adults or require a qualification test.',
      analogy: 'Like requiring a license to cast a ballot rather than giving every adult resident an equal vote.',
      agree: 'Informed voters who understand basic governance may scrutinize policies more carefully.',
      disagree: 'Voter tests have historically disenfranchised working-class and minority citizens and let officials pick who votes.',
      agreeEx: 'Historical literacy tests or contemporary epistocracy proposals restricting suffrage.',
      disagreeEx: 'Universal adult suffrage across modern constitutional democracies.',
      note: 'Any voter exam raises the risk of bias in whoever writes and grades the test.'
    }
  },
  {
    id: 'representacao_07', axisId: 'representacao', agreePole: 'LEFT', ctxPt: CTX_REP_PT.participacao, ctxEn: CTX_REP_EN.participacao,
    pt: {
      q: 'Os eleitores devem ter o direito de convocar uma votação para retirar do cargo, antes do fim do mandato, um governante que traiu suas promessas.',
      plain: 'Pergunta se a população deve poder demitir um político eleito pelo voto direto no meio do mandato (recall).',
      analogy: 'É como os condôminos poderem trocar o síndico antes do fim do ano caso ele deixe o prédio sem manutenção.',
      agree: 'Obriga governantes a manter diálogo e responsabilidade durante todo o mandato, não só na campanha eleitoral.',
      disagree: 'Ameaças contínuas de destituição geram instabilidade constante e impedem decisões impopulares porém corretas.',
      agreeEx: 'Mecanismos de recall eleitoral em estados americanos, Suíça e Colúmbia Britânica.',
      disagreeEx: 'Mandatos fixos protegidos até a próxima eleição ordinária, exceto em crimes de responsabilidade.',
      note: 'Normalmente exige alto percentual de assinaturas para evitar convocações banais.'
    },
    en: {
      q: 'Voters should have the right to trigger a recall election to remove an elected official mid-term if they break core promises.',
      plain: 'Asks whether citizens should be able to vote a politician out of office early rather than waiting for the next election.',
      analogy: 'Like residents calling a mid-year vote to replace a board chair who fails to keep commitments.',
      agree: 'Keeps officials accountable every year in office, not just during election campaigns.',
      disagree: 'Constant recall threats fuel perpetual campaigning and punish necessary long-term decisions.',
      agreeEx: 'Citizen recall elections in California, Switzerland, and British Columbia.',
      disagreeEx: 'Fixed-term mandates removable only through formal impeachment for legal offenses.',
      note: 'Recall rules usually require high signature thresholds to avoid frivolous votes.'
    }
  },
  {
    id: 'representacao_08', axisId: 'representacao', agreePole: 'RIGHT', ctxPt: CTX_REP_PT.eleicoes, ctxEn: CTX_REP_EN.eleicoes,
    pt: {
      q: 'Para preservar tradições e estabilidade acima das brigas partidárias, o chefe simbólico do Estado deveria ocupar o cargo por critério hereditário ou vitalício.',
      plain: 'Pergunta se ter um monarca ou chefe de Estado vitalício acima dos partidos ajuda a estabilizar um país.',
      analogy: 'É como manter um patrimônio histórico de guarda permanente enquanto diferentes gestores se alternam no dia a dia.',
      agree: 'Um chefe de Estado acima da disputa eleitoral simboliza a continuidade histórica do país e modera crises políticas.',
      disagree: 'Cargos públicos obtidos por nascimento ou de forma vitalícia ferem a igualdade cívica entre todos os cidadãos.',
      agreeEx: 'Monarquias constitucionais parlamentares como Reino Unido, Japão, Espanha e Noruega.',
      disagreeEx: 'Repúblicas em que todos os cargos de chefia têm mandato temporário e origem direta ou indireta no voto.',
      note: 'Mesmo monarquias constitucionais democráticas mantêm o poder executivo real com ministros eleitos.'
    },
    en: {
      q: 'To protect national continuity above party fights, the ceremonial head of state should serve for life or by hereditary succession.',
      plain: 'Asks whether a non-elected monarch or lifelong head of state above party politics brings healthy stability.',
      analogy: 'Like keeping a permanent ceremonial steward while rotating managers handle day-to-day operations.',
      agree: 'An apolitical head of state above electoral battles can unify citizens and steady constitutional crises.',
      disagree: 'Inherited or lifelong public office violates civic equality among citizens.',
      agreeEx: 'Constitutional monarchies in the UK, Japan, Norway, and Spain.',
      disagreeEx: 'Republics where all heads of state serve fixed terms tied to elections.',
      note: 'Even democratic constitutional monarchies vest real policy authority in elected parliaments.'
    }
  },
  {
    id: 'representacao_09', axisId: 'representacao', agreePole: 'LEFT', ctxPt: CTX_REP_PT.freios, ctxEn: CTX_REP_EN.freios,
    pt: {
      q: 'Deve existir um limite máximo rígido de mandatos ou reeleições para evitar que um governante se perpetue no poder.',
      plain: 'Pergunta se presidentes e governantes devem ser proibidos de concorrer indefinidamente ao mesmo cargo.',
      analogy: 'É como limitar quantas vezes seguidas alguém pode ser presidente da associação de moradores para renovar as lideranças.',
      agree: 'Garante renovação política e impede que quem já está no poder use a máquina pública para vencer sempre.',
      disagree: 'Se o governante está fazendo um ótimo trabalho e o povo quer reelegê-lo, proibi-lo limita a escolha do eleitor.',
      agreeEx: 'Limite de dois mandatos presidenciais nos EUA, Brasil e maioria das democracias presidencialistas.',
      disagreeEx: 'Sistemas sem limite de reeleição parlamentar ou países que aboliram limites presidenciais.',
      note: 'Em parlamentarismos, o controle costuma vir de moções de desconfiança em vez de limite fixo de mandatos.'
    },
    en: {
      q: 'Strict term limits are needed to stop national leaders from staying in the highest executive office indefinitely.',
      plain: 'Asks whether top leaders should face strict limits on consecutive terms rather than running indefinitely.',
      analogy: 'Like rotating club presidents every two terms so no single leader builds a permanent monopoly.',
      agree: 'Forces peaceful leadership renewal and prevents incumbents from using state machinery to lock in power.',
      disagree: 'If voters genuinely want to keep a successful leader, barring them restricts democratic choice.',
      agreeEx: 'Two-term presidential limits in the United States, Brazil, and South Korea.',
      disagreeEx: 'Systems allowing indefinite incumbency or removing constitutional term caps.',
      note: 'Parliamentary democracies rely on confidence votes rather than fixed personal term caps.'
    }
  },
  {
    id: 'representacao_10', axisId: 'representacao', agreePole: 'RIGHT', ctxPt: CTX_REP_PT.eleicoes, ctxEn: CTX_REP_EN.eleicoes,
    pt: {
      q: 'Decisões estratégicas de longo prazo funcionam melhor sob liderança centralizada forte do que em negociações lentas entre vários partidos.',
      plain: 'Pergunta se concentrar poder para agir rápido supera os atrasos de governos que precisam negociar coalizões.',
      analogy: 'É como preferir um técnico único definindo a tática em vez de dez jogadores votando cada jogada.',
      agree: 'Permite executar reformas de 10 ou 20 anos sem ceder a chantagens de pequenos grupos parlamentares.',
      disagree: 'Líderes sem contrapeso parlamentar cometem erros graves e não respondem por abusos quando perdem o rumo.',
      agreeEx: 'Regimes autocráticos ou de partido dominante que justificam o fechamento pela velocidade decisória.',
      disagreeEx: 'Democracias consensuais como Suíça, Alemanha e Países Baixos, baseadas em coalizões amplas.',
      note: 'Dados comparativos mostram que autocracias tomam decisões rápidas, mas com risco muito maior de erros catastróficos.'
    },
    en: {
      q: 'Long-term national strategy works better under strong centralized leadership than slow bargaining among many parties.',
      plain: 'Asks whether decisive single-center command beats slower multiparty compromise.',
      analogy: 'Like relying on one head coach calling plays instead of needing ten players to approve every move.',
      agree: 'Avoids parliamentary gridlock and lets leaders carry out multi-decade plans without coalition blackmail.',
      disagree: 'Unchecked leaders face no guardrails when plans fail and often silence legitimate public criticism.',
      agreeEx: 'Centralized single-party or strongman regimes prioritizing speed over multiparty consensus.',
      disagreeEx: 'Coalition democracies like Germany, the Netherlands, and Switzerland.',
      note: 'Empirical studies show centralized rule brings rapid action alongside higher risk of uncorrectable policy blunders.'
    }
  },
  {
    id: 'representacao_11', axisId: 'representacao', agreePole: 'LEFT', ctxPt: CTX_REP_PT.freios, ctxEn: CTX_REP_EN.freios,
    pt: {
      q: 'Tribunais independentes devem ter autoridade real para anular atos e leis de um presidente ou Parlamento que violem a Constituição.',
      plain: 'Pergunta se juízes independentes devem frear governos eleitos quando estes extrapolam os limites constitucionais.',
      analogy: 'É como o árbitro poder anular um gol irregular mesmo que a torcida inteira do estádio proteste.',
      agree: 'Protege minorias e regras básicas do jogo democrático contra maiorias ocasionais no poder.',
      disagree: 'Juízes que não receberam nenhum voto não deveriam barrar leis aprovadas por representantes eleitos.',
      agreeEx: 'Controle de constitucionalidade exercido por cortes constitucionais independentes (Alemanha, EUA, Brasil).',
      disagreeEx: 'Modelos sem veto judicial sobre o Parlamento ou cortes subordinadas ao Executivo.',
      note: 'Críticos democráticos defendem cortes independentes, mas pedem limites claros contra ativismo judicial excessivo.'
    },
    en: {
      q: 'Independent courts should have real power to strike down executive actions and laws that violate the Constitution.',
      plain: 'Asks whether unelected judges should enforce constitutional limits over elected presidents and parliaments.',
      analogy: 'Like a referee disallowing an illegal play even when the stadium crowd cheers for it.',
      agree: 'Protects minority rights and democratic ground rules from temporary ruling majorities.',
      disagree: 'Unelected judges should not overturn laws passed by representatives accountable to voters.',
      agreeEx: 'Strong constitutional review by independent courts in Germany, the US, and Brazil.',
      disagreeEx: 'Systems lacking judicial strike-down powers or subordinating courts to rulers.',
      note: 'Supporters often pair independent courts with clear constitutional rules to prevent judicial overreach.'
    }
  },
  {
    id: 'representacao_12', axisId: 'representacao', agreePole: 'RIGHT', ctxPt: CTX_REP_PT.eleicoes, ctxEn: CTX_REP_EN.eleicoes,
    pt: {
      q: 'O país seria mais organizado se houvesse apenas um movimento nacional unificado, sem disputas permanentes entre partidos rivais.',
      plain: 'Pergunta se o sistema político deveria eliminar a competição entre partidos em favor da unidade política.',
      analogy: 'É como preferir apenas uma empresa estatal de transporte para evitar brigas entre empresas concorrentes.',
      agree: 'Reduz polarização social, brigas eleitorais constantes e interrupção de projetos a cada troca de governo.',
      disagree: 'Sistemas de partido único eliminam a liberdade de escolha, escondem corrupção e silenciam interesses legítimos.',
      agreeEx: 'Estados de partido único como China, Vietnã ou regimes corporativistas históricos.',
      disagreeEx: 'Democracias pluripartidárias competitivas com alternância regular de poder.',
      note: 'Competição partidária é a marca mais básica da democracia representativa moderna.'
    },
    en: {
      q: 'A country would run more smoothly under a single unified national movement without constant competition between rival parties.',
      plain: 'Asks whether political harmony under one ruling movement is better than multiparty competition.',
      analogy: 'Like preferring one single unified organization over rival teams competing for management.',
      agree: 'Eliminates bitter polarization and policy reversals every election cycle.',
      disagree: 'Single-party rule removes voter choice, hides corruption, and suppresses dissenting views.',
      agreeEx: 'Single-party states like China and Vietnam or historical corporatist regimes.',
      disagreeEx: 'Competitive multiparty democracies with peaceful transitions between rival coalitions.',
      note: 'Multiparty competition is a core foundation of representative democracy.'
    }
  },
  {
    id: 'representacao_13', axisId: 'representacao', agreePole: 'LEFT', ctxPt: CTX_REP_PT.participacao, ctxEn: CTX_REP_EN.participacao,
    pt: {
      q: 'Os cidadãos deveriam participar diretamente das decisões de orçamento público da sua cidade por meio de assembleias e consultas abertas.',
      plain: 'Pergunta se moradores devem decidir parte dos gastos públicos locais em reuniões abertas ou votação direta (orçamento participativo).',
      analogy: 'É como reunir todos os moradores do prédio para votar quais reformas entram primeiro no orçamento do ano.',
      agree: 'Combate privilégios de grupos políticos fechados e aproxima o gasto público das demandas reais do bairro.',
      disagree: 'Reuniões abertas costumam ser dominadas por militantes mais ativos, deixando fora quem trabalha o dia inteiro.',
      agreeEx: 'Experiências de orçamento participativo adotadas em diversas cidades e conselhos comunitários locais.',
      disagreeEx: 'Orçamento elaborado estritamente por secretários técnicos e vereadores eleitos.',
      note: 'Ferramentas digitais transparentes ajudam a incluir moradores que não podem ir a reuniões presenciais.'
    },
    en: {
      q: 'Citizens should take part directly in deciding local public budget priorities through open assemblies and public votes.',
      plain: 'Asks whether residents should vote directly on how part of their city budget is spent (participatory budgeting).',
      analogy: 'Like neighbors meeting together to rank which street lights, parks, or clinics get funded first.',
      agree: 'Channels spending toward real everyday community needs and limits backroom deals.',
      disagree: 'Open meetings can be dominated by organized activists while busy workers stay absent.',
      agreeEx: 'Municipal participatory budgeting adopted in cities across Latin America and Europe.',
      disagreeEx: 'Budgets drafted exclusively by city managers and elected councilors.',
      note: 'Online voting options can broaden turnout beyond in-person evening meetings.'
    }
  },
  {
    id: 'representacao_14', axisId: 'representacao', agreePole: 'RIGHT', ctxPt: CTX_REP_PT.freios, ctxEn: CTX_REP_EN.freios,
    pt: {
      q: 'Um governo pode restringir partidos que defendam ideias consideradas perigosas para a coesão do Estado.',
      plain: 'Pergunta se autoridades devem ter liberdade para proibir partidos rivais em nome da ordem e coesão nacional.',
      analogy: 'É como o dono do clube proibir associados que critiquem a forma como a diretoria organiza as regras.',
      agree: 'Protege o país contra grupos radicais que poderiam desestabilizar as instituições por dentro.',
      disagree: 'Quem está no governo quase sempre acaba rotulando qualquer opositor incômodo como perigoso.',
      agreeEx: 'Banimentos políticos amplos praticados em regimes autocráticos e autocracias eleitorais.',
      disagreeEx: 'Pluralismo político amplo onde apenas violência concreta armada é passível de punição criminal.',
      note: 'Democracias exigem processos judiciais rigorosos apenas contra violência concreta, jamais para calar oposição pacífica.'
    },
    en: {
      q: 'Governments should be able to ban political parties whose ideas threaten national cohesion.',
      plain: 'Asks whether rulers should have authority to outlaw political parties in the name of unity and order.',
      analogy: 'Like club leadership expelling any subgroup that challenges the club’s founding rules.',
      agree: 'Shields institutions from radical factions seeking to destabilize the state from within.',
      disagree: 'Ruling authorities almost always abuse party bans to silence legitimate rivals.',
      agreeEx: 'Broad party bans used in authoritarian and hybrid regimes to block opposition.',
      disagreeEx: 'Wide political pluralism limiting bans strictly to armed violence under strict court review.',
      note: 'Democracies apply high judicial bars strictly to concrete violence rather than ideological dissent.'
    }
  },
  {
    id: 'representacao_15', axisId: 'representacao', agreePole: 'LEFT', ctxPt: CTX_REP_PT.eleicoes, ctxEn: CTX_REP_EN.eleicoes,
    pt: {
      q: 'O sistema eleitoral deve garantir que o número de cadeiras no Parlamento reflita proporcionalmente os votos que cada corrente recebeu.',
      plain: 'Pergunta se o Parlamento deve espelhar todas as minorias e partidos na proporção de votos, evitando que um só lado leve quase tudo.',
      analogy: 'É como repartir uma pizza pelo percentual exato de votos que cada sabor recebeu na turma, em vez de dar a pizza inteira ao mais votado.',
      agree: 'Representa melhor a diversidade real da sociedade e obriga governos a construir diálogo e consensos.',
      disagree: 'Cria muitos partidos pequenos que dificultam formar maioria e dão poder de barganha desproporcional a siglas nanicas.',
      agreeEx: 'Sistemas proporcionais adotados nos Países Baixos, Suécia e Alemanha.',
      disagreeEx: 'Sistemas distritais majoritários ("quem ganha leva tudo") usados no Reino Unido e EUA.',
      note: 'Cláusulas de barreira moderadas buscam equilibrar proporcionalidade com governabilidade.'
    },
    en: {
      q: 'Electoral rules should ensure parliamentary seats reflect each political movement’s actual share of the vote proportionally.',
      plain: 'Asks whether legislatures should mirror diverse voter preferences proportionally rather than using winner-take-all districts.',
      analogy: 'Like dividing board seats by each group’s exact share of votes rather than letting a 40% plurality take every seat.',
      agree: 'Captures social diversity fairly and encourages compromise across coalitions.',
      disagree: 'Produces fragmented parliaments where tiny kingmaker parties hold disproportionate leverage.',
      agreeEx: 'Proportional representation in the Netherlands, Sweden, and Germany.',
      disagreeEx: 'First-past-the-post single-member districts in the UK and the US House.',
      note: 'Moderate vote thresholds often balance proportional fairness against extreme fragmentation.'
    }
  },
  {
    id: 'representacao_16', axisId: 'representacao', agreePole: 'RIGHT', ctxPt: CTX_REP_PT.freios, ctxEn: CTX_REP_EN.freios,
    pt: {
      q: 'O chefe do Executivo eleito deve estar acima de processos judiciais comuns durante todo o mandato para conseguir governar sem pressões.',
      plain: 'Pergunta se governantes devem ter imunidade ampla contra investigações e tribunais enquanto estiverem no poder.',
      analogy: 'É como blindar o diretor de uma empresa contra qualquer auditoria enquanto o contrato dele estiver ativo.',
      agree: 'Impede que promotores e juízes usem processos para paralisar ou derrubar líderes escolhidos pelo voto.',
      disagree: 'Ninguém deve estar acima da lei; imunidade ampla protege corrupção e abusos de poder no cargo.',
      agreeEx: 'Imunidades executivas absolutas em sistemas hiperpresidencialistas ou autocráticos.',
      disagreeEx: 'Igualdade perante a lei onde até presidentes e primeiros-ministros respondem a investigações independentes.',
      note: 'Fóruns especiais existem em várias democracias, mas imunidade total compromete o Estado de Direito.'
    },
    en: {
      q: 'The top executive leader should be shielded from ordinary criminal or judicial investigations while in office so they can govern unhindered.',
      plain: 'Asks whether sitting heads of government should have broad legal immunity until they leave office.',
      analogy: 'Like barring auditors from inspecting a company director’s accounts until their contract ends.',
      agree: 'Prevents partisan prosecutors or courts from weaponizing lawsuits to cripple an elected leader.',
      disagree: 'Nobody should stand above the law; sweeping immunity shields corruption and abuse of office.',
      agreeEx: 'Broad executive immunity clauses protecting sitting rulers from judicial scrutiny.',
      disagreeEx: 'Strict rule-of-law standards holding presidents and prime ministers accountable in court.',
      note: 'Procedural safeguards differ from blanket immunity against serious offenses.'
    }
  },
  {
    id: 'representacao_17', axisId: 'representacao', agreePole: 'LEFT', ctxPt: CTX_REP_PT.participacao, ctxEn: CTX_REP_EN.participacao,
    pt: {
      q: 'Organizações independentes, sindicatos e associações civis devem ter direito garantido de fiscalizar o governo e influenciar políticas públicas.',
      plain: 'Pergunta se a sociedade civil organizada deve ter espaço livre e voz ativa no debate público, fora do controle do Estado.',
      analogy: 'É como consumidores e associações de bairro poderem auditar serviços públicos sem depender de licença da prefeitura.',
      agree: 'Sociedade civil forte impede monopólios de poder estatal e traz dados reais do dia a dia para as leis.',
      disagree: 'Grupos de pressão não eleitos muitas vezes defendem interesses restritos de suas categorias contra a maioria.',
      agreeEx: 'Pluralismo cívico e conselhos sociais autônomos medidos nos indicadores da V-Dem.',
      disagreeEx: 'Cooptação ou fechamento de ONGs e sindicatos autônomos sob controle estatal.',
      note: 'Sociedade civil livre depende de transparência financeira sem perseguição política.'
    },
    en: {
      q: 'Independent civic groups, unions, and community associations should hold guaranteed freedom to monitor the government and shape public debate.',
      plain: 'Asks whether civil society groups should operate freely without state control to hold officials accountable.',
      analogy: 'Like independent consumer watchdogs inspecting public agencies without needing official permission.',
      agree: 'Vibrant civic groups curb state abuse and bring real-world feedback into lawmaking.',
      disagree: 'Organized pressure groups often lobby for narrow group perks at taxpayers’ expense.',
      agreeEx: 'Independent civil society ecosystems tracked by V-Dem participatory democracy indicators.',
      disagreeEx: 'State crackdowns or co-optation of independent unions and NGOs.',
      note: 'Civic freedom relies on transparent funding rules free from political harassment.'
    }
  },
  {
    id: 'representacao_18', axisId: 'representacao', agreePole: 'RIGHT', ctxPt: CTX_REP_PT.freios, ctxEn: CTX_REP_EN.freios,
    pt: {
      q: 'Uma democracia cheia de disputas internas perde espaço para países autoritários mais disciplinados e coesos.',
      plain: 'Pergunta se você acha que o modelo autoritário entrega mais estabilidade e resultados econômicos do que a democracia competitiva.',
      analogy: 'É como acreditar que uma empresa gerida com mão de ferro sempre supera uma cooperativa que debate antes de decidir.',
      agree: 'Planejamento contínuo sem trocas bruscas de governo permite obras de longo prazo e menos ruído social.',
      disagree: 'Sem voto livre e imprensa independente, não há correção de erros, direitos humanos sofrem e a corrupção oculta se acumula.',
      agreeEx: 'Argumento do modelo autoritário desenvolvimentista de comando único.',
      disagreeEx: 'Evidências de resiliência e transparência das democracias consolidadas (V-Dem / WJP).',
      note: 'Avalia a atratividade de regimes autoritários frente à democracia liberal.'
    },
    en: {
      q: 'Quarreling democracies fall behind disciplined authoritarian states that can act decisively with unity.',
      plain: 'Asks whether disciplined authoritarian rule outperforms multiparty democracy in national strength and efficiency.',
      analogy: 'Like believing a strict top-down firm always beats a collaborative partnership that debates every choice.',
      agree: 'Unbroken leadership lets states complete multi-decade projects without partisan sabotage.',
      disagree: 'Without free speech or voters to throw out failing rulers, mistakes compound and rights erode.',
      agreeEx: 'Authoritarian state-capitalist arguments emphasizing long-term central control.',
      disagreeEx: 'Comparative records of institutional resilience and accountability in democracies.',
      note: 'Directly tests preference for authoritarian stability over democratic contestation.'
    }
  },
  {
    id: 'representacao_19', axisId: 'representacao', agreePole: 'LEFT', ctxPt: CTX_REP_PT.eleicoes, ctxEn: CTX_REP_EN.eleicoes,
    pt: {
      q: 'A transparência total das contas públicas e das decisões oficiais deve ser obrigatória, mesmo que isso crie desgaste ao governo.',
      plain: 'Pergunta se dados públicos, contratos e gastos governamentais devem ser abertos ao escrutínio de qualquer cidadão.',
      analogy: 'É como exigir que todas as notas fiscais da administração do prédio fiquem visíveis para todos os moradores.',
      agree: 'A luz do dia é o melhor remédio contra corrupção, favoritismo e mau uso do dinheiro público.',
      disagree: 'Exposição excessiva torna gestores temerosos de decidir e pode expor estratégias sensíveis do Estado.',
      agreeEx: 'Leis de acesso à informação ampla e portais públicos em tempo real na Estônia e países nórdicos.',
      disagreeEx: 'Sigilos administrativos amplos que ocultam contratos e gastos oficiais do público.',
      note: 'Segredos pontuais em defesa militar não justificam opacidade sobre verbas civis comuns.'
    },
    en: {
      q: 'Full transparency of public budgets, contracts, and official decisions should be mandatory even when it embarrasses the government.',
      plain: 'Asks whether public spending and official decisions must stay open to public inspection by any citizen.',
      analogy: 'Like posting every building receipt and contract online for all residents to verify.',
      agree: 'Open records deter corruption, self-dealing, and wasteful public spending.',
      disagree: 'Constant exposure makes officials risk-averse and can reveal sensitive strategic negotiations.',
      agreeEx: 'Open-data e-governance portals and strong freedom-of-information laws in Estonia and the Nordics.',
      disagreeEx: 'Broad official secrecy shielding contracts and state spending from scrutiny.',
      note: 'Narrow defense security exemptions differ from secrecy over routine civilian budgets.'
    }
  },
  {
    id: 'representacao_20', axisId: 'representacao', agreePole: 'RIGHT', ctxPt: CTX_REP_PT.eleicoes, ctxEn: CTX_REP_EN.eleicoes,
    pt: {
      q: 'O processo democrático funciona melhor quando a escolha efetiva do poder fica sob tutela de uma elite experiente, e não nas mãos da maioria comum.',
      plain: 'Pergunta se a condução política deve ser filtrada por um grupo dirigente restrito em vez de depender diretamente do voto de massa.',
      analogy: 'É como um conselho de antigos diretores escolher quem dirige a instituição em vez de abrir votação geral.',
      agree: 'Lideranças treinadas evitam oscilações populistas e mantêm tradições institucionais de Estado.',
      disagree: 'Elites fechadas governam para proteger os próprios privilégios e perdem contato com os problemas da população.',
      agreeEx: 'Oligarquias competitivas restritas ou câmaras não eleitas com poder de veto sobre eleitos.',
      disagreeEx: 'Soberania popular plena com igualdade política entre todos os cidadãos.',
      note: 'Separa modelos elitistas/autocráticos de governança democrática igualitária.'
    },
    en: {
      q: 'Governance works better when real leadership selection stays guided by an experienced ruling elite rather than mass majority votes.',
      plain: 'Asks whether guiding power should belong to a vetted governing elite instead of the broader voting public.',
      analogy: 'Like letting senior trustees appoint company leaders instead of holding an open shareholder vote.',
      agree: 'Experienced insiders guard institutional continuity against impulsive populist swings.',
      disagree: 'Closed elites rule in their own self-interest and grow detached from ordinary citizens’ hardships.',
      agreeEx: 'Narrow oligarchies or unelected councils holding veto power over elected bodies.',
      disagreeEx: 'Popular sovereignty with equal political voice for ordinary citizens.',
      note: 'Distinguishes elitist/autocratic guardianship from egalitarian democracy.'
    }
  },

  // ── PODER (20: odd=LEFT/Segurança, even=RIGHT/Liberdade) ──
  {
    id: 'poder_01', axisId: 'poder', agreePole: 'LEFT', ctxPt: CTX_POD_PT.vigilancia, ctxEn: CTX_POD_EN.vigilancia,
    pt: {
      q: 'As forças de segurança devem poder instalar câmeras com reconhecimento facial em ruas e espaços públicos para prevenir crimes.',
      plain: 'Pergunta se o Estado pode monitorar espaços públicos com identificação automática de rostos para ampliar a segurança.',
      analogy: 'É como colocar detectores biométricos na entrada de um condomínio grande para identificar quem circula nas áreas comuns.',
      agree: 'Ajuda a localizar foragidos, encontrar pessoas desaparecidas e inibir assaltos em vias públicas.',
      disagree: 'Transforma cada cidadão comum em suspeito rastreado o tempo todo e sofre com erros de identificação.',
      agreeEx: 'Redes amplas de videomonitoramento e reconhecimento facial em Londres e grandes metrópoles.',
      disagreeEx: 'Restrições rigorosas do AI Act europeu contra reconhecimento facial em tempo real nas ruas.',
      note: 'Diferentes países debatem se o uso pode ocorrer só após mandado judicial ou em tempo real.'
    },
    en: {
      q: 'Security forces should be allowed to deploy facial-recognition cameras in streets and public squares to prevent crime.',
      plain: 'Asks whether police should scan faces automatically in public spaces to deter crime and catch suspects.',
      analogy: 'Like installing automated biometric cameras across every corridor of a large apartment complex.',
      agree: 'Helps catch violent fugitives, find missing people, and deter street crime.',
      disagree: 'Turns innocent passersby into continuously tracked subjects and risks false matches.',
      agreeEx: 'Wide public CCTV and facial-matching deployments in major UK and Asian cities.',
      disagreeEx: 'Strict bans on live public facial scanning under the European Union AI Act.',
      note: 'Debate often centers on allowing post-crime judicial review versus live mass scanning.'
    }
  },
  {
    id: 'poder_02', axisId: 'poder', agreePole: 'RIGHT', ctxPt: CTX_POD_PT.vigilancia, ctxEn: CTX_POD_EN.vigilancia,
    pt: {
      q: 'A privacidade das conversas e dados digitais dos cidadãos deve ser protegida com criptografia forte, sem acesso facilitado à polícia.',
      plain: 'Pergunta se aplicativos e aparelhos devem proteger comunicações privadas com criptografia fechada ou criar chaves de acesso para autoridades.',
      analogy: 'É como garantir fechaduras invioláveis nas portas de casa mesmo que a polícia demore mais para conseguir entrar com ordem judicial.',
      agree: 'Sem criptografia forte, cidadãos, jornalistas e empresas ficam expostos a criminosos, hackers e abusos estatais.',
      disagree: 'Criptografia absoluta cria esconderijos intocáveis para redes de terrorismo, tráfico e abuso infantil.',
      agreeEx: 'Defesa da criptografia ponta a ponta por organizações de direitos digitais e leis de proteção de dados.',
      disagreeEx: 'Propostas legais exigindo portas de acesso ("backdoors") ou leitura prévia em aplicativos de mensagem.',
      note: 'Especialistas em segurança apontam que qualquer "chave mestra" oficial pode ser explorada por invasores.'
    },
    en: {
      q: 'Citizens’ digital messages and data should be protected by strong encryption without built-in police backdoors.',
      plain: 'Asks whether private messaging should keep end-to-end encryption or include official keys for law enforcement.',
      analogy: 'Like keeping unpickable locks on private homes rather than handing spare master keys to every precinct.',
      agree: 'Weakening encryption exposes ordinary citizens, businesses, and journalists to hackers and state overreach.',
      disagree: 'Unbreakable encryption gives criminal networks and terrorists a safe haven from legal warrants.',
      agreeEx: 'Strong protection of end-to-end encryption under privacy frameworks.',
      disagreeEx: 'Legislation seeking lawful-access backdoors or client-side scanning in messaging apps.',
      note: 'Cybersecurity researchers warn that official backdoors inevitably weaken security for everyone.'
    }
  },
  {
    id: 'poder_03', axisId: 'poder', agreePole: 'LEFT', ctxPt: CTX_POD_PT.penal, ctxEn: CTX_POD_EN.penal,
    pt: {
      q: 'Penas de prisão mais longas e com menos benefícios reduzem a criminalidade com mais eficácia do que programas brandos de reabilitação.',
      plain: 'Pergunta se o foco da justiça criminal deve ser punição rigorosa e isolamento de condenados em vez de penas leves ou alternativas.',
      analogy: 'É como aplicar suspensão longa para faltas graves no esporte em vez de apenas advertir e orientar o jogador.',
      agree: 'Mantém criminosos perigosos fora das ruas e aumenta o custo percebido antes de alguém cometer um delito.',
      disagree: 'Superlota prisões sem reduzir as causas do crime, transformando presídios em escolas do crime organizado.',
      agreeEx: 'Penas mínimas obrigatórias e regimes de cumprimento integral adotados em políticas penais rígidas.',
      disagreeEx: 'Políticas nórdicas centradas em reeducação, penas alternativas e menor tempo de prisão.',
      note: 'Mede a preferência entre punitivismo de dissuasão e garantismo/ressocialização.'
    },
    en: {
      q: 'Longer prison sentences with fewer early-release benefits reduce crime better than lenient rehabilitation programs.',
      plain: 'Asks whether criminal justice should focus on tough prison deterrence rather than lenient sentences and rehabilitation.',
      analogy: 'Like handing out long suspensions for serious fouls instead of relying mainly on warnings and counseling.',
      agree: 'Keeps repeat offenders off the streets and raises the deterrent cost of breaking the law.',
      disagree: 'Crowds prisons without addressing root causes, often turning jails into recruiting grounds for gangs.',
      agreeEx: 'Mandatory minimum sentencing and truth-in-sentencing policies.',
      disagreeEx: 'Nordic rehabilitative prisons prioritizing shorter sentences and job reintegration.',
      note: 'Captures the core trade-off between punitive deterrence and rehabilitative justice.'
    }
  },
  {
    id: 'poder_04', axisId: 'poder', agreePole: 'RIGHT', ctxPt: CTX_POD_PT.liberdades, ctxEn: CTX_POD_EN.liberdades,
    pt: {
      q: 'Qualquer cidadão deve ter liberdade para criticar instituições, governantes e leis, mesmo usando linguagem dura ou impopular.',
      plain: 'Pergunta se a liberdade de expressão política deve proteger opiniões ácidas e ofensivas ao poder, salvo ameaças concretas de violência.',
      analogy: 'É como permitir vaias e críticas pesadas a um restaurante ou político, punindo apenas agressões físicas ou ameaças reais.',
      agree: 'Sem liberdade para incomodar o poder, nenhuma sociedade identifica erros oficiais nem preserva a democracia.',
      disagree: 'Discursos ofensivos contra instituições ou grupos enfraquecem a confiança social e podem incitar desordem.',
      agreeEx: 'Proteção robusta à crítica política sob a Primeira Emenda dos EUA e jurisprudência liberal.',
      disagreeEx: 'Leis de desacato à autoridade ou restrições criminais por ofensa a autoridades públicas.',
      note: 'Foca no direito de criticar o poder sem punição estatal, distinto de calúnia privada ou ameaça violenta.'
    },
    en: {
      q: 'Citizens should be free to criticize public institutions, leaders, and laws sharply, even in harsh or unpopular terms.',
      plain: 'Asks whether political free speech should shield blunt criticism of leaders and institutions short of real threats.',
      analogy: 'Like allowing harsh public reviews of a play or policy while banning only concrete physical threats.',
      agree: 'Without freedom to offend those in power, citizens cannot expose corruption or challenge bad laws.',
      disagree: 'Aggressive attacks on institutions erode public order and fuel social hostility.',
      agreeEx: 'Strong speech protection for political criticism under US First Amendment doctrine.',
      disagreeEx: 'Criminal insult-to-officials statutes or broad speech restrictions protecting state authority.',
      note: 'Focuses on political criticism of the state rather than private defamation or physical threats.'
    }
  },
  {
    id: 'poder_05', axisId: 'poder', agreePole: 'LEFT', ctxPt: CTX_POD_PT.vigilancia, ctxEn: CTX_POD_EN.vigilancia,
    pt: {
      q: 'Policiais devem ter mais agilidade para revistar suspeitos e agir em áreas de alto risco sem depender de autorizações judiciais lentas.',
      plain: 'Pergunta se a polícia deve ter maior margem de ação preventiva na rua em vez de passar por exigências processuais rígidas.',
      analogy: 'É como permitir que seguranças do aeroporto revistem bagagens suspeitas na hora sem esperar um documento do juiz.',
      agree: 'Agilidade operacional apreende armas e impede crimes antes que vítimas sejam feridas.',
      disagree: 'Revistas sem critérios rígidos abrem caminho para abusos contra pobres e minorias e minam o devido processo.',
      agreeEx: 'Poderes ampliados de abordagem preventiva ("stop and search") em áreas designadas de alto risco.',
      disagreeEx: 'Exigência estrita de fundada suspeita concreta ou mandado judicial específico (WJP Rule of Law).',
      note: 'Equilibra prevenção policial imediata contra garantias contra abordagens arbitrárias.'
    },
    en: {
      q: 'Police should have broader authority to stop, search, and act in high-crime areas without waiting for slow judicial warrants.',
      plain: 'Asks whether officers on the street need wider immediate powers rather than strict procedural hurdles.',
      analogy: 'Like letting security guards inspect suspicious bags on the spot without waiting for court paperwork.',
      agree: 'Faster action takes illegal weapons off the street and stops violent crimes before they happen.',
      disagree: 'Broad discretionary searches invite biased policing against minorities and erode due process.',
      agreeEx: 'Expanded preventative stop-and-search powers in designated high-crime zones.',
      disagreeEx: 'Strict warrant and probable-cause safeguards required by WJP Rule of Law norms.',
      note: 'Balances immediate street crime prevention against protection from arbitrary stops.'
    }
  },
  {
    id: 'poder_06', axisId: 'poder', agreePole: 'RIGHT', ctxPt: CTX_POD_PT.liberdades, ctxEn: CTX_POD_EN.liberdades,
    pt: {
      q: 'A polícia e os governos não devem bloquear ou censurar sites e contas em redes sociais sem uma decisão judicial detalhada e com direito de defesa.',
      plain: 'Pergunta se conteúdos online só podem ser removidos após processo justo com defesa, e nunca por ordem administrativa rápida do governo.',
      analogy: 'É como só poder fechar uma banca de jornal depois que um juiz ouvir os dois lados, e nunca por decisão imediata de um fiscal.',
      agree: 'Garante liberdade de imprensa e expressão e evita censura política disfarçada de combate a abusos.',
      disagree: 'Esperar julgamentos longos permite que golpes financeiros, ameaças ou desinformação causem danos irreversíveis.',
      agreeEx: 'Salvaguardas estritas contra remoção estatal sem devido processo em sistemas de direitos digitais.',
      disagreeEx: 'Ordens administrativas rápidas de bloqueio usadas em regulações rígidas de internet.',
      note: 'Trata do controle sobre remoção estatal de conteúdo versus autonomia informacional.'
    },
    en: {
      q: 'Police and governments should never block or take down websites and social media accounts without a full court order and due process.',
      plain: 'Asks whether online speech should be blocked only after a fair court hearing with defense rights, not fast executive orders.',
      analogy: 'Like requiring a judge to hear both sides before shutting down a printing press rather than letting an official seal it overnight.',
      agree: 'Protects press and speech freedom against political censorship disguised as public protection.',
      disagree: 'Slow court procedures leave scams, incitement, or harmful content spreading unchecked for weeks.',
      agreeEx: 'Due-process court requirements before state content takedowns.',
      disagreeEx: 'Rapid administrative takedown powers granted to state regulators.',
      note: 'Tests limits on state censorship versus rapid online enforcement.'
    }
  },
  {
    id: 'poder_07', axisId: 'poder', agreePole: 'LEFT', ctxPt: CTX_POD_PT.penal, ctxEn: CTX_POD_EN.penal,
    pt: {
      q: 'Em momentos de grave desordem pública ou ondas de violência, o governo deve poder decretar toques de recolher temporários.',
      plain: 'Pergunta se autoridades podem restringir a circulação nas ruas à noite em emergências graves de segurança.',
      analogy: 'É como interditar temporariamente uma ponte durante um acidente grave para evitar mais vítimas.',
      agree: 'Permite restaurar a segurança das famílias trabalhadoras rapidamente durante tumultos ou crises graves.',
      disagree: 'Toques de recolher punem cidadãos inocentes e costumam servir para reprimir protestos pacíficos.',
      agreeEx: 'Toques de recolher municipais ou emergenciais usados diante de distúrbios violentos.',
      disagreeEx: 'Proteção estrita à liberdade de ir e vir mesmo durante protestos tensos.',
      note: 'Mede prioridade à ordem coletiva imediata sobre a liberdade de circulação em crises.'
    },
    en: {
      q: 'During severe public disorder or waves of violence, authorities should be able to enforce temporary street curfews.',
      plain: 'Asks whether the state should be allowed to restrict nighttime movement temporarily during serious unrest.',
      analogy: 'Like closing a busy avenue during a major emergency until teams restore safe passage.',
      agree: 'Helps authorities restore calm quickly and protect peaceful residents during riots or emergencies.',
      disagree: 'Curfews punish innocent citizens and are often abused to break up lawful protests.',
      agreeEx: 'Emergency city curfews invoked during severe civil unrest.',
      disagreeEx: 'Strict protections for freedom of movement limiting curfews to rare natural disasters.',
      note: 'Weighs emergency public order against freedom of movement.'
    }
  },
  {
    id: 'poder_08', axisId: 'poder', agreePole: 'RIGHT', ctxPt: CTX_POD_PT.penal, ctxEn: CTX_POD_EN.penal,
    pt: {
      q: 'O porte pessoal de pequenas quantidades de drogas deveria ser tratado como questão de saúde, e não como crime de prisão.',
      plain: 'Pergunta se quem consome ou carrega pequena quantidade de drogas para uso próprio deve receber cuidado de saúde em vez de cadeia.',
      analogy: 'É como tratar dependência química como um problema médico semelhante ao alcoolismo, não como roubo.',
      agree: 'Evita empurrar usuários para prisões dominadas por facções e libera a polícia para focar em crimes violentos.',
      disagree: 'Reduzir a punição legal facilita o consumo, amplia danos de saúde pública e fortalece o mercado ilegal.',
      agreeEx: 'Modelo português de descriminalização do porte pessoal adotado desde 2001.',
      disagreeEx: 'Políticas de tolerância zero criminalizando qualquer posse em países asiáticos e alguns estados.',
      note: 'Foca especificamente no usuário/porte pessoal, não na legalização irrestrita de traficantes armados.'
    },
    en: {
      q: 'Personal possession of small amounts of drugs should be handled as a health issue rather than a jailable crime.',
      plain: 'Asks whether personal drug use should lead to medical support instead of arrest and prison.',
      analogy: 'Like treating addiction with clinics and counseling just as societies handle severe alcohol dependency.',
      agree: 'Stops sending non-violent users to prison and frees police to focus on violent crime.',
      disagree: 'Removing criminal penalties normalizes drug use and fuels illicit demand.',
      agreeEx: 'Portugal’s 2001 decriminalization of personal drug possession paired with health referrals.',
      disagreeEx: 'Zero-tolerance criminal prosecution of any drug possession.',
      note: 'Focuses strictly on personal possession rather than violent trafficking networks.'
    }
  },
  {
    id: 'poder_09', axisId: 'poder', agreePole: 'LEFT', ctxPt: CTX_POD_PT.vigilancia, ctxEn: CTX_POD_EN.vigilancia,
    pt: {
      q: 'O Estado deve controlar com rigor a posse e o porte de armas por civis para reduzir mortes violentas.',
      plain: 'Pergunta se leis rígidas restringindo armas nas mãos de cidadãos tornam a sociedade mais segura.',
      analogy: 'É como restringir quem pode levar objetos cortantes em um estádio lotado para diminuir o risco de tragédias.',
      agree: 'Menos armas circulando diminuem suicídios, acidentes domésticos e impulsos fatais em brigas comuns.',
      disagree: 'Leis restritivas desarmam apenas cidadãos cumpridores da lei, deixando criminosos com vantagem.',
      agreeEx: 'Desarmamento civil rigoroso no Japão, Reino Unido e Austrália após reformas de segurança.',
      disagreeEx: 'Direito amplo ao porte e posse civil garantido nos Estados Unidos e na República Tcheca.',
      note: 'Reflete o equilíbrio entre monopólio estatal da força armada e autodefesa individual armada.'
    },
    en: {
      q: 'The state should strictly regulate or restrict civilian gun ownership to reduce violent deaths.',
      plain: 'Asks whether strict government limits on civilian firearms make communities safer.',
      analogy: 'Like banning dangerous weapons from public venues to lower the odds of impulsive deadly harm.',
      agree: 'Fewer firearms in circulation reduce homicides, suicides, and fatal domestic accidents.',
      disagree: 'Restrictive gun laws disarm law-abiding citizens while leaving armed criminals untouched.',
      agreeEx: 'Strict civilian firearm restrictions in Japan, the UK, and Australia.',
      disagreeEx: 'Broad constitutional rights to own and carry firearms in the US and Czech Republic.',
      note: 'Measures state monopoly on armed force versus armed individual self-defense.'
    }
  },
  {
    id: 'poder_10', axisId: 'poder', agreePole: 'RIGHT', ctxPt: CTX_POD_PT.liberdades, ctxEn: CTX_POD_EN.liberdades,
    pt: {
      q: 'Pessoas que ainda aguardam julgamento final não devem ficar presas preventivamente, salvo quando houver risco concreto de violência ou fuga.',
      plain: 'Pergunta se acusados devem responder em liberdade enquanto não há sentença definitiva, exceto em perigo comprovado.',
      analogy: 'É como só suspender um funcionário antes da sindicância terminar se houver risco claro de que ele destrua provas.',
      agree: 'Garante a presunção de inocência e evita que milhares de inocentes percam emprego e família na cadeia.',
      disagree: 'Soltar acusados até o fim de recursos demorados transmite impunidade e permite que reincidam.',
      agreeEx: 'Limites rígidos à prisão preventiva baseados na presunção de inocência (WJP).',
      disagreeEx: 'Uso amplo de prisões preventivas ou execução penal imediata antes do trânsito em julgado.',
      note: 'Mede peso das garantias processuais individuais contra eficácia repressiva imediata.'
    },
    en: {
      q: 'People awaiting final trial should remain free unless there is concrete evidence of violence risk or flight.',
      plain: 'Asks whether suspects should stay out of jail before conviction unless a real danger or escape risk is proven.',
      analogy: 'Like letting an accused employee keep working during an inquiry unless they are likely to tamper with files.',
      agree: 'Upholds the presumption of innocence so people who may be acquitted do not lose jobs and lives behind bars.',
      disagree: 'Keeping suspects free through years of appeals undermines deterrence and puts victims at risk.',
      agreeEx: 'Strict bail-first pretrial rules grounded in Rule of Law guarantees.',
      disagreeEx: 'Broad pretrial detention laws holding suspects automatically for major charges.',
      note: 'Tests weight given to due process and presumption of innocence versus deterrence.'
    }
  },
  {
    id: 'poder_11', axisId: 'poder', agreePole: 'LEFT', ctxPt: CTX_POD_PT.liberdades, ctxEn: CTX_POD_EN.liberdades,
    pt: {
      q: 'A polícia deve poder dispersar manifestações que bloqueiem vias públicas importantes, mesmo que o protesto não tenha violência física.',
      plain: 'Pergunta se o direito de ir e vir e a ordem urbana devem prevalecer quando um protesto fecha estradas ou ruas essenciais.',
      analogy: 'É como exigir que quem protesta na calçada não feche a entrada da emergência do hospital nem a avenida inteira.',
      agree: 'Garante ambulâncias, trabalhadores e comércio funcionando normalmente sem serem reféns de bloqueios.',
      disagree: 'Protestos só chamam atenção quando causam algum incômodo; dispersar atos pacíficos sufoca o direito de manifestação.',
      agreeEx: 'Leis de ordem pública no Reino Unido e Alemanha exigindo rotas autorizadas e liberando vias principais.',
      disagreeEx: 'Tolerância ampla a ocupações e marchas em vias públicas como expressão civil protegida.',
      note: 'Testa o ponto de equilíbrio entre ordem pública urbana e liberdade de reunião.'
    },
    en: {
      q: 'Police should be allowed to clear protests that block major public roads even if demonstrators remain non-violent.',
      plain: 'Asks whether keeping streets open for traffic and emergency access overrides peaceful road blockades.',
      analogy: 'Like requiring pickets to stay on sidewalks rather than shutting down a bridge during rush hour.',
      agree: 'Protects ambulances, commuters, and workers from having daily life halted by small groups.',
      disagree: 'Disruption is often how peaceful dissent gets heard; clearing quiet sit-ins chills protest rights.',
      agreeEx: 'Public-order statutes clearing major highways and requiring pre-approved march routes.',
      disagreeEx: 'Broad tolerance for disruptive non-violent street demonstrations.',
      note: 'Balances smooth public order against freedom of assembly.'
    }
  },
  {
    id: 'poder_12', axisId: 'poder', agreePole: 'RIGHT', ctxPt: CTX_POD_PT.vigilancia, ctxEn: CTX_POD_EN.vigilancia,
    pt: {
      q: 'O Estado não deveria coletar nem armazenar registros de localização de celulares ou histórico de navegação de cidadãos sem crime comprovado.',
      plain: 'Pergunta se metadados digitais da população inteira devem ser mantidos fora do alcance estatal sem suspeita individual.',
      analogy: 'É como proibir os correios de guardar cópia de quem mandou carta para quem antes de haver qualquer investigação.',
      agree: 'Evita bancos de dados gigantescos vulneráveis a vazamentos e protege a intimidade de milhões de inocentes.',
      disagree: 'Sem guardar registros por alguns meses, crimes planejados semanas antes ficam impossíveis de rastrear depois.',
      agreeEx: 'Decisões do Tribunal de Justiça da UE derrubando retenção indiscriminada de dados de telecom.',
      disagreeEx: 'Leis de retenção obrigatória de registros de conexão por operadoras para uso policial.',
      note: 'Envolve o dilema entre retenção massiva preventiva e coleta apenas após suspeita concreta.'
    },
    en: {
      q: 'Governments should not collect or require storage of phone location logs or browsing records for citizens not linked to a crime.',
      plain: 'Asks whether bulk digital metadata of innocent people should stay uncollected unless tied to an investigation.',
      analogy: 'Like banning the post office from photographing every envelope just in case someone sends an illegal letter later.',
      agree: 'Prevents massive surveillance databases prone to leaks and protects millions of innocent lives.',
      disagree: 'Without brief data retention, investigators cannot trace accomplices weeks after a major crime.',
      agreeEx: 'European Court rulings striking down blanket telecom metadata retention.',
      disagreeEx: 'Mandatory multi-month telecom data retention laws for police inquiries.',
      note: 'Contrasts blanket preventative retention with targeted judicial data orders.'
    }
  },
  {
    id: 'poder_13', axisId: 'poder', agreePole: 'LEFT', ctxPt: CTX_POD_PT.penal, ctxEn: CTX_POD_EN.penal,
    pt: {
      q: 'A redução da idade em que jovens respondem como adultos por crimes graves traz mais justiça e segurança à população.',
      plain: 'Pergunta se menores de idade que cometem crimes violentos graves devem responder em tribunais comuns e prisões mais rígidas.',
      analogy: 'É como aplicar as mesmas regras de responsabilidade quando alguém comete um dano muito grave, independentemente da idade.',
      agree: 'Dá resposta proporcional às vítimas de crimes graves e impede que quadrilhas usem menores como escudo.',
      disagree: 'Colocar adolescentes em presídios comuns bloqueia sua recuperação e aumenta a chance de voltarem ao crime.',
      agreeEx: 'Julgamento em cortes adultas para crimes violentos praticados por adolescentes em vários países.',
      disagreeEx: 'Justiça juvenil separada focada em medidas socioeducativas até 18 anos.',
      note: 'Reflete o peso atribuído à retribuição penal frente à proteção socioeducativa.'
    },
    en: {
      q: 'Lowering the age at which teenagers are tried as adults for serious violent crimes delivers greater justice and safety.',
      plain: 'Asks whether teenagers who commit severe violent crimes should face adult courts rather than juvenile systems.',
      analogy: 'Like applying adult safety penalties whenever a serious harm is intentional, regardless of age.',
      agree: 'Delivers justice to victims and stops gangs from recruiting teenagers to escape adult prison.',
      disagree: 'Sending teenagers into adult jails destroys chances of rehabilitation and boosts repeat crime.',
      agreeEx: 'Adult-court transfer rules for severe teenage felonies in several jurisdictions.',
      disagreeEx: 'Protected juvenile-justice systems keeping minors separate up to age 18.',
      note: 'Weighs retributive accountability against youth rehabilitation.'
    }
  },
  {
    id: 'poder_14', axisId: 'poder', agreePole: 'RIGHT', ctxPt: CTX_POD_PT.liberdades, ctxEn: CTX_POD_EN.liberdades,
    pt: {
      q: 'Os cidadãos devem ter total autonomia sobre o próprio estilo de vida e hábitos privados, desde que não causem dano físico ou financeiro a terceiros.',
      plain: 'Pergunta se o Estado deve ficar fora das escolhas pessoais adultas quando ninguém mais é prejudicado diretamente.',
      analogy: 'É como deixar cada vizinho viver do seu jeito dentro de casa contanto que não faça barulho nem quebre nada fora.',
      agree: 'Preserva a liberdade individual contra o paternalismo estatal que tenta ditar como cada um deve viver.',
      disagree: 'Hábitos individuais destrutivos acabam sobrecarregando famílias, o trabalho e o sistema público pago por todos.',
      agreeEx: 'Princípio do dano de John Stuart Mill limitando coerção estatal apenas ao dano a terceiros.',
      disagreeEx: 'Regulação moral ou sanitária estrita proibindo condutas individuais autodestrutivas.',
      note: 'Foca no princípio liberal de autonomia individual frente ao poder coercitivo do Estado.'
    },
    en: {
      q: 'Adults should enjoy full freedom over private lifestyle choices as long as they cause no direct physical or financial harm to others.',
      plain: 'Asks whether governments should stay out of consenting private habits that do not directly hurt other people.',
      analogy: 'Like letting neighbors live however they please inside their homes as long as they neither endanger nor damage others.',
      agree: 'Protects personal liberty against paternalistic laws micromanaging everyday private life.',
      disagree: 'Self-destructive personal choices eventually strain families, neighborhoods, and shared public services.',
      agreeEx: 'John Stuart Mill’s Harm Principle restricting state force strictly to preventing harm to others.',
      disagreeEx: 'Paternalistic bans regulating private personal habits for collective order.',
      note: 'Captures core civil-libertarian limits on state coercion.'
    }
  },
  {
    id: 'poder_15', axisId: 'poder', agreePole: 'LEFT', ctxPt: CTX_POD_PT.penal, ctxEn: CTX_POD_EN.penal,
    pt: {
      q: 'Policiais em operação contra o crime violento precisam de maior respaldo jurídico para usar a força letal em situações de confronto iminente.',
      plain: 'Pergunta se agentes de segurança devem ter proteção legal mais ampla para reagir rápido sob ameaça, com menor risco de punição posterior.',
      analogy: 'É como dar ao socorrista proteção legal caso uma manobra de emergência tenha risco, para que ele não hesite na hora.',
      agree: 'Dá confiança ao agente na linha de frente para enfrentar criminosos fortemente armados sem hesitação fatal.',
      disagree: 'Ampliar excludentes incentiva disparos prematuros contra inocentes e reduz investigações de abuso policial.',
      agreeEx: 'Doutrinas de imunidade qualificada ampliada e respaldo operacional policial em confrontos.',
      disagreeEx: 'Obrigatoriedade de câmeras corporais e auditoria independente rigorosa em cada disparo policial.',
      note: 'Separa ênfase em autoridade operacional policial do controle estrito do uso da força.'
    },
    en: {
      q: 'Police officers facing violent suspects need stronger legal protection to use lethal force decisively in imminent confrontations.',
      plain: 'Asks whether officers should get wider legal leeway in split-second confrontations versus strict post-incident scrutiny.',
      analogy: 'Like shielding emergency responders from lawsuits so they do not hesitate in life-or-death moments.',
      agree: 'Lets officers confront armed threats decisively without fearing criminal charges over split-second calls.',
      disagree: 'Broad legal shields reduce accountability and raise the risk of lethal errors against innocent civilians.',
      agreeEx: 'Qualified immunity and expanded operational leeway for armed police engagements.',
      disagreeEx: 'Mandatory body cameras and strict independent prosecution of every lethal police shooting.',
      note: 'Measures deference to police authority versus strict external oversight of force.'
    }
  },
  {
    id: 'poder_16', axisId: 'poder', agreePole: 'RIGHT', ctxPt: CTX_POD_PT.liberdades, ctxEn: CTX_POD_EN.liberdades,
    pt: {
      q: 'Os governos devem ser proibidos de usar estados de emergência para suspender direitos básicos como liberdade de locomoção e sigilo de comunicações.',
      plain: 'Pergunta se garantias civis fundamentais devem permanecer intocáveis mesmo em momentos de crise declarada.',
      analogy: 'É como dizer que as regras básicas de segurança do avião não podem ser desligadas mesmo durante turbulência.',
      agree: 'Direitos que podem ser apagados na primeira crise não são direitos reais, apenas concessões temporárias.',
      disagree: 'Em ataques terroristas ou pandemias agudas, restrições rápidas e excepcionais evitam colapso geral.',
      agreeEx: 'Cláusulas constitucionais que vedam suspensão de garantias civis e habeas corpus.',
      disagreeEx: 'Regimes que permitem suspensão temporária de liberdades por decreto emergencial.',
      note: 'Testa a rigidez da proteção às liberdades individuais diante do poder de exceção.'
    },
    en: {
      q: 'Governments should be barred from using emergency powers to suspend basic rights such as free movement and private communications.',
      plain: 'Asks whether core civil liberties must stay untouchable even when authorities declare a national emergency.',
      analogy: 'Like keeping fundamental safety brakes locked in place even when turbulence hits.',
      agree: 'Rights that disappear whenever officials declare an emergency are merely temporary permissions.',
      disagree: 'Severe disasters, terror threats, or pandemics sometimes require brief emergency restrictions to save lives.',
      agreeEx: 'Non-derogable constitutional rights clauses barring suspension of basic civil liberties.',
      disagreeEx: 'Broad emergency-act frameworks allowing suspension of movement and privacy.',
      note: 'Tests how fiercely individual liberties constrain executive emergency power.'
    }
  },
  {
    id: 'poder_17', axisId: 'poder', agreePole: 'LEFT', ctxPt: CTX_POD_PT.vigilancia, ctxEn: CTX_POD_EN.vigilancia,
    pt: {
      q: 'O Estado deve manter um cadastro nacional biométrico unificado de todos os moradores para agilizar investigações e combater fraudes.',
      plain: 'Pergunta se bancos centrais públicos com impressões digitais e biometria de toda a população trazem mais benefícios do que riscos.',
      analogy: 'É como exigir crachá digital único para entrar em qualquer prédio público e banco, evitando falsidade ideológica.',
      agree: 'Reduz golpes de identidade, facilita serviços públicos digitais e acelera identificação criminal.',
      disagree: 'Um vazamento ou abuso governamental dessa base biométrica cria controle total irreversível sobre cada pessoa.',
      agreeEx: 'Cadastros biométricos nacionais abrangentes como o sistema Aadhaar na Índia.',
      disagreeEx: 'Recusa histórica de documentos únicos biométricos centralizados em países anglo-saxões.',
      note: 'O debate opõe eficiência antifraude e identificação policial ao risco de controle centralizado irreversível.'
    },
    en: {
      q: 'The state should maintain a unified national biometric registry of all residents to fight fraud and speed up investigations.',
      plain: 'Asks whether a central biometric ID database (fingerprints/faces) for every resident brings more safety than privacy risk.',
      analogy: 'Like linking one mandatory biometric key to every public service and bank account to stop impersonation.',
      agree: 'Cuts identity theft, simplifies public services, and helps police identify suspects rapidly.',
      disagree: 'A single central biometric database creates irreversible surveillance risks if leaked or abused.',
      agreeEx: 'Comprehensive national biometric IDs such as India’s Aadhaar system.',
      disagreeEx: 'Rejection of mandatory national biometric registries in jurisdictions prioritizing privacy.',
      note: 'Weighs anti-fraud and investigative efficiency against irreversible surveillance risk.'
    }
  },
  {
    id: 'poder_18', axisId: 'poder', agreePole: 'RIGHT', ctxPt: CTX_POD_PT.penal, ctxEn: CTX_POD_EN.penal,
    pt: {
      q: 'Provas obtidas pela polícia sem autorização judicial válida devem ser sempre descartadas no tribunal, mesmo que apontem para um crime grave.',
      plain: 'Pergunta se o tribunal deve anular provas ilegais para punir abusos policiais ou aceitá-las para condenar culpados.',
      analogy: 'É como o juiz anular um lance válido no futebol porque houve falta grave no início da jogada.',
      agree: 'Sem punição processual, policiais ignorariam mandados judiciais o tempo todo sabendo que a prova valeria depois.',
      disagree: 'Soltar culpados comprovados por um erro técnico de papelada gera sensação de impunidade na população.',
      agreeEx: 'Regra de exclusão estrita ("frutos da árvore envenenada") no direito constitucional moderno.',
      disagreeEx: 'Admissibilidade flexível de provas materiais para priorizar a condenação penal.',
      note: 'É um dos testes mais clássicos do dilema entre garantismo processual e eficiência punitiva.'
    },
    en: {
      q: 'Evidence obtained by police without a valid warrant should always be thrown out in court, even if it points to a serious crime.',
      plain: 'Asks whether courts must exclude illegally gathered evidence to restrain police, or admit it to convict offenders.',
      analogy: 'Like disqualifying a winning lap if the car skipped a mandatory safety check beforehand.',
      agree: 'Without strict exclusion, police would ignore warrant rules knowing evidence would still hold up in court.',
      disagree: 'Letting obviously guilty criminals walk free over technical mistakes outrages victims and weakens deterrence.',
      agreeEx: 'Strict exclusionary rules ("fruit of the poisonous tree") protecting Fourth Amendment and due-process rights.',
      disagreeEx: 'Good-faith or crime-control exceptions allowing unlawfully gathered physical evidence at trial.',
      note: 'A classic benchmark separating strict due-process safeguards from crime-control priority.'
    }
  },
  {
    id: 'poder_19', axisId: 'poder', agreePole: 'LEFT', ctxPt: CTX_POD_PT.penal, ctxEn: CTX_POD_EN.penal,
    pt: {
      q: 'Presos condenados por crimes graves devem perder direitos políticos e ser obrigados a trabalhar para custear parte de sua estadia.',
      plain: 'Pergunta se quem cumpre pena por crimes graves deve ter dever obrigatório de trabalho e suspensão de voto.',
      analogy: 'É como exigir que quem causou um prejuízo grave trabalhe para ressarcir parte do custo enquanto está afastado.',
      agree: 'Alivia o custo para o pagador de impostos, ensina rotina produtiva e reforça a responsabilidade pelo ato cometido.',
      disagree: 'Trabalho prisional forçado favorece abusos baratos e excluir presos do voto dificulta o retorno à cidadania.',
      agreeEx: 'Suspensão de voto e trabalho prisional obrigatório presentes em sistemas penais rigorosos.',
      disagreeEx: 'Manutenção de direitos civis e trabalho estritamente remunerado/voluntário em prisões europeias.',
      note: 'Separa justiça retributiva/disciplinar da visão de preservação plena de direitos cívicos.'
    },
    en: {
      q: 'Convicts serving sentences for serious crimes should lose voting rights during prison and work to help cover prison costs.',
      plain: 'Asks whether felony prisoners should perform mandatory prison labor and temporarily lose political voting rights.',
      analogy: 'Like requiring someone who caused serious damage to work toward covering upkeep while serving their penalty.',
      agree: 'Reduces burden on taxpayers, teaches daily discipline, and underscores accountability.',
      disagree: 'Compulsory prison labor invites exploitation and stripping voting rights hampers civic reintegration.',
      agreeEx: 'Felony disenfranchisement and mandatory work programs in stricter penal systems.',
      disagreeEx: 'Preserved prisoner voting rights and strictly voluntary paid work in several European nations.',
      note: 'Distinguishes retributive prison discipline from rights-preserving rehabilitation.'
    }
  },
  {
    id: 'poder_20', axisId: 'poder', agreePole: 'RIGHT', ctxPt: CTX_POD_PT.liberdades, ctxEn: CTX_POD_EN.liberdades,
    pt: {
      q: 'Qualquer cidadão deve poder navegar na internet de forma anônima sem precisar vincular seu documento oficial a redes sociais ou sites.',
      plain: 'Pergunta se o anonimato online deve continuar protegido ou se plataformas devem exigir CPF/identidade real de cada usuário.',
      analogy: 'É como poder entrar numa praça ou livraria sem precisar mostrar carteira de identidade na entrada.',
      agree: 'Anonimato protege dissidentes políticos, denunciantes de corrupção, minorias e privacidade cotidiana.',
      disagree: 'Anonimato total facilita calúnias, fraudes digitais, assédio coordenado e perfis falsos em eleições.',
      agreeEx: 'Defesa jurídica do anonimato digital na internet aberta e privacidade de registro.',
      disagreeEx: 'Leis de verificação obrigatória de identidade real em redes sociais adotadas em países autoritários.',
      note: 'Investigações judiciais podem identificar crimes graves sem acabar com o anonimato de milhões de usuários.'
    },
    en: {
      q: 'Every citizen should be free to browse and speak online anonymously without linking government ID to websites or social accounts.',
      plain: 'Asks whether online anonymity should stay protected rather than requiring real-name government ID verification.',
      analogy: 'Like visiting a public square or bookstore without handing over your passport at the door.',
      agree: 'Protects whistleblowers, political dissidents, vulnerable minorities, and everyday privacy.',
      disagree: 'Anonymity shields online scams, coordinated harassment, and fake bot campaigns.',
      agreeEx: 'Legal protection for online anonymity in open internet democracies.',
      disagreeEx: 'Mandatory real-name government ID registration laws for social platforms.',
      note: 'Targeted warrants can pursue specific online crimes without ending routine anonymity.'
    }
  }
]);
