import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { LANG, t, type Lang } from '../../i18n';
import { pickLocale, resolveLang7 } from '../../i18n/pickLocale';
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
  desc: Record<Lang, string>;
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
    desc: {
      pt: 'Autonomia fiscal e legislativa de estados, províncias e municípios versus centralização unitária.',
      en: 'Subnational fiscal and legislative autonomy for states and regions versus unitary central authority.',
      es: 'Autonomía fiscal y legislativa de estados, regiones y municipios frente a la centralización unitaria.',
      de: 'Fiskalische und legislative Autonomie von Ländern, Regionen und Gemeinden gegenüber zentralstaatlicher Führung.',
      it: 'Autonomia fiscale e legislativa di stati, regioni ed enti locali rispetto alla centralizzazione unitaria.',
      ru: 'Бюджетная и законодательная автономия регионов и муниципалитетов против унитарной централизации.',
      fr: 'Autonomie fiscale et législative des régions et collectivités face à la centralisation unitaire.'
    },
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
    desc: {
      pt: 'Eleições competitivas, alternância e freios institucionais versus concentração autocrática de comando.',
      en: 'Competitive elections, pluralism, and checks and balances versus concentrated autocratic rule.',
      es: 'Elecciones competitivas, pluralismo y contrapesos frente a concentración autocrática del poder.',
      de: 'Kompetitive Wahlen, Pluralismus und Gewaltenteilung gegenüber konzentrierter autokratischer Herrschaft.',
      it: 'Elezioni competitive, pluralismo e pesi e contrappesi rispetto al potere autocratico concentrato.',
      ru: 'Конкурентные выборы, плюрализм и сдержки против автократической концентрации власти.',
      fr: 'Élections compétitives, pluralisme et contre-pouvoirs face à la concentration autocratique.'
    },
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
    desc: {
      pt: 'Capacidade coercitiva, vigilância e ordem pública versus garantias civis, privacidade e autonomia individual.',
      en: 'Coercive policing, surveillance, and public order versus civil liberties, privacy, and individual autonomy.',
      es: 'Capacidad coercitiva, vigilancia y orden público frente a libertades civiles, privacidad y autonomía individual.',
      de: 'Sicherheitsbefugnisse, Überwachung und öffentliche Ordnung gegenüber Freiheitsrechten und Privatsphäre.',
      it: 'Forza coercitiva, sorveglianza e ordine pubblico rispetto a libertà civili, privacy e autonomia individuale.',
      ru: 'Силовой контроль, наблюдение и порядок против гражданских свобод, приватности и личной автономии.',
      fr: 'Maintien de l’ordre, surveillance et coercition face aux libertés publiques et à la vie privée.'
    },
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
    desc: {
      pt: 'Dissuasão armada, gasto em defesa e projeção estratégica versus pacifismo, desarmamento e diplomacia.',
      en: 'Armed deterrence, defense spending, and hard-power projection versus pacifism, disarmament, and diplomacy.',
      es: 'Disuasión armada, gasto militar y proyección estratégica frente a pacifismo, desarme y diplomacia.',
      de: 'Militärische Abschreckung, Verteidigungsausgaben und Machtprojektion versus Pazifismus und Abrüstung.',
      it: 'Dissuasione armata, spesa militare e proiezione strategica rispetto a pacifismo, disarmo e diplomazia.',
      ru: 'Вооружённое сдерживание и оборонные расходы против пацифизма, разоружения и дипломатии.',
      fr: 'Dissuasion armée et budget de défense face au pacifisme, au désarmement et à la diplomatie.'
    },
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
    desc: {
      pt: 'Decisão nacional autônoma e primazia constitucional versus tratados vinculantes e governança multilateral.',
      en: 'Autonomous national decision-making versus binding supranational treaties and multilateral governance.',
      es: 'Decisión nacional autónoma frente a tratados supranacionales vinculantes y gobernanza multilateral.',
      de: 'Eigenständige nationale Entscheidungsgewalt versus verbindliche supranationale Verträge.',
      it: 'Decisione nazionale autonoma rispetto a trattati sovranazionali vincolanti e governance multilaterale.',
      ru: 'Автономия национальных решений против обязывающих наднациональных договоров и институтов.',
      fr: 'Décision nationale autonome face aux traités supranationaux contraignants et au multilatéralisme.'
    },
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
    desc: {
      pt: 'Propriedade estatal, previdência pública e serviços universais versus propriedade privada e provisão empresarial.',
      en: 'Public ownership, state assets, and universal services versus private property and enterprise provision.',
      es: 'Propiedad estatal, pensiones públicas y servicios universales frente a propiedad privada e iniciativa empresarial.',
      de: 'Öffentliches Eigentum, staatliche Daseinsvorsorge versus Privateigentum und privatwirtschaftliche Bereitstellung.',
      it: 'Proprietà pubblica, previdenza statale e servizi universali rispetto a proprietà privata e mercato.',
      ru: 'Государственная собственность и соцобеспечение против частной собственности и частного бизнеса.',
      fr: 'Propriété publique et services universels face à la propriété privée et à l’offre marchande.'
    },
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
    desc: {
      pt: 'Planejamento estatal, regulação de preços e crédito dirigido versus alocação livre por preços e concorrência.',
      en: 'State planning, price regulation, and directed credit versus free-market price discovery and competition.',
      es: 'Planificación estatal, control de precios y crédito dirigido frente a libre formación de precios y competencia.',
      de: 'Staatliche Planung und Preisregulierung versus freie Preisbildung und Wettbewerb.',
      it: 'Pianificazione pubblica, controllo dei prezzi e credito indirizzato rispetto alla libera concorrenza.',
      ru: 'Госпланирование и регулирование цен против свободного ценообразования и конкуренции.',
      fr: 'Planification publique et régulation des prix face aux prix libres et à la concurrence.'
    },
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
    desc: {
      pt: 'Tarifas aduaneiras, política industrial e reserva de mercado versus abertura comercial e cadeias globais.',
      en: 'Tariff protection, domestic industrial policy, and reshoring versus open trade and global value chains.',
      es: 'Aranceles, política industrial interna y protección frente a libre comercio y cadenas globales.',
      de: 'Zollschutz und heimische Industriepolitik versus offener Freihandel und globale Wertschöpfung.',
      it: 'Dazi doganali e politica industriale nazionale rispetto al libero scambio e alle filiere globali.',
      ru: 'Таможенные тарифы и протекционизм против открытой торговли и глобальных цепочек.',
      fr: 'Droits de douane et politique industrielle face au libre-échange et aux chaînes mondiales.'
    },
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
    desc: {
      pt: 'Integração cultural e controle fronteiriço seletivo versus pluralismo multicultural e mobilidade aberta.',
      en: 'Cultural assimilation and selective border policy versus multicultural pluralism and open mobility.',
      es: 'Asimilación cultural y control fronterizo selectivo frente a pluralismo multicultural y libre movilidad.',
      de: 'Kulturelle Anpassung und selektive Grenzpolitik versus Multikulturalismus und offene Mobilität.',
      it: 'Integrazione culturale e frontiere selettive rispetto al pluralismo multiculturale e alla libera mobilità.',
      ru: 'Культурная ассимиляция и строгий погранконтроль против мультикультурализма и мобильности.',
      fr: 'Assimilation culturelle et frontières sélectives face au multiculturalisme et à la libre circulation.'
    },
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
    desc: {
      pt: 'Separação estrita entre fé e Estado na legislação pública versus autoridade moral e institucional da religião.',
      en: 'Strict separation of church and state in public law versus institutional and moral authority of religion.',
      es: 'Separación estricta entre fe y Estado frente a autoridad moral e institucional de la religión.',
      de: 'Strikte Trennung von Staat und Kirche versus institutionelle moralische Autorität der Religion.',
      it: 'Separazione netta tra Stato e confessioni religiose rispetto all’autorità morale pubblica della religione.',
      ru: 'Строгое отделение религии от государства против институциональной роли религии в праве.',
      fr: 'Séparation stricte des Églises et de l’État face à l’autorité morale et légale de la religion.'
    },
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
    desc: {
      pt: 'Autonomia comportamental, equidade identitária e reforma de costumes versus tradição familiar e continuidade moral.',
      en: 'Social autonomy, civil rights expansion, and norm reform versus family tradition and moral continuity.',
      es: 'Autonomía social, reforma de normas y derechos civiles frente a tradición familiar y continuidad moral.',
      de: 'Gesellschaftliche Selbstbestimmung und Normwandel versus familiäre Tradition und Wertkonstanz.',
      it: 'Autonomia sociale, diritti civili e riforma dei costumi rispetto a tradizione familiare e continuità morale.',
      ru: 'Социальная эмансипация и реформа норм против семейной традиции и моральной преемственности.',
      fr: 'Autonomie individuelle et réforme des mœurs face aux traditions familiales et à la continuité morale.'
    },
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
    desc: {
      pt: 'Limites biofísicos, conservação de biomas e descarbonização versus expansão extrativa e produtivismo material.',
      en: 'Biophysical limits, ecosystem conservation, and decarbonization versus extractive and industrial expansion.',
      es: 'Límites biofísicos, conservación ecológica y descarbonización frente a expansión extractiva e industrial.',
      de: 'Biophysikalische Grenzen, Naturschutz und Dekarbonisierung versus industrielle Rohstoffexpansion.',
      it: 'Limiti biofisici, tutela ambientale e decarbonizzazione rispetto all’espansione estrattiva e industriale.',
      ru: 'Биофизические пределы, охрана природы и декарбонизация против индустриальной экспансии.',
      fr: 'Limites biophysiques, conservation et décarbonation face à l’expansion industrielle et extractive.'
    },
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
    desc: {
      pt: 'Aceleração em IA, energia avançada e biotecnologia versus princípio da precaução e moratórias regulatórias.',
      en: 'Rapid deployment of AI, advanced energy, and biotech versus precautionary regulation and ethical restraint.',
      es: 'Aceleración en IA, energía avanzada y biotecnología frente al principio de precaución y regulación ética.',
      de: 'Rascher Fortschritt bei KI, Energie und Biotechnik versus Vorsorgeprinzip und Moratorien.',
      it: 'Accelerazione in IA, energia avanzata e biotecnologie rispetto al principio di precauzione e moratorie.',
      ru: 'Ускорение ИИ, энергетики и биотехнологий против принципа предосторожности и мораториев.',
      fr: 'Accélération de l’IA, de l’énergie avancée et des biotechs face au principe de précaution.'
    },
    sources: 'WIPO · OECD / EVS'
  }
];

const PILLARS: Array<{
  key: Exclude<PillarKey, 'all'>;
  count: number;
  title: Record<Lang, string>;
  sub: Record<Lang, string>;
  axisIds: string[];
}> = [
  {
    key: 'institutions',
    count: 5,
    title: {
      pt: 'Instituições & Geopolítica',
      en: 'Institutions & Geopolitics',
      es: 'Instituciones y Geopolítica',
      de: 'Institutionen & Geopolitik',
      it: 'Istituzioni e Geopolitica',
      ru: 'Институты и геополитика',
      fr: 'Institutions & Géopolitique'
    },
    sub: {
      pt: 'Arquitetura do Estado, regime político, liberdades civis, defesa e inserção soberana.',
      en: 'State architecture, regime legitimacy, civil liberties, defense posture, and sovereignty.',
      es: 'Arquitectura estatal, legitimidad del régimen, libertades civiles, defensa y soberanía.',
      de: 'Staatsaufbau, Regimetyp, Bürgerrechte, Verteidigungspolitik und Souveränität.',
      it: 'Architettura dello Stato, forma di regime, libertà civili, difesa e sovranità.',
      ru: 'Устройство государства, режим, гражданские свободы, оборона и суверенитет.',
      fr: 'Architecture de l’État, régime politique, libertés publiques, défense et souveraineté.'
    },
    axisIds: ['estrutura', 'representacao', 'poder', 'geopolitica', 'soberania']
  },
  {
    key: 'economy',
    count: 3,
    title: {
      pt: 'Economia & Mercado',
      en: 'Economy & Markets',
      es: 'Economía y Mercado',
      de: 'Wirtschaft & Märkte',
      it: 'Economia e Mercati',
      ru: 'Экономика и рынок',
      fr: 'Économie & Marchés'
    },
    sub: {
      pt: 'Propriedade produtiva, coordenação estatal vs. preços livres e política comercial externa.',
      en: 'Productive ownership, state coordination vs. free pricing, and external trade regime.',
      es: 'Propiedad productiva, coordinación estatal vs. precios libres y régimen comercial.',
      de: 'Eigentumsordnung, staatliche Lenkung vs. freie Preise und Außenhandel.',
      it: 'Proprietà produttiva, intervento pubblico vs. mercato libero e politica commerciale.',
      ru: 'Форма собственности, роль государства против свободного ценообразования и внешняя торговля.',
      fr: 'Propriété productive, coordination publique vs. libre marché et politique commerciale.'
    },
    axisIds: ['economia', 'controle', 'comercio']
  },
  {
    key: 'society',
    count: 5,
    title: {
      pt: 'Sociedade, Ecologia & Tecnociência',
      en: 'Society, Ecology & Technoscience',
      es: 'Sociedad, Ecología y Tecnociencia',
      de: 'Gesellschaft, Ökologie & Technik',
      it: 'Società, Ecologia e Tecnoscienza',
      ru: 'Общество, экология и технонаука',
      fr: 'Société, Écologie & Technoscience'
    },
    sub: {
      pt: 'Coesão cultural, laicidade, costumes, fronteira ecológica e governança científico-tecnológica.',
      en: 'Cultural cohesion, secularism, social norms, ecological limits, and scientific governance.',
      es: 'Cohesión cultural, laicismo, valores morales, límites ecológicos y gobernanza tecnológica.',
      de: 'Kulturelle Kohäsion, Säkularismus, Normen, Ökologie und Technologieregulierung.',
      it: 'Coesione culturale, laicità, costumi, limiti ecologici e governance tecnologica.',
      ru: 'Культурная интеграция, светскость, мораль, экология и регулирование технологий.',
      fr: 'Cohésion culturelle, laïcité, mœurs, limites écologiques et gouvernance technologique.'
    },
    axisIds: ['imigracao', 'religiao', 'moral', 'ecologia', 'tecnociencia']
  }
];

const DATA_SOURCES: Array<{ code: string; detail: Record<Lang, string> }> = [
  {
    code: 'V-Dem v14',
    detail: {
      pt: 'Regimes, liberdades civis e autonomia territorial',
      en: 'Regimes, civil liberties & territorial autonomy',
      es: 'Regímenes, libertades civiles y autonomía territorial',
      de: 'Regime, Freiheitsrechte & territoriale Autonomie',
      it: 'Regimi, libertà civili e autonomia territoriale',
      ru: 'Режимы, гражданские права и региональная автономия',
      fr: 'Régimes, libertés publiques & autonomie territoriale'
    }
  },
  {
    code: 'WVS 7 + EVS',
    detail: {
      pt: 'Valores sociais, confiança institucional e religião',
      en: 'Social values, institutional trust & religion',
      es: 'Valores sociales, confianza institucional y religión',
      de: 'Soziale Werte, Institutionenvertrauen & Religion',
      it: 'Valori sociali, fiducia istituzionale e religione',
      ru: 'Социальные ценности, доверие институтам и религия',
      fr: 'Valeurs sociales, confiance institutionnelle & religion'
    }
  },
  {
    code: 'MARPOR',
    detail: {
      pt: 'Programas partidários comparados e eixo econômico',
      en: 'Comparative party manifestos & economic policy',
      es: 'Programas electorales comparados y política económica',
      de: 'Vergleichende Parteiprogramme & Wirtschaftspolitik',
      it: 'Programmi di partito comparati e politica economica',
      ru: 'Сравнительный анализ партийных программ и экономики',
      fr: 'Programmes partisans comparés & politique économique'
    }
  },
  {
    code: 'SIPRI',
    detail: {
      pt: 'Gasto militar e postura estratégica comparada',
      en: 'Military expenditure & strategic deterrence',
      es: 'Gasto militar y disuasión estratégica',
      de: 'Militärausgaben & strategische Abschreckung',
      it: 'Spese militari e postura strategica comparata',
      ru: 'Военные расходы и стратегическое сдерживание',
      fr: 'Dépenses militaires & posture stratégique'
    }
  },
  {
    code: 'Yale EPI',
    detail: {
      pt: 'Desempenho ambiental e transição climática',
      en: 'Environmental performance & climate transition',
      es: 'Desempeño ambiental y transición climática',
      de: 'Umweltleistung & Klimawandel-Politik',
      it: 'Prestazioni ambientali e transizione climatica',
      ru: 'Экологическая эффективность и климат',
      fr: 'Performance environnementale & transition climatique'
    }
  },
  {
    code: 'WIPO',
    detail: {
      pt: 'Densidade de patentes, P&D e fronteira tecnológica',
      en: 'Patent intensity, R&D & technological frontier',
      es: 'Densidad de patentes, I+D y frontera tecnológica',
      de: 'Patentdichte, F&E & Technologiegrenze',
      it: 'Densità di brevetti, R&S e frontiera tecnologica',
      ru: 'Плотность патентов, НИОКР и технологии',
      fr: 'Intensité des brevets, R&D & frontière technologique'
    }
  },
  {
    code: 'IMF',
    detail: {
      pt: 'Abertura comercial, gasto público e regulação',
      en: 'Trade openness, public spending & regulation',
      es: 'Apertura comercial, gasto público y regulación',
      de: 'Handelsoffenheit, Staatsausgaben & Regulierung',
      it: 'Apertura commerciale, spesa pubblica e regolazione',
      ru: 'Торговая открытость, госрасходы и регулирование',
      fr: 'Ouverture commerciale, dépenses publiques & régulation'
    }
  },
  {
    code: 'FGV CPDOC / IBRE',
    detail: {
      pt: 'Historiografia política e séries macro-institucionais',
      en: 'Political historiography & macro-institutional series',
      es: 'Historiografía política y series macroinstitucionales',
      de: 'Politische Geschichtsschreibung & Makrodaten',
      it: 'Storiografia politica e serie macro-istituzionali',
      ru: 'Политическая историография и макроданные',
      fr: 'Historiographie politique & séries macro-institutionnelles'
    }
  }
];

type HowCopy = {
  crumb: string;
  h1: string;
  lead: string;
  pillsAria: string;
  pillAxes: string;
  pillItems: string;
  startBtn: string;
  exploreBtn: string;
  s1Eye: string;
  s1Title: string;
  s1Intro: string;
  flaws: Array<{ tag: string; title: string; text: string }>;
  s2Eye: string;
  s2Title: string;
  s2Intro: string;
  filterAria: string;
  tabs: Record<PillarKey, string>;
  decouplings: Array<{ tag: string; title: string; text: string }>;
  sourcesLbl: string;
  s3Eye: string;
  s3Title: string;
  stages: Array<{ title: string; text: string }>;
  s4Eye: string;
  s4Title: string;
  metas: Array<{ tag: string; title: string; text: string }>;
  s5Eye: string;
  s5Title: string;
  maths: Array<{ title: string; text: string }>;
  s6Eye: string;
  s6Title: string;
  cols: [string, string, string, string];
  rows: Array<{ criterion: string; polus: string; legacy12: string; simple2d: string }>;
  ctaTag: string;
  ctaTitle: string;
  ctaText: string;
  ctaTake: string;
  ctaHome: string;
  tocLabel: string;
  toc: Array<{ id: string; label: string }>;
};

const HOW_COPY: Record<Lang, HowCopy> = {
  pt: {
    crumb: 'Como funciona',
    h1: 'Psicometria empírica e estatística espacial, não um jogo de rótulos',
    lead: 'O Polus Engine v2.0 substitui somas lineares arbitrárias por Teoria de Resposta ao Item (GRM + GGUM), CAT Bayesiano em 2 fases, dilemas Conjoint de custo real, regularização de Ledoit–Wolf sobre 13 eixos ortogonais e propagação Quasi-Monte Carlo de Halton.',
    pillsAria: 'Especificações do motor',
    pillAxes: '13 eixos ortogonais',
    pillItems: '39 · 52 · 260 questões',
    startBtn: 'Iniciar teste calibrado',
    exploreBtn: 'Explorar os 13 eixos',
    s1Eye: '01 · Diagnóstico metodológico',
    s1Title: 'Por que testes políticos comuns induzem ao erro',
    s1Intro: 'A maioria dos testes online herdou formulários de múltipla escolha sem calibração psicométrica. Quatro falhas estruturais distorcem o resultado final:',
    flaws: [
      {
        tag: 'FALHA 01 · AQUIESCÊNCIA',
        title: 'Viés de aquiescência e estilo extremo (ARS / ERS)',
        text: 'Quem tende a concordar com frases assertivas ou clicar apenas nos extremos acumula pontuações artificiais. O Polus inicia com 26 âncoras simétricas (1 polo esquerdo + 1 polo direito por eixo) e estima ARS/ERS individuais na verossimilhança da TRI.'
      },
      {
        tag: 'FALHA 02 · ARMADILHA DO CENTRO',
        title: 'Confusão entre "Neutro" e "Não tenho opinião"',
        text: 'Em testes comuns, pular ou desconhecer um tema joga a barra para 50%, aproximando o usuário de ideologias centristas. No Polus v2.0, "Não tenho opinião" não puxa o eixo para 50%: é contabilizado como taxa de omissão (skipRate) e reduz apenas a certeza estatística.'
      },
      {
        tag: 'FALHA 03 · COLINEARIDADE',
        title: 'Inflação colinear na distância Manhattan',
        text: 'Quando eixos correlatos (como ecologia e tecnologia, ou força militar e soberania) ficam fundidos ou recebem peso bruto idêntico, uma única convicção conta em dobro. Com 13 eixos desacoplados e shrinkage de Ledoit–Wolf (λ = 0,35), o número de condição cai de κ = 198,5 para κ = 11,6.'
      },
      {
        tag: 'FALHA 04 · RETÓRICA VS. PRÁTICA',
        title: 'Slogan eleitoral no lugar de prática de governo',
        text: 'Programas partidários prometem o que governos não praticam. O catálogo do Polus separa o vetor de retórica declarada do vetor auditado de prática institucional (votos nominais, leis aprovadas, orçamento), exibindo divergências por eixo.'
      }
    ],
    s2Eye: '02 · Cartografia de 13 dimensões',
    s2Title: 'Os 13 eixos ortogonais em 3 pilares',
    s2Intro: 'Cada eixo é calibrado de 0 a 100 em polos opostos sem hierarquia moral prévia. Filtre por pilar para inspecionar os 13 constructos:',
    filterAria: 'Filtrar pilares',
    tabs: {
      all: 'Todos (13)',
      institutions: 'Instituições & Geopolítica (5)',
      economy: 'Economia & Mercado (3)',
      society: 'Sociedade, Ecologia & Tecnociência (5)'
    },
    decouplings: [
      {
        tag: 'DESACOPLAMENTO 01',
        title: 'Por que Ecologia foi separada de Tecnociência',
        text: 'Testes 12-eixos tradicionais fundiam ecologia e tecnologia em um único eixo "Tecnologia ↔ Biologia". Isso tornava impossível distinguir o ecomodernismo pró-nuclear/IA (alta preservação + alta aceleração) do decrescimento preservacionista ou do extrativismo cético. Na v2.0, Ecologia (Preservação ↔ Produtivismo) e Tecnociência (Aceleração ↔ Precaução) são ortogonais.'
      },
      {
        tag: 'DESACOPLAMENTO 02',
        title: 'Por que Geopolítica foi separada de Soberania',
        text: 'Força armada (Geopolítica: Militarista ↔ Pacifista) não coincide com integração supranacional (Soberania: Soberanista ↔ Multilateralista). Um Estado pode manter alta dissuasão militar com isolacionismo soberanista, ou apoiar coalizões multilaterais de defesa. A separação elimina falsos empates em política externa.'
      }
    ],
    sourcesLbl: 'FONTES EMPÍRICAS DE CALIBRAÇÃO',
    s3Eye: '03 · Pipeline psicométrico',
    s3Title: 'Como a pontuação funciona em 4 estágios',
    stages: [
      {
        title: 'CAT Bayesiano em 2 Fases (39 · 52 · 260 questões)',
        text: 'A Fase 1 aplica exatamente 26 âncoras balanceadas (1 afirmação de polo esquerdo + 1 de polo direito por eixo, alternadas) para zerar o viés de aquiescência. Na Fase 2, o seletor calcula a Informação de Fisher graduada e escolhe sequencialmente o item mais informativo para o eixo com maior desvio-padrão posterior (DP).'
      },
      {
        title: 'TRI Politômica: Samejima GRM + GGUM Unfolding',
        text: 'Cada eixo é estimado por Esperança a Posteriori (EAP) numa malha de quadratura bayesiana de 81 pontos (θ ∈ [0, 100], passo 1,25, prior σ = 28). Itens de dominância usam o Modelo de Resposta Graduada de Samejima; itens unfolding (modelo dobrado estilo GGUM em torno de b = 50) distinguem moderação pragmática de extremos.'
      },
      {
        title: 'Dilemas Conjoint de Trade-Off (Benefício vs. Custo)',
        text: 'Concordar com benefícios sem custos custa zero na escala Likert. Os dilemas Conjoint apresentam 3 escolhas reais (A, B ou síntese C) com benefício e custo fiscal/institucional explícitos — refinando o vetor posterior (4, 5 ou 6 dilemas conforme o formato).'
      },
      {
        title: 'Prioridades (×1,75) & Veto Não-Compensatório',
        text: 'Até 3 eixos escolhidos como prioritários recebem multiplicador de saliência ×1,75. Já até 2 eixos marcados como princípios inegociáveis (além de convicções espontâneas extremas |θ − 50| ≥ 34) ativam um gate não-compensatório: se um perfil estiver no polo oposto além da tolerância (gap > 42), sofre penalidade exponencial exp(−κ·excesso²).'
      }
    ],
    s4Eye: '04 · Camada epistêmica & moral',
    s4Title: 'Os 3 meta-índices epistêmicos do seu perfil',
    metas: [
      {
        tag: 'META-ÍNDICE 01 · Π',
        title: 'Índice de Pragmatismo vs. Dogmatismo (Π)',
        text: 'Baseado em Tetlock (1983/2003) e Zmigrod (2020), calcula um escore de 5 a 96 ponderando elasticidade nos trade-offs (35%), gradualismo institucional via itens unfolding (25%), calibração de intensidade (20%) e contenção de vetos absolutos (20%).'
      },
      {
        tag: 'META-ÍNDICE 02 · Q_d',
        title: 'Cristalização vs. Sincretismo por Eixo',
        text: 'Mede a tensão interna (Q_d) entre itens do mesmo eixo e a taxa de omissão (skipRate), classificando cada dimensão em 5 estados: polo consistente, moderação consistente, sincrético, baixa saliência ou alta incerteza.'
      },
      {
        tag: 'META-ÍNDICE 03 · MFQ-2 + RWA/SDO',
        title: '6 Fundações Morais (MFQ-2) & Processo Dual',
        text: 'Projeta suas respostas nos 6 fatores do Moral Foundations Questionnaire 2 (Atari et al., 2023: Cuidado, Igualdade, Proporcionalidade, Lealdade, Autoridade e Pureza) e nos vetores motivacionais RWA e SDO (Duckitt, 2001).'
      }
    ],
    s5Eye: '05 · Núcleo espacial unificado',
    s5Title: 'Matching espacial e integridade estatística',
    maths: [
      {
        title: 'Núcleo Merrill–Grofman (1999)',
        text: 'Combina perda de proximidade quadrática (72%) com termo direcional de região de aceitabilidade e penalidade a extremismo excedente (28%), convertido em afinidade via Compat = 100 · exp(−2,35 · L).'
      },
      {
        title: 'Shrinkage Ledoit–Wolf (λ = 0,35)',
        text: 'Pondera cada eixo pela unicidade derivada da matriz de correlação regularizada sobre todos os 1.587 vetores do catálogo, reduzindo o número de condição de 198,5 para 11,6.'
      },
      {
        title: 'Invariante de Simetria Espelho',
        text: 'Garantia matemática verificada em teste automatizado: Compat(100 − u, 100 − t) === Compat(u, t). Inverter todos os 13 polos preserva identicamente a compatibilidade.'
      },
      {
        title: 'Halton QMC · IC 95% & Empate Técnico',
        text: 'Propaga o erro-padrão bayesiano de cada eixo por 48 amostras determinísticas de Halton (bases primas 2..41 + Φ⁻¹ de Acklam), calculando intervalos IC 95%, probabilidade de vitória e Empate Técnico.'
      }
    ],
    s6Eye: '06 · Síntese comparativa',
    s6Title: 'Polus Engine v2.0 vs. modelos anteriores',
    cols: ['Critério', 'Polus Engine v2.0', 'Testes 12-eixos tradicionais', 'Testes 2D / 8values'],
    rows: [
      { criterion: 'Dimensionalidade & Desacoplamento', polus: '13 eixos ortogonais (Ecologia ≠ Tecnociência; Geopolítica ≠ Soberania)', legacy12: '12 eixos colineares com sobreposição ecológica/tecnológica', simple2d: '2 a 8 eixos planos com alta perda de variância' },
      { criterion: 'Modelo de Resposta (TRI)', polus: 'Samejima GRM + GGUM Unfolding (81 pontos) + correção ARS/ERS', legacy12: 'Soma linear fixa sem parâmetros de discriminação ou dificuldade', simple2d: 'Pontuação aditiva simples' },
      { criterion: 'Seleção de Questões', polus: 'CAT Bayesiano em 2 fases (26 âncoras 1L+1R + informação de Fisher)', legacy12: 'Lista estática fixa ou corte arbitrário', simple2d: 'Bloco fixo sem adaptação' },
      { criterion: 'Armadilha do Centro', polus: '"Não tenho opinião" isolado de "Neutro"; reduz certeza sem puxar para 50%', legacy12: 'Omissões somam no centro neutro (inflação centrista)', simple2d: 'Omissões tratadas como neutralidade' },
      { criterion: 'Trade-Offs & Valores Inegociáveis', polus: 'Dilemas Conjoint (Benefício vs. Custo) + Prioridades ×1,75 + Veto não-compensatório', legacy12: 'Todos os eixos têm peso uniforme e compensação linear', simple2d: 'Sem trade-offs nem mecanismo de veto' },
      { criterion: 'Colinearidade & Simetria', polus: 'Shrinkage Ledoit–Wolf (λ = 0,35; κ 198,5 → 11,6) + Simetria Espelho exata', legacy12: 'Distância Manhattan/Euclidiana inflada por eixos correlatos', simple2d: 'Distância euclidiana bruta' },
      { criterion: 'Incerteza & Empates', polus: '48 amostras Halton QMC → IC 95% por candidato e flag de Empate Técnico', legacy12: 'Número pontual sem margem de erro ou intervalo', simple2d: 'Número pontual sem margem de erro' },
      { criterion: 'Auditoria Prática vs. Discurso', polus: '1.587 perfis auditados (V-Dem, WVS 7, MARPOR, SIPRI, EPI, WIPO, IMF, FGV)', legacy12: 'Perfis editados manualmente sem separação discurso/prática', simple2d: 'Sem catálogo histórico/partidário auditado' }
    ],
    ctaTag: 'PRONTO PARA MEDIR?',
    ctaTitle: 'Descubra sua assinatura em 13 eixos com IC 95%',
    ctaText: 'Escolha entre Rápido Adaptativo (39 + 4), Padrão Científico (52 + 5) ou Auditoria Completa (260 + 6) — 100% gratuito, local e auditável.',
    ctaTake: 'Fazer o teste agora',
    ctaHome: 'Voltar ao início',
    tocLabel: 'Nesta página',
    toc: [
      { id: 'por-que-falham', label: 'Por que testes comuns erram' },
      { id: 'eixos-13', label: 'Mapa dos 13 eixos' },
      { id: 'pontuacao-v2', label: 'CAT, TRI & Trade-Offs' },
      { id: 'meta-indices', label: '3 Meta-Índices epistêmicos' },
      { id: 'integridade-espacial', label: 'Matching & Halton QMC' },
      { id: 'comparativo-v2', label: 'Tabela comparativa' }
    ]
  },
  en: {
    crumb: 'How it works',
    h1: 'Empirical psychometrics and spatial statistics — not an ideological parlor game',
    lead: 'Polus Engine v2.0 replaces arbitrary linear sums with Polytomous IRT (Samejima GRM + GGUM), 2-Phase Bayesian CAT, forced Conjoint trade-offs, Ledoit–Wolf shrinkage across 13 orthogonal axes, and deterministic Halton Quasi-Monte Carlo uncertainty bands.',
    pillsAria: 'Engine specifications',
    pillAxes: '13 orthogonal axes',
    pillItems: '39 · 52 · 260 items',
    startBtn: 'Start calibrated quiz',
    exploreBtn: 'Explore the 13 axes',
    s1Eye: '01 · Methodological diagnosis',
    s1Title: 'Why ordinary political tests mislead',
    s1Intro: 'Most online political quizzes rely on uncalibrated additive Likert forms. Four structural flaws distort their outputs:',
    flaws: [
      {
        tag: 'FLAW 01 · ACQUIESCENCE',
        title: 'Acquiescence & extreme response bias (ARS / ERS)',
        text: 'Respondents who systematically agree or pick extreme buttons accumulate artificial drift. Polus opens with 26 symmetric 1L+1R anchors and estimates individual ARS/ERS style parameters inside the IRT likelihood.'
      },
      {
        tag: 'FLAW 02 · CENTER TRAP',
        title: 'Conflating "Neutral" with "No Opinion"',
        text: 'Conventional quizzes map unfamiliarity onto 50% neutral, artificially inflating centrist matches. Polus v2.0 separates "No Opinion" (NO_OPINION) from moderate Neutral: skips never pull scores toward 50%, adjusting only statistical certainty (skipRate).'
      },
      {
        tag: 'FLAW 03 · COLLINEARITY',
        title: 'Collinear Manhattan distance inflation',
        text: 'When correlated constructs are merged or weighted equally in raw Manhattan space, one conviction gets double-counted. Decoupling into 13 axes with Ledoit–Wolf shrinkage (λ = 0.35) cuts the empirical condition number from κ = 198.5 to κ = 11.6.'
      },
      {
        tag: 'FLAW 04 · RHETORIC VS. RECORD',
        title: 'Campaign slogans mistaken for office practice',
        text: 'Manifestos frequently diverge from roll-call votes and executive decrees. Polus separates declared rhetoric from audited office practice across catalog entities, ranking on real practice while exposing axis-by-axis deltas.'
      }
    ],
    s2Eye: '02 · 13-dimensional cartography',
    s2Title: 'The 13 orthogonal axes across 3 pillars',
    s2Intro: 'Each axis spans 0–100 across two poles without built-in ideological bias. Filter by pillar to inspect all 13 constructs:',
    filterAria: 'Filter pillars',
    tabs: {
      all: 'All (13)',
      institutions: 'Institutions & Geopolitics (5)',
      economy: 'Economy & Markets (3)',
      society: 'Society, Ecology & Technoscience (5)'
    },
    decouplings: [
      {
        tag: 'DECOUPLING 01',
        title: 'Why Ecology was decoupled from Technoscience',
        text: 'Legacy 12-axis tests merged ecology and technology into one "Technology ↔ Biology" axis, making it impossible to separate pro-nuclear/AI ecomodernism (high conservation + high acceleration) from precautionary degrowth or industrial productivism. In v2.0, Ecology and Technoscience are independent axes.'
      },
      {
        tag: 'DECOUPLING 02',
        title: 'Why Geopolitics was decoupled from Sovereignty',
        text: 'Military posture (Geopolitics: Militarist ↔ Pacifist) is distinct from supranational alignment (Sovereignty: Sovereigntist ↔ Multilateralist). A state or thinker can pair strong deterrence with sovereigntist non-alignment, or pacifism with multilateral institutions.'
      }
    ],
    sourcesLbl: 'EMPIRICAL CALIBRATION SOURCES',
    s3Eye: '03 · Psychometric pipeline',
    s3Title: 'How scoring works in 4 stages',
    stages: [
      {
        title: '2-Phase Bayesian CAT (39 · 52 · 260 items)',
        text: 'Phase 1 delivers 26 balanced anchors (1 left-keyed + 1 right-keyed per axis, interleaved) to eliminate acquiescence asymmetry. Phase 2 computes graded Fisher information and sequentially selects items targeting axes with the highest posterior SD.'
      },
      {
        title: 'Polytomous IRT: Samejima GRM + GGUM Unfolding',
        text: 'Each axis is estimated via Bayesian EAP over an 81-point quadrature grid (θ ∈ [0, 100], step 1.25, prior σ = 28). Dominance items follow Samejima’s Graded Response Model, while symmetric GGUM-style unfolding items (peaking near b = 50) separate genuine moderation from ambivalence.'
      },
      {
        title: 'Conjoint Policy Trade-Offs (Benefit vs. Cost)',
        text: 'Likert statements let respondents endorse benefits without paying costs. Conjoint trade-offs force a choice among three concrete policy packages (A, B, or balanced C) with explicit benefits and costs — updating axis posteriors across 4, 5, or 6 dilemmas.'
      },
      {
        title: 'Priorities (×1.75) & Non-Compensatory Vetos',
        text: 'Up to 3 user-selected priority axes receive a ×1.75 salience multiplier. Up to 2 sacred-value veto axes (plus spontaneous extremes |θ − 50| ≥ 34) trigger a non-compensatory gate: candidates on the opposite pole beyond tolerance (gap > 42) receive an exponential penalty exp(−κ·excess²).'
      }
    ],
    s4Eye: '04 · Epistemic & moral layer',
    s4Title: 'The 3 epistemic meta-indices',
    metas: [
      {
        tag: 'META-INDEX 01 · Π',
        title: 'Pragmatism vs. Doctrinaire Rigidity (Π)',
        text: 'Grounded in Tetlock (1983/2003) and Zmigrod (2020), outputs a 5–96 score combining trade-off elasticity (35%), institutional gradualism via unfolding items (25%), intensity calibration (20%), and veto restraint (20%).'
      },
      {
        tag: 'META-INDEX 02 · Q_d',
        title: 'Axis Crystallization vs. Syncretism',
        text: 'Measures within-axis item tension (Q_d) alongside skipRate to classify every dimension into five epistemic states: consistent pole, consistent moderate, syncretic, low salience, or high uncertainty.'
      },
      {
        tag: 'META-INDEX 03 · MFQ-2 + RWA/SDO',
        title: '6-Factor MFQ-2 & Dual-Process RWA/SDO',
        text: 'Projects responses onto the 6 factors of Atari et al. (2023) MFQ-2 (Care, Equality, Proportionality, Loyalty, Authority, Purity) and Duckitt (2001) Dual-Process motivations (RWA threat-security & SDO hierarchy).'
      }
    ],
    s5Eye: '05 · Unified spatial kernel',
    s5Title: 'Spatial matching & statistical integrity',
    maths: [
      {
        title: 'Merrill–Grofman Kernel (1999)',
        text: 'Combines normalized quadratic proximity loss (72%) with a directional acceptability-region term and excess-extremism penalty (28%), mapped to compatibility via Compat = 100 · exp(−2.35 · L).'
      },
      {
        title: 'Ledoit–Wolf Shrinkage (λ = 0.35)',
        text: 'Weights every axis by empirical uniqueness from the regularized correlation matrix across all 1,587 catalog vectors, lowering matrix condition number from 198.5 to 11.6.'
      },
      {
        title: 'Mirror Symmetry Invariant',
        text: 'Mathematically enforced invariant: Compat(100 − u, 100 − t) === Compat(u, t). Flipping all 13 poles leaves compatibility strictly unchanged.'
      },
      {
        title: 'Halton QMC · 95% CI & Technical Tie',
        text: 'Propagates per-axis Bayesian standard errors through 48 deterministic Halton QMC draws (primes 2..41 + Acklam Φ⁻¹) to produce 95% credible intervals, win probabilities, and Technical Tie flags.'
      }
    ],
    s6Eye: '06 · Comparative summary',
    s6Title: 'Polus Engine v2.0 vs. prior models',
    cols: ['Criterion', 'Polus Engine v2.0', 'Legacy 12-axis tests', '2D / 8values Tests'],
    rows: [
      { criterion: 'Dimensionality & Decoupling', polus: '13 orthogonal axes (Ecology ≠ Technoscience; Geopolitics ≠ Sovereignty)', legacy12: '12 collinear axes merging ecological & technological stances', simple2d: '2 to 8 flat axes with severe variance loss' },
      { criterion: 'Response Model (IRT)', polus: 'Samejima GRM + GGUM Unfolding (81-pt grid) + ARS/ERS correction', legacy12: 'Fixed linear sum without discrimination or difficulty calibration', simple2d: 'Simple unweighted additive scoring' },
      { criterion: 'Item Selection', polus: '2-Phase Bayesian CAT (26 symmetric 1L+1R anchors + Fisher info)', legacy12: 'Static fixed list or arbitrary cutoff', simple2d: 'Static unadaptive block' },
      { criterion: 'Center Trap Protection', polus: '"No Opinion" isolated from "Neutral"; scales certainty without pulling to 50%', legacy12: 'Skips collapse into 50% neutral (artificial centrist inflation)', simple2d: 'Non-attitudes treated as neutral' },
      { criterion: 'Trade-Offs & Sacred Values', polus: 'Conjoint dilemmas (Benefit vs. Cost) + ×1.75 Priorities + Non-compensatory Veto', legacy12: 'Uniform weights and full linear compensation across axes', simple2d: 'No trade-offs or veto mechanism' },
      { criterion: 'Collinearity & Symmetry', polus: 'Ledoit–Wolf Shrinkage (λ = 0.35; κ 198.5 → 11.6) + Exact Mirror Symmetry', legacy12: 'Manhattan/Euclidean distance inflated by correlated dimensions', simple2d: 'Raw Euclidean distance' },
      { criterion: 'Uncertainty & Ties', polus: '48 Halton QMC draws → 95% Credible Intervals + Technical Tie detection', legacy12: 'Deterministic point score with zero error bands', simple2d: 'Deterministic point score only' },
      { criterion: 'Practice vs. Rhetoric Audit', polus: '1,587 audited profiles (V-Dem, WVS 7, MARPOR, SIPRI, EPI, WIPO, IMF, FGV)', legacy12: 'Hand-tuned vectors without rhetoric-vs-practice split', simple2d: 'No audited historical/party catalog' }
    ],
    ctaTag: 'READY TO MEASURE?',
    ctaTitle: 'Map your 13-axis signature with calibrated 95% CIs',
    ctaText: 'Choose Quick Adaptive (39 + 4), Scientific Standard (52 + 5), or Complete Audit (260 + 6) — 100% free, local, and auditable.',
    ctaTake: 'Take the test now',
    ctaHome: 'Back to home',
    tocLabel: 'On this page',
    toc: [
      { id: 'por-que-falham', label: 'Why ordinary tests mislead' },
      { id: 'eixos-13', label: '13 orthogonal axes map' },
      { id: 'pontuacao-v2', label: 'CAT, IRT & Trade-Offs' },
      { id: 'meta-indices', label: '3 Epistemic Meta-Indices' },
      { id: 'integridade-espacial', label: 'Spatial Matching & QMC' },
      { id: 'comparativo-v2', label: 'Comparison matrix' }
    ]
  },
  es: {
    crumb: 'Cómo funciona',
    h1: 'Psicometría empírica y estadística espacial, no un juego de etiquetas',
    lead: 'Polus Engine v2.0 sustituye las sumas lineales arbitrarias por Teoría de Respuesta al Ítem (GRM + GGUM), CAT bayesiano en 2 fases, dilemas Conjoint de coste real, regularización Ledoit–Wolf sobre 13 ejes ortogonales y bandas Quasi-Monte Carlo de Halton.',
    pillsAria: 'Especificaciones del motor',
    pillAxes: '13 ejes ortogonales',
    pillItems: '39 · 52 · 260 preguntas',
    startBtn: 'Iniciar test calibrado',
    exploreBtn: 'Explorar los 13 ejes',
    s1Eye: '01 · Diagnóstico metodológico',
    s1Title: 'Por qué los tests políticos comunes inducen a error',
    s1Intro: 'La mayoría de los tests online heredaron formularios aditivos sin calibración psicométrica. Cuatro fallos estructurales distorsionan el resultado:',
    flaws: [
      { tag: 'FALLO 01 · AQUIESCENCIA', title: 'Sesgo de aquiescencia y respuesta extrema (ARS / ERS)', text: 'Quien tiende a aceptar afirmaciones o elegir extremos acumula deriva artificial. Polus abre con 26 anclas simétricas (1 izquierda + 1 derecha por eje) y estima el estilo ARS/ERS en la verosimilitud IRT.' },
      { tag: 'FALLO 02 · TRAMPA DEL CENTRO', title: 'Confundir «Neutro» con «Sin opinión»', text: 'En tests clásicos, desconocer un tema empuja la barra al 50%. En Polus v2.0, «Sin opinión» (NO_OPINION) nunca atrae el valor al 50%: solo ajusta la certeza estadística (skipRate).' },
      { tag: 'FALLO 03 · COLINEALIDAD', title: 'Inflación colineal en la distancia Manhattan', text: 'Cuando ejes correlatos se mezclan o pesan igual, una misma convicción cuenta doble. Separar en 13 ejes ortogonales con Ledoit–Wolf (λ = 0,35) reduce el número de condición de κ = 198,5 a κ = 11,6.' },
      { tag: 'FALLO 04 · RETÓRICA VS. PRÁCTICA', title: 'Lemas electorales en lugar de hechos de gobierno', text: 'Los programas prometen lo que los gobiernos no ejecutan. Polus separa la retórica declarada de la práctica institucional auditada y muestra las brechas por eje.' }
    ],
    s2Eye: '02 · Cartografía de 13 dimensiones',
    s2Title: 'Los 13 ejes ortogonales en 3 pilares',
    s2Intro: 'Cada eje abarca de 0 a 100 entre polos opuestos sin jerarquía previa. Filtra por pilar para inspeccionar los 13 constructos:',
    filterAria: 'Filtrar pilares',
    tabs: { all: 'Todos (13)', institutions: 'Instituciones y Geopolítica (5)', economy: 'Economía y Mercado (3)', society: 'Sociedad, Ecología y Tecnociencia (5)' },
    decouplings: [
      { tag: 'DESACOPLAMIENTO 01', title: 'Por qué Ecología se separó de Tecnociencia', text: 'Los tests clásicos de 12 ejes mezclaban ecología y tecnología. En v2.0, Ecología (Preservación ↔ Productivismo) y Tecnociencia (Aceleración ↔ Precaución) son independientes para distinguir ecomodernismo, decrecimiento o productivismo.' },
      { tag: 'DESACOPLAMIENTO 02', title: 'Por qué Geopolítica se separó de Soberanía', text: 'La postura militar (Militarista ↔ Pacifista) es distinta de la integración supranacional (Soberanista ↔ Multilateralista). Separarlas elimina empates espurios en política exterior.' }
    ],
    sourcesLbl: 'FUENTES EMPÍRICAS DE CALIBRACIÓN',
    s3Eye: '03 · Flujo psicométrico',
    s3Title: 'Cómo funciona el cálculo en 4 etapas',
    stages: [
      { title: 'CAT Bayesiano en 2 Fases (39 · 52 · 260 preguntas)', text: 'La Fase 1 aplica 26 anclas equilibradas (1 izquierda + 1 derecha por eje) para eliminar aquiescencia. La Fase 2 selecciona ítems según información de Fisher allí donde la desviación estándar posterior sigue alta.' },
      { title: 'TRI Politómica: Samejima GRM + GGUM Unfolding', text: 'Cada eje se estima mediante EAP bayesiana sobre 81 puntos (θ ∈ [0, 100]). Los ítems de dominancia siguen GRM de Samejima y los de despliegue (GGUM en torno a b = 50) separan moderación de ambivalencia.' },
      { title: 'Dilemas Conjoint de Trade-Off (Beneficio vs. Coste)', text: 'Las frases Likert permiten apoyar beneficios sin coste. Los dilemas Conjoint obligan a elegir entre tres paquetes reales con costes fiscales o institucionales explícitos.' },
      { title: 'Prioridades (×1,75) y Veto No Compensatorio', text: 'Hasta 3 ejes prioritarios multiplican la saliencia por 1,75. Hasta 2 vetos innegociables activan penalización exponencial cuando un candidato supera la tolerancia en el polo opuesto.' }
    ],
    s4Eye: '04 · Capa epistémica y moral',
    s4Title: 'Los 3 metaíndices epistémicos de tu perfil',
    metas: [
      { tag: 'METAÍNDICE 01 · Π', title: 'Índice de Pragmatismo vs. Dogmatismo (Π)', text: 'Basado en Tetlock (1983/2003) y Zmigrod (2020), pondera elasticidad en dilemas (35%), gradualismo institucional (25%), calibración de intensidad (20%) y contención en vetos (20%).' },
      { tag: 'METAÍNDICE 02 · Q_d', title: 'Cristalización vs. Sincretismo por Eje', text: 'Mide la coherencia interna (Q_d) junto a la tasa de omisión (skipRate) para clasificar cada dimensión en cinco estados epistémicos.' },
      { tag: 'METAÍNDICE 03 · MFQ-2 + RWA/SDO', title: '6 Fundamentos Morales (MFQ-2) y Proceso Dual', text: 'Proyecta las respuestas sobre los 6 factores del MFQ-2 (Atari et al., 2023) y las motivaciones duales RWA y SDO (Duckitt, 2001).' }
    ],
    s5Eye: '05 · Núcleo espacial unificado',
    s5Title: 'Emparejamiento espacial e integridad estadística',
    maths: [
      { title: 'Núcleo Merrill–Grofman (1999)', text: 'Combina proximidad cuadrática (72%) con región direccional de aceptabilidad y penalización de exceso (28%) mediante Compat = 100 · exp(−2,35 · L).' },
      { title: 'Shrinkage Ledoit–Wolf (λ = 0,35)', text: 'Pondera cada eje por su unicidad empírica sobre los 1.587 vectores del catálogo, reduciendo el número de condición de κ = 198,5 a 11,6.' },
      { title: 'Invariante de Simetría Especular', text: 'Garantía verificada: Compat(100 − u, 100 − t) === Compat(u, t). Invertir los 13 polos deja la compatibilidad intacta.' },
      { title: 'Halton QMC · IC 95% y Empate Técnico', text: 'Propaga el error estándar por 48 muestras deterministas de Halton para generar intervalos de credibilidad del 95% y avisos de Empate Técnico.' }
    ],
    s6Eye: '06 · Síntesis comparativa',
    s6Title: 'Polus Engine v2.0 vs. modelos anteriores',
    cols: ['Criterio', 'Polus Engine v2.0', 'Tests 12 ejes clásicos', 'Tests 2D / 8values'],
    rows: [
      { criterion: 'Dimensionalidad y Desacoplamiento', polus: '13 ejes ortogonales (Ecología ≠ Tecnociencia; Geopolítica ≠ Soberanía)', legacy12: '12 ejes colineales con solapamiento', simple2d: '2 a 8 ejes planos' },
      { criterion: 'Modelo de Respuesta (TRI)', polus: 'Samejima GRM + GGUM Unfolding (81 pts) + corrección ARS/ERS', legacy12: 'Suma lineal fija sin calibración de ítems', simple2d: 'Suma aditiva simple' },
      { criterion: 'Selección de Preguntas', polus: 'CAT Bayesiano en 2 fases (26 anclas + información de Fisher)', legacy12: 'Lista estática fija', simple2d: 'Bloque estático' },
      { criterion: 'Protección ante el Centro', polus: '«Sin opinión» aislado de Neutro; sin sesgo hacia 50%', legacy12: 'Omisiones caen en el 50% central', simple2d: 'Omisiones tratadas como neutralidad' },
      { criterion: 'Trade-Offs y Vetos', polus: 'Dilemas Conjoint + Prioridades ×1,75 + Veto no compensatorio', legacy12: 'Pesos uniformes y compensación lineal', simple2d: 'Sin dilemas ni vetos' },
      { criterion: 'Colinealidad y Simetría', polus: 'Ledoit–Wolf (λ = 0,35; κ 198,5 → 11,6) + Simetría Especular', legacy12: 'Distancia bruta inflada por colinealidad', simple2d: 'Distancia euclidiana bruta' },
      { criterion: 'Incertidumbre y Empates', polus: '48 muestras Halton QMC → IC 95% + Empate Técnico', legacy12: 'Puntuación única sin margen de error', simple2d: 'Puntuación única sin margen' },
      { criterion: 'Auditoría Discurso vs. Práctica', polus: '1.587 perfiles auditados (V-Dem, WVS 7, MARPOR, SIPRI, EPI, WIPO, IMF, FGV)', legacy12: 'Vectores manuales sin auditoría de práctica', simple2d: 'Sin catálogo histórico auditado' }
    ],
    ctaTag: '¿LISTO PARA MEDIRTE?',
    ctaTitle: 'Mide tu firma en 13 ejes con intervalos del 95%',
    ctaText: 'Elige entre Test Rápido (39 + 4), Estándar Científico (52 + 5) o Auditoría Completa (260 + 6) — 100% gratis, local y verificable.',
    ctaTake: 'Hacer el test ahora',
    ctaHome: 'Volver al inicio',
    tocLabel: 'En esta página',
    toc: [
      { id: 'por-que-falham', label: 'Por qué fallan otros tests' },
      { id: 'eixos-13', label: 'Mapa de 13 ejes' },
      { id: 'pontuacao-v2', label: 'CAT, TRI y Trade-Offs' },
      { id: 'meta-indices', label: '3 Metaíndices epistémicos' },
      { id: 'integridade-espacial', label: 'Matching y Halton QMC' },
      { id: 'comparativo-v2', label: 'Tabla comparativa' }
    ]
  },
  de: {
    crumb: 'So funktioniert’s',
    h1: 'Empirische Psychometrie und Raumstatistik — kein Etiketten-Spiel',
    lead: 'Polus Engine v2.0 ersetzt willkürliche Punktsummen durch polytome Item-Response-Theorie (GRM + GGUM), 2-Phasen-CAT, Conjoint-Zielkonflikte, Ledoit–Wolf-Regularisierung auf 13 orthogonalen Achsen und Halton-Quasi-Monte-Carlo-Unsicherheitsbänder.',
    pillsAria: 'Engine-Spezifikationen',
    pillAxes: '13 orthogonale Achsen',
    pillItems: '39 · 52 · 260 Fragen',
    startBtn: 'Kalibrierten Test starten',
    exploreBtn: 'Die 13 Achsen ansehen',
    s1Eye: '01 · Methodische Diagnose',
    s1Title: 'Warum übliche Politiktests in die Irre führen',
    s1Intro: 'Die meisten Online-Tests nutzen unkalibrierte Likert-Summen. Vier strukturelle Mängel verzerren das Ergebnis:',
    flaws: [
      { tag: 'MANGEL 01 · ZUSTIMMUNGSTENDENZ', title: 'Akquieszenz & Extremantwortstil (ARS / ERS)', text: 'Wer häufiger zustimmt oder Extremwerte klickt, erzeugt künstliche Verschiebungen. Polus beginnt mit 26 symmetrischen Ankerfragen (1L+1R je Achse) und modelliert ARS/ERS direkt in der IRT-Likelihood.' },
      { tag: 'MANGEL 02 · ZENTRUMSFALLE', title: 'Verwechslung von „Neutral“ und „Keine Meinung“', text: 'Herkömmliche Tests werten Wissenslücken als 50 % Neutral und erzeugen künstliche Zentristen. In Polus v2.0 zieht NO_OPINION niemals Richtung 50 %, sondern senkt nur die Sicherheit (skipRate).' },
      { tag: 'MANGEL 03 · KOLLINEARITÄT', title: 'Kollineare Aufblähung bei Manhattan-Distanzen', text: 'Verwandte Achsen zählen ohne Bereinigung doppelt. Durch Entkopplung auf 13 Achsen und Ledoit–Wolf-Shrinkage (λ = 0,35) sinkt die Konditionszahl von κ = 198,5 auf κ = 11,6.' },
      { tag: 'MANGEL 04 · RHETORIK VS. PRAXIS', title: 'Wahlparolen statt realem Regierungshandeln', text: 'Parteiprogramme weichen oft von Abstimmungen und Gesetzen ab. Polus trennt Rhetorik von geprüfter Praxis und weist Abweichungen je Achse aus.' }
    ],
    s2Eye: '02 · 13-dimensionale Kartografie',
    s2Title: 'Die 13 orthogonalen Achsen in 3 Säulen',
    s2Intro: 'Jede Achse verläuft von 0 bis 100 zwischen zwei Polen ohne normative Vorentscheidung. Filtere nach Säulen:',
    filterAria: 'Säulen filtern',
    tabs: { all: 'Alle (13)', institutions: 'Institutionen & Geopolitik (5)', economy: 'Wirtschaft & Märkte (3)', society: 'Gesellschaft, Ökologie & Technik (5)' },
    decouplings: [
      { tag: 'ENTKOPPLUNG 01', title: 'Warum Ökologie von Technowissenschaft getrennt wurde', text: 'Ältere 12-Achsen-Tests verschmolzen beides zu einer Achse. Erst in v2.0 sind Ökologie (Naturschutz ↔ Produktivismus) und Technowissenschaft (Beschleunigung ↔ Vorsorge) unabhängig.' },
      { tag: 'ENTKOPPLUNG 02', title: 'Warum Geopolitik von Souveränität getrennt wurde', text: 'Militärische Abschreckung (Militaristisch ↔ Pazifistisch) ist unabhängig von supranationaler Einbindung (Souveränistisch ↔ Multilateralistisch).' }
    ],
    sourcesLbl: 'EMPIRISCHE KALIBRIERUNGSQUELLEN',
    s3Eye: '03 · Psychometrische Pipeline',
    s3Title: 'So funktioniert das Scoring in 4 Stufen',
    stages: [
      { title: 'Bayessches 2-Phasen-CAT (39 · 52 · 260 Fragen)', text: 'Phase 1 präsentiert 26 balancierte Anker (1L+1R je Achse). Phase 2 berechnet graduierte Fisher-Information und wählt gezielt Items für Achsen mit höchster Restunsicherheit.' },
      { title: 'Polytome IRT: Samejima GRM + GGUM Unfolding', text: 'Schätzung per bayesschem EAP auf einem 81-Punkte-Gitter (θ ∈ [0, 100]). Dominanz-Items folgen Samejima-GRM, symmetrische Unfolding-Items trennen Mäßigung von Gleichgültigkeit.' },
      { title: 'Conjoint-Zielkonflikte (Nutzen vs. Kosten)', text: 'Reine Zustimmungsfragen kosten nichts. Conjoint-Dilemmata erzwingen Abwägungen zwischen konkreten Maßnahmenpaketen inklusive Kosten.' },
      { title: 'Prioritäten (×1,75) & Nicht-kompensierendes Veto', text: 'Bis zu 3 Prioritäten erhöhen das Gewicht (×1,75); bis zu 2 Vetos strafen Gegenpole jenseits der Toleranz exponentiell ab.' }
    ],
    s4Eye: '04 · Epistemische & moralische Ebene',
    s4Title: 'Die 3 epistemischen Meta-Indizes',
    metas: [
      { tag: 'META-INDEX 01 · Π', title: 'Pragmatismus vs. Dogmatismus (Π)', text: 'Basierend auf Tetlock und Zmigrod (5–96 Punkte): Zielkonflikt-Elastizität (35 %), Gradualismus (25 %), Intensität (20 %) und Veto-Zurückhaltung (20 %).' },
      { tag: 'META-INDEX 02 · Q_d', title: 'Kristallisation vs. Synkretismus je Achse', text: 'Bewertet interne Spannungen (Q_d) und skipRate in 5 Zuständen je Dimension.' },
      { tag: 'META-INDEX 03 · MFQ-2 + RWA/SDO', title: '6 Moralische Fundamente (MFQ-2) & RWA/SDO', text: 'Projiziert Antworten auf die 6 MFQ-2-Faktoren (Atari et al., 2023) und Duckitts Dual-Process-Dimensionen RWA & SDO.' }
    ],
    s5Eye: '05 · Einheitlicher Raumkern',
    s5Title: 'Räumliches Matching & statistische Integrität',
    maths: [
      { title: 'Merrill–Grofman-Kernel (1999)', text: 'Kombiniert quadratischen Abstand (72 %) und Akzeptanzrichtung (28 %) über Compat = 100 · exp(−2,35 · L).' },
      { title: 'Ledoit–Wolf-Shrinkage (λ = 0,35)', text: 'Gewichtet Achsen nach empirischer Eindeutigkeit über 1.587 Katalogvektoren (κ 198,5 → 11,6).' },
      { title: 'Spiegelsymmetrie-Invariante', text: 'Garantiert: Compat(100 − u, 100 − t) === Compat(u, t) beim Invertieren aller 13 Achsen.' },
      { title: 'Halton QMC · 95-%-KI & Technisches Patt', text: '48 deterministische Halton-Ziehungen liefern 95-%-Kredibilitätsintervalle und Patt-Hinweise.' }
    ],
    s6Eye: '06 · Systemvergleich',
    s6Title: 'Polus Engine v2.0 vs. Vorgängermodelle',
    cols: ['Kriterium', 'Polus Engine v2.0', 'Klassische 12-Achsen-Tests', '2D- / 8values-Tests'],
    rows: [
      { criterion: 'Dimensionalität', polus: '13 orthogonale Achsen (Ökologie ≠ Technik; Geopolitik ≠ Souveränität)', legacy12: '12 kollineare Achsen mit Überschneidung', simple2d: '2 bis 8 einfache Achsen' },
      { criterion: 'IRT-Modell', polus: 'Samejima GRM + GGUM Unfolding (81 Pkt.) + ARS/ERS-Korrektur', legacy12: 'Lineare Summe ohne Item-Kalibrierung', simple2d: 'Ungewichtete Addition' },
      { criterion: 'Fragenauswahl', polus: '2-Phasen-Bayes-CAT (26 Anker + Fisher-Info)', legacy12: 'Statische Liste', simple2d: 'Statischer Block' },
      { criterion: 'Zentrumsfalle', polus: '„Keine Meinung“ getrennt von Neutral; ohne 50-%-Zug', legacy12: 'Überspringen landet bei 50 %', simple2d: 'Als neutral gewertet' },
      { criterion: 'Abwägungen & Vetos', polus: 'Conjoint-Dilemmata + Prioritäten ×1,75 + Veto-Gate', legacy12: 'Einheitliches Gewicht für alle Items', simple2d: 'Keine Dilemmata oder Vetos' },
      { criterion: 'Kollinearität & Symmetrie', polus: 'Ledoit–Wolf (λ = 0,35; κ 198,5 → 11,6) + Spiegelsymmetrie', legacy12: 'Verzerrte Rohdistanzen', simple2d: 'Rohe euklidische Distanz' },
      { criterion: 'Unsicherheit & Gleichstand', polus: '48 Halton-QMC-Ziehungen → 95-%-KI + Patt-Markierung', legacy12: 'Punktwert ohne Fehlermarge', simple2d: 'Nur Punktwert' },
      { criterion: 'Praxis- vs. Rhetorik-Audit', polus: '1.587 geprüfte Profile (V-Dem, WVS 7, MARPOR, SIPRI, EPI, WIPO, IMF, FGV)', legacy12: 'Manuelle Vektoren ohne Praxisprüfung', simple2d: 'Kein historischer Katalog' }
    ],
    ctaTag: 'BEREIT ZUR MESSUNG?',
    ctaTitle: 'Miss deine 13-Achsen-Signatur mit kalibriertem 95-%-KI',
    ctaText: 'Wähle Schnell-Adaptiv (39 + 4), Wissenschaftlicher Standard (52 + 5) oder Vollprüfung (260 + 6) — kostenlos, lokal und prüfbar.',
    ctaTake: 'Test jetzt starten',
    ctaHome: 'Zurück zum Start',
    tocLabel: 'Auf dieser Seite',
    toc: [
      { id: 'por-que-falham', label: 'Warum übliche Tests irren' },
      { id: 'eixos-13', label: 'Karte der 13 Achsen' },
      { id: 'pontuacao-v2', label: 'CAT, IRT & Zielkonflikte' },
      { id: 'meta-indices', label: '3 Epistemische Meta-Indizes' },
      { id: 'integridade-espacial', label: 'Matching & Halton QMC' },
      { id: 'comparativo-v2', label: 'Vergleichsmatrix' }
    ]
  },
  it: {
    crumb: 'Come funziona',
    h1: 'Psicometria empirica e statistica spaziale, non un gioco di etichette',
    lead: 'Polus Engine v2.0 sostituisce le somme lineari arbitrarie con Teoria di Risposta all’Item (GRM + GGUM), CAT bayesiano a 2 fasi, dilemmi Conjoint reali, regolarizzazione Ledoit–Wolf su 13 assi ortogonali e bande Quasi-Monte Carlo di Halton.',
    pillsAria: 'Specifiche del motore',
    pillAxes: '13 assi ortogonali',
    pillItems: '39 · 52 · 260 domande',
    startBtn: 'Inizia il test calibrato',
    exploreBtn: 'Esplora i 13 assi',
    s1Eye: '01 · Diagnosi metodologica',
    s1Title: 'Perché i test politici comuni fuorviano',
    s1Intro: 'Gran parte dei quiz online usa somme Likert non calibrate. Quattro difetti strutturali distorcono il risultato:',
    flaws: [
      { tag: 'DIFETTO 01 · ACQUIESCENZA', title: 'Bias di acquiescenza e stile estremo (ARS / ERS)', text: 'Chi tende ad acconsentire o scegliere gli estremi accumula uno slittamento artificiale. Polus parte con 26 ancore simmetriche (1 sinistra + 1 destra per asse) e stima ARS/ERS nella verosimiglianza IRT.' },
      { tag: 'DIFETTO 02 · TRAPPOLA DEL CENTRO', title: 'Confondere «Neutro» con «Nessuna opinione»', text: 'Nei test tradizionali saltare un tema spinge verso il 50%. In Polus v2.0, NO_OPINION non sposta al 50% ma regola soltanto la certezza statistica (skipRate).' },
      { tag: 'DIFETTO 03 · COLLINEARITÀ', title: 'Inflazione collineare nella distanza di Manhattan', text: 'Assi correlati contano doppio se fusi o non pesati. Separarli in 13 assi con Ledoit–Wolf (λ = 0,35) riduce il numero di condizionamento da κ = 198,5 a κ = 11,6.' },
      { tag: 'DIFETTO 04 · RETORICA VS. PRATICA', title: 'Slogan elettorali scambiati per azione di governo', text: 'I programmi spesso divergono dai voti reali. Polus separa la retorica dichiarata dalla pratica istituzionale verificata, mostrando gli scarti per asse.' }
    ],
    s2Eye: '02 · Cartografia a 13 dimensioni',
    s2Title: 'I 13 assi ortogonali in 3 pilastri',
    s2Intro: 'Ogni asse va da 0 a 100 tra poli opposti senza gerarchia morale predefinita. Filtra per pilastro:',
    filterAria: 'Filtra pilastri',
    tabs: { all: 'Tutti (13)', institutions: 'Istituzioni e Geopolitica (5)', economy: 'Economia e Mercati (3)', society: 'Società, Ecologia e Tecnoscienza (5)' },
    decouplings: [
      { tag: 'DISACCOPPIAMENTO 01', title: 'Perché Ecologia è stata separata da Tecnoscienza', text: 'I vecchi test a 12 assi fondevano ecologia e tecnologia. In v2.0 Ecologia (Preservazione ↔ Produttivismo) e Tecnoscienza (Accelerazione ↔ Precauzione) sono assi distinti.' },
      { tag: 'DISACCOPPIAMENTO 02', title: 'Perché Geopolitica è stata separata da Sovranità', text: 'La postura militare (Militarista ↔ Pacifista) è indipendente dai vincoli sovranazionali (Sovranista ↔ Multilateralista).' }
    ],
    sourcesLbl: 'FONTI EMPIRICHE DI CALIBRAZIONE',
    s3Eye: '03 · Pipeline psicometrica',
    s3Title: 'Come funziona il punteggio in 4 fasi',
    stages: [
      { title: 'CAT Bayesiano a 2 Fasi (39 · 52 · 260 domande)', text: 'La Fase 1 usa 26 ancore bilanciate (1S+1D per asse). La Fase 2 sceglie via informazione di Fisher gli item più informativi per gli assi ancora incerti.' },
      { title: 'IRT Politomica: GRM di Samejima + GGUM Unfolding', text: 'Stima EAP bayesiana su griglia a 81 punti (θ ∈ [0, 100]). Gli item di dominanza seguono GRM e quelli unfolding distinguono moderazione da ambiguità.' },
      { title: 'Dilemmi Conjoint di Trade-Off (Beneficio vs. Costo)', text: 'I dilemmi Conjoint impongono scelte fra tre pacchetti concreti con benefici e costi espliciti, superando la gratuità del Likert.' },
      { title: 'Priorità (×1,75) e Veto Non Compensatorio', text: 'Fino a 3 assi prioritari ricevono ×1,75; fino a 2 veti irrinunciabili applicano una penalità esponenziale sui poli opposti oltre tolleranza.' }
    ],
    s4Eye: '04 · Livello epistemico e morale',
    s4Title: 'I 3 meta-indici epistemici del profilo',
    metas: [
      { tag: 'META-INDICE 01 · Π', title: 'Indice di Pragmatismo vs. Dogmatismo (Π)', text: 'Basato su Tetlock e Zmigrod (5–96): elasticità ai compromessi (35%), gradualismo (25%), calibrazione dell’intensità (20%) e moderazione nei veti (20%).' },
      { tag: 'META-INDICE 02 · Q_d', title: 'Cristallizzazione vs. Sincretismo per Asse', text: 'Analizza la tensione interna (Q_d) e skipRate classificando ogni dimensione in 5 stati epistemici.' },
      { tag: 'META-INDICE 03 · MFQ-2 + RWA/SDO', title: '6 Fondamenti Morali (MFQ-2) e Processo Duale', text: 'Proietta le risposte sui 6 fattori MFQ-2 (Atari et al., 2023) e sui vettori motivazionali RWA e SDO (Duckitt, 2001).' }
    ],
    s5Eye: '05 · Nucleo spaziale unificato',
    s5Title: 'Matching spaziale e integrità statistica',
    maths: [
      { title: 'Nucleo Merrill–Grofman (1999)', text: 'Integra prossimità quadratica (72%) e regione direzionale (28%) via Compat = 100 · exp(−2,35 · L).' },
      { title: 'Shrinkage Ledoit–Wolf (λ = 0,35)', text: 'Pesa ogni asse per unicità sulla matrice regolarizzata dei 1.587 vettori (κ 198,5 → 11,6).' },
      { title: 'Invariante di Simmetria Speculare', text: 'Verificato nei test: Compat(100 − u, 100 − t) === Compat(u, t) invertendo tutti i 13 poli.' },
      { title: 'Halton QMC · IC 95% e Pareggio Tecnico', text: '48 campioni deterministici di Halton stimano bande IC 95%, probabilità e Pareggio Tecnico.' }
    ],
    s6Eye: '06 · Sintesi comparativa',
    s6Title: 'Polus Engine v2.0 vs. modelli precedenti',
    cols: ['Criterio', 'Polus Engine v2.0', 'Test classici a 12 assi', 'Test 2D / 8values'],
    rows: [
      { criterion: 'Dimensionalità', polus: '13 assi ortogonali (Ecologia ≠ Tecnoscienza; Geopolitica ≠ Sovranità)', legacy12: '12 assi collineari sovrapposti', simple2d: '2–8 assi piatti' },
      { criterion: 'Modello IRT', polus: 'Samejima GRM + GGUM Unfolding (81 pt) + correzione ARS/ERS', legacy12: 'Somma lineare fissa non calibrata', simple2d: 'Somma aritmetica semplice' },
      { criterion: 'Selezione Item', polus: 'CAT Bayesiano a 2 fasi (26 ancore + Fisher info)', legacy12: 'Lista fissa', simple2d: 'Blocco statico' },
      { criterion: 'Trappola del Centro', polus: '«Nessuna opinione» isolata da Neutro (nessun tiro al 50%)', legacy12: 'Le omissioni cadono sul 50%', simple2d: 'Trattate come neutralità' },
      { criterion: 'Trade-Off e Veti', polus: 'Dilemmi Conjoint + Priorità ×1,75 + Veto non compensatorio', legacy12: 'Peso uniforme per ogni domanda', simple2d: 'Assenti' },
      { criterion: 'Collinearità e Simmetria', polus: 'Ledoit–Wolf (λ = 0,35; κ 198,5 → 11,6) + Simmetria Speculare', legacy12: 'Distanze gonfiate dalla collinearità', simple2d: 'Distanza euclidea grezza' },
      { criterion: 'Incertezza e Pareggi', polus: '48 campioni Halton QMC → IC 95% + Pareggio Tecnico', legacy12: 'Valore puntuale senza margine', simple2d: 'Solo valore puntuale' },
      { criterion: 'Audit Pratica vs. Retorica', polus: '1.587 profili verificati (V-Dem, WVS 7, MARPOR, SIPRI, EPI, WIPO, IMF, FGV)', legacy12: 'Vettori manuali senza audit', simple2d: 'Nessun catalogo verificato' }
    ],
    ctaTag: 'PRONTO A MISURARTI?',
    ctaTitle: 'Mappa la tua firma a 13 assi con IC 95%',
    ctaText: 'Scegli Rapido Adattivo (39 + 4), Standard Scientifico (52 + 5) o Audit Completo (260 + 6) — gratuito, locale e verificabile.',
    ctaTake: 'Fai il test ora',
    ctaHome: 'Torna all’inizio',
    tocLabel: 'In questa pagina',
    toc: [
      { id: 'por-que-falham', label: 'Perché i test comuni errano' },
      { id: 'eixos-13', label: 'Mappa dei 13 assi' },
      { id: 'pontuacao-v2', label: 'CAT, IRT e Trade-Off' },
      { id: 'meta-indices', label: '3 Meta-Indici epistemici' },
      { id: 'integridade-espacial', label: 'Matching e Halton QMC' },
      { id: 'comparativo-v2', label: 'Tabella comparativa' }
    ]
  },
  ru: {
    crumb: 'Как это работает',
    h1: 'Эмпирическая психометрика и пространственная статистика вместо игры в ярлыки',
    lead: 'Polus Engine v2.0 заменяет произвольное сложение баллов политомической теорией IRT (GRM + GGUM), двухфазным байесовским CAT, реальными Conjoint-дилеммами, регуляризацией Ледуа–Вольфа по 13 ортогональным осям и доверительными полосами Холтона QMC.',
    pillsAria: 'Характеристики движка',
    pillAxes: '13 ортогональных осей',
    pillItems: '39 · 52 · 260 вопросов',
    startBtn: 'Начать калиброванный тест',
    exploreBtn: 'Изучить 13 осей',
    s1Eye: '01 · Методологический диагноз',
    s1Title: 'Почему обычные политические тесты искажают результат',
    s1Intro: 'Большинство онлайн-тестов складывают баллы без психометрической калибровки. Итог искажают четыре системные ошибки:',
    flaws: [
      { tag: 'ОШИБКА 01 · СОГЛАШАТЕЛЬСТВО', title: 'Смещение согласия и крайних оценок (ARS / ERS)', text: 'Привычка соглашаться или нажимать крайние кнопки создаёт ложный дрейф. Polus открывается 26 симметричными якорями (1L+1R на ось) и учитывает стиль ARS/ERS прямо в правдоподобии IRT.' },
      { tag: 'ОШИБКА 02 · ЛОВУШКА ЦЕНТРА', title: 'Смешение «Нейтрально» и «Нет мнения»', text: 'В обычных тестах незнание темы утягивает оценку в 50% (центризм). В Polus v2.0 вариант NO_OPINION не сдвигает позицию к 50%, а лишь снижает статистическую уверенность (skipRate).' },
      { tag: 'ОШИБКА 03 · КОЛЛИНЕАРНОСТЬ', title: 'Двойной счёт коррелирующих осей', text: 'Слияние близких измерений завышает манхэттенскую дистанцию. Разделение на 13 ортогональных осей и Ледуа–Вольф (λ = 0,35) снижают число обусловленности κ с 198,5 до 11,6.' },
      { tag: 'ОШИБКА 04 · ЛОЗУНГИ VS. ПРАКТИКА', title: 'Партийные лозунги вместо реальных действий', text: 'Манифесты часто расходятся с голосованиями и указами. Polus отделяет риторику от проверенной институциональной практики и показывает расхождения по каждой оси.' }
    ],
    s2Eye: '02 · 13-мерная картография',
    s2Title: '13 ортогональных осей в 3 опорах',
    s2Intro: 'Каждая ось задана от 0 до 100 между двумя полюсами без априорной предвзятости. Отфильтруйте по опорам:',
    filterAria: 'Фильтр опор',
    tabs: { all: 'Все (13)', institutions: 'Институты и геополитика (5)', economy: 'Экономика и рынок (3)', society: 'Общество, экология и технонаука (5)' },
    decouplings: [
      { tag: 'РАЗДЕЛЕНИЕ 01', title: 'Почему экологию отделили от технонауки', text: 'Старые 12-осевые тесты объединяли экологию и технологии. В v2.0 Экология (Сохранение ↔ Продуктивизм) и Технонаука (Ускорение ↔ Предосторожность) ортогональны.' },
      { tag: 'РАЗДЕЛЕНИЕ 02', title: 'Почему геополитику отделили от суверенитета', text: 'Военная стратегия (Милитаризм ↔ Пацифизм) независима от наднациональной интеграции (Суверенитет ↔ Мультилатерализм).' }
    ],
    sourcesLbl: 'ЭМПИРИЧЕСКИЕ ИСТОЧНИКИ КАЛИБРОВКИ',
    s3Eye: '03 · Психометрический пайплайн',
    s3Title: 'Как работает расчёт в 4 этапа',
    stages: [
      { title: 'Байесовский 2-фазный CAT (39 · 52 · 260 вопросов)', text: 'Фаза 1 задаёт 26 сбалансированных якорей (1L+1R на ось). Фаза 2 по информации Фишера подбирает вопросы для осей с наибольшей неопределённостью.' },
      { title: 'Политомическая IRT: Samejima GRM + GGUM Unfolding', text: 'Оценка байесовским EAP по сетке из 81 точки (θ ∈ [0, 100]). Доминантные вопросы идут по GRM Самедзимы, а unfolding-вопросы отличают умеренность от индифферентности.' },
      { title: 'Conjoint-дилеммы компромиссов (польза vs. цена)', text: 'Ликертовские тезисы позволяют одобрять всё без издержек. Conjoint-дилеммы требуют выбора среди реальных пакетов решений с явной ценой.' },
      { title: 'Приоритеты (×1,75) и некомпенсируемое вето', text: 'До 3 приоритетных осей усиливаются на ×1,75; до 2 принципиальных вето экспоненциально штрафуют противоположный полюс за пределами допуска.' }
    ],
    s4Eye: '04 · Эпистемический и моральный слой',
    s4Title: '3 эпистемических мета-индекса профиля',
    metas: [
      { tag: 'МЕТА-ИНДЕКС 01 · Π', title: 'Индекс прагматизма vs. догматизма (Π)', text: 'По Тетлоку и Змигрод (5–96): гибкость в дилеммах (35%), градуализм (25%), тонкость оценок (20%) и сдержанность в вето (20%).' },
      { tag: 'МЕТА-ИНДЕКС 02 · Q_d', title: 'Кристаллизация vs. синкретизм по осям', text: 'Оценивает внутреннюю напряжённость (Q_d) и skipRate в 5 состояниях по каждой оси.' },
      { tag: 'МЕТА-ИНДЕКС 03 · MFQ-2 + RWA/SDO', title: '6 моральных оснований (MFQ-2) и Dual-Process', text: 'Проекция ответов на 6 факторов MFQ-2 (Atari et al., 2023) и шкалы RWA / SDO (Duckitt, 2001).' }
    ],
    s5Eye: '05 · Пространственное ядро',
    s5Title: 'Пространственное сопоставление и статистическая строгость',
    maths: [
      { title: 'Ядро Меррилла–Грофмана (1999)', text: 'Сочетает квадратичную близость (72%) и направленную область приемлемости (28%) через Compat = 100 · exp(−2,35 · L).' },
      { title: 'Регуляризация Ледуа–Вольфа (λ = 0,35)', text: 'Взвешивает оси по уникальности на базе 1 587 векторов каталога (κ снижается с 198,5 до 11,6).' },
      { title: 'Инвариант зеркальной симметрии', text: 'Гарантировано тестами: Compat(100 − u, 100 − t) === Compat(u, t) при инверсии всех 13 осей.' },
      { title: 'Halton QMC · 95% ДИ и техническая ничья', text: '48 детерминированных выборок Холтона строят 95% доверительные интервалы и флаг технической ничьей.' }
    ],
    s6Eye: '06 · Сравнение систем',
    s6Title: 'Polus Engine v2.0 vs. прежние модели',
    cols: ['Критерий', 'Polus Engine v2.0', 'Классические 12 осей', 'Тесты 2D / 8values'],
    rows: [
      { criterion: 'Размерность', polus: '13 ортогональных осей (Экология ≠ Технонаука; Геополитика ≠ Суверенитет)', legacy12: '12 коллинеарных пересекающихся осей', simple2d: '2–8 плоских осей' },
      { criterion: 'Модель IRT', polus: 'Samejima GRM + GGUM Unfolding (81 точка) + поправка ARS/ERS', legacy12: 'Фиксированная сумма без калибровки', simple2d: 'Простая арифметика' },
      { criterion: 'Подбор вопросов', polus: '2-фазный байесовский CAT (26 якорей + Фишер)', legacy12: 'Статический список', simple2d: 'Фиксированный блок' },
      { criterion: 'Ловушка центра', polus: '«Нет мнения» отделено от «Нейтрально» (без сдвига к 50%)', legacy12: 'Пропуски тянут к 50%', simple2d: 'Считаются нейтральными' },
      { criterion: 'Дилеммы и вето', polus: 'Conjoint-дилеммы + Приоритеты ×1,75 + некомпенсируемое вето', legacy12: 'Равный вес всех вопросов', simple2d: 'Отсутствуют' },
      { criterion: 'Коллинеарность и симметрия', polus: 'Ледуа–Вольф (λ = 0,35; κ 198,5 → 11,6) + зеркальная симметрия', legacy12: 'Искажённая метрика', simple2d: 'Обычное евклидово расстояние' },
      { criterion: 'Неопределённость и ничьи', polus: '48 выборок Halton QMC → 95% ДИ + флаг технической ничьей', legacy12: 'Точечная оценка без ДИ', simple2d: 'Только точечная оценка' },
      { criterion: 'Аудит практики и риторики', polus: '1 587 верифицированных профилей (V-Dem, WVS 7, MARPOR, SIPRI, EPI, WIPO, IMF, FGV)', legacy12: 'Ручные векторы без аудита', simple2d: 'Нет проверенного каталога' }
    ],
    ctaTag: 'ГОТОВЫ К ИЗМЕРЕНИЮ?',
    ctaTitle: 'Узнайте свою подпись по 13 осям с 95% ДИ',
    ctaText: 'Выберите Быстрый адаптивный (39 + 4), Научный стандарт (52 + 5) или Полный аудит (260 + 6) — бесплатно и локально.',
    ctaTake: 'Пройти тест сейчас',
    ctaHome: 'На главную',
    tocLabel: 'На этой странице',
    toc: [
      { id: 'por-que-falham', label: 'Почему обычные тесты ошибаются' },
      { id: 'eixos-13', label: 'Карта 13 осей' },
      { id: 'pontuacao-v2', label: 'CAT, IRT и дилеммы' },
      { id: 'meta-indices', label: '3 эпистемических индекса' },
      { id: 'integridade-espacial', label: 'Matching и Halton QMC' },
      { id: 'comparativo-v2', label: 'Сравнительная таблица' }
    ]
  },
  fr: {
    crumb: 'Fonctionnement',
    h1: 'Psychométrie empirique et statistique spatiale — pas un jeu d’étiquettes',
    lead: 'Polus Engine v2.0 remplace les sommes linéaires arbitraires par la TRI polytomique (GRM + GGUM), un CAT bayésien en 2 phases, des arbitrages Conjoint réels, la régularisation Ledoit–Wolf sur 13 axes orthogonaux et des bandes Quasi-Monte Carlo de Halton.',
    pillsAria: 'Spécifications du moteur',
    pillAxes: '13 axes orthogonaux',
    pillItems: '39 · 52 · 260 questions',
    startBtn: 'Lancer le test calibré',
    exploreBtn: 'Explorer les 13 axes',
    s1Eye: '01 · Diagnostic méthodologique',
    s1Title: 'Pourquoi les tests politiques classiques induisent en erreur',
    s1Intro: 'La plupart des tests en ligne reposent sur des scores additifs non calibrés. Quatre biais structurels faussent leurs résultats :',
    flaws: [
      { tag: 'BIAIS 01 · ACQUIESCEMENT', title: 'Biais d’acquiescement et réponses extrêmes (ARS / ERS)', text: 'Accepter systématiquement ou cliquer aux extrêmes crée une dérive artificielle. Polus débute par 26 ancres symétriques (1G+1D par axe) et estime ARS/ERS dans la vraisemblance TRI.' },
      { tag: 'BIAIS 02 · PIÈGE DU CENTRE', title: 'Confondre « Neutre » et « Sans avis »', text: 'Ailleurs, passer une question tire vers 50 %. Dans Polus v2.0, NO_OPINION n’attire jamais vers le centre : il ajuste uniquement la certitude statistique (skipRate).' },
      { tag: 'BIAIS 03 · COLINÉARITÉ', title: 'Inflation colinéaire de la distance Manhattan', text: 'Fusionner ou surpondérer des dimensions corrélées compte une même conviction en double. La séparation en 13 axes et Ledoit–Wolf (λ = 0,35) ramènent le nombre de condition de κ = 198,5 à κ = 11,6.' },
      { tag: 'BIAIS 04 · RHÉTORIQUE VS. PRATIQUE', title: 'Slogans électoraux pris pour l’exercice du pouvoir', text: 'Les programmes s’écartent souvent des votes réels. Polus distingue discours déclaré et pratique institutionnelle auditée, axe par axe.' }
    ],
    s2Eye: '02 · Cartographie à 13 dimensions',
    s2Title: 'Les 13 axes orthogonaux en 3 piliers',
    s2Intro: 'Chaque axe s’étend de 0 à 100 entre deux pôles sans biais normatif préalable. Filtrez par pilier :',
    filterAria: 'Filtrer les piliers',
    tabs: { all: 'Tous (13)', institutions: 'Institutions & Géopolitique (5)', economy: 'Économie & Marchés (3)', society: 'Société, Écologie & Technoscience (5)' },
    decouplings: [
      { tag: 'DÉCOUPLAGE 01', title: 'Pourquoi l’Écologie a été séparée de la Technoscience', text: 'Les anciens tests à 12 axes mêlaient écologie et technologie. En v2.0, Écologie (Préservation ↔ Productivisme) et Technoscience (Accélération ↔ Précaution) sont orthogonales.' },
      { tag: 'DÉCOUPLAGE 02', title: 'Pourquoi la Géopolitique a été séparée de la Souveraineté', text: 'La posture armée (Militariste ↔ Pacifiste) est distincte de l’intégration supranationale (Souverainiste ↔ Multilatéraliste).' }
    ],
    sourcesLbl: 'SOURCES EMPIRIQUES DE CALIBRATION',
    s3Eye: '03 · Pipeline psychométrique',
    s3Title: 'Comment fonctionne le score en 4 étapes',
    stages: [
      { title: 'CAT Bayésien en 2 Phases (39 · 52 · 260 questions)', text: 'La phase 1 soumet 26 ancres équilibrées (1G+1D par axe). La phase 2 utilise l’information de Fisher pour cibler les axes encore incertains.' },
      { title: 'TRI Polytomique : GRM de Samejima + GGUM Unfolding', text: 'Estimation EAP bayésienne sur 81 points (θ ∈ [0, 100]). Les items de dominance suivent Samejima et le dépliement GGUM sépare modération et ambiguïté.' },
      { title: 'Arbitrages Conjoint (Bénéfice vs. Coût)', text: 'Contrairement au Likert gratuit, les dilemmes Conjoint imposent de choisir entre trois mesures concrètes assorties de coûts explicites.' },
      { title: 'Priorités (×1,75) & Veto Non Compensatoire', text: 'Jusqu’à 3 axes prioritaires obtiennent un facteur ×1,75 ; jusqu’à 2 vetos pénalisent exponentiellement le pôle opposé au-delà du seuil.' }
    ],
    s4Eye: '04 · Couche épistémique et morale',
    s4Title: 'Les 3 méta-indices épistémiques du profil',
    metas: [
      { tag: 'MÉTA-INDICE 01 · Π', title: 'Indice de Pragmatisme vs. Dogmatisme (Π)', text: 'Fondé sur Tetlock et Zmigrod (5–96) : élasticité face aux arbitrages (35 %), gradualisme (25 %), finesse d’intensité (20 %) et retenue sur les vetos (20 %).' },
      { tag: 'MÉTA-INDICE 02 · Q_d', title: 'Cristallisation vs. Syncrétisme par Axe', text: 'Mesure la tension interne (Q_d) et le skipRate pour classer chaque axe selon 5 états épistémiques.' },
      { tag: 'MÉTA-INDICE 03 · MFQ-2 + RWA/SDO', title: '6 Fondements Moraux (MFQ-2) & RWA/SDO', text: 'Projette les réponses sur les 6 facteurs du MFQ-2 (Atari et al., 2023) et le modèle dual RWA/SDO (Duckitt, 2001).' }
    ],
    s5Eye: '05 · Noyau spatial unifié',
    s5Title: 'Appariement spatial & intégrité statistique',
    maths: [
      { title: 'Noyau de Merrill–Grofman (1999)', text: 'Combine proximité quadratique (72 %) et région directionnelle (28 %) via Compat = 100 · exp(−2,35 · L).' },
      { title: 'Régularisation Ledoit–Wolf (λ = 0,35)', text: 'Pondère chaque axe par unicité sur les 1 587 vecteurs du catalogue (κ ramené de 198,5 à 11,6).' },
      { title: 'Invariant de Symétrie Miroir', text: 'Vérifié automatiquement : Compat(100 − u, 100 − t) === Compat(u, t) en inversant les 13 pôles.' },
      { title: 'Halton QMC · IC 95 % & Égalité Technique', text: '48 tirages déterministes de Halton produisent les IC 95 % et les drapeaux d’Égalité Technique.' }
    ],
    s6Eye: '06 · Synthèse comparative',
    s6Title: 'Polus Engine v2.0 vs. modèles antérieurs',
    cols: ['Critère', 'Polus Engine v2.0', 'Tests classiques à 12 axes', 'Tests 2D / 8values'],
    rows: [
      { criterion: 'Dimensionnalité', polus: '13 axes orthogonaux (Écologie ≠ Technoscience ; Géopolitique ≠ Souveraineté)', legacy12: '12 axes colinéaires imbriqués', simple2d: '2 à 8 axes simples' },
      { criterion: 'Modèle de Réponse (TRI)', polus: 'Samejima GRM + GGUM Unfolding (81 pts) + correction ARS/ERS', legacy12: 'Somme linéaire fixe non calibrée', simple2d: 'Somme arithmétique brute' },
      { criterion: 'Sélection d’Items', polus: 'CAT Bayésien en 2 phases (26 ancres + info de Fisher)', legacy12: 'Liste statique', simple2d: 'Bloc fixe' },
      { criterion: 'Piège du Centre', polus: '« Sans avis » isolé de Neutre (sans tirage vers 50 %)', legacy12: 'Omissions attirées à 50 %', simple2d: 'Assimilées au neutre' },
      { criterion: 'Arbitrages & Vetos', polus: 'Dilemmes Conjoint + Priorités ×1,75 + Veto non compensatoire', legacy12: 'Poids uniforme pour chaque item', simple2d: 'Absents' },
      { criterion: 'Colinéarité & Symétrie', polus: 'Ledoit–Wolf (λ = 0,35 ; κ 198,5 → 11,6) + Symétrie Miroir', legacy12: 'Distances gonflées', simple2d: 'Distance euclidienne brute' },
      { criterion: 'Incertitude & Égalités', polus: '48 tirages Halton QMC → IC 95 % + Égalité Technique', legacy12: 'Score unique sans marge', simple2d: 'Score unique' },
      { criterion: 'Audit Pratique vs. Discours', polus: '1 587 profils audités (V-Dem, WVS 7, MARPOR, SIPRI, EPI, WIPO, IMF, FGV)', legacy12: 'Vecteurs manuels sans audit', simple2d: 'Aucun catalogue historique audité' }
    ],
    ctaTag: 'PRÊT POUR LA MESURE ?',
    ctaTitle: 'Découvrez votre signature sur 13 axes avec IC 95 %',
    ctaText: 'Choisissez Rapide Adaptatif (39 + 4), Standard Scientifique (52 + 5) ou Audit Complet (260 + 6) — gratuit et local.',
    ctaTake: 'Passer le test',
    ctaHome: 'Retour à l’accueil',
    tocLabel: 'Sur cette page',
    toc: [
      { id: 'por-que-falham', label: 'Limites des tests classiques' },
      { id: 'eixos-13', label: 'Carte des 13 axes' },
      { id: 'pontuacao-v2', label: 'CAT, TRI & Arbitrages' },
      { id: 'meta-indices', label: '3 Méta-Indices épistémiques' },
      { id: 'integridade-espacial', label: 'Matching & Halton QMC' },
      { id: 'comparativo-v2', label: 'Tableau comparatif' }
    ]
  }
};

export function HowItWorksPage({ axes, onStartQuiz, onBackHome }: HowItWorksPageProps) {
  const lang7 = resolveLang7(LANG);
  const c = HOW_COPY[lang7];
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

  const toc = c.toc;
  const comparisonRows = c.rows;
  const colHeaders = c.cols;
  const visiblePillars = activePillar === 'all' ? PILLARS : PILLARS.filter((p) => p.key === activePillar);

  return (
    <main className="ed e-legal e-how-page" id="conteudo-principal" tabIndex={-1}>
      <div className="e-wrap e-legal-wrap e-how-wrap">
        <header className="e-legal-head e-how-head">
          <div className="e-crumb-row">
            <nav className="e-crumb" aria-label="Breadcrumb">
              <button type="button" onClick={onBackHome}>{BREADCRUMB_HOME[LANG]}</button>
              <span aria-hidden="true">/</span>
              <span>{c.crumb}</span>
            </nav>
            <span className="e-crumb-tag">POLUS ENGINE v2.0 · 13D</span>
          </div>

          <h1>{c.h1}</h1>
          <p className="e-lead e-how-lead">{c.lead}</p>

          <div className="e-how-hero-meta">
            <div className="e-how-pills" aria-label={c.pillsAria}>
              <span>{c.pillAxes}</span>
              <span>{c.pillItems}</span>
              <span>Ledoit–Wolf λ = 0.35</span>
              <span>Halton QMC · IC 95%</span>
              <span>GNU AGPLv3</span>
            </div>
            <div className="e-how-hero-ctas">
              <VenomButton className="e-btn e-btn-primary" onClick={onStartQuiz}>
                {c.startBtn} <ArrowIcon />
              </VenomButton>
              <a className="e-btn e-btn-subtle" href="#eixos-13">
                {c.exploreBtn}
              </a>
            </div>
          </div>
        </header>

        <div className="e-legal-layout e-how-layout">
          <div className="e-legal-body e-how-body">
            {/* Section 1: Why ordinary political tests mislead */}
            <section className="e-legal-sec e-how-sec" id="por-que-falham" aria-labelledby="sec-why-fail">
              <p className="e-eyebrow">{c.s1Eye}</p>
              <h2 id="sec-why-fail">{c.s1Title}</h2>
              <p className="e-how-sec-intro">{c.s1Intro}</p>

              <div className="e-how-cards-grid">
                {c.flaws.map((flaw) => (
                  <article className="e-how-card" key={flaw.tag}>
                    <span className="e-how-card-tag">{flaw.tag}</span>
                    <h3>{flaw.title}</h3>
                    <p>{flaw.text}</p>
                  </article>
                ))}
              </div>
            </section>

            {/* Section 2: 13 Orthogonal Axes Map */}
            <section className="e-legal-sec e-how-sec" id="eixos-13" aria-labelledby="sec-axes-13">
              <p className="e-eyebrow">{c.s2Eye}</p>
              <h2 id="sec-axes-13">{c.s2Title}</h2>
              <p className="e-how-sec-intro">{c.s2Intro}</p>

              <div className="e-how-pillar-tabs" role="tablist" aria-label={c.filterAria}>
                {(['all', 'institutions', 'economy', 'society'] as PillarKey[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={activePillar === key}
                    className={activePillar === key ? 'e-how-tab is-active' : 'e-how-tab'}
                    onClick={() => setActivePillar(key)}
                  >
                    {c.tabs[key]}
                  </button>
                ))}
              </div>

              <div className="e-how-pillars">
                {visiblePillars.map((pillar) => (
                  <div className="e-how-pillar-block" key={pillar.key}>
                    <div className="e-how-pillar-head">
                      <div>
                        <h3>{pillar.title[lang7]}</h3>
                        <p>{pillar.sub[lang7]}</p>
                      </div>
                      <span className="e-how-pillar-badge">[{pillar.count}]</span>
                    </div>

                    <div className="e-how-axes-grid">
                      {pillar.axisIds.map((axisId) => {
                        const propAxis = axisById.get(axisId);
                        const meta = metaById.get(axisId);
                        if (!meta) return null;
                        const i18nAxis = t.homeAxes[axisId];
                        const label = i18nAxis?.label ?? propAxis?.label ?? (lang7 === 'pt' ? meta.labelPt : meta.labelEn);
                        const leftPole = i18nAxis?.leftPole ?? propAxis?.leftPole ?? (lang7 === 'pt' ? meta.leftPt : meta.leftEn);
                        const rightPole = i18nAxis?.rightPole ?? propAxis?.rightPole ?? (lang7 === 'pt' ? meta.rightPt : meta.rightEn);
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
                            <p className="e-how-axis-desc">{meta.desc[lang7]}</p>
                            <p className="e-how-axis-src">{meta.sources}</p>
                          </article>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              <div className="e-how-callout-grid">
                {c.decouplings.map((dec) => (
                  <div className="e-how-callout" key={dec.tag}>
                    <span className="e-how-card-tag">{dec.tag}</span>
                    <h3>{dec.title}</h3>
                    <p>{dec.text}</p>
                  </div>
                ))}
              </div>

              <div className="e-how-sources">
                <p className="e-how-sources-label">{c.sourcesLbl}</p>
                <div className="e-how-sources-grid">
                  {DATA_SOURCES.map((src) => (
                    <div className="e-how-source-chip" key={src.code}>
                      <strong>{src.code}</strong>
                      <span>{src.detail[lang7]}</span>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Section 3: How Scoring Works */}
            <section className="e-legal-sec e-how-sec" id="pontuacao-v2" aria-labelledby="sec-scoring">
              <p className="e-eyebrow">{c.s3Eye}</p>
              <h2 id="sec-scoring">{c.s3Title}</h2>

              <ol className="e-how-pipeline">
                {c.stages.map((stage, idx) => (
                  <li className="e-how-stage" key={stage.title}>
                    <span className="e-how-stage-num">{String(idx + 1).padStart(2, '0')}</span>
                    <div>
                      <h3>{stage.title}</h3>
                      <p>{stage.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            {/* Section 4: The 3 Epistemic Meta-Indices */}
            <section className="e-legal-sec e-how-sec" id="meta-indices" aria-labelledby="sec-meta">
              <p className="e-eyebrow">{c.s4Eye}</p>
              <h2 id="sec-meta">{c.s4Title}</h2>

              <div className="e-how-meta-grid">
                {c.metas.map((meta) => (
                  <article className="e-how-meta-card" key={meta.tag}>
                    <span className="e-how-card-tag">{meta.tag}</span>
                    <h3>{meta.title}</h3>
                    <p>{meta.text}</p>
                  </article>
                ))}
              </div>
            </section>

            {/* Section 5: Spatial Matching & Statistical Integrity */}
            <section className="e-legal-sec e-how-sec" id="integridade-espacial" aria-labelledby="sec-spatial">
              <p className="e-eyebrow">{c.s5Eye}</p>
              <h2 id="sec-spatial">{c.s5Title}</h2>

              <div className="e-how-math-grid">
                {c.maths.map((item) => (
                  <article className="e-how-math-card" key={item.title}>
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                  </article>
                ))}
              </div>
            </section>

            {/* Section 6: Comparison Table & CTA */}
            <section className="e-legal-sec e-how-sec" id="comparativo-v2" aria-labelledby="how-compare-heading">
              <p className="e-eyebrow">{c.s6Eye}</p>
              <h2 id="how-compare-heading">{c.s6Title}</h2>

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
                  <span className="e-how-card-tag">{c.ctaTag}</span>
                  <h3>{c.ctaTitle}</h3>
                  <p>{c.ctaText}</p>
                </div>
                <div className="e-how-cta-actions">
                  <VenomButton className="e-btn e-btn-primary" onClick={onStartQuiz}>
                    {c.ctaTake} <ArrowIcon />
                  </VenomButton>
                  <button type="button" className="e-btn e-btn-ghost" onClick={onBackHome}>
                    {c.ctaHome}
                  </button>
                </div>
              </div>
            </section>
          </div>

          <nav className="e-legal-toc e-how-toc" aria-label={c.tocLabel}>
            <p>{c.tocLabel}</p>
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
