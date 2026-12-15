import type { Metadata } from 'next';
import {
  LessonCallout,
  LessonStep,
  MathFormula,
  MathLessonPage,
  VerifiedResult,
} from '@/components/MathLessonScaffold';

const canonicalUrl = 'https://danshyar.ir/lessons/battery-dynamic-programming';

export const metadata: Metadata = {
  title: 'زمان‌بندی شارژ باتری با برنامه‌ریزی پویا | دانشیار',
  description:
    'یک مثال کاملاً حل‌شده از برنامه‌ریزی پویا برای زمان‌بندی شارژ و تخلیهٔ باتری خانه با چهار قیمت برق و بازده ۹۰ درصد.',
  alternates: { canonical: canonicalUrl },
  openGraph: {
    type: 'article',
    siteName: 'دانشیار',
    locale: 'fa_IR',
    url: canonicalUrl,
    title: 'باتری خانه را چه زمانی شارژ و تخلیه کنیم؟',
    description:
      'حل گام‌به‌گام یک مدل آموزشیِ برنامه‌ریزی پویا برای باتری با ظرفیت ۲ kWh و بازده ۹۰ درصد.',
  },
};

export default function BatteryDynamicProgrammingLessonPage() {
  return (
    <MathLessonPage
      canonicalUrl={canonicalUrl}
      title="زمان‌بندی شارژ باتری با برنامه‌ریزی پویا"
      headline="باتری خانه را چه زمانی شارژ و تخلیه کنیم؟"
      description="با یک مثال کوچک و کاملاً عددی، حالت‌های ممکن باتری را مرحله‌به‌مرحله بررسی می‌کنیم و کم‌هزینه‌ترین مسیر را از حالت شارژ صفرِ آغاز روز تا حالت صفرِ پایان روز پیدا می‌کنیم."
      topic="برنامه‌ریزی پویا · ذخیره‌سازی انرژی"
      audience="مناسب دانشجویان مهندسی، علوم داده و تحقیق در عملیات"
      duration="حدود ۱۰ دقیقه"
      why="قیمت برق در طول روز ثابت نیست. اگر باتری را در بازهٔ ارزان شارژ و در بازهٔ گران تخلیه کنیم، می‌توانیم هزینهٔ افزودهٔ انرژی را کم کنیم؛ اما ظرفیت محدود و تلفات باعث می‌شود هر جابه‌جایی انرژی ارزش محاسبه داشته باشد."
      methods="حالت (SOC)، انتقال حالت، هزینهٔ افزوده، بازگشت کمینه و برنامه‌ریزی پویا (DP)."
      teaches={[
        'مدل‌سازی SOC و انتقال‌های مجاز باتری',
        'رابطهٔ بازگشتی برنامه‌ریزی پویا',
        'کمینه‌سازی هزینهٔ افزودهٔ شارژ و تخلیه',
        'بازسازی مسیر بهینه و کنترل مستقل جواب',
      ]}
      relatedLinks={[]}
    >
      <LessonStep number="۰" title="صورت مسئله و واحدها را دقیق بخوانیم">
        <p>
          روز را به چهار بازهٔ زمانی تقسیم می‌کنیم. قیمت برق در بازهٔ <span dir="ltr" className="font-mono">t</span>ام برابر
          <span dir="ltr" className="mx-1 font-mono">p=(0.10, 0.25, 0.60, 0.40)</span> دلار بر kWh است و مصرف پایهٔ خانه در هر بازه دقیقاً ۱ kWh است.
          بنابراین قیمت پایهٔ خانه به برنامهٔ باتری وابسته نیست.
        </p>
        <MathFormula
          math={String.raw`s\in\{0,1,2\}\ \text{kWh},\qquad C=2\ \text{kWh},\qquad s_0=s_4=0`}
        />
        <p>
          <strong>SOC</strong> انرژی ذخیره‌شدهٔ داخل باتری است و عددی صحیح است. در هر بازه فقط یکی از سه عمل مجاز است: بی‌عمل
          (<span dir="ltr" className="font-mono">Δs=0</span>)، شارژ یک واحد ذخیره (<span dir="ltr" className="font-mono">Δs=+1</span>) یا تخلیهٔ یک واحد ذخیره (<span dir="ltr" className="font-mono">Δs=−1</span>).
          خروج از بازهٔ ۰ تا ۲ ممنوع است و شارژ و تخلیهٔ هم‌زمان در یک بازه نداریم.
        </p>
        <LessonCallout title="مرزهای مدل آموزشی" tone="amber">
          قیمت‌ها و مصرف این سناریو کاملاً فرضی‌اند و دادهٔ واقعی تعرفهٔ برق نیستند. محدودیت توان، استهلاک، حداقل SOC، عدم‌قطعیت، مالیات و تعرفهٔ واقعی را کنار گذاشته‌ایم تا ایدهٔ DP روشن بماند.
        </LessonCallout>
      </LessonStep>

      <LessonStep number="۱" title="هزینهٔ هر عمل را به یک واحد مشترک تبدیل کنیم">
        <p>
          بازده شارژ و تخلیه هر دو ۹۰٪ است. پس برای افزودن ۱ kWh به SOC، شبکه باید <span dir="ltr" className="font-mono">1/0.9</span> kWh بدهد؛ و برای کم‌کردن ۱ kWh از SOC، فقط <span dir="ltr" className="font-mono">0.9</span> kWh به خانه می‌رسد.
          هزینهٔ افزوده را بر حسب دلار تعریف می‌کنیم: شارژ مثبت و تخلیه منفی است، چون تخلیه صرفه‌جویی ایجاد می‌کند.
        </p>
        <MathFormula
          math={String.raw`c_t(+1)=\frac{p_t}{0.9},\qquad c_t(0)=0,\qquad c_t(-1)=-0.9p_t\qquad [\text{دلار}]`}
        />
        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
          <table dir="ltr" className="w-full min-w-[620px] border-collapse text-center text-xs sm:text-sm">
            <caption className="caption-top p-3 text-right text-sm font-bold text-slate-700 dark:text-slate-200">هزینهٔ افزودهٔ هر عمل در هر بازه (دلار)</caption>
            <thead className="bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
              <tr><th className="px-3 py-3">بازه</th><th className="px-3 py-3">p ($/kWh)</th><th className="px-3 py-3">شارژ +۱</th><th className="px-3 py-3">بی‌عمل</th><th className="px-3 py-3">تخلیه −۱</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-900">
              <tr><th className="px-3 py-3">۱</th><td className="px-3 py-3">0.10</td><td className="px-3 py-3">0.111111</td><td className="px-3 py-3">0</td><td className="px-3 py-3">−0.090000</td></tr>
              <tr><th className="px-3 py-3">۲</th><td className="px-3 py-3">0.25</td><td className="px-3 py-3">0.277778</td><td className="px-3 py-3">0</td><td className="px-3 py-3">−0.225000</td></tr>
              <tr><th className="px-3 py-3">۳</th><td className="px-3 py-3">0.60</td><td className="px-3 py-3">0.666667</td><td className="px-3 py-3">0</td><td className="px-3 py-3">−0.540000</td></tr>
              <tr><th className="px-3 py-3">۴</th><td className="px-3 py-3">0.40</td><td className="px-3 py-3">0.444444</td><td className="px-3 py-3">0</td><td className="px-3 py-3">−0.360000</td></tr>
            </tbody>
          </table>
        </div>
      </LessonStep>

      <LessonStep number="۲" title="حالت و رابطهٔ DP را تعریف کنیم">
        <p>
          <span dir="ltr" className="font-mono">F_t(s)</span> کمترین هزینهٔ افزودهٔ رسیدن به SOC برابر <span dir="ltr" className="font-mono">s</span> پس از پایان بازهٔ <span dir="ltr" className="font-mono">t</span> است. مقدار آغازین فقط یک حالت ممکن دارد:
        </p>
        <MathFormula math={String.raw`F_0(0)=0,\qquad F_0(1)=F_0(2)=+\infty`} />
        <p>
          اگر در بازهٔ <span dir="ltr" className="font-mono">t</span> از حالت قبلی <span dir="ltr" className="font-mono">s\prime</span> به حالت <span dir="ltr" className="font-mono">s</span> برویم، عمل برابر <span dir="ltr" className="font-mono">a=s−s\prime</span> است. فقط وقتی این عمل در مجموعهٔ <span dir="ltr" className="font-mono">{`{-1,0,+1}`}</span> باشد و هر دو SOC در ۰..۲ قرار گیرند، انتقال مجاز است.
        </p>
        <MathFormula math={String.raw`F_t(s)=\min_{\substack{s\prime\in\{0,1,2\}\\a=s-s\prime\in\{-1,0,+1\}}}\left[F_{t-1}(s\prime)+c_t(a)\right]`} />
        <p>این کمینه‌سازی جلوبرنده همهٔ مسیرهای جزئی را نگه می‌دارد، اما برای هر حالت فقط ارزان‌ترین مسیر را حفظ می‌کند؛ این همان زیرساختار بهینهٔ DP است.</p>
      </LessonStep>

      <LessonStep number="۳" title="جدول DP را بازه‌به‌بازه پر کنیم">
        <p>مقادیر زیر بر حسب دلارند و تا شش رقم اعشار نمایش داده شده‌اند. مقدار <span dir="ltr" className="font-mono">∞</span> یعنی هنوز مسیر مجازی به آن SOC وجود ندارد.</p>
        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
          <table dir="ltr" className="w-full min-w-[640px] border-collapse text-center text-xs sm:text-sm">
            <caption className="caption-top p-3 text-right text-sm font-bold text-slate-700 dark:text-slate-200">کمترین هزینهٔ افزودهٔ تجمعی F_t(s)</caption>
            <thead className="bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200"><tr><th className="px-3 py-3">پایان بازه</th><th className="px-3 py-3">SOC=0</th><th className="px-3 py-3">SOC=1</th><th className="px-3 py-3">SOC=2</th></tr></thead>
            <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-900">
              <tr><th className="px-3 py-3">t=0</th><td className="px-3 py-3">0.000000</td><td className="px-3 py-3">∞</td><td className="px-3 py-3">∞</td></tr>
              <tr><th className="px-3 py-3">t=1، p=0.10</th><td className="px-3 py-3">0.000000</td><td className="px-3 py-3">0.111111</td><td className="px-3 py-3">∞</td></tr>
              <tr><th className="px-3 py-3">t=2، p=0.25</th><td className="px-3 py-3">−0.113889</td><td className="px-3 py-3">0.111111</td><td className="px-3 py-3">0.388889</td></tr>
              <tr><th className="px-3 py-3">t=3، p=0.60</th><td className="px-3 py-3">−0.428889</td><td className="px-3 py-3">−0.151111</td><td className="px-3 py-3">0.388889</td></tr>
              <tr className="bg-emerald-50/80 font-extrabold text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200"><th className="px-3 py-3">t=4، p=0.40</th><td className="px-3 py-3">−0.511111</td><td className="px-3 py-3">−0.151111</td><td className="px-3 py-3">0.293333</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          چند نمونهٔ کنترل: در انتهای بازهٔ دوم، رسیدن به SOC صفر از مسیر شارژ در بازهٔ اول و تخلیه در بازهٔ دوم هزینهٔ
          <span dir="ltr" className="mx-1 font-mono">0.111111−0.225=−0.113889</span> دارد. در پایان بازهٔ چهارم، کمترین ستون SOC صفر برابر <span dir="ltr" className="font-mono">−0.511111</span> است؛ بنابراین شرط پایان روز نیز رعایت شده است.
        </p>
      </LessonStep>

      <LessonStep number="۴" title="مسیر بهینه را با عقب‌گرد بازسازی کنیم">
        <p>از خانهٔ نهایی <span dir="ltr" className="font-mono">F_4(0)</span> به عقب می‌رویم. کمینهٔ این خانه از <span dir="ltr" className="font-mono">F_3(1)−0.36</span> آمده، پس در بازهٔ چهارم تخلیه کرده‌ایم. ادامهٔ همین انتخاب‌ها مسیر یکتا و آموزشی زیر را می‌دهد:</p>
        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
          <table dir="ltr" className="w-full min-w-[720px] border-collapse text-center text-xs sm:text-sm">
            <thead className="bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200"><tr><th className="px-3 py-3">بازه</th><th className="px-3 py-3">قیمت</th><th className="px-3 py-3">SOC قبل</th><th className="px-3 py-3">عمل</th><th className="px-3 py-3">SOC بعد</th><th className="px-3 py-3">هزینهٔ افزوده</th></tr></thead>
            <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-900 dark:bg-slate-900">
              <tr><th className="px-3 py-3">۱</th><td className="px-3 py-3">$0.10/kWh</td><td className="px-3 py-3">0</td><td className="px-3 py-3">شارژ +۱</td><td className="px-3 py-3">1</td><td className="px-3 py-3">+0.111111</td></tr>
              <tr><th className="px-3 py-3">۲</th><td className="px-3 py-3">$0.25/kWh</td><td className="px-3 py-3">1</td><td className="px-3 py-3">شارژ +۱</td><td className="px-3 py-3">2</td><td className="px-3 py-3">+0.277778</td></tr>
              <tr><th className="px-3 py-3">۳</th><td className="px-3 py-3">$0.60/kWh</td><td className="px-3 py-3">2</td><td className="px-3 py-3">تخلیه −۱</td><td className="px-3 py-3">1</td><td className="px-3 py-3">−0.540000</td></tr>
              <tr className="bg-emerald-50/80 font-extrabold text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200"><th className="px-3 py-3">۴</th><td className="px-3 py-3">$0.40/kWh</td><td className="px-3 py-3">1</td><td className="px-3 py-3">تخلیه −۱</td><td className="px-3 py-3">0</td><td className="px-3 py-3">−0.360000</td></tr>
            </tbody>
          </table>
        </div>
        <MathFormula math={String.raw`0\xrightarrow[\$0.10]{\text{شارژ}}1\xrightarrow[\$0.25]{\text{شارژ}}2\xrightarrow[\$0.60]{\text{تخلیه}}1\xrightarrow[\$0.40]{\text{تخلیه}}0`} />
        <VerifiedResult>
          عملیات با قیود سازگار است: SOC همیشه در مجموعهٔ ۰، ۱، ۲ می‌ماند، در هر بازه فقط یک عمل داریم و SOC آغاز و پایان هر دو صفر است.
        </VerifiedResult>
      </LessonStep>

      <LessonStep number="۵" title="هزینهٔ نهایی را جدا از هزینهٔ پایه حساب کنیم">
        <p>جمع هزینه‌های شارژ و صرفه‌جویی تخلیه را جداگانه می‌نویسیم تا اثر بازده اشتباه نشود:</p>
        <MathFormula math={String.raw`\text{هزینهٔ شارژ}=\frac{0.10}{0.9}+\frac{0.25}{0.9}=0.3888889\,\mathrm{USD}`} />
        <MathFormula math={String.raw`\text{صرفه‌جویی تخلیه}=0.9(0.60+0.40)=0.9000000\,\mathrm{USD}`} />
        <MathFormula math={String.raw`\text{صرفه‌جویی خالص}=0.9000000-0.3888889=0.5111111\,\mathrm{USD}`} />
        <p>
          بدون باتری، هزینهٔ پایهٔ مصرف یک kWh در هر بازه است؛ پس برابر مجموع قیمت‌هاست:
        </p>
        <MathFormula math={String.raw`\text{هزینهٔ پایه}=1\times(0.10+0.25+0.60+0.40)=1.350000\,\mathrm{USD}`} />
        <p>در نتیجه هزینهٔ واقعی خرید برق از شبکه برای این برنامه:</p>
        <MathFormula math={String.raw`\text{هزینهٔ نهایی}=1.350000-0.5111111=0.8388889\,\mathrm{USD}\approx0.838889\,\mathrm{USD}`} />
        <VerifiedResult>
          کنترل مستقل با DP نیز همین عدد را می‌دهد: <span dir="ltr" className="font-mono">F_4(0)=−0.5111111</span> هزینهٔ افزوده نسبت به پایه است؛ بنابراین <span dir="ltr" className="font-mono">1.35+F_4(0)=0.8388889</span> دلار.
        </VerifiedResult>
      </LessonStep>

      <LessonStep number="۶" title="چرا این مسیر واقعاً بهتر است و همیشه باتری‌گردانی نداریم؟">
        <p>
          جدول DP همهٔ برنامه‌های مجاز را از راه کمینه‌های حالت‌ها مقایسه می‌کند: در پایان روز، سه هزینهٔ ممکن برای SOCهای ۰، ۱ و ۲ به‌ترتیب
          <span dir="ltr" className="mx-1 font-mono">−0.511111، −0.151111، 0.293333</span> دلارند. چون باید به SOC صفر برگردیم، ستون اول انتخاب می‌شود و از دو ستون دیگر ارزان‌تر است.
        </p>
        <p>
          منطق اقتصادی آن هم روشن است: برای جابه‌جایی یک واحد ذخیره از قیمت کم <span dir="ltr" className="font-mono">p_low</span> به قیمت زیاد <span dir="ltr" className="font-mono">p_high</span>، صرفه‌جویی خالص برابر است با
          <span dir="ltr" className="mx-1 font-mono">0.9p_high−p_low/0.9</span>. در این مثال برای جفت‌های انتخاب‌شده مثبت است و جمع آن <span dir="ltr" className="font-mono">0.511111</span> دلار می‌شود.
        </p>
        <MathFormula math={String.raw`0.9p_{high}>\frac{p_{low}}{0.9}\quad\Longleftrightarrow\quad p_{high}>\frac{p_{low}}{0.81}`} />
        <LessonCallout title="چه وقت باتری را نچرخانیم؟" tone="emerald">
          اگر شکاف قیمت به‌اندازه‌ای نباشد که تلفات دو مرحله را جبران کند، یعنی <span dir="ltr" className="font-mono">p_high≤p_low/0.81</span>، آن جابه‌جایی سود خالص ندارد و عمل بی‌عمل بهتر است. DP این نتیجه را بدون حدس‌زدن، با مقایسهٔ همهٔ انتقال‌های مجاز نشان می‌دهد. در مدل واقعی ممکن است استهلاک و محدودیت‌های دیگری هم آستانه را تغییر دهند.
        </LessonCallout>
      </LessonStep>

      <section className="rounded-3xl border border-rose-200 bg-rose-50/80 p-5 dark:border-rose-900/70 dark:bg-rose-950/25 sm:p-7">
        <h2 className="text-lg font-extrabold text-rose-950 dark:text-rose-200">سه اشتباه رایج</h2>
        <ul className="mt-3 list-inside list-disc space-y-2 text-sm leading-7 text-slate-700 dark:text-slate-200">
          <li>هزینهٔ شارژ را <span dir="ltr" className="font-mono">p</span> گرفتن؛ برای ۱ kWh افزایش SOC باید <span dir="ltr" className="font-mono">p/0.9</span> پرداخت شود.</li>
          <li>صرفه‌جویی تخلیه را <span dir="ltr" className="font-mono">p</span> نوشتن؛ فقط <span dir="ltr" className="font-mono">0.9</span> kWh به خانه می‌رسد، پس صرفه‌جویی <span dir="ltr" className="font-mono">0.9p</span> است.</li>
          <li>اجازه‌دادن به SOCهای منفی، بالاتر از ظرفیت ۲، یا شارژ و تخلیهٔ هم‌زمان؛ این انتقال‌ها در مدل مسئله مجاز نیستند.</li>
        </ul>
      </section>

      <LessonCallout title="جمع‌بندی یک‌خطی" tone="sky">
        برنامه‌ریزی پویا با نگه‌داشتن بهترین هزینه برای هر SOC، مسیر <span dir="ltr" className="font-mono">0→1→2→1→0</span> را انتخاب می‌کند: دو شارژ ارزان، دو تخلیهٔ گران، صرفه‌جویی خالص <span dir="ltr" className="font-mono">$0.511111</span> و هزینهٔ نهایی <span dir="ltr" className="font-mono">$0.838889</span> در این سناریوی فرضی.
      </LessonCallout>
    </MathLessonPage>
  );
}
