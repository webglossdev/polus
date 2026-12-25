import { t } from '../../i18n';
import { pickLocale } from '../../i18n/pickLocale';
import type { BookRecommendation } from '../../types/quiz';
import { personalityInitials, resolvePersonalityImageSrc } from '../../utils/personalityImage';
import { SafeImg } from '../editorial/primitives';

const BOOKS_EYEBROW = {
  pt: 'BIBLIOGRAFIA CURADA · FONTES PRIMÁRIAS',
  en: 'CURATED READING · PRIMARY SOURCES',
  es: 'BIBLIOGRAFÍA SELECCIONADA · FUENTES PRIMARIAS',
  de: 'KURATIERTE LEKTÜRE · PRIMÄRQUELLEN',
  it: 'BIBLIOGRAFIA CURATA · FONTI PRIMARIE',
  ru: 'ИЗБРАННЫЕ КНИГИ · ПЕРВОИСТОЧНИКИ',
  fr: 'BIBLIOGRAPHIE SÉLECTIONNÉE · SOURCES PRIMAIRES'
} as const;

/**
 * Livros das personalidades mais compatíveis; link e tag de afiliado vêm prontos do backend.
 * O destaque usa --cat/--cat-bg, definidos pela ideologia principal no topo do resultado.
 */
export function BooksSection({ books }: { books?: BookRecommendation[] }) {
  if (!books || books.length === 0) {
    return null;
  }

  return (
    <section className="e-panel e-read" id="livros" aria-labelledby="livros-titulo" data-reveal>
      <header className="e-read-head">
        <div>
          <p className="e-eyebrow">{pickLocale(BOOKS_EYEBROW)}</p>
          <h2 id="livros-titulo">{t.booksTitle}</h2>
          <p className="e-read-lead">{t.booksLead}</p>
        </div>
      </header>
      <ul className="e-read-grid">
        {books.map((book, index) => (
          <li className={index === 0 ? 'e-read-card e-read-top' : 'e-read-card'} key={book.personalityId}>
            <div className="e-read-meta">
              <span className="e-read-rank">{String(index + 1).padStart(2, '0')}</span>
              <span className="e-read-pct">{t.booksWhy(Math.round(book.compatibility))}</span>
            </div>
            <div className="e-read-author">
              <SafeImg
                className=""
                src={resolvePersonalityImageSrc(book.imagePath)}
                alt={t.portraitAlt(book.personalityName)}
                fallback={personalityInitials(book.personalityName)}
              />
              <div>
                <span className="e-read-label">{index === 0 ? t.booksTopLabel : t.booksAuthorLabel}</span>
                <strong>{book.personalityName}</strong>
              </div>
            </div>
            <div className="e-read-book">
              <svg className="e-read-ico" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 19V5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2" />
                <path d="M4 19a2 2 0 0 1 2-2h13" />
              </svg>
              <div>
                <h3>{book.title}</h3>
                {book.year ? <span className="e-read-year">{formatYear(book.year)}</span> : null}
              </div>
            </div>
            <a className="e-read-btn" href={book.url} target="_blank" rel="sponsored noopener noreferrer">
              {t.booksCta} <ExternalStoreIcon />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ExternalStoreIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 17 17 7" />
      <path d="M8 7h9v9" />
    </svg>
  );
}

export { ExternalStoreIcon as AmazonIcon };

function formatYear(year: number): string {
  return year < 0 ? t.booksYearBc(-year) : String(year);
}
