import {
  Concept3DModelType,
  CourseItem,
  FormulaCheatItem,
  HardestExamChallenge,
  ProofStepItem,
} from '../types/app';

export interface DeepEnrichmentBundle {
  model3dType: Concept3DModelType;
  historicalOriginFa: string;
  historicalOriginEn: string;
  mathematicalProof: {
    theoremTitleFa: string;
    theoremTitleEn: string;
    steps: ProofStepItem[];
  };
  formulaCheatSheet: FormulaCheatItem[];
  hardestExam: HardestExamChallenge;
}

export function infer3DModelForCourse(fieldId: string, code: string): Concept3DModelType {
  const c = code.toUpperCase();
  if (
    fieldId === 'nuclear' ||
    fieldId.startsWith('nuclear-') ||
    c.startsWith('NUC-') ||
    c.startsWith('NFUL-') ||
    c.startsWith('RAD-') ||
    c.startsWith('FUS-')
  ) {
    return 'nuclear_reactor';
  }
  if (fieldId === 'renewable' || c.startsWith('REN-')) return 'wave_surface';
  if (
    fieldId.startsWith('pol-') ||
    fieldId.startsWith('law-') ||
    fieldId === 'econ-pure' ||
    fieldId === 'eng-econ' ||
    fieldId === 'mgmt-business' ||
    fieldId === 'accounting' ||
    fieldId === 'finance-banking' ||
    fieldId === 'psych-clinical' ||
    fieldId === 'sociology' ||
    fieldId === 'media-comm' ||
    fieldId === 'philosophy' ||
    fieldId === 'history' ||
    fieldId === 'literature-ling' ||
    fieldId.startsWith('art-') ||
    c.startsWith('POL-') ||
    c.startsWith('IR-') ||
    c.startsWith('LAW-') ||
    c.startsWith('ECN-') ||
    c.startsWith('MGT-') ||
    c.startsWith('ACC-') ||
    c.startsWith('FIN-') ||
    c.startsWith('PSY-') ||
    c.startsWith('SOC-') ||
    c.startsWith('PHI-') ||
    c.startsWith('HIS-') ||
    c.startsWith('LIT-')
  ) {
    return 'geopolitical_globe';
  }
  if (
    fieldId.startsWith('cs-') ||
    fieldId === 'data-sci' ||
    c.startsWith('CS-') ||
    c.startsWith('AI-') ||
    c.startsWith('DS-')
  ) {
    return 'neural_network';
  }
  if (
    fieldId.startsWith('chem-') ||
    fieldId.startsWith('med-') ||
    fieldId === 'bio-cell' ||
    fieldId === 'geology' ||
    fieldId === 'vet-med' ||
    fieldId === 'agri-agronomy' ||
    fieldId === 'food-sci' ||
    fieldId.startsWith('materials') ||
    fieldId === 'nano' ||
    fieldId === 'biotech' ||
    fieldId === 'polymer' ||
    c.startsWith('CHEM-') ||
    c.startsWith('CHM-') ||
    c.startsWith('BIOL-') ||
    c.startsWith('MED-') ||
    c.startsWith('PHAR-') ||
    c.startsWith('DENT-') ||
    c.startsWith('MAT-')
  ) {
    return 'crystal_lattice';
  }
  if (
    fieldId.startsWith('me-') ||
    fieldId.startsWith('ce-') ||
    fieldId.startsWith('aerospace-') ||
    fieldId === 'arch' ||
    fieldId === 'mining' ||
    fieldId === 'robotics' ||
    c.startsWith('ME-') ||
    c.startsWith('CE-') ||
    c.startsWith('AE-')
  ) {
    return 'mechanical_piston';
  }
  return 'electromagnetic';
}


export function getDeepEnrichmentForCourse(course: CourseItem): DeepEnrichmentBundle {
  const model3d = infer3DModelForCourse(course.fieldId, course.code);

  if (course.code.toUpperCase() === 'BME-301') {
    return {
      model3dType: model3d,
      historicalOriginFa:
        'پردازش سیگنال‌های زیستی از پیوند ابزارهای ثبت فعالیت الکتریکی بدن با روش‌های پردازش دیجیتال شکل می‌گیرد. در ECG، زمان‌بندی کمپلکس QRS به یافتن ضربان‌ها کمک می‌کند؛ در EEG، تحلیل طیفی توزیع توان را در باندهای فرکانسی بررسی می‌کند. حذف نویز باید به‌گونه‌ای انجام شود که ویژگی‌های مهم موج از بین نروند.',
      historicalOriginEn:
        'Biomedical signal processing connects instruments that record the body’s electrical activity with digital methods. In ECG, QRS timing helps locate beats; in EEG, spectral analysis examines how power is distributed across frequency bands. Noise reduction must preserve the waveform features needed for the intended analysis.',
      mathematicalProof: {
        theoremTitleFa: 'محاسبهٔ ضربان قلب از فاصلهٔ R–R در ECG دیجیتال',
        theoremTitleEn: 'Calculating Heart Rate from R–R Intervals in a Digital ECG',
        steps: [
          {
            labelFa: 'گام ۱ — تبدیل شمارهٔ نمونه به زمان',
            labelEn: 'Step 1 — Convert sample indices to time',
            textFa:
              'فرض کنید نرخ نمونه‌برداری ۲۵۰ نمونه بر ثانیه است و پس از آشکارسازی QRS، قله‌های R در نمونه‌های ۱۰۰، ۳۲۰ و ۵۵۱ دیده می‌شوند. زمان هر قله از تقسیم شمارهٔ نمونه بر نرخ نمونه‌برداری به‌دست می‌آید.',
            textEn:
              'Let the sampling rate be 250 samples per second. After QRS detection, suppose the R peaks occur at samples 100, 320, and 551. Divide each sample index by the sampling rate to obtain its time.',
            latex: String.raw`t_k=\frac{n_k}{F_s},\quad t_1=0.400\,\mathrm{s},\quad t_2=1.280\,\mathrm{s},\quad t_3=2.204\,\mathrm{s}`,
          },
          {
            labelFa: 'گام ۲ — محاسبهٔ فاصله‌های R–R',
            labelEn: 'Step 2 — Calculate the R–R intervals',
            textFa:
              'فاصلهٔ R–R برابر اختلاف دو شمارهٔ نمونهٔ پیاپی تقسیم بر نرخ نمونه‌برداری است؛ در این داده‌ها دو فاصله برابر ۰٫۸۸ و ۰٫۹۲۴ ثانیه‌اند.',
            textEn:
              'An R–R interval is the difference between consecutive R-peak sample indices divided by the sampling rate. These data give intervals of 0.880 s and 0.924 s.',
            latex: String.raw`RR_k=\frac{n_{k+1}-n_k}{F_s},\quad RR_1=\frac{320-100}{250}=0.880\,\mathrm{s},\quad RR_2=\frac{551-320}{250}=0.924\,\mathrm{s}`,
          },
          {
            labelFa: 'گام ۳ — تبدیل فاصله به ضربان در دقیقه',
            labelEn: 'Step 3 — Convert intervals to beats per minute',
            textFa:
              'برای هر فاصله، HR=۶۰/RR است؛ بنابراین ضربان‌های لحظه‌ای حدود ۶۸٫۱۸ و ۶۴٫۹۴ ضربه در دقیقه‌اند. میانگین روی کل بازه، دو چرخه در ۱٫۸۰۴ ثانیه است و حدود ۶۶٫۵۲ ضربه در دقیقه می‌شود.',
            textEn:
              'For each interval, HR = 60/RR, giving instantaneous rates of about 68.18 and 64.94 bpm. Across the full span, two cycles occur in 1.804 seconds, for an average of about 66.52 bpm.',
            latex: String.raw`HR_k=\frac{60}{RR_k},\quad HR_1\approx68.18,\quad HR_2\approx64.94,\quad HR_{\mathrm{mean}}=\frac{2\times60}{0.880+0.924}\approx66.52\,\mathrm{bpm}`,
          },
          {
            labelFa: 'گام ۴ — تفسیر درستِ فیلتر و سیگنال',
            labelEn: 'Step 4 — Interpret filtering and the signal correctly',
            textFa:
              'فیلتر ناچ فقط تداخل باریک‌باند برق شهر (معمولاً ۵۰ یا ۶۰ هرتز، بسته به کشور) را هدف می‌گیرد؛ آرتیفکت حرکت می‌تواند پهن‌باند یا کم‌فرکانس باشد و به اصلاح خط پایه یا روش‌های تطبیقی نیاز داشته باشد. پس از فیلتر، شکل موج و قله‌های R را بررسی کنید؛ محاسبهٔ ضربان به‌تنهایی تشخیص پزشکی نیست.',
            textEn:
              'A notch filter targets narrowband mains interference (typically 50 or 60 Hz, depending on the country); motion artifacts may be broadband or low-frequency and can require baseline correction or adaptive methods. Check waveform morphology and R peaks after filtering; a heart-rate calculation alone is not a medical diagnosis.',
            latex: String.raw`x[n]=s[n]+m[n]+e[n],\quad \text{preserve QRS morphology during filtering}`,
          },
        ],
      },
      formulaCheatSheet: [
        {
          nameFa: 'ضربان قلب از فاصلهٔ R–R',
          nameEn: 'Heart rate from an R–R interval',
          latex: String.raw`HR=\frac{60}{RR}`,
          conditionFa: 'اگر RR بر حسب ثانیه باشد، HR بر حسب ضربه در دقیقه است.',
          conditionEn: 'When RR is measured in seconds, HR is in beats per minute.',
        },
        {
          nameFa: 'فاصلهٔ زمانی از نمونه‌های ECG',
          nameEn: 'Interval from ECG sample indices',
          latex: String.raw`RR_k=\frac{n_{k+1}-n_k}{F_s}`,
          conditionFa: 'n شمارهٔ نمونه و Fs نرخ نمونه‌برداری بر حسب نمونه بر ثانیه است.',
          conditionEn: 'n is a sample index and Fs is the sampling rate in samples per second.',
        },
        {
          nameFa: 'فرکانس نایکوئیست برای تحلیل طیفی',
          nameEn: 'Nyquist frequency for spectral analysis',
          latex: String.raw`f_N=\frac{F_s}{2}`,
          conditionFa: 'برای جلوگیری از aliasing، پیش از نمونه‌برداری فیلتر ضد aliasing لازم است.',
          conditionEn: 'An anti-aliasing filter is needed before sampling to prevent aliasing.',
        },
        {
          nameFa: 'توان طیفی EEG',
          nameEn: 'EEG power spectrum',
          latex: String.raw`P(f)=|X(f)|^2`,
          conditionFa: 'برای بررسی توزیع توان مؤلفه‌های فرکانسی سیگنال EEG.',
          conditionEn: 'Used to examine how EEG signal power is distributed across frequencies.',
        },
      ],
      hardestExam: {
        sourceFa: 'تمرین آموزشیِ طراحی‌شده برای این صفحه؛ سؤال رسمی دانشگاهی نیست',
        sourceEn: 'Original teaching exercise for this page; not an official university exam question',
        difficultyBadgeFa: 'تمرین کاربردی · متوسط رو به پیشرفته',
        difficultyBadgeEn: 'Applied exercise · Intermediate to advanced',
        problemStatementFa:
          'یک ECG با نرخ نمونه‌برداری ۲۵۰ نمونه بر ثانیه ثبت شده است. پس از آشکارسازی QRS، شمارهٔ نمونهٔ قله‌های R برابر ۱۰۰، ۳۲۰ و ۵۵۱ است. (الف) دو فاصلهٔ R–R را حساب کنید. (ب) ضربان هر فاصله و میانگین ضربان در کل بازه را بیابید. (ج) توضیح دهید چرا فیلتر ناچ به‌تنهایی آرتیفکت حرکت را حذف نمی‌کند و یک احتیاط برای حفظ شکل موج بنویسید.',
        problemStatementEn:
          'An ECG is sampled at 250 samples per second. After QRS detection, the R peaks are at sample indices 100, 320, and 551. (a) Find both R–R intervals. (b) Find the rate for each interval and the average rate across the full span. (c) Explain why a notch filter alone does not remove motion artifacts and give one precaution for preserving waveform morphology.',
        problemFormulaLatex: String.raw`RR_k=\frac{n_{k+1}-n_k}{F_s},\qquad HR_k=\frac{60}{RR_k}`,
        steps: [
          {
            stepNumber: 1,
            titleFa: 'گام ۱: محاسبهٔ فاصله‌های R–R',
            titleEn: 'Step 1: Calculate the R–R intervals',
            explanationFa:
              'اختلاف نمونه‌ها را بر ۲۵۰ تقسیم کنید؛ ۲۲۰ نمونه برای فاصلهٔ اول و ۲۳۱ نمونه برای فاصلهٔ دوم داریم.',
            explanationEn:
              'Divide each sample-index difference by 250: the first interval spans 220 samples and the second spans 231 samples.',
            mathLatex: String.raw`RR_1=\frac{320-100}{250}=0.880\,\mathrm{s},\qquad RR_2=\frac{551-320}{250}=0.924\,\mathrm{s}`,
          },
          {
            stepNumber: 2,
            titleFa: 'گام ۲: ضربان هر فاصله',
            titleEn: 'Step 2: Rate for each interval',
            explanationFa:
              'فرمول HR=۶۰/RR را جداگانه برای هر فاصله به‌کار ببرید؛ کوتاه‌تر بودن فاصلهٔ اول به ضربان لحظه‌ای بالاتر می‌انجامد.',
            explanationEn:
              'Apply HR = 60/RR to each interval. The shorter first interval corresponds to the higher instantaneous rate.',
            mathLatex: String.raw`HR_1=\frac{60}{0.880}\approx68.18\,\mathrm{bpm},\qquad HR_2=\frac{60}{0.924}\approx64.94\,\mathrm{bpm}`,
          },
          {
            stepNumber: 3,
            titleFa: 'گام ۳: میانگین روی کل بازه',
            titleEn: 'Step 3: Average over the full span',
            explanationFa:
              'از نخستین تا سومین قله دو چرخه در ۱٫۸۰۴ ثانیه رخ داده است؛ پس میانگین برابر تعداد چرخه‌ها تقسیم بر زمان کل، ضربدر ۶۰ است.',
            explanationEn:
              'From the first to the third peak, two cycles occur over 1.804 seconds. The average rate is the number of cycles divided by elapsed time, multiplied by 60.',
            mathLatex: String.raw`HR_{\mathrm{mean}}=\frac{2}{0.880+0.924}\times60\approx66.52\,\mathrm{bpm}`,
          },
          {
            stepNumber: 4,
            titleFa: 'گام ۴: دام پردازشی و احتیاط',
            titleEn: 'Step 4: Signal-processing pitfall and precaution',
            explanationFa:
              'فیلتر ناچ، مؤلفهٔ باریکِ ۵۰/۶۰ هرتز برق شهر را کم می‌کند، نه همهٔ حرکت‌های بدن را. برای آرتیفکت حرکت باید روش مناسبِ خط پایه یا تطبیقی را با توجه به کاربرد انتخاب کرد و پس از فیلتر مطمئن شد شکل QRS و محل قله‌ها مخدوش نشده است.',
            explanationEn:
              'A notch filter suppresses narrowband 50/60 Hz mains interference, not all body motion. Choose baseline or adaptive methods for motion artifacts according to the use case, then verify that filtering has not distorted QRS morphology or peak locations.',
            mathLatex: String.raw`x[n]=s[n]+m[n]+e[n],\quad \text{check QRS morphology after filtering}`,
          },
        ],
      },
    };
  }

  // Educational content must follow the course record, not the illustration model.
  // The old model-keyed bundles caused unrelated RLC, beam, XRD, attention, reactor,
  // and geopolitics material to appear across otherwise unrelated courses.
  const topicFa = course.topicsFa?.[0] || course.titleFa;
  const topicEn = course.topicsEn?.[0] || course.titleEn;
  const topicsFa = course.topicsFa?.filter(Boolean).join('، ') || course.titleFa;
  const topicsEn = course.topicsEn?.filter(Boolean).join(', ') || course.titleEn;
  const formula = course.keyFormula?.trim() || '';
  const levelFa = course.difficulty === 'advanced' ? 'پیشرفته' : course.difficulty === 'introductory' ? 'مقدماتی' : 'میانی';
  const levelEn = course.difficulty === 'advanced' ? 'Advanced' : course.difficulty === 'introductory' ? 'Introductory' : 'Intermediate';

  return {
    model3dType: model3d,
    historicalOriginFa: `چارچوب این صفحه از عنوان «${course.titleFa}» و سرفصل‌های ثبت‌شدهٔ آن—${topicsFa}—گرفته شده است. این توضیح آموزشی است و به دانشگاه، استاد یا آزمون رسمی خاصی نسبت داده نمی‌شود.`,
    historicalOriginEn: `This lesson overview follows the recorded title and topics of ${course.titleEn}: ${topicsEn}. It is original educational copy, not an attribution to a university, instructor, or official exam.`,
    mathematicalProof: {
      theoremTitleFa: `صورت‌بندی و کاربرد رابطهٔ کلیدی در «${topicFa}»`,
      theoremTitleEn: `Formulating and Applying the Key Relation in ${topicEn}`,
      steps: [
        {
          labelFa: 'گام ۱ — تعیین موضوع و داده‌های مسئله',
          labelEn: 'Step 1 — Identify the topic and given information',
          textFa: `مسئله را به سرفصل «${topicFa}» در درس «${course.titleFa}» محدود کنید. کمیت‌های معلوم، مجهول و شرایطی را که در صورت مسئله آمده‌اند، جداگانه بنویسید؛ فرض تازه‌ای به مسئله اضافه نکنید.`,
          textEn: `Keep the problem within “${topicEn}” in ${course.titleEn}. List the givens, unknowns, and stated conditions separately; do not add assumptions that are not in the prompt.`,
          latex: formula,
        },
        {
          labelFa: 'گام ۲ — تفسیر رابطه با نمادگذاری همان درس',
          labelEn: 'Step 2 — Interpret the relation using course notation',
          textFa: `رابطهٔ کلیدی ثبت‌شده برای این درس را با تعریف نمادها و دامنهٔ اعتبار آن در صورت مسئله تطبیق دهید. معنی متغیرها را از متن و قراردادهای همین مبحث تعیین کنید، نه از یک درس دیگر.`,
          textEn: `Match the course’s recorded key relation to the variable definitions and validity conditions stated in the problem. Interpret symbols from this topic’s notation rather than importing conventions from another subject.`,
          latex: formula,
        },
        {
          labelFa: 'گام ۳ — حل و بررسی سازگاری',
          labelEn: 'Step 3 — Solve and check consistency',
          textFa: `رابطه را برای مجهول موردنظر بازآرایی کنید، داده‌های مسئله را جای‌گذاری کنید و نتیجه را با واحدها، قیود یا معیارهای کیفیِ ذکرشده در همان مبحث بسنجید. اگر داده‌ای برای محاسبه لازم است اما در صورت مسئله وجود ندارد، پاسخ عددی یکتا ادعا نکنید.`,
          textEn: `Rearrange the relation for the requested unknown, substitute the problem’s data, and check the result against units, constraints, or qualitative criteria from the topic. If required data are missing, do not claim a unique numerical answer.`,
          latex: formula,
        },
      ],
    },
    formulaCheatSheet: formula
      ? [
          {
            nameFa: `رابطهٔ کلیدی درس — ${topicFa}`,
            nameEn: `Course key relation — ${topicEn}`,
            latex: formula,
            conditionFa: `از این رابطه در چارچوب مبحث «${topicFa}» و با تعریف نمادها و فرض‌های داده‌شده در مسئله استفاده کنید.`,
            conditionEn: `Use this relation within “${topicEn},” with symbols and assumptions defined by the problem.`,
          },
        ]
      : [],
    hardestExam: {
      sourceFa: 'تمرین باز و تألیفی بر پایهٔ سرفصل همین درس؛ نه آزمون رسمی است و نه سؤال نقل‌شده، و پاسخ عددی به داده‌هایی بستگی دارد که در صورت مسئله تعریف می‌کنید.',
      sourceEn: 'Original open-ended exercise based on this course’s topics; not an official or quoted exam. Numerical results depend on the data defined in the problem.',
      difficultyBadgeFa: `تمرین ساخت‌وکاربست · سطح ${levelFa}`,
      difficultyBadgeEn: `Construct-and-apply exercise · ${levelEn}`,
      problemStatementFa: `برای مبحث «${topicFa}» در درس «${course.titleFa}»، یک نمونهٔ کاربردی کوچک طراحی کنید و رابطهٔ کلیدی زیر را به کار ببرید. (الف) سناریو و داده‌های لازم را با تعریف روشن نمادها و واحدها بنویسید. (ب) داده‌های معلوم، مجهول و فرض‌های مسئله را مشخص کنید. (ج) رابطه را برای مجهول بازآرایی و با داده‌هایی که در بخش (الف) تعیین کرده‌اید حل کنید. (د) واحدها، قیود و معنای نتیجه را در چارچوب همین مبحث بررسی کنید.`,
      problemStatementEn: `Design a small applied case for “${topicEn}” in ${course.titleEn} and use the course’s key relation. (a) State the scenario and the data needed, with clear symbol definitions and units. (b) Identify the givens, unknown, and assumptions. (c) Rearrange the relation and solve using the data you specified in (a). (d) Check units, constraints, and the meaning of the result within this topic.`,
      problemFormulaLatex: formula,
      steps: [
        {
          stepNumber: 1,
          titleFa: 'گام ۱: ساختن یک نمونهٔ مشخص',
          titleEn: 'Step 1: Define a concrete case',
          explanationFa: `یک نمونهٔ کوچک از «${topicFa}» انتخاب کنید و فقط داده‌های لازم برای رابطهٔ درس را با واحد یا تعریف روشن بنویسید. این تمرین باز است؛ بنابراین مقدارهای انتخابی را صریح اعلام کنید تا پاسخ قابل بازبینی باشد.`,
          explanationEn: `Choose a small case from “${topicEn}” and state only the data needed by the course relation, with clear units or definitions. This is open-ended, so write your chosen values explicitly to make the answer checkable.`,
          mathLatex: formula,
        },
        {
          stepNumber: 2,
          titleFa: 'گام ۲: تطبیق نمادها و فرض‌ها',
          titleEn: 'Step 2: Match symbols and assumptions',
          explanationFa: 'برای هر نماد در رابطه، کمیت متناظر و واحد یا تعریف آن را از نمونهٔ خود تعیین کنید. سپس بررسی کنید که فرض‌های به‌کارگیری رابطه برقرار باشند.',
          explanationEn: 'For each symbol, identify its corresponding quantity and unit or definition from your case. Check that the relation’s assumptions hold.',
          mathLatex: formula,
        },
        {
          stepNumber: 3,
          titleFa: 'گام ۳: بازآرایی و محاسبه',
          titleEn: 'Step 3: Rearrange and calculate',
          explanationFa: 'رابطه را نسبت به مجهول حل کنید و داده‌هایی را که در گام ۱ تعریف کردید جای‌گذاری کنید. محاسبه را مرحله‌به‌مرحله بنویسید تا هر تبدیل جبری قابل بررسی باشد.',
          explanationEn: 'Solve the relation for the unknown and substitute the data you defined in Step 1. Show each algebraic step so the calculation can be checked.',
          mathLatex: formula,
        },
        {
          stepNumber: 4,
          titleFa: 'گام ۴: تفسیر و کنترل پاسخ',
          titleEn: 'Step 4: Interpret and validate the answer',
          explanationFa: `واحدها، قیود مسئله و معنای نتیجه در مبحث «${topicFa}» را کنترل کنید. اگر اطلاعات کافی برای نتیجهٔ عددی وجود ندارد، پاسخ را به‌صورت رابطهٔ نمادین گزارش کنید و دادهٔ مفقود را مشخص کنید.`,
          explanationEn: `Check units, problem constraints, and what the result means for “${topicEn}.” If the prompt lacks enough data for a numerical result, report the symbolic result and identify the missing information.`,
          mathLatex: formula,
        },
      ],
    },
  };
}
