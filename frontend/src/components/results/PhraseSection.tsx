import { t } from '../../i18n';
import type { IdeologyMatch } from '../../types/quiz';
import { PartyPracticeAuditBox } from './PartiesSection';

export function IdeologyAuditBox({ audit }: { audit?: IdeologyMatch['practiceAudit'] }) {
  return (
    <PartyPracticeAuditBox
      audit={audit}
      badgePrefixPt="Calibração Científica · Literatura Canônica vs. Estereótipo"
      badgePrefixEn="Scientific Calibration · Canonical Literature vs. Stereotype"
      fallbackBadgePt="Fundamentação em Ciência Política & Fontes"
      fallbackBadgeEn="Political Science Grounding & Sources"
      deviationsTitlePt="Ajustes em relação à codificação anterior:"
      deviationsTitleEn="Adjustments from prior stereotyped coding:"
      rhetoricWordPt="Anterior"
      rhetoricWordEn="Prior"
    />
  );
}

// Dentro do cartao da ideologia do topo: a frase curada (uma por ideologia) e,
// recolhida, a descricao longa.
export function PhraseSection({ match }: { match: IdeologyMatch }) {
  const about = match.longDescription || match.description;

  if (!match.phrase && !about && !match.practiceAudit) {
    return null;
  }

  return (
    <div className="e-top-body">
      {match.phrase && (
        <figure className="e-phrase">
          <span className="e-q" aria-hidden="true">“</span>
          <div>
            <p className="e-eyebrow">{t.phraseTitle}</p>
            <blockquote>{match.phrase}</blockquote>
          </div>
        </figure>
      )}
      {(about || match.practiceAudit) && (
        <details className="e-about">
          <summary>{t.aboutIdeology(match.name)}</summary>
          {about && <p>{about}</p>}
          <IdeologyAuditBox audit={match.practiceAudit} />
        </details>
      )}
    </div>
  );
}
