/**
 * Open 12 Axes — Consented Anonymous Product & Research Telemetry
 * SPDX-License-Identifier: AGPL-3.0-or-later
 *
 * Strictly gated behind explicit LGPD opt-in consent (`hasConsent()`).
 * Collects zero PII (no name, e-mail, raw IP, or GPS): only quiz outcomes,
 * quiz format, active duration, device/viewport metadata, and timezone/locale.
 */

import { LANG } from '../i18n';
import type { QuizResult, QuizVariant } from '../types/quiz';
import { CONSENT_VERSION, hasConsent } from './consent';
import type { SelfPredictionEvaluation } from './selfPrediction';

export type TelemetryEventName =
  | 'session_start'
  | 'page_view'
  | 'consent_accepted'
  | 'quiz_start'
  | 'quiz_complete';

export interface TelemetryDeviceInfo {
  type: 'mobile' | 'tablet' | 'desktop';
  os: string;
  browser: string;
  viewport: string;
  screen: string;
  touch: boolean;
  language: string;
}

export interface TelemetryLocationInfo {
  timezone: string;
  locale: string;
}

export interface TelemetryPayload {
  event: TelemetryEventName;
  consentAccepted: true;
  consentVersion: string;
  path: string;
  lang: string;
  variant?: QuizVariant;
  durationSeconds?: number;
  device: TelemetryDeviceInfo;
  location: TelemetryLocationInfo;
  quizResult?: {
    topIdeologyId: string;
    topCategory: string;
    topCompatibility: number;
    topCountryId: string;
    topPersonalityId: string;
    axes: Array<{ axisId: string; leftPercent: number }>;
  };
  selfPrediction?: {
    declaredIdeologyId?: string;
    declaredCompatibility?: number;
    likedPersonalityCount: number;
  };
}

const SESSION_FLAG = '12axes:telemetry-session';

function detectDeviceType(): 'mobile' | 'tablet' | 'desktop' {
  if (typeof window === 'undefined') return 'desktop';
  const ua = navigator.userAgent || '';
  if (/iPad|Tablet|PlayBook|Silk|(Android(?!.*Mobile))/i.test(ua)) return 'tablet';
  if (/Mobile|iPhone|iPod|Android|BlackBerry|IEMobile|Opera Mini/i.test(ua)) return 'mobile';
  if (window.innerWidth <= 720) return 'mobile';
  if (window.innerWidth <= 1024 && (navigator.maxTouchPoints ?? 0) > 0) return 'tablet';
  return 'desktop';
}

function detectOS(): string {
  if (typeof navigator === 'undefined') return 'unknown';
  const ua = navigator.userAgent || '';
  if (/Windows NT/i.test(ua)) return 'Windows';
  if (/Mac OS X|Macintosh/i.test(ua) && !/iPhone|iPad/i.test(ua)) return 'macOS';
  if (/Android/i.test(ua)) return 'Android';
  if (/iPhone|iPad|iPod/i.test(ua)) return 'iOS';
  if (/Linux/i.test(ua)) return 'Linux';
  return 'Other';
}

function detectBrowser(): string {
  if (typeof navigator === 'undefined') return 'unknown';
  const ua = navigator.userAgent || '';
  if (/Edg\//i.test(ua)) return 'Edge';
  if (/OPR\/|Opera/i.test(ua)) return 'Opera';
  if (/Firefox\//i.test(ua)) return 'Firefox';
  if (/Chrome\//i.test(ua) && !/Edg\//i.test(ua)) return 'Chrome';
  if (/Safari\//i.test(ua) && !/Chrome\//i.test(ua)) return 'Safari';
  return 'Other';
}

export function collectClientContext(): {
  device: TelemetryDeviceInfo;
  location: TelemetryLocationInfo;
} {
  if (typeof window === 'undefined') {
    return {
      device: {
        type: 'desktop',
        os: 'unknown',
        browser: 'unknown',
        viewport: '0x0',
        screen: '0x0',
        touch: false,
        language: 'pt-BR'
      },
      location: {
        timezone: 'UTC',
        locale: 'pt-BR'
      }
    };
  }

  let timezone = 'UTC';
  try {
    timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    timezone = 'UTC';
  }

  const locale = navigator.language || LANG;
  return {
    device: {
      type: detectDeviceType(),
      os: detectOS(),
      browser: detectBrowser(),
      viewport: `${window.innerWidth}x${window.innerHeight}`,
      screen: `${window.screen?.width ?? 0}x${window.screen?.height ?? 0}`,
      touch: (navigator.maxTouchPoints ?? 0) > 0,
      language: locale
    },
    location: {
      timezone,
      locale
    }
  };
}

export function sendTelemetryEvent(
  event: TelemetryEventName,
  extra?: {
    variant?: QuizVariant;
    durationSeconds?: number;
    result?: QuizResult;
    selfPredictionEvaluation?: SelfPredictionEvaluation | null;
  }
): void {
  if (typeof window === 'undefined' || !hasConsent()) return;

  const { device, location } = collectClientContext();
  const res = extra?.result;
  const pred = extra?.selfPredictionEvaluation;

  const payload: TelemetryPayload = {
    event,
    consentAccepted: true,
    consentVersion: CONSENT_VERSION,
    path: window.location.pathname || '/',
    lang: LANG,
    variant: extra?.variant,
    durationSeconds: extra?.durationSeconds,
    device,
    location,
    quizResult: res
      ? {
          topIdeologyId: res.topMatch.ideologyId,
          topCategory: res.topMatch.category,
          topCompatibility: res.topMatch.compatibility,
          topCountryId: res.topCountryMatch.countryId,
          topPersonalityId: res.topPersonalityMatch.personalityId,
          axes: res.axes.map((a) => ({ axisId: a.axisId, leftPercent: a.leftPercent }))
        }
      : undefined,
    selfPrediction: pred
      ? {
          declaredIdeologyId: pred.ideologyComparison?.declaredIdeologyId,
          declaredCompatibility: pred.ideologyComparison?.compatibility,
          likedPersonalityCount: pred.personalityComparisons.length
        }
      : undefined
  };

  const body = JSON.stringify(payload);
  try {
    if (typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([body], { type: 'application/json' });
      const queued = navigator.sendBeacon('/api/telemetry', blob);
      if (queued) return;
    }
    void fetch('/api/telemetry', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Consent-Version': CONSENT_VERSION
      },
      body,
      keepalive: true
    }).catch(() => {});
  } catch {
    // Telemetria nunca pode interferir na experiência do quiz
  }
}

export function trackConsentedSessionStart(): void {
  if (typeof window === 'undefined' || !hasConsent()) return;
  try {
    if (window.sessionStorage?.getItem(SESSION_FLAG) === '1') return;
    window.sessionStorage?.setItem(SESSION_FLAG, '1');
  } catch {
    // segue sem sessionStorage
  }
  sendTelemetryEvent('session_start');
}
