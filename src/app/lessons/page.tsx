import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, BookOpen, Clock3 } from 'lucide-react';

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

const lessons = [
  {
    href: '/lessons/staff-scheduling-integer-program',
    title: 'چطور شیفت کارکنان را با کمترین هزینه پوشش دهیم؟',
    topic: 'برنامه‌ریزی عددصحیح · زمان‌بندی',
    description: 'نیاز هر بازه را به قید تبدیل کن، تعداد کارمند هر شیفت را تعیین کن و حداقل پوشش شدنی را بیاب.',
    duration: '۱۰ دقیقه',
  },
  {
    href: '/lessons/bakery-newsvendor',
    title: 'نانوایی هر روز چند نان آماده کند؟',
    topic: 'تصمیم‌گیری · مدل نیوزونده',
    description: 'هزینهٔ کمبود و نان اضافه را بسنج، نسبت بحرانی را محاسبه کن و سفارش بهینه را با سود موردانتظار کنترل کن.',
    duration: '۱۰ دقیقه',
  },
  {
    href: '/lessons/project-crashing-cpm',
    title: 'چطور پروژه را با کمترین هزینه زودتر تمام کنیم؟',
    topic: 'تحقیق در عملیات · مسیر بحرانی',
    description: 'مسیرهای پروژه را پیدا کن، فعالیت‌های قابل فشرده‌سازی را مقایسه کن و هزینهٔ رساندن پروژه به موعد را بهینه کن.',
    duration: '۱۲ دقیقه',
  },
  {
    href: '/lessons/ab-test-sample-size',
    title: 'برای آزمون A/B چند کاربر لازم داریم؟',
    topic: 'آمار · توان آزمون',
    description: 'با نرخ پایه، اثر موردانتظار، سطح خطا و توان، حجم نمونهٔ هر گروه را قدم‌به‌قدم محاسبه کن.',
    duration: '۱۲ دقیقه',
  },
  {
    href: '/lessons/acceptance-sampling-quality-control',
    title: 'با یک نمونه، محمولهٔ تولید را بپذیریم یا رد کنیم؟',
    topic: 'احتمال · کنترل کیفیت',
    description: 'احتمال پذیرش محمولهٔ خوب و بد را با توزیع دوجمله‌ای محاسبه و ریسک دو طرف را تفسیر کن.',
    duration: '۱۰ دقیقه',
  },
  {
    href: '/lessons/transportation-shipping',
    title: 'از کدام انبار به کدام فروشگاه ارسال کنیم؟',
    topic: 'بهینه‌سازی · مسئلهٔ حمل‌ونقل',
    description: 'عرضه و تقاضا را متوازن کن، هزینه‌های مسیر را مقایسه کن و برنامهٔ ارسال کم‌هزینه را کنترل کن.',
    duration: '۱۰ دقیقه',
  },
  {
    href: '/lessons/reliability-redundancy',
    title: 'افزونگی قطعات چقدر قابلیت اطمینان را بالا می‌برد؟',
    topic: 'احتمال · قابلیت اطمینان سامانه',
    description: 'سامانهٔ سری و موازی را مدل کن و اثر پمپ و کنترل‌گر پشتیبان را با فرض‌های روشن بسنج.',
    duration: '۱۰ دقیقه',
  },
  {
    href: '/lessons/production-planning',
    title: 'یک کارگاه چه ترکیبی از دو محصول تولید کند؟',
    topic: 'برنامه‌ریزی خطی · تولید',
    description: 'قیود فر و نیروی انسانی را مدل کن، رأس‌های شدنی را بسنج و ترکیب بیشینه‌کنندهٔ سود را پیدا کن.',
    duration: '۱۰ دقیقه',
  },
  {
    href: '/lessons/inventory-eoq',
    title: 'چه مقدار سفارش بدهیم تا هزینهٔ انبار کمینه شود؟',
    topic: 'مدیریت موجودی · EOQ',
    description: 'مقدار سفارش اقتصادی را از مشتق به دست بیاور و نقطهٔ سفارش مجدد را با ذخیرهٔ اطمینان محاسبه کن.',
    duration: '۱۰ دقیقه',
  },
  {
    href: '/lessons/clinic-queueing',
    title: 'آیا سرعت پذیرش درمانگاه را بیشتر کنیم؟',
    topic: 'نظریهٔ صف · M/M/1',
    description: 'زمان انتظار، تعداد افراد صف و هزینهٔ ساعتی دو نرخ خدمت را قدم‌به‌قدم مقایسه کن.',
    duration: '۱۰ دقیقه',
  },
  {
    href: '/lessons/bayes-medical-screening',
    title: 'اگر تست مثبت شد، احتمال بیماری چقدر است؟',
    topic: 'احتمال · قضیهٔ بیز',
    description: 'با جدول ۱۰٬۰۰۰ نفره اثر شیوع کم را ببین و احتمال پسین یک یا دو تست مثبت را محاسبه کن.',
    duration: '۱۲ دقیقه',
  },
  {
    href: '/lessons/battery-dynamic-programming',
    title: 'باتری خانه را چه زمانی شارژ و تخلیه کنیم؟',
    topic: 'برنامه‌ریزی پویا · انرژی',
    description: 'حالت‌های شارژ را در چهار بازه بررسی کن و ارزان‌ترین برنامهٔ روزانه را با درنظرگرفتن تلفات بیاب.',
    duration: '۱۰ دقیقه',
  },
  {
    href: '/lessons/dijkstra-delivery-route',
    title: 'کوتاه‌ترین مسیر پیک از انبار تا مقصد',
    topic: 'الگوریتم دایکسترا · گراف',
    description: 'فاصله‌های موقت را به‌روزرسانی کن، رأس‌ها را تثبیت کن و مسیر ۱۳ کیلومتری را بازسازی کن.',
    duration: '۱۰ دقیقه',
  },
  {
    href: '/lessons/traffic-equilibrium',
    title: 'چرا بهترین مسیر هر راننده برای همه بهترین نیست؟',
    topic: 'بهینه‌سازی · ترافیک شهری',
    description: 'تعادل انتخاب مسیر را با کمینهٔ زمان جمعی و اثر عوارض ازدحام مقایسه کن.',
    duration: '۱۰ دقیقه',
  },
  {
    href: '/lessons/prime-ratios-graph-proof',
    title: 'چرا تعداد نسبت‌های اول حداکثر n−1 است؟',
    topic: 'نظریهٔ اعداد · گراف',
    description: 'نسبت‌های دو عدد را به یال تبدیل کن و با تناقضِ یک دور، کران n−1 را ثابت کن.',
    duration: '۱۲ دقیقه',
  },
  {
    href: '/lessons/economic-dispatch',
    title: 'چطور برق را با کمترین هزینه تولید کنیم؟',
    topic: 'بهینه‌سازی · شبکهٔ برق',
    description: 'سهم نیروگاه‌ها را با قید تلفات، ضرایب لاگرانژ و حل عددی تعیین کن.',
    duration: '۱۲ دقیقه',
  },
];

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
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
                  {lesson.duration}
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
