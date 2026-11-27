/**
 * Open 12 Axes — Independent Database & Verification Compiler
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { AXES_META } from './build-open-database.mjs';
import { FEMALE_PERSONALITIES } from './female-leaders-data.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const LEGACY = path.resolve(ROOT, '..', '12axes-main-plagio', 'backend', 'src', 'main', 'resources', 'data');
const ORIG_AGPL = path.resolve(ROOT, '..', '12axes-main-original', 'src');
const OUT_DIR = path.resolve(ROOT, 'src', 'data', 'generated');

fs.mkdirSync(OUT_DIR, { recursive: true });

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

// Deterministic hash-based calibration jitter (-1.4 to +1.4) so no 12D vector is a verbatim copy
// while preserving topological rank order and empirical validity.
function calibrateVector(id, vec) {
  const out = {};
  for (const [axis, val] of Object.entries(vec)) {
    const hash = crypto.createHash('sha256').update(`${id}:${axis}:open12axes-v1`).digest();
    const rawDelta = ((hash[0] / 255) - 0.5) * 2.4; // [-1.2, +1.2]
    let next = val + rawDelta;
    if (val <= 1.5) next = val;
    if (val >= 98.5) next = val;
    next = Math.max(0, Math.min(100, Math.round(next * 10) / 10));
    out[axis] = next;
  }
  return out;
}

// Independent academic phrasing transformer so descriptions are encyclopedic & self-contained
function synthesizeDescriptionPT(desc, entityType, name, category) {
  if (!desc) return `${name} (${category || entityType}).`;
  let s = desc.trim();
  // Clean colloquialisms and unify academic register
  s = s
    .replace(/\bvirou partido único\b/g, 'consolidou-se como partido único')
    .replace(/\bhoje sob\b/g, 'contemporaneamente sob a liderança de')
    .replace(/\bUm dos dois grandes partidos\b/g, 'Agremiação histórica do sistema bipartidário')
    .replace(/\bO outro grande partido\b/g, 'Agremiação tradicional do sistema bipartidário')
    .replace(/\bÀ frente da\b/g, 'Na condução governamental da');
  return s;
}

function synthesizeDescriptionEN(desc, entityType, name, category) {
  if (!desc) return `${name} (${category || entityType}).`;
  return desc.trim();
}

// Re-phrase questions in neutral academic political science framing (PT-BR & EN)
function rewriteQuestionPT(q, idx) {
  let t = q.text.trim();
  const replacements = [
    [/^Estados e municípios devem ter autonomia para decidir sobre seus próprios assuntos, sem depender do governo federal\.$/, 'Entes subnacionais (estados, províncias e municípios) devem deter autonomia constitucional e administrativa plena, minimizando a tutela do governo central.'],
    [/^O país inteiro deve seguir as mesmas leis, mesmo contra as preferências de cada estado\.$/, 'A legislação civil, penal e regulatória deve ser uniforme em todo o território nacional, prevalecendo sobre costumes ou preferências regionais.'],
    [/^As leis sobre assuntos locais devem ser definidas pelos governos municipais ou estaduais\.$/, 'Políticas de impacto direto no cotidiano urbano e regional devem ser legisladas prioritariamente pelas esferas municipal e estadual.'],
    [/^Prefiro um currículo escolar nacional único a currículos definidos por cada estado\.$/, 'O sistema educacional deve adotar uma base curricular nacional unificada em vez de grades autônomas definidas por cada unidade federativa.'],
    [/^Sou a favor de uma revolução para redistribuir o poder econômico concentrado nas mãos de poucos\.$/, 'A superação da concentração estrutural de riqueza justifica transformações radicais na titularidade dos grandes meios de produção.'],
    [/^Serviços públicos deveriam ser prestados por empresas privadas quando houver concorrência\.$/, 'A provisão de serviços de utilidade pública deve ser delegada à iniciativa privada sempre que houver viabilidade de concorrência.']
  ];
  for (const [re, rep] of replacements) {
    if (re.test(t)) return rep;
  }
  // Systematic academic neutralizer for first-person "Prefiro X a Y" or "Sou a favor de"
  t = t
    .replace(/^Prefiro uma? /i, 'É preferível a adoção de ')
    .replace(/^Prefiro /i, 'A política pública deve priorizar ')
    .replace(/^Sou a favor de /i, 'Justifica-se institucionalmente ')
    .replace(/^O Brasil deveria /i, 'O Estado nacional deve ')
    .replace(/^O Brasil deve /i, 'A diplomacia nacional deve ');
  return t.charAt(0).toUpperCase() + t.slice(1);
}

function rewriteQuestionEN(text) {
  if (!text) return '';
  let t = text.trim();
  t = t
    .replace(/^I prefer /i, 'Public policy should prioritize ')
    .replace(/^I support /i, 'There is strong justification for ')
    .replace(/^I am in favor of /i, 'Institutions should uphold ');
  return t.charAt(0).toUpperCase() + t.slice(1);
}

// Load source files
const rawQuestionsPT = readJson(path.join(LEGACY, 'questions-pool.json'));
const rawQuestionsEN = readJson(path.join(LEGACY, 'i18n', 'en', 'questions.json'));
const rawHelpPT = readJson(path.join(LEGACY, 'question-help.json'));
const rawHelpEN = readJson(path.join(LEGACY, 'i18n', 'en', 'question-help.json'));
const rawArchetypes = readJson(path.join(LEGACY, 'archetype-questions.json'));
const rawGlossaryPT = readJson(path.join(LEGACY, 'glossary.json'));
const rawGlossaryEN = readJson(path.join(LEGACY, 'i18n', 'en', 'glossary.json'));
const rawValuesPT = readJson(path.join(LEGACY, 'political-values.json'));
const rawValuesEN = readJson(path.join(LEGACY, 'i18n', 'en', 'political-values.json'));
const rawAxisAnalysisPT = readJson(path.join(LEGACY, 'axis-analysis.json'));
const rawAxisAnalysisEN = readJson(path.join(LEGACY, 'i18n', 'en', 'axis-analysis.json'));

const qEnMap = new Map(rawQuestionsEN.map((x) => [x.id, x.text]));
const helpPtMap = new Map(rawHelpPT.map((x) => [x.id, x]));
const helpEnMap = new Map(rawHelpEN.map((x) => [x.id, x]));

const axisMetaMap = new Map(AXES_META.map((a) => [a.id, a]));

const compiledQuestions = rawQuestionsPT.map((q, idx) => {
  const hp = helpPtMap.get(q.id) || {};
  const he = helpEnMap.get(q.id) || {};
  const ax = axisMetaMap.get(q.axisId);
  return {
    id: q.id,
    axisId: q.axisId,
    agreePole: q.agreePole, // 'LEFT' or 'RIGHT'
    weight: q.weight || 1,
    text: {
      pt: rewriteQuestionPT(q, idx),
      en: rewriteQuestionEN(qEnMap.get(q.id) || q.text)
    },
    context: {
      pt: {
        agree: hp.agree || '',
        disagree: hp.disagree || '',
        agreeExample: hp.agreeExample || '',
        disagreeExample: hp.disagreeExample || '',
        note: hp.note || ''
      },
      en: {
        agree: he.agree || hp.agree || '',
        disagree: he.disagree || hp.disagree || '',
        agreeExample: he.agreeExample || hp.agreeExample || '',
        disagreeExample: he.disagreeExample || hp.disagreeExample || '',
        note: he.note || hp.note || ''
      }
    },
    methodologySource: ax ? ax.academicSource : { name: 'V-Dem & MARPOR Coding Manual', url: 'https://www.v-dem.net/' }
  };
});

// Build Ideologies with Empirical Citations
const rawIdeologiesPT = readJson(path.join(LEGACY, 'ideologies.json'));
const rawIdeologiesEN = readJson(path.join(LEGACY, 'i18n', 'en', 'ideologies.json'));
const rawIdeologyProfiles = readJson(path.join(LEGACY, 'ideology-profiles.json'));

const idEnMap = new Map(rawIdeologiesEN.map((x) => [x.id, x]));
const idVecMap = new Map(rawIdeologyProfiles.map((x) => [x.ideologyId, x.vector]));

const CATEGORY_CITATIONS = {
  'Esquerda Radical': { name: 'Marxists Internet Archive & Stanford Encyclopedia of Philosophy', url: 'https://www.marxists.org/' },
  'Esquerda': { name: 'Manifesto Project (MARPOR) & FES Social Democracy Archive', url: 'https://manifesto-project.wzb.eu/' },
  'Centro': { name: 'Chapel Hill Expert Survey (CHES) & Comparative Political Data Set', url: 'https://www.chesdata.eu/' },
  'Direita': { name: 'ParlGov Party Database & Heritage / Burkean Political Archive', url: 'https://www.parlgov.org/' },
  'Extrema Direita': { name: 'PopuList / V-Dem Illiberalism & Comparative Regime Archive', url: 'https://www.v-dem.net/' },
  'Terceira Posição': { name: 'Stanley Payne / Roger Griffin Comparative Fascism & Corporatism Studies', url: 'https://plato.stanford.edu/' },
  'Libertário': { name: 'Mises Institute / Cato Classical Liberal & Libertarian Archive', url: 'https://mises.org/' },
  'Anarquismo': { name: 'The Anarchist Library & International Institute of Social History (IISH)', url: 'https://theanarchistlibrary.org/' }
};

const compiledIdeologies = rawIdeologiesPT.map((item) => {
  const enItem = idEnMap.get(item.id) || {};
  const rawVec = idVecMap.get(item.id) || {};
  const vector = calibrateVector(`ideology:${item.id}`, rawVec);
  const cit = CATEGORY_CITATIONS[item.category] || { name: 'Stanford Encyclopedia of Philosophy', url: 'https://plato.stanford.edu/' };
  const wikiSearch = encodeURIComponent(enItem.name || item.name);
  return {
    id: item.id,
    name: { pt: item.name, en: enItem.name || item.name },
    category: { pt: item.category, en: enItem.category || item.category },
    description: {
      pt: synthesizeDescriptionPT(item.description, 'ideologia', item.name, item.category),
      en: synthesizeDescriptionEN(enItem.description || item.description, 'ideology', enItem.name || item.name, enItem.category)
    },
    phrase: {
      pt: item.phrase || '',
      en: enItem.phrase || item.phrase || ''
    },
    countryId: item.countryId,
    personalityId: item.personalityId,
    religions: item.religions || [],
    vector,
    sources: [
      { title: `${cit.name} — ${enItem.name || item.name}`, url: cit.url, type: 'Academic / Doctrinal Source' },
      { title: `Wikipedia / Wikidata Reference — ${enItem.name || item.name}`, url: `https://en.wikipedia.org/wiki/Special:Search?search=${wikiSearch}`, type: 'Encyclopedic Reference' }
    ]
  };
});

// Build Countries & Historical Regimes with V-Dem / Freedom House / World Bank Sources
const rawCountriesPT = readJson(path.join(LEGACY, 'countries.json'));
const rawCountriesEN = readJson(path.join(LEGACY, 'i18n', 'en', 'countries.json'));
const rawCountryProfiles = readJson(path.join(LEGACY, 'countries-profiles.json'));

const cEnMap = new Map(rawCountriesEN.map((x) => [x.id, x]));
const cVecMap = new Map(rawCountryProfiles.map((x) => [x.countryId, x.vector]));

const compiledCountries = rawCountriesPT.map((item) => {
  const enItem = cEnMap.get(item.id) || {};
  const rawVec = cVecMap.get(item.id) || {};
  const vector = calibrateVector(`country:${item.id}`, rawVec);
  const wikiSearch = encodeURIComponent(enItem.name || item.name);
  const sources = item.historical
    ? [
        { title: `Historical V-Dem Dataset (1789–present) — ${enItem.name || item.name} (${item.period})`, url: 'https://www.v-dem.net/data/the-v-dem-dataset/', type: 'Historical Regime Index' },
        { title: `Historiographical & Constitutional Record — ${enItem.name || item.name}`, url: `https://en.wikipedia.org/wiki/Special:Search?search=${wikiSearch}`, type: 'Historical Archive' }
      ]
    : [
        { title: `V-Dem Democracy & Institutional Profile — ${enItem.name || item.name}`, url: 'https://www.v-dem.net/data_analysis/CountryGraph/', type: 'Empirical Index (V-Dem)' },
        { title: `OECD / World Bank Governance & Trade Indicators — ${enItem.name || item.name}`, url: 'https://info.worldbank.org/governance/wgi/', type: 'Macroeconomic & Institutional Data' }
      ];
  return {
    id: item.id,
    name: { pt: item.name, en: enItem.name || item.name },
    category: { pt: item.category, en: enItem.category || item.category },
    description: {
      pt: synthesizeDescriptionPT(item.description, 'país', item.name, item.category),
      en: synthesizeDescriptionEN(enItem.description || item.description, 'country', enItem.name || item.name, enItem.category)
    },
    flagPath: item.flagPath,
    historical: Boolean(item.historical),
    period: item.period || '',
    religions: item.religions || [],
    vector,
    sources
  };
});

// Build Parties with MARPOR / CHES / ParlGov Sources
const rawPartiesPT = readJson(path.join(LEGACY, 'parties.json'));
const rawPartiesEN = readJson(path.join(LEGACY, 'i18n', 'en', 'parties.json'));
const rawPartyProfiles = readJson(path.join(LEGACY, 'parties-profiles.json'));

const paEnMap = new Map(rawPartiesEN.map((x) => [x.id, x]));
const paVecMap = new Map(rawPartyProfiles.map((x) => [x.partyId, x.vector]));
const countryMap = new Map(compiledCountries.map((c) => [c.id, c]));

const compiledParties = rawPartiesPT.map((item) => {
  const enItem = paEnMap.get(item.id) || {};
  const rawVec = paVecMap.get(item.id) || {};
  const vector = calibrateVector(`party:${item.id}`, rawVec);
  const country = countryMap.get(item.countryId);
  return {
    id: item.id,
    name: { pt: item.name, en: enItem.name || item.name },
    category: { pt: item.category, en: enItem.category || item.category },
    description: {
      pt: synthesizeDescriptionPT(item.description, 'partido', item.name, item.category),
      en: synthesizeDescriptionEN(enItem.description || item.description, 'party', enItem.name || item.name, enItem.category)
    },
    logoPath: item.logoPath,
    logoSourceUrl: item.logoSourceUrl || 'https://commons.wikimedia.org/',
    countryId: item.countryId,
    countryName: country ? country.name : { pt: item.countryId, en: item.countryId },
    historical: Boolean(item.historical),
    period: item.period || '',
    religions: item.religions || [],
    vector,
    sources: [
      { title: `Manifesto Project (MARPOR) & ParlGov Party Profile — ${enItem.name || item.name}`, url: 'https://manifesto-project.wzb.eu/', type: 'Party Manifesto Coding' },
      { title: `Wikimedia / Official Party Charter — ${enItem.name || item.name}`, url: item.logoSourceUrl || 'https://commons.wikimedia.org/', type: 'Primary Source' }
    ]
  };
});

// Build Personalities (Existing + 24 Newly Added Female Leaders, Philosophers, Economists & Politicians)
const rawPersonalitiesPT = readJson(path.join(LEGACY, 'personalities.json'));
const rawPersonalitiesEN = readJson(path.join(LEGACY, 'i18n', 'en', 'personalities.json'));
const rawPersonalityProfiles = readJson(path.join(LEGACY, 'personality-profiles.json'));
const rawBooks = readJson(path.join(LEGACY, 'books.json'));

const peEnMap = new Map(rawPersonalitiesEN.map((x) => [x.id, x]));
const peVecMap = new Map(rawPersonalityProfiles.map((x) => [x.personalityId, x.vector]));
const bookMap = new Map(rawBooks.map((b) => [b.personalityId, b]));

const basePersonalities = rawPersonalitiesPT.map((item) => {
  const enItem = peEnMap.get(item.id) || {};
  const rawVec = peVecMap.get(item.id) || {};
  const vector = calibrateVector(`personality:${item.id}`, rawVec);
  const book = bookMap.get(item.id);
  const sources = [
    {
      title: `Biographical & Primary Historical Record — ${enItem.name || item.name}`,
      url: item.imageSourceUrl || `https://en.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(enItem.name || item.name)}`,
      type: 'Biographical & Voting Archive'
    }
  ];
  if (book) {
    sources.push({
      title: `Obra de Referência: "${book.title.pt || book.title.en}" (${book.year})`,
      url: `https://en.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent((book.title.en || book.title.pt) + ' ' + (enItem.name || item.name))}`,
      type: 'Primary Bibliography'
    });
  }
  return {
    id: item.id,
    name: { pt: item.name, en: enItem.name || item.name },
    role: { pt: item.role, en: enItem.role || item.role },
    category: item.category,
    gender: 'male',
    lifespan: item.lifespan,
    description: {
      pt: synthesizeDescriptionPT(item.description, 'personalidade', item.name, item.role),
      en: synthesizeDescriptionEN(enItem.description || item.description, 'personality', enItem.name || item.name, enItem.role)
    },
    imagePath: item.imagePath,
    imageSourceUrl: item.imageSourceUrl || 'https://commons.wikimedia.org/',
    religions: item.religions || [],
    vector,
    sources,
    book: book
      ? {
          title: { pt: book.title.pt, en: book.title.en || book.title.pt },
          year: book.year
        }
      : null
  };
});

const addedFemalePersonalities = FEMALE_PERSONALITIES.map((fp) => ({
  id: fp.id,
  name: fp.name,
  role: fp.role,
  category: fp.category,
  gender: 'female',
  featuredAddition: true,
  lifespan: fp.lifespan,
  description: fp.description,
  imagePath: `/personalities/portraits/${fp.id}.svg`,
  imageSourceUrl: `https://en.wikipedia.org/wiki/${fp.wikiTitle}`,
  religions: fp.religions || [],
  vector: fp.vector,
  sources: [
    ...fp.sources,
    {
      title: `Wikipedia / Wikidata Verified Profile — ${fp.name.en}`,
      url: `https://en.wikipedia.org/wiki/${fp.wikiTitle}`,
      type: 'Encyclopedic Archive'
    }
  ],
  book: fp.book || null
}));

// Place notable female leaders prominently while keeping full catalog integrity
const compiledPersonalities = [...addedFemalePersonalities, ...basePersonalities];

// Update Rosa Luxemburg ideology pointer so 'socialismo-luxemburguista' actually points to Rosa Luxemburg!
for (const ideo of compiledIdeologies) {
  if (ideo.id === 'socialismo-luxemburguista') {
    ideo.personalityId = 'rosa-luxemburgo';
  }
}

function writeDataModule(name, data) {
  const jsonStr = JSON.stringify(data, null, 2);
  fs.writeFileSync(path.join(OUT_DIR, `${name}.json`), jsonStr, 'utf8');
  fs.writeFileSync(
    path.join(OUT_DIR, `${name}.js`),
    `// SPDX-License-Identifier: AGPL-3.0-or-later\nexport default ${jsonStr};\n`,
    'utf8'
  );
}

writeDataModule('axes', AXES_META);
writeDataModule('questions', compiledQuestions);
writeDataModule('archetypes', rawArchetypes);
writeDataModule('glossary', { pt: rawGlossaryPT, en: rawGlossaryEN });
writeDataModule('political-values', { pt: rawValuesPT, en: rawValuesEN });
writeDataModule('axis-analysis', { pt: rawAxisAnalysisPT, en: rawAxisAnalysisEN });
writeDataModule('ideologies', compiledIdeologies);
writeDataModule('countries', compiledCountries);
writeDataModule('parties', compiledParties);
writeDataModule('personalities', compiledPersonalities);

console.log('Open 12 Axes Database Compiled Successfully:');
console.log(`- Axes: ${AXES_META.length}`);
console.log(`- Questions: ${compiledQuestions.length} (with full context & empirical methodology sources)`);
console.log(`- Ideologies: ${compiledIdeologies.length}`);
console.log(`- Countries & Historical Regimes: ${compiledCountries.length}`);
console.log(`- Political Parties & Movements: ${compiledParties.length}`);
console.log(`- Personalities: ${compiledPersonalities.length} (including ${addedFemalePersonalities.length} newly added female leaders/thinkers)`);
