'use client';
import { useEffect } from 'react';
import * as Sentry from '@sentry/browser';

const SENTRY_DSN =
  'https://acae9d7c16627d0b7371ffc8a9e5ceba@o4512595538608128.ingest.de.sentry.io/4512595540574288';

let sentryInitialized = false;

export function initSentryClient() {
  if (sentryInitialized || typeof window === 'undefined') return;
  sentryInitialized = true;
  Sentry.init({
    dsn: SENTRY_DSN,
    tracesSampleRate: 0.2,
    environment: process.env.NODE_ENV || 'production',
  });
}

export function SentryInit() {
  useEffect(() => {
    initSentryClient();
  }, []);
  return null;
}
