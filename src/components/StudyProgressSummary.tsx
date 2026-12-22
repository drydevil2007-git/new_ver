'use client';

import { useMemo, useState } from 'react';
import { Bookmark, CheckCircle2, RotateCcw, Target } from 'lucide-react';
import {
  normalizeCourseCode,
  normalizeLessonSlug,
  useStudyProgress,
} from '@/lib/studyProgress';

export type CourseProgressFilter = 'all' | 'bookmarked' | 'completed' | 'remaining';

function countKnownCourses(codes: string[], knownCodes: Set<string>): number {
  const counted = new Set<string>();
  for (const code of codes) {
    if (knownCodes.has(code)) counted.add(code);
  }
  return counted.size;
}

function ProgressBar({
  percent,
  label,
}: {
  percent: number;
  label: string;
}) {
  const safePercent = Math.max(0, Math.min(100, percent));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={safePercent}
      className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200/90 dark:bg-slate-800"
    >
      <div
        className="h-full rounded-full bg-gradient-to-l from-sky-600 to-emerald-500 transition-[width] duration-300"
        style={{ width: `${safePercent}%` }}
      />
    </div>
  );
}

function ResetProgressControl({ isFa }: { isFa: boolean }) {
  const { resetProgress } = useStudyProgress();
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-[11px] font-bold text-slate-500 underline-offset-2 transition hover:bg-rose-50 hover:text-rose-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 dark:text-slate-400 dark:hover:bg-rose-950/40 dark:hover:text-rose-300"
      >
        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
        {isFa ? 'پاک‌کردن پیشرفت' : 'Reset progress'}
      </button>
    );
  }

  return (
    <div
      role="group"
      aria-label={isFa ? 'تأیید پاک‌کردن پیشرفت' : 'Confirm reset progress'}
      className="flex flex-wrap items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-[11px] font-bold dark:border-rose-900 dark:bg-rose-950/40"
    >
      <span className="text-rose-800 dark:text-rose-200">
        {isFa ? 'مطمئنی؟ همهٔ نشان‌ها و پیشرفت پاک شود.' : 'Clear all bookmarks and progress?'}
      </span>
      <button
        type="button"
        onClick={() => {
          resetProgress();
          setConfirming(false);
        }}
        className="rounded-md bg-rose-600 px-2 py-1 text-white transition hover:bg-rose-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
      >
        {isFa ? 'بله، پاک کن' : 'Yes, clear'}
      </button>
      <button
        type="button"
        onClick={() => setConfirming(false)}
        className="rounded-md border border-slate-300 bg-white px-2 py-1 text-slate-700 transition hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
      >
        {isFa ? 'انصراف' : 'Cancel'}
      </button>
    </div>
  );
}

interface CourseStudyProgressSummaryProps {
  /** All course codes shown in the catalog (used to ignore stale stored codes). */
  courseCodes: string[];
  activeFilter: CourseProgressFilter;
  onFilterChange: (filter: CourseProgressFilter) => void;
  lang?: 'fa' | 'en';
}

export function CourseStudyProgressSummary({
  courseCodes,
  activeFilter,
  onFilterChange,
  lang = 'fa',
}: CourseStudyProgressSummaryProps) {
  const { completedCourses, bookmarkedCourses } = useStudyProgress();
  const isFa = lang === 'fa';
  const total = courseCodes.length;

  const knownCodes = useMemo(
    () => new Set(courseCodes.map((code) => normalizeCourseCode(code))),
    [courseCodes]
  );
  const completedCount = useMemo(
    () => countKnownCourses(completedCourses, knownCodes),
    [completedCourses, knownCodes]
  );
  const bookmarkedCount = useMemo(
    () => countKnownCourses(bookmarkedCourses, knownCodes),
    [bookmarkedCourses, knownCodes]
  );
  const remainingCount = Math.max(total - completedCount, 0);
  const percent = total > 0 ? Math.min(100, Math.round((completedCount / total) * 100)) : 0;

  const chips: { id: CourseProgressFilter; label: string; count: number }[] = [
    { id: 'all', label: isFa ? 'همه' : 'All', count: total },
    { id: 'bookmarked', label: isFa ? 'نشان‌شده‌ها' : 'Bookmarked', count: bookmarkedCount },
    { id: 'completed', label: isFa ? 'تکمیل‌شده‌ها' : 'Completed', count: completedCount },
    { id: 'remaining', label: isFa ? 'باقی‌مانده' : 'Remaining', count: remainingCount },
  ];

  return (
    <section
      aria-label={isFa ? 'پیشرفت مطالعهٔ درس‌ها' : 'Course study progress'}
      dir={isFa ? 'rtl' : 'ltr'}
      className="glass-surface space-y-4 rounded-2xl p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="inline-flex items-center gap-2 text-sm font-extrabold text-slate-900 dark:text-white">
          <Target className="h-4 w-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
          {isFa ? 'پیشرفت مطالعهٔ شما' : 'Your study progress'}
        </h2>
        <ResetProgressControl isFa={isFa} />
      </div>

      <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-center sm:gap-5">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-700 dark:text-slate-200">
            <span>
              {isFa
                ? `دروس تکمیل‌شده: ${completedCount} / ${total}`
                : `Courses completed: ${completedCount} / ${total}`}
            </span>
            <span className="tabular-nums text-sky-700 dark:text-sky-300">{percent}%</span>
          </div>
          <ProgressBar
            percent={percent}
            label={isFa ? 'درصد پیشرفت درس‌ها' : 'Course progress percentage'}
          />
        </div>

        <span className="inline-flex items-center gap-1.5 self-start rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800 dark:border-amber-900/70 dark:bg-amber-950/40 dark:text-amber-200 sm:self-center">
          <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
          {isFa ? `${bookmarkedCount} نشان‌شده` : `${bookmarkedCount} bookmarked`}
        </span>
      </div>

      <div
        role="group"
        aria-label={isFa ? 'فیلتر بر اساس وضعیت مطالعه' : 'Filter by study status'}
        className="flex flex-wrap gap-2"
      >
        {chips.map((chip) => {
          const active = activeFilter === chip.id;
          return (
            <button
              key={chip.id}
              type="button"
              onClick={() => onFilterChange(chip.id)}
              aria-pressed={active}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                active
                  ? 'border-sky-500 bg-sky-600 text-white dark:border-sky-400 dark:bg-sky-500'
                  : 'border-slate-300 bg-white/80 text-slate-700 hover:border-sky-400 hover:bg-sky-50 dark:border-slate-700 dark:bg-slate-950/60 dark:text-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              {chip.label}
              <span className="tabular-nums opacity-80">({chip.count})</span>
            </button>
          );
        })}
      </div>

      <p className="text-[11px] leading-5 text-slate-500 dark:text-slate-400">
        {isFa
          ? 'این نشان‌ها و پیشرفت فقط در حافظهٔ همین مرورگر (localStorage) ذخیره می‌شود و به سرور فرستاده نمی‌شود.'
          : 'Bookmarks and progress are stored only in this browser (localStorage) and are never sent to a server.'}
      </p>
    </section>
  );
}

interface LessonStudyProgressSummaryProps {
  /** All interactive lesson hrefs (e.g. `/lessons/economic-dispatch`). */
  lessonHrefs: string[];
}

export function LessonStudyProgressSummary({ lessonHrefs }: LessonStudyProgressSummaryProps) {
  const { completedLessons } = useStudyProgress();
  const isFa = true;

  const knownSlugs = useMemo(() => {
    const set = new Set<string>();
    for (const href of lessonHrefs) {
      const slug = normalizeLessonSlug(href);
      if (slug) set.add(slug);
    }
    return set;
  }, [lessonHrefs]);

  const total = knownSlugs.size;
  const completedCount = useMemo(() => {
    const counted = new Set<string>();
    for (const slug of completedLessons) {
      if (knownSlugs.has(slug)) counted.add(slug);
    }
    return counted.size;
  }, [completedLessons, knownSlugs]);
  const remainingCount = Math.max(total - completedCount, 0);
  const percent = total > 0 ? Math.min(100, Math.round((completedCount / total) * 100)) : 0;

  return (
    <section
      aria-label="پیشرفت مطالعهٔ درس‌های ریاضی"
      dir="rtl"
      className="glass-surface space-y-4 rounded-2xl p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="inline-flex items-center gap-2 text-sm font-extrabold text-slate-900 dark:text-white">
          <Target className="h-4 w-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
          پیشرفت مطالعهٔ شما در درس‌های ریاضی
        </h2>
        <ResetProgressControl isFa={isFa} />
      </div>

      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-700 dark:text-slate-200">
          <span>
            {`درس‌های تکمیل‌شده: ${completedCount} / ${total}`}
            <span className="mr-2 font-semibold text-slate-500 dark:text-slate-400">
              {`(باقی‌مانده: ${remainingCount})`}
            </span>
          </span>
          <span className="tabular-nums text-sky-700 dark:text-sky-300">{percent}%</span>
        </div>
        <ProgressBar percent={percent} label="درصد پیشرفت درس‌های ریاضی" />
      </div>

      <p className="text-[11px] leading-5 text-slate-500 dark:text-slate-400">
        با کلیک روی «درس را کامل کردم» در پایین هر درس، پیشرفتت را علامت بزن؛ همه‌چیز فقط در حافظهٔ همین مرورگر (localStorage) ذخیره می‌شود.
      </p>
    </section>
  );
}

export function LessonCompletedBadge({ slug }: { slug: string }) {
  const { isLessonCompleted } = useStudyProgress();
  if (!isLessonCompleted(slug)) return null;
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200">
      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
      تکمیل‌شده
    </span>
  );
}
