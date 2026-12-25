import { useMemo, useState } from 'react';
import { LANG, langPrefix } from '../../i18n';
import { pickLocale } from '../../i18n/pickLocale';
import { getIdeologies, getPersonalities } from '../../services/localEngine';
import type { Axis, QuizResult } from '../../types/quiz';
import { personalityInitials, resolvePersonalityImageSrc } from '../../utils/personalityImage';
import {
  createEmptyPrediction,
  evaluateSelfPrediction,
  hasAnyPrediction,
  MAX_LIKED_PERSONALITIES,
  saveSelfPrediction,
  type SelfPrediction
} from '../../utils/selfPrediction';
import { SafeImg } from '../editorial/primitives';

interface SelfPerceptionComparisonSectionProps {
  result: QuizResult;
  axes: Axis[];
  prediction: SelfPrediction | null;
  onUpdatePrediction?: (next: SelfPrediction | null) => void;
}

export function SelfPerceptionComparisonSection({
  result,
  axes,
  prediction,
  onUpdatePrediction
}: SelfPerceptionComparisonSectionProps) {
  const base = langPrefix(LANG);
  const ui = pickLocale({
    pt: {
      emptyEyebrow: 'COMPARAÇÃO DE IDEOLOGIA',
      emptyTitle: 'Compare o que você apoia com o seu resultado real',
      emptyLead: 'Você não registrou uma expectativa antes deste quiz (ou abriu um link compartilhado). Se quiser testar agora, escolha uma ideologia ou figuras que você admira para medir a compatibilidade exata.',
      pickCompare: 'Escolher para comparar',
      headEyebrow: 'AUTOPERCEPÇÃO × RESULTADO MEDIDO',
      headTitle: 'O que você declarou apoiar vs. o que realmente combina com você',
      closeEditor: 'Fechar edição',
      adjustCmp: 'Ajustar comparação',
      expectedIdeoLbl: 'Ideologia que você achava apoiar',
      filterIdeoPh: 'Filtrar ideologia...',
      admiredFiguresLbl: (c: number, m: number) => `Figuras admiradas (${c}/${m})`,
      filterPersonPh: 'Filtrar personalidade...',
      selectedWord: 'Selecionada',
      updateCmp: 'Atualizar comparação',
      declSpecKicker: '01 / ESPECTRO DECLARADO',
      measSpecKicker: '02 / ESPECTRO MEDIDO (13D)',
      specConfirm: 'ESPECTRO CONFIRMADO',
      specShift: 'DESLOCAMENTO DE ESPECTRO',
      closestInSpec: (spec: string, name: string, pct: number) => `Mais próxima em ${spec}: ${name} (${pct}%)`,
      youDeclared: 'VOCÊ DECLAROU APOIAR',
      rankOf: (r: number, total: number) => `#${r} de ${total}`,
      fit13d: 'ADERÊNCIA 13D',
      yourBestFit: 'O QUE MAIS SE ENCAIXA COM VOCÊ',
      overallMatch: '#1 compatibilidade real',
      match1Tag: 'MATCH #1',
      exactMatch: 'Coincidência exata: sua autopercepção bateu com o #1 do quiz.',
      higherDelta: (name: string, d: number) => `${name} supera sua escolha declarada em +${d} pontos de compatibilidade.`,
      gapsKicker: (name: string) => `MAIORES DIVERGÊNCIAS VETORIAIS × ${name.toUpperCase()}`,
      youWord: 'Você',
      youColon: 'Você:',
      admiredKicker: 'FIGURAS ADMIRADAS × COMPATIBILIDADE MEDIDA',
      trueCatalogMatch: (name: string, pct: number) => `#1 geral no catálogo: ${name} (${pct}%)`,
      highAlign: 'ALTA SINTONIA',
      partialFit: 'SINTONIA PARCIAL',
      surprisingGap: 'DIVERGÊNCIA',
      youConvergence: 'Você · Convergência',
      targetContrast: 'Alvo · Divergência'
    },
    en: {
      emptyEyebrow: 'IDEOLOGY COMPARISON',
      emptyTitle: 'Compare what you support vs. your measured profile',
      emptyLead: 'No pre-quiz stance was recorded for this session. Pick an ideology or public figures below to measure how closely they actually align with your 13-axis vector.',
      pickCompare: 'Select & compare',
      headEyebrow: 'DECLARED STANCE × MEASURED RESULT',
      headTitle: 'What you declared vs. what truly fits your profile',
      closeEditor: 'Close editor',
      adjustCmp: 'Adjust comparison',
      expectedIdeoLbl: 'Ideology you expected',
      filterIdeoPh: 'Filter ideology...',
      admiredFiguresLbl: (c: number, m: number) => `Admired figures (${c}/${m})`,
      filterPersonPh: 'Filter personality...',
      selectedWord: 'Selected',
      updateCmp: 'Update comparison',
      declSpecKicker: '01 / DECLARED SPECTRUM',
      measSpecKicker: '02 / MEASURED SPECTRUM (13D)',
      specConfirm: 'CONFIRMED SPECTRUM',
      specShift: 'SHIFTED FROM EXPECTATION',
      closestInSpec: (spec: string, name: string, pct: number) => `Closest inside ${spec}: ${name} (${pct}%)`,
      youDeclared: 'YOU DECLARED SUPPORT FOR',
      rankOf: (r: number, total: number) => `#${r} of ${total}`,
      fit13d: '13D FIT',
      yourBestFit: 'YOUR ACTUAL BEST FIT',
      overallMatch: '#1 overall match',
      match1Tag: '#1 MATCH',
      exactMatch: 'Exact match: your self-perception matched your #1 measured result.',
      higherDelta: (name: string, d: number) => `${name} scores +${d} pts higher than your declared choice.`,
      gapsKicker: (name: string) => `LARGEST AXIS DIVERGENCES × ${name.toUpperCase()}`,
      youWord: 'You',
      youColon: 'You:',
      admiredKicker: 'ADMIRED FIGURES × MEASURED COMPATIBILITY',
      trueCatalogMatch: (name: string, pct: number) => `True #1 catalog match: ${name} (${pct}%)`,
      highAlign: 'HIGH ALIGNMENT',
      partialFit: 'PARTIAL FIT',
      surprisingGap: 'SURPRISING GAP',
      youConvergence: 'You · Convergence',
      targetContrast: 'Target · Contrast'
    },
    es: {
      emptyEyebrow: 'COMPARACIÓN DE IDEOLOGÍA',
      emptyTitle: 'Compara lo que apoyas con tu resultado medido',
      emptyLead: 'No se registró una expectativa previa para esta sesión. Elige una ideología o figuras públicas abajo para medir cuánto coinciden con tu vector de 13 ejes.',
      pickCompare: 'Elegir para comparar',
      headEyebrow: 'POSTURA DECLARADA × RESULTADO MEDIDO',
      headTitle: 'Lo que declaraste apoyar vs. lo que realmente encaja contigo',
      closeEditor: 'Cerrar editor',
      adjustCmp: 'Ajustar comparación',
      expectedIdeoLbl: 'Ideología que esperabas apoyar',
      filterIdeoPh: 'Filtrar ideología...',
      admiredFiguresLbl: (c: number, m: number) => `Figuras admiradas (${c}/${m})`,
      filterPersonPh: 'Filtrar personalidad...',
      selectedWord: 'Seleccionada',
      updateCmp: 'Actualizar comparación',
      declSpecKicker: '01 / ESPECTRO DECLARADO',
      measSpecKicker: '02 / ESPECTRO MEDIDO (13D)',
      specConfirm: 'ESPECTRO CONFIRMADO',
      specShift: 'CAMBIO DE ESPECTRO',
      closestInSpec: (spec: string, name: string, pct: number) => `Más cercana en ${spec}: ${name} (${pct}%)`,
      youDeclared: 'DECLARASTE APOYAR',
      rankOf: (r: number, total: number) => `#${r} de ${total}`,
      fit13d: 'AJUSTE 13D',
      yourBestFit: 'TU MEJOR COINCIDENCIA REAL',
      overallMatch: '#1 afinidad real',
      match1Tag: 'MATCH #1',
      exactMatch: 'Coincidencia exacta: tu autopercepción coincidió con el #1 del test.',
      higherDelta: (name: string, d: number) => `${name} supera tu elección declarada por +${d} puntos.`,
      gapsKicker: (name: string) => `MAYORES DIVERGENCIAS EN LOS EJES × ${name.toUpperCase()}`,
      youWord: 'Tú',
      youColon: 'Tú:',
      admiredKicker: 'FIGURAS ADMIRADAS × COMPATIBILIDAD MEDIDA',
      trueCatalogMatch: (name: string, pct: number) => `Mejor ajuste real del catálogo: ${name} (${pct}%)`,
      highAlign: 'ALTA SINTONÍA',
      partialFit: 'AJUSTE PARCIAL',
      surprisingGap: 'DIVERGENCIA',
      youConvergence: 'Tú · Convergencia',
      targetContrast: 'Referente · Contraste'
    },
    de: {
      emptyEyebrow: 'IDEOLOGIE-VERGLEICH',
      emptyTitle: 'Vergleiche deine Erwartung mit deinem gemessenen Profil',
      emptyLead: 'Für diese Sitzung wurde vorab keine Erwartung erfasst. Wähle unten eine Ideologie oder Personen des öffentlichen Lebens, um die Übereinstimmung mit deinem 13-Achsen-Vektor zu testen.',
      pickCompare: 'Auswählen & vergleichen',
      headEyebrow: 'SELBSTEINSCHÄTZUNG × MESSERGEBNIS',
      headTitle: 'Was du angegeben hast vs. was wirklich zu dir passt',
      closeEditor: 'Editor schließen',
      adjustCmp: 'Vergleich anpassen',
      expectedIdeoLbl: 'Erwartete Ideologie',
      filterIdeoPh: 'Ideologie filtern...',
      admiredFiguresLbl: (c: number, m: number) => `Geschätzte Personen (${c}/${m})`,
      filterPersonPh: 'Persönlichkeit filtern...',
      selectedWord: 'Ausgewählt',
      updateCmp: 'Vergleich aktualisieren',
      declSpecKicker: '01 / ANGEGEBENES SPEKTRUM',
      measSpecKicker: '02 / GEMESSENES SPEKTRUM (13D)',
      specConfirm: 'SPEKTRUM BESTÄTIGT',
      specShift: 'SPEKTRUMSVERSCHIEBUNG',
      closestInSpec: (spec: string, name: string, pct: number) => `Nächste in ${spec}: ${name} (${pct}%)`,
      youDeclared: 'DEINE ANGABE VORAB',
      rankOf: (r: number, total: number) => `#${r} von ${total}`,
      fit13d: '13D-PASSUNG',
      yourBestFit: 'DEINE BESTE GEMESSENE PASSUNG',
      overallMatch: '#1 Gesamttreffer',
      match1Tag: '#1 TREFFER',
      exactMatch: 'Exakter Treffer: Deine Selbsteinschätzung stimmt mit Platz #1 überein.',
      higherDelta: (name: string, d: number) => `${name} erzielt +${d} Punkte mehr als deine vorab gewählte Option.`,
      gapsKicker: (name: string) => `GRÖSSTE ACHSENABWEICHUNGEN × ${name.toUpperCase()}`,
      youWord: 'Sie',
      youColon: 'Sie:',
      admiredKicker: 'VORBILDER × GEMESSENE KOMPATIBILITÄT',
      trueCatalogMatch: (name: string, pct: number) => `Echter #1-Katalogtreffer: ${name} (${pct}%)`,
      highAlign: 'HOHE STIMMIGKEIT',
      partialFit: 'TEILWEISE PASSEND',
      surprisingGap: 'ABWEICHUNG',
      youConvergence: 'Sie · Übereinstimmung',
      targetContrast: 'Ziel · Kontrast'
    },
    it: {
      emptyEyebrow: 'CONFRONTO IDEOLOGICO',
      emptyTitle: 'Confronta ciò che dichiari di sostenere con il tuo profilo reale',
      emptyLead: 'Non è stata registrata alcuna aspettativa prima del test. Scegli un’ideologia o figure pubbliche qui sotto per misurare l’allineamento reale sul vettore a 13 assi.',
      pickCompare: 'Seleziona e confronta',
      headEyebrow: 'AUTOPERCEZIONE × RISULTATO MISURATO',
      headTitle: 'Ciò che hai dichiarato vs. ciò che ti rispecchia davvero',
      closeEditor: 'Chiudi editor',
      adjustCmp: 'Modifica confronto',
      expectedIdeoLbl: 'Ideologia prevista',
      filterIdeoPh: 'Filtra ideologia...',
      admiredFiguresLbl: (c: number, m: number) => `Figure ammirate (${c}/${m})`,
      filterPersonPh: 'Filtra personalità...',
      selectedWord: 'Selezionata',
      updateCmp: 'Aggiorna confronto',
      declSpecKicker: '01 / SPETTRO DICHIARATO',
      measSpecKicker: '02 / SPETTRO MISURATO (13D)',
      specConfirm: 'SPETTRO CONFERMATO',
      specShift: 'SPOSTAMENTO DI SPETTRO',
      closestInSpec: (spec: string, name: string, pct: number) => `Più vicina in ${spec}: ${name} (${pct}%)`,
      youDeclared: 'HAI DICHIARATO DI SOSTENERE',
      rankOf: (r: number, total: number) => `#${r} su ${total}`,
      fit13d: 'AFFINITÀ 13D',
      yourBestFit: 'LA TUA MIGLIORE CORRISPONDENZA REALE',
      overallMatch: '#1 compatibilità reale',
      match1Tag: 'MATCH #1',
      exactMatch: 'Corrispondenza esatta: la tua autopercezione coincide con il risultato #1.',
      higherDelta: (name: string, d: number) => `${name} supera la tua scelta dichiarata di +${d} punti.`,
      gapsKicker: (name: string) => `MAGGIORI DIVERGENZE SUGLI ASSI × ${name.toUpperCase()}`,
      youWord: 'Tu',
      youColon: 'Tu:',
      admiredKicker: 'FIGURE AMMIRATE × COMPATIBILITÀ MISURATA',
      trueCatalogMatch: (name: string, pct: number) => `Primo posto reale nel catalogo: ${name} (${pct}%)`,
      highAlign: 'ALTA SINTONIA',
      partialFit: 'AFFINITÀ PARZIALE',
      surprisingGap: 'DIVERGENZA',
      youConvergence: 'Tu · Convergenza',
      targetContrast: 'Riferimento · Contrasto'
    },
    ru: {
      emptyEyebrow: 'СРАВНЕНИЕ ИДЕОЛОГИЙ',
      emptyTitle: 'Сравните ваши ожидания с измеренным профилем',
      emptyLead: 'Ожидания перед тестом не сохранены. Выберите идеологию или известных деятелей ниже, чтобы измерить их точное совпадение с вашим вектором по 13 осям.',
      pickCompare: 'Выбрать и сравнить',
      headEyebrow: 'САМООЦЕНКА × ИЗМЕРЕННЫЙ РЕЗУЛЬТАТ',
      headTitle: 'Что вы выбрали заранее vs. что ближе всего на самом деле',
      closeEditor: 'Закрыть редактор',
      adjustCmp: 'Изменить сравнение',
      expectedIdeoLbl: 'Ожидаемая идеология',
      filterIdeoPh: 'Фильтр идеологий...',
      admiredFiguresLbl: (c: number, m: number) => `Отмеченные деятели (${c}/${m})`,
      filterPersonPh: 'Фильтр персоналий...',
      selectedWord: 'Выбрано',
      updateCmp: 'Обновить сравнение',
      declSpecKicker: '01 / ЗАЯВЛЕННЫЙ СПЕКТР',
      measSpecKicker: '02 / ИЗМЕРЕННЫЙ СПЕКТР (13D)',
      specConfirm: 'СПЕКТР ПОДТВЕРЖДЁН',
      specShift: 'СДВИГ СПЕКТРА',
      closestInSpec: (spec: string, name: string, pct: number) => `Ближайшая в «${spec}»: ${name} (${pct}%)`,
      youDeclared: 'ВЫ УКАЗАЛИ ПОДДЕРЖКУ',
      rankOf: (r: number, total: number) => `#${r} из ${total}`,
      fit13d: 'СОВПАДЕНИЕ 13D',
      yourBestFit: 'НАИБОЛЕЕ БЛИЗКИЙ РЕЗУЛЬТАТ',
      overallMatch: '#1 реальное совпадение',
      match1Tag: 'ЛИДЕР #1',
      exactMatch: 'Точное совпадение: ваша самооценка совпала с лидером теста.',
      higherDelta: (name: string, d: number) => `${name} опережает ваш предварительный выбор на +${d} п.`,
      gapsKicker: (name: string) => `НАИБОЛЬШИЕ РАСХОЖДЕНИЯ ПО ОСЯМ × ${name.toUpperCase()}`,
      youWord: 'Вы',
      youColon: 'Вы:',
      admiredKicker: 'ОТМЕЧЕННЫЕ ДЕЯТЕЛИ × ИЗМЕРЕННАЯ БЛИЗОСТЬ',
      trueCatalogMatch: (name: string, pct: number) => `#1 по всему каталогу: ${name} (${pct}%)`,
      highAlign: 'ВЫСОКАЯ БЛИЗОСТЬ',
      partialFit: 'ЧАСТИЧНОЕ СОВПАДЕНИЕ',
      surprisingGap: 'РАСХОЖДЕНИЕ',
      youConvergence: 'Вы · Сходство',
      targetContrast: 'Ориентир · Контраст'
    },
    fr: {
      emptyEyebrow: 'COMPARAISON D’IDÉOLOGIE',
      emptyTitle: 'Comparez vos attentes avec votre profil réel mesuré',
      emptyLead: 'Aucune prédiction pré-test n’a été enregistrée pour cette session. Choisissez une idéologie ou des figures ci-dessous pour mesurer leur proximité réelle sur 13 axes.',
      pickCompare: 'Choisir et comparer',
      headEyebrow: 'AUTOPERCEPTION × RÉSULTAT MESURÉ',
      headTitle: 'Ce que vous avez déclaré vs. ce qui vous correspond vraiment',
      closeEditor: 'Fermer l’éditeur',
      adjustCmp: 'Ajuster la comparaison',
      expectedIdeoLbl: 'Idéologie attendue',
      filterIdeoPh: 'Filtrer les idéologies...',
      admiredFiguresLbl: (c: number, m: number) => `Figures admirées (${c}/${m})`,
      filterPersonPh: 'Filtrer les personnalités...',
      selectedWord: 'Sélectionnée',
      updateCmp: 'Mettre à jour',
      declSpecKicker: '01 / SPECTRE DÉCLARÉ',
      measSpecKicker: '02 / SPECTRE MESURÉ (13D)',
      specConfirm: 'SPECTRE CONFIRMÉ',
      specShift: 'GLISSEMENT DE SPECTRE',
      closestInSpec: (spec: string, name: string, pct: number) => `Plus proche dans ${spec} : ${name} (${pct}%)`,
      youDeclared: 'VOUS AVEZ DÉCLARÉ SOUTENIR',
      rankOf: (r: number, total: number) => `#${r} sur ${total}`,
      fit13d: 'ADÉQUATION 13D',
      yourBestFit: 'VOTRE MEILLEURE CORRESPONDANCE',
      overallMatch: '#1 compatibilité réelle',
      match1Tag: 'MATCH #1',
      exactMatch: 'Correspondance exacte : votre autoperception correspond à votre résultat #1.',
      higherDelta: (name: string, d: number) => `${name} dépasse votre choix initial de +${d} points.`,
      gapsKicker: (name: string) => `PRINCIPALES DIVERGENCES × ${name.toUpperCase()}`,
      youWord: 'Vous',
      youColon: 'Vous :',
      admiredKicker: 'FIGURES ADMIRÉES × COMPATIBILITÉ MESURÉE',
      trueCatalogMatch: (name: string, pct: number) => `Meilleur score du catalogue : ${name} (${pct}%)`,
      highAlign: 'FORTE PROXIMITÉ',
      partialFit: 'PROXIMITÉ PARTIELLE',
      surprisingGap: 'DIVERGENCE',
      youConvergence: 'Vous · Convergence',
      targetContrast: 'Cible · Contraste'
    }
  });
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<SelfPrediction>(
    () => prediction ?? createEmptyPrediction()
  );
  const [ideoFilter, setIdeoFilter] = useState('');
  const [personFilter, setPersonFilter] = useState('');

  const allIdeologies = useMemo(() => getIdeologies(LANG), []);
  const allPersonalities = useMemo(() => getPersonalities(LANG), []);

  const evaluation = useMemo(
    () => evaluateSelfPrediction(prediction, result, axes, LANG),
    [prediction, result, axes]
  );

  const axisMap = useMemo(() => new Map(axes.map((a) => [a.id, a])), [axes]);

  const filteredIdeos = useMemo(() => {
    const q = ideoFilter.trim().toLowerCase();
    return (q
      ? allIdeologies.filter(
          (i) => i.name.toLowerCase().includes(q) || i.category.toLowerCase().includes(q)
        )
      : allIdeologies
    ).slice(0, 12);
  }, [allIdeologies, ideoFilter]);

  const filteredPeople = useMemo(() => {
    const q = personFilter.trim().toLowerCase();
    return (q
      ? allPersonalities.filter(
          (p) => p.name.toLowerCase().includes(q) || p.role.toLowerCase().includes(q)
        )
      : allPersonalities
    ).slice(0, 10);
  }, [allPersonalities, personFilter]);

  const saveDraft = () => {
    const next = hasAnyPrediction(draft) ? { ...draft, declaredAt: Date.now() } : null;
    if (next) saveSelfPrediction(next);
    onUpdatePrediction?.(next);
    setEditing(false);
  };

  if (!evaluation.hasPrediction && !editing) {
    return (
      <section className="e-panel e-selfpred e-selfpred-empty" id="autopercepcao" aria-labelledby="selfpred-title">
        <p className="e-eyebrow">{ui.emptyEyebrow}</p>
        <div className="e-selfpred-empty-row">
          <div>
            <h2 id="selfpred-title">{ui.emptyTitle}</h2>
            <p className="e-lead">{ui.emptyLead}</p>
          </div>
          <button
            type="button"
            className="e-btn e-btn-ghost e-btn-sm"
            onClick={() => {
              setDraft(prediction ?? createEmptyPrediction());
              setEditing(true);
            }}
          >
            {ui.pickCompare}
          </button>
        </div>
      </section>
    );
  }

  const ideoCmp = evaluation.ideologyComparison;
  const specCmp = evaluation.spectrumComparison;

  return (
    <section className="e-panel e-selfpred" id="autopercepcao" aria-labelledby="selfpred-title">
      <div className="e-selfpred-head">
        <div>
          <p className="e-eyebrow">{ui.headEyebrow}</p>
          <h2 id="selfpred-title">{ui.headTitle}</h2>
        </div>
        <button
          type="button"
          className="e-btn e-btn-ghost e-btn-sm"
          onClick={() => {
            setDraft(prediction ?? createEmptyPrediction());
            setEditing((v) => !v);
          }}
        >
          {editing ? ui.closeEditor : ui.adjustCmp}
        </button>
      </div>

      {editing && (
        <div className="e-selfpred-editor">
          <div className="e-selfpred-editor-cols">
            <div>
              <label className="e-selfpred-label" htmlFor="sp-ideo-search">
                {ui.expectedIdeoLbl}
              </label>
              <input
                id="sp-ideo-search"
                type="search"
                className="e-pred-input"
                value={ideoFilter}
                onChange={(e) => setIdeoFilter(e.target.value)}
                placeholder={ui.filterIdeoPh}
              />
              <div className="e-selfpred-mini-list">
                {filteredIdeos.map((i) => (
                  <button
                    key={i.id}
                    type="button"
                    className={draft.declaredIdeologyId === i.id ? 'is-on' : undefined}
                    onClick={() =>
                      setDraft((d) => ({
                        ...d,
                        declaredIdeologyId: d.declaredIdeologyId === i.id ? null : i.id,
                        declaredSpectrum: d.declaredSpectrum ?? i.category
                      }))
                    }
                  >
                    <span>{i.name}</span>
                    <small>{i.category}</small>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="e-selfpred-label" htmlFor="sp-person-search">
                {ui.admiredFiguresLbl(draft.likedPersonalityIds.length, MAX_LIKED_PERSONALITIES)}
              </label>
              <input
                id="sp-person-search"
                type="search"
                className="e-pred-input"
                value={personFilter}
                onChange={(e) => setPersonFilter(e.target.value)}
                placeholder={ui.filterPersonPh}
              />
              <div className="e-selfpred-mini-list">
                {filteredPeople.map((p) => {
                  const on = draft.likedPersonalityIds.includes(p.id);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      disabled={!on && draft.likedPersonalityIds.length >= MAX_LIKED_PERSONALITIES}
                      className={on ? 'is-on' : undefined}
                      onClick={() =>
                        setDraft((d) => ({
                          ...d,
                          likedPersonalityIds: on
                            ? d.likedPersonalityIds.filter((id) => id !== p.id)
                            : [...d.likedPersonalityIds, p.id].slice(0, MAX_LIKED_PERSONALITIES)
                        }))
                      }
                    >
                      <span>{p.name}</span>
                      <small>{on ? ui.selectedWord : p.role}</small>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
          <div className="e-selfpred-editor-foot">
            <button type="button" className="e-btn e-btn-primary e-btn-sm" onClick={saveDraft}>
              {ui.updateCmp}
            </button>
          </div>
        </div>
      )}

      <div className="e-selfpred-matrix">
        {specCmp && (
          <div className="e-selfpred-spec-banner">
            <div className="e-selfpred-spec-cell">
              <span className="e-selfpred-kicker">{ui.declSpecKicker}</span>
              <strong>{specCmp.declaredLabel}</strong>
            </div>
            <div className="e-selfpred-spec-arrow" aria-hidden="true">
              {specCmp.matchesTopCategory ? '=' : '→'}
            </div>
            <div className="e-selfpred-spec-cell">
              <span className="e-selfpred-kicker">{ui.measSpecKicker}</span>
              <strong>{result.topMatch.category}</strong>
            </div>
            <div className="e-selfpred-verdict">
              <span className={specCmp.matchesTopCategory ? 'e-selfpred-pill is-match' : 'e-selfpred-pill is-shift'}>
                {specCmp.matchesTopCategory ? ui.specConfirm : ui.specShift}
              </span>
              {specCmp.bestWithinSpectrum && (
                <small>
                  {ui.closestInSpec(
                    specCmp.declaredLabel,
                    specCmp.bestWithinSpectrum.name,
                    Math.round(specCmp.bestWithinSpectrum.compatibility)
                  )}
                </small>
              )}
            </div>
          </div>
        )}

        {ideoCmp && (
          <div className="e-selfpred-duo">
            <div className="e-selfpred-card">
              <div className="e-selfpred-card-top">
                <div>
                  <span className="e-selfpred-kicker">{ui.youDeclared}</span>
                  <h3>
                    <a href={`${base}/ideologies/${ideoCmp.declaredIdeologyId}`}>{ideoCmp.declaredName}</a>
                  </h3>
                  <p className="e-selfpred-sub">
                    {ideoCmp.declaredCategory} · {ui.rankOf(ideoCmp.rank, ideoCmp.totalIdeologies)}
                  </p>
                </div>
                <div className="e-selfpred-score">
                  <strong>{Math.round(ideoCmp.compatibility)}%</strong>
                  <span>{ui.fit13d}</span>
                </div>
              </div>
              <div className="e-selfpred-linetrack" aria-hidden="true">
                <span style={{ width: `${Math.max(4, Math.min(100, ideoCmp.compatibility))}%` }} />
              </div>
              {ideoCmp.declaredPhrase && <blockquote>“{ideoCmp.declaredPhrase}”</blockquote>}
            </div>

            <div className="e-selfpred-card is-measured">
              <div className="e-selfpred-card-top">
                <div>
                  <span className="e-selfpred-kicker">{ui.yourBestFit}</span>
                  <h3>
                    <a href={`${base}/ideologies/${ideoCmp.actualTopIdeology.ideologyId}`}>
                      {ideoCmp.actualTopIdeology.name}
                    </a>
                  </h3>
                  <p className="e-selfpred-sub">
                    {ideoCmp.actualTopIdeology.category} · {ui.overallMatch}
                  </p>
                </div>
                <div className="e-selfpred-score is-measured">
                  <strong>{Math.round(ideoCmp.actualTopIdeology.compatibility)}%</strong>
                  <span>{ui.match1Tag}</span>
                </div>
              </div>
              <div className="e-selfpred-linetrack is-measured" aria-hidden="true">
                <span style={{ width: `${Math.max(4, Math.min(100, ideoCmp.actualTopIdeology.compatibility))}%` }} />
              </div>
              <p className="e-selfpred-delta">
                {ideoCmp.declaredIdeologyId === ideoCmp.actualTopIdeology.ideologyId
                  ? ui.exactMatch
                  : ui.higherDelta(
                      ideoCmp.actualTopIdeology.name,
                      Math.round(ideoCmp.actualTopIdeology.compatibility) - Math.round(ideoCmp.compatibility)
                    )}
              </p>
            </div>

            <div className="e-selfpred-gaps">
              <div className="e-selfpred-gaps-bar">
                <p className="e-selfpred-kicker">{ui.gapsKicker(ideoCmp.declaredName)}</p>
                <div className="e-selfpred-gap-legend" aria-hidden="true">
                  <span className="is-you">{ui.youWord}</span>
                  <span className="is-target">{ideoCmp.declaredName}</span>
                </div>
              </div>
              <div className="e-selfpred-gap-list">
                {ideoCmp.topDivergences.map((gap) => {
                  const ax = axisMap.get(gap.axisId);
                  const leftPole = ax?.leftPole ?? gap.userPole;
                  const rightPole = ax?.rightPole ?? gap.targetPole;
                  const userPos = Math.max(4, Math.min(96, gap.userPole === leftPole ? 100 - gap.userPercent : gap.userPercent));
                  const targetPos = Math.max(4, Math.min(96, gap.targetPole === leftPole ? 100 - gap.targetPercent : gap.targetPercent));
                  const spanLeft = Math.min(userPos, targetPos);
                  const spanWidth = Math.max(2, Math.abs(userPos - targetPos));
                  return (
                    <div className="e-selfpred-gap-row" key={gap.axisId}>
                      <div className="e-selfpred-gap-head">
                        <strong>{gap.axisLabel}</strong>
                        <span>Δ {gap.gap} pts</span>
                      </div>
                      <div className="e-selfpred-delta-track" aria-hidden="true">
                        <span className="e-selfpred-delta-mid" />
                        <span
                          className="e-selfpred-delta-span"
                          style={{ left: `${spanLeft}%`, width: `${spanWidth}%` }}
                        />
                        <span className="e-selfpred-delta-dot is-target" style={{ left: `${targetPos}%` }} />
                        <span className="e-selfpred-delta-dot is-you" style={{ left: `${userPos}%` }} />
                      </div>
                      <div className="e-selfpred-gap-poles">
                        <span>
                          {ui.youColon} <b>{gap.userPercent}% {gap.userPole}</b>
                        </span>
                        <span>
                          {ideoCmp.declaredName}: <b>{gap.targetPercent}% {gap.targetPole}</b>
                        </span>
                      </div>
                      <div className="e-selfpred-gap-ends" aria-hidden="true">
                        <small>{leftPole}</small>
                        <small>{rightPole}</small>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {evaluation.personalityComparisons.length > 0 && (
          <div className="e-selfpred-people-block">
            <div className="e-selfpred-people-top">
              <p className="e-selfpred-kicker">{ui.admiredKicker}</p>
              <p className="e-selfpred-note">
                {ui.trueCatalogMatch(result.topPersonalityMatch.name, Math.round(result.topPersonalityMatch.compatibility))}
              </p>
            </div>

            <ul className="e-selfpred-people-grid">
              {evaluation.personalityComparisons.map((person) => {
                const src = resolvePersonalityImageSrc(person.imagePath);
                const badgeLabel =
                  person.verdict === 'aligned'
                    ? ui.highAlign
                    : person.verdict === 'partial'
                    ? ui.partialFit
                    : ui.surprisingGap;
                return (
                  <li className="e-selfpred-person-card" key={person.personalityId}>
                    <div className="e-selfpred-person-head">
                      <div className="e-selfpred-avatar">
                        <SafeImg
                          src={src}
                          alt={person.name}
                          className=""
                          fallback={<span>{personalityInitials(person.name)}</span>}
                        />
                      </div>
                      <div className="e-selfpred-person-meta">
                        <h3>
                          <a href={`${base}/personalities/${person.personalityId}`}>{person.name}</a>
                        </h3>
                        <p>{person.role}</p>
                      </div>
                      <div className="e-selfpred-pct">
                        <strong>{Math.round(person.compatibility)}%</strong>
                        <small>{`${badgeLabel} · #${person.rank}/${allPersonalities.length}`}</small>
                      </div>
                    </div>
                    <div className="e-selfpred-person-axes">
                      <div className="is-you">
                        <span>{ui.youConvergence}</span>
                        <b>
                          {person.bestAxis.axisLabel.trim().toLowerCase() === person.bestAxis.userPole.trim().toLowerCase()
                            ? `${person.bestAxis.axisLabel} (${person.bestAxis.userPercent}%)`
                            : `${person.bestAxis.axisLabel} · ${person.bestAxis.userPole}`}
                        </b>
                      </div>
                      <div className="is-target">
                        <span>{ui.targetContrast}</span>
                        <b>
                          {person.sharpestClash.axisLabel} · {person.sharpestClash.userPole} × {person.sharpestClash.targetPole}
                        </b>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
