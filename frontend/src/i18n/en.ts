// Dicionário de UI em inglês: só é baixado por quem abre o site em inglês.
import type { PersonalityCategory, ProfileDimension } from '../types/quiz';
import type { Strings } from './index';

export const en: Strings = {
  htmlLang: 'en',
  docTitle: "Polus · 12 Axes — Free Political Test: What's Your Political Ideology?",
  loadingAnalysis: 'Loading political analysis...',
  loadingQuiz: 'Loading quiz...',
  loadingResult: 'Loading results...',
  tryAgain: 'Try again',
  crashTitle: 'Something went wrong',
  crashBody: 'The page hit an unexpected error. Reload to try again.',
  crashBodyWithProgress: 'The page hit an unexpected error, but your answers are saved. Reload and choose to continue where you left off.',
  crashReload: 'Reload the page',
  resumeEyebrow: 'Quiz in progress',
  resumeTitle: 'Pick up where you left off',
  resumeBody: (answered, total) => `You have answered ${answered} of ${total} questions. Your answers are saved in this browser.`,
  resumeContinue: 'Continue',
  resumeDiscard: 'Start over',
  resumeUnavailable: 'The previous quiz could not be resumed. Please start a new one.',
  doneEyebrow: 'Test completed',
  doneTitle: 'You have already taken the test',
  doneBody: (name) => `Your result was ${name}. It is saved in this browser, just open it again.`,
  doneView: 'View results',
  doneRetake: 'Retake the test',
  editAnswersButton: 'Edit answers',
  editAnswersTitle: 'Edit answers',
  editAnswersGroupsAria: 'Axes',
  editAnswersArchetype: 'Archetype',
  editAnswersReligion: 'Your religion',
  editAnswersChanged: (count) => (count === 0 ? 'No changes' : count === 1 ? '1 answer changed' : `${count} answers changed`),
  editAnswersCancel: 'Cancel',
  editAnswersSave: 'Save answers',
  editAnswersSaving: 'Recalculating…',
  editAnswersDiscard: 'Discard the changes you have not saved?',
  editAnswersLoading: 'Loading your answers…',
  editAnswersUnavailable: 'Your answers could not be opened: the questions changed after you took the test.',
  skipToContent: 'Skip to content',
  backToStartAria: 'Back to start',
  mainNavAria: 'Main navigation',
  navHow: 'How it works',
  navAxes: '13 Axes',
  navSpectrum: 'Spectrum',
  navFaq: 'FAQ',
  navBooks: 'Books',
  navIdeologies: 'Ideologies',
  navPersonalities: 'Personalities',
  navCountries: 'Countries',
  navParties: 'Parties',
  navCompare: 'Compare',
  navSupport: 'Support',
  langToggleLabel: 'PT',
  langToggleAria: 'Language',
  redoQuiz: 'Retake quiz',
  religionLabel: 'Religion',
  religionQuestion: 'Do you follow a religion? We only use this to tailor your recommendations.',
  religionNone: 'No religion, agnostic or atheist',
  religionNames: {
    christianity: 'Christianity',
    judaism: 'Judaism',
    islam: 'Islam',
    buddhism: 'Buddhism',
    hinduism: 'Hinduism',
    other: 'Other religion'
  },
  denominationLabel: 'Christian tradition',
  denominationQuestion: 'Which Christian tradition do you follow?',
  denominationNames: { catholic: 'Catholic', protestant: 'Protestant', orthodox: 'Orthodox' },
  restartQuiz: 'Restart quiz',
  heroEyebrow: 'Political discovery',
  h1Pre: 'Do you really know your ',
  h1Em: 'political ideology',
  h1Post: '?',
  introLead:
    'A single left–right line flattens real political thought. Position your views across an independent multidimensional model calibrated against sovereign states, parliamentary parties, and historical thinkers.',
  startQuiz: 'Discover my profile',
  seeAxes: 'See the 13 axes',
  heroLabels: ['Free', 'Anonymous', 'Fast', 'Instant result'],
  heroTeaserLabel: 'match',
  heroTeaserTag: 'Example result',
  heroDeckDot: (position, total) => `Show example ${position} of ${total}`,
  heroDeckAlt: (ideology) => `Example of the shareable result card: ${ideology}`,
  formats: {
    short: {
      label: 'Quick Adaptive',
      questionCount: '39 + 4',
      description: 'Fast 13-axis screening with 26 balanced anchors + 13 adaptive CAT items and 4 policy trade-offs.',
      duration: '4–5 min',
      action: 'Start Quick Mode'
    },
    extended: {
      label: 'Scientific Standard',
      questionCount: '52 + 5',
      description: '26 anchors + 26 Bayesian CAT questions targeting uncertain axes, plus 5 policy trade-offs.',
      duration: '6–8 min',
      action: 'Start Scientific Standard'
    },
    extreme: {
      label: 'Complete Audit',
      questionCount: '260 + 6',
      description: 'Full 13×20 calibrated question battery + 6 trade-offs for maximum psychometric precision.',
      duration: '22–28 min',
      action: 'Start Complete Audit'
    }
  },
  axisInfoAria: (label) => `What does the ${label} axis mean?`,
  questionHelpAria: 'Understand this question',
  questionHelpLabel: 'Understand',
  themeToDarkAria: 'Switch to dark mode',
  themeToLightAria: 'Switch to light mode',
  questionHelpTitle: 'About this question',
  questionHelpPlain: 'In plain words',
  questionHelpAnalogy: 'Everyday analogy',
  questionHelpCountryContext: (countryName) => `Real-world reference: ${countryName}`,
  questionHelpAgree: 'If you agree',
  questionHelpDisagree: 'If you disagree',
  questionHelpNote: 'Worth remembering',
  questionHelpExample: 'Example',
  userCountry: {
    kickerAuto: 'REFERENCE COUNTRY · PRE-SELECTED FROM REGION/LANGUAGE',
    kickerManual: 'REFERENCE COUNTRY · SELECTED BY YOU',
    label: 'Your country (for examples inside explanations & National Mode)',
    selectAria: 'Select your reference country',
    note: 'All 260 questions are 100% universal across countries. Selecting your country only adapts examples inside the help (?) dialog and sets National Mode defaults — zero weight on scoring.',
    compactLabel: 'Country:'
  },
  closeLabel: 'Close',
  personalityInfoAria: (name) => `See details about ${name}`,
  closenessTitle: 'What brings you closer',
  closenessYou: 'You',
  insight: {
    closeTitle: (name) => `What brings you closer to ${name}`,
    closeNone: (name) => `You and ${name} do not clearly share a position on any axis.`,
    closeAxis: (axis, phrase, youPct, otherPct, name, gap) =>
      `In ${axis}, you both show ${phrase}. You sit at ${youPct}% on that side and ${name} at ${otherPct}%${gap < 8 ? ', practically the same spot' : gap < 15 ? ', very close' : ', with different intensity'}.`,
    apartTitle: 'Where you part ways',
    apartNone: (name) => `You and ${name} are not far apart on any axis.`,
    apartAxis: (axis, you, other, name, gap) => `In ${axis}, you part ways: you show ${you}, while ${name} shows ${other}. The distance between you on this axis is ${gap} ${gap === 1 ? 'point' : 'points'}.`,
    apartTiny: (axis, name, gap) =>
      `On ${axis}, the biggest difference between you and ${name} is only ${gap} ${gap === 1 ? 'point' : 'points'}: you are practically in the same spot.`,
    apartSame: (axis, phrase, youPct, otherPct, name, gap) =>
      `On ${axis}, you lean the same way but with different intensity: you both show ${phrase}, you at ${youPct}% and ${name} at ${otherPct}%. The distance between you on this axis is ${gap} ${gap === 1 ? 'point' : 'points'}.`,
    balanced: 'a balanced position',
    poles: {
      estrutura: { left: 'a preference for more autonomy for states and regions', right: 'a preference for a stronger central government' },
      representacao: { left: 'support for democracy and free elections', right: 'support for power concentrated in a leader or group' },
      poder: { left: 'a priority on security and order', right: 'a priority on individual liberties' },
      imigracao: { left: 'a preference for assimilation into the national culture', right: 'support for several cultures living side by side' },
      geopolitica: { left: 'trust in multilateral alliances and international institutions', right: 'priority on strategic national sovereignty and multipolar autonomy' },
      soberania: { left: 'confidence in military deterrence and strategic security readiness', right: 'a preference for preventive diplomacy and peaceful resolution' },
      economia: { left: 'an emphasis on public ownership and services', right: 'an emphasis on private property and enterprise' },
      controle: { left: 'a preference for a planned, regulated economy', right: 'a preference for free markets and light regulation' },
      comercio: { left: 'support for protecting national industry', right: 'support for open international free trade' },
      religiao: { left: 'a preference for strict separation of religion and state (secular state)', right: 'support for religious principles shaping public life' },
      moral: { left: 'progressive social values', right: 'traditional social values' },
      ecologia: { left: 'priority on ecological transition and environmental preservation', right: 'priority on resource extraction and rapid industrial expansion' },
      tecnociencia: { left: 'enthusiasm for AI, biotechnology, and scientific acceleration', right: 'strict regulatory precaution over emerging technologies' }
    }
  },
  compareEyebrow: 'Comparative analysis',
  compareTitle: 'Comparative analysis',
  compareLead: 'Pick a personality, country or ideology and see, axis by axis, where you are close or far apart.',
  compareSearchLabel: 'Search a profile to compare',
  compareSearchPlaceholder: 'Search a personality, country or ideology',
  compareView: 'View',
  compareFieldCaption: 'Personality, country or ideology',
  compareFullView: 'See full comparison',
  compareExamplePlaceholder: 'Ex.: Donald Trump',
  compareAxesTitle: 'Your 13 axes',
  compareNoResults: 'No profiles found.',
  compareLoading: 'Comparing…',
  compareLoadError: 'Could not load the comparison. Please try again.',
  compareTypeLabels: { personality: 'Personality', country: 'Country', ideology: 'Ideology', party: 'Party or organization' },
  compareAxisAdverbs: {
    estrutura: 'structurally',
    geopolitica: 'geopolitically',
    soberania: 'strategically',
    economia: 'economically',
    comercio: 'commercially',
    religiao: 'religiously',
    moral: 'morally',
    ecologia: 'ecologically',
    tecnociencia: 'technoscientifically'
  },
  compareClosestLine: (adverb, name) => `You are ${adverb} compatible with ${name}.`,
  compareFarthestLine: (adverb, name) => `You are ${adverb} distant from ${name}.`,
  compareClosestFallback: (axis, name) => `In ${axis}, you are compatible with ${name}.`,
  compareFarthestFallback: (axis, name) => `In ${axis}, you are distant from ${name}.`,
  compareIdentical: (name) => `You and ${name} have practically identical positions on every axis.`,
  compareNearestLine: (axis, name) => `Your closest axis to ${name} is ${axis}.`,
  compareNoFarLine: (name) => `No axis is far from ${name}.`,
  compareValues: (pole, you, them, name) => `${pole}: you ${you}% · ${name} ${them}%.`,
  compareOptionAria: (name, type) => `${name}, ${type}`,
  comparePageDocTitle: 'Compare profiles — Polus',
  comparePageEyebrow: 'Compare profiles',
  comparePageTitle: 'Side by side, on the 13 axes',
  comparePageProfilesTitle: 'Profiles',
  comparePageNeedMore: 'Pick one more profile to compare.',
  comparePageFull: 'Up to 3 profiles. Remove one to pick another.',
  comparePageRemove: 'Remove',
  comparePageRemoveAria: (name) => `Remove ${name} from the comparison`,
  comparePageUnknown: 'Profile not found',
  comparePageNotFound: 'One of the profiles in this link does not exist. Remove it and pick another.',
  comparePageAxesTitle: 'The 13 axes',
  comparePageAxisAria: (axis, values) => `${axis}: ${values}`,
  comparePageCompassAria: (points) => `Political compass: ${points}`,
  comparePagePointAria: (name, right, authoritarian, traditional) =>
    `${name}, ${right}% right, ${authoritarian}% authoritarian, ${traditional}% traditionalist`,
  comparePageLegendAria: 'Compass legend',
  comparePagePairsTitle: 'Compatibility between them',
  comparePageSignatureTitle: 'What sets them apart',
  comparePageIdeologyTitle: 'Closest ideology',
  comparePageNavIdeologies: 'Ideologies',
  comparePageNavAxes: '13 Axes',
  comparePageNavSignature: 'Distinction',
  comparePageNavCountries: 'Countries',
  comparePageNavParties: 'Parties',
  comparePageNavCompass: 'Compass',
  comparePageNavCompatibility: 'Compatibility',
  comparePageCommonLabel: 'In common',
  comparePageNearestFor: (name) => `Closest to ${name}`,
  comparePageCountriesTitle: 'Closest countries',
  comparePagePartiesTitle: 'Closest parties',
  comparePageBalanced: 'Balanced',
  comparePageUnitPoints: 'pts',
  comparePageUnitPoint: 'pt',
  comparePageDivergeCap: (high, low, points) => `${high} and ${low} are ${points} ${points === 1 ? 'point' : 'points'} apart on this axis.`,
  comparePageAgreeCap: (points) => `This is where they meet: only ${points} ${points === 1 ? 'point' : 'points'} apart.`,
  comparePageOpposite: 'Opposite sides',
  comparePageOppositeCount: (count, total) => `They land on opposite sides in ${count} of ${total} axes.`,
  comparePageNoOpposite: 'No axis puts these profiles on opposite sides.',
  comparePageDiverge: 'Where they differ most',
  comparePageAgree: 'Where they agree most',
  comparePagePairLabel: 'Compatibility',
  peopleTitle: 'Compare with someone else',
  peopleLead: "Paste another person's result link and see, axis by axis, where you are close or far apart.",
  peopleNameLabel: "Other person's name",
  peopleNameCaption: 'Name',
  peopleUrlCaption: 'Result link',
  peopleNamePlaceholder: 'e.g. John',
  peopleUrlLabel: "Other person's result link",
  peopleUrlPlaceholder: 'Paste the link here',
  peoplePaste: 'Paste',
  peoplePasteBlocked: 'The browser did not allow reading the clipboard. Paste the link into the field with Ctrl+V.',
  peoplePasteBlockedTouch: 'Could not read the clipboard. Tap and hold the link field and choose Paste.',
  peoplePasteEmpty: 'Nothing copied yet. Copy the result link and tap Paste.',
  peopleCompare: 'Compare',
  peopleNameRequired: "Enter the other person's name.",
  peopleLinkMissing: (keys) => `This link does not have every axis (missing: ${keys}). Paste the full result link.`,
  peopleLinkInvalid: (keys) => `Invalid value in the link (${keys}). Each axis goes from 0 to 100.`,
  peopleYou: 'You',
  peopleOther: 'Someone else',
  peopleBoth: 'You two',
  compareBoth: 'Both',
  peopleShare: 'Share comparison',
  shareCompareLabel: 'COMPARISON',
  shareCompareFilePrefix: 'polus-comparison',
  shareCompareTitle: (percent) => `Our political compatibility: ${percent}% | Polus`,
  shareCompareMessage: (other, percent, mine, theirs, url) =>
    `I compared my political profile with ${other}'s on Polus!\n\n` +
    `🤝 Compatibility between us: ${percent}%\n\n` +
    `💡 My ideology:\n${mine}\n\n` +
    `💡 ${other}'s ideology:\n${theirs}\n\n` +
    `👉 See the comparison and take the quiz:\n${url}`,
  peopleSignatureTitle: 'What sets you apart',
  peopleDiverge: 'Where you differ most',
  peopleAgree: 'Where you agree most',
  peopleAgreeCap: (points) => `This is where you meet: only ${points} ${points === 1 ? 'point' : 'points'} apart.`,
  peopleOppositeCount: (count, total) => `You land on opposite sides in ${count} of ${total} axes.`,
  peopleNoOpposite: 'No axis puts you on opposite sides.',
  peopleBlocked: 'The browser blocked the new tab.',
  peopleRename: (name) => `Edit ${name}'s name`,
  peopleNameInputLabel: 'Name',
  peopleOpenLink: 'Open the comparison',
  peoplePersonalitiesTitle: 'Closest personalities',
  peopleValuesTitle: 'Values',
  peopleSharedValuesTitle: 'Shared values',
  peoplePairsTitle: 'Compatibility between you',
  peopleNavPersonalities: 'Personalities',
  peopleNavValues: 'Values',
  peopleNavSharedValues: 'In common',
  peoplePageDocTitle: 'Compare with someone else — Polus',
  peoplePageTitle: 'The two of you, on the 13 axes',
  peoplePagePeopleTitle: 'People',
  peoplePageBadLink: 'This comparison link is incomplete. Open your result and use "Compare with someone else".',
  peoplePageLoadError: 'Could not load the comparison. Please try again.',
  peoplePageLoading: 'Comparing…',
  axisExplanations: {
    estrutura:
      'Measures whether you prefer power distributed among states, cities, and local communities or a unitary national state with more uniform laws and command.',
    representacao:
      'Compares trust in elections, opposition, and democratic institutions with a preference for strong leadership, technocracy, monarchy, or authoritarian regimes.',
    poder:
      'Evaluates the balance between order, surveillance, punishment, and state control versus privacy, individual freedom, and civil autonomy.',
    imigracao:
      'Looks at whether you value cultural assimilation, language, and national identity or multiculturalism, open migration, and plurality of customs.',
    geopolitica:
      'Measures alignment between multilateral alliances and international law versus strategic national sovereignty and multipolar autonomy.',
    soberania:
      'Analyzes your stance between military deterrence and security readiness versus preventive diplomacy and peaceful conflict resolution.',
    economia:
      'Compares a preference for public ownership, state companies, and collective services with private property, privatization, and business leadership.',
    controle:
      'Evaluates state planning, regulation, and active economic policy against free markets, low interference, monetary autonomy, and competition.',
    comercio:
      'Measures protectionism, productive sovereignty, and tariffs against open international free trade and economic integration.',
    religiao:
      'Compares secularism and strict separation of religion and state with religious principles actively shaping law and public life.',
    moral:
      'Evaluates cultural progressivism, civil rights, and social change in contrast with tradition, family, customs, and moral conservatism.',
    ecologia:
      'Measures priority on ecological transition, climate limits, and biodiversity preservation against intensive resource extraction and rapid industrial growth.',
    tecnociencia:
      'Evaluates enthusiasm for AI, biotechnology, and scientific acceleration against strict regulatory precaution over emerging technologies.'
  },
  homeAxes: {
    estrutura: { label: 'Structure', leftPole: 'Federal', rightPole: 'Unitary' },
    representacao: { label: 'Representation', leftPole: 'Democracy', rightPole: 'Autocracy' },
    poder: { label: 'Power', leftPole: 'Security', rightPole: 'Liberty' },
    imigracao: { label: 'Immigration', leftPole: 'Assimilation', rightPole: 'Multiculturalism' },
    geopolitica: { label: 'Geopolitics', leftPole: 'Multilateralism', rightPole: 'Sovereignty' },
    soberania: { label: 'Defense & Peace', leftPole: 'Deterrence', rightPole: 'Diplomacy' },
    economia: { label: 'Economy', leftPole: 'Public', rightPole: 'Private' },
    controle: { label: 'Control', leftPole: 'Planning', rightPole: 'Free market' },
    comercio: { label: 'Trade', leftPole: 'Protectionism', rightPole: 'Free trade' },
    religiao: { label: 'Religion', leftPole: 'Secular', rightPole: 'Confessional' },
    moral: { label: 'Morality', leftPole: 'Progressive', rightPole: 'Traditionalist' },
    ecologia: { label: 'Ecology', leftPole: 'Preservation', rightPole: 'Extractivism' },
    tecnociencia: { label: 'Technoscience', leftPole: 'Acceleration', rightPole: 'Precaution' }
  },
  spectrumItems: [
    {
      id: 'left-radical',
      label: 'Radical left',
      tone: 'darkred',
      description:
        'Revolutionary or totalitarian single-party communism, with a planned economy, strong centralization, and concentrated state power.'
    },
    {
      id: 'left',
      label: 'Left',
      tone: 'green',
      description:
        'Advocates social democracy, progressivism, and greater state intervention in the economy within liberal democracy.'
    },
    {
      id: 'center',
      label: 'Center',
      tone: 'gray',
      description:
        'Seeks balance between left and right, market and state, reform and stability, with a moderate or pragmatic political stance.'
    },
    {
      id: 'right',
      label: 'Right',
      tone: 'blue',
      description:
        'Advocates conservatism, economic liberalism, and moderate nationalism within liberal democracy.'
    },
    {
      id: 'right-extreme',
      label: 'Far-right',
      tone: 'navy',
      description:
        'Fascism, racial nationalism, and oppressive theocracies, with explicit rejection of democracy and authoritarian concentration of power.'
    },
    {
      id: 'third-position',
      label: 'Third position',
      tone: 'purple',
      description:
        'A nationalist, corporatist synthesis that rejects both liberal capitalism and Marxism, outside the traditional left-right axis.'
    },
    {
      id: 'libertarian',
      label: 'Libertarian',
      tone: 'amber',
      description:
        'Advocates a minimal state, free markets, private property, and individual liberties, without proposing the total abolition of the state.'
    },
    {
      id: 'anarchist',
      label: 'Anarchist',
      tone: 'charcoal',
      description:
        'Rejects the state and all coercive authority, advocating free, voluntary, and self-managed social organization, from the left or the right.'
    }
  ],
  faqItems: [
    {
      question: 'Is Polus reliable and how does it compare to the original 12 Axes test?',
      answer:
        'Yes. Polus evolves the 12-axis paradigm to 13 orthogonal dimensions using Bayesian Item Response Theory (Samejima GRM & GGUM), Computerized Adaptive Testing (CAT), a dedicated non-opinion option, and empirical audits (V-Dem, WVS Wave 7, MARPOR, FGV), 100% free and open-source.'
    },
    {
      question: 'How long does it take?',
      answer:
        'Quick Adaptive (39 items + 4 trade-offs) takes about 4–5 minutes. Scientific Standard (52 items + 5 trade-offs) takes roughly 6–8 minutes. Complete Audit (260 items + 6 trade-offs) takes 22–28 minutes.'
    },
    {
      question: 'Can I retake it?',
      answer:
        'Yes. You can retake the political quiz as many times as you like, including choosing another depth to see how the 95% credible intervals narrow.'
    },
    {
      question: 'Is there a right answer?',
      answer:
        'There is no right answer. The test measures preferences about federalism, democracy, civil liberties, immigration, geopolitics, defense, economy, regulation, trade, secularism, morality, ecology, and technoscience.'
    },
    {
      question: 'How does Polus Engine v2.0 calculate?',
      answer:
        'Instead of crude Likert sums, Polus combines Bayesian IRT (GRM/GGUM), adaptive CAT targeting uncertain axes, forced-choice Conjoint trade-offs, 13D spatial proximity with Mirror Symmetry guarantees, and non-compensatory deal-breaker vetoes.'
    },
    {
      question: 'Does the result change across modes?',
      answer:
        'All three modes estimate the same 13-dimensional vector. Shorter modes retain wider transparent 95% credible intervals, while Complete Audit (260 items) narrows error margins to ±3.8 pp.'
    },
    {
      question: 'Is the test scientific?',
      answer:
        'Polus uses formal psychometric modeling (IRT, Bayesian CAT, Pragmatism Index, MFQ-2 Moral Foundations, Dual-Process RWA/SDO) as an auditable educational and comparative research tool rather than a clinical diagnosis.'
    },
    {
      question: 'Can I share it?',
      answer:
        'Yes. When you finish, you can share your 13-axis profile, compare with friends, and export a Complete Dossier in printable HTML, PDF, or JSON.'
    },
    {
      question: 'Does the test collect data?',
      answer:
        'Only with your explicit opt-in consent in the first-visit notice (LGPD Art. 11). When accepted, we collect anonymous telemetry (chosen format, time spent, 13-axis result, device info, and approximate timezone/region) with zero name, email, or sign-up.'
    },
    {
      question: 'Can I take it on my phone?',
      answer:
        'Yes. The adaptive quiz, 13-axis radar, tables, and dossiers are engineered for both mobile and desktop screens without horizontal scrolling.'
    },
    {
      question: 'What is Polus (evolution of 12 Axes)?',
      answer: 'Polus is a free open-source political profiler measuring 13 orthogonal axes (separating Ecology and Technoscience and splitting Geopolitics & Defense) to compare you against audited ideologies, countries, parties, and political figures.'
    },
    {
      question: 'Does Polus include a political compass?',
      answer: 'Yes. Results include a 2D+1 political compass (left × right, authoritarian × libertarian, and social bar) as a visual summary alongside the full 13-axis breakdown and psychometric indices.'
    },
    {
      question: 'How do I find my compatible political ideology?',
      answer: 'Choose Quick Adaptive (39+4), Scientific Standard (52+5), or Complete Audit (260+6). Polus calculates ideology matches with 95% confidence bounds, pragmatism score, and Discourse vs. Practice comparisons.'
    },
    {
      question: 'Can I find out which country, party, or political figure matches me?',
      answer: 'Yes. Polus compares your 13-axis vector against 320 countries/regimes, 207 political parties, and 784 historical & contemporary figures — with an instant Global ↔ National Mode switch.'
    },
    {
      question: 'How many questions does the political quiz have?',
      answer: 'There are three adaptive modes backed by a 260-item calibrated bank: Quick Adaptive (39 + 4 trade-offs), Scientific Standard (52 + 5 trade-offs), and Complete Audit (260 + 6 trade-offs).'
    }
  ],
  howEyebrow: 'How it works',
  howTitle: 'How Polus Engine v2.0 works',
  howLead:
    'An open psychometric political profiler: answer universal propositions and forced-choice trade-offs while Polus estimates your 13 dimensions with transparent credible intervals.',
  steps: [
    {
      title: 'Answer cleanly or skip uncertain items',
      text: 'Rate clear propositions or pick "No opinion" so unfamiliar topics never artificially drag your score toward 50%.'
    },
    {
      title: 'Bayesian CAT + Conjoint Trade-Offs',
      text: 'The engine routes follow-ups toward high-uncertainty axes and adds real policy trade-offs, priorities, and deal-breaker vetoes.'
    },
    {
      title: 'Full transparent audit',
      text: 'Inspect your 13 axes with 95% CI, Pragmatism Index, Moral Foundations, National Mode, and 100% of your answered items.'
    }
  ],
  axesGuideEyebrow: '13 orthogonal axes',
  axesGuideTitle: 'What does each axis mean?',
  axesGuideLead:
    'Polus decouples state power, economics, geopolitics, defense, ecology, and technoscience into 13 orthogonal dimensions — preventing artificial bundling.',
  discoveryEyebrow: 'What you will discover',
  discoveryTitle: 'A complete portrait of your political convictions',
  discoveryLead:
    'More than left or right: your result shows who, where, and how strongly your ideas actually align.',
  discoveryItems: [
    { icon: 'ideology', title: 'Your ideology', text: 'Which political current matches you' },
    { icon: 'country', title: 'Your country', text: 'Which nation thinks most like you' },
    { icon: 'personality', title: 'Your political leader', text: 'Which historical figure is your ideological match' },
    { icon: 'books', title: 'Recommended books', text: 'A notable book from each political figure matching you' },
    { icon: 'profile', title: 'Your profile', text: 'A complete portrait of your convictions' },
    { icon: 'compatibility', title: 'Compatibility', text: 'How much you truly agree with your own ideology' }
  ],
  exampleEyebrow: 'Real example',
  exampleTitle: "Here's what your result looks like",
  exampleCaption: 'Illustrative example using real data from the Polus catalog.',
  exampleCta: 'I want to see my result',
  spectrumEyebrow: 'Political spectrum',
  spectrumTitle: 'Discover your political spectrum',
  spectrumLead:
    'The result helps you visualize your political position between left, right, and center, and also identifies more radical, authoritarian, or libertarian forms that fall outside that axis, such as far-right, radical left, third position, libertarianism, and anarchism.',
  faqTitle: 'Frequently asked questions',
  faqLead: 'Everything people usually ask before taking the test.',
  navStart: 'Start',
  navTakeTest: 'Take the test',
  menuAria: 'Open menu',
  roseAria: 'Rose of the 13 axes',
  spectrumBarAria: 'Political spectrum bar with the eight categories',
  versionsEyebrow: 'Versions',
  versionsTitle: 'Choose the depth',
  versionsLead:
    'Start with Quick Adaptive or deepen your assessment to narrow your 95% credible intervals. All modes estimate the exact same 13 dimensions.',
  variantEyebrow: 'Choose the format',
  variantTitlePre: 'Do you want speed or ',
  variantTitleEm: 'precision?',
  backToStart: 'Back to start',
  depthLabel: 'Depth',
  depthAria: (level) => `Depth ${level} of 3`,
  recommended: 'Recommended',
  formatNotes: [
    'All modes run the exact same Bayesian 13-axis engine',
    'Anonymous · No account required',
    'Shorter modes widen your transparent 95% credible intervals'
  ],
  variantLead:
    'The short version reveals the result quickly. The full version increases precision to bring your result closer to the ideological profiles.',
  quizNavAria: 'Quiz navigation',
  autoAdvance: 'Advance on answer',
  swapQuestion: 'Swap',
  swapQuestionAria: 'Swap this question for another on the same topic',
  back: 'Back',
  next: 'Next',
  calculating: 'Calculating…',
  seeResult: 'See results',
  archetypeSkip: 'Skip',
  errMissingAnswer: 'You still need to answer this question before seeing the result.',
  errLoadQuiz: 'Could not load the quiz.',
  errCalc: 'Could not calculate the result.',
  errImage: 'Could not generate the result image.',
  errHttp: (status) => `HTTP error ${status}`,
  resultsEyebrow: 'Analysis complete',
  resultsH1Pre: 'Your ideological ',
  resultsH1Em: 'profile',
  resultsLead: (count) =>
    `Analysis based on ${count} answers across 13 fundamental political dimensions (Polus Engine v2.0). Review your positions with 95% credible intervals and entity matches.`,
  resultsLeadShared:
    'Shared result: your positions across the 13 political axes and computed matches. Take the test to discover yours.',
  resultsSummaryAria: 'Analysis summary',
  metaTop: 'Top match',
  axesSectionEyebrow: 'Political axes',
  axesSectionTitle: 'Your 13 axes',
  proximityEyebrow: 'Ideological proximity',
  otherMatches: 'Other ideologies',
  navOnThisPage: 'On this page',
  resultsNavReport: 'Full analysis',
  resultsNavPremiumGroup: 'Full report',
  resultsNavAxisByAxis: 'Axis by axis',
  resultsNavDisagree: 'Disagreements',
  resultsNavGovernment: 'Ideal government',
  resultsNavTimeline: 'Timeline',
  resultsNavLiving: 'Where to live',
  resultsNavAxes: '13 axes',
  resultsNavSignature: 'Distinction',
  resultsNavCountries: 'Countries',
  resultsNavPersonalities: 'Personalities',
  resultsNavAreas: 'Areas',
  resultsNavBooks: 'Books',
  resultsNavParties: 'Parties',
  resultsNavIdeologies: 'Ideologies',
  resultsNavCompass: 'Compass',
  resultsNavValues: 'Values',
  valuesSectionTitle: 'Your values',
  valuesNeutralTag: 'Balanced position',
  valueInfoAria: (name) => `Details about ${name}`,
  compassTitle: 'Political compass',
  compassAuthoritarian: 'Authoritarianism',
  compassLibertarian: 'Anarchism',
  compassLeft: 'Left',
  compassRight: 'Right',
  compassProgressive: 'Progressive',
  compassTraditionalist: 'Traditionalist',
  compassInfo: {
    aria: 'How the political compass is made',
    title: 'How the compass is made',
    authLead: 'The authoritarian × libertarian axis',
    authText: 'measures the degree of concentration of political power and of state intervention in the lives of individuals. It considers three main dimensions: individual liberties, political representation and state structure.',
    econLead: 'The left × right axis',
    econText: 'measures how far left or right you sit based on economic organization: from collective ownership and state planning on one side to private property and free markets on the other. It considers the fundamental dimensions of economy (ownership of the means of production) and control (market versus planning and regulation).',
    socialLead: 'The social axis',
    socialText: 'measures the orientation of your values between progressivism and traditionalism, reflecting your position on customs, culture and social values.'
  },
  compassWith: 'with',
  compassSocialValues: 'social values',
  compassCenterLeft: 'Center-left',
  compassCenterRight: 'Center-right',
  compassSpectrumLabels: {
    'esq-radical': 'Radical left',
    esquerda: 'Left',
    centro: 'Centrist',
    direita: 'Right',
    'ext-direita': 'Far-right',
    terceira: 'Third position',
    libertario: 'Libertarian',
    anarquismo: 'Anarchist'
  },
  compassSocialLabels: {
    veryProgressive: 'Strongly progressive',
    progressive: 'Progressive',
    moderate: 'Moderate',
    traditional: 'Traditionalist',
    veryTraditional: 'Strongly traditionalist'
  },
  compassNote: {
    label: 'On the compass:',
    hints: {
      terceira: 'The Third Position joins a strong state to nation and tradition. The compass measures economy and power; nation, morals and religion are left out.',
      'ext-direita': 'The far right is defined by hierarchy and identity. The compass measures economy and power; morals, religion and nation are left out.',
      'esq-radical': 'The radical left is defined by revolution and collectivization. The compass measures economy and power; the revolutionary project is left out.',
      libertarian: 'Your ideology sits on the border between two regions. The compass measures economy and power, and a small difference in either decides the side.',
      generic: 'The compass measures 5 of the 13 axes; the other 8 are left out.'
    }
  },
  compassAria: (right, authoritarian, traditional) =>
    `Your position: ${right}% toward the right, ${authoritarian}% toward authoritarian and ${traditional}% toward traditionalist.`,
  countriesSectionTitle: 'Countries closest to you',
  countryCurrentTab: 'Present-day',
  countryHistoricalTab: 'Historical',
  countriesDistantTitle: 'Furthest from you',
  partiesSectionTitle: 'Parties closest to you',
  partyCurrentTab: 'Active party',
  partyHistoricalTab: 'Historical party',
  partiesDistantTitle: 'Furthest from you',
  partyLogoAlt: (name) => `Symbol of ${name}`,
  partyLogoUnavailable: 'Symbol unavailable',
  personalitiesSectionTitle: 'Figures closest to you',
  personalitiesByAreaTitle: 'Also close to you, by field',
  dimensionsTitle: 'Also close to you, by dimension of your profile',
  dimensionLabels: {
    political: 'Politically',
    social: 'Socially',
    economic: 'Economically',
  },
  booksEyebrow: 'Go further',
  booksTitle: 'Further reading',
  booksTopLabel: 'Closest to you',
  booksAuthorLabel: 'Author',
  booksLead: 'One work by each of the figures closest to your results.',
  booksWhy: (pct) => `${pct}% compatible`,
  booksYearBc: (year) => `${year} BC`,
  booksCta: 'See on Amazon',
  areasGeneralTitle: 'The closest figures to your results',
  areasSectionTitle: 'The closest figures by field',
  areasTabsAria: 'How figures are grouped',
  areasGeneralTab: 'Overall compatibility',
  areasByAreaTab: 'Field',
  exportCsv: 'Export spreadsheet',
  paywallTitle: 'Full report',
  paywallLead: 'Understand how you see the world axis by axis, find out which current country or region looks most like you, and much more.',
  paywallUnlockTitle: 'Get access to the complete result of your political views',
  paywallPreviewTitles: [
    'Full analysis, axis by axis',
    'Where you disagree most',
    'Your ideal government',
    'Your ideological timeline',
    '10 countries or regions to live in'
  ],
  paywallModalTag: 'Your full report',
  paywallModalTitle: 'Get access to the complete result of your political views',
  paywallModalLead: 'Understand how you see the world axis by axis, find out which current country or region looks most like you, and much more.',
  paywallPdfTitle: 'Take your full report as a PDF',
  paywallPdfLead: 'The analysis of all 13 axes, your ideal government and the countries to live in, in a PDF to keep and reread whenever you like.',
  paywallIncludesTitle: 'What you unlock:',
  paywallIncludes: [
    { lead: 'Your ideal government:', text: 'nine posts filled by people who think like you.' },
    { lead: 'Which country to move to:', text: 'the 10 countries closest to your ideals.' },
    { lead: 'Where you disagree most:', text: 'with the ideology, figure and country closest to you.' },
    { lead: 'All 13 axes, one by one:', text: 'what each of your positions reveals, why it is praised and why it is criticized.' },
    { lead: 'Your timeline:', text: 'who thought like you, from Antiquity to the 21st century.' },
    { lead: 'Your ideal leader by field:', text: 'politics, economics, philosophy and more.' },
    { lead: 'Full ranking and PDF:', text: 'the whole catalog in a spreadsheet, and the report to keep.' }
  ],
  paywallOnce: 'one-time payment, no subscription',
  paywallBlockCta: {
    axes: 'Unlock my full analysis',
    disagree: 'Unlock my full report',
    government: 'Unlock my ideal government',
    timeline: 'Unlock my timeline',
    countries: 'Unlock my 10 regions'
  },
  paywallTeaser: {
    axisTag: 'Your most striking axis',
    disagreeWith: (name) => `The 3 axes where you differ most from ${name}.`,
    seats: ['Political leader', 'Deputy political leader', 'Head of the Economy'],
    eras: ['Antiquity', 'Middle Ages'],
    topCountry: 'Closest today'
  },
  paywallInstant: 'Unlocked right after payment.',
  paywallGuarantee: '14-Day Guarantee',
  paywallPayWith: 'Payment methods: cards, PayPal, Apple Pay, Google Pay and more, depending on your country',
  paywallPrice: 'US$ 3.99',
  paywallCta: 'Unlock my full report',
  paywallChecking: 'Confirming your payment...',
  paywallProblems: {
    denied: 'This payment does not apply to this result, or it was refunded.',
    unavailable: 'Service unavailable at the moment, please try again in a few moments.',
    timeout: 'The payment has not been confirmed yet.'
  },
  paywallRetry: 'Check again',
  paywallOpening: 'Opening the payment...',
  paywallEmailLabel: 'Your email',
  paywallEmailPlaceholder: 'you@example.com',
  paywallEmailInvalid: 'Enter a valid email.',
  unlockedTag: 'Payment confirmed',
  unlockedTitle: 'Your full report is unlocked!',
  unlockedLead: 'You can now access your full report. To open it later, save the access link below.',
  unlockedCta: 'See report',
  unlockedCopy: 'Copy access link',
  unlockedCopied: 'Link copied!',
  areasLockedTitle: 'Which figure is most compatible with you in each field?',
  areasLockedText: 'See the figure most compatible with you in politics, economics, philosophy and the other fields.',
  areasLockedCta: 'Unlock my full report',
  personalitiesDistantTitle: 'Furthest from you',
  ideologyDistantTitle: 'The ideology furthest from you',
  phraseTitle: 'A sentence that describes you',
  aboutIdeology: (ideology) => `About ${ideology}`,
  knowMoreAbout: (name) => `Learn more about ${name}`,
  showLess: 'Show less',
  matchTopKicker: 'Most compatible',
  dimensionsTitleShort: 'Also close, by dimension',
  phraseNote: (ideology) => `This is how someone from ${ideology} would sum up the society they want.`,
  signatureTitle: 'What sets you apart',
  signatureUnusualLabel: 'Your most unusual position',
  signatureCommonLabel: 'Your most typical position',
  signatureUnusualLead: (pole, percent) => `You lean further toward ${pole.toLowerCase()} than ${Math.round(percent)}% of the ideologies in the catalog.`,
  signatureUnusualLeadMax: (pole) => `No ideology in the catalog leans as far toward ${pole.toLowerCase()} as you do.`,
  signatureUnusualLeadBalanced: (axis, pole, percent) =>
    `Your position on ${axis} is middle of the road. Even so, that puts you further toward ${pole.toLowerCase()} than ${Math.round(percent)}% of the ideologies in the catalog.`,
  signatureUnusualNote: (axis) => `Of all 13 axes, ${axis} is where you depart most from the field. It is the trait that sets you apart.`,
  signatureCommonLead: (axis) => `Your position on ${axis} sits almost exactly at the catalog median.`,
  signatureCommonNote: (pole) => `This is common ground. You lean neither toward ${pole.toLowerCase()} nor to the opposite pole.`,
  signatureCommonNoteBalanced: (axis) => `You sit at the centre on ${axis}, and so does the catalog. This is where your profile stands out least.`,
  tensionLabel: 'Your internal tension',
  tensionCombo: (firstPole, secondPole) => `${firstPole} and ${secondPole} at the same time`,
  tensionRare: (count, total) => `Only ${count} of the ${total} ideologies in the catalog hold both of these positions.`,
  tensionUnique: 'No ideology in the catalog holds both of these positions.',
  tensionExamples: (names) => `Closest matches: ${names}.`,
  tensionNote: (firstAxis, secondAxis) => `In the catalog, ${firstAxis} and ${secondAxis} usually move together. You reverse that pattern.`,
  signatureMedian: 'Ideology median',
  signatureYou: 'You',
  signatureBigCap: (pole) => `of the ideologies lean less toward ${pole.toLowerCase()} than you do.`,
  signatureAtMedian: 'At the median',
  signatureAtCentre: 'At the centre',
  tensionRareShort: (count, total) => `Only ${count} of ${total} ideologies hold both of these positions.`,
  personalityCategories: {
    politico: 'Politics',
    religioso: 'Religion',
    economista: 'Economics',
    filosofo: 'Philosophy',
    teorico: 'Political theory',
    empresario: 'Business',
    intelectual: 'Intellectual life',
    ativista: 'Activism',
  },
  redoAnalysis: 'Retake analysis',
  share: 'Share',
  saveOrShare: 'Share result',
  generatingPng: 'Generating PNG...',
  sharePreviewTitle: 'Your result card',
  sharePreviewCompareTitle: 'Comparison card',
  sharePreviewAlt: 'Preview of your shareable result card',
  sharePreviewLoading: 'Generating your card preview',
  generatingPdf: 'Generating PDF...',
  downloadPdf: 'Download PDF',
  downloadPdfFull: 'Download your full report as PDF',
  report: {
    fileName: 'polus-report',
    docLabel: 'Full report',
    profileEyebrow: 'Your ideological profile',
    headerLabel: (ideology) => `Political profile report · ${ideology}`,
    kpiCountry: 'Closest country',
    kpiPersonality: 'Figure',
    kpiAxes: 'Axes analyzed',
    kpiAnswered: (count) => `${count} questions answered`,
    tocTitle: 'In this report',
    generatedOn: (date) => `Generated on ${date}`,
    axesIntro: 'Your position on each of the 13 axes. The bar starts at the center (50%) and extends toward the pole you lean to; the badge shows the intensity.',
    intensityLegend: 'Intensity',
    intensityLevels: ['Balanced · up to 57%', 'Leaning · 58 to 72%', 'Strong · 73 to 87%', 'Very strong · 88% or more'],
    alsoClose: 'Also close, by dimension of your profile',
    continued: 'continued',
    areasIntro: 'The figures in the catalog whose profile across the 13 axes most resembles yours.',
    booksIntro: 'One work by each of the figures closest to your results.',
    aboutTitle: 'About this report',
    aboutText: 'Polus compares your answers against profiles of ideologies, countries and figures across the same 13 orthogonal axes using IRT and 95% credible intervals; it is an analytical model, not a clinical label. Your answers are never sold.',
    ctaTitle: 'Retake the quiz or share it'
  },
  shareFilePrefix: 'polus-profile',
  shareCountriesFilePrefix: 'polus-countries',
  shareCountriesTitle: 'The countries closest to my profile | Polus',
  shareCountriesMessage: (country, percent) =>
    `See the countries closest to my political profile on Polus!\n\n` +
    `🌎 Most compatible present-day country:\n` +
    `${country} - ${percent}% compatibility\n\n` +
    `👉 Take the test and find yours:\nhttps://12axes.webglossdev.tech/en`,
  shareCountriesCta: 'Share nearby countries',
  sharePersonalitiesCta: 'Share nearby personalities',
  sharePartiesCta: 'Share nearby parties',
  shareCompassCta: 'Share values and compass',
  shareGovernmentCta: 'Share ideal government',
  shareTimelineCta: 'Share timeline',
  shareLivingCta: 'Share countries to live in',
  shareIdealGovernment: 'IDEAL GOVERNMENT',
  shareTimeline: 'TIMELINE',
  shareLiving: 'COUNTRIES TO LIVE IN',
  shareBestEra: 'MOST COMPATIBLE ERA',
  shareGovernmentFilePrefix: 'polus-ideal-government',
  shareGovernmentTitle: 'My ideal government | Polus',
  shareGovernmentMessage: (leader) =>
    `See my ideal government on Polus!\n\n` +
    `🏛️ Political leader:\n${leader}\n\n` +
    `👉 Take the test and build yours:\nhttps://12axes.webglossdev.tech/en`,
  shareTimelineFilePrefix: 'polus-timeline',
  shareTimelineTitle: 'My ideological timeline | Polus',
  shareTimelineMessage: (era) =>
    `See my ideological timeline on Polus!\n\n` +
    `⏳ Most compatible era:\n${era}\n\n` +
    `👉 Take the test and find yours:\nhttps://12axes.webglossdev.tech/en`,
  shareLivingFilePrefix: 'polus-countries-to-live-in',
  shareLivingTitle: 'The countries where I would live | Polus',
  shareLivingMessage: (country, percent) =>
    `See the countries where I would feel at home, according to Polus!\n\n` +
    `🌎 Most compatible:\n${country} - ${percent}% compatibility\n\n` +
    `👉 Take the test and find yours:\nhttps://12axes.webglossdev.tech/en`,
  shareNearbyPersonalities: 'NEARBY PERSONALITIES',
  shareNearbyParties: 'NEARBY PARTIES',
  shareValuesCompass: 'VALUES AND COMPASS',
  sharePersonalitiesFilePrefix: 'polus-personalities',
  sharePersonalitiesTitle: 'The personalities closest to my profile | Polus',
  sharePersonalitiesMessage: (name, percent) =>
    `See the personalities closest to my political profile on Polus!\n\n` +
    `👤 Most compatible personality:\n` +
    `${name} - ${percent}% compatibility\n\n` +
    `👉 Take the test and find yours:\nhttps://12axes.webglossdev.tech/en`,
  sharePartiesFilePrefix: 'polus-parties',
  sharePartiesTitle: 'The parties closest to my profile | Polus',
  sharePartiesMessage: (name, percent) =>
    `See the parties closest to my political profile on Polus!\n\n` +
    `🏛️ Most compatible present-day party:\n` +
    `${name} - ${percent}% compatibility\n\n` +
    `👉 Take the test and find yours:\nhttps://12axes.webglossdev.tech/en`,
  shareCompassFilePrefix: 'polus-compass',
  shareCompassTitle: 'My values and my political compass | Polus',
  shareCompassMessage: (ideology) =>
    `See my values and my political compass on Polus!\n\n` +
    `💡 My ideology:\n${ideology}\n\n` +
    `👉 Take the test and find yours:\nhttps://12axes.webglossdev.tech/en`,
  shareMessage: (ideology, ideologyPct, country, countryPct, personality, personalityPct) =>
    `I discovered my ideological profile on Polus!\n\n` +
    `💡 Most compatible ideology:\n` +
    `${ideology} - ${ideologyPct}% compatibility\n\n` +
    `🌎 Most compatible country/nation:\n` +
    `${country} - ${countryPct}% compatibility\n\n` +
    `👤 Most compatible personality:\n` +
    `${personality} - ${personalityPct}% compatibility\n\n` +
    `👉 Take the test and share your result:\nhttps://12axes.webglossdev.tech/en`,
  progress: (current, total) => `Question ${current} of ${total}`,
  progressDone: (percent) => `${percent}% complete`,
  archetypeHeader: 'Identifying your archetype',
  archetypeStep: (current, total) => `${current} of ${total}`,
  progressAria: (percent) => `Quiz progress: ${percent}%`,
  answersAria: 'Answer options',
  countryKicker: 'Most compatible country',
  flagLabel: 'Flag',
  flagHistoricLabel: 'Flag / historical symbol',
  flagAlt: (label, name) => `${label} of ${name}`,
  flagUnavailable: 'Flag unavailable',
  flagUnavailableAria: (name) => `Flag unavailable for ${name}`,
  personalityKicker: 'Most compatible personality',
  portraitAlt: (name) => `Portrait of ${name}`,
  portraitUnavailableAria: (name) => `Portrait unavailable for ${name}`,
  compatibilityAria: (pct) => `Compatibility: ${pct} percent`,
  matchWord: 'match',
  compatibilityLevels: {
    veryHigh: 'Very high compatibility',
    high: 'High compatibility',
    medium: 'Medium compatibility',
    low: 'Low compatibility',
    veryLow: 'Very low compatibility'
  },
  shareTitle: 'My ideological profile | Polus',
  shareTopMatch: 'Top match',
  shareCountry: 'Most compatible country',
  sharePersonality: 'Personality',
  shareResultLabel: 'MY RESULT',
  shareMostCompatible: 'MOST COMPATIBLE',
  shareYourAxes: 'YOUR 13 AXES',
  shareOtherPersonalities: 'OTHER PERSONALITIES',
  shareNearbyCountries: 'NEARBY COUNTRIES',
  shareFooterCta: 'DISCOVER YOUR PROFILE',
  shareFooterUrl: '12AXES.WEBGLOSSDEV.TECH',
  supportEyebrow: 'Support the project',
  supportTitle: '',
  ossEyebrow: 'Open source',
  ossTitle: 'An independent, transparent project',
  ossLead: "You don't have to take our word for it. The Polus (Open 12 Axes) code is public: you can see how every answer is scored, how compatibility is calculated and where the profiles come from.",
  ossCards: [
    { title: 'Independent', text: 'No ties to parties, governments or campaigns. Nobody pays to appear in your result.' },
    { title: 'Auditable', text: 'Answer scoring and the compatibility calculation live in the code, with no black box.' },
    { title: 'Verifiable', text: 'Questions, ideologies, countries and personalities are stored in versioned files with a public history.' },
    { title: 'Collaborative', text: 'Found a biased question or an inaccurate profile? Open an issue or send a pull request.' }
  ],
  ossBarText: 'Read the code, audit the data and contribute on GitHub.',
  ossGithubCta: 'View on GitHub',
  footerRights: '© 2026 webglossdev · Polus · GNU AGPLv3 (§7)',
  footerUpstream: 'Modified from the original Peacoke/twelve-axes and atsince/12axes projects',
  footerGithub: 'GitHub (@webglossdev)',
  footerProject: 'Project',
  footerExplore: 'Explore',
  footerAbout: 'About',
  footerContribute: 'Contributing',
  footerLicense: 'GNU AGPLv3 License',
  footerTerms: 'Terms of use',
  footerPrivacy: 'Privacy Policy',
  footerReport: 'Report issue',
  resultsNavSelfPred: 'Declared vs. Measured',
  resultsNavAnswers: 'Your answers',
  viewAllAnswersButton: 'View all answers',
  localScope: {
    label: 'Results scope',
    global: 'Global',
    national: 'National',
    countryAria: 'Select country for national mode',
    infoAria: 'Learn how Local Mode (Global vs. National) works',
    popupEyebrow: 'Geographic results filter',
    popupTitle: 'Global Mode vs. National Mode',
    popupLead:
      'Switch between comparing your views against the worldwide historical corpus or focusing strictly on leaders, parties, and regional histories from your own country.',
    popupBullets: [
      'Top personalities, specialist areas, and the Ideal Government switch to figures from the selected nation.',
      'Present and historical parties show only audited domestic parties and political movements.',
      'The country match panel compares subnational states/regions and historical institutional eras of that nation.',
      'Your 13-axis scores and top ideology remain untouched — and downloadable HTML/PDF/JSON dossiers follow the active mode.'
    ],
    popupClose: 'Got it',
    activeBanner: (countryName) => `National Mode active · showing personalities, parties & regions from: ${countryName}`
  },
  whySection: {
    eyebrow: 'Engineering & Scientific Rigor',
    title: 'Why Polus (evolution of 12 Axes) stands in a league of its own',
    lead:
      'Flattening politics onto two axes oversimplifies real policy trade-offs; relying on paywalled clones or uncalibrated vectors produces distorted matches. Polus Engine v2.0 pairs Bayesian IRT, adaptive CAT, universal propositions, and empirical calibration with total open-source transparency.',
    cards: [
      {
        tag: 'ZERO PAYWALL · FULL ACCESS',
        title: 'Every analytical module unlocked for free',
        text: 'Ideal Government, historical timeline, axis-by-axis breakdowns, full answer review, and source-backed dossier exports are completely free — never locked behind surprise checkout walls.'
      },
      {
        tag: 'REAL PRACTICE · V-DEM & FGV',
        title: 'Entities calibrated by record, not campaign slogans',
        text: 'Parties, rulers, and states are coded against V-Dem v14, World Values Survey 7, MARPOR, FGV CPDOC/IBRE, and recorded roll-call votes, surfacing divergences between rhetoric and governance.'
      },
      {
        tag: 'IRT + 13D SPATIAL ENGINE',
        title: 'Calibrated math without centrist inflation',
        text: '13 orthogonal axes decouple Ecology & Technoscience, using Samejima GRM/GGUM unfolding, Bayesian CAT, a dedicated no-opinion escape, and deal-breaker veto gates.'
      },
      {
        tag: 'NATIONAL MODE + 0% SELF-CHECK',
        title: 'Local domestic benchmarks and unbiased self-reflection',
        text: 'Toggle instantly between Global and National rankings across 11 major nations, and test your pre-quiz self-perception against operational answers (Ellis & Stimson, zero score weight).'
      },
      {
        tag: 'FULL ANSWER AUDIT & DOSSIER',
        title: 'Inspect every statement and export verifiable citations',
        text: 'Audit all 39, 52, or 260 answered statements plus trade-offs with exact percentage-point pushes, live filters, and one-click printable HTML/PDF or JSON dossiers.'
      },
      {
        tag: 'GNU AGPLV3 · PRIVACY BY DESIGN',
        title: 'Client-side scoring and auditable open-source weights',
        text: 'No login, email wall, or forced tracking: scoring runs locally in your browser under GNU AGPLv3 (@webglossdev) with explicit LGPD consent control.'
      }
    ],
    matrixTitle: 'Direct feature & methodology comparison',
    matrixCols: ['Capability', 'Polus (13 Axes)', 'Paywalled Clones', '2D / 8values Tests'],
    matrixRows: [
      {
        label: 'Full report, Ideal Government & historical timeline',
        open12axes: '100% free forever',
        clone: 'Locked behind paywall',
        simple2d: 'Not available'
      },
      {
        label: 'Rhetoric vs. Practice Audit (V-Dem, MARPOR, FGV)',
        open12axes: '784 figures · 320 countries · 207 parties',
        clone: 'No public audit',
        simple2d: 'No empirical datasets'
      },
      {
        label: 'National Mode (domestic leaders, parties & regions)',
        open12axes: 'Instant Global ↔ National switch',
        clone: 'Not available',
        simple2d: 'Not available'
      },
      {
        label: 'Complete question review + downloadable cited dossier',
        open12axes: 'Printable HTML, PDF & JSON',
        clone: 'Unavailable',
        simple2d: 'Static chart only'
      },
      {
        label: 'Pre-quiz self-perception mirror (0% bias)',
        open12axes: 'Included (Ellis & Stimson, 2012)',
        clone: 'Not available',
        simple2d: 'Not available'
      },
      {
        label: 'Verifiable formulas, weights & open-source repository',
        open12axes: 'Open source (GNU AGPLv3)',
        clone: 'Closed source',
        simple2d: 'Partial / limited'
      }
    ],
    cta: 'Take the calibrated test'
  },
  answersReview: {
    eyebrow: 'Full question audit',
    title: 'All of your answers',
    subtitle: (answered, variantLabel) =>
      `Review every one of the ${answered} answered statements in the ${variantLabel} mode, including your choice and its exact directional push on each axis.`,
    summaryVariant: 'Mode',
    summaryTotal: 'Answered',
    summaryAllAxes: 'All axes',
    summaryAllStances: 'All stances',
    searchPlaceholder: 'Filter by statement text, axis, or pole...',
    showingCount: (shown, filtered) => `Showing ${shown} of ${filtered}`,
    showMore: (step) => `Show more (+${step})`,
    showAll: (total) => `Show all (${total})`,
    showFewer: 'Show fewer',
    noMatchesFilter: 'No answers match the current filters.',
    contextToggle: 'Question context & framing',
    agreeLabel: 'Agreeing signals',
    disagreeLabel: 'Disagreeing signals',
    noteLabel: 'Conceptual note',
    sourcesLabel: 'Sources',
    neutralImpact: 'No directional push (Neutral · 0 pp)',
    impactToward: (pole, pts) => `+${pts} pp → ${pole}`,
    archetypeTitle: 'Self-identification & Religion (0% weight on the 13 axes)',
    archetypeZeroWeight:
      'Following Ellis & Stimson (2012), symbolic and religious choices do not alter your 13-axis math — they only power the symbolic–operational mirror and catalog filtering.',
    sharedUnavailableTitle: 'Individual answers stay private in the original browser',
    sharedUnavailableBody:
      'For privacy, shared result URLs encode only your final 13 axis percentages. When you complete the quiz on this browser, every answered question is unlocked here for review and export.',
    sharedRetakeCta: 'Take my own test',
    downloadDossierHtml: 'Download Complete Dossier (.html)',
    downloadDossierJson: 'Export JSON',
    generatingDossier: 'Building dossier…'
  },
  supportTitleEm: 'Support',
  supportLead:
    'Polus is independent, free, and open source under GNU AGPLv3.',
  supportPrivacyNote: 'Telemetry only runs after explicit opt-in consent under LGPD and applicable privacy laws.',
  supportCopy: 'Copy',
  supportCopied: 'Copied!',
  supportCopyAria: (label) => `Copy ${label} address`,
  supportCoins: [
    {
      id: 'pix',
      name: 'Pix',
      network: 'Random key',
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
      name: 'Tether (USDT)',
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
