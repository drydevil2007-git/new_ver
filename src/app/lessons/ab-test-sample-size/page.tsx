import type { Metadata } from 'next';
import {
  LessonCallout,
  LessonStep,
  MathFormula,
  MathLessonPage,
  VerifiedResult,
} from '@/components/MathLessonScaffold';

const canonicalUrl = 'https://danshyar.ir/lessons/ab-test-sample-size';

export const metadata: Metadata = {
  title: 'حجم نمونه برای آزمون A/B نسبت تبدیل | دانشیار',
  description:
    'حل مرحله‌به‌مرحلهٔ حجم نمونه برای آزمون A/B نسبت تبدیل با نرخ پایهٔ ۵٪، اثر قابل تشخیص ۲ واحد درصد، خطای نوع اول ۵٪ و توان ۸۰٪.',
  alternates: { canonical: canonicalUrl },
  openGraph: {
    type: 'article',
    siteName: 'دانشیار',
    locale: 'fa_IR',
    url: canonicalUrl,
    title: 'برای آزمون A/B چند کاربر لازم است؟',
    description:
      'یک مثال کاملاً آموزشی برای محاسبهٔ حجم نمونهٔ آزمون دوطرفهٔ نسبت تبدیل با تخصیص برابر.',
  },
};

export default function AbTestSampleSizeLessonPage() {
  return (
    <MathLessonPage
      canonicalUrl={canonicalUrl}
      title="حجم نمونه برای آزمون A/B نسبت تبدیل"
      headline="برای آزمون A/B چند کاربر لازم است؟"
      description="در این مثال فرضی و آموزشی، حجم نمونهٔ لازم برای مقایسهٔ دو نسبت تبدیل را با تقریب نرمال حساب می‌کنیم: از تعریف اثر و توان تا گردکردن نهایی به تعداد کاربر واقعی."
      topic="آزمون A/B · نسبت تبدیل · توان آزمون"
      audience="مناسب دانشجویان آمار، علوم داده و تحلیل محصول"
      duration="حدود ۱۰ دقیقه"
      why="پیش از اجرای یک آزمون A/B باید بدانیم برای دیدن اثری که برایمان مهم است، تقریباً چند مشاهده لازم داریم. نمونهٔ خیلی کوچک ممکن است اثر واقعی را نبیند و نمونهٔ بیش از حد بزرگ منابع را بی‌دلیل مصرف کند."
      methods="نسبت تبدیل، اختلاف مطلق، فرضیهٔ صفر، خطای نوع اول، توان آزمون، صدک نرمال استاندارد و تقریب حجم نمونه."
      teaches={[
        'تعریف نرخ‌های تبدیل و حداقل اثر قابل تشخیص',
        'تبدیل آلفا و توان به صدک‌های نرمال',
        'جایگذاری مرحله‌ای در فرمول حجم نمونهٔ دو نسبت',
        'کنترل مستقل گردکردن و حجم کل آزمون',
      ]}
      relatedLinks={[]}
    >
      <LessonStep number="۰" title="سناریو، ورودی‌ها و واحدها">
        <p>
          دو گروه مستقل داریم: گروه A با نرخ تبدیل پایهٔ <span dir="ltr" className="font-mono">p1=0.05</span> و گروه B با نرخ تبدیل هدف
          <span dir="ltr" className="mx-1 font-mono">p2=0.07</span>. همهٔ اعداد این درس فرضی و صرفاً آموزشی‌اند؛ «کاربر» واحد شمارش مشاهدهٔ مستقل است و نرخ‌ها بدون واحد و به‌صورت نسبت هستند.
        </p>
        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
          <table dir="ltr" className="w-full min-w-[560px] border-collapse text-center text-xs sm:text-sm">
            <caption className="caption-top p-3 text-right text-sm font-bold text-slate-700 dark:text-slate-200">ورودی‌های عددی سناریو</caption>
            <thead className="bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200"><tr><th className="px-3 py-3">پارامتر</th><th className="px-3 py-3">مقدار</th><th className="px-3 py-3">توضیح</th></tr></thead>
            <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-900">
              <tr><th className="px-3 py-3">p1</th><td className="px-3 py-3">0.05 = ۵٪</td><td className="px-3 py-3">نرخ پایهٔ A</td></tr>
              <tr><th className="px-3 py-3">p2</th><td className="px-3 py-3">0.07 = ۷٪</td><td className="px-3 py-3">نرخ هدف B</td></tr>
              <tr><th className="px-3 py-3">δ</th><td className="px-3 py-3">0.02 = ۲ واحد درصد</td><td className="px-3 py-3">حداقل اثر قابل تشخیص</td></tr>
              <tr><th className="px-3 py-3">α</th><td className="px-3 py-3">0.05</td><td className="px-3 py-3">آزمون دوطرفه</td></tr>
              <tr><th className="px-3 py-3">توان</th><td className="px-3 py-3">0.80 = ۸۰٪</td><td className="px-3 py-3">β=0.20</td></tr>
            </tbody>
          </table>
        </div>
        <LessonCallout title="مرزبندی آموزشی" tone="amber">
          این داده‌ها و نتیجه برای یک سناریوی ساختگی ساخته شده‌اند و توصیهٔ تجاری، تصمیم محصول یا تضمین عملکرد آزمون واقعی نیستند.
        </LessonCallout>
      </LessonStep>

      <LessonStep number="۱" title="فرضیه و قیود طراحی را مشخص کنیم">
        <p>
          چون آزمون دوطرفه است، فرض صفر برابری نسبت‌ها و فرض مقابل نابرابری آن‌هاست. هدف محاسبه این نیست که هر تفاوت کوچکی را پیدا کنیم؛ می‌خواهیم اختلاف مطلق <span dir="ltr" className="font-mono">δ=0.02</span> را، اگر واقعاً وجود داشته باشد، با توان هدف آشکار کنیم.
        </p>
        <MathFormula math={String.raw`H_0:p_1=p_2,\;\text{ در برابر }\;H_1:p_1\ne p_2,\;\text{ با }\;\delta=|p_2-p_1|=0.02`} />
        <p>
          تخصیص برابر یعنی تعداد کاربران هر بازو یکسان است. همچنین فرض می‌کنیم کاربران مستقل‌اند، مشاهده‌ها دودویی (تبدیل/عدم تبدیل) هستند و هر کاربر فقط یک‌بار در تحلیل وارد می‌شود.
        </p>
        <LessonCallout title="معنای توان را دقیق بخوانیم" tone="sky">
          توان ۸۰٪ یعنی اگر اختلاف واقعیِ مورد نظر و سایر فرض‌های مدل درست باشند، احتمال کشف اثر و ردکردن فرض صفر تقریباً ۸۰٪ است؛ توان احتمال درست‌بودن فرضیه نیست و احتمال اینکه نتیجهٔ مشاهده‌شده «حتماً درست» باشد را بیان نمی‌کند.
        </LessonCallout>
      </LessonStep>

      <LessonStep number="۲" title="فرمول تقریب نرمال را بنویسیم">
        <p>برای دو بازوی هم‌اندازه، از میانگین نرخ‌ها در جملهٔ اول استفاده می‌کنیم:</p>
        <MathFormula math={String.raw`\bar p=\frac{p_1+p_2}{2}=\frac{0.05+0.07}{2}=0.06`} />
        <p>فرمول تعداد کاربر در هر بازو، با صدک نرمال متناظر با آزمون دوطرفه و توان، چنین است:</p>
        <MathFormula math={String.raw`n=\frac{\left[z_{1-\alpha/2}\sqrt{2\bar p(1-\bar p)}+z_{1-\beta}\sqrt{p_1(1-p_1)+p_2(1-p_2)}\right]^2}{(p_2-p_1)^2}`} />
        <p>
          در این مثال <span dir="ltr" className="font-mono">z_(1−α/2)=z_0.975=1.96</span> و برای توان ۸۰٪، <span dir="ltr" className="font-mono">z_(1−β)=z_0.80=0.8416</span> است.
        </p>
      </LessonStep>

      <LessonStep number="۳" title="جمله‌های پراکندگی را مرحله‌به‌مرحله حساب کنیم">
        <p>ابتدا ریشهٔ مربوط به فرض صفر و سپس ریشهٔ مربوط به دو نرخ واقعی را جدا می‌کنیم:</p>
        <MathFormula math={String.raw`\sqrt{2\bar p(1-\bar p)}=\sqrt{2(0.06)(0.94)}=\sqrt{0.1128}`} />
        <MathFormula math={String.raw`\sqrt{p_1(1-p_1)+p_2(1-p_2)}=\sqrt{(0.05)(0.95)+(0.07)(0.93)}=\sqrt{0.1126}`} />
        <p>
          بنابراین دو سهم وزنی تقریباً <span dir="ltr" className="mx-1 font-mono">1.96×√0.1128≈0.6583</span> و <span dir="ltr" className="mx-1 font-mono">0.8416×√0.1126≈0.2824</span> هستند؛ جمع آن‌ها تقریباً <span dir="ltr" className="font-mono">0.9407</span> می‌شود.
        </p>
        <VerifiedResult>
          کنترل نرخ‌ها: <span dir="ltr" className="font-mono">0.05+0.07=0.12</span> و نصف آن <span dir="ltr" className="font-mono">0.06</span> است؛ کنترل اثر: <span dir="ltr" className="font-mono">0.07−0.05=0.02</span>، یعنی ۲ واحد درصد.
        </VerifiedResult>
      </LessonStep>

      <LessonStep number="۴" title="جایگذاری نهایی و گردکردن به کاربر">
        <p>اکنون مقدار مرجعِ محاسبهٔ آموزشی را در فرمول می‌گذاریم. مخرج، مربع اختلاف است:</p>
        <MathFormula math={String.raw`(p_2-p_1)^2=(0.07-0.05)^2=(0.02)^2=0.0004`} />
        <MathFormula math={String.raw`n\approx\frac{\left[1.96\sqrt{2(0.06)(0.94)}+0.8416\sqrt{(0.05)(0.95)+(0.07)(0.93)}\right]^2}{(0.02)^2}\approx2212.205`} />
        <p>
          چون تعداد کاربر باید عدد صحیح باشد و کم‌برآوردکردن حجم نمونه هدف را نقض می‌کند، رو به بالا گرد می‌کنیم: <span dir="ltr" className="font-mono">n=2,213</span> کاربر در هر بازو.
        </p>
        <VerifiedResult>
          نتیجهٔ مرجع این سناریو: <strong>۲٬۲۱۳ کاربر در هر بازو</strong> و با تخصیص برابر، <strong>۴٬۴۲۶ کاربر در کل</strong>.
        </VerifiedResult>
      </LessonStep>

      <LessonStep number="۵" title="کنترل نهایی با جمع دو بازو">
        <p>در تخصیص برابر، تعداد کل دو برابر تعداد هر بازو است. این کنترل مستقل، خطای رایجِ گزارش‌کردن حجم یک بازو به‌جای کل را می‌گیرد.</p>
        <MathFormula math={String.raw`N_{total}=n_A+n_B=2213+2213=4426\ \text{کاربر}`} />
        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
          <table dir="ltr" className="w-full min-w-[520px] border-collapse text-center text-xs sm:text-sm">
            <caption className="caption-top p-3 text-right text-sm font-bold text-slate-700 dark:text-slate-200">کنترل گزارش نهایی</caption>
            <thead className="bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200"><tr><th className="px-3 py-3">کنترل</th><th className="px-3 py-3">محاسبه</th><th className="px-3 py-3">نتیجه</th></tr></thead>
            <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-900">
              <tr><th className="px-3 py-3">اختلاف</th><td className="px-3 py-3">0.07−0.05</td><td className="px-3 py-3">0.02</td></tr>
              <tr><th className="px-3 py-3">گردکردن</th><td className="px-3 py-3">ceil(2212.205)</td><td className="px-3 py-3">2,213 در هر بازو</td></tr>
              <tr><th className="px-3 py-3">کل</th><td className="px-3 py-3">2×2,213</td><td className="px-3 py-3">4,426 کاربر</td></tr>
            </tbody>
          </table>
        </div>
        <VerifiedResult>
          همهٔ واحدها سازگارند: <span dir="ltr" className="font-mono">p1,p2,δ</span> نسبت‌اند، <span dir="ltr" className="font-mono">n</span> و <span dir="ltr" className="font-mono">N_total</span> تعداد کاربرند، و هیچ تبدیل درصد/اعشارِ اضافی در محاسبه انجام نشده است.
        </VerifiedResult>
      </LessonStep>

      <LessonStep number="۶" title="فرض‌های آموزشی و محدودیت تفسیر">
        <p>
          این تقریب ساده فرض می‌کند کاربران مستقل‌اند، تخصیص بین دو بازو برابر است، آزمون فقط یک مقایسهٔ ازپیش‌تعریف‌شده دارد، نرخ‌های ورودی معقول‌اند و تحلیل نهایی با همان تعریف تبدیل انجام می‌شود. همچنین از اصلاح برای ریزش، عدم‌تعادل، خوشه‌ای‌بودن کاربران یا نرخ‌های گمشده استفاده نکرده‌ایم.
        </p>
        <p>
          توقف زودهنگام، نگاه‌کردن مکرر به نتایج، آزمون‌های متعدد، چندمتغیره‌بودن یا تغییر مداوم معیار می‌تواند خطای نوع اول و توان واقعی را تغییر دهد. در عمل باید طرح تحلیل، معیار اصلی و قواعد توقف از قبل مشخص شوند و در صورت وجود ریزش، حاشیهٔ لازم جداگانه برآورد شود.
        </p>
        <LessonCallout title="اشتباه‌های رایج" tone="rose">
          اختلاف نسبی را به‌جای اختلاف مطلق وارد نکنید: اینجا <span dir="ltr" className="font-mono">0.07−0.05=0.02</span> است، نه ۴۰٪. همچنین <span dir="ltr" className="font-mono">2,213</span> حجم هر بازوست، نه کل آزمون؛ و توان ۸۰٪ تضمین کشف هر اثر یا احتمال درست‌بودن فرضیه نیست.
        </LessonCallout>
      </LessonStep>

      <LessonCallout title="جمع‌بندی یک‌خطی" tone="emerald">
        برای این سناریوی کاملاً فرضی، با <span dir="ltr" className="font-mono">p1=0.05</span>، <span dir="ltr" className="font-mono">p2=0.07</span>، آزمون دوطرفهٔ <span dir="ltr" className="font-mono">α=0.05</span> و توان ۸۰٪، مقدار مرجع تقریباً <span dir="ltr" className="font-mono">2212.205</span> است؛ پس باید <strong>۲٬۲۱۳ کاربر در هر بازو</strong>، یعنی <strong>۴٬۴۲۶ کاربر در کل</strong>، در نظر گرفت.
      </LessonCallout>
    </MathLessonPage>
  );
}
