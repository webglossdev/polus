import { useState, type CSSProperties } from 'react';
import { t } from '../../i18n';
import { pickLocale } from '../../i18n/pickLocale';
import type { IdeologyMatch } from '../../types/quiz';
import { localCatStyle, resolveIdeologyColor } from '../../utils/ideologyColors';
import { IdeologyAuditBox } from './PhraseSection';

const IDEO_EYEBROW = {
  pt: 'ESPECTRO COMPARATIVO · ALTERNATIVAS',
  en: 'COMPARATIVE SPECTRUM · RUNNERS-UP',
  es: 'ESPECTRO COMPARATIVO · ALTERNATIVAS',
  de: 'VERGLEICHSSPEKTRUM · ALTERNATIVEN',
  it: 'SPETTRO COMPARATIVO · ALTERNATIVE',
  ru: 'СРАВНИТЕЛЬНЫЙ СПЕКТР · АЛЬТЕРНАТИВЫ',
  fr: 'SPECTRE COMPARATIF · ALTERNATIVES'
} as const;

interface IdeologiesSectionProps {
  others: IdeologyMatch[];
  distant: IdeologyMatch;
}

// Cada card veste a cor da própria categoria em um grid comparativo estável; clicar expande o painel dedicado abaixo.
export function IdeologiesSection({ others, distant }: IdeologiesSectionProps) {
  const distantColor = resolveIdeologyColor(distant.category);
  const [openId, setOpenId] = useState<string | null>(null);
  const selectedMatch = others.find((match) => match.ideologyId === openId) ?? null;

  return (
    <section className="e-panel" id="ideologias" data-reveal>
      <p className="e-eyebrow">{pickLocale(IDEO_EYEBROW)}</p>
      <h2>{t.otherMatches}</h2>
      <ul className="e-others">
        {others.map((match) => {
          const open = openId === match.ideologyId;
          const pctRounded = typeof match.compatibility === 'number' ? Math.round(match.compatibility) : null;
          return (
            <li
              className={open ? 'e-ocard is-open' : 'e-ocard'}
              key={match.ideologyId}
              style={localCatStyle(match.category) as CSSProperties}
            >
              <div className="e-ocard-head">
                <span className="e-tag e-osolid">{match.category}</span>
                {pctRounded !== null && <span className="e-ocard-pct">{pctRounded}%</span>}
              </div>
              <h3 className={match.name.length >= 18 ? 'e-long-name' : undefined}>{match.name}</h3>
              <button
                type="button"
                className="e-morebtn"
                aria-expanded={open}
                aria-controls={open ? 'ideology-detail-drawer' : undefined}
                onClick={() => setOpenId(open ? null : match.ideologyId)}
              >
                {open ? t.showLess : t.knowMoreAbout(match.name)}
              </button>
            </li>
          );
        })}
      </ul>

      {selectedMatch && (
        <article
          id="ideology-detail-drawer"
          className="e-ocard-drawer"
          style={localCatStyle(selectedMatch.category) as CSSProperties}
        >
          <div className="e-ocard-drawer-head">
            <div className="e-ocard-drawer-title">
              <span className="e-tag e-osolid">{selectedMatch.category}</span>
              <h3>{selectedMatch.name}</h3>
            </div>
            <button
              type="button"
              className="e-btn e-btn-ghost e-btn-sm"
              onClick={() => setOpenId(null)}
            >
              {t.showLess}
            </button>
          </div>
          {(selectedMatch.longDescription || selectedMatch.description) && (
            <p className="e-ocard-text">{selectedMatch.longDescription || selectedMatch.description}</p>
          )}
          <IdeologyAuditBox audit={selectedMatch.practiceAudit} />
        </article>
      )}

      <div className="e-distant" style={localCatStyle(distant.category) as CSSProperties}>
        <p className="e-sub">{t.ideologyDistantTitle}</p>
        <strong>{distant.name}</strong>
        <span className="e-tag" style={{ background: distantColor.bg, color: distantColor.base }}>
          {distant.category}
        </span>
        <More name={distant.name} text={distant.longDescription || distant.description} audit={distant.practiceAudit} />
      </div>
    </section>
  );
}

function More({
  name,
  text,
  audit
}: {
  name: string;
  text: string;
  audit?: IdeologyMatch['practiceAudit'];
}) {
  if (!text && !audit) {
    return null;
  }
  return (
    <details className="e-more">
      <summary>{t.knowMoreAbout(name)}</summary>
      {text && <p>{text}</p>}
      <IdeologyAuditBox audit={audit} />
    </details>
  );
}
