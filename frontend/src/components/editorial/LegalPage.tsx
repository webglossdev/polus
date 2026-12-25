import { useEffect, useState } from 'react';
import { LICENSE_URL, MAINTAINER, MAINTAINER_URL, NEW_ISSUE_URL, REPO_URL } from '../../data/repo';
import { LANG, langPrefix } from '../../i18n';
import {
  acceptConsent,
  CONSENT_CHANGED_EVENT,
  CONSENT_VERSION,
  getConsentRecord,
  revokeConsent
} from '../../utils/consent';
import { sendTelemetryEvent } from '../../utils/telemetry';
import { BREADCRUMB_HOME } from './SiteNav';

interface LegalPageProps {
  kind: 'privacy' | 'terms';
  onBackHome: () => void;
  onSwitchKind: (next: 'privacy' | 'terms') => void;
}

export function LegalPage({ kind, onBackHome, onSwitchKind }: LegalPageProps) {
  const [accepted, setAccepted] = useState<boolean>(() => getConsentRecord() !== null);
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [activeSec, setActiveSec] = useState<string>('sec-1');
  const isPt = LANG === 'pt';
  const base = langPrefix(LANG);

  useEffect(() => {
    const sync = () => setAccepted(getConsentRecord() !== null);
    window.addEventListener(CONSENT_CHANGED_EVENT, sync);
    return () => window.removeEventListener(CONSENT_CHANGED_EVENT, sync);
  }, []);

  useEffect(() => {
    const secs = Array.from(document.querySelectorAll<HTMLElement>('.e-legal-sec[id]'));
    if (secs.length === 0 || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((e) => e.isIntersecting);
        if (hit?.target?.id) setActiveSec(hit.target.id);
      },
      { rootMargin: '-20% 0px -65% 0px' }
    );
    secs.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [kind]);

  const handleToggleConsent = () => {
    if (accepted) {
      revokeConsent();
      setAccepted(false);
      setStatusNote(
        isPt
          ? 'Consentimento revogado e dados locais removidos deste navegador.'
          : 'Consent revoked and local storage data cleared from this browser.'
      );
    } else {
      acceptConsent();
      setAccepted(true);
      sendTelemetryEvent('consent_accepted');
      setStatusNote(
        isPt
          ? 'Consentimento registrado. Telemetria anônima habilitada.'
          : 'Consent recorded. Anonymous telemetry enabled.'
      );
    }
  };

  const dataHref = isPt ? '/dados' : `${base}/data`;
  const dataLabel = isPt ? 'Observatório de Dados' : 'Data Observatory';
  const lgpdIssueUrl = `${NEW_ISSUE_URL}?title=LGPD%20%2F%20Privacidade`;

  if (kind === 'terms') {
    const termsToc = [
      { id: 'sec-1', label: isPt ? 'Escopo gratuito' : 'Free access' },
      { id: 'sec-2', label: 'GNU AGPLv3' },
      { id: 'sec-3', label: isPt ? 'Escopo não eleitoral' : 'Non-electoral scope' },
      { id: 'sec-4', label: 'hosts.txt' },
      { id: 'sec-5', label: isPt ? 'Marca Polus & Seção 7' : 'Polus Brand & §7' }
    ];
    return (
      <main className="ed e-legal" id="conteudo-principal">
        <div className="e-wrap e-legal-wrap">
        <div className="e-legal-head">
          <div className="e-crumb-row">
            <nav className="e-crumb" aria-label="Breadcrumb">
              <button type="button" onClick={onBackHome}>{BREADCRUMB_HOME[LANG]}</button>
              <span aria-hidden="true">/</span>
              <span>{isPt ? 'Termos de uso' : 'Terms of use'}</span>
            </nav>
            <span className="e-crumb-tag">GNU AGPLv3 · OPEN SOURCE</span>
          </div>
          <h1>{isPt ? 'Termos de Uso & Licença' : 'Terms of Use & License'}</h1>
            <p className="e-lead">
              {isPt
                ? 'Projeto gratuito, independente e distribuído sob a licença pública GNU AGPLv3.'
                : 'Independent, free open-source project distributed under the GNU AGPLv3 public license.'}
            </p>
            <p className="e-legal-updated">
              {isPt ? 'Última atualização: Novembro de 2026' : 'Last updated: November 2026'}
            </p>
          </div>

          <div className="e-legal-layout">
            <div className="e-legal-body">
              <section className="e-legal-sec" id="sec-1">
                <h2>{isPt ? '01 · Sobre o projeto Polus e acesso gratuito' : '01 · About Polus & free access'}</h2>
                <p>
                  {isPt
                    ? 'O Polus é uma plataforma educacional e científica aberta de mapeamento multidimensional em 13 eixos políticos ortogonais. Todos os testes (39, 52 e 260 questões), relatórios analíticos, exportações (PDF/HTML/JSON) e catálogos comparativos são 100% gratuitos, sem paywalls, assinaturas, cobranças ou anúncios.'
                    : 'Polus is an open educational and scientific instrument for political mapping across the 13 political axes. Every quiz format (39, 52, and 260 items), analytical report, export (PDF/HTML/JSON), and comparative catalog is 100% free with zero paywalls, zero subscriptions, and zero ads.'}
                </p>
              </section>

              <section className="e-legal-sec" id="sec-2">
                <h2>{isPt ? '02 · Código aberto, autoria e GNU AGPLv3' : '02 · Open source license & attribution'}</h2>
                <p>
                  {isPt
                    ? `Este projeto é mantido por @${MAINTAINER} e constitui uma modificação original construída sobre os projetos públicos Peacoke/twelve-axes e atsince/12axes. Todo o código-fonte e derivados são licenciados sob a GNU Affero General Public License v3.0 (GNU AGPLv3).`
                    : `Maintained by @${MAINTAINER} as an open-source modification built upon Peacoke/twelve-axes and atsince/12axes. All source code and network derivatives are licensed under GNU AGPLv3.`}
                </p>
                <p>
                  <a href={MAINTAINER_URL} target="_blank" rel="noopener noreferrer">
                    GitHub (@{MAINTAINER})
                  </a>{' '}
                  ·{' '}
                  <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
                    {isPt ? 'Repositório do projeto' : 'Project repository'}
                  </a>{' '}
                  ·{' '}
                  <a href={LICENSE_URL} target="_blank" rel="noopener noreferrer">
                    GNU AGPLv3
                  </a>
                </p>
              </section>

              <section className="e-legal-sec" id="sec-3">
                <h2>
                  {isPt
                    ? '03 · Caráter científico-educacional e declaração não eleitoral (Lei nº 9.504/1997)'
                    : '03 · Scientific-educational & non-electoral disclaimer (Law No. 9.504/1997)'}
                </h2>
                <p>
                  {isPt
                    ? 'Os vetores e compatibilidades refletem modelagem psicométrica comparativa baseada em fontes acadêmicas e documentais. Os resultados são aproximações educativas e não constituem aconselhamento eleitoral, jurídico ou partidário.'
                    : 'Vectors and compatibility scores reflect comparative psychometric modeling from documented sources. Outputs are educational approximations and do not constitute electoral, legal, or partisan advice.'}
                </p>
                <p>
                  {isPt
                    ? 'O Polus é um instrumento científico-educacional e não constitui pesquisa eleitoral registrada no TSE nos termos do art. 33 da Lei nº 9.504/1997 e das Resoluções do TSE; não utiliza amostra probabilística nem estratificação censitária de eleitores, baseando-se exclusivamente em participação voluntária e autoselecionada.'
                    : 'Polus is a scientific-educational instrument and does not constitute an electoral poll registered with the Brazilian Superior Electoral Court (TSE) under Art. 33 of Law No. 9.504/1997 and TSE Resolutions; it uses neither probability sampling nor census voter stratification, relying exclusively on voluntary, self-selected participation.'}
                </p>
                <p>
                  {isPt ? (
                    <>
                      As métricas agregadas exibidas no <a href={dataHref}>{dataLabel}</a> (<code>/dados</code>) medem convergência ideológica entre respondentes voluntários — jamais intenções de voto ou previsões eleitorais. Declaramos inexistência de qualquer filiação partidária, endosso a candidaturas ou propaganda eleitoral paga (Lei nº 9.504/1997, art. 57-C).
                    </>
                  ) : (
                    <>
                      Aggregated metrics published on the <a href={dataHref}>{dataLabel}</a> (<code>/en/data</code>) measure ideological convergence among voluntary respondents — never voting intentions or election forecasts. Polus explicitly disclaims any political party affiliation, candidate endorsement, or paid electoral advertising (Brazilian Law No. 9.504/1997, Art. 57-C).
                    </>
                  )}
                </p>
              </section>

              <section className="e-legal-sec" id="sec-4">
                <h2>{isPt ? '04 · Domínio oficial e restrição de hospedagem (hosts.txt)' : '04 · Official domain & allowed hostnames (hosts.txt)'}</h2>
                <p>
                  {isPt
                    ? 'O domínio oficial canônico é https://polus.webglossdev.tech (sendo 12axes.webglossdev.tech o alias oficial de redirecionamento permanente). A instância define os endereços autorizados no arquivo hosts.txt para proteger a integridade de origem e evitar espelhamentos não autorizados.'
                    : 'The canonical official domain is https://polus.webglossdev.tech (with 12axes.webglossdev.tech as the official permanent redirect alias). Authorized deployment hostnames are controlled explicitly via hosts.txt to protect origin integrity.'}
                </p>
              </section>

              <section className="e-legal-sec" id="sec-5">
                <h2>
                  {isPt
                    ? '05 · Marca "Polus", Direitos Autorais e Termos Adicionais (GNU AGPLv3 Seção 7)'
                    : '05 · "Polus" Brand, Copyright & GNU AGPLv3 Section 7 Additional Terms'}
                </h2>
                <p>
                  {isPt
                    ? 'Nos termos da Lei de Direitos Autorais brasileira (Lei nº 9.610/1998) e da Lei de Software (Lei nº 9.609/1998), o instrumento psicométrico inédito de 260 questões universais nos 13 eixos políticos, dilemas de troca, explicações/analogias pedagógicas, auditorias empíricas e a identidade visual Studio Obsidian são obras originais protegidas por direitos autorais de @webglossdev.'
                    : 'Under Brazilian Copyright Law (Law No. 9.610/1998) and Software Law (Law No. 9.609/1998), the original 260-question universal psychometric corpus across the 13 political axes, conjoint trade-offs, pedagogical explanations and analogies, empirical audits, and the Studio Obsidian visual layout are original works authored by @webglossdev.'}
                </p>
                <p>
                  {isPt
                    ? 'Conforme a Seção 7(b), 7(c), 7(d) e 7(e) da GNU AGPLv3 e a Lei de Propriedade Industrial (Lei nº 9.279/1996, art. 195, III e IV — proteção contra concorrência desleal e imitação de trade dress), a licença de código aberto NÃO autoriza terceiros a utilizar o nome "Polus", o logotipo, o domínio canônico polus.webglossdev.tech, o alias oficial permanente 12axes.webglossdev.tech ou a identidade visual idêntica para se passar pelo projeto oficial ou induzir usuários a erro com versões alteradas, enviesadas ou pagas.'
                    : 'Under GNU AGPLv3 Sections 7(b)–7(e) and unfair-competition / trade-dress law (Brazilian Law No. 9.279/1996, Art. 195), the open-source copyright license does NOT grant permission to use the "Polus" name, logo, canonical domain polus.webglossdev.tech, official permanent redirect alias 12axes.webglossdev.tech, or visual trade dress to endorse, impersonate, or mislead users with altered, biased, or paywalled forks.'}
                </p>
              </section>

              <div className="e-legal-switch">
                <a
                  href={`${base}/privacy`}
                  onClick={(event) => {
                    event.preventDefault();
                    onSwitchKind('privacy');
                  }}
                >
                  {isPt ? 'Ver Política de Privacidade (LGPD) →' : 'Read Privacy Policy (LGPD) →'}
                </a>
              </div>
            </div>

            <nav className="e-legal-toc" aria-label={isPt ? 'Nesta página' : 'On this page'}>
              <p>{isPt ? 'Nesta página' : 'On this page'}</p>
              {termsToc.map((item, idx) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className={activeSec === item.id ? 'e-on' : undefined}
                  onClick={() => setActiveSec(item.id)}
                >
                  <span>{String(idx + 1).padStart(2, '0')}</span>
                  {item.label}
                </a>
              ))}
            </nav>
          </div>
        </div>
      </main>
    );
  }

  const privacyToc = [
    { id: 'sec-1', label: isPt ? 'Dado Sensível' : 'Sensitive Data' },
    { id: 'sec-2', label: isPt ? 'Telemetria' : 'Telemetry' },
    { id: 'sec-3', label: isPt ? 'Observatório & TSE' : 'Observatory & TSE' },
    { id: 'sec-4', label: isPt ? 'Cookies & Retenção' : 'Cookies & Retention' },
    { id: 'sec-5', label: isPt ? 'Direitos & DPO' : 'Rights & DPO' }
  ];

  return (
    <main className="ed e-legal" id="conteudo-principal">
      <div className="e-wrap e-legal-wrap">
        <div className="e-legal-head">
          <div className="e-crumb-row">
            <nav className="e-crumb" aria-label="Breadcrumb">
              <button type="button" onClick={onBackHome}>{BREADCRUMB_HOME[LANG]}</button>
              <span aria-hidden="true">/</span>
              <span>{isPt ? 'Política de Privacidade' : 'Privacy Policy'}</span>
            </nav>
            <span className="e-crumb-tag">{isPt ? 'LGPD · ART. 5º, 11º & 12º' : 'LGPD · ART. 5, 11 & 12'}</span>
          </div>
          <h1>{isPt ? 'Política de Privacidade e Cookies' : 'Privacy & Cookie Policy'}</h1>
          <p className="e-lead">
            {isPt
              ? 'Transparência total em conformidade com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018), o Marco Civil da Internet (Lei nº 12.965/2014) e padrões internacionais.'
              : 'Full transparency aligned with Brazil LGPD (Law No. 13.709/2018), Marco Civil da Internet (Law No. 12.965/2014), and international privacy standards.'}
          </p>
          <p className="e-legal-updated">
            {isPt
              ? `Versão do aviso: ${CONSENT_VERSION} · Mantido por @${MAINTAINER}`
              : `Notice version: ${CONSENT_VERSION} · Maintained by @${MAINTAINER}`}
          </p>
        </div>

        <div className="e-legal-layout">
          <div className="e-legal-body">
            <div className="e-legal-control">
              <div>
                <span className={accepted ? 'e-legal-status is-on' : 'e-legal-status is-off'}>
                  {isPt
                    ? accepted
                      ? 'CONSENTIMENTO ATIVO (LGPD ART. 18)'
                      : 'CONSENTIMENTO NÃO CONCEDIDO'
                    : accepted
                    ? 'CONSENT ACTIVE (LGPD ART. 18)'
                    : 'CONSENT NOT GRANTED'}
                </span>
                <p>
                  {isPt
                    ? accepted
                      ? 'A coleta anônima de métricas e cookies de preferência está ativa neste navegador.'
                      : 'Nenhuma métrica ou cookie não essencial está sendo coletado neste navegador.'
                    : accepted
                    ? 'Anonymous telemetry and preference storage are active in this browser.'
                    : 'No telemetry or non-essential cookies are currently active in this browser.'}
                </p>
                {statusNote && <p className="e-legal-feedback" role="status">{statusNote}</p>}
              </div>
              <button
                type="button"
                className={accepted ? 'e-btn e-btn-ghost e-btn-sm' : 'e-btn e-btn-primary e-btn-sm'}
                onClick={handleToggleConsent}
              >
                {accepted
                  ? isPt
                    ? 'Revogar consentimento e apagar dados locais'
                    : 'Revoke consent & wipe local data'
                  : isPt
                  ? 'Aceitar termos de privacidade'
                  : 'Accept privacy terms'}
              </button>
            </div>

            <section className="e-legal-sec" id="sec-1">
              <h2>{isPt ? '01 · Dado Pessoal Sensível e Base Legal (LGPD Art. 5º, II e Art. 11º, I)' : '01 · Sensitive Political Data & Legal Basis (LGPD Art. 5, II & Art. 11, I)'}</h2>
              <p>
                {isPt
                  ? 'Sob a LGPD (Art. 5º, II), convicção ou opinião política é classificada como dado pessoal sensível. Por isso, o tratamento estatístico dos resultados do teste só ocorre mediante o seu consentimento prévio, específico e destacado no aviso inicial (Art. 11º, I). Caso recuse, você é redirecionado para fora do site e nenhuma marca permanente de recusa é gravada — permitindo retornar e decidir novamente a qualquer momento.'
                  : 'Under Brazilian LGPD (Art. 5, II), political opinion is classified as sensitive personal data. Statistical collection only occurs after your specific, prominent prior opt-in consent (Art. 11, I). If you decline, you exit the site without any permanent refusal lock, allowing you to return and reconsider later.'}
              </p>
            </section>

            <section className="e-legal-sec" id="sec-2">
              <h2>{isPt ? '02 · Quais dados coletamos após o aceite' : '02 · Data collected after opt-in consent'}</h2>
              <ul>
                <li>
                  <strong>{isPt ? 'Resultados e formato do quiz:' : 'Quiz outputs & format:'}</strong>{' '}
                  {isPt
                    ? 'vetor percentual nos 13 eixos políticos, ideologia/país/personalidade/partido mais compatíveis, formato escolhido (39, 52 ou 260 questões) e resumo opcional da comparação pré-quiz.'
                    : 'vector percentages across the 13 political axes, top compatible matches, chosen variant (39, 52, or 260 items), and optional pre-quiz prediction match delta.'}
                </li>
                <li>
                  <strong>{isPt ? 'Tempo gasto:' : 'Completion time:'}</strong>{' '}
                  {isPt
                    ? 'duração ativa em segundos gasta respondendo ao questionário (pausada se você trocar de aba).'
                    : 'active completion duration in seconds (paused when the tab is hidden).'}
                </li>
                <li>
                  <strong>{isPt ? 'Dispositivo e tela:' : 'Device & viewport:'}</strong>{' '}
                  {isPt
                    ? 'tipo de dispositivo (desktop, tablet ou celular), sistema operacional, navegador, dimensões de janela e idioma.'
                    : 'device class, OS family, browser family, viewport/screen resolution, and browser language.'}
                </li>
                <li>
                  <strong>{isPt ? 'Localização aproximada (Marco Civil Art. 7º):' : 'Approximate location (Marco Civil Art. 7):'}</strong>{' '}
                  {isPt
                    ? 'fuso horário IANA do navegador, idioma e cabeçalhos regionais de rede (país/UF quando fornecidos pela borda). Nunca solicitamos GPS nem armazenamos endereço IP bruto completo, nome, CPF ou e-mail.'
                    : 'browser timezone, locale, and coarse edge region headers when present. We never request GPS coordinates or store full raw IP addresses, names, national IDs (CPF), or emails.'}
                </li>
              </ul>
            </section>

            <section className="e-legal-sec" id="sec-3">
              <h2>
                {isPt
                  ? '03 · Observatório de Dados, Anonimização (Art. 12) e Escopo Não Eleitoral (TSE)'
                  : '03 · Data Observatory, Anonymization (Art. 12) & Non-Electoral Scope (TSE)'}
              </h2>
              <p>
                {isPt ? (
                  <>
                    Os painéis públicos do <a href={dataHref}>{dataLabel}</a> (<code>/dados</code>) operam com anonimização estatística e irretroatividade nos termos do Art. 12 da LGPD, aplicando limiar mínimo de k-anonimato e sem armazenamento de endereço IP bruto completo, GPS, nome, CPF ou e-mail — em total compatibilidade com o Marco Civil da Internet (Lei nº 12.965/2014, Art. 7º).
                  </>
                ) : (
                  <>
                    Public dashboards on the <a href={dataHref}>{dataLabel}</a> (<code>/en/data</code>) operate with irreversible statistical anonymization under LGPD Art. 12, applying a minimum k-anonymity threshold with zero storage of full raw IP addresses, GPS, names, CPF, or emails — compatible with Brazil Marco Civil da Internet (Law No. 12.965/2014, Art. 7).
                  </>
                )}
              </p>
              <p>
                {isPt ? (
                  <>
                    O Polus é um instrumento científico-educacional e não constitui pesquisa eleitoral registrada no TSE nos termos do art. 33 da Lei nº 9.504/1997 e das Resoluções do TSE; não utiliza amostra probabilística nem estratificação censitária de eleitores, baseando-se exclusivamente em participação voluntária e autoselecionada. As métricas agregadas exibidas no <a href={dataHref}>{dataLabel}</a> medem convergência ideológica entre respondentes voluntários — jamais intenções de voto ou previsões eleitorais — e o projeto não possui filiação partidária, endosso a candidaturas nem propaganda eleitoral paga (Lei nº 9.504/1997, art. 57-C).
                  </>
                ) : (
                  <>
                    Polus is a scientific-educational instrument and does not constitute an electoral poll registered with the TSE under Art. 33 of Brazilian Law No. 9.504/1997 and TSE Resolutions; it uses neither probability sampling nor census voter stratification, relying exclusively on voluntary, self-selected participation. Aggregated metrics displayed on the <a href={dataHref}>{dataLabel}</a> measure ideological convergence among voluntary respondents — never voting intentions or election forecasts — and carry zero political party affiliation, candidate endorsement, or paid electoral advertising (Law No. 9.504/1997, Art. 57-C).
                  </>
                )}
              </p>
            </section>

            <section className="e-legal-sec" id="sec-4">
              <h2>{isPt ? '04 · Cookies e armazenamento local' : '04 · Cookies & local storage'}</h2>
              <div className="e-legal-table-wrap">
                <table className="e-legal-table">
                  <thead>
                    <tr>
                      <th>{isPt ? 'Chave / Cookie' : 'Key / Cookie'}</th>
                      <th>{isPt ? 'Finalidade' : 'Purpose'}</th>
                      <th>{isPt ? 'Duração' : 'Retention'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><code>open12axes_consent</code></td>
                      <td>{isPt ? 'Registra a versão aceita do aviso LGPD.' : 'Stores accepted LGPD notice version.'}</td>
                      <td>{isPt ? '180 dias ou até revogação' : '180 days or until revoked'}</td>
                    </tr>
                    <tr>
                      <td><code>12axes-progress</code></td>
                      <td>{isPt ? 'Salva respostas em andamento caso a página recarregue.' : 'Preserves in-progress answers across reloads.'}</td>
                      <td>{isPt ? '7 dias (limpo ao concluir)' : '7 days (cleared on submit)'}</td>
                    </tr>
                    <tr>
                      <td><code>12axes:self-prediction</code></td>
                      <td>{isPt ? 'Guarda sua autopercepção pré-quiz para exibir ao final.' : 'Stores optional pre-quiz prediction comparison.'}</td>
                      <td>{isPt ? 'Até apagar ou revogar' : 'Until cleared or revoked'}</td>
                    </tr>
                    <tr>
                      <td><code>12axes-lang</code> / <code>12axes:quiz-theme</code></td>
                      <td>{isPt ? 'Preferência de idioma e tema visual Obsidian.' : 'UI language & Obsidian theme preference.'}</td>
                      <td>{isPt ? 'Local no navegador' : 'Local browser preference'}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            <section className="e-legal-sec" id="sec-5">
              <h2>{isPt ? '05 · Direitos do Titular (Art. 18) e Encarregado / DPO (Art. 41)' : '05 · Data Subject Rights (Art. 18) & DPO Contact (Art. 41)'}</h2>
              <p>
                {isPt
                  ? 'Não coletamos nome, e-mail, CPF, telefone ou conta de usuário, nunca vendemos dados a terceiros e mantemos acesso 100% gratuito sem anúncios. Conforme o Art. 18 da LGPD, você tem direito a confirmar a existência de tratamento, acessar informações vinculadas ao seu navegador, revogar o consentimento a qualquer momento e excluir imediatamente os registros locais (botão no painel acima).'
                  : 'We collect zero names, emails, national IDs, or accounts, never sell data, and provide 100% free access without ads. Under LGPD Art. 18, you may confirm processing, access session context, revoke consent, and immediately delete local browser records using the interactive panel above.'}
              </p>
              <p>
                {isPt ? (
                  <>
                    Nos termos do Art. 41 da LGPD, o canal público de contato com o Encarregado pelo Tratamento de Dados Pessoais (DPO) é mantido por{' '}
                    <a href={MAINTAINER_URL} target="_blank" rel="noopener noreferrer">@{MAINTAINER}</a> via{' '}
                    <a href={lgpdIssueUrl} target="_blank" rel="noopener noreferrer">issues no GitHub</a> (use a tag/assunto <code>LGPD / Privacidade</code>).
                  </>
                ) : (
                  <>
                    Pursuant to LGPD Art. 41, the public contact channel for the Data Protection Officer (Encarregado / DPO) is{' '}
                    <a href={MAINTAINER_URL} target="_blank" rel="noopener noreferrer">@{MAINTAINER}</a> via{' '}
                    <a href={lgpdIssueUrl} target="_blank" rel="noopener noreferrer">GitHub issues</a> (tag/subject <code>LGPD / Privacidade</code>).
                  </>
                )}
              </p>
            </section>

            <div className="e-legal-switch">
              <a
                href={`${base}/terms`}
                onClick={(event) => {
                  event.preventDefault();
                  onSwitchKind('terms');
                }}
              >
                {isPt ? 'Ver Termos de Uso & Licença GNU AGPLv3 →' : 'Read Terms of Use & GNU AGPLv3 →'}
              </a>
            </div>
          </div>

          <nav className="e-legal-toc" aria-label={isPt ? 'Nesta página' : 'On this page'}>
            <p>{isPt ? 'Nesta página' : 'On this page'}</p>
            {privacyToc.map((item, idx) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={activeSec === item.id ? 'e-on' : undefined}
                onClick={() => setActiveSec(item.id)}
              >
                <span>{String(idx + 1).padStart(2, '0')}</span>
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </main>
  );
}
