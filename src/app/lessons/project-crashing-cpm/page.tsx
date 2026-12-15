import type { Metadata } from 'next';
import { LessonCallout, LessonStep, MathFormula, MathLessonPage, VerifiedResult } from '@/components/MathLessonScaffold';

const canonicalUrl = 'https://danshyar.ir/lessons/project-crashing-cpm';
export const metadata: Metadata = {
  title: 'کوتاه‌کردن زمان پروژه با کمترین هزینه | CPM Crashing | دانشیار',
  description: 'مثال حل‌شدهٔ CPM crashing برای کوتاه‌کردن پروژه تا ۹ روز با کمترین هزینهٔ افزودهٔ ۱۲۰۰ دلار.',
  alternates: { canonical: canonicalUrl },
  openGraph: { type: 'article', siteName: 'دانشیار', locale: 'fa_IR', url: canonicalUrl, title: 'چطور پروژه را تا ۹ روز کوتاه کنیم؟', description: 'حل گام‌به‌گام CPM crashing با دو مسیر مستقل و اثبات بهینگی هزینهٔ ۱۲۰۰ دلار.' },
};

export default function ProjectCrashingCpmLessonPage() {
  return (
    <MathLessonPage canonicalUrl={canonicalUrl} title="کوتاه‌کردن زمان پروژه با کمترین هزینه" headline="پروژه را تا ۹ روز کوتاه کنیم؛ اما با کمترین هزینه" description="در این مثال آموزشیِ کاملاً عددی، فعالیت‌های پروژه را با روش CPM crashing کوتاه می‌کنیم تا زمان اتمام حداکثر ۹ روز شود؛ سپس با مدل‌سازی و اثبات کوتاه نشان می‌دهیم چرا هزینهٔ افزودهٔ ۱۲۰۰ دلار کمینه است." topic="CPM · کوتاه‌کردن پروژه · بهینه‌سازی هزینه" audience="مناسب دانشجویان مهندسی صنایع، مدیریت پروژه و تحقیق در عملیات" duration="حدود ۱۲ دقیقه" why="وقتی موعد تحویل جلو می‌افتد، هر روز کاهش زمان پروژه هزینه دارد. باید طولانی‌ترین مسیرهای شبکه را کوتاه کنیم؛ کوتاه‌کردن فعالیت غیرحساس ممکن است اثری بر زمان کل نداشته باشد." methods="روش مسیر بحرانی (CPM)، crashing خطی، مدل‌سازی عدد صحیح، کران‌گذاری هزینه و کنترل مستقل جواب." teaches={['تشخیص مسیرهای بحرانی و محاسبهٔ طول پروژه','تبدیل کاهش زمان فعالیت به متغیر و هزینهٔ افزوده','صورت‌بندی کمینه‌سازی با قید مسیرها و کران‌های صحیح','بررسی مرحله‌ای جواب و اثبات کوتاه بهینگی']} relatedLinks={[]}>
      <LessonStep number="۰" title="سناریو، واحدها و مسیرهای پروژه را بخوانیم">
        <p>داده‌های زیر کاملاً فرضی و آموزشی‌اند و همهٔ زمان‌ها بر حسب <strong>روز</strong> و هزینه‌ها بر حسب <strong>دلار</strong> هستند. پروژه با فعالیت مشترک <span dir="ltr" className="font-mono">A</span> شروع می‌شود، به دو شاخهٔ مستقل می‌رود و در پایان به <span dir="ltr" className="font-mono">F</span> می‌رسد.</p>
        <MathFormula math={String.raw`A\to\{B\to D,\ C\to E\}\to F`} />
        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700"><table dir="ltr" className="w-full min-w-[760px] border-collapse text-center text-xs sm:text-sm"><caption className="caption-top p-3 text-right text-sm font-bold">زمان پایه و امکان کاهش</caption><thead className="bg-slate-100 dark:bg-slate-800"><tr><th>فعالیت</th><th>زمان پایه</th><th>حداکثر کاهش</th><th>هزینهٔ هر روز کاهش</th></tr></thead><tbody><tr><th>A</th><td>2</td><td>1</td><td>$900</td></tr><tr><th>B</th><td>4</td><td>2</td><td>$200/روز</td></tr><tr><th>D</th><td>5</td><td>2</td><td>$500/روز</td></tr><tr><th>C</th><td>5</td><td>2</td><td>$150/روز</td></tr><tr><th>E</th><td>3</td><td>1</td><td>$300/روز</td></tr><tr><th>F</th><td>1</td><td>0</td><td>قابل کاهش نیست</td></tr></tbody></table></div>
        <MathFormula math={String.raw`L_1=2+4+5+1=12\text{ روز},\qquad L_2=2+5+3+1=11\text{ روز}`} />
        <LessonCallout title="مرزهای مثال" tone="amber">این زمان‌ها و هزینه‌ها دادهٔ واقعی یک پروژه نیستند؛ فقط برای آموزش CPM crashing انتخاب شده‌اند. هزینهٔ هر روز کاهش ثابت است، فعالیت‌ها به روزهای صحیح کاهش می‌یابند و روابط پیش‌نیازی همان دو مسیرند.</LessonCallout>
      </LessonStep>

      <LessonStep number="۱" title="متغیرهای کاهش زمان و هزینه را تعریف کنیم">
        <p>متغیرهای <span dir="ltr" className="font-mono">x_A,x_B,x_C,x_D,x_E</span> تعداد روزهای کاهش‌اند. چون <span dir="ltr" className="font-mono">F</span> قابل کاهش نیست، <span dir="ltr" className="font-mono">x_F=0</span> است.</p>
        <MathFormula math={String.raw`0\le x_A\le1,\quad 0\le x_B,x_D,x_C\le2,\quad 0\le x_E\le1,\quad x_A,x_B,x_C,x_D,x_E\in\mathbb Z`} />
        <MathFormula math={String.raw`K=900x_A+200x_B+500x_D+150x_C+300x_E\quad[\text{دلار}]`} />
        <p>مثلاً <span dir="ltr" className="font-mono">x_B=2</span> یعنی <span dir="ltr" className="font-mono">B</span> از ۴ روز به ۲ روز برسد و ۴۰۰ دلار هزینهٔ افزوده داشته باشد.</p>
      </LessonStep>

      <LessonStep number="۲" title="صورت‌بندی مدل و قیود مسیرها">
        <p>طول مسیرهای <span dir="ltr" className="font-mono">A–B–D–F</span> و <span dir="ltr" className="font-mono">A–C–E–F</span> به‌ترتیب <span dir="ltr" className="font-mono">12-x_A-x_B-x_D</span> و <span dir="ltr" className="font-mono">11-x_A-x_C-x_E</span> است. پس مدل دقیق چنین است:</p>
        <MathFormula math={String.raw`\min K=900x_A+200x_B+500x_D+150x_C+300x_E`} />
        <MathFormula math={String.raw`\max(12-x_A-x_B-x_D,\ 11-x_A-x_C-x_E)\le9`} />
        <MathFormula math={String.raw`0\le x_A\le1,\quad 0\le x_B,x_D,x_C\le2,\quad 0\le x_E\le1,\quad x_A,x_B,x_C,x_D,x_E\in\mathbb Z`} />
        <p>قید بیشینه معادل دو قید خطی است:</p><MathFormula math={String.raw`x_A+x_B+x_D\ge3,\qquad x_A+x_C+x_E\ge2`} />
        <VerifiedResult>کاهش <span dir="ltr" className="font-mono">A</span> هر دو مسیر را کوتاه می‌کند؛ کاهش <span dir="ltr" className="font-mono">B,D</span> فقط روی مسیر اول و کاهش <span dir="ltr" className="font-mono">C,E</span> فقط روی مسیر دوم اثر دارد.</VerifiedResult>
      </LessonStep>

      <LessonStep number="۳" title="محاسبهٔ ارزان‌ترین کاهش برای هر مسیر">
        <p>اگر <span dir="ltr" className="font-mono">x_A=0</span> باشد، مسیر اول به سه روز کاهش نیاز دارد. دو روز از <span dir="ltr" className="font-mono">B</span> و یک روز از <span dir="ltr" className="font-mono">D</span> ارزان‌ترین ترکیب است:</p>
        <MathFormula math={String.raw`x_B=2,\qquad x_D=1,\qquad K_1=2(200)+1(500)=900\text{ دلار}`} />
        <MathFormula math={String.raw`12-0-2-1=9\text{ روز}`} />
        <p>مسیر دوم به دو روز کاهش نیاز دارد و دو روز از <span dir="ltr" className="font-mono">C</span> از یک روز <span dir="ltr" className="font-mono">E</span> ارزان‌تر است:</p>
        <MathFormula math={String.raw`x_C=2,\qquad x_E=0,\qquad K_2=2(150)=300\text{ دلار}`} />
      </LessonStep>

      <LessonStep number="۴" title="جواب پیشنهادی و کنترل نهایی طول مسیرها">
        <MathFormula math={String.raw`(x_A,x_B,x_D,x_C,x_E)=(0,2,1,2,0)`} />
        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700"><table dir="ltr" className="w-full min-w-[680px] border-collapse text-center text-xs sm:text-sm"><caption className="caption-top p-3 text-right text-sm font-bold">کنترل مستقل مسیرها</caption><thead className="bg-slate-100 dark:bg-slate-800"><tr><th>مسیر</th><th>طول پایه</th><th>کاهش</th><th>طول نهایی</th></tr></thead><tbody><tr><th>A–B–D–F</th><td>12</td><td>0+2+1=3</td><td>9</td></tr><tr><th>A–C–E–F</th><td>11</td><td>0+2+0=2</td><td>9</td></tr></tbody></table></div>
        <MathFormula math={String.raw`T_{\text{project}}=\max(9,9)=9\text{ روز}`} />
        <LessonCallout title="مسیرهای بحرانی پس از crashing" tone="emerald">پیش از crashing فقط مسیر اول بحرانی بود؛ پس از کاهش بهینه، هر دو مسیر ۹ روزه و بحرانی‌اند.</LessonCallout>
      </LessonStep>

      <LessonStep number="۵" title="هزینهٔ نهایی را مرحله‌به‌مرحله حساب کنیم">
        <MathFormula math={String.raw`K=900(0)+200(2)+500(1)+150(2)+300(0)=0+400+500+300+0=1200\text{ دلار}`} />
        <p>زمان‌های نهایی فعالیت‌ها <span dir="ltr" className="font-mono">A=2</span>، <span dir="ltr" className="font-mono">B=2</span>، <span dir="ltr" className="font-mono">D=4</span>، <span dir="ltr" className="font-mono">C=3</span>، <span dir="ltr" className="font-mono">E=3</span> و <span dir="ltr" className="font-mono">F=1</span> روز است.</p>
        <VerifiedResult>جواب مرجع: <span dir="ltr" className="font-mono">x_A=0,x_B=2,x_D=1,x_C=2,x_E=0</span>، هزینهٔ افزوده <span dir="ltr" className="font-mono">$1,200</span> و زمان پروژه <span dir="ltr" className="font-mono">9</span> روز.</VerifiedResult>
      </LessonStep>

      <LessonStep number="۶" title="اثبات کوتاه بهینگی؛ چرا ارزان‌تر نمی‌شود؟">
        <p>اگر <span dir="ltr" className="font-mono">x_A=1</span> باشد، مسیر اول هنوز دو روز کاهش می‌خواهد. ارزان‌ترین آن دو روز، دو روز از <span dir="ltr" className="font-mono">B</span> است؛ پس حتی بدون مسیر دوم:</p>
        <MathFormula math={String.raw`x_A=1\Rightarrow K\ge900+2(200)=1300>1200`} />
        <p>اگر <span dir="ltr" className="font-mono">x_A=0</span> باشد، مسیر اول سه روز کاهش می‌خواهد و ارزان‌ترین ترکیب <span dir="ltr" className="font-mono">B=2,D=1</span> با ۹۰۰ دلار است. مسیر دوم نیز دو روز کاهش می‌خواهد و ارزان‌ترین راه <span dir="ltr" className="font-mono">C=2</span> با ۳۰۰ دلار است:</p>
        <MathFormula math={String.raw`x_A=0\Rightarrow K\ge[2(200)+1(500)]+[2(150)]=900+300=1200`} />
        <VerifiedResult>دو حالت ممکن <span dir="ltr" className="font-mono">x_A</span> پوشش داده شد: حالت ۱ حداقل ۱۳۰۰ دلار و حالت ۰ حداقل ۱۲۰۰ دلار دارد. چون جواب حالت دوم شدنی است، ۱۲۰۰ دلار بهینه است.</VerifiedResult>
      </LessonStep>

      <LessonStep number="۷" title="فرض‌های آموزشی، جمع‌بندی و اشتباه رایج">
        <p>طول مسیرها را حساب کن، برای هر مسیر قید کاهش لازم بساز و هزینهٔ فعالیت‌های مشترک و اختصاصی را مقایسه کن. <span dir="ltr" className="font-mono">A</span> هر دو مسیر را کوتاه می‌کند، اما روزی ۹۰۰ دلار است؛ بنابراین crash نمی‌شود.</p>
        <LessonCallout title="فرض‌های آموزشی" tone="sky">زمان‌ها قطعی و صحیح‌اند؛ هزینهٔ هر روز کاهش خطی و مستقل است؛ ظرفیت کاهش‌ها رعایت می‌شود؛ هزینهٔ پایه در تابع هدف نیست و فقط هزینهٔ افزودهٔ crashing کمینه می‌شود. داده‌ها کاملاً فرضی و آموزشی‌اند.</LessonCallout>
        <section className="rounded-3xl border border-rose-200 bg-rose-50/80 p-5 dark:border-rose-900/70 dark:bg-rose-950/25 sm:p-7"><h2 className="text-lg font-extrabold">اشتباه رایج</h2><ul className="mt-3 list-inside list-disc space-y-2 text-sm leading-7"><li>حساب‌کردن کاهش <span dir="ltr" className="font-mono">C,E</span> برای مسیر اول؛ این فعالیت‌ها روی آن مسیر اثری ندارند.</li><li>کوتاه‌کردن فقط مسیر ۱۲ روزه و فراموش‌کردن مسیر ۱۱ روزه.</li><li>نادیده‌گرفتن سقف کاهش یا صحیح‌بودن متغیرها؛ <span dir="ltr" className="font-mono">B=2.5</span> در مدل روز صحیح مجاز نیست.</li></ul></section>
        <LessonCallout title="نتیجهٔ نهایی" tone="emerald">برای موعد ۹ روزه، <span dir="ltr" className="font-mono">(x_A,x_B,x_D,x_C,x_E)=(0,2,1,2,0)</span>، هر دو مسیر را ۹ روز و هزینهٔ افزوده را دقیقاً <span dir="ltr" className="font-mono">$1,200</span> می‌کند.</LessonCallout>
      </LessonStep>
    </MathLessonPage>
  );
}
