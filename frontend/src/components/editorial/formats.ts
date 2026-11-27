import { t } from '../../i18n';
import type { QuizVariant } from '../../types/quiz';

export interface QuizFormat {
  variant: QuizVariant;
  label: string;
  count: string;
  countWord: string;
  description: string;
  consequence: string;
  duration: string;
  action: string;
  depth: number;
  featured: boolean;
}

function build(variant: QuizVariant, depth: number, featured = false): QuizFormat {
  const source = t.formats[variant === 'short' ? 'short' : variant === 'extended' ? 'extended' : 'extreme'];
  const [count, ...word] = source.questionCount.split(' ');
  const consequencePt =
    variant === 'short'
      ? 'Margem média ±8,5 pp (~82% de precisão de pódio) · Ideal para triagem rápida.'
      : variant === 'extended'
        ? 'Margem ±7,0 pp com IC 95% calibrado (~91% de precisão) · Melhor equilíbrio tempo × rigor.'
        : 'Zero corte adaptativo · Resolução máxima (±3,8 pp) para auditoria completa dos 13 eixos.';
  const consequenceEn =
    variant === 'short'
      ? 'Mean margin ±8.5 pp (~82% top-match accuracy) · Ideal for quick screening.'
      : variant === 'extended'
        ? 'Margin ±7.0 pp with calibrated 95% CI (~91% accuracy) · Best time-to-rigor balance.'
        : 'Zero adaptive truncation · Maximum resolution (±3.8 pp) for full 13-axis audit.';
  const isEn = t.htmlLang.startsWith('en');
  return {
    variant,
    label: source.label,
    count,
    countWord: word.join(' '),
    description: source.description,
    consequence: isEn ? consequenceEn : consequencePt,
    duration: source.duration,
    action: source.action,
    depth,
    featured
  };
}

export const QUIZ_FORMATS: QuizFormat[] = [build('short', 1), build('extended', 2, true), build('extreme', 3)];
