import { useEffect, useState, type CSSProperties, type Ref } from 'react';
import { t } from '../../i18n';
import { pickLocale } from '../../i18n/pickLocale';
import '../../styles/observatory-results.css';
import { mixHex } from '../../utils/shareCard';
import { ShareImageIcon } from '../editorial/primitives';

/** Cores do palco: degradê claro do fundo (de, meio, até) e o fundo da tela do celular (cor do cartão). */
export interface ShareStageColors {
  from: string;
  mid: string;
  to: string;
  screen: string;
}

type Preview = { status: 'idle' | 'loading' | 'error' } | { status: 'ready'; src: string };

/** Gera a imagem do cartão só quando o palco está perto de aparecer na tela, e de novo se `deps` mudar. */
export function useSharePreview(generate: () => Promise<string>, deps: unknown[]) {
  // Ref por função: o palco pode aparecer depois (a comparação só o mostra quando os dados chegam).
  const [node, setNode] = useState<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);
  const [preview, setPreview] = useState<Preview>({ status: 'idle' });

  useEffect(() => {
    if (!node || visible) {
      return undefined;
    }
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '2800px 0px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [node, visible]);

  useEffect(() => {
    if (!visible) {
      return undefined;
    }
    let cancelled = false;
    setPreview({ status: 'loading' });
    generate()
      .then((src) => {
        if (!cancelled) {
          setPreview({ status: 'ready', src });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setPreview({ status: 'error' });
        }
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, ...deps]);

  return { ref: setNode, status: preview.status, src: preview.status === 'ready' ? preview.src : null };
}

/** Cores do palco a partir da cor base e do pastel de uma categoria (e, na comparação, da segunda pessoa). */
export function stageColors(first: { base: string; bg: string }, second?: { base: string; bg: string }): ShareStageColors {
  const from = mixHex(first.bg, '#FFFFFF', 0.55);
  if (!second) {
    return { from, mid: first.bg, to: mixHex(first.base, first.bg, 0.34), screen: first.base };
  }
  const gradient = [first.base, mixHex(first.base, second.base, 2 / 3), mixHex(first.base, second.base, 1 / 3), second.base].join(', ');
  return {
    from,
    mid: mixHex(first.bg, second.bg, 0.5),
    to: mixHex(second.base, second.bg, 0.34),
    screen: `linear-gradient(160deg, ${gradient})`
  };
}

interface SharePhoneStageProps {
  id: string;
  title: string;
  colors: ShareStageColors;
  src: string | null;
  isSharing: boolean;
  onShare: () => void;
  sectionRef?: Ref<HTMLElement>;
}

export function SharePhoneStage({ id, title, colors, src, isSharing, onShare, sectionRef }: SharePhoneStageProps) {
  const ui = pickLocale({
    pt: {
      eyebrow: 'ESTÚDIO DE EXPORTAÇÃO · ARTEFATO 9:16',
      lead: 'Cartão de síntese em PNG de alta resolução (1080×1920) calibrado para compartilhamento vertical, com link verificável e telemetria dos eixos.',
      format: 'FORMATO',
      aspect: 'PROPORÇÃO',
      status: 'ESTADO',
      ready: 'Pronto',
      rendering: 'Gerando...'
    },
    en: {
      eyebrow: 'POLUS EXPORT STUDIO · 9:16 ARTIFACT',
      lead: 'High-resolution 1080×1920 PNG summary card calibrated for vertical sharing, including scannable result link and axis telemetry.',
      format: 'FORMAT',
      aspect: 'ASPECT',
      status: 'STATUS',
      ready: 'Ready',
      rendering: 'Rendering...'
    },
    es: {
      eyebrow: 'ESTUDIO DE EXPORTACIÓN POLUS · ARTEFACTO 9:16',
      lead: 'Tarjeta resumen PNG de alta resolución (1080×1920) calibrada para compartir en vertical, con enlace verificable y telemetría de ejes.',
      format: 'FORMATO',
      aspect: 'PROPORCIÓN',
      status: 'ESTADO',
      ready: 'Listo',
      rendering: 'Generando...'
    },
    de: {
      eyebrow: 'POLUS EXPORT STUDIO · 9:16 ARTEFAKT',
      lead: 'Hochauflösende 1080×1920-PNG-Übersichtskarte für vertikales Teilen mit prüfbarem Link und Achsen-Telemetrie.',
      format: 'FORMAT',
      aspect: 'FORMATVERHÄLTNIS',
      status: 'STATUS',
      ready: 'Bereit',
      rendering: 'Wird erzeugt...'
    },
    it: {
      eyebrow: 'POLUS EXPORT STUDIO · ARTEFATTO 9:16',
      lead: 'Scheda di sintesi PNG ad alta risoluzione (1080×1920) calibrata per la condivisione verticale, con link verificabile e telemetria degli assi.',
      format: 'FORMATO',
      aspect: 'PROPORZIONE',
      status: 'STATO',
      ready: 'Pronto',
      rendering: 'Generazione...'
    },
    ru: {
      eyebrow: 'СТУДИЯ ЭКСПОРТА POLUS · ФОРМАТ 9:16',
      lead: 'Итоговая PNG-карточка высокого разрешения (1080×1920) для вертикального шеринга со ссылкой и телеметрией по осям.',
      format: 'ФОРМАТ',
      aspect: 'ПРОПОРЦИЯ',
      status: 'СТАТУС',
      ready: 'Готово',
      rendering: 'Создание...'
    },
    fr: {
      eyebrow: 'STUDIO D’EXPORT POLUS · ARTEFACT 9:16',
      lead: 'Carte de synthèse PNG haute résolution (1080×1920) calibrée pour le partage vertical, avec lien vérifiable et télémétrie des axes.',
      format: 'FORMAT',
      aspect: 'PROPORTION',
      status: 'STATUT',
      ready: 'Prêt',
      rendering: 'Génération...'
    }
  });

  return (
    <section
      className="e-panel e-share-preview e-share-stage"
      id={id}
      ref={sectionRef}
      style={{ '--stage-from': colors.from, '--stage-mid': colors.mid, '--stage-to': colors.to, '--stage-screen': colors.screen } as CSSProperties}
      data-reveal
    >
      <div className="e-export-studio">
        <div className="e-export-stage-bay">
          <i className="e-export-corner is-tl" aria-hidden="true" />
          <i className="e-export-corner is-tr" aria-hidden="true" />
          <i className="e-export-corner is-bl" aria-hidden="true" />
          <i className="e-export-corner is-br" aria-hidden="true" />
          <button
            className="e-export-card-btn"
            type="button"
            onClick={onShare}
            disabled={isSharing || !src}
            aria-label={t.saveOrShare}
          >
            {src ? (
              <img src={src} alt={t.sharePreviewAlt} width={1080} height={1920} draggable={false} />
            ) : (
              <span className="e-share-skeleton e-export-wireframe" role="status" aria-label={t.sharePreviewLoading}>
                <span className="e-ew-top">
                  <span className="e-ew-brand">POLUS · 13D</span>
                  <span className="e-ew-dot" />
                </span>
                <span className="e-ew-title" />
                <span className="e-ew-sub" />
                <span className="e-ew-radar">
                  <svg viewBox="0 0 120 120" aria-hidden="true">
                    <circle cx="60" cy="60" r="44" fill="none" stroke="rgba(226,232,240,0.16)" strokeWidth="1" />
                    <circle cx="60" cy="60" r="28" fill="none" stroke="rgba(226,232,240,0.12)" strokeWidth="1" strokeDasharray="2 3" />
                    <polygon points="60,22 92,42 86,82 54,96 28,74 34,38" fill="rgba(45,212,191,0.18)" stroke="#2DD4BF" strokeWidth="1.5" />
                  </svg>
                </span>
                <span className="e-ew-bars">
                  <i style={{ width: '78%' }} />
                  <i style={{ width: '62%' }} />
                  <i style={{ width: '84%' }} />
                  <i style={{ width: '54%' }} />
                </span>
                <span className="e-ew-foot">1080 × 1920 PNG</span>
              </span>
            )}
          </button>
        </div>

        <div className="e-export-meta">
          <p className="e-eyebrow">{ui.eyebrow}</p>
          <h2>{title}</h2>
          <p className="e-export-lead">{ui.lead}</p>
          <dl className="e-export-telemetry">
            <div>
              <dt>{ui.format}</dt>
              <dd>PNG · 1080×1920</dd>
            </div>
            <div>
              <dt>{ui.aspect}</dt>
              <dd>9 : 16</dd>
            </div>
            <div>
              <dt>{ui.status}</dt>
              <dd className={src ? 'is-ready' : undefined}>
                {src ? ui.ready : ui.rendering}
              </dd>
            </div>
          </dl>
          <div className="e-export-actions">
            <button className="e-btn e-btn-primary" type="button" onClick={onShare} disabled={isSharing || !src}>
              {isSharing ? t.generatingPng : t.saveOrShare} <ShareImageIcon />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
