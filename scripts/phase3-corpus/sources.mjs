/**
 * Polus (12 Axes) — Verified Empirical Sources & Context Builders for Phase 3 Corpus
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

export const SRC = {
  FGV_CPDOC: (title) => ({
    title: `FGV CPDOC / DHBB — ${title}`,
    institution: 'FGV CPDOC',
    year: '2024',
    url: 'https://cpdoc.fgv.br/acervo/dhbb'
  }),
  FGV_IBRE: (title) => ({
    title: `FGV IBRE — ${title}`,
    institution: 'FGV IBRE',
    year: '2024',
    url: 'https://portalibre.fgv.br/'
  }),
  RAI: (title) => ({
    title: `Regional Authority Index (RAI) — ${title}`,
    institution: 'Hooghe, Marks et al. (RAI)',
    year: '2024',
    url: 'https://garymarks.web.unc.edu/data/regional-authority/'
  }),
  VDEM: (title) => ({
    title: `V-Dem Dataset v14 — ${title}`,
    institution: 'V-Dem Institute',
    year: '2024',
    url: 'https://v-dem.net/data/the-v-dem-dataset/'
  }),
  LAPOP: (title) => ({
    title: `LAPOP AmericasBarometer — ${title}`,
    institution: 'Vanderbilt University (LAPOP)',
    year: '2023',
    url: 'https://www.vanderbilt.edu/lapop/'
  }),
  WJP: (title) => ({
    title: `WJP Rule of Law Index — ${title}`,
    institution: 'World Justice Project',
    year: '2024',
    url: 'https://worldjusticeproject.org/rule-of-law-index/'
  }),
  MIPEX: (title) => ({
    title: `MIPEX Integration Policy Index — ${title}`,
    institution: 'CIDOB / MPG (MIPEX)',
    year: '2024',
    url: 'https://www.mipex.eu/'
  }),
  WVS: (title) => ({
    title: `World Values Survey Wave 7 — ${title}`,
    institution: 'World Values Survey Association',
    year: '2023',
    url: 'https://www.worldvaluessurvey.org/wvs.jsp'
  }),
  SIPRI: (title) => ({
    title: `SIPRI Military Expenditure & Arms Database — ${title}`,
    institution: 'Stockholm International Peace Research Institute (SIPRI)',
    year: '2024',
    url: 'https://milex.sipri.org/sipri'
  }),
  ISSP_OECD: (title) => ({
    title: `OECD & ISSP Role of Government — ${title}`,
    institution: 'OECD / ISSP',
    year: '2024',
    url: 'https://www.oecd.org/'
  }),
  IMF: (title) => ({
    title: `IMF Fiscal Monitor & Central Bank Data — ${title}`,
    institution: 'International Monetary Fund (IMF)',
    year: '2024',
    url: 'https://www.imf.org/en/Data'
  }),
  KOF_WTO: (title) => ({
    title: `KOF Globalisation Index & WTO Tariffs — ${title}`,
    institution: 'ETH Zürich / WTO',
    year: '2024',
    url: 'https://kof.ethz.ch/en/forecasts-and-indicators/indicators/kof-globalisation-index.html'
  }),
  PEW_RAS: (title) => ({
    title: `Pew GRI & Religion and State Project — ${title}`,
    institution: 'Pew Research Center / Bar-Ilan RAS',
    year: '2024',
    url: 'https://www.pewresearch.org/religion/'
  }),
  EPI: (title) => ({
    title: `Yale Environmental Performance Index (EPI) — ${title}`,
    institution: 'Yale CELP / Columbia CIESIN',
    year: '2024',
    url: 'https://epi.yale.edu/'
  }),
  WIPO: (title) => ({
    title: `WIPO Global Innovation Index (GII) — ${title}`,
    institution: 'World Intellectual Property Organization (WIPO)',
    year: '2024',
    url: 'https://www.wipo.int/global_innovation_index/'
  }),
  UNESCO_AI: (title) => ({
    title: `UNESCO Ethics of AI & Bioethics — ${title}`,
    institution: 'UNESCO / Council of Europe',
    year: '2024',
    url: 'https://www.unesco.org/en/artificial-intelligence/recommendation-ethics'
  })
};

export const AXIS_SOURCES = {
  estrutura: {
    pt: [
      SRC.RAI('Autonomia Subnacional e Pacto Federativo'),
      SRC.FGV_CPDOC('Federalismo e Centralização do Estado (DHBB)')
    ],
    en: [
      SRC.RAI('Subnational Authority & Federalism Indicators'),
      SRC.FGV_CPDOC('Federalism & Constitutional Power Sharing (DHBB)')
    ]
  },
  representacao: {
    pt: [
      SRC.VDEM('Índices de Democracia Eleitoral e Liberal'),
      SRC.LAPOP('Cultura Política e Apoio à Democracia')
    ],
    en: [
      SRC.VDEM('Electoral & Liberal Democracy Indices'),
      SRC.LAPOP('Democratic Support & Institutional Trust Survey')
    ]
  },
  poder: {
    pt: [
      SRC.WJP('Justiça Criminal, Direitos Fundamentais e Ordem Pública'),
      SRC.FGV_CPDOC('Segurança Pública e Garantias Individuais')
    ],
    en: [
      SRC.WJP('Criminal Justice, Fundamental Rights & Public Order'),
      SRC.FGV_CPDOC('Public Security & Civil Liberties')
    ]
  },
  imigracao: {
    pt: [
      SRC.MIPEX('Políticas de Integração, Idioma e Residência'),
      SRC.WVS('Atitudes Culturais sobre Imigração e Cidadania')
    ],
    en: [
      SRC.MIPEX('Integration, Language & Residency Policy Scores'),
      SRC.WVS('Cross-National Attitudes on Migration & Identity')
    ]
  },
  geopolitica: {
    pt: [
      SRC.SIPRI('Gastos Militares, Dissuasão e Conflitos Interestatais'),
      SRC.FGV_CPDOC('Política de Defesa e Forças Armadas')
    ],
    en: [
      SRC.SIPRI('Defense Spending, Deterrence & Interstate Force'),
      SRC.VDEM('Security Apparatus & Diplomacy Data')
    ]
  },
  soberania: {
    pt: [
      SRC.VDEM('Tratados Internacionais, Governança Global e Soberania'),
      SRC.FGV_CPDOC('Política Externa, Autonomia e Multilateralismo')
    ],
    en: [
      SRC.VDEM('International Treaties, Supranational Governance & Sovereignty'),
      SRC.SIPRI('Multilateral Security Pacts & National Autonomy')
    ]
  },
  economia: {
    pt: [
      SRC.FGV_IBRE('Papel do Estado, Estatais e Tributação'),
      SRC.ISSP_OECD('Redistribuição Fiscal e Serviços Públicos Comparados')
    ],
    en: [
      SRC.ISSP_OECD('Fiscal Redistribution & Public Ownership Surveys'),
      SRC.FGV_IBRE('Fiscal Policy & State-Owned Enterprise Benchmarks')
    ]
  },
  controle: {
    pt: [
      SRC.FGV_IBRE('Política Monetária, Regulação e Ambiente de Negócios'),
      SRC.IMF('Autonomia do Banco Central e Finanças Públicas')
    ],
    en: [
      SRC.IMF('Central Bank Independence & Fiscal Policy Data'),
      SRC.ISSP_OECD('Product Market Regulation & Economic Intervention')
    ]
  },
  comercio: {
    pt: [
      SRC.KOF_WTO('Tarifas Aduaneiras e Integração Comercial'),
      SRC.FGV_IBRE('Abertura Comercial e Política Industrial')
    ],
    en: [
      SRC.KOF_WTO('Customs Tariffs & Global Trade Integration'),
      SRC.FGV_IBRE('Trade Policy & Industrial Competitiveness')
    ]
  },
  religiao: {
    pt: [
      SRC.PEW_RAS('Separação Igreja-Estado e Liberdade Religiosa'),
      SRC.FGV_CPDOC('Laicidade Constitucional e Espaço Público')
    ],
    en: [
      SRC.PEW_RAS('Government Involvement in Religion & Secularism'),
      SRC.WVS('Religion in Public Law and Education')
    ]
  },
  moral: {
    pt: [
      SRC.WVS('Valores Pós-Materialistas e Normas Familiares (WVS Wave 7)'),
      SRC.LAPOP('Opinião Pública em Direitos Civis e Costumes')
    ],
    en: [
      SRC.WVS('Emancipative vs. Traditional Moral Values (WVS Wave 7)'),
      SRC.LAPOP('Public Attitudes on Civil Rights & Social Norms')
    ]
  },
  ecologia: {
    pt: [
      SRC.EPI('Desempenho Ambiental, Clima e Conservação Ecológica'),
      SRC.FGV_IBRE('Transição Energética, Biomas e Limites Ambientais')
    ],
    en: [
      SRC.EPI('Environmental Performance Index, Climate & Conservation'),
      SRC.WVS('Post-Materialist Ecological Protection Values')
    ]
  },
  tecnociencia: {
    pt: [
      SRC.WIPO('Intensidade Tecnológica, P&D e Capacidade de Inovação'),
      SRC.UNESCO_AI('Governança Ética em IA, Biotecnologia e Precaução')
    ],
    en: [
      SRC.WIPO('Global Innovation Index, R&D & Frontier Tech'),
      SRC.UNESCO_AI('Precautionary Governance in AI & Bioethics')
    ]
  }
};

/** Build a compact bilingual QuestionSpec into pool + help entries. */
export function buildItems(specs) {
  return specs.map((s) => ({
    id: s.id,
    axisId: s.axisId,
    agreePole: s.agreePole,
    weight: 1,
    textPt: s.pt.q,
    textEn: s.en.q,
    helpPt: {
      plain: s.pt.plain,
      analogy: s.pt.analogy,
      countryContexts: s.ctxPt,
      agree: s.pt.agree,
      disagree: s.pt.disagree,
      agreeExample: s.pt.agreeEx,
      disagreeExample: s.pt.disagreeEx,
      note: s.pt.note,
      sources: AXIS_SOURCES[s.axisId].pt
    },
    helpEn: {
      plain: s.en.plain,
      analogy: s.en.analogy,
      countryContexts: s.ctxEn,
      agree: s.en.agree,
      disagree: s.en.disagree,
      agreeExample: s.en.agreeEx,
      disagreeExample: s.en.disagreeEx,
      note: s.en.note,
      sources: AXIS_SOURCES[s.axisId].en
    }
  }));
}
