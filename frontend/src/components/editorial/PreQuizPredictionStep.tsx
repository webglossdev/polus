import { useMemo, useState, type CSSProperties } from 'react';
import { LANG, t, type Lang } from '../../i18n';
import { pickLocale, resolveLang7 } from '../../i18n/pickLocale';
import { getIdeologies, getPersonalities } from '../../services/localEngine';
import type { QuizVariant } from '../../types/quiz';
import { resolveIdeologyColor, SPECTRUM_ORDER } from '../../utils/ideologyColors';
import { retryLocalAsset } from '../../utils/assetUrl';
import { personalityInitials, resolvePersonalityImageSrc } from '../../utils/personalityImage';
import {
  createEmptyPrediction,
  hasAnyPrediction,
  MAX_LIKED_PERSONALITIES,
  type SelfPrediction
} from '../../utils/selfPrediction';
import { ArrowIcon } from './primitives';
import { VenomButton } from './VenomButton';
import { BREADCRUMB_HOME } from './SiteNav';
import { USER_COUNTRIES, getUserCountryLabel, type UserCountryId } from '../../utils/userCountry';

interface PreQuizPredictionStepProps {
  variant: QuizVariant;
  initialPrediction: SelfPrediction | null;
  userCountry: UserCountryId;
  onUserCountryChange: (id: UserCountryId) => void;
  onBackHome: () => void;
  onBackVariants: () => void;
  onContinue: (prediction: SelfPrediction | null) => void;
}

const SPECTRUM_OPTIONS: Array<{ key: string; labels: Record<Lang, string> }> = [
  {
    key: 'esq-radical',
    labels: {
      pt: 'Esquerda Radical',
      en: 'Radical Left',
      es: 'Izquierda radical',
      de: 'Radikale Linke',
      it: 'Sinistra radicale',
      ru: 'Радикальные левые',
      fr: 'Gauche radicale'
    }
  },
  {
    key: 'esquerda',
    labels: {
      pt: 'Esquerda',
      en: 'Left',
      es: 'Izquierda',
      de: 'Linke',
      it: 'Sinistra',
      ru: 'Левые',
      fr: 'Gauche'
    }
  },
  {
    key: 'centro',
    labels: {
      pt: 'Centro',
      en: 'Center',
      es: 'Centro',
      de: 'Mitte',
      it: 'Centro',
      ru: 'Центр',
      fr: 'Centre'
    }
  },
  {
    key: 'direita',
    labels: {
      pt: 'Direita',
      en: 'Right',
      es: 'Derecha',
      de: 'Rechte',
      it: 'Destra',
      ru: 'Правые',
      fr: 'Droite'
    }
  },
  {
    key: 'ext-direita',
    labels: {
      pt: 'Extrema Direita',
      en: 'Far Right',
      es: 'Extrema derecha',
      de: 'Extreme Rechte',
      it: 'Estrema destra',
      ru: 'Крайне правые',
      fr: 'Extrême droite'
    }
  },
  {
    key: 'terceira',
    labels: {
      pt: 'Terceira Posição',
      en: 'Third Position',
      es: 'Tercera posición',
      de: 'Dritte Position',
      it: 'Terza posizione',
      ru: 'Третья позиция',
      fr: 'Troisième position'
    }
  },
  {
    key: 'libertario',
    labels: {
      pt: 'Libertário',
      en: 'Libertarian',
      es: 'Libertario',
      de: 'Libertär',
      it: 'Libertario',
      ru: 'Либертарианцы',
      fr: 'Libertarien'
    }
  },
  {
    key: 'anarquismo',
    labels: {
      pt: 'Anarquismo',
      en: 'Anarchism',
      es: 'Anarquista',
      de: 'Anarchistisch',
      it: 'Anarchico',
      ru: 'Анархисты',
      fr: 'Anarchiste'
    }
  }
];

const FEATURED_PERSON_IDS = [
  'john-locke',
  'adam-smith',
  'karl-marx',
  'keynes',
  'hayek',
  'getulio-vargas',
  'abraham-lincoln',
  'edmund-burke',
  'milton-friedman',
  'chomsky',
  'mahatma-gandhi',
  'nelson-mandela'
];

export function PreQuizPredictionStep({
  variant,
  initialPrediction,
  userCountry,
  onUserCountryChange,
  onBackHome,
  onBackVariants,
  onContinue
}: PreQuizPredictionStepProps) {
  const lang7 = resolveLang7(LANG);
  const ui = pickLocale(
    {
      pt: {
        formatCrumb: 'Formato',
        selfCrumb: 'Autopercepção',
        optionalTag: (v: string) => `OPCIONAL · VERSÃO ${v.toUpperCase()}`,
        title: 'O que você acha que defende hoje?',
        lead: 'Declare seu posicionamento político e até 5 figuras públicas ou pensadores que você admira. No fim do quiz, compararemos o que você declarou com a sua real posição nos 13 eixos.',
        isoTag: 'ISOLAMENTO PSICOMÉTRICO · PESO 0.00',
        isoBody: 'Suas escolhas nesta tela nunca entram nem alteram o cálculo do teste — servem exclusivamente para comparação ao final.',
        step1: '01 / POSICIONAMENTO & IDEOLOGIA',
        step1Title: 'Seu posicionamento e ideologia',
        step1Desc: 'Escolha um espectro amplo e/ou busque a corrente com a qual você mais se identifica.',
        ideoPh: 'Buscar ideologia específica (ex: Liberalismo, Social-Democracia)...',
        ideoAria: 'Buscar ideologia',
        spectrumAria: 'Espectro político',
        declaredIdeoLbl: 'IDEOLOGIA DECLARADA',
        remove: 'Remover',
        step2: (c: number, m: number) => `02 / LIDERANÇAS & PENSADORES (${c}/${m})`,
        step2Title: 'Pessoas e pensadores que você admira',
        step2Desc: 'Selecione até 5 lideranças históricas, atuais, economistas ou filósofos para testar sua afinidade real.',
        personPh: 'Buscar líder, pensador ou economista (ex: Keynes, Hayek, Locke)...',
        personAria: 'Buscar personalidade',
        selectedAria: 'Personalidades selecionadas',
        removeHint: 'Clique para remover',
        added: 'Adicionada',
        statusDeclared: (name: string, n: number) =>
          `REGISTRADO: ${name} · ${n} ${n === 1 ? 'figura' : 'figuras'}`,
        noSpectrum: 'Nenhum espectro',
        noExpectation: 'NENHUMA EXPECTATIVA SELECIONADA AINDA',
        skip: 'Pular etapa',
        saveStart: 'Salvar declaração e iniciar quiz',
        startNow: 'Iniciar quiz agora'
      },
      en: {
        formatCrumb: 'Format',
        selfCrumb: 'Self-perception',
        optionalTag: (v: string) => `OPTIONAL · ${v.toUpperCase()} VERSION`,
        title: 'Where do you think you stand today?',
        lead: 'Declare your political stance and up to 5 public figures or thinkers you admire. At the end of the quiz, we compare what you declared against your measured 13-axis profile.',
        isoTag: 'PSYCHOMETRIC ISOLATION · 0.00 WEIGHT',
        isoBody: 'Choices made here never enter or influence quiz calculation — they are used strictly for post-quiz comparison.',
        step1: '01 / STANCE & IDEOLOGY',
        step1Title: 'Your stance & ideology',
        step1Desc: 'Choose a broad spectrum and/or select the ideology you identify with.',
        ideoPh: 'Search specific ideology (e.g. Classical Liberalism, Social Democracy)...',
        ideoAria: 'Search ideology',
        spectrumAria: 'Political spectrum',
        declaredIdeoLbl: 'DECLARED IDEOLOGY',
        remove: 'Clear',
        step2: (c: number, m: number) => `02 / LEADERS & THINKERS (${c}/${m})`,
        step2Title: 'Figures & thinkers you admire',
        step2Desc: 'Pick up to 5 political leaders, economists, or philosophers to test your real alignment.',
        personPh: 'Search leader, thinker, or economist (e.g. Keynes, Hayek, Locke)...',
        personAria: 'Search personality',
        selectedAria: 'Selected figures',
        removeHint: 'Click to remove',
        added: 'Added',
        statusDeclared: (name: string, n: number) =>
          `DECLARED: ${name} · ${n} ${n === 1 ? 'figure' : 'figures'}`,
        noSpectrum: 'No spectrum',
        noExpectation: 'NO EXPECTATION SELECTED YET',
        skip: 'Skip step',
        saveStart: 'Save declaration & start quiz',
        startNow: 'Start quiz now'
      },
      es: {
        formatCrumb: 'Formato',
        selfCrumb: 'Autopercepción',
        optionalTag: (v: string) => `OPCIONAL · VERSIÓN ${v.toUpperCase()}`,
        title: '¿Dónde crees que te sitúas hoy?',
        lead: 'Declara tu postura política y hasta 5 figuras públicas o pensadores que admiras. Al final del test compararemos lo declarado con tu perfil real en 13 ejes.',
        isoTag: 'AISLAMIENTO PSICOMÉTRICO · PESO 0.00',
        isoBody: 'Las elecciones en esta pantalla nunca alteran el cálculo del test: solo sirven para comparar al final.',
        step1: '01 / POSTURA E IDEOLOGÍA',
        step1Title: 'Tu postura e ideología',
        step1Desc: 'Elige un espectro amplio y/o busca la corriente con la que más te identificas.',
        ideoPh: 'Buscar ideología (ej. Liberalismo clásico, Socialdemocracia)...',
        ideoAria: 'Buscar ideología',
        spectrumAria: 'Espectro político',
        declaredIdeoLbl: 'IDEOLOGÍA DECLARADA',
        remove: 'Quitar',
        step2: (c: number, m: number) => `02 / LÍDERES Y PENSADORES (${c}/${m})`,
        step2Title: 'Figuras y pensadores que admiras',
        step2Desc: 'Elige hasta 5 líderes históricos, actuales, economistas o filósofos para comprobar tu afinidad real.',
        personPh: 'Buscar líder o pensador (ej. Keynes, Hayek, Locke)...',
        personAria: 'Buscar personalidad',
        selectedAria: 'Figuras seleccionadas',
        removeHint: 'Clic para quitar',
        added: 'Añadida',
        statusDeclared: (name: string, n: number) =>
          `DECLARADO: ${name} · ${n} ${n === 1 ? 'figura' : 'figuras'}`,
        noSpectrum: 'Sin espectro',
        noExpectation: 'NINGUNA EXPECTATIVA SELECCIONADA AÚN',
        skip: 'Omitir paso',
        saveStart: 'Guardar y empezar el test',
        startNow: 'Empezar el test ahora'
      },
      de: {
        formatCrumb: 'Format',
        selfCrumb: 'Selbstbild',
        optionalTag: (v: string) => `OPTIONAL · VERSION ${v.toUpperCase()}`,
        title: 'Wo verortest du dich heute?',
        lead: 'Gib vorab deine politische Richtung und bis zu 5 geschätzte Denker oder Politiker an. Am Ende vergleichen wir deine Erwartung mit deinen realen 13 Achsen.',
        isoTag: 'PSYCHOMETRISCHE TRENNUNG · GEWICHT 0.00',
        isoBody: 'Diese Angaben fließen nie in die Auswertung ein — sie dienen allein dem Vergleich nach dem Test.',
        step1: '01 / POSITION & IDEOLOGIE',
        step1Title: 'Deine Richtung & Ideologie',
        step1Desc: 'Wähle ein grobes Spektrum und/oder eine konkrete Strömung.',
        ideoPh: 'Ideologie suchen (z. B. Liberalismus, Sozialdemokratie)...',
        ideoAria: 'Ideologie suchen',
        spectrumAria: 'Politisches Spektrum',
        declaredIdeoLbl: 'ANGEGEBENE IDEOLOGIE',
        remove: 'Entfernen',
        step2: (c: number, m: number) => `02 / PERSÖNLICHKEITEN & DENKER (${c}/${m})`,
        step2Title: 'Personen, die du schätzt',
        step2Desc: 'Wähle bis zu 5 Persönlichkeiten, Ökonomen oder Philosophen für den späteren Abgleich.',
        personPh: 'Person suchen (z. B. Keynes, Hayek, Locke)...',
        personAria: 'Persönlichkeit suchen',
        selectedAria: 'Ausgewählte Personen',
        removeHint: 'Zum Entfernen klicken',
        added: 'Gewählt',
        statusDeclared: (name: string, n: number) =>
          `VORGEMERKT: ${name} · ${n} ${n === 1 ? 'Person' : 'Personen'}`,
        noSpectrum: 'Kein Spektrum',
        noExpectation: 'NOCH KEINE ERWARTUNG GEWÄHLT',
        skip: 'Schritt überspringen',
        saveStart: 'Angaben speichern & starten',
        startNow: 'Test jetzt starten'
      },
      it: {
        formatCrumb: 'Formato',
        selfCrumb: 'Autopercezione',
        optionalTag: (v: string) => `OPZIONALE · VERSIONE ${v.toUpperCase()}`,
        title: 'Dove pensi di collocarti oggi?',
        lead: 'Dichiara la tua area politica e fino a 5 figure o pensatori che ammiri. Alla fine del test confronteremo la tua aspettativa con il profilo reale sui 13 assi.',
        isoTag: 'ISOLAMENTO PSICOMETRICO · PESO 0.00',
        isoBody: 'Queste scelte non influenzano mai il calcolo del test: servono solo al confronto finale.',
        step1: '01 / POSIZIONE & IDEOLOGIA',
        step1Title: 'La tua posizione e ideologia',
        step1Desc: 'Scegli uno spettro ampio e/o la corrente con cui ti identifichi di più.',
        ideoPh: 'Cerca ideologia (es. Liberalismo, Socialdemocrazia)...',
        ideoAria: 'Cerca ideologia',
        spectrumAria: 'Spettro politico',
        declaredIdeoLbl: 'IDEOLOGIA DICHIARATA',
        remove: 'Rimuovi',
        step2: (c: number, m: number) => `02 / LEADER E PENSATORI (${c}/${m})`,
        step2Title: 'Figure e pensatori che ammiri',
        step2Desc: 'Scegli fino a 5 figure politiche, economisti o filosofi per verificarne la reale affinità.',
        personPh: 'Cerca figura o pensatore (es. Keynes, Hayek, Locke)...',
        personAria: 'Cerca personalità',
        selectedAria: 'Figure selezionate',
        removeHint: 'Clicca per rimuovere',
        added: 'Selezionata',
        statusDeclared: (name: string, n: number) =>
          `REGISTRATO: ${name} · ${n} ${n === 1 ? 'figura' : 'figure'}`,
        noSpectrum: 'Nessuno spettro',
        noExpectation: 'NESSUNA ASPETTATIVA SELEZIONATA',
        skip: 'Salta passaggio',
        saveStart: 'Salva e inizia il test',
        startNow: 'Inizia il test ora'
      },
      ru: {
        formatCrumb: 'Формат',
        selfCrumb: 'Самооценка',
        optionalTag: (v: string) => `ОПЦИЯ · ВЕРСИЯ ${v.toUpperCase()}`,
        title: 'Где, как вам кажется, находятся ваши взгляды?',
        lead: 'Укажите до начала теста близкое направление и до 5 известных деятелей или мыслителей. В конце вы увидите сравнение самооценки с измеренным профилем по 13 осям.',
        isoTag: 'ПСИХОМЕТРИЧЕСКАЯ ИЗОЛЯЦИЯ · ВЕС 0.00',
        isoBody: 'Выбор на этом экране никак не влияет на расчёт теста — он используется только для итогового сравнения.',
        step1: '01 / ПОЗИЦИЯ И ИДЕОЛОГИЯ',
        step1Title: 'Ваши взгляды и идеология',
        step1Desc: 'Выберите широкий спектр и/или конкретное течение.',
        ideoPh: 'Поиск идеологии (напр., Классический либерализм, Социал-демократия)...',
        ideoAria: 'Поиск идеологии',
        spectrumAria: 'Политический спектр',
        declaredIdeoLbl: 'УКАЗАННАЯ ИДЕОЛОГИЯ',
        remove: 'Убрать',
        step2: (c: number, m: number) => `02 / ДЕЯТЕЛИ И МЫСЛИТЕЛИ (${c}/${m})`,
        step2Title: 'Фигуры и мыслители, которых вы цените',
        step2Desc: 'Выберите до 5 политиков, экономистов или философов для проверки реальной близости.',
        personPh: 'Поиск имени (напр., Кейнс, Хайек, Локк)...',
        personAria: 'Поиск персоналии',
        selectedAria: 'Выбранные фигуры',
        removeHint: 'Нажмите, чтобы убрать',
        added: 'Добавлено',
        statusDeclared: (name: string, n: number) =>
          `ВЫБРАНО: ${name} · ${n} ${n === 1 ? 'фигура' : n < 5 ? 'фигуры' : 'фигур'}`,
        noSpectrum: 'Спектр не выбран',
        noExpectation: 'ОЖИДАНИЯ ПОКА НЕ ВЫБРАНЫ',
        skip: 'Пропустить шаг',
        saveStart: 'Сохранить и начать тест',
        startNow: 'Начать тест сейчас'
      },
      fr: {
        formatCrumb: 'Format',
        selfCrumb: 'Autoperception',
        optionalTag: (v: string) => `OPTIONNEL · VERSION ${v.toUpperCase()}`,
        title: 'Où pensez-vous vous situer aujourd’hui ?',
        lead: 'Déclarez votre orientation et jusqu’à 5 figures ou penseurs que vous admirez. En fin de test, nous comparerons vos attentes à votre profil réel sur 13 axes.',
        isoTag: 'ISOLATION PSYCHOMÉTRIQUE · POIDS 0.00',
        isoBody: 'Ces choix n’entrent jamais dans le calcul du test — ils servent uniquement à la comparaison finale.',
        step1: '01 / ORIENTATION & IDÉOLOGIE',
        step1Title: 'Votre orientation et idéologie',
        step1Desc: 'Choisissez un spectre général et/ou le courant dont vous vous sentez proche.',
        ideoPh: 'Rechercher une idéologie (ex. Libéralisme, Social-démocratie)...',
        ideoAria: 'Rechercher une idéologie',
        spectrumAria: 'Spectre politique',
        declaredIdeoLbl: 'IDÉOLOGIE DÉCLARÉE',
        remove: 'Retirer',
        step2: (c: number, m: number) => `02 / FIGURES & PENSEURS (${c}/${m})`,
        step2Title: 'Personnalités et penseurs admirés',
        step2Desc: 'Choisissez jusqu’à 5 dirigeants, économistes ou philosophes pour tester votre affinité réelle.',
        personPh: 'Rechercher un nom (ex. Keynes, Hayek, Locke)...',
        personAria: 'Rechercher une personnalité',
        selectedAria: 'Figures sélectionnées',
        removeHint: 'Cliquer pour retirer',
        added: 'Ajoutée',
        statusDeclared: (name: string, n: number) =>
          `DÉCLARÉ : ${name} · ${n} ${n <= 1 ? 'figure' : 'figures'}`,
        noSpectrum: 'Aucun spectre',
        noExpectation: 'AUCUNE ATTENTE SÉLECTIONNÉE',
        skip: 'Passer cette étape',
        saveStart: 'Enregistrer et lancer le test',
        startNow: 'Lancer le test'
      }
    },
    lang7
  );
  const [prediction, setPrediction] = useState<SelfPrediction>(
    () => initialPrediction ?? createEmptyPrediction()
  );
  const [ideologyQuery, setIdeologyQuery] = useState('');
  const [spectrumFilter, setSpectrumFilter] = useState<string>('all');
  const [personQuery, setPersonQuery] = useState('');

  const allIdeologies = useMemo(() => getIdeologies(LANG), []);
  const allPersonalities = useMemo(() => getPersonalities(LANG), []);
  const personMap = useMemo(() => new Map(allPersonalities.map((p) => [p.id, p])), [allPersonalities]);

  const filteredIdeologies = useMemo(() => {
    const q = ideologyQuery.trim().toLowerCase();
    return allIdeologies
      .filter((item) => {
        if (prediction.declaredIdeologyId && item.id === prediction.declaredIdeologyId) {
          return false;
        }
        if (spectrumFilter !== 'all' && resolveIdeologyColor(item.category).key !== spectrumFilter) {
          return false;
        }
        if (!q) return true;
        return (
          item.name.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q)
        );
      })
      .slice(0, q || spectrumFilter !== 'all' ? 18 : 6);
  }, [allIdeologies, ideologyQuery, prediction.declaredIdeologyId, spectrumFilter]);

  const suggestedPersonalities = useMemo(() => {
    const q = personQuery.trim().toLowerCase();
    const chosenSet = new Set(prediction.likedPersonalityIds);
    const pool = allPersonalities.filter((p) => !chosenSet.has(p.id));
    if (q) {
      return pool
        .filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.role.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q)
        )
        .slice(0, 12);
    }
    const curated = FEATURED_PERSON_IDS.map((id) => personMap.get(id)).filter(
      (p): p is NonNullable<typeof p> => Boolean(p && !chosenSet.has(p.id))
    );
    const seen = new Set(curated.map((p) => p.id));
    for (const p of pool) {
      if (curated.length >= 12) break;
      if (!seen.has(p.id)) {
        curated.push(p);
        seen.add(p.id);
      }
    }
    return curated.slice(0, 12);
  }, [allPersonalities, personMap, personQuery, prediction.likedPersonalityIds]);

  const selectedIdeology = prediction.declaredIdeologyId
    ? allIdeologies.find((i) => i.id === prediction.declaredIdeologyId) ?? null
    : null;

  const selectedPeople = prediction.likedPersonalityIds
    .map((id) => personMap.get(id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const toggleSpectrum = (specLabel: string, specKey: string) => {
    setPrediction((prev) => ({
      ...prev,
      declaredSpectrum: prev.declaredSpectrum === specLabel ? null : specLabel,
      declaredAt: Date.now()
    }));
    setSpectrumFilter((prev) => (prev === specKey ? 'all' : specKey));
  };

  const selectIdeology = (id: string, category: string) => {
    setPrediction((prev) => ({
      ...prev,
      declaredIdeologyId: prev.declaredIdeologyId === id ? null : id,
      declaredSpectrum: prev.declaredSpectrum ?? category,
      declaredAt: Date.now()
    }));
  };

  const togglePerson = (id: string) => {
    setPrediction((prev) => {
      const exists = prev.likedPersonalityIds.includes(id);
      if (exists) {
        return {
          ...prev,
          likedPersonalityIds: prev.likedPersonalityIds.filter((pid) => pid !== id),
          declaredAt: Date.now()
        };
      }
      if (prev.likedPersonalityIds.length >= MAX_LIKED_PERSONALITIES) return prev;
      return {
        ...prev,
        likedPersonalityIds: [...prev.likedPersonalityIds, id],
        declaredAt: Date.now()
      };
    });
  };

  const variantLabel = t.formats[variant]?.label ?? variant;
  const anyChosen = hasAnyPrediction(prediction);

  return (
    <section className="ed e-pred" aria-labelledby="predict-title">
      <div className="e-wrap">
        <header className="e-pred-head">
          <div className="e-pred-head-main">
            <div className="e-crumb-row">
              <nav className="e-crumb" aria-label="Breadcrumb">
                <button type="button" onClick={onBackHome}>{BREADCRUMB_HOME[LANG]}</button>
                <span aria-hidden="true">/</span>
                <button type="button" onClick={onBackVariants}>{ui.formatCrumb}</button>
                <span aria-hidden="true">/</span>
                <span>{ui.selfCrumb}</span>
              </nav>
              <span className="e-crumb-tag">
                {ui.optionalTag(variantLabel)}
              </span>
              <label className="e-pred-country-pill">
                <span>{t.userCountry.compactLabel}</span>
                <select
                  aria-label={t.userCountry.selectAria}
                  value={userCountry}
                  onChange={(event) => onUserCountryChange(event.target.value as UserCountryId)}
                >
                  {USER_COUNTRIES.map((country) => (
                    <option key={country.id} value={country.id}>
                      {getUserCountryLabel(country.id, LANG)}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <h1 id="predict-title">{ui.title}</h1>
            <p className="e-lead">{ui.lead}</p>
          </div>
          <div className="e-pred-isolation" role="note">
            <span className="e-pred-iso-tag">{ui.isoTag}</span>
            <p>{ui.isoBody}</p>
          </div>
        </header>

        <div className="e-pred-grid">
          <section className="e-pred-bay" aria-labelledby="pred-ideology-head">
            <div className="e-pred-bay-head">
              <span className="e-pred-step">{ui.step1}</span>
              <h2 id="pred-ideology-head">{ui.step1Title}</h2>
              <p>{ui.step1Desc}</p>
            </div>

            <div className="e-pred-search-wrap">
              <svg className="e-pred-search-ico" viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <input
                type="search"
                className="e-pred-input"
                value={ideologyQuery}
                onChange={(e) => setIdeologyQuery(e.target.value)}
                placeholder={ui.ideoPh}
                aria-label={ui.ideoAria}
              />
            </div>

            <div className="e-pred-spectrum-row" role="group" aria-label={ui.spectrumAria}>
              {SPECTRUM_OPTIONS.map((spec, idx) => {
                const label = spec.labels[lang7];
                const active = prediction.declaredSpectrum === label;
                const dotColor = `var(--i-${spec.key}, ${SPECTRUM_ORDER[idx]?.base ?? '#56D6C4'})`;
                return (
                  <button
                    key={spec.key}
                    type="button"
                    aria-pressed={active}
                    className={active ? 'e-pred-pill is-active' : 'e-pred-pill'}
                    style={{ '--spec-dot': dotColor } as CSSProperties}
                    onClick={() => toggleSpectrum(label, spec.key)}
                  >
                    <i style={{ background: dotColor }} aria-hidden="true" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>

            {selectedIdeology && (
              <div className="e-pred-chosen">
                <div>
                  <span className="e-pred-chosen-kicker">{ui.declaredIdeoLbl}</span>
                  <strong>{selectedIdeology.name}</strong>
                  <small>{selectedIdeology.category}</small>
                </div>
                <button
                  type="button"
                  className="e-pred-clear"
                  onClick={() =>
                    setPrediction((p) => ({ ...p, declaredIdeologyId: null }))
                  }
                >
                  {ui.remove}
                </button>
              </div>
            )}

            <ul className="e-pred-list">
              {filteredIdeologies.map((ideo) => {
                const isSelected = prediction.declaredIdeologyId === ideo.id;
                const color = resolveIdeologyColor(ideo.category);
                return (
                  <li key={ideo.id}>
                    <button
                      type="button"
                      className={isSelected ? 'e-pred-opt is-selected' : 'e-pred-opt'}
                      aria-pressed={isSelected}
                      onClick={() => selectIdeology(ideo.id, ideo.category)}
                    >
                      <span className="e-pred-opt-title">
                        <i style={{ background: `var(--i-${color.key}, ${color.base})` }} aria-hidden="true" />
                        <strong>{ideo.name}</strong>
                      </span>
                      <span className="e-pred-opt-meta">{ideo.category}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="e-pred-bay" aria-labelledby="pred-people-head">
            <div className="e-pred-bay-head">
              <span className="e-pred-step">
                {ui.step2(selectedPeople.length, MAX_LIKED_PERSONALITIES)}
              </span>
              <h2 id="pred-people-head">{ui.step2Title}</h2>
              <p>{ui.step2Desc}</p>
            </div>

            <div className="e-pred-search-wrap">
              <svg className="e-pred-search-ico" viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <input
                type="search"
                className="e-pred-input"
                value={personQuery}
                onChange={(e) => setPersonQuery(e.target.value)}
                placeholder={ui.personPh}
                aria-label={ui.personAria}
              />
            </div>

            {selectedPeople.length > 0 && (
              <div className="e-pred-chips" aria-label={ui.selectedAria}>
                {selectedPeople.map((person) => {
                  const src = resolvePersonalityImageSrc(person.imagePath);
                  return (
                    <button
                      key={person.id}
                      type="button"
                      className="e-pred-chip"
                      onClick={() => togglePerson(person.id)}
                      title={ui.removeHint}
                    >
                      <span className="e-pred-chip-avatar">
                        {src ? (
                          <img src={src} alt="" onError={retryLocalAsset} />
                        ) : (
                          <span>{personalityInitials(person.name)}</span>
                        )}
                      </span>
                      <span>{person.name}</span>
                      <span className="e-pred-chip-x" aria-hidden="true">×</span>
                    </button>
                  );
                })}
              </div>
            )}

            <ul className="e-pred-list is-people">
              {suggestedPersonalities.map((person) => {
                const isSelected = prediction.likedPersonalityIds.includes(person.id);
                const full = !isSelected && prediction.likedPersonalityIds.length >= MAX_LIKED_PERSONALITIES;
                const src = resolvePersonalityImageSrc(person.imagePath);
                return (
                  <li key={person.id}>
                    <button
                      type="button"
                      disabled={full}
                      className={isSelected ? 'e-pred-opt is-selected' : 'e-pred-opt'}
                      aria-pressed={isSelected}
                      onClick={() => togglePerson(person.id)}
                    >
                      <span className="e-pred-opt-person">
                        <span className="e-pred-avatar">
                          {src ? (
                            <img src={src} alt="" loading="lazy" onError={retryLocalAsset} />
                          ) : (
                            <span>{personalityInitials(person.name)}</span>
                          )}
                        </span>
                        <span>
                          <strong>{person.name}</strong>
                          <small>{person.role}</small>
                        </span>
                      </span>
                      <span className="e-pred-opt-check">
                        {isSelected ? ui.added : '+'}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>

        <footer className="e-pred-actions">
          <div className="e-pred-status">
            <span>
              {anyChosen
                ? ui.statusDeclared(
                    selectedIdeology?.name ?? prediction.declaredSpectrum ?? ui.noSpectrum,
                    selectedPeople.length
                  )
                : ui.noExpectation}
            </span>
          </div>
          <div className="e-pred-action-btns">
            <button
              type="button"
              className="e-btn e-btn-ghost"
              onClick={() => onContinue(null)}
            >
              {ui.skip}
            </button>
            <VenomButton
              className="e-btn e-btn-primary"
              onClick={() => onContinue(anyChosen ? prediction : null)}
            >
              {anyChosen ? ui.saveStart : ui.startNow}
              <ArrowIcon />
            </VenomButton>
          </div>
        </footer>
      </div>
    </section>
  );
}
