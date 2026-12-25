import { useState, type ReactNode } from 'react';
import { LANG, t } from '../../i18n';
import { pickLocale } from '../../i18n/pickLocale';
import type { Axis, AxisResult, PartyDimensionMatch, PartyMatch, PartyPracticeAudit, ProfileDimension } from '../../types/quiz';
import { resolveCountryFlagSrc } from '../../utils/countryFlags';
import { resolvePartyLogoSrc } from '../../utils/partyLogos';
import { SafeImg } from '../editorial/primitives';
import { ProfileSheet } from './ProfileSheet';
import { DimList, FarList, MatchHero, Tabs, type DimItem, type FarItem } from './parts';

interface PartiesSectionProps {
  current?: PartyMatch | null;
  historical?: PartyMatch | null;
  top?: PartyMatch[];
  dimensions?: PartyDimensionMatch[];
  distant: PartyMatch[];
  axes?: Axis[];
  results?: Map<string, AxisResult>;
  /** Para reusar a seção fora dos resultados (página de comparação entre pessoas). */
  title?: string;
  id?: string;
  header?: ReactNode;
  /** O que aparece embaixo da seção (o botão de compartilhar o cartão dela). */
  footer?: ReactNode;
}

// Tipo · período (se histórico) · país associado, abaixo do nome.
function tags(match: PartyMatch): string[] {
  return [match.category, match.historical ? match.period : '', match.countryName].filter(Boolean);
}

// Logo oficial quadrado 1:1 do partido/organização, sobre fundo claro para qualquer símbolo escuro.
function Logo({ match, className }: { match: PartyMatch; className: string }) {
  return (
    <SafeImg
      className={className}
      src={resolvePartyLogoSrc(match.logoPath)}
      alt={t.partyLogoAlt(match.name)}
      fallback={t.partyLogoUnavailable}
    />
  );
}

import { resolveLang7 } from '../../i18n/pickLocale';
export function formatAxisPole(leftPercent: number, leftPole: string, rightPole: string, langOrIsEn: boolean | string): string {
  const balancedWords = {
    pt: 'Equilibrado',
    en: 'Balanced',
    es: 'Equilibrado',
    de: 'Ausgewogen',
    it: 'Equilibrato',
    ru: 'Сбалансировано',
    fr: 'Équilibré'
  } as const;
  if (Math.abs(leftPercent - 50) <= 2.5) {
    const word =
      typeof langOrIsEn === 'string'
        ? balancedWords[resolveLang7(langOrIsEn)]
        : langOrIsEn
          ? 'Balanced'
          : 'Equilibrado';
    return `50% ${word}`;
  }
  if (leftPercent > 50) {
    return `${Math.round(leftPercent)}% ${leftPole}`;
  }
  return `${Math.round(100 - leftPercent)}% ${rightPole}`;
}

export function PartyPracticeAuditBox({
  audit,
  badgePrefixPt = 'Match pela Prática Real · Coerência Discurso vs. Prática',
  badgePrefixEn = 'Matched by Real Practice · Rhetoric vs. Practice Coherence',
  fallbackBadgePt = 'Fontes e Referências Verificáveis',
  fallbackBadgeEn = 'Verifiable Reference Sources',
  deviationsTitlePt = 'Onde o discurso diverge da atuação prática real:',
  deviationsTitleEn = 'Where rhetoric diverges from real voting/governance:',
  rhetoricWordPt = 'Discurso',
  rhetoricWordEn = 'Rhetoric'
}: {
  audit?: PartyPracticeAudit;
  badgePrefixPt?: string;
  badgePrefixEn?: string;
  fallbackBadgePt?: string;
  fallbackBadgeEn?: string;
  deviationsTitlePt?: string;
  deviationsTitleEn?: string;
  rhetoricWordPt?: string;
  rhetoricWordEn?: string;
}) {
  if (!audit) return null;
  const ui = pickLocale({
    pt: {
      badgePrefix: badgePrefixPt,
      fallbackBadge: fallbackBadgePt,
      deviationsTitle: deviationsTitlePt,
      sourcesLabel: 'Fontes verificáveis:',
      rhetoricWord: rhetoricWordPt,
      practiceWord: 'Prática'
    },
    en: {
      badgePrefix: badgePrefixEn,
      fallbackBadge: fallbackBadgeEn,
      deviationsTitle: deviationsTitleEn,
      sourcesLabel: 'Verifiable sources:',
      rhetoricWord: rhetoricWordEn,
      practiceWord: 'Practice'
    },
    es: {
      badgePrefix: badgePrefixPt === 'Coerência Discurso × Prática' ? 'Coherencia Discurso × Práctica' : badgePrefixEn,
      fallbackBadge: fallbackBadgeEn === 'Discourse–Practice Audit' ? 'Auditoría Discurso × Práctica' : fallbackBadgeEn,
      deviationsTitle: deviationsTitleEn === 'Measured Discourse vs. Practice Gaps' ? 'Brechas medidas Discurso vs. Práctica' : deviationsTitleEn,
      sourcesLabel: 'Fuentes verificables:',
      rhetoricWord: rhetoricWordEn === 'Rhetoric' ? 'Discurso' : rhetoricWordEn,
      practiceWord: 'Práctica'
    },
    de: {
      badgePrefix: badgePrefixPt === 'Coerência Discurso × Prática' ? 'Kohärenz Rhetorik × Praxis' : badgePrefixEn,
      fallbackBadge: fallbackBadgeEn === 'Discourse–Practice Audit' ? 'Rhetorik-Praxis-Prüfung' : fallbackBadgeEn,
      deviationsTitle: deviationsTitleEn === 'Measured Discourse vs. Practice Gaps' ? 'Gemessene Lücken: Rhetorik vs. Praxis' : deviationsTitleEn,
      sourcesLabel: 'Belegbare Quellen:',
      rhetoricWord: rhetoricWordEn === 'Rhetoric' ? 'Rhetorik' : rhetoricWordEn,
      practiceWord: 'Praxis'
    },
    it: {
      badgePrefix: badgePrefixPt === 'Coerência Discurso × Prática' ? 'Coerenza Discorso × Pratica' : badgePrefixEn,
      fallbackBadge: fallbackBadgeEn === 'Discourse–Practice Audit' ? 'Audit Discorso × Pratica' : fallbackBadgeEn,
      deviationsTitle: deviationsTitleEn === 'Measured Discourse vs. Practice Gaps' ? 'Divari misurati Discorso vs. Pratica' : deviationsTitleEn,
      sourcesLabel: 'Fonti verificabili:',
      rhetoricWord: rhetoricWordEn === 'Rhetoric' ? 'Discorso' : rhetoricWordEn,
      practiceWord: 'Pratica'
    },
    ru: {
      badgePrefix: badgePrefixPt === 'Coerência Discurso × Prática' ? 'Согласованность риторики и практики' : badgePrefixEn,
      fallbackBadge: fallbackBadgeEn === 'Discourse–Practice Audit' ? 'Аудит риторики и практики' : fallbackBadgeEn,
      deviationsTitle: deviationsTitleEn === 'Measured Discourse vs. Practice Gaps' ? 'Измеренные расхождения: риторика и практика' : deviationsTitleEn,
      sourcesLabel: 'Проверяемые источники:',
      rhetoricWord: rhetoricWordEn === 'Rhetoric' ? 'Риторика' : rhetoricWordEn,
      practiceWord: 'Практика'
    },
    fr: {
      badgePrefix: badgePrefixPt === 'Coerência Discurso × Prática' ? 'Cohérence Discours × Pratique' : badgePrefixEn,
      fallbackBadge: fallbackBadgeEn === 'Discourse–Practice Audit' ? 'Audit Discours × Pratique' : fallbackBadgeEn,
      deviationsTitle: deviationsTitleEn === 'Measured Discourse vs. Practice Gaps' ? 'Écarts mesurés Discours vs Pratique' : deviationsTitleEn,
      sourcesLabel: 'Sources vérifiables :',
      rhetoricWord: rhetoricWordEn === 'Rhetoric' ? 'Discours' : rhetoricWordEn,
      practiceWord: 'Pratique'
    }
  });
  const badgeText = audit.audited ? `${ui.badgePrefix}: ${audit.coherenceScore}%` : ui.fallbackBadge;
  const deviationsTitle = ui.deviationsTitle;
  const sourcesLabel = ui.sourcesLabel;
  const rhetoricWord = ui.rhetoricWord;

  return (
    <div
      style={{
        marginTop: '14px',
        padding: '14px 16px',
        borderRadius: 'var(--r-md, 10px)',
        border: '1px solid var(--borda)',
        background: 'var(--papel, #F4F1E8)',
        fontSize: '13.5px',
        lineHeight: 1.5
      }}
    >
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '8px' }}>
        <span
          className={audit.audited && audit.coherenceScore < 75 ? 'e-tag e-tag-neutral' : 'e-tag e-tag-cat'}
          style={{ whiteSpace: 'normal', lineHeight: 1.35 }}
        >
          {badgeText}
        </span>
      </div>
      <p style={{ margin: '0 0 8px', color: 'var(--tinta)' }}>{audit.practiceSummary}</p>

      {audit.divergentAxes.length > 0 && (
        <div style={{ marginTop: '8px', marginBottom: '8px' }}>
          <strong style={{ fontSize: '12.5px', display: 'block', marginBottom: '4px' }}>{deviationsTitle}</strong>
          <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '12.5px', color: 'var(--texto-suave)' }}>
            {audit.divergentAxes.slice(0, 4).map((d) => (
              <li key={d.axisId}>
                <strong>{d.axisLabel}:</strong>{' '}
                {rhetoricWord} {formatAxisPole(d.rhetoricLeftPercent, d.leftPole, d.rightPole, LANG)} →{' '}
                {ui.practiceWord} {formatAxisPole(d.practiceLeftPercent, d.leftPole, d.rightPole, LANG)} (Δ {d.delta} pts)
              </li>
            ))}
          </ul>
        </div>
      )}

      {audit.evidence.length > 0 && (
        <div style={{ marginTop: '8px', fontSize: '12px', color: 'var(--texto-suave)' }}>
          <strong style={{ marginRight: '6px' }}>{sourcesLabel}</strong>
          {audit.evidence.map((src, idx) => (
            <span key={src.url + idx}>
              {idx > 0 ? ' · ' : ''}
              <a
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: 'inherit', textDecoration: 'underline' }}
              >
                {src.title}
              </a>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

/** Card do partido mais compatível (aba atual ou histórica). */
export function PartyHero({ match }: { match: PartyMatch }) {
  return (
    <div>
      <MatchHero
        visual={<Logo match={match} className="e-logobig" />}
        compatibility={match.compatibility}
        compatLow95={match.compatLow95}
        compatHigh95={match.compatHigh95}
        technicalTie={match.technicalTie}
        rhetoricCompatibility={match.rhetoricCompatibility}
        name={match.name}
        tags={tags(match)}
        description={match.description}
        kickerPrefix={
          match.countryFlagPath ? (
            <SafeImg
              className="e-flagmini"
              src={resolveCountryFlagSrc(match.countryFlagPath)}
              alt={t.flagAlt(match.historical ? t.flagHistoricLabel : t.flagLabel, match.countryName)}
              fallback=""
            />
          ) : null
        }
      />
      <PartyPracticeAuditBox audit={match.practiceAudit} />
    </div>
  );
}

export function partyDimItems(dimensions: PartyDimensionMatch[], onInfo?: (match: PartyMatch, dimension: ProfileDimension) => void): DimItem[] {
  return dimensions.map(({ dimension, match }) => ({
    key: dimension,
    visual: (
      <div className="e-dim-visual">
        <Logo match={match} className="e-logoimg" />
        {match.countryFlagPath && (
          <SafeImg
            className="e-flagmini"
            src={resolveCountryFlagSrc(match.countryFlagPath)}
            alt={t.flagAlt(match.historical ? t.flagHistoricLabel : t.flagLabel, match.countryName)}
            fallback=""
          />
        )}
      </div>
    ),
    label: t.dimensionLabels[dimension],
    name: match.name,
    caption: tags(match).join(' · '),
    compatibility: match.compatibility,
    infoLabel: t.personalityInfoAria(match.name),
    onInfo: onInfo && (() => onInfo(match, dimension))
  }));
}

export function partyFarItems(distant: PartyMatch[]): FarItem[] {
  return distant.map((match) => ({ key: match.partyId, name: match.name, caption: tags(match).join(' · ') }));
}

export function PartiesSection({
  current,
  historical,
  top = [],
  dimensions = [],
  distant,
  axes,
  results,
  title,
  id,
  header,
  footer
}: PartiesSectionProps) {
  const currentMatch = current ?? top.find((m) => !m.historical) ?? top[0] ?? null;
  const historicalMatch = historical ?? top.find((m) => m.historical) ?? null;
  const [tab, setTab] = useState<'current' | 'historical'>('current');
  const [info, setInfo] = useState<PartyMatch | null>(null);

  const shown = tab === 'current' ? (currentMatch ?? historicalMatch) : (historicalMatch ?? currentMatch);
  if (!shown) {
    return null;
  }

  return (
    <section className="e-panel" id={id ?? 'partidos'} data-reveal>
      <h2>{title ?? t.partiesSectionTitle}</h2>
      {header}

      {currentMatch && historicalMatch && (
        <Tabs
          label={title ?? t.partiesSectionTitle}
          value={tab}
          onChange={setTab}
          options={[
            { value: 'current', label: t.partyCurrentTab },
            { value: 'historical', label: t.partyHistoricalTab }
          ]}
        />
      )}

      <PartyHero key={shown.partyId} match={shown} />

      <DimList items={partyDimItems(dimensions, setInfo)} />

      <FarList title={t.partiesDistantTitle} items={partyFarItems(distant)} />
      {footer}
      {info && <PartyInfoSheet match={info} onClose={() => setInfo(null)} />}
    </section>
  );
}

/** Ficha de um partido ou organização: o que é, em poucas linhas. */
export function PartyInfoSheet({ match, onClose }: { match: PartyMatch; onClose: () => void }) {
  return (
    <ProfileSheet
      titleId="e-party-sheet-title"
      visual={<Logo match={match} className="e-sheet-logo" />}
      label={match.category}
      name={match.name}
      caption={tags(match).join(' · ')}
      description={match.description}
      vector={match.vector}
      extra={<PartyPracticeAuditBox audit={match.practiceAudit} />}
      onClose={onClose}
    />
  );
}
