export default function Loading() {
  return (
    <div
      dir="rtl"
      className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 p-6"
    >
      <div className="w-12 h-12 rounded-2xl bg-sky-600/15 border border-sky-500/30 flex items-center justify-center mb-4">
        <div className="w-6 h-6 rounded-full border-2 border-sky-600 border-t-transparent animate-spin" />
      </div>
      <p className="text-sm font-bold">در حال بارگذاری دانشیار...</p>
      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">لطفاً چند لحظه صبر کنید</p>
    </div>
  );
}
