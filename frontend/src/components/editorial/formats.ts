import { t } from '../../i18n';
import { pickLocale } from '../../i18n/pickLocale';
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

const CONSEQUENCE_BY_LOCALE = {
  short: {
    pt: 'Margem média ±8,5 pp (~82% de precisão de pódio) · Ideal para triagem rápida.',
    en: 'Mean margin ±8.5 pp (~82% top-match accuracy) · Ideal for quick screening.',
    es: 'Margen medio ±8,5 pp (~82 % de precisión de podio) · Ideal para lectura rápida.',
    de: 'Mittlere Marge ±8,5 pp (~82 % Spitzen-Genauigkeit) · Ideal für schnelle Einordnung.',
    it: 'Margine medio ±8,5 pp (~82 % di precisione sul podio) · Ideale per test rapido.',
    ru: 'Средняя погрешность ±8,5 п.п. (~82 % точность лидера) · Для быстрой оценки.',
    fr: 'Marge moyenne ±8,5 pp (~82 % de précision) · Idéal pour un repérage rapide.'
  },
  extended: {
    pt: 'Margem ±7,0 pp com IC 95% calibrado (~91% de precisão) · Melhor equilíbrio tempo × rigor.',
    en: 'Margin ±7.0 pp with calibrated 95% CI (~91% accuracy) · Best time-to-rigor balance.',
    es: 'Margen ±7,0 pp con IC 95 % calibrado (~91 % de precisión) · Mejor balance tiempo × rigor.',
    de: 'Marge ±7,0 pp mit kalibriertem 95-%-KI (~91 % Genauigkeit) · Beste Balance.',
    it: 'Margine ±7,0 pp con IC 95 % calibrato (~91 % precisione) · Miglior equilibrio tempo × rigore.',
    ru: 'Погрешность ±7,0 п.п. с ДИ 95 % (~91 % точность) · Лучший баланс времени и точности.',
    fr: 'Marge ±7,0 pp avec IC 95 % calibré (~91 % précision) · Meilleur équilibre temps × rigueur.'
  },
  extreme: {
    pt: 'Zero corte adaptativo · Resolução máxima (±3,8 pp) para auditoria completa dos 13 eixos.',
    en: 'Zero adaptive truncation · Maximum resolution (±3.8 pp) for full 13-axis audit.',
    es: 'Sin recorte adaptativo · Máxima resolución (±3,8 pp) para auditoría integral de 13 ejes.',
    de: 'Ohne adaptive Kürzung · Maximale Auflösung (±3,8 pp) für das volle 13-Achsen-Audit.',
    it: 'Nessun taglio adattivo · Massima risoluzione (±3,8 pp) per audit completo su 13 assi.',
    ru: 'Без адаптивного сокращения · Максимальное разрешение (±3,8 п.п.) по всем 13 осям.',
    fr: 'Aucune troncature adaptative · Résolution maximale (±3,8 pp) sur les 13 axes.'
  }
} as const;

function build(variant: QuizVariant, depth: number, featured = false): QuizFormat {
  const source = t.formats[variant === 'short' ? 'short' : variant === 'extended' ? 'extended' : 'extreme'];
  const [count, ...word] = source.questionCount.split(' ');
  const key = variant === 'short' ? 'short' : variant === 'extended' ? 'extended' : 'extreme';
  return {
    variant,
    label: source.label,
    count,
    countWord: word.join(' '),
    description: source.description,
    consequence: pickLocale(CONSEQUENCE_BY_LOCALE[key]),
    duration: source.duration,
    action: source.action,
    depth,
    featured
  };
}

export const QUIZ_FORMATS: QuizFormat[] = [build('short', 1), build('extended', 2, true), build('extreme', 3)];
