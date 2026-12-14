import type { ScientificArticle } from '../types/app';

export const ENGINEERING_NEWS_2026: ScientificArticle = {
  id: 'art-engineering-developments-2026',
  titleFa: 'مهندسی در سال ۲۰۲۶؛ از ربات‌های خودمختار تا شبکه‌های آمادهٔ آینده',
  titleEn: 'Engineering in 2026: From Autonomous Robots to a Grid Ready for the Future',
  categoryFa: 'اخبار و تحولات مهندسی',
  categoryEn: 'Engineering News & Developments',
  difficulty: 'intermediate',
  authorFa: 'تیم آموزش و پژوهش دانشیار',
  authorEn: 'DaneshYar Learning and Research Team',
  readMinutes: 10,
  date: '۱۴۰۵/۰۹/۲۳',
  image: '/src/assets/images/hero_engineering_lab_1795017177911.jpg',
  excerptFa: 'مروری گزیده بر ۱۲ تحول مهندسی در یک سال گذشته؛ از هوش مصنوعی صنعتی و شبکهٔ برق تا فضا، پزشکی، مواد و محیط‌زیست، همراه با منابع قابل‌بررسی.',
  excerptEn: 'A sourced look at 12 engineering developments across AI, energy, transport, space, medicine, materials and the environment—and what is proven versus still experimental.',
  markdownFa: `## زیرساخت، نه فقط الگوریتم

دوازده ماه گذشته نشان داد که تحول مهندسی فقط به ساخت مدل‌های هوش مصنوعی یا معرفی یک مادهٔ تازه خلاصه نمی‌شود. در نمونه‌های مهم امسال، مسئلهٔ اصلی پیوند دادن مدل با حسگر، کنترل، شبکه، ایمنی، آزمون و زیرساخت بود؛ با این تفاوت مهم که بخشی از این خبرها به استقرار واقعی رسیده‌اند و بخشی دیگر هنوز در حد نقشه‌راه، انتخاب پروژه یا آزمایش آزمایشگاهی‌اند.

## هوش مصنوعی، رباتیک و تولید هوشمند

مؤسسهٔ ملی استانداردها و فناوری آمریکا (NIST) در ۳ ژوئیهٔ ۲۰۲۶ نقشه‌راه «هوش مصنوعی و یادگیری ماشین برای تولید هوشمند» را منتشر کرد. این نقشه‌راه از تحلیل کلان‌دادهٔ صنعتی، حسگری و ادراک پیشرفته تا سامانه‌های خودمختار، تولید افزایشی و لیزری، دوقلوهای دیجیتال، رباتیک و بهینه‌سازی زنجیرهٔ تأمین را در کنار مسیرهایی مانند هوش مصنوعی فیزیک‌محور، مولد، توضیح‌پذیر، مدل‌های زبانی بزرگ و مدل‌های بنیادی بررسی می‌کند. اهمیت آن در این است که مسیر پژوهش را از «یک مدل منفرد» به یک سامانهٔ یکپارچهٔ مدل، داده، حسگر، کنترل و ایمنی نزدیک می‌کند؛ اما خود سند گزارش اجرای صنعتی یا نتیجهٔ اندازه‌گیری‌شده نیست و پیچیدگی داده، ناهمگونی سامانه‌ها و نیاز به عملکرد قابل‌اعتماد، توضیح‌پذیر و ایمن را همچنان مانع می‌داند. ([نقشه‌راه NIST](https://www.nist.gov/publications/2026-roadmap-artificial-intelligence-and-machine-learning-smart-manufacturing))

در ۸ اکتبر، وزارت انرژی آمریکا چهار پروژهٔ آزمایشگاهی را برای پیشبرد رباتیک و اتوماسیون در کشف علمی انتخاب کرد: MAESTRO به رهبری آرگون، DART به رهبری بروک‌هیون، TRACE به رهبری اوک‌ریج و SPIRE به رهبری اسلک. هدف‌های اعلام‌شده شامل زیرساخت رباتیک ماژولار و خودبهبود‌یابنده، آزمون قابلیت اعتماد و انتقال‌پذیری، رابط‌های استاندارد میان ربات‌ها و ابزارها، دوقلوهای دیجیتال و خودکارسازی زنجیرهٔ «منبع تا کشف» است؛ خروجی‌های مورد انتظار نیز نرم‌افزار و رابط باز، مهارت‌های قابل‌استفادهٔ مجدد، معیار، داده، مدل آموزش‌دیده و رویهٔ ایمنی‌اند. مجموع بودجهٔ اعلام‌شده ۳۰ میلیون دلار است که ۲ میلیون دلار آن برای سال مالی ۲۰۲۶ ذکر شده، اما «انتخاب برای مذاکره» تعهد قطعی اعطای جایزه یا پرداخت نیست و بودجهٔ سال‌های بعد به تخصیص کنگره وابسته است؛ بنابراین این خبر برنامه‌ای منتخب است، نه شواهد استقرار کامل. ([اطلاعیهٔ وزارت انرژی آمریکا](https://www.energy.gov/science/articles/doe-announces-four-national-laboratory-led-selections-advance-robotics-and))

## برق، انرژی و شبکه

در ۱۳ نوامبر، شرکت Statkraft اعلام کرد نخستین سامانهٔ باتری grid-forming خود را در پارک شبکهٔ سبز Neilston در اسکاتلند تکمیل کرده و به بهره‌برداری تجاری رسانده است. بر اساس توضیح شرکت، چنین باتری‌هایی هنگام اختلال می‌توانند خدمات پایداری ارائه کنند و انعطاف‌پذیری شبکه را در برابر سهم رو به رشد باد و خورشید افزایش دهند. این نمونه از مرحلهٔ اعلام یا آزمایش عبور کرده و وارد بهره‌برداری شده است؛ بااین‌حال صفحهٔ اعلامیه ظرفیت انرژی و توان، نتایج کمی عملکرد یا جزئیات خدمات ارائه‌شده را منتشر نمی‌کند و نباید از آن اندازه یا اثر دقیق پروژه را نتیجه گرفت. ([اطلاعیهٔ Statkraft](https://www.statkraft.com/newsroom/news-and-stories/2026/statkraft-first-grid-forming-battery-is-operational/))

وزارت انرژی آمریکا در ۲۴ سپتامبر از قصد تأمین مالی ۳۱ پروژهٔ ارتقای شبکه در ۲۶ ایالت خبر داد. ارزش کل مجموعه ۵٫۲۵ میلیارد دلار اعلام شد: ۱٫۹ میلیارد دلار بودجهٔ فدرال و ۳٫۳۵ میلیارد دلار سهم دریافت‌کنندگان؛ همچنین برای بیش از ۱٬۵۰۰ مایل تعویض هادی خطوط یا بازسازی، به‌کارگیری فناوری‌های تقویت‌کننده در نزدیک به ۲۱٬۰۰۰ مایل و فراهم‌شدن بیش از ۲۳ گیگاوات ظرفیت اضافی هدف‌گذاری شده است. اهمیت برنامه در تمرکز هم‌زمان بر افزایش ظرفیت خطوط موجود و فناوری‌های انتقال برای بهبود قابلیت اطمینان است، اما این ارقام هدف و انتظارِ مجموعهٔ پروژه‌ها هستند، نه عملکرد تحقق‌یافته؛ اعلامیه نیز تکمیل پروژه‌ها یا زمان‌بندی تک‌تک آن‌ها را گزارش نمی‌کند. ([برنامهٔ ارتقای شبکهٔ وزارت انرژی آمریکا](https://www.energy.gov/articles/energy-department-announces-speed-power-investments-across-26-states-lower-electricity))

## عمران، ساخت‌وساز و حمل‌ونقل

وزارت حمل‌ونقل بریتانیا در ۲ دسامبر سفارش ۱۴۹ قطار خط اصلی را به ارزش ۱٫۷ میلیارد پوند برای شبکهٔ Southeastern در جنوب‌شرق انگلستان اعلام کرد. قطارها را Alstom در داربی می‌سازد و مشخصات اعلام‌شده شامل تهویهٔ مطبوع، وای‌فای، سوارشدن هم‌سطح، شارژر و قابلیت باتری کوتاه‌برد برای تاب‌آوری هنگام اختلال برق است؛ افزایش ظرفیت پیک نیز ۳۱٬۰۰۰ مسافر اعلام شده است. این سفارش از نظر مهندسی، نوسازی ناوگان و دسترسی‌پذیری را به تاب‌آوری عملیاتی پیوند می‌دهد و از نظر صنعتی بیش از ۱۰۰ شغل تولیدی ماهر و ۵۰ جایگاه کارآموزی یا T Level را طبق اعلام دولت پشتیبانی می‌کند. بااین‌حال هنوز با بهره‌برداری فاصله دارد: طراحی تفصیلی، ساخت و آزمون پیش‌روست و ورود نخستین قطار از ۲۰۳۲ انتظار می‌رود؛ افزایش ظرفیت تقاضای پیک تا ۲۰۵۰ نیز پیش‌بینی است. ([اطلاعیهٔ وزارت حمل‌ونقل بریتانیا](https://www.gov.uk/government/news/biggest-ever-order-of-new-great-british-railways-trains-for-better-journeys-on-countrys-busiest-commuter-lines))

در ۷ ژوئیه، وزارت حمل‌ونقل آمریکا اختصاص ۱٫۷۳ میلیارد دلار کمک‌هزینهٔ BUILD را برای ۱۲۷ پروژه در ۵۲ ایالت، قلمرو و ناحیهٔ کلمبیا اعلام کرد. طبق جزئیات منتشرشده، ۱٫۳ میلیارد دلار به جاده و پل، ۱۳۶٫۸ میلیون دلار به بندر، ۱۶۹٫۹ میلیون دلار به حمل‌ونقل عمومی، ۶۲ میلیون دلار به پارکینگ کامیون، بیش از ۱۱ میلیون دلار به هوانوردی و ۸۷٫۷ میلیون دلار به ریل بار و مسافر می‌رسد. این تخصیص چندبخشی، گلوگاه‌های متفاوت زیرساختی را هم‌زمان هدف می‌گیرد؛ اما خبر، تخصیص کمک‌هزینه است نه گزارش اتمام یا اثر عمرانی، و ارقام آن فقط به انتخاب‌های این دور مربوط می‌شود، نه کل نیاز زیرساختی. ([اطلاعیهٔ وزارت حمل‌ونقل آمریکا](https://www.transportation.gov/briefing-room/trumps-transportation-secretary-sean-p-duffy-invests-173-billion-infrastructure))

## هوافضا و مهندسی فضایی

آزمایش‌های مریخ‌نورد Perseverance نمونه‌ای روشن از کاربرد عملی هوش مصنوعی در محیط دوردست بود. آزمایشگاه پیشرانش جت ناسا گزارش کرد که این مریخ‌نورد در ۸ و ۱۰ دسامبر ۲۰۲۵، نخستین رانش‌های یک وسیله روی جهانی دیگر را با مسیرهای برنامه‌ریزی‌شده به‌کمک هوش مصنوعی انجام داد؛ مدل‌های مولد بینایی-زبان با تصاویر مداری HiRISE و داده‌های شیب زمین نقاط راهنما را ساختند و مریخ‌نورد به‌ترتیب ۶۸۹ و ۸۰۷ فوت حرکت کرد. تیم مهندسی پیش از ارسال فرمان، سازگاری آن را با نرم‌افزار پرواز و بیش از ۵۰۰٬۰۰۰ متغیر تله‌متری در دوقلوی دیجیتال بررسی کرد. بنابراین این رویداد نمایش عملیاتی برنامه‌ریزی مسیر است، نه خودمختاری کامل مأموریت؛ پیشنهادهای هوش مصنوعی همچنان با بررسی مهندسی اعتبارسنجی شدند. خبر در ۳۰ ژانویهٔ ۲۰۲۶ منتشر شد، اما خود رانش‌ها در دسامبر ۲۰۲۵ انجام شده بودند. ([گزارش JPL ناسا](https://www.jpl.nasa.gov/news/nasas-perseverance-rover-completes-first-ai-planned-drive-on-mars/))

طبق صفحهٔ رسمی ناسا، Artemis II در ۱ آوریل ۲۰۲۶ با موشک SLS و فضاپیمای Orion، چهار فضانورد را به نخستین پرواز سرنشین‌دار برنامهٔ Artemis فرستاد و در ۱۰ آوریل پس از ۹ روز و یک ساعت و ۳۲ دقیقه پایان یافت. این مأموریت «پرواز سرنشین‌دار پیرامون ماه» بود، نه فرود روی سطح ماه؛ اهمیت مهندسی آن در اجرای عملیاتی ترکیبی از SLS، Orion و سامانه‌های زمینی در یک پرواز سرنشین‌دار اعماق فضاست. نتیجهٔ این مأموریت را نمی‌توان به‌طور خودکار به موفقیت مأموریت‌های بعدی یا فرودهای آینده تعمیم داد. ([صفحهٔ مأموریت Artemis II ناسا](https://www.nasa.gov/mission/artemis-ii/))

## مهندسی پزشکی و زیستی ـ شیمیایی

در ۲۵ مه، Virginia Tech از دریافت مجوز 510(k) FDA برای دو وسیلهٔ Break Wave و Stone Clear خبر داد؛ فناوری‌هایی که با پالس‌های اولتراسوندِ نوسانی و دامنهٔ کمتر، سنگ کلیه را به قطعات کوچک‌تر و یکنواخت‌تر خرد و سپس پاک‌سازی می‌کنند. مطالعات اولیه‌ای که منبع شرح می‌دهد، امکان انجام درمان عمدتاً بدون درد و بالقوه بدون بیهوشی را مطرح می‌کنند و کاربرد موردنظر می‌تواند درمان در محیط مطب باشد. بااین‌حال این دو وسیله هنوز برای استفادهٔ بالینی عمومی در دسترس نیستند و صفحهٔ منبع مقایسهٔ مستقیم و عددی دربارهٔ موفقیت یا آسیب کمتر ارائه نمی‌کند؛ مجوز بازاریابی، به‌تنهایی اثربخشی قطعی در همهٔ شرایط را ثابت نمی‌کند. ([گزارش Virginia Tech](https://news.vt.edu/articles/2026/05/eng-bme-reimagining-kidney-stone-treatment-through-sound.html))

پژوهشگران دانشگاه رایس در ۲۰ نوامبر سامانه‌ای فوتوکاتالیستی معرفی کردند که با نور مرئی، دی‌اکسیدکربن را به مونوکسیدکربن و اکسیژن تبدیل می‌کند. در طراحی، نانوذرات مس نور می‌گیرند، روتنیم جایگاه واکنش را فراهم می‌کند و اکسید سریم اکسیژن آزادشده را موقتاً نگه می‌دارد؛ در نور ۴۷۵ نانومتری نرخ ۱۵٬۰۰۰ میکرومول بر ساعت بر گرم و پایداری ۲۳۸ دقیقه گزارش شد و عملکرد سامانه تقریباً سه برابر نمونه‌های فاقد اکسید سریم بود. این نتیجه مسیر آزمایشگاهیِ نورمحور برای تولید خوراک صنعتی را نشان می‌دهد، اما سطح کاتالیست زیر تابش به ۳۰۰ تا ۳۸۶ درجهٔ سانتی‌گراد می‌رسد و انتقال از راکتور آزمایشگاهی به تولید تجاری هنوز حل‌نشده است؛ بنابراین مقیاس‌پذیری صنعتی اثبات نشده. ([گزارش دانشگاه رایس](https://news.rice.edu/news/2026/rice-breakthrough-research-uses-visible-light-turn-carbon-dioxide-valuable-industrial))

## مواد پیشرفته و مهندسی محیط‌زیست

چارچوب CrysVCD که پژوهشگران MIT و همکاران در ۲۶ اوت در Nature Computational Science معرفی کردند، طراحی مولد مواد را با قید ظرفیت شیمیایی ترکیب می‌کند: ابتدا ترکیب‌های متوازن از نظر ظرفیت و سپس ساختارهای بلوری تولید می‌شوند. مقاله گزارش کرد که پس از تنظیم بر معیارهای پایداری، ۸۵ درصد خروجی‌ها به آستانهٔ فراپایداری E_hull کمتر از ۰٫۱ الکترون‌ولت بر اتم و ۶۸ درصد به پایداری فونونی رسیدند؛ چارچوب برای کاندیداهای رسانندگی گرمایی بالا و ثابت دی‌الکتریک بالا نیز آزموده شد. اهمیت رویکرد در هدف‌گرفتن غربال‌گری پرهزینهٔ ساختارهای ناپایدار است، اما این درصدها نتیجهٔ محاسباتی برای کاندیدا هستند، نه نرخ موفقیت صنعتی یا اثبات ساخت و عملکرد آزمایشگاهی؛ روش هم برای همهٔ انواع مواد مناسب نیست و بهترین عملکردش برای جامدات منظم گزارش شده است. ([مقالهٔ Nature Computational Science](https://www.nature.com/articles/s43588-026-01037-2)؛ [گزارش MIT](https://news.mit.edu/2026/ai-helps-design-new-materials-that-work-in-real-world-0826))

مطالعه‌ای در Nature Water در ۲ سپتامبر سازوکار تخریب سه خانوادهٔ ساختاری PFAS قدیمی را در شرایط UV/سولفیت بررسی کرد. نتیجه این بود که الکترون‌های آب‌پوشیده، رادیکال‌های هیدروکسیل و یون‌های هیدروکسید به‌صورت پی‌درپی در شکستن پیوندهای C–F و C–C نقش دارند؛ pH بالا تخریب را تقویت می‌کند، کربن عمدتاً به فرمات می‌رسد و فلورین جداشده به فلوراید تبدیل می‌شود. این شناخت می‌تواند مبنای دقیق‌تری برای تنظیم فرایندهای تصفیه باشد، اما مطالعه سازوکاری و آزمایشگاهی تحت UV/سولفیت است و نرخ حذف، انرژی، هزینه یا عملکرد تصفیه‌خانهٔ واقعی را ثابت نمی‌کند؛ نتیجه نیز به همهٔ PFAS یا نابودی کامل در آب واقعی تعمیم‌پذیر نیست. ([مقالهٔ Nature Water](https://www.nature.com/articles/s44221-026-00696-9)؛ [گزارش دانشگاه کالیفرنیا ریورساید](https://news.ucr.edu/articles/2026/09/08/study-unveils-chemistry-destroying-forever-chemicals))

## جمع‌بندی

روند مشترک این خبرها حرکت از «نمایش فناوری» به سمت زیرساخت قابل‌آزمون، قابل‌اعتماد و قابل‌یکپارچه‌سازی است: دوقلوی دیجیتال و آزمون شکست در رباتیک، کنترل پایداری در شبکه، تاب‌آوری در ناوگان و فضاپیما، و اعتبارسنجی ایمنی و مقیاس‌پذیری در پزشکی، مواد و محیط‌زیست. در عین حال، تمایز میان بهره‌برداری واقعی، مجوز، انتخاب پروژه و نتیجهٔ آزمایشگاهی همچنان حیاتی است؛ مهندسی زمانی به اثر عمومی می‌رسد که مدل یا ماده، از آزمون و دادهٔ قابل‌تکرار تا سامانهٔ ایمن و عملیاتی، مسیر کامل خود را طی کند.

## منابع

۱. [2026 Roadmap on Artificial Intelligence and Machine Learning for Smart Manufacturing — NIST](https://www.nist.gov/publications/2026-roadmap-artificial-intelligence-and-machine-learning-smart-manufacturing)
۲. [DOE Announces Four National Laboratory-Led Selections to Advance Robotics and Automation for Autonomous Scientific Discovery](https://www.energy.gov/science/articles/doe-announces-four-national-laboratory-led-selections-advance-robotics-and)
۳. [Statkraft first grid-forming battery is operational](https://www.statkraft.com/newsroom/news-and-stories/2026/statkraft-first-grid-forming-battery-is-operational/)
۴. [Energy Department Announces Speed to Power Investments Across 26 States to Lower Electricity Costs](https://www.energy.gov/articles/energy-department-announces-speed-power-investments-across-26-states-lower-electricity)
۵. [Biggest ever order of new Great British Railways trains for better journeys on country's busiest commuter lines](https://www.gov.uk/government/news/biggest-ever-order-of-new-great-british-railways-trains-for-better-journeys-on-countrys-busiest-commuter-lines)
۶. [U.S. Department of Transportation: $1.73 billion in infrastructure grants](https://www.transportation.gov/briefing-room/trumps-transportation-secretary-sean-p-duffy-invests-173-billion-infrastructure)
۷. [NASA’s Perseverance Rover Completes First AI-Planned Drive on Mars](https://www.jpl.nasa.gov/news/nasas-perseverance-rover-completes-first-ai-planned-drive-on-mars/)
۸. [Artemis II — NASA](https://www.nasa.gov/mission/artemis-ii/)
۹. [New kidney stone treatment powered by biomedical engineering research receives FDA approval — Virginia Tech](https://news.vt.edu/articles/2026/05/eng-bme-reimagining-kidney-stone-treatment-through-sound.html)
۱۰. [Rice breakthrough research uses visible light to turn carbon dioxide into valuable industrial ingredient](https://news.rice.edu/news/2026/rice-breakthrough-research-uses-visible-light-turn-carbon-dioxide-valuable-industrial)
۱۱. [Enhancing materials discovery with valence-constrained design in generative modeling — Nature Computational Science](https://www.nature.com/articles/s43588-026-01037-2)
۱۲. [AI helps design new materials that work in the real world — MIT News](https://news.mit.edu/2026/ai-helps-design-new-materials-that-work-in-real-world-0826)
۱۳. [Comprehensive mechanisms and pathways for PFAS degradation under ultraviolet irradiation — Nature Water](https://www.nature.com/articles/s44221-026-00696-9)
۱۴. [Study unveils chemistry of destroying ‘forever chemicals’ — UC Riverside](https://news.ucr.edu/articles/2026/09/08/study-unveils-chemistry-destroying-forever-chemicals)`,
  markdownEn: `## Infrastructure, not just algorithms

The past year showed that engineering progress is not only about building a new AI model or introducing a new material. Many of the year’s notable developments focused on connecting models with sensors, control systems, networks, safety, testing and infrastructure. Some have reached real-world operation; others remain roadmaps, selected projects or laboratory experiments.

## AI, robotics and smart manufacturing

On July 3, 2026, the U.S. National Institute of Standards and Technology (NIST) published a roadmap for AI and machine learning in smart manufacturing. It covers industrial data, sensing, autonomous systems, additive and laser manufacturing, digital twins, robotics and supply-chain optimization, alongside physics-informed and generative AI, explainability, large language models and foundation models. Its value is in framing manufacturing AI as an integrated system of models, data, sensors, controls and safety—not as a standalone model. The roadmap is not a report of industrial deployment or measured results, and it identifies complex industrial data, system integration, reliability, explainability and safety as continuing challenges. ([NIST roadmap](https://www.nist.gov/publications/2026-roadmap-artificial-intelligence-and-machine-learning-smart-manufacturing))

On October 8, the U.S. Department of Energy selected four national-laboratory-led projects to advance robotics and automation for scientific discovery: MAESTRO at Argonne, DART at Brookhaven, TRACE at Oak Ridge and SPIRE at SLAC. Their stated goals include modular, self-improving robotics infrastructure; testing reliability and transferability; standard interfaces between robots and instruments; digital twins; and automation from research source to discovery. Expected outputs include open software and interfaces, reusable skills, benchmarks, data, trained models and safety procedures. The announced total is $30 million, including $2 million for fiscal year 2026. However, selection for award negotiations is not a commitment to issue an award or pay funds, and later-year funding depends on congressional appropriations. These are selected projects, not evidence of completed deployment. ([DOE announcement](https://www.energy.gov/science/articles/doe-announces-four-national-laboratory-led-selections-advance-robotics-and))

## Electricity, energy and grids

On November 13, Statkraft said its first grid-forming battery system had been completed at Neilston Greener Grid Park in Scotland and entered commercial operation. The company says such batteries can provide stability services during grid disturbances and improve flexibility as wind and solar generation grow. This project has moved from announcement or testing into operation. The announcement does not give the battery’s energy or power capacity, measured performance results or detailed service data, so its scale and quantitative impact cannot be inferred from that source. ([Statkraft announcement](https://www.statkraft.com/newsroom/news-and-stories/2026/statkraft-first-grid-forming-battery-is-operational/))

On September 24, the U.S. Department of Energy announced its intention to fund 31 grid-upgrade projects across 26 states. The total project value is $5.25 billion: $1.9 billion in federal funding and $3.35 billion in recipient contributions. The projects are expected to reconductor or rebuild more than 1,500 miles of transmission lines, deploy grid-enhancing technologies on nearly 21,000 miles and make more than 23 gigawatts of additional capacity available. The program focuses on increasing the capability of existing lines and improving reliability. These numbers are targets and expectations for the project portfolio, not results already achieved; the announcement does not report completion dates for individual projects. ([DOE grid-upgrade announcement](https://www.energy.gov/articles/energy-department-announces-speed-power-investments-across-26-states-lower-electricity))

## Civil engineering, construction and transport

On December 2, the UK Department for Transport announced a £1.7 billion order for 149 new mainline trains for the Southeastern network in southeast England. Alstom will build them in Derby. Announced features include air conditioning, Wi-Fi, level boarding, charging points and short-range battery capability to help during power disruptions. The trains are expected to add peak capacity for 31,000 passengers. The government says the order will support more than 100 skilled manufacturing jobs and 50 apprenticeship or T Level places. But the trains are not yet in service: detailed design, construction and testing are still ahead, and the first is expected to enter service from 2032. The 2050 peak-demand figure is a forecast. ([UK Department for Transport announcement](https://www.gov.uk/government/news/biggest-ever-order-of-new-great-british-railways-trains-for-better-journeys-on-countrys-busiest-commuter-lines))

On July 7, the U.S. Department of Transportation announced $1.73 billion in BUILD grants for 127 projects across 52 states, territories and the District of Columbia. The announced allocations include $1.3 billion for roads and bridges, $136.8 million for ports, $169.9 million for public transportation, $62 million for truck parking, more than $11 million for aviation and $87.7 million for freight and passenger rail. The program targets bottlenecks across several modes at once. This is a grant announcement, not a report that construction has finished or produced its intended effects; the figures cover this funding round, not the full national infrastructure need. ([U.S. DOT grant announcement](https://www.transportation.gov/briefing-room/trumps-transportation-secretary-sean-p-duffy-invests-173-billion-infrastructure))

## Aerospace and space engineering

NASA’s Jet Propulsion Laboratory reported that on December 8 and 10, 2025, the Perseverance rover completed the first drives on another world along routes planned with AI. Generative vision-language models used orbital HiRISE images and terrain-slope data to produce waypoints. The rover traveled 689 feet on the first drive and 807 feet two days later. Before commands were sent, engineers checked compatibility with flight software and reviewed more than 500,000 telemetry variables in a digital twin. This was an operational demonstration of AI-assisted route planning, not a fully autonomous mission: engineers still validated the proposed commands. The report was published on January 30, 2026, while the drives themselves took place in December 2025. ([NASA JPL report](https://www.jpl.nasa.gov/news/nasas-perseverance-rover-completes-first-ai-planned-drive-on-mars/))

NASA’s mission page says Artemis II launched four astronauts aboard the SLS rocket and Orion spacecraft on April 1, 2026, for the first crewed Artemis flight. The mission ended on April 10 after 9 days, 1 hour and 32 minutes. It was a crewed lunar flyby, not a landing on the Moon. Its engineering significance was the operational flight of SLS, Orion and ground systems together on a crewed deep-space mission. This result should not be treated as proof that later missions or lunar landings will succeed. ([NASA Artemis II mission page](https://www.nasa.gov/mission/artemis-ii/))

## Biomedical, biological and chemical engineering

On May 25, Virginia Tech reported that the FDA had granted 510(k) clearance to two devices, Break Wave and Stone Clear. The technology uses lower-amplitude oscillating ultrasound pulses to break kidney stones into smaller, more uniform fragments and then help clear them. The early studies described by the university suggest treatment may be largely painless and potentially possible without anesthesia, with a possible office-based use. The devices are not yet available for general clinical use, and the source does not provide a direct, quantitative comparison of success or reduced harm. Marketing clearance alone does not prove effectiveness in every clinical setting. ([Virginia Tech report](https://news.vt.edu/articles/2026/05/eng-bme-reimagining-kidney-stone-treatment-through-sound.html))

On November 20, Rice University researchers reported a photocatalytic system that uses visible light to convert carbon dioxide into carbon monoxide and oxygen. Copper nanoparticles absorb light, ruthenium provides reaction sites, and cerium oxide temporarily stores the released oxygen. Under 475-nanometer light, the team reported a carbon-monoxide production rate of 15,000 micromoles per hour per gram and stability for 238 minutes; the system produced about three times as much CO as tests without cerium oxide. The result points to a laboratory route for making an industrial feedstock using light. The catalyst surface still reaches 300–386°C under illumination, and moving from a laboratory reactor to commercial production remains unresolved, so industrial scalability has not been demonstrated. ([Rice University report](https://news.rice.edu/news/2026/rice-breakthrough-research-uses-visible-light-turn-carbon-dioxide-valuable-industrial))

## Advanced materials and environmental engineering

On August 26, MIT researchers and collaborators described CrysVCD in Nature Computational Science, combining generative materials design with chemical-valence constraints. The framework first generates chemically balanced compositions and then crystal structures. After optimization for stability, the paper reports that 85% of outputs met the metastability threshold of E_hull below 0.1 electron-volts per atom, while 68% achieved phonon stability. The framework was also tested for candidates with high thermal conductivity and high dielectric constants. It targets the costly screening of unstable structures, but these percentages are computational results for candidates—not industrial success rates or proof of laboratory synthesis and performance. The method does not work equally well for every material type; its strongest results were reported for ordered solids. ([Nature Computational Science paper](https://www.nature.com/articles/s43588-026-01037-2); [MIT News report](https://news.mit.edu/2026/ai-helps-design-new-materials-that-work-in-real-world-0826))

A September 2 study in Nature Water examined how three legacy structural families of PFAS degrade under UV/sulfite conditions. It found that hydrated electrons, hydroxyl radicals and hydroxide ions act in sequence in breaking C–F and C–C bonds. Higher pH promotes degradation; formate is the main carbon-containing product, and released fluorine becomes fluoride. This mechanistic picture could help engineers tune treatment processes. But the study was a laboratory investigation under UV/sulfite conditions: it does not establish removal rates, energy use, cost or performance in a full-scale treatment plant. Its findings should not be extended to all PFAS or interpreted as proof of complete destruction in real water. ([Nature Water paper](https://www.nature.com/articles/s44221-026-00696-9); [UC Riverside report](https://news.ucr.edu/articles/2026/09/08/study-unveils-chemistry-destroying-forever-chemicals))

## The common thread

Across these stories, engineering is moving from technology demonstrations toward infrastructure that can be tested, trusted and integrated: digital twins and failure testing in robotics, stability controls for power grids, resilience in trains and spacecraft, and safety and scale-up checks in medicine, materials and environmental systems. It remains essential to distinguish an operating system from a regulatory clearance, a selected project or a laboratory result. A model or material has public impact only after it travels the full path from repeatable evidence to a safe, operational system.

## Sources

1. [2026 Roadmap on Artificial Intelligence and Machine Learning for Smart Manufacturing — NIST](https://www.nist.gov/publications/2026-roadmap-artificial-intelligence-and-machine-learning-smart-manufacturing)
2. [DOE Announces Four National Laboratory-Led Selections to Advance Robotics and Automation for Autonomous Scientific Discovery](https://www.energy.gov/science/articles/doe-announces-four-national-laboratory-led-selections-advance-robotics-and)
3. [Statkraft first grid-forming battery is operational](https://www.statkraft.com/newsroom/news-and-stories/2026/statkraft-first-grid-forming-battery-is-operational/)
4. [Energy Department Announces Speed to Power Investments Across 26 States to Lower Electricity Costs](https://www.energy.gov/articles/energy-department-announces-speed-power-investments-across-26-states-lower-electricity)
5. [Biggest ever order of new Great British Railways trains for better journeys on country's busiest commuter lines](https://www.gov.uk/government/news/biggest-ever-order-of-new-great-british-railways-trains-for-better-journeys-on-countrys-busiest-commuter-lines)
6. [U.S. Department of Transportation: $1.73 billion in infrastructure grants](https://www.transportation.gov/briefing-room/trumps-transportation-secretary-sean-p-duffy-invests-173-billion-infrastructure)
7. [NASA’s Perseverance Rover Completes First AI-Planned Drive on Mars](https://www.jpl.nasa.gov/news/nasas-perseverance-rover-completes-first-ai-planned-drive-on-mars/)
8. [Artemis II — NASA](https://www.nasa.gov/mission/artemis-ii/)
9. [New kidney stone treatment powered by biomedical engineering research receives FDA approval — Virginia Tech](https://news.vt.edu/articles/2026/05/eng-bme-reimagining-kidney-stone-treatment-through-sound.html)
10. [Rice breakthrough research uses visible light to turn carbon dioxide into valuable industrial ingredient](https://news.rice.edu/news/2026/rice-breakthrough-research-uses-visible-light-turn-carbon-dioxide-valuable-industrial)
11. [Enhancing materials discovery with valence-constrained design in generative modeling — Nature Computational Science](https://www.nature.com/articles/s43588-026-01037-2)
12. [AI helps design new materials that work in the real world — MIT News](https://news.mit.edu/2026/ai-helps-design-new-materials-that-work-in-real-world-0826)
13. [Comprehensive mechanisms and pathways for PFAS degradation under ultraviolet irradiation — Nature Water](https://www.nature.com/articles/s44221-026-00696-9)
14. [Study unveils chemistry of destroying ‘forever chemicals’ — UC Riverside](https://news.ucr.edu/articles/2026/09/08/study-unveils-chemistry-destroying-forever-chemicals)`,
  takeawaysFa: [
    'هوش مصنوعیِ مهندسی زمانی اثرگذار است که با داده، حسگر، کنترل و ایمنی یکپارچه شود.',
    'در شبکه، فضا و حمل‌ونقل باید میان اعلام برنامه و بهره‌برداری واقعی فرق گذاشت.',
    'نتایج آزمایشگاهیِ پزشکی، مواد و محیط‌زیست پیش از تجاری‌سازی به آزمون و مقیاس‌پذیری نیاز دارند.',
  ],
  takeawaysEn: [
    'Engineering AI matters most when integrated with data, sensors, controls and safety.',
    'Distinguish announced plans from real operation in grids, space and transport.',
    'Laboratory results in medicine, materials and environmental engineering still need validation and scale-up.',
  ],
  status: 'published',
};
