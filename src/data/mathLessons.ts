export interface MathLessonSummary {
  href: string;
  title: string;
  titleEn: string;
  topic: string;
  description: string;
  duration: string;
  keywordsEn: string;
}

/**
 * Shared index of the 16 step-by-step applied math lessons.
 * Used by /lessons and by the global command palette.
 */
export const MATH_LESSONS: MathLessonSummary[] = [
  {
    href: '/lessons/staff-scheduling-integer-program',
    title: 'چطور شیفت کارکنان را با کمترین هزینه پوشش دهیم؟',
    titleEn: 'Staff shift scheduling with integer programming',
    topic: 'برنامه‌ریزی عددصحیح · زمان‌بندی',
    description: 'نیاز هر بازه را به قید تبدیل کن، تعداد کارمند هر شیفت را تعیین کن و حداقل پوشش شدنی را بیاب.',
    duration: '۱۰ دقیقه',
    keywordsEn: 'staff scheduling integer programming shift coverage',
  },
  {
    href: '/lessons/bakery-newsvendor',
    title: 'نانوایی هر روز چند نان آماده کند؟',
    titleEn: 'Bakery newsvendor decision model',
    topic: 'تصمیم‌گیری · مدل نیوزونده',
    description: 'هزینهٔ کمبود و نان اضافه را بسنج، نسبت بحرانی را محاسبه کن و سفارش بهینه را با سود موردانتظار کنترل کن.',
    duration: '۱۰ دقیقه',
    keywordsEn: 'bakery newsvendor critical ratio ordering',
  },
  {
    href: '/lessons/project-crashing-cpm',
    title: 'چطور پروژه را با کمترین هزینه زودتر تمام کنیم؟',
    titleEn: 'Project crashing and critical path method',
    topic: 'تحقیق در عملیات · مسیر بحرانی',
    description: 'مسیرهای پروژه را پیدا کن، فعالیت‌های قابل فشرده‌سازی را مقایسه کن و هزینهٔ رساندن پروژه به موعد را بهینه کن.',
    duration: '۱۲ دقیقه',
    keywordsEn: 'project crashing CPM critical path scheduling',
  },
  {
    href: '/lessons/ab-test-sample-size',
    title: 'برای آزمون A/B چند کاربر لازم داریم؟',
    titleEn: 'A/B test sample size and statistical power',
    topic: 'آمار · توان آزمون',
    description: 'با نرخ پایه، اثر موردانتظار، سطح خطا و توان، حجم نمونهٔ هر گروه را قدم‌به‌قدم محاسبه کن.',
    duration: '۱۲ دقیقه',
    keywordsEn: 'A/B test sample size power statistics',
  },
  {
    href: '/lessons/acceptance-sampling-quality-control',
    title: 'با یک نمونه، محمولهٔ تولید را بپذیریم یا رد کنیم؟',
    titleEn: 'Acceptance sampling and quality control',
    topic: 'احتمال · کنترل کیفیت',
    description: 'احتمال پذیرش محمولهٔ خوب و بد را با توزیع دوجمله‌ای محاسبه و ریسک دو طرف را تفسیر کن.',
    duration: '۱۰ دقیقه',
    keywordsEn: 'acceptance sampling quality control binomial',
  },
  {
    href: '/lessons/transportation-shipping',
    title: 'از کدام انبار به کدام فروشگاه ارسال کنیم؟',
    titleEn: 'Transportation problem and shipping plan',
    topic: 'بهینه‌سازی · مسئلهٔ حمل‌ونقل',
    description: 'عرضه و تقاضا را متوازن کن، هزینه‌های مسیر را مقایسه کن و برنامهٔ ارسال کم‌هزینه را کنترل کن.',
    duration: '۱۰ دقیقه',
    keywordsEn: 'transportation problem shipping warehouse optimization',
  },
  {
    href: '/lessons/reliability-redundancy',
    title: 'افزونگی قطعات چقدر قابلیت اطمینان را بالا می‌برد؟',
    titleEn: 'Reliability and redundancy analysis',
    topic: 'احتمال · قابلیت اطمینان سامانه',
    description: 'سامانهٔ سری و موازی را مدل کن و اثر پمپ و کنترل‌گر پشتیبان را با فرض‌های روشن بسنج.',
    duration: '۱۰ دقیقه',
    keywordsEn: 'reliability redundancy series parallel system',
  },
  {
    href: '/lessons/production-planning',
    title: 'یک کارگاه چه ترکیبی از دو محصول تولید کند؟',
    titleEn: 'Production planning with linear programming',
    topic: 'برنامه‌ریزی خطی · تولید',
    description: 'قیود فر و نیروی انسانی را مدل کن، رأس‌های شدنی را بسنج و ترکیب بیشینه‌کنندهٔ سود را پیدا کن.',
    duration: '۱۰ دقیقه',
    keywordsEn: 'production planning linear programming profit',
  },
  {
    href: '/lessons/inventory-eoq',
    title: 'چه مقدار سفارش بدهیم تا هزینهٔ انبار کمینه شود؟',
    titleEn: 'Economic order quantity EOQ inventory model',
    topic: 'مدیریت موجودی · EOQ',
    description: 'مقدار سفارش اقتصادی را از مشتق به دست بیاور و نقطهٔ سفارش مجدد را با ذخیرهٔ اطمینان محاسبه کن.',
    duration: '۱۰ دقیقه',
    keywordsEn: 'inventory EOQ economic order quantity reorder point',
  },
  {
    href: '/lessons/clinic-queueing',
    title: 'آیا سرعت پذیرش درمانگاه را بیشتر کنیم؟',
    titleEn: 'Clinic queueing model M/M/1',
    topic: 'نظریهٔ صف · M/M/1',
    description: 'زمان انتظار، تعداد افراد صف و هزینهٔ ساعتی دو نرخ خدمت را قدم‌به‌قدم مقایسه کن.',
    duration: '۱۰ دقیقه',
    keywordsEn: 'clinic queueing waiting line M/M/1 service rate',
  },
  {
    href: '/lessons/bayes-medical-screening',
    title: 'اگر تست مثبت شد، احتمال بیماری چقدر است؟',
    titleEn: 'Bayes theorem medical screening',
    topic: 'احتمال · قضیهٔ بیز',
    description: 'با جدول ۱۰٬۰۰۰ نفره اثر شیوع کم را ببین و احتمال پسین یک یا دو تست مثبت را محاسبه کن.',
    duration: '۱۲ دقیقه',
    keywordsEn: 'Bayes theorem medical screening posterior probability',
  },
  {
    href: '/lessons/battery-dynamic-programming',
    title: 'باتری خانه را چه زمانی شارژ و تخلیه کنیم؟',
    titleEn: 'Battery dynamic programming energy storage',
    topic: 'برنامه‌ریزی پویا · انرژی',
    description: 'حالت‌های شارژ را در چهار بازه بررسی کن و ارزان‌ترین برنامهٔ روزانه را با درنظرگرفتن تلفات بیاب.',
    duration: '۱۰ دقیقه',
    keywordsEn: 'battery energy storage dynamic programming charging',
  },
  {
    href: '/lessons/dijkstra-delivery-route',
    title: 'کوتاه‌ترین مسیر پیک از انبار تا مقصد',
    titleEn: 'Dijkstra shortest path delivery route',
    topic: 'الگوریتم دایکسترا · گراف',
    description: 'فاصله‌های موقت را به‌روزرسانی کن، رأس‌ها را تثبیت کن و مسیر ۱۳ کیلومتری را بازسازی کن.',
    duration: '۱۰ دقیقه',
    keywordsEn: 'Dijkstra shortest path graph delivery courier',
  },
  {
    href: '/lessons/traffic-equilibrium',
    title: 'چرا بهترین مسیر هر راننده برای همه بهترین نیست؟',
    titleEn: 'Traffic equilibrium and congestion pricing',
    topic: 'بهینه‌سازی · ترافیک شهری',
    description: 'تعادل انتخاب مسیر را با کمینهٔ زمان جمعی و اثر عوارض ازدحام مقایسه کن.',
    duration: '۱۰ دقیقه',
    keywordsEn: 'traffic equilibrium congestion toll routing',
  },
  {
    href: '/lessons/prime-ratios-graph-proof',
    title: 'چرا تعداد نسبت‌های اول حداکثر n−1 است؟',
    titleEn: 'Prime ratios graph proof n minus one',
    topic: 'نظریهٔ اعداد · گراف',
    description: 'نسبت‌های دو عدد را به یال تبدیل کن و با تناقضِ یک دور، کران n−1 را ثابت کن.',
    duration: '۱۲ دقیقه',
    keywordsEn: 'prime ratios graph theory proof number theory',
  },
  {
    href: '/lessons/economic-dispatch',
    title: 'چطور برق را با کمترین هزینه تولید کنیم؟',
    titleEn: 'Economic dispatch power generation',
    topic: 'بهینه‌سازی · شبکهٔ برق',
    description: 'سهم نیروگاه‌ها را با قید تلفات، ضرایب لاگرانژ و حل عددی تعیین کن.',
    duration: '۱۲ دقیقه',
    keywordsEn: 'economic dispatch power grid generation Lagrange',
  },
];
