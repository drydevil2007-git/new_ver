'use client';

import { Bookmark, CheckCircle2 } from 'lucide-react';
import { useStudyProgress } from '@/lib/studyProgress';

interface StudyItemControlsProps {
  courseCode: string;
  /** `full` shows labelled pill buttons (course detail pages); `compact` shows icon buttons (catalog cards). */
  variant?: 'full' | 'compact';
  lang?: 'fa' | 'en';
  className?: string;
}

export function StudyItemControls({
  courseCode,
  variant = 'full',
  lang = 'fa',
  className = '',
}: StudyItemControlsProps) {
  const {
    isCourseBookmarked,
    isCourseCompleted,
    toggleCourseBookmark,
    toggleCourseCompleted,
  } = useStudyProgress();
  const bookmarked = isCourseBookmarked(courseCode);
  const completed = isCourseCompleted(courseCode);
  const isFa = lang === 'fa';

  const bookmarkLabel = isFa
    ? bookmarked ? 'نشان‌شده' : 'نشان‌کردن'
    : bookmarked ? 'Bookmarked' : 'Bookmark';
  const completedLabel = isFa
    ? completed ? 'کامل شد' : 'علامت مطالعه'
    : completed ? 'Completed' : 'Mark as studied';

  const bookmarkAriaLabel = isFa
    ? bookmarked
      ? `دورهٔ ${courseCode} نشان‌شده است؛ برداشتن نشان`
      : `نشان‌کردن دورهٔ ${courseCode}`
    : bookmarked
      ? `Remove bookmark for ${courseCode}`
      : `Bookmark ${courseCode}`;
  const completedAriaLabel = isFa
    ? completed
      ? `دورهٔ ${courseCode} کامل‌شده علامت خورده است؛ برداشتن علامت`
      : `علامت‌زدن دورهٔ ${courseCode} به‌عنوان مطالعه‌شده`
    : completed
      ? `Mark ${courseCode} as not completed`
      : `Mark ${courseCode} as completed`;

  if (variant === 'compact') {
    return (
      <div
        className={`inline-flex shrink-0 items-center gap-1 ${className}`}
        dir={isFa ? 'rtl' : 'ltr'}
      >
        <button
          type="button"
          onClick={() => toggleCourseBookmark(courseCode)}
          aria-pressed={bookmarked}
          aria-label={bookmarkAriaLabel}
          title={bookmarkLabel}
          className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
            bookmarked
              ? 'border-amber-300 bg-amber-100 text-amber-800 dark:border-amber-700 dark:bg-amber-950/60 dark:text-amber-200'
              : 'border-slate-200 bg-white text-slate-500 hover:border-amber-300 hover:text-amber-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:border-amber-700 dark:hover:text-amber-300'
          }`}
        >
          <Bookmark
            className="h-4 w-4"
            fill={bookmarked ? 'currentColor' : 'none'}
            aria-hidden="true"
          />
        </button>
        <button
          type="button"
          onClick={() => toggleCourseCompleted(courseCode)}
          aria-pressed={completed}
          aria-label={completedAriaLabel}
          title={completedLabel}
          className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
            completed
              ? 'border-emerald-300 bg-emerald-100 text-emerald-800 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-200'
              : 'border-slate-200 bg-white text-slate-500 hover:border-emerald-300 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:border-emerald-700 dark:hover:text-emerald-300'
          }`}
        >
          <CheckCircle2
            className="h-4 w-4"
            strokeWidth={completed ? 2.5 : 1.8}
            aria-hidden="true"
          />
        </button>
      </div>
    );
  }

  return (
    <div
      className={`flex flex-wrap items-center gap-2 ${className}`}
      dir={isFa ? 'rtl' : 'ltr'}
    >
      <button
        type="button"
        onClick={() => toggleCourseBookmark(courseCode)}
        aria-pressed={bookmarked}
        aria-label={bookmarkAriaLabel}
        className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold shadow-sm transition focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 sm:text-sm ${
          bookmarked
            ? 'border-amber-300 bg-amber-100 text-amber-900 hover:bg-amber-200/80 dark:border-amber-700 dark:bg-amber-950/60 dark:text-amber-200 dark:hover:bg-amber-950'
            : 'border-slate-300 bg-white/80 text-slate-700 hover:border-amber-300 hover:bg-amber-50 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-200 dark:hover:border-amber-700 dark:hover:bg-slate-800'
        }`}
      >
        <Bookmark
          className="h-4 w-4"
          fill={bookmarked ? 'currentColor' : 'none'}
          aria-hidden="true"
        />
        {bookmarkLabel}
      </button>

      <button
        type="button"
        onClick={() => toggleCourseCompleted(courseCode)}
        aria-pressed={completed}
        aria-label={completedAriaLabel}
        className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold shadow-sm transition focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 sm:text-sm ${
          completed
            ? 'border-emerald-300 bg-emerald-100 text-emerald-900 hover:bg-emerald-200/80 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-200 dark:hover:bg-emerald-950'
            : 'border-slate-300 bg-white/80 text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-200 dark:hover:border-emerald-700 dark:hover:bg-slate-800'
        }`}
      >
        <CheckCircle2
          className="h-4 w-4"
          strokeWidth={completed ? 2.5 : 1.8}
          aria-hidden="true"
        />
        {completedLabel}
      </button>
    </div>
  );
}
