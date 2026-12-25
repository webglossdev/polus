// Dicionário de UI em português: só é baixado por quem abre o site em português.
import type { PersonalityCategory, ProfileDimension } from '../types/quiz';
import type { Strings } from './index';

export const pt: Strings = {
  htmlLang: 'pt-BR',
  docTitle: 'Polus · 13 Axes (12 Axes) — Teste de Ideologia Política Grátis',
  loadingAnalysis: 'Carregando análise política...',
  loadingQuiz: 'Carregando quiz...',
  loadingResult: 'Carregando resultado...',
  tryAgain: 'Tentar novamente',
  crashTitle: 'Algo deu errado',
  crashBody: 'A página encontrou um erro inesperado. Recarregue para tentar de novo.',
  crashBodyWithProgress: 'A página encontrou um erro inesperado, mas suas respostas estão guardadas. Recarregue e escolha continuar de onde parou.',
  crashReload: 'Recarregar a página',
  resumeEyebrow: 'Quiz em andamento',
  resumeTitle: 'Continue de onde parou',
  resumeBody: (answered, total) => `Você já respondeu ${answered} de ${total} perguntas. Suas respostas estão guardadas neste navegador.`,
  resumeContinue: 'Continuar',
  resumeDiscard: 'Começar de novo',
  resumeUnavailable: 'Não foi possível retomar o quiz anterior. Comece um novo.',
  doneEyebrow: 'Teste concluído',
  doneTitle: 'Você já fez o teste',
  doneBody: (name) => `Seu resultado foi ${name}. Ele está guardado neste navegador, é só abrir de novo.`,
  doneView: 'Ver resultados',
  doneRetake: 'Refazer o teste',
  editAnswersButton: 'Editar respostas',
  editAnswersTitle: 'Editar respostas',
  editAnswersGroupsAria: 'Eixos',
  editAnswersArchetype: 'Arquétipo',
  editAnswersReligion: 'Sua religião',
  editAnswersChanged: (count) => (count === 0 ? 'Nenhuma alteração' : count === 1 ? '1 resposta alterada' : `${count} respostas alteradas`),
  editAnswersCancel: 'Cancelar',
  editAnswersSave: 'Gravar respostas',
  editAnswersSaving: 'Recalculando…',
  editAnswersDiscard: 'Descartar as alterações que você ainda não salvou?',
  editAnswersLoading: 'Carregando suas respostas…',
  editAnswersUnavailable: 'Não foi possível abrir suas respostas: as perguntas mudaram depois que você fez o teste.',
  skipToContent: 'Pular para o conteúdo',
  backToStartAria: 'Voltar para o início',
  mainNavAria: 'Navegação principal',
  navHow: 'Como funciona',
  navAxes: '13 Eixos',
  navSpectrum: 'Espectro',
  navFaq: 'FAQ',
  navBooks: 'Livros',
  navIdeologies: 'Ideologias',
  navPersonalities: 'Personalidades',
  navCountries: 'Países',
  navParties: 'Partidos',
  navCompare: 'Comparar',
  navSupport: 'Apoie',
  langToggleLabel: 'EN',
  langToggleAria: 'Idioma',
  redoQuiz: 'Refazer quiz',
  religionLabel: 'Religião',
  religionQuestion: 'Você segue alguma religião? Usamos isso só para ajustar as recomendações.',
  religionNone: 'Sem religião, agnóstico ou ateu',
  religionNames: {
    christianity: 'Cristianismo',
    judaism: 'Judaísmo',
    islam: 'Islamismo',
    buddhism: 'Budismo',
    hinduism: 'Hinduísmo',
    other: 'Outra religião'
  },
  denominationLabel: 'Vertente cristã',
  denominationQuestion: 'Qual é a sua vertente cristã? Usamos isso só para ajustar as recomendações.',
  denominationNames: { catholic: 'Católica', protestant: 'Protestante', orthodox: 'Ortodoxa' },
  restartQuiz: 'Reiniciar quiz',
  heroEyebrow: 'Descoberta política',
  h1Pre: 'Você sabe mesmo qual é a sua ',
  h1Em: 'ideologia política',
  h1Post: '?',
  introLead:
    'Uma única linha esquerda–direita achata o pensamento político real. Posicione suas ideias em um modelo multidimensional calibrado com estados soberanos, partidos parlamentares e pensadores históricos.',
  startQuiz: 'Descobrir meu perfil',
  seeAxes: 'Ver os 13 eixos',
  heroLabels: ['Gratuito', 'Anônimo', 'Rápido', 'Resultado imediato'],
  heroTeaserLabel: 'match',
  heroTeaserTag: 'Exemplo de resultado',
  heroDeckDot: (position, total) => `Ver exemplo ${position} de ${total}`,
  heroDeckAlt: (ideology) => `Exemplo do cartão de resultado compartilhável: ${ideology}`,
  formats: {
    short: {
      label: 'Rápido Adaptativo',
      questionCount: '39 + 4',
      description: 'Começo rápido nos 13 temas: 26 perguntas iniciais, 13 ajustadas às suas respostas e 4 dilemas.',
      duration: '4–5 min',
      action: 'Iniciar Rápido'
    },
    extended: {
      label: 'Padrão Científico',
      questionCount: '52 + 5',
      description: '26 perguntas iniciais + 26 extras focadas onde você ficou em dúvida, mais 5 dilemas reais.',
      duration: '6–8 min',
      action: 'Iniciar Padrão Científico'
    },
    extreme: {
      label: 'Auditoria Completa',
      questionCount: '260 + 6',
      description: 'Todas as 260 perguntas nos 13 temas (20 por tema) e 6 dilemas reais para o resultado mais preciso.',
      duration: '22–28 min',
      action: 'Iniciar Auditoria'
    }
  },
  axisInfoAria: (label) => `O que significa o eixo ${label}?`,
  questionHelpAria: 'Entender esta pergunta',
  questionHelpLabel: 'Entenda',
  themeToDarkAria: 'Ativar modo escuro',
  themeToLightAria: 'Ativar modo claro',
  questionHelpTitle: 'Sobre esta pergunta',
  questionHelpPlain: 'Em palavras simples',
  questionHelpAnalogy: 'Analogia do dia a dia',
  questionHelpCountryContext: (countryName) => `Na prática em: ${countryName}`,
  questionHelpAgree: 'Se você concorda',
  questionHelpDisagree: 'Se você discorda',
  questionHelpNote: 'Vale lembrar',
  questionHelpExample: 'Exemplo',
  userCountry: {
    kickerAuto: 'PAÍS DE REFERÊNCIA · ESCOLHIDO PELO SEU IDIOMA/CONEXÃO',
    kickerManual: 'PAÍS DE REFERÊNCIA · ESCOLHIDO POR VOCÊ',
    label: 'Seu país (para exemplos nas explicações e Modo Nacional)',
    selectAria: 'Selecionar seu país de referência',
    note: 'As 260 perguntas são iguais para todo mundo. Seu país muda só os exemplos do botão de ajuda (?) e o Modo Nacional no resultado — peso 0,00 na nota.',
    compactLabel: 'País:'
  },
  closeLabel: 'Fechar',
  personalityInfoAria: (name) => `Ver detalhes de ${name}`,
  closenessTitle: 'O que te aproxima',
  closenessYou: 'Você',
  insight: {
    closeTitle: (name) => `O que te aproxima de ${name}`,
    closeNone: (name) => `Em nenhum eixo você e ${name} têm uma posição claramente igual.`,
    closeAxis: (axis, phrase, youPct, otherPct, name, gap) =>
      `Em ${axis}, os dois têm ${phrase}. Você está em ${youPct}% desse lado e ${name} em ${otherPct}%${gap < 8 ? ', praticamente no mesmo ponto' : gap < 15 ? ', bem próximos' : ', com intensidades diferentes'}.`,
    apartTitle: 'Onde vocês se afastam',
    apartNone: (name) => `Você e ${name} não ficam muito longe em nenhum eixo.`,
    apartAxis: (axis, you, other, name, gap) => `Em ${axis}, vocês se afastam: você tem ${you}, enquanto ${name} tem ${other}. A distância entre os dois nesse eixo é de ${gap} ${gap === 1 ? 'ponto' : 'pontos'}.`,
    apartTiny: (axis, name, gap) =>
      `Em ${axis}, a maior diferença entre você e ${name} é de apenas ${gap} ${gap === 1 ? 'ponto' : 'pontos'}: vocês ficam praticamente no mesmo ponto.`,
    apartSame: (axis, phrase, youPct, otherPct, name, gap) =>
      `Em ${axis}, vocês pendem para o mesmo lado, mas com intensidades diferentes: os dois têm ${phrase}, você a ${youPct}% e ${name} a ${otherPct}%. A distância entre os dois nesse eixo é de ${gap} ${gap === 1 ? 'ponto' : 'pontos'}.`,
    balanced: 'uma posição equilibrada',
    poles: {
      estrutura: { left: 'preferência por mais autonomia para estados e regiões', right: 'preferência por um governo central mais forte' },
      representacao: { left: 'defesa da democracia e das eleições livres', right: 'defesa de um poder concentrado em um líder ou grupo' },
      poder: { left: 'prioridade para a segurança e a ordem', right: 'prioridade para as liberdades individuais' },
      imigracao: { left: 'preferência pela assimilação à cultura do país', right: 'defesa da convivência entre várias culturas' },
      geopolitica: { left: 'confiança na dissuasão militar e segurança estratégica', right: 'preferência pela resolução diplomática e desmilitarização' },
      soberania: { left: 'prioridade à soberania e à autonomia decisória nacional', right: 'confiança em alianças multilaterais e tratados internacionais' },
      economia: { left: 'ênfase na propriedade e nos serviços públicos', right: 'ênfase na propriedade e na iniciativa privada' },
      controle: { left: 'preferência por uma economia planejada e regulada', right: 'preferência pelo livre mercado e por pouca regulação' },
      comercio: { left: 'defesa da proteção à indústria nacional', right: 'defesa da abertura ao comércio internacional' },
      religiao: { left: 'preferência por separar religião e política (Estado laico)', right: 'defesa de maior influência religiosa na vida pública' },
      moral: { left: 'valores sociais progressistas', right: 'valores sociais tradicionais' },
      ecologia: { left: 'prioridade à transição ecológica e preservação ambiental', right: 'prioridade ao extrativismo e expansão industrial imediata' },
      tecnociencia: { left: 'entusiasmo por aceleração científica, IA e biotecnologia', right: 'cautela regulatória e princípio da precaução tecnológica' }
    }
  },
  compareEyebrow: 'Análise comparativa',
  compareTitle: 'Análise comparativa',
  compareLead: 'Escolha uma personalidade, país ou ideologia e veja, eixo por eixo, onde você se aproxima ou se afasta.',
  compareSearchLabel: 'Buscar perfil para comparar',
  compareSearchPlaceholder: 'Busque uma personalidade, país ou ideologia',
  compareView: 'Visualizar',
  compareFieldCaption: 'Personalidade, país ou ideologia',
  compareFullView: 'Ver comparação completa',
  compareExamplePlaceholder: 'Ex.: Getúlio Vargas',
  compareAxesTitle: 'Seus 13 eixos',
  compareNoResults: 'Nenhum perfil encontrado.',
  compareLoading: 'Comparando…',
  compareLoadError: 'Não foi possível carregar a comparação. Tente de novo.',
  compareTypeLabels: { personality: 'Personalidade', country: 'País', ideology: 'Ideologia', party: 'Partido ou organização' },
  compareAxisAdverbs: {
    estrutura: 'estruturalmente',
    geopolitica: 'geopoliticamente',
    soberania: 'estrategicamente',
    economia: 'economicamente',
    comercio: 'comercialmente',
    religiao: 'religiosamente',
    moral: 'moralmente',
    ecologia: 'ecologicamente',
    tecnociencia: 'tecnocientificamente'
  },
  compareClosestLine: (adverb, name) => `Você é ${adverb} compatível com ${name}.`,
  compareFarthestLine: (adverb, name) => `Você é ${adverb} distante de ${name}.`,
  compareClosestFallback: (axis, name) => `Em ${axis}, você é compatível com ${name}.`,
  compareFarthestFallback: (axis, name) => `Em ${axis}, você é distante de ${name}.`,
  compareIdentical: (name) => `Você e ${name} têm posições praticamente idênticas em todos os eixos.`,
  compareNearestLine: (axis, name) => `Seu eixo mais próximo de ${name} é ${axis}.`,
  compareNoFarLine: (name) => `Nenhum eixo está muito distante de ${name}.`,
  compareValues: (pole, you, them, name) => `${pole}: você ${you}% · ${name} ${them}%.`,
  compareOptionAria: (name, type) => `${name}, ${type}`,
  comparePageDocTitle: 'Comparar perfis — Polus',
  comparePageEyebrow: 'Comparar perfis',
  comparePageTitle: 'Lado a lado, nos 13 eixos',
  comparePageProfilesTitle: 'Perfis',
  comparePageNeedMore: 'Escolha mais um perfil para comparar.',
  comparePageFull: 'Até 3 perfis. Remova um para escolher outro.',
  comparePageRemove: 'Remover',
  comparePageRemoveAria: (name) => `Remover ${name} da comparação`,
  comparePageUnknown: 'Perfil não encontrado',
  comparePageNotFound: 'Um dos perfis deste link não existe. Remova-o e escolha outro.',
  comparePageAxesTitle: 'Os 13 eixos',
  comparePageAxisAria: (axis, values) => `${axis}: ${values}`,
  comparePageCompassAria: (points) => `Bússola política: ${points}`,
  comparePagePointAria: (name, right, authoritarian, traditional) =>
    `${name}, ${right}% à direita, ${authoritarian}% autoritário, ${traditional}% tradicionalista`,
  comparePageLegendAria: 'Legenda da bússola',
  comparePagePairsTitle: 'Compatibilidade entre eles',
  comparePageSignatureTitle: 'O que os distingue',
  comparePageIdeologyTitle: 'Ideologia mais próxima',
  comparePageNavIdeologies: 'Ideologias',
  comparePageNavAxes: '13 Eixos',
  comparePageNavSignature: 'Distinção',
  comparePageNavCountries: 'Países',
  comparePageNavParties: 'Partidos',
  comparePageNavCompass: 'Bússola',
  comparePageNavCompatibility: 'Compatibilidade',
  comparePageCommonLabel: 'Em comum',
  comparePageNearestFor: (name) => `Mais perto de ${name}`,
  comparePageCountriesTitle: 'Países mais próximos',
  comparePagePartiesTitle: 'Partidos mais próximos',
  comparePageBalanced: 'Equilibrado',
  comparePageUnitPoints: 'pts',
  comparePageUnitPoint: 'pt',
  comparePageDivergeCap: (high, low, points) => `${high} e ${low} ficam a ${points} ${points === 1 ? 'ponto' : 'pontos'} um do outro nesse eixo.`,
  comparePageAgreeCap: (points) => `Aqui eles se encontram: só ${points} ${points === 1 ? 'ponto' : 'pontos'} de diferença.`,
  comparePageOpposite: 'Lados opostos',
  comparePageOppositeCount: (count, total) => `Em ${count} dos ${total} eixos eles ficam em lados opostos.`,
  comparePageNoOpposite: 'Nenhum eixo coloca os perfis em lados opostos.',
  comparePageDiverge: 'Onde mais divergem',
  comparePageAgree: 'Onde mais concordam',
  comparePagePairLabel: 'Compatibilidade',
  peopleTitle: 'Compare com outra pessoa',
  peopleLead: 'Cole o link do resultado de outra pessoa e veja, eixo por eixo, onde vocês se aproximam ou se afastam.',
  peopleNameLabel: 'Nome da outra pessoa',
  peopleNameCaption: 'Nome',
  peopleUrlCaption: 'Link do resultado',
  peopleNamePlaceholder: 'Ex.: João',
  peopleUrlLabel: 'Link do resultado da outra pessoa',
  peopleUrlPlaceholder: 'Cole o link aqui',
  peoplePaste: 'Colar',
  peoplePasteBlocked: 'O navegador não deixou ler a área de transferência. Cole o link no campo com Ctrl+V.',
  peoplePasteBlockedTouch: 'Não consegui ler a área de transferência. Toque e segure no campo do link e escolha Colar.',
  peoplePasteEmpty: 'Não há nada copiado. Copie o link do resultado e toque em Colar.',
  peopleCompare: 'Comparar',
  peopleNameRequired: 'Escreva o nome da outra pessoa.',
  peopleLinkMissing: (keys) => `Este link não tem todos os eixos (faltam: ${keys}). Cole o link completo do resultado.`,
  peopleLinkInvalid: (keys) => `Valor inválido no link (${keys}). Cada eixo vai de 0 a 100.`,
  peopleYou: 'Você',
  peopleOther: 'Outra pessoa',
  peopleBoth: 'Vocês',
  compareBoth: 'Os dois',
  peopleShare: 'Compartilhar comparação',
  shareCompareLabel: 'COMPARAÇÃO',
  shareCompareFilePrefix: 'polus-comparacao',
  shareCompareTitle: (percent) => `Nossa compatibilidade política: ${percent}% | Polus`,
  shareCompareMessage: (other, percent, mine, theirs, url) =>
    `Comparei meu perfil político com o de ${other} no Polus!\n\n` +
    `🤝 Compatibilidade entre nós: ${percent}%\n\n` +
    `💡 Minha ideologia:\n${mine}\n\n` +
    `💡 Ideologia de ${other}:\n${theirs}\n\n` +
    `👉 Veja a comparação e faça o teste:\n${url}`,
  peopleSignatureTitle: 'O que distingue vocês',
  peopleDiverge: 'Onde mais divergem',
  peopleAgree: 'Onde mais concordam',
  peopleAgreeCap: (points) => `Aqui vocês se encontram: só ${points} ${points === 1 ? 'ponto' : 'pontos'} de diferença.`,
  peopleOppositeCount: (count, total) => `Em ${count} dos ${total} eixos vocês ficam em lados opostos.`,
  peopleNoOpposite: 'Nenhum eixo coloca vocês em lados opostos.',
  peopleBlocked: 'O navegador bloqueou a nova aba.',
  peopleRename: (name) => `Editar o nome de ${name}`,
  peopleNameInputLabel: 'Nome',
  peopleOpenLink: 'Abrir a comparação',
  peoplePersonalitiesTitle: 'Personalidades mais próximas',
  peopleValuesTitle: 'Valores',
  peopleSharedValuesTitle: 'Valores em comum',
  peoplePairsTitle: 'Compatibilidade entre vocês',
  peopleNavPersonalities: 'Personalidades',
  peopleNavValues: 'Valores',
  peopleNavSharedValues: 'Em comum',
  peoplePageDocTitle: 'Comparar com outra pessoa — Polus',
  peoplePageTitle: 'Vocês dois, nos 13 eixos',
  peoplePagePeopleTitle: 'Pessoas',
  peoplePageBadLink: 'Este link de comparação está incompleto. Abra o seu resultado e use "Compare com outra pessoa".',
  peoplePageLoadError: 'Não foi possível carregar a comparação. Tente de novo.',
  peoplePageLoading: 'Comparando…',
  axisExplanations: {
    estrutura:
      'Mede se você prefere poder dividido entre estados, cidades e regiões locais ou um governo central único com leis iguais no país todo.',
    representacao:
      'Compara confiança em eleições, oposição e democracia com preferência por um líder forte, governo de especialistas, rei ou regime fechado.',
    poder:
      'Avalia o equilíbrio entre ordem, câmeras, punição e controle do governo versus privacidade e liberdade de cada pessoa.',
    imigracao:
      'Observa se você prefere que quem chega adote o idioma e os costumes do país ou a convivência livre de várias culturas diferentes.',
    geopolitica:
      'Analisa se você prefere forças armadas fortes e dissuasão estratégica ou diplomacia preventiva, acordos de paz e menos armas.',
    soberania:
      'Mede se você prioriza a soberania constitucional e decisões próprias ou acordos multilaterais e regras internacionais compartilhadas.',
    economia:
      'Compara preferência por empresas públicas e serviços coletivos do governo com empresas privadas e negócios particulares.',
    controle:
      'Avalia uma economia guiada e fiscalizada pelo governo contra mercado livre com pouca interferência e mais competição.',
    comercio:
      'Mede taxas para proteger fábricas do país contra comércio aberto e livre com o resto do mundo.',
    religiao:
      'Compara separar totalmente religião e governo (sem privilégios de fé) com dar mais peso a valores religiosos nas leis e na vida pública.',
    moral:
      'Avalia abertura para mudanças nos costumes e direitos civis em contraste com defesa da família tradicional e dos costumes antigos.',
    ecologia:
      'Mede se você dá prioridade a proteger o meio ambiente e frear danos ao clima ou a usar recursos naturais e crescer a indústria agora.',
    tecnociencia:
      'Avalia entusiasmo por avançar rápido com IA, genética e ciência versus calma, testes de segurança e regras fortes para novas tecnologias.'
  },
  homeAxes: {
    estrutura: { label: 'Estrutura', leftPole: 'Federal', rightPole: 'Unitário' },
    representacao: { label: 'Representação', leftPole: 'Democracia', rightPole: 'Autocracia' },
    poder: { label: 'Poder', leftPole: 'Segurança', rightPole: 'Liberdade' },
    imigracao: { label: 'Imigração', leftPole: 'Assimilação', rightPole: 'Multicultura' },
    geopolitica: { label: 'Geopolítica', leftPole: 'Militarista', rightPole: 'Pacifista' },
    soberania: { label: 'Soberania', leftPole: 'Soberanista', rightPole: 'Multilateralista' },
    economia: { label: 'Economia', leftPole: 'Público', rightPole: 'Privado' },
    controle: { label: 'Controle', leftPole: 'Planejamento', rightPole: 'Livre mercado' },
    comercio: { label: 'Comércio', leftPole: 'Protecionismo', rightPole: 'Livre-comércio' },
    religiao: { label: 'Religião', leftPole: 'Laico', rightPole: 'Confessional' },
    moral: { label: 'Moral', leftPole: 'Progressista', rightPole: 'Tradicionalista' },
    ecologia: { label: 'Ecologia', leftPole: 'Preservação', rightPole: 'Produtivismo' },
    tecnociencia: { label: 'Tecnociência', leftPole: 'Aceleração', rightPole: 'Precaução' }
  },
  spectrumItems: [
    {
      id: 'left-radical',
      label: 'Esquerda radical',
      tone: 'darkred',
      description:
        'Comunismo revolucionário ou totalitário de partido único, com economia planificada, forte centralização e concentração do poder do Estado.'
    },
    {
      id: 'left',
      label: 'Esquerda',
      tone: 'green',
      description:
        'Defende social-democracia, progressismo e maior intervenção do Estado na economia dentro da democracia liberal.'
    },
    {
      id: 'center',
      label: 'Centro',
      tone: 'gray',
      description:
        'Busca equilíbrio entre esquerda e direita, mercado e Estado, reformas e estabilidade, com posicionamento político moderado ou pragmático.'
    },
    {
      id: 'right',
      label: 'Direita',
      tone: 'blue',
      description:
        'Defende conservadorismo, liberalismo econômico e nacionalismo moderado dentro da democracia liberal.'
    },
    {
      id: 'right-extreme',
      label: 'Extrema direita',
      tone: 'navy',
      description:
        'Fascismo, nacionalismo racial e teocracias opressivas, com rejeição explícita da democracia e concentração autoritária do poder.'
    },
    {
      id: 'third-position',
      label: 'Terceira posição',
      tone: 'purple',
      description:
        'Síntese nacionalista e corporativista que rejeita tanto o capitalismo liberal quanto o marxismo, fora do eixo tradicional esquerda-direita.'
    },
    {
      id: 'libertarian',
      label: 'Libertário',
      tone: 'amber',
      description:
        'Defende Estado mínimo, livre mercado, propriedade privada e liberdades individuais, sem propor a abolição total do Estado.'
    },
    {
      id: 'anarchist',
      label: 'Anarquista',
      tone: 'charcoal',
      description:
        'Rejeita o Estado e toda autoridade coercitiva, defendendo organização social livre, voluntária e autogerida, de esquerda ou de direita.'
    }
  ],
  faqItems: [
    {
      question: 'O Polus é confiável e substitui o antigo teste 12 Axes?',
      answer:
        'Sim. O Polus evoluiu o paradigma clássico dos 12 eixos para 13 dimensões ortogonais com Teoria de Resposta ao Item (TRI Bayesiana), Testagem Adaptativa Computadorizada (CAT), 6ª opção de não-opinião e auditoria documental real (FGV, V-Dem, WVS Wave 7, MARPOR), sendo 100% gratuito e open-source.'
    },
    {
      question: 'Quanto tempo demora?',
      answer:
        'O modo Rápido Adaptativo (39 questões + 4 dilemas) leva cerca de 4–5 minutos. O Padrão Científico (52 questões + 5 dilemas) leva 6–8 minutos. A Auditoria Completa (260 questões + 6 dilemas) leva entre 22 e 28 minutos.'
    },
    {
      question: 'Posso refazer?',
      answer:
        'Sim. Você pode refazer o quiz político quantas vezes quiser, inclusive escolhendo outro nível de profundidade para comparar como o intervalo de confiança se estreita.'
    },
    {
      question: 'Existe resposta certa?',
      answer:
        'Não existe resposta certa. O instrumento mede preferências sobre federalismo, democracia, liberdades civis, imigração, geopolítica, defesa, economia, regulação, comércio, laicidade, moral, ecologia e tecnociência.'
    },
    {
      question: 'Como o algoritmo Polus Engine v2.0 calcula?',
      answer:
        'Em vez de soma simples em Likert, usamos modelos TRI (Samejima GRM e GGUM), Testagem Adaptativa para priorizar eixos incertos, dilemas de escolha forçada (Conjoint) e compatibilidade espacial em 13D com verificação de simetria e penalidade para vetos inegociáveis.'
    },
    {
      question: 'O resultado muda entre os modos?',
      answer:
        'Os três modos estimam o mesmo vetor em 13 dimensões. Modos mais curtos apenas mantêm um Intervalo de Confiança (IC 95%) mais amplo; a Auditoria Completa (260 questões) estreita a margem de erro para ±3,8 pp.'
    },
    {
      question: 'O teste é científico?',
      answer:
        'O Polus aplica modelagem psicométrica (TRI, CAT Bayesiano, Índice de Pragmatismo, Fundamentos Morais MFQ-2 e Dual-Process RWA/SDO) como instrumento educativo e de pesquisa comparada auditável, sem substituir avaliação acadêmica formal.'
    },
    {
      question: 'Posso compartilhar?',
      answer:
        'Sim. Ao terminar, você pode compartilhar seu resultado em 13 eixos, comparar com amigos e baixar o Dossiê Completo em HTML imprimível, PDF ou JSON.'
    },
    {
      question: 'O teste coleta dados?',
      answer:
        'Apenas com o seu consentimento explícito no aviso inicial (LGPD Art. 11). Coletamos métricas anônimas (formato, duração, vetor nos 13 eixos, dispositivo e região aproximada), sem nome, e-mail ou cadastro. Você pode recusar ao entrar ou revogar a qualquer momento.'
    },
    {
      question: 'Posso responder pelo celular?',
      answer:
        'Sim. Toda a interface — do questionário adaptativo aos gráficos e ao dossiê — foi desenhada para celular e desktop sem rolagem horizontal.'
    },
    {
      question: 'O que é o Polus (evolução do 12 Axes)?',
      answer: 'O Polus é um mapeador político gratuito e aberto que avalia sua posição em 13 eixos ortogonais (incluindo Ecologia e Tecnociência separadas e Geopolítica desdobrada) e mostra ideologia, países, partidos e personalidades calibrados por atos reais.'
    },
    {
      question: 'O Polus tem bússola política (political compass)?',
      answer: 'Sim. O resultado inclui a bússola política 2D+1 (esquerda × direita, autoritário × libertário e barra social) como resumo visual complementar, sem perder a precisão completa dos 13 eixos e dos perfis psicológicos.'
    },
    {
      question: 'Como descobrir minha ideologia política compatível?',
      answer: 'Escolha um dos três modos (39+4, 52+5 ou 260+6) e responda às afirmações e dilemas. O motor devolve as ideologias mais compatíveis com intervalo de confiança 95%, índice de pragmatismo e comparação discurso × prática.'
    },
    {
      question: 'Posso descobrir qual país, partido ou personalidade combina comigo?',
      answer: 'Sim. Além da ideologia, o Polus compara seu perfil com 320 países/regimes, 207 partidos e 784 personalidades históricas e contemporâneas — com filtro instantâneo Global ↔ Modo Nacional.'
    },
    {
      question: 'Quantas perguntas tem o quiz político?',
      answer: 'Há três profundidades adaptativas sobre a mesma bateria de 260 questões calibradas: Rápido (39 + 4 dilemas), Padrão Científico (52 + 5 dilemas) e Auditoria Completa (260 + 6 dilemas).'
    }
  ],
  howEyebrow: 'Como funciona',
  howTitle: 'Como funciona o Polus Engine v2.0',
  howLead:
    'Um mapeamento político aberto e psicométrico: você responde a afirmações universais e dilemas de escolha forçada, enquanto o Polus estima seus 13 eixos com intervalo de confiança transparente.',
  steps: [
    {
      title: 'Responda com precisão ou pule o que não conhece',
      text: 'Classifique afirmações claras ou selecione "Não tenho opinião formada" para não distorcer sua média para o centro artificial.'
    },
    {
      title: 'Adaptação Bayesiana + Dilemas Reais',
      text: 'O algoritmo adapta as perguntas às dimensões onde há mais dúvida e confronta escolhas reais (Conjoint) junto a prioridades e inegociáveis.'
    },
    {
      title: 'Auditoria completa e transparente',
      text: 'Explore seu perfil nos 13 eixos com IC 95%, índice de pragmatismo, fundamentos morais, Modo Nacional e revisão de 100% das respostas.'
    }
  ],
  axesGuideEyebrow: '13 eixos ortogonais',
  axesGuideTitle: 'O que significa cada eixo?',
  axesGuideLead:
    'O modelo Polus desacopla economia, Estado, liberdades civis, geopolítica, defesa, ecologia e tecnociência em 13 dimensões ortogonais — evitando empacotamentos artificiais.',
  discoveryEyebrow: 'O que você vai descobrir',
  discoveryTitle: 'Um retrato completo das suas convicções políticas',
  discoveryLead:
    'Mais do que esquerda ou direita: seu resultado mostra com quem, onde e com que intensidade suas ideias realmente combinam.',
  discoveryItems: [
    { icon: 'ideology', title: 'Sua ideologia', text: 'Qual corrente política combina com você' },
    { icon: 'country', title: 'Seu país', text: 'Que nação pensa parecido com você' },
    { icon: 'personality', title: 'Seu líder político', text: 'Qual figura histórica é seu par ideológico' },
    { icon: 'books', title: 'Livros recomendados', text: 'Uma obra de cada personalidade compatível com você' },
    { icon: 'profile', title: 'Seu perfil', text: 'Um retrato completo das suas convicções' },
    { icon: 'compatibility', title: 'Compatibilidade', text: 'O quanto você realmente concorda com sua própria ideologia' }
  ],
  exampleEyebrow: 'Exemplo real',
  exampleTitle: 'É assim que fica o seu resultado',
  exampleCaption: 'Exemplo ilustrativo com dados reais do catálogo do Polus.',
  exampleCta: 'Quero ver o meu resultado',
  spectrumEyebrow: 'Espectro político',
  spectrumTitle: 'Descubra seu espectro político',
  spectrumLead:
    'O resultado ajuda a visualizar seu posicionamento político entre esquerda, direita e centro, além de identificar formas mais radicais, autoritárias ou libertárias que não cabem nesse eixo, como extrema direita, esquerda radical, terceira posição, libertarianismo e anarquismo.',
  faqTitle: 'Perguntas frequentes',
  faqLead: 'Tudo o que as pessoas costumam perguntar antes de fazer o teste.',
  navStart: 'Começar',
  navTakeTest: 'Fazer o teste',
  menuAria: 'Abrir menu',
  roseAria: 'Rosa dos 13 eixos',
  spectrumBarAria: 'Barra do espectro político com as oito categorias',
  versionsEyebrow: 'Versões',
  versionsTitle: 'Escolha a profundidade',
  versionsLead:
    'Comece pelo modo Rápido Adaptativo ou aprofunde sua análise para estreitar a faixa de confiança (IC 95%). Todas as versões estimam os mesmos 13 eixos.',
  variantEyebrow: 'Escolha o formato',
  variantTitlePre: 'Você quer velocidade ou ',
  variantTitleEm: 'precisão?',
  backToStart: 'Voltar ao início',
  depthLabel: 'Profundidade',
  depthAria: (level) => `Profundidade ${level} de 3`,
  recommended: 'Recomendado',
  formatNotes: [
    'Todos os modos calculam sua nota nos 13 temas do mesmo jeito',
    'Sem cadastro · Anônimo por padrão',
    'Modos mais curtos têm margem de dúvida um pouco maior'
  ],
  variantLead:
    'A versão curta revela o resultado de forma rápida. A completa aumenta a precisão para aproximar melhor seu resultado dos perfis ideológicos.',
  quizNavAria: 'Navegação do quiz',
  autoAdvance: 'Avançar ao responder',
  swapQuestion: 'Trocar',
  swapQuestionAria: 'Trocar esta pergunta por outra do mesmo tema',
  back: 'Voltar',
  next: 'Avançar',
  calculating: 'Calculando…',
  seeResult: 'Ver resultado',
  archetypeSkip: 'Pular',
  errMissingAnswer: 'Ainda falta responder esta pergunta antes de ver o resultado.',
  errLoadQuiz: 'Não foi possível carregar o quiz.',
  errCalc: 'Não foi possível calcular o resultado.',
  errImage: 'Não foi possível gerar a imagem do resultado.',
  errHttp: (status) => `Erro HTTP ${status}`,
  resultsEyebrow: 'Análise concluída',
  resultsH1Pre: 'Seu perfil ',
  resultsH1Em: 'ideológico',
  resultsLead: (count) =>
    `Análise baseada em ${count} respostas distribuídas em 13 dimensões fundamentais da ideologia política (Polus Engine v2.0). Confira sua posição com IC 95% e suas correspondências.`,
  resultsLeadShared:
    'Resultado compartilhado: a posição em cada um dos 13 eixos políticos e as correspondências ideológicas calculadas a partir dele. Faça o teste para descobrir o seu.',
  resultsSummaryAria: 'Resumo da análise',
  metaTop: 'Top match',
  axesSectionEyebrow: 'Eixos políticos',
  axesSectionTitle: 'Seus 13 eixos',
  proximityEyebrow: 'Proximidade ideológica',
  otherMatches: 'Outras ideologias',
  navOnThisPage: 'Nesta página',
  resultsNavReport: 'Análise completa',
  resultsNavPremiumGroup: 'Relatório completo',
  resultsNavAxisByAxis: 'Eixo a eixo',
  resultsNavDisagree: 'Discordâncias',
  resultsNavGovernment: 'Governo ideal',
  resultsNavTimeline: 'Linha do tempo',
  resultsNavLiving: 'Para viver',
  resultsNavAxes: '13 eixos',
  resultsNavSignature: 'Distinção',
  resultsNavCountries: 'Países',
  resultsNavPersonalities: 'Personalidades',
  resultsNavAreas: 'Áreas',
  resultsNavBooks: 'Livros',
  resultsNavParties: 'Partidos',
  resultsNavIdeologies: 'Ideologias',
  resultsNavCompass: 'Bússola',
  resultsNavValues: 'Valores',
  valuesSectionTitle: 'Seus valores',
  valuesNeutralTag: 'Posição equilibrada',
  valueInfoAria: (name) => `Ver detalhes de ${name}`,
  compassTitle: 'Bússola política',
  compassAuthoritarian: 'Autoritarismo',
  compassLibertarian: 'Anarquismo',
  compassLeft: 'Esquerda',
  compassRight: 'Direita',
  compassProgressive: 'Progressista',
  compassTraditionalist: 'Tradicionalista',
  compassInfo: {
    aria: 'Como a bússola política é feita',
    title: 'Como a bússola é feita',
    authLead: 'O eixo autoritário × libertário',
    authText: 'mede o grau de concentração do poder político e de intervenção do Estado sobre a vida dos indivíduos. Considera três dimensões principais: liberdades individuais, representação política e estrutura do Estado.',
    econLead: 'O eixo esquerda × direita',
    econText: 'mede o quanto sua posição é de esquerda ou de direita pela organização da economia: de propriedade coletiva e planejamento estatal, de um lado, a propriedade privada e livre mercado, do outro. Considera as dimensões fundamentais de economia (propriedade dos meios de produção) e controle (mercado contra regulação e planejamento).',
    socialLead: 'O eixo social',
    socialText: 'mede a orientação dos seus valores entre progressismo e tradicionalismo, refletindo sua posição em questões de costumes, cultura e valores sociais.'
  },
  compassWith: 'com valores sociais',
  compassSocialValues: '',
  compassCenterLeft: 'Centro-esquerda',
  compassCenterRight: 'Centro-direita',
  compassSpectrumLabels: {
    'esq-radical': 'Esquerda radical',
    esquerda: 'Esquerda',
    centro: 'Centrista',
    direita: 'Direita',
    'ext-direita': 'Extrema direita',
    terceira: 'Terceira posição',
    libertario: 'Libertário',
    anarquismo: 'Anarquista'
  },
  compassSocialLabels: {
    veryProgressive: 'Fortemente progressistas',
    progressive: 'Progressistas',
    moderate: 'Moderados',
    traditional: 'Tradicionalistas',
    veryTraditional: 'Fortemente tradicionalistas'
  },
  compassNote: {
    label: 'Na bússola:',
    hints: {
      terceira: 'A Terceira posição une Estado forte a nação e tradição. A bússola mede economia e poder; nação, moral e religião ficam de fora.',
      'ext-direita': 'A Extrema direita se define por hierarquia e identidade. A bússola mede economia e poder; moral, religião e nação ficam de fora.',
      'esq-radical': 'A Esquerda radical se define por revolução e coletivização. A bússola mede economia e poder; o projeto revolucionário fica de fora.',
      libertarian: 'Sua ideologia fica na divisa entre duas regiões. A bússola mede economia e poder, e uma diferença pequena em um deles decide o lado.',
      generic: 'A bússola mede 5 dos 13 eixos; os outros 8 ficam de fora.'
    }
  },
  compassAria: (right, authoritarian, traditional) =>
    `Sua posição: ${right}% rumo à direita, ${authoritarian}% rumo ao autoritarismo e ${traditional}% rumo ao tradicionalismo.`,
  countriesSectionTitle: 'Países mais próximos de você',
  countryCurrentTab: 'País atual',
  countryHistoricalTab: 'Experiência histórica',
  countriesDistantTitle: 'Os mais distantes de você',
  partiesSectionTitle: 'Partidos mais próximos de você',
  partyCurrentTab: 'Partido atual',
  partyHistoricalTab: 'Partido histórico',
  partiesDistantTitle: 'Os mais distantes de você',
  partyLogoAlt: (name) => `Símbolo de ${name}`,
  partyLogoUnavailable: 'Símbolo indisponível',
  personalitiesSectionTitle: 'Personalidades mais próximas de você',
  personalitiesByAreaTitle: 'Também próximos, por área de atuação',
  dimensionsTitle: 'Também próximos, por dimensão do seu perfil',
  dimensionLabels: {
    political: 'Politicamente',
    social: 'Socialmente',
    economic: 'Economicamente',
  },
  booksEyebrow: 'Para ir além',
  booksTitle: 'Para ler',
  booksTopLabel: 'Mais próxima de você',
  booksAuthorLabel: 'Autor',
  booksLead: 'Uma obra de cada uma das personalidades mais próximas dos seus resultados.',
  booksWhy: (pct) => `${pct}% compatível`,
  booksYearBc: (year) => `${year} a.C.`,
  booksCta: 'Ver na Amazon',
  areasGeneralTitle: 'Os mais próximos dos seus resultados',
  areasSectionTitle: 'Os mais próximos por área de atuação',
  areasTabsAria: 'Modo de exibição das personalidades',
  areasGeneralTab: 'Compatibilidade geral',
  areasByAreaTab: 'Área de atuação',
  exportCsv: 'Exportar planilha',
  paywallTitle: 'Relatório completo',
  paywallLead: 'Entenda o seu pensamento de mundo eixo a eixo, saiba qual país ou região atual tem a sua cara e muito mais.',
  paywallUnlockTitle: 'Tenha acesso ao resultado completo das suas visões políticas',
  paywallPreviewTitles: [
    'Análise completa, eixo a eixo',
    'Onde você mais discorda',
    'Seu governo ideal',
    'Sua linha do tempo ideológica',
    '10 países ou regiões para viver'
  ],
  paywallModalTag: 'Seu relatório completo',
  paywallModalTitle: 'Tenha acesso ao resultado completo das suas visões políticas',
  paywallModalLead: 'Entenda o seu pensamento de mundo eixo a eixo, saiba qual país ou região atual tem a sua cara e muito mais.',
  paywallPdfTitle: 'Leve o seu relatório completo em PDF',
  paywallPdfLead: 'A análise dos 13 eixos, o seu governo ideal e os países para viver, num PDF para guardar e reler quando quiser.',
  paywallIncludesTitle: 'O que você desbloqueia:',
  paywallIncludes: [
    { lead: 'Seu governo ideal:', text: 'nove cargos ocupados por quem pensa como você.' },
    { lead: 'Para qual país se mudar:', text: 'os 10 países mais próximos dos seus ideais.' },
    { lead: 'Onde você mais discorda:', text: 'da ideologia, da figura e do país mais parecidos com você.' },
    { lead: 'Os 13 eixos, um por um:', text: 'o que cada posição sua revela, por que ela é elogiada e por que é criticada.' },
    { lead: 'Sua linha do tempo:', text: 'quem pensava como você, da Antiguidade ao século XXI.' },
    { lead: 'Seu líder ideal por área:', text: 'política, economia, filosofia e mais.' },
    { lead: 'Ranking completo e PDF:', text: 'todo o catálogo em planilha, e o relatório para guardar.' }
  ],
  paywallOnce: 'pagamento único, sem assinatura',
  paywallBlockCta: {
    axes: 'Desbloquear minha análise completa',
    disagree: 'Desbloquear meu relatório completo',
    government: 'Desbloquear meu governo ideal',
    timeline: 'Desbloquear minha linha do tempo',
    countries: 'Desbloquear minhas 10 regiões'
  },
  paywallTeaser: {
    axisTag: 'Seu eixo mais marcante',
    disagreeWith: (name) => `Os 3 eixos em que você mais se afasta de ${name}.`,
    seats: ['Líder político', 'Vice-líder político', 'Responsável pela Economia'],
    eras: ['Antiguidade', 'Idade Média'],
    topCountry: 'O mais próximo hoje'
  },
  paywallInstant: 'Liberado na hora, com o link de acesso também no seu e-mail.',
  paywallGuarantee: 'Garantia de 7 Dias',
  paywallPayWith: 'Forma de pagamento: Pix',
  paywallPrice: 'R$ 14,99',
  paywallCta: 'Desbloquear meu relatório completo',
  paywallChecking: 'Confirmando o seu pagamento...',
  paywallProblems: {
    denied: 'Este pagamento não vale para este resultado, ou foi reembolsado.',
    unavailable: 'Serviço indisponível no momento, tente novamente em alguns instantes.',
    timeout: 'O pagamento ainda não foi confirmado. Se você pagou com Pix, pode levar alguns minutos.'
  },
  paywallRetry: 'Conferir de novo',
  paywallOpening: 'Abrindo o pagamento...',
  paywallEmailLabel: 'Seu e-mail',
  paywallEmailPlaceholder: 'voce@exemplo.com',
  paywallEmailInvalid: 'Digite um e-mail válido.',
  unlockedTag: 'Pagamento confirmado',
  unlockedTitle: 'Seu relatório completo foi desbloqueado!',
  unlockedLead: 'Você já pode acessar o seu relatório completo, para abrir depois, guarde o link de acesso abaixo.',
  unlockedCta: 'Ver relatório',
  unlockedCopy: 'Copiar link de acesso',
  unlockedCopied: 'Link copiado!',
  areasLockedTitle: 'Qual é a sua personalidade mais compatível em cada área?',
  areasLockedText: 'Veja a personalidade mais compatível com você em política, economia, filosofia e nas demais áreas de atuação.',
  areasLockedCta: 'Desbloquear meu relatório completo',
  personalitiesDistantTitle: 'As mais distantes de você',
  ideologyDistantTitle: 'A ideologia mais distante de você',
  phraseTitle: 'Uma frase que te descreve',
  aboutIdeology: (ideology) => `Sobre o ${ideology}`,
  knowMoreAbout: (name) => `Saber mais sobre ${name}`,
  showLess: 'Mostrar menos',
  matchTopKicker: 'Mais compatível',
  dimensionsTitleShort: 'Também próximos, por dimensão',
  phraseNote: (ideology) => `É assim que alguém do ${ideology} resumiria a sociedade que quer.`,
  signatureTitle: 'O que te distingue',
  signatureUnusualLabel: 'Sua posição mais incomum',
  signatureCommonLabel: 'Sua posição mais comum',
  signatureUnusualLead: (pole, percent) => `Você puxa mais para ${pole.toLowerCase()} que ${Math.round(percent)}% das ideologias do catálogo.`,
  signatureUnusualLeadMax: (pole) => `Nenhuma ideologia do catálogo puxa tanto para ${pole.toLowerCase()} quanto você.`,
  signatureUnusualLeadBalanced: (axis, pole, percent) =>
    `Sua posição em ${axis} é de meio-termo. Mesmo assim, isso já te coloca mais para ${pole.toLowerCase()} que ${Math.round(percent)}% das ideologias do catálogo.`,
  signatureUnusualNote: (axis) => `De todos os 13 eixos, ${axis} é onde você mais se afasta do conjunto. É o traço que mais te diferencia.`,
  signatureCommonLead: (axis) => `Sua posição em ${axis} é praticamente a mediana do catálogo.`,
  signatureCommonNote: (pole) => `Aqui você está em terreno comum. Não puxa para ${pole.toLowerCase()} nem para o polo oposto.`,
  signatureCommonNoteBalanced: (axis) => `Você fica no centro em ${axis}, e o catálogo também. É onde seu perfil menos se distingue.`,
  tensionLabel: 'Sua tensão interna',
  tensionCombo: (firstPole, secondPole) => `${firstPole} e ${secondPole} ao mesmo tempo`,
  tensionRare: (count, total) => `Só ${count} das ${total} ideologias do catálogo juntam essas duas posições.`,
  tensionUnique: 'Nenhuma ideologia do catálogo junta essas duas posições.',
  tensionExamples: (names) => `Quem chega perto: ${names}.`,
  tensionNote: (firstAxis, secondAxis) => `No catálogo, ${firstAxis} e ${secondAxis} costumam andar na mesma direção. Você inverte esse padrão.`,
  signatureMedian: 'Mediana das ideologias',
  signatureYou: 'Você',
  signatureBigCap: (pole) => `das ideologias puxam menos que você para ${pole.toLowerCase()}.`,
  signatureAtMedian: 'Na mediana',
  signatureAtCentre: 'No centro',
  tensionRareShort: (count, total) => `Só ${count} de ${total} ideologias juntam essas duas posições.`,
  personalityCategories: {
    politico: 'Política',
    religioso: 'Religião',
    economista: 'Economia',
    filosofo: 'Filosofia',
    teorico: 'Teoria política',
    empresario: 'Empresariado',
    intelectual: 'Vida intelectual',
    ativista: 'Ativismo',
  },
  redoAnalysis: 'Refazer análise',
  share: 'Compartilhar',
  saveOrShare: 'Compartilhar resultado',
  generatingPng: 'Gerando PNG...',
  sharePreviewTitle: 'Seu cartão de resultado',
  sharePreviewCompareTitle: 'Cartão da comparação',
  sharePreviewAlt: 'Prévia do seu cartão de resultado para compartilhar',
  sharePreviewLoading: 'Gerando a prévia do seu cartão',
  generatingPdf: 'Gerando PDF...',
  downloadPdf: 'Download PDF',
  downloadPdfFull: 'Baixe seu relatório completo em PDF',
  report: {
    fileName: 'polus-relatorio',
    docLabel: 'Relatório completo',
    profileEyebrow: 'Seu perfil ideológico',
    headerLabel: (ideology) => `Relatório do perfil político · ${ideology}`,
    kpiCountry: 'País mais próximo',
    kpiPersonality: 'Personalidade',
    kpiAxes: 'Eixos analisados',
    kpiAnswered: (count) => `${count} perguntas respondidas`,
    tocTitle: 'Neste relatório',
    generatedOn: (date) => `Gerado em ${date}`,
    axesIntro: 'Sua posição em cada um dos 13 eixos. A barra parte do centro (50%) em direção ao polo para onde você pende; o selo indica a intensidade.',
    intensityLegend: 'Intensidade',
    intensityLevels: ['Equilibrado · até 57%', 'Inclinado · 58 a 72%', 'Forte · 73 a 87%', 'Muito forte · 88% ou mais'],
    alsoClose: 'Também próximos, por dimensão do seu perfil',
    continued: 'continuação',
    areasIntro: 'As personalidades do catálogo cujo perfil nos 13 eixos mais se parece com o seu.',
    booksIntro: 'Uma obra de cada uma das personalidades mais próximas dos seus resultados.',
    aboutTitle: 'Sobre este relatório',
    aboutText: 'O Polus compara suas respostas com perfis de ideologias, países e personalidades nos mesmos 13 eixos ortogonais. A compatibilidade mede proximidade entre perfis com TRI e intervalos de confiança; não é diagnóstico clínico nem rótulo definitivo. Suas respostas não são armazenadas.',
    ctaTitle: 'Refaça o teste ou compartilhe'
  },
  shareFilePrefix: 'polus-perfil',
  shareCountriesFilePrefix: 'polus-paises',
  shareCountriesTitle: 'Os países mais próximos do meu perfil | Polus',
  shareCountriesMessage: (country, percent) =>
    `Veja os países mais próximos do meu perfil político no Polus!\n\n` +
    `🌎 País atual mais compatível:\n` +
    `${country} - ${percent}% de compatibilidade\n\n` +
    `👉 Faça o teste e descubra os seus:\nhttps://polus.webglossdev.tech/`,
  shareCountriesCta: 'Compartilhar países próximos',
  sharePersonalitiesCta: 'Compartilhar personalidades próximas',
  sharePartiesCta: 'Compartilhar partidos próximos',
  shareCompassCta: 'Compartilhar valores e bússola',
  shareGovernmentCta: 'Compartilhar governo ideal',
  shareTimelineCta: 'Compartilhar linha do tempo',
  shareLivingCta: 'Compartilhar países para viver',
  shareIdealGovernment: 'GOVERNO IDEAL',
  shareTimeline: 'LINHA DO TEMPO',
  shareLiving: 'PAÍSES PARA VIVER',
  shareBestEra: 'ÉPOCA MAIS COMPATÍVEL',
  shareGovernmentFilePrefix: 'polus-governo-ideal',
  shareGovernmentTitle: 'Meu governo ideal | Polus',
  shareGovernmentMessage: (leader) =>
    `Veja o meu governo ideal no Polus!\n\n` +
    `🏛️ Líder político:\n${leader}\n\n` +
    `👉 Faça o teste e monte o seu:\nhttps://polus.webglossdev.tech/`,
  shareTimelineFilePrefix: 'polus-linha-do-tempo',
  shareTimelineTitle: 'Minha linha do tempo ideológica | Polus',
  shareTimelineMessage: (era) =>
    `Veja a minha linha do tempo ideológica no Polus!\n\n` +
    `⏳ Época mais compatível:\n${era}\n\n` +
    `👉 Faça o teste e descubra a sua:\nhttps://polus.webglossdev.tech/`,
  shareLivingFilePrefix: 'polus-paises-para-viver',
  shareLivingTitle: 'Os países onde eu viveria | Polus',
  shareLivingMessage: (country, percent) =>
    `Veja os países onde eu me sentiria em casa, segundo o Polus!\n\n` +
    `🌎 Mais compatível:\n${country} - ${percent}% de compatibilidade\n\n` +
    `👉 Faça o teste e descubra os seus:\nhttps://polus.webglossdev.tech/`,
  shareNearbyPersonalities: 'PERSONALIDADES PRÓXIMAS',
  shareNearbyParties: 'PARTIDOS PRÓXIMOS',
  shareValuesCompass: 'VALORES E BÚSSOLA',
  sharePersonalitiesFilePrefix: 'polus-personalidades',
  sharePersonalitiesTitle: 'As personalidades mais próximas do meu perfil | Polus',
  sharePersonalitiesMessage: (name, percent) =>
    `Veja as personalidades mais próximas do meu perfil político no Polus!\n\n` +
    `👤 Personalidade mais compatível:\n` +
    `${name} - ${percent}% de compatibilidade\n\n` +
    `👉 Faça o teste e descubra as suas:\nhttps://polus.webglossdev.tech/`,
  sharePartiesFilePrefix: 'polus-partidos',
  sharePartiesTitle: 'Os partidos mais próximos do meu perfil | Polus',
  sharePartiesMessage: (name, percent) =>
    `Veja os partidos mais próximos do meu perfil político no Polus!\n\n` +
    `🏛️ Partido atual mais compatível:\n` +
    `${name} - ${percent}% de compatibilidade\n\n` +
    `👉 Faça o teste e descubra os seus:\nhttps://polus.webglossdev.tech/`,
  shareCompassFilePrefix: 'polus-bussola',
  shareCompassTitle: 'Meus valores e minha bússola política | Polus',
  shareCompassMessage: (ideology) =>
    `Veja meus valores e minha bússola política no Polus!\n\n` +
    `💡 Minha ideologia:\n${ideology}\n\n` +
    `👉 Faça o teste e descubra os seus:\nhttps://polus.webglossdev.tech/`,
  shareMessage: (ideology, ideologyPct, country, countryPct, personality, personalityPct) =>
    `Descobri meu perfil ideológico no Polus!\n\n` +
    `💡 Ideologia mais compatível:\n` +
    `${ideology} - ${ideologyPct}% de compatibilidade\n\n` +
    `🌎 País/Nação mais compatível:\n` +
    `${country} - ${countryPct}% de compatibilidade\n\n` +
    `👤 Personalidade mais compatível:\n` +
    `${personality} - ${personalityPct}% de compatibilidade\n\n` +
    `👉 Faça o teste e compartilhe seu resultado:\nhttps://polus.webglossdev.tech/`,
  progress: (current, total) => `Pergunta ${current} de ${total}`,
  progressDone: (percent) => `${percent}% concluído`,
  archetypeHeader: 'Como você se define',
  archetypeStep: (current, total) => `${current} de ${total}`,
  progressAria: (percent) => `Progresso do quiz: ${percent}%`,
  answersAria: 'Opções de resposta',
  countryKicker: 'País mais compatível',
  flagLabel: 'Bandeira',
  flagHistoricLabel: 'Bandeira / símbolo histórico',
  flagAlt: (label, name) => `${label} de ${name}`,
  flagUnavailable: 'Bandeira indisponível',
  flagUnavailableAria: (name) => `Bandeira indisponível de ${name}`,
  personalityKicker: 'Personalidade mais compatível',
  portraitAlt: (name) => `Retrato de ${name}`,
  portraitUnavailableAria: (name) => `Retrato indisponível de ${name}`,
  compatibilityAria: (pct) => `Compatibilidade: ${pct} por cento`,
  matchWord: 'match',
  compatibilityLevels: {
    veryHigh: 'Compatibilidade muito alta',
    high: 'Compatibilidade alta',
    medium: 'Compatibilidade média',
    low: 'Compatibilidade baixa',
    veryLow: 'Compatibilidade muito baixa'
  },
  shareTitle: 'Seu perfil ideológico | Polus',
  shareTopMatch: 'Top match',
  shareCountry: 'País mais compatível',
  sharePersonality: 'Personalidade',
  shareResultLabel: 'MEU RESULTADO',
  shareMostCompatible: 'MAIS COMPATÍVEL',
  shareYourAxes: 'SEUS 13 EIXOS',
  shareOtherPersonalities: 'OUTRAS PERSONALIDADES',
  shareNearbyCountries: 'PAÍSES PRÓXIMOS',
  shareFooterCta: 'DESCUBRA SEU PERFIL',
  shareFooterUrl: 'POLUS.WEBGLOSSDEV.TECH',
  supportEyebrow: 'Apoie o projeto',
  supportTitle: '',
  ossEyebrow: 'Código aberto',
  ossTitle: 'Um projeto independente e transparente',
  ossLead: 'Você não precisa confiar na nossa palavra. O código do Polus (Open 12 Axes) é público: dá para ver como cada resposta é pontuada, como a compatibilidade é calculada e de onde vêm os perfis.',
  ossCards: [
    { title: 'Independente', text: 'Sem vínculo com partidos, governos ou campanhas. Ninguém paga para aparecer no seu resultado.' },
    { title: 'Auditável', text: 'A pontuação das respostas e o cálculo de compatibilidade estão no código, sem caixa-preta.' },
    { title: 'Verificável', text: 'Perguntas, ideologias, países e personalidades ficam em arquivos versionados, com histórico público.' },
    { title: 'Colaborativo', text: 'Achou uma pergunta enviesada ou um perfil impreciso? Abra uma issue ou envie um pull request.' }
  ],
  ossBarText: 'Leia o código, audite os dados e contribua pelo GitHub.',
  ossGithubCta: 'Ver no GitHub',
  footerRights: '© 2026 webglossdev · Polus · Licença GNU AGPLv3 (Seção 7)',
  footerUpstream: 'Baseado nos projetos originais Peacoke/twelve-axes e atsince/12axes',
  footerGithub: 'GitHub (@webglossdev)',
  footerProject: 'Projeto',
  footerExplore: 'Explorar',
  footerAbout: 'Sobre',
  footerContribute: 'Contribuições',
  footerLicense: 'Licença GNU AGPLv3',
  footerTerms: 'Termos de uso',
  footerPrivacy: 'Política de Privacidade',
  footerReport: 'Reportar problema',
  resultsNavSelfPred: 'Autopercepção vs. Resultado',
  resultsNavAnswers: 'Suas respostas',
  viewAllAnswersButton: 'Ver todas as respostas',
  localScope: {
    label: 'Recorte dos resultados',
    global: 'Global',
    national: 'Nacional',
    countryAria: 'Selecionar país do modo nacional',
    infoAria: 'Entender como funciona o Modo Local (Global vs. Nacional)',
    popupEyebrow: 'Filtro geográfico nos resultados',
    popupTitle: 'Modo Global vs. Modo Nacional',
    popupLead:
      'Alterne entre comparar suas ideias com o acervo histórico mundial ou focar exclusivamente nas personalidades, partidos e realidades regionais do seu país.',
    popupBullets: [
      'Personalidades, áreas de atuação e Governo Ideal passam a destacar líderes, economistas e pensadores do país selecionado.',
      'Partidos atuais e históricos exibem apenas legendas e movimentos nacionais auditados por prática real (FGV, Câmara, MARPOR).',
      'A seção de países compara estados, regiões e ciclos institucionais históricos daquele país com o seu vetor.',
      'Sua pontuação nos 13 eixos e sua ideologia principal permanecem idênticas — e o Dossiê HTML/PDF/JSON exporta o modo que estiver ativo.'
    ],
    popupClose: 'Entendi',
    activeBanner: (countryName) => `Modo Nacional ativo · exibindo personalidades, partidos e estados de: ${countryName}`
  },
  whySection: {
    eyebrow: 'Engenharia & Rigor Científico',
    title: 'Por que o Polus (evolução do 12 Axes) é superior aos demais testes',
    lead:
      'Reduzir política a dois eixos achata ideias complexas; confiar em clones fechados ou perfis não auditados gera distorções graves. O Polus Engine v2.0 une TRI Bayesiana, Testagem Adaptativa, perguntas universais, auditoria por prática real e zero paywall.',
    cards: [
      {
        tag: 'ZERO PAYWALL · 100% ABERTO',
        title: 'Relatório completo liberado sem cobrança oculta',
        text: 'Governo ideal, linha do tempo histórica, análise eixo a eixo, divergências por dimensão e exportação integral ficam desbloqueados desde o início — nada é sequestrado atrás de cartão.'
      },
      {
        tag: 'PRÁTICA REAL · FGV & V-DEM',
        title: 'Perfis auditados por votos e atos, não por slogan',
        text: 'Partidos, governantes e países são calibrados em FGV CPDOC/IBRE, V-Dem v14, WVS Onda 7, MARPOR e votações nominais, separando retórica eleitoral de prática de governo.'
      },
      {
        tag: 'TRI + MOTOR ESPACIAL 13D',
        title: 'Compatibilidade matemática sem inflação de centristas',
        text: 'Os 13 eixos desacoplam Ecologia e Tecnociência, usam TRI Bayesiana (GRM/GGUM), CAT adaptativo, 6ª opção de não-opinião e portão de inegociáveis para impedir empacotamento artificial.'
      },
      {
        tag: 'MODO NACIONAL + AUTOPERCEPÇÃO 0%',
        title: 'Compare com seu país e teste seus próprios vieses',
        text: 'Troque no topo do resultado entre o panorama Global e o Nacional (Brasil e mais 10 países) e confronte suas declarações prévias com as respostas reais (Ellis & Stimson, 0% de viés).'
      },
      {
        tag: 'AUDITORIA INTEGRAL & DOSSIÊ',
        title: 'Revise cada pergunta e baixe dossiês com fontes',
        text: 'Consulte todas as 39, 52 ou 260 afirmações respondidas mais dilemas com impacto exato por polo, filtros instantâneos e download completo em HTML/PDF ou JSON com bibliografia primária.'
      },
      {
        tag: 'GNU AGPLV3 · PRIVACIDADE LGPD',
        title: 'Código auditável no GitHub e execução local',
        text: 'Nenhum cadastro, e-mail ou rastreamento obrigatório: todo o cálculo roda no navegador sob licença livre GNU AGPLv3 (@webglossdev), com gate explícito de consentimento LGPD.'
      }
    ],
    matrixTitle: 'Comparativo direto de engenharia e transparência',
    matrixCols: ['Critério', 'Polus (13 Eixos)', 'Versões com Paywall', 'Testes 2D / 8values'],
    matrixRows: [
      {
        label: 'Relatório completo, Governo Ideal e Linha do Tempo',
        open12axes: '100% gratuito',
        clone: 'Bloqueado (pago)',
        simple2d: 'Inexistente'
      },
      {
        label: 'Auditoria Discurso × Prática (FGV, V-Dem, MARPOR)',
        open12axes: '784 figuras · 320 países · 207 partidos',
        clone: 'Sem auditoria pública',
        simple2d: 'Sem base empírica'
      },
      {
        label: 'Modo Nacional (personalidades, partidos e estados locais)',
        open12axes: 'Global ↔ Nacional instantâneo',
        clone: 'Não possui',
        simple2d: 'Não possui'
      },
      {
        label: 'Revisão integral das respostas + Dossiê com bibliografia',
        open12axes: 'HTML imprimível, PDF e JSON',
        clone: 'Indisponível',
        simple2d: 'Apenas gráfico estático'
      },
      {
        label: 'Espelho de Autopercepção pré-quiz (0% de peso no cálculo)',
        open12axes: 'Incluído (Ellis & Stimson, 2012)',
        clone: 'Não possui',
        simple2d: 'Não possui'
      },
      {
        label: 'Código-fonte, pesos e fórmulas verificáveis',
        open12axes: 'Open source (GNU AGPLv3)',
        clone: 'Código fechado',
        simple2d: 'Parcial / limitado'
      }
    ],
    cta: 'Experimentar agora no quiz'
  },
  answersReview: {
    eyebrow: 'Auditoria completa das perguntas',
    title: 'Todas as suas respostas',
    subtitle: (answered, variantLabel) =>
      `Veja cada uma das ${answered} afirmações respondidas no formato ${variantLabel}, com a sua escolha e o deslocamento exato aplicado a cada eixo.`,
    summaryVariant: 'Formato',
    summaryTotal: 'Respondidas',
    summaryAllAxes: 'Todos os eixos',
    summaryAllStances: 'Todas as posições',
    searchPlaceholder: 'Filtrar por texto, eixo ou polo...',
    showingCount: (shown, filtered) => `Exibindo ${shown} de ${filtered}`,
    showMore: (step) => `Mostrar mais (+${step})`,
    showAll: (total) => `Mostrar todas (${total})`,
    showFewer: 'Recolher lista',
    noMatchesFilter: 'Nenhuma resposta corresponde aos filtros atuais.',
    contextToggle: 'Contexto e justificativa da pergunta',
    agreeLabel: 'Ao concordar',
    disagreeLabel: 'Ao discordar',
    noteLabel: 'Observação conceitual',
    sourcesLabel: 'Fontes',
    neutralImpact: 'Sem deslocamento (Neutro · 0 pp)',
    impactToward: (pole, pts) => `+${pts} pp → ${pole}`,
    archetypeTitle: 'Autoidentificação & Religião (peso 0% nos 13 eixos)',
    archetypeZeroWeight:
      'Seguindo o protocolo Ellis & Stimson (2012), escolhas simbólicas e religiosas não alteram a pontuação matemática dos 13 eixos — servem apenas ao espelho simbólico e filtros de catálogo.',
    sharedUnavailableTitle: 'Respostas individuais disponíveis apenas no navegador de origem',
    sharedUnavailableBody:
      'Para proteger sua privacidade (LGPD), o link compartilhado transporta somente as porcentagens finais dos 13 eixos. Quem concluiu o quiz neste navegador pode revisar e baixar todas as afirmações individuais.',
    sharedRetakeCta: 'Fazer meu próprio teste',
    downloadDossierHtml: 'Baixar Dossiê Completo (.html)',
    downloadDossierJson: 'Exportar JSON',
    generatingDossier: 'Gerando dossiê…'
  },
  supportTitleEm: 'Apoie',
  supportLead:
    'O Polus é independente e gratuito. Se o teste te ajudou a entender melhor sua ideologia política, considere apoiar o desenvolvimento aberto.',
  supportPrivacyNote: 'Qualquer telemetria só acontece com o seu consentimento explícito (LGPD). Doações em criptomoedas preservam sua privacidade.',
  supportCopy: 'Copiar',
  supportCopied: 'Copiado!',
  supportCopyAria: (label) => `Copiar endereço de ${label}`,
  supportCoins: [
    {
      id: 'pix',
      name: 'Pix',
      network: 'Chave aleatória',
      address: ''
    },
    {
      id: 'btc',
      name: 'Bitcoin',
      network: 'On-chain',
      address: ''
    },
    {
      id: 'lightning',
      name: 'Bitcoin',
      network: 'Lightning',
      address: ''
    },
    {
      id: 'eth',
      name: 'Ethereum',
      network: 'ERC-20',
      address: ''
    },
    {
      id: 'usdt',
      name: 'Dólar Tether (USDT)',
      network: 'Ethereum',
      address: ''
    },
    {
      id: 'xmr',
      name: 'Monero',
      network: 'XMR',
      address: ''
    }
  ]
};
