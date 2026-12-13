'use client';

import React, { useEffect, useState } from 'react';

const CONSENT_KEY = 'dy_privacy_consent';

type ConsentChoice = 'unset' | 'accepted' | 'rejected';

export const PrivacyConsentBanner: React.FC = () => {
  const [choice, setChoice] = useState<ConsentChoice>('unset');
  const [lang, setLang] = useState<'fa' | 'en'>('fa');

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CONSENT_KEY);
      if (saved === 'accepted' || saved === 'rejected') setChoice(saved);
    } catch {
      // Leave optional telemetry disabled if storage is unavailable.
    }

    const syncLanguage = () => setLang(document.documentElement.lang.toLowerCase().startsWith('en') ? 'en' : 'fa');
    syncLanguage();
    const observer = new MutationObserver(syncLanguage);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    return () => observer.disconnect();
  }, []);

  const saveChoice = (next: Exclude<ConsentChoice, 'unset'>) => {
    try {
      window.localStorage.setItem(CONSENT_KEY, next);
    } catch {
      // The telemetry loader also checks this key, so it stays off if saving fails.
      setChoice('rejected');
      return;
    }
    setChoice(next);
    window.dispatchEvent(new Event('dy-privacy-consent-changed'));
  };

  if (choice !== 'unset') return null;

  const isEnglish = lang === 'en';
  return (
    <aside
      role="region"
      aria-label={isEnglish ? 'Optional analytics preferences' : 'تنظیم رضایت تحلیل‌گری اختیاری'}
      className="fixed inset-x-3 bottom-3 z-[100] mx-auto max-w-3xl rounded-2xl border border-slate-300 bg-white p-4 shadow-2xl dark:border-slate-700 dark:bg-slate-900 sm:inset-x-6 sm:p-5"
      dir={isEnglish ? 'ltr' : 'rtl'}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-2xl">
          <p className="text-sm font-bold text-slate-900 dark:text-white">
            {isEnglish ? 'Your privacy choices' : 'انتخاب با شماست'}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            {isEnglish
              ? 'Optional usage analytics (Microsoft Clarity) and error/performance diagnostics (Sentry) stay off unless you allow them. Sign-in and essential app settings still work either way.'
              : 'تحلیل استفاده (Microsoft Clarity) و گزارش خطا و عملکرد (Sentry) اختیاری‌اند و تا وقتی اجازه ندهید خاموش می‌مانند. ورود و تنظیمات ضروری برنامه در هر دو حالت کار می‌کنند.'}{' '}
            <a href="/privacy.html#optional-analytics" className="font-semibold text-sky-700 underline underline-offset-2 dark:text-sky-300">
              {isEnglish ? 'Privacy details' : 'جزئیات حریم خصوصی'}
            </a>
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <button
            type="button"
            onClick={() => saveChoice('accepted')}
            className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-bold text-white hover:bg-slate-700 dark:bg-amber-300 dark:text-slate-950 dark:hover:bg-amber-200"
          >
            {isEnglish ? 'Allow optional tools' : 'اجازهٔ موارد اختیاری'}
          </button>
          <button
            type="button"
            onClick={() => saveChoice('rejected')}
            className="rounded-lg border border-slate-400 px-3 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100 dark:border-slate-600 dark:text-slate-100 dark:hover:bg-slate-800"
          >
            {isEnglish ? 'Keep them off' : 'خاموش بمانند'}
          </button>
        </div>
      </div>
    </aside>
  );
};
