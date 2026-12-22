'use client';

import { useEffect } from 'react';

/**
 * Registers /sw.js in production only, on a secure context (HTTPS or localhost).
 * Registration is best-effort: failures are swallowed so a blocked or unsupported
 * service worker can never crash or spam the UI.
 */
export function ServiceWorkerRegistrar() {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production') return;
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;

    const { protocol, hostname } = window.location;
    const isLocalhost = hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '[::1]';
    if (protocol !== 'https:' && !isLocalhost) return;

    let cancelled = false;

    const promoteWaitingWorker = (registration: ServiceWorkerRegistration) => {
      if (registration.waiting) {
        registration.waiting.postMessage({ type: 'SKIP_WAITING' });
      }
    };

    const register = () => {
      if (cancelled) return;

      navigator.serviceWorker
        .register('/sw.js', { scope: '/' })
        .then((registration) => {
          if (cancelled) return;

          if (registration.waiting && navigator.serviceWorker.controller) {
            promoteWaitingWorker(registration);
          }

          registration.addEventListener('updatefound', () => {
            const installing = registration.installing;
            if (!installing) return;

            installing.addEventListener('statechange', () => {
              if (installing.state === 'installed' && navigator.serviceWorker.controller) {
                promoteWaitingWorker(registration);
              }
            });
          });
        })
        .catch(() => {
          // Service workers are an enhancement; never surface registration errors to the UI.
        });
    };

    if (document.readyState === 'complete') {
      register();
    } else {
      window.addEventListener('load', register, { once: true });
    }

    return () => {
      cancelled = true;
      window.removeEventListener('load', register);
    };
  }, []);

  return null;
}
