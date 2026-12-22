import type { Metadata } from 'next';
import { BookOpen, Home, Lightbulb, WifiOff } from 'lucide-react';
import { OfflineRetryButton } from '@/components/OfflineRetryButton';

export const metadata: Metadata = {
  title: 'اتصال اینترنت قطع است | دانشیار',
  description: 'صفحهٔ آفلاین دانشیار؛ وقتی اینترنت قطع است از این صفحه به صفحه‌های ذخیره‌شده برگردید.',
  robots: { index: false, follow: false },
};

const quickLinks = [
  { href: '/', label: 'صفحه اصلی', icon: Home },
  { href: '/courses', label: 'راهنمای درس‌ها', icon: BookOpen },
  { href: '/lessons', label: 'مسئله‌های چالشی', icon: Lightbulb },
];

export default function OfflinePage() {
  return (
    <main
      dir="rtl"
      className="flex min-h-screen items-center justify-center bg-slate-50 p-5 text-slate-900 antialiased dark:bg-slate-950 dark:text-slate-100"
    >
      <div className="w-full max-w-md space-y-5 rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-sky-500/30 bg-sky-600/15 text-sky-600 dark:text-sky-400">
          <WifiOff className="h-7 w-7" aria-hidden="true" />
        </div>

        <div className="space-y-2">
          <h1 className="text-lg font-extrabold text-slate-900 dark:text-white">
            اتصال اینترنت قطع است
          </h1>
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            در حال حاضر به اینترنت دسترسی ندارید. صفحه‌هایی که قبلاً باز کرده‌اید و صفحه‌های اصلی
            دانشیار از حافظهٔ مرورگر در دسترس‌اند؛ وقتی اتصال برگشت، دوباره تلاش کنید.
          </p>
        </div>

        <OfflineRetryButton />

        <nav aria-label="پیوندهای سریع" className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {quickLinks.map(({ href, label, icon: Icon }) => (
            <a
              key={href}
              href={href}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] font-bold text-slate-800 transition-colors hover:border-sky-400 hover:bg-sky-50 hover:text-sky-800 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-100 dark:hover:border-sky-500 dark:hover:bg-slate-800 dark:hover:text-sky-300"
            >
              <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {label}
            </a>
          ))}
        </nav>

        <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
          این صفحه از حافظهٔ آفلاین مرورگر شما نمایش داده می‌شود و نیازی به اتصال ندارد.
        </p>
      </div>
    </main>
  );
}
