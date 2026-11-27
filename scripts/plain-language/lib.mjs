// Métricas de legibilidade e limites de linguagem simples para o quiz do Polus (português do Brasil).
//
// FRE-PT = Flesch adaptado ao português (Martins et al., 1996):
//   248.835 - 1.015 * (palavras/frases) - 84.6 * (sílabas/palavras)
// Faixas: 75-100 muito fácil | 50-75 fácil | 25-50 difícil | 0-25 muito difícil.
// A contagem de sílabas é heurística: serve para comparar antes/depois e barrar texto difícil,
// não para dar nota absoluta. O teste de verdade é humano (ver RULES.md).
//
// SPDX-License-Identifier: AGPL-3.0-or-later

const STRONG = 'aeoáàâãéêóôõ';
const WEAK = 'iuíúü';
const VOWELS = STRONG + WEAK;

export function syllables(rawWord) {
  let w = rawWord.toLowerCase().replace(/[^a-záàâãéêíóôõúüç]/g, '');
  if (!w) return 0;
  w = w.replace(/q(u)([eiéêí])/g, 'q$2').replace(/g(u)([eiéêí])/g, 'g$2');
  let count = 0;
  const groups = w.match(new RegExp(`[${VOWELS}]+`, 'g')) || [];
  for (const g of groups) {
    let n = 1;
    for (let i = 1; i < g.length; i++) {
      const a = g[i - 1];
      const b = g[i];
      const hiatus = (STRONG.includes(a) && STRONG.includes(b)) || (STRONG.includes(a) && 'íú'.includes(b));
      if (hiatus) n++;
    }
    count += n;
  }
  return Math.max(1, count);
}

export function tokenizeWords(text) {
  return (text.match(/[A-Za-zÀ-ÿ]+(?:-[A-Za-zÀ-ÿ]+)*/g) || []).filter(Boolean);
}

export function countSentences(text) {
  const parts = text.split(/[.!?]+(?:\s+|$)/).map((s) => s.trim()).filter((s) => /[A-Za-zÀ-ÿ]/.test(s));
  return Math.max(1, parts.length);
}

export function analyze(text) {
  const words = tokenizeWords(text);
  const sentences = countSentences(text);
  const syl = words.reduce((s, w) => s + syllables(w), 0);
  const nw = Math.max(1, words.length);
  const wps = nw / sentences;
  const spw = syl / nw;
  const fre = 248.835 - 1.015 * wps - 84.6 * spw;
  return {
    words: words.length,
    sentences,
    wordsPerSentence: wps,
    syllablesPerWord: spw,
    fre,
    longWords: words.filter((w) => syllables(w) >= 4).map((w) => w.toLowerCase()),
    commas: (text.match(/,/g) || []).length
  };
}

export const NEGATION_RE = /\b(não|nunca|nenhum|nenhuma|ninguém|nada|jamais|sem|nem)\b/gi;

// Português burocrático/acadêmico que não deve aparecer. Quando o conceito for necessário,
// explique com palavras do dia a dia (ex.: "impostos", "regras", "o país decidir sozinho").
export const FORMAL_TERMS = [
  'tributo', 'tributos', 'tributação', 'tributário', 'tributária', 'alíquota', 'alíquotas',
  'déficit', 'superávit', 'fiscal', 'fiscais', 'extrafiscal', 'orçamentário', 'orçamentária',
  'soberania', 'soberano', 'soberana', 'soberanista', 'multilateral', 'multilaterais', 'multilateralismo',
  'supranacional', 'supranacionais', 'subnacional', 'subnacionais', 'federativo', 'federativa', 'federativos',
  'garantismo', 'focalização', 'moratória', 'moratórias', 'inocuidade', 'mandado', 'dissuasão',
  'extrativismo', 'laicidade', 'pluralismo', 'hegemonia', 'hegemônico', 'protecionismo', 'protecionista',
  'precaução', 'proporcionalidade', 'isonomia', 'equidade', 'paradigma',
  'ostensiva', 'ostensivo', 'prevalecer', 'deliberado', 'deliberada', 'deliberadamente',
  'concomitante', 'concomitantemente', 'prerrogativa', 'prerrogativas', 'autarquia', 'autarquias',
  'jurisdição', 'jurisdições', 'ordenamento', 'infraconstitucional', 'constitucionalidade',
  'monopólio', 'monopólios', 'oligopólio', 'commodities', 'stakeholders', 'compliance', 'accountability',
  'mitigação', 'mitigar', 'vulneráveis', 'vulnerabilidade', 'mecanismo', 'mecanismos',
  'dispositivo', 'dispositivos', 'instrumento', 'instrumentos', 'exógeno', 'endógeno',
  'transversal', 'transversais', 'sistêmico', 'sistêmicos', 'sistêmica', 'algorítmico', 'algorítmicos', 'algorítmica',
  'biotecnologia', 'nanomateriais', 'nanotecnologia', 'rejeitos', 'radioativos',
  'debate-se', 'discute-se', 'regulação', 'regulatória', 'regulatório', 'regulatórias', 'regulatórios',
  'isenção', 'isenções', 'licenciamento', 'descriminalização', 'vinculante', 'vinculantes', 'ingerência',
  'subsidiariedade', 'superpotência', 'salvaguarda', 'salvaguardas', 'autodisciplina', 'autoexpressão',
  'harmonizado', 'harmonizados', 'harmonizada', 'harmonizadas', 'satelital', 'intergeracional',
  'homoafetivas', 'homoafetivo', 'cadeia produtiva', 'cadeias produtivas', 'inteligência estratégica'
];

export function formalHits(text) {
  const low = text.toLowerCase();
  return FORMAL_TERMS.filter((t) =>
    new RegExp(`(^|[^a-záàâãéêíóôõúç-])${t.replace(/[-]/g, '\\-')}([^a-záàâãéêíóôõúç-]|$)`, 'i').test(low)
  );
}

// Termos presos a um país: não podem aparecer no texto da pergunta (regra do teste da fase 3).
export const COUNTRY_LOCKED_RE = /\b(SUS|STF|CLT|Brasília|Congresso Nacional|governo federal|estados e municípios|Brasil|brasileiro|reais)\b/i;

// Limites por campo. FAIL = reprova. WARN = revisar com atenção.
// minFre/warnFre são menores nos exemplos e contextos porque nomes de países pesam na contagem.
export const LIMITS = {
  q:          { maxWords: 20, warnWords: 16, minFre: 40, warnFre: 55, maxCommas: 2, maxSentences: 1 },
  plain:      { maxWords: 26, warnWords: 22, minFre: 30, warnFre: 45, maxSentences: 2 },
  analogy:    { maxWords: 28, warnWords: 24, minFre: 35, warnFre: 50, maxSentences: 2 },
  agree:      { maxWords: 22, warnWords: 18, minFre: 30, warnFre: 45, maxSentences: 2 },
  disagree:   { maxWords: 22, warnWords: 18, minFre: 30, warnFre: 45, maxSentences: 2 },
  agreeEx:    { maxWords: 18, warnWords: 14, minFre: 15, warnFre: 30, maxSentences: 2 },
  disagreeEx: { maxWords: 18, warnWords: 14, minFre: 15, warnFre: 30, maxSentences: 2 },
  note:       { maxWords: 22, warnWords: 18, minFre: 30, warnFre: 45, maxSentences: 2 },
  ctx:        { maxWords: 28, warnWords: 24, minFre: 20, warnFre: 35, maxSentences: 2 },
  dilPrompt:  { maxWords: 22, warnWords: 18, minFre: 30, warnFre: 45, maxSentences: 2 },
  dilTitle:   { maxWords: 12, warnWords: 10, minFre: 30, warnFre: 45, maxSentences: 1 },
  dilLine:    { maxWords: 18, warnWords: 15, minFre: 30, warnFre: 45, maxSentences: 2 },
  archQ:      { maxWords: 12, warnWords: 10, minFre: 30, warnFre: 45, maxSentences: 1 },
  archOpt:    { maxWords: 9,  warnWords: 7,  minFre: 20, warnFre: 40, maxSentences: 1 }
};

// Médias mínimas esperadas no conjunto inteiro (modo --corpus).
export const MEAN_FRE_TARGET = {
  q: 55, plain: 45, analogy: 50, agree: 45, disagree: 45, agreeEx: 30, disagreeEx: 30, note: 45,
  ctx: 35, dilPrompt: 45, dilTitle: 45, dilLine: 45, archQ: 45, archOpt: 40
};

// Campos em que a palavra "Estado" (governo) é proibida: confunde com "estado" (unidade do país).
const NO_CAPITAL_ESTADO = new Set(['q', 'plain', 'analogy', 'agree', 'disagree', 'note', 'dilPrompt', 'dilTitle', 'dilLine', 'archQ', 'archOpt']);

export function checkText(field, text) {
  const L = LIMITS[field];
  const fails = [];
  const warns = [];
  if (typeof text !== 'string' || !text.trim()) return { fails: ['vazio'], warns, a: null };
  const a = analyze(text);
  if (a.words > L.maxWords) fails.push(`${a.words} palavras (máx ${L.maxWords})`);
  else if (a.words > L.warnWords) warns.push(`${a.words} palavras (ideal ≤ ${L.warnWords})`);
  if (L.maxSentences && a.sentences > L.maxSentences) fails.push(`${a.sentences} frases (máx ${L.maxSentences})`);
  if (a.fre < L.minFre) fails.push(`FRE ${a.fre.toFixed(0)} (mín ${L.minFre})`);
  else if (a.fre < L.warnFre) warns.push(`FRE ${a.fre.toFixed(0)} (ideal ≥ ${L.warnFre})`);
  if (L.maxCommas !== undefined && a.commas > L.maxCommas) fails.push(`${a.commas} vírgulas (máx ${L.maxCommas})`);
  const formal = formalHits(text);
  if (formal.length) fails.push(`termo difícil: ${formal.join(', ')}`);
  if (/—/.test(text) || /(?<!\d)–(?!\d)/.test(text)) fails.push('travessão (— ou –): use ponto ou vírgula');
  if (/\.\.\.|…/.test(text)) fails.push('reticências');
  if (field === 'q') {
    if (/[()]/.test(text)) fails.push('parênteses na pergunta');
    if (/;/.test(text)) fails.push('ponto e vírgula na pergunta');
    if (/\//.test(text)) fails.push('barra (/) na pergunta');
    if (COUNTRY_LOCKED_RE.test(text)) fails.push('termo preso a um país na pergunta');
  } else {
    if (/[()]/.test(text)) warns.push('parênteses');
    if (/;/.test(text)) warns.push('ponto e vírgula');
    if (/\//.test(text) && field !== 'agreeEx' && field !== 'disagreeEx' && field !== 'ctx') warns.push('barra (/)');
  }
  if (/\be\/ou\b/i.test(text)) warns.push('"e/ou"');
  // Negação confunde quem lê rápido ("concordo" com uma frase negativa vira "discordo" sem querer).
  // Vale para o que a pessoa precisa decifrar para responder. Exemplos reais, contextos e a dica
  // "vale lembrar" (que existe justamente para dizer o que a pergunta NÃO pergunta) ficam de fora.
  if (!['agreeEx', 'disagreeEx', 'ctx', 'note'].includes(field)) {
    const negs = text.match(NEGATION_RE) || [];
    if (negs.length >= 2) fails.push(`várias negações (${negs.join(', ')}): reescreva de forma afirmativa`);
    else if (negs.length === 1) warns.push(`negação ("${negs[0]}")`);
  }
  if (NO_CAPITAL_ESTADO.has(field) && /\bEstado\b/.test(text.replace(/Estados Unidos/g, ''))) {
    fails.push('"Estado" com E maiúsculo: escreva "governo" (confunde com estado do país)');
  }
  if (field === 'plain' && /^\s*Pergunta se\b/i.test(text)) fails.push('começa com "Pergunta se" (fórmula repetida)');
  return { fails, warns, a };
}

export function mean(arr) {
  return arr.length ? arr.reduce((x, y) => x + y, 0) / arr.length : 0;
}

export function pct(n, d) {
  return d ? Math.round((n / d) * 1000) / 10 : 0;
}
