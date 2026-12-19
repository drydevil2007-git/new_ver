'use client';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  X,
  Baby,
  BookOpen,
  Briefcase,
  Video,
  Play,
  Sparkles,
  BrainCircuit,
  Layers,
  GitBranch,
  Wrench,
  Box,
  ScrollText,
  Swords,
  ChevronRight,
  Eye,
  RotateCcw,
  AlertTriangle,
  GraduationCap,
  Search,
  ExternalLink,
  Globe,
  Plus,
  Download,
  FileText,
  Check,
  Trash2,
  Library,
  Volume2,
  VolumeX,
  Copy,
  Award,
  HelpCircle,
  CheckCircle2,
} from 'lucide-react';
import { ENGINEERING_FIELDS } from '../data/coursesData';
import { getCourseRichDetail } from '../data/reelsAndCourseDetails';
import { CourseItem, Lang, ScientificResourceItem } from '../types/app';
import { LatexBlock } from './MathRenderer';
import { EngineeringConcept3DViewer } from './EngineeringConcept3DViewer';
import { ACADEMIC_PLATFORMS, LiveAcademicSearchResult, searchLiveAcademicSources } from '../lib/academicSources';

export type CourseDetailTab =
  | 'child5'
  | 'model3d'
  | 'deep'
  | 'exam'
  | 'syllabus'
  | 'papers'
  | 'industry'
  | 'videos';

interface CourseDetailModalProps {
  lang: Lang;
  course: CourseItem;
  allCourses: CourseItem[];
  initialTab?: CourseDetailTab;
  onClose: () => void;
  onSelectCourse: (course: CourseItem) => void;
  onWatchReel: (course: CourseItem) => void;
  onAskFeynman: (topic: string) => void;
  onStartQuiz: (topic: string) => void;
  onGenerateFlashcards: (topic: string) => void;
}

export const CourseDetailModal: React.FC<CourseDetailModalProps> = ({
  lang,
  course,
  allCourses,
  initialTab = 'child5',
  onClose,
  onSelectCourse,
  onWatchReel,
  onAskFeynman,
  onStartQuiz,
  onGenerateFlashcards,
}) => {
  const [activeTab, setActiveTab] = useState<CourseDetailTab>(initialTab);
  const [revealedSteps, setRevealedSteps] = useState<number>(1);
  const [paperSearchQuery, setPaperSearchQuery] = useState(course.titleEn || course.titleFa);
  const [doiInput, setDoiInput] = useState('');
  const [liveSearchLoading, setLiveSearchLoading] = useState(false);
  const [liveSearchResult, setLiveSearchResult] = useState<LiveAcademicSearchResult | null>(null);
  const [customResources, setCustomResources] = useState<ScientificResourceItem[]>([]);
  const [showAddResourceModal, setShowAddResourceModal] = useState(false);
  const [newResType, setNewResType] = useState<'book' | 'paper'>('book');
  const [newResTitleFa, setNewResTitleFa] = useState('');
  const [newResTitleEn, setNewResTitleEn] = useState('');
  const [newResAuthors, setNewResAuthors] = useState('');
  const [newResEdition, setNewResEdition] = useState('');
  const [newResYear, setNewResYear] = useState('2023');
  const [newResSummary, setNewResSummary] = useState('');
  const [newResUrl, setNewResUrl] = useState('');
  const [newResPlatform, setNewResPlatform] = useState<ScientificResourceItem['platform']>('LibGen');
  const [newResDoi, setNewResDoi] = useState('');

  // Audio Narrator State for Feynman Analogy
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const speechUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Active Recall Micro-Drill State
  const [drillAnswers, setDrillAnswers] = useState<Record<number, number>>({});
  const [drillSubmitted, setDrillSubmitted] = useState(false);

  // Formula Cheat Sheet Copy State
  const [copiedCheatSheet, setCopiedCheatSheet] = useState(false);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab, course.id]);

  useEffect(() => {
    setRevealedSteps(1);
    setPaperSearchQuery(course.titleEn || course.titleFa);
    setDoiInput('');
    setDrillAnswers({});
    setDrillSubmitted(false);
    setIsPlayingAudio(false);
    try {
      const saved = localStorage.getItem(`dy_custom_resources_${course.id}`);
      setCustomResources(saved ? JSON.parse(saved) : []);
    } catch {
      setCustomResources([]);
    }
  }, [course.id]);

  // Stop active speech on unmount, tab change or course change
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [course.id, activeTab]);

  const handleToggleAudio = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (isPlayingAudio) {
      window.speechSynthesis.cancel();
      setIsPlayingAudio(false);
      return;
    }
    window.speechSynthesis.cancel();
    const text = lang === 'fa' ? detail.feynmanChild5Fa : detail.feynmanChild5En;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang === 'fa' ? 'fa-IR' : 'en-US';
    utterance.rate = 0.95;
    utterance.onend = () => setIsPlayingAudio(false);
    utterance.onerror = () => setIsPlayingAudio(false);
    speechUtteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
    setIsPlayingAudio(true);
  };

  const handleCopyCheatSheet = () => {
    const formulasText = [
      `# ${course.code} - ${lang === 'fa' ? course.titleFa : course.titleEn}`,
      `## ${lang === 'fa' ? 'فرمول بنیادین' : 'Governing Equation'}:`,
      `$$${course.keyFormula}$$`,
      '',
      `## ${lang === 'fa' ? 'فرمول‌های کلیدی شب امتحان' : 'Key Exam Formulas'}:`,
      ...detail.formulaCheatSheet.map(
        (f, idx) =>
          `### ${idx + 1}. ${lang === 'fa' ? f.nameFa : f.nameEn}\n$$${f.latex}$$\n> ${lang === 'fa' ? f.conditionFa : f.conditionEn}\n`
      ),
    ].join('\n');

    navigator.clipboard
      .writeText(formulasText)
      .then(() => {
        setCopiedCheatSheet(true);
        setTimeout(() => setCopiedCheatSheet(false), 2200);
      })
      .catch(() => {});
  };

  const drillQuestions = useMemo(() => {
    const title = lang === 'fa' ? course.titleFa : course.titleEn;
    const topic0 = (lang === 'fa' ? course.topicsFa[0] : course.topicsEn[0]) || title;
    const topic1 = (lang === 'fa' ? course.topicsFa[1] : course.topicsEn[1]) || title;

    return [
      {
        id: 1,
        question:
          lang === 'fa'
            ? `در درس «${title}»، رابطه بنیادین ${course.keyFormula} بیانگر کدام اصل تحلیلی است؟`
            : `In "${title}", what core physical intuition does the equation represent?`,
        options: [
          lang === 'fa'
            ? 'تعادل انرژی یا رابطه پایستاری سیستم در شرایط پایدار'
            : 'Conservation of energy or dynamic equilibrium under steady state',
          lang === 'fa'
            ? 'تنها یک ضریب تقریبی بدون پایه تحلیلی'
            : 'Merely an empirical constant with no analytical foundation',
          lang === 'fa'
            ? 'یک توزیع آماری نامرتبط با رفتار درونی اجزا'
            : 'An uncorrelated statistical distribution',
        ],
        correctIndex: 0,
        explanation:
          lang === 'fa'
            ? `روابط بنیادین در ${title} از اصل بقا (ماده، انرژی یا بار) مشتق می‌شوند و اساس تحلیل کل مبحث هستند.`
            : `Core equations in ${title} derive directly from fundamental conservation laws.`,
      },
      {
        id: 2,
        question:
          lang === 'fa'
            ? `هنگام حل مسئله در مبحث «${topic0}»، کدام راهبرد مانع از خطای رایج امتحانی می‌شود؟`
            : `When tackling problems in "${topic0}", what strategy prevents common errors?`,
        options: [
          lang === 'fa'
            ? 'حفظ کردن فرمول نهایی بدون بررسی شرایط مرزی'
            : 'Memorizing final answers without checking boundary constraints',
          lang === 'fa'
            ? 'تعیین فرضیات اولیه، رسم دیاگرام و شفاف‌سازی شرایط مرزی'
            : 'Establishing assumptions, drawing diagrams, and verifying boundary conditions',
          lang === 'fa'
            ? 'جایگذاری سریع اعداد بدون همگن‌سازی واحدها'
            : 'Rushing numeric substitution without verifying units',
        ],
        correctIndex: 1,
        explanation:
          lang === 'fa'
            ? 'اولین گام در موفقیت امتحانات مهندسی، تجسم فیزیکی مسئله و تعیین دقیق شرایط مرزی است.'
            : 'Formulating boundary conditions and visualizing the physical setup prevents 90% of exam errors.',
      },
      {
        id: 3,
        question:
          lang === 'fa'
            ? `در مبحث «${topic1}»، بررسی رفتارهای حدی (Boundary/Limit Cases) چه مزیتی دارد؟`
            : `In "${topic1}", why is analyzing limiting/boundary cases critical?`,
        options: [
          lang === 'fa'
            ? 'صحت فرمول‌بندی و پایداری حل در شرایط کمینه و بیشینه را تضمین می‌کند'
            : 'It validates model consistency and stability under extreme bounds',
          lang === 'fa'
            ? 'هیچ کاربردی ندارد و صرفاً مراحل محاسباتی را طولانی می‌کند'
            : 'It provides no real insight and only adds overhead',
          lang === 'fa'
            ? 'تمام متغیرهای فیزیکی مسئله را صفر می‌کند'
            : 'It forces all state variables to zero',
        ],
        correctIndex: 0,
        explanation:
          lang === 'fa'
            ? 'بررسی حالت‌های حدی سریع‌ترین راه اعتبارسنجی فرمول‌ها در تست‌ها و امتحانات تحلیلی است.'
            : 'Checking asymptotic behavior is the quickest way to verify analytical derivations.',
      },
    ];
  }, [course, lang]);

  const drillScore = useMemo(() => {
    return drillQuestions.reduce((acc, q, idx) => {
      return drillAnswers[idx] === q.correctIndex ? acc + 1 : acc;
    }, 0);
  }, [drillQuestions, drillAnswers]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleLiveAcademicSearch = async (queryOverride?: string) => {
    const q = (queryOverride ?? paperSearchQuery).trim();
    if (!q) return;
    setLiveSearchLoading(true);
    try {
      const res = await searchLiveAcademicSources(q, lang);
      setLiveSearchResult(res);
    } finally {
      setLiveSearchLoading(false);
    }
  };

  useEffect(() => {
    setLiveSearchResult(null);
  }, [course.id]);

  const handleSaveResource = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newResTitleFa.trim() && !newResTitleEn.trim()) return;

    const item: ScientificResourceItem = {
      id: `res-user-${Date.now()}`,
      type: newResType,
      titleFa: newResTitleFa.trim() || newResTitleEn.trim(),
      titleEn: newResTitleEn.trim() || newResTitleFa.trim(),
      authors: newResAuthors.trim() || (lang === 'fa' ? 'نویسنده مرجع' : 'Author'),
      editionOrJournal: newResEdition.trim() || (newResType === 'book' ? 'ویرایش جدید' : 'ژورنال علمی'),
      year: newResYear.trim() || '2024',
      summaryFa: newResSummary.trim() || (lang === 'fa' ? 'منبع تکمیلی و مرجع درس' : 'Course reference material'),
      summaryEn: newResSummary.trim() || 'Course reference material',
      doi: newResDoi.trim() || undefined,
      downloadUrl:
        newResUrl.trim() ||
        (newResPlatform === 'LibGen'
          ? `https://libgen.rs/search.php?req=${encodeURIComponent(newResTitleEn || newResTitleFa)}`
          : `https://core.ac.uk/search?q=${encodeURIComponent(newResTitleEn || newResTitleFa)}`),
      platform: newResPlatform,
      isLegalOpenAccess: newResPlatform !== 'LibGen',
    };

    const next = [item, ...customResources];
    setCustomResources(next);
    try {
      localStorage.setItem(`dy_custom_resources_${course.id}`, JSON.stringify(next));
    } catch {
      // ignore
    }

    setShowAddResourceModal(false);
    setNewResTitleFa('');
    setNewResTitleEn('');
    setNewResAuthors('');
    setNewResEdition('');
    setNewResSummary('');
    setNewResUrl('');
    setNewResDoi('');
  };

  const handleDeleteCustomResource = (id: string) => {
    const next = customResources.filter((r) => r.id !== id);
    setCustomResources(next);
    try {
      localStorage.setItem(`dy_custom_resources_${course.id}`, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const field = useMemo(
    () => ENGINEERING_FIELDS.find((f) => f.id === course.fieldId),
    [course.fieldId]
  );

  const detail = useMemo(() => getCourseRichDetail(course, allCourses), [course, allCourses]);

  const allResources = useMemo(() => {
    return [...customResources, ...(detail.curatedResources || [])];
  }, [customResources, detail.curatedResources]);

  const diffLabel =
    course.difficulty === 'introductory'
      ? lang === 'fa' ? 'پایه' : 'Introductory'
      : course.difficulty === 'intermediate'
      ? lang === 'fa' ? 'تخصصی' : 'Intermediate'
      : lang === 'fa' ? 'پیشرفته' : 'Advanced';

  const tabs: Array<{
    id: CourseDetailTab;
    icon: React.ComponentType<{ className?: string }>;
    fa: string;
    en: string;
  }> = [
    { id: 'child5', icon: Baby, fa: 'توضیح ۵ سالگی', en: '5yo Analogy' },
    { id: 'model3d', icon: Box, fa: 'مدل سه‌بعدی تعاملی', en: '3D Model' },
    { id: 'deep', icon: ScrollText, fa: 'اثبات، تاریخچه و فرمول‌نامه', en: 'Proofs & Cheat Sheet' },
    { id: 'exam', icon: Swords, fa: 'غول مرحله آخر (امتحان)', en: 'Hardest Exam' },
    { id: 'syllabus', icon: BookOpen, fa: 'سرفصل‌ها و نقشه راه', en: 'Syllabus & Path' },
    { id: 'papers', icon: GraduationCap, fa: 'مقالات و کتب مرجع', en: 'Papers & Books' },
    { id: 'industry', icon: Briefcase, fa: 'صنعت و بازار کار', en: 'Industry & Jobs' },
    { id: 'videos', icon: Video, fa: 'ویدیوهای منتخب', en: 'Lectures' },
  ];

  return (
    <div onClick={onClose} className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xl flex items-center justify-center p-2 sm:p-5">
      <div onClick={(e) => e.stopPropagation()} className="glass-surface bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl rounded-3xl max-w-4xl w-full max-h-[92vh] overflow-y-auto p-5 sm:p-8 space-y-6 border border-white/60 dark:border-white/10 shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-mono font-bold text-sky-600 dark:text-sky-400">{course.code}</span>
              <span aria-hidden="true">·</span>
              <span>{lang === 'fa' ? field?.nameFa : field?.nameEn}</span>
              <span aria-hidden="true">·</span>
              <span>{diffLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {course.credits} {lang === 'fa' ? 'واحد' : 'Credits'}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
              {lang === 'fa' ? course.titleFa : course.titleEn}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'fa' ? 'بستن' : 'Close'}
            className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Core Formula + Quick Watch Reel Banner */}
        <div className="rounded-2xl bg-slate-100/90 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
              {lang === 'fa' ? 'فرمول بنیادین درس' : 'Core Governing Equation'}
            </div>
            <LatexBlock math={course.keyFormula} displayMode={true} className="text-sm text-slate-900 dark:text-white my-0" />
          </div>

          <button
            type="button"
            onClick={() => onWatchReel(course)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>{lang === 'fa' ? 'مشاهده ریلز ۳۰ ثانیه‌ای' : 'Watch 30s Reel'}</span>
          </button>
        </div>

        {/* 7-Section Detail Segmented Bar */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800/80 overflow-x-auto no-scrollbar">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{lang === 'fa' ? t.fa : t.en}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: 5-Year-Old Feynman Analogy */}
        {activeTab === 'child5' && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-amber-50/75 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-800 dark:text-amber-300">
                  <Baby className="w-4 h-4" />
                  <span>
                    {lang === 'fa'
                      ? 'اگر بخواهیم به زبان یک کودک ۵ ساله توضیح دهیم:'
                      : 'Explained to a Curious 5-Year-Old:'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleToggleAudio}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    isPlayingAudio
                      ? 'bg-amber-600 text-white animate-pulse'
                      : 'bg-amber-200/80 hover:bg-amber-300 dark:bg-amber-900/60 dark:hover:bg-amber-800 text-amber-900 dark:text-amber-100'
                  }`}
                  aria-label={lang === 'fa' ? 'پخش صوتی توضیح فاینمن' : 'Listen to Feynman Narration'}
                >
                  {isPlayingAudio ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  <span>
                    {isPlayingAudio
                      ? lang === 'fa'
                        ? 'توقف صوت'
                        : 'Stop Audio'
                      : lang === 'fa'
                      ? 'روایت صوتی فاینمن'
                      : 'Listen Narration'}
                  </span>
                </button>
              </div>
              <p className="text-sm sm:text-base text-slate-800 dark:text-slate-100 leading-relaxed">
                {lang === 'fa' ? detail.feynmanChild5Fa : detail.feynmanChild5En}
              </p>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
                {lang === 'fa' ? 'مباحث کلیدی که در این درس مسلط می‌شوید:' : 'Core Topics Mastered:'}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(lang === 'fa' ? course.topicsFa : course.topicsEn).map((tp, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60 p-3 text-xs font-semibold text-slate-800 dark:text-slate-200"
                  >
                    <span className="font-mono text-sky-600 dark:text-sky-400 me-1.5">0{idx + 1}.</span>
                    {tp}
                  </div>
                ))}
              </div>
            </div>

            {/* Active Recall / Concept Micro-Drill */}
            <div className="rounded-2xl border border-sky-200 dark:border-sky-800/80 bg-sky-50/60 dark:bg-sky-950/30 p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-sky-950 dark:text-sky-200">
                  <Award className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                  <span>
                    {lang === 'fa'
                      ? 'آزمونک سریع یادآوری فعال و تثبیت مفهوم (Active Recall Drill)'
                      : 'Active Recall & Intuition Mastery Drill'}
                  </span>
                </div>
                {drillSubmitted ? (
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-sky-200/80 dark:bg-sky-900 text-sky-900 dark:text-sky-100 font-mono">
                      {lang === 'fa'
                        ? `تسلط: ${Math.round((drillScore / 3) * 100)}% (${drillScore}/3)`
                        : `Score: ${Math.round((drillScore / 3) * 100)}% (${drillScore}/3)`}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setDrillAnswers({});
                        setDrillSubmitted(false);
                      }}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-700 dark:text-sky-300 hover:underline cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>{lang === 'fa' ? 'آزمون مجدد' : 'Retry'}</span>
                    </button>
                  </div>
                ) : (
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {lang === 'fa' ? '۳ پرسش مفهومی برای سنجش یادگیری' : '3 conceptual checkpoints'}
                  </span>
                )}
              </div>

              <div className="space-y-3">
                {drillQuestions.map((q, qIdx) => {
                  const selected = drillAnswers[qIdx];
                  const hasAnswered = selected !== undefined;
                  const isCorrect = selected === q.correctIndex;
                  return (
                    <div
                      key={q.id}
                      className="rounded-xl border border-white dark:border-slate-800 bg-white/80 dark:bg-slate-900/70 p-3.5 space-y-2.5 shadow-xs"
                    >
                      <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-snug">
                        <span className="text-sky-600 dark:text-sky-400 font-mono me-1.5">{qIdx + 1}.</span>
                        {q.question}
                      </div>
                      <div className="space-y-1.5">
                        {q.options.map((opt, oIdx) => {
                          const isOptionSelected = selected === oIdx;
                          let btnStyle =
                            'border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-950/50 text-slate-700 dark:text-slate-200 hover:border-sky-400';
                          if (hasAnswered) {
                            if (oIdx === q.correctIndex) {
                              btnStyle =
                                'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 font-semibold';
                            } else if (isOptionSelected) {
                              btnStyle =
                                'border-rose-400 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200 line-through';
                            }
                          }
                          return (
                            <button
                              key={oIdx}
                              type="button"
                              onClick={() => {
                                setDrillAnswers((prev) => {
                                  const next = { ...prev, [qIdx]: oIdx };
                                  if (Object.keys(next).length === drillQuestions.length) {
                                    setDrillSubmitted(true);
                                  }
                                  return next;
                                });
                              }}
                              className={`w-full text-start px-3 py-2 rounded-lg border text-xs leading-relaxed transition-all cursor-pointer flex items-center justify-between gap-2 ${btnStyle}`}
                            >
                              <span>{opt}</span>
                              {hasAnswered && oIdx === q.correctIndex && (
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                      {hasAnswered && (
                        <div
                          className={`text-[11px] leading-relaxed p-2 rounded-lg ${
                            isCorrect
                              ? 'bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
                              : 'bg-amber-500/10 text-amber-900 dark:text-amber-200'
                          }`}
                        >
                          <span className="font-bold me-1">
                            {isCorrect
                              ? lang === 'fa'
                                ? '✓ درک کاملاً درست:'
                                : '✓ Spot-on intuition:'
                              : lang === 'fa'
                              ? 'نکته یادگیری:'
                              : 'Learning note:'}
                          </span>
                          {q.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Interactive 3D Visual Model */}
        {activeTab === 'model3d' && (
          <div className="space-y-3">
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {lang === 'fa'
                ? 'با کشیدن ماوس مدل را بچرخانید، با اسکرول بزرگنمایی کنید و روی پین‌های شماره‌دار سه‌بعدی کلیک کنید تا توضیح و فرمول هر بخش را ببینید.'
                : 'Drag to orbit, scroll to zoom, and click numbered 3D hotspot pins to inspect each engineering component and equation.'}
            </p>
            <EngineeringConcept3DViewer
              lang={lang}
              initialModelType={detail.model3dType}
              heightClass="h-[340px] sm:h-[420px]"
              allowModelSwitch={true}
              courseExample={detail.example3d}
            />
          </div>
        )}

        {/* TAB 3: Mathematical Proof, Historical Origin & Formula Cheat Sheet */}
        {activeTab === 'deep' && (
          <div className="space-y-6">
            {/* Historical Origins */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 p-5 space-y-2">
              <div className="text-xs font-bold text-sky-700 dark:text-sky-400">
                {lang === 'fa' ? 'ریشه‌های تاریخی و تکامل علمی نظریه' : 'Historical Origins & Scientific Evolution'}
              </div>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                {lang === 'fa' ? detail.historicalOriginFa : detail.historicalOriginEn}
              </p>
            </div>

            {/* Complete Mathematical Proof */}
            <div className="space-y-3">
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                {lang === 'fa'
                  ? detail.mathematicalProof.theoremTitleFa
                  : detail.mathematicalProof.theoremTitleEn}
              </h3>

              <div className="space-y-3">
                {detail.mathematicalProof.steps.map((st, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/60 p-4 space-y-2.5"
                  >
                    <div className="text-xs font-bold text-sky-700 dark:text-sky-400">
                      {lang === 'fa' ? st.labelFa : st.labelEn}
                    </div>
                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                      {lang === 'fa' ? st.textFa : st.textEn}
                    </p>
                    <div className="rounded-xl bg-slate-100/90 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 px-3 py-2">
                      <LatexBlock math={st.latex} displayMode={true} className="text-xs sm:text-sm my-0" />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Extensive Formula Cheat Sheet */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                  {lang === 'fa' ? 'فرمول‌نامه جامع و شیت مرور شب امتحان' : 'Comprehensive Formula Cheat Sheet'}
                </h3>
                <button
                  type="button"
                  onClick={handleCopyCheatSheet}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-200/80 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-bold text-slate-800 dark:text-slate-200 transition-colors cursor-pointer"
                  aria-label={lang === 'fa' ? 'کپی تمام فرمول‌ها در کلیپ‌بورد' : 'Copy All Formulas to Clipboard'}
                >
                  {copiedCheatSheet ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {copiedCheatSheet
                      ? lang === 'fa'
                        ? 'فرمول‌ها کپی شد!'
                        : 'Copied!'
                      : lang === 'fa'
                      ? 'کپی کل فرمول‌ها'
                      : 'Copy All Formulas'}
                  </span>
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {detail.formulaCheatSheet.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/75 dark:bg-slate-900/60 p-4 space-y-2"
                  >
                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                      {lang === 'fa' ? item.nameFa : item.nameEn}
                    </div>
                    <div className="rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-2">
                      <LatexBlock math={item.latex} displayMode={true} className="text-xs my-0" />
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {lang === 'fa' ? item.conditionFa : item.conditionEn}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: Course-aligned authored exercise + step-by-step solver */}
        {activeTab === 'exam' && (
          <div className="space-y-5">
            <div className="rounded-2xl border border-rose-300/70 dark:border-rose-700/60 bg-rose-50/65 dark:bg-rose-950/25 p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 font-extrabold text-rose-700 dark:text-rose-300">
                  <Swords className="w-4 h-4" />
                  <span>
                    {lang === 'fa'
                      ? course.code.toUpperCase() === 'BME-301'
                        ? 'تمرین کاربردی حل‌شده: تحلیل ECG'
                        : 'تمرین تحلیلی گام‌به‌گام'
                      : course.code.toUpperCase() === 'BME-301'
                        ? 'Applied Worked Exercise: ECG Analysis'
                        : 'Course-Aligned Step-by-Step Exercise'}
                  </span>
                </div>
                <div className="text-[11px] text-slate-600 dark:text-slate-300 font-medium">
                  {lang === 'fa' ? detail.hardestExam.sourceFa : detail.hardestExam.sourceEn} ·{' '}
                  {lang === 'fa'
                    ? detail.hardestExam.difficultyBadgeFa
                    : detail.hardestExam.difficultyBadgeEn}
                </div>
              </div>

              <p className="text-sm sm:text-base text-slate-900 dark:text-slate-100 leading-relaxed font-medium">
                {lang === 'fa'
                  ? detail.hardestExam.problemStatementFa
                  : detail.hardestExam.problemStatementEn}
              </p>

              <div className="rounded-xl bg-white/90 dark:bg-slate-950/85 border border-rose-200/80 dark:border-rose-800/60 px-3.5 py-2.5">
                <LatexBlock
                  math={detail.hardestExam.problemFormulaLatex}
                  displayMode={true}
                  className="text-xs sm:text-sm text-slate-900 dark:text-white my-0"
                />
              </div>
            </div>

            {/* Interactive Step Reveal Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs font-bold text-slate-600 dark:text-slate-300 tabular-nums">
                {lang === 'fa'
                  ? `حل تشریحی گام‌به‌گام (${revealedSteps} از ${detail.hardestExam.steps.length} گام آشکارشده)`
                  : `Step-by-Step Interactive Solution (${revealedSteps} / ${detail.hardestExam.steps.length} steps revealed)`}
              </div>
              <div className="flex items-center gap-2">
                {revealedSteps < detail.hardestExam.steps.length && (
                  <button
                    type="button"
                    onClick={() => setRevealedSteps((s) => Math.min(detail.hardestExam.steps.length, s + 1))}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180" />
                    <span>{lang === 'fa' ? 'نمایش گام بعدی' : 'Reveal Next Step'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() =>
                    setRevealedSteps(
                      revealedSteps >= detail.hardestExam.steps.length
                        ? 0
                        : detail.hardestExam.steps.length
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  {revealedSteps >= detail.hardestExam.steps.length ? (
                    <>
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>{lang === 'fa' ? 'مخفی‌کردن حل' : 'Hide Solution'}</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5" />
                      <span>{lang === 'fa' ? 'نمایش کل حل' : 'Reveal All'}</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Step-by-Step Cards */}
            <div className="space-y-3">
              {detail.hardestExam.steps.slice(0, revealedSteps).map((step) => (
                <div
                  key={step.stepNumber}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-slate-900/75 p-4 sm:p-5 space-y-3"
                >
                  <div className="text-xs sm:text-sm font-extrabold text-sky-700 dark:text-sky-400">
                    {lang === 'fa' ? step.titleFa : step.titleEn}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                    {lang === 'fa' ? step.explanationFa : step.explanationEn}
                  </p>
                  {step.mathLatex && (
                    <div className="rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-2">
                      <LatexBlock math={step.mathLatex} displayMode={true} className="text-xs sm:text-sm my-0" />
                    </div>
                  )}
                  {(step.trapWarningFa || step.trapWarningEn) && (
                    <div className="rounded-xl bg-amber-50/90 dark:bg-amber-950/35 border border-amber-300/70 dark:border-amber-800/60 px-3.5 py-2.5 flex items-start gap-2 text-xs text-amber-900 dark:text-amber-200">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                      <span>{lang === 'fa' ? step.trapWarningFa : step.trapWarningEn}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: Syllabus & Prerequisites Roadmap */}
        {activeTab === 'syllabus' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-4 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-700 dark:text-amber-400">
                  <GitBranch className="w-3.5 h-3.5" />
                  <span>{lang === 'fa' ? 'دروس پیش‌نیاز پیشنهادی' : 'Recommended Prerequisites'}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {detail.prerequisiteCodes.map((code) => {
                    const match = allCourses.find((c) => c.code === code);
                    return (
                      <button
                        key={code}
                        type="button"
                        onClick={() => match && onSelectCourse(match)}
                        className="px-2.5 py-1 rounded-lg border border-amber-300 dark:border-amber-700/60 bg-white dark:bg-slate-900 text-xs font-medium text-slate-800 dark:text-slate-200 hover:border-sky-400 cursor-pointer"
                      >
                        {code} {match ? `· ${lang === 'fa' ? match.titleFa : match.titleEn}` : ''}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-4 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-sky-700 dark:text-sky-400">
                  <GitBranch className="w-3.5 h-3.5" />
                  <span>{lang === 'fa' ? 'دروس بعدی در نقشه راه' : 'Unlocks Next Courses'}</span>
                </div>
                {detail.unlockedCodes.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {lang === 'fa' ? 'درس تخصصی سطح پیشرفته در این گرایش' : 'Capstone specialization in this track'}
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {detail.unlockedCodes.map((code) => {
                      const match = allCourses.find((c) => c.code === code);
                      return (
                        <button
                          key={code}
                          type="button"
                          onClick={() => match && onSelectCourse(match)}
                          className="px-2.5 py-1 rounded-lg border border-sky-300 dark:border-sky-700/60 bg-white dark:bg-slate-900 text-xs font-medium text-slate-800 dark:text-slate-200 hover:border-sky-500 cursor-pointer"
                        >
                          {code} {match ? `· ${lang === 'fa' ? match.titleFa : match.titleEn}` : ''}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-2.5">
              {(lang === 'fa' ? detail.syllabusFa : detail.syllabusEn).map((mod, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60 p-4 space-y-1"
                >
                  <div className="text-sm font-bold text-slate-900 dark:text-white">{mod.chapter}</div>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">{mod.summary}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB: Curated Scientific Papers & Textbooks (Open Access) */}
        {activeTab === 'papers' && (
          <div className="space-y-6">
            {/* Header intro banner */}
            <div className="rounded-2xl bg-gradient-to-br from-indigo-500/10 via-sky-500/10 to-teal-500/10 border border-sky-200 dark:border-sky-800/60 p-5 space-y-2.5">
              <div className="flex items-center gap-2 text-sky-800 dark:text-sky-300 font-bold text-sm">
                <GraduationCap className="w-5 h-5 text-sky-600 dark:text-sky-400" />
                <span>
                  {lang === 'fa'
                    ? 'دانلود رایگان و قانونی مقالات و کتب مرجع دانشگاهی'
                    : 'Free & Legal Academic Papers & Reference Textbooks'}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {lang === 'fa'
                  ? `برای مطالعه عمیق درس «${course.titleFa}»، کتاب‌های مرجع و مقالات کلیدی در زیر اضافه شده‌اند. همچنین می‌توانید با ۷ پلتفرم رسمی دسترسی آزاد به بیش از ۲۵۰ میلیون پژوهش و کتاب دیگر دسترسی داشته باشید.`
                  : `Curated textbooks and landmark papers for "${course.titleEn}" are provided below with 1-click download links via LibGen, CORE, DOAJ, and OA.mg.`}
              </p>
            </div>

            {/* Curated Textbooks & Landmark Papers (Pre-added by DaneshYar) */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Library className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {lang === 'fa'
                      ? `کتاب‌های مرجع و مقالات علمی اضافه‌شده برای این درس (${allResources.length} منبع)`
                      : `Curated Textbooks & Reference Papers (${allResources.length} items)`}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => setShowAddResourceModal(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold cursor-pointer shadow-sm"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{lang === 'fa' ? 'افزودن کتاب یا مقاله جدید' : 'Add Book / Paper'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {allResources.map((res) => {
                  const isBook = res.type === 'book';
                  return (
                    <div
                      key={res.id}
                      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/75 p-4 flex flex-col justify-between space-y-3 hover:border-sky-500/60 transition-all shadow-sm"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold ${
                              isBook
                                ? 'bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300'
                                : 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300'
                            }`}
                          >
                            {isBook ? <BookOpen className="w-3 h-3" /> : <FileText className="w-3 h-3" />}
                            <span>{isBook ? (lang === 'fa' ? 'تکست‌بوک مرجع' : 'Textbook') : (lang === 'fa' ? 'مقاله علمی داوری‌شده' : 'Research Paper')}</span>
                          </span>

                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold">
                              {res.platform}
                            </span>
                            {res.id.startsWith('res-user-') && (
                              <button
                                type="button"
                                onClick={() => handleDeleteCustomResource(res.id)}
                                title={lang === 'fa' ? 'حذف منبع افزوده شده' : 'Delete resource'}
                                className="p-1 rounded-md text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        <div>
                          <h4 className="text-sm font-extrabold text-slate-900 dark:text-white leading-snug">
                            {lang === 'fa' ? res.titleFa : res.titleEn}
                          </h4>
                          {lang === 'fa' && res.titleEn && res.titleEn !== res.titleFa && (
                            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5 font-sans">
                              {res.titleEn}
                            </p>
                          )}
                        </div>

                        <div className="text-xs text-slate-600 dark:text-slate-300 space-y-0.5">
                          <p className="font-semibold text-slate-700 dark:text-slate-200">
                            ✍️ {res.authors}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {res.editionOrJournal} · {res.year}
                          </p>
                        </div>

                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pt-1">
                          {lang === 'fa' ? res.summaryFa : res.summaryEn}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2">
                        <a
                          href={res.downloadUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors cursor-pointer shadow-sm"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>
                            {isBook
                              ? lang === 'fa'
                                ? `دریافت کتاب (${res.platform})`
                                : `Download Book (${res.platform})`
                              : lang === 'fa'
                              ? `دریافت مقاله (${res.platform})`
                              : `Download Paper (${res.platform})`}
                          </span>
                        </a>

                        {res.doi && (
                          <a
                            href={`https://oa.mg/search?q=${encodeURIComponent(res.doi)}`}
                            target="_blank"
                            rel="noreferrer"
                            className="px-2.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-[11px] font-mono shrink-0 inline-flex items-center gap-1"
                            title="DOI Lookup"
                          >
                            <span>DOI</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Dynamic Search Box for this course */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60 p-4 space-y-3">
              <div className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Search className="w-3.5 h-3.5 text-sky-600" />
                  {lang === 'fa' ? 'عبارت جستجوی مرجع برای این درس:' : 'Active Reference Search Query:'}
                </span>
                <span className="text-[11px] font-mono text-slate-400">{course.code}</span>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <input
                  type="text"
                  value={paperSearchQuery}
                  onChange={(e) => setPaperSearchQuery(e.target.value)}
                  placeholder={lang === 'fa' ? 'عنوان درس یا موضوع پژوهشی...' : 'Course title or research topic...'}
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setPaperSearchQuery(course.titleEn || course.titleFa)}
                    className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    {lang === 'fa' ? 'عنوان انگلیسی' : 'English Title'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaperSearchQuery(course.titleFa)}
                    className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    {lang === 'fa' ? 'عنوان فارسی' : 'Persian Title'}
                  </button>
                </div>
              </div>

              {/* Live API Search Trigger (OpenAlex + Crossref + Wikipedia) */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  disabled={liveSearchLoading}
                  onClick={() => handleLiveAcademicSearch()}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold transition-colors cursor-pointer disabled:opacity-60 shadow-sm"
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>
                    {liveSearchLoading
                      ? lang === 'fa'
                        ? 'در حال جستجوی زنده در OpenAlex، Crossref و ویکی‌پدیا...'
                        : 'Querying OpenAlex, Crossref & Wikipedia...'
                      : lang === 'fa'
                      ? 'جستجوی زنده مقالات و خلاصه علمی (OpenAlex + Crossref + ویکی‌پدیا)'
                      : 'Live Search Papers & Summary (OpenAlex + Crossref + Wikipedia)'}
                  </span>
                </button>
                {liveSearchResult && (
                  <span className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                    {lang === 'fa'
                      ? `${liveSearchResult.papers.length} مقاله زنده از ${liveSearchResult.sourcesQueried.join('، ')}`
                      : `${liveSearchResult.papers.length} live works from ${liveSearchResult.sourcesQueried.join(', ')}`}
                  </span>
                )}
              </div>

              {/* Live Search Results Panel */}
              {liveSearchResult && (
                <div className="space-y-3 pt-2 border-t border-slate-200/80 dark:border-slate-800">
                  {liveSearchResult.wikiSummary && (
                    <div className="rounded-xl border border-indigo-200/80 dark:border-indigo-800/60 bg-indigo-50/60 dark:bg-indigo-950/30 p-3.5 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-indigo-800 dark:text-indigo-300">
                          📚 Wikipedia: {liveSearchResult.wikiSummary.title}
                        </span>
                        <a
                          href={liveSearchResult.wikiSummary.url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1"
                        >
                          <span>{lang === 'fa' ? 'مطالعه کامل' : 'Read Full'}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                      <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed line-clamp-3">
                        {liveSearchResult.wikiSummary.extract}
                      </p>
                    </div>
                  )}

                  {liveSearchResult.papers.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {liveSearchResult.papers.map((paper) => (
                        <div
                          key={paper.id}
                          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/70 p-3 space-y-1.5 flex flex-col justify-between"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center justify-between gap-2 text-[10px]">
                              <span className="px-1.5 py-0.5 rounded bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-300 font-bold">
                                {paper.source}
                              </span>
                              <span className="text-slate-500 dark:text-slate-400 font-mono">
                                {paper.year || '—'} · {paper.citedByCount} {lang === 'fa' ? 'استناد' : 'cites'}
                              </span>
                            </div>
                            <h5 className="text-xs font-bold text-slate-900 dark:text-white leading-snug line-clamp-2" dir="ltr">
                              {paper.title}
                            </h5>
                            {paper.authors.length > 0 && (
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate" dir="ltr">
                                {paper.authors.join(', ')}
                              </p>
                            )}
                          </div>
                          <div className="flex items-center gap-2 pt-1.5">
                            <a
                              href={paper.openAccessPdfUrl || paper.url}
                              target="_blank"
                              rel="noreferrer"
                              className="flex-1 text-center px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold transition-colors"
                            >
                              {paper.openAccessPdfUrl
                                ? lang === 'fa' ? 'دانلود PDF آزاد' : 'Open Access PDF'
                                : lang === 'fa' ? 'مشاهده مقاله' : 'View Paper'}
                            </a>
                            {paper.doi && (
                              <a
                                href={`https://doi.org/${paper.doi}`}
                                target="_blank"
                                rel="noreferrer"
                                className="px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-[10px] font-mono text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                              >
                                DOI
                              </a>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Expanded 12-Platform 1-Click Search Engines Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-2">
                {ACADEMIC_PLATFORMS.map((plat) => (
                  <a
                    key={plat.id}
                    href={plat.buildUrl(paperSearchQuery, lang)}
                    target="_blank"
                    rel="noreferrer"
                    className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-3 flex items-start justify-between gap-2.5 hover:border-sky-500 hover:bg-sky-50/50 dark:hover:bg-sky-950/20 transition-all cursor-pointer"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white group-hover:text-sky-600 dark:group-hover:text-sky-400">
                          {plat.name}
                        </span>
                        <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-md bg-sky-100/80 dark:bg-sky-950 text-sky-700 dark:text-sky-300">
                          {lang === 'fa' ? plat.badgeFa : plat.badgeEn}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2">
                        {lang === 'fa' ? plat.descFa : plat.descEn}
                      </p>
                    </div>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-sky-600 shrink-0 mt-0.5" />
                  </a>
                ))}
              </div>
            </div>

            {/* Browser Extensions & DOI Tools */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60 p-4 space-y-4">
              <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300">
                {lang === 'fa'
                  ? 'افزونه‌ها و ابزارهای پیدا کردن نسخه رایگان با DOI یا لینک مقاله:'
                  : 'Browser Extensions & Instant DOI Lookup Tools:'}
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Unpaywall */}
                <a
                  href="https://unpaywall.org/"
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 space-y-1.5 hover:border-emerald-500/70 hover:bg-emerald-50/30 dark:hover:bg-emerald-950/20 transition-all"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-slate-900 dark:text-white">Unpaywall</span>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                    {lang === 'fa'
                      ? 'افزونه مرورگر برای پیدا کردن نسخه‌های قانونی و رایگان مقالات علمی هنگام گشت‌وگذار در وب.'
                      : 'Browser extension discovering legal free versions of paywalled scholarly research.'}
                  </p>
                </a>

                {/* Open Access Button */}
                <a
                  href="https://openaccessbutton.org/"
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 space-y-1.5 hover:border-sky-500/70 hover:bg-sky-50/30 dark:hover:bg-sky-950/20 transition-all"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-slate-900 dark:text-white">Open Access Button</span>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                    {lang === 'fa'
                      ? 'پیدا کردن نسخه آزاد مقاله تنها با وارد کردن شناسه دیجیتال (DOI) یا لینک صفحه مقاله.'
                      : 'Find free versions instantly by entering paper URL or DOI, or request from the author.'}
                  </p>
                </a>

                {/* PaperPanda */}
                <a
                  href="https://paperpanda.app/"
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 space-y-1.5 hover:border-indigo-500/70 hover:bg-indigo-50/30 dark:hover:bg-indigo-950/20 transition-all"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-slate-900 dark:text-white">PaperPanda</span>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                    {lang === 'fa'
                      ? 'افزونه‌ای سریع برای پیدا کردن و دانلود نسخه‌های رایگان مقالات علمی با یک کلیک.'
                      : 'Chrome & Firefox extension to download free academic papers with a single click.'}
                  </p>
                </a>
              </div>

              {/* Interactive DOI Resolver */}
              <div className="rounded-xl bg-slate-50 dark:bg-slate-950/60 p-3.5 space-y-2.5">
                <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  {lang === 'fa'
                    ? 'شناسه DOI یا لینک صفحه مقاله را وارد کنید:'
                    : 'Paste Paper DOI or Article URL:'}
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={doiInput}
                    onChange={(e) => setDoiInput(e.target.value)}
                    placeholder="مثلاً: 10.1109/JPROC.2020.123456 یا لینک صفحه ژورنال..."
                    className="flex-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-xs font-mono focus:outline-none focus:ring-1 focus:ring-sky-500"
                  />
                  <div className="flex items-center gap-1.5 shrink-0">
                    <a
                      href={
                        doiInput.trim()
                          ? `https://openaccessbutton.org/`
                          : 'https://openaccessbutton.org/'
                      }
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>{lang === 'fa' ? 'در OA Button' : 'In OA Button'}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    <a
                      href={
                        doiInput.trim()
                          ? `https://oa.mg/search?q=${encodeURIComponent(doiInput.trim())}`
                          : 'https://oa.mg/'
                      }
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>{lang === 'fa' ? 'در OA.mg' : 'In OA.mg'}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Ethics & Best Practices Note */}
            <div className="rounded-2xl bg-amber-500/10 border border-amber-500/20 p-4 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div className="text-xs text-amber-900 dark:text-amber-200 space-y-1">
                <span className="font-bold">
                  {lang === 'fa' ? 'توصیه اخلاقی و پژوهشی دانشیار:' : 'DaneshYar Research Advisory:'}
                </span>
                <p className="leading-relaxed">
                  {lang === 'fa'
                    ? 'برای دسترسی قانونی و مطمئن، بهتره همیشه اول سراغ منابع Open Access رسمی (CORE، DOAJ و Unpaywall) و نسخه‌های منتشرشده در مخازن رسمی دانشگاه‌ها (مانند arXiv یا مخزن دانشگاه نویسنده) بری.'
                    : 'For legal and reliable access, always prioritize official Open Access sources (CORE, DOAJ, Unpaywall) and author preprints in institutional university repositories.'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: Industry Applications & Job Market */}
        {activeTab === 'industry' && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-emerald-50/75 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 p-4 space-y-1.5">
              <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                {lang === 'fa' ? 'ارزش در بازار کار و فرصت‌های شغلی' : 'Career Value & Job Market Demand'}
              </div>
              <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-100 leading-relaxed">
                {lang === 'fa' ? detail.marketDemandFa : detail.marketDemandEn}
              </p>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
                {lang === 'fa' ? 'کاربردهای واقعی در پروژه‌های صنعتی' : 'Real-World Engineering Applications'}
              </div>
              <ul className="space-y-2">
                {(lang === 'fa' ? detail.industryApplicationsFa : detail.industryApplicationsEn).map((app, i) => (
                  <li
                    key={i}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60 p-3 text-xs sm:text-sm text-slate-800 dark:text-slate-200 flex items-start gap-2"
                  >
                    <span className="font-mono text-sky-600 dark:text-sky-400 font-bold">{i + 1}.</span>
                    <span>{app}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500 dark:text-slate-400">
                <Wrench className="w-3.5 h-3.5" />
                <span>{lang === 'fa' ? 'نرم‌افزارها و ابزارهای صنعتی مرتبط' : 'Industry Standard Toolchain'}</span>
              </div>
              <div className="text-xs sm:text-sm font-mono text-slate-700 dark:text-slate-200">
                {detail.industryTools.join('  ·  ')}
              </div>
            </div>
          </div>
        )}

        {/* TAB 7: Curated Video Lectures */}
        {activeTab === 'videos' && (
          <div className="space-y-3">
            {detail.curatedVideos.length === 0 && (
              <p className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/75 dark:bg-slate-900/70 p-4 text-sm text-slate-600 dark:text-slate-300">
                {lang === 'fa'
                  ? 'برای این درس هنوز ویدیویی با پیوند و مشخصات قابل‌راستی‌آزمایی ثبت نشده است.'
                  : 'No video with a verifiable link and details is registered for this course yet.'}
              </p>
            )}
            {detail.curatedVideos.map((vid) => (
              <div
                key={vid.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/75 dark:bg-slate-900/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {vid.source} · {vid.duration} · {vid.language === 'fa' ? 'دوره فارسی' : 'International Lecture'}
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    {lang === 'fa' ? vid.titleFa : vid.titleEn}
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {vid.instructor} — {lang === 'fa' ? vid.focusFa : vid.focusEn}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onWatchReel(course)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-sky-300 dark:border-sky-700 bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 text-xs font-semibold whitespace-nowrap shrink-0 hover:bg-sky-100 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>{lang === 'fa' ? 'خلاصه ریلز ۳۰ث' : 'Watch 30s Summary'}</span>
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Bottom Action Bar */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              onClose();
              onAskFeynman(lang === 'fa' ? course.titleFa : course.titleEn);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>{lang === 'fa' ? 'تشریح ۴ سطحی فاینمن' : '4-Level Feynman Studio'}</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onGenerateFlashcards(lang === 'fa' ? course.titleFa : course.titleEn);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>{lang === 'fa' ? 'فلش‌کارت' : 'Flashcards'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onStartQuiz(lang === 'fa' ? course.titleFa : course.titleEn);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <BrainCircuit className="w-3.5 h-3.5" />
              <span>{lang === 'fa' ? 'شبیه‌ساز آزمون' : 'Exam Quiz'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Add Custom Resource Modal */}
      {showAddResourceModal && (
        <div className="fixed inset-0 z-60 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3">
          <div className="glass-surface bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full p-6 space-y-4 border border-slate-200 dark:border-slate-800 shadow-2xl animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Plus className="w-5 h-5 text-sky-600 dark:text-sky-400" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {lang === 'fa' ? `افزودن کتاب یا مقاله به ${course.code}` : `Add Resource to ${course.code}`}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAddResourceModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveResource} className="space-y-3.5">
              <div className="flex items-center gap-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setNewResType('book')}
                  className={`flex-1 py-1.5 rounded-lg text-center cursor-pointer transition-colors ${
                    newResType === 'book'
                      ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {lang === 'fa' ? 'کتاب مرجع (Textbook)' : 'Textbook'}
                </button>
                <button
                  type="button"
                  onClick={() => setNewResType('paper')}
                  className={`flex-1 py-1.5 rounded-lg text-center cursor-pointer transition-colors ${
                    newResType === 'paper'
                      ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {lang === 'fa' ? 'مقاله علمی / ISI' : 'Scientific Paper'}
                </button>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {lang === 'fa' ? 'عنوان فارسی منبع:' : 'Persian Title:'}
                </label>
                <input
                  type="text"
                  required
                  value={newResTitleFa}
                  onChange={(e) => setNewResTitleFa(e.target.value)}
                  placeholder="مثلاً: مبانی مدارهای الکتریکی"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {lang === 'fa' ? 'عنوان انگلیسی منبع:' : 'English Title:'}
                </label>
                <input
                  type="text"
                  value={newResTitleEn}
                  onChange={(e) => setNewResTitleEn(e.target.value)}
                  placeholder="e.g. Fundamentals of Electric Circuits"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs font-sans focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {lang === 'fa' ? 'نویسنده / نویسندگان:' : 'Authors:'}
                  </label>
                  <input
                    type="text"
                    value={newResAuthors}
                    onChange={(e) => setNewResAuthors(e.target.value)}
                    placeholder="e.g. Alexander & Sadiku"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {lang === 'fa' ? 'پلتفرم پایگاه علمی:' : 'Scientific Platform:'}
                  </label>
                  <select
                    value={newResPlatform}
                    onChange={(e) => setNewResPlatform(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs"
                  >
                    <option value="LibGen">Library Genesis (LibGen)</option>
                    <option value="CORE">CORE (مخازن رسمی)</option>
                    <option value="DOAJ">DOAJ (دسترسی آزاد)</option>
                    <option value="OA.mg">OA.mg (جستجوی هوشمند)</option>
                    <option value="Unpaywall">Unpaywall</option>
                    <option value="OpenAccessButton">Open Access Button</option>
                    <option value="PaperPanda">PaperPanda</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {lang === 'fa' ? 'لینک دانلود یا شناسه DOI (اختیاری):' : 'Download URL or DOI:'}
                </label>
                <input
                  type="text"
                  value={newResUrl}
                  onChange={(e) => setNewResUrl(e.target.value)}
                  placeholder="https://... یا خالی برای جستجوی خودکار"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs font-mono"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddResourceModal(false)}
                  className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 cursor-pointer"
                >
                  {lang === 'fa' ? 'انصراف' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold cursor-pointer shadow-sm"
                >
                  {lang === 'fa' ? 'ثبت و ذخیره منبع' : 'Save Resource'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
