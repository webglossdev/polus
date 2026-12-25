import { lazy, Suspense, useEffect, useMemo, useRef, useState, type CSSProperties, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { LANG, t } from '../../i18n';
import type { Axis, AxisResult, PersonalityMatch, PremiumReport, QuizPayload, QuizResult } from '../../types/quiz';
import { catStyle } from '../../utils/ideologyColors';
import { PdfReport } from '../report/PdfReport';
import '../../styles/report.css';
import '../../styles/observatory-results.css';
import { BooksSection } from '../results/BooksSection';
import { AreasSection } from '../results/AreasSection';
import { AxesSection } from '../results/AxesSection';
import { SymbolicComparisonSection } from './SymbolicComparisonSection';
import { PopulationStatsSection } from './PopulationStatsSection';
import { CompareSection } from '../results/CompareSection';
import { ComparePersonSection } from '../results/ComparePersonSection';
import { CountriesSection } from '../results/CountriesSection';
import { IdeologiesSection } from '../results/IdeologiesSection';
import { PartiesSection } from '../results/PartiesSection';
import { PersonalitiesSection } from '../results/PersonalitiesSection';
import { PoliticalCompassSection } from '../results/PoliticalCompassSection';
import { PhraseSection } from '../results/PhraseSection';
import { ResultsNav } from '../results/ResultsNav';
import { applyGovernmentSwaps, loadGovernmentPicks, loadGovernmentSwaps, saveGovernmentPicks, saveGovernmentSwaps, type GovernmentPicks, type GovernmentSwaps } from '../../utils/governmentSwaps';
import { SharePreviewSection } from '../results/SharePreviewSection';
import { SignatureSection } from '../results/SignatureSection';
import { PoliticalValuesSection } from '../results/PoliticalValuesSection';
import { computeCompass } from '../../utils/politicalCompass';
import { PARTIES_ENABLED } from '../../utils/partyLogos';
import type { SavedAnswers } from '../../utils/quizProgress';
import type { Religion } from '../../utils/religion';
import { MatchInsightProvider } from '../results/MatchInsight';
import { SelfPerceptionComparisonSection } from '../results/SelfPerceptionComparisonSection';
import { SectionShareButton, type ShareKind } from '../results/SectionShareButton';
import { CsvIcon, DownloadIcon, SafeImg, ShareImageIcon } from './primitives';
import { Radar13D } from './Radar13D';
import { BREADCRUMB_HOME } from './SiteNav';
import { resolveCountryFlagSrc } from '../../utils/countryFlags';
import { resolvePersonalityImageSrc, personalityInitials } from '../../utils/personalityImage';
import { resolvePartyLogoSrc } from '../../utils/partyLogos';
import { track } from '../../utils/analytics';
import { pdfButtonAction } from '../../utils/pdfAccess';
import { downloadRankingXlsx } from '../../utils/rankingXlsx';
import {
  downloadCompleteDossierHtml,
  downloadCompleteDossierJson
} from '../../utils/completeDossier';
import { AnswersReviewSection } from '../results/AnswersReviewSection';
import { PsychometricsSection } from '../results/PsychometricsSection';
import { InfoSheet } from '../results/InfoSheet';
import { recomputeResultWithScope } from '../../services/localEngine';
import {
  detectDefaultNationalCountry,
  getNationalCountryLabel,
  isNationalCountryId,
  loadSavedNationalCountry,
  NATIONAL_COUNTRIES,
  saveNationalCountry,
  type NationalCountryId,
  type ResultScope
} from '../../utils/localScope';
import type { SelfPrediction } from '../../utils/selfPrediction';

const PremiumReportSection = lazy(() => import('../results/premium/PremiumReportSection'));

interface ResultsScreenProps {
  result: QuizResult;
  quiz: QuizPayload | null;
  axes: Axis[];
  axisResults: Map<string, AxisResult>;
  isSharing: boolean;
  error: string | null;
  onShare: () => void;
  religion?: Religion | null;
  /** Abre a edição das respostas; só vem quando este navegador guardou as respostas deste resultado. */
  onEditAnswers?: () => void;
  /** Respostas deste resultado, quando este navegador as tem. */
  premiumAnswers?: SavedAnswers | null;
  selfPrediction?: SelfPrediction | null;
  onUpdateSelfPrediction?: (next: SelfPrediction | null) => void;
}

export function ResultsScreen({ result, quiz, axes, axisResults, isSharing, error, onShare, religion, onEditAnswers, premiumAnswers, selfPrediction = null, onUpdateSelfPrediction }: ResultsScreenProps) {
  const SALES_OPEN = false;
  const hasPremium = true;
  const premiumToken: string | null = null;
  const [scope, setScope] = useState<ResultScope>('global');
  const [nationalCountry, setNationalCountry] = useState<NationalCountryId>(() => loadSavedNationalCountry() ?? detectDefaultNationalCountry(LANG));
  const [scopeInfoOpen, setScopeInfoOpen] = useState(false);
  const activeLocalCountry = scope === 'national' ? nationalCountry : null;
  const scopedResult = useMemo(
    () => recomputeResultWithScope(result, LANG, religion ?? null, activeLocalCountry),
    [result, religion, activeLocalCountry]
  );
  const top = scopedResult.topMatch;
  const showParties = PARTIES_ENABLED && (scopedResult.topPartyMatches?.length ?? 0) > 0;
  const politicalValues = scopedResult.politicalValues ?? [];
  const compass = computeCompass(axisResults);
  const [printingPdf, setPrintingPdf] = useState(false);
  // Cartão de compartilhamento de uma seção (países, personalidades, partidos ou valores e bússola). O módulo do cartão (e o
  // html-to-image) só carrega no clique.
  const [sharingKind, setSharingKind] = useState<ShareKind | null>(null);
  const [shareError, setShareError] = useState<{ kind: ShareKind; message: string } | null>(null);
  const shareSection = async (kind: ShareKind) => {
    if (sharingKind) return;
    setSharingKind(kind);
    setShareError(null);
    track('share_section', { section: kind, scope });
    try {
      const sharedReligion = religion ?? null;
      if (kind === 'countries') await (await import('../../utils/countriesShareCard')).exportCountriesShare(scopedResult, sharedReligion);
      else if (kind === 'personalities') await (await import('../../utils/personalitiesShareCard')).exportPersonalitiesShare(scopedResult, sharedReligion);
      else if (kind === 'parties') await (await import('../../utils/partiesShareCard')).exportPartiesShare(scopedResult, sharedReligion);
      else if (kind === 'compass') await (await import('../../utils/compassShareCard')).exportCompassShare(scopedResult, axes, sharedReligion);
      else if (shownReport) {
        // As seções do relatório pago usam o relatório que já está carregado na página, com as trocas do governo ideal que o usuário fez.
        if (kind === 'government') await (await import('../../utils/governmentShareCard')).exportGovernmentShare(scopedResult, shownReport, sharedReligion);
        else if (kind === 'timeline') await (await import('../../utils/timelineShareCard')).exportTimelineShare(scopedResult, shownReport, sharedReligion);
        else await (await import('../../utils/livingShareCard')).exportLivingShare(scopedResult, shownReport, sharedReligion);
      }
    } catch {
      setShareError({ kind, message: t.errImage });
    } finally {
      setSharingKind(null);
    }
  };
  const shareButton = (kind: ShareKind) => (
    <SectionShareButton
      kind={kind}
      sharing={sharingKind === kind}
      error={shareError?.kind === kind ? shareError.message : null}
      onShare={() => void shareSection(kind)}
    />
  );
  // Identidade do resultado para o relatório pago: os 12 valores, na ordem dos eixos.
  const premiumVector = useMemo(() => result.axes.map((axis) => axis.leftPercent), [result]);
  // Resultado visto: uma vez por resultado (quem fez o teste agora ou abriu um link). Junto com quiz_start e quiz_complete mostra
  // onde o funil perde gente antes do convite.
  const vectorKey = premiumVector.join(',');
  const swapStorageKey = activeLocalCountry ? `${vectorKey}|${activeLocalCountry}` : vectorKey;
  useEffect(() => {
    track('result_view', { entry: quiz ? 'quiz' : 'link', category: top.category });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vectorKey]);
  // O relatório pago, quando carregado: de lá vêm a aba "Área de atuação" e o ranking da planilha.
  const [premiumReport, setPremiumReport] = useState<PremiumReport | null>(null);
  // Quem o usuário pôs no lugar da sugestão em cada cargo do governo ideal: vale para a página, o PDF e o cartão, e fica guardado.
  const [governmentSwaps, setGovernmentSwaps] = useState<GovernmentSwaps>(() => loadGovernmentSwaps(swapStorageKey));
  const [governmentPicks, setGovernmentPicks] = useState<GovernmentPicks>(() => loadGovernmentPicks(swapStorageKey));
  useEffect(() => {
    setGovernmentSwaps(loadGovernmentSwaps(swapStorageKey));
    setGovernmentPicks(loadGovernmentPicks(swapStorageKey));
  }, [swapStorageKey]);
  const swapGovernmentSeat = useCallback(
    (seatKey: string, personalityId: string | null, found?: PersonalityMatch, others?: GovernmentSwaps) => {
      if (personalityId && found) {
        setGovernmentPicks((current) => {
          const next = { ...current, [personalityId]: found };
          saveGovernmentPicks(swapStorageKey, next);
          return next;
        });
      }
      setGovernmentSwaps((current) => {
        const next = { ...current, ...others };
        if (personalityId) next[seatKey] = personalityId;
        else delete next[seatKey];
        saveGovernmentSwaps(swapStorageKey, next);
        return next;
      });
      track(personalityId ? 'government_swap' : 'government_swap_reset', { seat: seatKey });
    },
    [swapStorageKey]
  );
  const shownReport = useMemo(
    () => (premiumReport ? applyGovernmentSwaps(premiumReport, governmentSwaps, governmentPicks) : null),
    [premiumReport, governmentSwaps, governmentPicks]
  );

  const handlePdf = () => {
    track('pdf_export_click', { locked: false });
    setPrintingPdf(true);
  };

  // O relatório é montado fora da tela; quando imagens e fontes carregam, o diálogo de
  // impressão do navegador gera o PDF. O título da aba vira o nome sugerido do arquivo.
  useEffect(() => {
    if (!printingPdf) {
      return;
    }
    let cancelled = false;
    const previousTitle = document.title;
    const finish = () => {
      document.title = previousTitle;
      setPrintingPdf(false);
    };
    (async () => {
      const images = Array.from(document.querySelectorAll<HTMLImageElement>('.rp-root img'));
      // O relatório fica fora da tela, e imagens "lazy" fora da tela nunca carregam: sem isto a espera abaixo não termina.
      images.forEach((img) => {
        img.loading = 'eager';
      });
      // Teto de 12 s: uma imagem que não chega não pode travar a geração do PDF.
      await Promise.race([
        Promise.allSettled(images.map((img) => (img.complete ? Promise.resolve() : img.decode()))),
        new Promise((resolve) => setTimeout(resolve, 12000))
      ]);
      await document.fonts?.ready;
      if (cancelled) {
        return;
      }
      document.title = `${t.report.fileName}-${new Date().toISOString().slice(0, 10)}`;
      window.addEventListener('afterprint', finish, { once: true });
      window.print();
    })();
    return () => {
      cancelled = true;
      window.removeEventListener('afterprint', finish);
    };
  }, [printingPdf]);

  // Compartilhar, baixar o PDF e exportar a planilha: logo depois do cartão do resultado e, com acesso, de novo no fim.
  const actions = (
    <div className="e-actions">
      <button className="e-btn e-btn-primary" type="button" onClick={onShare} disabled={isSharing}>
        {isSharing ? t.generatingPng : t.saveOrShare} <ShareImageIcon />
      </button>
      <button className="e-btn e-btn-ghost e-btn-wrap" type="button" onClick={handlePdf} disabled={printingPdf || !shownReport}>
        {printingPdf ? t.generatingPdf : t.downloadPdfFull} <DownloadIcon />
      </button>
      <button
        className="e-btn e-btn-ghost e-btn-wrap"
        type="button"
        onClick={() =>
          void downloadCompleteDossierHtml({
            result: scopedResult,
            axes,
            axisResults,
            premium: shownReport,
            savedAnswers: premiumAnswers ?? null,
            selfPrediction,
            religion: religion ?? null,
            lang: LANG
          })
        }
      >
        {t.answersReview.downloadDossierHtml} <DownloadIcon />
      </button>
      <button
        className="e-btn e-btn-ghost"
        type="button"
        onClick={() =>
          void downloadCompleteDossierJson({
            result: scopedResult,
            axes,
            axisResults,
            premium: shownReport,
            savedAnswers: premiumAnswers ?? null,
            selfPrediction,
            religion: religion ?? null,
            lang: LANG
          })
        }
      >
        {t.answersReview.downloadDossierJson}
      </button>
      {shownReport && (
        <button
          className="e-btn e-btn-ghost"
          type="button"
          onClick={() => {
            void downloadRankingXlsx(shownReport.ranking, LANG, top.category).catch(() => {
              setShareError({ kind: 'countries', message: t.errImage });
            });
          }}
        >
          {t.exportCsv} <CsvIcon />
        </button>
      )}
    </div>
  );

  const homeHref = LANG === 'pt' ? '/' : `/${LANG}`;
  const isPt = LANG === 'pt';
  const anchorItems = [
    {
      key: 'country',
      kicker: isPt ? 'País #1' : 'Country #1',
      name: scopedResult.topCountryMatch.name,
      pct: Math.round(scopedResult.topCountryMatch.compatibility),
      href: '#paises',
      visual: (
        <SafeImg
          className="e-anchor-flag"
          src={resolveCountryFlagSrc(scopedResult.topCountryMatch.flagPath)}
          alt={scopedResult.topCountryMatch.name}
          fallback={scopedResult.topCountryMatch.name.slice(0, 2).toUpperCase()}
        />
      )
    },
    {
      key: 'leader',
      kicker: isPt ? 'Líder #1' : 'Leader #1',
      name: scopedResult.topPersonalityMatch.name,
      pct: Math.round(scopedResult.topPersonalityMatch.compatibility),
      href: '#personalidades',
      visual: (
        <SafeImg
          className="e-anchor-avatar"
          src={resolvePersonalityImageSrc(scopedResult.topPersonalityMatch.imagePath)}
          alt={scopedResult.topPersonalityMatch.name}
          fallback={personalityInitials(scopedResult.topPersonalityMatch.name)}
        />
      )
    },
    ...(showParties && scopedResult.topPartyMatch
      ? [
          {
            key: 'party',
            kicker: isPt ? 'Partido #1' : 'Party #1',
            name: scopedResult.topPartyMatch.name,
            pct: Math.round(scopedResult.topPartyMatch.compatibility),
            href: '#partidos',
            visual: (
              <SafeImg
                className="e-anchor-logo"
                src={resolvePartyLogoSrc(scopedResult.topPartyMatch.logoPath)}
                alt={scopedResult.topPartyMatch.name}
                fallback={scopedResult.topPartyMatch.name.slice(0, 2).toUpperCase()}
              />
            )
          }
        ]
      : [
          {
            key: 'historical',
            kicker: isPt ? 'Regime #1' : 'Regime #1',
            name: scopedResult.topHistoricalCountryMatch.name,
            pct: Math.round(scopedResult.topHistoricalCountryMatch.compatibility),
            href: '#paises',
            visual: (
              <SafeImg
                className="e-anchor-flag"
                src={resolveCountryFlagSrc(scopedResult.topHistoricalCountryMatch.flagPath)}
                alt={scopedResult.topHistoricalCountryMatch.name}
                fallback={scopedResult.topHistoricalCountryMatch.name.slice(0, 2).toUpperCase()}
              />
            )
          }
        ])
  ];

  const screen = (
    <main className="ed e-res" id="resultados" style={catStyle(top.category) as CSSProperties}>
      <ResultsNav
        premium={hasPremium}
        premiumTarget={null}
        hasBooks={(scopedResult.bookRecommendations?.length ?? 0) > 0}
        hasCompass={compass !== null}
        hasParties={showParties}
        hasValues={politicalValues.length > 0}
      />
      <div className="e-wrap e-res-grid">
        <div className="e-res-main">
          <header className="e-res-head">
            <div className="e-res-top-row">
              <div className="e-crumb-row">
                <nav className="e-crumb" aria-label="Breadcrumb">
                  <a href={homeHref}>{BREADCRUMB_HOME[LANG]}</a>
                  <span aria-hidden="true">/</span>
                  <span>{t.resultsEyebrow}</span>
                </nav>
              </div>
              <div className="e-scope-bar">
                <div className="e-scope-switch" role="group" aria-label={t.localScope.label}>
                  <button
                    type="button"
                    className={scope === 'global' ? 'e-scope-btn is-active' : 'e-scope-btn'}
                    aria-pressed={scope === 'global'}
                    onClick={() => {
                      setScope('global');
                      track('result_scope_change', { scope: 'global' });
                    }}
                  >
                    {t.localScope.global}
                  </button>
                  <button
                    type="button"
                    className={scope === 'national' ? 'e-scope-btn is-active' : 'e-scope-btn'}
                    aria-pressed={scope === 'national'}
                    onClick={() => {
                      setScope('national');
                      track('result_scope_change', { scope: 'national', country: nationalCountry });
                    }}
                  >
                    {t.localScope.national}
                  </button>
                </div>
                {scope === 'national' && (
                  <select
                    className="e-scope-select"
                    aria-label={t.localScope.countryAria}
                    value={nationalCountry}
                    onChange={(event) => {
                      const next = event.target.value;
                      if (isNationalCountryId(next)) {
                        setNationalCountry(next);
                        saveNationalCountry(next);
                        track('result_scope_country', { country: next });
                      }
                    }}
                  >
                    {NATIONAL_COUNTRIES.map((country) => (
                      <option key={country.id} value={country.id}>
                        {LANG === 'pt' ? country.labelPt : country.labelEn}
                      </option>
                    ))}
                  </select>
                )}
                <button
                  type="button"
                  className="e-scope-info"
                  aria-label={t.localScope.infoAria}
                  aria-haspopup="dialog"
                  onClick={() => setScopeInfoOpen(true)}
                >
                  i
                </button>
              </div>
            </div>
            <h1>
              {t.resultsH1Pre}
              <span>{t.resultsH1Em}</span>
            </h1>
            {scope === 'national' && (
              <p className="e-scope-banner" role="status">
                {t.localScope.activeBanner(getNationalCountryLabel(nationalCountry, LANG))}
              </p>
            )}
          </header>

          <article className="e-panel e-top" id="resumo-perfil">
            <div className="e-top-observatory">
              <div className="e-top-left">
                <div className="e-top-kicker-row">
                  <span className="e-spec-badge"><i aria-hidden="true" />{top.category}</span>
                  <span className="e-top-scope-pill">
                    {scope === 'national'
                      ? isPt
                        ? `Escopo Local · ${getNationalCountryLabel(nationalCountry, LANG)}`
                        : `Local Scope · ${getNationalCountryLabel(nationalCountry, LANG)}`
                      : isPt
                        ? 'Escopo Global · 13D'
                        : 'Global Scope · 13D'}
                  </span>
                </div>
                <h2 className={top.name.length >= 18 ? 'e-long-name' : undefined}>{top.name}</h2>
                <div className="e-top-metric">
                  <span className="e-top-metric-lbl">
                    {isPt ? 'COMPATIBILIDADE 13D' : '13D COMPATIBILITY'}
                  </span>
                  <div className="e-top-metric-row">
                    <strong>
                      {Math.round(top.compatibility)}
                      <small>%</small>
                    </strong>
                    {typeof top.compatLow95 === 'number' && typeof top.compatHigh95 === 'number' && top.compatHigh95 > top.compatLow95 && (
                      <span className="e-top-ci">
                        {isPt ? 'IC 95%' : '95% CI'} {Math.round(top.compatLow95)}–{Math.round(top.compatHigh95)}%
                        {top.technicalTie ? ` · ${isPt ? 'Empate técnico' : 'Technical tie'}` : ''}
                      </span>
                    )}
                  </div>
                </div>
                <PhraseSection match={top} />
              </div>
              <div className="e-top-right">
                <div className="e-top-radar-head">
                  <span>{isPt ? 'ASSINATURA CARTOGRÁFICA 13D' : '13D CARTOGRAPHIC SIGNATURE'}</span>
                  <span>{isPt ? 'HALO IC 95%' : '95% CI HALO'}</span>
                </div>
                <div className="e-top-radar-wrap">
                  <Radar13D axisResults={axisResults} axes={axes} isPt={isPt} labelMode="code" />
                </div>
                <ul className="e-anchor-readout" aria-label={isPt ? 'Âncoras de compatibilidade' : 'Compatibility anchors'}>
                  {anchorItems.map((item) => (
                    <li key={item.key}>
                      <a href={item.href} className="e-anchor-row">
                        <span className="e-anchor-kicker">{item.kicker}</span>
                        <span className="e-anchor-entity">
                          {item.visual}
                          <b>{item.name}</b>
                        </span>
                        <span className="e-anchor-bar" aria-hidden="true">
                          <i style={{ width: `${Math.max(4, Math.min(100, item.pct))}%` }} />
                        </span>
                        <span className="e-anchor-pct">{item.pct}%</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </article>

          <div
            className="e-export-bar is-top"
            role="region"
            aria-label={isPt ? 'Exportar e compartilhar resultado' : 'Export and share result'}
          >
            <div className="e-export-bar-head">
              <span className="e-export-bar-kicker">
                {isPt ? 'EXPORTAR & COMPARTILHAR' : 'EXPORT & SHARE'}
              </span>
              <span className="e-export-bar-meta">
                PNG · PDF · HTML · JSON{shownReport ? ' · XLSX' : ''}
              </span>
            </div>
            {actions}
            {error && <p className="inline-error" role="alert">{error}</p>}
          </div>

          <AxesSection axes={axes} results={axisResults} religion={religion} onEditAnswers={onEditAnswers} />

          <PsychometricsSection
            pragmatism={result.pragmatismProfile}
            moralFoundations={result.moralFoundations}
            dualProcess={result.dualProcess}
            v2Meta={result.v2Meta}
          />

          <SelfPerceptionComparisonSection
            result={result}
            axes={axes}
            prediction={selfPrediction}
            onUpdatePrediction={onUpdateSelfPrediction}
          />

          <SymbolicComparisonSection comparison={result.symbolicComparison} />

          <SignatureSection unusual={result.mostUnusualAxis} common={result.mostCommonAxis} tension={result.axisTension} axes={axes} results={axisResults} />

          <PopulationStatsSection comparison={result.populationComparison} />

          <CountriesSection
            current={scopedResult.topCountryMatch}
            historical={scopedResult.topHistoricalCountryMatch}
            dimensions={scopedResult.countryDimensionMatches}
            distant={scopedResult.bottomCountryMatches}
            axes={axes}
            results={axisResults}
            footer={shareButton('countries')}
          />

          <PersonalitiesSection
            footer={shareButton('personalities')}
            top={scopedResult.topPersonalityMatch}
            dimensions={scopedResult.dimensionMatches}
            distant={scopedResult.bottomPersonalityMatches}
            axes={axes}
            results={axisResults}
          />

          <AreasSection
            generalMatches={scopedResult.personalityMatches}
            areaMatches={shownReport?.personalitiesByArea ?? []}
            axes={axes}
            results={axisResults}
            areaLocked={false}
          />

          <BooksSection books={scopedResult.bookRecommendations} />

          {/* Cartão do resultado (Polus Export Studio): logo depois dos livros. */}
          <SharePreviewSection result={scopedResult} quiz={quiz} axes={axes} religion={religion} isSharing={isSharing} onShare={onShare} />
          {error && <p className="inline-error" role="alert">{error}</p>}

          {showParties && (
            <PartiesSection
              footer={shareButton('parties')}
              current={scopedResult.topPartyMatch}
              historical={scopedResult.topHistoricalPartyMatch}
              top={scopedResult.topPartyMatches ?? []}
              dimensions={scopedResult.partyDimensionMatches ?? []}
              distant={scopedResult.bottomPartyMatches ?? []}
              axes={axes}
              results={axisResults}
            />
          )}

          <PoliticalValuesSection values={politicalValues} category={top.category} religion={religion} footer={shareButton('compass')} />

          <IdeologiesSection others={scopedResult.matches.slice(1, 4)} distant={scopedResult.bottomIdeologyMatch} />

          {compass && (
            <PoliticalCompassSection
              position={compass}
              category={top.category}
              moralAxis={axes.find((axis) => axis.id === 'moral')}
              footer={shareButton('compass')}
            />
          )}

          <Suspense fallback={null}>
            <PremiumReportSection
              vector={premiumVector}
              answers={premiumAnswers ?? null}
              token={premiumToken}
              religion={religion ?? null}
              localCountryId={activeLocalCountry}
              axes={axes}
              results={axisResults}
              devOpen={false}
              onReport={(report) => {
                setPremiumReport(report);
                if (report) track('premium_report_view');
              }}
              onDenied={() => {}}
              shareButton={shareButton}
              governmentSwaps={governmentSwaps}
              governmentPicks={governmentPicks}
              onGovernmentSwap={swapGovernmentSeat}
            />
          </Suspense>

          <AnswersReviewSection
            savedAnswers={premiumAnswers ?? null}
            axes={axes}
            axisResults={axisResults}
            religion={religion}
            onEditAnswers={onEditAnswers}
          />

          <div
            className="e-export-bar is-bottom"
            role="region"
            aria-label={isPt ? 'Exportar e compartilhar resultado' : 'Export and share result'}
          >
            <div className="e-export-bar-head">
              <span className="e-export-bar-kicker">
                {isPt ? 'ARQUIVO DO DOSSIÊ · EXPORTAÇÃO' : 'DOSSIER ARCHIVE · EXPORT'}
              </span>
              <span className="e-export-bar-meta">
                PNG · PDF · HTML · JSON{shownReport ? ' · XLSX' : ''}
              </span>
            </div>
            {actions}
          </div>

          <ComparePersonSection axes={axes} results={axisResults} religion={religion} />

          <CompareSection
            axes={axes}
            results={axisResults}
            religion={religion}
            userCategory={top.category}
            closest={scopedResult.topPersonalityMatch}
            farthest={scopedResult.bottomPersonalityMatches?.[0] ?? null}
          />
        </div>
      </div>
      {scopeInfoOpen && (
        <InfoSheet titleId="e-scope-info-title" className="e-scope-sheet" onClose={() => setScopeInfoOpen(false)}>
          <p className="e-eyebrow">{t.localScope.popupEyebrow}</p>
          <h3 id="e-scope-info-title">{t.localScope.popupTitle}</h3>
          <p className="e-scope-sheet-lead">{t.localScope.popupLead}</p>
          <ul className="e-scope-sheet-list">
            {t.localScope.popupBullets.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <div className="e-scope-sheet-foot">
            <button type="button" className="e-btn e-btn-primary" onClick={() => setScopeInfoOpen(false)}>
              {t.localScope.popupClose}
            </button>
          </div>
        </InfoSheet>
      )}
      {printingPdf && pdfButtonAction(SALES_OPEN, hasPremium) === 'print' &&
        createPortal(
          <div className="rp-root" aria-hidden="true">
            <PdfReport
              result={scopedResult}
              axes={axes}
              axisResults={axisResults}
              answeredCount={quiz ? quiz.questions.length : null}
              religion={religion}
              premium={shownReport}
              savedAnswers={premiumAnswers ?? null}
              selfPrediction={selfPrediction}
            />
          </div>,
          document.body
        )}
    </main>
  );

  return (
    <MatchInsightProvider axes={axes} results={axisResults}>
      {screen}
    </MatchInsightProvider>
  );
}
