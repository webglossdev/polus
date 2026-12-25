import { t } from '../../i18n';
import { pickLocale } from '../../i18n/pickLocale';
import type { QuizVariant } from '../../types/quiz';
import type { QuizFormat } from './formats';
import { ArrowIcon, ClockIcon } from './primitives';
import { VenomButton } from './VenomButton';

const CALIBRATION_META: Record<
  QuizVariant,
  {
    tier: Record<'pt' | 'en' | 'es' | 'de' | 'it' | 'ru' | 'fr', string>;
    ciPtComma: string;
    ciDot: string;
    bandPct: number;
  }
> = {
  short: {
    tier: {
      pt: 'NÍVEL I · TRIAGEM',
      en: 'LEVEL I · TRIAGE',
      es: 'NIVEL I · CRIBADO',
      de: 'STUFE I · SCREENING',
      it: 'LIVELLO I · SCREENING',
      ru: 'УРОВЕНЬ I · СКРИНИНГ',
      fr: 'NIVEAU I · REPÉRAGE'
    },
    ciPtComma: '±8,5 pp',
    ciDot: '±8.5 pp',
    bandPct: 78
  },
  extended: {
    tier: {
      pt: 'NÍVEL II · PADRÃO CIENTÍFICO',
      en: 'LEVEL II · SCIENTIFIC STANDARD',
      es: 'NIVEL II · ESTÁNDAR CIENTÍFICO',
      de: 'STUFE II · WISSENSCHAFTLICH',
      it: 'LIVELLO II · STANDARD SCIENTIFICO',
      ru: 'УРОВЕНЬ II · НАУЧНЫЙ СТАНДАРТ',
      fr: 'NIVEAU II · STANDARD SCIENTIFIQUE'
    },
    ciPtComma: '±7,0 pp',
    ciDot: '±7.0 pp',
    bandPct: 54
  },
  extreme: {
    tier: {
      pt: 'NÍVEL III · AUDITORIA INTEGRAL',
      en: 'LEVEL III · FULL AUDIT',
      es: 'NIVEL III · AUDITORÍA INTEGRAL',
      de: 'STUFE III · VOLLPRÜFUNG',
      it: 'LIVELLO III · AUDIT INTEGRALE',
      ru: 'УРОВЕНЬ III · ПОЛНЫЙ АУДИТ',
      fr: 'NIVEAU III · AUDIT INTÉGRAL'
    },
    ciPtComma: '±3,8 pp',
    ciDot: '±3.8 pp',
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
  const meta = CALIBRATION_META[format.variant];
  const ui = pickLocale({
    pt: { dilemmaUnit: 'dilemas', ciAria: 'Precisão IC 95%', ciHead: 'PRECISÃO IC 95%', useDot: false },
    en: { dilemmaUnit: 'trade-offs', ciAria: '95% CI Precision', ciHead: '95% CI PRECISION', useDot: true },
    es: { dilemmaUnit: 'dilemas', ciAria: 'Precisión IC 95%', ciHead: 'PRECISIÓN IC 95%', useDot: false },
    de: { dilemmaUnit: 'Dilemmata', ciAria: '95%-KI-Präzision', ciHead: '95%-KI-PRÄZISION', useDot: false },
    it: { dilemmaUnit: 'dilemmi', ciAria: 'Precisione IC 95%', ciHead: 'PRECISIONE IC 95%', useDot: false },
    ru: { dilemmaUnit: 'дилемм', ciAria: 'Точность 95% ДИ', ciHead: 'ТОЧНОСТЬ 95% ДИ', useDot: false },
    fr: { dilemmaUnit: 'dilemmes', ciAria: 'Précision IC 95 %', ciHead: 'PRÉCISION IC 95 %', useDot: false }
  });
  const ciVal = ui.useDot ? meta.ciDot : meta.ciPtComma;
  const tierLabel = pickLocale(meta.tier);
  const HeadingTag = headingAs;

  return (
    <li className={format.featured ? 'e-cal-col is-featured' : 'e-cal-col'}>
      <div className="e-cal-col-top">
        <div className="e-cal-tier-row">
          <span className="e-cal-tier-tag">{tierLabel}</span>
          {format.featured && <span className="e-rec">{t.recommended}</span>}
        </div>
        <HeadingTag className="e-cal-title">{format.label}</HeadingTag>
        <p className="e-cal-count">
          <strong>{format.count}</strong>
          <span>
            {format.countWord} {ui.dilemmaUnit}
          </span>
        </p>
        <p className="e-cal-desc">{format.description}</p>
        <p className="e-cal-consequence">{format.consequence}</p>
      </div>

      <div className="e-cal-col-foot">
        <div className="e-cal-ci" aria-label={`${ui.ciAria}: ${ciVal}`}>
          <div className="e-cal-ci-head">
            <span>{ui.ciHead}</span>
            <b>{ciVal}</b>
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
