import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, CheckCircle2, Lightbulb, Zap } from 'lucide-react';
import { LatexBlock } from '@/components/MathRenderer';
import { LessonCompletionToggle } from '@/components/LessonCompletionToggle';

const canonicalUrl = 'https://danshyar.ir/lessons/prime-ratios-graph-proof';
const questionUrl = 'https://fa.ims.ir/wp-content/uploads/2023/07/45th-IMC-Q1st-day.pdf';
const solutionUrl = 'https://fa.ims.ir/wp-content/uploads/2023/07/45th-IMC-A1st-day.pdf';
const archiveUrl =
  'https://fa.ims.ir/%D9%85%D8%B3%D8%A7%D8%A8%D9%82%D9%87-%D8%B1%DB%8C%D8%A7%D8%B6%DB%8C-%D8%AF%D8%A7%D9%86%D8%B4%D8%AC%D9%88%DB%8C%DB%8C/%D8%B3%D9%88%D8%A7%D9%84%D8%A7%D8%AA-%D9%88-%D9%BE%D8%A7%D8%B3%D8%AE%E2%80%8C%D9%87%D8%A7%DB%8C-%D9%85%D8%B3%D8%A7%D8%A8%D9%82%D8%A7%D8%AA/';

export const metadata: Metadata = {
  title: 'قضیهٔ نسبت‌های اول با گراف؛ اثبات قدم‌به‌قدم | دانشیار',
  description:
    'سؤال ۳ روز اول چهل‌وپنجمین مسابقهٔ ریاضی دانشجویی را با یک گراف ساده، اصل لانه‌کبوتری و یکتایی تجزیهٔ اعداد اول حل کنید.',
  alternates: { canonical: canonicalUrl },
  openGraph: {
    type: 'article',
    siteName: 'دانشیار',
    locale: 'fa_IR',
    url: canonicalUrl,
    title: 'چرا تعداد نسبت‌های اول حداکثر n−1 است؟',
    description: 'حل قدم‌به‌قدم یک مسئلهٔ چالشی نظریهٔ اعداد با ایدهٔ گراف و تجزیهٔ یکتای اول.',
    images: [{ url: '/og-image.jpg', alt: 'اثبات گرافی دربارهٔ نسبت‌های اول در دانشیار' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'قضیهٔ نسبت‌های اول با گراف | دانشیار',
    description: 'مسئله‌ای از مسابقهٔ ریاضی دانشجویی، با اثبات کامل و مثال عددی.',
    images: ['/og-image.jpg'],
  },
};

const sectionClass =
  'rounded-3xl border border-slate-200/80 bg-white/90 p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/80 sm:p-7';
const equationClass =
  'my-3 overflow-x-auto rounded-2xl border border-slate-200/80 bg-slate-50/90 px-3 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-950/70 dark:text-slate-100';

function Formula({ math }: { math: string }) {
  return <LatexBlock math={math} className={equationClass} />;
}

function Step({ number, title, children }: { number: string; title: string; children: ReactNode }) {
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

function SourceLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="font-bold text-sky-800 underline decoration-sky-300 underline-offset-4 hover:text-sky-600 dark:text-sky-300"
    >
      {children}
    </a>
  );
}

export default function PrimeRatiosGraphProofPage() {
  const lessonJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LearningResource',
    name: 'چرا تعداد نسبت‌های اول حداکثر n−1 است؟',
    learningResourceType: 'Worked example',
    educationalLevel: 'دانشگاهی، نظریهٔ اعداد',
    inLanguage: 'fa-IR',
    isAccessibleForFree: true,
    teaches: ['نظریهٔ اعداد', 'گراف', 'جنگل', 'تجزیهٔ یکتای اعداد اول'],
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
          href="/lessons"
          className="inline-flex items-center gap-2 rounded-lg text-sm font-bold text-sky-700 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:text-sky-300"
        >
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
          بازگشت به مسئله‌های حل‌شده
        </Link>

        <header className="overflow-hidden rounded-3xl border border-sky-200/80 bg-gradient-to-br from-sky-50 via-white to-indigo-50 p-6 shadow-sm dark:border-sky-900/70 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/40 sm:p-9">
          <div className="mb-4 flex flex-wrap items-center gap-2 text-xs font-bold text-sky-800 dark:text-sky-200">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-3 py-1 dark:bg-sky-950">
              <Zap className="h-3.5 w-3.5" aria-hidden="true" />
              مسئلهٔ چالشی مسابقه‌ای
            </span>
            <span className="rounded-full border border-sky-200 px-3 py-1 dark:border-sky-800">
              نظریهٔ اعداد · گراف
            </span>
          </div>
          <h1 className="text-2xl font-black leading-[1.55] text-slate-950 dark:text-white sm:text-4xl">
            چرا تعداد نسبت‌های اول حداکثر n−1 است؟
          </h1>
          <p className="mt-3 max-w-3xl text-base leading-8 text-slate-700 dark:text-slate-200 sm:text-lg">
            یک سؤال زیبا از مسابقهٔ ریاضی دانشجویی: نسبت‌های میان چند عدد را به یال‌های یک گراف تبدیل می‌کنیم؛ بعد نشان می‌دهیم هر دور در این گراف با تجزیهٔ یکتای اعداد اول ناسازگار است.
          </p>
          <div className="mt-5 flex flex-wrap gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
            <span className="rounded-lg bg-white/80 px-3 py-2 dark:bg-slate-800">مسابقهٔ چهل‌وپنجم · روز اول · سؤال ۳</span>
            <span className="rounded-lg bg-white/80 px-3 py-2 dark:bg-slate-800">زمان مطالعه: حدود ۱۲ دقیقه</span>
          </div>
        </header>

        <section className="grid gap-4 md:grid-cols-2" aria-label="ایده و ابزارهای حل">
          <div className="rounded-2xl border border-amber-200 bg-amber-50/90 p-5 dark:border-amber-900/70 dark:bg-amber-950/30">
            <h2 className="mb-2 flex items-center gap-2 font-extrabold text-amber-950 dark:text-amber-200">
              <Lightbulb className="h-4 w-4" aria-hidden="true" /> ایده در یک خط
            </h2>
            <p className="text-sm leading-7 text-slate-700 dark:text-slate-200">
              هر نسبتِ اول را یک یال بگیر؛ اگر دست‌کم n نسبت داشته باشیم، گراف دور دارد، اما حاصل‌ضرب نسبت‌های دور نمی‌تواند با اول‌بودن و متمایزبودن برچسب‌ها برابر ۱ شود.
            </p>
          </div>
          <div className="rounded-2xl border border-indigo-200 bg-indigo-50/80 p-5 dark:border-indigo-900/70 dark:bg-indigo-950/30">
            <h2 className="mb-2 flex items-center gap-2 font-extrabold text-indigo-950 dark:text-indigo-200">
              <BookOpen className="h-4 w-4" aria-hidden="true" /> ابزارهای این اثبات
            </h2>
            <p className="text-sm leading-7 text-slate-700 dark:text-slate-200">
              ساخت گراف، شمارش یال‌های جنگل، ضرب تلسکوپی نسبت‌ها و یکتایی تجزیه به عوامل اول.
            </p>
          </div>
        </section>

        <Step number="۰" title="صورت مسئله">
          <p>
            اعداد طبیعیِ متمایز <span dir="ltr" className="font-mono">a₁,…,aₙ</span> را در نظر بگیرید و مجموعهٔ نسبت‌های مرتب را چنین تعریف کنید:
          </p>
          <Formula math={'A=\\left\\{\\frac{a_i}{a_j}:1\\le i,j\\le n\\right\\}'} />
          <p>
            ثابت کنید تعداد اعداد اولِ متمایزی که در <span dir="ltr" className="font-mono">A</span> هستند، حداکثر <span dir="ltr" className="font-mono">n−1</span> است. منظور از «عدد اولِ موجود در A» نسبتی است که مقدارش یک عدد اولِ صحیح باشد.
          </p>
          <p className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs leading-6 text-slate-600 dark:border-slate-700 dark:bg-slate-950/70 dark:text-slate-300">
            این صورت مسئله، سؤال ۳ روز اولِ چهل‌وپنجمین مسابقهٔ ریاضی دانشجویی کشور است که در تیر ۱۴۰۲ برگزار شد. متن رسمی را در <SourceLink href={questionUrl}>فایل سؤال‌ها</SourceLink> ببینید.
          </p>
        </Step>

        <Step number="۱" title="از هر نسبتِ اول، یک یال بساز">
          <p>
            رأس‌های گراف را شماره‌های <span dir="ltr" className="font-mono">1,…,n</span> می‌گیریم؛ رأس <span dir="ltr" className="font-mono">i</span> نمایندهٔ عدد <span dir="ltr" className="font-mono">aᵢ</span> است. برای هر عدد اولِ متمایز <span dir="ltr" className="font-mono">p</span> در <span dir="ltr" className="font-mono">A</span>، یک جفت اندیس انتخاب می‌کنیم که
          </p>
          <Formula math={'\\frac{a_i}{a_j}=p'} />
          <p>
            و بین رأس‌های <span dir="ltr" className="font-mono">i</span> و <span dir="ltr" className="font-mono">j</span> یالی با برچسب <span dir="ltr" className="font-mono">p</span> می‌کشیم. اگر همان عدد اول از چند جفت به‌دست بیاید، فقط یکی را انتخاب می‌کنیم؛ پس به ازای هر عدد اول دقیقاً یک یال داریم.
          </p>
          <p>
            دو عدد اولِ متفاوت نمی‌توانند روی یک جفت رأس قرار بگیرند: در یک جهت، نسبت یکتا است؛ در جهت برعکس، نسبت معکوسِ عددی بزرگ‌تر از ۱ می‌شود و عدد اول نیست. بنابراین گراف ما یالِ موازی ندارد.
          </p>
        </Step>

        <Step number="۲" title="اگر نسبت‌های اول زیاد باشند، دور پیدا می‌شود">
          <p>
            فرضِ خلاف کنیم دست‌کم <span dir="ltr" className="font-mono">n</span> عدد اولِ متمایز در <span dir="ltr" className="font-mono">A</span> باشد. گرافی با <span dir="ltr" className="font-mono">n</span> رأس و دست‌کم <span dir="ltr" className="font-mono">n</span> یال ساخته‌ایم. اما گراف بی‌دور با <span dir="ltr" className="font-mono">n</span> رأس، یعنی جنگل، حداکثر <span dir="ltr" className="font-mono">n−1</span> یال دارد؛ پس گراف حتماً یک دور دارد.
          </p>
          <p className="rounded-xl bg-sky-50 p-3 text-sm leading-7 text-sky-950 dark:bg-sky-950/40 dark:text-sky-100">
            <strong>یادآوری:</strong> هر مؤلفهٔ درختی با <span dir="ltr" className="font-mono">v</span> رأس، <span dir="ltr" className="font-mono">v−1</span> یال دارد. اگر جنگل <span dir="ltr" className="font-mono">c</span> مؤلفه داشته باشد، تعداد یال‌هایش <span dir="ltr" className="font-mono">n−c≤n−1</span> است.
          </p>
        </Step>

        <Step number="۳" title="ضرب نسبت‌ها روی دور، به تناقض می‌رسد">
          <p>
            یک دور ساده را دنبال کنید. روی هر یال، برچسب یک عدد اولِ متمایز است. اگر در جهت حرکت روی دور از <span dir="ltr" className="font-mono">iᵣ</span> به <span dir="ltr" className="font-mono">iᵣ₊₁</span> برویم، نسبت دو عددِ متناظر یا همان عدد اول است یا معکوس آن:
          </p>
          <Formula math={'\\frac{a_{i_{r+1}}}{a_{i_r}}\\in\\left\\{p_r,\\frac{1}{p_r}\\right\\}'} />
          <p>
            حالا نسبت‌های پیاپی را در تمام دور ضرب می‌کنیم. همهٔ عواملِ <span dir="ltr" className="font-mono">aᵢ</span> ساده می‌شوند و حاصل دقیقاً ۱ است:
          </p>
          <Formula math={'\\prod_{r=1}^{k}\\frac{a_{i_{r+1}}}{a_{i_r}}=1=\\prod_{r=1}^{k}p_r^{\\varepsilon_r},\\qquad \\varepsilon_r\\in\\{-1,1\\}'} />
          <p>
            این برابری ناممکن است. اگر توان‌های مثبت و منفی را جدا کنیم، حاصل‌ضربِ یک دسته از این اعداد اول باید با حاصل‌ضرب دستهٔ دیگر برابر شود؛ ولی برچسب‌های دور، اول‌های متمایزند و دو دسته عامل مشترکی ندارند. یکتایی تجزیهٔ اعداد به عوامل اول چنین برابری‌ای را رد می‌کند.
          </p>
          <div className="flex items-start gap-2 rounded-xl bg-rose-50 p-3 text-sm leading-7 text-rose-950 dark:bg-rose-950/35 dark:text-rose-100">
            <CheckCircle2 className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
            <p>پس گراف نمی‌تواند دور داشته باشد؛ یعنی گرافِ نسبت‌های اول یک جنگل است.</p>
          </div>
        </Step>

        <Step number="۴" title="نتیجه: حداکثر n−1 نسبتِ اول">
          <p>
            اگر <span dir="ltr" className="font-mono">m</span> تعداد اعداد اولِ متمایزِ مجموعهٔ <span dir="ltr" className="font-mono">A</span> باشد، گراف جنگلی که ساختیم دقیقاً <span dir="ltr" className="font-mono">m</span> یال و <span dir="ltr" className="font-mono">n</span> رأس دارد. هر جنگل با <span dir="ltr" className="font-mono">c≥1</span> مؤلفه، <span dir="ltr" className="font-mono">n−c</span> یال دارد؛ بنابراین
          </p>
          <Formula math={'m=n-c\\le n-1'} />
          <p className="font-extrabold text-emerald-800 dark:text-emerald-300">
            پس تعداد اعداد اولِ متمایز در A حداکثر n−1 است؛ همان چیزی که باید ثابت می‌کردیم.
          </p>
        </Step>

        <Step number="۵" title="مثال کامل: چهار عدد و سه نسبت اول">
          <p>
            اعداد <span dir="ltr" className="font-mono">2, 6, 30, 210</span> را انتخاب کنیم. نسبت‌های بزرگ‌تر از ۱ میان آن‌ها چنین‌اند:
          </p>
          <Formula math={'\\frac{6}{2}=3,\\quad \\frac{30}{6}=5,\\quad \\frac{210}{30}=7,\\quad \\frac{30}{2}=15,\\quad \\frac{210}{6}=35,\\quad \\frac{210}{2}=105'} />
          <p>
            نسبت‌های معکوس از ۱ کوچک‌ترند و نسبت هر عدد به خودش ۱ است؛ پس تنها نسبت‌های اولِ مجموعه <span dir="ltr" className="font-mono">3، 5، 7</span> هستند. گرافی که از این نسبت‌های اول می‌سازیم، این مسیر است:
          </p>
          <Formula math={'2\\xleftrightarrow{\\,3\\,}6\\xleftrightarrow{\\,5\\,}30\\xleftrightarrow{\\,7\\,}210'} />
          <p>
            سه یال و چهار رأس داریم؛ یعنی دقیقاً <span dir="ltr" className="font-mono">n−1=3</span> نسبت اول. پس کران مسئله در این مثال به دست می‌آید و از این بهتر نمی‌توان نتیجهٔ کلی را کم کرد.
          </p>
          <p className="rounded-xl border border-indigo-200 bg-indigo-50/80 p-3 text-sm leading-7 text-indigo-950 dark:border-indigo-900 dark:bg-indigo-950/30 dark:text-indigo-100">
            <strong>پیوند شهودی با کاربرد:</strong> در یک شبکهٔ تبدیل واحد یا نرخ‌های تبدیلِ سازگار، حاصل‌ضرب نسبت‌ها روی هر مسیر بسته باید ۱ باشد. این برهان هم همین قانونِ «مسیر بسته» را به کار می‌گیرد؛ فقط برچسب‌های اولِ متمایز اجازه نمی‌دهند چنین چرخه‌ای شکل بگیرد.
          </p>
        </Step>

        <section className="rounded-3xl border border-rose-200 bg-rose-50/80 p-5 dark:border-rose-900/70 dark:bg-rose-950/25 sm:p-7">
          <h2 className="text-lg font-extrabold text-rose-950 dark:text-rose-200">سه نکته‌ای که در اثبات نباید جا بیفتد</h2>
          <ul className="mt-3 list-inside list-disc space-y-2 text-sm leading-7 text-slate-700 dark:text-slate-200">
            <li>برای هر عدد اول فقط یک جفت اندیس انتخاب می‌کنیم؛ یک اول ممکن است از چند نسبت به‌دست بیاید.</li>
            <li>گراف را بدون یال موازی می‌سازیم؛ دو رأس ثابت نمی‌توانند دو نسبتِ اولِ متفاوت بدهند.</li>
            <li>تناقض دور از ضرب تلسکوپی نسبت‌ها و متمایزبودنِ اول‌های روی دور می‌آید، نه صرفاً از اول‌بودن هر برچسب به‌تنهایی.</li>
          </ul>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white/85 p-5 dark:border-slate-800 dark:bg-slate-900/75 sm:p-7">
          <h2 className="flex items-center gap-2 font-extrabold text-slate-900 dark:text-white">
            <BookOpen className="h-4 w-4" aria-hidden="true" /> منابع رسمی
          </h2>
          <p className="mt-2 text-sm leading-7 text-slate-700 dark:text-slate-200">
            این سؤال در آرشیو <SourceLink href={archiveUrl}>انجمن ریاضی ایران</SourceLink>، زیر عنوان چهل‌وپنجمین مسابقهٔ ریاضی دانشجویی کشور ثبت شده است. متن را در <SourceLink href={questionUrl}>PDF سؤال‌های روز اول</SourceLink> و راه‌حل منتشرشده را در <SourceLink href={solutionUrl}>PDF پاسخ‌های روز اول</SourceLink> ببینید. توضیح این صفحه بازنویسی آموزشی و قدم‌به‌قدمِ همان ایدهٔ گرافی است.
          </p>
        </section>

        <footer className="flex flex-col gap-3 rounded-3xl border border-slate-200 bg-white/85 p-5 dark:border-slate-800 dark:bg-slate-900/75 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div>
            <h2 className="font-extrabold text-slate-900 dark:text-white">خلاصهٔ یک‌خطی</h2>
            <p className="mt-1 text-sm leading-7 text-slate-600 dark:text-slate-300">
              نسبت‌های اول را یال کن؛ دور باعث رابطه‌ای ناممکن میان اول‌های متمایز می‌شود؛ پس گراف جنگل و تعداد یال‌ها حداکثر n−1 است.
            </p>
            <div className="mt-3">
              <LessonCompletionToggle slug="prime-ratios-graph-proof" />
            </div>
          </div>
          <Link
            href="/lessons"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-sky-700 px-4 py-3 text-sm font-bold text-white hover:bg-sky-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:bg-sky-600 dark:hover:bg-sky-500"
          >
            دیدن همهٔ مسئله‌های حل‌شده
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </footer>
      </article>
    </main>
  );
}
