/**
 * Polus (12 Axes) — Polus v2.0 — Group 4A: Religião & Moral (40 universal items)
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */
import { buildItems } from './sources.mjs';

const CTX_REL_PT = {
  estado: {
    brasil: 'No Brasil, a Constituição prevê um Estado laico desde 1891, mas debates seguem sobre ensino religioso, símbolos em tribunais e isenções de templos.',
    'estados-unidos': 'Nos EUA, a Primeira Emenda proíbe religião oficial do Estado, enquanto cortes julgam orações em escolas públicas e subsídios a escolas confessionais.',
    portugal: 'Em Portugal, a Lei da Liberdade Religiosa garante Estado laico com cooperação em ensino confessional facultativo e feriados tradicionais.',
    'reino-unido': 'No Reino Unido, a Igreja da Inglaterra ainda tem bispos na Câmara dos Lordes, embora a sociedade britânica seja amplamente secular.',
    europa: 'A França adota laicidade estrita (laïcité) vedando símbolos religiosos ostensivos em escolas estatais; já a Alemanha arrecada imposto eclesiástico opcional via Estado.',
    'america-latina': 'Países como Uruguai seguem laicidade estrita há mais de um século, enquanto outros mantêm feriados e parcerias sociais com igrejas.',
    global: 'Estados escolhem entre separação rígida entre governo e fé ou cooperação pública e reconhecimento moral da religião.'
  },
  escolas: {
    brasil: 'No Brasil, a lei prevê ensino religioso de matrícula facultativa em escolas públicas, gerando atrito entre ensino confessional e laico.',
    'estados-unidos': 'Nos EUA, aulas confessionais ou orações lideradas por professores em escolas públicas são barradas, mas grupos estudantis fora da aula são livres.',
    portugal: 'Em Portugal, alunos de escolas públicas podem optar ou não pela disciplina de Educação Moral e Religiosa.',
    'reino-unido': 'No Reino Unido, escolas estatais incluem aulas de educação religiosa comparada e muitas instituições confessionais recebem verba pública.',
    europa: 'Na França, escolas públicas não oferecem catequese ou religião confessional; na Áustria e Alemanha há aulas confessionais facultativas.',
    'america-latina': 'No Uruguai, escolas públicas são estritamente seculares; em países andinos, aulas de religião ainda têm presença comum.',
    global: 'O dilema avalia se a escola pública deve ficar neutra fora do tema religioso ou oferecer espaço para formação moral e espiritual.'
  }
};

const CTX_REL_EN = {
  estado: {
    brasil: 'Brazil has been constitutionally secular since 1891, though courts regularly weigh courtroom religious symbols, church tax exemptions, and school classes.',
    'estados-unidos': 'In the US, the First Amendment bars an established religion while courts debate school prayer and public funding for faith schools.',
    portugal: 'Portugal’s secular republic guarantees church–state separation alongside cooperative holidays and optional religious education.',
    'reino-unido': 'In the UK, Anglican bishops still hold seats in the House of Lords within a largely secular society.',
    europa: 'France enforces strict secularism (laïcité) banning religious displays in state schools; Germany collects optional church taxes for members.',
    'america-latina': 'Uruguay maintains strict century-old state secularism, whereas neighbors debate public cooperation with faith charities.',
    global: 'Governments balance strict church–state separation against public recognition and partnership with religious traditions.'
  },
  escolas: {
    brasil: 'In Brazil, optional religious classes in public schools trigger recurring court and curriculum debates.',
    'estados-unidos': 'In the US, teacher-led religious instruction is barred in public schools while student-led voluntary clubs remain legal.',
    portugal: 'In Portugal, public school students may voluntarily opt into or out of Moral and Religious Education.',
    'reino-unido': 'In the UK, state-funded faith schools exist alongside comparative religious studies across public schools.',
    europa: 'French state schools prohibit religious instruction; Germany and Austria offer optional faith classes.',
    'america-latina': 'Uruguay bans religious instruction in state schools, while several neighboring systems offer optional classes.',
    global: 'Policy divides over keeping public schools strictly secular versus offering optional religious or heritage instruction.'
  }
};

const CTX_MOR_PT = {
  familia: {
    brasil: 'No Brasil, uniões homoafetivas têm reconhecimento legal equivalente desde decisões judiciais e resoluções de 2011–2013, mantendo debate cultural intenso.',
    'estados-unidos': 'Nos EUA, casamento igualitário foi federalizado em 2015, mas debates sobre família, gênero e direitos reprodutivos seguem acirrados entre estados.',
    portugal: 'Em Portugal, casamento igualitário, adoção e mudanças legais de gênero foram aprovados pelo Parlamento na última década.',
    'reino-unido': 'No Reino Unido, igualdade civil no casamento convive com debates ativos sobre políticas de gênero em escolas e esportes.',
    europa: 'A Europa Ocidental lidera reformas progressistas em família e identidade, enquanto países do Leste Europeu defendem estatutos familiares tradicionais.',
    'america-latina': 'Argentina, Uruguai, Chile e Colômbia aprovaram amplos direitos civis familiares enquanto setores conservadores resistem na região.',
    global: 'Contrasta ampliação legal para novos modelos familiares e autonomia pessoal contra defesa das instituições familiares tradicionais.'
  },
  costumes: {
    brasil: 'No Brasil, debates sobre aborto, descriminalização de drogas, igualdade de gênero e liberdade artística dividem progressistas e conservadores.',
    'estados-unidos': 'Nos EUA, "guerras culturais" sobre currículo escolar, autonomia corporal e normas tradicionais dominam eleições locais e nacionais.',
    portugal: 'Em Portugal, referendos e leis parlamentares consolidaram acesso legal ao aborto, descriminalização do consumo de drogas e eutanásia.',
    'reino-unido': 'No Reino Unido, debates culturais opõem políticas de igualdade e inclusão contra proteção de costumes tradicionais.',
    europa: 'Países nórdicos e ibéricos priorizam autonomia individual avançada; Hungria e Polônia enfatizam costumes conservadores na lei.',
    'america-latina': 'Na região, ondas reformistas sobre direitos reprodutivos e civis enfrentam forte reação de movimentos tradicionalistas.',
    global: 'Mede quanto a lei deve adaptar-se rapidamente à autonomia individual ou conservar normas morais e culturais consolidadas.'
  }
};

const CTX_MOR_EN = {
  familia: {
    brasil: 'In Brazil, courts legalized same-sex marriage and adoption in the early 2010s amid ongoing social debate.',
    'estados-unidos': 'In the US, marriage equality is settled federally while states sharply divide over abortion, schooling, and gender rules.',
    portugal: 'In Portugal, Parliament passed marriage equality, joint adoption, and progressive civil-status reforms.',
    'reino-unido': 'In the UK, equal marriage enjoys broad consensus while sports and youth gender regulations stay contested.',
    europa: 'Western Europe favors inclusive modern family law while Eastern members like Hungary defend traditional constitutional family definitions.',
    'america-latina': 'Argentina, Uruguay, Chile, and Colombia enacted equal family laws alongside strong traditionalist pushback elsewhere.',
    global: 'Measures legal recognition of diverse family and personal identities versus preserving traditional family norms.'
  },
  costumes: {
    brasil: 'In Brazil, abortion access, gender equality rules, and drug policy sit at the center of progressive vs. conservative debates.',
    'estados-unidos': 'In the US, bodily autonomy, school social norms, and moral traditions define local and national culture debates.',
    portugal: 'Portugal legalized early abortion by referendum and allows regulated medical aid in dying.',
    'reino-unido': 'UK public debate balances diversity and inclusion initiatives with preservation of traditional institutions.',
    europa: 'Nordic nations lead on progressive individual autonomy, whereas conservative states protect traditional social customs.',
    'america-latina': 'Legal reforms on reproductive rights and personal autonomy meet vigorous traditionalist opposition across the region.',
    global: 'Tests whether law should embrace rapid social emancipation or preserve inherited moral boundaries.'
  }
};

export const GROUP_4 = buildItems([
  // ── RELIGIÃO (20: odd=LEFT/Irreligioso, even=RIGHT/Religioso) — strictly public/institutional ──
  {
    id: 'religiao_01', axisId: 'religiao', agreePole: 'LEFT', ctxPt: CTX_REL_PT.estado, ctxEn: CTX_REL_EN.estado,
    pt: {
      q: 'O Estado deve ser estritamente laico: leis e decisões de governo devem basear-se apenas em evidências civis, nunca em doutrinas religiosas.',
      plain: 'Pergunta se argumentos religiosos devem ficar fora da criação de leis que obrigam todos os cidadãos, crentes ou não.',
      analogy: 'É como decidir o regulamento de trânsito da cidade apenas por segurança física, sem usar regras internas de uma única congregação.',
      agree: 'Garante igualdade de direitos entre pessoas de todas as religiões e quem não segue nenhuma.',
      disagree: 'Valores espirituais tradicionais moldaram princípios morais sólidos e não deveriam ser banidos da vida pública.',
      agreeEx: 'Princípio de neutralidade religiosa estrita em constituições seculares modernas.',
      disagreeEx: 'Leis baseadas explicitamente em tradições morais ou preceitos confessionais oficiais.',
      note: 'Trata do papel institucional da religião no governo, não da fé pessoal do indivíduo.'
    },
    en: {
      q: 'The state should remain strictly secular: public laws and government policies must rely solely on civic reasons, never religious doctrine.',
      plain: 'Asks whether binding public laws should be justified strictly by shared civic grounds rather than religious scripture.',
      analogy: 'Like writing town building codes based purely on structural safety rather than the rules of any single church.',
      agree: 'Protects equal citizenship for believers of every faith and non-believers alike.',
      disagree: 'Excluding moral traditions rooted in faith strips public life of enduring ethical anchors.',
      agreeEx: 'Strict constitutional church–state neutrality separating lawmaking from theology.',
      disagreeEx: 'Legal systems explicitly grounded in religious moral or scriptural codes.',
      note: 'Covers institutional lawmaking, not personal religious faith or worship.'
    }
  },
  {
    id: 'religiao_02', axisId: 'religiao', agreePole: 'RIGHT', ctxPt: CTX_REL_PT.escolas, ctxEn: CTX_REL_EN.escolas,
    pt: {
      q: 'Escolas públicas devem poder oferecer ensino religioso ou momentos facultativos de formação espiritual para alunos cujas famílias assim desejarem.',
      plain: 'Pergunta se escolas mantidas pelo Estado deveriam dar espaço opcional à instrução religiosa em vez de proibi-la completamente.',
      analogy: 'É como a escola pública disponibilizar uma aula eletiva fora ou dentro da grade para famílias interessadas, sem obrigar ninguém.',
      agree: 'Respeita o direito das famílias religiosas de verem seus valores reconhecidos na educação pública sem pagar escola particular.',
      disagree: 'A escola pública financiada por todos não deveria promover doutrina confessional alguma; o ensino religioso cabe às famílias e templos.',
      agreeEx: 'Aulas confessionais opcionais em escolas estatais da Alemanha, Espanha, Portugal e Áustria (Pew/RAS).',
      disagreeEx: 'Proibição estrita de ensino religioso confessional em escolas públicas da França e Estados Unidos.',
      note: 'Refere-se ao caráter facultativo em escola pública frente à neutralidade secular estrita.'
    },
    en: {
      q: 'Public schools should be allowed to offer optional religious education or spiritual instruction when families request it.',
      plain: 'Asks whether state schools may host voluntary faith-based classes for interested families rather than banning them strictly.',
      analogy: 'Like offering an optional elective track on public campus for families who sign up, while keeping attendance strictly voluntary.',
      agree: 'Respects religious taxpaying parents without forcing them into private tuition.',
      disagree: 'Tax-funded public schools should stay neutral; religious instruction belongs in homes and houses of worship.',
      agreeEx: 'Optional public-school religion classes in Germany, Austria, Spain, and Portugal.',
      disagreeEx: 'Strict exclusion of devotional religious teaching in US and French public schools.',
      note: 'Tests optional institutional religious presence in public schooling.'
    }
  },
  {
    id: 'religiao_03', axisId: 'religiao', agreePole: 'LEFT', ctxPt: CTX_REL_PT.estado, ctxEn: CTX_REL_EN.estado,
    pt: {
      q: 'Organizações e instituições religiosas deveriam pagar os mesmos impostos comerciais sobre imóveis e receitas lucrativas que entidades civis comuns.',
      plain: 'Pergunta se igrejas e instituições religiosas devem perder privilégios tributários amplos quando têm grandes propriedades ou receitas econômicas.',
      analogy: 'É como cobrar taxa de limpeza urbana de todo prédio grande comercial ou associativo da rua sem dar isenção automática por crença.',
      agree: 'Evita subsídio indireto pago por contribuintes não religiosos e impede uso de isenções para negócios privados.',
      disagree: 'Tributar templos sufocaria comunidades locais e obras sociais gratuitas que aliviam o orçamento público.',
      agreeEx: 'Cobrança tributária sobre atividades econômicas ou patrimoniais de instituições religiosas.',
      disagreeEx: 'Imunidade tributária constitucional ampla concedida a templos e organizações confessionais.',
      note: 'Obras assistenciais comprovadas podem receber isenção por mérito social laico, igual a qualquer ONG.'
    },
    en: {
      q: 'Religious institutions should pay the same taxes on properties and commercial revenues as ordinary civic or non-religious entities.',
      plain: 'Asks whether churches and religious organizations should face ordinary taxes rather than special religious tax exemptions.',
      analogy: 'Like asking every large building on the street to pay standard city property fees regardless of its beliefs.',
      agree: 'Ends indirect taxpayer subsidies for specific faiths and curbs abuse of tax-exempt commercial holdings.',
      disagree: 'Taxing houses of worship would crush small neighborhood congregations and vital religious charities.',
      agreeEx: 'Taxation of non-charitable religious property and commercial holdings.',
      disagreeEx: 'Broad constitutional tax immunity for churches and religious bodies.',
      note: 'Verified non-profit soup kitchens or clinics can still qualify under secular charity rules.'
    }
  },
  {
    id: 'religiao_04', axisId: 'religiao', agreePole: 'RIGHT', ctxPt: CTX_REL_PT.estado, ctxEn: CTX_REL_EN.estado,
    pt: {
      q: 'As leis e a cultura cívica do país ganham quando reconhecem publicamente os valores morais e o patrimônio histórico religioso da sociedade.',
      plain: 'Pergunta se o Estado deve reconhecer raízes religiosas na cultura pública em vez de apagar símbolos e referências históricas.',
      analogy: 'É como manter o nome tradicional de praças e feriados ligados à história local em vez de trocar tudo por números neutros.',
      agree: 'Reconhece a história moral real da maioria da população e fortalece o sentido de comunidade e dever ético.',
      disagree: 'Dar destaque oficial a uma tradição religiosa faz cidadãos de outras crenças ou ateus se sentirem cidadãos de segunda classe.',
      agreeEx: 'Reconhecimento constitucional da herança religiosa em diversos países europeus e latino-americanos.',
      disagreeEx: 'Laicidade rigorosa que remove referências, juramentos e símbolos religiosos de prédios estatais.',
      note: 'Avalia o lugar simbólico e moral da religião na esfera cívica nacional.'
    },
    en: {
      q: 'Public laws and civic life are stronger when they openly honor society’s religious heritage and traditional moral principles.',
      plain: 'Asks whether government and civic culture should acknowledge historic faith traditions rather than stripping all religious references.',
      analogy: 'Like preserving traditional town-square heritage names and holidays rather than scrubbing every historic reference.',
      agree: 'Honors deep ethical roots shared by generations and strengthens community responsibility.',
      disagree: 'Official religious recognition makes citizens of minority faiths or no religion feel like outsiders.',
      agreeEx: 'Constitutional recognition of religious heritage in European and Commonwealth civic traditions.',
      disagreeEx: 'Strict secular neutrality removing oaths, mottos, and religious displays from state buildings.',
      note: 'Measures symbolic and moral status of religion in public civic life.'
    }
  },
  {
    id: 'religiao_05', axisId: 'religiao', agreePole: 'LEFT', ctxPt: CTX_REL_PT.estado, ctxEn: CTX_REL_EN.estado,
    pt: {
      q: 'Símbolos religiosos permanentes, como cruzes, textos sagrados ou imagens, devem ser retirados de tribunais, parlamentos e repartições públicas.',
      plain: 'Pergunta se prédios públicos onde todos os cidadãos são julgados ou atendidos devem ser livres de símbolos de qualquer religião.',
      analogy: 'É como manter a sala do juiz de um torneio sem bandeiras de nenhum dos times competidores para todos confiarem na imparcialidade.',
      agree: 'Transmite a todo cidadão — crente, de minoria ou ateu — a certeza visual de julgamento e atendimento estritamente imparciais.',
      disagree: 'Esses símbolos representam séculos de história cultural do país, não perseguição contra quem pensa diferente.',
      agreeEx: 'Proibição de símbolos confessionais permanentes em órgãos públicos conforme o princípio de laicidade estrita.',
      disagreeEx: 'Manutenção de crucifixos históricos ou referências religiosas em parlamentos e tribunais.',
      note: 'Foca em imparcialidade simbólica estatal frente à preservação de tradições visíveis.'
    },
    en: {
      q: 'Permanent religious symbols—such as crosses, sacred texts, or icons—should be removed from courtrooms, parliaments, and public offices.',
      plain: 'Asks whether public buildings serving all citizens should remain free of sectarian religious symbols.',
      analogy: 'Like keeping the referee’s booth clear of any team’s colors so every player trusts their neutrality.',
      agree: 'Assures every resident—regardless of faith or non-belief—that state power treats everyone neutrally.',
      disagree: 'Historic symbols reflect national heritage and continuity rather than hostility toward minorities.',
      agreeEx: 'Strict secular courtroom and civil-service symbol neutrality.',
      disagreeEx: 'Retention of historic religious symbols in regional parliaments and courts in parts of Europe.',
      note: 'Focuses on institutional visual neutrality versus historical heritage.'
    }
  },
  {
    id: 'religiao_06', axisId: 'religiao', agreePole: 'RIGHT', ctxPt: CTX_REL_PT.estado, ctxEn: CTX_REL_EN.estado,
    pt: {
      q: 'Instituições religiosas que administram hospitais, escolas e abrigos sociais devem poder receber verbas públicas em igualdade com entidades civis.',
      plain: 'Pergunta se o Estado deve firmar parcerias financeiras com instituições religiosas que prestam serviços sociais à população.',
      analogy: 'É como a prefeitura contratar a cozinha comunitária de uma paróquia que já alimenta cem famílias, pagando pelo serviço prestado.',
      agree: 'Aproveita redes comunitárias de alta confiança que já atendem comunidades carentes com menos burocracia.',
      disagree: 'Dinheiro público não deve sustentar entidades que selecionam funcionários ou pacientes segundo regras confessionais.',
      agreeEx: 'Parcerias estatais com obras sociais e hospitais confessionais na Alemanha ("Diakonie/Caritas") e Reino Unido.',
      disagreeEx: 'Vedação constitucional rígida contra repasse de verba pública a entidades religiosas.',
      note: 'Separa cooperação assistencial laica-religiosa de muro financeiro estrito.'
    },
    en: {
      q: 'Religious charities that run hospitals, schools, and homeless shelters should be eligible for public funding on equal terms with secular charities.',
      plain: 'Asks whether public agencies should partner financially with faith-based charities delivering social services.',
      analogy: 'Like a town paying a neighborhood church soup kitchen the same per-meal grant it pays a secular community kitchen.',
      agree: 'Uses trusted grassroots networks that reach vulnerable residents compassionately and efficiently.',
      disagree: 'Taxpayer funds should not support organizations allowed to enforce religious rules in hiring or service.',
      agreeEx: 'Public social-service partnerships with church charities in Germany and the US.',
      disagreeEx: 'Strict separation barring public grants to religiously affiliated institutions.',
      note: 'Measures state–faith social partnership versus strict financial separation.'
    }
  },
  {
    id: 'religiao_07', axisId: 'religiao', agreePole: 'LEFT', ctxPt: CTX_REL_PT.estado, ctxEn: CTX_REL_EN.estado,
    pt: {
      q: 'Políticas de saúde pública, ciência e educação sexual devem seguir exclusivamente consensos científicos, sem vetos baseados em crenças religiosas.',
      plain: 'Pergunta se ciência e saúde pública devem prevalecer plenamente quando entram em choque com dogmas religiosos.',
      analogy: 'É como decidir protocolos médicos de emergência apenas por testes clínicos laboratoriais e dados hospitalares.',
      agree: 'Protege pacientes, pesquisa médica e jovens com informação confiável independentemente da doutrina de grupos específicos.',
      disagree: 'Questões como começo da vida, genética e moral sexual não são puramente técnicas e envolvem consciência religiosa legítima.',
      agreeEx: 'Diretrizes estritamente científicas em saúde reprodutiva e pesquisa biomédica.',
      disagreeEx: 'Restrições bioéticas e curriculares baseadas em doutrinas religiosas tradicionais.',
      note: 'Delimita ciência pública laica frente à influência bioética religiosa.'
    },
    en: {
      q: 'Public healthcare, scientific research, and health education must follow scientific consensus without religious vetoes.',
      plain: 'Asks whether medical and science policies should rely purely on clinical evidence rather than religious objections.',
      analogy: 'Like setting hospital safety protocols solely by clinical trials without asking outside moral councils to veto treatments.',
      agree: 'Safeguards patients, young people, and medical breakthroughs through reliable empirical evidence.',
      disagree: 'Bioethics, human life boundaries, and education involve fundamental moral questions where faith belongs at the table.',
      agreeEx: 'Evidence-based secular public health and biomedical research rules.',
      disagreeEx: 'Faith-informed statutory limits on reproductive care, stem-cell work, or curricula.',
      note: 'Draws the boundary between secular scientific policy and religious bioethics.'
    }
  },
  {
    id: 'religiao_08', axisId: 'religiao', agreePole: 'RIGHT', ctxPt: CTX_REL_PT.estado, ctxEn: CTX_REL_EN.estado,
    pt: {
      q: 'Médicos, servidores públicos e escolas confessionais devem ter direito amplo de objeção de consciência quando uma tarefa conflitar com sua fé.',
      plain: 'Pergunta se crenças religiosas individuais e institucionais merecem proteção legal para recusar procedimentos contrários à sua consciência.',
      analogy: 'É como garantir ao membro de uma equipe o direito de ser substituído por um colega numa tarefa específica que fere sua consciência moral.',
      agree: 'Ninguém deve ser forçado pelo Estado a escolher entre seu emprego e suas convicções religiosas mais profundas.',
      disagree: 'Quando servidores públicos ou clínicas únicas recusam atendimento garantido em lei, quem fica desamparado é o cidadão comum.',
      agreeEx: 'Cláusulas amplas de objeção de consciência religiosa em leis médicas e trabalhistas.',
      disagreeEx: 'Exigência de que todo serviço público e profissional cumpra a lei civil integralmente sem recusas.',
      note: 'Equilibra liberdade religiosa de consciência e acesso universal igualitário aos serviços.'
    },
    en: {
      q: 'Doctors, civil servants, and faith-run institutions should hold broad conscientious-objection rights when public mandates clash with their religious beliefs.',
      plain: 'Asks whether religious conscience should excuse professionals or faith institutions from duties that violate their beliefs.',
      analogy: 'Like letting a hospital nurse swap shifts with a colleague when a procedure violates deep religious convictions.',
      agree: 'Protects people of faith from being forced to abandon core beliefs or lose their careers.',
      disagree: 'Unchecked exemptions leave rural patients or citizens denied equal service guaranteed by law.',
      agreeEx: 'Robust religious conscience accommodations in healthcare and civic employment.',
      disagreeEx: 'Uniform public-duty standards requiring equal execution regardless of personal creed.',
      note: 'Balances religious conscience exemptions against equal public service.'
    }
  },
  {
    id: 'religiao_09', axisId: 'religiao', agreePole: 'LEFT', ctxPt: CTX_REL_PT.escolas, ctxEn: CTX_REL_EN.escolas,
    pt: {
      q: 'Escolas mantidas com dinheiro público não devem ensinar criacionismo nem dogmas de fé como equivalentes ao conhecimento científico nas aulas de ciências.',
      plain: 'Pergunta se o currículo científico escolar deve restringir-se estritamente a teorias científicas testadas.',
      analogy: 'É como ensinar astronomia usando telescópios e física nas aulas de ciências, deixando visões espirituais para aulas de história ou para casa.',
      agree: 'Mantém a clareza do método científico na educação básica sem confundir fé pessoal e evidência empírica.',
      disagree: 'As famílias devem poder pedir que escolas apresentem múltiplas visões sobre a origem da vida.',
      agreeEx: 'Separação curricular clara entre ciências naturais e ensino religioso ou filosofia.',
      disagreeEx: 'Inclusão curricular de visões religiosas sobre origens humanas nas escolas.',
      note: 'Respeitar a fé privada é totalmente compatível com manter aulas de ciências estritamente científicas.'
    },
    en: {
      q: 'Publicly funded schools must never teach creationism or religious dogma as equivalent to tested science in science classrooms.',
      plain: 'Asks whether science classes should stay strictly grounded in empirical scientific method without religious doctrines.',
      analogy: 'Like teaching chemistry strictly with lab evidence while leaving spiritual reflections for philosophy classes or family life.',
      agree: 'Keeps scientific literacy clear without blurring testable evidence and personal faith.',
      disagree: 'Parents should have a say when local communities want religious perspectives shared alongside science.',
      agreeEx: 'Strict science-curriculum neutrality enforced in public education.',
      disagreeEx: 'Attempts to teach religious origin doctrines inside science periods.',
      note: 'Separates public science standards from personal spiritual belief.'
    }
  },
  {
    id: 'religiao_10', axisId: 'religiao', agreePole: 'RIGHT', ctxPt: CTX_REL_PT.estado, ctxEn: CTX_REL_EN.estado,
    pt: {
      q: 'Líderes e comunidades religiosas exercem papel público legítimo ao orientar debates sobre leis, ética social e prioridades políticas.',
      plain: 'Pergunta se a voz organizada das religiões deve participar ativamente na construção da opinião pública e da legislação.',
      analogy: 'É como associações comunitárias e conselhos éticos opinarem abertamente nas audiências sobre novas leis da cidade.',
      agree: 'Igrejas e movimentos de fé representam milhões de cidadãos e trazem solidariedade e valores morais à política democrática.',
      disagree: 'Quando clérigos conduzem o debate legislativo, a liberdade de minorias não religiosas fica sob ameaça constante.',
      agreeEx: 'Participação ativa de conselhos religiosos e partidos democrata-cristãos na vida pública.',
      disagreeEx: 'Princípio secular que restringe a participação religiosa estritamente à esfera privada.',
      note: 'Reflete legitimidade democrática de argumentos religiosos na arena pública.'
    },
    en: {
      q: 'Religious leaders and faith communities play a legitimate public role in guiding debates on laws, social ethics, and national priorities.',
      plain: 'Asks whether organized religions belong at the center of public moral debate and lawmaking.',
      analogy: 'Like civic associations speaking freely at town hall meetings on fairness, poverty, and family policy.',
      agree: 'Faith communities speak for millions of citizens and bring timeless ethical care to public debate.',
      disagree: 'Heavy clerical influence in parliament risks turning majority religious rules into compulsory laws for everyone.',
      agreeEx: 'Active faith-based civic voices and Christian-democratic political traditions.',
      disagreeEx: 'Strict privatization of religion keeping faith voices out of lawmaking.',
      note: 'Measures legitimacy of organized religious input in public policy.'
    }
  },
  {
    id: 'religiao_11', axisId: 'religiao', agreePole: 'LEFT', ctxPt: CTX_REL_PT.estado, ctxEn: CTX_REL_EN.estado,
    pt: {
      q: 'O Estado não deveria financiar capelanias religiosas exclusivas em parlamentos, quartéis ou órgãos públicos com orçamento dos contribuintes.',
      plain: 'Pergunta se assistência espiritual e clérigos em órgãos oficiais devem ser custeados por instituições religiosas privadas, não pelo Estado.',
      analogy: 'É como deixar qualquer pessoa chamar seu próprio conselheiro espiritual no hospital sem a prefeitura manter padres ou pastores na folha salarial.',
      agree: 'Evita que impostos de cidadãos ateus ou de outras religiões paguem salários a clérigos escolhidos pelo governo.',
      disagree: 'Soldados, presos e pacientes hospitalizados têm direito ao apoio espiritual público garantido sem custo próprio.',
      agreeEx: 'Abolição de verba estatal direta para capelanias ou restrição ao voluntariado não remunerado.',
      disagreeEx: 'Corpos públicos de capelania militar e hospitalar pagos pelo orçamento nacional.',
      note: 'Foca no financiamento estatal de pessoal religioso oficial, preservando visitas voluntárias.'
    },
    en: {
      q: 'The state should not use taxpayer budgets to pay salaries for religious chaplains in parliaments, military bases, or public agencies.',
      plain: 'Asks whether religious counseling in state buildings should be privately supported rather than paid out of public tax funds.',
      analogy: 'Like letting hospital patients invite their own volunteer pastor rather than placing clergy on the city payroll.',
      agree: 'Stops public taxes collected from all citizens from paying salaries to state-selected clergy.',
      disagree: 'Deployed troops, inmates, and hospitalized patients deserve access to public spiritual support.',
      agreeEx: 'Secular volunteer access replacing taxpayer-salaried state chaplaincies.',
      disagreeEx: 'Publicly funded military and parliamentary chaplaincy corps.',
      note: 'Tests public taxpayer funding of clergy salaries, distinct from voluntary visits.'
    }
  },
  {
    id: 'religiao_12', axisId: 'religiao', agreePole: 'RIGHT', ctxPt: CTX_REL_PT.escolas, ctxEn: CTX_REL_EN.escolas,
    pt: {
      q: 'Uma sociedade secularizada demais perde seu sentido compartilhado de dever moral, solidariedade familiar e respeito à vida.',
      plain: 'Pergunta se o declínio da influência religiosa na vida pública enfraquece a base ética coletiva da sociedade.',
      analogy: 'É como notar que um bairro onde ninguém mais participa de tradições comuns fica mais isolado e individualista.',
      agree: 'Tradições espirituais sustentam o voluntariado, estabilidade familiar e noções sólidas do bem comum além do consumo material.',
      disagree: 'Países altamente seculares como Suécia, Dinamarca e Japão apresentam baixíssimo crime, alto voluntariado e forte solidariedade social.',
      agreeEx: 'Argumentos comunitaristas e conservadores que ligam coesão moral pública à vitalidade religiosa.',
      disagreeEx: 'Ética cívica humanista secular demonstrada em democracias nórdicas altamente seculares (WVS).',
      note: 'Captura a percepção sobre se a religião é alicerce moral coletivo necessário.'
    },
    en: {
      q: 'An overly secularized society loses its shared sense of moral duty, family solidarity, and reverence for life.',
      plain: 'Asks whether shrinking religious influence in public life harms social cohesion and shared moral standards.',
      analogy: 'Like noticing that a town loses shared warmth and mutual responsibility once old community gatherings fade.',
      agree: 'Spiritual heritage anchors charity, family bonds, and moral duties higher than material consumerism.',
      disagree: 'Highly secular democracies like Japan, Denmark, and Sweden enjoy low crime and strong mutual civic trust.',
      agreeEx: 'Faith-centered cultural arguments linking moral order to public religious vitality.',
      disagreeEx: 'Secular civic humanism backed by WVS high-trust secular societies.',
      note: 'Measures perceived moral necessity of religion for social cohesion.'
    }
  },
  {
    id: 'religiao_13', axisId: 'religiao', agreePole: 'LEFT', ctxPt: CTX_REL_PT.estado, ctxEn: CTX_REL_EN.estado,
    pt: {
      q: 'Feriados oficiais do calendário nacional deveriam celebrar principalmente datas cívicas e históricas seculares, tratando todas as religiões de forma neutra.',
      plain: 'Pergunta se os dias de descanso oficial do Estado devem deixar de privilegiar datas santas de uma religião específica.',
      analogy: 'É como comemorar o aniversário da cidade e o dia dos trabalhadores como feriados comuns, dando folgas flexíveis para cada credo particular.',
      agree: 'Mostra respeito igual a judeus, muçulmanos, espíritas, budistas e não crentes que trabalham e pagam impostos.',
      disagree: 'Feriados tradicionais são momentos queridos de reunião familiar ligados à história cultural do país, mesmo para quem não é praticante.',
      agreeEx: 'Propostas laicas de troca de feriados religiosos fixos por bancos flexíveis de dias festivos individuais.',
      disagreeEx: 'Manutenção de feriados oficiais ligados ao calendário cristão ou majoritário nacional.',
      note: 'Avalia neutralidade simbólica no calendário civil do Estado.'
    },
    en: {
      q: 'Official public holidays should emphasize shared civic and historical milestones, treating every religious calendar equally.',
      plain: 'Asks whether the national holiday calendar should stay neutral rather than prioritizing one majority faith’s holy days.',
      analogy: 'Like celebrating civic Founders Day nationwide while giving employees flexible floating days for their personal religious holidays.',
      agree: 'Treats believers of minority faiths and secular citizens equally without favoring one creed in law.',
      disagree: 'Traditional holidays anchor shared family time and national cultural memory for religious and secular families alike.',
      agreeEx: 'Floating personal religious-leave swaps replacing single-faith state holidays.',
      disagreeEx: 'Preserving majority religious holidays in the statutory national calendar.',
      note: 'Tests symbolic religious neutrality in official calendars.'
    }
  },
  {
    id: 'religiao_14', axisId: 'religiao', agreePole: 'RIGHT', ctxPt: CTX_REL_PT.estado, ctxEn: CTX_REL_EN.estado,
    pt: {
      q: 'Emissoras públicas e eventos cívicos oficiais devem dar espaço legítimo e respeitoso às tradições religiosas presentes no país.',
      plain: 'Pergunta se o espaço cívico aberto — inclusive mídia estatal e cerimônias públicas — deve acolher a expressão religiosa em vez de ocultá-la.',
      analogy: 'É como um festival municipal convidar corais e tradições espirituais da cidade junto a grupos culturais seculares.',
      agree: 'Liberdade religiosa significa acolher a expressão pública respeitosa de quem crê, não varrê-la para longe das vistas.',
      disagree: 'Cerimônias do Estado pertencem a todos os cidadãos juntos e não devem incluir ritos de fé.',
      agreeEx: 'Laicidade cooperativa aberta adotada nos EUA, Portugal e Alemanha.',
      disagreeEx: 'Laicidade de exclusão estrita ("laïcité" rígida) proibindo manifestações religiosas em atos públicos.',
      note: 'Distingue acolhimento plural público da exclusão laica estrita.'
    },
    en: {
      q: 'Public ceremonies and broadcasters should openly welcome respectful religious expression rather than scrubbing faith from civic life.',
      plain: 'Asks whether open civic spaces should accommodate faith naturally instead of keeping public life strictly religion-free.',
      analogy: 'Like a town festival welcoming neighborhood church choirs alongside secular bands rather than barring faith groups from the stage.',
      agree: 'True freedom of religion protects believers’ visible civic presence rather than hiding faith behind closed doors.',
      disagree: 'State ceremonies represent everyone together and lose neutrality when religious rituals take center stage.',
      agreeEx: 'Cooperative public accommodation of diverse religious expression.',
      disagreeEx: 'Strict exclusionary secularism barring faith elements from civic venues.',
      note: 'Contrasts welcoming public pluralism with strict secular exclusion.'
    }
  },
  {
    id: 'religiao_15', axisId: 'religiao', agreePole: 'LEFT', ctxPt: CTX_REL_PT.estado, ctxEn: CTX_REL_EN.estado,
    pt: {
      q: 'Discursos de ódio ou ofensa contra símbolos religiosos devem ser julgados sob regras gerais civis, nunca como crime especial de "blasfêmia".',
      plain: 'Pergunta se a lei deve proteger pessoas contra agressões, rejeitando totalmente crimes de heresia ou blasfêmia contra ideias religiosas.',
      analogy: 'É como permitir debates duros ou críticas satíricas sobre qualquer filosofia ou doutrina, punindo apenas ameaças a pessoas reais.',
      agree: 'Leis de blasfêmia historicamente censuram jornalistas, humoristas, reformadores e minorias religiosas dissidentes.',
      disagree: 'Insultos gratuitos a figuras sagradas ferem profundamente comunidades inteiras e provocam distúrbios civis graves.',
      agreeEx: 'Revogação completa de leis de blasfêmia na Irlanda, Dinamarca, Reino Unido e Canadá.',
      disagreeEx: 'Leis penais contra difamação religiosa e profanação em códigos tradicionais ou autoritários.',
      note: 'Proteger a liberdade de criticar dogmas é ponto central da laicidade liberal.'
    },
    en: {
      q: 'Criticism or mockery of religious beliefs and sacred symbols should never be prosecuted under special "blasphemy" crimes.',
      plain: 'Asks whether law should protect people from violence while keeping beliefs open to criticism without blasphemy laws.',
      analogy: 'Like allowing sharp debate or satire about any political philosophy while banning only physical threats against individuals.',
      agree: 'Blasphemy laws historically punish journalists, artists, dissenters, and minority sects.',
      disagree: 'Deliberate desecration of sacred symbols wounds entire communities and triggers violent unrest.',
      agreeEx: 'Repeal of blasphemy statutes across Ireland, Canada, Denmark, and the UK.',
      disagreeEx: 'Retention of criminal blasphemy or religious-insult laws.',
      note: 'Protects free debate over doctrines versus criminal bans on religious offense.'
    }
  },
  {
    id: 'religiao_16', axisId: 'religiao', agreePole: 'RIGHT', ctxPt: CTX_REL_PT.estado, ctxEn: CTX_REL_EN.estado,
    pt: {
      q: 'A identidade nacional e as instituições básicas de um país podem legitimamente inspirar-se em seus valores religiosos fundadores.',
      plain: 'Pergunta se princípios constitucionais e identitários do Estado devem refletir uma inspiração religiosa ou ser 100% neutros.',
      analogy: 'É como uma fundação comunitária manter seu lema moral original gravado na entrada em reconhecimento a quem a construiu.',
      agree: 'Preserva raízes éticas profundas sobre dignidade humana, perdão e responsabilidade cívica.',
      disagree: 'Misturar identidade nacional com uma religião específica transforma minorias religiosas ou descrentes em estrangeiros dentro do próprio país.',
      agreeEx: 'Preâmbulos constitucionais com referência espiritual e democracia cristã europeia.',
      disagreeEx: 'Constituições estritamente seculares sem referência teológica ou religiosa.',
      note: 'Trata do vínculo simbólico e normativo entre religião fundadora e Estado.'
    },
    en: {
      q: 'A nation’s civic identity and core institutions may legitimately draw inspiration from its founding religious traditions.',
      plain: 'Asks whether constitutional heritage should retain religious moral inspiration rather than strict theological neutrality.',
      analogy: 'Like a historic hospital keeping its founding charity motto above the doorway even as it welcomes everyone equally.',
      agree: 'Sustains moral anchors of human dignity, mercy, and civic duty rooted in shared history.',
      disagree: 'Merging national identity with one creed treats secular citizens and religious minorities as second-class.',
      agreeEx: 'Constitutional preambles referencing spiritual heritage in democracies such as Germany and Poland.',
      disagreeEx: 'Strictly secular constitutions avoiding religious references.',
      note: 'Measures symbolic constitutional affinity toward founding faith heritage.'
    }
  },
  {
    id: 'religiao_17', axisId: 'religiao', agreePole: 'LEFT', ctxPt: CTX_REL_PT.estado, ctxEn: CTX_REL_EN.estado,
    pt: {
      q: 'Nenhum servidor público, juiz ou parlamentar deveria invocar mandamentos religiosos para negar direitos civis garantidos pela Constituição.',
      plain: 'Pergunta se o dever impessoal da lei civil sempre prevalece sobre convicções religiosas pessoais no exercício de cargo público.',
      analogy: 'É como exigir que o funcionário do cartório registre todos os casamentos permitidos em lei sem recusar ninguém por opinião pessoal.',
      agree: 'Quem assume cargo pago por todos deve aplicar a lei igual para todos os cidadãos sem exceções confessionais.',
      disagree: 'Obrigar servidores a cumprir ordens contra sua consciência religiosa empurra cidadãos de fé para fora do serviço público.',
      agreeEx: 'Supremacia absoluta da lei civil no desempenho da função pública estatal.',
      disagreeEx: 'Flexibilizações religiosas para servidores em cargos civis e administrativos.',
      note: 'Reforça a separação estrita entre consciência pessoal e autoridade estatal.'
    },
    en: {
      q: 'No judge, legislator, or public official should ever invoke religious commands to deny civil rights guaranteed by constitutional law.',
      plain: 'Asks whether public officials must always apply neutral civil law even when it conflicts with their personal faith.',
      analogy: 'Like requiring a city marriage clerk to issue licenses equally to every eligible couple under the law.',
      agree: 'Officials sworn to uphold public law owe equal service to every citizen without religious gatekeeping.',
      disagree: 'Forcing officials to violate sincere religious beliefs drives faithful citizens out of public life.',
      agreeEx: 'Strict civil-law supremacy over official public duties.',
      disagreeEx: 'Individual religious conscience carve-outs for civil-service officials.',
      note: 'Tests priority of impartial civil law inside public office.'
    }
  },
  {
    id: 'religiao_18', axisId: 'religiao', agreePole: 'RIGHT', ctxPt: CTX_REL_PT.escolas, ctxEn: CTX_REL_EN.escolas,
    pt: {
      q: 'Redes escolares confessionais credenciadas devem poder receber financiamento estatal por aluno desde que ensinem também as disciplinas básicas comuns.',
      plain: 'Pergunta se escolas religiosas abertas ao público merecem receber verba pública por aluno igual às escolas civis.',
      analogy: 'É como a prefeitura custear a matrícula de estudantes em escolas comunitárias ligadas a igrejas quando elas seguem o ensino básico de matemática e línguas.',
      agree: 'Dá aos pais liberdade moral de escolher a formação dos filhos sem pagar imposto em dobro.',
      disagree: 'Verba pública só deve financiar escolas laicas abertas que não selecionam alunos ou professores por credo.',
      agreeEx: 'Financiamento estatal de escolas confessionais credenciadas nos Países Baixos, Irlanda e Reino Unido.',
      disagreeEx: 'Proibição de repassar verba educacional pública a escolas religiosas.',
      note: 'Reflete o modelo de financiamento público plural em educação confessional.'
    },
    en: {
      q: 'Accredited faith-based schools should be eligible for equal per-student public funding as long as they teach core academic subjects.',
      plain: 'Asks whether accredited religious schools should receive taxpayer per-pupil support just like secular schools.',
      analogy: 'Like a city funding student seats at community faith schools that meet full math and reading standards.',
      agree: 'Gives religious parents genuine educational choice without forcing them to pay tuition twice.',
      disagree: 'Public school taxes belong solely in non-sectarian schools open to all staff and students equally.',
      agreeEx: 'Public per-pupil funding of faith schools in the Netherlands, Ireland, and the UK.',
      disagreeEx: 'Strict separation reserving education budgets strictly for secular state schools.',
      note: 'Tests equal public funding of religious schools.'
    }
  },
  {
    id: 'religiao_19', axisId: 'religiao', agreePole: 'LEFT', ctxPt: CTX_REL_PT.estado, ctxEn: CTX_REL_EN.estado,
    pt: {
      q: 'O avanço natural da educação científica e da emancipação cívica tende positivamente a reduzir a influência política das religiões organizadas.',
      plain: 'Pergunta se você vê a secularização crescente das instituições públicas como um progresso positivo para a sociedade.',
      analogy: 'É como substituir explicações antigas de guias tradicionais por normas cívicas abertas e racionais debatidas por todos.',
      agree: 'A redução do poder político clerical historicamente ampliou direitos das mulheres, ciência livre e tolerância entre povos.',
      disagree: 'A perda do senso sagrado nas instituições gera vazio existencial, solidão urbana e relativismo moral.',
      agreeEx: 'Visão iluminista e secularista sobre progresso cívico-científico (WVS Secular-Rational Values).',
      disagreeEx: 'Defesa da centralidade religiosa como fonte indispensável de sentido moral coletivo.',
      note: 'Foca no papel público e político da secularização, nunca na crença íntima individual.'
    },
    en: {
      q: 'Growing scientific education and civic independence mark a positive decline in the political power of organized religion.',
      plain: 'Asks whether moving toward a more secular public square is healthy progress for modern society.',
      analogy: 'Like updating governance from ancient clerical oversight to open, evidence-based civic debate.',
      agree: 'Curbing clerical political power historically unlocked free scientific inquiry, women’s equality, and tolerance.',
      disagree: 'Pushing faith out of public life leaves behind civic emptiness, loneliness, and moral drift.',
      agreeEx: 'WVS Secular-Rational civic modernization perspective.',
      disagreeEx: 'Religious traditionalist defense of spiritual authority in society.',
      note: 'Captures public institutional secularism, distinct from private worship.'
    }
  },
  {
    id: 'religiao_20', axisId: 'religiao', agreePole: 'RIGHT', ctxPt: CTX_REL_PT.estado, ctxEn: CTX_REL_EN.estado,
    pt: {
      q: 'Em decisões difíceis de bioética, família e dignidade humana, o Estado deve respeitar princípios espirituais e tradições religiosas consolidadas.',
      plain: 'Pergunta se referências morais de matriz religiosa merecem peso normativo frente a inovações médicas ou mudanças sociais rápidas.',
      analogy: 'É como ouvir conselhos éticos antigos sobre respeito à vida antes de liberar experimentos radicais em laboratório.',
      agree: 'Protege limites éticos duradouros sobre a vida humana quando o pragmatismo científico ou mercantil quer acelerar sem freios.',
      disagree: 'Impor dogmas confessionais na lei médica ou familiar nega autonomia a milhões de cidadãos que não compartilham aquela fé.',
      agreeEx: 'Papel de comitês éticos religiosos em debates de bioética em países de tradição confessional forte.',
      disagreeEx: 'Bioética estritamente secular fundamentada apenas em consentimento e ciência.',
      note: 'Sintetiza o polo institucional Religioso frente ao Irreligioso.'
    },
    en: {
      q: 'On tough questions of bioethics, family, and human dignity, public law should respect enduring spiritual principles and religious traditions.',
      plain: 'Asks whether traditional spiritual ethics should guide lawmaking on life and bioethics alongside or over purely secular rules.',
      analogy: 'Like consulting timeless moral wisdom on human dignity before rushing into radical biological experiments.',
      agree: 'Guards the sacredness of human life against cold utilitarianism or commercial biotech pressure.',
      disagree: 'Encoding one faith’s theology into medical law overrides the conscience of non-believers and minority faiths.',
      agreeEx: 'Faith-grounded bioethical frameworks on life and family legislation.',
      disagreeEx: 'Purely secular consent-based bioethics.',
      note: 'Synthesizes institutional Religious versus Secular alignment.'
    }
  },

  // ── MORAL (20: odd=LEFT/Progressista, even=RIGHT/Tradicionalista) ──
  {
    id: 'moral_01', axisId: 'moral', agreePole: 'LEFT', ctxPt: CTX_MOR_PT.familia, ctxEn: CTX_MOR_EN.familia,
    pt: {
      q: 'Casais do mesmo sexo devem ter exatamente os mesmos direitos civis ao casamento e à adoção de crianças que casais heterossexuais.',
      plain: 'Pergunta se a lei civil de família deve garantir igualdade plena de casamento e adoção sem distinção de orientação afetiva.',
      analogy: 'É como dar a qualquer dupla adulta estável e responsável o mesmo contrato de sociedade familiar para cuidar de filhos e bens.',
      agree: 'Amor, cuidado e responsabilidade legal protegem crianças e dão segurança jurídica igual a todos os cidadãos.',
      disagree: 'O casamento tradicional entre homem e mulher desempenha papel histórico e biológico único que o direito deve preservar.',
      agreeEx: 'Casamento igualitário civil aprovado em mais de 35 países nas Américas e Europa.',
      disagreeEx: 'Restrição constitucional do casamento exclusivamente à união entre homem e mulher.',
      note: 'Marco central de igualdade civil no eixo Progressista × Tradicionalista.'
    },
    en: {
      q: 'Same-sex couples should hold the exact same legal rights to civil marriage and child adoption as opposite-sex couples.',
      plain: 'Asks whether family law should treat same-sex and opposite-sex couples identically in marriage and adoption.',
      analogy: 'Like granting any committed adult couple the exact same legal household partnership and parenting protections.',
      agree: 'Equal legal marriage safeguards children, taxes, and inheritance equally for every loving family.',
      disagree: 'Traditional marriage between a man and a woman reflects distinct biological and cultural foundations.',
      agreeEx: 'Full civil marriage and adoption equality enacted across the Americas and Western Europe.',
      disagreeEx: 'Constitutional rules reserving marriage exclusively to opposite-sex couples.',
      note: 'Core civil-equality benchmark on the Progressive vs. Traditionalist axis.'
    }
  },
  {
    id: 'moral_02', axisId: 'moral', agreePole: 'RIGHT', ctxPt: CTX_MOR_PT.familia, ctxEn: CTX_MOR_EN.familia,
    pt: {
      q: 'A preservação da família tradicional e da autoridade responsável dos pais é o pilar mais seguro para criar crianças equilibradas.',
      plain: 'Pergunta se fortalecer o modelo familiar clássico merece prioridade social frente a novos arranjos culturais.',
      analogy: 'É como confiar na estrutura sólida de uma casa construída com vigas tradicionais testadas ao longo de gerações.',
      agree: 'Estabilidade familiar de longo prazo reduz pobreza infantil, evasão escolar e insegurança emocional.',
      disagree: 'Famílias chefiadas por mães solo, avós ou casais diversos também educam com excelência quando recebem respeito e apoio.',
      agreeEx: 'Políticas pró-família tradicional adotadas em legislações conservadoras.',
      disagreeEx: 'Políticas inclusivas que apoiam e reconhecem igualmente todos os formatos familiares.',
      note: 'Reflete valorização das estruturas familiares herdadas.'
    },
    en: {
      q: 'Preserving the traditional family and responsible parental authority remains the surest foundation for raising well-grounded children.',
      plain: 'Asks whether traditional family structures merit strong cultural support over rapidly changing social models.',
      analogy: 'Like trusting time-tested architectural beams that have held up households safely across generations.',
      agree: 'Durable two-parent stability lowers child poverty and builds strong emotional security.',
      disagree: 'Single-parent, blended, and diverse households thrive just as well when backed by fair social support.',
      agreeEx: 'Traditional family-strengthening policies in conservative platforms.',
      disagreeEx: 'Plural family-law protections supporting every household configuration equally.',
      note: 'Reflects commitment to inherited family institutions.'
    }
  },
  {
    id: 'moral_03', axisId: 'moral', agreePole: 'LEFT', ctxPt: CTX_MOR_PT.costumes, ctxEn: CTX_MOR_EN.costumes,
    pt: {
      q: 'Mulheres devem ter autonomia legal sobre seu próprio corpo, incluindo acesso seguro à interrupção voluntária da gravidez no início da gestação.',
      plain: 'Pergunta se a decisão sobre continuar ou interromper uma gravidez inicial cabe à mulher em consulta médica, e não à proibição penal.',
      analogy: 'É como garantir ao paciente adulto a palavra final sobre procedimentos no próprio corpo sem intervenção policial.',
      agree: 'Proibições penais não eliminam abortos, apenas empurram mulheres pobres para clínicas clandestinas arriscadas.',
      disagree: 'A vida humana em desenvolvimento desde a concepção merece proteção jurídica estatal contra a interrupção voluntária.',
      agreeEx: 'Acesso legal seguro no início da gestação na maior parte da Europa, Canadá e Uruguai.',
      disagreeEx: 'Restrições rigorosas ou proibição penal protegendo a vida pré-natal.',
      note: 'Uma das questões ético-jurídicas mais nítidas entre autonomia individual e tutela moral tradicional.'
    },
    en: {
      q: 'Women should have legal bodily autonomy, including safe legal access to terminate a pregnancy during early gestation.',
      plain: 'Asks whether early abortion should be a legal medical decision for women rather than barred by criminal law.',
      analogy: 'Like letting an adult patient decide medical care for their own body with a doctor rather than facing criminal bans.',
      agree: 'Criminal bans fail to stop abortions and mainly push low-income women toward unsafe illegal procedures.',
      disagree: 'Unborn human life carries moral dignity from conception and deserves legal protection from harm.',
      agreeEx: 'Legal early-gestation abortion access in Canada, Uruguay, and most of Europe.',
      disagreeEx: 'Strict statutory restrictions protecting unborn life.',
      note: 'A defining ethical divide between bodily autonomy and traditional moral protection.'
    }
  },
  {
    id: 'moral_04', axisId: 'moral', agreePole: 'RIGHT', ctxPt: CTX_MOR_PT.costumes, ctxEn: CTX_MOR_EN.costumes,
    pt: {
      q: 'Mudanças sociais rápidas que rompem costumes consolidados frequentemente trazem mais confusão e perda de raízes do que melhorias duradouras.',
      plain: 'Pergunta se é mais prudente mudar normas culturais e morais devagar (prudência tradicional) do que acelerar rupturas sociais.',
      analogy: 'É como não derrubar uma cerca antiga no campo antes de entender exatamente por que nossos avós a colocaram ali.',
      agree: 'Instituições morais e costumes levam séculos para equilibrar convivência humana e não devem ser descartados por modismos.',
      disagree: 'Apegar-se a costumes antigos atrasou o voto feminino, direitos civis e igualdade para minorias durante séculos.',
      agreeEx: 'Prudência conservadora clássica inspirada em Edmund Burke sobre evolução lenta de costumes.',
      disagreeEx: 'Reformismo progressista ativo superando preconceitos e costumes herdados injustos.',
      note: 'Capta o núcleo filosófico do tradicionalismo prudente frente à reforma progressista.'
    },
    en: {
      q: 'Rapid social changes that discard longstanding customs often cause more confusion and rootlessness than genuine improvement.',
      plain: 'Asks whether society should preserve time-tested customs cautiously rather than embracing fast cultural transformation.',
      analogy: 'Like refusing to tear down an old stone fence before you know why generations carefully built it there.',
      agree: 'Social customs carry accumulated practical wisdom that keeps communities steady and shouldn’t be scrapped lightly.',
      disagree: 'Clinging blindly to old customs delayed women’s equality, civil rights, and human dignity for centuries.',
      agreeEx: 'Burkean conservative prudence valuing gradual organic continuity.',
      disagreeEx: 'Progressive reform challenging inherited exclusions and norms.',
      note: 'Captures the core philosophical tension between cultural conservation and reform.'
    }
  },
  {
    id: 'moral_05', axisId: 'moral', agreePole: 'LEFT', ctxPt: CTX_MOR_PT.costumes, ctxEn: CTX_MOR_EN.costumes,
    pt: {
      q: 'O Estado deve promover igualdade ativa entre homens e mulheres na liderança política, salários e divisão do trabalho doméstico.',
      plain: 'Pergunta se eliminar barreiras históricas de gênero exige políticas públicas ativas além da igualdade formal no papel.',
      analogy: 'É como nivelar a altura dos degraus para que todos possam subir ao palco da mesma forma, sem obstáculos invisíveis.',
      agree: 'Combate desigualdades estruturais acumuladas na carreira, licença parental desigual e sub-representação feminina.',
      disagree: 'Cotas e metas estatais interferem na livre escolha vocacional de homens e mulheres e substituem mérito por grupo.',
      agreeEx: 'Licenças parentais igualitárias para pai e mãe e metas de paridade nos países nórdicos.',
      disagreeEx: 'Abordagem estritamente individual sem metas ou cotas de gênero.',
      note: 'Mede apoio à promoção igualitária ativa de gênero.'
    },
    en: {
      q: 'Government should actively promote equality between women and men in leadership, pay, and shared family caregiving.',
      plain: 'Asks whether closing gender gaps in leadership and parenting warrants proactive policy rather than strictly hands-off rules.',
      analogy: 'Like adding equal parental leave for both fathers and mothers so caregiving does not stall one partner’s career.',
      agree: 'Tears down structural career penalties and lets women and men share leadership and parenting fairly.',
      disagree: 'Government quotas and mandates override individual career choices and replace merit with group targets.',
      agreeEx: 'Equal shared parental leave and leadership parity policies in Nordic nations.',
      disagreeEx: 'Strictly neutral legal equality without gender quotas or targets.',
      note: 'Measures active gender-equality reform versus non-intervention.'
    }
  },
  {
    id: 'moral_06', axisId: 'moral', agreePole: 'RIGHT', ctxPt: CTX_MOR_PT.costumes, ctxEn: CTX_MOR_EN.costumes,
    pt: {
      q: 'Escolas públicas devem focar em conhecimento objetivo e dever cívico, deixando discussões sobre sexualidade e valores morais para as famílias.',
      plain: 'Pergunta se cabe exclusivamente aos pais, e não aos professores estatais, educar crianças sobre moral, sexualidade e costumes.',
      analogy: 'É como pedir que a escola ensine matemática e história com excelência enquanto os pais ensinam valores morais dentro de casa.',
      agree: 'Respeita a diversidade moral das famílias e garante que o Estado não imponha uma agenda cultural às crianças.',
      disagree: 'Sem educação sexual científica na escola, muitos jovens ficam sem proteção contra abusos domésticos, doenças e gravidez precoce.',
      agreeEx: 'Primazia parental na educação moral e direito de dispensa familiar em aulas sobre sexualidade.',
      disagreeEx: 'Educação sexual e cidadania integral obrigatórias baseadas em saúde pública nas escolas.',
      note: 'Contrasta autonomia educativa familiar tradicional com educação escolar integral progressista.'
    },
    en: {
      q: 'Public schools should focus strictly on core academic subjects and civic basics, leaving sexuality and moral values to parents.',
      plain: 'Asks whether moral and relationship education belongs strictly at home with parents rather than in state school lessons.',
      analogy: 'Like expecting teachers to excel at math and history while letting parents guide children’s personal moral beliefs.',
      agree: 'Respects parents’ primary responsibility and keeps state curricula out of contested moral territory.',
      disagree: 'Skipping evidence-based school health lessons leaves youths uninformed about consent, health, and abuse prevention.',
      agreeEx: 'Parental opt-in control over school moral and sexuality curricula.',
      disagreeEx: 'Comprehensive public-health and consent curricula taught universally in schools.',
      note: 'Pits traditional parental primacy against progressive public education.'
    }
  },
  {
    id: 'moral_07', axisId: 'moral', agreePole: 'LEFT', ctxPt: CTX_MOR_PT.costumes, ctxEn: CTX_MOR_EN.costumes,
    pt: {
      q: 'Ações afirmativas e políticas contra o racismo estrutural são necessárias para reparar desigualdades históricas de grupos discriminados.',
      plain: 'Pergunta se corrigir exclusões passadas (como discriminação racial ou étnica) exige medidas específicas de inclusão hoje.',
      analogy: 'É como oferecer aulas de reforço extras e bolsas a alunos que ficaram anos sem biblioteca para que possam competir em pé de igualdade.',
      agree: 'Desvantagens acumuladas ao longo de gerações não desaparecem sozinhas apenas mudando a lei no papel.',
      disagree: 'Critérios baseados em raça ou grupo dividem a sociedade por categorias e prejudicam candidatos pobres de grupos não incluídos.',
      agreeEx: 'Programas de ação afirmativa universitária e políticas raciais compensatórias.',
      disagreeEx: 'Critérios exclusivamente baseados em renda ou mérito cego à origem étnica.',
      note: 'Separa justiça reparatória progressista da abordagem daltônica/tradicional.'
    },
    en: {
      q: 'Affirmative action and targeted anti-discrimination policies are needed to repair historical disadvantages faced by marginalized groups.',
      plain: 'Asks whether active inclusion programs are needed to overcome past racial and social exclusion.',
      analogy: 'Like providing extra tutoring and scholarships to students whose neighborhood lacked libraries for decades.',
      agree: 'Generations of accumulated barriers do not vanish overnight just because discriminatory laws are repealed.',
      disagree: 'Group-based preferences foster resentment, replace individual merit, and overlook poor applicants outside listed groups.',
      agreeEx: 'Targeted university inclusion and equity policies addressing historical exclusion.',
      disagreeEx: 'Strictly race-blind, income-only or individual-merit admissions.',
      note: 'Distinguishes progressive reparative equity from color-blind or traditional standards.'
    }
  },
  {
    id: 'moral_08', axisId: 'moral', agreePole: 'RIGHT', ctxPt: CTX_MOR_PT.costumes, ctxEn: CTX_MOR_EN.costumes,
    pt: {
      q: 'A sociedade deve esperar respeito às tradições nacionais, aos símbolos históricos e aos deveres cívicos compartilhados antes de exaltar individualismo extremo.',
      plain: 'Pergunta se laços comunitários, deveres herdados e respeito aos antepassados importam mais do que reinventar regras a cada geração.',
      analogy: 'É como cuidar do patrimônio da família recebido dos avós antes de querer remodelar toda a história da casa.',
      agree: 'Deveres cívicos e reverência histórica dão sentido de pertencimento que combate a alienação moderna.',
      disagree: 'Transformar símbolos e tradições passadas em deveres morais sufoca a liberdade crítica de questionar erros históricos.',
      agreeEx: 'Conservadorismo cultural valorizando patrimônio cívico, cerimônias e continuidade histórica.',
      disagreeEx: 'Ética progressista crítica aberta à revisão de monumentos e costumes herdados.',
      note: 'Avalia o valor dado à continuidade tradicional e dever comunitário.'
    },
    en: {
      q: 'Society flourishes when citizens honor shared national traditions, historic heritage, and civic duties ahead of extreme individualism.',
      plain: 'Asks whether shared duties and inherited cultural heritage anchor a healthy society better than pure personal reinvention.',
      analogy: 'Like honoring and caring for a family heirloom passed down across generations rather than treating everything as disposable.',
      agree: 'Respect for shared heritage and civic duty builds mutual trust and shields against rootless isolation.',
      disagree: 'Demanding deference to old traditions shields past injustices from honest moral criticism.',
      agreeEx: 'Cultural conservatism emphasizing shared national rituals, duty, and heritage.',
      disagreeEx: 'Progressive critique re-evaluating traditional heroes, symbols, and hierarchies.',
      note: 'Captures reverence for inherited civic duty versus progressive individualism.'
    }
  },
  {
    id: 'moral_09', axisId: 'moral', agreePole: 'LEFT', ctxPt: CTX_MOR_PT.familia, ctxEn: CTX_MOR_EN.familia,
    pt: {
      q: 'Adultos capazes com doenças terminais irreversíveis devem ter o direito legal de escolher uma morte médica assistida digna e sem dor.',
      plain: 'Pergunta se o Estado deve respeitar o pedido voluntário lúcido de um paciente terminal (eutanásia/morte assistida) ou proibi-lo sempre.',
      analogy: 'É como deixar um paciente lúcido recusar aparelhos dolorosos no fim da vida quando não há chance médica de cura.',
      agree: 'Evita meses de sofrimento físico insuportável e respeita a autonomia pessoal até o último momento.',
      disagree: 'Legalizar a morte assistida abre brechas perigosas de pressão sutil sobre idosos solitários ou pacientes pobres.',
      agreeEx: 'Morte médica assistida rigorosamente regulada no Canadá, Países Baixos, Bélgica, Espanha e Portugal.',
      disagreeEx: 'Proibição legal da eutanásia priorizando cuidados paliativos até a morte natural.',
      note: 'Cobre um dos principais dilemas morais modernos entre autonomia individual e sacralidade tradicional da vida.'
    },
    en: {
      q: 'Mentally competent adults facing irreversible terminal illness should have the legal right to choose painless medically assisted dying.',
      plain: 'Asks whether patients with terminal illnesses should legally control their end-of-life timing or face strict bans.',
      analogy: 'Like respecting an adult patient’s living will refusing painful life-support machines when no cure exists.',
      agree: 'Spares lucid patients from unbearable end-of-life agony and respects personal dignity.',
      disagree: 'Legal assisted dying risks subtly pressuring lonely elderly or low-income patients to feel like a burden.',
      agreeEx: 'Regulated medical aid in dying in Canada, the Netherlands, Spain, and Portugal.',
      disagreeEx: 'Legal bans prioritizing hospice and palliative care until natural death.',
      note: 'Classic ethical divide between end-of-life autonomy and traditional sanctity-of-life bounds.'
    }
  },
  {
    id: 'moral_10', axisId: 'moral', agreePole: 'RIGHT', ctxPt: CTX_MOR_PT.costumes, ctxEn: CTX_MOR_EN.costumes,
    pt: {
      q: 'Normas claras sobre decência pública e preservação de espaços próprios para homens e mulheres têm valor prático e moral.',
      plain: 'Pergunta se distinções culturais e institucionais tradicionais entre sexos (como em esportes ou espaços privados) merecem ser mantidas.',
      analogy: 'É como manter categorias masculinas e femininas separadas em competições atléticas por critérios biológicos e culturais claros.',
      agree: 'Preserva privacidade, segurança em abrigos/vestiários e justiça competitiva no esporte feminino.',
      disagree: 'Rótulos rígidos de gênero excluem pessoas trans e não binárias do convívio social pleno e digno.',
      agreeEx: 'Critérios biológicos estritos em categorias esportivas femininas e espaços separados.',
      disagreeEx: 'Políticas de autodeterminação legal de gênero e inclusão ampla em espaços sociais.',
      note: 'Aborda de forma respeitosa e direta um debate moral atual sobre categorias sociais e autoidentificação.'
    },
    en: {
      q: 'Clear traditional norms on public decency and maintaining distinct spaces and categories for biological males and females hold real value.',
      plain: 'Asks whether preserving sex-distinct social categories (such as women’s sports and private facilities) outweighs gender self-ID policies.',
      analogy: 'Like keeping biological female and male sports divisions separate to protect fairness.',
      agree: 'Safeguards fairness in women’s athletics as well as privacy and comfort in shared facilities.',
      disagree: 'Strict biological rules deny dignity and equal public inclusion to transgender citizens.',
      agreeEx: 'Sex-based athletics eligibility and single-sex facility rules.',
      disagreeEx: 'Self-identification gender recognition laws in documents and public accommodations.',
      note: 'Presents a respectful, clear trade-off between biological categories and progressive gender self-ID.'
    }
  },
  {
    id: 'moral_11', axisId: 'moral', agreePole: 'LEFT', ctxPt: CTX_MOR_PT.costumes, ctxEn: CTX_MOR_EN.costumes,
    pt: {
      q: 'A legalização regulada da cannabis para adultos reduz danos do mercado ilegal e respeita a liberdade de escolha sem prejudicar terceiros.',
      plain: 'Pergunta se o uso adulto de substâncias leves como a maconha deveria sair do crime e entrar em venda regulada igual a álcool e tabaco.',
      analogy: 'É como regular qualidade, idade mínima e imposto da venda de cerveja em vez de entregá-la ao mercado clandestino.',
      agree: 'Tira dinheiro das mãos do crime organizado, garante controle de pureza sanitária e arrecada impostos.',
      disagree: 'Comercialização legal amplia propagandas, dependência juvenil e acidentes de trânsito sob efeito da droga.',
      agreeEx: 'Legalização regulada para adultos no Canadá, Uruguai, Alemanha (clubes sociais) e estados americanos.',
      disagreeEx: 'Manutenção da proibição legal de venda comercial para conter consumo social.',
      note: 'Une autonomia moral progressista a políticas de redução de danos.'
    },
    en: {
      q: 'Regulated legal cannabis for adults shrinks the black market and respects personal choice without harming others.',
      plain: 'Asks whether adult cannabis sales should be licensed and taxed like alcohol rather than prohibited.',
      analogy: 'Like regulating age limits and quality standards on beer instead of leaving the trade to bootleggers.',
      agree: 'Starves criminal cartels of cash, enforces safety labeling, and funds health or schools via taxes.',
      disagree: 'Commercial legalization normalizes drug use, attracts teenagers, and raises impaired-driving risks.',
      agreeEx: 'Regulated adult cannabis markets in Canada, Uruguay, and half of US states.',
      disagreeEx: 'Continued bans on recreational cannabis sales.',
      note: 'Pairs personal moral autonomy with harm-reduction drug regulation.'
    }
  },
  {
    id: 'moral_12', axisId: 'moral', agreePole: 'RIGHT', ctxPt: CTX_MOR_PT.familia, ctxEn: CTX_MOR_EN.familia,
    pt: {
      q: 'O Estado deveria incentivar ativamente a natalidade e o casamento estável para enfrentar o envelhecimento populacional.',
      plain: 'Pergunta se políticas públicas devem apoiar claramente casamentos duradouros e famílias com filhos.',
      analogy: 'É como oferecer descontos fiscais para jovens casais comprarem casa maior e terem filhos com segurança financeira.',
      agree: 'Quedas bruscas de natalidade ameaçam quebrar previdências, hospitais e o dinamismo das comunidades futuras.',
      disagree: 'Ter filhos ou casar-se é escolha estritamente pessoal; o governo não deve premiar um modelo de vida acima de quem vive só.',
      agreeEx: 'Benefícios fiscais pró-natalidade e apoio habitacional a famílias na Hungria, França e Japão.',
      disagreeEx: 'Neutralidade total do imposto de renda e benefícios sem preferir estado civil.',
      note: 'Reflete políticas pró-família tradicionais em resposta à transição demográfica.'
    },
    en: {
      q: 'Governments should actively encourage stable marriage and higher birth rates to counter aging demographics.',
      plain: 'Asks whether public policy should deliberately support marriage and child-rearing families.',
      analogy: 'Like granting housing tax breaks to young couples raising kids so towns stay vibrant across generations.',
      agree: 'Collapsing birth rates strain pensions, shrink care workforces, and hollow out future communities.',
      disagree: 'Whether to marry or have kids is a deeply personal choice; tax rules should stay neutral toward singles and couples alike.',
      agreeEx: 'Pro-family tax credits and child allowances across Hungary, France, and East Asia.',
      disagreeEx: 'Marital-status-neutral personal taxation.',
      note: 'Tracks cultural and demographic pro-family policy support.'
    }
  },
  {
    id: 'moral_13', axisId: 'moral', agreePole: 'LEFT', ctxPt: CTX_MOR_PT.costumes, ctxEn: CTX_MOR_EN.costumes,
    pt: {
      q: 'Pessoas presas no passado devem ter direito efetivo de recomeçar sem estigmas permanentes depois que cumprirem integralmente a pena.',
      plain: 'Pergunta se reintegração social e segundas chances valem mais do que marcar condenados pelo resto da vida.',
      analogy: 'É como limpar o nome de quem quitou toda a dívida para que consiga alugar uma casa e voltar a trabalhar honestamente.',
      agree: 'Quem não consegue emprego após sair da prisão acaba quase sem alternativa a não ser voltar ao crime.',
      disagree: 'Empregadores e vizinhos têm direito legítimo à transparência sobre o histórico criminal grave de quem contratam.',
      agreeEx: 'Leis de sigilo de antecedentes ("clean slate") após anos sem reincidência na Europa.',
      disagreeEx: 'Registros criminais públicos permanentes acessíveis em seleções de trabalho e moradia.',
      note: 'Avalia crença progressista na transformação humana versus precaução tradicional.'
    },
    en: {
      q: 'People who have completed their full criminal sentences deserve a genuine fresh start without permanent social stigma.',
      plain: 'Asks whether ex-offenders who paid their debt should have records sealed so they can find honest work and housing.',
      analogy: 'Like clearing someone’s credit score years after every debt was repaid in full so they can rent an apartment again.',
      agree: 'Blocking former inmates from honest jobs virtually forces them back into reoffending.',
      disagree: 'Employers and neighborhoods deserve full visibility into serious past convictions for safety and trust.',
      agreeEx: 'European "clean slate" record-expungement laws after crime-free years.',
      disagreeEx: 'Permanent public background records in employment and housing.',
      note: 'Measures reform-minded second chances versus permanent moral accountability.'
    }
  },
  {
    id: 'moral_14', axisId: 'moral', agreePole: 'RIGHT', ctxPt: CTX_MOR_PT.costumes, ctxEn: CTX_MOR_EN.costumes,
    pt: {
      q: 'Arte, filmes e materiais financiados com impostos públicos para escolas e canais estatais devem respeitar limites básicos de decência comunitária.',
      plain: 'Pergunta se projetos culturais pagos pelo contribuinte podem ter filtros morais básicos, especialmente quando acessíveis a jovens.',
      analogy: 'É como o clube da família escolher filmes de classificação livre para a tela do salão principal em vez de exibir qualquer conteúdo explícito.',
      agree: 'Ninguém proíbe artistas privados com dinheiro próprio, mas dinheiro público deve respeitar a sensibilidade ampla de quem paga imposto.',
      disagree: 'Limites oficiais sobre "decência" abrem caminho para censura moralista sobre obras incômodas, críticas ou minoritárias.',
      agreeEx: 'Critérios etários e comunitários na alocação de fundos culturais públicos.',
      disagreeEx: 'Autonomia artística total para projetos culturais públicos sem curadoria moral estatal.',
      note: 'Trata exclusivamente de critérios sobre financiamento público cultural, não de censura penal privada.'
    },
    en: {
      q: 'Art, films, and school materials funded by public tax dollars should respect basic community standards of decency.',
      plain: 'Asks whether taxpayer-funded culture and school libraries should honor community moral limits rather than displaying anything.',
      analogy: 'Like a public community center screening family-appropriate movies in the main hall while adults watch whatever they like privately.',
      agree: 'Private artists stay free on their own dime, yet public taxes should respect the broad community funding them.',
      disagree: 'State "decency" filters inevitably morph into censorship against challenging art and minority stories.',
      agreeEx: 'Community age-appropriateness standards for tax-funded broadcasts and school libraries.',
      disagreeEx: 'Strict hands-off artistic autonomy for publicly funded grants.',
      note: 'Applies to public funding curation rather than banning private creative expression.'
    }
  },
  {
    id: 'moral_15', axisId: 'moral', agreePole: 'LEFT', ctxPt: CTX_MOR_PT.costumes, ctxEn: CTX_MOR_EN.costumes,
    pt: {
      q: 'O trabalho sexual voluntário entre adultos deveria ser descriminalizado para garantir proteção trabalhista, saúde e segurança contra violência.',
      plain: 'Pergunta se tratar a prostituição consensual adulta fora da esfera penal protege melhor quem atua nela do que a criminalização.',
      analogy: 'É como tirar uma atividade inevitável da clandestinidade total para poder exigir exames médicos e proteção policial contra agressores.',
      agree: 'Clandestinidade impede trabalhadoras de denunciar agressões à polícia e alimenta redes criminosas ocultas.',
      disagree: 'Legalizar normaliza a mercantilização do corpo humano e amplia a demanda por tráfico sexual exploratório.',
      agreeEx: 'Modelo de descriminalização plena e direitos de saúde adotado na Nova Zelândia (2003).',
      disagreeEx: 'Criminalização do comércio sexual ou "modelo nórdico" que pune compradores.',
      note: 'Foca em adultos consensuais visando segurança sanitária vs. proibição moral protetiva.'
    },
    en: {
      q: 'Voluntary adult sex work should be decriminalized so participants receive legal safety, health access, and police protection against violence.',
      plain: 'Asks whether removing criminal bans on consenting adult sex work reduces harm better than policing or buyer bans.',
      analogy: 'Like bringing an underground trade into legal daylight so workers can call police against abuse without risking arrest.',
      agree: 'Criminalization forces workers into dark alleys where abusers operate without fear of police reports.',
      disagree: 'Legalizing commercial sex normalizes bodily exploitation and expands demand fueling human trafficking.',
      agreeEx: 'New Zealand’s 2003 full decriminalization model focused on health and safety.',
      disagreeEx: 'Criminal bans or the "Nordic Model" penalizing buyers.',
      note: 'Separates consenting-adult harm reduction from moral/anti-exploitation prohibition.'
    }
  },
  {
    id: 'moral_16', axisId: 'moral', agreePole: 'RIGHT', ctxPt: CTX_MOR_PT.familia, ctxEn: CTX_MOR_EN.familia,
    pt: {
      q: 'O direito à vida deve ser protegido legalmente desde os estágios iniciais da gestação, salvo risco grave de morte da gestante.',
      plain: 'Pergunta se a proteção moral ao nascituro justifica restringir legalmente o aborto na maior parte dos casos.',
      analogy: 'É como estender a tutela médica e jurídica protetiva também ao ser humano ainda em formação antes do nascimento.',
      agree: 'Reconhece que uma vida humana distinta merece defesa ética porque não pode falar por si mesma.',
      disagree: 'Obrigar uma mulher a levar adiante uma gravidez indesejada ou resultante de violência viola gravemente sua liberdade e saúde.',
      agreeEx: 'Estatutos pró-vida protegendo gestações desde o início salvo risco vital materno.',
      disagreeEx: 'Direito amplo ao aborto legal voluntário nas primeiras semanas de gestação.',
      note: 'Representa diretamente o polo Tradicionalista/Pró-Vida sobre início da vida.'
    },
    en: {
      q: 'Human life deserves legal protection starting early in pregnancy, except when continuing the pregnancy threatens the mother’s life.',
      plain: 'Asks whether legal protection for unborn life should strictly limit elective abortion in most circumstances.',
      analogy: 'Like extending protective legal guardianship to vulnerable developing human life before birth.',
      agree: 'Defends a distinct human life that has no voice of its own.',
      disagree: 'Forcing anyone to carry an unwanted pregnancy removes fundamental autonomy over her own body and future.',
      agreeEx: 'Strict pro-life statutory protections with life-saving maternal exceptions.',
      disagreeEx: 'Broad legal abortion access during early gestation.',
      note: 'Direct Traditionalist counterpoint to early-gestation bodily autonomy.'
    }
  },
  {
    id: 'moral_17', axisId: 'moral', agreePole: 'LEFT', ctxPt: CTX_MOR_PT.costumes, ctxEn: CTX_MOR_EN.costumes,
    pt: {
      q: 'Qualquer pessoa adulta deve poder alterar facilmente seu nome e registro civil de gênero em documentos sem precisar de cirurgias obrigatórias.',
      plain: 'Pergunta se o reconhecimento legal da identidade de gênero deve basear-se na autodeclaração civil simples.',
      analogy: 'É como atualizar registros oficiais para refletir como o cidadão vive e se apresenta diariamente sem exigir laudos médicos invasivos.',
      agree: 'Reduz humilhações cotidianas ao procurar emprego, banco ou atendimento médico mantendo proteção igual.',
      disagree: 'Mudanças documentais sem critérios médicos objetivos enfraquecem garantias jurídicas ligadas ao sexo biológico.',
      agreeEx: 'Leis de autodeterminação registral de gênero na Argentina, Espanha, Alemanha e Brasil (STF/CNJ).',
      disagreeEx: 'Exigência de parecer médico rigoroso ou manutenção exclusiva do sexo biológico no registro civil.',
      note: 'Avalia progressismo civil identitário contra exigências biológicas tradicionais.'
    },
    en: {
      q: 'Adults should be able to update their legal name and gender marker on civil IDs easily without mandatory medical surgery.',
      plain: 'Asks whether legal gender markers should update through straightforward civil registration rather than strict medical hurdles.',
      analogy: 'Like updating an official ID card so everyday bank visits and job interviews go smoothly without intrusive medical demands.',
      agree: 'Spares transgender adults routine daily humiliation in hiring, banking, and healthcare.',
      disagree: 'Self-declared ID changes without medical standards blur legal distinctions anchored in biological sex.',
      agreeEx: 'Civil gender self-determination laws in Spain, Germany, Argentina, and Brazil.',
      disagreeEx: 'Strict medical preconditions or biological-sex-only civil records.',
      note: 'Tests progressive identity rights versus traditional biological record standards.'
    }
  },
  {
    id: 'moral_18', axisId: 'moral', agreePole: 'RIGHT', ctxPt: CTX_MOR_PT.costumes, ctxEn: CTX_MOR_EN.costumes,
    pt: {
      q: 'A educação contemporânea valoriza direitos demais sem cobrar na mesma medida respeito aos mais velhos, disciplina pessoal e responsabilidades.',
      plain: 'Pergunta se cultura e escolas deveriam enfatizar mais dever, autoridade legítima e autodisciplina do que autoexpressão irrestrita.',
      analogy: 'É como equilibrar a liberdade criativa do aluno com respeito claro aos horários, regras da sala e atenção aos professores.',
      agree: 'Responsabilidade pessoal, respeito intergeracional e autodomínio são fundamentais para adultos maduros e comunidades pacíficas.',
      disagree: 'Ênfase rígida em obediência à autoridade muitas vezes ensina conformismo silencioso em vez de pensamento crítico e empatia.',
      agreeEx: 'Pedagogia conservadora enfatizando dever cívico, caráter e respeito intergeracional.',
      disagreeEx: 'Pedagogia progressista centrada em autonomia crítica, expressão e questionamento de hierarquias.',
      note: 'Capta o contraste moral entre disciplina tradicional e autonomia emancipadora.'
    },
    en: {
      q: 'Modern culture focuses too much on individual rights without placing equal weight on discipline, respect for elders, and personal duty.',
      plain: 'Asks whether schools and society need stronger focus on self-discipline and respect for elders rather than pure self-expression.',
      analogy: 'Like balancing creative freedom with punctuality, manners, and listening respectfully to experienced teachers.',
      agree: 'Self-restraint, duty, and intergenerational respect build mature character and peaceful communities.',
      disagree: 'Heavy stress on obedience often discourages independent critical thinking and masks authoritarian habits.',
      agreeEx: 'Traditional character education emphasizing duty, manners, and respect.',
      disagreeEx: 'Progressive education centered on student autonomy and questioning authority.',
      note: 'Measures traditional duty ethics against progressive individual autonomy.'
    }
  },
  {
    id: 'moral_19', axisId: 'moral', agreePole: 'LEFT', ctxPt: CTX_MOR_PT.familia, ctxEn: CTX_MOR_EN.familia,
    pt: {
      q: 'Mudar costumes ultrapassados e derrubar barreiras sociais tradicionais torna a sociedade mais livre e justa para cada nova geração.',
      plain: 'Pergunta qual atitude geral prefere diante das normas culturais: renovação progressista contínua ou preservação cautelosa da tradição.',
      analogy: 'É como modernizar regularmente uma casa antiga para deixá-la acessível e iluminada para todos os novos moradores.',
      agree: 'Cada geração aprende com erros do passado e tem o direito moral de construir uma convivência mais inclusiva.',
      disagree: 'Reformar tudo o tempo todo destrói referências culturais estáveis que ajudavam as pessoas a saber quem são.',
      agreeEx: 'Filosofia social progressista orientada por valores emancipatórios pós-materialistas (WVS).',
      disagreeEx: 'Tradicionalismo cultural que protege instituições sociais herdadas contra rupturas.',
      note: 'Sintetiza o polo Progressista em oposição direta ao Tradicionalista.'
    },
    en: {
      q: 'Updating outdated customs and dismantling inherited social barriers makes society fairer and freer for each rising generation.',
      plain: 'Asks whether continuous cultural reform makes society better overall than defending inherited social traditions.',
      analogy: 'Like remodeling an old house with ramps, windows, and modern wiring so every newcomer feels welcome and safe.',
      agree: 'Each generation spots blind spots in the past and earns the right to build fairer, freer social norms.',
      disagree: 'Endless cultural upheaval tears away shared customs that gave communities stability and belonging.',
      agreeEx: 'Emancipative progressive values tracked in World Values Survey Wave 7.',
      disagreeEx: 'Traditionalist values anchoring law in inherited customs.',
      note: 'Broad summary item for the Progressive pole.'
    }
  },
  {
    id: 'moral_20', axisId: 'moral', agreePole: 'RIGHT', ctxPt: CTX_MOR_PT.costumes, ctxEn: CTX_MOR_EN.costumes,
    pt: {
      q: 'A identidade comunitária sofre quando o consumismo e o relativismo moral moderno substituem vínculos tradicionais estáveis de bairro e família.',
      plain: 'Pergunta se o resgate de costumes comunitários estáveis é vital diante da fragmentação individualista moderna.',
      analogy: 'É como sentir falta da época em que todos os vizinhos se conheciam e zelavam uns pelos outros no dia a dia da rua.',
      agree: 'Vínculos tradicionais duradouros oferecem apoio psicológico real e solidariedade que mercados e aplicativos não substituem.',
      disagree: 'A nostalgia por tempos passados idealizados costuma esquecer o quanto minorias e mulheres tinham menos liberdade naquela época.',
      agreeEx: 'Comunitarismo tradicionalista criticando atomização social e perda de costumes.',
      disagreeEx: 'Pluralismo progressista valorizando escolhas autônomas modernas acima de papéis comunitários fixos.',
      note: 'Fecha o eixo Moral equilibrando crítica tradicionalista à fragmentação moderna.'
    },
    en: {
      q: 'Community well-being suffers when modern consumerism and moral relativism replace steady family and neighborhood traditions.',
      plain: 'Asks whether renewing traditional family and community anchors matters deeply in an atomized modern world.',
      analogy: 'Like valuing the close-knit street where neighbors knew and helped one another rather than living as strangers behind screens.',
      agree: 'Enduring traditions provide deep belonging and mutual care that consumer markets cannot replace.',
      disagree: 'Romanticizing "the good old days" ignores how rigidly old norms confined women and marginalized groups.',
      agreeEx: 'Traditional communitarian critiques of modern social fragmentation.',
      disagreeEx: 'Progressive defenses of modern personal liberty over fixed social roles.',
      note: 'Balances traditional communitarian concerns against progressive autonomy.'
    }
  },

]);
