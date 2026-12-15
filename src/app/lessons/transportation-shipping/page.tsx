import type { Metadata } from 'next';
import { LessonCallout, LessonStep, MathFormula, MathLessonPage, VerifiedResult } from '@/components/MathLessonScaffold';

const canonicalUrl = 'https://danshyar.ir/lessons/transportation-shipping';

export const metadata: Metadata = {
  title: 'مسئلهٔ حمل‌ونقل با دو انبار و سه فروشگاه | دانشیار',
  description: 'حل کامل و عددی مسئلهٔ حمل‌ونقل با دو انبار، سه فروشگاه، عرضه و تقاضای متوازن و هزینهٔ بهینهٔ ۷۴۰ دلار.',
  alternates: { canonical: canonicalUrl },
  openGraph: {
    type: 'article', siteName: 'دانشیار', locale: 'fa_IR', url: canonicalUrl,
    title: 'چطور بار را بین دو انبار و سه فروشگاه بهینه توزیع کنیم؟',
    description: 'یک مثال آموزشی مرحله‌به‌مرحله از مدل حمل‌ونقل و کنترل هزینهٔ ۷۴۰ دلاری.',
  },
};

export default function TransportationShippingLessonPage() {
  return (
    <MathLessonPage
      canonicalUrl={canonicalUrl}
      title="مسئلهٔ حمل‌ونقل با دو انبار و سه فروشگاه"
      headline="کم‌هزینه‌ترین ارسال از دو انبار به سه فروشگاه را پیدا کنیم"
      description="در این سناریوی کاملاً فرضی و آموزشی، ۲۰۰ واحد کالا را از دو انبار به سه فروشگاه می‌فرستیم و نشان می‌دهیم چرا برنامهٔ ارسال با هزینهٔ کل ۷۴۰ دلار بهینه است."
      topic="تحقیق در عملیات · برنامه‌ریزی خطی"
      audience="مناسب دانشجویان مهندسی صنایع، مدیریت و علوم داده"
      duration="حدود ۱۲ دقیقه"
      why="هزینهٔ ارسال از هر انبار به هر فروشگاه یکسان نیست. مسئلهٔ حمل‌ونقل کمک می‌کند همهٔ تقاضاها تأمین شوند، از ظرفیت انبارها فراتر نرویم و مجموع هزینهٔ ارسال کمینه شود."
      methods="مدل حمل‌ونقل، متغیر تصمیم، قیود عرضه و تقاضا، هزینهٔ فرصت و استدلال تبادلی برای بهینگی."
      teaches={['تبدیل جدول هزینه به مدل برنامه‌ریزی خطی','ساخت جواب شدنی با خط مبنای همه‌ارسالی از W2','محاسبهٔ صرفه‌جویی یا هزینهٔ اضافی هر جایگزینی','کنترل مستقل عرضه، تقاضا و هزینهٔ کل','اثبات بهینگی در مسئلهٔ دو انباره']}
      relatedLinks={[]}
    >
      <LessonStep number="۰" title="سناریو، واحدها و داده‌های فرضی را بخوانیم">
        <p>دو انبار <span dir="ltr" className="font-mono">W1</span> و <span dir="ltr" className="font-mono">W2</span> کالا را به فروشگاه‌های <span dir="ltr" className="font-mono">A</span>، <span dir="ltr" className="font-mono">B</span> و <span dir="ltr" className="font-mono">C</span> می‌فرستند. هر واحد کالا دقیقاً یک واحد تقاضا را پوشش می‌دهد. همهٔ اعداد این درس فرضی و صرفاً آموزشی‌اند.</p>
        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700"><table dir="ltr" className="w-full min-w-[640px] border-collapse text-center text-xs sm:text-sm"><caption className="caption-top p-3 text-right text-sm font-bold text-slate-700 dark:text-slate-200">ورودی‌های سناریو (واحد کالا و دلار به‌ازای هر واحد)</caption><thead className="bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200"><tr><th className="px-3 py-3">مبدأ / مقصد</th><th className="px-3 py-3">A</th><th className="px-3 py-3">B</th><th className="px-3 py-3">C</th><th className="px-3 py-3">عرضه</th></tr></thead><tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-900"><tr><th className="px-3 py-3">W1</th><td className="px-3 py-3">4</td><td className="px-3 py-3">6</td><td className="px-3 py-3">8</td><td className="px-3 py-3 font-bold">80</td></tr><tr><th className="px-3 py-3">W2</th><td className="px-3 py-3">5</td><td className="px-3 py-3">4</td><td className="px-3 py-3">3</td><td className="px-3 py-3 font-bold">120</td></tr><tr className="bg-slate-50 font-bold dark:bg-slate-800"><th className="px-3 py-3">تقاضا</th><td className="px-3 py-3">70</td><td className="px-3 py-3">50</td><td className="px-3 py-3">80</td><td className="px-3 py-3">200</td></tr></tbody></table></div>
        <MathFormula math={String.raw`80+120=200,\qquad 70+50+80=200`} />
        <LessonCallout title="توازن مسئله" tone="amber">عرضهٔ کل و تقاضای کل هر دو <span dir="ltr" className="font-mono">200</span> واحدند؛ بنابراین همهٔ عرضه مصرف و همهٔ تقاضا دقیقاً تأمین می‌شود.</LessonCallout>
      </LessonStep>

      <LessonStep number="۱" title="متغیرهای تصمیم و مدل هزینه را تعریف کنیم">
        <p>متغیر <span dir="ltr" className="font-mono">x<sub>ij</sub></span> تعداد واحد ارسالی از انبار <span dir="ltr" className="font-mono">i</span> به فروشگاه <span dir="ltr" className="font-mono">j</span> است؛ واحد همهٔ متغیرها «واحد کالا» است.</p>
        <MathFormula math={String.raw`\min Z=4x_{1A}+6x_{1B}+8x_{1C}+5x_{2A}+4x_{2B}+3x_{2C}\quad[\text{دلار} ]`} />
        <p>ضرایب تابع هدف، هزینهٔ ارسال یک واحد در هر مسیرند و ارسال منفی مجاز نیست.</p>
        <MathFormula math={String.raw`x_{ij}\ge 0\qquad\text{برای همهٔ مسیرها}`} />
      </LessonStep>

      <LessonStep number="۲" title="قیود عرضه و تقاضا را بنویسیم">
        <p>هر انبار باید دقیقاً به اندازهٔ عرضهٔ خود بار بفرستد و هر فروشگاه باید دقیقاً تقاضای خود را دریافت کند:</p>
        <MathFormula math={String.raw`\begin{aligned}x_{1A}+x_{1B}+x_{1C}&=80\\x_{2A}+x_{2B}+x_{2C}&=120\\x_{1A}+x_{2A}&=70\\x_{1B}+x_{2B}&=50\\x_{1C}+x_{2C}&=80\end{aligned}`} />
        <LessonCallout title="فرض‌های آموزشی" tone="sky">هزینه‌ها خطی و ثابت‌اند؛ ظرفیت مسیرها نامحدود، کالاها همگن و ارسال‌ها قابل تقسیم فرض می‌شوند. زمان، تخفیف حجمی، هزینهٔ ثابت مسیر و عدم‌قطعیت را نادیده می‌گیریم.</LessonCallout>
      </LessonStep>

      <LessonStep number="۳" title="خط مبنا: همه‌ارسالی از W2">
        <p>برای مقایسه، هزینهٔ تأمین کل تقاضا با نرخ‌های <span dir="ltr" className="font-mono">W2</span> را حساب می‌کنیم. این خط مبنا لزوماً به‌تنهایی از نظر ظرفیت شدنی نیست، اما هزینهٔ متناظر هر مقصد را برای سنجش جایگزینی می‌دهد.</p>
        <MathFormula math={String.raw`70(5)+50(4)+80(3)=350+200+240=790\ \text{دلار}`} />
        <p>اگر یک واحد از <span dir="ltr" className="font-mono">W2</span> به <span dir="ltr" className="font-mono">W1</span> منتقل شود، تغییر هزینه چنین است:</p>
        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700"><table dir="ltr" className="w-full min-w-[600px] border-collapse text-center text-xs sm:text-sm"><caption className="caption-top p-3 text-right text-sm font-bold text-slate-700 dark:text-slate-200">اثر جایگزینی W1 به‌جای W2</caption><thead className="bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200"><tr><th className="px-3 py-3">فروشگاه</th><th className="px-3 py-3">از W2</th><th className="px-3 py-3">از W1</th><th className="px-3 py-3">تغییر</th></tr></thead><tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-900"><tr><th className="px-3 py-3">A</th><td className="px-3 py-3">5</td><td className="px-3 py-3">4</td><td className="px-3 py-3 font-bold text-emerald-700">−1</td></tr><tr><th className="px-3 py-3">B</th><td className="px-3 py-3">4</td><td className="px-3 py-3">6</td><td className="px-3 py-3 font-bold text-rose-700">+2</td></tr><tr><th className="px-3 py-3">C</th><td className="px-3 py-3">3</td><td className="px-3 py-3">8</td><td className="px-3 py-3 font-bold text-rose-700">+5</td></tr></tbody></table></div>
      </LessonStep>

      <LessonStep number="۴" title="ظرفیت W1 را با بهترین اثر هزینه‌ای تخصیص دهیم">
        <p>ظرفیت <span dir="ltr" className="font-mono">W1</span> برابر <span dir="ltr" className="font-mono">80</span> واحد است. برای <span dir="ltr" className="font-mono">A</span> هر واحد یک دلار صرفه‌جویی دارد، برای <span dir="ltr" className="font-mono">B</span> دو دلار هزینهٔ اضافی و برای <span dir="ltr" className="font-mono">C</span> پنج دلار هزینهٔ اضافی ایجاد می‌کند. پس ابتدا کل تقاضای <span dir="ltr" className="font-mono">A=70</span> و سپس <span dir="ltr" className="font-mono">10</span> واحد باقی‌مانده را به <span dir="ltr" className="font-mono">B</span> می‌دهیم.</p>
        <MathFormula math={String.raw`x_{1A}=70,\qquad x_{1B}=80-70=10,\qquad x_{1C}=0`} />
        <MathFormula math={String.raw`x_{2A}=70-70=0,\qquad x_{2B}=50-10=40,\qquad x_{2C}=80-0=80`} />
        <LessonCallout title="منطق تخصیص" tone="emerald">ظرفیت محدود <span dir="ltr" className="font-mono">W1</span> اول به مقصد با بهترین صرفه‌جویی، یعنی <span dir="ltr" className="font-mono">A</span>، می‌رسد و سپس به <span dir="ltr" className="font-mono">B</span>. مسیر <span dir="ltr" className="font-mono">C</span> با <span dir="ltr" className="font-mono">W1</span> انتخاب نمی‌شود.</LessonCallout>
      </LessonStep>

      <LessonStep number="۵" title="هزینهٔ برنامهٔ پیشنهادی را حساب کنیم">
        <p>هر جریان را در هزینهٔ واحد همان مسیر ضرب می‌کنیم:</p>
        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700"><table dir="ltr" className="w-full min-w-[680px] border-collapse text-center text-xs sm:text-sm"><caption className="caption-top p-3 text-right text-sm font-bold text-slate-700 dark:text-slate-200">هزینهٔ مسیرها</caption><thead className="bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200"><tr><th className="px-3 py-3">مسیر</th><th className="px-3 py-3">مقدار</th><th className="px-3 py-3">واحد</th><th className="px-3 py-3">حاصل</th></tr></thead><tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-900"><tr><th className="px-3 py-3">W1→A</th><td className="px-3 py-3">70</td><td className="px-3 py-3">4</td><td className="px-3 py-3">280</td></tr><tr><th className="px-3 py-3">W1→B</th><td className="px-3 py-3">10</td><td className="px-3 py-3">6</td><td className="px-3 py-3">60</td></tr><tr><th className="px-3 py-3">W1→C</th><td className="px-3 py-3">0</td><td className="px-3 py-3">8</td><td className="px-3 py-3">0</td></tr><tr><th className="px-3 py-3">W2→A</th><td className="px-3 py-3">0</td><td className="px-3 py-3">5</td><td className="px-3 py-3">0</td></tr><tr><th className="px-3 py-3">W2→B</th><td className="px-3 py-3">40</td><td className="px-3 py-3">4</td><td className="px-3 py-3">160</td></tr><tr><th className="px-3 py-3">W2→C</th><td className="px-3 py-3">80</td><td className="px-3 py-3">3</td><td className="px-3 py-3">240</td></tr></tbody></table></div>
        <MathFormula math={String.raw`Z=70(4)+10(6)+0(8)+0(5)+40(4)+80(3)=280+60+160+240=740\ \text{دلار}`} />
        <VerifiedResult>هزینهٔ برنامهٔ پیشنهادی <span dir="ltr" className="font-mono">$740</span> است؛ نسبت به خط مبنای <span dir="ltr" className="font-mono">$790</span>، دقیقاً <span dir="ltr" className="font-mono">$50</span> کاهش دارد.</VerifiedResult>
      </LessonStep>

      <LessonStep number="۶" title="قیدهای عرضه و تقاضا را مستقل کنترل کنیم">
        <MathFormula math={String.raw`\text{عرضهٔ W1}:70+10+0=80\qquad\checkmark`} />
        <MathFormula math={String.raw`\text{عرضهٔ W2}:0+40+80=120\qquad\checkmark`} />
        <MathFormula math={String.raw`\text{تقاضای A}:70+0=70\qquad\checkmark`} />
        <MathFormula math={String.raw`\text{تقاضای B}:10+40=50\qquad\checkmark`} />
        <MathFormula math={String.raw`\text{تقاضای C}:0+80=80\qquad\checkmark`} />
        <p>همچنین مجموع خروجی‌ها <span dir="ltr" className="font-mono">80+120=200</span> و مجموع ورودی‌ها <span dir="ltr" className="font-mono">70+50+80=200</span> است. بنابراین برنامه هم شدنی است و هم همهٔ جریان‌ها و نیازها را پوشش می‌دهد.</p>
      </LessonStep>

      <LessonStep number="۷" title="استدلال بهینگی برای دو انبار">
        <p>در هر مقصد فقط دو گزینه داریم: <span dir="ltr" className="font-mono">W2</span> یا جایگزینی آن با <span dir="ltr" className="font-mono">W1</span>. اثر جایگزینی برای <span dir="ltr" className="font-mono">A,B,C</span> به‌ترتیب <span dir="ltr" className="font-mono">−1,+2,+5</span> است؛ پس ظرفیت مشترک <span dir="ltr" className="font-mono">W1</span> باید به همین ترتیب به مقصدها داده شود.</p>
        <MathFormula math={String.raw`\text{ظرفیت W1}=80\le 70+50,\qquad 70\ \text{واحد برای A و 10 واحد برای B}`} />
        <p>استدلال تبادلی نیز همین را ثابت می‌کند: اگر یک واحد ظرفیت <span dir="ltr" className="font-mono">W1</span> به <span dir="ltr" className="font-mono">B</span> داده شده باشد، اما یک واحد از <span dir="ltr" className="font-mono">A</span> هنوز از <span dir="ltr" className="font-mono">W2</span> بیاید، با انتقال آن ظرفیت از <span dir="ltr" className="font-mono">B</span> به <span dir="ltr" className="font-mono">A</span>، هزینه <span dir="ltr" className="font-mono">3</span> دلار کم می‌شود: تغییر از <span dir="ltr" className="font-mono">+2</span> به <span dir="ltr" className="font-mono">−1</span>. جایگزینی از <span dir="ltr" className="font-mono">C</span> به <span dir="ltr" className="font-mono">A</span> حتی <span dir="ltr" className="font-mono">6</span> دلار کاهش می‌دهد. بعد از تکمیل <span dir="ltr" className="font-mono">A</span>، تخصیص به <span dir="ltr" className="font-mono">B</span> بهتر از <span dir="ltr" className="font-mono">C</span> است، چون <span dir="ltr" className="font-mono">+2&lt;+5</span>. بنابراین هیچ جواب شدنی ارزان‌تر نیست.</p>
        <VerifiedResult>جواب بهینه: <span dir="ltr" className="font-mono">W1→A=70، W1→B=10، W1→C=0؛ W2→A=0، W2→B=40، W2→C=80</span> با هزینهٔ کمینهٔ <span dir="ltr" className="font-mono">$740</span>.</VerifiedResult>
      </LessonStep>

      <section className="rounded-3xl border border-rose-200 bg-rose-50/80 p-5 dark:border-rose-900/70 dark:bg-rose-950/25 sm:p-7"><h2 className="text-lg font-extrabold text-rose-950 dark:text-rose-200">جمع‌بندی و اشتباه‌های رایج</h2><ul className="mt-3 list-inside list-disc space-y-2 text-sm leading-7 text-slate-700 dark:text-slate-200"><li>هزینهٔ واحدها را بدون ضرب در مقدار ارسال جمع نکنیم.</li><li>از ظرفیت <span dir="ltr" className="font-mono">80</span> واحدی <span dir="ltr" className="font-mono">W1</span> بیشتر ارسال نکنیم.</li><li>ارزان‌ترین مسیر هر فروشگاه را جداگانه انتخاب نکنیم؛ ظرفیت انبار مشترک است.</li><li><span dir="ltr" className="font-mono">$790</span> خط مبناست، نه جواب نهایی؛ جواب شدنی و بهینه <span dir="ltr" className="font-mono">$740</span> است.</li></ul></section>
      <LessonCallout title="نتیجهٔ نهایی" tone="sky">در این مثال فرضی، <span dir="ltr" className="font-mono">70</span> واحد ظرفیت <span dir="ltr" className="font-mono">W1</span> به <span dir="ltr" className="font-mono">A</span> و <span dir="ltr" className="font-mono">10</span> واحد به <span dir="ltr" className="font-mono">B</span> می‌رسد؛ بقیهٔ تقاضا از <span dir="ltr" className="font-mono">W2</span> تأمین می‌شود و هزینهٔ کمینه <span dir="ltr" className="font-mono">$740</span> است.</LessonCallout>
    </MathLessonPage>
  );
}
