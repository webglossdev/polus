/**
 * Open 12 Axes — Interactive Client-Side Engine & UI Controller
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import {
  AXES,
  ARCHETYPES,
  GLOSSARY,
  IDEOLOGIES,
  COUNTRIES,
  PARTIES,
  PERSONALITIES,
  initWasmEngine,
  isWasmActive,
  selectQuestionsForMode,
  computeUserAxes,
  buildFullOpenReport,
  encodeVectorToHash,
  decodeVectorFromHash,
  buildAxesFromVector,
  computeAffinity12D
} from './engine/open12axesEngine.js';
import { UI_STRINGS } from './data/uiStrings.js';
import {
  renderPolarRoseSvg,
  renderRadarSvg,
  renderCompassSvg,
  downloadReportCardPng
} from './components/charts.js';

const STORAGE_KEY = 'open12axes.state.v2';

const HERO_SAMPLE_VECTORS = [
  {
    id: 'nordic-social-democracy',
    tag: { pt: 'EXEMPLO · SOCIAL-DEMOCRACIA', en: 'SAMPLE · SOCIAL DEMOCRACY' },
    vector: {
      estrutura: 58, representacao: 91, poder: 32, imigracao: 28,
      diplomacia: 24, intervencao: 68, economia: 68, controle: 64,
      comercio: 36, religiao: 82, moral: 84, tecnologia: 66
    }
  },
  {
    id: 'classical-liberalism',
    tag: { pt: 'EXEMPLO · LIBERALISMO CLÁSSICO', en: 'SAMPLE · CLASSICAL LIBERALISM' },
    vector: {
      estrutura: 78, representacao: 86, poder: 18, imigracao: 34,
      diplomacia: 32, intervencao: 70, economia: 14, controle: 12,
      comercio: 14, religiao: 74, moral: 70, tecnologia: 82
    }
  },
  {
    id: 'luxemburgist-council',
    tag: { pt: 'EXEMPLO · SOCIALISMO DEMOCRÁTICO', en: 'SAMPLE · DEMOCRATIC SOCIALISM' },
    vector: {
      estrutura: 72, representacao: 90, poder: 16, imigracao: 12,
      diplomacia: 12, intervencao: 82, economia: 92, controle: 84,
      comercio: 60, religiao: 90, moral: 88, tecnologia: 58
    }
  }
];

const state = {
  lang: 'pt',
  theme: 'light',
  view: 'home', // 'home' | 'quiz' | 'results' | 'catalogs' | 'compare' | 'methodology'
  mobileMenuOpen: false,
  deckIndex: 0,
  resultChartMode: 'rose', // 'rose' | 'radar'
  quizMode: 'short',
  quizQuestions: [],
  currentIndex: 0,
  inArchetypes: false,
  archetypeIndex: 0,
  answers: {},
  archetypeAnswers: {},
  autoAdvance: true,
  openGlossaryId: null,
  religionFilter: 'all',
  genderFilter: 'all',
  showLiveSimulator: false,
  customVector: null,
  cabinetOverrides: {}, // seatKey -> personalityId
  catalogTab: 'women', // 'women' | 'personalities' | 'ideologies' | 'countries' | 'parties'
  catalogCategoryFilter: 'all',
  catalogQuery: '',
  compareLeftId: 'personality:rosa-luxemburgo',
  compareRightId: 'personality:margaret-thatcher',
  copyFeedback: false
};

let deckTimer = null;
let heroDeckCache = null;

function getHeroDeckCards() {
  if (heroDeckCache && heroDeckCache.lang === state.lang) {
    return heroDeckCache.cards;
  }
  const cards = HERO_SAMPLE_VECTORS.map((sample) => {
    const axes = buildAxesFromVector(sample.vector, state.lang);
    const rep = buildFullOpenReport(axes, { lang: state.lang });
    return {
      id: sample.id,
      tag: sample.tag[state.lang] || sample.tag.pt,
      vector: sample.vector,
      axes,
      topIdeology: rep.topIdeology,
      topCountry: rep.topCountry,
      topPersonality: rep.topPersonality
    };
  });
  heroDeckCache = { lang: state.lang, cards };
  return cards;
}

function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed.lang) state.lang = parsed.lang;
      if (parsed.theme) state.theme = parsed.theme;
      if (parsed.answers && typeof parsed.answers === 'object') state.answers = parsed.answers;
      if (parsed.archetypeAnswers && typeof parsed.archetypeAnswers === 'object') {
        state.archetypeAnswers = parsed.archetypeAnswers;
      }
      if (parsed.quizMode) state.quizMode = parsed.quizMode;
    }
  } catch {
    // ignore storage restriction
  }

  const decoded = decodeVectorFromHash(window.location.hash);
  if (decoded) {
    state.customVector = decoded.vector;
    state.view = 'results';
  }
}

function saveState() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        lang: state.lang,
        theme: state.theme,
        answers: state.answers,
        archetypeAnswers: state.archetypeAnswers,
        quizMode: state.quizMode
      })
    );
  } catch {
    // ignore storage restriction
  }
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderSourcesList(sources = [], s) {
  if (!sources || sources.length === 0) return '';
  const chips = sources
    .map(
      (src) => `
      <a class="o12-source-link" href="${escapeHtml(src.url)}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(src.type || '')}">
        <span aria-hidden="true">↗</span>
        <span>${escapeHtml(src.title)}</span>
      </a>`
    )
    .join('');
  return `
    <div class="o12-sources-drawer">
      <span class="o12-sources-title">${escapeHtml(s.sourcesLabel)}</span>
      ${chips}
    </div>
  `;
}

function getCurrentAxes() {
  if (state.customVector) {
    return buildAxesFromVector(state.customVector, state.lang);
  }
  if (Object.keys(state.answers).length > 0) {
    return computeUserAxes(state.answers, state.archetypeAnswers, state.lang);
  }
  return buildAxesFromVector(HERO_SAMPLE_VECTORS[0].vector, state.lang);
}

function renderArrowSvg() {
  return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg>`;
}

function renderNavbar(s) {
  const wasmTxt = isWasmActive() ? 'WASM SIMD' : '12D Core';
  const items = [
    { view: 'home', label: s.navHome },
    { view: 'quiz', label: s.navQuiz },
    { view: 'results', label: s.navResults },
    { view: 'catalogs', label: s.navCatalogs },
    { view: 'compare', label: s.navCompare },
    { view: 'methodology', label: s.navMethodology }
  ];

  const desktopPills = items
    .map(
      (it) => `
      <button type="button" class="o12-nav-pill ${state.view === it.view ? 'is-active' : ''}" data-action="nav" data-view="${it.view}">
        ${escapeHtml(it.label)}
      </button>`
    )
    .join('');

  const mobileLinks = items
    .map(
      (it) => `
      <button type="button" class="o12-nav-pill ${state.view === it.view ? 'is-active' : ''}" style="text-align:left;width:100%;" data-action="nav" data-view="${it.view}">
        ${escapeHtml(it.label)}
      </button>`
    )
    .join('');

  return `
    <div class="o12-nav-wrap">
      <nav class="o12-island-nav" aria-label="Primary Navigation">
        <button type="button" class="o12-brand" data-action="nav" data-view="home">
          <div class="o12-brand-mark" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8">
              <circle cx="12" cy="12" r="9" stroke-opacity="0.45" stroke-dasharray="2 2"/>
              <path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4" stroke-opacity="0.7"/>
              <circle cx="12" cy="12" r="2.6" fill="#e08b67" stroke="none"/>
            </svg>
          </div>
          <div class="o12-brand-copy">
            <span class="o12-brand-name">${escapeHtml(s.brandTitle)}</span>
            <span class="o12-brand-badge">${escapeHtml(s.licenseBadge)} · ${wasmTxt}</span>
          </div>
        </button>

        <div class="o12-nav-links">
          ${desktopPills}
        </div>

        <div class="o12-nav-actions">
          <button type="button" class="o12-icon-toggle" data-action="toggle-lang" aria-label="Switch language">
            ${state.lang === 'pt' ? 'PT → EN' : 'EN → PT'}
          </button>
          <button type="button" class="o12-icon-toggle" data-action="toggle-theme" aria-label="Toggle theme">
            ${state.theme === 'dark' ? '☀' : '☾'}
          </button>
          <button type="button" class="o12-hamburger ${state.mobileMenuOpen ? 'is-open' : ''}" data-action="toggle-mobile-menu" aria-label="Menu" aria-expanded="${state.mobileMenuOpen}">
            <span></span>
            <span></span>
          </button>
        </div>
      </nav>

      <div class="o12-mobile-drawer ${state.mobileMenuOpen ? 'is-open' : ''}">
        ${mobileLinks}
      </div>
    </div>
  `;
}

function renderHomeView(s) {
  const answeredCount = Object.keys(state.answers).length;
  const resumeBanner =
    answeredCount > 0
      ? `
      <div class="doppel-bezel" style="margin-bottom:24px;border-color:var(--accent-jade);">
        <div class="doppel-core" style="flex-direction:row;align-items:center;justify-content:space-between;flex-wrap:wrap;background:var(--accent-jade-soft);">
          <div>
            <span class="o12-eyebrow-pill is-jade">${state.lang === 'en' ? 'LOCAL SESSION SAVED' : 'PROGRESSO LOCAL SALVO'}</span>
            <h3 style="margin-top:6px;font-family:var(--font-display);font-size:1.1rem;">
              ${state.lang === 'en' ? `${answeredCount} statements answered on this device` : `${answeredCount} questões respondidas neste navegador`}
            </h3>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <button type="button" class="btn-island is-jade" data-action="nav" data-view="results">
              <span>${state.lang === 'en' ? 'Open My Report' : 'Abrir Meu Relatório'}</span>
              <span class="btn-orb">${renderArrowSvg()}</span>
            </button>
            <button type="button" class="btn-island is-plain" data-action="clear-session">
              ${state.lang === 'en' ? 'Reset' : 'Reiniciar'}
            </button>
          </div>
        </div>
      </div>`
      : '';

  const formatsHtml = s.formats
    .map(
      (f) => `
      <button type="button" class="o12-format-card ${f.featured ? 'is-featured' : ''}" data-action="start-quiz" data-mode="${f.id}">
        <span class="o12-format-count">${escapeHtml(f.count)}</span>
        <span class="o12-format-name">${escapeHtml(f.name)}</span>
        <span class="o12-format-meta">${escapeHtml(f.meta)}</span>
      </button>`
    )
    .join('');

  const proofHtml = s.heroProof.map((item) => `<span><i></i>${escapeHtml(item)}</span>`).join('');

  // Skiper-style Interactive Stacked Hero Deck
  const deckCards = getHeroDeckCards();
  const deckStackHtml = deckCards
    .map((card, i) => {
      const layer = (i - state.deckIndex + deckCards.length) % deckCards.length;
      const topPers = card.topPersonality;
      const topCty = card.topCountry;
      const topIdeo = card.topIdeology;
      return `
        <article class="o12-deck-card" data-layer="${layer}" data-action="cycle-deck" style="cursor:pointer;">
          <div class="o12-deck-core">
            <div class="o12-deck-top">
              <div>
                <span class="o12-eyebrow-pill is-coral">${escapeHtml(card.tag)}</span>
                <h3 style="font-family:var(--font-display);font-size:clamp(1.4rem,2.4vw,1.9rem);line-height:1.1;margin-top:8px;letter-spacing:-0.025em;">
                  ${escapeHtml(topIdeo?.displayName || '-')}
                </h3>
                <div style="font-size:0.82rem;color:var(--ink-secondary);margin-top:2px;">
                  ${escapeHtml(topIdeo?.displayCategory || '')}
                </div>
              </div>
              <div class="o12-ring-gauge" style="--pct:${topIdeo?.compatibility || 85};">
                <div class="o12-ring-inner">
                  <strong>${Math.round(topIdeo?.compatibility || 85)}%</strong>
                  <small>match</small>
                </div>
              </div>
            </div>

            <div class="o12-deck-mid">
              <div>${renderPolarRoseSvg(card.axes, 168)}</div>
              <div style="display:flex;flex-direction:column;gap:10px;min-width:0;">
                ${card.axes
                  .slice(0, 4)
                  .map(
                    (ax) => `
                  <div>
                    <div style="display:flex;justify-content:space-between;font-size:0.74rem;font-weight:600;margin-bottom:3px;font-variant-numeric:tabular-nums;">
                      <span>${escapeHtml(ax.dominantPole)}</span>
                      <span style="font-family:var(--font-mono);color:var(--ink-muted);">${Math.max(ax.leftPercent, ax.rightPercent).toFixed(0)}%</span>
                    </div>
                    <div style="height:6px;border-radius:99px;background:var(--bg-muted);overflow:hidden;">
                      <div style="height:100%;width:${Math.max(ax.leftPercent, ax.rightPercent)}%;background:${ax.leftPercent >= 50 ? ax.leftColor : ax.rightColor};border-radius:99px;"></div>
                    </div>
                  </div>`
                  )
                  .join('')}
              </div>
            </div>

            <div class="o12-deck-footer">
              <div style="display:flex;align-items:center;gap:10px;min-width:0;">
                ${
                  topPers?.imagePath
                    ? `<img class="o12-portrait" style="width:42px;height:42px;border-radius:11px;" src="${escapeHtml(topPers.imagePath)}" alt="${escapeHtml(topPers.displayName)}" />`
                    : ''
                }
                <div style="min-width:0;">
                  <div style="font-size:0.74rem;font-family:var(--font-mono);color:var(--ink-muted);">${state.lang === 'en' ? 'NEAREST MATCH' : 'PERFIL PRÓXIMO'}</div>
                  <div style="font-size:0.84rem;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                    ${escapeHtml(topPers?.displayName || '-')} · ${escapeHtml(topCty?.displayName || '-')}
                  </div>
                </div>
              </div>
              <button type="button" class="btn-chip" data-action="inspect-sample" data-sample-idx="${i}">
                ${escapeHtml(s.heroDeckOpenBtn)} →
              </button>
            </div>
          </div>
        </article>`;
    })
    .join('');

  const deckDots = deckCards
    .map(
      (_, i) =>
        `<button type="button" class="o12-deck-dot ${i === state.deckIndex ? 'is-active' : ''}" data-action="set-deck" data-deck="${i}" aria-label="Sample ${i + 1}"></button>`
    )
    .join('');

  const pledgeBento = s.openPledgeCards
    .map(
      (c) => `
      <div class="doppel-bezel is-interactive ${c.span}" data-reveal>
        <div class="doppel-core">
          <span class="o12-eyebrow-pill">${escapeHtml(c.tag)}</span>
          <h4 style="font-family:var(--font-display);font-size:1.18rem;font-weight:700;letter-spacing:-0.015em;">
            ${escapeHtml(c.title)}
          </h4>
          <p style="font-size:0.92rem;color:var(--ink-secondary);">${escapeHtml(c.desc)}</p>
        </div>
      </div>`
    )
    .join('');

  const axesCards = AXES.map((ax) => {
    const label = ax.label[state.lang] || ax.label.pt;
    const left = ax.leftPole[state.lang] || ax.leftPole.pt;
    const right = ax.rightPole[state.lang] || ax.rightPole.pt;
    const sum = ax.summary[state.lang] || ax.summary.pt;
    return `
      <div class="doppel-bezel is-interactive" data-reveal>
        <div class="doppel-core">
          <div class="o12-axis-head">
            <span class="o12-axis-code">${escapeHtml(ax.code)}</span>
            <span style="font-size:0.74rem;color:var(--ink-muted);">${escapeHtml(ax.categoryLabel[state.lang] || ax.categoryLabel.pt)}</span>
          </div>
          <h4 style="font-family:var(--font-display);font-size:1.06rem;font-weight:700;">${escapeHtml(label)}</h4>
          <div style="display:flex;justify-content:space-between;font-size:0.76rem;font-weight:700;gap:8px;">
            <span style="color:${ax.leftColor};">◀ ${escapeHtml(left)}</span>
            <span style="color:${ax.rightColor};text-align:right;">${escapeHtml(right)} ▶</span>
          </div>
          <p style="font-size:0.86rem;color:var(--ink-secondary);">${escapeHtml(sum)}</p>
          ${renderSourcesList([{ title: ax.academicSource.name, url: ax.academicSource.url, type: 'Academic Index' }], s)}
        </div>
      </div>`;
  }).join('');

  return `
    ${resumeBanner}
    <section class="o12-hero-grid">
      <div>
        <span class="o12-eyebrow-pill is-jade">${escapeHtml(s.heroKicker)}</span>
        <h1 class="o12-hero-headline">
          ${escapeHtml(s.heroTitlePre)}<span class="serif-highlight">${escapeHtml(s.heroTitleEm)}</span>${escapeHtml(s.heroTitlePost)}
        </h1>
        <p class="o12-hero-lead">${escapeHtml(s.heroSubtitle)}</p>

        <div class="o12-format-grid">
          ${formatsHtml}
        </div>

        <div class="o12-hero-actions">
          <button type="button" class="btn-island is-coral" data-action="load-demo">
            <span>${escapeHtml(s.demoProfileBtn)}</span>
            <span class="btn-orb">${renderArrowSvg()}</span>
          </button>
          <button type="button" class="btn-island" data-action="nav" data-view="catalogs">
            <span>${escapeHtml(s.exploreCatalogsBtn)}</span>
            <span class="btn-orb">${renderArrowSvg()}</span>
          </button>
        </div>

        <div class="o12-hero-proof">${proofHtml}</div>
      </div>

      <div class="o12-deck-stage">
        <div class="o12-deck-header">
          <span class="o12-sources-title">${escapeHtml(s.heroDeckLabel)}</span>
          <div class="o12-deck-dots">${deckDots}</div>
        </div>
        <div class="o12-deck-stack">
          ${deckStackHtml}
        </div>
      </div>
    </section>

    <section class="o12-section">
      <div class="o12-section-head">
        <div>
          <h2 class="o12-section-title">${escapeHtml(s.openPledgeTitle)}</h2>
          <p class="o12-section-sub">${escapeHtml(s.openPledgeSub)}</p>
        </div>
      </div>
      <div class="o12-bento-4">${pledgeBento}</div>
    </section>

    <section class="o12-section">
      <div class="o12-section-head">
        <div>
          <h2 class="o12-section-title">${state.lang === 'en' ? 'The 12 Orthogonal Dimensions' : 'As 12 Dimensões Ortogonais'}</h2>
          <p class="o12-section-sub">${state.lang === 'en' ? 'Every dimension is grounded in comparative political science datasets.' : 'Cada eixo é ancorado em bases empíricas de ciência política comparada.'}</p>
        </div>
      </div>
      <div class="o12-grid-3">${axesCards}</div>
    </section>
  `;
}

function highlightGlossaryTerms(rawText) {
  const dict = GLOSSARY[state.lang] || GLOSSARY.pt || [];
  let html = escapeHtml(rawText);
  const matched = [];

  for (const entry of dict) {
    for (const term of entry.match || []) {
      const escapedTerm = escapeHtml(term);
      const re = new RegExp(`\\b(${escapedTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})\\b`, 'i');
      if (re.test(html) && !matched.some((m) => m.id === entry.id)) {
        matched.push(entry);
        const isOpen = state.openGlossaryId === entry.id;
        const popover = isOpen
          ? `<span class="o12-glossary-popover" role="dialog"><strong>${escapeHtml(entry.term)}:</strong> ${escapeHtml(entry.definition)}</span>`
          : '';
        html = html.replace(
          re,
          `<span class="o12-glossary-wrap"><button type="button" class="o12-glossary-trigger" data-action="toggle-glossary" data-gid="${escapeHtml(entry.id)}">$1</button>${popover}</span>`
        );
        break;
      }
    }
  }
  return { html, hasTerms: matched.length > 0 };
}

function renderQuizView(s) {
  if (!state.quizQuestions || state.quizQuestions.length === 0) {
    state.quizQuestions = selectQuestionsForMode(state.quizMode);
  }

  // Optional 5 Archetype Questions phase after main Likert questions
  if (state.inArchetypes) {
    const totalArch = ARCHETYPES.length;
    const archIdx = Math.max(0, Math.min(totalArch - 1, state.archetypeIndex));
    const arch = ARCHETYPES[archIdx];
    const chosenId = state.archetypeAnswers[arch.id];
    const pct = Math.round(((archIdx + 1) / totalArch) * 100);

    const optionsHtml = arch.options
      .map(
        (opt, i) => `
        <button type="button" class="o12-scale-option ${chosenId === opt.id ? 'is-selected' : ''}" data-action="answer-arch" data-aid="${arch.id}" data-oid="${opt.id}">
          <span>${escapeHtml(opt.text[state.lang] || opt.text.pt)}</span>
          <span class="o12-kbd">${i + 1}</span>
        </button>`
      )
      .join('');

    return `
      <div class="o12-quiz-shell">
        <div class="doppel-bezel">
          <div class="doppel-core">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
              <span class="o12-eyebrow-pill is-plum">${state.lang === 'en' ? 'SYNTHESIS PHASE · ARCHETYPE' : 'FASE FINAL · SÍNTESE DE ARQUÉTIPO'}</span>
              <span style="font-family:var(--font-mono);font-size:0.84rem;font-weight:700;font-variant-numeric:tabular-nums;">
                ${archIdx + 1} / ${totalArch} (${pct}%)
              </span>
            </div>

            <div class="o12-statement-box">
              ${escapeHtml(arch.text[state.lang] || arch.text.pt)}
            </div>

            <div class="o12-scale-stack">${optionsHtml}</div>

            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-top:14px;">
              <button type="button" class="btn-chip" data-action="arch-prev">${escapeHtml(s.quizPrev)}</button>
              <button type="button" class="btn-island is-jade" data-action="finish-quiz">
                <span>${escapeHtml(s.quizFinishNow)}</span>
                <span class="btn-orb">${renderArrowSvg()}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  const total = state.quizQuestions.length;
  const idx = Math.max(0, Math.min(total - 1, state.currentIndex));
  const q = state.quizQuestions[idx];
  const ax = AXES.find((a) => a.id === q.axisId) || AXES[0];
  const currentVal = state.answers[q.id];
  const pct = Math.round(((idx + 1) / total) * 100);
  const ctx = q.context[state.lang] || q.context.pt;

  const hudHtml = AXES.map((a) => {
    const axisQs = state.quizQuestions.filter((item) => item.axisId === a.id);
    const done = axisQs.length > 0 && axisQs.every((item) => state.answers[item.id] !== undefined);
    const isCur = a.id === q.axisId;
    return `<div class="o12-hud-seg ${done ? 'is-done' : isCur ? 'is-current' : ''}" title="${escapeHtml(a.label[state.lang] || a.label.pt)}"></div>`;
  }).join('');

  const { html: statementHtml, hasTerms } = highlightGlossaryTerms(q.text[state.lang] || q.text.pt);

  const scaleHtml = s.scaleLabels
    .map(
      (sc) => `
      <button type="button" class="o12-scale-option ${currentVal === sc.val ? 'is-selected' : ''}" data-action="answer" data-qid="${q.id}" data-val="${sc.val}">
        <span>${escapeHtml(sc.label)}</span>
        <span style="display:flex;align-items:center;gap:10px;">
          <small style="font-family:var(--font-mono);font-size:0.74rem;opacity:0.75;">${escapeHtml(sc.sub)}</small>
          <span class="o12-kbd">${sc.key}</span>
        </span>
      </button>`
    )
    .join('');

  return `
    <div class="o12-quiz-shell">
      <div class="doppel-bezel">
        <div class="doppel-core">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <span class="o12-eyebrow-pill">${escapeHtml(ax.code)} · ${escapeHtml(ax.label[state.lang] || ax.label.pt)}</span>
            <span style="font-family:var(--font-mono);font-size:0.86rem;font-weight:700;font-variant-numeric:tabular-nums;">
              ${escapeHtml(s.quizQuestionOf(idx + 1, total))} · ${pct}%
            </span>
          </div>

          <div class="o12-axis-hud" aria-label="12 Axes Progress">${hudHtml}</div>

          <div style="display:flex;justify-content:space-between;font-size:0.76rem;font-weight:600;color:var(--ink-muted);">
            <span style="color:${ax.leftColor};">◀ ${escapeHtml(ax.leftPole[state.lang] || ax.leftPole.pt)}</span>
            <span style="color:${ax.rightColor};">${escapeHtml(ax.rightPole[state.lang] || ax.rightPole.pt)} ▶</span>
          </div>

          <div class="o12-statement-box">
            “${statementHtml}”
            ${hasTerms ? `<div style="font-family:var(--font-mono);font-size:0.72rem;font-weight:500;color:var(--ink-muted);margin-top:10px;">💡 ${escapeHtml(s.quizGlossaryHint)}</div>` : ''}
          </div>

          <div class="o12-scale-stack">${scaleHtml}</div>

          <details style="margin-top:8px;padding:14px 16px;border-radius:14px;background:var(--bg-muted);border:1px solid var(--line-subtle);" open>
            <summary style="cursor:pointer;font-family:var(--font-display);font-weight:700;font-size:0.88rem;color:var(--accent-indigo);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
              <span>📖 ${escapeHtml(s.quizExplainToggle)}</span>
              <a class="o12-source-link" href="${escapeHtml(q.methodologySource.url)}" target="_blank" rel="noopener noreferrer">↗ ${escapeHtml(q.methodologySource.name)}</a>
            </summary>
            <div class="o12-grid-2" style="margin-top:12px;font-size:0.84rem;">
              <div>
                <div style="font-weight:700;color:var(--accent-jade);margin-bottom:3px;">✓ ${escapeHtml(s.quizIfAgree)}</div>
                <p style="color:var(--ink-secondary);">${escapeHtml(ctx.agree)}</p>
                ${ctx.agreeExample ? `<p style="margin-top:4px;font-size:0.78rem;color:var(--ink-muted);"><strong>${escapeHtml(s.quizRealExample)}</strong> ${escapeHtml(ctx.agreeExample)}</p>` : ''}
              </div>
              <div>
                <div style="font-weight:700;color:var(--accent-coral);margin-bottom:3px;">✗ ${escapeHtml(s.quizIfDisagree)}</div>
                <p style="color:var(--ink-secondary);">${escapeHtml(ctx.disagree)}</p>
                ${ctx.disagreeExample ? `<p style="margin-top:4px;font-size:0.78rem;color:var(--ink-muted);"><strong>${escapeHtml(s.quizRealExample)}</strong> ${escapeHtml(ctx.disagreeExample)}</p>` : ''}
              </div>
            </div>
            ${ctx.note ? `<p style="margin-top:10px;padding-top:8px;border-top:1px dashed var(--line-subtle);font-size:0.8rem;color:var(--ink-muted);"><strong>${escapeHtml(s.quizMethodNote)}</strong> ${escapeHtml(ctx.note)}</p>` : ''}
          </details>

          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-top:12px;">
            <button type="button" class="btn-chip" data-action="quiz-prev" ${idx === 0 ? 'disabled' : ''}>← ${escapeHtml(s.quizPrev)}</button>
            <label style="font-size:0.82rem;display:inline-flex;align-items:center;gap:6px;cursor:pointer;color:var(--ink-secondary);">
              <input type="checkbox" data-action="toggle-autoadvance" ${state.autoAdvance ? 'checked' : ''} />
              ${escapeHtml(s.quizAutoAdvance)}
            </label>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn-chip" data-action="quiz-next">${escapeHtml(s.quizNext)} →</button>
              <button type="button" class="btn-chip" style="border-color:var(--accent-plum);color:var(--accent-plum);" data-action="enter-archetypes">
                ${state.lang === 'en' ? 'Archetypes (5)' : 'Arquétipos (5)'}
              </button>
              <button type="button" class="btn-island is-jade" data-action="finish-quiz">
                <span>${escapeHtml(s.quizFinishNow)}</span>
                <span class="btn-orb">${renderArrowSvg()}</span>
              </button>
            </div>
          </div>

          <div style="text-align:center;font-family:var(--font-mono);font-size:0.72rem;color:var(--ink-muted);margin-top:6px;">
            ${escapeHtml(s.quizKeyboardHint)}
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderResultsView(s) {
  const axisResults = getCurrentAxes();
  const report = buildFullOpenReport(axisResults, {
    lang: state.lang,
    religion: state.religionFilter,
    genderFilter: state.genderFilter
  });

  const shareHash = encodeVectorToHash(axisResults, state.quizMode);
  if (window.location.hash !== shareHash) {
    history.replaceState(null, '', shareHash);
  }

  const topIdeo = report.topIdeology;
  const chartSvg =
    state.resultChartMode === 'rose'
      ? renderPolarRoseSvg(report.axes, 260)
      : renderRadarSvg(report.axes, 260);

  const simulatorHtml = state.showLiveSimulator
    ? `
      <div class="doppel-bezel" style="margin-top:24px;border-color:var(--accent-indigo);">
        <div class="doppel-core">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
            <h3 style="font-family:var(--font-display);font-size:1.1rem;">🎛️ ${state.lang === 'en' ? 'Live 12-Axis Vector Simulator' : 'Simulador Vetorial de 12 Eixos em Tempo Real'}</h3>
            <button type="button" class="btn-chip" data-action="reset-simulator">${state.lang === 'en' ? 'Restore Quiz Answers' : 'Restaurar Respostas'}</button>
          </div>
          <div class="o12-grid-3">
            ${axisResults
              .map(
                (ax) => `
              <div style="padding:12px;border-radius:12px;background:var(--bg-muted);border:1px solid var(--line-subtle);">
                <div style="display:flex;justify-content:space-between;font-size:0.78rem;font-weight:700;font-variant-numeric:tabular-nums;margin-bottom:4px;">
                  <span>${escapeHtml(ax.label)}</span>
                  <span style="font-family:var(--font-mono);">${ax.leftPercent}% / ${ax.rightPercent}%</span>
                </div>
                <input type="range" min="0" max="100" step="1" value="${Math.round(ax.leftPercent)}" data-action="sim-slider" data-axis="${ax.axisId}" style="width:100%;accent-color:${ax.leftColor};cursor:pointer;" />
                <div style="display:flex;justify-content:space-between;font-size:0.7rem;color:var(--ink-muted);">
                  <span>${escapeHtml(ax.leftPole)}</span>
                  <span>${escapeHtml(ax.rightPole)}</span>
                </div>
              </div>`
              )
              .join('')}
          </div>
        </div>
      </div>`
    : '';

  // 1. 12 Bipolar Axes Cards
  const axesHtml = report.axes
    .map((ax) => {
      const evHtml =
        ax.evidence && ax.evidence.length > 0
          ? `<div style="display:flex;flex-direction:column;gap:4px;margin-top:6px;padding:8px 10px;border-radius:10px;background:var(--bg-muted);font-size:0.76rem;color:var(--ink-secondary);">
              <strong style="font-family:var(--font-mono);font-size:0.68rem;color:var(--ink-muted);text-transform:uppercase;">${state.lang === 'en' ? 'Key drivers from your answers:' : 'Respostas que puxaram este eixo:'}</strong>
              ${ax.evidence.map((e) => `<span>• “${escapeHtml(e.text.slice(0, 88))}${e.text.length > 88 ? '…' : ''}”</span>`).join('')}
            </div>`
          : '';
      return `
      <div class="doppel-bezel is-interactive">
        <div class="doppel-core">
          <div class="o12-axis-head">
            <span class="o12-axis-code">${escapeHtml(ax.code)} · ${escapeHtml(ax.categoryLabel)}</span>
            <span style="font-family:var(--font-mono);font-size:0.78rem;font-weight:700;color:var(--accent-coral);">${escapeHtml(ax.dominantPole)}</span>
          </div>
          <h4 style="font-family:var(--font-display);font-size:1.06rem;font-weight:700;">${escapeHtml(ax.label)}</h4>
          <div class="o12-axis-poles">
            <span style="color:${ax.leftColor};">${escapeHtml(ax.leftPole)} · ${ax.leftPercent}%</span>
            <span style="color:${ax.rightColor};text-align:right;">${ax.rightPercent}% · ${escapeHtml(ax.rightPole)}</span>
          </div>
          <div class="o12-bipolar-track">
            <span class="o12-bipolar-tick" style="left:25%;"></span>
            <span class="o12-bipolar-center"></span>
            <span class="o12-bipolar-tick" style="left:75%;"></span>
            <div class="o12-bipolar-fill-left" style="width:${ax.leftPercent}%;background:${ax.leftColor};opacity:${ax.leftPercent >= 50 ? 0.95 : 0.45};"></div>
            <div class="o12-bipolar-fill-right" style="width:${ax.rightPercent}%;background:${ax.rightColor};opacity:${ax.rightPercent > 50 ? 0.95 : 0.45};"></div>
          </div>
          <p style="font-size:0.86rem;color:var(--ink-secondary);">${escapeHtml(ax.analysisText)}</p>
          ${evHtml}
          <a class="o12-source-link" href="${escapeHtml(ax.academicSource.url)}" target="_blank" rel="noopener noreferrer">↗ ${escapeHtml(ax.academicSource.name)}</a>
        </div>
      </div>`;
    })
    .join('');

  // 2. Ideologies
  const ideologiesHtml = report.ideologies
    .slice(0, 6)
    .map(
      (id, idx) => `
      <div class="doppel-bezel is-interactive" style="${idx === 0 ? 'border-color:var(--accent-coral);' : ''}">
        <div class="doppel-core">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <span class="o12-eyebrow-pill ${idx === 0 ? 'is-coral' : ''}">#${idx + 1} · ${escapeHtml(id.displayCategory)}</span>
            <span class="o12-affinity-pill">${id.compatibility}%</span>
          </div>
          <h4 style="font-family:var(--font-display);font-size:1.12rem;font-weight:700;">${escapeHtml(id.displayName)}</h4>
          <p style="font-size:0.86rem;color:var(--ink-secondary);">${escapeHtml(id.displayDescription)}</p>
          ${id.displayPhrase ? `<blockquote style="font-size:0.8rem;color:var(--ink-muted);border-left:3px solid var(--accent-coral);padding-left:10px;">“${escapeHtml(id.displayPhrase)}”</blockquote>` : ''}
          <div>
            <button type="button" class="btn-chip" data-action="open-compare-with" data-target="ideology:${id.id}">⚖️ ${escapeHtml(s.compareWithMeBtn)}</button>
          </div>
          ${renderSourcesList(id.sources, s)}
        </div>
      </div>`
    )
    .join('');

  // 3. Personalities & Women Highlight
  const personalitiesHtml = report.personalities
    .slice(0, 6)
    .map(
      (p) => `
      <div class="doppel-bezel is-interactive">
        <div class="doppel-core">
          <div class="o12-entity-head">
            <img class="o12-portrait" src="${escapeHtml(p.imagePath)}" alt="${escapeHtml(p.displayName)}" loading="lazy" onerror="this.src='/personalities/portraits/rosa-luxemburgo.svg'" />
            <div style="min-width:0;">
              <span class="o12-axis-code">${escapeHtml(p.category)} · ${escapeHtml(p.lifespan)}</span>
              <h4 style="font-family:var(--font-display);font-size:1.05rem;font-weight:700;margin-top:3px;">${escapeHtml(p.displayName)}</h4>
              <div style="font-size:0.78rem;color:var(--ink-muted);">${escapeHtml(p.displayRole)}</div>
            </div>
            <span class="o12-affinity-pill">${p.compatibility}%</span>
          </div>
          ${p.gender === 'female' ? `<div><span class="o12-eyebrow-pill is-plum">★ Mulheres na Política & Ciência</span></div>` : ''}
          <p style="font-size:0.85rem;color:var(--ink-secondary);">${escapeHtml(p.displayDescription)}</p>
          <div><button type="button" class="btn-chip" data-action="open-compare-with" data-target="personality:${p.id}">⚖️ ${escapeHtml(s.compareWithMeBtn)}</button></div>
          ${renderSourcesList(p.sources, s)}
        </div>
      </div>`
    )
    .join('');

  const womenHtml = report.femalePersonalities
    .slice(0, 6)
    .map(
      (p) => `
      <div class="doppel-bezel is-interactive" style="border-color:oklch(48% 0.145 305 / 0.35);">
        <div class="doppel-core">
          <div class="o12-entity-head">
            <img class="o12-portrait" src="${escapeHtml(p.imagePath)}" alt="${escapeHtml(p.displayName)}" loading="lazy" />
            <div style="min-width:0;">
              <span class="o12-eyebrow-pill is-plum">${escapeHtml(p.category)} · ${escapeHtml(p.lifespan)}</span>
              <h4 style="font-family:var(--font-display);font-size:1.05rem;font-weight:700;margin-top:4px;">${escapeHtml(p.displayName)}</h4>
              <div style="font-size:0.78rem;color:var(--ink-muted);">${escapeHtml(p.displayRole)}</div>
            </div>
            <span class="o12-affinity-pill">${p.compatibility}%</span>
          </div>
          <p style="font-size:0.85rem;color:var(--ink-secondary);">${escapeHtml(p.displayDescription)}</p>
          <div><button type="button" class="btn-chip" data-action="open-compare-with" data-target="personality:${p.id}">⚖️ ${escapeHtml(s.compareWithMeBtn)}</button></div>
          ${renderSourcesList(p.sources, s)}
        </div>
      </div>`
    )
    .join('');

  // 4. Countries & Parties
  const countriesHtml = [...report.currentCountries.slice(0, 4), ...report.historicalRegimes.slice(0, 2)]
    .map(
      (c) => `
      <div class="doppel-bezel is-interactive">
        <div class="doppel-core">
          <div class="o12-entity-head">
            <img class="o12-flag" src="${escapeHtml(c.flagPath)}" alt="${escapeHtml(c.displayName)}" loading="lazy" onerror="this.style.display='none'" />
            <div style="min-width:0;">
              <span class="o12-axis-code">${c.historical ? `📜 ${escapeHtml(c.period)}` : '🌎 PAÍS ATUAL'}</span>
              <h4 style="font-family:var(--font-display);font-size:1.05rem;font-weight:700;margin-top:3px;">${escapeHtml(c.displayName)}</h4>
            </div>
            <span class="o12-affinity-pill">${c.compatibility}%</span>
          </div>
          <p style="font-size:0.85rem;color:var(--ink-secondary);">${escapeHtml(c.displayDescription)}</p>
          <div><button type="button" class="btn-chip" data-action="open-compare-with" data-target="country:${c.id}">⚖️ ${escapeHtml(s.compareWithMeBtn)}</button></div>
          ${renderSourcesList(c.sources, s)}
        </div>
      </div>`
    )
    .join('');

  const partiesHtml = [...report.currentParties.slice(0, 4), ...report.historicalParties.slice(0, 2)]
    .map(
      (p) => `
      <div class="doppel-bezel is-interactive">
        <div class="doppel-core">
          <div class="o12-entity-head">
            <img class="o12-portrait" src="${escapeHtml(p.logoPath)}" alt="${escapeHtml(p.displayName)}" loading="lazy" onerror="this.style.display='none'" />
            <div style="min-width:0;">
              <span class="o12-axis-code">${escapeHtml(p.displayCountry)} ${p.historical ? `· ${escapeHtml(p.period)}` : ''}</span>
              <h4 style="font-family:var(--font-display);font-size:1.05rem;font-weight:700;margin-top:3px;">${escapeHtml(p.displayName)}</h4>
            </div>
            <span class="o12-affinity-pill">${p.compatibility}%</span>
          </div>
          <p style="font-size:0.85rem;color:var(--ink-secondary);">${escapeHtml(p.displayDescription)}</p>
          <div><button type="button" class="btn-chip" data-action="open-compare-with" data-target="party:${p.id}">⚖️ ${escapeHtml(s.compareWithMeBtn)}</button></div>
          ${renderSourcesList(p.sources, s)}
        </div>
      </div>`
    )
    .join('');

  // 5. Interactive Ideal Government Cabinet (100% Free with Live Seat Swap!)
  const cabinetHtml = report.idealCabinet
    .map((seat) => {
      const overrideId = state.cabinetOverrides[seat.key];
      const activeHolder = seat.alternates.find((a) => a.id === overrideId) || seat.holder;
      if (!activeHolder) return '';
      const altChips = seat.alternates
        .slice(0, 4)
        .map(
          (alt) => `
          <button type="button" class="btn-chip" style="min-height:30px;padding:3px 9px;font-size:0.72rem;${alt.id === activeHolder.id ? 'background:var(--ink-primary);color:var(--bg-canvas);border-color:var(--ink-primary);' : ''}" data-action="swap-seat" data-seat="${seat.key}" data-pid="${alt.id}">
            ${escapeHtml(alt.displayName.split(' ').slice(-1)[0])} (${alt.compatibility}%)
          </button>`
        )
        .join('');
      return `
        <div class="doppel-bezel is-interactive">
          <div class="doppel-core">
            <span class="o12-eyebrow-pill">${escapeHtml(seat.seatTitle)}</span>
            <div class="o12-entity-head" style="margin-top:4px;">
              <img class="o12-portrait" src="${escapeHtml(activeHolder.imagePath)}" alt="${escapeHtml(activeHolder.displayName)}" loading="lazy" />
              <div style="min-width:0;">
                <h4 style="font-family:var(--font-display);font-size:0.98rem;font-weight:700;">${escapeHtml(activeHolder.displayName)}</h4>
                <div style="font-size:0.75rem;color:var(--ink-muted);">${escapeHtml(activeHolder.displayRole)}</div>
              </div>
              <span class="o12-affinity-pill">${activeHolder.compatibility}%</span>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:auto;padding-top:8px;border-top:1px dashed var(--line-subtle);">
              ${altChips}
            </div>
          </div>
        </div>`;
    })
    .join('');

  // 6. Outliers, Tensions & Disagreements
  const tensionsHtml =
    report.tensions.length > 0
      ? report.tensions
          .map(
            (t) => `
          <div class="doppel-bezel">
            <div class="doppel-core" style="border-left:4px solid var(--accent-coral);">
              <span class="o12-eyebrow-pill is-coral">⚡ TENSÃO ESTRUTURAL (r = ${t.correlation})</span>
              <h4 style="font-family:var(--font-display);font-size:1.02rem;font-weight:700;">
                ${escapeHtml(t.firstAxis)} (${escapeHtml(t.firstPole)}) + ${escapeHtml(t.secondAxis)} (${escapeHtml(t.secondPole)})
              </h4>
              <p style="font-size:0.85rem;color:var(--ink-secondary);">
                ${
                  state.lang === 'en'
                    ? `Only ${t.matchingCount} of ${t.totalCatalog} cataloged ideologies combine both poles simultaneously (${t.examples.join(', ') || 'Rare synthesis'}).`
                    : `Apenas ${t.matchingCount} das ${t.totalCatalog} ideologias catalogadas unem esses dois polos simultaneamente (${t.examples.join(', ') || 'Síntese rara'}).`
                }
              </p>
            </div>
          </div>`
          )
          .join('')
      : `<div class="doppel-bezel"><div class="doppel-core"><span class="o12-eyebrow-pill is-jade">COERÊNCIA CLÁSSICA</span><h4 style="font-family:var(--font-display);font-size:1.02rem;font-weight:700;">${state.lang === 'en' ? 'Aligned Axis Profile' : 'Eixos Coerentes com o Espectro'}</h4><p style="font-size:0.85rem;color:var(--ink-secondary);">${state.lang === 'en' ? 'No unusual polar inversions detected across correlated dimensions.' : 'Seu perfil segue correlações históricas consistentes sem tensões ortogonais atípicas.'}</p></div></div>`;

  const disagreementsHtml = report.disagreements
    .map(
      (d) => `
      <div class="doppel-bezel">
        <div class="doppel-core">
          <span class="o12-eyebrow-pill">${escapeHtml(d.type.toUpperCase())} · DIVERGÊNCIAS</span>
          <h4 style="font-family:var(--font-display);font-size:1.05rem;font-weight:700;">vs. ${escapeHtml(d.name || '-')} (${d.compatibility}%)</h4>
          <div style="display:flex;flex-direction:column;gap:8px;margin-top:4px;">
            ${d.axes
              .map(
                (ax) => `
              <div style="font-size:0.8rem;display:flex;justify-content:space-between;gap:8px;border-bottom:1px solid var(--line-subtle);padding-bottom:6px;font-variant-numeric:tabular-nums;">
                <strong>${escapeHtml(ax.label)}</strong>
                <span style="font-family:var(--font-mono);color:var(--ink-secondary);">${ax.userVal}% vs ${ax.targetVal}% (Δ ${ax.absDiff})</span>
              </div>`
              )
              .join('')}
          </div>
        </div>
      </div>`
    )
    .join('');

  // 7. Historical Timeline
  const timelineHtml = report.timelineEras
    .map(
      (era) => `
      <div class="doppel-bezel is-interactive">
        <div class="doppel-core">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span class="o12-axis-code">ERA HISTÓRICA</span>
            <span class="o12-affinity-pill">${era.eraAffinity}% média</span>
          </div>
          <h4 style="font-family:var(--font-display);font-size:1.02rem;font-weight:700;">${escapeHtml(era.label)}</h4>
          <div style="display:flex;flex-direction:column;gap:6px;">
            ${era.highlights
              .map(
                (h) => `
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 10px;border-radius:10px;background:var(--bg-muted);font-size:0.8rem;">
                <span><strong>${escapeHtml(h.name)}</strong> <small style="color:var(--ink-muted);">(${escapeHtml(h.subtitle)})</small></span>
                <strong style="font-family:var(--font-mono);color:var(--accent-coral);">${h.compatibility}%</strong>
              </div>`
              )
              .join('')}
          </div>
        </div>
      </div>`
    )
    .join('');

  return `
    <div class="doppel-bezel" style="border-color:oklch(56% 0.152 34 / 0.35);">
      <div class="doppel-core" style="padding:28px;">
        <div class="o12-results-hero-grid">
          <div style="min-width:0;">
            <span class="o12-eyebrow-pill is-coral">${escapeHtml(s.resultsKicker)}</span>
            <div style="margin-top:12px;font-family:var(--font-mono);font-size:0.76rem;color:var(--ink-muted);text-transform:uppercase;">
              ${escapeHtml(s.resultsMainIdeology)} · ${escapeHtml(topIdeo?.displayCategory || '')}
            </div>
            <h1 style="font-family:var(--font-display);font-size:clamp(1.9rem,3.6vw,3rem);font-weight:700;letter-spacing:-0.03em;line-height:1.08;margin-top:4px;">
              ${escapeHtml(topIdeo?.displayName || '-')}
            </h1>
            <p style="font-size:0.98rem;color:var(--ink-secondary);margin-top:10px;max-width:62ch;">
              ${escapeHtml(topIdeo?.displayDescription || '')}
            </p>
            ${topIdeo?.displayPhrase ? `<blockquote style="margin-top:12px;padding:10px 14px;border-radius:12px;background:var(--bg-muted);border-left:3px solid var(--accent-coral);font-size:0.9rem;">“${escapeHtml(topIdeo.displayPhrase)}”</blockquote>` : ''}

            <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:20px;">
              <button type="button" class="btn-island is-primary" data-action="copy-share-link">
                <span class="o12-icon-morph ${state.copyFeedback ? 'is-copied' : ''}" aria-hidden="true">
                  <svg class="ico-copy" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
                  <svg class="ico-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="m20 6-11 11-5-5"/></svg>
                </span>
                <span>${escapeHtml(state.copyFeedback ? s.resultsCopiedBtn : s.resultsShareBtn)}</span>
              </button>

              <button type="button" class="btn-island is-coral" data-action="download-png">
                <span>${escapeHtml(s.resultsDownloadCardBtn)}</span>
                <span class="btn-orb">${renderArrowSvg()}</span>
              </button>

              <button type="button" class="btn-island is-plain" data-action="toggle-simulator">
                🎛️ ${escapeHtml(s.resultsEditSlidersBtn)}
              </button>

              <button type="button" class="btn-island is-plain" data-action="export-json">
                📦 ${escapeHtml(s.resultsExportJsonBtn)}
              </button>
            </div>

            <div style="margin-top:16px;">${renderSourcesList(topIdeo?.sources, s)}</div>
          </div>

          <div style="padding:20px;border-radius:20px;background:var(--bg-muted);border:1px solid var(--line-subtle);text-align:center;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
              <span style="font-family:var(--font-mono);font-size:2rem;font-weight:700;color:var(--accent-jade);font-variant-numeric:tabular-nums;">
                ${topIdeo?.compatibility || 50}%
              </span>
              <div style="display:inline-flex;padding:3px;border-radius:99px;background:var(--bg-surface);border:1px solid var(--line-subtle);">
                <button type="button" class="btn-chip" style="min-height:30px;padding:3px 10px;border:0;${state.resultChartMode === 'rose' ? 'background:var(--ink-primary);color:var(--bg-canvas);' : 'background:transparent;'}" data-action="set-chart" data-chart="rose">Rose</button>
                <button type="button" class="btn-chip" style="min-height:30px;padding:3px 10px;border:0;${state.resultChartMode === 'radar' ? 'background:var(--ink-primary);color:var(--bg-canvas);' : 'background:transparent;'}" data-action="set-chart" data-chart="radar">Radar</button>
              </div>
            </div>
            <div style="font-size:0.78rem;color:var(--ink-muted);margin-bottom:10px;text-align:left;">
              ${escapeHtml(s.resultsPercentile(topIdeo?.percentile || 50))}
            </div>
            ${chartSvg}
          </div>
        </div>

        <div class="o12-toolbar" style="margin-top:20px;margin-bottom:0;">
          <label style="font-size:0.82rem;font-weight:600;">
            ${escapeHtml(s.resultsReligionFilter)}
            <select class="o12-select" data-action="change-religion" style="margin-left:6px;">
              ${s.religionOptions.map((o) => `<option value="${o.id}" ${state.religionFilter === o.id ? 'selected' : ''}>${escapeHtml(o.label)}</option>`).join('')}
            </select>
          </label>
          <label style="font-size:0.82rem;font-weight:600;">
            ${escapeHtml(s.resultsGenderFilter)}
            <select class="o12-select" data-action="change-gender" style="margin-left:6px;">
              ${s.genderOptions.map((o) => `<option value="${o.id}" ${state.genderFilter === o.id ? 'selected' : ''}>${escapeHtml(o.label)}</option>`).join('')}
            </select>
          </label>
        </div>

        <nav class="o12-jump-rail" aria-label="Report Sections">
          <a class="o12-jump-link" href="#sec-axes">1. Eixos</a>
          <a class="o12-jump-link" href="#sec-ideologies">2. Ideologias</a>
          <a class="o12-jump-link" href="#sec-personalities">3. Personalidades</a>
          <a class="o12-jump-link" href="#sec-women">★ Mulheres</a>
          <a class="o12-jump-link" href="#sec-countries">4. Países</a>
          <a class="o12-jump-link" href="#sec-parties">5. Partidos</a>
          <a class="o12-jump-link" href="#sec-cabinet">6. Gabinete Ideal</a>
          <a class="o12-jump-link" href="#sec-tensions">7. Outliers & Tensões</a>
          <a class="o12-jump-link" href="#sec-timeline">8. Timeline</a>
          <a class="o12-jump-link" href="#sec-compass">9. Bússola & Livros</a>
        </nav>
      </div>
    </div>

    ${simulatorHtml}

    <section class="o12-section" id="sec-axes">
      <div class="o12-section-head">
        <div>
          <h2 class="o12-section-title">${escapeHtml(s.secAxesTitle)}</h2>
          <p class="o12-section-sub">${escapeHtml(s.secAxesSub)}</p>
        </div>
      </div>
      <div class="o12-grid-2">${axesHtml}</div>
    </section>

    <section class="o12-section" id="sec-ideologies">
      <div class="o12-section-head">
        <div>
          <h2 class="o12-section-title">${escapeHtml(s.secIdeologiesTitle)}</h2>
          <p class="o12-section-sub">${state.lang === 'en' ? `Furthest Opposite: ${report.bottomIdeology?.displayName} (${report.bottomIdeology?.compatibility}%)` : `Polo Oposto no Catálogo: ${report.bottomIdeology?.displayName} (${report.bottomIdeology?.compatibility}%)`}</p>
        </div>
      </div>
      <div class="o12-grid-3">${ideologiesHtml}</div>
    </section>

    <section class="o12-section" id="sec-personalities">
      <div class="o12-section-head">
        <h2 class="o12-section-title">${escapeHtml(s.secPersonalitiesTitle)}</h2>
      </div>
      <div class="o12-grid-3">${personalitiesHtml}</div>
    </section>

    <section class="o12-section" id="sec-women">
      <div class="o12-section-head">
        <div>
          <h2 class="o12-section-title">★ ${state.lang === 'en' ? 'Women Leaders, Economists & Theorists Closest to You' : 'Mulheres Líderes Políticas, Economistas & Teóricas Mais Próximas'}</h2>
          <p class="o12-section-sub">${state.lang === 'en' ? 'Full representation across Left, Center, Right, Libertarian, and Anarchist traditions.' : 'Representatividade histórica e contemporânea em todo o espectro político, com fontes verificáveis.'}</p>
        </div>
      </div>
      <div class="o12-grid-3">${womenHtml}</div>
    </section>

    <section class="o12-section" id="sec-countries">
      <div class="o12-section-head">
        <div>
          <h2 class="o12-section-title">${escapeHtml(s.secCountriesTitle)}</h2>
          <p class="o12-section-sub">
            💰 Econ: <strong>${escapeHtml(report.countryDimensions.economic?.displayName || '-')}</strong> ·
            🏛️ Inst: <strong>${escapeHtml(report.countryDimensions.political?.displayName || '-')}</strong> ·
            🌱 Soc: <strong>${escapeHtml(report.countryDimensions.social?.displayName || '-')}</strong>
          </p>
        </div>
      </div>
      <div class="o12-grid-3">${countriesHtml}</div>
    </section>

    <section class="o12-section" id="sec-parties">
      <div class="o12-section-head">
        <h2 class="o12-section-title">${escapeHtml(s.secPartiesTitle)}</h2>
      </div>
      <div class="o12-grid-3">${partiesHtml}</div>
    </section>

    <section class="o12-section" id="sec-cabinet">
      <div class="o12-section-head">
        <div>
          <h2 class="o12-section-title">${escapeHtml(s.secCabinetTitle)}</h2>
          <p class="o12-section-sub">${escapeHtml(s.secCabinetSub)}</p>
        </div>
      </div>
      <div class="o12-grid-4">${cabinetHtml}</div>
    </section>

    <section class="o12-section" id="sec-tensions">
      <div class="o12-section-head">
        <h2 class="o12-section-title">${escapeHtml(s.secTensionsTitle)}</h2>
      </div>
      <div class="o12-grid-3" style="margin-bottom:16px;">
        <div class="doppel-bezel">
          <div class="doppel-core">
            <span class="o12-eyebrow-pill is-coral">📊 EIXO MAIS ATÍPICO (OUTLIER)</span>
            <h4 style="font-family:var(--font-display);font-size:1.04rem;font-weight:700;">
              ${escapeHtml(report.outliers.mostUnusual?.label || '-')} (${report.outliers.mostUnusual?.userVal}%)
            </h4>
            <p style="font-size:0.85rem;color:var(--ink-secondary);">
              Desvio de ${report.outliers.mostUnusual?.distFromMedian} pts frente à mediana ideológica (${report.outliers.mostUnusual?.catalogMedian}%), superando ${report.outliers.mostUnusual?.rarityPct}% do catálogo na direção de ${escapeHtml(report.outliers.mostUnusual?.directionPole)}.
            </p>
          </div>
        </div>
        <div class="doppel-bezel">
          <div class="doppel-core">
            <span class="o12-eyebrow-pill is-jade">🎯 EIXO MAIS TÍPICO</span>
            <h4 style="font-family:var(--font-display);font-size:1.04rem;font-weight:700;">
              ${escapeHtml(report.outliers.mostCommon?.label || '-')} (${report.outliers.mostCommon?.userVal}%)
            </h4>
            <p style="font-size:0.85rem;color:var(--ink-secondary);">
              A apenas ${report.outliers.mostCommon?.distFromMedian} pts da mediana histórica (${report.outliers.mostCommon?.catalogMedian}%).
            </p>
          </div>
        </div>
        ${tensionsHtml}
      </div>
      <div class="o12-grid-3">${disagreementsHtml}</div>
    </section>

    <section class="o12-section" id="sec-timeline">
      <div class="o12-section-head">
        <h2 class="o12-section-title">${escapeHtml(s.secTimelineTitle)}</h2>
      </div>
      <div class="o12-grid-3">${timelineHtml}</div>
    </section>

    <section class="o12-section" id="sec-compass">
      <div class="o12-section-head">
        <h2 class="o12-section-title">${escapeHtml(s.secCompassTitle)}</h2>
      </div>
      <div class="o12-grid-3">
        <div class="doppel-bezel">
          <div class="doppel-core" style="align-items:center;text-align:center;">
            <span class="o12-eyebrow-pill">PROJEÇÃO 2D + GAL-TAN</span>
            ${renderCompassSvg(report.compass, state.lang)}
            <div style="font-family:var(--font-mono);font-size:0.78rem;color:var(--ink-secondary);font-variant-numeric:tabular-nums;">
              Mercado: ${report.compass.economicRight}% · Estado: ${report.compass.authoritarian}% · Tradicional: ${report.compass.traditional}%
            </div>
          </div>
        </div>

        <div class="doppel-bezel">
          <div class="doppel-core">
            <span class="o12-eyebrow-pill is-jade">VALORES POR DOMÍNIO</span>
            <div style="display:flex;flex-direction:column;gap:8px;">
              ${report.namedValues
                .map(
                  (nv) => `
                <div style="border-bottom:1px solid var(--line-subtle);padding-bottom:6px;">
                  <div style="display:flex;justify-content:space-between;font-size:0.84rem;font-variant-numeric:tabular-nums;">
                    <strong>${escapeHtml(nv.groupLabel)}: ${escapeHtml(nv.topValue?.name || '')}</strong>
                    <span style="font-family:var(--font-mono);color:var(--accent-coral);font-weight:700;">${nv.topValue?.affinity || 0}%</span>
                  </div>
                  <p style="font-size:0.76rem;color:var(--ink-muted);">${escapeHtml(nv.topValue?.description || '')}</p>
                </div>`
                )
                .join('')}
            </div>
          </div>
        </div>

        <div class="doppel-bezel">
          <div class="doppel-core">
            <span class="o12-eyebrow-pill is-coral">📚 BIBLIOGRAFIA PRIMÁRIA</span>
            <div style="display:flex;flex-direction:column;gap:8px;">
              ${report.books
                .map(
                  (b) => `
                <div style="padding:10px;border-radius:12px;background:var(--bg-muted);border:1px solid var(--line-subtle);">
                  <div style="font-weight:700;font-size:0.86rem;">“${escapeHtml(b.title)}” (${b.year})</div>
                  <div style="font-size:0.76rem;color:var(--ink-secondary);margin-bottom:4px;">${escapeHtml(b.authorName)} · ${b.compatibility}%</div>
                  <a class="o12-source-link" href="${escapeHtml(b.sourceUrl)}" target="_blank" rel="noopener noreferrer">↗ Verificar Obra</a>
                </div>`
                )
                .join('')}
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderCatalogsView(s) {
  const q = state.catalogQuery.trim().toLowerCase();
  let items = [];

  if (state.catalogTab === 'women') items = PERSONALITIES.filter((p) => p.gender === 'female');
  else if (state.catalogTab === 'personalities') items = PERSONALITIES;
  else if (state.catalogTab === 'ideologies') items = IDEOLOGIES;
  else if (state.catalogTab === 'countries') items = COUNTRIES;
  else items = PARTIES;

  if (state.catalogCategoryFilter !== 'all') {
    items = items.filter((it) => {
      const cat = it.category?.[state.lang] || it.category?.pt || it.category || '';
      return cat === state.catalogCategoryFilter;
    });
  }

  if (q) {
    items = items.filter((it) => {
      const n1 = (it.name?.pt || '').toLowerCase();
      const n2 = (it.name?.en || '').toLowerCase();
      const d1 = (it.description?.pt || '').toLowerCase();
      const d2 = (it.description?.en || '').toLowerCase();
      return n1.includes(q) || n2.includes(q) || d1.includes(q) || d2.includes(q);
    });
  }

  const subCategories =
    state.catalogTab === 'personalities' || state.catalogTab === 'women'
      ? ['all', 'politico', 'filosofo', 'economista', 'teorico', 'ativista', 'intelectual', 'empresario', 'religioso']
      : state.catalogTab === 'ideologies'
        ? ['all', ...new Set(IDEOLOGIES.map((i) => i.category?.[state.lang] || i.category?.pt))]
        : [];

  const subFilterHtml =
    subCategories.length > 0
      ? `<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:16px;">
          ${subCategories
            .map(
              (c) => `
            <button type="button" class="btn-chip" style="${state.catalogCategoryFilter === c ? 'background:var(--ink-primary);color:var(--bg-canvas);border-color:var(--ink-primary);' : ''}" data-action="cat-sub" data-sub="${escapeHtml(c)}">
              ${c === 'all' ? (state.lang === 'en' ? 'All Categories' : 'Todas Categorias') : escapeHtml(c)}
            </button>`
            )
            .join('')}
        </div>`
      : '';

  const displayed = items.slice(0, 60);
  const cardsHtml = displayed
    .map((it) => {
      const name = it.name?.[state.lang] || it.name?.pt || it.id;
      const desc = it.description?.[state.lang] || it.description?.pt || '';
      const sub = it.role?.[state.lang] || it.role?.pt || it.category?.[state.lang] || it.category?.pt || it.category || '';
      const img = it.imagePath || it.flagPath || it.logoPath;
      const prefix =
        state.catalogTab === 'ideologies'
          ? 'ideology'
          : state.catalogTab === 'countries'
            ? 'country'
            : state.catalogTab === 'parties'
              ? 'party'
              : 'personality';
      const topAxes = AXES.slice(0, 4)
        .map((ax) => `${ax.code.split('-')[1]}: ${it.vector?.[ax.id] ?? 50}%`)
        .join(' · ');

      return `
        <div class="doppel-bezel is-interactive">
          <div class="doppel-core">
            <div class="o12-entity-head">
              ${img ? `<img class="${state.catalogTab === 'countries' ? 'o12-flag' : 'o12-portrait'}" src="${escapeHtml(img)}" alt="${escapeHtml(name)}" loading="lazy" onerror="this.style.display='none'" />` : ''}
              <div style="min-width:0;">
                <span class="o12-axis-code">${escapeHtml(sub)} ${it.lifespan ? `· ${escapeHtml(it.lifespan)}` : ''} ${it.period ? `· ${escapeHtml(it.period)}` : ''}</span>
                <h4 style="font-family:var(--font-display);font-size:1.05rem;font-weight:700;margin-top:3px;">${escapeHtml(name)}</h4>
              </div>
            </div>
            ${it.gender === 'female' ? `<div><span class="o12-eyebrow-pill is-plum">★ Mulheres na Política & Teoria</span></div>` : ''}
            <p style="font-size:0.85rem;color:var(--ink-secondary);">${escapeHtml(desc)}</p>
            <div style="font-family:var(--font-mono);font-size:0.72rem;color:var(--ink-muted);background:var(--bg-muted);padding:6px 10px;border-radius:8px;">
              ${escapeHtml(topAxes)}
            </div>
            <div><button type="button" class="btn-chip" data-action="open-compare-with" data-target="${prefix}:${it.id}">⚖️ ${escapeHtml(s.compareWithMeBtn)}</button></div>
            ${renderSourcesList(it.sources, s)}
          </div>
        </div>`;
    })
    .join('');

  return `
    <section>
      <div class="o12-section-head">
        <div>
          <h1 class="o12-section-title">📚 ${escapeHtml(s.navCatalogs)}</h1>
          <p class="o12-section-sub">${state.lang === 'en' ? '1,587 auditable entities with instant links to primary & empirical records.' : '1.587 perfis auditáveis com links diretos para bases acadêmicas e primárias.'}</p>
        </div>
      </div>

      <div class="o12-toolbar">
        <button type="button" class="o12-nav-pill ${state.catalogTab === 'women' ? 'is-active' : ''}" data-action="cat-tab" data-tab="women">★ ${escapeHtml(s.catalogTabWomen)}</button>
        <button type="button" class="o12-nav-pill ${state.catalogTab === 'personalities' ? 'is-active' : ''}" data-action="cat-tab" data-tab="personalities">${escapeHtml(s.catalogTabPersonalities)}</button>
        <button type="button" class="o12-nav-pill ${state.catalogTab === 'ideologies' ? 'is-active' : ''}" data-action="cat-tab" data-tab="ideologies">${escapeHtml(s.catalogTabIdeologies)}</button>
        <button type="button" class="o12-nav-pill ${state.catalogTab === 'countries' ? 'is-active' : ''}" data-action="cat-tab" data-tab="countries">${escapeHtml(s.catalogTabCountries)}</button>
        <button type="button" class="o12-nav-pill ${state.catalogTab === 'parties' ? 'is-active' : ''}" data-action="cat-tab" data-tab="parties">${escapeHtml(s.catalogTabParties)}</button>
        <input type="search" class="o12-input" placeholder="${escapeHtml(s.catalogSearchPlaceholder)}" value="${escapeHtml(state.catalogQuery)}" data-action="cat-search" />
      </div>

      ${subFilterHtml}

      <p style="font-family:var(--font-mono);font-size:0.78rem;color:var(--ink-muted);margin-bottom:14px;">
        Exibindo ${displayed.length} de ${items.length} perfis encontrados.
      </p>

      <div class="o12-grid-3">${cardsHtml}</div>
    </section>
  `;
}

function resolveEntity(token) {
  if (token === 'user:self') {
    const axes = getCurrentAxes();
    const vec = {};
    axes.forEach((a) => (vec[a.axisId] = a.leftPercent));
    return {
      id: 'user:self',
      name: state.lang === 'en' ? 'My 12D Vector' : 'Meu Vetor 12D',
      subtitle: state.lang === 'en' ? 'Active Session' : 'Sessão Atual',
      vector: vec
    };
  }
  const [type, id] = (token || '').split(':');
  const pool =
    type === 'ideology'
      ? IDEOLOGIES
      : type === 'country'
        ? COUNTRIES
        : type === 'party'
          ? PARTIES
          : PERSONALITIES;
  const found = pool.find((x) => x.id === id) || PERSONALITIES[0];
  return {
    id: `${type}:${found.id}`,
    name: found.name?.[state.lang] || found.name?.pt || found.id,
    subtitle: found.role?.[state.lang] || found.role?.pt || found.category?.[state.lang] || found.category?.pt || found.category || '',
    vector: found.vector || {}
  };
}

function renderCompareView(s) {
  const leftEnt = resolveEntity(state.compareLeftId);
  const rightEnt = resolveEntity(state.compareRightId);
  const pairAffinity = computeAffinity12D(leftEnt.vector, rightEnt.vector);

  const optionsList = [
    { val: 'user:self', label: state.lang === 'en' ? '★ My 12-Axis Profile (You)' : '★ Meu Perfil 12 Eixos (Você)' },
    ...PERSONALITIES.slice(0, 120).map((p) => ({
      val: `personality:${p.id}`,
      label: `👤 ${p.name[state.lang] || p.name.pt} (${p.role[state.lang] || p.role.pt})`
    })),
    ...IDEOLOGIES.slice(0, 80).map((i) => ({
      val: `ideology:${i.id}`,
      label: `💡 ${i.name[state.lang] || i.name.pt}`
    })),
    ...COUNTRIES.slice(0, 80).map((c) => ({
      val: `country:${c.id}`,
      label: `🌎 ${c.name[state.lang] || c.name.pt}`
    })),
    ...PARTIES.slice(0, 60).map((pa) => ({
      val: `party:${pa.id}`,
      label: `🏛️ ${pa.name[state.lang] || pa.name.pt}`
    }))
  ];

  for (const sel of [leftEnt, rightEnt]) {
    if (!optionsList.some((o) => o.val === sel.id)) {
      optionsList.unshift({ val: sel.id, label: `${sel.name} (${sel.subtitle})` });
    }
  }

  const rowsHtml = AXES.map((ax) => {
    const lv = Math.round((leftEnt.vector[ax.id] ?? 50) * 10) / 10;
    const rv = Math.round((rightEnt.vector[ax.id] ?? 50) * 10) / 10;
    const diff = Math.round(Math.abs(lv - rv) * 10) / 10;
    return `
      <div class="doppel-bezel">
        <div class="doppel-core">
          <div class="o12-axis-head">
            <strong>${escapeHtml(ax.code)} · ${escapeHtml(ax.label[state.lang] || ax.label.pt)}</strong>
            <span class="o12-axis-code" style="font-variant-numeric:tabular-nums;">Δ ${diff} pts</span>
          </div>
          <div class="o12-axis-poles">
            <span style="color:${ax.leftColor};">◀ ${escapeHtml(ax.leftPole[state.lang] || ax.leftPole.pt)}</span>
            <span style="color:${ax.rightColor};">${escapeHtml(ax.rightPole[state.lang] || ax.rightPole.pt)} ▶</span>
          </div>
          <div style="font-size:0.8rem;display:flex;justify-content:space-between;font-variant-numeric:tabular-nums;">
            <strong>${escapeHtml(leftEnt.name)}: ${lv}%</strong>
            <span>${(100 - lv).toFixed(1)}%</span>
          </div>
          <div class="o12-bipolar-track" style="height:12px;">
            <span class="o12-bipolar-center"></span>
            <div class="o12-bipolar-fill-left" style="width:${lv}%;background:${ax.leftColor};"></div>
          </div>
          <div style="font-size:0.8rem;display:flex;justify-content:space-between;font-variant-numeric:tabular-nums;margin-top:4px;">
            <strong>${escapeHtml(rightEnt.name)}: ${rv}%</strong>
            <span>${(100 - rv).toFixed(1)}%</span>
          </div>
          <div class="o12-bipolar-track" style="height:12px;">
            <span class="o12-bipolar-center"></span>
            <div class="o12-bipolar-fill-left" style="width:${rv}%;background:var(--accent-jade);"></div>
          </div>
        </div>
      </div>`;
  }).join('');

  return `
    <section>
      <div class="o12-section-head">
        <h1 class="o12-section-title">⚖️ ${escapeHtml(s.navCompare)}</h1>
        <span class="o12-affinity-pill" style="font-size:1.05rem;padding:8px 16px;">Compatibilidade: ${pairAffinity}%</span>
      </div>

      <div class="o12-toolbar">
        <div style="flex:1;min-width:240px;">
          <label style="display:block;font-family:var(--font-mono);font-size:0.74rem;font-weight:700;margin-bottom:4px;">PERFIL A</label>
          <select class="o12-select" style="width:100%;" data-action="cmp-left">
            ${optionsList.map((o) => `<option value="${escapeHtml(o.val)}" ${o.val === leftEnt.id ? 'selected' : ''}>${escapeHtml(o.label)}</option>`).join('')}
          </select>
        </div>
        <div style="flex:1;min-width:240px;">
          <label style="display:block;font-family:var(--font-mono);font-size:0.74rem;font-weight:700;margin-bottom:4px;">PERFIL B</label>
          <select class="o12-select" style="width:100%;" data-action="cmp-right">
            ${optionsList.map((o) => `<option value="${escapeHtml(o.val)}" ${o.val === rightEnt.id ? 'selected' : ''}>${escapeHtml(o.label)}</option>`).join('')}
          </select>
        </div>
      </div>

      <div class="o12-grid-2">${rowsHtml}</div>
    </section>
  `;
}

function renderMethodologyView(s) {
  return `
    <section>
      <div class="o12-section-head">
        <h1 class="o12-section-title">🔬 ${escapeHtml(s.navMethodology)}</h1>
        <span class="o12-eyebrow-pill is-jade">GNU AGPLv3 · OPEN SCIENCE</span>
      </div>
      <div class="o12-grid-2">
        <div class="doppel-bezel">
          <div class="doppel-core">
            <span class="o12-eyebrow-pill">01 · FÓRMULA HÍBRIDA EM RUST / WASM</span>
            <h3 style="font-family:var(--font-display);font-size:1.18rem;font-weight:700;">4 Invariantes Matemáticos em 12 Dimensões</h3>
            <p style="font-size:0.88rem;color:var(--ink-secondary);">Para impedir que usuários moderados recebam matches extremistas (um defeito clássico do cosseno puro), o núcleo WebAssembly do Open 12 Axes pondera:</p>
            <ul style="padding-left:18px;font-size:0.86rem;color:var(--ink-secondary);display:flex;flex-direction:column;gap:8px;">
              <li><strong>Proximidade Quadrática (42%):</strong> Distância por eixo com penalidade contínua via <code>tanh</code> ao cruzar o centro (50%).</li>
              <li><strong>Cosseno Aumentado (33%):</strong> Alinhamento direcional amortecido com raio <code>R = 8</code> perto do centro neutro.</li>
              <li><strong>Calibração de Intensidade Direcional (18%):</strong> Compara a magnitude L1 ponderada pelo alinhamento angular.</li>
              <li><strong>Penalidade de Outlier (7%):</strong> Norma L-infinito contínua (expoente 2.5) para divergências extremas isoladas.</li>
            </ul>
          </div>
        </div>
        <div class="doppel-bezel">
          <div class="doppel-core">
            <span class="o12-eyebrow-pill is-jade">02 · FONTES EMPÍRICAS VERIFICÁVEIS</span>
            <h3 style="font-family:var(--font-display);font-size:1.18rem;font-weight:700;">Bases Acadêmicas de Calibração</h3>
            <p style="font-size:0.88rem;color:var(--ink-secondary);">Cada perfil exibe links diretos para verificação imediata:</p>
            <ul style="padding-left:18px;font-size:0.86rem;color:var(--ink-secondary);display:flex;flex-direction:column;gap:8px;">
              <li><strong>Países & Regimes:</strong> <a href="https://www.v-dem.net/" target="_blank" rel="noopener noreferrer">V-Dem Institute</a>, Regional Authority Index (RAI), SIPRI e Freedom House.</li>
              <li><strong>Partidos:</strong> <a href="https://manifesto-project.wzb.eu/" target="_blank" rel="noopener noreferrer">Manifesto Project (MARPOR)</a>, <a href="https://www.chesdata.eu/" target="_blank" rel="noopener noreferrer">Chapel Hill Expert Survey</a> e ParlGov.</li>
              <li><strong>Lideranças & Teóricos:</strong> Registros nominais legislativos (Câmara/Senado/Voteview), FGV CPDOC e <a href="https://plato.stanford.edu/" target="_blank" rel="noopener noreferrer">Stanford Encyclopedia of Philosophy</a>.</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  `;
}

let revealObserver = null;
function initScrollReveals() {
  const nodes = document.querySelectorAll('[data-reveal]');
  if (!nodes.length) return;
  if (!('IntersectionObserver' in window)) {
    nodes.forEach((n) => n.classList.add('is-revealed'));
    return;
  }
  if (revealObserver) revealObserver.disconnect();
  revealObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          revealObserver.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
  );
  nodes.forEach((n) => revealObserver.observe(n));
}

function syncDeckLayers() {
  const deckCards = document.querySelectorAll('.o12-deck-card');
  const dots = document.querySelectorAll('.o12-deck-dot');
  const len = deckCards.length;
  if (!len) return;
  deckCards.forEach((el, idx) => {
    const layer = (idx - state.deckIndex + len) % len;
    el.setAttribute('data-layer', String(layer));
  });
  dots.forEach((el, idx) => {
    el.classList.toggle('is-active', idx === state.deckIndex);
  });
}

function renderApp(useViewTransition = false) {
  const doRender = () => {
    document.documentElement.setAttribute('data-theme', state.theme);
    const s = UI_STRINGS[state.lang] || UI_STRINGS.pt;
    const root = document.getElementById('app');
    if (!root) return;

    let mainContent = '';
    if (state.view === 'home') mainContent = renderHomeView(s);
    else if (state.view === 'quiz') mainContent = renderQuizView(s);
    else if (state.view === 'results') mainContent = renderResultsView(s);
    else if (state.view === 'catalogs') mainContent = renderCatalogsView(s);
    else if (state.view === 'compare') mainContent = renderCompareView(s);
    else if (state.view === 'methodology') mainContent = renderMethodologyView(s);

    root.innerHTML = `
      <div class="o12-atmosphere" aria-hidden="true"></div>
      <div class="o12-grain" aria-hidden="true"></div>
      <div class="o12-app-shell">
        ${renderNavbar(s)}
        <main class="o12-main">${mainContent}</main>
        <footer class="o12-footer">
          <div class="o12-footer-inner">
            <div>
              <strong style="font-family:var(--font-display);color:var(--ink-primary);">Open 12 Axes — Observatório Aberto de Espectro Político</strong>
              <p style="margin-top:4px;">Software livre sob licença <strong>GNU AGPL-3.0-or-later</strong>. Zero rastreamento, zero paywall, execução 100% local.</p>
            </div>
            <div style="display:flex;gap:16px;flex-wrap:wrap;font-family:var(--font-mono);font-size:0.78rem;">
              <a href="https://www.gnu.org/licenses/agpl-3.0.en.html" target="_blank" rel="noopener noreferrer">GNU AGPLv3</a>
              <a href="https://www.v-dem.net/" target="_blank" rel="noopener noreferrer">V-Dem Dataset</a>
              <a href="https://manifesto-project.wzb.eu/" target="_blank" rel="noopener noreferrer">MARPOR</a>
            </div>
          </div>
        </footer>
      </div>
    `;

    initScrollReveals();
  };

  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (useViewTransition && document.startViewTransition && !reduceMotion) {
    document.startViewTransition(() => doRender());
  } else {
    doRender();
  }
}

function attachEvents() {
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) {
      if (state.openGlossaryId) {
        state.openGlossaryId = null;
        renderApp();
      }
      return;
    }

    const action = btn.getAttribute('data-action');

    if (action === 'nav') {
      state.view = btn.getAttribute('data-view') || 'home';
      state.mobileMenuOpen = false;
      window.scrollTo({ top: 0, behavior: 'smooth' });
      renderApp(true);
    } else if (action === 'toggle-mobile-menu') {
      state.mobileMenuOpen = !state.mobileMenuOpen;
      renderApp();
    } else if (action === 'toggle-lang') {
      state.lang = state.lang === 'pt' ? 'en' : 'pt';
      saveState();
      renderApp(true);
    } else if (action === 'toggle-theme') {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      saveState();
      renderApp();
    } else if (action === 'cycle-deck') {
      state.deckIndex = (state.deckIndex + 1) % HERO_SAMPLE_VECTORS.length;
      syncDeckLayers();
    } else if (action === 'set-deck') {
      state.deckIndex = parseInt(btn.getAttribute('data-deck') || '0', 10);
      syncDeckLayers();
    } else if (action === 'inspect-sample') {
      e.stopPropagation();
      const idx = parseInt(btn.getAttribute('data-sample-idx') || '0', 10);
      state.customVector = { ...HERO_SAMPLE_VECTORS[idx].vector };
      state.view = 'results';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      renderApp(true);
    } else if (action === 'start-quiz') {
      state.quizMode = btn.getAttribute('data-mode') || 'short';
      state.quizQuestions = selectQuestionsForMode(state.quizMode);
      state.currentIndex = 0;
      state.inArchetypes = false;
      state.archetypeIndex = 0;
      state.customVector = null;
      state.view = 'quiz';
      saveState();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      renderApp(true);
    } else if (action === 'load-demo') {
      state.customVector = null;
      state.view = 'results';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      renderApp(true);
    } else if (action === 'clear-session') {
      state.answers = {};
      state.archetypeAnswers = {};
      state.customVector = null;
      history.replaceState(null, '', window.location.pathname);
      saveState();
      renderApp();
    } else if (action === 'toggle-glossary') {
      e.stopPropagation();
      const gid = btn.getAttribute('data-gid');
      state.openGlossaryId = state.openGlossaryId === gid ? null : gid;
      renderApp();
    } else if (action === 'answer') {
      const qid = btn.getAttribute('data-qid');
      const val = parseFloat(btn.getAttribute('data-val'));
      state.answers[qid] = val;
      state.customVector = null;
      state.openGlossaryId = null;
      saveState();
      if (state.autoAdvance) {
        if (state.currentIndex < state.quizQuestions.length - 1) {
          state.currentIndex += 1;
        } else {
          state.inArchetypes = true;
          state.archetypeIndex = 0;
        }
      }
      renderApp();
    } else if (action === 'enter-archetypes') {
      state.inArchetypes = true;
      state.archetypeIndex = 0;
      renderApp(true);
    } else if (action === 'answer-arch') {
      const aid = btn.getAttribute('data-aid');
      const oid = btn.getAttribute('data-oid');
      state.archetypeAnswers[aid] = oid;
      saveState();
      if (state.archetypeIndex < ARCHETYPES.length - 1) {
        state.archetypeIndex += 1;
        renderApp();
      } else {
        state.inArchetypes = false;
        state.view = 'results';
        window.scrollTo({ top: 0, behavior: 'smooth' });
        renderApp(true);
      }
    } else if (action === 'arch-prev') {
      if (state.archetypeIndex > 0) {
        state.archetypeIndex -= 1;
      } else {
        state.inArchetypes = false;
      }
      renderApp();
    } else if (action === 'quiz-prev') {
      if (state.currentIndex > 0) state.currentIndex -= 1;
      renderApp();
    } else if (action === 'quiz-next') {
      if (state.currentIndex < state.quizQuestions.length - 1) state.currentIndex += 1;
      else state.inArchetypes = true;
      renderApp();
    } else if (action === 'finish-quiz') {
      state.inArchetypes = false;
      state.view = 'results';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      renderApp(true);
    } else if (action === 'set-chart') {
      state.resultChartMode = btn.getAttribute('data-chart') || 'rose';
      renderApp();
    } else if (action === 'toggle-simulator') {
      state.showLiveSimulator = !state.showLiveSimulator;
      renderApp();
    } else if (action === 'reset-simulator') {
      state.customVector = null;
      renderApp();
    } else if (action === 'swap-seat') {
      const seatKey = btn.getAttribute('data-seat');
      const pid = btn.getAttribute('data-pid');
      if (seatKey && pid) {
        state.cabinetOverrides[seatKey] = pid;
        renderApp();
      }
    } else if (action === 'copy-share-link') {
      navigator.clipboard?.writeText(window.location.href);
      state.copyFeedback = true;
      renderApp();
      setTimeout(() => {
        state.copyFeedback = false;
        renderApp();
      }, 1800);
    } else if (action === 'download-png') {
      const axes = getCurrentAxes();
      const report = buildFullOpenReport(axes, {
        lang: state.lang,
        religion: state.religionFilter,
        genderFilter: state.genderFilter
      });
      downloadReportCardPng(report, state.lang);
    } else if (action === 'export-json') {
      const axes = getCurrentAxes();
      const report = buildFullOpenReport(axes, {
        lang: state.lang,
        religion: state.religionFilter,
        genderFilter: state.genderFilter
      });
      const blob = new Blob(
        [
          JSON.stringify(
            {
              axes: report.axes,
              topIdeology: report.topIdeology,
              topCountry: report.topCountry,
              topPersonality: report.topPersonality
            },
            null,
            2
          )
        ],
        { type: 'application/json' }
      );
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'open-12axes-report.json';
      a.click();
    } else if (action === 'cat-tab') {
      state.catalogTab = btn.getAttribute('data-tab') || 'women';
      state.catalogCategoryFilter = 'all';
      renderApp();
    } else if (action === 'cat-sub') {
      state.catalogCategoryFilter = btn.getAttribute('data-sub') || 'all';
      renderApp();
    } else if (action === 'open-compare-with') {
      state.compareLeftId = 'user:self';
      state.compareRightId = btn.getAttribute('data-target') || 'personality:rosa-luxemburgo';
      state.view = 'compare';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      renderApp(true);
    }
  });

  document.addEventListener('change', (e) => {
    const el = e.target;
    const action = el.getAttribute?.('data-action');
    if (action === 'toggle-autoadvance') {
      state.autoAdvance = el.checked;
    } else if (action === 'change-religion') {
      state.religionFilter = el.value;
      renderApp();
    } else if (action === 'change-gender') {
      state.genderFilter = el.value;
      renderApp();
    } else if (action === 'cmp-left') {
      state.compareLeftId = el.value;
      renderApp();
    } else if (action === 'cmp-right') {
      state.compareRightId = el.value;
      renderApp();
    }
  });

  document.addEventListener('input', (e) => {
    const el = e.target;
    const action = el.getAttribute?.('data-action');
    if (action === 'sim-slider') {
      const axisId = el.getAttribute('data-axis');
      const val = parseFloat(el.value);
      if (!state.customVector) {
        const current = getCurrentAxes();
        state.customVector = {};
        current.forEach((a) => (state.customVector[a.axisId] = a.leftPercent));
      }
      state.customVector[axisId] = val;
      renderApp();
    } else if (action === 'cat-search') {
      state.catalogQuery = el.value;
      const cursorPos = el.selectionStart;
      renderApp();
      const inputAfter = document.querySelector('[data-action="cat-search"]');
      if (inputAfter) {
        inputAfter.focus();
        inputAfter.setSelectionRange(cursorPos, cursorPos);
      }
    }
  });

  // Pointer spotlight tracking strictly on hovered card core
  document.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const core = e.target.closest('.doppel-bezel.is-interactive > .doppel-core');
    if (!core) return;
    const rect = core.getBoundingClientRect();
    core.style.setProperty('--spot-x', `${Math.round(e.clientX - rect.left)}px`);
    core.style.setProperty('--spot-y', `${Math.round(e.clientY - rect.top)}px`);
  });

  // Crisp, zero-animation keyboard shortcuts in Quiz view
  document.addEventListener('keydown', (e) => {
    if (state.view !== 'quiz' || state.inArchetypes) return;
    if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;

    const keyMap = { '1': 2, '2': 1, '3': 0, '4': -1, '5': -2 };
    if (keyMap[e.key] !== undefined) {
      const q = state.quizQuestions[state.currentIndex];
      if (!q) return;
      state.answers[q.id] = keyMap[e.key];
      state.customVector = null;
      saveState();
      if (state.autoAdvance && state.currentIndex < state.quizQuestions.length - 1) {
        state.currentIndex += 1;
      }
      renderApp();
    } else if (e.key === 'ArrowLeft' && state.currentIndex > 0) {
      state.currentIndex -= 1;
      renderApp();
    } else if (e.key === 'ArrowRight' && state.currentIndex < state.quizQuestions.length - 1) {
      state.currentIndex += 1;
      renderApp();
    }
  });

  // Auto-rotate hero sample deck gently every 6.5s when on Home
  if (deckTimer) clearInterval(deckTimer);
  deckTimer = setInterval(() => {
    if (state.view === 'home' && !document.hidden) {
      state.deckIndex = (state.deckIndex + 1) % HERO_SAMPLE_VECTORS.length;
      syncDeckLayers();
    }
  }, 6500);
}

loadSavedState();
attachEvents();
initWasmEngine().then(() => {
  renderApp();
});
renderApp();
