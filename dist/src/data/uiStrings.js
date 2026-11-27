/**
 * Open 12 Axes — Editorial & Instrument UI Strings (PT-BR & EN)
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

export const UI_STRINGS = {
  pt: {
    brandTitle: 'Open 12 Axes',
    brandTagline: 'Observatório Político Aberto · AGPLv3',
    licenseBadge: 'GNU AGPLv3 · Código Aberto',
    navHome: 'Início',
    navQuiz: 'Fazer Teste',
    navResults: 'Relatório',
    navCatalogs: 'Base (1.587)',
    navCompare: 'Comparador 12D',
    navMethodology: 'Metodologia',
    heroKicker: 'CIÊNCIA POLÍTICA ABERTA · 100% GRATUITO · WEBASSEMBLY',
    heroTitlePre: 'Mapeie sua posição real em ',
    heroTitleEm: '12 dimensões',
    heroTitlePost: ' independentes.',
    heroSubtitle:
      'Sem caixa-preta e sem paywall. O motor roda direto no seu navegador via WebAssembly, cruza seu vetor com 1.587 perfis auditados — incluindo mulheres líderes políticas, economistas e teóricas de todo o espectro — e exibe fontes empíricas clicáveis (V-Dem, MARPOR, CHES, votações nominais) na hora.',
    formats: [
      { id: 'short', count: '36 questões', name: 'Leitura Rápida', meta: '~4 min · 3 por eixo', featured: false },
      { id: 'extended', count: '60 questões', name: 'Padrão Calibrado', meta: '~8 min · 5 por eixo', featured: true },
      { id: 'extreme', count: '240 questões', name: 'Auditoria Completa', meta: '~25 min · 20 por eixo', featured: false }
    ],
    demoProfileBtn: 'Ver Relatório de Exemplo',
    exploreCatalogsBtn: 'Explorar 1.587 Perfis e Fontes',
    heroProof: [
      '12 eixos ortogonais',
      '1.587 perfis com fontes',
      'Gabinete, timeline e outliers grátis',
      'Zero rastreamento'
    ],
    heroDeckLabel: 'Dossiês em tempo real · clique para alternar',
    heroDeckOpenBtn: 'Abrir dossiê completo',
    openPledgeTitle: 'Por que o Open 12 Axes é construído diferente',
    openPledgeSub: 'Transparência metodológica, software livre de verdade e representatividade completa.',
    openPledgeCards: [
      {
        tag: '01 · GNU AGPLv3',
        title: 'Código e vetores auditáveis',
        desc: 'O núcleo matemático em Rust/WebAssembly e os 1.587 vetores estão abertos sob licença GNU AGPLv3. Nada roda escondido em servidores fechados.',
        span: 'o12-bento-span-7'
      },
      {
        tag: '02 · FONTES EMPÍRICAS',
        title: 'Verificação direta na fonte',
        desc: 'Links diretos para V-Dem Institute, Manifesto Project (MARPOR), Chapel Hill Expert Survey (CHES), FGV CPDOC e registros nominais.',
        span: 'o12-bento-span-5'
      },
      {
        tag: '03 · REPRESENTATIVIDADE REAL',
        title: 'Mulheres em todo o espectro político',
        desc: 'Inclui pensadoras, economistas e chefes de Estado historicamente omitidas — de Rosa Luxemburgo, Hannah Arendt, Elinor Ostrom e Dilma Rousseff a Margaret Thatcher, Ayn Rand e Angela Merkel.',
        span: 'o12-bento-span-5'
      },
      {
        tag: '04 · ZERO PAYWALL',
        title: 'Relatório analítico completo gratuito',
        desc: 'Gabinete Ministerial Ideal (com troca de suplentes), Linha do Tempo Histórica, Tensões Estruturais, Outliers, Exportação PNG e Comparador 12D liberados.',
        span: 'o12-bento-span-7'
      }
    ],
    quizHeaderProgress: 'Instrumento de Medição 12D',
    quizQuestionOf: (cur, tot) => `${cur} / ${tot}`,
    quizExplainToggle: 'Critério Metodológico & Exemplos Reais',
    quizGlossaryHint: 'Clique nos termos destacados para ler a definição.',
    quizIfAgree: 'Se você concorda:',
    quizIfDisagree: 'Se você discorda:',
    quizRealExample: 'Caso real:',
    quizMethodNote: 'Nota de calibração:',
    quizAutoAdvance: 'Avançar automaticamente',
    quizPrev: 'Anterior',
    quizNext: 'Próxima',
    quizFinishNow: 'Concluir e Ver Relatório',
    quizKeyboardHint: 'Atalhos: teclas 1 a 5 para responder · setas ← → para navegar',
    scaleLabels: [
      { val: 2, key: '1', label: 'Concordo Plenamente', sub: '+1.00 no polo' },
      { val: 1, key: '2', label: 'Concordo Parcialmente', sub: '+0.75 no polo' },
      { val: 0, key: '3', label: 'Neutro / Ambivalente', sub: '0.50 (Centro)' },
      { val: -1, key: '4', label: 'Discordo Parcialmente', sub: '+0.25 no polo' },
      { val: -2, key: '5', label: 'Discordo Plenamente', sub: '0.00 (Oposto)' }
    ],
    resultsKicker: 'RELATÓRIO ANALÍTICO COMPLETO · GNU AGPLv3 · ZERO PAYWALL',
    resultsMainIdeology: 'Ideologia Mais Próxima',
    resultsPercentile: (p) => `Mais próximo que ${p}% do catálogo ideológico`,
    resultsShareBtn: 'Copiar Link',
    resultsCopiedBtn: 'Link Copiado',
    resultsDownloadCardBtn: 'Baixar Card PNG',
    resultsExportJsonBtn: 'Exportar JSON',
    resultsEditSlidersBtn: 'Simulador 12D ao Vivo',
    resultsReligionFilter: 'Tradição religiosa:',
    resultsGenderFilter: 'Personalidades:',
    genderOptions: [
      { id: 'all', label: 'Todas as lideranças (784)' },
      { id: 'female', label: 'Mulheres na política & teoria (35)' }
    ],
    religionOptions: [
      { id: 'all', label: 'Todas (sem filtro confessional)' },
      { id: 'catholic', label: 'Cristianismo Católico' },
      { id: 'protestant', label: 'Cristianismo Protestante / Evangélico' },
      { id: 'orthodox', label: 'Cristianismo Ortodoxo' },
      { id: 'judaism', label: 'Judaísmo' },
      { id: 'islam', label: 'Islamismo' },
      { id: 'buddhism', label: 'Budismo' },
      { id: 'hinduism', label: 'Hinduísmo' }
    ],
    secAxesTitle: '1. Os 12 Eixos Ortogonais & Evidências',
    secAxesSub: 'Escalas bipolares centradas em 50%, com explicação calibrada e as afirmações que mais pesaram na sua nota.',
    secIdeologiesTitle: '2. Afinidade Ideológica (Top 6 & Polo Oposto)',
    secCountriesTitle: '3. Países Contemporâneos & Regimes Históricos',
    secPartiesTitle: '4. Partidos Políticos, Movimentos & Organizações',
    secPersonalitiesTitle: '5. Líderes Políticos, Filósofos, Economistas & Ativistas',
    secCabinetTitle: '6. Seu Gabinete Ministerial Ideal (100% Gratuito)',
    secCabinetSub: 'Clique em qualquer suplente para testar combinações no seu gabinete e ver o alinhamento em tempo real.',
    secTensionsTitle: '7. Outliers, Tensões Estruturais & Divergências',
    secTimelineTitle: '8. Linha do Tempo: Afinidade em 6 Eras Históricas',
    secCompassTitle: '9. Bússola 2D + GAL-TAN, Valores & Bibliografia Primária',
    sourcesLabel: 'Fontes Verificáveis na Hora:',
    compareWithMeBtn: 'Comparar 12D',
    catalogSearchPlaceholder: 'Buscar por nome, ideologia, país, partido, autora ou pensador...',
    catalogTabWomen: 'Mulheres na Política & Teoria (35)',
    catalogTabPersonalities: 'Personalidades (784)',
    catalogTabIdeologies: 'Ideologias (276)',
    catalogTabCountries: 'Países & Regimes (320)',
    catalogTabParties: 'Partidos & Movimentos (207)'
  },
  en: {
    brandTitle: 'Open 12 Axes',
    brandTagline: 'Open Political Spectrum Observatory · AGPLv3',
    licenseBadge: 'GNU AGPLv3 · Open Source',
    navHome: 'Home',
    navQuiz: 'Take Test',
    navResults: 'Report',
    navCatalogs: 'Database (1,587)',
    navCompare: '12D Comparator',
    navMethodology: 'Methodology',
    heroKicker: 'OPEN POLITICAL SCIENCE · 100% FREE · WEBASSEMBLY',
    heroTitlePre: 'Map your true position across ',
    heroTitleEm: '12 orthogonal',
    heroTitlePost: ' political dimensions.',
    heroSubtitle:
      'No hidden server black-box and zero paywalls. Powered locally via WebAssembly, matching your vector against 1,587 audited profiles — including women heads of state, economists, and theorists across the full spectrum — with instant clickable academic sources (V-Dem, MARPOR, CHES).',
    formats: [
      { id: 'short', count: '36 statements', name: 'Quick Read', meta: '~4 min · 3 per axis', featured: false },
      { id: 'extended', count: '60 statements', name: 'Standard Calibrated', meta: '~8 min · 5 per axis', featured: true },
      { id: 'extreme', count: '240 statements', name: 'Full Audit', meta: '~25 min · 20 per axis', featured: false }
    ],
    demoProfileBtn: 'Explore Sample Report',
    exploreCatalogsBtn: 'Browse 1,587 Verified Profiles',
    heroProof: [
      '12 orthogonal axes',
      '1,587 source-backed profiles',
      'Cabinet, timeline & outliers free',
      'Zero tracking'
    ],
    heroDeckLabel: 'Live sample dossiers · click to cycle',
    heroDeckOpenBtn: 'Open full dossier',
    openPledgeTitle: 'Why Open 12 Axes is Built Differently',
    openPledgeSub: 'Methodological transparency, authentic copyleft open source, and complete representation.',
    openPledgeCards: [
      {
        tag: '01 · GNU AGPLv3',
        title: 'Auditable Engine & Vectors',
        desc: 'Both the Rust/WebAssembly mathematical core and all 1,587 catalog vectors are openly licensed under GNU AGPLv3. Zero proprietary lock-in.',
        span: 'o12-bento-span-7'
      },
      {
        tag: '02 · EMPIRICAL SOURCES',
        title: 'Instant Primary Verification',
        desc: 'Direct links to V-Dem Institute, Manifesto Project (MARPOR), Chapel Hill Expert Survey (CHES), Voteview, and primary works.',
        span: 'o12-bento-span-5'
      },
      {
        tag: '03 · FULL REPRESENTATION',
        title: 'Women Across the Spectrum',
        desc: 'Includes women leaders, economists, and philosophers omitted elsewhere — from Rosa Luxemburg, Hannah Arendt, Elinor Ostrom, and Dilma Rousseff to Margaret Thatcher, Ayn Rand, and Angela Merkel.',
        span: 'o12-bento-span-5'
      },
      {
        tag: '04 · ZERO PAYWALLS',
        title: 'Every Advanced Metric Unlocked',
        desc: 'Ideal Government Cabinet (with live alternate swapping), Historical Timeline, Structural Tensions, Outliers, High-DPI PNG export, and 12D Comparator are free forever.',
        span: 'o12-bento-span-7'
      }
    ],
    quizHeaderProgress: '12D Measurement Instrument',
    quizQuestionOf: (cur, tot) => `${cur} / ${tot}`,
    quizExplainToggle: 'Methodological Criteria & Real-World Cases',
    quizGlossaryHint: 'Click underlined terms to view inline definitions.',
    quizIfAgree: 'If you agree:',
    quizIfDisagree: 'If you disagree:',
    quizRealExample: 'Real-world case:',
    quizMethodNote: 'Calibration note:',
    quizAutoAdvance: 'Auto-advance',
    quizPrev: 'Previous',
    quizNext: 'Next',
    quizFinishNow: 'Finish & Build Full Report',
    quizKeyboardHint: 'Shortcuts: keys 1–5 to answer · arrows ← → to navigate',
    scaleLabels: [
      { val: 2, key: '1', label: 'Strongly Agree', sub: '+1.00 toward pole' },
      { val: 1, key: '2', label: 'Somewhat Agree', sub: '+0.75 toward pole' },
      { val: 0, key: '3', label: 'Neutral / Balanced', sub: '0.50 (Center)' },
      { val: -1, key: '4', label: 'Somewhat Disagree', sub: '+0.25 toward pole' },
      { val: -2, key: '5', label: 'Strongly Disagree', sub: '0.00 (Opposite)' }
    ],
    resultsKicker: 'FULL ANALYTICAL REPORT · GNU AGPLv3 · ZERO PAYWALLS',
    resultsMainIdeology: 'Closest Ideological Match',
    resultsPercentile: (p) => `Closer than ${p}% of the ideological catalog`,
    resultsShareBtn: 'Copy Link',
    resultsCopiedBtn: 'Link Copied',
    resultsDownloadCardBtn: 'Download PNG Card',
    resultsExportJsonBtn: 'Export JSON',
    resultsEditSlidersBtn: 'Live 12D Simulator',
    resultsReligionFilter: 'Religious tradition:',
    resultsGenderFilter: 'Personalities:',
    genderOptions: [
      { id: 'all', label: 'All figures (784)' },
      { id: 'female', label: 'Women in politics & theory (35)' }
    ],
    religionOptions: [
      { id: 'all', label: 'All (no confessional filter)' },
      { id: 'catholic', label: 'Catholic Christianity' },
      { id: 'protestant', label: 'Protestant Christianity' },
      { id: 'orthodox', label: 'Orthodox Christianity' },
      { id: 'judaism', label: 'Judaism' },
      { id: 'islam', label: 'Islam' },
      { id: 'buddhism', label: 'Buddhism' },
      { id: 'hinduism', label: 'Hinduism' }
    ],
    secAxesTitle: '1. The 12 Orthogonal Axes & Statement Evidence',
    secAxesSub: 'Bipolar scales anchored at 50%, paired with analytical readings and the exact statements driving your score.',
    secIdeologiesTitle: '2. Ideological Affinity (Top 6 & Furthest Opposite)',
    secCountriesTitle: '3. Contemporary Countries & Historical Regimes',
    secPartiesTitle: '4. Political Parties, Movements & Organizations',
    secPersonalitiesTitle: '5. Political Leaders, Philosophers, Economists & Activists',
    secCabinetTitle: '6. Your Ideal Government Cabinet (100% Free)',
    secCabinetSub: 'Click any alternate candidate on a seat to swap them live into your cabinet.',
    secTensionsTitle: '7. Statistical Outliers, Structural Tensions & Disagreements',
    secTimelineTitle: '8. Historical Timeline: Affinity Across Six Eras',
    secCompassTitle: '9. 2D Political Compass + GAL-TAN, Values & Primary Sources',
    sourcesLabel: 'Instant Verifiable Sources:',
    compareWithMeBtn: 'Compare 12D',
    catalogSearchPlaceholder: 'Search by name, ideology, country, party, author, or thinker...',
    catalogTabWomen: 'Women in Politics & Theory (35)',
    catalogTabPersonalities: 'Personalities (784)',
    catalogTabIdeologies: 'Ideologies (276)',
    catalogTabCountries: 'Countries & Regimes (320)',
    catalogTabParties: 'Parties & Movements (207)'
  }
};
