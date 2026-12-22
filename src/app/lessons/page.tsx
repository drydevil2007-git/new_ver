import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, BookOpen, Clock3 } from 'lucide-react';
import { MATH_LESSONS as lessons } from '@/data/mathLessons';
import { LessonCompletedBadge, LessonStudyProgressSummary } from '@/components/StudyProgressSummary';

const canonicalUrl = 'https://danshyar.ir/lessons';

export const metadata: Metadata = {
  title: 'مسئله‌های چالشی ریاضی با حل قدم‌به‌قدم | دانشیار',
  description:
    'مجموعهٔ مسئله‌های ریاضی کاربردی دانشیار را بخوانید: بهینه‌سازی، احتمال، صف، برنامه‌ریزی پویا و الگوریتم‌ها، با حل کامل و مثال‌های عددی.',
  alternates: { canonical: canonicalUrl },
  openGraph: {
    type: 'website',
    siteName: 'دانشیار',
    locale: 'fa_IR',
    url: canonicalUrl,
    title: 'مسئله‌های چالشی ریاضی با حل قدم‌به‌قدم',
    description:
      'شانزده مسئلهٔ کاربردی از ریاضی و مهندسی؛ هرکدام با مدل‌سازی، محاسبات مرحله‌به‌مرحله و کنترل جواب.',
  },
};

export default function MathLessonsIndexPage() {
  return (
    <main className="canvas-backdrop min-h-screen px-4 py-7 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-6xl space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg text-sm font-bold text-sky-700 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:text-sky-300"
        >
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
          بازگشت به دانشیار
        </Link>

        <header className="rounded-3xl border border-sky-200/80 bg-gradient-to-br from-sky-50 via-white to-indigo-50 p-6 shadow-sm dark:border-sky-900/70 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/40 sm:p-9">
          <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-sky-100 px-3 py-1 text-xs font-bold text-sky-900 dark:bg-sky-950 dark:text-sky-200">
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            ۱۶ مسئلهٔ حل‌شده
          </p>
          <h1 className="text-2xl font-black leading-[1.55] text-slate-950 dark:text-white sm:text-4xl">
            ریاضی را با مسئله‌های واقعی‌محور تمرین کن
          </h1>
          <p className="mt-3 max-w-3xl text-base leading-8 text-slate-700 dark:text-slate-200 sm:text-lg">
            هر درس از یک پرسش کاربردی شروع می‌شود، مدل ریاضی را روشن می‌کند و با محاسبات مرحله‌به‌مرحله به جواب می‌رسد. فرض‌ها و کنترل نهایی را هم ببین تا بدانیم نتیجه دقیقاً چه می‌گوید.
          </p>
        </header>

        <LessonStudyProgressSummary lessonHrefs={lessons.map((lesson) => lesson.href)} />

        <section aria-label="فهرست مسئله‌های ریاضی" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {lessons.map((lesson, index) => (
            <article
              key={lesson.href}
              className="flex h-full flex-col rounded-3xl border border-slate-200/80 bg-white/90 p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/80 dark:hover:border-sky-800 sm:p-6"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-100 font-mono text-sm font-extrabold text-sky-800 dark:bg-sky-950 dark:text-sky-200">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="flex flex-wrap items-center justify-end gap-2">
                  <LessonCompletedBadge slug={lesson.href.replace('/lessons/', '')} />
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                    <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
                    {lesson.duration}
                  </span>
                </span>
              </div>
              <p className="mt-4 text-xs font-bold text-sky-800 dark:text-sky-300">{lesson.topic}</p>
              <h2 className="mt-2 text-lg font-extrabold leading-8 text-slate-950 dark:text-white">
                {lesson.title}
              </h2>
              <p className="mt-2 flex-1 text-sm leading-7 text-slate-600 dark:text-slate-300">
                {lesson.description}
              </p>
              <Link
                href={lesson.href}
                className="mt-5 inline-flex items-center gap-2 self-start rounded-xl bg-sky-700 px-4 py-3 text-sm font-bold text-white hover:bg-sky-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:bg-sky-600 dark:hover:bg-sky-500"
              >
                خواندن درس
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </Link>
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}
