export default function Loading() {
  return (
    <div
      dir="rtl"
      aria-hidden="true"
      className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-6"
    >
      <div className="w-12 h-12 rounded-2xl bg-sky-600/15 border border-sky-500/30 flex items-center justify-center">
        <div className="w-6 h-6 rounded-full border-2 border-sky-600 border-t-transparent animate-spin" />
      </div>
    </div>
  );
}
