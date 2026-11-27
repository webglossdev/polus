/**
 * Polus (12 Axes) — Group 3: Economia, Controle & Comércio (60 universal items)
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */
import { buildItems } from './sources.mjs';

const CTX_ECO_PT = {
  servicos: {
    brasil: 'No Brasil, saúde (SUS) e universidades públicas gratuitas convivem com ampla rede privada de planos de saúde e ensino pago.',
    'estados-unidos': 'Nos EUA, predominam seguros privados e empréstimos estudantis, enquanto programas como Medicare atendem idosos e baixa renda.',
    portugal: 'Em Portugal, o Serviço Nacional de Saúde e escolas públicas asseguram acesso universal financiado por impostos.',
    'reino-unido': 'No Reino Unido, o NHS oferece atendimento público gratuito financiado por tributos gerais desde 1948.',
    europa: 'Na União Europeia, países nórdicos mantêm amplo Estado de bem-estar social universal financiado por impostos elevados.',
    'america-latina': 'Na América Latina, debates contrapõem expansão de redes públicas gratuitas a parcerias ou vales para atendimento privado.',
    global: 'Governos decidem se saúde, educação e previdência devem ser garantias públicas universais ou serviços comprados no setor privado.'
  },
  estatais: {
    brasil: 'No Brasil, discute-se privatização versus manutenção estatal de empresas estratégicas de energia, saneamento e bancos públicos.',
    'estados-unidos': 'Nos EUA, quase toda energia, bancos e transporte são privados, com raras estatais como o serviço postal.',
    portugal: 'Em Portugal, grandes setores como telecomunicações e parte da energia foram privatizados, mantendo estatal de transporte ferroviário e água.',
    'reino-unido': 'No Reino Unido, privatizações dos anos 1980 em ferrovias e água ainda geram forte debate sobre reestatização vs. eficiência privada.',
    europa: 'Na França, a EDF energética permanece estatal, enquanto Alemanha e Países Baixos combinam concessões privadas e empresas municipais.',
    'america-latina': 'Empresas estatais de petróleo e mineração no México, Chile e Brasil estão no centro das disputas fiscais e desenvolvimentistas.',
    global: 'O dilema avalia se setores essenciais funcionam melhor como patrimônio público estatal ou sob gestão privada concorrencial.'
  },
  impostos: {
    brasil: 'No Brasil, grande parte dos tributos recai sobre o consumo (pesando nos mais pobres), abrindo debate sobre taxar mais altas rendas e lucros.',
    'estados-unidos': 'Nos EUA, o debate gira entre cortes tributários para estimular empresas versus alíquotas mais altas para bilionários e corporações.',
    portugal: 'Em Portugal, o IRS progressivo cobra percentuais crescentes sobre rendas altas para financiar serviços públicos.',
    'reino-unido': 'No Reino Unido, discute-se quanto tributar ganhos de capital e grandes fortunas versus atrair investimentos com impostos menores.',
    europa: 'Países nórdicos combinam impostos elevados para todos com alíquotas sobre lucros competitivas para manter inovação.',
    'america-latina': 'Reformas fiscais na região debatem ampliar imposto progressivo sobre renda e patrimônio para reduzir desigualdade.',
    global: 'Define se o Estado deve tributar mais os mais ricos para redistribuir renda ou manter impostos baixos para premiar crescimento e poupança.'
  }
};

const CTX_ECO_EN = {
  servicos: {
    brasil: 'In Brazil, universal free public healthcare and universities operate alongside large private health insurance and private college markets.',
    'estados-unidos': 'In the US, private healthcare insurance and tuition loans dominate alongside public programs like Medicare and Medicaid.',
    portugal: 'In Portugal, the universal SNS health service and public schools are tax-funded for all residents.',
    'reino-unido': 'In the UK, the tax-funded NHS guarantees free medical care at the point of use across all income levels.',
    europa: 'Across Europe, Nordic nations fund comprehensive cradle-to-grave public welfare through broad taxation.',
    'america-latina': 'Across Latin America, debates contrast expanding universal public systems against private-voucher partnerships.',
    global: 'Countries decide whether health, education, and pensions should be tax-funded universal rights or mostly private services.'
  },
  estatais: {
    brasil: 'In Brazil, political debate centers on keeping or privatizing public energy utilities, water companies, and state banks.',
    'estados-unidos': 'In the US, utilities, airlines, and banking are overwhelmingly private, aside from entities like the Postal Service.',
    portugal: 'Portugal privatized telecoms and power generation while retaining public water utilities and rail infrastructure.',
    'reino-unido': 'In the UK, 1980s privatizations of water and rail keep fueling active debate over efficiency versus public ownership.',
    europa: 'France retains state ownership of core nuclear utility EDF, whereas Germany mixes municipal utilities with private competition.',
    'america-latina': 'State oil and mining enterprises in Chile, Mexico, and Brazil remain central political battlegrounds.',
    global: 'Debates weigh running natural monopolies and strategic sectors as state enterprises versus competitive private firms.'
  },
  impostos: {
    brasil: 'In Brazil, heavy sales taxes weigh heavily on lower incomes, fueling debate over raising progressive income and wealth taxes.',
    'estados-unidos': 'In the US, parties clash over corporate tax cuts to boost investment versus higher top rates on wealth and capital gains.',
    portugal: 'Portugal uses steeply progressive income tax brackets to fund social protection and public services.',
    'reino-unido': 'UK fiscal debates balance raising capital-gains taxes for public services against keeping tax burdens competitive.',
    europa: 'Nordic states pair high broad consumption and income taxes with universal services and pro-business corporate rates.',
    'america-latina': 'Fiscal reforms debate higher progressive taxes on top wealth and inheritances to lower extreme inequality.',
    global: 'The trade-off balances higher progressive taxation for redistribution against lower taxes to spur private investment.'
  }
};

const CTX_CON_PT = {
  mercado: {
    brasil: 'No Brasil, debate-se a reforma regulatória para abrir empresas mais rápido versus regras de proteção contra monopólios e abusos.',
    'estados-unidos': 'Nos EUA, o modelo dá ampla liberdade empresarial e contratação flexível, sujeita sobretudo a leis antitruste e mercado aberto.',
    portugal: 'Em Portugal, regras da União Europeia combinam mercado concorrencial com forte proteção trabalhista e regulação setorial.',
    'reino-unido': 'No Reino Unido, ambiente de negócios ágil convive com reguladores independentes de energia, bancos e concorrência.',
    europa: 'Na UE, o mercado único protege livre concorrência com regulação intensa de padrões de segurança, ambiente e trabalho.',
    'america-latina': 'Países como Chile priorizam mercados desregulados e abertura, enquanto vizinhos adotam forte controle estatal de preços e câmbio.',
    global: 'Contrapõe planejamento estatal, controle de preços e proteção trabalhista rígida à livre formação de preços e desburocratização.'
  },
  trabalho_juros: {
    brasil: 'No Brasil, a autonomia do Banco Central e a flexibilidade das leis trabalhistas (CLT vs. terceirização) são pautas centrais.',
    'estados-unidos': 'Nos EUA, contratos "at-will" permitem contratação e demissão rápidas, e o Federal Reserve define juros sem interferência direta da Casa Branca.',
    portugal: 'Em Portugal, o Código do Trabalho limita demissões sem justa causa e o Banco Central Europeu fixa os juros com independência.',
    'reino-unido': 'No Reino Unido, o Banco da Inglaterra atua com mandato independente contra a inflação desde 1997.',
    europa: 'Países nórdicos adotam a "flexissegurança": demissão simples para empresas combinada com seguro-desemprego forte e requalificação.',
    'america-latina': 'Controles de preços e juros subsidiados em crises inflacionárias opõem economistas heterodoxos e ortodoxos em toda a região.',
    global: 'Decide quem regula salários, contratos e taxas de juros: negociação livre e bancos centrais autônomos ou planejamento governamental.'
  }
};

const CTX_CON_EN = {
  mercado: {
    brasil: 'In Brazil, policymakers debate cutting business red tape versus keeping strict consumer, credit, and industrial regulations.',
    'estados-unidos': 'In the US, light business regulation and free price formation dominate, overseen mostly by antitrust and financial watchdogs.',
    portugal: 'Portugal combines EU single-market competition with robust labor and sectoral regulation.',
    'reino-unido': 'In the UK, fast business formation sits alongside independent utility and competition regulators.',
    europa: 'The European Single Market blends open market competition with detailed labor, product, and digital rules.',
    'america-latina': 'Chile favors open market pricing while neighbors often intervene directly in utility rates and currency markets.',
    global: 'Contrasts state planning, price controls, and tight regulation against free pricing and deregulation.'
  },
  trabalho_juros: {
    brasil: 'In Brazil, central bank independence and labor-contract flexibility stand at the heart of economic policy debates.',
    'estados-unidos': 'In the US, flexible at-will hiring is standard and the Federal Reserve sets interest rates independently of politicians.',
    portugal: 'Portugal protects open-ended labor contracts while the independent European Central Bank sets monetary policy.',
    'reino-unido': 'The Bank of England has set interest rates independently of ministers since 1997.',
    europa: 'Denmark’s "flexicurity" combines easy hiring/firing for firms with generous public unemployment support and job retraining.',
    'america-latina': 'Price freezes and directed state credit regularly divide planners and free-market economists across the region.',
    global: 'Decides whether wages, prices, and interest rates follow free markets and independent central banks or state planning.'
  }
};

const CTX_COM_PT = {
  tarifas: {
    brasil: 'No Brasil, tarifas médias de importação elevadas protegem a indústria doméstica, mas encarecem eletrônicos, máquinas e insumos importados.',
    'estados-unidos': 'Nos EUA, tarifas sobre aço, veículos elétricos e chips tornaram-se centrais para reindustrializar cadeias domésticas.',
    portugal: 'Como integrante da União Europeia, Portugal opera sem tarifas dentro do bloco europeu e segue a tarifa externa comum.',
    'reino-unido': 'Após o Brexit, o Reino Unido negocia acordos próprios de livre comércio reduzindo tarifas com parceiros do Pacífico e EUA.',
    europa: 'A UE mantém livre comércio interno total, combinando tarifas seletivas contra subsídios externos desleais em carros e aço.',
    'america-latina': 'O contraste é visível entre o Chile (tarifas próximas de zero com dezenas de acordos) e blocos mais fechados no Cone Sul.',
    global: 'Escolhe entre proteger fábricas e empregos locais com tarifas altas ou baratear produtos ao consumidor abrindo o comércio.'
  },
  globalizacao: {
    brasil: 'No Brasil, debate-se acordos comerciais amplos (como UE-Mercosul) frente ao receio de perda de espaço da indústria nacional.',
    'estados-unidos': 'Nos EUA, cadeias globais de suprimento enfrentam políticas de "reshoring" para trazer produção estratégica de volta ao território.',
    portugal: 'Como economia pequena aberta, Portugal depende fortemente de exportações, turismo e cadeias integradas europeias.',
    'reino-unido': 'Londres apoia historicamente livre fluxo de capitais financeiros e serviços globais sem barreiras nacionais.',
    europa: 'Economias exportadoras como Alemanha e Países Baixos defendem regras globais abertas da OMC com cadeias produtivas integradas.',
    'america-latina': 'Países produtores de matérias-primas debatem se livre comércio beneficia o consumidor ou trava a industrialização local.',
    global: 'Define se a economia nacional deve integrar-se profundamente em cadeias globais abertas ou priorizar autossuficiência interna.'
  }
};

const CTX_COM_EN = {
  tarifas: {
    brasil: 'In Brazil, relatively high import tariffs shield domestic factories while raising retail prices on imported electronics and machinery.',
    'estados-unidos': 'In the US, tariffs on steel, semiconductors, and electric vehicles aim to rebuild strategic domestic supply chains.',
    portugal: 'Within the EU Single Market, Portugal trades tariff-free across Europe under a shared external tariff.',
    'reino-unido': 'Post-Brexit UK pursues lower bilateral tariffs through new trade agreements across the Pacific and North America.',
    europa: 'The EU combines internal zero-tariff trade with targeted anti-subsidy duties on select imports.',
    'america-latina': 'Chile’s near-zero tariffs and wide free-trade pacts contrast sharply with higher protectionist walls in neighboring states.',
    global: 'Balances protecting home factories with tariffs against lowering everyday consumer prices through open trade.'
  },
  globalizacao: {
    brasil: 'Brazil debates signing broad trade pacts (such as EU-Mercosur) against fears of domestic industrial contraction.',
    'estados-unidos': 'US policy increasingly stresses reshoring critical medicine, chip, and energy manufacturing inside national borders.',
    portugal: 'As a smaller open economy, Portugal depends heavily on exports, tourism, and integrated European value chains.',
    'reino-unido': 'London historically backs open cross-border capital and service flows.',
    europa: 'Export-driven hubs like Germany and the Netherlands champion strong open WTO trade rules.',
    'america-latina': 'Commodity exporters debate whether free trade helps consumers or holds back domestic industrial upgrading.',
    global: 'Asks whether the nation should integrate deeply into global supply chains or prioritize domestic self-reliance.'
  }
};

export const GROUP_3 = buildItems([
  // ── ECONOMIA (20: odd=LEFT/Público, even=RIGHT/Privado) ──
  {
    id: 'economia_01', axisId: 'economia', agreePole: 'LEFT', ctxPt: CTX_ECO_PT.impostos, ctxEn: CTX_ECO_EN.impostos,
    pt: {
      q: 'Pessoas com rendas e patrimônios muito altos devem pagar alíquotas proporcionais de imposto bem maiores do que a maioria da população.',
      plain: 'Pergunta se quem ganha ou possui muito mais riqueza deve contribuir com percentual maior de impostos para financiar o bem comum e reduzir desigualdades.',
      analogy: 'É como dividir a conta de um mutirão do bairro fazendo quem tem dez vezes mais renda pagar uma fatia maior que quem ganha o salário básico.',
      agree: 'Tributação progressiva reduz desigualdades extremas e financia educação e saúde para todos sem pesar tanto nos mais pobres.',
      disagree: 'Impostos pesados demais sobre sucesso financeiro desestimulam investimentos, levam capitais para fora e geram menos empregos.',
      agreeEx: 'Tributação progressiva de renda nos países nórdicos e alíquotas marginais altas do pós-guerra (FGV IBRE).',
      disagreeEx: 'Alíquotas únicas baixas ("flat tax") adotadas na Estônia e em jurisdições de baixo imposto.',
      note: 'Diferencia sistemas progressivos de modelos de taxa única ou carga baixa.'
    },
    en: {
      q: 'People with very high incomes and large fortunes should pay significantly higher tax rates than the rest of the population.',
      plain: 'Asks whether top earners and large fortunes should pay a larger percentage in tax to fund services and curb inequality.',
      analogy: 'Like splitting a neighborhood project cost so families earning ten times more pay a larger percentage than minimum-wage earners.',
      agree: 'Progressive taxes curb extreme wealth concentration and fund schools and hospitals without squeezing lower earners.',
      disagree: 'Heavy taxes on high earners and capital discourage investment, drive talent abroad, and shrink job creation.',
      agreeEx: 'Steeply progressive income taxes in Nordic welfare states (OECD / FGV IBRE).',
      disagreeEx: 'Low flat-rate income taxes in Estonia and low-tax jurisdictions.',
      note: 'Separates progressive fiscal redistribution from flat or low-tax growth models.'
    }
  },
  {
    id: 'economia_02', axisId: 'economia', agreePole: 'RIGHT', ctxPt: CTX_ECO_PT.servicos, ctxEn: CTX_ECO_EN.servicos,
    pt: {
      q: 'Serviços públicos como saúde, escolas e previdência funcionam com mais eficiência quando prestados por empresas privadas em concorrência.',
      plain: 'Pergunta se clínicas, ensino e aposentadoria tendem a entregar melhor qualidade sob gestão privada competitiva do que estatal direta.',
      analogy: 'É como preferir escolher entre vários restaurantes e oficinas concorrentes em vez de ter apenas um refeitório oficial único.',
      agree: 'Concorrência incentiva atendimento rápido, redução de filas e inovação constante para atrair e manter usuários.',
      disagree: 'Lucro privado prioriza quem pode pagar mais e exclui famílias de baixa renda ou regiões menos rentáveis.',
      agreeEx: 'Parcerias privadas com vales de escolha escolar e seguradoras competitivas na Suíça e Países Baixos.',
      disagreeEx: 'Serviços diretamente públicos gratuitos como o NHS britânico e universidades públicas gratuitas.',
      note: 'Mesmo defensores da prestação privada costumam debater se famílias pobres devem receber auxílio estatal para pagar.'
    },
    en: {
      q: 'Services such as healthcare, schooling, and pensions work more efficiently when delivered by competing private providers.',
      plain: 'Asks whether competitive private schools, clinics, and funds deliver better service quality than state monopolies.',
      analogy: 'Like choosing among competing neighborhood bakeries and clinics rather than relying on one official city outlet.',
      agree: 'Competition rewards faster care, innovation, and customer service while cutting bureaucratic waste.',
      disagree: 'Profit-driven providers cherry-pick wealthy clients and leave rural or low-income families behind.',
      agreeEx: 'Regulated competing private insurers in Switzerland and school-choice vouchers.',
      disagreeEx: 'Direct tax-funded public systems such as the UK’s NHS and public school networks.',
      note: 'Pro-private models can still include public vouchers for low-income households.'
    }
  },
  {
    id: 'economia_03', axisId: 'economia', agreePole: 'LEFT', ctxPt: CTX_ECO_PT.servicos, ctxEn: CTX_ECO_EN.servicos,
    pt: {
      q: 'O acesso gratuito à saúde e ao ensino superior público deve ser garantido a todo cidadão e custeado por impostos gerais.',
      plain: 'Pergunta se hospitais e universidades públicos gratuitos para todos são um dever do Estado financiado pela arrecadação.',
      analogy: 'É como financiar iluminação e corpo de bombeiros pelos impostos de todos para que ninguém pague na hora de precisar.',
      agree: 'Impede que famílias quebrem financeiramente por doença grave e garante mobilidade social pelo talento, não pela renda dos pais.',
      disagree: 'Sistemas universais gratuitos elevam impostos para todos e frequentemente subsidiam famílias ricas com dinheiro de todos.',
      agreeEx: 'Sistemas públicos universais gratuitos na Alemanha, países nórdicos e Brasil.',
      disagreeEx: 'Sistemas baseados em seguros privados pagos e mensalidades universitárias com financiamento bancário.',
      note: 'Mede apoio à provisão universal financiada pelo orçamento público.'
    },
    en: {
      q: 'Free access to public healthcare and higher education should be guaranteed to every citizen through general taxation.',
      plain: 'Asks whether universal free medical care and university education should be tax-funded rights for everyone.',
      analogy: 'Like paying for firefighters and streetlights through shared taxes so nobody faces a bill at the emergency door.',
      agree: 'Stops medical bills from bankrupting families and opens university doors by merit rather than parental wealth.',
      disagree: 'Universal free programs require high taxes across society and often subsidize affluent students at everyone’s expense.',
      agreeEx: 'Tax-funded universal healthcare and free public universities in Germany and the Nordics.',
      disagreeEx: 'Private health insurance and fee-based higher education financed via student loans.',
      note: 'Measures commitment to universal tax-funded public services.'
    }
  },
  {
    id: 'economia_04', axisId: 'economia', agreePole: 'RIGHT', ctxPt: CTX_ECO_PT.estatais, ctxEn: CTX_ECO_EN.estatais,
    pt: {
      q: 'Empresas estatais de energia, bancos, transportes e telecomunicações deveriam ser privatizadas para ganhar eficiência e cortar despesas públicas.',
      plain: 'Pergunta se companhias hoje controladas pelo governo funcionariam melhor sob propriedade privada.',
      analogy: 'É como passar a administração de uma fábrica ou frota para donos privados que arriscam o próprio capital se der prejuízo.',
      agree: 'Afasta nomeações políticas partidárias, atrai capital privado para investimentos e alivia rombos pagos pelo contribuinte.',
      disagree: 'Monopólios naturais essenciais nas mãos de acionistas privados priorizam lucros e tarifas caras no lugar de atender áreas pobres.',
      agreeEx: 'Onda ampla de privatizações de telecomunicações e energia no Reino Unido e Chile.',
      disagreeEx: 'Manutenção de estatais estratégicas de energia e bancos públicos em países europeus e emergentes.',
      note: 'Distingue propriedade pública direta de concessão privada regulada.'
    },
    en: {
      q: 'State-owned enterprises in energy, banking, transport, and telecoms should be privatized to improve efficiency and curb public spending.',
      plain: 'Asks whether government-owned commercial companies perform better when sold to private investors.',
      analogy: 'Like handing a fleet or utility to private owners who lose their own money if operations waste resources.',
      agree: 'Cuts political patronage, brings private investment capital, and shields taxpayers from bailouts.',
      disagree: 'Private owners of essential monopolies hike tariffs and cut service to unprofitable rural areas.',
      agreeEx: 'Broad utility and telecom privatizations in the UK and Chile.',
      disagreeEx: 'Retention of public energy utilities and development banks across several European and emerging economies.',
      note: 'Separates direct state ownership from regulated private ownership.'
    }
  },
  {
    id: 'economia_05', axisId: 'economia', agreePole: 'LEFT', ctxPt: CTX_ECO_PT.impostos, ctxEn: CTX_ECO_EN.impostos,
    pt: {
      q: 'O Estado tem o dever ativo de reduzir a distância econômica entre os mais ricos e os mais pobres por meio de transferências sociais.',
      plain: 'Pergunta se diminuir a desigualdade de renda é uma responsabilidade central da política econômica do governo.',
      analogy: 'É como garantir um piso mínimo digno na comunidade para que nenhuma criança comece a corrida da vida descalça.',
      agree: 'Desigualdade extrema trava a economia, reduz oportunidades para jovens talentosos e desagrega a paz social.',
      disagree: 'O foco deve ser gerar riqueza e empregos para elevar o padrão dos mais pobres, não igualar resultados tirando de quem produz.',
      agreeEx: 'Programas amplos de transferência e seguridade redistributiva avaliados pela OECD.',
      disagreeEx: 'Políticas liberais clássicas centradas apenas no crescimento econômico e igualdade formal perante a lei.',
      note: 'Reflete a prioridade dada à redistribuição de resultados versus criação livre de riqueza.'
    },
    en: {
      q: 'The state has an active duty to narrow the gap between the rich and the poor through taxes and social transfers.',
      plain: 'Asks whether shrinking income inequality is a primary goal of government economic policy.',
      analogy: 'Like building a solid community floor so no child starts the race of life without shoes or proper meals.',
      agree: 'Extreme inequality wastes human talent, weakens consumer demand, and strains social cohesion.',
      disagree: 'Policy should focus on creating growth and opportunity that lift everyone up, not penalizing high achievers.',
      agreeEx: 'Redistributive tax-and-transfer models measured by OECD inequality reductions.',
      disagreeEx: 'Pro-growth low-tax frameworks focused on expanding total wealth rather than equalizing incomes.',
      note: 'Measures commitment to active fiscal redistribution.'
    }
  },
  {
    id: 'economia_06', axisId: 'economia', agreePole: 'RIGHT', ctxPt: CTX_ECO_PT.impostos, ctxEn: CTX_ECO_EN.impostos,
    pt: {
      q: 'Impostos menores para empresas e pessoas físicas geram mais crescimento e riqueza compartilhada do que ampliar programas de gastos estatais.',
      plain: 'Pergunta se deixar mais dinheiro na mão de trabalhadores e empresas produz mais prosperidade do que aumentar o orçamento do governo.',
      analogy: 'É como deixar o dinheiro circulando diretamente nas compras e reformas das famílias e lojas em vez de passar pelo caixa público.',
      agree: 'Pessoas e empreendedores investem melhor o próprio dinheiro do que burocratas escolhendo projetos em gabinetes.',
      disagree: 'Cortes de impostos reduzem verba para infraestrutura e pesquisa pública, beneficiando mais o topo da renda.',
      agreeEx: 'Reformas pró-crescimento com corte de impostos corporativos na Irlanda e Estônia.',
      disagreeEx: 'Modelo fiscal nórdico de carga tributária alta sustentando serviços públicos de alta qualidade.',
      note: 'Captura a aposta clássica na alocação privada frente ao gasto estatal.'
    },
    en: {
      q: 'Lower taxes on businesses and individuals generate more growth and prosperity than expanding government spending programs.',
      plain: 'Asks whether keeping money in private hands builds a stronger economy than growing public budgets.',
      analogy: 'Like letting families and local shops invest their own earnings directly rather than routing wealth through city hall.',
      agree: 'Individuals and business owners invest their own money far more efficiently than distant ministries.',
      disagree: 'Tax cuts starve schools, transit, and research while mainly enriching shareholders and top earners.',
      agreeEx: 'Low corporate tax growth models in Ireland and Estonia.',
      disagreeEx: 'High-tax Nordic systems funding high-quality universal public infrastructure.',
      note: 'Tests belief in private capital allocation over public expenditure.'
    }
  },
  {
    id: 'economia_07', axisId: 'economia', agreePole: 'LEFT', ctxPt: CTX_ECO_PT.estatais, ctxEn: CTX_ECO_EN.estatais,
    pt: {
      q: 'Recursos naturais estratégicos, como água, grandes redes elétricas e reservas minerais, devem permanecer sob controle público.',
      plain: 'Pergunta se bens essenciais da natureza e monopólios físicos básicos devem pertencer à coletividade em vez de grupos privados.',
      analogy: 'É como manter o poço artesiano e a caixa-d’água central do condomínio como propriedade de todos, sem vendê-los a um único morador.',
      agree: 'Garante abastecimento mesmo em áreas remotas e retém os lucros estratégicos para financiar o desenvolvimento nacional.',
      disagree: 'Gestão estatal tende a sofrer falta de investimento, cabide de empregos e interferência política nas tarifas.',
      agreeEx: 'Propriedade pública da água e energia estratégica na França, Noruega (Equinor) e Costa Rica.',
      disagreeEx: 'Concessão e privatização completa de água e redes elétricas no Reino Unido e Chile.',
      note: 'Avalia propriedade coletiva/pública de bens essenciais e recursos naturais.'
    },
    en: {
      q: 'Strategic natural resources and essential monopolies such as water systems, power grids, and mineral wealth should stay under public ownership.',
      plain: 'Asks whether vital natural resources and core utilities belong in public hands rather than private ownership.',
      analogy: 'Like keeping the town’s main well and water tower owned by everyone instead of selling them to one private firm.',
      agree: 'Keeps strategic wealth serving citizens and guarantees supply to remote communities.',
      disagree: 'State-run utilities often suffer underinvestment, political staffing, and inefficient tariff politics.',
      agreeEx: 'Public ownership of water and strategic energy wealth in Norway and France.',
      disagreeEx: 'Fully privatized water and utility models in England and Chile.',
      note: 'Tests public ownership of core natural monopolies and strategic resources.'
    }
  },
  {
    id: 'economia_08', axisId: 'economia', agreePole: 'RIGHT', ctxPt: CTX_ECO_PT.servicos, ctxEn: CTX_ECO_EN.servicos,
    pt: {
      q: 'Cada trabalhador deveria acumular sua própria poupança privada de aposentadoria, em vez de depender de um fundo estatal único.',
      plain: 'Pergunta se a previdência funciona melhor com contas individuais investidas no mercado ou com repartição pública solidária.',
      analogy: 'É como cada pessoa guardar sua própria reserva numa poupança pessoal em vez de pagar um caixa único esperando a próxima geração contribuir.',
      agree: 'Protege contra o envelhecimento populacional que quebra sistemas públicos e garante ao trabalhador a posse do próprio saldo.',
      disagree: 'Taxas administrativas financeiras e crises de bolsa podem corroer a pensão de quem trabalhou a vida toda.',
      agreeEx: 'Previdência de capitalização individual adotada na Austrália (Superannuation) e Suíça (2º pilar).',
      disagreeEx: 'Sistemas públicos de repartição solidária garantidos pelo Estado na França e Alemanha.',
      note: 'Distingue capitalização individual privada do modelo solidário de repartição estatal.'
    },
    en: {
      q: 'Each worker should build their own private retirement savings account instead of relying mainly on a single state pension fund.',
      plain: 'Asks whether personal funded retirement accounts work better than a pay-as-you-go public state pension.',
      analogy: 'Like keeping your own retirement savings jar rather than paying into a communal fund hoping future workers cover your share.',
      agree: 'Shields pensions from aging demographics and gives workers direct ownership over their savings.',
      disagree: 'Stock market crashes and private fund fees can wipe out retirees’ income after decades of work.',
      agreeEx: 'Mandatory private individual pension accounts in Australia (Superannuation) and Switzerland.',
      disagreeEx: 'Public pay-as-you-go solidary pension systems in Germany and France.',
      note: 'Contrasts private individual retirement accounts with public pay-as-you-go pensions.'
    }
  },
  {
    id: 'economia_09', axisId: 'economia', agreePole: 'LEFT', ctxPt: CTX_ECO_PT.servicos, ctxEn: CTX_ECO_EN.servicos,
    pt: {
      q: 'O Estado deve garantir habitação acessível por meio de conjuntos públicos ou controle de aluguéis em cidades muito caras.',
      plain: 'Pergunta se moradia digna exige forte investimento público direto em imóveis sociais em vez de depender só da construção privada.',
      analogy: 'É como a prefeitura construir casas populares a preço de custo quando os aluguéis privados expulsam trabalhadores do bairro.',
      agree: 'Mantém enfermeiros, professores e operários morando perto do trabalho e combate a especulação imobiliária.',
      disagree: 'Tetos de aluguel reduzem a construção de novos imóveis e pioram a escassez de moradias disponíveis.',
      agreeEx: 'Amplo parque público de habitação social acessível em Viena (Áustria) e Singapura.',
      disagreeEx: 'Desregulação de construção urbana privada para baixar preços via oferta livre de mercado.',
      note: 'Reflete o papel direto do setor público na oferta de moradia versus resposta exclusiva do mercado.'
    },
    en: {
      q: 'The state should ensure affordable housing through public housing construction or rent protections in high-cost cities.',
      plain: 'Asks whether public housing investment and tenant protections are needed when private housing gets unaffordable.',
      analogy: 'Like a town building cooperative apartments at cost when private rents push teachers and nurses out of town.',
      agree: 'Keeps essential workers close to their jobs and shields households from real-estate speculation.',
      disagree: 'Rent caps discourage builders from putting up new apartments, worsening long-term housing shortages.',
      agreeEx: 'Large public and social housing estates in Vienna (Austria) and Singapore.',
      disagreeEx: 'Deregulating private homebuilding to cut housing costs purely through private supply.',
      note: 'Tests public housing provision versus pure private real-estate markets.'
    }
  },
  {
    id: 'economia_10', axisId: 'economia', agreePole: 'RIGHT', ctxPt: CTX_ECO_PT.impostos, ctxEn: CTX_ECO_EN.impostos,
    pt: {
      q: 'Os impostos sobre heranças e grandes patrimônios acumulados em vida deveriam ser baixos ou nulos.',
      plain: 'Pergunta se quem construiu patrimônio ao longo da vida deve poder passá-lo aos filhos sem grande desconto de impostos.',
      analogy: 'É como permitir que os pais deixem a casa da família aos filhos sem precisar pagar uma nova parcela ao governo.',
      agree: 'O patrimônio já pagou imposto quando a renda foi ganha; tributar heranças pune a poupança familiar e obriga venda de negócios.',
      disagree: 'Grandes heranças livres de imposto concentram poder econômico por gerações e reduzem a igualdade de partida.',
      agreeEx: 'Ausência de imposto sobre herança em países como Austrália, Canadá e Suécia (abolido em 2004).',
      disagreeEx: 'Impostos elevados sobre grandes heranças no Japão, França e Reino Unido (OECD).',
      note: 'Capta uma divisão nítida entre preservação patrimonial familiar e redistribuição intergeracional.'
    },
    en: {
      q: 'Taxes on inheritances and accumulated lifetime wealth should be kept very low or eliminated.',
      plain: 'Asks whether parents should pass hard-earned assets to their children with minimal or zero estate taxation.',
      analogy: 'Like letting parents hand down the family home or workshop without having to buy back part of it in estate tax.',
      agree: 'That wealth was already taxed when earned; estate taxes penalize family saving and break up family businesses.',
      disagree: 'Untaxed mega-inheritances lock in dynastic wealth inequality across generations regardless of merit.',
      agreeEx: 'Zero inheritance taxes in Canada, Australia, and Sweden (abolished in 2004).',
      disagreeEx: 'Substantial estate/inheritance taxes in Japan, France, and the UK.',
      note: 'Separates family wealth preservation from intergenerational redistribution.'
    }
  },
  {
    id: 'economia_11', axisId: 'economia', agreePole: 'LEFT', ctxPt: CTX_ECO_PT.estatais, ctxEn: CTX_ECO_EN.estatais,
    pt: {
      q: 'Cooperativas de trabalhadores e propriedades coletivas merecem incentivos públicos como alternativa justa às grandes corporações privadas.',
      plain: 'Pergunta se o Estado deve estimular modelos econômicos geridos pelos próprios trabalhadores e comunidades locais.',
      analogy: 'É como apoiar que motoristas ou agricultores formem cooperativas donas do próprio negócio em vez de trabalhar só para um grande acionista.',
      agree: 'Mantém lucros circulando na comunidade, reduz concentração de poder acionário e melhora condições de trabalho.',
      disagree: 'Incentivos fiscais preferenciais distorcem a competição justa e empresas privadas tradicionais captam capital mais rápido.',
      agreeEx: 'Redes amplas de cooperativas apoiadas na Espanha (Mondragon), Itália e Alemanha.',
      disagreeEx: 'Tratamento neutro sem subsídio estatal para estruturas societárias coletivas.',
      note: 'Avalia simpatia por formas econômicas coletivas e cooperativas frente ao capital corporativo.'
    },
    en: {
      q: 'Worker cooperatives and community-owned enterprises deserve public support as a fair alternative to large private corporations.',
      plain: 'Asks whether governments should promote worker-owned cooperatives alongside or over traditional shareholder firms.',
      analogy: 'Like helping farmers or artisans co-own their workshop and share profits rather than answering to distant outside investors.',
      agree: 'Keeps wealth circulating inside communities and gives workers direct voice in their workplaces.',
      disagree: 'Subsidizing one corporate model distorts fair competition; private shareholder firms scale and innovate faster.',
      agreeEx: 'Cooperative industrial ecosystems in Northern Italy and Spain’s Mondragon region.',
      disagreeEx: 'Tax-neutral corporate rules offering no special preference to collective ownership.',
      note: 'Measures support for cooperative/collective enterprise over traditional corporate capitalism.'
    }
  },
  {
    id: 'economia_12', axisId: 'economia', agreePole: 'RIGHT', ctxPt: CTX_ECO_PT.servicos, ctxEn: CTX_ECO_EN.servicos,
    pt: {
      q: 'A assistência social aos mais pobres deve focar em ajuda emergencial temporária voltada para inserção no trabalho, não em benefícios permanentes amplos.',
      plain: 'Pergunta se programas sociais devem ser curtos e restritos aos realmente vulneráveis, priorizando autonomia privada.',
      analogy: 'É como estender um trampolim para ajudar quem caiu a voltar a nadar sozinho, em vez de pagar uma renda contínua para muitos.',
      agree: 'Evita dependência de longo prazo do governo, mantém incentivos ao trabalho e reduz a carga de impostos sobre todos.',
      disagree: 'Limitar e encurtar benefícios demais deixa famílias em pobreza crônica quando faltam empregos dignos na região.',
      agreeEx: 'Programas de assistência focalizada com contrapartida de trabalho ("workfare") nos EUA e Suíça.',
      disagreeEx: 'Benefícios universais amplos independentes de renda ou propostas de renda básica incondicional.',
      note: 'Distingue seguridade focalizada restrita de proteção social universal generosa.'
    },
    en: {
      q: 'Welfare assistance should focus on temporary, targeted help aimed at returning recipients to paid work rather than broad permanent benefits.',
      plain: 'Asks whether public aid should remain lean and time-limited rather than building a wide universal safety net.',
      analogy: 'Like offering a short-term trampoline back into employment rather than a permanent hammock for wide groups.',
      agree: 'Preserves work incentives, prevents long-term state dependency, and keeps tax burdens low.',
      disagree: 'Strict cutoffs leave vulnerable households stranded in poverty when jobs or health fail.',
      agreeEx: 'Targeted, work-conditioned welfare reforms in the US and Australia.',
      disagreeEx: 'Broad universal social entitlements in Nordic welfare democracies.',
      note: 'Separates lean targeted aid from expansive universal welfare.'
    }
  },
  {
    id: 'economia_13', axisId: 'economia', agreePole: 'LEFT', ctxPt: CTX_ECO_PT.impostos, ctxEn: CTX_ECO_EN.impostos,
    pt: {
      q: 'O setor público deve ser grande o suficiente para investir fortemente em ciência básica, transporte coletivo barato e proteção social.',
      plain: 'Pergunta se vale pagar uma carga tributária mais robusta para ter bens públicos abundantes e transportes acessíveis.',
      analogy: 'É como um prédio pagar uma taxa condominial maior para ter piscina, biblioteca e segurança para todos sem custos extras.',
      agree: 'Bens públicos de alta qualidade reduzem o custo de vida das famílias muito mais do que pagar tudo individualmente no privado.',
      disagree: 'Estados grandes consomem fatia enorme da renda privada e tendem à ineficiência burocrática crônica.',
      agreeEx: 'Estado de bem-estar social robusto com gasto público acima de 45% do PIB na Dinamarca e França (IMF).',
      disagreeEx: 'Estado enxuto com gasto público abaixo de 30% do PIB na Irlanda, Suíça ou Singapura.',
      note: 'Traduz diretamente o debate sobre tamanho ótimo do setor público no PIB.'
    },
    en: {
      q: 'The public sector should be large enough to invest heavily in basic science, affordable public transit, and comprehensive social protection.',
      plain: 'Asks whether funding broad, high-quality public goods is worth higher overall taxation.',
      analogy: 'Like paying higher co-op dues so every household gets shared transit, parks, clinics, and clean water included.',
      agree: 'Strong public goods cut household living costs far more efficiently than paying private fees for every service.',
      disagree: 'Large governments siphon huge shares of private output into slow, unaccountable bureaucracies.',
      agreeEx: 'Comprehensive public sectors exceeding 45% of GDP in France and Denmark (IMF).',
      disagreeEx: 'Lean state budgets below 30% of GDP in Switzerland and Singapore.',
      note: 'Directly tracks preferred overall size of the public sector.'
    }
  },
  {
    id: 'economia_14', axisId: 'economia', agreePole: 'RIGHT', ctxPt: CTX_ECO_PT.estatais, ctxEn: CTX_ECO_EN.estatais,
    pt: {
      q: 'Propriedade privada sólida e livre iniciativa individual são motores mais justos de prosperidade do que a gestão econômica coletiva.',
      plain: 'Pergunta se o direito de possuir bens, lucrar e empreender privadamente cria mais bem-estar do que a propriedade pública.',
      analogy: 'É como cuidar com muito mais zelo da casa e ferramenta que são suas do que de um equipamento de uso indefinido.',
      agree: 'Quem investe seu trabalho e poupança colhe os frutos diretamente, gerando produtividade, inovação e responsabilidade.',
      disagree: 'Sem limites claros, a propriedade concentrada em poucos permite acumulação abusiva à custa da maioria trabalhadora.',
      agreeEx: 'Direito estrito de propriedade privada e liberdade empresarial (Fraser Economic Freedom).',
      disagreeEx: 'Modelos socialistas ou mistos centrados em propriedade coletiva e pública dos meios produtivos.',
      note: 'Um dos pilares clássicos que definem o polo Privado do eixo Economia.'
    },
    en: {
      q: 'Strong private property rights and individual free enterprise are fairer, more effective engines of prosperity than collective state ownership.',
      plain: 'Asks whether private ownership and reward for personal risk drive prosperity better than public or collective ownership.',
      analogy: 'Like caring far more diligently for tools and a workshop you personally own than shared equipment nobody feels responsible for.',
      agree: 'Direct personal reward for effort and savings fuels productivity, care, and innovation.',
      disagree: 'Concentrated private wealth lets a small owner class extract disproportionate gains from everyone else’s labor.',
      agreeEx: 'High property-rights scores in the Fraser Economic Freedom framework.',
      disagreeEx: 'Socialist or state-led models emphasizing collective ownership of core assets.',
      note: 'Core philosophical anchor of the Private pole on the Economy axis.'
    }
  },
  {
    id: 'economia_15', axisId: 'economia', agreePole: 'LEFT', ctxPt: CTX_ECO_PT.servicos, ctxEn: CTX_ECO_EN.servicos,
    pt: {
      q: 'Bancos públicos de fomento são necessários para financiar infraestrutura de longo prazo e pequenas empresas que bancos privados ignoram.',
      plain: 'Pergunta se o Estado deve manter bancos próprios para emprestar a juros acessíveis a projetos de desenvolvimento e pequenos produtores.',
      analogy: 'É como uma cooperativa local dar crédito para o agricultor comprar o trator quando nenhum banco comercial aceita esperar a colheita.',
      agree: 'Projetos essenciais de saneamento, energia limpa e inovação levam décadas para dar retorno e raramente atraem crédito privado barato.',
      disagree: 'Bancos estatais costumam emprestar com juros subsidiados para grandes grupos amigos do governo, gerando prejuízo público.',
      agreeEx: 'Bancos públicos de investimento ativos como KfW (Alemanha) e Banco Europeu de Investimento.',
      disagreeEx: 'Sistema bancário 100% privado com alocação comercial de crédito por risco e retorno.',
      note: 'Avalia papel financeiro direto do Estado frente ao crédito estritamente privado.'
    },
    en: {
      q: 'Public development banks are needed to finance long-term infrastructure and small businesses that commercial private banks ignore.',
      plain: 'Asks whether state-backed banks should provide long-term development loans rather than leaving credit solely to private banks.',
      analogy: 'Like a community credit union lending patiently to a local workshop when commercial banks demand fast collateral.',
      agree: 'Public transit, grid upgrades, and clean tech take decades to pay back and need patient capital.',
      disagree: 'State banks routinely steer cheap credit toward politically connected tycoons at taxpayers’ expense.',
      agreeEx: 'Active public development banking such as Germany’s KfW and the European Investment Bank.',
      disagreeEx: 'Fully private commercial credit allocation based on market risk pricing.',
      note: 'Measures state credit participation versus strictly private banking.'
    }
  },
  {
    id: 'economia_16', axisId: 'economia', agreePole: 'RIGHT', ctxPt: CTX_ECO_PT.impostos, ctxEn: CTX_ECO_EN.impostos,
    pt: {
      q: 'O Estado deve manter um orçamento equilibrado cortando gastos públicos, em vez de aumentar impostos para cobrir déficits.',
      plain: 'Pergunta se contas públicas no vermelho devem ser ajustadas reduzindo despesas do Estado antes de cobrar mais impostos.',
      analogy: 'É como uma família apertar os gastos supérfluos em casa quando a conta fecha no negativo, em vez de pedir mais dinheiro emprestado.',
      agree: 'Contém inflação, reduz dívida pública que consome juros futuros e evita sufocar a iniciativa privada com mais tributos.',
      disagree: 'Cortar gastos no meio de crises econômicas aprofunda o desemprego e prejudica famílias que dependem de serviços básicos.',
      agreeEx: 'Regras rígidas de teto de despesas e consolidação fiscal pró-corte adotadas na Suíça e Alemanha.',
      disagreeEx: 'Políticas keynesianas anticíclicas ampliando gasto público financiado por imposto progressivo ou dívida em recessões.',
      note: 'Reflete ortodoxia fiscal de redução do peso do Estado frente à expansão pública anticíclica.'
    },
    en: {
      q: 'Governments should balance public budgets by cutting state spending rather than raising taxes to cover deficits.',
      plain: 'Asks whether budget shortfalls should be closed by trimming government spending instead of hiking taxes.',
      analogy: 'Like trimming household expenses during tight months rather than demanding bigger allowances or borrowing more.',
      agree: 'Curbs inflation, keeps public debt manageable, and avoids weighing down private workers with higher taxes.',
      disagree: 'Slashing public spending during downturns deepens recessions and hurts families relying on public clinics.',
      agreeEx: 'Swiss debt-brake rules balancing budgets through expenditure restraint.',
      disagreeEx: 'Keynesian fiscal stimulus raising spending and top taxes to sustain demand.',
      note: 'Contrasts spending restraint with revenue-backed public expansion.'
    }
  },
  {
    id: 'economia_17', axisId: 'economia', agreePole: 'LEFT', ctxPt: CTX_ECO_PT.impostos, ctxEn: CTX_ECO_EN.impostos,
    pt: {
      q: 'Lucros extraordinários obtidos por empresas em monopólios ou crises energéticas devem ser tributados mais pesadamente e revertidos em benefício social.',
      plain: 'Pergunta se ganhos excepcionais em setores concentrados justificam impostos extras para aliviar consumidores ou dívidas sociais.',
      analogy: 'É como cobrar taxa extraordinária de quem lucrou muito apenas porque uma crise bloqueou outros fornecedores.',
      agree: 'Evita que empresas faturem bilhões por choques externos de preço enquanto consumidores comuns empobrecem.',
      disagree: 'Impostos surpresa quebram a previsibilidade jurídica e afugentam investimentos exatamente nos setores onde falta oferta.',
      agreeEx: 'Impostos sobre lucros extraordinários ("windfall taxes") aplicados à energia na Europa em 2022.',
      disagreeEx: 'Proteção estável às regras fiscais sem taxação retroativa ou extraordinária sobre lucros.',
      note: 'Mede apoio à captura tributária de rendas extraordinárias frente à estabilidade privada.'
    },
    en: {
      q: 'Extraordinary windfall profits earned during monopolies or energy crises should face extra taxation to support the public.',
      plain: 'Asks whether sudden crisis-driven windfall profits should be taxed heavily to fund consumer relief.',
      analogy: 'Like taxing sudden price spikes earned purely because an emergency blocked competing supply routes.',
      agree: 'Stops windfall gains from squeezing struggling households during sudden supply shocks.',
      disagree: 'Surprise windfall taxes undermine legal predictability and scare off new investment where supply is scarce.',
      agreeEx: 'Temporary windfall taxes on energy surpluses adopted across Europe in 2022.',
      disagreeEx: 'Strict tax predictability prohibiting retroactive or windfall levies.',
      note: 'Tests public capture of windfall surpluses versus strict investment certainty.'
    }
  },
  {
    id: 'economia_18', axisId: 'economia', agreePole: 'RIGHT', ctxPt: CTX_ECO_PT.servicos, ctxEn: CTX_ECO_EN.servicos,
    pt: {
      q: 'Na educação e na saúde financiadas pelo público, o cidadão deveria receber vales ou créditos para escolher livremente escolas e hospitais privados.',
      plain: 'Pergunta se o dinheiro público funcionaria melhor acompanhando a escolha da família (vouchers) em vez de sustentar apenas a rede estatal.',
      analogy: 'É como receber uma bolsa de estudo para matricular seu filho na escola do bairro que você achar melhor, em vez de ter só uma vaga estatal.',
      agree: 'Dá às famílias pobres o mesmo poder de escolha das ricas e força escolas e hospitais a melhorar para não perder alunos e pacientes.',
      disagree: 'Vouchers drenam recursos vitais da rede pública gratuita e podem ampliar a segregação entre instituições de elite e de base.',
      agreeEx: 'Sistemas amplos de vouchers escolares aplicados na Suécia, Chile e estados americanos.',
      disagreeEx: 'Concentração exclusiva da verba educacional em escolas públicas estatais gratuitas.',
      note: 'Modelo clássico de financiamento público com provisão competitiva privada.'
    },
    en: {
      q: 'For publicly funded schooling and healthcare, citizens should receive vouchers letting them choose freely among private providers.',
      plain: 'Asks whether public funds should follow families via choice vouchers rather than funding only state-operated schools and clinics.',
      analogy: 'Like giving families an education voucher to pick whichever neighborhood school best fits their child.',
      agree: 'Gives lower-income families the same school choice wealthy parents enjoy and rewards quality via competition.',
      disagree: 'Vouchers siphon vital budgets out of free public systems and deepen social segregation.',
      agreeEx: 'Universal school-voucher frameworks in Sweden, Chile, and several US states.',
      disagreeEx: 'Public tax funds dedicated strictly to state-run free public school networks.',
      note: 'Contrasts private-provider choice vouchers with direct public provision.'
    }
  },
  {
    id: 'economia_19', axisId: 'economia', agreePole: 'LEFT', ctxPt: CTX_ECO_PT.estatais, ctxEn: CTX_ECO_EN.estatais,
    pt: {
      q: 'Grandes serviços de rede — como água, saneamento básico e transporte metroviário — não deveriam gerar lucros privados, pois são bens públicos essenciais.',
      plain: 'Pergunta se o atendimento universal de saneamento, água e metrô deve ser guiado pelo interesse público sem busca de lucro acionário.',
      analogy: 'É como administrar o posto de água potável do bairro para garantir que chegue a cada casa, e não para dar dividendo a sócios.',
      agree: 'Evita cortes de manutenção em bairros distantes que dão menos retorno financeiro ao operador privado.',
      disagree: 'Empresas privadas com metas contratuais rígidas frequentemente entregam obras de saneamento mais rápido que prefeituras endividadas.',
      agreeEx: 'Remunicipalização da água em Paris, Berlim e manutenção pública dos sistemas de metrô.',
      disagreeEx: 'Concessões privadas reguladas de água e metrô adotadas em grandes capitais globais.',
      note: 'Foca no princípio de desmercadorização de infraestruturas essenciais de vida.'
    },
    en: {
      q: 'Essential network utilities—such as clean water, sanitation, and urban metro systems—should not be run for private profit.',
      plain: 'Asks whether vital infrastructure like tap water and mass transit should operate purely for public service without shareholder profit.',
      analogy: 'Like running the town’s water pipes solely to reach every home safely rather than paying dividends to distant shareholders.',
      agree: 'Ensures poor neighborhoods and rural streets receive upgrades even when tariffs alone look unprofitable.',
      disagree: 'Well-regulated private concessions often raise capital and finish water projects faster than indebted city halls.',
      agreeEx: 'Public remunicipalization of water services in Paris and Berlin.',
      disagreeEx: 'Regulated private water and transit concessions.',
      note: 'Captures public non-profit utility stewardship versus private-profit concessions.'
    }
  },
  {
    id: 'economia_20', axisId: 'economia', agreePole: 'RIGHT', ctxPt: CTX_ECO_PT.impostos, ctxEn: CTX_ECO_EN.impostos,
    pt: {
      q: 'Desigualdade econômica entre pessoas é aceitável desde que todos tenham igualdade perante a lei e oportunidades para empreender.',
      plain: 'Pergunta se o papel do Estado se encerra em garantir regras justas e oportunidades iniciais, sem tentar igualar o resultado financeiro final.',
      analogy: 'É como garantir que todos larguem da mesma linha de partida na corrida, aceitando que os corredores cheguem em tempos diferentes.',
      agree: 'Recompensa esforço, risco e talento individuais; tentar igualar resultados finais sempre exige coerção pesada.',
      disagree: 'Diferenças acumuladas de patrimônio rapidamente distorcem também a largada da próxima geração e a influência política.',
      agreeEx: 'Ética liberal clássica de igualdade de regras versus igualdade de resultados.',
      disagreeEx: 'Ética social-democrata e igualitária que busca reduzir ativamente desigualdades de resultado.',
      note: 'Expressa diretamente a escolha filosófica que separa o polo Privado do polo Público.'
    },
    en: {
      q: 'Economic inequality is acceptable as long as everyone shares equal legal rights and fair opportunities to work and start businesses.',
      plain: 'Asks whether fair rules at the starting line matter more than trying to equalize final economic outcomes.',
      analogy: 'Like ensuring every runner starts cleanly on the same track line while letting the fastest cross the finish first.',
      agree: 'Rewards effort, savings, and enterprise; forcing equal final outcomes stifles freedom and initiative.',
      disagree: 'Large accumulated wealth gaps soon warp the starting line for the next generation’s schooling and power.',
      agreeEx: 'Classical liberal equality before the law versus outcome equalization.',
      disagreeEx: 'Social-democratic egalitarianism actively narrowing outcome inequality.',
      note: 'Directly distinguishes market-outcome acceptance from egalitarian redistribution.'
    }
  },

  // ── CONTROLE (20: odd=LEFT/Planejamento, even=RIGHT/Livre mercado) ──
  {
    id: 'controle_01', axisId: 'controle', agreePole: 'LEFT', ctxPt: CTX_CON_PT.mercado, ctxEn: CTX_CON_EN.mercado,
    pt: {
      q: 'Em crises agudas de abastecimento ou energia, o governo deve poder limitar preços máximos de itens essenciais como alimentos, água e combustíveis.',
      plain: 'Pergunta se autoridades devem tabelar preços básicos em emergências para proteger consumidores ou deixar os preços flutuarem pela oferta.',
      analogy: 'É como impedir que uma loja cobre dez vezes mais pela garrafa de água logo após uma enchente no bairro.',
      agree: 'Impede especulação abusiva em emergências e garante que famílias pobres não fiquem sem itens básicos de sobrevivência.',
      disagree: 'Preços tabelados desestimulam produtores a entregar mais mercadoria e rapidamente fazem o produto sumir das prateleiras.',
      agreeEx: 'Teto emergencial de tarifas energéticas e leis antiespeculação em crises.',
      disagreeEx: 'Livre flutuação de preços para atrair oferta rápida e racionar escassez automaticamente.',
      note: 'Reflete o conflito econômico clássico entre proteção social imediata nos preços e sinalização livre de escassez.'
    },
    en: {
      q: 'During acute supply or energy crises, the government should be able to cap prices on essentials like basic food, water, and fuel.',
      plain: 'Asks whether authorities should freeze or cap essential prices in emergencies rather than letting markets adjust freely.',
      analogy: 'Like stopping a corner store from charging ten times normal price for bottled water right after a flood.',
      agree: 'Blocks price gouging during disasters so lower-income families are not priced out of survival basics.',
      disagree: 'Price caps discourage producers from shipping more goods, turning high prices into empty shelves.',
      agreeEx: 'Emergency household energy price caps and anti-gouging laws during crises.',
      disagreeEx: 'Market-clearing prices encouraging rapid emergency supply shipments.',
      note: 'Captures the classic trade-off between affordability protection and supply-price signals.'
    }
  },
  {
    id: 'controle_02', axisId: 'controle', agreePole: 'RIGHT', ctxPt: CTX_CON_PT.mercado, ctxEn: CTX_CON_EN.mercado,
    pt: {
      q: 'Preços, salários e aluguéis são definidos com mais equilíbrio pela livre negociação do mercado do que por decretos ou tabelas governamentais.',
      plain: 'Pergunta se compradores, trabalhadores e empresas negociando livremente acertam valores melhores do que regras fixadas pelo governo.',
      analogy: 'É como deixar a feira livre acertar o preço dos legumes conforme a safra, em vez de mandar um fiscal escrever a tabela semanal.',
      agree: 'Preços livres transmitem informações reais de abundância e escassez entre milhões de produtores e consumidores sem burocracia.',
      disagree: 'Sem piso salarial nem regulação, grandes empresas impõem preços abusivos e salários baixos a trabalhadores sem escolha.',
      agreeEx: 'Formação livre de preços adotada nas economias de mercado mais desreguladas (Fraser / OECD PMR).',
      disagreeEx: 'Regulação ativa de preços administrados, aluguéis e pisos setoriais.',
      note: 'Um dos pilares centrais que distinguem livre mercado de dirigismo econômico.'
    },
    en: {
      q: 'Prices, wages, and rents are balanced more fairly by free market negotiation than by government rules or price lists.',
      plain: 'Asks whether supply and demand set prices and wages better than official rules and caps.',
      analogy: 'Like letting local farmers and shoppers negotiate produce prices at a street market instead of posting a weekly government price sheet.',
      agree: 'Free prices coordinate real scarcity and abundance across millions of producers without slow bureaucracy.',
      disagree: 'Unchecked markets let giant firms squeeze wages and hike rents on families with nowhere else to turn.',
      agreeEx: 'Market-determined pricing and light product-market regulation (OECD PMR benchmarks).',
      disagreeEx: 'Statutory price boards, rent regulations, and state wage controls.',
      note: 'Core benchmark dividing free-market coordination from state price control.'
    }
  },
  {
    id: 'controle_03', axisId: 'controle', agreePole: 'LEFT', ctxPt: CTX_CON_PT.trabalho_juros, ctxEn: CTX_CON_EN.trabalho_juros,
    pt: {
      q: 'A legislação trabalhista deve impor jornada máxima rígida, salário mínimo nacional forte e proteção firme contra demissões sem justa causa.',
      plain: 'Pergunta se o Estado deve proteger o trabalhador com leis firmes no contrato de trabalho em vez de deixar tudo livre para negociação individual.',
      analogy: 'É como garantir cinto de segurança e limite de velocidade obrigatórios por lei em todo carro, sem deixar o motorista abrir mão disso.',
      agree: 'Equilibra a desigualdade de poder entre o patrão e o empregado isolado, garantindo descanso, segurança e renda digna.',
      disagree: 'Regras trabalhistas rígidas demais encarecem contratações, aumentam informalidade e atrasam a geração de vagas para jovens.',
      agreeEx: 'Proteções trabalhistas robustas codificadas em códigos trabalhistas da Europa continental e América Latina.',
      disagreeEx: 'Contratos altamente flexíveis ("at-will") adotados nos Estados Unidos.',
      note: 'Mede regulação trabalhista protetiva contra flexibilidade contratual ampla.'
    },
    en: {
      q: 'Labor laws should enforce strict working-hour limits, a strong minimum wage, and solid protections against unfair dismissal.',
      plain: 'Asks whether strong statutory worker protections beat flexible individual contracts.',
      analogy: 'Like requiring seatbelts and safe work breaks by law so no worker is pressured to sign away safety to keep a job.',
      agree: 'Balances unequal bargaining power between large employers and lone workers, ensuring fair rest and pay.',
      disagree: 'Overly rigid hiring and firing laws make firms hesitant to hire young workers and swell informal work.',
      agreeEx: 'Strong statutory labor codes across continental Europe and Latin America.',
      disagreeEx: 'Flexible at-will employment markets in the United States and Singapore.',
      note: 'Separates protective labor planning from flexible labor-market deregulation.'
    }
  },
  {
    id: 'controle_04', axisId: 'controle', agreePole: 'RIGHT', ctxPt: CTX_CON_PT.mercado, ctxEn: CTX_CON_EN.mercado,
    pt: {
      q: 'Para estimular inovação e abertura de novos negócios, o Estado deve reduzir drasticamente licenças prévias e exigências burocráticas sobre empresas.',
      plain: 'Pergunta se desburocratizar e cortar regulamentações ajuda mais a economia do que manter inspeções e exigências detalhadas.',
      analogy: 'É como permitir abrir uma pequena loja no mesmo dia e fiscalizar quem cometer fraudes depois, em vez de exigir vinte carimbos antes de abrir a porta.',
      agree: 'Pequenos empreendedores não têm equipes de advogados; cortar papelada abre espaço para novas empresas desafiarem gigantes.',
      disagree: 'Retirar normas prévias de segurança e licenciamento facilita fraudes financeiras, acidentes de trabalho e danos ao consumidor.',
      agreeEx: 'Desregulamentação ágil para abertura de empresas na Nova Zelândia, Singapura e Estônia.',
      disagreeEx: 'Exigências extensas de licenciamento prévio e regulação setorial detalhada.',
      note: 'Distingue desregulamentação pró-entrada de controle administrativo preventivo.'
    },
    en: {
      q: 'To boost innovation and startup creation, the state should sharply cut business licensing hurdles and regulatory red tape.',
      plain: 'Asks whether cutting red tape and up-front permits helps entrepreneurs more than tight preventive regulation.',
      analogy: 'Like letting a neighborhood shop open the same day and punishing real fraud later instead of requiring months of stamps up front.',
      agree: 'Small startups cannot afford armies of compliance lawyers; simpler rules help newcomers challenge big incumbents.',
      disagree: 'Rolling back preventive oversight opens doors to unsafe products, workplace injuries, and consumer scams.',
      agreeEx: 'Fast low-red-tape startup environments in New Zealand, Estonia, and Singapore.',
      disagreeEx: 'Dense pre-approval licensing and detailed sector-by-sector oversight.',
      note: 'Measures deregulatory freedom versus preventive administrative oversight.'
    }
  },
  {
    id: 'controle_05', axisId: 'controle', agreePole: 'LEFT', ctxPt: CTX_CON_PT.mercado, ctxEn: CTX_CON_EN.mercado,
    pt: {
      q: 'O governo deve ter um plano industrial estratégico para orientar crédito e incentivos rumo aos setores que considera prioritários para o futuro.',
      plain: 'Pergunta se o Estado deve escolher e impulsionar indústrias-chave (como energia, tecnologia ou indústria) ou deixar o mercado decidir sozinho.',
      analogy: 'É como o técnico orientar em quais posições do campo o time precisa investir treino extra em vez de deixar cada jogador escolher por conta própria.',
      agree: 'Grandes transformações industriais na Ásia e Europa nasceram de planejamento estatal coordenado com o setor produtivo.',
      disagree: 'Políticos não são bons em adivinhar tecnologias vencedoras; frequentemente gastam verbas públicas em "campeões" ineficientes.',
      agreeEx: 'Políticas industriais estratégicas coordenando crédito e metas setoriais na Coreia do Sul, França e Japão histórico.',
      disagreeEx: 'Neutralidade horizontal de mercado deixando investidores privados alocarem capital livremente.',
      note: 'Diferencia planejamento industrial ativo de alocação neutra por mercado.'
    },
    en: {
      q: 'The government should maintain a strategic industrial plan steering credit and incentives toward priority industries of the future.',
      plain: 'Asks whether the state should actively pick and nurture key strategic sectors rather than letting private investors decide.',
      analogy: 'Like a town planner mapping industrial zones and investing in targeted energy hubs rather than leaving land use entirely to developers.',
      agree: 'Historic leaps in East Asian and European manufacturing relied on long-term coordinated industrial strategy.',
      disagree: 'Officials are poor at picking winning technologies and frequently pour subsidies into politically favored losers.',
      agreeEx: 'Targeted industrial planning strategies in South Korea, Japan, and EU green-tech plans.',
      disagreeEx: 'Sector-neutral market frameworks letting private capital choose winning industries.',
      note: 'Separates state industrial planning from sector-neutral free markets.'
    }
  },
  {
    id: 'controle_06', axisId: 'controle', agreePole: 'RIGHT', ctxPt: CTX_CON_PT.trabalho_juros, ctxEn: CTX_CON_EN.trabalho_juros,
    pt: {
      q: 'O Banco Central deve definir a taxa básica de juros com total independência técnica, sem pressões ou interferências do governo eleito.',
      plain: 'Pergunta se a política monetária (controle da inflação e dos juros) deve ficar protegida contra pedidos políticos de governantes.',
      analogy: 'É como manter um piloto automático calibrado por engenharia no painel de pressão do avião para que ninguém o acelere por pressa eleitoral.',
      agree: 'Bancos centrais autônomos mantêm a inflação baixa ao longo de décadas porque não imprimem dinheiro nem baixam juros para vencer eleições.',
      disagree: 'Juros afetam milhões de empregos; deixá-los fora de qualquer controle democrático prioriza banqueiros acima da produção real.',
      agreeEx: 'Autonomia formal dos bancos centrais adotada pelo Federal Reserve, Banco Central Europeu e Banco da Inglaterra (IMF).',
      disagreeEx: 'Subordinação da política monetária às metas de crescimento e emprego do Executivo eleito.',
      note: 'Clássica divisão entre ortodoxia monetária independente e planejamento macroeconômico governamental.'
    },
    en: {
      q: 'The central bank should set interest rates with full technical independence, free from political pressure by elected officials.',
      plain: 'Asks whether monetary policy should stay insulated from politicians who might want lower interest rates before elections.',
      analogy: 'Like keeping an independent safety engineer in charge of boiler pressure so managers cannot crank it past safe limits to boost output.',
      agree: 'Independent central banks anchor low inflation over decades by resisting political election-year rate cuts.',
      disagree: 'Interest rates govern jobs and mortgages; insulating monetary policy entirely from voters favors financial stability over employment.',
      agreeEx: 'Autonomous central banks like the Federal Reserve, ECB, and Bank of England (IMF).',
      disagreeEx: 'Executive coordination of monetary targets to boost domestic credit and employment.',
      note: 'Directly tests central bank autonomy versus political macro planning.'
    }
  },
  {
    id: 'controle_07', axisId: 'controle', agreePole: 'LEFT', ctxPt: CTX_CON_PT.mercado, ctxEn: CTX_CON_EN.mercado,
    pt: {
      q: 'Fusão de grandes empresas, bancos e plataformas digitais deve passar por aprovação estatal rígida para evitar monopólios prejudiciais ao público.',
      plain: 'Pergunta se o Estado precisa restringir ativamente o tamanho e o poder de grandes corporações para preservar a concorrência.',
      analogy: 'É como evitar que uma única rede compre todos os supermercados da cidade e passe a ditar preços sem nenhum concorrente.',
      agree: 'Sem controle antitruste forte, mercados livres naturais tendem a virar oligopólios que esmagam fornecedores e consumidores.',
      disagree: 'Intervenções antitruste excessivas punem empresas por terem crescido atendendo melhor o consumidor com escala eficiente.',
      agreeEx: 'Regulação antitruste preventiva rígida sobre gigantes digitais e fusões na União Europeia.',
      disagreeEx: 'Abordagem permissiva que só intervém caso preços ao consumidor subam de forma comprovada.',
      note: 'Avalia o grau de intervenção regulatória antitruste sobre concentração empresarial.'
    },
    en: {
      q: 'Mergers of major firms, banks, and digital platforms must face strict state scrutiny to prevent harmful monopolies.',
      plain: 'Asks whether regulators should aggressively block big corporate mergers and break up concentrated market power.',
      analogy: 'Like stopping one chain from buying every grocery store in town and then raising prices with zero rivals left.',
      agree: 'Without firm antitrust guards, unchecked markets often concentrate into monopolies that squeeze workers and shoppers.',
      disagree: 'Aggressive antitrust action can punish successful firms simply for achieving efficient scale that lowers consumer prices.',
      agreeEx: 'Preventive antitrust enforcement and digital market rules in the European Union.',
      disagreeEx: 'Light-touch merger approval focusing narrowly on immediate consumer price increases.',
      note: 'Measures regulatory intervention against concentrated corporate scale.'
    }
  },
  {
    id: 'controle_08', axisId: 'controle', agreePole: 'RIGHT', ctxPt: CTX_CON_PT.trabalho_juros, ctxEn: CTX_CON_EN.trabalho_juros,
    pt: {
      q: 'Empresas devem ter liberdade para contratar funcionários por hora, temporada ou projeto com encargos menores, facilitando gerar mais vagas.',
      plain: 'Pergunta se flexibilizar modelos de contrato gera mais empregos formais do que exigir um único formato trabalhista rígido.',
      analogy: 'É como permitir tanto contratos mensais fixos quanto trabalhos sazonais rápidos quando uma loja tem pico de movimento.',
      agree: 'Permite que empresas menores contratem sem medo de quebrar e abre portas a estudantes e autônomos.',
      disagree: 'Contratos fragmentados eliminam férias, estabilidade e previdência, empurrando trabalhadores para insegurança contínua.',
      agreeEx: 'Contratos flexíveis amplos usados na Dinamarca ("flexissegurança"), Reino Unido e EUA.',
      disagreeEx: 'Exigência estrita de vínculo padrão único com forte proteção contra contratação temporária.',
      note: 'Reflete o debate entre flexibilidade contratual pró-emprego e rigidez protetiva.'
    },
    en: {
      q: 'Businesses should be free to hire workers on flexible hourly, seasonal, or project contracts with lower payroll burdens to create more jobs.',
      plain: 'Asks whether flexible hiring formats expand jobs more effectively than strict standard permanent contracts.',
      analogy: 'Like allowing both full-time salaried posts and flexible seasonal contracts during busy harvest or holiday seasons.',
      agree: 'Helps small employers add staff confidently and creates flexible entry points for students and freelancers.',
      disagree: 'Precarity spreads when employers swap stable benefits and pensions for disposable gig contracts.',
      agreeEx: 'Flexible contract frameworks in the UK, US, and Danish "flexicurity."',
      disagreeEx: 'Tight statutory limits restricting temporary and gig-based contracts.',
      note: 'Weighs labor-contract flexibility against uniform job-security mandates.'
    }
  },
  {
    id: 'controle_09', axisId: 'controle', agreePole: 'LEFT', ctxPt: CTX_CON_PT.mercado, ctxEn: CTX_CON_EN.mercado,
    pt: {
      q: 'Operações financeiras especulativas de curto prazo deveriam ser reguladas com rigor pelo Estado para evitar bolhas e crises bancárias.',
      plain: 'Pergunta se bancos e mercados financeiros precisam de regras estritas sobre alavancagem e operações rápidas.',
      analogy: 'É como exigir inspeção de freios e limite de peso em caminhões na serra antes que um acidente derrube a estrada inteira.',
      agree: 'Crises financeiras como a de 2008 mostram que excesso de liberdade bancária faz o público inteiro pagar o prejuízo depois.',
      disagree: 'Regulação financeira pesada encarece o crédito imobiliário e comercial e trava a liquidez para empresas saudáveis.',
      agreeEx: 'Regras prudenciais estritas (Basileia III, separação entre bancos comerciais e de investimento).',
      disagreeEx: 'Desregulamentação financeira ampliando novos produtos e mercados de derivativos livres.',
      note: 'Mede regulação financeira preventiva contra desregulamentação dos mercados de capital.'
    },
    en: {
      q: 'Short-term speculative financial trading should face strict state regulation to prevent bubbles and banking crashes.',
      plain: 'Asks whether banks and capital markets require tight oversight and risk limits to stop financial crashes.',
      analogy: 'Like requiring heavy weight limits and brake checks on highway trucks before a crash shuts down the whole road.',
      agree: 'Crashes like 2008 show that unchecked financial speculation leaves ordinary taxpayers bailing out broken banks.',
      disagree: 'Heavy financial regulation raises borrowing costs on mortgages and business loans and pushes capital offshore.',
      agreeEx: 'Strict banking capital rules and separation of commercial and investment banking.',
      disagreeEx: 'Financial deregulation expanding free derivatives and capital innovation.',
      note: 'Tests preventive financial control against market-led capital allocation.'
    }
  },
  {
    id: 'controle_10', axisId: 'controle', agreePole: 'RIGHT', ctxPt: CTX_CON_PT.trabalho_juros, ctxEn: CTX_CON_EN.trabalho_juros,
    pt: {
      q: 'Os acordos salariais devem ser negociados diretamente entre empresas e trabalhadores ou sindicatos locais, sem imposição de pisos rígidos iguais para todo o país.',
      plain: 'Pergunta se salários devem refletir a produtividade local de cada empresa ou seguir pisos nacionais obrigatórios.',
      analogy: 'É como ajustar bônus e salários conforme o faturamento real da loja onde se trabalha em vez de fixar a mesma tabela para o país inteiro.',
      agree: 'Uma empresa pequena no interior não consegue pagar o mesmo piso que uma multinacional na metrópole; a flexibilidade preserva vagas locais.',
      disagree: 'Sem piso nacional forte, regiões mais frágeis sofrem achatamento salarial contínuo e exploração de quem não tem poder de barganha.',
      agreeEx: 'Países nórdicos como Suécia e Dinamarca, onde não há salário mínimo legal nacional — vale a negociação direta.',
      disagreeEx: 'Salários mínimos legais nacionais fortes indexados periodicamente por lei (França, Reino Unido).',
      note: 'Curiosamente, tanto liberais quanto modelos sindicais nórdicos descentralizam salários para fora de decreto único estatal.'
    },
    en: {
      q: 'Wages should be negotiated directly between employers and local workers or unions rather than fixed by uniform nationwide statutory minimums.',
      plain: 'Asks whether pay should adapt to local firm productivity rather than following rigid nationwide wage mandates.',
      analogy: 'Like letting a small rural cafe negotiate pay fitting its revenue instead of matching big-city corporate pay tables.',
      agree: 'Small towns have lower living costs and revenue; uniform national minimums can wipe out jobs in poorer areas.',
      disagree: 'Without a strong statutory wage floor, workers in weaker regions face downward wage pressure.',
      agreeEx: 'Absence of a statutory national minimum wage in Sweden and Denmark (collective bargaining) or low market floors.',
      disagreeEx: 'High mandatory national statutory minimum wages indexed by law.',
      note: 'Separates flexible local wage formation from statutory nationwide pay mandates.'
    }
  },
  {
    id: 'controle_11', axisId: 'controle', agreePole: 'LEFT', ctxPt: CTX_CON_PT.mercado, ctxEn: CTX_CON_EN.mercado,
    pt: {
      q: 'Plataformas digitais de entrega, transporte e comércio devem seguir regras públicas rígidas sobre tarifas, algoritmos de trabalho e proteção de dados.',
      plain: 'Pergunta se aplicativos de economia digital precisam de regulação estatal específica ou devem operar com ampla liberdade contratual.',
      analogy: 'É como atualizar o código de trânsito quando surgem novos veículos elétricos nas ruas, em vez de deixá-los sem regras.',
      agree: 'Impede bloqueios arbitrários por algoritmos opacos e garante transparência nas comissões cobradas de motoristas e lojistas.',
      disagree: 'Enquadrar plataformas em regras rígidas tradicionais reduz a flexibilidade de horários e encarece serviços para usuários.',
      agreeEx: 'Diretiva Europeia sobre trabalho em plataformas e regulação digital rigorosa (DMA/DSA).',
      disagreeEx: 'Liberdade ampla para modelos de negócios em plataformas com mínima intervenção estatal.',
      note: 'Atualiza o eixo Planejamento × Livre Mercado para a economia digital.'
    },
    en: {
      q: 'Digital delivery, ride-hailing, and marketplace platforms should follow strict public rules on fees, work algorithms, and data rights.',
      plain: 'Asks whether app-based gig platforms need dedicated state rules rather than pure market freedom.',
      analogy: 'Like updating traffic rules when e-bikes and autonomous vehicles hit city streets instead of letting anything go.',
      agree: 'Protects drivers and small sellers from sudden opaque app bans and hidden fee spikes.',
      disagree: 'Heavy platform regulations destroy flexible scheduling and raise delivery prices for ordinary households.',
      agreeEx: 'EU Platform Work Directive and Digital Markets Act obligations.',
      disagreeEx: 'Hands-off digital marketplace rules maximizing gig flexibility.',
      note: 'Applies Planning vs. Free Market trade-offs to modern platform economies.'
    }
  },
  {
    id: 'controle_12', axisId: 'controle', agreePole: 'RIGHT', ctxPt: CTX_CON_PT.mercado, ctxEn: CTX_CON_EN.mercado,
    pt: {
      q: 'Os governos devem evitar conceder subsídios públicos para salvar grandes empresas privadas que estiverem à beira da falência.',
      plain: 'Pergunta se empresas mal geridas devem quebrar normalmente no mercado (sem resgate estatal) ou ser socorridas para preservar empregos.',
      analogy: 'É como deixar um restaurante que não atende bem fechar e dar lugar a outro melhor no ponto, em vez de cobrir seus prejuízos com dinheiro público.',
      agree: 'No mercado justo, quem lucra na alta deve assumir o prejuízo na baixa; resgates incentivam imprudência ("privatizar lucros e socializar perdas").',
      disagree: 'Deixar um banco sistêmico ou grande fábrica falir abruptamente destrói cadeias inteiras e milhares de famílias inocentes.',
      agreeEx: 'Disciplina estrita de mercado ("no-bailout") deixando empresas ineficientes falirem ou serem compradas.',
      disagreeEx: 'Pacotes governamentais de resgate empresarial e empréstimos subsidiados em crises.',
      note: 'Reflete postura genuína pró-livre mercado contra capitalismo de laços.'
    },
    en: {
      q: 'Governments should avoid using public subsidies to bail out large private corporations on the brink of bankruptcy.',
      plain: 'Asks whether failing private companies should go bankrupt normally rather than receiving taxpayer bailouts.',
      analogy: 'Like letting a poorly managed shop close so a better business can rent the space rather than using neighborhood taxes to cover its losses.',
      agree: 'True free markets require loss as well as profit; bailouts reward reckless risk-taking at taxpayer expense.',
      disagree: 'Letting a system-critical factory or bank collapse abruptly can trigger mass layoffs across innocent communities.',
      agreeEx: 'Strict market no-bailout discipline requiring private restructuring.',
      disagreeEx: 'State corporate rescue packages aimed at saving domestic jobs and capacity.',
      note: 'Separates genuine free-market discipline from state corporate rescues.'
    }
  },
  {
    id: 'controle_13', axisId: 'controle', agreePole: 'LEFT', ctxPt: CTX_CON_PT.trabalho_juros, ctxEn: CTX_CON_EN.trabalho_juros,
    pt: {
      q: 'O Estado deve manter estoques públicos reguladores e planejamento agrícola para estabilizar a oferta e os preços de alimentos básicos.',
      plain: 'Pergunta se políticas públicas devem gerenciar reservas de alimentos ou deixar a safra e os preços variarem livremente conforme o mercado mundial.',
      analogy: 'É como uma cidade manter reservatórios cheios de grãos no ano de safra boa para segurar o preço do pão se houver seca.',
      agree: 'Protege produtores pequenos na baixa e evita fome ou disparada de preços para famílias pobres em secas.',
      disagree: 'Estoques públicos deterioram grãos, custam caro em armazenamento e distorcem sinais de plantio para agricultores.',
      agreeEx: 'Políticas de garantia de preço mínimo e estoques públicos estratégicos de alimentos.',
      disagreeEx: 'Mercado agrícola liberalizado usando contratos futuros privados em vez de estoques estatais.',
      note: 'Mede planejamento agrícola estatal versus mercados futuros livres.'
    },
    en: {
      q: 'The state should maintain public grain reserves and agricultural planning to stabilize basic food supplies and prices.',
      plain: 'Asks whether public food stockpiles and farm planning should smooth out harvests rather than relying purely on open farm markets.',
      analogy: 'Like storing grain in a town silo during good harvest years so bread prices stay steady during a drought.',
      agree: 'Cushions both small farmers against price crashes and low-income families against sudden food spikes.',
      disagree: 'State stockpiles waste money in storage, spoil grain, and distort private planting signals.',
      agreeEx: 'Public food security reserves and minimum agricultural price floors.',
      disagreeEx: 'Deregulated farm markets relying on private futures hedging.',
      note: 'Contrasts state agricultural planning with market-clearing farm pricing.'
    }
  },
  {
    id: 'controle_14', axisId: 'controle', agreePole: 'RIGHT', ctxPt: CTX_CON_PT.mercado, ctxEn: CTX_CON_EN.mercado,
    pt: {
      q: 'Empresas de aplicativos, táxis, lojas e profissionais devem definir livremente seus próprios horários, rotas e preços sem tabelas ou cotas estatais.',
      plain: 'Pergunta se atividades econômicas cotidianas funcionam melhor sem limites governamentais de licenças (como placas limitadas) e preços fixos.',
      analogy: 'É como deixar qualquer motorista habilitado oferecer corridas pelo preço combinado com o passageiro, em vez de limitar licenças caras na prefeitura.',
      agree: 'Derruba cartéis protegidos por licenças raras, amplia oferta e reduz preços para os usuários.',
      disagree: 'Abertura irrestrita sem teto nem regras derruba o ganho de trabalhadores existentes a níveis exaustivos.',
      agreeEx: 'Desregulamentação de transporte urbano, licenças comerciais e horários de funcionamento.',
      disagreeEx: 'Regimes restritivos de alvarás contados, tabelas tarifárias e horários comerciais fixos.',
      note: 'Mostra abertura pró-mercado contra reservas reguladas de mercado.'
    },
    en: {
      q: 'Rides, shops, and service providers should freely set their own prices, hours, and entry without state license quotas or rate boards.',
      plain: 'Asks whether everyday businesses thrive better without government license caps (like taxi medallions) and fixed rates.',
      analogy: 'Like letting any qualified local baker open on Sundays at fair prices instead of requiring rare municipal slot permits.',
      agree: 'Breaks cozy incumbent cartels, cuts consumer prices, and widens flexible services.',
      disagree: 'Unlimited entry without fare floors can flood streets and push worker pay below living wages.',
      agreeEx: 'Deregulation of shop hours, entry permits, and transport fares.',
      disagreeEx: 'Regulated municipal license caps and statutory tariff schedules.',
      note: 'Measures open market entry against quantitative licensing control.'
    }
  },
  {
    id: 'controle_15', axisId: 'controle', agreePole: 'LEFT', ctxPt: CTX_CON_PT.mercado, ctxEn: CTX_CON_EN.mercado,
    pt: {
      q: 'Um plano econômico nacional de metas plurianuais coordenado pelo governo orienta o desenvolvimento melhor do que decisões empresariais isoladas.',
      plain: 'Pergunta se metas nacionais integradas de infraestrutura, energia e produção dão melhores resultados do que a soma livre de planos individuais.',
      analogy: 'É como desenhar a planta elétrica e hidráulica da cidade inteira de uma vez, e não cada construtor ligar fios por conta própria.',
      agree: 'Permite encadear universidades, infraestrutura e cadeia produtiva para saltos coordenados de produtividade.',
      disagree: 'Nenhum comitê central consegue prever com precisão o que milhões de consumidores e tecnologias vão precisar em cinco anos.',
      agreeEx: 'Planejamento indicativo plurianual em economias desenvolvimentistas da Ásia e Europa do pós-guerra.',
      disagreeEx: 'Ordem espontânea descentralizada baseada exclusivamente em sinais de mercado e lucro.',
      note: 'Foca no debate central de planejamento econômico coordenado versus ordem espontânea de mercado.'
    },
    en: {
      q: 'A coordinated multi-year national economic plan guides development better than uncoordinated private business decisions alone.',
      plain: 'Asks whether deliberate national planning outperforms decentralized market trial-and-error in long-term growth.',
      analogy: 'Like drawing an integrated city rail and power blueprint rather than hoping separate builders happen to connect nicely.',
      agree: 'Links training, energy, and factories together to achieve structural leaps private capital avoids.',
      disagree: 'Central planners lack the scattered real-time knowledge millions of shoppers and firms send through prices.',
      agreeEx: 'Post-war indicative multi-year planning in France, Japan, and South Korea.',
      disagreeEx: 'Hayekian decentralized market discovery free of national planning targets.',
      note: 'Captures the foundational Planning vs. Free Market economic debate.'
    }
  },
  {
    id: 'controle_16', axisId: 'controle', agreePole: 'RIGHT', ctxPt: CTX_CON_PT.trabalho_juros, ctxEn: CTX_CON_EN.trabalho_juros,
    pt: {
      q: 'Taxas de juros em cartões de crédito e empréstimos devem refletir o risco real do mercado sem tetos fixados por lei.',
      plain: 'Pergunta se limitar juros bancários por decreto ajuda quem toma crédito ou acaba cortando empréstimos para quem precisa.',
      analogy: 'É como proibir locadoras de cobrar caução maior em produtos frágeis: na prática, elas simplesmente param de alugar para iniciantes.',
      agree: 'Quando o governo impõe teto abaixo do risco real, bancos param de emprestar para pequenos comerciantes, jogando-os na informalidade.',
      disagree: 'Sem limites legais contra usura, bancos e financeiras cobram juros abusivos que prendem famílias pobres em dívida eterna.',
      agreeEx: 'Taxas livres de mercado para crédito comercial e pessoal em economias desreguladas.',
      disagreeEx: 'Tetos legais de juros contra usura e linhas estatais de crédito direcionado.',
      note: 'Testa regulação de preços no mercado de crédito.'
    },
    en: {
      q: 'Interest rates on credit cards and loans should reflect real market risk rather than facing statutory interest-rate ceilings.',
      plain: 'Asks whether government interest-rate caps protect borrowers or simply shut risky borrowers out of legal loans.',
      analogy: 'Like capping car-rental deposits too low—agencies respond by refusing rentals to new drivers altogether.',
      agree: 'Artificial rate caps drive banks to cut off legal credit to small startups and lower-income borrowers.',
      disagree: 'Without usury caps, predatory lenders trap struggling families in compounding debt.',
      agreeEx: 'Unrestricted risk-based credit pricing.',
      disagreeEx: 'Statutory usury ceilings protecting consumers from predatory lending.',
      note: 'Applies market price-clearing logic to consumer and business credit.'
    }
  },
  {
    id: 'controle_17', axisId: 'controle', agreePole: 'LEFT', ctxPt: CTX_CON_PT.mercado, ctxEn: CTX_CON_EN.mercado,
    pt: {
      q: 'Leis de proteção ao consumidor devem exigir padrões rigorosos de qualidade, garantia obrigatória longa e rotulagem clara, mesmo elevando o custo.',
      plain: 'Pergunta se normas governamentais exigentes para produtos e serviços valem a pena mesmo que encareçam um pouco os preços.',
      analogy: 'É como exigir freio ABS, selo de segurança e ingredientes listados em todo produto vendido na prateleira.',
      agree: 'Consumidores comuns não têm laboratório em casa para testar remédios, comida ou fiação elétrica segura.',
      disagree: 'Excesso de normas técnicas elimina concorrentes baratos que atendiam perfeitamente consumidores com menos renda.',
      agreeEx: 'Regulação protetiva europeia de padrões técnicos, segurança e rotulagem.',
      disagreeEx: 'Ênfase em informação voluntária e responsabilidade civil posterior em vez de normas técnicas rígidas.',
      note: 'Equilibra regulação preventiva de qualidade e menor custo pela liberdade produtiva.'
    },
    en: {
      q: 'Consumer protection laws should enforce strict product standards, mandatory warranties, and clear labeling even when they raise retail costs.',
      plain: 'Asks whether strong safety and quality rules justify higher compliance costs over cheaper lightly regulated goods.',
      analogy: 'Like requiring certified crash-test airbags and full ingredient labels on every car and food package.',
      agree: 'Ordinary shoppers cannot run lab tests on medicine, wiring, or food toxins themselves.',
      disagree: 'Piling on technical standards prices out affordable goods and blocks smaller producers.',
      agreeEx: 'Comprehensive EU consumer safety, right-to-repair, and labeling directives.',
      disagreeEx: 'Light-touch voluntary standards relying on competition and liability lawsuits.',
      note: 'Balances consumer regulatory safeguards against lower-cost market freedom.'
    }
  },
  {
    id: 'controle_18', axisId: 'controle', agreePole: 'RIGHT', ctxPt: CTX_CON_PT.mercado, ctxEn: CTX_CON_EN.mercado,
    pt: {
      q: 'Os mercados autorregulados por padrões privados e concorrência corrigem distorções melhor do que agências reguladoras governamentais.',
      plain: 'Pergunta se reputação de marca, selos independentes e concorrência funcionam melhor do que multas e fiscais estatais.',
      analogy: 'É como avaliações públicas de clientes e certificações independentes selecionarem bons hotéis melhor que inspetores públicos lentos.',
      agree: 'Empresas têm interesse direto em preservar reputação e corrigir falhas rápido quando consumidores podem trocar de marca.',
      disagree: 'Agências independentes são indispensáveis porque fraudes ocultas só aparecem depois que consumidores ou meio ambiente já foram feridos.',
      agreeEx: 'Autorregulação setorial privada e certificação voluntária em mercados competitivos.',
      disagreeEx: 'Agências reguladoras estatais fortes com poder de multa, suspensão e auditoria prévia.',
      note: 'Reflete confiança na autorregulação competitiva versus fiscalização pública direta.'
    },
    en: {
      q: 'Self-regulating markets driven by competition and private standards correct problems better than government regulatory agencies.',
      plain: 'Asks whether market competition and private certifications discipline firms better than state inspectors.',
      analogy: 'Like open customer ratings and private safety seals weeding out bad restaurants faster than annual municipal inspections.',
      agree: 'Firms facing rivals must keep quality high or lose shoppers overnight, without slow bureaucratic overhead.',
      disagree: 'Hidden corner-cutting only gets caught after people are harmed unless independent public watchdogs inspect first.',
      agreeEx: 'Industry self-regulation and private certification bodies in open markets.',
      disagreeEx: 'Statutory regulatory agencies enforcing proactive inspections and fines.',
      note: 'Contrasts competitive market self-correction against public regulatory oversight.'
    }
  },
  {
    id: 'controle_19', axisId: 'controle', agreePole: 'LEFT', ctxPt: CTX_CON_PT.trabalho_juros, ctxEn: CTX_CON_EN.trabalho_juros,
    pt: {
      q: 'Sindicatos fortes com direito garantido de negociação coletiva por categoria são essenciais para manter equilíbrio salarial na economia.',
      plain: 'Pergunta se leis trabalhistas devem fortalecer a representação sindical coletiva frente às empresas.',
      analogy: 'É como os inquilinos negociarem unidos como associação com a administradora em vez de cada morador negociar sozinho.',
      agree: 'Negociação coletiva evita competição predatória rebaixando salários e mantém a distribuição de renda estável.',
      disagree: 'Cúpulas sindicais monopolistas muitas vezes travam modernizações produtivas e ignoram trabalhadores desempregados de fora.',
      agreeEx: 'Modelos europeus continentais e nórdicos com cobertura sindical coletiva acima de 70%.',
      disagreeEx: 'Relações individuais diretas de trabalho sem obrigatoriedade de intermediação sindical.',
      note: 'Mede peso institucional concedido à negociação coletiva organizada.'
    },
    en: {
      q: 'Strong labor unions with guaranteed sector-wide collective bargaining rights are essential to keep wages balanced across the economy.',
      plain: 'Asks whether collective union bargaining should anchor wages rather than individual workplace deals.',
      analogy: 'Like building tenants bargaining together as one association with a large landlord rather than individually.',
      agree: 'Sector-wide bargaining keeps competition focused on innovation rather than cutting wages.',
      disagree: ' entrenched union monopolies can stall productivity upgrades and price out younger outsiders.',
      agreeEx: 'High collective-bargaining coverage models in Nordic and continental European economies.',
      disagreeEx: 'Individual workplace agreements and right-to-work laws.',
      note: 'Measures institutional support for organized collective labor bargaining.'
    }
  },
  {
    id: 'controle_20', axisId: 'controle', agreePole: 'RIGHT', ctxPt: CTX_CON_PT.mercado, ctxEn: CTX_CON_EN.mercado,
    pt: {
      q: 'Economias baseadas no livre mercado produzem progresso material e liberdade pessoal mais rápido do que economias guiadas por planejamento estatal.',
      plain: 'Pergunta qual princípio geral você prefere para organizar a produção: coordenação livre de preços privados ou condução planejada pelo Estado.',
      analogy: 'É como comparar uma cidade que cresce pela criatividade de milhares de lojas e oficinas livres versus um único plano fechado de obras.',
      agree: 'Descentralização do risco e busca por eficiência no livre mercado criam abundância tecnológica impossível de planejar de cima.',
      disagree: 'Sem planejamento público firme, mercados livres geram bolhas periódicas, degradação ambiental e abandono social.',
      agreeEx: 'Consenso liberal de livre mercado avaliado em índices de liberdade regulatória (Fraser / Heritage).',
      disagreeEx: 'Economias mistas fortemente coordenadas e modelos desenvolvimentistas dirigidos pelo Estado.',
      note: 'Captura a síntese central do eixo Planejamento × Livre mercado.'
    },
    en: {
      q: 'Free-market economies generate material progress and personal freedom faster than state-planned economies.',
      plain: 'Asks which broad organizing principle works better: decentralized free pricing or coordinated state economic direction.',
      analogy: 'Like letting thousands of independent builders and shops adapt freely versus running production through one central schedule.',
      agree: 'Decentralized profit-and-loss feedback sparks innovation and living standards central planners cannot match.',
      disagree: 'Unplanned markets produce recurring crashes, monopoly dominance, and environmental damage.',
      agreeEx: 'Market-led economic governance benchmarks.',
      disagreeEx: 'State-directed developmental and planned economic models.',
      note: 'Captures the overall philosophical split of the Planning vs. Free Market axis.'
    }
  },

  // ── COMÉRCIO (20: odd=LEFT/Protecionismo, even=RIGHT/Globalismo) ──
  {
    id: 'comercio_01', axisId: 'comercio', agreePole: 'LEFT', ctxPt: CTX_COM_PT.tarifas, ctxEn: CTX_COM_EN.tarifas,
    pt: {
      q: 'O país deve cobrar tarifas de importação mais altas sobre produtos estrangeiros para proteger empregos e indústrias nacionais.',
      plain: 'Pergunta se encarecer produtos importados na alfândega vale a pena para defender fábricas e postos de trabalho locais.',
      analogy: 'É como o clube cobrar taxa de entrada de fornecedores de fora para que a padaria da própria vizinhança não feche as portas.',
      agree: 'Protege cadeias produtivas domésticas contra concorrência com salários baixíssimos ou subsídios pesados de outros países.',
      disagree: 'Tarifas funcionam como imposto sobre famílias locais, encarecendo roupas, máquinas e comida no mercado.',
      agreeEx: 'Políticas tarifárias industriais aplicadas sobre aço, automóveis e manufaturas (WTO Tariffs).',
      disagreeEx: 'Economias altamente abertas com tarifas próximas de zero como Singapura e Chile.',
      note: 'Mede o núcleo clássico do protecionismo aduaneiro versus abertura tarifária.'
    },
    en: {
      q: 'The country should place higher import tariffs on foreign goods to protect domestic factories and jobs.',
      plain: 'Asks whether taxing imported products at the border is worth higher retail prices to shield home manufacturing.',
      analogy: 'Like charging outside vendors a fee to protect the neighborhood workshop from being undersold and closed down.',
      agree: 'Shields domestic industry and workers from foreign competitors backed by state subsidies or rock-bottom labor standards.',
      disagree: 'Tariffs act like a hidden sales tax raising everyday costs on clothes, electronics, and factory parts.',
      agreeEx: 'Strategic industrial import tariffs on steel, autos, and manufactured goods.',
      disagreeEx: 'Near-zero tariff free-trade hubs such as Singapore, Hong Kong, and Chile.',
      note: 'Core divider between tariff protectionism and free-trade openness.'
    }
  },
  {
    id: 'comercio_02', axisId: 'comercio', agreePole: 'RIGHT', ctxPt: CTX_COM_PT.tarifas, ctxEn: CTX_COM_EN.tarifas,
    pt: {
      q: 'Acordos abrangentes de livre comércio que zeram tarifas beneficiam a maioria dos consumidores ao baratear produtos e ampliar exportações.',
      plain: 'Pergunta se eliminar barreiras aduaneiras entre países gera mais bem-estar no bolso de todos do que proteger setores específicos.',
      analogy: 'É como trocar produtos livremente com cidades vizinhas para que cada uma faça o que faz melhor e todo mundo pague mais barato.',
      agree: 'Aumenta o poder de compra das famílias, estimula exportadores competitivos e integra empresas em cadeias modernas.',
      disagree: 'Abertura abrupta pode fechar cidades industriais inteiras enquanto benefícios se concentram em poucos setores exportadores.',
      agreeEx: 'Rede extensa de acordos de livre comércio da União Europeia, Chile e Canadá.',
      disagreeEx: 'Recusa de tratados amplos de abertura para preservar setores industriais sensíveis.',
      note: 'Testa confiança nas vantagens comparativas do livre comércio internacional.'
    },
    en: {
      q: 'Broad free-trade agreements that cut tariffs to zero benefit most citizens by lowering prices and opening export markets.',
      plain: 'Asks whether tearing down trade barriers makes everyday families better off than shielding specific domestic industries.',
      analogy: 'Like letting neighboring towns trade freely so each specializes in what it does best and everyone shops at lower prices.',
      agree: 'Stretches family budgets with cheaper goods and opens huge markets for competitive exporters.',
      disagree: 'Sudden trade liberalization can hollow out whole factory towns faster than displaced workers find new jobs.',
      agreeEx: 'Extensive zero-tariff free-trade networks in the EU, Chile, and Singapore.',
      disagreeEx: 'Rejection of broad trade deals to shield domestic manufacturing hubs.',
      note: 'Tests belief in comparative-advantage gains from open trade.'
    }
  },
  {
    id: 'comercio_03', axisId: 'comercio', agreePole: 'LEFT', ctxPt: CTX_COM_PT.globalizacao, ctxEn: CTX_COM_EN.globalizacao,
    pt: {
      q: 'Setores essenciais — como produção de alimentos, medicamentos e semicondutores — devem ser fabricados dentro do país, mesmo a um custo maior.',
      plain: 'Pergunta se autonomia nacional em bens vitais (autossuficiência estratégica) vale pagar um preço mais alto em tempos normais.',
      analogy: 'É como plantar a própria horta e manter estoque de remédios básicos em casa em vez de depender totalmente de entregas distantes.',
      agree: 'Pandemias e guerras mostraram que depender de um único fornecedor estrangeiro para máscaras, remédios ou chips paralisa um país.',
      disagree: 'Tentar produzir absolutamente tudo internamente desperdiça recursos e empobrece consumidores sem garantir eficiência.',
      agreeEx: 'Programas de autonomia estratégica em chips e fármacos nos EUA, União Europeia e Índia.',
      disagreeEx: 'Especialização aberta confiando em múltiplos fornecedores globais competitivos.',
      note: 'Foca em segurança de abastecimento em setores estratégicos.'
    },
    en: {
      q: 'Critical goods—such as staple foods, essential medicines, and semiconductors—should be produced at home even if domestic production costs more.',
      plain: 'Asks whether self-reliance in vital supply chains outweighs buying cheaper foreign supplies in normal times.',
      analogy: 'Like growing a reliable household garden and keeping medical kits at home rather than relying completely on distant deliveries.',
      agree: 'Pandemics and wars proved that depending on distant foreign suppliers for medicine or chips leaves nations vulnerable.',
      disagree: 'Forcing home production of everything sacrifices scale, raises prices, and isolates local firms from global know-how.',
      agreeEx: 'Strategic semiconductor and pharmaceutical reshoring laws in the US and EU.',
      disagreeEx: 'Diversified global sourcing relying on open international competition.',
      note: 'Focuses on strategic supply-chain resilience versus global efficiency.'
    }
  },
  {
    id: 'comercio_04', axisId: 'comercio', agreePole: 'RIGHT', ctxPt: CTX_COM_PT.globalizacao, ctxEn: CTX_COM_EN.globalizacao,
    pt: {
      q: 'Empresas estrangeiras devem ter total liberdade para investir, abrir fábricas e comprar companhias locais com as mesmas regras de empresas nacionais.',
      plain: 'Pergunta se o capital estrangeiro deve ser tratado igualmente ao capital nacional, sem travas ou restrições de origem.',
      analogy: 'É como deixar investidores de qualquer cidade abrirem lojas no seu bairro seguindo exatamente o mesmo regulamento.',
      agree: 'Investimento estrangeiro direto traz tecnologia de ponta, gera empregos qualificados e moderniza indústrias locais.',
      disagree: 'Permitir que multinacionais ou fundos estatais estrangeiros comprem setores-chave entrega lucro e poder de decisão para fora.',
      agreeEx: 'Abertura plena ao investimento estrangeiro direto (IED) na Irlanda, Países Baixos e Singapura.',
      disagreeEx: 'Leis estritas exigindo sócio nacional majoritário ou vetos a compras estrangeiras estratégicas.',
      note: 'Avalia abertura ao capital externo versus proteção do capital nacional.'
    },
    en: {
      q: 'Foreign companies should be free to invest, build factories, and buy domestic businesses under the exact same rules as local firms.',
      plain: 'Asks whether foreign investment capital should enjoy equal treatment rather than facing ownership limits.',
      analogy: 'Like letting builders from neighboring cities open workshops on your street under identical local rules.',
      agree: 'Foreign direct investment imports cutting-edge technology, creates skilled jobs, and funds modern factories.',
      disagree: 'Letting foreign corporations buy key local assets sends profits and strategic control out of the country.',
      agreeEx: 'Open equal-treatment FDI regimes in Ireland, the Netherlands, and the UK.',
      disagreeEx: 'Foreign-ownership caps requiring domestic majority control in key industries.',
      note: 'Measures openness to foreign capital versus domestic ownership protection.'
    }
  },
  {
    id: 'comercio_05', axisId: 'comercio', agreePole: 'LEFT', ctxPt: CTX_COM_PT.tarifas, ctxEn: CTX_COM_EN.tarifas,
    pt: {
      q: 'Compras do governo e obras financiadas com dinheiro público devem dar prioridade obrigatória a produtos fabricados dentro do país.',
      plain: 'Pergunta se licitações estatais deveriam exigir conteúdo nacional ou contratar quem oferecer o menor preço mundial.',
      analogy: 'É como a associação de moradores contratar primeiro os marceneiros do próprio bairro para reformar o salão comum.',
      agree: 'Garante que o imposto pago pelos trabalhadores locais retorne em empregos e encomendas para fábricas do próprio país.',
      disagree: 'Reservar compras públicas para empresas locais encarece obras, reduz qualidade e abre brecha para cartéis domésticos.',
      agreeEx: 'Cláusulas de conteúdo local e regras "Buy Domestic" adotadas em licitações de infraestrutura.',
      disagreeEx: 'Regras da OMC de licitação aberta internacional escolhendo o menor preço global sem discriminação.',
      note: 'Contrasta regras de conteúdo local em compras públicas com abertura licitatória.'
    },
    en: {
      q: 'Government contracts and publicly funded infrastructure should give mandatory preference to domestically manufactured goods.',
      plain: 'Asks whether taxpayer-funded procurement should favor domestic suppliers ("buy local") over the lowest foreign bid.',
      analogy: 'Like a town council hiring local carpenters for city hall repairs so tax money circulates back to town families.',
      agree: 'Channels taxpayer money back into local factory wages and domestic engineering capacity.',
      disagree: 'Local-content rules inflate public project costs, delay delivery, and shield cozy domestic cartels.',
      agreeEx: '"Buy American" and domestic-content procurement rules in public infrastructure.',
      disagreeEx: 'WTO open public-procurement rules awarding bids purely on price and quality.',
      note: 'Tests domestic-content preference in state purchasing versus open bidding.'
    }
  },
  {
    id: 'comercio_06', axisId: 'comercio', agreePole: 'RIGHT', ctxPt: CTX_COM_PT.globalizacao, ctxEn: CTX_COM_EN.globalizacao,
    pt: {
      q: 'A integração econômica global entre nações é a melhor garantia de prosperidade compartilhada e reduz incentivos para conflitos armados.',
      plain: 'Pergunta se aprofundar laços comerciais e produtivos internacionais torna o mundo mais rico e mais pacífico.',
      analogy: 'É como cidades vizinhas cujos moradores vendem e compram uns dos outros todos os dias — ninguém quer brigar com seu melhor cliente.',
      agree: 'Países que dependem do comércio mútuo para vender e comprar crescem juntos e evitam guerras ruinosas.',
      disagree: 'Interdependência profunda cria chantagens em crises quando um país monopoliza energia, terras raras ou microchips.',
      agreeEx: 'Mercado Único Europeu e integração multilateral da OMC como base de paz e renda (KOF Index).',
      disagreeEx: 'Estratégias de desacoplamento econômico ("decoupling") e autossuficiência nacional.',
      note: 'Expressa a tese clássica do "comércio doce" globalista versus autonomia nacional.'
    },
    en: {
      q: 'Deep global economic integration is the surest path to shared prosperity and lowers the risk of war between nations.',
      plain: 'Asks whether tying economies together through open global trade brings greater wealth and peace than national separation.',
      analogy: 'Like neighboring towns whose merchants rely on each other daily—nobody wins by starting a fight with their best customers.',
      agree: 'Economies linked through mutual trade lift living standards rapidly and raise the cost of starting wars.',
      disagree: 'Excessive interdependence gives rival powers leverage to weaponize gas, food, or chips in a crisis.',
      agreeEx: 'European Single Market peace integration and KOF Globalisation benchmarks.',
      disagreeEx: 'Economic decoupling strategies prioritizing domestic autonomy.',
      note: 'Articulates classic trade-for-peace globalism versus protective autonomy.'
    }
  },
  {
    id: 'comercio_07', axisId: 'comercio', agreePole: 'LEFT', ctxPt: CTX_COM_PT.globalizacao, ctxEn: CTX_COM_EN.globalizacao,
    pt: {
      q: 'Empresas nacionais que fecham fábricas no país para transferi-las ao exterior em busca de mão de obra barata deveriam pagar taxas extras.',
      plain: 'Pergunta se governos devem desincentivar fiscalmente a deslocalização de empregos industriais para países de baixos salários.',
      analogy: 'É como cobrar multa rescisória comunitária se uma fábrica aproveitar benefícios da cidade por anos e depois fechar levando as máquinas para fora.',
      agree: 'Protege comunidades operárias contra desindustrialização abrupta e evita corrida mundial para derrubar salários e regras ambientais.',
      disagree: 'Empresas precisam reduzir custos para competir mundialmente; multar transferências apenas afasta investimentos futuros.',
      agreeEx: 'Taxas de fronteira e cláusulas contra offshoring discutidas em políticas de reindustrialização.',
      disagreeEx: 'Liberdade plena para empresas alocarem fábricas em qualquer país conforme custos comparativos.',
      note: 'Foca no fenômeno da deslocalização industrial (offshoring) na globalização.'
    },
    en: {
      q: 'Domestic companies that shut down local plants to move jobs abroad in search of cheap labor should face extra tax penalties.',
      plain: 'Asks whether tax policy should penalize companies that offshore domestic factory jobs.',
      analogy: 'Like charging an exit fee when a plant enjoys town support for years and suddenly ships its machinery overseas.',
      agree: 'Protects working-class towns from hollowing out and stops a global race to the bottom on pay and safety.',
      disagree: 'Firms must stay globally cost-competitive; exit penalties scare future employers from opening plants here.',
      agreeEx: 'Anti-offshoring tax penalties and border adjustments in industrial-protection agendas.',
      disagreeEx: 'Full corporate freedom to locate supply stages wherever global costs are lowest.',
      note: 'Addresses industrial offshoring under globalized production.'
    }
  },
  {
    id: 'comercio_08', axisId: 'comercio', agreePole: 'RIGHT', ctxPt: CTX_COM_PT.globalizacao, ctxEn: CTX_COM_EN.globalizacao,
    pt: {
      q: 'O dinheiro e os investimentos devem poder entrar e sair livremente do país em moeda estrangeira sem controles estatais de capital.',
      plain: 'Pergunta se cidadãos e investidores devem movimentar recursos internacionais livremente sem barreiras cambiais do governo.',
      analogy: 'É como poder sacar e depositar suas economias em qualquer banco sem pedir autorização prévia a um fiscal de câmbio.',
      agree: 'Livre fluxo de capitais atrai poupança externa, baixa o custo do crédito e impede governos de prender o dinheiro dos cidadãos.',
      disagree: 'Capitais especulativos de curto prazo entram e saem bruscamente em crises, causando disparos no câmbio e inflação.',
      agreeEx: 'Conversibilidade plena e conta de capital aberta nos EUA, Reino Unido, Suíça e zona do euro.',
      disagreeEx: 'Impostos sobre entrada/saída de capitais especulativos e controle cambial rígido.',
      note: 'Traduz o eixo de mobilidade financeira global (Globalismo) versus controle soberano de capital (Protecionismo).'
    },
    en: {
      q: 'Capital and savings should move freely across borders in foreign currencies without government capital controls.',
      plain: 'Asks whether individuals and investors should convert currencies and move funds abroad freely without state restrictions.',
      analogy: 'Like moving your savings between banks freely without needing a government permit to change currencies.',
      agree: 'Open capital markets attract long-term investment, cut borrowing costs, and stop governments from trapping citizen savings.',
      disagree: 'Fast speculative "hot money" rushes in and flees during downturns, triggering currency crashes and inflation.',
      agreeEx: 'Full currency convertibility and open capital accounts in the US, UK, and Eurozone.',
      disagreeEx: 'Cross-border capital controls and taxes on short-term currency flows.',
      note: 'Tests global financial openness versus national capital controls.'
    }
  },
  {
    id: 'comercio_09', axisId: 'comercio', agreePole: 'LEFT', ctxPt: CTX_COM_PT.tarifas, ctxEn: CTX_COM_EN.tarifas,
    pt: {
      q: 'Países com normas ambientais e trabalhistas fracas não deveriam exportar livremente para nosso mercado em concorrência desigual com nossas empresas.',
      plain: 'Pergunta se devemos impor tarifas compensatórias contra produtos feitos com poluição alta ou trabalho precário no exterior.',
      analogy: 'É como exigir que times visitantes sigam as mesmas regras de segurança do torneio em vez de entrarem em campo sem equipamento para correr mais.',
      agree: 'Impede que nossas fábricas que seguem leis sérias quebrem apenas porque concorrentes poluem sem pagar nada lá fora.',
      disagree: 'Muitas vezes essas taxas ambientais viram protecionismo disfarçado que bloqueia exportações legítimas de países pobres.',
      agreeEx: 'Mecanismo europeu de ajuste de carbono na fronteira (CBAM) e tarifas compensatórias.',
      disagreeEx: 'Livre acesso comercial sem barreiras regulatórias externas impostas unilateralmente.',
      note: 'Une proteção da produção doméstica a padrões regulatórios comuns.'
    },
    en: {
      q: 'Goods produced in countries with weak environmental or labor rules should face border fees instead of entering duty-free to undercut local firms.',
      plain: 'Asks whether tariffs should offset lower environmental and labor standards in exporting nations.',
      analogy: 'Like requiring visiting teams to follow the same safety equipment rules instead of cutting corners for an unfair speed edge.',
      agree: 'Stops responsible domestic plants from shutting down against polluters and sweatshops abroad.',
      disagree: 'Foreign regulatory border fees often mask rich-country protectionism blocking poor nations’ exports.',
      agreeEx: 'The EU Carbon Border Adjustment Mechanism (CBAM) and countervailing duties.',
      disagreeEx: 'Zero-tariff open access free of unilateral regulatory border barriers.',
      note: 'Links domestic industrial protection with environmental and labor border leveling.'
    }
  },
  {
    id: 'comercio_10', axisId: 'comercio', agreePole: 'RIGHT', ctxPt: CTX_COM_PT.globalizacao, ctxEn: CTX_COM_EN.globalizacao,
    pt: {
      q: 'O país deveria transferir mais autoridade regulatória de comércio e padrões técnicos para organismos internacionais comuns para facilitar negócios mundiais.',
      plain: 'Pergunta se regras compartilhadas globalmente (como normas únicas da OMC ou blocos econômicos) funcionam melhor do que dezenas de padrões nacionais fechados.',
      analogy: 'É como adotar o mesmo padrão de tomada e medida métrica no mundo todo para qualquer aparelho funcionar sem adaptadores.',
      agree: 'Padrões internacionais comuns reduzem custos de certificação duplicada e permitem que pequenas empresas vendam para o mundo todo.',
      disagree: 'Transferir decisões para organismos externos afasta as regras dos eleitores locais e reduz a soberania nacional.',
      agreeEx: 'Harmonização de padrões globais via OMC, ISO e mercado único europeu.',
      disagreeEx: 'Manutenção estrita de normas técnicas soberanas definidas exclusivamente por legisladores nacionais.',
      note: 'Reflete a dimensão institucional do Globalismo econômico.'
    },
    en: {
      q: 'Countries should delegate more trade rules and technical product standards to shared international bodies to ease global commerce.',
      plain: 'Asks whether harmonized international standards beat maintaining separate national technical rules.',
      analogy: 'Like adopting one universal electrical plug and safety standard worldwide so small makers can sell anywhere without retooling.',
      agree: 'Shared standards eliminate costly duplicate testing and help small businesses export worldwide.',
      disagree: 'Delegating rules to distant global bodies erodes voter control and national sovereignty.',
      agreeEx: 'Global standards harmonization through the WTO and EU Single Market.',
      disagreeEx: 'Strict sovereign national rulemaking rejecting external regulatory bodies.',
      note: 'Tests institutional support for global trade governance.'
    }
  },
  {
    id: 'comercio_11', axisId: 'comercio', agreePole: 'LEFT', ctxPt: CTX_COM_PT.tarifas, ctxEn: CTX_COM_EN.tarifas,
    pt: {
      q: 'Um país em desenvolvimento não consegue construir indústrias modernas sem proteger seus fabricantes iniciantes da competição de gigantes estrangeiros.',
      plain: 'Pergunta se indústrias nascentes locais precisam de proteção temporária contra marcas multinacionais consolidadas para conseguirem crescer.',
      analogy: 'É como colocar adolescentes para jogar na própria categoria antes de enfrentar campeões profissionais adultos.',
      agree: 'Historicamente, quase todas as atuais potências industriais (EUA, Alemanha, Coreia) usaram tarifas na fase inicial de industrialização.',
      disagree: 'Na prática, "proteção temporária" costuma durar décadas, criando empresas acomodadas que dependem sempre de proteção estatal.',
      agreeEx: 'Argumento clássico da "indústria nascente" usado nos EUA do século XIX e na Coreia do Sul.',
      disagreeEx: 'Abertura imediata que força produtores locais a competir em nichos em que já são eficientes.',
      note: 'Representa o argumento histórico central do protecionismo desenvolvimentista.'
    },
    en: {
      q: 'Developing industries cannot mature locally without temporary tariff protection against giant established foreign corporations.',
      plain: 'Asks whether infant domestic industries need breathing room behind tariffs before facing global giants head-on.',
      analogy: 'Like letting young athletes train in youth leagues before throwing them straight into the world championship.',
      agree: 'Almost every major industrial power historically used early tariffs while building domestic factories.',
      disagree: '"Temporary" protection almost always becomes permanent lobbying, leaving protected firms stagnant and expensive.',
      agreeEx: 'Alexander Hamilton and Friedrich List’s classic "infant industry" development strategies.',
      disagreeEx: 'Immediate open trade forcing specialization in comparative-advantage strengths.',
      note: 'Tests classic developmental protectionism against immediate open competition.'
    }
  },
  {
    id: 'comercio_12', axisId: 'comercio', agreePole: 'RIGHT', ctxPt: CTX_COM_PT.tarifas, ctxEn: CTX_COM_EN.tarifas,
    pt: {
      q: 'Consumidores devem poder comprar produtos de qualquer país do mundo pela internet pagando os mesmos impostos baixos de itens nacionais, sem sobretaxas alfandegárias.',
      plain: 'Pergunta se compras internacionais individuais devem ser acessíveis sem taxas extras criadas para proteger o varejo local.',
      analogy: 'É como poder encomendar um livro ou peça direto da outra cidade pelo correio sem pagar pedágio extra na entrada.',
      agree: 'Amplia o acesso de famílias comuns a tecnologia, roupas e ferramentas por preços justos.',
      disagree: 'Isenções para plataformas estrangeiras quebram o comércio local que gera empregos e recolhe impostos dentro do país.',
      agreeEx: 'Limites altos de isenção aduaneira e facilitação livre de comércio eletrônico transfronteiriço.',
      disagreeEx: 'Tributação rígida sobre encomendas importadas para proteger varejistas e indústrias locais.',
      note: 'Aplica o eixo Protecionismo × Globalismo ao cotidiano do comércio digital.'
    },
    en: {
      q: 'Consumers should be free to order goods online from anywhere in the world without extra punitive customs duties protecting domestic retailers.',
      plain: 'Asks whether cross-border personal online shopping should stay free of special protective import surcharges.',
      analogy: 'Like ordering a book or spare tool from a distant town without paying a special entry toll to shield local malls.',
      agree: 'Gives ordinary households affordable access to electronics, clothing, and specialized parts.',
      disagree: 'Tax-free foreign e-commerce undercuts neighborhood shops that pay local taxes and employ local staff.',
      agreeEx: 'High customs de-minimis exemptions facilitating open cross-border e-commerce.',
      disagreeEx: 'Strict border duties imposed on foreign online parcels to protect domestic stores.',
      note: 'Applies Protectionism vs. Globalism to everyday consumer cross-border shopping.'
    }
  },
  {
    id: 'comercio_13', axisId: 'comercio', agreePole: 'LEFT', ctxPt: CTX_COM_PT.globalizacao, ctxEn: CTX_COM_EN.globalizacao,
    pt: {
      q: 'Terras agrícolas estratégicas e fontes hídricas nacionais não deveriam ser vendidas a fundos ou empresas estrangeiras.',
      plain: 'Pergunta se o controle de terras produtivas e recursos básicos deve ser restrito por lei a cidadãos e empresas nacionais.',
      analogy: 'É como manter o quintal e a nascente de água dentro da família da cidade em vez de vendê-los a investidores de fora.',
      agree: 'Evita que outro país controle a segurança alimentar ou exporte toda a produção local durante crises globais.',
      disagree: 'Restringir vendas tira crédito e modernização técnica de fazendas locais e reduz o valor da terra dos agricultores.',
      agreeEx: 'Limites legais estritos à aquisição de terras rurais por estrangeiros em dezenas de países.',
      disagreeEx: 'Mercado fundiário aberto sem distinção entre compradores nacionais e estrangeiros.',
      note: 'Foca em soberania territorial e alimentar frente ao mercado global de ativos.'
    },
    en: {
      q: 'Strategic farmland and domestic freshwater rights should not be sold to foreign corporations or foreign sovereign funds.',
      plain: 'Asks whether farmland and water assets must stay under domestic ownership rather than being open to foreign buyers.',
      analogy: 'Like keeping the neighborhood’s orchard and water spring owned locally rather than selling them to distant investors.',
      agree: 'Safeguards national food security so foreign states cannot control food exports during shortages.',
      disagree: 'Banning foreign buyers lowers land values for local farmers and blocks capital for irrigation and upgrades.',
      agreeEx: 'Statutory restrictions on foreign farmland purchases across dozens of countries.',
      disagreeEx: 'Open property markets treating domestic and foreign land buyers equally.',
      note: 'Tests territorial resource protectionism versus global asset openness.'
    }
  },
  {
    id: 'comercio_14', axisId: 'comercio', agreePole: 'RIGHT', ctxPt: CTX_COM_PT.globalizacao, ctxEn: CTX_COM_EN.globalizacao,
    pt: {
      q: 'Cadeias produtivas globais, onde cada peça é fabricada onde há maior vantagem técnica, tornam os produtos melhores e mais baratos para todos.',
      plain: 'Pergunta se dividir a fabricação de um produto entre vários países é positivo ou gera dependência arriscada.',
      analogy: 'É como montar uma orquestra reunindo os melhores músicos de várias cidades para tocar juntos com mais qualidade.',
      agree: 'Sem cadeias globais eficientes, celulares, carros e medicamentos custariam várias vezes mais caro.',
      disagree: 'Cadeias muito esticadas rompem facilmente diante de greves portuárias, epidemias ou conflitos diplomáticos.',
      agreeEx: 'Integração produtiva global das cadeias de eletrônicos e indústria automotiva (KOF Index).',
      disagreeEx: 'Esforços nacionais de encurtamento e internalização de toda a cadeia produtiva.',
      note: 'Mede adesão ao modelo de divisão internacional do trabalho.'
    },
    en: {
      q: 'Global supply chains—making each component where expertise and efficiency are highest—deliver better, more affordable goods for everyone.',
      plain: 'Asks whether splitting production across countries brings welcome efficiency rather than dangerous fragility.',
      analogy: 'Like assembling an orchestra from the finest musicians across many cities to perform at a higher standard.',
      agree: 'Without global specialization, phones, medical scanners, and clean tech would cost several times more.',
      disagree: 'Long global supply chains snap easily when pandemics, port strikes, or foreign blockades hit.',
      agreeEx: 'Cross-border manufacturing ecosystems in electronics and autos.',
      disagreeEx: 'Full-stack domestic manufacturing localization policies.',
      note: 'Measures support for international division of labor.'
    }
  },
  {
    id: 'comercio_15', axisId: 'comercio', agreePole: 'LEFT', ctxPt: CTX_COM_PT.tarifas, ctxEn: CTX_COM_EN.tarifas,
    pt: {
      q: 'Subsídios agrícolas e industriais devem apoiar produtores nacionais para garantir que o país nunca dependa exclusivamente de importações.',
      plain: 'Pergunta se o Estado deve ajudar produtores locais contra importações baratas para manter capacidade própria.',
      analogy: 'É como manter pelo menos uma oficina mecânica funcionando na cidade com apoio coletivo para não precisar rebocar todo carro para outra região.',
      agree: 'Preserva o conhecimento produtivo local e protege áreas rurais e cidades industriais contra choques externos.',
      disagree: 'Subsídios permanentes distorcem preços, custam caro ao orçamento e frequentemente prejudicam produtores pobres de outros países.',
      agreeEx: 'Política Agrícola Comum europeia e programas nacionais de apoio agrícola e industrial.',
      disagreeEx: 'Eliminação ampla de subsídios setoriais na Nova Zelândia desde os anos 1980.',
      note: 'Une proteção comercial interna à segurança produtiva doméstica.'
    },
    en: {
      q: 'Public subsidies should back domestic farmers and manufacturers so the nation never relies solely on imports for core goods.',
      plain: 'Asks whether supporting local farms and factories with public funds beats relying on cheaper imports.',
      analogy: 'Like supporting a local grain mill so the town never loses its own bread-making know-how even when outside flour is cheap.',
      agree: 'Preserves vital technical know-how and sustains rural towns against global price swings.',
      disagree: 'Ongoing subsidies bloat budgets, raise food/tax costs, and undercut poorer exporting farmers abroad.',
      agreeEx: 'European Common Agricultural Policy and US/Asian farm and industrial subsidies.',
      disagreeEx: 'New Zealand’s comprehensive 1980s elimination of agricultural subsidies.',
      note: 'Tests domestic production support against open unsubsidized trade.'
    }
  },
  {
    id: 'comercio_16', axisId: 'comercio', agreePole: 'RIGHT', ctxPt: CTX_COM_PT.globalizacao, ctxEn: CTX_COM_EN.globalizacao,
    pt: {
      q: 'O idioma e a cultura nacionais permanecem saudáveis em um mundo globalizado sem precisar de cotas obrigatórias contra filmes ou músicas estrangeiras.',
      plain: 'Pergunta se produções culturais locais devem competir livremente ou ter reserva obrigatória de espaço na TV, cinema e rádio.',
      analogy: 'É como deixar os leitores escolherem livremente na livraria em vez de obrigar toda loja a reservar metade da vitrine para autores da cidade.',
      agree: 'Criadores locais têm talento para conquistar públicos no mundo todo por qualidade própria sem impor o que as pessoas assistem.',
      disagree: 'Estúdios estrangeiros gigantes com distribuição mundial esmagam cinemas e línguas nacionais sem cotas mínimas de tela.',
      agreeEx: 'Liberdade plena de mercado audiovisual sem cotas nacionais em salas ou streaming.',
      disagreeEx: 'Cotas culturais de conteúdo nacional/europeu na França, Canadá e Coreia do Sul.',
      note: 'Explora protecionismo cultural versus globalismo cultural e comercial.'
    },
    en: {
      q: 'National language and culture stay vibrant in a globalized world without needing mandatory quotas restricting foreign films or music.',
      plain: 'Asks whether local arts and media should compete freely rather than relying on mandatory screen quotas against foreign media.',
      analogy: 'Like letting listeners freely choose their playlists instead of requiring radio stations to play a fixed quota of local tracks.',
      agree: 'Talented local artists thrive globally on merit without officials rationing what audiences watch or hear.',
      disagree: 'Mega-budget foreign media conglomerates crowd out local languages and storytellers without screen quotas.',
      agreeEx: 'Open media markets without local-content quotas.',
      disagreeEx: 'Cultural screen-quota rules in France, Canada, and South Korea.',
      note: 'Covers cultural protectionism versus open cultural exchange.'
    }
  },
  {
    id: 'comercio_17', axisId: 'comercio', agreePole: 'LEFT', ctxPt: CTX_COM_PT.tarifas, ctxEn: CTX_COM_EN.tarifas,
    pt: {
      q: 'Quando o governo protege um setor estratégico contra exportações estrangeiras subsidiadas ("dumping"), está defendendo a competição justa.',
      plain: 'Pergunta se tarifas antidumping são uma defesa necessária contra países que vendem temporariamente abaixo do custo para quebrar rivais.',
      analogy: 'É como impedir que uma grande rede venda abaixo do prejuízo por seis meses só para fechar a loja da esquina e depois dominar tudo.',
      agree: 'Sem defesa comercial ágil, fábricas locais eficientes fecham diante de concorrência desleal bancada por governos estrangeiros.',
      disagree: 'Processos antidumping são facilmente capturados por empresas locais ineficientes que apenas não querem baixar preços.',
      agreeEx: 'Direitos compensatórios e medidas antidumping reconhecidas dentro das regras de defesa comercial.',
      disagreeEx: 'Abolição unilateral de tarifas retaliatórias para manter insumos baratos ao restante da economia.',
      note: 'Reflete postura protecionista defensiva contra concorrência externa agressiva.'
    },
    en: {
      q: 'Protecting domestic producers with tariffs against subsidized foreign goods ("dumping") defends fair competition.',
      plain: 'Asks whether countervailing tariffs are justified when foreign governments heavily subsidize cheap exports.',
      analogy: 'Like stopping an outside chain from pricing below cost just long enough to put local shops out of business.',
      agree: 'Levels the playing field so efficient domestic plants are not wiped out by foreign state subsidies.',
      disagree: 'Anti-dumping claims are routinely abused by sluggish domestic firms trying to block cheaper competitors.',
      agreeEx: 'Anti-dumping and countervailing border duties on subsidized steel and EVs.',
      disagreeEx: 'Unilateral free-trade policies welcoming cheap foreign goods regardless of subsidies.',
      note: 'Tests defensive trade protection against subsidized foreign competition.'
    }
  },
  {
    id: 'comercio_18', axisId: 'comercio', agreePole: 'RIGHT', ctxPt: CTX_COM_PT.globalizacao, ctxEn: CTX_COM_EN.globalizacao,
    pt: {
      q: 'Em decisões econômicas, a cooperação comercial mundial aberta produz resultados melhores do que políticas de autossuficiência nacional.',
      plain: 'Pergunta qual rumo geral deve prevalecer no comércio exterior: abertura ampla aos mercados globais ou foco protecionista interno.',
      analogy: 'É como escolher entre participar ativamente do mercado da cidade inteira ou tentar fabricar tudo sozinho no próprio quintal.',
      agree: 'Abertura comercial tirou bilhões de pessoas da pobreza extrema ao redor do mundo nas últimas décadas.',
      disagree: 'Globalização sem proteção concentra fábricas em poucos polos e deixa países inteiros vulneráveis como meros exportadores de matéria-prima.',
      agreeEx: 'Integração comercial aberta defendida pela OMC e países exportadores abertos.',
      disagreeEx: 'Modelos protecionistas de substituição de importações e fortalecimento interno fechado.',
      note: 'Sintetiza o contraste geral entre Globalismo e Protecionismo.'
    },
    en: {
      q: 'In trade policy, open global economic cooperation consistently outperforms policies of national economic self-sufficiency.',
      plain: 'Asks whether broad international trade openness beats inward-looking protectionism overall.',
      analogy: 'Like thriving by exchanging skills with the whole city rather than trying to grow and sew everything inside your own yard.',
      agree: 'Open global trade helped lift over a billion people out of extreme poverty while cutting consumer prices.',
      disagree: 'Unchecked globalization hollow out local manufacturing and turns whole nations into raw-material suppliers.',
      agreeEx: 'High KOF Economic Globalisation economies.',
      disagreeEx: 'Import-substitution and high-tariff protective industrialization.',
      note: 'Summarizes the broad Globalism vs. Protectionism axis.'
    }
  },
  {
    id: 'comercio_19', axisId: 'comercio', agreePole: 'LEFT', ctxPt: CTX_COM_PT.globalizacao, ctxEn: CTX_COM_EN.globalizacao,
    pt: {
      q: 'Dados estratégicos de cidadãos, telecomunicações e redes financeiras nacionais devem ser processados em servidores sob jurisdição nacional, não por gigantes estrangeiros sem controle.',
      plain: 'Pergunta se soberania digital e industrial sobre infraestrutura de dados exige regras protetivas locais.',
      analogy: 'É como guardar os arquivos do cofre da cidade dentro de um prédio local protegido pelas nossas leis, e não em outro país.',
      agree: 'Impede que leis de vigilância ou sanções estrangeiras bloqueiem serviços vitais e dados nacionais da noite para o dia.',
      disagree: 'Exigir servidores locais fragmenta a internet, encarece nuvem computacional para startups e isola o setor digital.',
      agreeEx: 'Regras de soberania digital e nuvem soberana adotadas na União Europeia e grandes economias.',
      disagreeEx: 'Fluxo global livre de dados computacionais sem exigências territoriais de hospedagem.',
      note: 'Atualiza o eixo Protecionismo × Globalismo para a soberania tecnológica e de dados.'
    },
    en: {
      q: 'Strategic citizen, telecom, and financial data should be hosted under domestic jurisdiction rather than controlled by unaccountable foreign tech giants.',
      plain: 'Asks whether digital sovereignty rules should keep vital cloud infrastructure inside national borders.',
      analogy: 'Like keeping the town’s essential medical and bank archives inside a local vault governed by our own laws.',
      agree: 'Protects vital infrastructure from foreign surveillance laws or sudden overseas shutdown sanctions.',
      disagree: 'Data-localization rules split the open internet and raise cloud costs for small domestic startups.',
      agreeEx: 'European sovereign-cloud frameworks and strategic digital localization rules.',
      disagreeEx: 'Free cross-border digital data flows without territorial server mandates.',
      note: 'Extends Protectionism vs. Globalism into digital and data sovereignty.'
    }
  },
  {
    id: 'comercio_20', axisId: 'comercio', agreePole: 'RIGHT', ctxPt: CTX_COM_PT.tarifas, ctxEn: CTX_COM_EN.tarifas,
    pt: {
      q: 'Reduzir tarifas sobre máquinas, peças e insumos importados é a forma mais rápida de tornar nossas próprias empresas competitivas para exportar.',
      plain: 'Pergunta se baratear componentes importados ajuda a indústria nacional mais do que protegê-la com taxas.',
      analogy: 'É como deixar o marceneiro local comprar serras melhores de fora sem imposto pesado para que os móveis dele fiquem melhores e mais baratos.',
      agree: 'Fábricas locais perdem clientes lá fora quando são obrigadas a pagar caro por peças nacionais protegidas.',
      disagree: 'Zerar tarifas sobre insumos quebra os fabricantes intermediários locais de máquinas e componentes.',
      agreeEx: 'Estratégias exportadoras baseadas em tarifa zero para bens de capital e insumos industriais.',
      disagreeEx: 'Proteção linear de toda a cadeia produtiva desde matérias-primas até máquinas finais.',
      note: 'Mostra como livre comércio de insumos sustenta a competitividade exportadora.'
    },
    en: {
      q: 'Cutting import tariffs on foreign machinery, parts, and industrial inputs is the fastest way to make domestic firms globally competitive.',
      plain: 'Asks whether cheaper imported tools and components help local businesses more than tariff shields.',
      analogy: 'Like letting a local carpenter buy the finest affordable saws from abroad so their furniture competes worldwide.',
      agree: 'Local factories lose export contracts when border duties inflate the price of essential machinery and parts.',
      disagree: 'Cutting tariffs on components wipes out local machine-tool makers and suppliers.',
      agreeEx: 'Export-oriented zero-tariff input policies in dynamic manufacturing economies.',
      disagreeEx: 'Full-chain tariff protection spanning parts as well as finished goods.',
      note: 'Highlights free-trade supply access versus full domestic chain protection.'
    }
  }
]);
