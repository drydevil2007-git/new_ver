'use client';

export function OfflineRetryButton() {
  return (
    <button
      type="button"
      onClick={() => window.location.reload()}
      className="inline-flex w-full items-center justify-center rounded-xl bg-sky-600 px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-sky-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
    >
      تلاش دوباره
    </button>
  );
}
