import { LANG, t } from '../../i18n';
import type { QuizVariant } from '../../types/quiz';
import { USER_COUNTRIES, type UserCountryId } from '../../utils/userCountry';
import { QUIZ_FORMATS, type QuizFormat } from './formats';
import { ArrowIcon, ClockIcon } from './primitives';
import { VenomButton } from './VenomButton';
import { BREADCRUMB_HOME } from './SiteNav';

interface VariantScreenProps {
  error: string | null;
  userCountry: UserCountryId;
  countryAutoDetected: boolean;
  onUserCountryChange: (id: UserCountryId) => void;
  onBackHome: () => void;
  onStart: (variant: QuizVariant) => void;
}

const CALIBRATION_META: Record<
  QuizVariant,
  {
    tierPt: string;
    tierEn: string;
    ciPt: string;
    ciEn: string;
    bandPct: number;
  }
> = {
  short: {
    tierPt: 'NÍVEL I · TRIAGEM',
    tierEn: 'LEVEL I · TRIAGE',
    ciPt: '±8,5 pp',
    ciEn: '±8.5 pp',
    bandPct: 78
  },
  extended: {
    tierPt: 'NÍVEL II · PADRÃO CIENTÍFICO',
    tierEn: 'LEVEL II · SCIENTIFIC STANDARD',
    ciPt: '±7,0 pp',
    ciEn: '±7.0 pp',
    bandPct: 54
  },
  extreme: {
    tierPt: 'NÍVEL III · AUDITORIA INTEGRAL',
    tierEn: 'LEVEL III · FULL AUDIT',
    ciPt: '±3,8 pp',
    ciEn: '±3.8 pp',
    bandPct: 26
  }
};

export function CalibrationFormatColumn({
  format,
  onStart,
  headingAs = 'h2'
}: {
  format: QuizFormat;
  onStart: (variant: QuizVariant) => void;
  headingAs?: 'h2' | 'h3';
}) {
  const isPt = LANG === 'pt';
  const isEn = t.htmlLang.startsWith('en');
  const meta = CALIBRATION_META[format.variant];
  const dilemmaUnit = isEn ? 'trade-offs' : 'dilemas';
  const HeadingTag = headingAs;

  return (
    <li className={format.featured ? 'e-cal-col is-featured' : 'e-cal-col'}>
      <div className="e-cal-col-top">
        <div className="e-cal-tier-row">
          <span className="e-cal-tier-tag">{isPt ? meta.tierPt : meta.tierEn}</span>
          {format.featured && <span className="e-rec">{t.recommended}</span>}
        </div>
        <HeadingTag className="e-cal-title">{format.label}</HeadingTag>
        <p className="e-cal-count">
          <strong>{format.count}</strong>
          <span>
            {format.countWord} {dilemmaUnit}
          </span>
        </p>
        <p className="e-cal-desc">{format.description}</p>
        <p className="e-cal-consequence">{format.consequence}</p>
      </div>

      <div className="e-cal-col-foot">
        <div className="e-cal-ci" aria-label={`${isPt ? 'Precisão IC 95%' : '95% CI Precision'}: ${isPt ? meta.ciPt : meta.ciEn}`}>
          <div className="e-cal-ci-head">
            <span>{isPt ? 'PRECISÃO IC 95%' : '95% CI PRECISION'}</span>
            <b>{isPt ? meta.ciPt : meta.ciEn}</b>
          </div>
          <div className="e-cal-ci-track" aria-hidden="true">
            <span className="e-cal-ci-band" style={{ width: `${meta.bandPct}%` }} />
            <span className="e-cal-ci-center" />
          </div>
        </div>

        <p className="e-cal-meta">
          <span>
            <ClockIcon />
            {format.duration}
          </span>
          <span aria-label={t.depthAria(format.depth)}>
            <span className="e-depth" aria-hidden="true">
              {[1, 2, 3].map((level) => (
                <i key={level} className={level <= format.depth ? 'e-on' : undefined} />
              ))}
            </span>
            {t.depthLabel}
          </span>
        </p>

        <VenomButton
          className={format.featured ? 'e-btn e-btn-light e-cal-cta' : 'e-btn e-btn-cal-secondary e-cal-cta'}
          prominence={format.featured ? 'primary' : 'secondary'}
          gooColor="#020203"
          reach={90}
          advanced={{ sense: 135, release: 145 }}
          fullWidth
          onClick={() => onStart(format.variant)}
        >
          {format.action} <ArrowIcon />
        </VenomButton>
      </div>
    </li>
  );
}

export function VariantScreen({
  error,
  userCountry,
  countryAutoDetected,
  onUserCountryChange,
  onBackHome,
  onStart
}: VariantScreenProps) {
  return (
    <section className="ed e-fmt" aria-labelledby="variant-title">
      <div className="e-wrap">
        <div className="e-crumb-row">
          <nav className="e-crumb" aria-label="Breadcrumb">
            <button type="button" onClick={onBackHome}>{BREADCRUMB_HOME[LANG]}</button>
            <span aria-hidden="true">/</span>
            <span>{LANG === 'pt' ? 'Painel de calibração' : 'Calibration panel'}</span>
          </nav>
        </div>
        <h1 id="variant-title">
          {t.variantTitlePre}
          {t.variantTitleEm}
        </h1>
        <p className="e-lead">{t.variantLead}</p>

        <div className="e-cal-country-bar">
          <div className="e-cal-country-info">
            <div className="e-cal-country-head">
              <span className="e-country-kicker">
                {countryAutoDetected ? t.userCountry.kickerAuto : t.userCountry.kickerManual}
              </span>
              <label className="e-country-label" htmlFor="prequiz-country-select">
                {t.userCountry.label}
              </label>
            </div>
            <p className="e-cal-country-note">{t.userCountry.note}</p>
          </div>
          <select
            id="prequiz-country-select"
            className="e-country-select"
            aria-label={t.userCountry.selectAria}
            value={userCountry}
            onChange={(event) => onUserCountryChange(event.target.value as UserCountryId)}
          >
            {USER_COUNTRIES.map((country) => (
              <option key={country.id} value={country.id}>
                {LANG === 'pt' ? country.labelPt : country.labelEn}
              </option>
            ))}
          </select>
        </div>

        <ul className="e-cal-matrix">
          {QUIZ_FORMATS.map((format) => (
            <CalibrationFormatColumn key={format.variant} format={format} onStart={onStart} />
          ))}
        </ul>

        <ul className="e-fmt-note">
          {t.formatNotes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
        {error && <p className="inline-error" role="alert">{error}</p>}
      </div>
    </section>
  );
}
