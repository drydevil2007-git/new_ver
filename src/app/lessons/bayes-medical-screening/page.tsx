import type { Metadata } from 'next';
import {
  MathLessonPage,
  LessonCallout,
  LessonStep,
  MathFormula,
  VerifiedResult,
} from '@/components/MathLessonScaffold';

const canonicalUrl = 'https://danshyar.ir/lessons/bayes-medical-screening';

export const metadata: Metadata = {
  title: 'تفسیر تست پزشکی با قضیهٔ بیز | دانشیار',
  description:
    'با یک سناریوی عددی ۱۰۰۰۰ نفره ببینید چرا مثبت‌شدن تست به‌تنهایی به معنی بیمار بودن نیست؛ حساسیت، ویژگی و احتمال پسین را با قضیهٔ بیز قدم‌به‌قدم محاسبه کنید.',
  alternates: { canonical: canonicalUrl },
  openGraph: {
    type: 'article',
    locale: 'fa_IR',
    siteName: 'دانشیار',
    url: canonicalUrl,
    title: 'اگر تست مثبت شد، احتمال بیماری واقعاً چقدر است؟',
    description:
      'درس آموزشی احتمال شرطی و قضیهٔ بیز با جدول فراوانی طبیعی، یک تست پزشکی فرضی و بررسی دو نتیجهٔ مثبت.',
  },
};

export default function BayesMedicalScreeningLessonPage() {
  return (
    <MathLessonPage
      canonicalUrl={canonicalUrl}
      title="تفسیر تست پزشکی با قضیهٔ بیز"
      headline="اگر تست مثبت شد، احتمال بیماری واقعاً چقدر است؟"
      description="با یک جمعیت فرضی ۱۰۰۰۰ نفره، از شمارش ساده شروع می‌کنیم و به احتمال پسین می‌رسیم: آیا یک تست مثبت یعنی ۹۵٪ احتمال بیماری؟ پاسخ را با بیز پیدا می‌کنیم."
      topic="احتمال شرطی · قضیهٔ بیز · تفسیر تست"
      audience="مناسب دانشجویان و علاقه‌مندان آمار و پزشکی"
      duration="حدود ۱۲ دقیقه"
      why="نتیجهٔ مثبت تست از دو مسیر می‌آید: فرد واقعاً بیمار است یا فرد سالم، اما تست به‌اشتباه مثبت شده است. شیوع بیماری تعیین می‌کند این دو گروه چه اندازه‌اند."
      methods="احتمال شرطی، قضیهٔ بیز، فراوانی طبیعی و استقلال شرطی برای تکرار تست."
      teaches={[
        'تفاوت حساسیت، ویژگی و احتمال پسین',
        'کاربرد قضیهٔ بیز در تفسیر نتیجهٔ مثبت',
        'ساخت جدول فراوانی طبیعی برای یک جمعیت فرضی',
        'محاسبهٔ احتمال پسین پس از دو نتیجهٔ مثبت',
      ]}
      relatedLinks={[]}
    >
      <LessonStep number="۰" title="صورت مسئله و معنی عددها">
        <p>
          این‌ها <strong>اعداد فرضیِ آموزشی</strong> هستند، نه مشخصات یک آزمایش واقعی. جمعیت مدل ما ۱۰٬۰۰۰ نفر است؛ شیوع بیماری ۱٪،
          حساسیت تست ۹۵٪ و ویژگی (اختصاصیت) آن ۹۰٪ است.
        </p>
        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
          <table dir="ltr" className="w-full min-w-[680px] border-collapse text-center text-xs sm:text-sm">
            <thead className="bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
              <tr>
                <th className="px-3 py-3 font-bold">کمیت</th>
                <th className="px-3 py-3 font-bold">نماد</th>
                <th className="px-3 py-3 font-bold">مقدار</th>
                <th className="px-3 py-3 font-bold">معنی</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-900">
              <tr><th className="px-3 py-3">شیوع</th><td className="px-3 py-3">P(D)</td><td className="px-3 py-3">۱٪</td><td className="px-3 py-3">احتمال بیماری پیش از تست</td></tr>
              <tr><th className="px-3 py-3">حساسیت</th><td className="px-3 py-3">P(+|D)</td><td className="px-3 py-3">۹۵٪</td><td className="px-3 py-3">مثبت‌شدن در فرد بیمار</td></tr>
              <tr><th className="px-3 py-3">ویژگی</th><td className="px-3 py-3">P(-|¬D)</td><td className="px-3 py-3">۹۰٪</td><td className="px-3 py-3">منفی‌شدن در فرد سالم</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          در نتیجه، نرخ مثبت کاذب برابر است با <span dir="ltr" className="font-mono">P(+|¬D)=1−0.90=0.10</span>. نماد
          <span dir="ltr" className="mx-1 font-mono">D</span> یعنی «بیمار بودن» و علامت <span dir="ltr" className="font-mono">+</span> یعنی «تست مثبت».
        </p>
      </LessonStep>

      <LessonStep number="۱" title="اول: مخرج احتمال مثبت را پیدا کن">
        <p>
          پرسش ما <span dir="ltr" className="font-mono">P(D|+)</span> است، اما برای محاسبه باید همهٔ راه‌هایی را بشماریم که نتیجهٔ مثبت تولید می‌کنند:
          مثبت واقعی در مبتلایان و مثبت کاذب در سالم‌ها.
        </p>
        <MathFormula math={'P(+)=P(+|D)P(D)+P(+|\\neg D)P(\\neg D)'} />
        <MathFormula math={'P(+)=0.95(0.01)+0.10(0.99)=0.0095+0.099=0.1085'} />
        <p>
          پس در این مدل، احتمال مثبت‌شدن هر فرد ۱۰٫۸۵٪ است. توجه کنید که این عدد با حساسیت ۹۵٪ یکی نیست؛ حساسیت فقط در گروه مبتلایان تعریف می‌شود.
        </p>
      </LessonStep>

      <LessonStep number="۲" title="شمارش فراوانی طبیعی در ۱۰٬۰۰۰ نفر">
        <p>به‌جای کار با کسرها، همان احتمال‌ها را به تعداد نفر تبدیل کنیم:</p>
        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
          <table dir="ltr" className="w-full min-w-[760px] border-collapse text-center text-xs sm:text-sm">
            <thead className="bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
              <tr><th className="px-3 py-3 font-bold">وضعیت واقعی</th><th className="px-3 py-3 font-bold">تعداد</th><th className="px-3 py-3 font-bold">تست مثبت</th><th className="px-3 py-3 font-bold">تست منفی</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-900">
              <tr><th className="px-3 py-3">بیمار (D)</th><td className="px-3 py-3">۱۰۰</td><td className="px-3 py-3">۹۵ مثبت واقعی</td><td className="px-3 py-3">۵ منفی کاذب</td></tr>
              <tr><th className="px-3 py-3">سالم (¬D)</th><td className="px-3 py-3">۹۹۰۰</td><td className="px-3 py-3">۹۹۰ مثبت کاذب</td><td className="px-3 py-3">۸۹۱۰ منفی درست</td></tr>
              <tr className="bg-sky-50 font-extrabold text-sky-950 dark:bg-sky-950/40 dark:text-sky-100"><th className="px-3 py-3">جمع</th><td className="px-3 py-3">۱۰۰۰۰</td><td className="px-3 py-3">۱۰۸۵ مثبت</td><td className="px-3 py-3">۸۹۱۵ منفی</td></tr>
            </tbody>
          </table>
        </div>
        <VerifiedResult>کنترل جمع: ۱۰۰+۹۹۰۰=۱۰۰۰۰، و ۹۵+۹۹۰=۱۰۸۵. همچنین ۵+۸۹۱۰=۸۹۱۵ و ۱۰۸۵+۸۹۱۵=۱۰۰۰۰.</VerifiedResult>
      </LessonStep>

      <LessonStep number="۳" title="قضیهٔ بیز: از مثبت به بیماری برگردیم">
        <p>حالا از میان ۱۰۸۵ نفری که جواب مثبت گرفته‌اند، فقط ۹۵ نفر بیمارند. بنابراین:</p>
        <MathFormula math={'P(D|+)=\\frac{P(+|D)P(D)}{P(+)}=\\frac{0.95\\times0.01}{0.1085}=\\frac{95}{1085}\\approx0.08756'} />
        <LessonCallout title="نتیجهٔ اصلی" tone="emerald">
          <p className="font-extrabold">احتمال بیمار بودن پس از یک تست مثبت ≈ ۸٫۷۶٪ است، نه ۹۵٪.</p>
          <p className="mt-1">۹۵٪ حساسیت یعنی اگر فرد بیمار باشد، احتمال مثبت‌شدن تست ۹۵٪ است؛ اما پرسش ما جهت معکوس، یعنی احتمال بیماری با دانستن مثبت‌بودن تست است.</p>
        </LessonCallout>
      </LessonStep>

      <LessonStep number="۴" title="تفاوت سه احتمال را دقیق نگه دار">
        <p>سه عبارت شبیه هم، اما متفاوت‌اند:</p>
        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
          <table dir="ltr" className="w-full min-w-[700px] border-collapse text-center text-xs sm:text-sm">
            <thead className="bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200"><tr><th className="px-3 py-3 font-bold">عبارت</th><th className="px-3 py-3 font-bold">نام</th><th className="px-3 py-3 font-bold">در این سناریو</th></tr></thead>
            <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-900">
              <tr><td className="px-3 py-3">P(D)=0.01</td><td className="px-3 py-3">شیوع / پیشین</td><td className="px-3 py-3">۱٪ پیش از تست</td></tr>
              <tr><td className="px-3 py-3">P(+|D)=0.95</td><td className="px-3 py-3">حساسیت</td><td className="px-3 py-3">۹۵٪ در میان بیماران</td></tr>
              <tr className="bg-emerald-50 font-extrabold text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200"><td className="px-3 py-3">P(D|+)=0.08756</td><td className="px-3 py-3">احتمال پسین</td><td className="px-3 py-3">۸٫۷۶٪ در میان مثبت‌ها</td></tr>
              <tr><td className="px-3 py-3">P(-|¬D)=0.90</td><td className="px-3 py-3">ویژگی / اختصاصیت</td><td className="px-3 py-3">۹۰٪ در میان سالم‌ها</td></tr>
            </tbody>
          </table>
        </div>
        <p>جای دو شرط را نمی‌توان جابه‌جا کرد؛ بیز دقیقاً ابزار تبدیل احتمال شرطیِ یک‌طرفه به طرف دیگر است.</p>
      </LessonStep>

      <LessonStep number="۵" title="اگر همان تست دوباره مثبت شود چه؟">
        <p>
          برای یک محاسبهٔ آموزشی، فرض می‌کنیم دو نتیجهٔ تست، پس از دانستن وضعیت بیماری، مستقل‌اند؛ یعنی در مبتلایان و سالم‌ها احتمال نتیجهٔ دوم به نتیجهٔ اول وابسته نیست.
        </p>
        <p>در ۱۰۰ بیمار، انتظار دو مثبت برابر است با:</p>
        <MathFormula math={'100\\times0.95^2=90.25'} />
        <p>در ۹۹۰۰ فرد سالم، با نرخ مثبت کاذب ۱۰٪، انتظار دو مثبت برابر است با:</p>
        <MathFormula math={'9900\\times0.10^2=99'} />
        <p>اکنون از میان ۱۸۹٫۲۵ موردِ موردانتظار با دو مثبت، سهم مبتلایان را می‌گیریم:</p>
        <MathFormula math={'P(D|++)=\\frac{90.25}{90.25+99}=\\frac{90.25}{189.25}\\approx0.47688=47.69\\%'} />
        <LessonCallout title="چرا جهش بزرگ است؟" tone="sky">
          <p>تکرار مستقلِ همان تست، مثبت کاذب را از ۱۰٪ به ۱٪ در گروه سالم می‌رساند؛ بنابراین وزن گروه سالم در مخرج کمتر می‌شود. با این حال نتیجه هنوز «قطعیت» نیست.</p>
        </LessonCallout>
      </LessonStep>

      <LessonStep number="۶" title="کنترل جواب و مرزهای مدل">
        <p>
          کنترل مستقل همان محاسبه با بیز چنین است: احتمال پیشینِ دو مثبت در بیمار <span dir="ltr" className="font-mono">0.01×0.95²=0.009025</span> و در سالم
          <span dir="ltr" className="mx-1 font-mono">0.99×0.10²=0.0099</span> است؛ نسبت سهم اول به جمع این دو نیز همان ۴۷٫۶۹٪ را می‌دهد.
        </p>
        <LessonCallout title="فرض مهم: استقلال شرطی" tone="amber">
          <p>فرض استقلال شرطی فقط برای آموزش است. در عمل، خطای زیستی یا آزمایشگاهی می‌تواند بین دو بار تست وابسته باشد؛ مثلاً نمونه، بیماری یا روش اندازه‌گیری مشترک روی هر دو نتیجه اثر بگذارد. برای تفسیر واقعی باید مشخصات معتبر همان تست، جمعیت و شرایط آزمایش را داشت.</p>
        </LessonCallout>
        <LessonCallout title="سه اشتباه رایج" tone="rose">
          <ul className="list-inside list-disc space-y-1">
            <li>گفتن «تست ۹۵٪ دقیق است، پس مثبت یعنی ۹۵٪ بیماری»؛ ۹۵٪ در اینجا حساسیت است، نه احتمال پسین.</li>
            <li>نادیده‌گرفتن مثبت‌های کاذب و شمردن فقط ۹۵ بیمار؛ مخرج باید همهٔ مثبت‌ها، یعنی ۱۰۸۵ نفر، باشد.</li>
            <li>فرض‌کردن استقلال دو تست بدون بررسی؛ تکرار تست همیشه به‌اندازهٔ مدل ایده‌آل اطلاعات تازه نمی‌دهد.</li>
          </ul>
        </LessonCallout>
        <VerifiedResult>
          این درس یک مدل احتمالی با اعداد فرضی است و توصیهٔ درمانی یا تشخیص فردی نیست. تصمیم بالینی باید با پزشک و بر پایهٔ مشخصات واقعی تست، سابقهٔ فرد و شواهد تکمیلی گرفته شود.
        </VerifiedResult>
      </LessonStep>
    </MathLessonPage>
  );
}
