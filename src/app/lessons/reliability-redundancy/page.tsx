import type { Metadata } from 'next';
import {
  LessonCallout,
  LessonStep,
  MathFormula,
  MathLessonPage,
  VerifiedResult,
} from '@/components/MathLessonScaffold';

const canonicalUrl = 'https://danshyar.ir/lessons/reliability-redundancy';

export const metadata: Metadata = {
  title: 'قابلیت اطمینان سامانهٔ پمپاژ آب و افزونگی موازی | دانشیار',
  description:
    'حل گام‌به‌گام قابلیت اطمینان یک سامانهٔ پمپاژ آب با دو پمپ و دو کنترل‌گر موازی و منبع برق سری.',
  alternates: { canonical: canonicalUrl },
  openGraph: {
    type: 'article',
    siteName: 'دانشیار',
    locale: 'fa_IR',
    url: canonicalUrl,
    title: 'افزونگی موازی چطور قابلیت اطمینان پمپ آب را بیشتر می‌کند؟',
    description:
      'مثال آموزشی و عددیِ قابلیت اطمینان سامانهٔ پمپاژ آب: دو پمپ، دو کنترل‌گر و منبع برق مشترک.',
  },
};

export default function ReliabilityRedundancyLessonPage() {
  return (
    <div dir="rtl">
      <MathLessonPage
        canonicalUrl={canonicalUrl}
        title="قابلیت اطمینان سامانهٔ پمپاژ آب و اثر افزونگی موازی"
        headline="اگر یک پمپ خراب شود، سامانه هنوز کار می‌کند؟"
        description="در این مثال فرضی و آموزشی، قابلیت اطمینان یک سامانهٔ پمپاژ آب را با دو پمپ موازی، دو کنترل‌گر موازی و یک منبع برق مشترک محاسبه می‌کنیم و آن را با طرح بدون افزونگی مقایسه می‌کنیم."
        topic="قابلیت اطمینان · افزونگی موازی"
        audience="مناسب دانشجویان مهندسی برق، مکانیک و قابلیت اطمینان"
        duration="حدود ۱۰ دقیقه"
        why="در سامانه‌های آب‌رسانی، توقف پمپ می‌تواند به قطع خدمت منجر شود. افزونگی موازی اجازه می‌دهد با خرابی یک عضو، عضو سالم دیگر خدمت را ادامه دهد؛ اما یک منبع برق مشترک همچنان می‌تواند گلوگاه سری باشد."
        methods="قابلیت اطمینان اجزای موازی و سری، استقلال خرابی‌ها، احتمال مکمل و کنترل مستقل حاصل‌ضرب‌ها."
        teaches={[
          'تبدیل قابلیت اطمینان دو جزء موازی به احتمال موفقیت سامانه',
          'مدل‌کردن اجزای موازی و سری در یک سامانهٔ پمپاژ',
          'محاسبهٔ مرحله‌ای و مقایسهٔ طرح افزونه با طرح پایه',
          'تشخیص اثر خرابی مشترک و وابستگی بر اعتبار مدل',
        ]}
        relatedLinks={[]}
      >
        <LessonStep number="۰" title="سناریو، ورودی‌ها و واحد احتمال را مشخص کنیم">
          <p>
            این یک مثال کاملاً فرضی و آموزشی است، نه مشخصات یک محصول یا سامانهٔ واقعی. سامانه زمانی کار می‌کند که دست‌کم یک پمپ، دست‌کم یک کنترل‌گر و منبع برق سالم باشند. قابلیت اطمینان را احتمال عملکرد صحیح در بازهٔ بررسی می‌گیریم؛ بنابراین واحد آن بدون‌بُعد و بین صفر و یک است (برای نمایش درصدی، در ۱۰۰ ضرب می‌کنیم).
          </p>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
            <table dir="ltr" className="w-full min-w-[620px] border-collapse text-center text-xs sm:text-sm">
              <caption className="caption-top p-3 text-right text-sm font-bold text-slate-700 dark:text-slate-200">ورودی‌های فرضی سناریو</caption>
              <thead className="bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                <tr><th className="px-3 py-3">بخش</th><th className="px-3 py-3">آرایش</th><th className="px-3 py-3">قابلیت اطمینان هر جزء</th><th className="px-3 py-3">واحد</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-900">
                <tr><th className="px-3 py-3">پمپ‌ها</th><td className="px-3 py-3">۲ عدد موازی</td><td className="px-3 py-3">R=0.95 برای هر پمپ</td><td className="px-3 py-3">احتمال</td></tr>
                <tr><th className="px-3 py-3">کنترل‌گرها</th><td className="px-3 py-3">۲ عدد موازی</td><td className="px-3 py-3">R=0.90 برای هر کنترل‌گر</td><td className="px-3 py-3">احتمال</td></tr>
                <tr><th className="px-3 py-3">برق</th><td className="px-3 py-3">یک منبع مشترک سری</td><td className="px-3 py-3">R=0.98</td><td className="px-3 py-3">احتمال</td></tr>
              </tbody>
            </table>
          </div>
        </LessonStep>

        <LessonStep number="۱" title="شرط کارکرد سامانه را به مدل بلوکی تبدیل کنیم">
          <p>
            دو پمپ در یک زیرسامانهٔ موازی‌اند: خرابی یکی مانع کار پمپ دیگر نیست. کنترل‌گرها نیز همین آرایش را دارند. اما زیرسامانهٔ پمپ، زیرسامانهٔ کنترل‌گر و منبع برق باید همگی موفق باشند؛ پس این سه بلوک در سطح سامانه سری‌اند.
          </p>
          <MathFormula math={String.raw`S=(P_1\text{ یا }P_2)\text{ و }(C_1\text{ یا }C_2)\text{ و }E`} />
          <MathFormula math={String.raw`R_{\text{system}}=R_{\text{pump,parallel}}\times R_{\text{control,parallel}}\times R_{\text{power}}`} />
          <LessonCallout title="قید منطقی مدل" tone="sky">
            «یا» در هر جفت یعنی دست‌کم یک عضو سالم باشد؛ «و» بین سه بلوک یعنی خرابی هر بلوک سامانهٔ کامل را متوقف می‌کند. در این حل، خرابی‌ها مستقل‌اند و منبع برق مشترک به‌صورت یک جزء سری مدل می‌شود.
          </LessonCallout>
        </LessonStep>

        <LessonStep number="۲" title="قابلیت اطمینان دو پمپ موازی را حساب کنیم">
          <p>
            برای دو جزء موازی، شکست کل فقط وقتی رخ می‌دهد که هر دو جزء خراب شوند. با استقلال خرابی‌ها، احتمال خرابی هر پمپ <span dir="ltr" className="font-mono">1−R</span> است و احتمال خرابی هم‌زمان برابر مربع آن می‌شود.
          </p>
          <MathFormula math={String.raw`R_{\text{parallel}}=1-(1-R)^2`} />
          <MathFormula math={String.raw`R_{\text{pump,parallel}}=1-(1-0.95)^2=1-(0.05)^2=1-0.0025=0.9975`} />
          <p>
            بنابراین زیرسامانهٔ پمپ با افزونگی موازی قابلیت اطمینان <span dir="ltr" className="font-mono">0.9975</span>، یعنی <span dir="ltr" className="font-mono">99.75٪</span>، دارد. توجه کنید که این عدد احتمال سالم‌ماندن دست‌کم یک پمپ است، نه احتمال سالم‌ماندن هر دو پمپ.
          </p>
        </LessonStep>

        <LessonStep number="۳" title="قابلیت اطمینان دو کنترل‌گر موازی را حساب کنیم">
          <p>
            همین منطق برای کنترل‌گرها نیز برقرار است. خرابی هر کنترل‌گر <span dir="ltr" className="font-mono">1−0.90=0.10</span> است و کنترل‌گر موازی فقط در صورت خرابی هر دو کنترل‌گر از کار می‌افتد.
          </p>
          <MathFormula math={String.raw`R_{\text{control,parallel}}=1-(1-0.90)^2=1-(0.10)^2=1-0.01=0.99`} />
          <VerifiedResult>
            کنترل مستقل: <span dir="ltr" className="font-mono">0.99=99٪</span>. دو کنترل‌گر موازی، احتمال موفقیت بلوک کنترل را از <span dir="ltr" className="font-mono">0.90</span> به <span dir="ltr" className="font-mono">0.99</span> می‌رسانند؛ البته این نتیجه به استقلال خرابی‌های دو کنترل‌گر وابسته است.
          </VerifiedResult>
        </LessonStep>

        <LessonStep number="۴" title="سه بلوک سری را به قابلیت اطمینان کل تبدیل کنیم">
          <p>
            حالا هر سه عامل لازم را داریم: پمپ موازی، کنترل‌گر موازی و منبع برق. چون سامانه فقط در صورت سالم‌بودن هر سه بلوک کار می‌کند، با فرض استقلال بین این بلوک‌ها حاصل‌ضرب می‌گیریم.
          </p>
          <MathFormula math={String.raw`R_{\text{system}}=0.9975\times0.99\times0.98`} />
          <MathFormula math={String.raw`R_{\text{system}}=0.9677745\thickapprox 0.9678=96.78\text{٪}`} />
          <p>
            تفسیر عدد: در این مدل ساده، احتمال کارکرد موفق سامانه در بازهٔ مورد بررسی <span dir="ltr" className="font-mono">0.9677745</span> است. گردکردن آن به دو رقم اعشار درصدی، <span dir="ltr" className="font-mono">96.78٪</span>، می‌شود.
          </p>
          <VerifiedResult>
            نتیجهٔ اصلی سناریوی افزونه: <span dir="ltr" className="font-mono">R=0.9677745≈96.78٪</span>. منبع برق با <span dir="ltr" className="font-mono">R=0.98</span> همچنان یک شرط سری و مشترک برای کل سامانه است.
          </VerifiedResult>
        </LessonStep>

        <LessonStep number="۵" title="طرح بدون افزونگی را به‌عنوان خط مبنا محاسبه کنیم">
          <p>
            برای مقایسه، یک پمپ، یک کنترل‌گر و همان منبع برق را در نظر می‌گیریم. در این حالت هیچ بلوک موازی وجود ندارد و هر سه جزء باید سالم باشند.
          </p>
          <MathFormula math={String.raw`R_{\text{no redundancy}}=0.95\times0.90\times0.98=0.8379=83.79\text{٪}`} />
          <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
            <table dir="ltr" className="w-full min-w-[560px] border-collapse text-center text-xs sm:text-sm">
              <caption className="caption-top p-3 text-right text-sm font-bold text-slate-700 dark:text-slate-200">مقایسهٔ دو معماری فرضی</caption>
              <thead className="bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200"><tr><th className="px-3 py-3">معماری</th><th className="px-3 py-3">قابلیت اطمینان</th><th className="px-3 py-3">درصد</th></tr></thead>
              <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-900 dark:bg-slate-900">
                <tr><th className="px-3 py-3">یک پمپ + یک کنترل‌گر</th><td className="px-3 py-3">0.8379</td><td className="px-3 py-3">83.79٪</td></tr>
                <tr className="bg-emerald-50/80 font-extrabold text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200"><th className="px-3 py-3">دو پمپ + دو کنترل‌گر موازی</th><td className="px-3 py-3">0.9677745</td><td className="px-3 py-3">≈96.78٪</td></tr>
              </tbody>
            </table>
          </div>
        </LessonStep>

        <LessonStep number="۶" title="افزایش را به واحد درصد گزارش کنیم">
          <p>
            افزایش قابلیت اطمینان، اختلاف دو احتمال است؛ برای گزارش به‌صورت واحد درصد، این اختلاف را در ۱۰۰ ضرب می‌کنیم. این با «درصد افزایش نسبی» یکی نیست.
          </p>
          <MathFormula math={String.raw`\Delta R=0.9677745-0.8379=0.1298745`} />
          <MathFormula math={String.raw`\Delta R_{\text{percentage points}}=0.1298745\times100=12.98745\text{ واحد درصد}`} />
          <p>
            پس افزونگی موازی در این مثال آموزشی، قابلیت اطمینان کل را از <span dir="ltr" className="font-mono">83.79٪</span> به حدود <span dir="ltr" className="font-mono">96.78٪</span> می‌رساند؛ افزایش دقیق مرجع برابر <span dir="ltr" className="font-mono">12.98745</span> واحد درصد است.
          </p>
        </LessonStep>

        <LessonStep number="۷" title="فرض‌ها، کنترل نهایی و محدودیت مدل را بررسی کنیم">
          <p>
            برای کنترل محاسبه، مکمل‌های دو بلوک موازی را دوباره می‌نویسیم: خرابی هر دو پمپ <span dir="ltr" className="font-mono">0.05²=0.0025</span> و خرابی هر دو کنترل‌گر <span dir="ltr" className="font-mono">0.10²=0.01</span> است؛ بنابراین قابلیت‌های بلوکی به‌ترتیب <span dir="ltr" className="font-mono">0.9975</span> و <span dir="ltr" className="font-mono">0.99</span> می‌شوند. ضرب آن‌ها در برق <span dir="ltr" className="font-mono">0.98</span> همان <span dir="ltr" className="font-mono">0.9677745</span> را برمی‌گرداند.
          </p>
          <LessonCallout title="محدودیت اصلی: استقلال کامل واقعیت نیست" tone="amber">
            در این مدل، شکست مشترک یا وابستگی بین پمپ‌ها و کنترل‌گرها مدل نشده است. همچنین خرابی مشترکِ برق، سیم‌کشی، تابلو، لولهٔ ورودی یا محیط مشترک می‌تواند هر دو عضو موازی را هم‌زمان از کار بیندازد. منبع برق مشترک فقط با یک بلوک سری با <span dir="ltr" className="font-mono">R=0.98</span> نمایش داده شده و جزئیات خرابی مشترک آن با پمپ‌ها/کنترل‌گرها در نظر گرفته نشده است؛ بنابراین اعداد برای آموزش‌اند و نباید بدون تحلیل وابستگی و دادهٔ میدانی برای طراحی ایمنی استفاده شوند.
          </LessonCallout>
          <VerifiedResult>
            کنترل نهایی: فرمول موازی درست اعمال شد، هر سه بلوک لازم در ضرب سری آمدند، مقدار افزونه <span dir="ltr" className="font-mono">96.78٪</span>، مقدار بدون افزونگی <span dir="ltr" className="font-mono">83.79٪</span> و اختلاف <span dir="ltr" className="font-mono">12.98745</span> واحد درصد است.
          </VerifiedResult>
        </LessonStep>

        <section className="rounded-3xl border border-rose-200 bg-rose-50/80 p-5 dark:border-rose-900/70 dark:bg-rose-950/25 sm:p-7">
          <h2 className="text-lg font-extrabold text-rose-950 dark:text-rose-200">جمع‌بندی و اشتباه‌های رایج</h2>
          <ul className="mt-3 list-inside list-disc space-y-2 text-sm leading-7 text-slate-700 dark:text-slate-200">
            <li>برای دو جزء موازی، حاصل‌ضرب قابلیت اطمینان‌ها را ننویسید؛ شکست هم‌زمان را مکمل بگیرید: <span dir="ltr" className="font-mono">1−(1−R)^2</span>.</li>
            <li>بلوک‌های لازم را موازی فرض نکنید؛ پمپ موازی، کنترل‌گر موازی و برق در این سناریو سه شرط سری‌اند.</li>
            <li>واحد درصد را با درصد افزایش نسبی اشتباه نگیرید؛ نتیجهٔ خواسته‌شده در این درس اختلاف درصدی، یعنی <span dir="ltr" className="font-mono">12.98745</span> واحد درصد است.</li>
            <li>افزونگی اسمی، خرابی مشترک را حذف نمی‌کند؛ برای سامانهٔ واقعی باید وابستگی، علت ریشه‌ای مشترک، تعمیرپذیری و بازهٔ زمانی را جداگانه مدل کرد.</li>
          </ul>
        </section>

        <LessonCallout title="خلاصهٔ یک‌خطی" tone="emerald">
          با فرض خرابی‌های مستقل و نادیده‌گرفتن شکست مشترک، دو پمپ و دو کنترل‌گر موازی به‌همراه برق سری، قابلیت اطمینان سامانه را به <span dir="ltr" className="font-mono">0.9677745≈96.78٪</span> می‌رسانند؛ در برابر <span dir="ltr" className="font-mono">0.8379=83.79٪</span> بدون افزونگی، یعنی <span dir="ltr" className="font-mono">12.98745</span> واحد درصد بیشتر.
        </LessonCallout>
      </MathLessonPage>
    </div>
  );
}
