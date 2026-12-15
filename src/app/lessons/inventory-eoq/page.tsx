import type { Metadata } from 'next';
import {
  MathLessonPage,
  LessonCallout,
  LessonStep,
  MathFormula,
  VerifiedResult,
} from '@/components/MathLessonScaffold';

const canonicalUrl = 'https://danshyar.ir/lessons/inventory-eoq';

export const metadata: Metadata = {
  title: 'موجودی انبار و مقدار سفارش اقتصادی (EOQ) | دانشیار',
  description:
    'حل گام‌به‌گام مقدار سفارش اقتصادی و نقطهٔ سفارش مجدد با داده‌های فرضی؛ از کمینه‌سازی هزینهٔ سفارش و نگهداری تا ذخیرهٔ اطمینان.',
  alternates: { canonical: canonicalUrl },
  openGraph: {
    type: 'article',
    siteName: 'دانشیار',
    locale: 'fa_IR',
    url: canonicalUrl,
    title: 'چه مقدار سفارش بدهیم تا هزینهٔ انبار کمینه شود؟',
    description:
      'یک راهنمای ریاضی روشن برای محاسبهٔ EOQ، هزینهٔ سالانه، ذخیرهٔ اطمینان و نقطهٔ سفارش مجدد.',
  },
};

export default function InventoryEoqLessonPage() {
  return (
    <MathLessonPage
      canonicalUrl={canonicalUrl}
      title="موجودی انبار و مقدار سفارش اقتصادی"
      headline="چه مقدار سفارش بدهیم تا هزینهٔ انبار کمینه شود؟"
      description="در این مثال آموزشی، بین دو هزینهٔ متضادِ سفارش‌دادن و نگهداری موجودی تعادل می‌سازیم؛ سپس با افزودن عدم‌قطعیت تقاضا، نقطهٔ سفارش مجدد را به‌دست می‌آوریم."
      topic="مدیریت موجودی · EOQ"
      audience="مناسب دانشجویان صنایع و مدیریت"
      duration="حدود ۱۰ دقیقه"
      why="سفارش‌های خیلی کوچک، دفعات سفارش و هزینهٔ اداری را زیاد می‌کنند؛ سفارش‌های خیلی بزرگ، سرمایه را در انبار حبس می‌کنند. مدل EOQ نقطهٔ تعادل این دو اثر را پیدا می‌کند."
      methods="کمینه‌سازی تابع هزینه، مشتق‌گیری، کنترل واحدها، و مدل نرمال برای ذخیرهٔ اطمینان"
      teaches={[
        'مدل مقدار سفارش اقتصادی (EOQ)',
        'کمینه‌سازی هزینهٔ سفارش و نگهداری',
        'نقطهٔ سفارش مجدد و ذخیرهٔ اطمینان',
        'کنترل واحدها و فرض‌های مدل موجودی',
      ]}
      relatedLinks={[]}
    >
      <LessonStep number="۰" title="صورت مسئله و داده‌های سناریو">
        <p>
          این اعداد <strong>فرضی و صرفاً آموزشی</strong> هستند، نه دادهٔ یک شرکت واقعی. تقاضای سالانه را با
          <span dir="ltr" className="mx-1 font-mono">D</span>، هزینهٔ ثابت هر سفارش را با
          <span dir="ltr" className="mx-1 font-mono">S</span> و هزینهٔ نگهداری سالانهٔ هر واحد را با
          <span dir="ltr" className="mx-1 font-mono">H</span> نشان می‌دهیم:
        </p>
        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
          <table dir="rtl" className="w-full min-w-[560px] border-collapse text-sm">
            <thead className="bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
              <tr>
                <th className="px-3 py-3 text-right font-bold">نماد</th>
                <th className="px-3 py-3 text-right font-bold">معنا</th>
                <th className="px-3 py-3 text-right font-bold">مقدار</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-900">
              <tr><td className="px-3 py-3 font-mono" dir="ltr">D</td><td className="px-3 py-3">تقاضای سالانه</td><td className="px-3 py-3" dir="ltr">12,000 واحد/سال</td></tr>
              <tr><td className="px-3 py-3 font-mono" dir="ltr">S</td><td className="px-3 py-3">هزینهٔ ثابت هر سفارش</td><td className="px-3 py-3" dir="ltr">$45/سفارش</td></tr>
              <tr><td className="px-3 py-3 font-mono" dir="ltr">H</td><td className="px-3 py-3">هزینهٔ نگهداری</td><td className="px-3 py-3" dir="ltr">$3/(واحد·سال)</td></tr>
              <tr><td className="px-3 py-3 font-mono" dir="ltr">L</td><td className="px-3 py-3">زمان تأمین</td><td className="px-3 py-3" dir="ltr">5 روز کاری</td></tr>
              <tr><td className="px-3 py-3 font-mono" dir="ltr">σ<sub>d</sub></td><td className="px-3 py-3">انحراف معیار تقاضای روزانه</td><td className="px-3 py-3" dir="ltr">5 واحد/روز</td></tr>
              <tr><td className="px-3 py-3 font-mono" dir="ltr">z</td><td className="px-3 py-3">ضریب سطح خدمت ۹۵٪</td><td className="px-3 py-3" dir="ltr">1.645</td></tr>
            </tbody>
          </table>
        </div>
        <p>سال کاری را ۲۵۰ روز در نظر می‌گیریم. هدف، یافتن مقدار سفارش بهینه و سپس تعیین زمانی است که باید سفارش بعدی را ثبت کنیم.</p>
      </LessonStep>

      <LessonStep number="۱" title="هزینهٔ سالانه را به تابعی از اندازهٔ سفارش تبدیل کن">
        <p>
          اگر اندازهٔ هر سفارش <span dir="ltr" className="font-mono">Q</span> باشد، تعداد سفارش‌های سالانه برابر
          <span dir="ltr" className="mx-1 font-mono">D/Q</span> است. پس هزینهٔ سفارش‌دادن در سال می‌شود
          <span dir="ltr" className="mx-1 font-mono">(D/Q)S</span>. در مدل EOQ، موجودی چرخه‌ای از
          <span dir="ltr" className="mx-1 font-mono">Q</span> تا صفر پایین می‌آید و میانگین آن
          <span dir="ltr" className="mx-1 font-mono">Q/2</span> است؛ بنابراین هزینهٔ نگهداری
          <span dir="ltr" className="mx-1 font-mono">(Q/2)H</span> خواهد بود:
        </p>
        <MathFormula math={String.raw`C(Q)=\underbrace{\frac{D}{Q}S}_{\text{هزینهٔ سفارش}}+\underbrace{\frac{Q}{2}H}_{\text{هزینهٔ نگهداری}}=\frac{12000\times45}{Q}+\frac{Q}{2}\times3`} />
        <LessonCallout title="چه چیزی در این تابع نیست؟" tone="sky">
          هزینهٔ خرید، یعنی قیمت واحد ضرب‌در تقاضای سالانه، در این مثال ثابت است و به <span dir="ltr" className="font-mono">Q</span> وابسته نیست؛ پس در کمینه‌سازی کنار گذاشته می‌شود. کمبود، تخفیف حجمی و هزینهٔ حمل نیز در مدل EOQ پایه وارد نشده‌اند.
        </LessonCallout>
      </LessonStep>

      <LessonStep number="۲" title="با مشتق‌گیری مقدار سفارش اقتصادی را پیدا کن">
        <p>برای کمینهٔ داخلی تابع، مشتق هزینه را صفر می‌کنیم:</p>
        <MathFormula math={String.raw`C\prime(Q)=-\frac{DS}{Q^2}+\frac{H}{2}=0\quad\Longrightarrow\quad Q^2=\frac{2DS}{H}`} />
        <MathFormula math={String.raw`Q^*=\sqrt{\frac{2(12000)(45)}{3}}=\sqrt{360000}=600\ \text{واحد در هر سفارش}`} />
        <p>
          این نقطه واقعاً کمینه است، چون مشتق دوم مثبت است:
        </p>
        <MathFormula math={String.raw`C\prime\prime(Q)=\frac{2DS}{Q^3}>0\qquad(Q>0)`} />
        <VerifiedResult>نتیجهٔ اصلی EOQ: هر بار <strong>۶۰۰ واحد</strong> سفارش بدهیم.</VerifiedResult>
      </LessonStep>

      <LessonStep number="۳" title="تعداد سفارش‌ها و فاصلهٔ سفارش را کنترل کن">
        <p>با جای‌گذاری مقدار بهینه، تعداد سفارش و فاصلهٔ بین دو سفارش در روزهای کاری به‌دست می‌آید:</p>
        <MathFormula math={String.raw`N^*=\frac{D}{Q^*}=\frac{12000}{600}=20\ \text{سفارش در سال}`} />
        <MathFormula math={String.raw`T^*=\frac{250\ \text{روز کاری}}{20}=12.5\ \text{روز کاری بین سفارش‌ها}`} />
        <p>
          کنترل شهودی هم داریم: هر سفارش ۶۰۰ واحد است و ۲۰ بار تکرار آن دقیقاً ۱۲٬۰۰۰ واحد تقاضای سالانه را پوشش می‌دهد. عدد ۱۲٫۵، فاصلهٔ برنامه‌ریزی‌شده است و به معنای ثبت سفارش در نیمهٔ یک روز نیست؛ در عمل تقویم و محدودیت‌های عملیاتی آن را زمان‌بندی می‌کند.
        </p>
      </LessonStep>

      <LessonStep number="۴" title="در نقطهٔ بهینه دو هزینه برابر می‌شوند">
        <p>اکنون دو جزء تابع هزینه را جداگانه حساب می‌کنیم:</p>
        <MathFormula math={String.raw`C_{order}=\frac{D}{Q^*}S=\frac{12000}{600}\times45=20\times45=\$900\ \text{در سال}`} />
        <MathFormula math={String.raw`C_{hold}=\frac{Q^*}{2}H=\frac{600}{2}\times3=300\times3=\$900\ \text{در سال}`} />
        <MathFormula math={String.raw`C_{variable}=C_{order}+C_{hold}=900+900=\$1800\ \text{در سال}`} />
        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
          <table dir="rtl" className="w-full min-w-[500px] border-collapse text-sm text-center">
            <thead className="bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200"><tr><th className="px-3 py-3">جزء هزینه</th><th className="px-3 py-3">فرمول</th><th className="px-3 py-3">مقدار سالانه</th></tr></thead>
            <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-900"><tr><td className="px-3 py-3">سفارش</td><td className="px-3 py-3" dir="ltr">(D/Q)S</td><td className="px-3 py-3" dir="ltr">$900</td></tr><tr><td className="px-3 py-3">نگهداری</td><td className="px-3 py-3" dir="ltr">(Q/2)H</td><td className="px-3 py-3" dir="ltr">$900</td></tr><tr className="font-extrabold"><td className="px-3 py-3">جمع متغیر</td><td className="px-3 py-3" dir="ltr">C(Q*)</td><td className="px-3 py-3" dir="ltr">$1,800</td></tr></tbody>
          </table>
        </div>
        <LessonCallout title="تفسیر مدیریتی" tone="emerald">در EOQ، افزایش <span dir="ltr" className="font-mono">Q</span> هزینهٔ نگهداری را بالا می‌برد و هزینهٔ سفارش را پایین می‌آورد؛ کاهش <span dir="ltr" className="font-mono">Q</span> برعکس عمل می‌کند. تعادل دقیقاً جایی است که این دو هزینه برابرند.</LessonCallout>
      </LessonStep>

      <LessonStep number="۵" title="تقاضای روزانه و ذخیرهٔ اطمینان را بساز">
        <p>برای نقطهٔ سفارش مجدد، باید تقاضایی را که در زمان تأمین رخ می‌دهد پوشش دهیم. میانگین تقاضای روزانه:</p>
        <MathFormula math={String.raw`d=\frac{D}{250}=\frac{12000}{250}=48\ \text{واحد در روز کاری}`} />
        <p>با فرض استقلال تقاضای روزانه و ثابت بودن زمان تأمین، انحراف معیار تقاضا طی ۵ روز برابر ریشهٔ مجموع واریانس‌هاست:</p>
        <MathFormula math={String.raw`\sigma_L=\sigma_d\sqrt{L}=5\sqrt{5}\approx11.1803\ \text{واحد در زمان تأمین}`} />
        <p>برای سطح خدمت ۹۵٪ و ضریب داده‌شدهٔ <span dir="ltr" className="font-mono">z=1.645</span>، ذخیرهٔ اطمینان:</p>
        <MathFormula math={String.raw`SS=z\sigma_L=1.645\times5\sqrt{5}\approx18.39\ \text{واحد}`} />
        <p>این ذخیره یک حاشیهٔ آماری برای نوسان تقاضا در زمان تأمین است؛ خودِ تقاضای مورد انتظار زمان تأمین هنوز جداگانه حساب می‌شود.</p>
      </LessonStep>

      <LessonStep number="۶" title="نقطهٔ سفارش مجدد را محاسبه و رو به بالا گرد کن">
        <p>فرمول نقطهٔ سفارش مجدد، تقاضای مورد انتظار طی زمان تأمین به‌علاوهٔ ذخیرهٔ اطمینان است:</p>
        <MathFormula math={String.raw`ROP=dL+SS=48\times5+18.39=240+18.39=258.39\ \text{واحد}`} />
        <p>
          چون موجودی شمارشی باید یک عدد صحیح باشد و پایین‌گرد کردن سطح خدمت هدف را کمی تضعیف می‌کند، عدد را رو به بالا گرد می‌کنیم:
        </p>
        <MathFormula math={String.raw`ROP_{عملی}=\lceil258.39\rceil=259\ \text{واحد}`} />
        <VerifiedResult>
          وقتی موجودیِ قابل‌وعده به حدود <strong>۲۵۹ واحد</strong> رسید، سفارش ۶۰۰ واحدی بعدی را ثبت کن. مقدار سفارش و نقطهٔ سفارش دو تصمیم جدا هستند: اولی «چقدر؟» و دومی «چه وقت؟» را پاسخ می‌دهد.
        </VerifiedResult>
      </LessonStep>

      <section className="rounded-3xl border border-indigo-200 bg-indigo-50/80 p-5 dark:border-indigo-900/70 dark:bg-indigo-950/30 sm:p-7">
        <h2 className="text-lg font-extrabold text-indigo-950 dark:text-indigo-200 sm:text-xl">کنترل نهایی جواب در یک نگاه</h2>
        <ul className="mt-3 list-inside list-disc space-y-2 text-sm leading-7 text-slate-700 dark:text-slate-200 sm:text-base">
          <li><span dir="ltr" className="font-mono">Q*=600</span> چون <span dir="ltr" className="font-mono">2DS/H=360000</span> و ریشهٔ آن ۶۰۰ است.</li>
          <li>۲۰ سفارشِ ۶۰۰ واحدی، <span dir="ltr" className="font-mono">20×600=12000</span> واحد در سال را تأمین می‌کند.</li>
          <li>در EOQ، هزینهٔ سفارش و نگهداری هر دو <span dir="ltr" className="font-mono">$900</span> و جمع متغیر <span dir="ltr" className="font-mono">$1800</span> است؛ هزینهٔ خرید ثابت در این جمع نیست.</li>
          <li><span dir="ltr" className="font-mono">48×5=240</span> واحد تقاضای مورد انتظار زمان تأمین و حدود <span dir="ltr" className="font-mono">18.39</span> واحد ذخیرهٔ اطمینان داریم؛ پس <span dir="ltr" className="font-mono">ROP=259</span> واحد پس از گردکردن رو به بالاست.</li>
        </ul>
      </section>

      <LessonCallout title="فرض‌های مدل را فراموش نکن" tone="amber">
        در بخش EOQ، تقاضا و زمان تأمین ثابت و معلوم، تحویل کامل و بدون کمبود، و بدون تخفیف حجمی فرض شده است. در بخش ذخیرهٔ اطمینان، مدل نرمال و استقلال تقاضای روزانه فقط برای ساختن <span dir="ltr" className="font-mono">σ_L=σ_d√L</span> به‌کار رفته است. اگر زمان تأمین تصادفی، تقاضا فصلی، کمبود مجاز، سفارش‌های حداقل یا تخفیف وجود داشته باشد، باید مدل تغییر کند.
      </LessonCallout>

      <section className="rounded-3xl border border-rose-200 bg-rose-50/80 p-5 dark:border-rose-900/70 dark:bg-rose-950/25 sm:p-7">
        <h2 className="text-lg font-extrabold text-rose-950 dark:text-rose-200 sm:text-xl">سه اشتباه رایج</h2>
        <ul className="mt-3 list-inside list-disc space-y-2 text-sm leading-7 text-slate-700 dark:text-slate-200 sm:text-base">
          <li><strong>قاطی‌کردن واحدها:</strong> اگر <span dir="ltr" className="font-mono">D</span> سالانه است، <span dir="ltr" className="font-mono">H</span> هم باید به‌ازای واحد در سال باشد و برای ROP باید <span dir="ltr" className="font-mono">D</span> را به واحد روز کاری تبدیل کرد.</li>
          <li><strong>یکی گرفتن Q و ROP:</strong> مقدار سفارش ۶۰۰ واحد است، اما آستانهٔ ثبت سفارش ۲۵۹ واحد؛ این دو پاسخ‌های متفاوتی دارند.</li>
          <li><strong>گردکردن در جهت غلط یا زودهنگام:</strong> ذخیرهٔ اطمینان را جایگزین تقاضای زمان تأمین نکن و نقطهٔ نهایی ۲۵۸٫۳۹ را برای کنترل سطح خدمت رو به بالا به ۲۵۹ گرد کن.</li>
        </ul>
      </section>

      <VerifiedResult>
        <strong>جمع‌بندی:</strong> در این سناریوی فرضی، سیاست پایه این است: هر بار <span dir="ltr" className="font-mono">600</span> واحد سفارش، حدود <span dir="ltr" className="font-mono">20</span> سفارش در سال ثبت، و وقتی موجودی به <span dir="ltr" className="font-mono">259</span> واحد رسید، سفارش بعدی را آزاد کن. این انتخاب هزینهٔ متغیر سالانهٔ EOQ را به <span dir="ltr" className="font-mono">$1800</span> می‌رساند و ذخیرهٔ اطمینانِ سطح خدمت ۹۵٪ را در خود دارد.
      </VerifiedResult>
    </MathLessonPage>
  );
}
