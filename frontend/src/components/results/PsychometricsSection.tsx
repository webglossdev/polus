import { pickLocale } from '../../i18n/pickLocale';
import type { DualProcessProfile, MoralFoundationsProfile, PragmatismProfile, QuizResult } from '../../types/quiz';

interface PsychometricsSectionProps {
  pragmatism?: PragmatismProfile;
  moralFoundations?: MoralFoundationsProfile;
  dualProcess?: DualProcessProfile;
  v2Meta?: QuizResult['v2Meta'];
}

export function PsychometricsSection({
  pragmatism,
  moralFoundations,
  dualProcess,
  v2Meta
}: PsychometricsSectionProps) {
  if (!pragmatism && !moralFoundations && !dualProcess) {
    return null;
  }

  const ui = pickLocale({
    pt: {
      eyebrow: 'META-ÍNDICES EPISTÊMICOS & MORAIS · POLUS V2',
      title: 'Estilo Epistêmico, Pragmatismo & Fundações Morais',
      skipped: 'sem opinião',
      pragmatismKicker: 'Índice de Pragmatismo (Π)',
      tradeOffElasticity: 'Elasticidade em dilemas reais',
      gradualism: 'Gradualismo institucional',
      intensityCalibration: 'Calibração de intensidade',
      vetoRestraint: 'Contenção de vetos rígidos',
      mfqKicker: 'MFQ-2 · 6 Fundações Morais',
      mfqTitle: 'Arquitetura de Intuições Morais',
      dualKicker: 'Modelo Dual Motivacional',
      rwaLabel: 'Coesão Normativa / Segurança (RWA)',
      sdoLabel: 'Hierarquia Competitiva (SDO)'
    },
    en: {
      eyebrow: 'POLUS V2 EPISTEMIC & MORAL META-INDICES',
      title: 'Cognitive Style, Pragmatism & Moral Foundations',
      skipped: 'skipped cleanly',
      pragmatismKicker: 'Pragmatism Index (Π)',
      tradeOffElasticity: 'Trade-off elasticity',
      gradualism: 'Institutional gradualism',
      intensityCalibration: 'Nuanced intensity use',
      vetoRestraint: 'Veto restraint',
      mfqKicker: 'MFQ-2 · 6 Moral Foundations',
      mfqTitle: 'Moral Intuition Architecture',
      dualKicker: 'Dual-Process Model',
      rwaLabel: 'Social Cohesion / Order (RWA)',
      sdoLabel: 'Competitive Hierarchy (SDO)'
    },
    es: {
      eyebrow: 'METAÍNDICES EPISTÉMICOS Y MORALES · POLUS V2',
      title: 'Estilo Cognitivo, Pragmatismo y Fundamentos Morales',
      skipped: 'sin opinión',
      pragmatismKicker: 'Índice de Pragmatismo (Π)',
      tradeOffElasticity: 'Elasticidad en dilemas reales',
      gradualism: 'Gradualismo institucional',
      intensityCalibration: 'Calibración de intensidad',
      vetoRestraint: 'Moderación en vetos',
      mfqKicker: 'MFQ-2 · 6 Fundamentos Morales',
      mfqTitle: 'Arquitectura de Intuiciones Morales',
      dualKicker: 'Modelo Dual Motivacional',
      rwaLabel: 'Cohesión Normativa / Orden (RWA)',
      sdoLabel: 'Jerarquía Competitiva (SDO)'
    },
    de: {
      eyebrow: 'POLUS V2 EPISTEMISCHE & MORALISCHE META-INDIZES',
      title: 'Erkenntnisstil, Pragmatismus & Moralische Fundamente',
      skipped: 'neutral übersprungen',
      pragmatismKicker: 'Pragmatismus-Index (Π)',
      tradeOffElasticity: 'Elastizität bei Zielkonflikten',
      gradualism: 'Institutioneller Gradualismus',
      intensityCalibration: 'Differenzierte Intensität',
      vetoRestraint: 'Veto-Zurückhaltung',
      mfqKicker: 'MFQ-2 · 6 Moralische Fundamente',
      mfqTitle: 'Architektur moralischer Intuitionen',
      dualKicker: 'Dual-Prozess-Modell',
      rwaLabel: 'Soziale Kohäsion / Ordnung (RWA)',
      sdoLabel: 'Kompetitive Hierarchie (SDO)'
    },
    it: {
      eyebrow: 'META-INDICI EPISTEMICI & MORALI · POLUS V2',
      title: 'Stile Cognitivo, Pragmatismo & Fondamenti Morali',
      skipped: 'senza opinione',
      pragmatismKicker: 'Indice di Pragmatismo (Π)',
      tradeOffElasticity: 'Elasticità nei dilemmi reali',
      gradualism: 'Gradualismo istituzionale',
      intensityCalibration: 'Calibrazione dell’intensità',
      vetoRestraint: 'Moderazione nei veti',
      mfqKicker: 'MFQ-2 · 6 Fondamenti Morali',
      mfqTitle: 'Architettura delle Intuizioni Morali',
      dualKicker: 'Modello Duale Motivazionale',
      rwaLabel: 'Coesione Normativa / Ordine (RWA)',
      sdoLabel: 'Gerarchia Competitiva (SDO)'
    },
    ru: {
      eyebrow: 'ЭПИСТЕМИЧЕСКИЕ И МОРАЛЬНЫЕ МЕТА-ИНДЕКСЫ · POLUS V2',
      title: 'Когнитивный стиль, прагматизм и моральные основания',
      skipped: 'без мнения',
      pragmatismKicker: 'Индекс прагматизма (Π)',
      tradeOffElasticity: 'Гибкость в дилеммах',
      gradualism: 'Институциональный градуализм',
      intensityCalibration: 'Тонкая настройка оценок',
      vetoRestraint: 'Сдержанность в вето',
      mfqKicker: 'MFQ-2 · 6 моральных оснований',
      mfqTitle: 'Архитектура моральных интуиций',
      dualKicker: 'Двухпроцессная модель',
      rwaLabel: 'Нормативная сплочённость / порядок (RWA)',
      sdoLabel: 'Конкурентная иерархия (SDO)'
    },
    fr: {
      eyebrow: 'MÉTA-INDICES ÉPISTÉMIQUES & MORAUX · POLUS V2',
      title: 'Style Cognitif, Pragmatisme & Fondements Moraux',
      skipped: 'sans avis',
      pragmatismKicker: 'Indice de Pragmatisme (Π)',
      tradeOffElasticity: 'Élasticité face aux dilemmes',
      gradualism: 'Gradualisme institutionnel',
      intensityCalibration: 'Calibration de l’intensité',
      vetoRestraint: 'Retenue sur les vetos',
      mfqKicker: 'MFQ-2 · 6 Fondements Moraux',
      mfqTitle: 'Architecture des Intuitions Morales',
      dualKicker: 'Modèle Dual Motivationnel',
      rwaLabel: 'Cohésion Normative / Ordre (RWA)',
      sdoLabel: 'Hiérarchie Compétitive (SDO)'
    }
  });

  return (
    <section className="e-panel e-psy" id="perfil-psicometrico" data-reveal aria-labelledby="psy-heading">
      <div className="e-psy-head">
        <div>
          <p className="e-eyebrow">{ui.eyebrow}</p>
          <h2 id="psy-heading">{ui.title}</h2>
        </div>
        {v2Meta && (
          <div className="e-psy-meta-pills">
            <span>{v2Meta.answeredLikert} Likert</span>
            {v2Meta.skippedCount > 0 && (
              <span>{v2Meta.skippedCount} {ui.skipped}</span>
            )}
            {v2Meta.tradeOffCount > 0 && (
              <span>{v2Meta.tradeOffCount} trade-offs</span>
            )}
          </div>
        )}
      </div>

      <div className="e-psy-grid">
        {pragmatism && (
          <article className="e-psy-card is-pragmatism">
            <div className="e-psy-card-top">
              <div>
                <span className="e-psy-kicker">{ui.pragmatismKicker}</span>
                <h3>{pragmatism.label}</h3>
              </div>
              <div className="e-psy-score">
                <strong>{pragmatism.score}</strong>
                <small>/100</small>
              </div>
            </div>
            <p className="e-psy-desc">{pragmatism.summary}</p>
            <dl className="e-psy-bars">
              {[
                {
                  key: 'tradeOffElasticity',
                  label: ui.tradeOffElasticity,
                  val: pragmatism.components.tradeOffElasticity
                },
                {
                  key: 'gradualism',
                  label: ui.gradualism,
                  val: pragmatism.components.gradualism
                },
                {
                  key: 'intensityCalibration',
                  label: ui.intensityCalibration,
                  val: pragmatism.components.intensityCalibration
                },
                {
                  key: 'vetoRestraint',
                  label: ui.vetoRestraint,
                  val: pragmatism.components.vetoRestraint
                }
              ].map((item) => (
                <div className="e-psy-bar-row" key={item.key}>
                  <div className="e-psy-bar-lbl">
                    <dt>{item.label}</dt>
                    <dd>{item.val}%</dd>
                  </div>
                  <div className="e-psy-track" aria-hidden="true">
                    <span style={{ width: `${item.val}%` }} />
                  </div>
                </div>
              ))}
            </dl>
            <p className="e-psy-cite">Tetlock (1983/2003) · Zmigrod (2020)</p>
          </article>
        )}

        {moralFoundations && (
          <article className="e-psy-card is-mfq">
            <div className="e-psy-card-top">
              <div>
                <span className="e-psy-kicker">{ui.mfqKicker}</span>
                <h3>{ui.mfqTitle}</h3>
              </div>
            </div>
            <dl className="e-psy-bars">
              {moralFoundations.foundations.map((f) => (
                <div className="e-psy-bar-row" key={f.id} title={f.description}>
                  <div className="e-psy-bar-lbl">
                    <dt>{f.label}</dt>
                    <dd>{Math.round(f.score)}%</dd>
                  </div>
                  <div className="e-psy-track" aria-hidden="true">
                    <span style={{ width: `${f.score}%` }} />
                  </div>
                  <p className="e-psy-sub">{f.description}</p>
                </div>
              ))}
            </dl>
            <p className="e-psy-cite">{moralFoundations.citation}</p>
          </article>
        )}

        {dualProcess && (
          <article className="e-psy-card is-dual">
            <div className="e-psy-card-top">
              <div>
                <span className="e-psy-kicker">{ui.dualKicker}</span>
                <h3>RWA · SDO</h3>
              </div>
            </div>
            <p className="e-psy-desc">{dualProcess.summary}</p>
            <dl className="e-psy-bars">
              <div className="e-psy-bar-row">
                <div className="e-psy-bar-lbl">
                  <dt>{ui.rwaLabel}</dt>
                  <dd>{Math.round(dualProcess.rwaScore)}%</dd>
                </div>
                <div className="e-psy-track" aria-hidden="true">
                  <span style={{ width: `${dualProcess.rwaScore}%` }} />
                </div>
              </div>
              <div className="e-psy-bar-row">
                <div className="e-psy-bar-lbl">
                  <dt>{ui.sdoLabel}</dt>
                  <dd>{Math.round(dualProcess.sdoScore)}%</dd>
                </div>
                <div className="e-psy-track" aria-hidden="true">
                  <span style={{ width: `${dualProcess.sdoScore}%` }} />
                </div>
              </div>
            </dl>
            <p className="e-psy-cite">{dualProcess.citation}</p>
          </article>
        )}
      </div>
    </section>
  );
}
