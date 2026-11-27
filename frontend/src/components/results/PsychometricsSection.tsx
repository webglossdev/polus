import { LANG } from '../../i18n';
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

  const isEn = LANG.startsWith('en');

  return (
    <section className="e-panel e-psy" id="perfil-psicometrico" data-reveal aria-labelledby="psy-heading">
      <div className="e-psy-head">
        <div>
          <p className="e-eyebrow">
            {isEn ? 'POLUS V2 EPISTEMIC & MORAL META-INDICES' : 'META-ÍNDICES EPISTÊMICOS & MORAIS · POLUS V2'}
          </p>
          <h2 id="psy-heading">
            {isEn ? 'Cognitive Style, Pragmatism & Moral Foundations' : 'Estilo Epistêmico, Pragmatismo & Fundações Morais'}
          </h2>
        </div>
        {v2Meta && (
          <div className="e-psy-meta-pills">
            <span>{v2Meta.answeredLikert} Likert</span>
            {v2Meta.skippedCount > 0 && (
              <span>{v2Meta.skippedCount} {isEn ? 'skipped cleanly' : 'sem opinião'}</span>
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
                <span className="e-psy-kicker">
                  {isEn ? 'Pragmatism Index (Π)' : 'Índice de Pragmatismo (Π)'}
                </span>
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
                  label: isEn ? 'Trade-off elasticity' : 'Elasticidade em dilemas reais',
                  val: pragmatism.components.tradeOffElasticity
                },
                {
                  key: 'gradualism',
                  label: isEn ? 'Institutional gradualism' : 'Gradualismo institucional',
                  val: pragmatism.components.gradualism
                },
                {
                  key: 'intensityCalibration',
                  label: isEn ? 'Nuanced intensity use' : 'Calibração de intensidade',
                  val: pragmatism.components.intensityCalibration
                },
                {
                  key: 'vetoRestraint',
                  label: isEn ? 'Veto restraint' : 'Contenção de vetos rígidos',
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
                <span className="e-psy-kicker">MFQ-2 · 6 {isEn ? 'Moral Foundations' : 'Fundações Morais'}</span>
                <h3>{isEn ? 'Moral Intuition Architecture' : 'Arquitetura de Intuições Morais'}</h3>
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
                <span className="e-psy-kicker">{isEn ? 'Dual-Process Model' : 'Modelo Dual Motivacional'}</span>
                <h3>RWA · SDO</h3>
              </div>
            </div>
            <p className="e-psy-desc">{dualProcess.summary}</p>
            <dl className="e-psy-bars">
              <div className="e-psy-bar-row">
                <div className="e-psy-bar-lbl">
                  <dt>{isEn ? 'Social Cohesion / Order (RWA)' : 'Coesão Normativa / Segurança (RWA)'}</dt>
                  <dd>{Math.round(dualProcess.rwaScore)}%</dd>
                </div>
                <div className="e-psy-track" aria-hidden="true">
                  <span style={{ width: `${dualProcess.rwaScore}%` }} />
                </div>
              </div>
              <div className="e-psy-bar-row">
                <div className="e-psy-bar-lbl">
                  <dt>{isEn ? 'Competitive Hierarchy (SDO)' : 'Hierarquia Competitiva (SDO)'}</dt>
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
