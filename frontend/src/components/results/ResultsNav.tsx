import { useEffect, useRef, useState } from 'react';
import { LANG, t } from '../../i18n';
import { LockIcon } from './LockIcon';

interface NavSectionDef {
  id: string;
  labelPt: string;
  labelEn: string;
}

const SECTIONS: NavSectionDef[] = [
  { id: 'resumo-perfil', labelPt: 'Resumo', labelEn: 'Summary' },
  { id: 'eixos-resultado', labelPt: 'Matriz 13D', labelEn: '13D Matrix' },
  { id: 'perfil-psicometrico', labelPt: 'Psicometria', labelEn: 'Psychometrics' },
  { id: 'autopercepcao', labelPt: 'Autopercepção', labelEn: 'Self-Perception' },
  { id: 'paises', labelPt: 'Catálogos', labelEn: 'Catalogs' }
];

const REPORT_SECTION: NavSectionDef = {
  id: 'premium-eixos',
  labelPt: 'Relatório',
  labelEn: 'Report'
};

const ANSWERS_SECTION: NavSectionDef = {
  id: 'suas-respostas',
  labelPt: 'Respostas',
  labelEn: 'Answers'
};

interface ResultsNavProps {
  hasBooks?: boolean;
  hasCompass?: boolean;
  hasParties?: boolean;
  hasValues?: boolean;
  /** Com acesso ao relatório completo: exibe o capítulo de análise aprofundada no sumário. */
  premium?: boolean;
  /** Sem acesso: id do convite ao relatório. null o esconde. */
  premiumTarget?: string | null;
}

export function ResultsNav({
  hasBooks: _hasBooks = true,
  hasCompass: _hasCompass = true,
  hasParties: _hasParties = true,
  hasValues: _hasValues = true,
  premium = false,
  premiumTarget = null
}: ResultsNavProps) {
  const isPt = LANG === 'pt';
  const reportEntry: NavSectionDef[] = premium
    ? [REPORT_SECTION]
    : premiumTarget !== null
      ? [{ id: premiumTarget, labelPt: REPORT_SECTION.labelPt, labelEn: REPORT_SECTION.labelEn }]
      : [];
  const sections: NavSectionDef[] = [...SECTIONS, ...reportEntry, ANSWERS_SECTION];

  const [active, setActive] = useState(SECTIONS[0].id);
  const navRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const idsKey = sections.map(({ id }) => id).join(',');

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.35;
      const list = idsKey.split(',');
      let current = list[0];
      let lastPresent = list[0];
      for (const id of list) {
        const element = document.getElementById(id);
        if (!element) continue;
        lastPresent = id;
        if (element.getBoundingClientRect().top <= line) current = id;
      }
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4) {
        current = lastPresent;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    const late = window.setTimeout(update, 1500);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      window.clearTimeout(late);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [idsKey]);

  // Mantém a pílula ativa visível no trilho horizontal em telas estreitas sem rolar a página verticalmente.
  useEffect(() => {
    const track = trackRef.current;
    const link = track?.querySelector<HTMLElement>('a.e-on');
    if (!track || !link) return;
    const targetLeft = link.offsetLeft - track.clientWidth / 2 + link.clientWidth / 2;
    if (track.scrollWidth > track.clientWidth) {
      track.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
    }
  }, [active]);

  return (
    <nav ref={navRef} className="e-res-subnav" aria-label={t.navOnThisPage}>
      <div ref={trackRef} className="e-wrap e-res-subnav-inner">
        {sections.map(({ id, labelPt, labelEn }, index) => {
          const isLocked = !premium && id === premiumTarget;
          const isActive = active === id;
          return (
            <a
              key={id}
              href={`#${id}`}
              className={[
                'e-res-subnav-pill',
                isActive ? 'e-on' : '',
                isLocked ? 'e-toc-locked' : ''
              ]
                .filter(Boolean)
                .join(' ')}
              aria-current={isActive ? 'location' : undefined}
            >
              <span className="e-res-subnav-num">{String(index + 1).padStart(2, '0')}</span>
              <span>{isPt ? labelPt : labelEn}</span>
              {isLocked && <LockIcon className="e-toc-lock" />}
            </a>
          );
        })}
      </div>
    </nav>
  );
}
