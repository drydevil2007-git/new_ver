import type { Metadata } from 'next';
import {
  LessonCallout,
  LessonStep,
  MathFormula,
  MathLessonPage,
  VerifiedResult,
} from '@/components/MathLessonScaffold';

const canonicalUrl = 'https://danshyar.ir/lessons/staff-scheduling-integer-program';

export const metadata: Metadata = {
  title: 'پوشش شیفت‌های پیشخوان با برنامه‌ریزی خطی عددصحیح | دانشیار',
  description:
    'حل گام‌به‌گام یک سناریوی آموزشی برای کمینه‌کردن هزینهٔ پوشش شیفت‌های پیشخوان با برنامه‌ریزی خطی عددصحیح.',
  alternates: { canonical: canonicalUrl },
  openGraph: {
    type: 'article',
    siteName: 'دانشیار',
    locale: 'fa_IR',
    url: canonicalUrl,
    title: 'چند کارمند برای پوشش پیشخوان لازم است؟',
    description:
      'مدل‌سازی و حل دقیق یک مسئلهٔ آموزشی پوشش شیفت با سه شیفت دو‌بازه‌ای، قیود پوشش و هزینهٔ ثابت هر شیفت.',
  },
};

export default function StaffSchedulingIntegerProgramLessonPage() {
  return (
    <div dir="rtl">
      <MathLessonPage
        canonicalUrl={canonicalUrl}
        title="پوشش شیفت‌های پیشخوان با برنامه‌ریزی خطی عددصحیح"
        headline="چطور با کمترین هزینه، همهٔ بازه‌های پیشخوان را پوشش دهیم؟"
        description="در یک مثال کاملاً فرضی و آموزشی، تعداد کارکنان سه شیفت دو‌بازه‌ای را طوری تعیین می‌کنیم که نیاز چهار بازهٔ روز پوشش داده شود و هزینهٔ کل کمینه بماند."
        topic="برنامه‌ریزی خطی عددصحیح · زمان‌بندی کارکنان"
        audience="مناسب دانشجویان مهندسی صنایع، علوم داده و تحقیق در عملیات"
        duration="حدود ۸ دقیقه"
        why="در زمان‌بندی نیروی انسانی، هر شیفت چند بازه را پوشش می‌دهد و تصمیم‌ها باید عددصحیح باشند؛ نمی‌توان بخشی از یک کارمند را استخدام کرد. مدل عددصحیح این محدودیت واقعی را مستقیماً وارد کمینه‌سازی هزینه می‌کند."
        methods="متغیر عددصحیح، قیود پوشش، تابع هدف خطی، کران پایین، جواب شدنی و کنترل مستقل جواب."
        teaches={[
          'تبدیل نیاز ساعتی به متغیرهای شیفت و قیود پوشش',
          'ساخت مدل کمینه‌سازی خطی عددصحیح',
          'اثبات نیاز به حداقل چهار کارمند',
          'کنترل شدنی‌بودن و هزینهٔ جواب بهینه',
        ]}
        relatedLinks={[]}
      >
        <LessonStep number="۰" title="سناریو، ورودی‌ها و واحدها را مشخص کنیم">
          <p>
            این مثال کاملاً فرضی و آموزشی است. روز را به چهار بازهٔ پیوستهٔ دو ساعته تقسیم می‌کنیم؛ بنابراین طول هر بازه <span dir="ltr" className="font-mono">2 h</span> است. نیاز پیشخوان در بازه‌های ۱ تا ۴ به‌ترتیب برابر با <span dir="ltr" className="mx-1 font-mono">[2, 3, 2, 1]</span> نفر است.
          </p>
          <p>
            هر کارمند دقیقاً یک شیفت دو‌بازه‌ای پیوسته می‌گیرد و سه نوع شیفت ممکن داریم: شیفت ۱ برای بازه‌های ۱–۲، شیفت ۲ برای بازه‌های ۲–۳، و شیفت ۳ برای بازه‌های ۳–۴. هزینهٔ هر شیفتِ تعریف‌شده در این سناریوی آموزشی <span dir="ltr" className="font-mono">$48</span> فرض شده است.
          </p>
          <LessonCallout title="مرزهای مثال آموزشی" tone="amber">
            اعداد نیاز، طول بازه و هزینهٔ <span dir="ltr" className="font-mono">$48</span> ساختگی و فقط برای آموزش مدل‌سازی‌اند؛ این درس دربارهٔ برنامهٔ واقعی یک کسب‌وکار یا نرخ واقعی دستمزد نیست.
          </LessonCallout>
        </LessonStep>

        <LessonStep number="۱" title="متغیرهای تصمیم را تعریف کنیم">
          <p>
            بگذارید <span dir="ltr" className="font-mono">x₁</span> تعداد کارکنان شیفت ۱، <span dir="ltr" className="font-mono">x₂</span> تعداد کارکنان شیفت ۲ و <span dir="ltr" className="font-mono">x₃</span> تعداد کارکنان شیفت ۳ باشد. چون هر کارمند کامل است، این متغیرها باید صحیح و نامنفی باشند.
          </p>
          <MathFormula math={String.raw`x_1,x_2,x_3\text{ = تعداد کارکنان شیفت‌های ۱، ۲ و ۳},\\
x_1,x_2,x_3\in\mathbb{Z}_{\ge 0}`} />
          <p>
            برای دیدن اثر هر متغیر، ماتریس پوشش را می‌خوانیم: شیفت ۱ بازه‌های ۱ و ۲ را، شیفت ۲ بازه‌های ۲ و ۳ را، و شیفت ۳ بازه‌های ۳ و ۴ را پوشش می‌دهد.
          </p>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
            <table dir="ltr" className="w-full min-w-[560px] border-collapse text-center text-xs sm:text-sm">
              <caption className="caption-top p-3 text-right text-sm font-bold text-slate-700 dark:text-slate-200">ماتریس پوشش شیفت‌ها (۱ یعنی پوشش می‌دهد)</caption>
              <thead className="bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200"><tr><th className="px-3 py-3">بازه</th><th className="px-3 py-3">نیاز</th><th className="px-3 py-3">شیفت ۱</th><th className="px-3 py-3">شیفت ۲</th><th className="px-3 py-3">شیفت ۳</th></tr></thead>
              <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-900">
                <tr><th className="px-3 py-3">۱</th><td className="px-3 py-3">۲</td><td className="px-3 py-3">۱</td><td className="px-3 py-3">۰</td><td className="px-3 py-3">۰</td></tr>
                <tr><th className="px-3 py-3">۲</th><td className="px-3 py-3">۳</td><td className="px-3 py-3">۱</td><td className="px-3 py-3">۱</td><td className="px-3 py-3">۰</td></tr>
                <tr><th className="px-3 py-3">۳</th><td className="px-3 py-3">۲</td><td className="px-3 py-3">۰</td><td className="px-3 py-3">۱</td><td className="px-3 py-3">۱</td></tr>
                <tr><th className="px-3 py-3">۴</th><td className="px-3 py-3">۱</td><td className="px-3 py-3">۰</td><td className="px-3 py-3">۰</td><td className="px-3 py-3">۱</td></tr>
              </tbody>
            </table>
          </div>
        </LessonStep>

        <LessonStep number="۲" title="تابع هدف و قیود پوشش را بنویسیم">
          <p>
            هر کارمند دقیقاً یک شیفت با هزینهٔ <span dir="ltr" className="font-mono">$48</span> دارد؛ بنابراین هزینهٔ کل برابر ۴۸ برابر مجموع کارکنان سه شیفت است. چون کمبود پوشش مجاز نیست، پوشش هر بازه باید حداقل نیاز همان بازه باشد.
          </p>
          <MathFormula math={String.raw`\min
a=48(x_1+x_2+x_3)\qquad [\text{دلار}]`} />
          <MathFormula math={String.raw`x_1\ge 2\\
x_1+x_2\ge 3\\
x_2+x_3\ge 2\\
x_3\ge 1\\
x_1,x_2,x_3\in\mathbb{Z}_{\ge 0}`} />
          <p>
            قید اول از نیاز بازهٔ ۱ می‌آید، قید دوم از بازهٔ ۲، قید سوم از بازهٔ ۳ و قید چهارم از بازهٔ ۴. علامت <span dir="ltr" className="font-mono">≥</span> اجازهٔ اضافه‌پوشش می‌دهد، اما تابع هدف آن را فقط وقتی می‌پذیرد که برای رعایت قید دیگری لازم باشد.
          </p>
        </LessonStep>

        <LessonStep number="۳" title="کران پایین را پیدا کنیم و حداقل چهار کارمند را ثابت کنیم">
          <p>
            از قید بازهٔ اول، دست‌کم دو نفر در شیفت ۱ لازم‌اند؛ پس <span dir="ltr" className="font-mono">x₁≥2</span>. از قید بازهٔ چهارم نیز دست‌کم یک نفر در شیفت ۳ لازم است؛ پس <span dir="ltr" className="font-mono">x₃≥1</span>. اگر فقط سه کارمند داشته باشیم، همین دو نیاز به‌ترتیب مجبور می‌کنند <span dir="ltr" className="font-mono">x₁=2</span> و <span dir="ltr" className="font-mono">x₃=1</span> و در نتیجه <span dir="ltr" className="font-mono">x₂=0</span> باشد.
          </p>
          <p>
            اما آن‌گاه پوشش بازهٔ دوم فقط <span dir="ltr" className="font-mono">x₁+x₂=2+0=2</span> است، درحالی‌که نیاز این بازه ۳ نفر است. پس سه نفر شدنی نیستند؛ باید حداقل یک نفر دیگر به شیفت ۲ اضافه شود.
          </p>
          <MathFormula math={String.raw`x_1+x_2+x_3\ge 2+1+1=4`} />
          <VerifiedResult>
            هر جواب شدنی حداقل چهار کارمند دارد. این یک کران پایین مستقل از حدس‌زدن جواب است و بنابراین هزینهٔ هر جواب شدنی دست‌کم <span dir="ltr" className="font-mono">4×$48=$192</span> خواهد بود.
          </VerifiedResult>
        </LessonStep>

        <LessonStep number="۴" title="یک جواب چهارکارمندی بسازیم">
          <p>
            حالا جواب پیشنهادی <span dir="ltr" className="font-mono">(x₁,x₂,x₃)=(2,1,1)</span> را امتحان می‌کنیم. این انتخاب دقیقاً دو نفر برای شیفت ۱، یک نفر برای شیفت ۲ و یک نفر برای شیفت ۳ می‌گذارد.
          </p>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
            <table dir="ltr" className="w-full min-w-[620px] border-collapse text-center text-xs sm:text-sm">
              <caption className="caption-top p-3 text-right text-sm font-bold text-slate-700 dark:text-slate-200">کنترل پوشش جواب پیشنهادی</caption>
              <thead className="bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200"><tr><th className="px-3 py-3">بازه</th><th className="px-3 py-3">پوشش محاسبه‌شده</th><th className="px-3 py-3">نیاز</th><th className="px-3 py-3">وضعیت</th></tr></thead>
              <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-900">
                <tr><th className="px-3 py-3">۱</th><td className="px-3 py-3">x₁=2</td><td className="px-3 py-3">۲</td><td className="px-3 py-3">برابر</td></tr>
                <tr><th className="px-3 py-3">۲</th><td className="px-3 py-3">x₁+x₂=2+1=3</td><td className="px-3 py-3">۳</td><td className="px-3 py-3">برابر</td></tr>
                <tr><th className="px-3 py-3">۳</th><td className="px-3 py-3">x₂+x₃=1+1=2</td><td className="px-3 py-3">۲</td><td className="px-3 py-3">برابر</td></tr>
                <tr><th className="px-3 py-3">۴</th><td className="px-3 py-3">x₃=1</td><td className="px-3 py-3">۱</td><td className="px-3 py-3">برابر</td></tr>
              </tbody>
            </table>
          </div>
          <p>همهٔ متغیرها صحیح و نامنفی‌اند و هر چهار قید پوشش برقرار است؛ بنابراین این انتخاب یک جواب شدنی است.</p>
          <MathFormula math={String.raw`(x_1,x_2,x_3)=(2,1,1)\quad\Longrightarrow\quad x_1+x_2+x_3=4`} />
        </LessonStep>

        <LessonStep number="۵" title="هزینه را مرحله‌به‌مرحله حساب کنیم">
          <p>
            در جواب پیشنهادی چهار شیفت فعال داریم. از آنجا که هزینهٔ هر شیفت <span dir="ltr" className="font-mono">$48</span> است، هزینهٔ هر نوع شیفت و جمع کل چنین می‌شود:
          </p>
          <MathFormula math={String.raw`\text{هزینهٔ شیفت ۱}=48x_1=48(2)=\$96\\
\text{هزینهٔ شیفت ۲}=48x_2=48(1)=\$48\\
\text{هزینهٔ شیفت ۳}=48x_3=48(1)=\$48`} />
          <MathFormula math={String.raw`\text{هزینهٔ کل}=\$96+\$48+\$48=\$192`} />
          <VerifiedResult>
            جواب <span dir="ltr" className="font-mono">(2,1,1)</span> هم شدنی است و هم هزینهٔ <span dir="ltr" className="font-mono">$192</span> دارد؛ این هزینه برابر کران پایین مرحلهٔ قبل است، پس جواب بهینه است.
          </VerifiedResult>
        </LessonStep>

        <LessonStep number="۶" title="بهینگی و یک اشتباه رایج را دوباره کنترل کنیم">
          <p>
            برای اثبات بهینگی، دو واقعیت را کنار هم می‌گذاریم: (۱) هیچ جواب شدنی با کمتر از چهار کارمند وجود ندارد؛ (۲) جواب <span dir="ltr" className="font-mono">(2,1,1)</span> دقیقاً چهار کارمند و پوشش کامل دارد. بنابراین نمی‌توان جواب ارزان‌تری پیدا کرد، چون هر جواب سه‌کارمندی یا کم‌تر رد شده و هر جواب چهارکارمندی هزینهٔ ثابتی برابر ۴۸ ضربدر ۴ دارد.
          </p>
          <MathFormula math={String.raw`\min 48(x_1+x_2+x_3)=48\times4=\$192\\
\boxed{x_1^*=2,\quad x_2^*=1,\quad x_3^*=1}`} />
          <LessonCallout title="اشتباه رایج" tone="rose">
            نباید نیازها را با هم جمع کرد و نتیجه گرفت که <span dir="ltr" className="font-mono">2+3+2+1=8</span> کارمند لازم است؛ یک کارمند در هر شیفت دو بازه را پوشش می‌دهد و در نیازهای دو بازهٔ مجاور دوباره شمرده می‌شود. همچنین نباید متغیرها را اعشاری گرفت؛ مثلاً <span dir="ltr" className="font-mono">x₂=0.5</span> در این مدل معنای یک کارمند واقعی ندارد.
          </LessonCallout>
          <LessonCallout title="جمع‌بندی" tone="sky">
            در این سناریوی فرضی، مدل برنامه‌ریزی خطی عددصحیح با سه نوع شیفت، نیازهای <span dir="ltr" className="font-mono">[2,3,2,1]</span> را با <span dir="ltr" className="font-mono">(x₁,x₂,x₃)=(2,1,1)</span> پوشش می‌دهد: چهار شیفت و هزینهٔ بهینهٔ <span dir="ltr" className="font-mono">$192</span>.
          </LessonCallout>
        </LessonStep>
      </MathLessonPage>
    </div>
  );
}
