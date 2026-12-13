'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import * as Sentry from '@sentry/browser';
import { initSentryClient } from '@/components/SentryInit';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[DaneshYar Route Error]:', error);
    initSentryClient();
    Sentry.captureException(error);
  }, [error]);

  return (
    <div
      dir="rtl"
      className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-5"
    >
      <div className="max-w-md w-full rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 text-center space-y-4 shadow-xl">
        <div className="w-12 h-12 mx-auto rounded-2xl bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center text-xl font-black">
          !
        </div>
        <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
          اختلال موقت در بارگذاری صفحه
        </h2>
        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          {error?.message || 'اتصال شبکه یا بارگذاری این بخش با خطا مواجه شد. می‌توانید دوباره تلاش کنید.'}
        </p>
        <div className="flex items-center justify-center gap-2 pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold cursor-pointer"
          >
            تلاش مجدد
          </button>
          <Link
            href="/"
            className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            بازگشت به خانه
          </Link>
        </div>
      </div>
    </div>
  );
}
