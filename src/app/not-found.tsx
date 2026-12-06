import Link from 'next/link';

export default function NotFound() {
  return (
    <div
      dir="rtl"
      className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-5"
    >
      <div className="max-w-md w-full rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 text-center space-y-4 shadow-xl">
        <div className="text-4xl font-black text-sky-600 dark:text-sky-400">۴۰۴</div>
        <h1 className="text-lg font-extrabold text-slate-900 dark:text-white">
          صفحه موردنظر پیدا نشد
        </h1>
        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          مسیر واردشده وجود ندارد یا به آدرس دیگری منتقل شده است.
        </p>
        <div className="pt-2">
          <Link
            href="/"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold"
          >
            بازگشت به صفحه اصلی دانشیار
          </Link>
        </div>
      </div>
    </div>
  );
}
