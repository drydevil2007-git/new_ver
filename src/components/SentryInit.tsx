'use client';

import { useEffect } from 'react';
import * as Sentry from '@sentry/browser';

const SENTRY_DSN =
  'https://acae9d7c16627d0b7371ffc8a9e5ceba@o4512595538608128.ingest.de.sentry.io/4512595540574288';
const CLARITY_ID = 'zsj767qxxh';
const CONSENT_KEY = 'dy_privacy_consent';

type ClarityFunction = ((...args: unknown[]) => void) & { q?: unknown[][] };
type ClarityWindow = Window & { clarity?: ClarityFunction };

let sentryInitialized = false;
let clarityInitialized = false;

function hasOptionalTelemetryConsent(): boolean {
  try {
    return window.localStorage.getItem(CONSENT_KEY) === 'accepted';
  } catch {
    return false;
  }
}

export function initSentryClient() {
  if (sentryInitialized || typeof window === 'undefined' || !hasOptionalTelemetryConsent()) return;
  sentryInitialized = true;
  Sentry.init({
    dsn: SENTRY_DSN,
    tracesSampleRate: 0.2,
    environment: process.env.NODE_ENV || 'production',
  });
}

function initClarityClient() {
  if (clarityInitialized || typeof window === 'undefined' || !hasOptionalTelemetryConsent()) return;
  const clarityWindow = window as ClarityWindow;
  if (!clarityWindow.clarity) {
    const clarity: ClarityFunction = (...args: unknown[]) => {
      clarity.q = clarity.q || [];
      clarity.q.push(args);
    };
    clarityWindow.clarity = clarity;
  }

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.clarity.ms/tag/${CLARITY_ID}`;
  script.dataset.dyClarity = 'true';
  document.head.appendChild(script);
  clarityInitialized = true;
}

export function SentryInit() {
  useEffect(() => {
    const initializeIfAllowed = () => {
      if (!hasOptionalTelemetryConsent()) return;
      initSentryClient();
      initClarityClient();
    };

    initializeIfAllowed();
    window.addEventListener('dy-privacy-consent-changed', initializeIfAllowed);
    return () => window.removeEventListener('dy-privacy-consent-changed', initializeIfAllowed);
  }, []);

  return null;
}
