'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';

function subscribeToOnlineStatus(callback: () => void) {
  window.addEventListener('online', callback);
  window.addEventListener('offline', callback);
  return () => {
    window.removeEventListener('online', callback);
    window.removeEventListener('offline', callback);
  };
}

function getOnlineSnapshot() {
  return navigator.onLine;
}

function getOnlineServerSnapshot() {
  // Assume online for the server render so the static HTML never contains the banner.
  return true;
}

/**
 * Tiny, hydration-safe banner shown only while the browser reports being offline.
 * Dismissing hides it until connectivity comes back and is lost again.
 */
export function OfflineBanner() {
  const isOnline = useSyncExternalStore(subscribeToOnlineStatus, getOnlineSnapshot, getOnlineServerSnapshot);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (isOnline) setDismissed(false);
  }, [isOnline]);

  if (isOnline || dismissed) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      dir="rtl"
      className="pointer-events-none fixed inset-x-0 top-3 z-[90] flex justify-center px-3"
    >
      <div className="pointer-events-auto flex max-w-xl items-center gap-2 rounded-full border border-amber-300/80 bg-amber-50/95 px-3 py-1.5 text-[11px] font-bold text-amber-950 shadow-lg backdrop-blur dark:border-amber-400/30 dark:bg-amber-950/90 dark:text-amber-100">
        <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-amber-500" />
        <span className="leading-relaxed">آفلاین هستید — صفحات ذخیره‌شده همچنان در دسترس‌اند</span>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="بستن پیام آفلاین"
          className="shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold text-amber-900 transition-colors hover:bg-amber-200/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600 dark:text-amber-100 dark:hover:bg-amber-900"
        >
          بستن
        </button>
      </div>
    </div>
  );
}
