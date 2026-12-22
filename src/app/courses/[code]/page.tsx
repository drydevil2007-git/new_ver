import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ENGINEERING_COURSES } from '@/data/coursesData';
import { getCourseRichDetail } from '@/data/reelsAndCourseDetails';
import { LatexBlock } from '@/components/MathRenderer';
import { StudyItemControls } from '@/components/StudyItemControls';

interface CoursePageProps {
  params: Promise<{ code: string }>;
}

export async function generateStaticParams() {
  return ENGINEERING_COURSES.map((c) => ({ code: c.code }));
}

export async function generateMetadata({ params }: CoursePageProps): Promise<Metadata> {
  const { code } = await params;
  const decoded = decodeURIComponent(code);
  const course = ENGINEERING_COURSES.find(
    (c) => c.code.toLowerCase() === decoded.toLowerCase()
  );
  if (!course) {
    return { title: 'درس یافت نشد | دانشیار' };
  }
  const canonicalUrl = `https://danshyar.ir/courses/${encodeURIComponent(course.code)}`;
  const title = `${course.code} — ${course.titleFa} | دانشیار`;
  const description =
    course.code.toUpperCase() === 'BME-301'
      ? 'پردازش سیگنال‌های زیستی: حذف نویز ECG/EEG، تشخیص QRS، تحلیل طیفی و محاسبهٔ ضربان قلب از فاصلهٔ R–R.'
      : course.feynmanAnalogyFa || `${course.titleFa} (${course.titleEn}) — آموزش شهودی فاینمن، فرمول‌های کلیدی و نمونه سوال امتحانی در دانشیار.`;
  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: 'website',
      siteName: 'دانشیار',
      locale: 'fa_IR',
      url: canonicalUrl,
      title,
      description,
      images: [{ url: '/og-image.jpg', alt: `راهنمای درس ${course.titleFa} در دانشیار` }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['/og-image.jpg'],
    },
  };
}

export default async function CourseDetailPage({ params }: CoursePageProps) {
  const { code } = await params;
  const decoded = decodeURIComponent(code);
  const course = ENGINEERING_COURSES.find(
    (c) => c.code.toLowerCase() === decoded.toLowerCase()
  );

  if (!course) {
    notFound();
  }

  const detail = getCourseRichDetail(course, ENGINEERING_COURSES);
  const courseJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: course.titleFa,
    alternateName: course.titleEn,
    courseCode: course.code,
    url: `https://danshyar.ir/courses/${encodeURIComponent(course.code)}`,
    description: course.feynmanAnalogyFa || detail.feynmanChild5Fa || course.titleFa,
    inLanguage: 'fa-IR',
    educationalLevel: course.difficulty,
    teaches: course.topicsFa,
    isAccessibleForFree: true,
    provider: {
      '@type': 'Organization',
      name: 'دانشیار (DaneshYar)',
      url: 'https://danshyar.ir',
    },
  };

  return (
    <div className="min-h-screen canvas-backdrop py-8 px-4 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(courseJsonLd) }}
      />
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href="/courses"
            aria-label="بازگشت به فهرست درس‌ها"
            className="inline-flex items-center gap-2 rounded-xl border border-sky-200 bg-white/70 px-3 py-2 text-xs sm:text-sm font-bold text-sky-700 shadow-sm transition hover:border-sky-400 hover:bg-sky-50 dark:border-sky-800 dark:bg-slate-900/70 dark:text-sky-300 dark:hover:bg-slate-800"
          >
            ← بازگشت به فهرست درس‌ها
          </Link>
          <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-700 text-xs font-mono font-bold">
            کد درس · {course.code}
          </span>
        </div>

        <header className="glass-surface rounded-3xl p-6 sm:p-8 space-y-4">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            {course.titleFa}
          </h1>
          <p className="text-sm text-slate-500 font-mono">{course.titleEn}</p>
          <StudyItemControls courseCode={course.code} />
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-950/70 p-4">
            <LatexBlock math={course.keyFormula} />
          </div>
          <div className="rounded-2xl bg-sky-50/80 dark:bg-sky-950/30 border border-sky-200/70 p-4 space-y-1">
            <div className="text-xs font-extrabold text-sky-700">توضیح شهودی فاینمن (زبان ساده)</div>
            <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              {detail.feynmanChild5Fa}
            </p>
          </div>
        </header>

        <section className="glass-surface rounded-3xl p-6 space-y-4">
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
            {detail.mathematicalProof.theoremTitleFa}
          </h2>
          <div className="space-y-3">
            {detail.mathematicalProof.steps.map((step, idx) => (
              <div key={idx} className="rounded-2xl bg-slate-50 dark:bg-slate-950/60 p-4 space-y-1">
                <div className="text-xs font-bold text-sky-600">{step.labelFa}</div>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300">{step.textFa}</p>
                <LatexBlock math={step.latex} />
              </div>
            ))}
          </div>
        </section>

        <section className="glass-surface rounded-3xl p-6 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-extrabold text-rose-600">
              {course.code.toUpperCase() === 'BME-301'
                ? 'تمرین کاربردی حل‌شده: تحلیل ECG'
                : 'تمرین تحلیلی گام‌به‌گام'}
            </h2>
            <span className="text-xs font-bold text-slate-500">{detail.hardestExam.sourceFa}</span>
          </div>
          <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
            {detail.hardestExam.problemStatementFa}
          </p>
          {detail.hardestExam.problemFormulaLatex && (
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-950/60 p-3">
              <LatexBlock math={detail.hardestExam.problemFormulaLatex} />
            </div>
          )}
          <div className="space-y-2 pt-2">
            {detail.hardestExam.steps.map((st, idx) => (
              <div key={idx} className="rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 p-3.5 space-y-1">
                <div className="text-xs font-bold text-emerald-700">{st.titleFa}</div>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200">{st.explanationFa}</p>
                {st.mathLatex && <LatexBlock math={st.mathLatex} />}
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
