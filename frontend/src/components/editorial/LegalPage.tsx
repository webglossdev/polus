import { useEffect, useState } from 'react';
import { LICENSE_URL, MAINTAINER, MAINTAINER_URL, NEW_ISSUE_URL, REPO_URL } from '../../data/repo';
import { LANG, langPrefix, type Lang } from '../../i18n';
import { pickLocale, resolveLang7 } from '../../i18n/pickLocale';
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

type LegalCopy = {
  revokedNote: string;
  acceptedNote: string;
  dataLabel: string;
  onThisPage: string;
  terms: {
    toc: [string, string, string, string, string];
    crumb: string;
    title: string;
    lead: string;
    updated: string;
    h1: string;
    p1: string;
    h2: string;
    p2: (m: string) => string;
    repoLink: string;
    h3: string;
    p3a: string;
    p3b: string;
    p3cBefore: string;
    p3cMid: string;
    p3cAfter: string;
    h4: string;
    p4: string;
    h5: string;
    p5a: string;
    p5b: string;
    switchPrivacy: string;
  };
  privacy: {
    toc: [string, string, string, string, string];
    crumb: string;
    tag: string;
    title: string;
    lead: string;
    updated: (ver: string, m: string) => string;
    statusActive: string;
    statusInactive: string;
    descActive: string;
    descInactive: string;
    btnRevoke: string;
    btnAccept: string;
    h1: string;
    p1: string;
    h2: string;
    items2: Array<[string, string]>;
    h3: string;
    p3aBefore: string;
    p3aMid: string;
    p3aAfter: string;
    p3bBefore: string;
    p3bAfter: string;
    h4: string;
    thKey: string;
    thPurpose: string;
    thRetention: string;
    rows4: Array<[string, string]>;
    h5: string;
    p5a: string;
    p5bBefore: string;
    p5bVia: string;
    p5bIssues: string;
    p5bEnd: string;
    switchTerms: string;
  };
};

const LEGAL_COPY: Record<Lang, LegalCopy> = {
  pt: {
    revokedNote: 'Consentimento revogado e dados locais removidos deste navegador.',
    acceptedNote: 'Consentimento registrado. Telemetria anônima habilitada.',
    dataLabel: 'Observatório de Dados',
    onThisPage: 'Nesta página',
    terms: {
      toc: ['Escopo gratuito', 'GNU AGPLv3', 'Escopo não eleitoral', 'hosts.txt', 'Marca Polus & Seção 7'],
      crumb: 'Termos de uso',
      title: 'Termos de Uso & Licença',
      lead: 'Projeto gratuito, independente e distribuído sob a licença pública GNU AGPLv3.',
      updated: 'Última atualização: Novembro de 2026',
      h1: '01 · Sobre o projeto Polus e acesso gratuito',
      p1: 'O Polus é uma plataforma educacional e científica aberta de mapeamento multidimensional em 13 eixos políticos ortogonais. Todos os testes (39, 52 e 260 questões), relatórios analíticos, exportações (PDF/HTML/JSON) e catálogos comparativos são 100% gratuitos, sem paywalls, assinaturas, cobranças ou anúncios.',
      h2: '02 · Código aberto, autoria e GNU AGPLv3',
      p2: (m) => `Este projeto é mantido por @${m} e constitui uma modificação original construída sobre os projetos públicos Peacoke/twelve-axes e atsince/12axes. Todo o código-fonte e derivados são licenciados sob a GNU Affero General Public License v3.0 (GNU AGPLv3).`,
      repoLink: 'Repositório do projeto',
      h3: '03 · Caráter científico-educacional e declaração não eleitoral (Lei nº 9.504/1997)',
      p3a: 'Os vetores e compatibilidades refletem modelagem psicométrica comparativa baseada em fontes acadêmicas e documentais. Os resultados são aproximações educativas e não constituem aconselhamento eleitoral, jurídico ou partidário.',
      p3b: 'O Polus é um instrumento científico-educacional e não constitui pesquisa eleitoral registrada no TSE nos termos do art. 33 da Lei nº 9.504/1997 e das Resoluções do TSE; não utiliza amostra probabilística nem estratificação censitária de eleitores, baseando-se exclusivamente em participação voluntária e autoselecionada.',
      p3cBefore: 'As métricas agregadas exibidas no ',
      p3cMid: ' (',
      p3cAfter: ') medem convergência ideológica entre respondentes voluntários — jamais intenções de voto ou previsões eleitorais. Declaramos inexistência de qualquer filiação partidária, endosso a candidaturas ou propaganda eleitoral paga (Lei nº 9.504/1997, art. 57-C).',
      h4: '04 · Domínio oficial e restrição de hospedagem (hosts.txt)',
      p4: 'O domínio oficial canônico é https://polus.webglossdev.tech (sendo 12axes.webglossdev.tech o alias oficial de redirecionamento permanente). A instância define os endereços autorizados no arquivo hosts.txt para proteger a integridade de origem e evitar espelhamentos não autorizados.',
      h5: '05 · Marca "Polus", Direitos Autorais e Termos Adicionais (GNU AGPLv3 Seção 7)',
      p5a: 'Nos termos da Lei de Direitos Autorais brasileira (Lei nº 9.610/1998) e da Lei de Software (Lei nº 9.609/1998), o instrumento psicométrico inédito de 260 questões universais nos 13 eixos políticos, dilemas de troca, explicações/analogias pedagógicas, auditorias empíricas e a identidade visual Studio Obsidian são obras originais protegidas por direitos autorais de @webglossdev.',
      p5b: 'Conforme a Seção 7(b), 7(c), 7(d) e 7(e) da GNU AGPLv3 e a Lei de Propriedade Industrial (Lei nº 9.279/1996, art. 195, III e IV — proteção contra concorrência desleal e imitação de trade dress), a licença de código aberto NÃO autoriza terceiros a utilizar o nome "Polus", o logotipo, o domínio canônico polus.webglossdev.tech, o alias oficial permanente 12axes.webglossdev.tech ou a identidade visual idêntica para se passar pelo projeto oficial ou induzir usuários a erro com versões alteradas, enviesadas ou pagas.',
      switchPrivacy: 'Ver Política de Privacidade (LGPD) →'
    },
    privacy: {
      toc: ['Dado Sensível', 'Telemetria', 'Observatório & TSE', 'Cookies & Retenção', 'Direitos & DPO'],
      crumb: 'Política de Privacidade',
      tag: 'LGPD · ART. 5º, 11º & 12º',
      title: 'Política de Privacidade e Cookies',
      lead: 'Transparência total em conformidade com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018), o Marco Civil da Internet (Lei nº 12.965/2014) e padrões internacionais.',
      updated: (ver, m) => `Versão do aviso: ${ver} · Mantido por @${m}`,
      statusActive: 'CONSENTIMENTO ATIVO (LGPD ART. 18)',
      statusInactive: 'CONSENTIMENTO NÃO CONCEDIDO',
      descActive: 'A coleta anônima de métricas e cookies de preferência está ativa neste navegador.',
      descInactive: 'Nenhuma métrica ou cookie não essencial está sendo coletado neste navegador.',
      btnRevoke: 'Revogar consentimento e apagar dados locais',
      btnAccept: 'Aceitar termos de privacidade',
      h1: '01 · Dado Pessoal Sensível e Base Legal (LGPD Art. 5º, II e Art. 11º, I)',
      p1: 'Sob a LGPD (Art. 5º, II), convicção ou opinião política é classificada como dado pessoal sensível. Por isso, o tratamento estatístico dos resultados do teste só ocorre mediante o seu consentimento prévio, específico e destacado no aviso inicial (Art. 11º, I). Caso recuse, você é redirecionado para fora do site e nenhuma marca permanente de recusa é gravada — permitindo retornar e decidir novamente a qualquer momento.',
      h2: '02 · Quais dados coletamos após o aceite',
      items2: [
        ['Resultados e formato do quiz:', 'vetor percentual nos 13 eixos políticos, ideologia/país/personalidade/partido mais compatíveis, formato escolhido (39, 52 ou 260 questões) e resumo opcional da comparação pré-quiz.'],
        ['Tempo gasto:', 'duração ativa em segundos gasta respondendo ao questionário (pausada se você trocar de aba).'],
        ['Dispositivo e tela:', 'tipo de dispositivo (desktop, tablet ou celular), sistema operacional, navegador, dimensões de janela e idioma.'],
        ['Localização aproximada (Marco Civil Art. 7º):', 'fuso horário IANA do navegador, idioma e cabeçalhos regionais de rede (país/UF quando fornecidos pela borda). Nunca solicitamos GPS nem armazenamos endereço IP bruto completo, nome, CPF ou e-mail.']
      ],
      h3: '03 · Observatório de Dados, Anonimização (Art. 12) e Escopo Não Eleitoral (TSE)',
      p3aBefore: 'Os painéis públicos do ',
      p3aMid: ' (',
      p3aAfter: ') operam com anonimização estatística e irretroatividade nos termos do Art. 12 da LGPD, aplicando limiar mínimo de k-anonimato e sem armazenamento de endereço IP bruto completo, GPS, nome, CPF ou e-mail — em total compatibilidade com o Marco Civil da Internet (Lei nº 12.965/2014, Art. 7º).',
      p3bBefore: 'O Polus é um instrumento científico-educacional e não constitui pesquisa eleitoral registrada no TSE nos termos do art. 33 da Lei nº 9.504/1997 e das Resoluções do TSE; não utiliza amostra probabilística nem estratificação censitária de eleitores, baseando-se exclusivamente em participação voluntária e autoselecionada. As métricas agregadas exibidas no ',
      p3bAfter: ' medem convergência ideológica entre respondentes voluntários — jamais intenções de voto ou previsões eleitorais — e o projeto não possui filiação partidária, endosso a candidaturas nem propaganda eleitoral paga (Lei nº 9.504/1997, art. 57-C).',
      h4: '04 · Cookies e armazenamento local',
      thKey: 'Chave / Cookie',
      thPurpose: 'Finalidade',
      thRetention: 'Duração',
      rows4: [
        ['Registra a versão aceita do aviso LGPD.', '180 dias ou até revogação'],
        ['Salva respostas em andamento caso a página recarregue.', '7 dias (limpo ao concluir)'],
        ['Guarda sua autopercepção pré-quiz para exibir ao final.', 'Até apagar ou revogar'],
        ['Preferência de idioma e tema visual Obsidian.', 'Local no navegador']
      ],
      h5: '05 · Direitos do Titular (Art. 18) e Encarregado / DPO (Art. 41)',
      p5a: 'Não coletamos nome, e-mail, CPF, telefone ou conta de usuário, nunca vendemos dados a terceiros e mantemos acesso 100% gratuito sem anúncios. Conforme o Art. 18 da LGPD, você tem direito a confirmar a existência de tratamento, acessar informações vinculadas ao seu navegador, revogar o consentimento a qualquer momento e excluir imediatamente os registros locais (botão no painel acima).',
      p5bBefore: 'Nos termos do Art. 41 da LGPD, o canal público de contato com o Encarregado pelo Tratamento de Dados Pessoais (DPO) é mantido por ',
      p5bVia: ' via ',
      p5bIssues: 'issues no GitHub',
      p5bEnd: ' (use a tag/assunto ',
      switchTerms: 'Ver Termos de Uso & Licença GNU AGPLv3 →'
    }
  },
  en: {
    revokedNote: 'Consent revoked and local storage data cleared from this browser.',
    acceptedNote: 'Consent recorded. Anonymous telemetry enabled.',
    dataLabel: 'Data Observatory',
    onThisPage: 'On this page',
    terms: {
      toc: ['Free access', 'GNU AGPLv3', 'Non-electoral scope', 'hosts.txt', 'Polus Brand & §7'],
      crumb: 'Terms of use',
      title: 'Terms of Use & License',
      lead: 'Independent, free open-source project distributed under the GNU AGPLv3 public license.',
      updated: 'Last updated: November 2026',
      h1: '01 · About Polus & free access',
      p1: 'Polus is an open educational and scientific instrument for political mapping across the 13 political axes. Every quiz format (39, 52, and 260 items), analytical report, export (PDF/HTML/JSON), and comparative catalog is 100% free with zero paywalls, zero subscriptions, and zero ads.',
      h2: '02 · Open source license & attribution',
      p2: (m) => `Maintained by @${m} as an open-source modification built upon Peacoke/twelve-axes and atsince/12axes. All source code and network derivatives are licensed under GNU AGPLv3.`,
      repoLink: 'Project repository',
      h3: '03 · Scientific-educational & non-electoral disclaimer (Law No. 9.504/1997)',
      p3a: 'Vectors and compatibility scores reflect comparative psychometric modeling from documented sources. Outputs are educational approximations and do not constitute electoral, legal, or partisan advice.',
      p3b: 'Polus is a scientific-educational instrument and does not constitute an electoral poll registered with the Brazilian Superior Electoral Court (TSE) under Art. 33 of Law No. 9.504/1997 and TSE Resolutions; it uses neither probability sampling nor census voter stratification, relying exclusively on voluntary, self-selected participation.',
      p3cBefore: 'Aggregated metrics published on the ',
      p3cMid: ' (',
      p3cAfter: ') measure ideological convergence among voluntary respondents — never voting intentions or election forecasts. Polus explicitly disclaims any political party affiliation, candidate endorsement, or paid electoral advertising (Brazilian Law No. 9.504/1997, Art. 57-C).',
      h4: '04 · Official domain & allowed hostnames (hosts.txt)',
      p4: 'The canonical official domain is https://polus.webglossdev.tech (with 12axes.webglossdev.tech as the official permanent redirect alias). Authorized deployment hostnames are controlled explicitly via hosts.txt to protect origin integrity.',
      h5: '05 · "Polus" Brand, Copyright & GNU AGPLv3 Section 7 Additional Terms',
      p5a: 'Under Brazilian Copyright Law (Law No. 9.610/1998) and Software Law (Law No. 9.609/1998), the original 260-question universal psychometric corpus across the 13 political axes, conjoint trade-offs, pedagogical explanations and analogies, empirical audits, and the Studio Obsidian visual layout are original works authored by @webglossdev.',
      p5b: 'Under GNU AGPLv3 Sections 7(b)–7(e) and unfair-competition / trade-dress law (Brazilian Law No. 9.279/1996, Art. 195), the open-source copyright license does NOT grant permission to use the "Polus" name, logo, canonical domain polus.webglossdev.tech, official permanent redirect alias 12axes.webglossdev.tech, or visual trade dress to endorse, impersonate, or mislead users with altered, biased, or paywalled forks.',
      switchPrivacy: 'Read Privacy Policy (LGPD) →'
    },
    privacy: {
      toc: ['Sensitive Data', 'Telemetry', 'Observatory & TSE', 'Cookies & Retention', 'Rights & DPO'],
      crumb: 'Privacy Policy',
      tag: 'LGPD · ART. 5, 11 & 12',
      title: 'Privacy & Cookie Policy',
      lead: 'Full transparency aligned with Brazil LGPD (Law No. 13.709/2018), Marco Civil da Internet (Law No. 12.965/2014), and international privacy standards.',
      updated: (ver, m) => `Notice version: ${ver} · Maintained by @${m}`,
      statusActive: 'CONSENT ACTIVE (LGPD ART. 18)',
      statusInactive: 'CONSENT NOT GRANTED',
      descActive: 'Anonymous telemetry and preference storage are active in this browser.',
      descInactive: 'No telemetry or non-essential cookies are currently active in this browser.',
      btnRevoke: 'Revoke consent & wipe local data',
      btnAccept: 'Accept privacy terms',
      h1: '01 · Sensitive Political Data & Legal Basis (LGPD Art. 5, II & Art. 11, I)',
      p1: 'Under Brazilian LGPD (Art. 5, II), political opinion is classified as sensitive personal data. Statistical collection only occurs after your specific, prominent prior opt-in consent (Art. 11, I). If you decline, you exit the site without any permanent refusal lock, allowing you to return and reconsider later.',
      h2: '02 · Data collected after opt-in consent',
      items2: [
        ['Quiz outputs & format:', 'vector percentages across the 13 political axes, top compatible matches, chosen variant (39, 52, or 260 items), and optional pre-quiz prediction match delta.'],
        ['Completion time:', 'active completion duration in seconds (paused when the tab is hidden).'],
        ['Device & viewport:', 'device class, OS family, browser family, viewport/screen resolution, and browser language.'],
        ['Approximate location (Marco Civil Art. 7):', 'browser timezone, locale, and coarse edge region headers when present. We never request GPS coordinates or store full raw IP addresses, names, national IDs (CPF), or emails.']
      ],
      h3: '03 · Data Observatory, Anonymization (Art. 12) & Non-Electoral Scope (TSE)',
      p3aBefore: 'Public dashboards on the ',
      p3aMid: ' (',
      p3aAfter: ') operate with irreversible statistical anonymization under LGPD Art. 12, applying a minimum k-anonymity threshold with zero storage of full raw IP addresses, GPS, names, CPF, or emails — compatible with Brazil Marco Civil da Internet (Law No. 12.965/2014, Art. 7).',
      p3bBefore: 'Polus is a scientific-educational instrument and does not constitute an electoral poll registered with the TSE under Art. 33 of Brazilian Law No. 9.504/1997 and TSE Resolutions; it uses neither probability sampling nor census voter stratification, relying exclusively on voluntary, self-selected participation. Aggregated metrics displayed on the ',
      p3bAfter: ' measure ideological convergence among voluntary respondents — never voting intentions or election forecasts — and carry zero political party affiliation, candidate endorsement, or paid electoral advertising (Law No. 9.504/1997, Art. 57-C).',
      h4: '04 · Cookies & local storage',
      thKey: 'Key / Cookie',
      thPurpose: 'Purpose',
      thRetention: 'Retention',
      rows4: [
        ['Stores accepted LGPD notice version.', '180 days or until revoked'],
        ['Preserves in-progress answers across reloads.', '7 days (cleared on submit)'],
        ['Stores optional pre-quiz prediction comparison.', 'Until cleared or revoked'],
        ['UI language & Obsidian theme preference.', 'Local browser preference']
      ],
      h5: '05 · Data Subject Rights (Art. 18) & DPO Contact (Art. 41)',
      p5a: 'We collect zero names, emails, national IDs, or accounts, never sell data, and provide 100% free access without ads. Under LGPD Art. 18, you may confirm processing, access session context, revoke consent, and immediately delete local browser records using the interactive panel above.',
      p5bBefore: 'Pursuant to LGPD Art. 41, the public contact channel for the Data Protection Officer (Encarregado / DPO) is ',
      p5bVia: ' via ',
      p5bIssues: 'GitHub issues',
      p5bEnd: ' (tag/subject ',
      switchTerms: 'Read Terms of Use & GNU AGPLv3 →'
    }
  },
  es: {
    revokedNote: 'Consentimiento revocado y datos locales eliminados de este navegador.',
    acceptedNote: 'Consentimiento registrado. Telemetría anónima habilitada.',
    dataLabel: 'Observatorio de Datos',
    onThisPage: 'En esta página',
    terms: {
      toc: ['Acceso gratuito', 'GNU AGPLv3', 'Alcance no electoral', 'hosts.txt', 'Marca Polus y §7'],
      crumb: 'Términos de uso',
      title: 'Términos de Uso y Licencia',
      lead: 'Proyecto libre, gratuito e independiente distribuido bajo licencia pública GNU AGPLv3.',
      updated: 'Última actualización: Noviembre de 2026',
      h1: '01 · Sobre Polus y acceso gratuito',
      p1: 'Polus es un instrumento educativo y científico abierto para el mapeo político en 13 ejes ortogonales. Todos los formatos de test (39, 52 y 260 preguntas), informes analíticos, exportaciones (PDF/HTML/JSON) y catálogos comparativos son 100% gratuitos, sin muros de pago, suscripciones ni anuncios.',
      h2: '02 · Código abierto y licencia GNU AGPLv3',
      p2: (m) => `Mantenido por @${m} como una modificación original construida sobre Peacoke/twelve-axes y atsince/12axes. Todo el código fuente y sus derivados de red se distribuyen bajo licencia GNU AGPLv3.`,
      repoLink: 'Repositorio del proyecto',
      h3: '03 · Carácter científico-educativo y alcance no electoral (Ley brasileña nº 9.504/1997)',
      p3a: 'Los vectores y compatibilidades reflejan un modelado psicométrico comparativo basado en fuentes documentales. Los resultados son aproximaciones educativas y no constituyen asesoramiento electoral, jurídico ni partidista.',
      p3b: 'Polus es un instrumento científico-educativo y no constituye una encuesta electoral registrada ante el TSE según el art. 33 de la Ley brasileña nº 9.504/1997; no utiliza muestreo probabilístico ni estratificación censal de votantes, basándose exclusivamente en la participación voluntaria.',
      p3cBefore: 'Las métricas agregadas publicadas en el ',
      p3cMid: ' (',
      p3cAfter: ') miden la convergencia ideológica entre participantes voluntarios — nunca intención de voto ni pronósticos electorales — y el proyecto carece de afiliación partidista o propaganda electoral pagada (Ley nº 9.504/1997, art. 57-C).',
      h4: '04 · Dominio oficial y restricción de hosts (hosts.txt)',
      p4: 'El dominio oficial canónico es https://polus.webglossdev.tech (con 12axes.webglossdev.tech como alias oficial permanente). Los dominios autorizados se controlan explícitamente mediante hosts.txt para proteger la integridad de origen.',
      h5: '05 · Marca «Polus», Derechos de Autor y Términos Adicionales (GNU AGPLv3 Sección 7)',
      p5a: 'Conforme a la legislación de propiedad intelectual, el corpus psicométrico inédito de 260 cuestiones universales en 13 ejes, los dilemas conjoint, las explicaciones pedagógicas, las auditorías empíricas y la identidad visual Studio Obsidian son obras originales protegidas de @webglossdev.',
      p5b: 'De acuerdo con las secciones 7(b)–7(e) de GNU AGPLv3, la licencia libre NO autoriza a terceros a usar el nombre «Polus», el logotipo, el dominio polus.webglossdev.tech, el alias 12axes.webglossdev.tech ni la identidad visual para suplantar al proyecto oficial o inducir a error con versiones modificadas o de pago.',
      switchPrivacy: 'Ver Política de Privacidad (LGPD) →'
    },
    privacy: {
      toc: ['Datos sensibles', 'Telemetría', 'Observatorio y TSE', 'Cookies y retención', 'Derechos y DPO'],
      crumb: 'Política de Privacidad',
      tag: 'LGPD · ART. 5, 11 Y 12',
      title: 'Política de Privacidad y Cookies',
      lead: 'Transparencia conforme a la Ley General de Protección de Datos de Brasil (LGPD, Ley 13.709/2018), el Marco Civil de Internet (Ley 12.965/2014) y estándares internacionales.',
      updated: (ver, m) => `Versión del aviso: ${ver} · Mantenido por @${m}`,
      statusActive: 'CONSENTIMIENTO ACTIVO (LGPD ART. 18)',
      statusInactive: 'CONSENTIMIENTO NO OTORGADO',
      descActive: 'La recopilación anónima de métricas y preferencias locales está activa en este navegador.',
      descInactive: 'No hay telemetría ni cookies no esenciales activos en este navegador.',
      btnRevoke: 'Revocar consentimiento y borrar datos locales',
      btnAccept: 'Aceptar términos de privacidad',
      h1: '01 · Datos políticos sensibles y base legal (LGPD Art. 5, II y Art. 11, I)',
      p1: 'Bajo la LGPD (Art. 5, II), las opiniones políticas son datos personales sensibles. La recopilación estadística solo se activa tras tu consentimiento previo e informado (Art. 11, I). Si rechazas, sales del sitio sin bloqueo permanente.',
      h2: '02 · Datos recopilados tras el consentimiento',
      items2: [
        ['Resultados y formato del test:', 'vector porcentual en los 13 ejes políticos, mejores coincidencias, duración elegida (39, 52 o 260 ítems) y resumen opcional de comparación pre-test.'],
        ['Tiempo de respuesta:', 'duración activa en segundos (en pausa si cambias de pestaña).'],
        ['Dispositivo y pantalla:', 'tipo de dispositivo, sistema operativo, navegador, resolución y preferencia de idioma.'],
        ['Ubicación aproximada (Marco Civil Art. 7):', 'zona horaria IANA del navegador, idioma y encabezados regionales aproximados si están disponibles. Nunca solicitamos GPS ni guardamos IP completas, nombre, DNI/CPF o correo.']
      ],
      h3: '03 · Observatorio de Datos, Anonimización (Art. 12) y Alcance No Electoral',
      p3aBefore: 'Los paneles públicos del ',
      p3aMid: ' (',
      p3aAfter: ') operan con anonimización estadística irreversible según el Art. 12 de la LGPD y umbral mínimo de k-anonimato, sin almacenar direcciones IP completas, GPS, nombres ni correos.',
      p3bBefore: 'Polus es un instrumento científico-educativo y no constituye encuesta electoral registrada ante el TSE (Ley brasileña nº 9.504/1997, art. 33). Las métricas agregadas en el ',
      p3bAfter: ' miden convergencia ideológica voluntaria — nunca intención de voto — sin filiación partidista ni propaganda electoral (art. 57-C).',
      h4: '04 · Cookies y almacenamiento local',
      thKey: 'Clave / Cookie',
      thPurpose: 'Finalidad',
      thRetention: 'Conservación',
      rows4: [
        ['Registra la versión aceptada del aviso LGPD.', '180 días o hasta revocar'],
        ['Conserva respuestas en curso si recargas la página.', '7 días (se limpia al finalizar)'],
        ['Guarda tu autopercepción previa para compararla al final.', 'Hasta borrar o revocar'],
        ['Preferencia de idioma y tema visual Obsidian.', 'Local en el navegador']
      ],
      h5: '05 · Derechos del Titular (Art. 18) y Contacto DPO (Art. 41)',
      p5a: 'No recopilamos nombres, correos, documentos ni cuentas, jamás vendemos datos y todo el acceso es gratuito. Según el Art. 18 de la LGPD puedes consultar, revocar tu consentimiento y borrar registros locales en el panel superior.',
      p5bBefore: 'De acuerdo con el Art. 41 de la LGPD, el canal de contacto con el Delegado de Protección de Datos (DPO) es ',
      p5bVia: ' mediante ',
      p5bIssues: 'issues en GitHub',
      p5bEnd: ' (etiqueta ',
      switchTerms: 'Ver Términos de Uso y GNU AGPLv3 →'
    }
  },
  de: {
    revokedNote: 'Einwilligung widerrufen und lokale Browserdaten gelöscht.',
    acceptedNote: 'Einwilligung gespeichert. Anonyme Telemetrie aktiviert.',
    dataLabel: 'Datenobservatorium',
    onThisPage: 'Auf dieser Seite',
    terms: {
      toc: ['Kostenloser Zugang', 'GNU AGPLv3', 'Nicht-Wahlzweck', 'hosts.txt', 'Marke Polus & §7'],
      crumb: 'Nutzungsbedingungen',
      title: 'Nutzungsbedingungen & Lizenz',
      lead: 'Unabhängiges, kostenloses Open-Source-Projekt unter der öffentlichen Lizenz GNU AGPLv3.',
      updated: 'Letzte Aktualisierung: November 2026',
      h1: '01 · Über Polus und kostenlosen Zugang',
      p1: 'Polus ist ein offenes Bildungs- und Wissenschaftsinstrument zur politischen Kartierung über 13 orthogonale Achsen. Alle Testlängen (39, 52 und 260 Fragen), Berichte, Exporte (PDF/HTML/JSON) und Vergleichskataloge sind 100 % kostenlos — ohne Paywalls, Abos oder Werbung.',
      h2: '02 · Open-Source-Lizenz & Urheberschaft (GNU AGPLv3)',
      p2: (m) => `Betreut von @${m} als eigenständige Weiterentwicklung auf Basis von Peacoke/twelve-axes und atsince/12axes. Der gesamte Quellcode sowie abgeleitete Netzwerkdienste stehen unter GNU AGPLv3.`,
      repoLink: 'Projekt-Repository',
      h3: '03 · Wissenschaftlich-pädagogischer Charakter & Ausschluss von Wahlforschung',
      p3a: 'Vektoren und Kompatibilitätswerte beruhen auf vergleichender psychometrischer Modellierung auf Grundlage wissenschaftlicher Quellen und stellen keine Wahlempfehlung oder Rechtsberatung dar.',
      p3b: 'Polus ist ein Bildungs- und Forschungsinstrument und keine amtlich registrierte Wahlumfrage im Sinne von Art. 33 des brasilianischen Gesetzes Nr. 9.504/1997; die Teilnahme erfolgt rein freiwillig ohne repräsentative Wählerstichprobe.',
      p3cBefore: 'Die aggregierten Kennzahlen im ',
      p3cMid: ' (',
      p3cAfter: ') messen ideologische Konvergenz freiwilliger Teilnehmender — niemals Wahlabsichten oder Prognosen — und stehen in keiner Verbindung zu Parteien oder Wahlwerbung (Gesetz Nr. 9.504/1997, Art. 57-C).',
      h4: '04 · Offizielle Domain & Host-Kontrolle (hosts.txt)',
      p4: 'Die offizielle kanonische Domain lautet https://polus.webglossdev.tech (mit 12axes.webglossdev.tech als dauerhaftem Weiterleitungs-Alias). Zugelassene Hosts sind explizit über hosts.txt geschützt.',
      h5: '05 · Marke „Polus“, Urheberrecht & Zusatzbedingungen (GNU AGPLv3 Abschnitt 7)',
      p5a: 'Die originäre psychometrische Fragebogenstruktur (260 universelle Aussagen auf 13 Achsen), Conjoint-Zielkonflikte, pädagogische Erläuterungen, empirische Prüfungen und das Studio-Obsidian-Design sind urheberrechtlich geschützte Eigenwerke von @webglossdev.',
      p5b: 'Gemäß Abschnitt 7(b)–7(e) der GNU AGPLv3 berechtigt die offene Lizenz Dritte NICHT dazu, den Namen „Polus“, das Logo, die Domain polus.webglossdev.tech oder das visuelle Erscheinungsbild für irreführende, veränderte oder kostenpflichtige Klone zu nutzen.',
      switchPrivacy: 'Datenschutzrichtlinie (LGPD) ansehen →'
    },
    privacy: {
      toc: ['Sensible Daten', 'Telemetrie', 'Observatorium & TSE', 'Cookies & Speicherung', 'Rechte & DPO'],
      crumb: 'Datenschutzrichtlinie',
      tag: 'LGPD · ART. 5, 11 & 12',
      title: 'Datenschutz- & Cookie-Richtlinie',
      lead: 'Volle Transparenz gemäß dem brasilianischen Datenschutzgesetz (LGPD Nr. 13.709/2018), dem Marco Civil da Internet (Nr. 12.965/2014) und internationalen Standards.',
      updated: (ver, m) => `Hinweisversion: ${ver} · Betreut von @${m}`,
      statusActive: 'EINWILLIGUNG AKTIV (LGPD ART. 18)',
      statusInactive: 'KEINE EINWILLIGUNG ERTEILT',
      descActive: 'Anonyme Telemetrie und lokale Einstellungen sind in diesem Browser aktiv.',
      descInactive: 'In diesem Browser sind keine Telemetrie oder nicht-essenzielle Cookies aktiv.',
      btnRevoke: 'Einwilligung widerrufen & lokale Daten löschen',
      btnAccept: 'Datenschutzbedingungen akzeptieren',
      h1: '01 · Sensible politische Daten & Rechtsgrundlage (LGPD Art. 5 II & Art. 11 I)',
      p1: 'Nach dem LGPD (Art. 5 II) zählen politische Überzeugungen zu besonders geschützten Daten. Eine statistische Erfassung erfolgt erst nach Ihrer ausdrücklichen Einwilligung (Art. 11 I). Bei Ablehnung erfolgt keine dauerhafte Sperrung.',
      h2: '02 · Welche Daten nach Einwilligung erfasst werden',
      items2: [
        ['Testergebnisse & Format:', 'Prozentvektor über die 13 politischen Achsen, beste Übereinstimmungen, gewähltes Format (39, 52 oder 260 Fragen) und optionaler Erwartungsabgleich.'],
        ['Bearbeitungszeit:', 'aktive Antwortdauer in Sekunden (pausiert bei Tab-Wechsel).'],
        ['Gerät & Bildschirm:', 'Geräteklasse, Betriebssystem, Browserfamilie, Auflösung und Spracheinstellung.'],
        ['Grobe Region (Marco Civil Art. 7):', 'Browser-Zeitzone, Sprache und grobe Regions-Header sofern vorhanden. Wir erheben niemals GPS-Daten, vollständige IP-Adressen, Namen oder E-Mails.']
      ],
      h3: '03 · Datenobservatorium, Anonymisierung (Art. 12) & Nicht-Wahlcharakter',
      p3aBefore: 'Die öffentlichen Statistiken im ',
      p3aMid: ' (',
      p3aAfter: ') arbeiten mit unumkehrbarer statistischer Anonymisierung gemäß LGPD Art. 12 und k-Anonymität ohne Speicherung vollständiger IP-Adressen, GPS, Namen oder E-Mails.',
      p3bBefore: 'Polus ist ein wissenschaftlich-pädagogisches Projekt und keine registrierte Wahlumfrage im Sinne von Art. 33 Gesetz Nr. 9.504/1997. Die Werte im ',
      p3bAfter: ' zeigen freiwillige ideologische Konvergenz — niemals Wahlprognosen oder Parteienwerbung (Art. 57-C).',
      h4: '04 · Cookies & lokaler Browserspeicher',
      thKey: 'Schlüssel / Cookie',
      thPurpose: 'Zweck',
      thRetention: 'Speicherdauer',
      rows4: [
        ['Speichert die akzeptierte Version des Datenschutzhinweises.', '180 Tage oder bis Widerruf'],
        ['Sichert laufende Antworten bei Seiten-Reload.', '7 Tage (bei Abschluss gelöscht)'],
        ['Speichert Ihre Vorab-Selbsteinschätzung für den Endvergleich.', 'Bis zur Löschung oder Widerruf'],
        ['Sprach- und Studio-Obsidian-Designeinstellung.', 'Lokal im Browser']
      ],
      h5: '05 · Betroffenenrechte (Art. 18) & DPO-Kontakt (Art. 41)',
      p5a: 'Wir erheben keine Namen, E-Mails, Ausweisnummern oder Konten und verkaufen niemals Daten. Nach LGPD Art. 18 können Sie Ihre Einwilligung jederzeit widerrufen und lokale Daten über die Schaltfläche oben sofort löschen.',
      p5bBefore: 'Gemäß LGPD Art. 41 erreichen Sie den Datenschutzbeauftragten (DPO) öffentlich über ',
      p5bVia: ' per ',
      p5bIssues: 'GitHub-Issues',
      p5bEnd: ' (Betreff ',
      switchTerms: 'Nutzungsbedingungen & GNU AGPLv3 ansehen →'
    }
  },
  it: {
    revokedNote: 'Consenso revocato e dati locali rimossi da questo browser.',
    acceptedNote: 'Consenso registrato. Telemetria anonima attivata.',
    dataLabel: 'Osservatorio Dati',
    onThisPage: 'In questa pagina',
    terms: {
      toc: ['Accesso gratuito', 'GNU AGPLv3', 'Ambito non elettorale', 'hosts.txt', 'Marchio Polus e §7'],
      crumb: 'Termini d’uso',
      title: 'Termini d’Uso e Licenza',
      lead: 'Progetto indipendente, gratuito e open source distribuito con licenza pubblica GNU AGPLv3.',
      updated: 'Ultimo aggiornamento: Novembre 2026',
      h1: '01 · Il progetto Polus e l’accesso gratuito',
      p1: 'Polus è uno strumento educativo e scientifico aperto di mappatura politica su 13 assi ortogonali. Tutti i test (39, 52 e 260 domande), report analitici, esportazioni (PDF/HTML/JSON) e cataloghi comparativi sono gratuiti al 100%, senza paywall, abbonamenti o pubblicità.',
      h2: '02 · Codice aperto e licenza GNU AGPLv3',
      p2: (m) => `Mantenuto da @${m} come evoluzione originale basata sui progetti pubblici Peacoke/twelve-axes e atsince/12axes. Tutto il codice sorgente e le opere derivate di rete sono rilasciati sotto licenza GNU AGPLv3.`,
      repoLink: 'Repository del progetto',
      h3: '03 · Carattere scientifico-educativo e natura non elettorale (Legge 9.504/1997)',
      p3a: 'I vettori e le compatibilità riflettono una modellazione psicometrica comparativa basata su fonti accademiche e documentali e non costituiscono consulenza elettorale, legale o partitica.',
      p3b: 'Polus è uno strumento educativo-scientifico e non costituisce sondaggio elettorale registrato presso il TSE (Art. 33 della Legge brasiliana 9.504/1997); si basa esclusivamente sulla partecipazione volontaria senza campionamento probabilistico.',
      p3cBefore: 'Le metriche aggregate pubblicate nell’',
      p3cMid: ' (',
      p3cAfter: ') misurano la convergenza ideologica tra rispondenti volontari — mai intenzioni di voto o previsioni elettorali — senza alcuna affiliazione di partito o propaganda (Art. 57-C).',
      h4: '04 · Dominio ufficiale e host autorizzati (hosts.txt)',
      p4: 'Il dominio canonico ufficiale è https://polus.webglossdev.tech (con 12axes.webglossdev.tech come alias di reindirizzamento permanente). Gli host autorizzati sono regolati tramite hosts.txt.',
      h5: '05 · Marchio «Polus», Diritto d’Autore e Termini Aggiuntivi (GNU AGPLv3 Sez. 7)',
      p5a: 'Il corpus psicometrico originale di 260 domande universali su 13 assi, i dilemmi conjoint, le spiegazioni pedagogiche, gli audit empirici e l’identità visiva Studio Obsidian sono opere originali tutelate di @webglossdev.',
      p5b: 'Ai sensi delle sezioni 7(b)–7(e) della GNU AGPLv3, la licenza open source NON autorizza terzi a usare il nome «Polus», il logo, il dominio polus.webglossdev.tech o l’identità visiva per imitare il progetto ufficiale o indurre in errore con versioni alterate o a pagamento.',
      switchPrivacy: 'Vedi Informativa Privacy (LGPD) →'
    },
    privacy: {
      toc: ['Dati sensibili', 'Telemetria', 'Osservatorio e TSE', 'Cookie e conservazione', 'Diritti e DPO'],
      crumb: 'Informativa Privacy',
      tag: 'LGPD · ART. 5, 11 E 12',
      title: 'Informativa su Privacy e Cookie',
      lead: 'Massima trasparenza in linea con la LGPD brasiliana (Legge 13.709/2018), il Marco Civil da Internet (Legge 12.965/2014) e gli standard internazionali.',
      updated: (ver, m) => `Versione avviso: ${ver} · Mantenuto da @${m}`,
      statusActive: 'CONSENSO ATTIVO (LGPD ART. 18)',
      statusInactive: 'CONSENSO NON CONCESSO',
      descActive: 'La raccolta anonima di metriche e preferenze locali è attiva in questo browser.',
      descInactive: 'Nessuna telemetria o cookie non essenziale è attivo in questo browser.',
      btnRevoke: 'Revoca consenso ed elimina dati locali',
      btnAccept: 'Accetta termini sulla privacy',
      h1: '01 · Dati politici sensibili e base giuridica (LGPD Art. 5 II e Art. 11 I)',
      p1: 'Secondo la LGPD (Art. 5 II), le opinioni politiche sono dati personali sensibili. La raccolta statistica avviene solo previo consenso esplicito e informato (Art. 11 I). In caso di rifiuto, l’utente lascia il sito senza alcun blocco permanente.',
      h2: '02 · Dati raccolti dopo il consenso',
      items2: [
        ['Risultati e formato del test:', 'vettore percentuale sui 13 assi politici, principali corrispondenze, formato scelto (39, 52 o 260 domande) e confronto pre-test opzionale.'],
        ['Tempo di completamento:', 'durata attiva in secondi (sospesa al cambio scheda).'],
        ['Dispositivo e schermo:', 'tipo di dispositivo, sistema operativo, browser, risoluzione e lingua.'],
        ['Area geografica approssimativa:', 'fuso orario IANA, lingua e intestazioni regionali approssimative se disponibili. Non richiediamo GPS né salviamo IP completi, nomi o e-mail.']
      ],
      h3: '03 · Osservatorio Dati, Anonimizzazione (Art. 12) e Ambito Non Elettorale',
      p3aBefore: 'Le dashboard pubbliche dell’',
      p3aMid: ' (',
      p3aAfter: ') operano con anonimizzazione statistica irreversibile ai sensi dell’Art. 12 LGPD e soglia minima di k-anonimato, senza archiviare IP completi, GPS, nomi o e-mail.',
      p3bBefore: 'Polus è uno strumento scientifico-educativo e non è un sondaggio elettorale registrato al TSE (Legge 9.504/1997, art. 33). I dati aggregati nell’',
      p3bAfter: ' misurano solo convergenze ideologiche volontarie — mai intenzioni di voto o pubblicità elettorale (art. 57-C).',
      h4: '04 · Cookie e archiviazione locale',
      thKey: 'Chiave / Cookie',
      thPurpose: 'Finalità',
      thRetention: 'Durata',
      rows4: [
        ['Registra la versione accettata dell’avviso LGPD.', '180 giorni o fino a revoca'],
        ['Salva le risposte in corso al ricaricamento.', '7 giorni (rimosso al termine)'],
        ['Conserva la previsione pre-test per il confronto finale.', 'Fino a cancellazione o revoca'],
        ['Preferenza lingua e tema Studio Obsidian.', 'Locale nel browser']
      ],
      h5: '05 · Diritti dell’Interessato (Art. 18) e Contatto DPO (Art. 41)',
      p5a: 'Non raccogliamo nomi, e-mail, codici fiscali o account e non vendiamo dati. Ai sensi dell’Art. 18 LGPD puoi revocare il consenso ed eliminare subito i dati locali dal pannello sopra.',
      p5bBefore: 'Ai sensi dell’Art. 41 LGPD, il contatto pubblico del Responsabile Protezione Dati (DPO) è ',
      p5bVia: ' tramite ',
      p5bIssues: 'GitHub issues',
      p5bEnd: ' (tag/oggetto ',
      switchTerms: 'Vedi Termini d’Uso e GNU AGPLv3 →'
    }
  },
  ru: {
    revokedNote: 'Согласие отозвано, а локальные данные в этом браузере удалены.',
    acceptedNote: 'Согласие сохранено. Анонимная телеметрия включена.',
    dataLabel: 'Обсерватория данных',
    onThisPage: 'На этой странице',
    terms: {
      toc: ['Бесплатный доступ', 'GNU AGPLv3', 'Неэлекторальный статус', 'hosts.txt', 'Бренд Polus и §7'],
      crumb: 'Условия использования',
      title: 'Условия использования и лицензия',
      lead: 'Независимый бесплатный проект с открытым исходным кодом под публичной лицензией GNU AGPLv3.',
      updated: 'Последнее обновление: ноябрь 2026',
      h1: '01 · О проекте Polus и бесплатном доступе',
      p1: 'Polus — открытый образовательно-научный инструмент политического картирования по 13 ортогональным осям. Все форматы теста (39, 52 и 260 вопросов), аналитические отчёты, экспорт (PDF/HTML/JSON) и сравнительные каталоги полностью бесплатны — без пейволлов, подписок и рекламы.',
      h2: '02 · Открытый код и лицензия GNU AGPLv3',
      p2: (m) => `Поддерживается @${m} как оригинальная переработка публичных проектов Peacoke/twelve-axes и atsince/12axes. Весь исходный код и сетевые производные распространяются по лицензии GNU AGPLv3.`,
      repoLink: 'Репозиторий проекта',
      h3: '03 · Научно-образовательный характер и неэлекторальный статус (Закон 9.504/1997)',
      p3a: 'Векторы и проценты совместимости отражают сравнительное психометрическое моделирование по документированным источникам и не являются предвыборной агитацией или юридической рекомендацией.',
      p3b: 'Polus является научно-образовательным инструментом и не представляет собой предвыборный опрос, зарегистрированный в TSE по ст. 33 Закона Бразилии № 9.504/1997; участие полностью добровольное, без вероятностной выборки.',
      p3cBefore: 'Агрегированные показатели в ',
      p3cMid: ' (',
      p3cAfter: ') отражают идеологическое сближение добровольных участников — никогда электоральные рейтинги или прогнозы выборов — без какой-либо партийной агитации (ст. 57-C).',
      h4: '04 · Официальный домен и контроль хостов (hosts.txt)',
      p4: 'Канонический официальный домен — https://polus.webglossdev.tech (а 12axes.webglossdev.tech — официальный постоянный редирект). Разрешённые хосты задаются в hosts.txt.',
      h5: '05 · Бренд «Polus», авторские права и дополнительные условия (GNU AGPLv3, Раздел 7)',
      p5a: 'Оригинальный корпус из 260 универсальных утверждений по 13 осям, конджойнт-дилеммы, учебные пояснения, эмпирический аудит и дизайн Studio Obsidian являются авторской разработкой @webglossdev.',
      p5b: 'Согласно разделам 7(b)–7(e) GNU AGPLv3, открытая лицензия НЕ разрешает третьим лицам использовать название «Polus», логотип, домен polus.webglossdev.tech или фирменный стиль для имитации официального проекта или введения пользователей в заблуждение платными либо искажёнными форками.',
      switchPrivacy: 'Политика конфиденциальности (LGPD) →'
    },
    privacy: {
      toc: ['Чувствительные данные', 'Телеметрия', 'Обсерватория и TSE', 'Cookies и хранение', 'Права и DPO'],
      crumb: 'Политика конфиденциальности',
      tag: 'LGPD · СТ. 5, 11 И 12',
      title: 'Политика конфиденциальности и cookies',
      lead: 'Полная прозрачность в соответствии с Законом Бразилии о защите данных (LGPD № 13.709/2018), Marco Civil da Internet (№ 12.965/2014) и международными стандартами.',
      updated: (ver, m) => `Версия уведомления: ${ver} · Поддержка: @${m}`,
      statusActive: 'СОГЛАСИЕ АКТИВНО (LGPD СТ. 18)',
      statusInactive: 'СОГЛАСИЕ НЕ ДАНО',
      descActive: 'Анонимный сбор метрик и локальные настройки активны в этом браузере.',
      descInactive: 'В этом браузере не собираются ни телеметрия, ни необязательные cookies.',
      btnRevoke: 'Отозвать согласие и удалить локальные данные',
      btnAccept: 'Принять условия конфиденциальности',
      h1: '01 · Политические убеждения как чувствительные данные (LGPD ст. 5 II и ст. 11 I)',
      p1: 'Согласно LGPD (ст. 5 II), политические убеждения относятся к чувствительным персональным данным. Статистический учёт включается только после вашего явного предварительного согласия (ст. 11 I). При отказе постоянная блокировка не сохраняется.',
      h2: '02 · Какие данные собираются после согласия',
      items2: [
        ['Результаты и формат теста:', 'процентный вектор по 13 осям, наиболее близкие совпадения, выбранный вариант (39, 52 или 260 вопросов) и опциональная дельта самооценки.'],
        ['Время прохождения:', 'активное время в секундах (ставится на паузу при переключении вкладки).'],
        ['Устройство и экран:', 'класс устройства, семейство ОС, браузер, разрешение и язык интерфейса.'],
        ['Приблизительный регион:', 'часовой пояс браузера, язык и обобщённые сетевые заголовки. Мы никогда не запрашиваем GPS и не храним полные IP-адреса, имена или e-mail.']
      ],
      h3: '03 · Обсерватория данных, анонимизация (ст. 12) и неэлекторальный статус',
      p3aBefore: 'Публичные графики в ',
      p3aMid: ' (',
      p3aAfter: ') используют необратимую статистическую анонимизацию (LGPD ст. 12) и порог k-анонимности без хранения полных IP-адресов, GPS, имён или почты.',
      p3bBefore: 'Polus — научно-образовательный проект, а не зарегистрированный в TSE предвыборный опрос (Закон 9.504/1997, ст. 33). Метрики в ',
      p3bAfter: ' измеряют лишь добровольное идеологическое сходство без электоральных прогнозов и рекламы (ст. 57-C).',
      h4: '04 · Cookies и локальное хранилище',
      thKey: 'Ключ / Cookie',
      thPurpose: 'Назначение',
      thRetention: 'Срок хранения',
      rows4: [
        ['Хранит принятую версию уведомления LGPD.', '180 дней или до отзыва'],
        ['Сохраняет текущие ответы при перезагрузке страницы.', '7 дней (очищается после отправки)'],
        ['Хранит предварительную самооценку для сравнения в конце.', 'До удаления или отзыва'],
        ['Выбранный язык интерфейса и тема Studio Obsidian.', 'Локально в браузере']
      ],
      h5: '05 · Права субъекта (ст. 18) и контакт DPO (ст. 41)',
      p5a: 'Мы не собираем имена, e-mail, паспорта или аккаунты и никогда не продаём данные. По ст. 18 LGPD вы можете отозвать согласие и немедленно удалить локальные записи кнопкой выше.',
      p5bBefore: 'В соответствии со ст. 41 LGPD публичный канал связи с ответственным за защиту данных (DPO): ',
      p5bVia: ' через ',
      p5bIssues: 'GitHub issues',
      p5bEnd: ' (метка ',
      switchTerms: 'Условия использования и GNU AGPLv3 →'
    }
  },
  fr: {
    revokedNote: 'Consentement révoqué et données locales supprimées de ce navigateur.',
    acceptedNote: 'Consentement enregistré. Télémétrie anonyme activée.',
    dataLabel: 'Observatoire des Données',
    onThisPage: 'Sur cette page',
    terms: {
      toc: ['Accès gratuit', 'GNU AGPLv3', 'Portée non électorale', 'hosts.txt', 'Marque Polus & §7'],
      crumb: 'Conditions d’utilisation',
      title: 'Conditions d’Utilisation & Licence',
      lead: 'Projet libre, gratuit et indépendant distribué sous licence publique GNU AGPLv3.',
      updated: 'Dernière mise à jour : Novembre 2026',
      h1: '01 · À propos de Polus et accès gratuit',
      p1: 'Polus est un instrument éducatif et scientifique ouvert de cartographie politique sur 13 axes orthogonaux. Tous les formats (39, 52 et 260 questions), rapports analytiques, exports (PDF/HTML/JSON) et catalogues comparatifs sont 100 % gratuits, sans paywall, abonnement ni publicité.',
      h2: '02 · Code source ouvert et licence GNU AGPLv3',
      p2: (m) => `Maintenu par @${m} comme modification originale fondée sur les projets publics Peacoke/twelve-axes et atsince/12axes. Tout le code source et ses dérivés réseau sont sous licence GNU AGPLv3.`,
      repoLink: 'Dépôt du projet',
      h3: '03 · Nature scientifique, éducative et non électorale (Loi brésilienne n° 9.504/1997)',
      p3a: 'Les vecteurs et compatibilités reflètent une modélisation psychométrique comparative fondée sur des sources académiques et ne constituent ni un conseil électoral, ni un avis juridique ou partisan.',
      p3b: 'Polus est un outil scientifique et éducatif, et non un sondage électoral déclaré auprès du TSE (art. 33 de la Loi n° 9.504/1997) ; il repose uniquement sur la participation volontaire sans échantillonnage probabiliste.',
      p3cBefore: 'Les indicateurs agrégés affichés sur l’',
      p3cMid: ' (',
      p3cAfter: ') mesurent la convergence idéologique entre participants volontaires — jamais des intentions de vote — sans aucune affiliation partisane ni propagande électorale (art. 57-C).',
      h4: '04 · Domaine officiel et hôtes autorisés (hosts.txt)',
      p4: 'Le domaine officiel canonique est https://polus.webglossdev.tech (avec 12axes.webglossdev.tech comme alias permanent de redirection). Les hôtes autorisés sont contrôlés via hosts.txt.',
      h5: '05 · Marque « Polus », Droits d’Auteur & Conditions Additionnelles (GNU AGPLv3 Art. 7)',
      p5a: 'Le corpus psychométrique original de 260 questions universelles sur 13 axes, les arbitrages conjoints, les explications pédagogiques, les audits empiriques et l’interface Studio Obsidian sont des œuvres originales protégées de @webglossdev.',
      p5b: 'Conformément aux sections 7(b)–7(e) de la GNU AGPLv3, la licence libre N’autorise PAS des tiers à utiliser le nom « Polus », le logo, le domaine polus.webglossdev.tech ou l’habillage visuel pour imiter le projet officiel ou tromper les utilisateurs avec des variantes altérées ou payantes.',
      switchPrivacy: 'Lire la Politique de Confidentialité (LGPD) →'
    },
    privacy: {
      toc: ['Données sensibles', 'Télémétrie', 'Observatoire & TSE', 'Cookies & durée', 'Droits & DPO'],
      crumb: 'Confidentialité',
      tag: 'LGPD · ART. 5, 11 & 12',
      title: 'Politique de Confidentialité & Cookies',
      lead: 'Transparence complète conforme à la LGPD brésilienne (Loi 13.709/2018), au Marco Civil da Internet (Loi 12.965/2014) et aux normes internationales.',
      updated: (ver, m) => `Version de la notice : ${ver} · Maintenu par @${m}`,
      statusActive: 'CONSENTEMENT ACTIF (LGPD ART. 18)',
      statusInactive: 'CONSENTEMENT NON ACCORDÉ',
      descActive: 'La collecte anonyme de statistiques et les préférences locales sont actives dans ce navigateur.',
      descInactive: 'Aucune télémétrie ni cookie non essentiel n’est actif dans ce navigateur.',
      btnRevoke: 'Révoquer le consentement et effacer les données locales',
      btnAccept: 'Accepter les conditions de confidentialité',
      h1: '01 · Données politiques sensibles et base légale (LGPD Art. 5 II & Art. 11 I)',
      p1: 'Selon la LGPD (Art. 5 II), les opinions politiques sont des données personnelles sensibles. La collecte statistique n’est activée qu’après votre consentement explicite (Art. 11 I). En cas de refus, aucun verrou permanent n’est enregistré.',
      h2: '02 · Données collectées après consentement',
      items2: [
        ['Résultats et format du test :', 'vecteur sur les 13 axes politiques, meilleures correspondances, format choisi (39, 52 ou 260 questions) et écart pré-test facultatif.'],
        ['Temps de réponse :', 'durée active en secondes (mise en pause si l’onglet est masqué).'],
        ['Appareil et affichage :', 'type d’appareil, système d’exploitation, navigateur, résolution et langue.'],
        ['Localisation approximative (Marco Civil Art. 7) :', 'fuseau horaire IANA, langue et en-têtes régionaux globaux lorsqu’ils sont présents. Aucun GPS, IP complète, nom ou e-mail n’est conservé.']
      ],
      h3: '03 · Observatoire des Données, Anonymisation (Art. 12) & Portée Non Électorale',
      p3aBefore: 'Les tableaux publics de l’',
      p3aMid: ' (',
      p3aAfter: ') reposent sur une anonymisation statistique irréversible (LGPD Art. 12) et un seuil de k-anonymat, sans stockage d’IP complète, de GPS, de nom ou d’e-mail.',
      p3bBefore: 'Polus est un instrument scientifique et éducatif, et non un sondage électoral déclaré au TSE (Loi 9.504/1997, art. 33). Les métriques de l’',
      p3bAfter: ' mesurent uniquement la convergence idéologique volontaire, sans prévision ni propagande électorale (art. 57-C).',
      h4: '04 · Cookies et stockage local',
      thKey: 'Clé / Cookie',
      thPurpose: 'Finalité',
      thRetention: 'Conservation',
      rows4: [
        ['Enregistre la version acceptée de la notice LGPD.', '180 jours ou jusqu’à révocation'],
        ['Conserve les réponses en cours en cas de rechargement.', '7 jours (effacé à l’envoi)'],
        ['Stocke votre auto-prédiction pré-test pour comparaison finale.', 'Jusqu’à suppression ou révocation'],
        ['Préférence de langue et thème visuel Obsidian.', 'Local dans le navigateur']
      ],
      h5: '05 · Droits des Personnes (Art. 18) & Contact DPO (Art. 41)',
      p5a: 'Nous ne collectons ni noms, ni e-mails, ni pièces d’identité, et ne vendons jamais aucune donnée. Conformément à l’Art. 18 LGPD, vous pouvez révoquer votre consentement et effacer vos données locales via le bouton ci-dessus.',
      p5bBefore: 'Conformément à l’Art. 41 LGPD, le contact public du Délégué à la Protection des Données (DPO) est ',
      p5bVia: ' via ',
      p5bIssues: 'GitHub issues',
      p5bEnd: ' (objet ',
      switchTerms: 'Lire les Conditions d’Utilisation & GNU AGPLv3 →'
    }
  }
};

export function LegalPage({ kind, onBackHome, onSwitchKind }: LegalPageProps) {
  const [accepted, setAccepted] = useState<boolean>(() => getConsentRecord() !== null);
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [activeSec, setActiveSec] = useState<string>('sec-1');
  const lang7 = resolveLang7(LANG);
  const c = LEGAL_COPY[lang7];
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
      setStatusNote(c.revokedNote);
    } else {
      acceptConsent();
      setAccepted(true);
      sendTelemetryEvent('consent_accepted');
      setStatusNote(c.acceptedNote);
    }
  };

  const dataHref = lang7 === 'pt' ? '/dados' : `${base}/data`;
  const dataPathCode = lang7 === 'pt' ? '/dados' : `${base}/data`;
  const dataLabel = c.dataLabel;
  const lgpdIssueUrl = `${NEW_ISSUE_URL}?title=LGPD%20%2F%20Privacidade`;

  if (kind === 'terms') {
    const termsToc = c.terms.toc.map((label, idx) => ({ id: `sec-${idx + 1}`, label }));
    return (
      <main className="ed e-legal" id="conteudo-principal">
        <div className="e-wrap e-legal-wrap">
        <div className="e-legal-head">
          <div className="e-crumb-row">
            <nav className="e-crumb" aria-label="Breadcrumb">
              <button type="button" onClick={onBackHome}>{BREADCRUMB_HOME[LANG]}</button>
              <span aria-hidden="true">/</span>
              <span>{c.terms.crumb}</span>
            </nav>
            <span className="e-crumb-tag">GNU AGPLv3 · OPEN SOURCE</span>
          </div>
          <h1>{c.terms.title}</h1>
            <p className="e-lead">{c.terms.lead}</p>
            <p className="e-legal-updated">{c.terms.updated}</p>
          </div>

          <div className="e-legal-layout">
            <div className="e-legal-body">
              <section className="e-legal-sec" id="sec-1">
                <h2>{c.terms.h1}</h2>
                <p>{c.terms.p1}</p>
              </section>

              <section className="e-legal-sec" id="sec-2">
                <h2>{c.terms.h2}</h2>
                <p>{c.terms.p2(MAINTAINER)}</p>
                <p>
                  <a href={MAINTAINER_URL} target="_blank" rel="noopener noreferrer">
                    GitHub (@{MAINTAINER})
                  </a>{' '}
                  ·{' '}
                  <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
                    {c.terms.repoLink}
                  </a>{' '}
                  ·{' '}
                  <a href={LICENSE_URL} target="_blank" rel="noopener noreferrer">
                    GNU AGPLv3
                  </a>
                </p>
              </section>

              <section className="e-legal-sec" id="sec-3">
                <h2>{c.terms.h3}</h2>
                <p>{c.terms.p3a}</p>
                <p>{c.terms.p3b}</p>
                <p>
                  {c.terms.p3cBefore}
                  <a href={dataHref}>{dataLabel}</a>
                  {c.terms.p3cMid}
                  <code>{dataPathCode}</code>
                  {c.terms.p3cAfter}
                </p>
              </section>

              <section className="e-legal-sec" id="sec-4">
                <h2>{c.terms.h4}</h2>
                <p>{c.terms.p4}</p>
              </section>

              <section className="e-legal-sec" id="sec-5">
                <h2>{c.terms.h5}</h2>
                <p>{c.terms.p5a}</p>
                <p>{c.terms.p5b}</p>
              </section>

              <div className="e-legal-switch">
                <a
                  href={`${base}/privacy`}
                  onClick={(event) => {
                    event.preventDefault();
                    onSwitchKind('privacy');
                  }}
                >
                  {c.terms.switchPrivacy}
                </a>
              </div>
            </div>

            <nav className="e-legal-toc" aria-label={c.onThisPage}>
              <p>{c.onThisPage}</p>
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

  const privacyToc = c.privacy.toc.map((label, idx) => ({ id: `sec-${idx + 1}`, label }));

  return (
    <main className="ed e-legal" id="conteudo-principal">
      <div className="e-wrap e-legal-wrap">
        <div className="e-legal-head">
          <div className="e-crumb-row">
            <nav className="e-crumb" aria-label="Breadcrumb">
              <button type="button" onClick={onBackHome}>{BREADCRUMB_HOME[LANG]}</button>
              <span aria-hidden="true">/</span>
              <span>{c.privacy.crumb}</span>
            </nav>
            <span className="e-crumb-tag">{c.privacy.tag}</span>
          </div>
          <h1>{c.privacy.title}</h1>
          <p className="e-lead">{c.privacy.lead}</p>
          <p className="e-legal-updated">{c.privacy.updated(CONSENT_VERSION, MAINTAINER)}</p>
        </div>

        <div className="e-legal-layout">
          <div className="e-legal-body">
            <div className="e-legal-control">
              <div>
                <span className={accepted ? 'e-legal-status is-on' : 'e-legal-status is-off'}>
                  {accepted ? c.privacy.statusActive : c.privacy.statusInactive}
                </span>
                <p>{accepted ? c.privacy.descActive : c.privacy.descInactive}</p>
                {statusNote && <p className="e-legal-feedback" role="status">{statusNote}</p>}
              </div>
              <button
                type="button"
                className={accepted ? 'e-btn e-btn-ghost e-btn-sm' : 'e-btn e-btn-primary e-btn-sm'}
                onClick={handleToggleConsent}
              >
                {accepted ? c.privacy.btnRevoke : c.privacy.btnAccept}
              </button>
            </div>

            <section className="e-legal-sec" id="sec-1">
              <h2>{c.privacy.h1}</h2>
              <p>{c.privacy.p1}</p>
            </section>

            <section className="e-legal-sec" id="sec-2">
              <h2>{c.privacy.h2}</h2>
              <ul>
                {c.privacy.items2.map(([head, body]) => (
                  <li key={head}>
                    <strong>{head}</strong> {body}
                  </li>
                ))}
              </ul>
            </section>

            <section className="e-legal-sec" id="sec-3">
              <h2>{c.privacy.h3}</h2>
              <p>
                {c.privacy.p3aBefore}
                <a href={dataHref}>{dataLabel}</a>
                {c.privacy.p3aMid}
                <code>{dataPathCode}</code>
                {c.privacy.p3aAfter}
              </p>
              <p>
                {c.privacy.p3bBefore}
                <a href={dataHref}>{dataLabel}</a>
                {c.privacy.p3bAfter}
              </p>
            </section>

            <section className="e-legal-sec" id="sec-4">
              <h2>{c.privacy.h4}</h2>
              <div className="e-legal-table-wrap">
                <table className="e-legal-table">
                  <thead>
                    <tr>
                      <th>{c.privacy.thKey}</th>
                      <th>{c.privacy.thPurpose}</th>
                      <th>{c.privacy.thRetention}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      'open12axes_consent',
                      '12axes-progress',
                      '12axes:self-prediction',
                      '12axes-lang / 12axes:quiz-theme'
                    ].map((storageKey, idx) => (
                      <tr key={storageKey}>
                        <td><code>{storageKey}</code></td>
                        <td>{c.privacy.rows4[idx][0]}</td>
                        <td>{c.privacy.rows4[idx][1]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="e-legal-sec" id="sec-5">
              <h2>{c.privacy.h5}</h2>
              <p>{c.privacy.p5a}</p>
              <p>
                {c.privacy.p5bBefore}
                <a href={MAINTAINER_URL} target="_blank" rel="noopener noreferrer">@{MAINTAINER}</a>
                {c.privacy.p5bVia}
                <a href={lgpdIssueUrl} target="_blank" rel="noopener noreferrer">{c.privacy.p5bIssues}</a>
                {c.privacy.p5bEnd}
                <code>LGPD / Privacidade</code>).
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
                {c.privacy.switchTerms}
              </a>
            </div>
          </div>

          <nav className="e-legal-toc" aria-label={c.onThisPage}>
            <p>{c.onThisPage}</p>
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
