import { useEffect, useRef, useState } from 'react';
import { t, type Lang } from '../../i18n';
import { pickLocale } from '../../i18n/pickLocale';
import { LockIcon } from './LockIcon';

export type ResultsTab = 'overview' | 'psychometrics' | 'dossier';

interface NavSectionDef {
  id: string;
  tab?: ResultsTab;
  labels: Record<Lang, string>;
}

const SECTIONS: NavSectionDef[] = [
  {
    id: 'resumo-perfil',
    labels: { pt: 'Resumo', en: 'Summary', es: 'Resumen', de: 'Überblick', it: 'Sintesi', ru: 'Сводка', fr: 'Synthèse' }
  },
  {
    id: 'paises',
    tab: 'overview',
    labels: { pt: 'Afinidades', en: 'Matches', es: 'Afinidades', de: 'Treffer', it: 'Affinità', ru: 'Совпадения', fr: 'Affinités' }
  },
  {
    id: 'perfil-psicometrico',
    tab: 'psychometrics',
    labels: { pt: 'Psicometria', en: 'Psychometrics', es: 'Psicometría', de: 'Psychometrie', it: 'Psicometria', ru: 'Психометрия', fr: 'Psychométrie' }
  }
];

const REPORT_SECTION: NavSectionDef = {
  id: 'premium-eixos',
  tab: 'dossier',
  labels: { pt: 'Dossiê', en: 'Dossier', es: 'Dosier', de: 'Dossier', it: 'Dossier', ru: 'Досье', fr: 'Dossier' }
};

const ANSWERS_SECTION: NavSectionDef = {
  id: 'suas-respostas',
  tab: 'dossier',
  labels: { pt: 'Respostas', en: 'Answers', es: 'Respuestas', de: 'Antworten', it: 'Risposte', ru: 'Ответы', fr: 'Réponses' }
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
  activeTab?: ResultsTab;
  onSelectTab?: (tab: ResultsTab, targetId?: string) => void;
}

export function ResultsNav({
  hasBooks: _hasBooks = true,
  hasCompass: _hasCompass = true,
  hasParties: _hasParties = true,
  hasValues: _hasValues = true,
  premium = false,
  premiumTarget = null,
  activeTab,
  onSelectTab
}: ResultsNavProps) {
  const reportEntry: NavSectionDef[] = premium
    ? [REPORT_SECTION]
    : premiumTarget !== null
      ? [{ id: premiumTarget, tab: 'dossier', labels: REPORT_SECTION.labels }]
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
        if (!element || element.closest('[hidden]')) continue;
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
  }, [idsKey, activeTab]);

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

  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>, id: string, tab?: ResultsTab) => {
    if (!onSelectTab || !tab) return;
    event.preventDefault();
    setActive(id);
    onSelectTab(tab, id);
  };

  return (
    <nav ref={navRef} className="e-res-subnav" aria-label={t.navOnThisPage}>
      <div ref={trackRef} className="e-wrap e-res-subnav-inner">
        {sections.map(({ id, tab, labels }, index) => {
          const isLocked = !premium && id === premiumTarget;
          const isActive = active === id;
          return (
            <a
              key={id}
              href={`#${id}`}
              onClick={(event) => handleClick(event, id, tab)}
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
              <span>{pickLocale(labels)}</span>
              {isLocked && <LockIcon className="e-toc-lock" />}
            </a>
          );
        })}
      </div>
    </nav>
  );
}
