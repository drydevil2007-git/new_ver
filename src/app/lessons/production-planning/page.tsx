import type { Metadata } from 'next';
import {
  LessonCallout,
  LessonStep,
  MathFormula,
  MathLessonPage,
  VerifiedResult,
} from '@/components/MathLessonScaffold';

const canonicalUrl = 'https://danshyar.ir/lessons/production-planning';

export const metadata: Metadata = {
  title: 'بهینه‌سازی ترکیب تولید با برنامه‌ریزی خطی | دانشیار',
  description:
    'حل گام‌به‌گام مسئلهٔ ترکیب تولید دو محصول با برنامه‌ریزی خطی: مدل‌سازی، یافتن رأس‌های شدنی، محاسبهٔ سود و تفسیر ارزش سایه‌ای منابع.',
  alternates: { canonical: canonicalUrl },
  openGraph: {
    type: 'article',
    siteName: 'دانشیار',
    locale: 'fa_IR',
    url: canonicalUrl,
    title: 'یک کارگاه چه ترکیبی از دو محصول تولید کند؟',
    description:
      'مدل برنامه‌ریزی خطی تولید محصولات A و B را بسازید، رأس‌های شدنی را بررسی کنید و جواب بهینهٔ (۴۰،۲۰) را کنترل کنید.',
    images: [{ url: '/og-image.jpg', alt: 'حل مسئلهٔ ترکیب تولید با برنامه‌ریزی خطی' }],
  },
};

export default function ProductionPlanningLessonPage() {
  return (
    <MathLessonPage
      canonicalUrl={canonicalUrl}
      title="بهینه‌سازی ترکیب تولید با برنامه‌ریزی خطی"
      headline="یک کارگاه چه ترکیبی از دو محصول تولید کند؟"
      description="با یک مدل خطیِ دو محصول می‌بینیم چگونه محدودیت فر و نیروی انسانی را به ناحیهٔ شدنی تبدیل کنیم، رأس‌ها را بیازماییم و بیشترین سود را به دست آوریم."
      topic="تحقیق در عملیات · برنامه‌ریزی خطی"
      audience="مناسب دانشجویان صنایع و ریاضی"
      duration="حدود ۱۰ دقیقه"
      why="در تصمیم تولید، منابع محدود باید میان چند محصول تقسیم شوند. مدل خطی کمک می‌کند به‌جای حدس‌زدن، ترکیبی را پیدا کنیم که سود را با توجه به همهٔ محدودیت‌ها بیشینه کند."
      methods="مدل‌سازی خطی، نیم‌صفحه‌ها و ناحیهٔ شدنی، هندسهٔ چندضلعی، ارزیابی رأس‌ها و تفسیر دوگان و ارزش سایه‌ای."
      teaches={[
        'مدل‌سازی مسئلهٔ ترکیب تولید با برنامه‌ریزی خطی',
        'یافتن رأس‌های ناحیهٔ شدنی و ارزیابی تابع هدف',
        'حل دستگاه دو قید و کنترل مصرف منابع',
        'تفسیر مقدماتی ارزش سایه‌ای در مدل دوگان',
      ]}
      relatedLinks={[]}
    >
      <LessonStep number="۰" title="صورت مسئله و تعریف متغیرها">
        <p>
          یک کارگاه دو محصول <strong>A</strong> و <strong>B</strong> می‌سازد. سود خالص هر واحد A برابر{' '}
          <span dir="ltr" className="font-mono">$3000</span> و سود خالص هر واحد B برابر{' '}
          <span dir="ltr" className="font-mono">$2500</span> است. هر واحد A به ۲ ساعت فر و ۱ ساعت کار نیروی انسانی نیاز دارد؛ هر واحد B به ۱ ساعت فر و ۲ ساعت کار نیاز دارد.
        </p>
        <p>
          در دورهٔ مورد بررسی حداکثر ۱۰۰ ساعت فر و ۸۰ ساعت کار در دسترس است. متغیرهای تصمیم را چنین می‌گیریم: <span dir="ltr" className="font-mono">x</span> تعداد واحد A و <span dir="ltr" className="font-mono">y</span> تعداد واحد B. هر دو متغیر پیوسته و نامنفی‌اند؛ در جواب نهایی، هر دو عدد صحیح از آب درمی‌آیند.
        </p>
        <LessonCallout title="تذکر دربارهٔ سناریو" tone="amber">
          اعداد سود، زمان‌ها و ظرفیت‌ها ساختگی و آموزشی‌اند و دادهٔ یک کارگاه واقعی نیستند. فرض می‌کنیم سودهای واحد قطعی‌اند و هزینهٔ ثابت نداریم.
        </LessonCallout>
      </LessonStep>

      <LessonStep number="۱" title="تابع هدف و قیود منابع را بنویس">
        <p>هدف، بیشینه‌کردن سود کل است؛ بنابراین هر واحد تولید در سود خود ضرب می‌شود:</p>
        <MathFormula math={String.raw`\max\; Z=3000x+2500y`} />
        <p>مصرف فر از ظرفیت آن بیشتر نمی‌شود و مصرف نیروی انسانی نیز از ۸۰ ساعت فراتر نمی‌رود:</p>
        <MathFormula math={String.raw`2x+y\le 100\qquad\text{(فر)}`} />
        <MathFormula math={String.raw`x+2y\le 80\qquad\text{(نیروی انسانی)}`} />
        <MathFormula math={String.raw`x\ge 0,\qquad y\ge 0`} />
        <p>
          پس مدل کامل، یک برنامه‌ریزی خطی است: هم تابع هدف و هم سمت چپ قیود، ترکیب خطیِ متغیرها هستند.
        </p>
      </LessonStep>

      <LessonStep number="۲" title="ناحیهٔ شدنی و نقاط روی محور را پیدا کن">
        <p>
          هر قید نیم‌صفحه‌ای از نقاط مجاز می‌سازد. چون <span dir="ltr" className="font-mono">x,y≥0</span> نیز لازم است، ناحیهٔ شدنی در ربع اول قرار می‌گیرد. برای یافتن مرزها و نقاط محوری، هر متغیر را صفر می‌کنیم.
        </p>
        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
          <table className="w-full min-w-[620px] border-collapse text-right text-sm" dir="rtl">
            <thead className="bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
              <tr>
                <th className="px-3 py-3 font-bold">نقطه</th>
                <th className="px-3 py-3 font-bold">چگونگی به‌دست‌آوردن</th>
                <th className="px-3 py-3 font-bold">نتیجه</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-900">
              <tr>
                <th className="px-3 py-3 font-bold" dir="ltr">(0,0)</th>
                <td className="px-3 py-3">هر دو محصول صفر</td>
                <td className="px-3 py-3">شدنی</td>
              </tr>
              <tr>
                <th className="px-3 py-3 font-bold" dir="ltr">(50,0)</th>
                <td className="px-3 py-3">از قید فر: <span dir="ltr">2x=100</span></td>
                <td className="px-3 py-3">قید کار: <span dir="ltr">50≤80</span>؛ شدنی</td>
              </tr>
              <tr>
                <th className="px-3 py-3 font-bold" dir="ltr">(0,40)</th>
                <td className="px-3 py-3">از قید کار: <span dir="ltr">2y=80</span></td>
                <td className="px-3 py-3">قید فر: <span dir="ltr">40≤100</span>؛ شدنی</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          تقاطع دو محور محدودکننده نیز باید بررسی شود؛ این همان نقطه‌ای است که در آن هر دو منبع دقیقاً در مرز ظرفیت خود قرار می‌گیرند.
        </p>
      </LessonStep>

      <LessonStep number="۳" title="تقاطع دو قید را با حل دستگاه به دست آور">
        <p>در تقاطع، هر دو قید با برابری برقرارند:</p>
        <MathFormula math={String.raw`2x+y=100,\qquad x+2y=80`} />
        <p>از معادلهٔ اول داریم <span dir="ltr" className="font-mono">y=100−2x</span>. آن را در معادلهٔ دوم جای‌گذاری می‌کنیم:</p>
        <MathFormula math={String.raw`x+2(100-2x)=80\;\Longrightarrow\;-3x=-120\;\Longrightarrow\;x=40`} />
        <p>اکنون:</p>
        <MathFormula math={String.raw`y=100-2(40)=20\qquad\Longrightarrow\qquad (x,y)=(40,20)`} />
        <VerifiedResult>
          چهار رأس ناحیهٔ شدنی عبارت‌اند از <span dir="ltr" className="font-mono">(0,0)</span>،{' '}
          <span dir="ltr" className="font-mono">(50,0)</span>، <span dir="ltr" className="font-mono">(0,40)</span> و{' '}
          <span dir="ltr" className="font-mono">(40,20)</span>. تقاطع در ربع اول است و بنابراین شدنی است.
        </VerifiedResult>
      </LessonStep>

      <LessonStep number="۴" title="سود همهٔ رأس‌ها را مقایسه کن">
        <p>
          چون تابع هدف خطی است و ناحیهٔ شدنی یک چندضلعی محدبِ بسته است، بیشینهٔ تابع هدف در دست‌کم یکی از رأس‌ها رخ می‌دهد. بنابراین لازم نیست بی‌نهایت نقطهٔ داخل ناحیه را جداگانه آزمایش کنیم؛ کافی است سود رأس‌ها را حساب کنیم.
        </p>
        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
          <table className="w-full min-w-[560px] border-collapse text-center text-sm" dir="ltr">
            <thead className="bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
              <tr>
                <th className="px-3 py-3 font-bold">Vertex</th>
                <th className="px-3 py-3 font-bold">Z = 3000x + 2500y</th>
                <th className="px-3 py-3 font-bold">Profit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-900">
              <tr><td className="px-3 py-3">(0, 0)</td><td className="px-3 py-3">0</td><td className="px-3 py-3">$0</td></tr>
              <tr><td className="px-3 py-3">(50, 0)</td><td className="px-3 py-3">3000(50)</td><td className="px-3 py-3">$150,000</td></tr>
              <tr><td className="px-3 py-3">(0, 40)</td><td className="px-3 py-3">2500(40)</td><td className="px-3 py-3">$100,000</td></tr>
              <tr className="bg-emerald-50/80 font-extrabold text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200"><td className="px-3 py-3">(40, 20)</td><td className="px-3 py-3">3000(40)+2500(20)</td><td className="px-3 py-3">$170,000</td></tr>
            </tbody>
          </table>
        </div>
        <LessonCallout title="نتیجهٔ بهینه" tone="emerald">
          بیشترین سود <span dir="ltr" className="font-mono">$170,000</span> است و در نقطهٔ{' '}
          <span dir="ltr" className="font-mono">(x,y)=(40,20)</span> به دست می‌آید؛ یعنی ۴۰ واحد A و ۲۰ واحد B تولید کنیم. چون این مقدار از سه سود دیگر بزرگ‌تر است، جواب مدل یکتا است.
        </LessonCallout>
      </LessonStep>

      <LessonStep number="۵" title="جواب را با جای‌گذاری در همهٔ قیود کنترل کن">
        <p>کنترل نهایی باید هم شدنی‌بودن و هم مصرف کامل منابع را نشان دهد:</p>
        <MathFormula math={String.raw`2(40)+20=100\le 100\qquad\text{(فر: کاملاً مصرف شده)}`} />
        <MathFormula math={String.raw`40+2(20)=80\le 80\qquad\text{(کار: کاملاً مصرف شده)}`} />
        <MathFormula math={String.raw`40\ge0,\qquad20\ge0`} />
        <VerifiedResult>
          هر دو قید در جواب بهینه با تساوی برقرارند؛ بنابراین ۱۰۰ ساعت فر و ۸۰ ساعت کار کاملاً استفاده می‌شود. سود نیز برابر است با{' '}
          <span dir="ltr" className="font-mono">3000×40+2500×20=$170,000</span>.
        </VerifiedResult>
      </LessonStep>

      <LessonStep number="۶" title="نگاه اختیاری: ارزش سایه‌ای منابع">
        <p>
          اگر همان پایهٔ بهینه معتبر بماند، قیمت‌های دوگان نشان می‌دهند یک ساعت ظرفیت اضافی هر منبع تقریباً چه اثری بر سود بهینه دارد. برای دو محصولِ تولیدشده در پایه، قیمت‌های سایه‌ای <span dir="ltr" className="font-mono">u</span> برای فر و <span dir="ltr" className="font-mono">v</span> برای نیروی انسانی از دستگاه زیر به دست می‌آیند:
        </p>
        <MathFormula math={String.raw`2u+v=3000,\qquad u+2v=2500`} />
        <p>با حذف یکی از متغیرها:</p>
        <MathFormula math={String.raw`u=\frac{3500}{3}\approx\$1166.67\ \text{به‌ازای هر ساعت فر},\qquad v=\frac{2000}{3}\approx\$666.67\ \text{به‌ازای هر ساعت کار}`} />
        <p>
          پس، در یک بازهٔ کوچک که ترکیب پایه عوض نشود، افزایش یک ساعت فر می‌تواند سود بهینه را حدود ۱۱۶۶٫۶۷ دلار و افزایش یک ساعت کار را حدود ۶۶۶٫۶۷ دلار بالا ببرد. این تفسیر محلی است و با تغییر بزرگ ظرفیت‌ها یا عوض‌شدن پایه، لزوماً معتبر نمی‌ماند.
        </p>
      </LessonStep>

      <section className="rounded-3xl border border-rose-200 bg-rose-50/80 p-5 dark:border-rose-900/70 dark:bg-rose-950/25 sm:p-7">
        <h2 className="text-lg font-extrabold text-rose-950 dark:text-rose-200">سه اشتباه رایج</h2>
        <ul className="mt-3 list-inside list-disc space-y-2 text-sm leading-7 text-slate-700 dark:text-slate-200">
          <li>فقط مقایسه‌کردن سود واحدها؛ سود واحد بالاتر به‌تنهایی ترکیب بهینه را تعیین نمی‌کند، چون هر محصول منابع را با نسبت متفاوت مصرف می‌کند.</li>
          <li>فراموش‌کردن بررسی شدنی‌بودنِ نقاط محوری یا تقاطع؛ هر تقاطع هندسی الزاماً در ناحیهٔ مجاز قرار ندارد.</li>
          <li>نوشتن ارزش سایه‌ای به‌عنوان نتیجه‌ای همیشگی؛ این اعداد فقط تا وقتی همان پایهٔ بهینه معتبر باشد، تفسیر حاشیه‌ای دارند.</li>
        </ul>
      </section>

      <LessonCallout title="جمع‌بندی مدل" tone="sky">
        در این مثال فرضی، برنامهٔ تولید <span dir="ltr" className="font-mono">40A+20B</span> با مصرف کامل هر دو منبع، سود یکتای{' '}
        <span dir="ltr" className="font-mono">$170,000</span> می‌سازد. دلیل کافی‌بودن ارزیابی رأس‌ها، خطی‌بودن تابع هدف و چندضلعی‌بودن ناحیهٔ شدنی است؛ اگر مدل واقعی شامل هزینهٔ ثابت، تخفیف پلکانی، عدم‌قطعیت یا محدودیت صحیح‌بودن باشد، باید مدل مناسب‌تری به کار برد.
      </LessonCallout>
    </MathLessonPage>
  );
}
