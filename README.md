# دانشیار | DaneshYar

**راهنماهای درسی دانشگاهی، حل تمرین و چت با جزوه** — [danshyar.ir](https://danshyar.ir)

DaneshYar is a Persian (RTL) learning platform for university students: 263 curated
course guides across 80 fields, with course search, step-by-step problem solving,
PDF chat, formula sheets, and exam-preparation tools.

> راهنماهای دانشیار جایگزین چارت رسمی دانشگاه نیستند؛ برای انتخاب واحد و
> سرفصل‌های رسمی، همیشه مرجع نهایی دانشگاه شماست.

## امکانات

- **۲۶۳ راهنمای درسی در ۸۰ حوزه** — هر درس با توضیح ساده (به سبک فاینمن)،
  فرمول‌های کلیدی، سخت‌ترین سؤال امتحانی، منابع مرجع و منبع و تاریخ بازبینی مشخص
- **جست‌وجوی درس و کاتالوگ قابل جست‌وجو**، به‌همراه نقشه ذهنی درس‌ها
- **جست‌وجوی سریع با `Ctrl+K` / `Cmd+K`** از هر جای سایت
- **چت با جزوه PDF و ساخت آزمون** از روی فایل درسی
- **حل گام‌به‌گام مسائل مهندسی** و تخته سفید آموزشی هوش مصنوعی
- **برگه فرمول‌ها (`/formulas`)** — قابل جست‌وجو و قابل چاپ
- **ابزارهای آمادگی امتحان** — اسپرینت امتحان، اتاق مطالعه و ابزارهای تمرینی
- **بوک‌مارک و پیگیری پیشرفت مطالعه** برای درس‌ها و جلسه‌ها (ذخیره محلی)
- **شبیه‌سازی‌های فیزیک و نمایشگر سه‌بعدی مفاهیم مهندسی**
- **پشتیبانی آفلاین (PWA)** — سرویس‌ورکر و صفحه جایگزین `/offline`
- ورود با حساب گوگل (Firebase)، مقالات آموزشی و بخش اجتماعی/یادداشت‌ها

## تکنولوژی‌ها

| بخش | ابزار |
| --- | --- |
| فریم‌ورک | Next.js 16 (App Router) + React 19 |
| زبان | TypeScript 5 |
| استایل | Tailwind CSS 3 + PostCSS |
| بک‌اند/احراز هویت | Firebase 13 |
| رندر ریاضی | KaTeX |
| گرافیک سه‌بعدی | Three.js |
| انیمیشن و آیکون | Motion + Lucide |
| مانیتورینگ خطا | Sentry |

## شروع توسعه

پیش‌نیاز: Node.js و npm.

```bash
git clone https://github.com/drydevil2007-git/new_ver.git
cd new_ver
npm install
```

متغیرهای محیطی را از روی نمونه بسازید:

```bash
cp .env.example .env.local
```

| متغیر | توضیح |
| --- | --- |
| `GEMINI_API_KEY` | کلید سمت سرور Gemini برای مسیرهای هوش مصنوعی |
| `NEXT_PUBLIC_GEMINI_API_KEY` | اختیاری؛ در محیط production خالی بماند |
| `APP_URL` | آدرس عمومی سایت، مثلاً `https://danshyar.ir` |

سپس سرور توسعه را اجرا کنید:

```bash
npm run dev
```

و [http://localhost:3000](http://localhost:3000) را باز کنید.

## اسکریپت‌ها

| دستور | کاربرد |
| --- | --- |
| `npm run dev` | اجرای سرور توسعه |
| `npm run build` | بیلد production |
| `npm run start` | اجرای بیلد production |
| `npm run audit:course-content` | ممیزی کیفیت محتوای درس‌ها |
| `npm run audit:course-content:check` | همان ممیزی در حالت سخت‌گیرانه (strict) |
| `npm run test:course-search` | تست جست‌وجوی درس |
| `npm run generate:command-index` | ساخت ایندکس پالت فرمان (Ctrl+K) |

## ساختار پروژه

```text
src/
├── app/          # مسیرها: courses, lessons, formulas, offline, api
├── components/   # کامپوننت‌های رابط کاربری و ابزارهای آموزشی
├── data/         # داده درس‌ها، نقشه ذهنی و محتوای آموزشی
├── lib/          # جست‌وجوی درس، احراز هویت، پیشرفت مطالعه و API
└── types/        # تایپ‌های TypeScript
docs/             # گزارش ممیزی محتوای درس‌ها
scripts/          # اسکریپت‌های ممیزی، تست و تولید ایندکس
k8s/              # مانیفست‌های Kubernetes
public/           # فایل‌های استاتیک و PWA
```

## کیفیت محتوا

محتوای درس‌ها به‌صورت خودکار ممیزی می‌شود تا تکراری یا ناقص نباشد. طبق آخرین
گزارش در [`docs/course-content-audit.md`](docs/course-content-audit.md)، هر ۲۶۳
درس توضیح فاینمن یکتا، سؤال امتحانی یکتا، فهرست منابع مجزا و فیلدهای
`sourceUrl`، `sourceVersion` و `reviewedAt` دارد.

## استقرار

پروژه برای چند مسیر استقرار آماده است:

- **Firebase Hosting** — با `firebase.json`
- **Docker** — با `Dockerfile` موجود در ریشه پروژه
- **Kubernetes** — با مانیفست‌های پوشه `k8s/`

## مشارکت

پیشنهاد یا ایرادی دیدید؟ یک Issue باز کنید یا Pull Request بفرستید. برای تغییر
محتوای درس‌ها، قبل از ارسال حتماً `npm run audit:course-content:check` را اجرا
کنید تا ممیزی محتوا پاس شود.
