import type { Metadata } from 'next';
import {
  LessonCallout,
  LessonStep,
  MathFormula,
  MathLessonPage,
  VerifiedResult,
} from '@/components/MathLessonScaffold';

const canonicalUrl = 'https://danshyar.ir/lessons/acceptance-sampling-quality-control';

export const metadata: Metadata = {
  title: 'نمونه‌گیری پذیرشی در کنترل کیفیت با توزیع دوجمله‌ای | دانشیار',
  description:
    'حل گام‌به‌گام نمونه‌گیری پذیرشی با n=30 و c=1، محاسبهٔ احتمال پذیرش، ریسک تولیدکننده و ریسک مصرف‌کننده با مدل دوجمله‌ای.',
  alternates: { canonical: canonicalUrl },
  openGraph: {
    type: 'article',
    siteName: 'دانشیار',
    locale: 'fa_IR',
    url: canonicalUrl,
    title: 'نمونه‌گیری پذیرشی: احتمال پذیرش و دو ریسک مهم',
    description:
      'یک مثال آموزشی و عددی از کنترل کیفیت با نمونهٔ ۳۰تایی و پذیرش حداکثر یک قطعهٔ معیوب.',
  },
};

export default function AcceptanceSamplingQualityControlLessonPage() {
  return (
    <MathLessonPage
      canonicalUrl={canonicalUrl}
      title="نمونه‌گیری پذیرشی در کنترل کیفیت با توزیع دوجمله‌ای"
      headline="یک نمونهٔ کوچک چگونه دربارهٔ کل محموله تصمیم می‌گیرد؟"
      description="در این مثال آموزشی، از یک محمولهٔ بزرگ نمونه‌ای تصادفی با اندازهٔ ۳۰ می‌گیریم و اگر حداکثر یک قطعه معیوب باشد، محموله را می‌پذیریم. سپس احتمال پذیرش کیفیت خوب و بد و معنای دو ریسک را دقیق حساب می‌کنیم."
      topic="کنترل کیفیت · توزیع دوجمله‌ای"
      audience="مناسب دانشجویان آمار، مهندسی صنایع و کنترل کیفیت"
      duration="حدود ۸ دقیقه"
      why="بازرسی صددرصدی ممکن است پرهزینه یا مخرب باشد. نمونه‌گیری پذیرشی با یک قاعدهٔ روشن، بین هزینهٔ بازرسی و خطر تصمیم اشتباه تعادل آموزشی ایجاد می‌کند."
      methods="متغیر تصادفی دوجمله‌ای، احتمال دوجمله‌ای، تابع احتمال تجمعی، خطای نوع اول و نوع دوم در زبان کنترل کیفیت."
      teaches={[
        'تعریف قاعدهٔ پذیرش و مدل دوجمله‌ای',
        'محاسبهٔ مرحله‌ای احتمال پذیرش برای دو سطح کیفیت',
        'تفسیر ریسک تولیدکننده و ریسک مصرف‌کننده',
        'کنترل عددی و تشخیص اشتباه رایج در مرز پذیرش',
      ]}
      relatedLinks={[]}
    >
      <div dir="rtl" className="contents">
        <LessonStep number="۰" title="صورت مسئله، ورودی‌ها و واحدها">
          <p>
            همهٔ اعداد این درس <strong>فرضی و آموزشی</strong> هستند و برای نشان‌دادن روش محاسبه انتخاب شده‌اند، نه برای تعیین یک استاندارد واقعی. از محموله‌ای بزرگ، یک نمونهٔ تصادفی با اندازهٔ
            <span dir="ltr" className="mx-1 font-mono">n=30</span>
            قطعه برمی‌داریم. اگر تعداد قطعات معیوب در نمونه حداکثر
            <span dir="ltr" className="mx-1 font-mono">c=1</span>
            باشد، محموله را می‌پذیریم؛ اگر دو قطعه یا بیشتر معیوب باشند، آن را رد می‌کنیم.
          </p>
          <MathFormula math={String.raw`n=30\text{ قطعه},\qquad c=1\text{ قطعهٔ معیوب},\\qquad\text{پذیرش}\colon X\le 1,\text{ و رد}\colon X\ge 2`} />
          <p>
            در اینجا <span dir="ltr" className="font-mono">p</span> نسبت واقعی قطعات معیوب در محموله است؛ بنابراین واحد آن «سهم» یا «احتمال» است و درصد معیوب برابر
            <span dir="ltr" className="mx-1 font-mono">100p%</span>
            نوشته می‌شود. متغیر <span dir="ltr" className="font-mono">X</span> تعداد قطعات معیوبِ مشاهده‌شده در نمونه است.
          </p>
        </LessonStep>

        <LessonStep number="۱" title="مدل دوجمله‌ای و قیود آن">
          <p>
            هر قطعهٔ نمونه را در مدل آموزشی یک آزمایش برنولی در نظر می‌گیریم: یا معیوب است یا سالم، احتمال معیوب‌بودن آن
            <span dir="ltr" className="mx-1 font-mono">p</span>
            است، و وضعیت قطعات مستقل فرض می‌شود. در نتیجه:
          </p>
          <MathFormula math={String.raw`X\sim\operatorname{Binomial}(n=30,p),
          \\qquad P(X=x)=\binom{30}{x}p^x(1-p)^{30-x}`} />
          <p>
            چون قاعده فقط حالت‌های صفر و یک معیوب را می‌پذیرد، احتمال پذیرش جمع احتمال همین دو حالت است:
          </p>
          <MathFormula math={String.raw`P(\text{پذیرش}\mid p)=P(X\le1)=P(X=0)+P(X=1)`} />
          <LessonCallout title="فرض‌های آموزشی مدل" tone="amber">
            نمونه‌گیری مستقل یا تقریبِ محمولهٔ بسیار بزرگ را فرض می‌کنیم؛ یعنی برداشتن یک قطعه احتمال قطعات بعدی را عملاً تغییر نمی‌دهد. در محمولهٔ محدود، نمونه‌گیری بدون جایگذاری دقیقاً به توزیع فوق‌هندسی نزدیک‌تر است. همچنین تعریف «معیوب» قطعی و یکسان فرض شده و خطای بازرسی، دسته‌بندی چندسطحی عیب و تغییر کیفیت درون محموله نادیده گرفته می‌شود.
          </LessonCallout>
        </LessonStep>

        <LessonStep number="۲" title="فرمول پذیرش را به شکل قابل محاسبه بنویسیم">
          <p>
            برای صفر معیوب، جملهٔ اول احتمال آن است که هر ۳۰ قطعه سالم باشند. برای دقیقاً یک معیوب، باید جایگاه آن قطعه را از میان ۳۰ جایگاه انتخاب کنیم؛ به همین دلیل ضریب ترکیبی ۳۰ ظاهر می‌شود.
          </p>
          <MathFormula math={String.raw`P(X\le1)={30\choose0}p^0(1-p)^{30}+{30\choose1}p^1(1-p)^{29}`} />
          <MathFormula math={String.raw`P(X\le1)=(1-p)^{30}+30p(1-p)^{29}`} />
          <p>
            مرز تصمیم را با احتمال پذیرش قاطی نکنیم: رخداد «پذیرش» همان
            <span dir="ltr" className="mx-1 font-mono">X≤1</span>
            است، در حالی که «رد» مکمل آن است و از دو یا بیشتر معیوب تشکیل می‌شود.
          </p>
        </LessonStep>

        <LessonStep number="۳" title="کیفیت خوب: محاسبهٔ احتمال پذیرش و ریسک تولیدکننده">
          <p>
            کیفیت خوب آموزشی را با نرخ معیوب
            <span dir="ltr" className="mx-1 font-mono">p=0.01</span>
            (یعنی ۱٪) نمایش می‌دهیم. پس نرخ سالم
            <span dir="ltr" className="mx-1 font-mono">1-p=0.99</span>
            است. جایگذاری مستقیم در فرمول:
          </p>
          <MathFormula math={String.raw`P(X\le1\mid p=0.01)=0.99^{30}+30(0.01)(0.99)^{29}`} />
          <MathFormula math={String.raw`=0.7397003734+0.2241516283=0.9638520017\approx0.9638520=96.39\%`} />
          <p>
            بنابراین در این مثال، حتی وقتی کیفیت خوب است، قاعدهٔ نمونه‌گیری همیشه پذیرش نمی‌کند. مکمل احتمال پذیرش، احتمال رد محمولهٔ خوب است:
          </p>
          <MathFormula math={String.raw`\alpha=P(\text{رد}\mid p=0.01)=1-0.9638520017=0.0361479983\approx3.61\%`} />
          <VerifiedResult>
            نتیجهٔ کیفیت خوب: احتمال پذیرش <span dir="ltr" className="font-mono">96.3852٪</span> (تقریباً <span dir="ltr" className="font-mono">96.39٪</span>) و ریسک تولیدکننده، یعنی ردشدن محمولهٔ خوب، تقریباً <span dir="ltr" className="font-mono">3.61٪</span> است.
          </VerifiedResult>
        </LessonStep>

        <LessonStep number="۴" title="کیفیت بد: محاسبهٔ احتمال پذیرش و ریسک مصرف‌کننده">
          <p>
            کیفیت بد آموزشی را با نرخ معیوب
            <span dir="ltr" className="mx-1 font-mono">p=0.15</span>
            (یعنی ۱۵٪) نمایش می‌دهیم؛ بنابراین احتمال سالم‌بودن هر قطعه
            <span dir="ltr" className="mx-1 font-mono">0.85</span>
            است. باز هم فقط صفر یا یک معیوب به پذیرش منجر می‌شود:
          </p>
          <MathFormula math={String.raw`P(X\le1\mid p=0.15)=0.85^{30}+30(0.15)(0.85)^{29}`} />
          <MathFormula math={String.raw`=0.0076111710+0.0404177276=0.0480288986\approx0.0480289=4.80\%`} />
          <p>
            این احتمال پذیرش یک محمولهٔ بد است و در کنترل کیفیت «ریسک مصرف‌کننده» نامیده می‌شود:
          </p>
          <MathFormula math={String.raw`\beta=P(\text{پذیرش}\mid p=0.15)=0.0480288986\approx4.80\%`} />
          <p>
            احتمال رد درستِ همین محمولهٔ بد مکمل آن است:
          </p>
          <MathFormula math={String.raw`P(\text{رد}\mid p=0.15)=1-0.0480288986=0.9519711014\approx95.20\%`} />
          <VerifiedResult>
            نتیجهٔ کیفیت بد: ریسک مصرف‌کننده، یعنی پذیرش محمولهٔ بد، تقریباً <span dir="ltr" className="font-mono">4.80٪</span> است و احتمال رد آن تقریباً <span dir="ltr" className="font-mono">95.20٪</span> می‌شود.
          </VerifiedResult>
        </LessonStep>

        <LessonStep number="۵" title="معنای دو ریسک را با زبان تصمیم بخوانیم">
          <p>
            <strong>ریسک تولیدکننده</strong> یا <span dir="ltr" className="font-mono">α</span> احتمال تصمیم بد علیه تولیدکننده است: کیفیت واقعاً خوب است، اما نمونه به‌طور تصادفی دو یا بیشتر قطعهٔ معیوب نشان می‌دهد و محموله رد می‌شود. در سناریوی ما این احتمال <span dir="ltr" className="font-mono">3.61٪</span> است.
          </p>
          <p>
            <strong>ریسک مصرف‌کننده</strong> یا <span dir="ltr" className="font-mono">β</span> احتمال تصمیم بد علیه مصرف‌کننده است: کیفیت واقعاً بد است، اما نمونه صفر یا یک معیوب نشان می‌دهد و محموله پذیرفته می‌شود. در سناریوی ما این احتمال <span dir="ltr" className="font-mono">4.80٪</span> است.
          </p>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
            <table dir="rtl" className="w-full min-w-[620px] border-collapse text-center text-xs sm:text-sm">
              <caption className="caption-top p-3 text-right text-sm font-bold text-slate-700 dark:text-slate-200">خلاصهٔ تصمیم‌های ممکن در این مثال فرضی</caption>
              <thead className="bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200"><tr><th className="px-3 py-3">کیفیت واقعی</th><th className="px-3 py-3">پذیرش</th><th className="px-3 py-3">رد</th></tr></thead>
              <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-900">
                <tr><th className="px-3 py-3">خوب، p=0.01</th><td className="px-3 py-3">96.39٪</td><td className="px-3 py-3">ریسک تولیدکننده: 3.61٪</td></tr>
                <tr><th className="px-3 py-3">بد، p=0.15</th><td className="px-3 py-3">ریسک مصرف‌کننده: 4.80٪</td><td className="px-3 py-3">95.20٪</td></tr>
              </tbody>
            </table>
          </div>
        </LessonStep>

        <LessonStep number="۶" title="کنترل نهایی جواب و محدودیت تفسیر">
          <p>
            سه کنترل سریع انجام می‌دهیم: اول، در هر دو حالت احتمال پذیرش و رد باید مکمل باشند؛ دوم، با بدترشدن کیفیت از <span dir="ltr" className="font-mono">p=0.01</span> به <span dir="ltr" className="font-mono">p=0.15</span>، احتمال پذیرش باید کاهش یابد؛ سوم، چون قاعده فقط <span dir="ltr" className="font-mono">X=0,1</span> را می‌پذیرد، عبارت دقیقاً باید دو جمله داشته باشد.
          </p>
          <MathFormula math={String.raw`96.3852\%+3.6148\%=100\%,
          \\qquad4.8029\%+95.1971\%=100\%`} />
          <p>
            پس با این قاعده، نمونهٔ ۳۰تایی برای کیفیت خوب نرخ پذیرش بالایی دارد و برای کیفیت بد تقریباً همیشه رد می‌کند؛ با این حال، هیچ تصمیم نمونه‌ای تضمین صددرصدی دربارهٔ کل محموله نمی‌دهد. برای طراحی واقعی باید سطح کیفیت قابل قبول، سطح کیفیت غیرقابل قبول، هزینه‌ها، اندازهٔ محموله، روش نمونه‌گیری و منحنی مشخصهٔ عملیاتی (OC) جداگانه بررسی شوند.
          </p>
          <LessonCallout title="اشتباه‌های رایج" tone="rose">
            <ul className="list-inside list-disc space-y-1">
              <li>نوشتن <span dir="ltr" className="font-mono">0.85^30</span> به‌عنوان کل احتمال پذیرش در حالت <span dir="ltr" className="font-mono">p=0.15</span>؛ این فقط احتمال صفر معیوب است و جملهٔ «دقیقاً یک معیوب» را هم باید افزود.</li>
              <li>اشتباه گرفتن ریسک تولیدکننده با احتمال پذیرش کیفیت خوب؛ ریسک تولیدکننده مکمل آن است.</li>
              <li>اشتباه گرفتن ریسک مصرف‌کننده با احتمال رد کیفیت بد؛ ریسک مصرف‌کننده احتمال پذیرشِ همان کیفیت بد است.</li>
            </ul>
          </LessonCallout>
        </LessonStep>

        <LessonCallout title="جمع‌بندی یک‌خطی" tone="sky">
          با قاعدهٔ <span dir="ltr" className="font-mono">n=30,c=1</span> و مدل <span dir="ltr" className="font-mono">X~Binomial(30,p)</span>، احتمال پذیرش برابر <span dir="ltr" className="font-mono">(1-p)^30+30p(1-p)^29</span> است: برای <span dir="ltr" className="font-mono">p=0.01</span> برابر <span dir="ltr" className="font-mono">96.39٪</span> و ریسک تولیدکننده <span dir="ltr" className="font-mono">3.61٪</span>؛ برای <span dir="ltr" className="font-mono">p=0.15</span> برابر <span dir="ltr" className="font-mono">4.80٪</span> و ریسک مصرف‌کننده <span dir="ltr" className="font-mono">4.80٪</span> است.
        </LessonCallout>
      </div>
    </MathLessonPage>
  );
}
