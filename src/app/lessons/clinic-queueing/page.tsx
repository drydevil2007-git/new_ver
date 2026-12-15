import type { Metadata } from 'next';
import {
  LessonCallout,
  LessonStep,
  MathFormula,
  MathLessonPage,
  VerifiedResult,
} from '@/components/MathLessonScaffold';

const canonicalUrl = 'https://danshyar.ir/lessons/clinic-queueing';

export const metadata: Metadata = {
  title: 'آیا ارزش دارد سرعت پذیرش درمانگاه را بیشتر کنیم؟ | دانشیار',
  description:
    'یک مثال آموزشی کامل از صف M/M/1: اثر افزایش نرخ خدمت درمانگاه از ۲۴ به ۳۰ نفر در ساعت را با زمان انتظار، پایداری و هزینهٔ ساعتی مقایسه کنید.',
  alternates: { canonical: canonicalUrl },
  openGraph: {
    type: 'article',
    siteName: 'دانشیار',
    locale: 'fa_IR',
    url: canonicalUrl,
    title: 'آیا ارزش دارد سرعت پذیرش درمانگاه را بیشتر کنیم؟',
    description:
      'حل گام‌به‌گام یک مسئلهٔ صف M/M/1 برای مقایسهٔ پذیرش معمولی و سریع‌تر در درمانگاه.',
  },
};

export default function ClinicQueueingLessonPage() {
  return (
    <MathLessonPage
      canonicalUrl={canonicalUrl}
      title="آیا ارزش دارد سرعت پذیرش درمانگاه را بیشتر کنیم؟"
      headline="آیا ارزش دارد سرعت پذیرش درمانگاه را بیشتر کنیم؟"
      description="با مدل صف M/M/1 می‌سنجیم اگر نرخ پذیرش از ۲۴ به ۳۰ نفر در ساعت برسد، انتظار چقدر کم می‌شود و آیا کاهش هزینهٔ اجتماعیِ صف، هزینهٔ بهره‌برداری بیشتر را جبران می‌کند."
      topic="نظریهٔ صف · M/M/1"
      audience="مناسب دانشجویان صنایع، مدیریت و مهندسی"
      duration="حدود ۱۰ دقیقه"
      why="درمانگاه فقط با «تعداد کارکنان» تصمیم نمی‌گیرد؛ باید اثر سرعت خدمت بر صف و هزینهٔ کل را هم ببیند. این مدل، یک روش شفاف برای تبدیل زمان انتظار به یک معیار تصمیم است."
      methods="نرخ ورود و خدمت، ضریب بهره‌برداری، فرمول‌های M/M/1، تبدیل ساعت به دقیقه و مقایسهٔ هزینهٔ ساعتی."
      teaches={[
        'مدل صف M/M/1 و شرط پایداری',
        'محاسبهٔ Lq، Wq، W و L',
        'تفسیر احتمال انتظار',
        'مقایسهٔ هزینهٔ بهره‌برداری و هزینهٔ اجتماعی صف',
        'بررسی فرض‌ها و خطاهای رایج نظریهٔ صف',
      ]}
      relatedLinks={[]}
    >
      <LessonStep number="۰" title="صورت مسئله و داده‌های آموزشی">
        <p>
          مراجعه‌کنندگان با نرخ <span dir="ltr" className="font-mono">λ = ۱۸ نفر/ساعت</span> وارد می‌شوند. دو گزینه برای نرخ خدمت داریم:
        </p>
        <ul className="list-inside list-disc space-y-1">
          <li>حالت معمول: <span dir="ltr" className="font-mono">μ = ۲۴ نفر/ساعت</span> و هزینهٔ بهره‌برداری ۱۲۰ دلار در ساعت.</li>
          <li>حالت سریع: <span dir="ltr" className="font-mono">μ = ۳۰ نفر/ساعت</span> و هزینهٔ بهره‌برداری ۱۴۰ دلار در ساعت.</li>
        </ul>
        <p>
          هزینهٔ اجتماعی انتظار را <span dir="ltr" className="font-mono">۲۰ دلار</span> به‌ازای هر بیمار-ساعتِ در صف می‌گیریم. سؤال این است: با این فرض‌ها کدام حالت هزینهٔ ساعتی کمتری دارد؟
        </p>
        <LessonCallout title="هشدار دربارهٔ داده‌ها" tone="amber">
          همهٔ اعداد این سناریو فرضی و آموزشی‌اند و دادهٔ واقعی یک درمانگاه مشخص نیستند. هدف، یادگیری منطق مدل و تفسیر آن است؛ برای تصمیم واقعی باید نرخ‌های ورود و خدمت از دادهٔ عملیاتی برآورد و فرض‌های مدل بررسی شوند.
        </LessonCallout>
      </LessonStep>

      <LessonStep number="۱" title="مدل M/M/1 را شناسایی کن">
        <p>
          حرف اول M یعنی ورودها پواسونی‌اند؛ حرف دوم M یعنی زمان خدمت نمایی است؛ عدد ۱ یعنی یک خدمت‌دهنده داریم. نمادهای اصلی چنین‌اند:
        </p>
        <MathFormula math={String.raw`\lambda=18\;\text{نفر/ساعت},\qquad \mu\in\{24,30\}\;\text{نفر/ساعت}`} />
        <p>
          در این درس فرض می‌کنیم خدمت‌ها مستقل‌اند، یک خدمت‌دهنده داریم، ظرفیت صف نامحدود است و هیچ مراجعه‌کننده‌ای پیش از دریافت خدمت انصراف نمی‌دهد. همچنین نوبت‌دهی از نوع اول‌وارد، اول‌خدمت‌گرفته است.
        </p>
        <p>
          شرط پایهٔ مدل برای پایدار ماندن صف این است که نرخ ورود از نرخ خدمت کمتر باشد: <span dir="ltr" className="font-mono">λ &lt; μ</span>.
        </p>
      </LessonStep>

      <LessonStep number="۲" title="پایداری هر دو گزینه را کنترل کن">
        <p>ضریب بهره‌برداری، یعنی سهم زمانی که خدمت‌دهنده مشغول است، از رابطهٔ زیر به دست می‌آید:</p>
        <MathFormula math={String.raw`\rho=\frac{\lambda}{\mu}`} />
        <p>
          حالت معمول پایدار است، چون <span dir="ltr" className="font-mono">۱۸ &lt; ۲۴</span> و در نتیجه:
        </p>
        <MathFormula math={String.raw`\rho_{24}=\frac{18}{24}=0.75`} />
        <p>
          حالت سریع هم پایدار است، چون <span dir="ltr" className="font-mono">۱۸ &lt; ۳۰</span> و:
        </p>
        <MathFormula math={String.raw`\rho_{30}=\frac{18}{30}=0.60`} />
        <LessonCallout title="معنای پایداری" tone="sky">
          هر دو صف در این مثال پایدارند؛ اما حالت معمول با بهره‌برداری ۷۵٪ به مرز شلوغی نزدیک‌تر است. اگر نرخ ورود به نرخ خدمت برسد یا از آن بیشتر شود، فرمول‌های حالت پایدار دیگر قابل استفاده نیستند و صف در بلندمدت رشد می‌کند.
        </LessonCallout>
      </LessonStep>

      <LessonStep number="۳" title="فرمول‌های M/M/1 را آماده کن">
        <p>برای یک صف M/M/1 پایدار، کمیت‌های لازم عبارت‌اند از:</p>
        <MathFormula math={String.raw`L_q=\frac{\lambda^2}{\mu(\mu-\lambda)},\qquad W_q=\frac{L_q}{\lambda}`} />
        <MathFormula math={String.raw`W=\frac{1}{\mu-\lambda},\qquad L=\frac{\lambda}{\mu-\lambda},\qquad P(\text{wait})=\rho`} />
        <p>
          در این روابط، <span dir="ltr" className="font-mono">Lq</span> متوسط تعداد افراد فقط در صف، <span dir="ltr" className="font-mono">Wq</span> متوسط زمان انتظار فقط در صف، <span dir="ltr" className="font-mono">L</span> متوسط تعداد افراد در کل سیستم و <span dir="ltr" className="font-mono">W</span> متوسط زمان از ورود تا پایان خدمت است. چون نرخ‌ها بر حسب نفر/ساعت‌اند، زمان‌ها ابتدا بر حسب ساعت به دست می‌آیند.
        </p>
      </LessonStep>

      <LessonStep number="۴" title="حالت معمول با μ = ۲۴ را حل کن">
        <p>ابتدا اختلاف ظرفیت خدمت و ورود را محاسبه می‌کنیم:</p>
        <MathFormula math={String.raw`\mu-\lambda=24-18=6\;\text{نفر/ساعت}`} />
        <p>اکنون همهٔ شاخص‌ها را جای‌گذاری می‌کنیم:</p>
        <MathFormula math={String.raw`L_q=\frac{18^2}{24(24-18)}=\frac{324}{144}=2.25\;\text{نفر}`} />
        <MathFormula math={String.raw`W_q=\frac{2.25}{18}=0.125\;\text{ساعت}=7.5\;\text{دقیقه}`} />
        <MathFormula math={String.raw`W=\frac{1}{24-18}=\frac{1}{6}=0.1667\;\text{ساعت}=10\;\text{دقیقه}`} />
        <MathFormula math={String.raw`L=\frac{18}{24-18}=3\;\text{نفر},\qquad P(\text{wait})=\rho=0.75=75\%`} />
        <VerifiedResult>
          نتیجهٔ حالت معمول: به‌طور متوسط ۲٫۲۵ نفر در صف هستند، انتظار صف ۷٫۵ دقیقه است، کل زمان حضور (صف به‌علاوهٔ خدمت) ۱۰ دقیقه است، و احتمال اینکه ورودی هنگام رسیدن خدمت‌دهنده را مشغول ببیند ۷۵٪ است.
        </VerifiedResult>
      </LessonStep>

      <LessonStep number="۵" title="حالت سریع با μ = ۳۰ را حل کن">
        <p>در این گزینه فاصلهٔ نرخ خدمت از نرخ ورود بزرگ‌تر است:</p>
        <MathFormula math={String.raw`\mu-\lambda=30-18=12\;\text{نفر/ساعت}`} />
        <p>محاسبات کامل:</p>
        <MathFormula math={String.raw`L_q=\frac{18^2}{30(30-18)}=\frac{324}{360}=0.9\;\text{نفر}`} />
        <MathFormula math={String.raw`W_q=\frac{0.9}{18}=0.05\;\text{ساعت}=3\;\text{دقیقه}`} />
        <MathFormula math={String.raw`W=\frac{1}{30-18}=\frac{1}{12}=0.0833\;\text{ساعت}=5\;\text{دقیقه}`} />
        <MathFormula math={String.raw`L=\frac{18}{30-18}=1.5\;\text{نفر},\qquad P(\text{wait})=\rho=0.60=60\%`} />
        <VerifiedResult>
          نتیجهٔ حالت سریع: متوسط صف از ۲٫۲۵ به ۰٫۹ نفر می‌رسد؛ انتظار صف از ۷٫۵ به ۳ دقیقه و کل زمان حضور از ۱۰ به ۵ دقیقه کاهش می‌یابد. احتمال انتظار نیز از ۷۵٪ به ۶۰٪ می‌رسد.
        </VerifiedResult>
      </LessonStep>

      <LessonStep number="۶" title="هزینهٔ ساعتی را مقایسه کن">
        <p>
          هزینهٔ مدل را این‌گونه تعریف می‌کنیم: هزینهٔ بهره‌برداری به‌علاوهٔ هزینهٔ اجتماعی افرادی که فقط در صف منتظرند.
        </p>
        <MathFormula math={String.raw`C_{\text{hour}}=C_{\text{operation}}+20L_q`} />
        <p>
          نکتهٔ مهم: در این تعریف، هزینهٔ انتظار فقط برای «زمان در صف» است و زمان خدمت را دوباره به آن اضافه نمی‌کنیم. بنابراین <span dir="ltr" className="font-mono">W</span> را برای محاسبهٔ این هزینه به‌کار نمی‌بریم.
        </p>
        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
          <table dir="rtl" className="w-full min-w-[620px] border-collapse text-center text-sm">
            <thead className="bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
              <tr>
                <th className="px-3 py-3 font-bold">حالت</th>
                <th className="px-3 py-3 font-bold">هزینهٔ بهره‌برداری</th>
                <th className="px-3 py-3 font-bold">۲۰ × Lq</th>
                <th className="px-3 py-3 font-bold">هزینهٔ کل در ساعت</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-900">
              <tr>
                <th className="px-3 py-3 font-bold">معمول (μ=۲۴)</th>
                <td className="px-3 py-3">۱۲۰ دلار</td>
                <td className="px-3 py-3">۲۰ × ۲٫۲۵ = ۴۵ دلار</td>
                <td className="px-3 py-3 font-extrabold">۱۶۵ دلار</td>
              </tr>
              <tr className="bg-emerald-50/80 font-extrabold text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
                <th className="px-3 py-3">سریع (μ=۳۰)</th>
                <td className="px-3 py-3">۱۴۰ دلار</td>
                <td className="px-3 py-3">۲۰ × ۰٫۹ = ۱۸ دلار</td>
                <td className="px-3 py-3">۱۵۸ دلار</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          افزایش هزینهٔ بهره‌برداری ۲۰ دلار است، اما هزینهٔ انتظار ۲۷ دلار کم می‌شود: <span dir="ltr" className="font-mono">۴۵ − ۱۸ = ۲۷</span>. پس صرفه‌جویی خالص <span dir="ltr" className="font-mono">۷ دلار در ساعت</span> است و حالت سریع، با همین فرض‌های آموزشی، انتخاب بهتر است.
        </p>
      </LessonStep>

      <LessonStep number="۷" title="جواب را کنترل و نتیجه را تفسیر کن">
        <p>چند کنترل مستقل، احتمال خطای محاسباتی را کم می‌کنند:</p>
        <ul className="list-inside list-disc space-y-1">
          <li>رابطهٔ لیتل برقرار است: در حالت معمول <span dir="ltr" className="font-mono">L = λW = ۱۸ × ۱/۶ = ۳</span> و در حالت سریع <span dir="ltr" className="font-mono">L = ۱۸ × ۱/۱۲ = ۱٫۵</span>.</li>
          <li>در هر دو حالت <span dir="ltr" className="font-mono">W = Wq + 1/μ</span>: معمولاً <span dir="ltr" className="font-mono">۷٫۵ + ۲٫۵ = ۱۰</span> دقیقه و سریع <span dir="ltr" className="font-mono">۳ + ۲ = ۵</span> دقیقه.</li>
          <li>رابطهٔ <span dir="ltr" className="font-mono">Lq = λWq</span> نیز برقرار است: <span dir="ltr" className="font-mono">۱۸ × ۰٫۱۲۵ = ۲٫۲۵</span> و <span dir="ltr" className="font-mono">۱۸ × ۰٫۰۵ = ۰٫۹</span>.</li>
        </ul>
        <LessonCallout title="نتیجهٔ تصمیم" tone="emerald">
          در این سناریوی فرضی، افزایش نرخ خدمت از ۲۴ به ۳۰ نفر در ساعت، زمان انتظار صف را ۴٫۵ دقیقه کم می‌کند و هزینهٔ مدل را از ۱۶۵ به ۱۵۸ دلار در ساعت می‌رساند. بنابراین گزینهٔ سریع بهتر است؛ اما این نتیجه به نرخ ورود، هزینه‌ها و فرض‌های مدل وابسته است و به‌تنهایی توصیهٔ اجرایی برای یک درمانگاه واقعی نیست.
        </LessonCallout>
      </LessonStep>

      <section className="rounded-3xl border border-indigo-200 bg-indigo-50/80 p-5 dark:border-indigo-900/70 dark:bg-indigo-950/25 sm:p-7">
        <h2 className="text-lg font-extrabold text-indigo-950 dark:text-indigo-200">فرض‌های مدل و سه خطای رایج</h2>
        <div className="mt-3 space-y-4 text-sm leading-7 text-slate-700 dark:text-slate-200">
          <p>
            <strong>فرض‌ها:</strong> ورودها پواسونی، زمان خدمت‌ها نمایی و مستقل، فقط یک خدمت‌دهنده، صف با ظرفیت نامحدود، بدون انصراف یا ترک صف، و نرخ‌های λ و μ ثابت در بازهٔ تحلیل هستند. در یک درمانگاه واقعی، چند باجه، نوبت‌دهی، اولویت بیماران، خدمت ناهمگن، قطع خدمت و انصراف می‌تواند مدل دیگری لازم کند.
          </p>
          <ol className="list-inside list-decimal space-y-2">
            <li>استفاده از <span dir="ltr" className="font-mono">L</span> به‌جای <span dir="ltr" className="font-mono">Lq</span> برای هزینهٔ صف؛ در این مسئله هزینهٔ اجتماعی بر بیمار-ساعتِ در صف است، نه کل زمان تا پایان خدمت.</li>
            <li>فراموش‌کردن تبدیل ساعت به دقیقه؛ مثلاً <span dir="ltr" className="font-mono">۰٫۱۲۵ ساعت = ۷٫۵ دقیقه</span>، نه ۱۲۵ دقیقه.</li>
            <li>محاسبهٔ شاخص‌های M/M/1 بدون کنترل <span dir="ltr" className="font-mono">λ &lt; μ</span> یا گردکردن زودهنگام؛ نزدیک‌شدن نرخ‌ها به هم صف را به‌شدت بزرگ می‌کند.</li>
          </ol>
        </div>
      </section>

      <VerifiedResult>
        خلاصهٔ نهایی: هر دو گزینه پایدارند؛ حالت معمول <span dir="ltr" className="font-mono">ρ=۰٫۷۵، Lq=۲٫۲۵، Wq=۷٫۵ دقیقه، W=۱۰ دقیقه، L=۳</span> دارد و حالت سریع <span dir="ltr" className="font-mono">ρ=۰٫۶، Lq=۰٫۹، Wq=۳ دقیقه، W=۵ دقیقه، L=۱٫۵</span>. با هزینهٔ انتظار ۲۰ دلار برای هر بیمار-ساعت، هزینه‌های ساعتی به‌ترتیب ۱۶۵ و ۱۵۸ دلار می‌شوند.
      </VerifiedResult>
    </MathLessonPage>
  );
}
