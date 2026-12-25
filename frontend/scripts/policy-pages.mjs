// Páginas de política (/privacy, /terms e /en/...): privacidade em conformidade com a LGPD e termos GNU AGPLv3.
import { LICENSE_URL, MAINTAINER, MAINTAINER_URL, REPO_URL, siteFooter, siteHeader } from './site-header.mjs';
import { IDEOLOGIES_CSS } from './ideologies-index.mjs';
import { catalogHead } from './personalities-index.mjs';
import { ES } from './locales/es.mjs';
import { DE } from './locales/de.mjs';
import { IT } from './locales/it.mjs';
import { RU } from './locales/ru.mjs';
import { FR } from './locales/fr.mjs';

const ISSUES_URL = `${REPO_URL}/issues/new`;
const UPDATED = { pt: 'Novembro de 2026', en: 'November 2026' };

export const POLICY_SLUGS = ['privacy', 'terms'];

const CONTACT = {
  pt: `<a href="${MAINTAINER_URL}" target="_blank" rel="noopener noreferrer">@${MAINTAINER}</a> via <a href="${ISSUES_URL}?title=LGPD%20%2F%20Privacidade" target="_blank" rel="noopener noreferrer">issues do GitHub</a> (assunto/tag <code>LGPD / Privacidade</code>)`,
  en: `<a href="${MAINTAINER_URL}" target="_blank" rel="noopener noreferrer">@${MAINTAINER}</a> via <a href="${ISSUES_URL}?title=LGPD%20%2F%20Privacidade" target="_blank" rel="noopener noreferrer">GitHub issues</a> (tag/subject <code>LGPD / Privacidade</code>)`,
  es: `<a href="${MAINTAINER_URL}" target="_blank" rel="noopener noreferrer">github.com/${MAINTAINER}</a> (o mediante <a href="${ISSUES_URL}" target="_blank" rel="noopener noreferrer">issues del repositorio</a>)`,
  de: `<a href="${MAINTAINER_URL}" target="_blank" rel="noopener noreferrer">github.com/${MAINTAINER}</a> (oder über <a href="${ISSUES_URL}" target="_blank" rel="noopener noreferrer">Repository-Issues</a>)`,
  it: `<a href="${MAINTAINER_URL}" target="_blank" rel="noopener noreferrer">github.com/${MAINTAINER}</a> (o tramite <a href="${ISSUES_URL}" target="_blank" rel="noopener noreferrer">issue del repository</a>)`,
  ru: `<a href="${MAINTAINER_URL}" target="_blank" rel="noopener noreferrer">github.com/${MAINTAINER}</a> (или через <a href="${ISSUES_URL}" target="_blank" rel="noopener noreferrer">issues репозитория</a>)`,
  fr: `<a href="${MAINTAINER_URL}" target="_blank" rel="noopener noreferrer">github.com/${MAINTAINER}</a> (ou via les <a href="${ISSUES_URL}" target="_blank" rel="noopener noreferrer">issues du dépôt</a>)`
};

const PAGES = {
  pt: {
    privacy: (c) => ({
      title: 'Política de Privacidade e Cookies',
      lead: 'Transparência total em conformidade com a Lei Geral de Proteção de Dados (LGPD — Lei nº 13.709/2018) e o Marco Civil da Internet (Lei nº 12.965/2014).',
      sections: [
        ['1. Opinião política como Dado Pessoal Sensível (LGPD Art. 5º, II e Art. 11º, I)', [
          'Sob a LGPD (Art. 5º, II), convicção ou opinião política é classificada como <strong>dado pessoal sensível</strong>. Por isso, nenhum evento de telemetria ou armazenamento não essencial é ativado antes do seu <strong>consentimento prévio, específico e destacado</strong> (Art. 11º, I).',
          'Caso você clique em <strong>Recusar e sair</strong>, o sistema apaga imediatamente quaisquer dados locais não essenciais e encerra a sessão sem gravar trava permanente de recusa — permitindo que você retorne e decida novamente no futuro. Esta Política de Privacidade permanece legível antes do aceite.'
        ]],
        ['2. Categorias de telemetria coletadas apenas após o consentimento', [
          '- <strong>Resultados 13D e comparação pré-quiz:</strong> percentuais calculados nos 13 eixos políticos, ideologia/país/personalidade/partido mais compatíveis e o comparativo opcional de autopercepção pré-quiz (que tem peso zero no cálculo do resultado).',
          '- <strong>Formato do quiz escolhido:</strong> versão selecionada pelo participante (39, 52 ou 260 questões).',
          '- <strong>Duração ativa:</strong> tempo efetivo em segundos gasto respondendo ao questionário (pausado quando a aba não está visível).',
          '- <strong>Dispositivo, sistema, navegador e tela:</strong> classe do dispositivo (desktop, tablet ou celular), família de sistema operacional, navegador, dimensões de janela/tela, suporte a toque e idioma do navegador.',
          '- <strong>Localização aproximada:</strong> fuso horário IANA, localidade do navegador e cabeçalhos regionais de rede (país/UF/cidade aproximada quando fornecidos pela borda). <strong>Zero GPS</strong>, zero endereço IP bruto completo e <strong>zero nome, e-mail ou CPF</strong>, em estrita observância ao Marco Civil da Internet (Lei nº 12.965/2014, Art. 7º).'
        ]],
        ['3. Observatório de Dados, Anonimização (LGPD Art. 12) e Escopo Não Eleitoral (TSE)', [
          'As estatísticas públicas agregadas exibidas no <a href="/dados">Observatório de Dados</a> (<code>/dados</code>) passam por processo irreversível de <strong>anonimização estatística</strong> (<strong>LGPD Art. 12</strong>), com irretroatividade técnica e aplicação de <strong>limiar mínimo de k-anonimato</strong>, sem armazenamento de IP bruto completo, GPS, nome, CPF ou e-mail — impossibilitando a reidentificação de qualquer participante.',
          '<strong>Declaração Eleitoral (Lei nº 9.504/1997, art. 33 e art. 57-C):</strong> o Polus é um instrumento científico-educacional independente e <strong>não constitui pesquisa eleitoral registrada no TSE nos termos do art. 33 da Lei nº 9.504/1997</strong> nem das Resoluções do TSE; não utiliza amostra probabilística nem estratificação censitária de eleitores, baseando-se exclusivamente em participação voluntária e autoselecionada.',
          'As métricas agregadas exibidas no <a href="/dados">Observatório de Dados</a> medem exclusivamente convergência ideológica entre respondentes voluntários — <strong>jamais intenções de voto ou previsões eleitorais</strong>. O projeto não possui filiação partidária, não realiza endosso a candidaturas nem veicula propaganda eleitoral paga (Lei nº 9.504/1997, art. 57-C).'
        ]],
        ['4. Armazenamento local e cookies essenciais', [
          '<div class="table-wrap"><table><thead><tr><th>Chave / Cookie</th><th>Finalidade</th><th>Retenção</th></tr></thead><tbody>' +
          '<tr><td><code>open12axes_consent</code></td><td>Cookie e registro local da versão do aviso LGPD aceita (<code>2026-04-lgpd-v1</code>).</td><td>180 dias ou até revogação</td></tr>' +
          '<tr><td><code>12axes-progress</code></td><td>Salva respostas em andamento para evitar perda ao recarregar a página.</td><td>7 dias (limpo ao finalizar)</td></tr>' +
          '<tr><td><code>12axes:self-prediction</code></td><td>Armazena a autopercepção pré-quiz apenas para comparação visual ao final.</td><td>Até limpar ou revogar</td></tr>' +
          '<tr><td><code>12axes-lang</code> / <code>12axes:quiz-theme</code></td><td>Preferências locais de idioma da interface e tema visual Studio Obsidian.</td><td>Local no navegador</td></tr>' +
          '</tbody></table></div>'
        ]],
        ['5. Direitos do Titular (LGPD Art. 18) e Encarregado / DPO (Art. 41)', [
          'Você nunca precisa criar conta nem informar nome, e-mail, telefone ou CPF. Jamais vendemos dados nem exibimos anúncios comerciais.',
          'Conforme o <strong>Art. 18 da LGPD</strong>, você tem direito a confirmar a existência de tratamento, acessar informações vinculadas à sessão local, revogar o consentimento e eliminar imediatamente os registros locais armazenados neste navegador a qualquer momento usando o painel de controle acima.',
          `Nos termos do <strong>Art. 41 da LGPD</strong>, o canal público do Encarregado pelo Tratamento de Dados Pessoais (DPO) é mantido por ${c}. O código-fonte é integralmente auditável em <a href="${REPO_URL}" target="_blank" rel="noopener noreferrer">github.com/${MAINTAINER}/polus</a>.`
        ]]
      ]
    }),
    terms: (c) => ({
      title: 'Termos de Uso & Licença GNU AGPLv3',
      lead: 'Projeto comunitário independente, 100% gratuito e licenciado sob a GNU Affero General Public License v3.0 (GNU AGPLv3).',
      sections: [
        ['1. Acesso gratuito e projeto sem fins lucrativos', [
          'O Polus é uma plataforma educacional e científica aberta para mapeamento político multidimensional em 13 eixos. Todos os formatos de quiz (39, 52 e 260 questões), relatórios analíticos completos, exportações (PNG/PDF/XLSX/HTML/JSON) e catálogos comparativos são integralmente gratuitos, sem paywalls, assinaturas, cobranças ou anúncios.'
        ]],
        ['2. Código aberto, autoria e atribuição GNU AGPLv3', [
          `Este projeto é mantido por <a href="${MAINTAINER_URL}" target="_blank" rel="noopener noreferrer">@${MAINTAINER}</a> como uma modificação original de código aberto baseada nos projetos públicos <strong>Peacoke/twelve-axes</strong> e <strong>atsince/12axes</strong>.`,
          `Todo o código-fonte e derivados distribuídos em rede são regidos pela <a href="${LICENSE_URL}" target="_blank" rel="noopener noreferrer">Licença Pública Geral Affero GNU v3.0 (GNU AGPLv3)</a>, disponível integralmente no <a href="${REPO_URL}" target="_blank" rel="noopener noreferrer">repositório oficial</a>.`
        ]],
        ['3. Natureza científica, informativa e não eleitoral (Lei nº 9.504/1997)', [
          'Os vetores, perfis de países, partidos, ideologias e personalidades refletem modelagem psicométrica comparativa apoiada em fontes documentais e acadêmicas. Os resultados são aproximações educativas e não constituem aconselhamento eleitoral, jurídico ou partidário.',
          'O Polus é um instrumento científico-educacional e <strong>não constitui pesquisa eleitoral registrada no TSE nos termos do art. 33 da Lei nº 9.504/1997</strong> nem das Resoluções do TSE; não utiliza amostra probabilística nem estratificação censitária de eleitores, baseando-se exclusivamente em participação voluntária e autoselecionada.',
          'As métricas agregadas exibidas no <a href="/dados">Observatório de Dados</a> (<code>/dados</code>) medem convergência ideológica entre respondentes voluntários, jamais intenções de voto ou previsões eleitorais. Declaramos ainda inexistência de qualquer filiação partidária, endosso a candidaturas ou propaganda eleitoral paga (<strong>Lei nº 9.504/1997, art. 57-C</strong>).',
          'As etapas opcionais de país de referência e autopercepção pré-quiz nunca alteram os pesos matemáticos nem o cálculo dos 13 eixos.'
        ]],
        ['4. Restrição de hospedagem (hosts.txt) e contato', [
          'O endereço oficial canônico é <code>https://polus.webglossdev.tech</code> (sendo <code>12axes.webglossdev.tech</code> o alias oficial de redirecionamento permanente). A instância define os domínios autorizados no arquivo público <code>hosts.txt</code> para proteger a integridade da origem e impedir espelhamentos não autorizados.',
          `Dúvidas, sugestões ou relatos de problemas podem ser enviados via ${c}.`
        ]],
        ['5. Marca "Polus", Direitos Autorais e Termos Adicionais (AGPLv3 Seção 7)', [
          'Nos termos da <strong>Lei nº 9.610/1998</strong> (Direitos Autorais) e da <strong>Lei nº 9.609/1998</strong> (Software), o instrumento inédito de 260 questões universais nos 13 eixos políticos, explicações/analogias, auditorias científicas e o layout <em>Studio Obsidian</em> são protegidos automaticamente por direitos autorais de <strong>@webglossdev</strong>.',
          'Em conformidade com a <strong>Seção 7(b), 7(c), 7(d) e 7(e) da GNU AGPLv3</strong> e a <strong>Lei nº 9.279/1996 (art. 195, III e IV)</strong>, a licença livre <strong>não concede direitos de uso da marca "Polus"</strong>, logotipo, domínio canônico <code>polus.webglossdev.tech</code>, alias oficial permanente <code>12axes.webglossdev.tech</code> ou identidade visual (<em>trade dress</em>). Versões modificadas ou enviesadas devem exibir aviso ostensivo de modificação e não podem se passar pelo projeto oficial.'
        ]]
      ]
    })
  },
  en: {
    privacy: (c) => ({
      title: 'Privacy & Cookie Policy',
      lead: 'Full transparency aligned with Brazil LGPD (Law No. 13.709/2018) and Marco Civil da Internet (Law No. 12.965/2014).',
      sections: [
        ['1. Political opinion as Sensitive Personal Data (LGPD Art. 5, II & Art. 11, I)', [
          'Under Brazilian LGPD (Art. 5, II), political opinion or conviction is classified as <strong>sensitive personal data</strong>. Accordingly, zero telemetry or non-essential storage runs prior to your <strong>specific, prominent opt-in consent</strong> (Art. 11, I).',
          'If you click <strong>Decline & leave</strong>, non-essential local data is immediately cleared and you exit cleanly without saving a permanent refusal lock — allowing you to return and reconsider later. This Privacy Policy remains readable before consenting.'
        ]],
        ['2. Telemetry categories collected only after opt-in consent', [
          '- <strong>13D quiz outputs & pre-quiz self-perception:</strong> calculated percentages across the 13 political axes, top compatible ideology/country/personality/party matches, and optional pre-quiz self-perception comparison (which carries zero weight in scoring).',
          '- <strong>Selected quiz variant:</strong> chosen question set (39, 52, or 260 items).',
          '- <strong>Active completion duration:</strong> active seconds spent answering the quiz (paused when the tab is hidden).',
          '- <strong>Device, OS, browser & viewport:</strong> device class (desktop, tablet, mobile), OS family, browser family, viewport/screen resolution, touch capability, and browser language.',
          '- <strong>Approximate location:</strong> browser IANA timezone, locale, and coarse edge network region headers (country/region/approximate city when provided by network edge). <strong>Zero GPS</strong>, zero full raw IP storage, and <strong>zero name, email, or national ID</strong>, in full compliance with Brazil Marco Civil da Internet (Law No. 12.965/2014, Art. 7).'
        ]],
        ['3. Data Observatory, Anonymization (LGPD Art. 12) & Non-Electoral Scope (TSE)', [
          'Public aggregated statistics displayed on the <a href="/en/data">Data Observatory</a> (<code>/en/data</code>) undergo irreversible <strong>statistical anonymization</strong> (<strong>LGPD Art. 12</strong>) with technical non-reversibility and a minimum <strong>k-anonymity threshold</strong>, storing zero full raw IP addresses, GPS, names, CPF, or emails — preventing re-identification of any participant.',
          '<strong>Electoral Law Notice (Brazilian Law No. 9.504/1997, Art. 33 & Art. 57-C):</strong> Polus is an independent scientific-educational instrument and <strong>does not constitute an electoral poll registered with the Brazilian Superior Electoral Court (TSE) under Art. 33 of Law No. 9.504/1997</strong> or TSE Resolutions; it uses neither probability sampling nor census voter stratification, relying exclusively on voluntary, self-selected participation.',
          'Aggregated metrics displayed on the <a href="/en/data">Data Observatory</a> measure ideological convergence among voluntary respondents only — <strong>never voting intentions or election forecasts</strong>. Polus maintains zero political party affiliation, candidate endorsement, or paid electoral advertising (Law No. 9.504/1997, Art. 57-C).'
        ]],
        ['4. Local storage & essential cookies', [
          '<div class="table-wrap"><table><thead><tr><th>Key / Cookie</th><th>Purpose</th><th>Retention</th></tr></thead><tbody>' +
          '<tr><td><code>open12axes_consent</code></td><td>Consent cookie and local record of accepted LGPD notice version (<code>2026-04-lgpd-v1</code>).</td><td>180 days or until revoked</td></tr>' +
          '<tr><td><code>12axes-progress</code></td><td>Saves in-progress quiz answers across page reloads.</td><td>7 days (cleared on submit)</td></tr>' +
          '<tr><td><code>12axes:self-prediction</code></td><td>Stores optional pre-quiz prediction purely for end-of-quiz comparison.</td><td>Until cleared or revoked</td></tr>' +
          '<tr><td><code>12axes-lang</code> / <code>12axes:quiz-theme</code></td><td>Local UI language and Studio Obsidian theme preferences.</td><td>Local browser preference</td></tr>' +
          '</tbody></table></div>'
        ]],
        ['5. Data Subject Rights (LGPD Art. 18) & DPO Contact (Art. 41)', [
          'Zero account sign-up is ever required, and we never collect names, emails, phone numbers, or sell any data.',
          'Under <strong>LGPD Art. 18</strong>, you have the right to confirm data processing, inspect session context, revoke consent, and immediately wipe stored browser data at any time using the consent control panel above.',
          `Pursuant to <strong>LGPD Art. 41</strong>, the public contact channel for the Data Protection Officer (Encarregado / DPO) is ${c}. Source code is fully auditable at <a href="${REPO_URL}" target="_blank" rel="noopener noreferrer">github.com/${MAINTAINER}/polus</a>.`
        ]]
      ]
    }),
    terms: (c) => ({
      title: 'Terms of Use & GNU AGPLv3 License',
      lead: 'Independent, 100% free open-source community project distributed under the GNU Affero General Public License v3.0 (GNU AGPLv3).',
      sections: [
        ['1. Free access & non-commercial scope', [
          'Polus is an open educational and comparative research platform for 13-axis political mapping. Every quiz format (39, 52, and 260 items), full analytical report, export (PNG/PDF/XLSX/HTML/JSON), and comparative catalog is 100% free with zero paywalls, subscriptions, fees, or ads.'
        ]],
        ['2. Open source license & upstream attribution', [
          `Maintained by <a href="${MAINTAINER_URL}" target="_blank" rel="noopener noreferrer">@${MAINTAINER}</a> as an original open-source modification built upon <strong>Peacoke/twelve-axes</strong> and <strong>atsince/12axes</strong>.`,
          `All source code and network derivatives are governed by the <a href="${LICENSE_URL}" target="_blank" rel="noopener noreferrer">GNU Affero General Public License v3.0 (GNU AGPLv3)</a>, available in full in the <a href="${REPO_URL}" target="_blank" rel="noopener noreferrer">official repository</a>.`
        ]],
        ['3. Scientific, informational & non-electoral disclaimer (Law No. 9.504/1997)', [
          'Vectors and compatibility scores for ideologies, countries, parties, and personalities reflect comparative psychometric modeling grounded in documented sources. Outputs are educational approximations and do not constitute electoral, legal, or partisan advice.',
          'Polus is a scientific-educational instrument and <strong>does not constitute an electoral poll registered with the TSE under Art. 33 of Brazilian Law No. 9.504/1997</strong> or TSE Resolutions; it uses neither probability sampling nor census voter stratification, relying exclusively on voluntary, self-selected participation.',
          'Aggregated metrics published on the <a href="/en/data">Data Observatory</a> (<code>/en/data</code>) measure ideological convergence among voluntary respondents only — never voting intentions or election forecasts. We explicitly disclaim any party affiliation, candidate endorsement, or paid electoral advertising (<strong>Law No. 9.504/1997, Art. 57-C</strong>).',
          'Optional pre-quiz country selection and self-perception choices never alter axis weights or mathematical scoring across the 13 political axes.'
        ]],
        ['4. Host allowlist (hosts.txt) & contact', [
          'The canonical official domain is <code>https://polus.webglossdev.tech</code> (with <code>12axes.webglossdev.tech</code> operating as the official permanent redirect alias). Authorized deployment hostnames are enforced via the public <code>hosts.txt</code> allowlist to preserve origin integrity and prevent unauthorized mirroring.',
          `Questions, feedback, or bug reports can be submitted via ${c}.`
        ]],
        ['5. "Polus" Brand, Copyright & GNU AGPLv3 Section 7 Terms', [
          'Under Brazilian Copyright Law (<strong>Law No. 9.610/1998</strong>) and Software Law (<strong>Law No. 9.609/1998</strong>), the original 260-question universal psychometric corpus across the 13 political axes, pedagogical explanations and analogies, empirical audits, and the <em>Studio Obsidian</em> visual layout are protected original works authored by <strong>@webglossdev</strong>.',
          'Pursuant to <strong>GNU AGPLv3 Sections 7(b), 7(c), 7(d), and 7(e)</strong> and unfair-competition / trade-dress rules (Law No. 9.279/1996, Art. 195), the open-source license <strong>grants no trademark or trade-dress license</strong> to use the <strong>"Polus"</strong> brand, logo, canonical domain <code>polus.webglossdev.tech</code>, official permanent redirect alias <code>12axes.webglossdev.tech</code>, or identical visual layout to impersonate the official release or mislead users with altered, biased, or paywalled derivatives.'
        ]]
      ]
    })
  }
};

const LABELS = {
  pt: { terms: 'Termos de uso', privacy: 'Privacidade', updated: 'Atualizado em', skip: 'Pular para o conteúdo', footer: '© 2026 webglossdev · Polus · GNU AGPLv3' },
  en: { terms: 'Terms of use', privacy: 'Privacy', updated: 'Updated', skip: 'Skip to content', footer: '© 2026 webglossdev · Polus · GNU AGPLv3' }
};
LABELS.es = { ...LABELS.en, ...ES.policyLabels };
LABELS.de = { ...LABELS.en, ...DE.policyLabels };
LABELS.it = { ...LABELS.en, ...IT.policyLabels };
LABELS.ru = { ...LABELS.en, ...RU.policyLabels };
LABELS.fr = { ...LABELS.en, ...FR.policyLabels };
PAGES.es = ES.policyPages;
PAGES.de = DE.policyPages;
PAGES.it = IT.policyPages;
PAGES.ru = RU.policyPages;
PAGES.fr = FR.policyPages;
UPDATED.es = ES.policyUpdated;
UPDATED.de = DE.policyUpdated;
UPDATED.it = IT.policyUpdated;
UPDATED.ru = RU.policyUpdated;
UPDATED.fr = FR.policyUpdated;

function body(paragraphs) {
  const html = [];
  let items = [];
  const flush = () => {
    if (items.length) {
      html.push(`<ul>${items.join('')}</ul>`);
      items = [];
    }
  };
  for (const text of paragraphs) {
    if (text.startsWith('- ')) {
      items.push(`<li>${text.slice(2)}</li>`);
    } else if (text.startsWith('<div') || text.startsWith('<table')) {
      flush();
      html.push(text);
    } else {
      flush();
      html.push(`<p>${text}</p>`);
    }
  }
  flush();
  return html.join('');
}

/** Duas páginas de política do idioma de L: /privacy e /terms (com o prefixo do idioma). */
export function policyPages(L, { site, gaSnippet, escapeHtml }) {
  const labels = LABELS[L.locale];
  const prefix = L.s.prefix;

  return POLICY_SLUGS.map((slug) => {
    const basePath = `/${slug}`;
    const page = PAGES[L.locale][slug](CONTACT[L.locale] ?? CONTACT.en);
    const title = `${page.title} | Polus · 13 Axes`;
    const formatHeading = (heading) =>
      String(heading).replace(/^(\d+)\.\s*/, (_, num) => `${String(num).padStart(2, '0')} · `);
    const sections = page.sections
      .map(([heading, paragraphs], idx) => `<section id="sec-${idx + 1}"><h2>${escapeHtml(formatHeading(heading))}</h2>${body(paragraphs)}</section>`)
      .join('');
    const tocItems = page.sections
      .map(([heading], idx) => {
        const clean = heading.replace(/^\d+\.\s*/, '').replace(/<[^>]+>/g, '');
        return `<a${idx === 0 ? ' class="is-on"' : ''} href="#sec-${idx + 1}"><span>${String(idx + 1).padStart(2, '0')}</span><span>${escapeHtml(clean)}</span></a>`;
      })
      .join('');
    const tocLabel = L.locale === 'pt' ? 'Nesta página' : 'On this page';
    const others = POLICY_SLUGS.filter((other) => other !== slug)
      .map((other) => `<a href="${prefix}/${other}">${escapeHtml(labels[other])}</a>`)
      .join(' · ');
    const consentControls = slug === 'privacy' ? '<div id="privacy-consent-controls"></div>' : '';
    const jsonLd = [
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Polus', item: `${site}${prefix || '/'}` },
          { '@type': 'ListItem', position: 2, name: page.title, item: `${site}${prefix}${basePath}` }
        ]
      },
      {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: title,
        url: `${site}${prefix}${basePath}`,
        inLanguage: L.s.htmlLang,
        isPartOf: { '@type': 'WebSite', name: 'Polus', url: site }
      }
    ];
    const html = `<!doctype html>
<html lang="${L.s.htmlLang}">
  ${catalogHead(L, { site, basePath, title, description: page.lead, ogType: 'website', ogImage: '/logo.png', css: '/policy.css', jsonLd, gaSnippet, escapeHtml })}
  <body>
<a class="skip" href="#conteudo">${escapeHtml(labels.skip)}</a>
${siteHeader({ L, basePath })}

<div class="wrap hero">
  <div class="policy-kicker-row">
    <p class="crumbs"><a href="${prefix || '/'}">${escapeHtml(L.s.home)}</a> / ${escapeHtml(page.title)}</p>
    <span class="policy-tag">${slug === 'privacy' ? 'LGPD · ART. 5, 11 &amp; 12' : 'GNU AGPLv3 · OPEN SOURCE'}</span>
  </div>
  <h1>${escapeHtml(page.title)}</h1>
  <p class="lead">${escapeHtml(page.lead)}</p>
  <p class="updated">${escapeHtml(labels.updated)}: ${escapeHtml(UPDATED[L.locale])}</p>
</div>

<main id="conteudo" class="wrap policy-layout">
  <div class="prose">
    ${consentControls}
    ${sections}
    <p class="others">${others}</p>
  </div>
  <nav class="policy-toc" aria-label="${escapeHtml(tocLabel)}">
    <p>${escapeHtml(tocLabel)}</p>
    ${tocItems}
  </nav>
</main>
${siteFooter({ L, basePath })}
</body>
</html>`;
    return { basePath, html };
  });
}

export const POLICY_CSS = `${IDEOLOGIES_CSS}
.policy-kicker-row{display:flex;flex-wrap:wrap;align-items:center;gap:12px;margin-bottom:10px}
.policy-kicker-row .crumbs{margin-bottom:0}
.policy-tag{display:inline-flex;align-items:center;font-family:ui-monospace,"SF Mono",Menlo,Consolas,monospace;font-size:10.5px;font-weight:700;letter-spacing:.12em;color:var(--acento);background:rgba(86,214,196,.10);border:1px solid rgba(86,214,196,.28);padding:3px 9px;border-radius:4px}
.updated{margin-top:14px;font-size:13px;color:var(--suave)}
.policy-layout{display:grid;grid-template-columns:minmax(0,1fr) 240px;gap:48px;align-items:start;padding-top:12px;padding-bottom:72px}
.prose{padding-bottom:0;min-width:0}
.prose>*{max-width:760px}
.prose h2{text-wrap:balance}
.prose section{margin-top:34px;scroll-margin-top:88px}
.prose section:first-child{margin-top:12px}
.prose h2{font-family:var(--display);font-weight:600;font-size:22px;letter-spacing:-.02em;margin-bottom:10px;color:var(--tinta)}
.prose p,.prose li{color:#C5CBD8;font-size:15.5px;line-height:1.7}
.prose strong{color:var(--tinta)}
.prose code{font-family:ui-monospace,"SF Mono",Menlo,Consolas,monospace;font-size:.88em;color:var(--acento);background:rgba(140,180,224,.10);border:1px solid rgba(140,180,224,.22);padding:1px 6px;border-radius:4px}
.prose p+p{margin-top:12px}
.prose ul{margin:10px 0 0 22px;list-style:disc;display:grid;gap:8px}
.prose a{color:var(--acento);text-decoration:underline;text-underline-offset:3px}
.prose a:hover{color:var(--tinta)}
.prose .others{margin-top:44px;padding-top:24px;border-top:1px solid var(--borda);font-size:14px;color:var(--suave)}
.policy-toc{position:sticky;top:76px;padding:20px 14px;background:var(--sup);border:1px solid var(--borda);border-radius:10px;display:grid;gap:4px}
.policy-toc p{font-family:ui-monospace,"SF Mono",Menlo,Consolas,monospace;font-size:10.5px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#8E9DB3;margin:0 0 8px;padding:0 10px}
.policy-toc a{display:flex;align-items:center;gap:12px;padding:8px 10px;border-radius:8px;text-decoration:none;font-size:14px;line-height:1.35;color:#B8C4D8;transition:background .12s,color .12s}
.policy-toc a:hover{background:rgba(255,255,255,.05);color:var(--tinta)}
.policy-toc a.is-on{background:rgba(86,214,196,.12);color:var(--acento);font-weight:600}
.policy-toc a span:first-child{font-family:ui-monospace,"SF Mono",Menlo,Consolas,monospace;font-size:11px;font-weight:600;color:#78889F;width:20px;flex:none;font-variant-numeric:tabular-nums}
.policy-toc a.is-on span:first-child{color:var(--acento)}
@media (max-width:960px){.policy-layout{grid-template-columns:minmax(0,1fr)}.policy-toc{display:none}}
.table-wrap{margin-top:14px;overflow-x:auto;border:1px solid var(--borda);border-radius:10px;background:var(--sup)}
.prose table{width:100%;border-collapse:collapse;font-size:14px;min-width:480px}
.prose th,.prose td{padding:11px 14px;text-align:left;border-bottom:1px solid var(--borda);vertical-align:top}
.prose th{font-size:11.5px;letter-spacing:.1em;text-transform:uppercase;color:var(--suave);background:var(--neutro);font-weight:600}
.prose td{color:#C5CBD8}
.prose tr:last-child td{border-bottom:0}
`;
