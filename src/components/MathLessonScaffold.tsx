import type { ReactNode } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, CheckCircle2, Lightbulb, Zap } from 'lucide-react';
import { LatexBlock } from '@/components/MathRenderer';
import { LessonCompletionToggle } from '@/components/LessonCompletionToggle';

const sectionClass =
  'rounded-3xl border border-slate-200/80 bg-white/90 p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/80 sm:p-7';
const equationClass =
  'my-3 rounded-2xl border border-slate-200/80 bg-slate-50/90 px-3 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-950/70 dark:text-slate-100';

export function MathFormula({ math }: { math: string }) {
  return <LatexBlock math={math} className={equationClass} />;
}

export function LessonStep({
  number,
  title,
  children,
}: {
  number: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className={sectionClass}>
      <div className="mb-4 flex items-center gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-100 font-mono text-sm font-extrabold text-sky-800 dark:bg-sky-950 dark:text-sky-200">
          {number}
        </span>
        <h2 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">{title}</h2>
      </div>
      <div className="space-y-3 text-sm leading-8 text-slate-700 dark:text-slate-200 sm:text-base">
        {children}
      </div>
    </section>
  );
}

export function LessonCallout({
  title,
  tone = 'sky',
  children,
}: {
  title: string;
  tone?: 'sky' | 'amber' | 'emerald' | 'rose';
  children: ReactNode;
}) {
  const tones = {
    sky: 'border-sky-200 bg-sky-50 text-sky-950 dark:border-sky-900 dark:bg-sky-950/40 dark:text-sky-100',
    amber: 'border-amber-200 bg-amber-50 text-amber-950 dark:border-amber-900 dark:bg-amber-950/35 dark:text-amber-100',
    emerald: 'border-emerald-200 bg-emerald-50 text-emerald-950 dark:border-emerald-900 dark:bg-emerald-950/35 dark:text-emerald-100',
    rose: 'border-rose-200 bg-rose-50 text-rose-950 dark:border-rose-900 dark:bg-rose-950/35 dark:text-rose-100',
  };
  return (
    <aside className={`rounded-2xl border p-4 text-sm leading-7 ${tones[tone]}`}>
      <h2 className="mb-1 font-extrabold">{title}</h2>
      <div>{children}</div>
    </aside>
  );
}

export interface MathLessonLink {
  href: string;
  label: string;
}

export function MathLessonPage({
  canonicalUrl,
  title,
  headline,
  description,
  topic,
  audience,
  duration,
  why,
  methods,
  teaches,
  relatedLinks,
  children,
}: {
  canonicalUrl: string;
  title: string;
  headline: string;
  description: string;
  topic: string;
  audience: string;
  duration: string;
  why: string;
  methods: string;
  teaches: string[];
  relatedLinks: MathLessonLink[];
  children: ReactNode;
}) {
  const lessonSlug = canonicalUrl.split('/lessons/')[1]?.split(/[/?#]/)[0] ?? '';
  const lessonJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LearningResource',
    name: title,
    learningResourceType: 'Worked example',
    educationalLevel: 'دانشگاهی، پیشرفته',
    inLanguage: 'fa-IR',
    isAccessibleForFree: true,
    teaches,
    url: canonicalUrl,
    provider: { '@type': 'Organization', name: 'دانشیار', url: 'https://danshyar.ir' },
  };

  return (
    <main className="canvas-backdrop min-h-screen px-4 py-7 sm:px-6 sm:py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(lessonJsonLd).replace(/</g, '\\u003c') }}
      />
      <article className="mx-auto max-w-4xl space-y-5 sm:space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg text-sm font-bold text-sky-700 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:text-sky-300"
        >
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
          بازگشت به دانشیار
        </Link>

        <header className="overflow-hidden rounded-3xl border border-sky-200/80 bg-gradient-to-br from-sky-50 via-white to-indigo-50 p-6 shadow-sm dark:border-sky-900/70 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/40 sm:p-9">
          <div className="mb-4 flex flex-wrap items-center gap-2 text-xs font-bold text-sky-800 dark:text-sky-200">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-3 py-1 dark:bg-sky-950">
              <Zap className="h-3.5 w-3.5" aria-hidden="true" />
              مسئلهٔ چالشی و کاربردی
            </span>
            <span className="rounded-full border border-sky-200 px-3 py-1 dark:border-sky-800">{topic}</span>
          </div>
          <h1 className="text-2xl font-black leading-[1.55] text-slate-950 dark:text-white sm:text-4xl">
            {headline}
          </h1>
          <p className="mt-3 max-w-3xl text-base leading-8 text-slate-700 dark:text-slate-200 sm:text-lg">
            {description}
          </p>
          <div className="mt-5 flex flex-wrap gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
            <span className="rounded-lg bg-white/80 px-3 py-2 dark:bg-slate-800">{audience}</span>
            <span className="rounded-lg bg-white/80 px-3 py-2 dark:bg-slate-800">زمان مطالعه: {duration}</span>
          </div>
        </header>

        <section className="grid gap-4 md:grid-cols-2" aria-label="خلاصهٔ کاربرد مسئله">
          <div className="rounded-2xl border border-amber-200 bg-amber-50/90 p-5 dark:border-amber-900/70 dark:bg-amber-950/30">
            <h2 className="mb-2 flex items-center gap-2 font-extrabold text-amber-950 dark:text-amber-200">
              <Lightbulb className="h-4 w-4" aria-hidden="true" /> چرا این مسئله کاربردی است؟
            </h2>
            <p className="text-sm leading-7 text-slate-700 dark:text-slate-200">{why}</p>
          </div>
          <div className="rounded-2xl border border-indigo-200 bg-indigo-50/80 p-5 dark:border-indigo-900/70 dark:bg-indigo-950/30">
            <h2 className="mb-2 flex items-center gap-2 font-extrabold text-indigo-950 dark:text-indigo-200">
              <BookOpen className="h-4 w-4" aria-hidden="true" /> ابزارهای ریاضی
            </h2>
            <p className="text-sm leading-7 text-slate-700 dark:text-slate-200">{methods}</p>
          </div>
        </section>

        {children}

        <footer className="flex flex-col gap-3 rounded-3xl border border-slate-200 bg-white/85 p-5 dark:border-slate-800 dark:bg-slate-900/75 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div>
            <h2 className="font-extrabold text-slate-900 dark:text-white">ادامهٔ مسیر حل مسئله</h2>
            <p className="mt-1 text-sm leading-7 text-slate-600 dark:text-slate-300">
              یک درس تازه انتخاب کن و ایدهٔ ریاضی را در مسئله‌ای واقعی‌محور ببین.
            </p>
            {lessonSlug && (
              <div className="mt-3">
                <LessonCompletionToggle slug={lessonSlug} />
              </div>
            )}
          </div>
          <div className="flex flex-col gap-2 sm:items-end">
            {relatedLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-700 px-4 py-3 text-sm font-bold text-white hover:bg-indigo-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:bg-indigo-600 dark:hover:bg-indigo-500"
              >
                {link.label}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ))}
            <Link
              href="/lessons"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-sky-300 px-4 py-3 text-sm font-bold text-sky-800 hover:bg-sky-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:border-sky-800 dark:text-sky-200 dark:hover:bg-sky-950/50"
            >
              دیدن همهٔ درس‌های ریاضی
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </footer>
      </article>
    </main>
  );
}

export function VerifiedResult({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-start gap-2 rounded-xl bg-sky-50 p-4 text-sm leading-7 text-sky-950 dark:bg-sky-950/40 dark:text-sky-100">
      <CheckCircle2 className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
      <p>{children}</p>
    </div>
  );
}
