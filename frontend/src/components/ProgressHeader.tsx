import { LANG, t } from '../i18n';

interface ProgressHeaderProps {
  current: number;
  total: number;
  /** Perguntas por eixo, vindo do payload. */
  questionsPerAxis?: number;
  /** Numero de eixos: define quantos segmentos a barra tem. */
  axisCount?: number;
  /** Perguntas de arquetipo do fim do quiz: ganham um segmento proprio no fim da barra. */
  extraCount?: number;
  /** Posicao (1..extraCount) na etapa de arquetipo; ausente durante as perguntas comuns. */
  extraCurrent?: number;
}

export function ProgressHeader({ current, total, axisCount, extraCount = 0, extraCurrent }: ProgressHeaderProps) {
  const isPt = LANG === 'pt';
  const inExtra = extraCurrent !== undefined && extraCount > 0;
  const grandTotal = total + extraCount;

  // 13 segmentos (1 por eixo) no fluxo v2 para leitura imediata de cobertura.
  const segmentCount = Math.max(1, Math.min(total, axisCount && axisCount > 0 ? axisCount : 13));
  const answered = inExtra ? total + extraCurrent - 1 : Math.max(0, current - 1);
  const percent = grandTotal === 0 ? 0 : Math.round((answered / grandTotal) * 100);

  const phaseLabel = inExtra
    ? isPt
      ? 'FASE 03 · ESCOLHAS FINAIS'
      : 'PHASE 03 · CALIBRATION'
    : current <= 26
      ? isPt
        ? 'FASE 01 · BASE DOS TEMAS'
        : 'PHASE 01 · 1L+1R ANCHORS'
      : isPt
        ? 'FASE 02 · APROFUNDAMENTO'
        : 'PHASE 02 · BAYESIAN CAT';

  const activeNum = inExtra ? extraCurrent : current;
  const activeDen = inExtra ? extraCount : total;
  const padNum = String(activeNum).padStart(2, '0');
  const padDen = String(activeDen).padStart(2, '0');

  return (
    <header className="quiz-progress">
      <div className="quiz-progress-meta">
        <span className="quiz-progress-phase">
          <i className="quiz-progress-dot" aria-hidden="true" />
          <span>{phaseLabel}</span>
        </span>
        <span className="quiz-progress-counter">
          <b>{padNum}</b>
          <span className="quiz-progress-sep">/</span>
          <span>{padDen}</span>
          <span className="quiz-progress-pct">{percent}%</span>
        </span>
      </div>
      <div
        className="quiz-progress-segs"
        role="progressbar"
        aria-label={t.progressAria(percent)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
      >
        {Array.from({ length: segmentCount }, (_, index) => {
          const spanTotal = grandTotal > 0 ? grandTotal : segmentCount;
          const segSize = spanTotal / segmentCount;
          const start = index * segSize;
          const end = start + segSize;
          const isDone = answered >= end;
          const isNow = !isDone && answered > 0 && answered >= start && answered < end;
          const fill = isDone ? 100 : isNow ? ((answered - start) / segSize) * 100 : 0;
          return (
            <span key={index} className={isDone ? 'done' : isNow ? 'now' : undefined} aria-hidden="true">
              <i style={{ width: `${fill}%` }} />
            </span>
          );
        })}
      </div>
    </header>
  );
}
