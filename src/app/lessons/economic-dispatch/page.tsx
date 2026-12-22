import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, BookOpen, CheckCircle2, Lightbulb, Zap } from 'lucide-react';
import { LatexBlock } from '@/components/MathRenderer';
import { LessonCompletionToggle } from '@/components/LessonCompletionToggle';

const canonicalUrl = 'https://danshyar.ir/lessons/economic-dispatch';

export const metadata: Metadata = {
  title: 'مسئلهٔ پیشرفتهٔ ریاضی: توزیع بهینهٔ بار نیروگاه‌ها | دانشیار',
  description:
    'یک مسئلهٔ کاربردی بهینه‌سازی غیرخطی در شبکهٔ برق را با تلفات انتقال، ضرایب لاگرانژ و روش نیوتن قدم‌به‌قدم حل کنید.',
  alternates: { canonical: canonicalUrl },
  openGraph: {
    type: 'article',
    siteName: 'دانشیار',
    locale: 'fa_IR',
    url: canonicalUrl,
    title: 'توزیع بهینهٔ بار نیروگاه‌ها؛ حل قدم‌به‌قدم یک مسئلهٔ پیشرفتهٔ ریاضی',
    description:
      'کم‌هزینه‌ترین راه تأمین برق ۵۰۰ مگاواتی را با درنظرگرفتن تلفات خطوط انتقال پیدا کنید.',
    images: [{ url: '/og-image.jpg', alt: 'حل مسئلهٔ بهینه‌سازی شبکهٔ برق در دانشیار' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'توزیع بهینهٔ بار نیروگاه‌ها | دانشیار',
    description: 'حل گام‌به‌گام مسئله‌ای پیشرفته از بهینه‌سازی غیرخطی و شبکهٔ برق.',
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

export default function EconomicDispatchLessonPage() {
  const lessonJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LearningResource',
    name: 'توزیع بهینهٔ بار نیروگاه‌ها با درنظرگرفتن تلفات شبکه',
    learningResourceType: 'Worked example',
    educationalLevel: 'دانشگاهی، پیشرفته',
    inLanguage: 'fa-IR',
    isAccessibleForFree: true,
    teaches: ['بهینه‌سازی غیرخطی', 'ضرایب لاگرانژ', 'شرط KKT', 'روش نیوتن', 'تلفات انتقال برق'],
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
            <span className="rounded-full border border-sky-200 px-3 py-1 dark:border-sky-800">بهینه‌سازی · شبکهٔ برق</span>
          </div>
          <h1 className="text-2xl font-black leading-[1.55] text-slate-950 dark:text-white sm:text-4xl">
            چطور برق را با کمترین هزینه تولید کنیم؟
          </h1>
          <p className="mt-3 max-w-3xl text-base leading-8 text-slate-700 dark:text-slate-200 sm:text-lg">
            یک مسئلهٔ واقعی‌محور از ریاضی مهندسی: سهم سه نیروگاه را طوری تعیین می‌کنیم که تقاضای برق شهر تأمین شود،
            تلفات خطوط جبران شود و هزینهٔ کل تولید در هر ساعت کمینه بماند.
          </p>
          <div className="mt-5 flex flex-wrap gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
            <span className="rounded-lg bg-white/80 px-3 py-2 dark:bg-slate-800">مناسب دانشجویان مهندسی برق، صنایع و ریاضی</span>
            <span className="rounded-lg bg-white/80 px-3 py-2 dark:bg-slate-800">زمان مطالعه: حدود ۱۲ دقیقه</span>
          </div>
        </header>

        <section className="grid gap-4 md:grid-cols-2" aria-label="خلاصهٔ کاربرد مسئله">
          <div className="rounded-2xl border border-amber-200 bg-amber-50/90 p-5 dark:border-amber-900/70 dark:bg-amber-950/30">
            <h2 className="mb-2 flex items-center gap-2 font-extrabold text-amber-950 dark:text-amber-200">
              <Lightbulb className="h-4 w-4" aria-hidden="true" /> چرا این مسئله واقعی است؟
            </h2>
            <p className="text-sm leading-7 text-slate-700 dark:text-slate-200">
              اپراتور شبکه باید بداند هر نیروگاه چند مگاوات تولید کند. تولید بیشتر هزینه دارد و انتقال برق هم بخشی از انرژی را به شکل گرما تلف می‌کند؛ پس «تقسیم برابر بار» لزوماً جواب ارزان یا حتی جواب درست نیست.
            </p>
          </div>
          <div className="rounded-2xl border border-indigo-200 bg-indigo-50/80 p-5 dark:border-indigo-900/70 dark:bg-indigo-950/30">
            <h2 className="mb-2 flex items-center gap-2 font-extrabold text-indigo-950 dark:text-indigo-200">
              <BookOpen className="h-4 w-4" aria-hidden="true" /> ابزارهای ریاضی این حل
            </h2>
            <p className="text-sm leading-7 text-slate-700 dark:text-slate-200">
              مشتق و هزینهٔ نهایی، بهینه‌سازی با قید، ضرایب لاگرانژ، شرط بهینگی KKT و حل عددی با روش نیوتن.
            </p>
          </div>
        </section>

        <Step number="۰" title="صورت مسئله">
          <p>
            سه نیروگاه حرارتی باید تقاضای <strong>۵۰۰ مگاوات</strong> را تأمین کنند. متغیرهای مسئله، توان تولیدی هر نیروگاه‌اند؛ یعنی
            <span dir="ltr" className="mx-1 font-mono">P₁, P₂, P₃</span> برحسب مگاوات. هزینهٔ تولید هر نیروگاه (دلار بر ساعت) با یک تابع درجه‌دوم مدل شده است:
          </p>
          <Formula math={'\\begin{aligned} C_1(P_1)&=500+5P_1+0.004P_1^2\\\\ C_2(P_2)&=400+5.5P_2+0.003P_2^2\\\\ C_3(P_3)&=200+6P_3+0.002P_3^2 \\end{aligned}'} />
          <p>مدل ساده‌شدهٔ تلفات خطوط انتقال را هم چنین فرض می‌کنیم:</p>
          <Formula math={'L(P)=0.0001P_1^2+0.00015P_2^2+0.0002P_3^2 \\quad (\\text{MW})'} />
          <p>
            چون بخشی از برق در مسیر تلف می‌شود، شبکه باید به اندازهٔ تقاضا به‌اضافهٔ تلفات تولید کند. حدود فنی هر واحد نیز چنین است:
          </p>
          <Formula math={'P_1+P_2+P_3-L(P)=500,\\qquad 50\\le P_1\\le250,\\;50\\le P_2\\le200,\\;50\\le P_3\\le300'} />
          <p className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs leading-6 text-slate-600 dark:border-slate-700 dark:bg-slate-950/70 dark:text-slate-300">
            <strong>دربارهٔ مدل:</strong> رابطهٔ تلفاتِ درجه‌دوم برای آموزش و حل این مثال ساخته شده و تقریب ساده‌ای از شبکه است؛ در بهره‌برداری واقعی، ضرایب از مشخصات همان شبکه و شرایط لحظه‌ای به‌دست می‌آیند.
          </p>
        </Step>

        <Step number="۱" title="تابع هدف و قید توازن را بنویس">
          <p>هزینهٔ کل، جمع هزینه‌های سه واحد است. دنبال کمترین مقدار این تابع هستیم، اما توان خالص تحویلی به مصرف‌کننده باید دقیقاً ۵۰۰ مگاوات باشد:</p>
          <Formula math={'\\min_{P_1,P_2,P_3}\\; C=C_1+C_2+C_3 \\qquad \\text{با قید} \\qquad \\sum_{i=1}^{3}P_i-L(P)=500'} />
          <p>
            در نقطهٔ بهینه هر سه نیروگاه داخل بازهٔ مجاز قرار می‌گیرند؛ بنابراین فعلاً قیدهای حد بالا و پایین فعال نیستند. در پایان این فرض را با جواب عددی بررسی می‌کنیم.
          </p>
        </Step>

        <Step number="۲" title="شرط لاگرانژ را بساز؛ تلفات را فراموش نکن">
          <p>
            ضریب لاگرانژِ قید توان را <span dir="ltr" className="font-mono">λ</span> می‌نامیم. با نوشتن لاگرانژین و صفرکردن مشتق‌ها نسبت به سه توان تولید، به این شرط می‌رسیم:
          </p>
          <Formula math={'\\mathcal{L}=\\sum_i C_i(P_i)+\\lambda\\left[500+L(P)-\\sum_iP_i\\right]'} />
          <Formula math={'\\frac{dC_i}{dP_i}=\\lambda\\left(1-\\frac{\\partial L}{\\partial P_i}\\right)\\qquad (i=1,2,3)'} />
          <p>
            مشتق هزینه‌ها (هزینهٔ نهایی) و مشتق تلفات عبارت‌اند از:
          </p>
          <Formula math={'\\begin{aligned} MC_1&=5+0.008P_1 &\\quad& \\frac{\\partial L}{\\partial P_1}=0.0002P_1\\\\ MC_2&=5.5+0.006P_2 && \\frac{\\partial L}{\\partial P_2}=0.0003P_2\\\\ MC_3&=6+0.004P_3 && \\frac{\\partial L}{\\partial P_3}=0.0004P_3 \\end{aligned}'} />
          <p>
            اگر تلفات را نادیده می‌گرفتیم، هزینهٔ نهایی سه نیروگاه برابر می‌شد؛ اما اینجا بخشی از افزایش تولید هم در مسیر تلف می‌شود. پس باید «هزینهٔ نهاییِ تعدیل‌شده با تلفات» را برابر کنیم.
          </p>
        </Step>

        <Step number="۳" title="سه مجهول را به یک مجهول تبدیل کن">
          <p>هر معادلهٔ لاگرانژ را برای توان همان نیروگاه حل می‌کنیم. در نتیجه هر سه توان تابعی از یک عدد، یعنی λ، می‌شوند:</p>
          <Formula math={'P_1(\\lambda)=\\frac{\\lambda-5}{0.008+0.0002\\lambda},\\quad P_2(\\lambda)=\\frac{\\lambda-5.5}{0.006+0.0003\\lambda},\\quad P_3(\\lambda)=\\frac{\\lambda-6}{0.004+0.0004\\lambda}'} />
          <p>
            این رابطه‌ها را در قید توازن می‌گذاریم و یک تابع تک‌متغیره می‌سازیم. جواب زمانی پیدا می‌شود که ترازِ باقی‌مانده به صفر برسد:
          </p>
          <Formula math={'f(\\lambda)=P_1(\\lambda)+P_2(\\lambda)+P_3(\\lambda)-L(P(\\lambda))-500=0'} />
          <p>برای حل این معادله از روش نیوتن استفاده می‌کنیم:</p>
          <Formula math={'\\lambda_{k+1}=\\lambda_k-\\frac{f(\\lambda_k)}{f\\prime(\\lambda_k)},\\qquad f\\prime(\\lambda)=\\sum_i\\left(1-2a_iP_i\\right)\\frac{dP_i}{d\\lambda}'} />
          <p>
            در این رابطه، اگر تلفات را به‌شکل <span dir="ltr" className="font-mono">L=ΣaᵢPᵢ²</span> بنویسیم، ضرایب مدل ما <span dir="ltr" className="font-mono">a₁=0.0001</span>، <span dir="ltr" className="font-mono">a₂=0.00015</span> و <span dir="ltr" className="font-mono">a₃=0.0002</span> هستند.
          </p>
          <p className="text-sm">
            از حدس آغازین <span dir="ltr" className="font-mono">λ₀=6.5</span> شروع می‌کنیم. هر سطر، حدس بعدی و توان‌های متناظر را نشان می‌دهد؛ مقدار <span dir="ltr" className="font-mono">f(λ)</span> باید به صفر نزدیک شود.
          </p>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
            <table dir="ltr" className="w-full min-w-[620px] border-collapse text-center text-xs sm:text-sm">
              <thead className="bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                <tr>
                  <th className="px-3 py-3 font-bold">k</th>
                  <th className="px-3 py-3 font-bold">λ ($/MWh)</th>
                  <th className="px-3 py-3 font-bold">P₁ (MW)</th>
                  <th className="px-3 py-3 font-bold">P₂ (MW)</th>
                  <th className="px-3 py-3 font-bold">P₃ (MW)</th>
                  <th className="px-3 py-3 font-bold">f(λ) (MW)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-900">
                <tr><td className="px-3 py-3">0</td><td className="px-3 py-3">6.500000</td><td className="px-3 py-3">161.2903</td><td className="px-3 py-3">125.7862</td><td className="px-3 py-3">75.7576</td><td className="px-3 py-3 text-rose-600">−143.2886</td></tr>
                <tr><td className="px-3 py-3">1</td><td className="px-3 py-3">6.898417</td><td className="px-3 py-3">202.3967</td><td className="px-3 py-3">173.2960</td><td className="px-3 py-3">132.9143</td><td className="px-3 py-3 text-amber-700">−3.5274</td></tr>
                <tr><td className="px-3 py-3">2</td><td className="px-3 py-3">6.908726</td><td className="px-3 py-3">203.4510</td><td className="px-3 py-3">174.5067</td><td className="px-3 py-3">134.3575</td><td className="px-3 py-3 text-emerald-700">−0.0022</td></tr>
                <tr className="bg-emerald-50/80 font-extrabold text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200"><td className="px-3 py-3">3</td><td className="px-3 py-3">6.908732</td><td className="px-3 py-3">203.4517</td><td className="px-3 py-3">174.5075</td><td className="px-3 py-3">134.3584</td><td className="px-3 py-3">≈ 0</td></tr>
              </tbody>
            </table>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            اعداد جدول با گردکردن نمایش داده شده‌اند؛ محاسبات داخلی برای جواب نهایی رقم‌های بیشتری نگه می‌دارند.
          </p>
        </Step>

        <Step number="۴" title="جواب نهایی: سهم هر نیروگاه و هزینهٔ برق">
          <p>در نقطهٔ بهینه، توان‌ها و تلفات چنین‌اند:</p>
          <Formula math={'\\begin{aligned} P_1^*&=203.452\\;\\text{MW}, & P_2^*&=174.507\\;\\text{MW}, & P_3^*&=134.358\\;\\text{MW}\\\\ L^*&=4.139+4.568+3.610=12.318\\;\\text{MW}\\\\ P_1^*+P_2^*+P_3^*&=512.318\\;\\text{MW} &\\Rightarrow& 512.318-12.318=500\\;\\text{MW} \\end{aligned}'} />
          <p>هزینهٔ هر واحد و هزینهٔ کل در هر ساعت:</p>
          <Formula math={'C_1=\\$1{,}682.83/\\text{h},\\qquad C_2=\\$1{,}451.15/\\text{h},\\qquad C_3=\\$1{,}042.26/\\text{h}'} />
          <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-4 dark:border-emerald-800 dark:bg-emerald-950/35">
            <p className="font-extrabold text-emerald-950 dark:text-emerald-200">
              کمترین هزینهٔ مدل: <span dir="ltr" className="inline-block font-mono">$4,176.23 / hour</span>
            </p>
            <p className="mt-1 text-sm leading-7 text-slate-700 dark:text-slate-200">
              نیروگاه‌ها جمعاً ۵۱۲٫۳۱۸ مگاوات تولید می‌کنند؛ ۱۲٫۳۱۸ مگاوات آن در مدل به‌صورت تلفات از دست می‌رود و ۵۰۰ مگاوات به بار می‌رسد.
            </p>
          </div>
        </Step>

        <Step number="۵" title="چرا مطمئنیم این جواب بهینه است؟">
          <p>اول، هر سه توان داخل محدودیت‌های فنی هستند:</p>
          <Formula math={'50<203.452<250,\\qquad 50<174.507<200,\\qquad 50<134.358<300'} />
          <p>
            دوم، در نقطهٔ بهینه هزینهٔ نهاییِ تعدیل‌شدهٔ هر سه نیروگاه یکسان است. این مقدار همان λ است:
          </p>
          <Formula math={'\\frac{MC_1}{1-0.0002P_1}=\\frac{MC_2}{1-0.0003P_2}=\\frac{MC_3}{1-0.0004P_3}=\\lambda\\approx6.9087\\;\\$/\\text{MWh}'} />
          <p>
            در این مسئله هزینه‌ها تابع‌های محدب‌اند و توان خالص شبکه، یعنی <span dir="ltr" className="font-mono">ΣP−L(P)</span>، تابعی مقعر است. پس ناحیهٔ مجازِ «تأمین دست‌کم تقاضا» محدب می‌شود؛ شرط‌های KKT در این جواب معتبرند و به‌دلیل تحدبِ اکیدِ هزینه، جواب کمینه یکتا است.
          </p>
          <div className="flex items-start gap-2 rounded-xl bg-sky-50 p-3 text-sm leading-7 text-sky-950 dark:bg-sky-950/40 dark:text-sky-100">
            <CheckCircle2 className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
            <p>کنترل عددی توازن: اختلافِ «تولید کل − تلفات − تقاضا» با استفاده از ارقام کامل کمتر از یک‌میلیونیم مگاوات است.</p>
          </div>
        </Step>

        <section className="rounded-3xl border border-rose-200 bg-rose-50/80 p-5 dark:border-rose-900/70 dark:bg-rose-950/25 sm:p-7">
          <h2 className="text-lg font-extrabold text-rose-950 dark:text-rose-200">سه اشتباه رایج در این مسئله</h2>
          <ul className="mt-3 list-inside list-disc space-y-2 text-sm leading-7 text-slate-700 dark:text-slate-200">
            <li>قرار دادن مجموع تولید برابر ۵۰۰؛ باید تلفات را هم جبران کرد.</li>
            <li>برابرکردنِ سادهٔ هزینه‌های نهایی و نادیده‌گرفتنِ مشتق تلفات نسبت به تولید.</li>
            <li>فراموش‌کردن حدود فنی نیروگاه‌ها؛ در مسئله‌ای دیگر ممکن است یک حد فعال شود و معادلات بهینه‌سازی تغییر کنند.</li>
          </ul>
        </section>

        <footer className="flex flex-col gap-3 rounded-3xl border border-slate-200 bg-white/85 p-5 dark:border-slate-800 dark:bg-slate-900/75 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div>
            <h2 className="font-extrabold text-slate-900 dark:text-white">خلاصهٔ یک‌خطی</h2>
            <p className="mt-1 text-sm leading-7 text-slate-600 dark:text-slate-300">
              به‌جای تقسیم برابر تولید، λ را طوری پیدا کردیم که هزینهٔ نهاییِ اصلاح‌شده با تلفات بین واحدها برابر شود.
            </p>
            <div className="mt-3">
              <LessonCompletionToggle slug="economic-dispatch" />
            </div>
          </div>
          <div className="flex flex-col gap-2 sm:items-end">
            <Link
              href="/lessons/traffic-equilibrium"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-700 px-4 py-3 text-sm font-bold text-white hover:bg-indigo-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:bg-indigo-600 dark:hover:bg-indigo-500"
            >
              چالش بعدی: ترافیک شهری
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/courses"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-sky-700 px-4 py-3 text-sm font-bold text-white hover:bg-sky-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:bg-sky-600 dark:hover:bg-sky-500"
            >
              دیدن راهنماهای درسی
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </footer>
      </article>
    </main>
  );
}
