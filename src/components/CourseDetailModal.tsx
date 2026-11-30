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
      `## ${lang === 'fa' ? 'ÙØ±Ù…ÙˆÙ„ Ø¨Ù†ÛŒØ§Ø¯ÛŒÙ†' : 'Governing Equation'}:`,
      `$$${course.keyFormula}$$`,
      '',
      `## ${lang === 'fa' ? 'ÙØ±Ù…ÙˆÙ„â€ŒÙ‡Ø§ÛŒ Ú©Ù„ÛŒØ¯ÛŒ Ø´Ø¨ Ø§Ù…ØªØ­Ø§Ù†' : 'Key Exam Formulas'}:`,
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
            ? `Ø¯Ø± Ø¯Ø±Ø³ Â«${title}Â»ØŒ Ø±Ø§Ø¨Ø·Ù‡ Ø¨Ù†ÛŒØ§Ø¯ÛŒÙ† ${course.keyFormula} Ø¨ÛŒØ§Ù†Ú¯Ø± Ú©Ø¯Ø§Ù… Ø§ØµÙ„ ØªØ­Ù„ÛŒÙ„ÛŒ Ø§Ø³ØªØŸ`
            : `In "${title}", what core physical intuition does the equation represent?`,
        options: [
          lang === 'fa'
            ? 'ØªØ¹Ø§Ø¯Ù„ Ø§Ù†Ø±Ú˜ÛŒ ÛŒØ§ Ø±Ø§Ø¨Ø·Ù‡ Ù¾Ø§ÛŒØ³ØªØ§Ø±ÛŒ Ø³ÛŒØ³ØªÙ… Ø¯Ø± Ø´Ø±Ø§ÛŒØ· Ù¾Ø§ÛŒØ¯Ø§Ø±'
            : 'Conservation of energy or dynamic equilibrium under steady state',
          lang === 'fa'
            ? 'ØªÙ†Ù‡Ø§ ÛŒÚ© Ø¶Ø±ÛŒØ¨ ØªÙ‚Ø±ÛŒØ¨ÛŒ Ø¨Ø¯ÙˆÙ† Ù¾Ø§ÛŒÙ‡ ØªØ­Ù„ÛŒÙ„ÛŒ'
            : 'Merely an empirical constant with no analytical foundation',
          lang === 'fa'
            ? 'ÛŒÚ© ØªÙˆØ²ÛŒØ¹ Ø¢Ù…Ø§Ø±ÛŒ Ù†Ø§Ù…Ø±ØªØ¨Ø· Ø¨Ø§ Ø±ÙØªØ§Ø± Ø¯Ø±ÙˆÙ†ÛŒ Ø§Ø¬Ø²Ø§'
            : 'An uncorrelated statistical distribution',
        ],
        correctIndex: 0,
        explanation:
          lang === 'fa'
            ? `Ø±ÙˆØ§Ø¨Ø· Ø¨Ù†ÛŒØ§Ø¯ÛŒÙ† Ø¯Ø± ${title} Ø§Ø² Ø§ØµÙ„ Ø¨Ù‚Ø§ (Ù…Ø§Ø¯Ù‡ØŒ Ø§Ù†Ø±Ú˜ÛŒ ÛŒØ§ Ø¨Ø§Ø±) Ù…Ø´ØªÙ‚ Ù…ÛŒâ€ŒØ´ÙˆÙ†Ø¯ Ùˆ Ø§Ø³Ø§Ø³ ØªØ­Ù„ÛŒÙ„ Ú©Ù„ Ù…Ø¨Ø­Ø« Ù‡Ø³ØªÙ†Ø¯.`
            : `Core equations in ${title} derive directly from fundamental conservation laws.`,
      },
      {
        id: 2,
        question:
          lang === 'fa'
            ? `Ù‡Ù†Ú¯Ø§Ù… Ø­Ù„ Ù…Ø³Ø¦Ù„Ù‡ Ø¯Ø± Ù…Ø¨Ø­Ø« Â«${topic0}Â»ØŒ Ú©Ø¯Ø§Ù… Ø±Ø§Ù‡Ø¨Ø±Ø¯ Ù…Ø§Ù†Ø¹ Ø§Ø² Ø®Ø·Ø§ÛŒ Ø±Ø§ÛŒØ¬ Ø§Ù…ØªØ­Ø§Ù†ÛŒ Ù…ÛŒâ€ŒØ´ÙˆØ¯ØŸ`
            : `When tackling problems in "${topic0}", what strategy prevents common errors?`,
        options: [
          lang === 'fa'
            ? 'Ø­ÙØ¸ Ú©Ø±Ø¯Ù† ÙØ±Ù…ÙˆÙ„ Ù†Ù‡Ø§ÛŒÛŒ Ø¨Ø¯ÙˆÙ† Ø¨Ø±Ø±Ø³ÛŒ Ø´Ø±Ø§ÛŒØ· Ù…Ø±Ø²ÛŒ'
            : 'Memorizing final answers without checking boundary constraints',
          lang === 'fa'
            ? 'ØªØ¹ÛŒÛŒÙ† ÙØ±Ø¶ÛŒØ§Øª Ø§ÙˆÙ„ÛŒÙ‡ØŒ Ø±Ø³Ù… Ø¯ÛŒØ§Ú¯Ø±Ø§Ù… Ùˆ Ø´ÙØ§Ùâ€ŒØ³Ø§Ø²ÛŒ Ø´Ø±Ø§ÛŒØ· Ù…Ø±Ø²ÛŒ'
            : 'Establishing assumptions, drawing diagrams, and verifying boundary conditions',
          lang === 'fa'
            ? 'Ø¬Ø§ÛŒÚ¯Ø°Ø§Ø±ÛŒ Ø³Ø±ÛŒØ¹ Ø§Ø¹Ø¯Ø§Ø¯ Ø¨Ø¯ÙˆÙ† Ù‡Ù…Ú¯Ù†â€ŒØ³Ø§Ø²ÛŒ ÙˆØ§Ø­Ø¯Ù‡Ø§'
            : 'Rushing numeric substitution without verifying units',
        ],
        correctIndex: 1,
        explanation:
          lang === 'fa'
            ? 'Ø§ÙˆÙ„ÛŒÙ† Ú¯Ø§Ù… Ø¯Ø± Ù…ÙˆÙÙ‚ÛŒØª Ø§Ù…ØªØ­Ø§Ù†Ø§Øª Ù…Ù‡Ù†Ø¯Ø³ÛŒØŒ ØªØ¬Ø³Ù… ÙÛŒØ²ÛŒÚ©ÛŒ Ù…Ø³Ø¦Ù„Ù‡ Ùˆ ØªØ¹ÛŒÛŒÙ† Ø¯Ù‚ÛŒÙ‚ Ø´Ø±Ø§ÛŒØ· Ù…Ø±Ø²ÛŒ Ø§Ø³Øª.'
            : 'Formulating boundary conditions and visualizing the physical setup prevents 90% of exam errors.',
      },
      {
        id: 3,
        question:
          lang === 'fa'
            ? `Ø¯Ø± Ù…Ø¨Ø­Ø« Â«${topic1}Â»ØŒ Ø¨Ø±Ø±Ø³ÛŒ Ø±ÙØªØ§Ø±Ù‡Ø§ÛŒ Ø­Ø¯ÛŒ (Boundary/Limit Cases) Ú†Ù‡ Ù…Ø²ÛŒØªÛŒ Ø¯Ø§Ø±Ø¯ØŸ`
            : `In "${topic1}", why is analyzing limiting/boundary cases critical?`,
        options: [
          lang === 'fa'
            ? 'ØµØ­Øª ÙØ±Ù…ÙˆÙ„â€ŒØ¨Ù†Ø¯ÛŒ Ùˆ Ù¾Ø§ÛŒØ¯Ø§Ø±ÛŒ Ø­Ù„ Ø¯Ø± Ø´Ø±Ø§ÛŒØ· Ú©Ù…ÛŒÙ†Ù‡ Ùˆ Ø¨ÛŒØ´ÛŒÙ†Ù‡ Ø±Ø§ ØªØ¶Ù…ÛŒÙ† Ù…ÛŒâ€ŒÚ©Ù†Ø¯'
            : 'It validates model consistency and stability under extreme bounds',
          lang === 'fa'
            ? 'Ù‡ÛŒÚ† Ú©Ø§Ø±Ø¨Ø±Ø¯ÛŒ Ù†Ø¯Ø§Ø±Ø¯ Ùˆ ØµØ±ÙØ§Ù‹ Ù…Ø±Ø§Ø­Ù„ Ù…Ø­Ø§Ø³Ø¨Ø§ØªÛŒ Ø±Ø§ Ø·ÙˆÙ„Ø§Ù†ÛŒ Ù…ÛŒâ€ŒÚ©Ù†Ø¯'
            : 'It provides no real insight and only adds overhead',
          lang === 'fa'
            ? 'ØªÙ…Ø§Ù… Ù…ØªØºÛŒØ±Ù‡Ø§ÛŒ ÙÛŒØ²ÛŒÚ©ÛŒ Ù…Ø³Ø¦Ù„Ù‡ Ø±Ø§ ØµÙØ± Ù…ÛŒâ€ŒÚ©Ù†Ø¯'
            : 'It forces all state variables to zero',
        ],
        correctIndex: 0,
        explanation:
          lang === 'fa'
            ? 'Ø¨Ø±Ø±Ø³ÛŒ Ø­Ø§Ù„Øªâ€ŒÙ‡Ø§ÛŒ Ø­Ø¯ÛŒ Ø³Ø±ÛŒØ¹â€ŒØªØ±ÛŒÙ† Ø±Ø§Ù‡ Ø§Ø¹ØªØ¨Ø§Ø±Ø³Ù†Ø¬ÛŒ ÙØ±Ù…ÙˆÙ„â€ŒÙ‡Ø§ Ø¯Ø± ØªØ³Øªâ€ŒÙ‡Ø§ Ùˆ Ø§Ù…ØªØ­Ø§Ù†Ø§Øª ØªØ­Ù„ÛŒÙ„ÛŒ Ø§Ø³Øª.'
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
      authors: newResAuthors.trim() || (lang === 'fa' ? 'Ù†ÙˆÛŒØ³Ù†Ø¯Ù‡ Ù…Ø±Ø¬Ø¹' : 'Author'),
      editionOrJournal: newResEdition.trim() || (newResType === 'book' ? 'ÙˆÛŒØ±Ø§ÛŒØ´ Ø¬Ø¯ÛŒØ¯' : 'Ú˜ÙˆØ±Ù†Ø§Ù„ Ø¹Ù„Ù…ÛŒ'),
      year: newResYear.trim() || '2024',
      summaryFa: newResSummary.trim() || (lang === 'fa' ? 'Ù…Ù†Ø¨Ø¹ ØªÚ©Ù…ÛŒÙ„ÛŒ Ùˆ Ù…Ø±Ø¬Ø¹ Ø¯Ø±Ø³' : 'Course reference material'),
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
      ? lang === 'fa' ? 'Ù¾Ø§ÛŒÙ‡' : 'Introductory'
      : course.difficulty === 'intermediate'
      ? lang === 'fa' ? 'ØªØ®ØµØµÛŒ' : 'Intermediate'
      : lang === 'fa' ? 'Ù¾ÛŒØ´Ø±ÙØªÙ‡' : 'Advanced';

  const tabs: Array<{
    id: CourseDetailTab;
    icon: React.ComponentType<{ className?: string }>;
    fa: string;
    en: string;
  }> = [
    { id: 'child5', icon: Baby, fa: 'ØªÙˆØ¶ÛŒØ­ Ûµ Ø³Ø§Ù„Ú¯ÛŒ', en: '5yo Analogy' },
    { id: 'model3d', icon: Box, fa: 'Ù…Ø¯Ù„ Ø³Ù‡â€ŒØ¨Ø¹Ø¯ÛŒ ØªØ¹Ø§Ù…Ù„ÛŒ', en: '3D Model' },
    { id: 'deep', icon: ScrollText, fa: 'Ø§Ø«Ø¨Ø§ØªØŒ ØªØ§Ø±ÛŒØ®Ú†Ù‡ Ùˆ ÙØ±Ù…ÙˆÙ„â€ŒÙ†Ø§Ù…Ù‡', en: 'Proofs & Cheat Sheet' },
    { id: 'exam', icon: Swords, fa: 'ØºÙˆÙ„ Ù…Ø±Ø­Ù„Ù‡ Ø¢Ø®Ø± (Ø§Ù…ØªØ­Ø§Ù†)', en: 'Hardest Exam' },
    { id: 'syllabus', icon: BookOpen, fa: 'Ø³Ø±ÙØµÙ„â€ŒÙ‡Ø§ Ùˆ Ù†Ù‚Ø´Ù‡ Ø±Ø§Ù‡', en: 'Syllabus & Path' },
    { id: 'papers', icon: GraduationCap, fa: 'Ù…Ù‚Ø§Ù„Ø§Øª Ùˆ Ú©ØªØ¨ Ù…Ø±Ø¬Ø¹', en: 'Papers & Books' },
    { id: 'industry', icon: Briefcase, fa: 'ØµÙ†Ø¹Øª Ùˆ Ø¨Ø§Ø²Ø§Ø± Ú©Ø§Ø±', en: 'Industry & Jobs' },
    { id: 'videos', icon: Video, fa: 'ÙˆÛŒØ¯ÛŒÙˆÙ‡Ø§ÛŒ Ù…Ù†ØªØ®Ø¨', en: 'Lectures' },
  ];

  return (
    <div onClick={onClose} className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xl flex items-center justify-center p-2 sm:p-5">
      <div onClick={(e) => e.stopPropagation()} className="glass-surface bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl rounded-3xl max-w-4xl w-full max-h-[92vh] overflow-y-auto p-5 sm:p-8 space-y-6 border border-white/60 dark:border-white/10 shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-mono font-bold text-sky-600 dark:text-sky-400">{course.code}</span>
              <span aria-hidden="true">Â·</span>
              <span>{lang === 'fa' ? field?.nameFa : field?.nameEn}</span>
              <span aria-hidden="true">Â·</span>
              <span>{diffLabel}</span>
              <span aria-hidden="true">Â·</span>
              <span className="tabular-nums">
                {course.credits} {lang === 'fa' ? 'ÙˆØ§Ø­Ø¯' : 'Credits'}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
              {lang === 'fa' ? course.titleFa : course.titleEn}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'fa' ? 'Ø¨Ø³ØªÙ†' : 'Close'}
            className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Core Formula + Quick Watch Reel Banner */}
        <div className="rounded-2xl bg-slate-100/90 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
              {lang === 'fa' ? 'ÙØ±Ù…ÙˆÙ„ Ø¨Ù†ÛŒØ§Ø¯ÛŒÙ† Ø¯Ø±Ø³' : 'Core Governing Equation'}
            </div>
            <LatexBlock math={course.keyFormula} displayMode={true} className="text-sm text-slate-900 dark:text-white my-0" />
          </div>

          <button
            type="button"
            onClick={() => onWatchReel(course)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>{lang === 'fa' ? 'Ù…Ø´Ø§Ù‡Ø¯Ù‡ Ø±ÛŒÙ„Ø² Û³Û° Ø«Ø§Ù†ÛŒÙ‡â€ŒØ§ÛŒ' : 'Watch 30s Reel'}</span>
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
                      ? 'Ø§Ú¯Ø± Ø¨Ø®ÙˆØ§Ù‡ÛŒÙ… Ø¨Ù‡ Ø²Ø¨Ø§Ù† ÛŒÚ© Ú©ÙˆØ¯Ú© Ûµ Ø³Ø§Ù„Ù‡ ØªÙˆØ¶ÛŒØ­ Ø¯Ù‡ÛŒÙ…:'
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
                  aria-label={lang === 'fa' ? 'Ù¾Ø®Ø´ ØµÙˆØªÛŒ ØªÙˆØ¶ÛŒØ­ ÙØ§ÛŒÙ†Ù…Ù†' : 'Listen to Feynman Narration'}
                >
                  {isPlayingAudio ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  <span>
                    {isPlayingAudio
                      ? lang === 'fa'
                        ? 'ØªÙˆÙ‚Ù ØµÙˆØª'
                        : 'Stop Audio'
                      : lang === 'fa'
                      ? 'Ø±ÙˆØ§ÛŒØª ØµÙˆØªÛŒ ÙØ§ÛŒÙ†Ù…Ù†'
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
                {lang === 'fa' ? 'Ù…Ø¨Ø§Ø­Ø« Ú©Ù„ÛŒØ¯ÛŒ Ú©Ù‡ Ø¯Ø± Ø§ÛŒÙ† Ø¯Ø±Ø³ Ù…Ø³Ù„Ø· Ù…ÛŒâ€ŒØ´ÙˆÛŒØ¯:' : 'Core Topics Mastered:'}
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
                      ? 'Ø¢Ø²Ù…ÙˆÙ†Ú© Ø³Ø±ÛŒØ¹ ÛŒØ§Ø¯Ø¢ÙˆØ±ÛŒ ÙØ¹Ø§Ù„ Ùˆ ØªØ«Ø¨ÛŒØª Ù…ÙÙ‡ÙˆÙ… (Active Recall Drill)'
                      : 'Active Recall & Intuition Mastery Drill'}
                  </span>
                </div>
                {drillSubmitted ? (
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-sky-200/80 dark:bg-sky-900 text-sky-900 dark:text-sky-100 font-mono">
                      {lang === 'fa'
                        ? `ØªØ³Ù„Ø·: ${Math.round((drillScore / 3) * 100)}% (${drillScore}/3)`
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
                      <span>{lang === 'fa' ? 'Ø¢Ø²Ù…ÙˆÙ† Ù…Ø¬Ø¯Ø¯' : 'Retry'}</span>
                    </button>
                  </div>
                ) : (
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {lang === 'fa' ? 'Û³ Ù¾Ø±Ø³Ø´ Ù…ÙÙ‡ÙˆÙ…ÛŒ Ø¨Ø±Ø§ÛŒ Ø³Ù†Ø¬Ø´ ÛŒØ§Ø¯Ú¯ÛŒØ±ÛŒ' : '3 conceptual checkpoints'}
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
                                ? 'âœ“ Ø¯Ø±Ú© Ú©Ø§Ù…Ù„Ø§Ù‹ Ø¯Ø±Ø³Øª:'
                                : 'âœ“ Spot-on intuition:'
                              : lang === 'fa'
                              ? 'Ù†Ú©ØªÙ‡ ÛŒØ§Ø¯Ú¯ÛŒØ±ÛŒ:'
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
                ? 'Ø¨Ø§ Ú©Ø´ÛŒØ¯Ù† Ù…Ø§ÙˆØ³ Ù…Ø¯Ù„ Ø±Ø§ Ø¨Ú†Ø±Ø®Ø§Ù†ÛŒØ¯ØŒ Ø¨Ø§ Ø§Ø³Ú©Ø±ÙˆÙ„ Ø¨Ø²Ø±Ú¯Ù†Ù…Ø§ÛŒÛŒ Ú©Ù†ÛŒØ¯ Ùˆ Ø±ÙˆÛŒ Ù¾ÛŒÙ†â€ŒÙ‡Ø§ÛŒ Ø´Ù…Ø§Ø±Ù‡â€ŒØ¯Ø§Ø± Ø³Ù‡â€ŒØ¨Ø¹Ø¯ÛŒ Ú©Ù„ÛŒÚ© Ú©Ù†ÛŒØ¯ ØªØ§ ØªÙˆØ¶ÛŒØ­ Ùˆ ÙØ±Ù…ÙˆÙ„ Ù‡Ø± Ø¨Ø®Ø´ Ø±Ø§ Ø¨Ø¨ÛŒÙ†ÛŒØ¯.'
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
                {lang === 'fa' ? 'Ø±ÛŒØ´Ù‡â€ŒÙ‡Ø§ÛŒ ØªØ§Ø±ÛŒØ®ÛŒ Ùˆ ØªÚ©Ø§Ù…Ù„ Ø¹Ù„Ù…ÛŒ Ù†Ø¸Ø±ÛŒÙ‡' : 'Historical Origins & Scientific Evolution'}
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
                  {lang === 'fa' ? 'ÙØ±Ù…ÙˆÙ„â€ŒÙ†Ø§Ù…Ù‡ Ø¬Ø§Ù…Ø¹ Ùˆ Ø´ÛŒØª Ù…Ø±ÙˆØ± Ø´Ø¨ Ø§Ù…ØªØ­Ø§Ù†' : 'Comprehensive Formula Cheat Sheet'}
                </h3>
                <button
                  type="button"
                  onClick={handleCopyCheatSheet}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-200/80 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-bold text-slate-800 dark:text-slate-200 transition-colors cursor-pointer"
                  aria-label={lang === 'fa' ? 'Ú©Ù¾ÛŒ ØªÙ…Ø§Ù… ÙØ±Ù…ÙˆÙ„â€ŒÙ‡Ø§ Ø¯Ø± Ú©Ù„ÛŒÙ¾â€ŒØ¨ÙˆØ±Ø¯' : 'Copy All Formulas to Clipboard'}
                >
                  {copiedCheatSheet ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {copiedCheatSheet
                      ? lang === 'fa'
                        ? 'ÙØ±Ù…ÙˆÙ„â€ŒÙ‡Ø§ Ú©Ù¾ÛŒ Ø´Ø¯!'
                        : 'Copied!'
                      : lang === 'fa'
                      ? 'Ú©Ù¾ÛŒ Ú©Ù„ ÙØ±Ù…ÙˆÙ„â€ŒÙ‡Ø§'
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

        {/* TAB 4: 'ØºÙˆÙ„ Ù…Ø±Ø­Ù„Ù‡ Ø¢Ø®Ø±: Ø³Ø®Øªâ€ŒØªØ±ÛŒÙ† Ø³ÙˆØ§Ù„ Ø§Ù…ØªØ­Ø§Ù†ÛŒ' + 4-Step Interactive Solver */}
        {activeTab === 'exam' && (
          <div className="space-y-5">
            <div className="rounded-2xl border border-rose-300/70 dark:border-rose-700/60 bg-rose-50/65 dark:bg-rose-950/25 p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 font-extrabold text-rose-700 dark:text-rose-300">
                  <Swords className="w-4 h-4" />
                  <span>
                    {lang === 'fa'
                      ? 'ØºÙˆÙ„ Ù…Ø±Ø­Ù„Ù‡ Ø¢Ø®Ø±: Ø³Ø®Øªâ€ŒØªØ±ÛŒÙ† Ø³ÙˆØ§Ù„ Ø§Ù…ØªØ­Ø§Ù†ÛŒ'
                      : 'The Hardest Exam Challenge'}
                  </span>
                </div>
                <div className="text-[11px] text-slate-600 dark:text-slate-300 font-medium">
                  {lang === 'fa' ? detail.hardestExam.sourceFa : detail.hardestExam.sourceEn} Â·{' '}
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
                  ? `Ø­Ù„ ØªØ´Ø±ÛŒØ­ÛŒ Ú¯Ø§Ù…â€ŒØ¨Ù‡â€ŒÚ¯Ø§Ù… (${revealedSteps} Ø§Ø² ${detail.hardestExam.steps.length} Ú¯Ø§Ù… Ø¢Ø´Ú©Ø§Ø±Ø´Ø¯Ù‡)`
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
                    <span>{lang === 'fa' ? 'Ù†Ù…Ø§ÛŒØ´ Ú¯Ø§Ù… Ø¨Ø¹Ø¯ÛŒ' : 'Reveal Next Step'}</span>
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
                      <span>{lang === 'fa' ? 'Ù…Ø®ÙÛŒâ€ŒÚ©Ø±Ø¯Ù† Ø­Ù„' : 'Hide Solution'}</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5" />
                      <span>{lang === 'fa' ? 'Ù†Ù…Ø§ÛŒØ´ Ú©Ù„ Ø­Ù„' : 'Reveal All'}</span>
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
                  <span>{lang === 'fa' ? 'Ø¯Ø±ÙˆØ³ Ù¾ÛŒØ´â€ŒÙ†ÛŒØ§Ø² Ù¾ÛŒØ´Ù†Ù‡Ø§Ø¯ÛŒ' : 'Recommended Prerequisites'}</span>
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
                        {code} {match ? `Â· ${lang === 'fa' ? match.titleFa : match.titleEn}` : ''}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-4 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-sky-700 dark:text-sky-400">
                  <GitBranch className="w-3.5 h-3.5" />
                  <span>{lang === 'fa' ? 'Ø¯Ø±ÙˆØ³ Ø¨Ø¹Ø¯ÛŒ Ø¯Ø± Ù†Ù‚Ø´Ù‡ Ø±Ø§Ù‡' : 'Unlocks Next Courses'}</span>
                </div>
                {detail.unlockedCodes.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {lang === 'fa' ? 'Ø¯Ø±Ø³ ØªØ®ØµØµÛŒ Ø³Ø·Ø­ Ù¾ÛŒØ´Ø±ÙØªÙ‡ Ø¯Ø± Ø§ÛŒÙ† Ú¯Ø±Ø§ÛŒØ´' : 'Capstone specialization in this track'}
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
                          {code} {match ? `Â· ${lang === 'fa' ? match.titleFa : match.titleEn}` : ''}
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
                    ? 'Ø¯Ø§Ù†Ù„ÙˆØ¯ Ø±Ø§ÛŒÚ¯Ø§Ù† Ùˆ Ù‚Ø§Ù†ÙˆÙ†ÛŒ Ù…Ù‚Ø§Ù„Ø§Øª Ùˆ Ú©ØªØ¨ Ù…Ø±Ø¬Ø¹ Ø¯Ø§Ù†Ø´Ú¯Ø§Ù‡ÛŒ'
                    : 'Free & Legal Academic Papers & Reference Textbooks'}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {lang === 'fa'
                  ? `Ø¨Ø±Ø§ÛŒ Ù…Ø·Ø§Ù„Ø¹Ù‡ Ø¹Ù…ÛŒÙ‚ Ø¯Ø±Ø³ Â«${course.titleFa}Â»ØŒ Ú©ØªØ§Ø¨â€ŒÙ‡Ø§ÛŒ Ù…Ø±Ø¬Ø¹ Ùˆ Ù…Ù‚Ø§Ù„Ø§Øª Ú©Ù„ÛŒØ¯ÛŒ Ø¯Ø± Ø²ÛŒØ± Ø§Ø¶Ø§ÙÙ‡ Ø´Ø¯Ù‡â€ŒØ§Ù†Ø¯. Ù‡Ù…Ú†Ù†ÛŒÙ† Ù…ÛŒâ€ŒØªÙˆØ§Ù†ÛŒØ¯ Ø¨Ø§ Û· Ù¾Ù„ØªÙØ±Ù… Ø±Ø³Ù…ÛŒ Ø¯Ø³ØªØ±Ø³ÛŒ Ø¢Ø²Ø§Ø¯ Ø¨Ù‡ Ø¨ÛŒØ´ Ø§Ø² Û²ÛµÛ° Ù…ÛŒÙ„ÛŒÙˆÙ† Ù¾Ú˜ÙˆÙ‡Ø´ Ùˆ Ú©ØªØ§Ø¨ Ø¯ÛŒÚ¯Ø± Ø¯Ø³ØªØ±Ø³ÛŒ Ø¯Ø§Ø´ØªÙ‡ Ø¨Ø§Ø´ÛŒØ¯.`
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
                      ? `Ú©ØªØ§Ø¨â€ŒÙ‡Ø§ÛŒ Ù…Ø±Ø¬Ø¹ Ùˆ Ù…Ù‚Ø§Ù„Ø§Øª Ø¹Ù„Ù…ÛŒ Ø§Ø¶Ø§ÙÙ‡â€ŒØ´Ø¯Ù‡ Ø¨Ø±Ø§ÛŒ Ø§ÛŒÙ† Ø¯Ø±Ø³ (${allResources.length} Ù…Ù†Ø¨Ø¹)`
                      : `Curated Textbooks & Reference Papers (${allResources.length} items)`}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => setShowAddResourceModal(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold cursor-pointer shadow-sm"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{lang === 'fa' ? 'Ø§ÙØ²ÙˆØ¯Ù† Ú©ØªØ§Ø¨ ÛŒØ§ Ù…Ù‚Ø§Ù„Ù‡ Ø¬Ø¯ÛŒØ¯' : 'Add Book / Paper'}</span>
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
                            <span>{isBook ? (lang === 'fa' ? 'ØªÚ©Ø³Øªâ€ŒØ¨ÙˆÚ© Ù…Ø±Ø¬Ø¹' : 'Textbook') : (lang === 'fa' ? 'Ù…Ù‚Ø§Ù„Ù‡ Ø¹Ù„Ù…ÛŒ Ø¯Ø§ÙˆØ±ÛŒâ€ŒØ´Ø¯Ù‡' : 'Research Paper')}</span>
                          </span>

                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold">
                              {res.platform}
                            </span>
                            {res.id.startsWith('res-user-') && (
                              <button
                                type="button"
                                onClick={() => handleDeleteCustomResource(res.id)}
                                title={lang === 'fa' ? 'Ø­Ø°Ù Ù…Ù†Ø¨Ø¹ Ø§ÙØ²ÙˆØ¯Ù‡ Ø´Ø¯Ù‡' : 'Delete resource'}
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
                            âœï¸ {res.authors}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {res.editionOrJournal} Â· {res.year}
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
                                ? `Ø¯Ø±ÛŒØ§ÙØª Ú©ØªØ§Ø¨ (${res.platform})`
                                : `Download Book (${res.platform})`
                              : lang === 'fa'
                              ? `Ø¯Ø±ÛŒØ§ÙØª Ù…Ù‚Ø§Ù„Ù‡ (${res.platform})`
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
                  {lang === 'fa' ? 'Ø¹Ø¨Ø§Ø±Øª Ø¬Ø³ØªØ¬ÙˆÛŒ Ù…Ø±Ø¬Ø¹ Ø¨Ø±Ø§ÛŒ Ø§ÛŒÙ† Ø¯Ø±Ø³:' : 'Active Reference Search Query:'}
                </span>
                <span className="text-[11px] font-mono text-slate-400">{course.code}</span>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <input
                  type="text"
                  value={paperSearchQuery}
                  onChange={(e) => setPaperSearchQuery(e.target.value)}
                  placeholder={lang === 'fa' ? 'Ø¹Ù†ÙˆØ§Ù† Ø¯Ø±Ø³ ÛŒØ§ Ù…ÙˆØ¶ÙˆØ¹ Ù¾Ú˜ÙˆÙ‡Ø´ÛŒ...' : 'Course title or research topic...'}
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setPaperSearchQuery(course.titleEn || course.titleFa)}
                    className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    {lang === 'fa' ? 'Ø¹Ù†ÙˆØ§Ù† Ø§Ù†Ú¯Ù„ÛŒØ³ÛŒ' : 'English Title'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaperSearchQuery(course.titleFa)}
                    className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    {lang === 'fa' ? 'Ø¹Ù†ÙˆØ§Ù† ÙØ§Ø±Ø³ÛŒ' : 'Persian Title'}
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
                        ? 'Ø¯Ø± Ø­Ø§Ù„ Ø¬Ø³ØªØ¬ÙˆÛŒ Ø²Ù†Ø¯Ù‡ Ø¯Ø± OpenAlexØŒ Crossref Ùˆ ÙˆÛŒÚ©ÛŒâ€ŒÙ¾Ø¯ÛŒØ§...'
                        : 'Querying OpenAlex, Crossref & Wikipedia...'
                      : lang === 'fa'
                      ? 'Ø¬Ø³ØªØ¬ÙˆÛŒ Ø²Ù†Ø¯Ù‡ Ù…Ù‚Ø§Ù„Ø§Øª Ùˆ Ø®Ù„Ø§ØµÙ‡ Ø¹Ù„Ù…ÛŒ (OpenAlex + Crossref + ÙˆÛŒÚ©ÛŒâ€ŒÙ¾Ø¯ÛŒØ§)'
                      : 'Live Search Papers & Summary (OpenAlex + Crossref + Wikipedia)'}
                  </span>
                </button>
                {liveSearchResult && (
                  <span className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                    {lang === 'fa'
                      ? `${liveSearchResult.papers.length} Ù…Ù‚Ø§Ù„Ù‡ Ø²Ù†Ø¯Ù‡ Ø§Ø² ${liveSearchResult.sourcesQueried.join('ØŒ ')}`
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
                          ðŸ“š Wikipedia: {liveSearchResult.wikiSummary.title}
                        </span>
                        <a
                          href={liveSearchResult.wikiSummary.url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1"
                        >
                          <span>{lang === 'fa' ? 'Ù…Ø·Ø§Ù„Ø¹Ù‡ Ú©Ø§Ù…Ù„' : 'Read Full'}</span>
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
                                {paper.year || 'â€”'} Â· {paper.citedByCount} {lang === 'fa' ? 'Ø§Ø³ØªÙ†Ø§Ø¯' : 'cites'}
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
                                ? lang === 'fa' ? 'Ø¯Ø§Ù†Ù„ÙˆØ¯ PDF Ø¢Ø²Ø§Ø¯' : 'Open Access PDF'
                                : lang === 'fa' ? 'Ù…Ø´Ø§Ù‡Ø¯Ù‡ Ù…Ù‚Ø§Ù„Ù‡' : 'View Paper'}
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
                  ? 'Ø§ÙØ²ÙˆÙ†Ù‡â€ŒÙ‡Ø§ Ùˆ Ø§Ø¨Ø²Ø§Ø±Ù‡Ø§ÛŒ Ù¾ÛŒØ¯Ø§ Ú©Ø±Ø¯Ù† Ù†Ø³Ø®Ù‡ Ø±Ø§ÛŒÚ¯Ø§Ù† Ø¨Ø§ DOI ÛŒØ§ Ù„ÛŒÙ†Ú© Ù…Ù‚Ø§Ù„Ù‡:'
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
                      ? 'Ø§ÙØ²ÙˆÙ†Ù‡ Ù…Ø±ÙˆØ±Ú¯Ø± Ø¨Ø±Ø§ÛŒ Ù¾ÛŒØ¯Ø§ Ú©Ø±Ø¯Ù† Ù†Ø³Ø®Ù‡â€ŒÙ‡Ø§ÛŒ Ù‚Ø§Ù†ÙˆÙ†ÛŒ Ùˆ Ø±Ø§ÛŒÚ¯Ø§Ù† Ù…Ù‚Ø§Ù„Ø§Øª Ø¹Ù„Ù…ÛŒ Ù‡Ù†Ú¯Ø§Ù… Ú¯Ø´Øªâ€ŒÙˆÚ¯Ø°Ø§Ø± Ø¯Ø± ÙˆØ¨.'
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
                      ? 'Ù¾ÛŒØ¯Ø§ Ú©Ø±Ø¯Ù† Ù†Ø³Ø®Ù‡ Ø¢Ø²Ø§Ø¯ Ù…Ù‚Ø§Ù„Ù‡ ØªÙ†Ù‡Ø§ Ø¨Ø§ ÙˆØ§Ø±Ø¯ Ú©Ø±Ø¯Ù† Ø´Ù†Ø§Ø³Ù‡ Ø¯ÛŒØ¬ÛŒØªØ§Ù„ (DOI) ÛŒØ§ Ù„ÛŒÙ†Ú© ØµÙØ­Ù‡ Ù…Ù‚Ø§Ù„Ù‡.'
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
                      ? 'Ø§ÙØ²ÙˆÙ†Ù‡â€ŒØ§ÛŒ Ø³Ø±ÛŒØ¹ Ø¨Ø±Ø§ÛŒ Ù¾ÛŒØ¯Ø§ Ú©Ø±Ø¯Ù† Ùˆ Ø¯Ø§Ù†Ù„ÙˆØ¯ Ù†Ø³Ø®Ù‡â€ŒÙ‡Ø§ÛŒ Ø±Ø§ÛŒÚ¯Ø§Ù† Ù…Ù‚Ø§Ù„Ø§Øª Ø¹Ù„Ù…ÛŒ Ø¨Ø§ ÛŒÚ© Ú©Ù„ÛŒÚ©.'
                      : 'Chrome & Firefox extension to download free academic papers with a single click.'}
                  </p>
                </a>
              </div>

              {/* Interactive DOI Resolver */}
              <div className="rounded-xl bg-slate-50 dark:bg-slate-950/60 p-3.5 space-y-2.5">
                <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  {lang === 'fa'
                    ? 'Ø´Ù†Ø§Ø³Ù‡ DOI ÛŒØ§ Ù„ÛŒÙ†Ú© ØµÙØ­Ù‡ Ù…Ù‚Ø§Ù„Ù‡ Ø±Ø§ ÙˆØ§Ø±Ø¯ Ú©Ù†ÛŒØ¯:'
                    : 'Paste Paper DOI or Article URL:'}
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={doiInput}
                    onChange={(e) => setDoiInput(e.target.value)}
                    placeholder="Ù…Ø«Ù„Ø§Ù‹: 10.1109/JPROC.2020.123456 ÛŒØ§ Ù„ÛŒÙ†Ú© ØµÙØ­Ù‡ Ú˜ÙˆØ±Ù†Ø§Ù„..."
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
                      <span>{lang === 'fa' ? 'Ø¯Ø± OA Button' : 'In OA Button'}</span>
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
                      <span>{lang === 'fa' ? 'Ø¯Ø± OA.mg' : 'In OA.mg'}</span>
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
                  {lang === 'fa' ? 'ØªÙˆØµÛŒÙ‡ Ø§Ø®Ù„Ø§Ù‚ÛŒ Ùˆ Ù¾Ú˜ÙˆÙ‡Ø´ÛŒ Ø¯Ø§Ù†Ø´ÛŒØ§Ø±:' : 'DaneshYar Research Advisory:'}
                </span>
                <p className="leading-relaxed">
                  {lang === 'fa'
                    ? 'Ø¨Ø±Ø§ÛŒ Ø¯Ø³ØªØ±Ø³ÛŒ Ù‚Ø§Ù†ÙˆÙ†ÛŒ Ùˆ Ù…Ø·Ù…Ø¦Ù†ØŒ Ø¨Ù‡ØªØ±Ù‡ Ù‡Ù…ÛŒØ´Ù‡ Ø§ÙˆÙ„ Ø³Ø±Ø§Øº Ù…Ù†Ø§Ø¨Ø¹ Open Access Ø±Ø³Ù…ÛŒ (COREØŒ DOAJ Ùˆ Unpaywall) Ùˆ Ù†Ø³Ø®Ù‡â€ŒÙ‡Ø§ÛŒ Ù…Ù†ØªØ´Ø±Ø´Ø¯Ù‡ Ø¯Ø± Ù…Ø®Ø§Ø²Ù† Ø±Ø³Ù…ÛŒ Ø¯Ø§Ù†Ø´Ú¯Ø§Ù‡â€ŒÙ‡Ø§ (Ù…Ø§Ù†Ù†Ø¯ arXiv ÛŒØ§ Ù…Ø®Ø²Ù† Ø¯Ø§Ù†Ø´Ú¯Ø§Ù‡ Ù†ÙˆÛŒØ³Ù†Ø¯Ù‡) Ø¨Ø±ÛŒ.'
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
                {lang === 'fa' ? 'Ø§Ø±Ø²Ø´ Ø¯Ø± Ø¨Ø§Ø²Ø§Ø± Ú©Ø§Ø± Ùˆ ÙØ±ØµØªâ€ŒÙ‡Ø§ÛŒ Ø´ØºÙ„ÛŒ' : 'Career Value & Job Market Demand'}
              </div>
              <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-100 leading-relaxed">
                {lang === 'fa' ? detail.marketDemandFa : detail.marketDemandEn}
              </p>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
                {lang === 'fa' ? 'Ú©Ø§Ø±Ø¨Ø±Ø¯Ù‡Ø§ÛŒ ÙˆØ§Ù‚Ø¹ÛŒ Ø¯Ø± Ù¾Ø±ÙˆÚ˜Ù‡â€ŒÙ‡Ø§ÛŒ ØµÙ†Ø¹ØªÛŒ' : 'Real-World Engineering Applications'}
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
                <span>{lang === 'fa' ? 'Ù†Ø±Ù…â€ŒØ§ÙØ²Ø§Ø±Ù‡Ø§ Ùˆ Ø§Ø¨Ø²Ø§Ø±Ù‡Ø§ÛŒ ØµÙ†Ø¹ØªÛŒ Ù…Ø±ØªØ¨Ø·' : 'Industry Standard Toolchain'}</span>
              </div>
              <div className="text-xs sm:text-sm font-mono text-slate-700 dark:text-slate-200">
                {detail.industryTools.join('  Â·  ')}
              </div>
            </div>
          </div>
        )}

        {/* TAB 7: Curated Video Lectures */}
        {activeTab === 'videos' && (
          <div className="space-y-3">
            {detail.curatedVideos.map((vid) => (
              <div
                key={vid.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/75 dark:bg-slate-900/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {vid.source} Â· {vid.duration} Â· {vid.language === 'fa' ? 'Ø¯ÙˆØ±Ù‡ ÙØ§Ø±Ø³ÛŒ' : 'International Lecture'}
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    {lang === 'fa' ? vid.titleFa : vid.titleEn}
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {vid.instructor} â€” {lang === 'fa' ? vid.focusFa : vid.focusEn}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onWatchReel(course)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-sky-300 dark:border-sky-700 bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 text-xs font-semibold whitespace-nowrap shrink-0 hover:bg-sky-100 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>{lang === 'fa' ? 'Ø®Ù„Ø§ØµÙ‡ Ø±ÛŒÙ„Ø² Û³Û°Ø«' : 'Watch 30s Summary'}</span>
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
            <span>{lang === 'fa' ? 'ØªØ´Ø±ÛŒØ­ Û´ Ø³Ø·Ø­ÛŒ ÙØ§ÛŒÙ†Ù…Ù†' : '4-Level Feynman Studio'}</span>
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
              <span>{lang === 'fa' ? 'ÙÙ„Ø´â€ŒÚ©Ø§Ø±Øª' : 'Flashcards'}</span>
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
              <span>{lang === 'fa' ? 'Ø´Ø¨ÛŒÙ‡â€ŒØ³Ø§Ø² Ø¢Ø²Ù…ÙˆÙ†' : 'Exam Quiz'}</span>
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
                  {lang === 'fa' ? `Ø§ÙØ²ÙˆØ¯Ù† Ú©ØªØ§Ø¨ ÛŒØ§ Ù…Ù‚Ø§Ù„Ù‡ Ø¨Ù‡ ${course.code}` : `Add Resource to ${course.code}`}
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
                  {lang === 'fa' ? 'Ú©ØªØ§Ø¨ Ù…Ø±Ø¬Ø¹ (Textbook)' : 'Textbook'}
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
                  {lang === 'fa' ? 'Ù…Ù‚Ø§Ù„Ù‡ Ø¹Ù„Ù…ÛŒ / ISI' : 'Scientific Paper'}
                </button>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {lang === 'fa' ? 'Ø¹Ù†ÙˆØ§Ù† ÙØ§Ø±Ø³ÛŒ Ù…Ù†Ø¨Ø¹:' : 'Persian Title:'}
                </label>
                <input
                  type="text"
                  required
                  value={newResTitleFa}
                  onChange={(e) => setNewResTitleFa(e.target.value)}
                  placeholder="Ù…Ø«Ù„Ø§Ù‹: Ù…Ø¨Ø§Ù†ÛŒ Ù…Ø¯Ø§Ø±Ù‡Ø§ÛŒ Ø§Ù„Ú©ØªØ±ÛŒÚ©ÛŒ"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {lang === 'fa' ? 'Ø¹Ù†ÙˆØ§Ù† Ø§Ù†Ú¯Ù„ÛŒØ³ÛŒ Ù…Ù†Ø¨Ø¹:' : 'English Title:'}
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
                    {lang === 'fa' ? 'Ù†ÙˆÛŒØ³Ù†Ø¯Ù‡ / Ù†ÙˆÛŒØ³Ù†Ø¯Ú¯Ø§Ù†:' : 'Authors:'}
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
                    {lang === 'fa' ? 'Ù¾Ù„ØªÙØ±Ù… Ù¾Ø§ÛŒÚ¯Ø§Ù‡ Ø¹Ù„Ù…ÛŒ:' : 'Scientific Platform:'}
                  </label>
                  <select
                    value={newResPlatform}
                    onChange={(e) => setNewResPlatform(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs"
                  >
                    <option value="LibGen">Library Genesis (LibGen)</option>
                    <option value="CORE">CORE (Ù…Ø®Ø§Ø²Ù† Ø±Ø³Ù…ÛŒ)</option>
                    <option value="DOAJ">DOAJ (Ø¯Ø³ØªØ±Ø³ÛŒ Ø¢Ø²Ø§Ø¯)</option>
                    <option value="OA.mg">OA.mg (Ø¬Ø³ØªØ¬ÙˆÛŒ Ù‡ÙˆØ´Ù…Ù†Ø¯)</option>
                    <option value="Unpaywall">Unpaywall</option>
                    <option value="OpenAccessButton">Open Access Button</option>
                    <option value="PaperPanda">PaperPanda</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {lang === 'fa' ? 'Ù„ÛŒÙ†Ú© Ø¯Ø§Ù†Ù„ÙˆØ¯ ÛŒØ§ Ø´Ù†Ø§Ø³Ù‡ DOI (Ø§Ø®ØªÛŒØ§Ø±ÛŒ):' : 'Download URL or DOI:'}
                </label>
                <input
                  type="text"
                  value={newResUrl}
                  onChange={(e) => setNewResUrl(e.target.value)}
                  placeholder="https://... ÛŒØ§ Ø®Ø§Ù„ÛŒ Ø¨Ø±Ø§ÛŒ Ø¬Ø³ØªØ¬ÙˆÛŒ Ø®ÙˆØ¯Ú©Ø§Ø±"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs font-mono"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddResourceModal(false)}
                  className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 cursor-pointer"
                >
                  {lang === 'fa' ? 'Ø§Ù†ØµØ±Ø§Ù' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold cursor-pointer shadow-sm"
                >
                  {lang === 'fa' ? 'Ø«Ø¨Øª Ùˆ Ø°Ø®ÛŒØ±Ù‡ Ù…Ù†Ø¨Ø¹' : 'Save Resource'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

