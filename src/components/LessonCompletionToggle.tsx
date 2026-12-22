'use client';

import { CheckCircle2 } from 'lucide-react';
import { useStudyProgress } from '@/lib/studyProgress';

interface LessonCompletionToggleProps {
  /** Lesson slug, e.g. `economic-dispatch` (a full `/lessons/...` href also works). */
  slug: string;
  className?: string;
}

export function LessonCompletionToggle({ slug, className = '' }: LessonCompletionToggleProps) {
  const { isLessonCompleted, toggleLessonCompleted } = useStudyProgress();
  const completed = isLessonCompleted(slug);

  return (
    <button
      type="button"
      onClick={() => toggleLessonCompleted(slug)}
      aria-pressed={completed}
      title={
        completed
          ? 'این درس کامل علامت خورده است؛ برای برداشتن علامت کلیک کنید'
          : 'پیشرفت مطالعهٔ این درس را در همین مرورگر ذخیره کن'
      }
      className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold shadow-sm transition focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
        completed
          ? 'border-emerald-400 bg-emerald-600 text-white hover:bg-emerald-700 dark:border-emerald-500 dark:bg-emerald-600 dark:hover:bg-emerald-500'
          : 'border-sky-300 bg-white text-sky-800 hover:border-emerald-400 hover:bg-emerald-50 dark:border-sky-800 dark:bg-slate-900/70 dark:text-sky-200 dark:hover:bg-emerald-950/40'
      } ${className}`}
    >
      <CheckCircle2
        className="h-4 w-4 shrink-0"
        strokeWidth={completed ? 2.5 : 1.8}
        aria-hidden="true"
      />
      {completed ? 'این درس کامل شده' : 'درس را کامل کردم ✅'}
    </button>
  );
}
