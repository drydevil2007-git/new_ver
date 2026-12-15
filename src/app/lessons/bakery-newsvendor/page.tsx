import type { Metadata } from 'next';
import {
  LessonCallout,
  LessonStep,
  MathFormula,
  MathLessonPage,
  VerifiedResult,
} from '@/components/MathLessonScaffold';

const canonicalUrl = 'https://danshyar.ir/lessons/bakery-newsvendor';

export const metadata: Metadata = {
  title: 'مدل نیوزونده برای تصمیم روزانهٔ نانوایی | دانشیار',
  description:
    'حل کامل و عددی مدل نیوزونده برای انتخاب تعداد نان روزانه، با تقاضای تصادفی، جدول سود، نسبت بحرانی و مقدار سفارش بهینه.',
  alternates: { canonical: canonicalUrl },
  openGraph: {
    type: 'article',
    siteName: 'دانشیار',
    locale: 'fa_IR',
    url: canonicalUrl,
    title: 'هر روز چند نان بپزیم؟ حل مدل نیوزونده برای نانوایی',
    description:
      'یک مثال آموزشی و کاملاً حل‌شده برای تصمیم تولید پیش از مشاهدهٔ تقاضا؛ از تابع سود تا انتخاب Q*=60.',
  },
};

export default function BakeryNewsvendorLessonPage() {
  return (
    <MathLessonPage
      canonicalUrl={canonicalUrl}
      title="مدل نیوزونده برای تصمیم روزانهٔ نانوایی"
      headline="پیش از دانستن تقاضا، چند نان بپزیم؟"
      description="در این مثال عددی، نانوا باید مقدار تولید روز را پیش از مشاهدهٔ تقاضا انتخاب کند. همهٔ داده‌ها فرضی و آموزشی‌اند و با محاسبهٔ سود هر سناریو و نسبت بحرانی، تصمیم بهینه را پیدا می‌کنیم."
      topic="مدل نیوزونده · تصمیم موجودی"
      audience="مناسب دانشجویان مهندسی، مدیریت و تحقیق در عملیات"
      duration="حدود ۱۰ دقیقه"
      why="تولید کم باعث از دست‌رفتن فروش می‌شود و تولید زیاد نان اضافه بر جا می‌گذارد. مدل نیوزونده این دو هزینهٔ متضاد را در یک تصمیم پیش از مشاهدهٔ تقاضا جمع می‌کند."
      methods="تابع سود، امید ریاضی، هزینهٔ کمبود، هزینهٔ مازاد و نسبت بحرانی (Critical Fractile)."
      teaches={[
        'ساخت تابع سود برای فروش، تولید و نان اضافه',
        'محاسبهٔ سود موردانتظار برای هر مقدار تولید',
        'محاسبه و تفسیر نسبت بحرانی مدل نیوزونده',
        'کنترل مستقل جواب با جدول سناریوها و CDF تقاضا',
      ]}
      relatedLinks={[]}
    >
      <div dir="rtl" className="space-y-5 sm:space-y-6">
        <LessonStep number="۰" title="صورت مسئله و واحدها را دقیق بخوانیم">
          <p>
            نانوا مقدار تولید روزانه را با نماد <span dir="ltr" className="font-mono">Q</span> انتخاب می‌کند؛ این انتخاب پیش از دانستن تقاضای همان روز انجام می‌شود. تقاضای تصادفی را با <span dir="ltr" className="font-mono">D</span> نشان می‌دهیم:
          </p>
          <MathFormula math={String.raw`D\begin{cases}40&\text{با احتمال }0.1\\50&\text{با احتمال }0.2\\60&\text{با احتمال }0.4\\70&\text{با احتمال }0.3\end{cases}\text{ نان}`} />
          <p>
            قیمت فروش هر نان <span dir="ltr" className="font-mono">5 دلار</span>، هزینهٔ تولید هر نان <span dir="ltr" className="font-mono">2 دلار</span> و ارزش فروش یا بازیافت هر نان اضافه <span dir="ltr" className="font-mono">0.50 دلار</span> است. بنابراین همهٔ مبالغ جدول‌های بعدی بر حسب دلار و همهٔ مقدارها بر حسب نان هستند.
          </p>
          <LessonCallout title="مرزهای آموزشی مثال" tone="amber">
            این تقاضاها، احتمال‌ها، قیمت‌ها و هزینه‌ها کاملاً فرضی و آموزشی‌اند؛ دادهٔ واقعی یک نانوایی یا توصیهٔ عملیاتی قطعی نیستند. فرض می‌کنیم همهٔ نان‌های فروخته‌نشده دقیقاً ارزش بازیافت <span dir="ltr" className="font-mono">$0.50</span> دارند و هزینهٔ ثابت یا محدودیت ظرفیت نداریم.
          </LessonCallout>
        </LessonStep>

        <LessonStep number="۱" title="تابع سود و قیود تصمیم را بسازیم">
          <p>
            اگر تقاضا <span dir="ltr" className="font-mono">D</span> و تولید <span dir="ltr" className="font-mono">Q</span> باشد، تعداد نان فروخته‌شده <span dir="ltr" className="font-mono">min(Q,D)</span> و تعداد نان اضافه <span dir="ltr" className="font-mono">max(Q−D,0)</span> است. پس سود روزانه از فروش، ارزش نان اضافه و هزینهٔ تولید تشکیل می‌شود:
          </p>
          <MathFormula math={String.raw`\pi(Q,D)=5\min(Q,D)+0.5\max(Q-D,0)-2Q\qquad[\text{دلار}]`} />
          <p>
            تصمیم باید پیش از مشاهدهٔ <span dir="ltr" className="font-mono">D</span> گرفته شود. برای مقایسهٔ خواسته‌شده، مجموعهٔ تصمیم‌های کاندید را محدود می‌کنیم:
          </p>
          <MathFormula math={String.raw`Q\in\{40,50,60,70\}\qquad\text{و}\qquad P(D=40,50,60,70)=(0.1,0.2,0.4,0.3)`} />
          <p>احتمال‌ها جمع می‌شوند: <span dir="ltr" className="font-mono">0.1+0.2+0.4+0.3=1</span>؛ بنابراین توزیع کامل و معتبر است.</p>
        </LessonStep>

        <LessonStep number="۲" title="سود هر مقدار تولید را در هر سناریو حساب کنیم">
          <p>
            برای جلوگیری از خطای شهودی، هر ۱۶ ترکیب <span dir="ltr" className="font-mono">(Q,D)</span> را مستقیماً در تابع سود می‌گذاریم. مثلاً برای <span dir="ltr" className="font-mono">Q=60,D=50</span> داریم: <span dir="ltr" className="font-mono">5×50+0.5×10−2×60=135</span> دلار.
          </p>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
            <table dir="ltr" className="w-full min-w-[680px] border-collapse text-center text-xs sm:text-sm">
              <caption className="caption-top p-3 text-right text-sm font-bold text-slate-700 dark:text-slate-200">سود هر سناریو π(Q,D) بر حسب دلار</caption>
              <thead className="bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                <tr><th className="px-3 py-3">Q \ D</th><th className="px-3 py-3">40</th><th className="px-3 py-3">50</th><th className="px-3 py-3">60</th><th className="px-3 py-3">70</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-900">
                <tr><th className="px-3 py-3">Q=40</th><td className="px-3 py-3">120.00</td><td className="px-3 py-3">120.00</td><td className="px-3 py-3">120.00</td><td className="px-3 py-3">120.00</td></tr>
                <tr><th className="px-3 py-3">Q=50</th><td className="px-3 py-3">105.00</td><td className="px-3 py-3">150.00</td><td className="px-3 py-3">150.00</td><td className="px-3 py-3">150.00</td></tr>
                <tr><th className="px-3 py-3">Q=60</th><td className="px-3 py-3">90.00</td><td className="px-3 py-3">135.00</td><td className="px-3 py-3">180.00</td><td className="px-3 py-3">180.00</td></tr>
                <tr><th className="px-3 py-3">Q=70</th><td className="px-3 py-3">75.00</td><td className="px-3 py-3">120.00</td><td className="px-3 py-3">165.00</td><td className="px-3 py-3">210.00</td></tr>
              </tbody>
            </table>
          </div>
          <LessonCallout title="یک کنترل سریع" tone="sky">
            وقتی <span dir="ltr" className="font-mono">Q≤D</span> است، همهٔ تولید فروخته می‌شود و سود برابر <span dir="ltr" className="font-mono">(5−2)Q=3Q</span> است؛ به همین دلیل برای خانه‌های زیر قطر اصلی، اعداد با این الگو سازگارند.
          </LessonCallout>
        </LessonStep>

        <LessonStep number="۳" title="امید ریاضی را مرحله‌به‌مرحله به دست آوریم">
          <p>
            سود موردانتظار هر تصمیم، جمع سود سناریوها با وزن احتمال آن‌هاست: <span dir="ltr" className="font-mono">E[π(Q,D)]=Σ_D P(D)π(Q,D)</span>. محاسبهٔ چهار ردیف جدول چنین است:
          </p>
          <MathFormula math={String.raw`\begin{aligned}E[\pi(40,D)]&=0.1(120)+0.2(120)+0.4(120)+0.3(120)=\$120.00\\E[\pi(50,D)]&=0.1(105)+0.2(150)+0.4(150)+0.3(150)=\$145.50\\E[\pi(60,D)]&=0.1(90)+0.2(135)+0.4(180)+0.3(180)=\$162.00\\E[\pi(70,D)]&=0.1(75)+0.2(120)+0.4(165)+0.3(210)=\$160.50\end{aligned}`} />
          <p>
            بنابراین در بین چهار انتخاب، بیشترین سود موردانتظار متعلق به <span dir="ltr" className="font-mono">Q=60</span> است؛ مقدار آن <span dir="ltr" className="font-mono">$162.00</span> است.
          </p>
          <VerifiedResult>
            ترتیب سودهای موردانتظار دقیقاً این است: <span dir="ltr" className="font-mono">$120.00، $145.50، $162.00، $160.50</span> برای <span dir="ltr" className="font-mono">Q=40,50,60,70</span>. پس بررسی مستقیم جدول، <span dir="ltr" className="font-mono">Q=60</span> را انتخاب می‌کند.
          </VerifiedResult>
        </LessonStep>

        <LessonStep number="۴" title="هزینهٔ کمبود و مازاد را تفسیر کنیم">
          <p>
            اگر یک نان کمتر از تقاضا تولید کنیم، سود بالقوهٔ ازدست‌رفتهٔ آن نان برابر فروش منهای هزینهٔ تولید است؛ این همان هزینهٔ کمبود است. اگر یک نان بیش از تقاضا تولید کنیم، هزینهٔ تولید پرداخت شده اما فقط ارزش بازیافت برمی‌گردد؛ این هزینهٔ مازاد است:
          </p>
          <MathFormula math={String.raw`C_u=5-2=3\quad\text{دلار برای هر نان کمبود},\qquad C_o=2-0.5=1.5\quad\text{دلار برای هر نان مازاد}`} />
          <p>
            نسبت بحرانی، آستانه‌ای برای احتمال تجمعی تقاضا است:
          </p>
          <MathFormula math={String.raw`\text{CR}=\frac{C_u}{C_u+C_o}=\frac{3}{3+1.5}=\frac{3}{4.5}=\frac{2}{3}\approx0.6667`} />
          <p>
            چون کمبود سه دلار زیان بیشتری از مازاد ۱.۵ دلاری دارد، منطقی است که برای پوشش احتمال‌های بیشتری از تقاضا تولید کنیم؛ اما نه لزوماً تا بیشترین مقدار ممکن.
          </p>
        </LessonStep>

        <LessonStep number="۵" title="با CDF تقاضا مقدار بهینه را پیدا کنیم">
          <p>
            تابع توزیع تجمعی تقاضا را تا نقاط تصمیم محاسبه می‌کنیم:
          </p>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
            <table dir="ltr" className="w-full min-w-[520px] border-collapse text-center text-xs sm:text-sm">
              <caption className="caption-top p-3 text-right text-sm font-bold text-slate-700 dark:text-slate-200">CDF تقاضا</caption>
              <thead className="bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200"><tr><th className="px-3 py-3">x</th><th className="px-3 py-3">P(D≤x)</th><th className="px-3 py-3">محاسبه</th></tr></thead>
              <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-900">
                <tr><th className="px-3 py-3">40</th><td className="px-3 py-3">0.1</td><td className="px-3 py-3">0.1</td></tr>
                <tr><th className="px-3 py-3">50</th><td className="px-3 py-3">0.3</td><td className="px-3 py-3">0.1+0.2</td></tr>
                <tr><th className="px-3 py-3">60</th><td className="px-3 py-3">0.7</td><td className="px-3 py-3">0.1+0.2+0.4</td></tr>
                <tr><th className="px-3 py-3">70</th><td className="px-3 py-3">1.0</td><td className="px-3 py-3">0.1+0.2+0.4+0.3</td></tr>
              </tbody>
            </table>
          </div>
          <p>
            کوچک‌ترین مقدار تولیدی که <span dir="ltr" className="font-mono">F(Q)≥CR</span> را برقرار کند، <span dir="ltr" className="font-mono">60</span> است: تا ۵۰ فقط <span dir="ltr" className="font-mono">0.3</span> داریم، اما تا ۶۰ به <span dir="ltr" className="font-mono">0.7≥2/3</span> می‌رسیم.
          </p>
          <MathFormula math={String.raw`F(50)=0.3<\frac{2}{3},\qquad F(60)=0.7\ge\frac{2}{3}\quad\Longrightarrow\quad Q^*=60`} />
        </LessonStep>

        <LessonStep number="۶" title="کنترل نهایی، فرض‌ها و جمع‌بندی">
          <p>
            دو روش مستقل به یک تصمیم می‌رسند: بیشینه‌کردن سود موردانتظار از جدول، <span dir="ltr" className="font-mono">Q=60</span> را می‌دهد؛ و قاعدهٔ نسبت بحرانی نیز نخستین نقطهٔ CDF بالاتر از <span dir="ltr" className="font-mono">2/3</span> را <span dir="ltr" className="font-mono">60</span> می‌یابد.
          </p>
          <VerifiedResult>
            جواب نهایی آموزشی: نانوا باید <span dir="ltr" className="font-mono">Q^*=60</span> نان تولید کند و سود موردانتظار متناظر <span dir="ltr" className="font-mono">$162.00</span> است. این نتیجه فقط برای داده‌های فرضی همین سناریو معتبر است.
          </VerifiedResult>
          <LessonCallout title="فرض‌هایی که نباید پنهان بمانند" tone="emerald">
            تقاضا فقط چهار مقدار گسسته دارد؛ قیمت فروش، هزینهٔ تولید و ارزش نان اضافه ثابت‌اند؛ همهٔ نان اضافه ارزش <span dir="ltr" className="font-mono">$0.50</span> دارد؛ کمبودِ نان جریمهٔ دیگری جز فروش ازدست‌رفته ندارد؛ و تصمیم یک‌روزه است و موجودی به روز بعد منتقل نمی‌شود.
          </LessonCallout>
          <p>
            اشتباه رایج این است که نسبت بحرانی را با <span dir="ltr" className="font-mono">C_u/C_o</span> یا با بیشترین تقاضا اشتباه بگیریم. مخرج باید <span dir="ltr" className="font-mono">C_u+C_o</span> باشد و پس از محاسبه، باید CDF گسسته و همچنین جدول سود موردانتظار را کنترل کنیم.
          </p>
          <MathFormula math={String.raw`\boxed{Q^*=60\ \text{نان}},\qquad \boxed{E[\pi(Q^*,D)]=\$162.00}`} />
        </LessonStep>

        <LessonCallout title="جمع‌بندی یک‌خطی" tone="sky">
          در این سناریوی فرضی، هزینهٔ کمبود <span dir="ltr" className="font-mono">$3</span> و هزینهٔ مازاد <span dir="ltr" className="font-mono">$1.50</span> است؛ بنابراین نسبت بحرانی <span dir="ltr" className="font-mono">2/3</span> می‌شود و اولین نقطهٔ CDF که از آن عبور می‌کند، <span dir="ltr" className="font-mono">Q^*=60</span> با سود موردانتظار <span dir="ltr" className="font-mono">$162.00</span> است.
        </LessonCallout>
      </div>
    </MathLessonPage>
  );
}
