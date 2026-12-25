import { LANG, t } from '../../i18n';
import { pickLocale } from '../../i18n/pickLocale';
import type { QuizVariant } from '../../types/quiz';
import { USER_COUNTRIES, getUserCountryLabel, type UserCountryId } from '../../utils/userCountry';
import { QUIZ_FORMATS } from './formats';
import { CalibrationFormatColumn } from './CalibrationFormatColumn';
import { ArrowIcon } from './primitives';
import { BREADCRUMB_HOME } from './SiteNav';

interface VariantScreenProps {
  error: string | null;
  userCountry: UserCountryId;
  countryAutoDetected: boolean;
  onUserCountryChange: (id: UserCountryId) => void;
  onBackHome: () => void;
  onStart: (variant: QuizVariant) => void;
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
            <span>
              {pickLocale({
                pt: 'Painel de calibração',
                en: 'Calibration panel',
                es: 'Panel de calibración',
                de: 'Kalibrierungs-Panel',
                it: 'Pannello di calibrazione',
                ru: 'Панель калибровки',
                fr: 'Panneau de calibration'
              })}
            </span>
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
                {getUserCountryLabel(country.id, LANG)}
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
