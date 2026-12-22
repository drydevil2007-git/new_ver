import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, BookOpen, CheckCircle2, Lightbulb, Zap } from 'lucide-react';
import { LatexBlock } from '@/components/MathRenderer';
import { LessonCompletionToggle } from '@/components/LessonCompletionToggle';

const canonicalUrl = 'https://danshyar.ir/lessons/traffic-equilibrium';

export const metadata: Metadata = {
  title: 'مسئلهٔ پیشرفتهٔ ریاضی: تعادل ترافیک و بهترین جریان | دانشیار',
  description:
    'تعادل انتخاب مسیر رانندگان را با کمینهٔ زمان سفر کل مقایسه کنید؛ مسئلهٔ ترافیک دو مسیر را با مشتق، هزینهٔ اجتماعی نهایی و عوارض ازدحام قدم‌به‌قدم حل کنید.',
  alternates: { canonical: canonicalUrl },
  openGraph: {
    type: 'article',
    siteName: 'دانشیار',
    locale: 'fa_IR',
    url: canonicalUrl,
    title: 'چرا انتخاب مسیرِ هر راننده بهترین مسیر برای همه نیست؟',
    description:
      'با یک مدل عددی از دو مسیر شهری، تعادل کاربران را با بهترین توزیع ترافیک برای کل شهر مقایسه کنید.',
    images: [{ url: '/og-image.jpg', alt: 'حل مسئلهٔ تعادل و بهینه‌سازی ترافیک در دانشیار' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'تعادل ترافیک در برابر بهترین مسیر برای شهر | دانشیار',
    description: 'حل گام‌به‌گام مسئله‌ای پیشرفته دربارهٔ ازدحام، بهینه‌سازی و عوارض ترافیکی.',
    images: ['/og-image.jpg'],
  },
};

const sectionClass =
  'rounded-3xl border border-slate-200/80 bg-white/90 p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/80 sm:p-7';
const equationClass =
  'my-3 rounded-2xl border border-slate-200/80 bg-slate-50/90 px-3 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-950/70 dark:text-slate-100';

function Formula({ math }: { math: string }) {
  return <LatexBlock math={math} className={equationClass} />;
}

function Step({
  number,
  title,
  children,
}: {
  number: string;
  title: string;
  children: React.ReactNode;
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

export default function TrafficEquilibriumLessonPage() {
  const lessonJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LearningResource',
    name: 'تعادل انتخاب مسیر در برابر کمینه‌کردن زمان سفر کل',
    learningResourceType: 'Worked example',
    educationalLevel: 'دانشگاهی، پیشرفته',
    inLanguage: 'fa-IR',
    isAccessibleForFree: true,
    teaches: [
      'تعادل واردرو و انتخاب مسیر',
      'بهینه‌سازی تابع محدب',
      'هزینهٔ اجتماعی نهایی',
      'برون‌ریز ازدحام',
      'عوارض پیگو',
    ],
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
              مسئلهٔ پیشرفته و کاربردی
            </span>
            <span className="rounded-full border border-sky-200 px-3 py-1 dark:border-sky-800">بهینه‌سازی · ترافیک شهری</span>
          </div>
          <h1 className="text-2xl font-black leading-[1.55] text-slate-950 dark:text-white sm:text-4xl">
            چرا بهترین مسیرِ هر راننده، بهترین مسیر برای همه نیست؟
          </h1>
          <p className="mt-3 max-w-3xl text-base leading-8 text-slate-700 dark:text-slate-200 sm:text-lg">
            ۱۲۰۰ راننده میان دو جاده انتخاب می‌کنند. اول می‌یابیم هر راننده در تعادل کدام مسیر را برمی‌گزیند؛ بعد جریان را طوری
            بازتوزیع می‌کنیم که مجموع زمان تلف‌شدهٔ همه کمینه شود و در پایان عوارض لازم برای رسیدن به آن حالت را حساب می‌کنیم.
          </p>
          <div className="mt-5 flex flex-wrap gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
            <span className="rounded-lg bg-white/80 px-3 py-2 dark:bg-slate-800">مناسب دانشجویان ریاضی، صنایع و حمل‌ونقل</span>
            <span className="rounded-lg bg-white/80 px-3 py-2 dark:bg-slate-800">زمان مطالعه: حدود ۱۰ دقیقه</span>
          </div>
        </header>

        <section className="grid gap-4 md:grid-cols-2" aria-label="خلاصهٔ کاربرد مسئله">
          <div className="rounded-2xl border border-amber-200 bg-amber-50/90 p-5 dark:border-amber-900/70 dark:bg-amber-950/30">
            <h2 className="mb-2 flex items-center gap-2 font-extrabold text-amber-950 dark:text-amber-200">
              <Lightbulb className="h-4 w-4" aria-hidden="true" /> مسئله کجاست؟
            </h2>
            <p className="text-sm leading-7 text-slate-700 dark:text-slate-200">
              راننده فقط زمان خودش را می‌بیند؛ اما ورودش به جاده، زمان سفر بقیهٔ خودروهای همان مسیر را هم بالا می‌برد. این هزینهٔ
              تحمیل‌شده به دیگران در انتخاب شخصی راننده دیده نمی‌شود.
            </p>
          </div>
          <div className="rounded-2xl border border-indigo-200 bg-indigo-50/80 p-5 dark:border-indigo-900/70 dark:bg-indigo-950/30">
            <h2 className="mb-2 flex items-center gap-2 font-extrabold text-indigo-950 dark:text-indigo-200">
              <BookOpen className="h-4 w-4" aria-hidden="true" /> ابزارهای ریاضی این حل
            </h2>
            <p className="text-sm leading-7 text-slate-700 dark:text-slate-200">
              تعادل واردرو، تابع هزینهٔ کل، مشتق‌گیری با قید توازن، محدب‌بودن و عوارض پیگو برای درونی‌کردن برون‌ریز ازدحام.
            </p>
          </div>
        </section>

        <Step number="۰" title="صورت مسئله و مدل دو جاده">
          <p>
            در یک ساعت، <strong>۱۲۰۰ خودرو</strong> باید از مبدأ به مقصد برسند. جریان مسیر A را با <span dir="ltr" className="font-mono">x</span> و
            جریان مسیر B را با <span dir="ltr" className="font-mono">y</span> نشان می‌دهیم؛ واحد هر دو خودرو بر ساعت است. زمان سفر، بر حسب دقیقه،
            با افزایش ترافیک زیاد می‌شود:
          </p>
          <Formula math={String.raw`x+y=1200,\qquad t_A(x)=10+0.00002x^2,\qquad t_B(y)=13+0.00001y^2`} />
          <p>
            پرسش‌ها: (۱) اگر هر راننده کوتاه‌ترین زمان شخصی را انتخاب کند، جریان تعادلی چقدر است؟ (۲) مدیر شبکه چه تقسیمی را برای کمینه‌کردن
            زمانِ جمعیِ همهٔ سفرها انتخاب می‌کند؟ (۳) چه عوارضی این تقسیم را برای رانندگان جذاب می‌کند؟
          </p>
          <p className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs leading-6 text-slate-600 dark:border-slate-700 dark:bg-slate-950/70 dark:text-slate-300">
            <strong>دربارهٔ مدل:</strong> ضرایب زمان سفر، فرض آموزشی‌اند و دادهٔ اندازه‌گیری‌شده از شهر خاصی نیستند. این مدل ساده فقط اثر ازدحام را
            جدا می‌کند؛ چراغ‌ها، تصادف، حمل‌ونقل عمومی و تفاوت رفتار رانندگان در آن نیامده‌اند.
          </p>
        </Step>

        <Step number="۱" title="تعادل رانندگان را پیدا کن">
          <p>
            در تعادل واردرو، هیچ راننده‌ای با تغییر یک‌طرفهٔ مسیر نمی‌تواند زمان سفر خودش را کم کند. چون در جواب هر دو مسیر استفاده می‌شوند،
            زمان آن‌ها برابر است:
          </p>
          <Formula math={String.raw`t_A(x)=t_B(1200-x)`} />
          <p>مدل زمان سفر را جای‌گذاری و ساده می‌کنیم:</p>
          <Formula math={String.raw`10+0.00002x^2=13+0.00001(1200-x)^2\quad\Longrightarrow\quad x^2+2400x-1{,}740{,}000=0`} />
          <p>از فرمول درجه‌دوم دو ریشه به‌دست می‌آید؛ ریشهٔ منفی، جریان خودرو نیست و کنار گذاشته می‌شود:</p>
          <Formula math={String.raw`x=\frac{-2400+\sqrt{12{,}720{,}000}}{2}\approx583.255\;\text{خودرو/ساعت},\qquad y=1200-x\approx616.745`} />
          <p>زمان هر دو مسیر در این تعادل تقریباً برابر است:</p>
          <Formula math={String.raw`t_A(583.255)\approx t_B(616.745)\approx16.8037\;\text{دقیقه}`} />
          <p>
            هر دو مسیر واقعاً در تعادل استفاده می‌شوند: اگر همه در B باشند، زمان A برابر ۱۰ و زمان B برابر ۲۷٫۴ دقیقه است؛ اگر همه در A باشند،
            زمان A برابر ۳۸٫۸ و زمان B برابر ۱۳ دقیقه است. پس در میان این دو حالت باید نقطه‌ای باشد که رانندگان میانشان بی‌تفاوت شوند.
          </p>
        </Step>

        <Step number="۲" title="برای شهر، زمانِ همه را کمینه کن">
          <p>
            زمان جمعیِ سفرها برابر جریان هر جاده ضرب‌در زمان سفر همان جاده است؛ واحد آن خودرو-دقیقه در ساعت است. اگر جریان A را متغیر بگیریم،
            جریان B خودبه‌خود <span dir="ltr" className="font-mono">1200−x</span> می‌شود:
          </p>
          <Formula math={String.raw`T(x)=x\,t_A(x)+(1200-x)\,t_B(1200-x)`} />
          <p>
            برای هر مسیر، مشتق «زمان کلِ روی آن مسیر» برابر زمان خود راننده به‌علاوهٔ هزینه‌ای است که با ازدحام به دیگران تحمیل می‌کند:
          </p>
          <Formula math={String.raw`MSC_A=t_A+x\,t_A\prime=10+0.00006x^2,\qquad MSC_B=t_B+y\,t_B\prime=13+0.00003y^2`} />
          <p>
            در کمینهٔ داخلی، جابه‌جایی یک خودرو از یک مسیر به دیگری نباید زمان جمعی را کم کند؛ بنابراین هزینهٔ اجتماعی نهایی دو مسیر برابر است،
            نه لزوماً زمان شخصی آن‌ها:
          </p>
          <Formula math={String.raw`10+0.00006x^2=13+0.00003(1200-x)^2\quad\Longrightarrow\quad x^2+2400x-1{,}540{,}000=0`} />
          <p>ریشهٔ مجاز و جریان مسیر دیگر:</p>
          <Formula math={String.raw`x^*=\frac{-2400+\sqrt{11{,}920{,}000}}{2}\approx526.268,\qquad y^*=1200-x^*\approx673.732\;\text{خودرو/ساعت}`} />
          <p>
            این جواب فقط یک نقطهٔ بحرانی نیست: روی بازهٔ <span dir="ltr" className="font-mono">0≤x≤1200</span> داریم
            <span dir="ltr" className="mx-1 font-mono">T\prime\prime(x)=0.00012x+0.00006(1200−x)&gt;0</span>؛ پس تابع زمان کل اکیداً محدب است و
            این ریشه، کمینهٔ یکتای سراسری است.
          </p>
        </Step>

        <Step number="۳" title="تعادل و بهترین تقسیم را کنار هم بگذار">
          <p>در تعادل شخصی، زمان هر دو مسیر برابر است؛ در بهینهٔ اجتماعی، هزینهٔ اجتماعی نهایی برابر می‌شود:</p>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
            <table dir="ltr" className="w-full min-w-[760px] border-collapse text-center text-xs sm:text-sm">
              <thead className="bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                <tr>
                  <th className="px-3 py-3 font-bold">حالت</th>
                  <th className="px-3 py-3 font-bold">A (veh/h)</th>
                  <th className="px-3 py-3 font-bold">B (veh/h)</th>
                  <th className="px-3 py-3 font-bold">tA (min)</th>
                  <th className="px-3 py-3 font-bold">tB (min)</th>
                  <th className="px-3 py-3 font-bold">T (veh·min/h)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-900">
                <tr>
                  <th className="px-3 py-3 font-bold">تعادل کاربران</th>
                  <td className="px-3 py-3">583.255</td>
                  <td className="px-3 py-3">616.745</td>
                  <td className="px-3 py-3">16.8037</td>
                  <td className="px-3 py-3">16.8037</td>
                  <td className="px-3 py-3">20,164.486</td>
                </tr>
                <tr className="bg-emerald-50/80 font-extrabold text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
                  <th className="px-3 py-3">کمینهٔ اجتماعی</th>
                  <td className="px-3 py-3">526.268</td>
                  <td className="px-3 py-3">673.732</td>
                  <td className="px-3 py-3">15.5392</td>
                  <td className="px-3 py-3">17.5392</td>
                  <td className="px-3 py-3">19,994.448</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            اعداد گرد شده‌اند؛ برای جمع زمان‌ها و درصدها از مقادیر کامل استفاده شده است.
          </p>
          <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-4 dark:border-emerald-800 dark:bg-emerald-950/35">
            <p className="font-extrabold text-emerald-950 dark:text-emerald-200">
              صرفه‌جویی مدل: حدود <span dir="ltr" className="inline-block font-mono">170.038 veh·min/h</span>
            </p>
            <p className="mt-1 text-sm leading-7 text-slate-700 dark:text-slate-200">
              با بازتوزیع جریان، مجموع زمان سفر نسبت به تعادل رانندگان حدود ۰٫۸۴۳٪ کم می‌شود. نسبت زمان کل در تعادل به کمینهٔ اجتماعی
              <span dir="ltr" className="mx-1 font-mono">1.00850</span> است؛ یعنی تعادل تقریباً ۰٫۸۵۰٪ بالاتر از کمینه می‌ایستد.
            </p>
          </div>
        </Step>

        <Step number="۴" title="عوارض چطور رانندگان را به جواب بهتر می‌رساند؟">
          <p>
            یک خودرو فقط زمان خودش را در نظر می‌گیرد، اما ورودش، زمان خودروهای دیگر همان مسیر را هم بالا می‌برد. هزینهٔ تحمیل‌شده به دیگران برابر
            «جریان مسیر ضرب‌در مشتق زمان سفر» است. در جواب اجتماعی، عوارضِ زمان‌معادل چنین‌اند:
          </p>
          <Formula math={String.raw`\tau_A=x^*t_A\prime(x^*)=0.00004(x^*)^2\approx11.0783\;\text{دقیقه‌معادل},\qquad \tau_B=y^*t_B\prime(y^*)=0.00002(y^*)^2\approx9.0783\;\text{دقیقه‌معادل}`} />
          <p>
            وقتی این عوارض به زمان شخصی افزوده شوند، هزینهٔ تعمیم‌یافتهٔ هر دو مسیر برابر هزینهٔ اجتماعی نهایی می‌شود:
          </p>
          <Formula math={String.raw`t_A(x^*)+\tau_A\approx15.5392+11.0783=26.6175,\qquad t_B(y^*)+\tau_B\approx17.5392+9.0783=26.6175`} />
          <p>
            در دنیای واقعی، عوارض پولی‌اند: برای تبدیل دقیقه‌معادل به مبلغ، آن را در ارزش زمانی هر دقیقه برای راننده ضرب می‌کنند. اینجا فقط سازوکار
            ریاضی را نشان دادیم؛ انتخاب مبلغ واقعی به ارزش زمان، عدالت توزیعی و سیاست شهری وابسته است.
          </p>
        </Step>

        <section className="rounded-3xl border border-rose-200 bg-rose-50/80 p-5 dark:border-rose-900/70 dark:bg-rose-950/25 sm:p-7">
          <h2 className="text-lg font-extrabold text-rose-950 dark:text-rose-200">سه اشتباه رایج</h2>
          <ul className="mt-3 list-inside list-disc space-y-2 text-sm leading-7 text-slate-700 dark:text-slate-200">
            <li>برابرکردن زمان مسیرها برای کمینهٔ اجتماعی؛ این شرط تعادل کاربران است، نه کمینهٔ زمان جمعی.</li>
            <li>فراموش‌کردن عامل <span dir="ltr" className="font-mono">x t\prime(x)</span> در هزینهٔ ازدحامی که به دیگران تحمیل می‌شود.</li>
            <li>نگه‌داشتن ریشهٔ منفی معادله با وجود اینکه جریان خودرو نمی‌تواند منفی باشد.</li>
          </ul>
        </section>

        <div className="flex items-start gap-2 rounded-xl bg-sky-50 p-4 text-sm leading-7 text-sky-950 dark:bg-sky-950/40 dark:text-sky-100">
          <CheckCircle2 className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>
            نکتهٔ اصلی: تعادل می‌گوید «هیچ راننده‌ای با تغییر مسیر سود نمی‌کند»؛ بهینهٔ اجتماعی می‌گوید «هیچ جابه‌جاییِ کوچک، زمان جمعی را کم نمی‌کند».
            این دو پاسخ فقط وقتی یکی می‌شوند که اثر ازدحام بر دیگران هم در تصمیم فردی دیده شود.
          </p>
        </div>

        <footer className="flex flex-col gap-3 rounded-3xl border border-slate-200 bg-white/85 p-5 dark:border-slate-800 dark:bg-slate-900/75 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div>
            <h2 className="font-extrabold text-slate-900 dark:text-white">از مسئلهٔ قبلی ادامه بده</h2>
            <p className="mt-1 text-sm leading-7 text-slate-600 dark:text-slate-300">
              در مسئلهٔ نیروگاه‌ها، لاگرانژ تولید را با تلفات شبکه هماهنگ می‌کرد؛ اینجا مشتق، ازدحامِ تحمیل‌شده به دیگران را آشکار می‌کند.
            </p>
            <div className="mt-3">
              <LessonCompletionToggle slug="traffic-equilibrium" />
            </div>
          </div>
          <Link
            href="/lessons/economic-dispatch"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-sky-700 px-4 py-3 text-sm font-bold text-white hover:bg-sky-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:bg-sky-600 dark:hover:bg-sky-500"
          >
            درس بهینه‌سازی نیروگاه‌ها
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </footer>
      </article>
    </main>
  );
}
