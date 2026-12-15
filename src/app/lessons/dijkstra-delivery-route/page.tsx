import type { Metadata } from 'next';
import {
  LessonCallout,
  LessonStep,
  MathFormula,
  MathLessonPage,
  VerifiedResult,
} from '@/components/MathLessonScaffold';

const canonicalUrl = 'https://danshyar.ir/lessons/dijkstra-delivery-route';

export const metadata: Metadata = {
  title: 'کوتاه‌ترین مسیر تحویل با الگوریتم دایکسترا | دانشیار',
  description:
    'الگوریتم دایکسترا را قدم‌به‌قدم روی گراف وزندارِ بدون جهت برای یافتن کوتاه‌ترین مسیر پیک از انبار S تا مقصد T یاد بگیرید.',
  alternates: { canonical: canonicalUrl },
  openGraph: {
    type: 'article',
    siteName: 'دانشیار',
    locale: 'fa_IR',
    url: canonicalUrl,
    title: 'کوتاه‌ترین مسیر پیک از انبار تا مقصد با دایکسترا',
    description:
      'حل کامل و جدولی الگوریتم دایکسترا با وزن‌های کیلومتری و predecessor برای مسیر S تا T.',
  },
};

const edges = [
  ['S–A', '4'],
  ['S–B', '2'],
  ['B–A', '1'],
  ['A–C', '5'],
  ['B–C', '8'],
  ['B–D', '10'],
  ['A–D', '8'],
  ['C–D', '2'],
  ['C–T', '6'],
  ['D–T', '3'],
];

export default function DijkstraDeliveryRouteLessonPage() {
  return (
    <MathLessonPage
      canonicalUrl={canonicalUrl}
      title="کوتاه‌ترین مسیر تحویل با الگوریتم دایکسترا"
      headline="کوتاه‌ترین مسیر پیک از انبار تا مقصد"
      description="با یک گراف کوچک و قابل‌ردگیری، هر انتخاب حریصانهٔ دایکسترا را انجام می‌دهیم، فاصله‌های موقت و predecessorها را ثبت می‌کنیم و در پایان مسیر تحویل را از مقصد به انبار برمی‌گردانیم."
      topic="الگوریتم دایکسترا · گراف وزندار"
      audience="مناسب دانشجویان الگوریتم، علوم کامپیوتر و مهندسی"
      duration="حدود ۱۰ دقیقه"
      why="پیک باید مجموع مسافت طی‌شده را کمینه کند، نه اینکه فقط نزدیک‌ترین همسایهٔ فعلی را انتخاب کند. دایکسترا این تصمیم‌های محلی را با ثبت فاصلهٔ بهترین مسیرِ شناخته‌شده به یک پاسخ سراسری تبدیل می‌کند."
      methods="گراف بدون جهت، جمع وزن یال‌ها، انتخاب کمینهٔ حریصانه، relaxation (شل‌کردن یال) و predecessor برای بازسازی مسیر."
      teaches={[
        'اجرای قدم‌به‌قدم الگوریتم دایکسترا',
        'محاسبهٔ کوتاه‌ترین مسیر در گراف وزندارِ بدون جهت',
        'ثبت فاصلهٔ موقت و predecessor',
        'بررسی شرط نامنفی‌بودن وزن‌ها',
      ]}
      relatedLinks={[]}
    >
      <LessonStep number="۰" title="صورت مسئله و مدل گراف">
        <p>
          انبار را با رأس <span dir="ltr" className="font-mono font-bold">S</span> و مقصد را با رأس{' '}
          <span dir="ltr" className="font-mono font-bold">T</span> نشان می‌دهیم. رأس‌های میانی{' '}
          <span dir="ltr" className="font-mono">A, B, C, D</span> هستند. گراف <strong>بدون جهت</strong> است؛ یعنی مثلاً
          یال <span dir="ltr" className="font-mono">S–A</span> را می‌توان در هر دو جهت پیمود. وزن‌ها بر حسب کیلومترند و
          در این درس فقط همین یال‌ها وجود دارند:
        </p>
        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
          <table dir="ltr" className="w-full min-w-[420px] border-collapse text-center text-sm">
            <thead className="bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
              <tr>
                <th className="px-3 py-3">یال</th>
                <th className="px-3 py-3">وزن (km)</th>
                <th className="px-3 py-3">یال</th>
                <th className="px-3 py-3">وزن (km)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-900">
              {Array.from({ length: 5 }, (_, index) => (
                <tr key={edges[index][0]}>
                  <td className="px-3 py-3 font-mono">{edges[index][0]}</td>
                  <td className="px-3 py-3">{edges[index][1]}</td>
                  <td className="px-3 py-3 font-mono">{edges[index + 5][0]}</td>
                  <td className="px-3 py-3">{edges[index + 5][1]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <LessonCallout title="فرض‌های مدل" tone="amber">
          این اعداد <strong>فرضی و آموزشی</strong> هستند، نه اندازه‌گیری زندهٔ شهر یا سرویس پیک. هر وزن فقط یک فاصلهٔ ثابت و جمع‌پذیر بر حسب کیلومتر است؛ ترافیک زنده، زمان، هزینهٔ سوخت و محدودیت خیابان یک‌طرفه در مدل نیامده‌اند.
        </LessonCallout>
      </LessonStep>

      <LessonStep number="۱" title="مقداردهی اولیه و قاعدهٔ relaxation">
        <p>
          فاصلهٔ شناخته‌شده از <span dir="ltr" className="font-mono">S</span> به خودش صفر و به همهٔ رأس‌های دیگر بی‌نهایت است. هر رأس یک predecessor هم دارد که ابتدا خالی است. هنگام بررسی یال{' '}
          <span dir="ltr" className="font-mono">u–v</span>، پیشنهاد تازه را می‌سنجیم:
        </p>
        <MathFormula math={String.raw`\operatorname{candidate}(v)=d(u)+w(u,v)`} />
        <p>
          اگر این پیشنهاد از فاصلهٔ فعلی <span dir="ltr" className="font-mono">d(v)</span> کوچک‌تر باشد، هر دو مقدار را عوض می‌کنیم و predecessor رأس{' '}
          <span dir="ltr" className="font-mono">v</span> را برابر <span dir="ltr" className="font-mono">u</span> می‌گذاریم.
        </p>
        <MathFormula math={String.raw`d(S)=0,\qquad d(A)=d(B)=d(C)=d(D)=d(T)=\infty`} />
      </LessonStep>

      <LessonStep number="۲" title="اجرای دایکسترا: از S تا A">
        <p>
          کوچک‌ترین فاصلهٔ موقت ابتدا <span dir="ltr" className="font-mono">S=0</span> است؛ پس آن را تثبیت می‌کنیم. از S، فاصلهٔ A برابر ۴ و فاصلهٔ B برابر ۲ می‌شود. اکنون B کوچک‌تر است و در گام بعد تثبیت می‌شود؛ از B، مسیر{' '}
          <span dir="ltr" className="font-mono">S→B→A</span> طول <span dir="ltr" className="font-mono">2+1=3</span> دارد و A را از ۴ به ۳ کاهش می‌دهد.
        </p>
        <MathFormula math={String.raw`d(A)\leftarrow\min(4,\,d(B)+1)=\min(4,3)=3`} />
        <p>جدول زیر فاصلهٔ هر رأس را <strong>پس از پایان هر گام</strong> نشان می‌دهد؛ علامت «—» یعنی هنوز predecessor نداریم.</p>
      </LessonStep>

      <LessonStep number="۳" title="جدول کامل تکرارهای الگوریتم">
        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
          <table dir="ltr" className="w-full min-w-[940px] border-collapse text-center text-xs sm:text-sm">
            <thead className="bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
              <tr>
                <th className="px-3 py-3">گام</th>
                <th className="px-3 py-3">رأس تثبیت‌شده</th>
                <th className="px-3 py-3">فاصله‌های موقت پس از گام (S,A,B,C,D,T)</th>
                <th className="px-3 py-3">به‌روزرسانی و predecessor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-900 dark:text-slate-100">
              <tr><td className="px-3 py-3">۰</td><td className="px-3 py-3">—</td><td className="px-3 py-3 font-mono">(0,∞,∞,∞,∞,∞)</td><td className="px-3 py-3">شروع: همهٔ predecessorها —</td></tr>
              <tr><td className="px-3 py-3">۱</td><td className="px-3 py-3 font-mono font-bold">S (0)</td><td className="px-3 py-3 font-mono">(0,4,2,∞,∞,∞)</td><td className="px-3 py-3">A←4, pred(A)=S؛ B←2, pred(B)=S</td></tr>
              <tr><td className="px-3 py-3">۲</td><td className="px-3 py-3 font-mono font-bold">B (2)</td><td className="px-3 py-3 font-mono">(0,3,2,10,12,∞)</td><td className="px-3 py-3">A←3, pred(A)=B؛ C←10, pred(C)=B؛ D←12, pred(D)=B</td></tr>
              <tr><td className="px-3 py-3">۳</td><td className="px-3 py-3 font-mono font-bold">A (3)</td><td className="px-3 py-3 font-mono">(0,3,2,8,11,∞)</td><td className="px-3 py-3">C←8, pred(C)=A؛ D←11, pred(D)=A</td></tr>
              <tr><td className="px-3 py-3">۴</td><td className="px-3 py-3 font-mono font-bold">C (8)</td><td className="px-3 py-3 font-mono">(0,3,2,8,10,14)</td><td className="px-3 py-3">D←10, pred(D)=C؛ T←14, pred(T)=C</td></tr>
              <tr><td className="px-3 py-3">۵</td><td className="px-3 py-3 font-mono font-bold">D (10)</td><td className="px-3 py-3 font-mono">(0,3,2,8,10,13)</td><td className="px-3 py-3">T←13, pred(T)=D</td></tr>
              <tr className="bg-emerald-50/80 font-extrabold text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200"><td className="px-3 py-3">۶</td><td className="px-3 py-3 font-mono">T (13)</td><td className="px-3 py-3 font-mono">(0,3,2,8,10,13)</td><td className="px-3 py-3">تغییری ندارد؛ مقصد تثبیت شد.</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">در جدول، ∞ یعنی هنوز مسیر شناخته‌شده‌ای وجود ندارد. فاصله‌های تثبیت‌شده دیگر نباید کاهش یابند.</p>
      </LessonStep>

      <LessonStep number="۴" title="برهان کوتاهِ انتخاب حریصانه">
        <p>
          چرا می‌توانیم کوچک‌ترین فاصلهٔ موقت را برای همیشه تثبیت کنیم؟ فرض کنید رأس تثبیت‌نشدهٔ{' '}
          <span dir="ltr" className="font-mono">u</span> کمترین فاصلهٔ موقت را دارد. هر مسیر جایگزین از یک رأس تثبیت‌نشده عبور می‌کند؛ تا رسیدن به آن رأس، فاصلهٔ مسیر دست‌کم به اندازهٔ فاصلهٔ موقت u است و سپس یک یا چند وزن اضافه می‌شود. چون همهٔ وزن‌ها <strong>نامنفی</strong> هستند، این مسیر نمی‌تواند از فاصلهٔ فعلی u کوتاه‌تر شود. بنابراین فاصلهٔ u نهایی است.
        </p>
        <LessonCallout title="شرط حیاتی دایکسترا" tone="rose">
          اگر یال منفی داشته باشیم، یک مسیرِ ظاهراً دور می‌تواند بعداً با اضافه‌کردن وزن منفی کوتاه‌تر شود و رأس تثبیت‌شده را نقض کند. برای وزن‌های منفی باید سراغ الگوریتم دیگری مانند Bellman–Ford رفت.
        </LessonCallout>
      </LessonStep>

      <LessonStep number="۵" title="بازسازی مسیر با predecessor">
        <p>
          دایکسترا فقط فاصله را نگه نمی‌دارد؛ هر بار که فاصله بهتر شد، predecessor را هم ثبت کردیم. از مقصد T به عقب می‌خوانیم:
        </p>
        <MathFormula math={String.raw`T\xleftarrow{\operatorname{pred}}D\xleftarrow{\operatorname{pred}}C\xleftarrow{\operatorname{pred}}A\xleftarrow{\operatorname{pred}}B\xleftarrow{\operatorname{pred}}S`} />
        <p>
          با برعکس‌کردن این زنجیره، مسیر تحویل از انبار به مقصد به دست می‌آید:
        </p>
        <VerifiedResult>
          مسیر کوتاه‌ترین: <span dir="ltr" className="font-mono font-bold">S → B → A → C → D → T</span>
        </VerifiedResult>
      </LessonStep>

      <LessonStep number="۶" title="کنترل جواب و جمع وزن‌ها">
        <p>اکنون هم فاصلهٔ نهایی همهٔ رأس‌ها را می‌نویسیم و هم طول مسیر بازسازی‌شده را مستقل جمع می‌کنیم:</p>
        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
          <table dir="ltr" className="w-full min-w-[520px] border-collapse text-center text-sm">
            <thead className="bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200"><tr><th className="px-3 py-3">رأس</th><th className="px-3 py-3">S</th><th className="px-3 py-3">B</th><th className="px-3 py-3">A</th><th className="px-3 py-3">C</th><th className="px-3 py-3">D</th><th className="px-3 py-3">T</th></tr></thead>
            <tbody className="bg-white dark:bg-slate-900"><tr><th className="px-3 py-3">فاصلهٔ نهایی (km)</th><td className="px-3 py-3">0</td><td className="px-3 py-3">2</td><td className="px-3 py-3">3</td><td className="px-3 py-3">8</td><td className="px-3 py-3">10</td><td className="px-3 py-3 font-extrabold text-emerald-700 dark:text-emerald-300">13</td></tr></tbody>
          </table>
        </div>
        <MathFormula math={String.raw`2+1+5+2+3=13\;\text{km}`} />
        <p>
          کنترل‌های محلی نیز درست‌اند: <span dir="ltr" className="font-mono">d(A)=d(B)+1=3</span>،{' '}
          <span dir="ltr" className="font-mono">d(C)=d(A)+5=8</span>، <span dir="ltr" className="font-mono">d(D)=d(C)+2=10</span> و{' '}
          <span dir="ltr" className="font-mono">d(T)=d(D)+3=13</span>. همچنین مسیر مستقیم‌ترِ{' '}
          <span dir="ltr" className="font-mono">S→B→A→D→T</span> برابر <span dir="ltr" className="font-mono">2+1+8+3=14</span> است، پس مسیر منتخب واقعاً بهتر از آن است.
        </p>
        <VerifiedResult>
          نتیجهٔ نهایی: کوتاه‌ترین فاصله از <span dir="ltr" className="font-mono">S</span> تا <span dir="ltr" className="font-mono">T</span> برابر <strong>۱۳ کیلومتر</strong> و مسیر آن <span dir="ltr" className="font-mono font-bold">S→B→A→C→D→T</span> است. این ۱۳ کیلومتر فاصلهٔ مدل‌شده است، نه زمان سفر یا ترافیک زنده.
        </VerifiedResult>
      </LessonStep>

      <section className="rounded-3xl border border-rose-200 bg-rose-50/80 p-5 dark:border-rose-900/70 dark:bg-rose-950/25 sm:p-7">
        <h2 className="text-lg font-extrabold text-rose-950 dark:text-rose-200">سه اشتباه رایج</h2>
        <ul className="mt-3 list-inside list-disc space-y-2 text-sm leading-7 text-slate-700 dark:text-slate-200">
          <li>انتخاب نزدیک‌ترین رأس با مقایسهٔ یک یال، به‌جای مقایسهٔ مجموع فاصلهٔ مسیر تا آن رأس.</li>
          <li>فراموش‌کردن relaxation؛ مثلاً نگه‌داشتن <span dir="ltr" className="font-mono">A=4</span> و ندیدن مسیر بهتر <span dir="ltr" className="font-mono">S→B→A=3</span>.</li>
          <li>استفاده از دایکسترا برای وزن منفی یا تفسیر وزن‌های این مثال به‌عنوان ترافیک و زمان زنده.</li>
        </ul>
      </section>
    </MathLessonPage>
  );
}
