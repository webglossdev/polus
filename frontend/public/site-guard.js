/**
 * Open 12 Axes — Static Catalogue & Policy Host + LGPD Consent Guard
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */
(function () {
  var CONSENT_VERSION = '2026-04-lgpd-v1';
  var CONSENT_KEY = 'open12axes_consent';
  var CONSENT_COOKIE = 'open12axes_consent';
  var NON_ESSENTIAL_KEYS = [
    CONSENT_KEY,
    '12axes-progress',
    '12axes-last-result',
    '12axes-answer-history-v1',
    '12axes:self-prediction',
    '12axes:paywall',
    '12axes:telemetry-session',
    '12axes:national-country',
    '12axes:user-country',
    '12axes-government-swaps',
    '12axes-government-picks',
    '12axes:buyer-email'
  ];
  var FALLBACK_HOSTS = [
    'localhost',
    '127.0.0.1',
    '[::1]',
    'polus.webglossdev.tech',
    'www.polus.webglossdev.tech',
    'open-12axes.org',
    'www.open-12axes.org',
    '*.open-12axes.org',
    'webglossdev.github.io',
    '12axes.webglossdev.tech'
  ];

  function parseHosts(text) {
    var rules = [];
    String(text || '').split(/\r?\n/).forEach(function (line) {
      var clean = line.replace(/#.*$/, '').trim();
      if (!clean) return;
      clean.split(/\s+/).forEach(function (tok) {
        var r = tok.trim().toLowerCase().replace(/\.+$/, '');
        if (r && rules.indexOf(r) === -1) rules.push(r);
      });
    });
    return rules;
  }

  function hostAllowed(hostInput, rules) {
    var raw = String(hostInput || '').trim().toLowerCase();
    var host = raw;
    var hostPort = raw;
    if (raw.charAt(0) === '[') {
      var end = raw.indexOf(']');
      if (end !== -1) {
        host = raw.slice(0, end + 1);
      }
    } else if (raw.indexOf(':') !== -1) {
      host = raw.split(':')[0];
    }
    host = host.replace(/\.+$/, '');
    if (!host) return false;
    for (var i = 0; i < rules.length; i++) {
      var r = rules[i];
      if (r === '*') return true;
      var hasPort = r.charAt(0) === '[' ? r.indexOf(']:') !== -1 : r.indexOf(':') !== -1;
      if (hasPort) {
        if (hostPort === r) return true;
      } else if (r.indexOf('*.') === 0) {
        var suffix = r.slice(1);
        if (host.length > suffix.length && host.slice(-suffix.length) === suffix) return true;
      } else if (host === r) {
        return true;
      }
    }
    return false;
  }

  function renderBlockedHost(hostname) {
    var root = document.createElement('div');
    root.style.cssText = 'position:fixed;inset:0;z-index:999999;background:#050608;color:#F5F7FA;display:grid;place-items:center;padding:24px;font-family:Manrope,system-ui,sans-serif';
    var box = document.createElement('div');
    box.style.cssText = 'max-width:520px;width:100%;border:1px solid rgba(255,255,255,.14);background:#0A0C12;padding:32px';
    box.innerHTML =
      '<p style="font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:#C87A72;font-weight:700;margin:0 0 12px">HTTP 403 · hosts.txt</p>' +
      '<h1 style="font-size:24px;margin:0 0 10px">Domínio não autorizado</h1>' +
      '<p style="margin:0;color:#9EA6B6;line-height:1.6;font-size:14px">O endereço <code style="color:#F5F7FA;background:rgba(255,255,255,.06);padding:2px 6px">' +
      String(hostname).replace(/[<>&"]/g, '') +
      '</code> não está liberado em <code>hosts.txt</code>.</p>';
    root.appendChild(box);
    document.body.innerHTML = '';
    document.body.appendChild(root);
  }

  function getCookie(name) {
    var m = document.cookie.match(new RegExp('(?:^|;\\s*)' + name + '=([^;]*)'));
    if (!m) return null;
    try {
      return decodeURIComponent(m[1]);
    } catch (e) {
      return null;
    }
  }

  function hasConsent() {
    try {
      var raw = window.localStorage.getItem(CONSENT_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.status === 'accepted' && parsed.version === CONSENT_VERSION) return true;
      }
    } catch (e) {}
    return getCookie(CONSENT_COOKIE) === CONSENT_VERSION;
  }

  function emitConsentChange() {
    try {
      if (typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
        window.dispatchEvent(new CustomEvent('12axes:consent-changed'));
      }
    } catch (e) {}
  }

  function clearData() {
    NON_ESSENTIAL_KEYS.forEach(function (k) {
      try { window.localStorage.removeItem(k); } catch (e) {}
      try { window.sessionStorage.removeItem(k); } catch (e) {}
    });
    try {
      var ls = window.localStorage;
      if (ls && typeof ls.length === 'number' && typeof ls.key === 'function') {
        var extraKeys = [];
        for (var i = 0; i < ls.length; i++) {
          var key = ls.key(i);
          if (key && key.indexOf('12axes:entitlement:') === 0) extraKeys.push(key);
        }
        extraKeys.forEach(function (k) { ls.removeItem(k); });
      }
    } catch (e) {}
    var sec = window.location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = CONSENT_COOKIE + '=; Path=/; SameSite=Lax; Max-Age=0' + sec;
    emitConsentChange();
  }

  function acceptConsent() {
    var rec = { status: 'accepted', version: CONSENT_VERSION, acceptedAt: new Date().toISOString() };
    try { window.localStorage.setItem(CONSENT_KEY, JSON.stringify(rec)); } catch (e) {}
    var sec = window.location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = CONSENT_COOKIE + '=' + encodeURIComponent(CONSENT_VERSION) + '; Path=/; SameSite=Lax; Max-Age=15552000' + sec;
    emitConsentChange();
  }

  function declineAndExit() {
    clearData();
    var target = 'about:blank';
    try {
      if (document.referrer) {
        var u = new URL(document.referrer);
        if ((u.protocol === 'http:' || u.protocol === 'https:') && u.origin !== window.location.origin) {
          target = u.href;
        }
      }
    } catch (e) {}
    try { window.location.replace(target); } catch (e) {}
  }

  function sendPageBeacon(eventName) {
    if (!hasConsent()) return;
    var ua = navigator.userAgent || '';
    var type = /iPad|Tablet|(Android(?!.*Mobile))/i.test(ua) ? 'tablet' : (/Mobile|iPhone|Android/i.test(ua) ? 'mobile' : 'desktop');
    var tz = 'UTC';
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch (e) {}
    var body = JSON.stringify({
      event: eventName || 'page_view',
      consentAccepted: true,
      consentVersion: CONSENT_VERSION,
      path: window.location.pathname || '/',
      lang: document.documentElement.lang || 'pt-BR',
      device: {
        type: type,
        os: /Windows/i.test(ua) ? 'Windows' : /Mac/i.test(ua) ? 'macOS' : /Android/i.test(ua) ? 'Android' : /iPhone|iPad/i.test(ua) ? 'iOS' : /Linux/i.test(ua) ? 'Linux' : 'Other',
        browser: /Edg\//i.test(ua) ? 'Edge' : /Firefox\//i.test(ua) ? 'Firefox' : /Chrome\//i.test(ua) ? 'Chrome' : /Safari\//i.test(ua) ? 'Safari' : 'Other',
        viewport: window.innerWidth + 'x' + window.innerHeight,
        screen: (screen.width || 0) + 'x' + (screen.height || 0),
        touch: (navigator.maxTouchPoints || 0) > 0,
        language: navigator.language || 'pt-BR'
      },
      location: { timezone: tz, locale: navigator.language || 'pt-BR' }
    });
    try {
      if (navigator.sendBeacon) {
        if (navigator.sendBeacon('/api/telemetry', new Blob([body], { type: 'application/json' }))) return;
      }
      fetch('/api/telemetry', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: body, keepalive: true }).catch(function () {});
    } catch (e) {}
  }

  function injectConsentUi() {
    var path = (window.location.pathname || '/').replace(/\.html$/, '').replace(/\/+$/, '') || '/';
    var isLegal = /^\/(?:(?:en|es|de|it|ru|fr)\/)?(?:privacy|terms)$/.test(path);
    var lang = (document.documentElement.lang || 'pt').slice(0, 2);
    var isPt = lang === 'pt';
    var privacyHref = (lang && lang !== 'pt' && /^(en|es|de|it|ru|fr)$/.test(lang) ? '/' + lang : '') + '/privacy';

    var revokeHost = document.getElementById('privacy-consent-controls');
    if (revokeHost) {
      function renderRevokeBox() {
        var ok = hasConsent();
        revokeHost.innerHTML =
          '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px;padding:18px 20px;border:1px solid rgba(255,255,255,.14);border-radius:8px;background:#0D1018;margin-top:20px">' +
          '<div><p style="margin:0 0 4px;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:' + (ok ? '#56D6C4' : '#C87A72') + ';font-weight:700">' +
          (isPt ? (ok ? 'CONSENTIMENTO ATIVO (LGPD Art. 18)' : 'SEM CONSENTIMENTO ATIVO') : (ok ? 'ACTIVE CONSENT (LGPD Art. 18)' : 'NO ACTIVE CONSENT')) +
          '</p><p style="margin:0;font-size:14px;color:#9EA6B6">' +
          (isPt
            ? (ok ? 'Você aceitou a coleta anônima e cookies essenciais.' : 'Nenhum cookie ou evento analítico está ativo no momento.')
            : (ok ? 'You accepted anonymous telemetry and essential storage.' : 'No analytics cookie or telemetry event is currently active.')) +
          '</p></div>' +
          '<button id="sg-toggle-consent" type="button" style="cursor:pointer;padding:10px 18px;border-radius:6px;font:600 13.5px Manrope,system-ui,sans-serif;border:1px solid ' +
          (ok ? '#C87A72' : '#F5F7FA') + ';background:' + (ok ? 'transparent' : '#F5F7FA') + ';color:' + (ok ? '#ECA9A2' : '#050608') + '">' +
          (ok ? (isPt ? 'Revogar consentimento e apagar dados locais' : 'Revoke consent and clear local data') : (isPt ? 'Aceitar agora' : 'Accept now')) +
          '</button></div>';
        var btn = document.getElementById('sg-toggle-consent');
        if (btn) {
          btn.addEventListener('click', function () {
            if (hasConsent()) clearData();
            else { acceptConsent(); sendPageBeacon('consent_accepted'); }
            renderRevokeBox();
          });
        }
      }
      renderRevokeBox();
    }

    if (hasConsent()) {
      sendPageBeacon('page_view');
      return;
    }

    if (isLegal) {
      return;
    }

    var termsHref = (lang && lang !== 'pt' && /^(en|es|de|it|ru|fr)$/.test(lang) ? '/' + lang : '') + '/terms';
    var host = document.createElement('div');
    host.id = 'lgpd-consent-gate';
    host.style.cssText = 'position:fixed;left:16px;right:16px;bottom:16px;z-index:99980;display:flex;justify-content:center;pointer-events:none;font-family:Manrope,system-ui,sans-serif';
    host.innerHTML =
      '<div role="region" aria-live="polite" aria-labelledby="sg-consent-title" style="pointer-events:auto;max-width:980px;width:100%;background:rgba(10,12,18,.96);border:1px solid rgba(255,255,255,.18);border-radius:10px;backdrop-filter:blur(16px);box-shadow:0 24px 64px rgba(0,0,0,.85);color:#F5F7FA;padding:14px 18px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px">' +
      '<div style="flex:1 1 320px;min-width:0">' +
      '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin-bottom:5px">' +
      '<b id="sg-consent-title" style="font-size:13.5px;color:#F5F7FA">' + (isPt ? 'Polus · Privacidade & LGPD' : 'Polus · Privacy & LGPD') + '</b>' +
      '<span style="font:500 10px ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.08em;color:#A6B5C9">' + (isPt ? 'LEI Nº 13.709/2018 · ART. 5º & 11º' : 'LGPD ART. 5, II · ART. 11, I') + '</span>' +
      '</div>' +
      '<p style="margin:0 0 6px;font-size:12.5px;color:#C8D2E3;line-height:1.45">' +
      (isPt
        ? 'Opiniões políticas são dados sensíveis. Nada é coletado antes do seu aceite. Ao aceitar, salvamos resultados estatísticos anônimos do quiz, formato, tempo, dispositivo e região aproximada (sem nome, e-mail, CPF ou GPS).'
        : 'Political opinions are sensitive data. Nothing is collected before your consent. By accepting, we save anonymous quiz statistics, format, time, device info, and approximate region (no name, email, or GPS).') +
      '</p>' +
      '<p style="margin:0;font-size:12px;color:#9EA6B6">' +
      '<a href="' + privacyHref + '" style="color:#F5F7FA;text-decoration:underline;text-underline-offset:3px">' + (isPt ? 'Política de Privacidade →' : 'Privacy Policy →') + '</a>' +
      ' · ' +
      '<a href="' + termsHref + '" style="color:#F5F7FA;text-decoration:underline;text-underline-offset:3px">' + (isPt ? 'Termos de Uso →' : 'Terms of Use →') + '</a>' +
      '</p>' +
      '</div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:8px;flex:none">' +
      '<button id="sg-decline" type="button" style="cursor:pointer;padding:9px 14px;background:transparent;color:#C5CBD8;border:1px solid rgba(255,255,255,.22);border-radius:6px;font:600 13px Manrope,system-ui,sans-serif">' + (isPt ? 'Recusar e sair' : 'Decline & leave') + '</button>' +
      '<button id="sg-accept" type="button" style="cursor:pointer;padding:9px 16px;background:#F5F7FA;color:#050608;border:1px solid #F5F7FA;border-radius:6px;font:700 13px Manrope,system-ui,sans-serif">' + (isPt ? 'Aceitar e continuar' : 'Accept & continue') + '</button>' +
      '</div></div>';
    document.body.appendChild(host);
    document.getElementById('sg-accept').addEventListener('click', function () {
      acceptConsent();
      host.remove();
      sendPageBeacon('consent_accepted');
    });
    document.getElementById('sg-decline').addEventListener('click', declineAndExit);
  }

  function boot() {
    var currentHost = window.location.host || window.location.hostname || '';
    fetch('/hosts.txt', { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.text() : ''; })
      .then(function (txt) {
        var rules = parseHosts(txt);
        if (!rules.length) rules = FALLBACK_HOSTS;
        if (!hostAllowed(currentHost, rules)) {
          renderBlockedHost(window.location.hostname || currentHost);
          return;
        }
        injectConsentUi();
      })
      .catch(function () {
        if (!hostAllowed(currentHost, FALLBACK_HOSTS)) {
          renderBlockedHost(window.location.hostname || currentHost);
          return;
        }
        injectConsentUi();
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
