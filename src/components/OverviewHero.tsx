'use client';
import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calculator,
  FileUp,
  Layers,
  Mic,
  Network,
  Users,
  Sparkles,
  Landmark,
  Box,
  Target,
} from 'lucide-react';
import { Lang, NavSection, ReelLesson } from '../types/app';
import { ENGINEERING_COURSES, ENGINEERING_FIELDS } from '../data/coursesData';
import { LatexBlock } from './MathRenderer';
import { StoryCirclesBar } from './StoryCirclesBar';
import type { LabTab } from './AiEngineeringLab';

interface OverviewHeroProps {
  lang: Lang;
  reels?: ReelLesson[];
  onNavigate: (section: NavSection) => void;
  onOpenLabTab: (tab: LabTab) => void;
  onOpenDeckTab: (tab: 'flashcards' | 'quiz' | 'voice') => void;
  onOpenReelStory: (reelIndex: number) => void;
  viewedReelIds?: string[];
}

export const OverviewHero: React.FC<OverviewHeroProps> = ({
  lang,
  reels,
  onNavigate,
  onOpenLabTab,
  onOpenDeckTab,
  onOpenReelStory,
  viewedReelIds = [],
}) => {
  const DirArrow = lang === 'fa' ? ArrowLeft : ArrowRight;

  const capabilities = [
    {
      id: 'exam-sprint',
      icon: Target,
      titleFa: 'ðŸŽ¯ Ø¢Ù…Ø§Ø¯Ú¯ÛŒ Ù‡ÙˆØ´Ù…Ù†Ø¯ Ø§Ù…ØªØ­Ø§Ù† Ø§Ø² Ø±ÙˆÛŒ Ø¬Ø²ÙˆÙ‡â€ŒÙ‡Ø§ÛŒ Ø®ÙˆØ¯ØªØ§Ù†',
      titleEn: 'ðŸŽ¯ Smart Exam Prep From Your Own Notes',
      descFa: 'Ø¢Ø²Ù…ÙˆÙ† ØªØ´Ø®ÛŒØµÛŒ Ú©ÙˆØªØ§Ù‡ØŒ ØªÙ‚ÙˆÛŒÙ… Ø±ÙˆØ²Ø§Ù†Ù‡ ØªØ§ Ø±ÙˆØ² Ø§Ù…ØªØ­Ø§Ù†ØŒ Ø³ÙˆØ§Ù„ Ùˆ ÙÙ„Ø´â€ŒÚ©Ø§Ø±Øª Ø¨Ø§ Ø§Ø±Ø¬Ø§Ø¹ Ø¯Ù‚ÛŒÙ‚ Ø¨Ù‡ ØµÙØ­Ù‡ Ø¬Ø²ÙˆÙ‡ Ùˆ Ø­Ù„ Ú¯Ø§Ù…â€ŒØ¨Ù‡â€ŒÚ¯Ø§Ù… Ø¨Ø§ Ø³Ø±Ù†Ø®.',
      descEn: 'Diagnostic test, day-by-day roadmap, flashcards citing note pages, and guided problem solving with socratic hints.',
      action: () => onNavigate('exam-sprint'),
    },
    {
      id: 'solver',
      icon: Calculator,
      titleFa: 'Ø­Ù„ Ú¯Ø§Ù…â€ŒØ¨Ù‡â€ŒÚ¯Ø§Ù… ÙØ±Ù…ÙˆÙ„â€ŒÙ‡Ø§ Ø¨Ø§ LaTeX',
      titleEn: 'AI Math & Circuit Formula Solver',
      descFa: 'ØªØ­Ù„ÛŒÙ„ Ø§Ù†ØªÚ¯Ø±Ø§Ù„ØŒ Ù…Ø¹Ø§Ø¯Ù„Ø§Øª Ø¯ÛŒÙØ±Ø§Ù†Ø³ÛŒÙ„ØŒ Ù…Ø¯Ø§Ø±Ù‡Ø§ÛŒ KVL/KCL Ùˆ Ø§Ø«Ø¨Ø§Øªâ€ŒÙ‡Ø§ÛŒ ÙÛŒØ²ÛŒÚ© Ø¨Ø§ Ø®Ø±ÙˆØ¬ÛŒ Ø±ÛŒØ§Ø¶ÛŒ Ø§Ø³ØªØ§Ù†Ø¯Ø§Ø±Ø¯.',
      descEn: 'Step-by-step calculus, circuit analysis, and physics derivations rendered cleanly with KaTeX.',
      action: () => onOpenLabTab('solver'),
    },
    {
      id: 'mindmap',
      icon: Network,
      titleFa: 'Ù†Ù‚Ø´Ù‡ Ø³Ù‡â€ŒØ¨Ø¹Ø¯ÛŒ Ù¾ÛŒØ´â€ŒÙ†ÛŒØ§Ø² Ø¯Ø±ÙˆØ³',
      titleEn: 'Interactive 3D Course Mind Map',
      descFa: 'Ú©Ø§ÙˆØ´ Ø³Ù‡â€ŒØ¨Ø¹Ø¯ÛŒ Ø²Ù†Ø¬ÛŒØ±Ù‡ Ù¾ÛŒØ´â€ŒÙ†ÛŒØ§Ø²Ù‡Ø§ Ùˆ Ù‡Ù…â€ŒÙ†ÛŒØ§Ø²Ù‡Ø§ÛŒ Ø±Ø´ØªÙ‡â€ŒÙ‡Ø§ÛŒ Ø¨Ø±Ù‚ØŒ Ú©Ø§Ù…Ù¾ÛŒÙˆØªØ± Ùˆ Ù…Ú©Ø§Ù†ÛŒÚ©.',
      descEn: 'Explore 3D prerequisite graphs linking foundational math, core engineering, and electives.',
      action: () => onNavigate('courses'),
    },
    {
      id: 'leitner',
      icon: Layers,
      titleFa: 'ÙÙ„Ø´â€ŒÚ©Ø§Ø±Øª Ù‡ÙˆØ´Ù…Ù†Ø¯ Ø¬Ø¹Ø¨Ù‡ Ù„Ø§ÛŒØªÙ†Ø±',
      titleEn: 'Spaced Repetition Leitner Box',
      descFa: 'ØªÚ©Ø±Ø§Ø± ÙØ§ØµÙ„Ù‡â€ŒØ¯Ø§Ø± Ûµ Ù…Ø±Ø­Ù„Ù‡â€ŒØ§ÛŒ Ø¨Ø§ Ø³Ø§Ø®Øª Ø®ÙˆØ¯Ú©Ø§Ø± Ú©Ø§Ø±Øª Ø§Ø² Ø±ÙˆÛŒ Ø¬Ø²ÙˆØ§Øª Ùˆ Ù¾Ø§ÛŒØ´ ØªØ³Ù„Ø·.',
      descEn: '5-box spaced repetition with automatic AI card generation and persistent mastery tracking.',
      action: () => onOpenDeckTab('flashcards'),
    },
    {
      id: 'voice',
      icon: Mic,
      titleFa: 'Ù…Ø±Ø¨ÛŒ ØµÙˆØªÛŒ Ø²Ù†Ø¯Ù‡ Ø¢Ø²Ù…ÙˆÙ† Ø´ÙØ§Ù‡ÛŒ',
      titleEn: 'Voice AI Study Coach',
      descFa: 'Ú¯ÙØªÚ¯ÙˆÛŒ ØµÙˆØªÛŒ Ø¯ÙˆØ·Ø±ÙÙ‡ Ø¨Ù„Ø§Ø¯Ø±Ù†Ú¯ Ø¨Ø±Ø§ÛŒ Ø¢Ù…Ø§Ø¯Ú¯ÛŒ Ø¢Ø²Ù…ÙˆÙ† Ø´ÙØ§Ù‡ÛŒØŒ Ø¯ÙØ§Ø¹ Ùˆ ØªÙ…Ø±ÛŒÙ† Ù…ÙØ§Ù‡ÛŒÙ… Ø¹Ù…ÛŒÙ‚.',
      descEn: 'Two-way spoken coaching for oral exam prep, Socratic drilling, and thesis defense.',
      action: () => onOpenDeckTab('voice'),
    },
    {
      id: 'pdf',
      icon: FileUp,
      titleFa: 'Ø§Ø³ØªØ®Ø±Ø§Ø¬ Ù‡ÙˆØ´Ù…Ù†Ø¯ Ø§Ø³Ù„Ø§ÛŒØ¯ Ùˆ Ø¬Ø²ÙˆÙ‡ PDF',
      titleEn: 'Smart PDF Slide & Note Extractor',
      descFa: 'Ø¨Ø§Ø±Ú¯Ø°Ø§Ø±ÛŒ Ø§Ø³Ù„Ø§ÛŒØ¯Ù‡Ø§ÛŒ Ø§Ø³ØªØ§Ø¯ Ø¨Ø±Ø§ÛŒ Ø¯Ø±ÛŒØ§ÙØª ÙÙˆØ±ÛŒ Ø®Ù„Ø§ØµÙ‡ØŒ ÙØ±Ù…ÙˆÙ„â€ŒÙ‡Ø§ØŒ ÙÙ„Ø´â€ŒÚ©Ø§Ø±Øª Ùˆ Ø³ÙˆØ§Ù„Ø§Øª Ø§Ù…ØªØ­Ø§Ù†ÛŒ.',
      descEn: 'Drop lecture PDFs or photos to extract summaries, LaTeX formulas, flashcards, and exam questions.',
      action: () => onOpenLabTab('pdf'),
    },
    {
      id: 'rooms',
      icon: Users,
      titleFa: 'Ø§ØªØ§Ù‚â€ŒÙ‡Ø§ÛŒ Ù…Ø·Ø§Ù„Ø¹Ù‡ Ø§Ø´ØªØ±Ø§Ú©ÛŒ Ø²Ù†Ø¯Ù‡',
      titleEn: 'Collaborative Virtual Study Rooms',
      descFa: 'ØªØ§ÛŒÙ…Ø± Ù¾ÙˆÙ…ÙˆØ¯ÙˆØ±Ùˆ Ù‡Ù…Ú¯Ø§Ù…â€ŒØ³Ø§Ø²ÛŒâ€ŒØ´Ø¯Ù‡ØŒ Ø§Ù‡Ø¯Ø§Ù Ø±ÙˆØ²Ø§Ù†Ù‡ ØªÛŒÙ…ÛŒ Ùˆ ØªØ®ØªÙ‡ ÙØ±Ù…ÙˆÙ„â€ŒÙ†ÙˆÛŒØ³ÛŒ Ù…Ø´ØªØ±Ú©.',
      descEn: 'Server-synced Pomodoro timers, shared daily goals, and real-time collaborative scratchpads.',
      action: () => onNavigate('study-rooms'),
    },
    {
      id: 'campus',
      icon: Landmark,
      titleFa: 'ØªØ±ÛŒØ¨ÙˆÙ† Ù‡Ù…â€ŒØ¯Ø§Ù†Ø´Ú¯Ø§Ù‡ÛŒ Ùˆ Ù†Ø¸Ø±Ø³Ù†Ø¬ÛŒ Ø²Ù†Ø¯Ù‡',
      titleEn: 'Campus & Society Student Voice',
      descFa: 'ØªØ§Ù„Ø§Ø± Ú¯ÙØªÚ¯Ùˆ Ø¯Ø±Ø¨Ø§Ø±Ù‡ Ø¢ÛŒÙ†Ø¯Ù‡ Ù…Ù‡Ù†Ø¯Ø³ÛŒØŒ Ù…Ù‡Ø§Ø¬Ø±ØªØŒ ØµÙ†Ø¹Øª Ùˆ Ù†Ø¸Ø±Ø³Ù†Ø¬ÛŒâ€ŒÙ‡Ø§ÛŒ Ø²Ù†Ø¯Ù‡ Ø¨Ø§ ØªØ­Ù„ÛŒÙ„ Ù…ØªÙˆØ§Ø²Ù† Ù‡ÙˆØ´ Ù…ØµÙ†ÙˆØ¹ÛŒ.',
      descEn: 'Open student forum on career hurdles, engineering ethics, live polls, and balanced AI perspectives.',
      action: () => onNavigate('campus'),
    },
    {
      id: 'models3d',
      icon: Box,
      titleFa: 'Ù…Ø¯Ù„â€ŒÙ‡Ø§ÛŒ Ø³Ù‡â€ŒØ¨Ø¹Ø¯ÛŒ Ùˆ ØºÙˆÙ„ Ù…Ø±Ø­Ù„Ù‡ Ø¢Ø®Ø±',
      titleEn: '3D Models & Hardest Exam Solver',
      descFa: 'ØªØ¬Ø³Ù… Ø³Ù‡â€ŒØ¨Ø¹Ø¯ÛŒ Ø³ÛŒÙ…â€ŒÙ¾ÛŒÚ†ØŒ Ù¾ÛŒØ³ØªÙˆÙ†ØŒ Ø´Ø¨Ú©Ù‡ Ø¹ØµØ¨ÛŒ Ùˆ Ø¨Ù„ÙˆØ± Ù‡Ù…Ø±Ø§Ù‡ Ø¨Ø§ Ø§Ø«Ø¨Ø§Øª Ùˆ Ø­Ù„ Ú¯Ø§Ù…â€ŒØ¨Ù‡â€ŒÚ¯Ø§Ù… Ø³Ø®Øªâ€ŒØªØ±ÛŒÙ† Ø³ÙˆØ§Ù„Ø§Øª Ø§Ù…ØªØ­Ø§Ù†ÛŒ.',
      descEn: 'Interactive 3D electromagnetic, mechanical, neural, and crystal models paired with 4-step toughest exam solvers.',
      action: () => onNavigate('courses'),
    },
    {
      id: 'papers',
      icon: BookOpen,
      titleFa: 'Ù¾Ø§ÛŒÚ¯Ø§Ù‡ Ù…Ù‚Ø§Ù„Ø§Øª Ùˆ Ú©ØªØ¨ Ù…Ø±Ø¬Ø¹',
      titleEn: 'Academic Research & Textbook Hub',
      descFa: 'Ø¯Ø³ØªØ±Ø³ÛŒ Ø¢Ø²Ø§Ø¯ Ø¨Ù‡ Ù…Ø±Ø§Ø¬Ø¹ Ø¹Ù„Ù…ÛŒ Ø¯Ø§Ù†Ø´Ú¯Ø§Ù‡ÛŒØŒ Ù…Ù‚Ø§Ù„Ø§Øª Ù¾Ú˜ÙˆÙ‡Ø´ÛŒ Ùˆ ØªÚ©Ø³Øªâ€ŒØ¨ÙˆÚ©â€ŒÙ‡Ø§ Ø§Ø² Ø·Ø±ÛŒÙ‚ Ù¾Ø§ÛŒÚ¯Ø§Ù‡â€ŒÙ‡Ø§ÛŒ Ù…Ø¹ØªØ¨Ø± COREØŒ DOAJØŒ arXiv Ùˆ Unpaywall.',
      descEn: 'Open access to academic textbooks, reference materials, and research papers via CORE, DOAJ, arXiv, and Unpaywall.',
      action: () => onNavigate('articles'),
    },
  ];

  const stats = [
    {
      value: `${ENGINEERING_COURSES.length}+`,
      label: lang === 'fa' ? 'Ø¯Ø±Ø³ Ø§Ø² Ù‡Ø³ØªÙ‡â€ŒØ§ÛŒ ØªØ§ Ø¹Ù„ÙˆÙ… Ø³ÛŒØ§Ø³ÛŒ' : 'Courses: Nuclear to Political Sci.',
    },
    {
      value: `${ENGINEERING_FIELDS.length}`,
      label: lang === 'fa' ? 'Ø±Ø´ØªÙ‡ Ø¯Ø§Ù†Ø´Ú¯Ø§Ù‡ÛŒ Ø¯Ø± Û±Û° Ø¯Ø§Ù†Ø´Ú©Ø¯Ù‡' : 'University Fields Â· 10 Faculties',
    },
    {
      value: lang === 'fa' ? 'Û¶ Ù…Ø¯Ù„ Ø³Ù‡â€ŒØ¨Ø¹Ø¯ÛŒ' : '6 3D Labs',
      label: lang === 'fa' ? 'Ø±Ø§Ú©ØªÙˆØ±ØŒ Ú˜Ø¦ÙˆÙ¾Ù„ÛŒØªÛŒÚ©ØŒ Ø´Ø¨Ú©Ù‡ Ø¹ØµØ¨ÛŒ Ùˆ...' : 'Reactor, Globe, Neural Net & more',
    },
    {
      value: 'LaTeX',
      label: lang === 'fa' ? 'Ø±Ù†Ø¯Ø± Ø¯Ù‚ÛŒÙ‚ Ù…Ø¹Ø§Ø¯Ù„Ø§Øª Ùˆ Ú†Ø§Ø±Ú†ÙˆØ¨â€ŒÙ‡Ø§' : 'Precision Mathematical Typesetting',
    },
  ];


  // Strip decorative leading emoji from titles (icons already carry that role)
  const cleanTitle = (t: string) => t.replace(/^[^\p{L}\p{N}]+/u, '');

  const groups: Array<{ id: string; titleFa: string; titleEn: string; ids: string[] }> = [
    {
      id: 'learn',
      titleFa: 'ÛŒØ§Ø¯Ú¯ÛŒØ±ÛŒ Ùˆ Ù…Ø±ÙˆØ±',
      titleEn: 'Learn & review',
      ids: ['exam-sprint', 'solver', 'leitner', 'voice', 'pdf', 'mindmap', 'models3d'],
    },
    {
      id: 'together',
      titleFa: 'Ú©Ø§Ø± Ú¯Ø±ÙˆÙ‡ÛŒ Ùˆ Ù…Ù†Ø§Ø¨Ø¹',
      titleEn: 'Together & sources',
      ids: ['rooms', 'campus', 'papers'],
    },
  ];

  const sheetRows: Array<{ labelFa: string; labelEn: string; math: string; final?: boolean }> = [
    {
      labelFa: 'Ù…Ø¹Ø§Ø¯Ù„Ù‡',
      labelEn: 'Equation',
      math: 'L\\,\\ddot{i}+R\\,\\dot{i}+\\tfrac{1}{C}\\,i=0',
    },
    {
      labelFa: 'Ù„Ø§Ù¾Ù„Ø§Ø³',
      labelEn: 'Laplace',
      math: '\\left(Ls^{2}+Rs+\\tfrac{1}{C}\\right)I(s)=0',
    },
    {
      labelFa: 'ØªØ¹Ø±ÛŒÙ',
      labelEn: 'Define',
      math: '\\alpha=\\tfrac{R}{2L},\\;\\omega_0=\\tfrac{1}{\\sqrt{LC}}',
    },
    {
      labelFa: 'Ø±ÛŒØ´Ù‡â€ŒÙ‡Ø§',
      labelEn: 'Roots',
      math: 's=-\\alpha\\pm\\sqrt{\\alpha^{2}-\\omega_0^{2}}',
    },
    {
      labelFa: 'Ù…ÛŒØ±Ø§ÛŒÛŒ Ø¨Ø­Ø±Ø§Ù†ÛŒ',
      labelEn: 'Critical',
      math: '\\alpha=\\omega_0\\;\\Rightarrow\\;R=2\\sqrt{L/C}',
      final: true,
    },
  ];

  const primaryBtn =
    'inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-900 text-white dark:bg-amber-300 dark:text-slate-950 text-sm font-bold shadow-[0_3px_0_0_var(--color-sky-600)] dark:shadow-[0_3px_0_0_var(--color-sky-400)] hover:-translate-y-px active:translate-y-[2px] active:shadow-none transition-transform cursor-pointer';
  const secondaryBtn =
    'inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-white/80 dark:bg-slate-900/60 hover:border-sky-600 dark:hover:border-sky-400 text-slate-900 dark:text-slate-100 text-sm font-semibold transition-colors cursor-pointer';

  return (
    <div className="space-y-12 sm:space-y-16">
      {/* Hero: statement on the left, a worked solution on the right */}
      <section className="relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center pt-2 sm:pt-6">
          <div className="lg:col-span-7 space-y-7">
            <h1 className="text-[1.9rem] sm:text-4xl lg:text-5xl font-extrabold text-slate-900 dark:text-white leading-[1.45] sm:leading-[1.4] [text-wrap:balance]">
              {lang === 'fa'
                ? 'ØªØ³Ù„Ø· Ø¹Ù…ÛŒÙ‚ Ø¨Ø± Ù‡Ù…Ù‡ Ø¹Ù„ÙˆÙ… Ø¯Ø§Ù†Ø´Ú¯Ø§Ù‡ÛŒØ› Ø§Ø² Ù…Ù‡Ù†Ø¯Ø³ÛŒ Ù‡Ø³ØªÙ‡â€ŒØ§ÛŒ ØªØ§ Ø¹Ù„ÙˆÙ… Ø³ÛŒØ§Ø³ÛŒ'
                : 'Master University Disciplines from Nuclear Engineering to Political Science'}
            </h1>
            <p className="text-base sm:text-lg text-slate-700 dark:text-slate-300 leading-[1.95] max-w-[62ch]">
              {lang === 'fa'
                ? `Ø¯Ø§Ù†Ø´ÛŒØ§Ø± ${ENGINEERING_COURSES.length} Ø¯Ø±Ø³ Ø³Ø±ÙØµÙ„ Ø±Ø³Ù…ÛŒ Ø¯Ø± ${ENGINEERING_FIELDS.length} Ø±Ø´ØªÙ‡ Ø¯Ø§Ù†Ø´Ú¯Ø§Ù‡ÛŒ (Ù…Ù‡Ù†Ø¯Ø³ÛŒ Ù‡Ø³ØªÙ‡â€ŒØ§ÛŒØŒ Ø¨Ø±Ù‚ØŒ Ú©Ø§Ù…Ù¾ÛŒÙˆØªØ±ØŒ Ù¾Ø²Ø´Ú©ÛŒØŒ Ø­Ù‚ÙˆÙ‚ØŒ Ø§Ù‚ØªØµØ§Ø¯ØŒ Ø±ÙˆØ§Ù†â€ŒØ´Ù†Ø§Ø³ÛŒ ØªØ§ Ø¹Ù„ÙˆÙ… Ø³ÛŒØ§Ø³ÛŒ Ùˆ Ø±ÙˆØ§Ø¨Ø· Ø¨ÛŒÙ†â€ŒØ§Ù„Ù…Ù„Ù„) Ø±Ø§ Ù‡Ù…Ø±Ø§Ù‡ Ø¨Ø§ Ù†Ù‚Ø´Ù‡ Ø³Ù‡â€ŒØ¨Ø¹Ø¯ÛŒ Ù¾ÛŒØ´â€ŒÙ†ÛŒØ§Ø²Ù‡Ø§ØŒ Ù…Ø¯Ù„â€ŒÙ‡Ø§ÛŒ Ø³Ù‡â€ŒØ¨Ø¹Ø¯ÛŒ ØªØ¹Ø§Ù…Ù„ÛŒ Ùˆ Ø¯Ø³ØªÛŒØ§Ø± ÙØ§ÛŒÙ†Ù…Ù† ÛŒÚ©Ø¬Ø§ Ú¯Ø±Ø¯ Ø¢ÙˆØ±Ø¯Ù‡ Ø§Ø³Øª.`
                : `DaneshYar unifies ${ENGINEERING_COURSES.length} official curriculum courses across ${ENGINEERING_FIELDS.length} disciplines (from Nuclear Engineering, Medicine, Law, and Economics to Political Science & IR) with 3D prerequisite graphs, interactive 3D labs, and Feynman AI.`}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button type="button" onClick={() => onNavigate('exam-sprint')} className={primaryBtn}>
                <Target className="w-4 h-4" aria-hidden="true" />
                <span>{lang === 'fa' ? 'Ø¨Ø±Ø§ÛŒ Ø§Ù…ØªØ­Ø§Ù† Ø¨Ø¹Ø¯ÛŒâ€ŒØ§Øª Ø¨Ø±Ù†Ø§Ù…Ù‡ Ø¨Ø³Ø§Ø²' : 'Build Your Exam Prep Plan'}</span>
              </button>
              <button type="button" onClick={() => onOpenLabTab('solver')} className={secondaryBtn}>
                <Calculator className="w-4 h-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                <span>{lang === 'fa' ? 'Ø­Ù„ ÙØ±Ù…ÙˆÙ„ Ùˆ Ù…Ø¹Ø§Ø¯Ù„Ù‡' : 'Formula Solver'}</span>
              </button>
              <button type="button" onClick={() => onOpenLabTab('feynman')} className={secondaryBtn}>
                <Sparkles className="w-4 h-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                <span>{lang === 'fa' ? 'Ø¯Ø³ØªÛŒØ§Ø± ÙØ§ÛŒÙ†Ù…Ù†' : 'Feynman AI'}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('courses')}
              className="group inline-flex items-center gap-2 text-sm font-semibold text-sky-700 dark:text-sky-300 underline decoration-sky-300 dark:decoration-sky-700 underline-offset-[6px] hover:decoration-current cursor-pointer"
            >
              <Network className="w-4 h-4" aria-hidden="true" />
              <span>{lang === 'fa' ? 'Ù†Ù‚Ø´Ù‡ Ø³Ù‡â€ŒØ¨Ø¹Ø¯ÛŒ Ùˆ Ú©Ø§ØªØ§Ù„ÙˆÚ¯ Ø¯Ø±ÙˆØ³' : '3D Mind Map & Courses'}</span>
              <DirArrow className="w-4 h-4 transition-transform rtl:group-hover:-translate-x-0.5 ltr:group-hover:translate-x-0.5" aria-hidden="true" />
            </button>
          </div>

          {/* The memorable element: one solved problem, drawn like a page of an engineer's notebook */}
          <figure className="lg:col-span-5 m-0">
            <div className="solution-sheet rounded-2xl overflow-hidden">
              <div className="relative z-[1] flex items-center justify-between gap-3 px-5 h-9 border-b border-slate-300/70 dark:border-slate-600/50 bg-slate-100/80 dark:bg-slate-900/60">
                <span className="text-sm font-bold text-slate-900 dark:text-white whitespace-nowrap">
                  {lang === 'fa' ? 'Ù…Ø¯Ø§Ø± RLC Ø³Ø±ÛŒ' : 'Series RLC circuit'}
                </span>
                <span className="hidden sm:inline text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                  {lang === 'fa' ? 'Ú†Ù‡ Ø²Ù…Ø§Ù†ÛŒ Ù†ÙˆØ³Ø§Ù† Ù†Ù…ÛŒâ€ŒÚ©Ù†Ø¯ØŸ' : 'When does it stop ringing?'}
                </span>
              </div>
              <div>
                {sheetRows.map((row, i) => (
                  <div
                    key={row.labelEn}
                    className="sheet-row grid items-center"
                    style={{ ['--i' as string]: i, gridTemplateColumns: 'var(--margin) 1fr' } as React.CSSProperties}
                  >
                    <div className="px-3 text-[11px] leading-tight font-semibold text-slate-600 dark:text-slate-400 text-center">
                      {lang === 'fa' ? row.labelFa : row.labelEn}
                    </div>
                    <div className="ps-4 sm:ps-5 pe-3 py-3 text-[0.95rem] sm:text-lg text-slate-900 dark:text-slate-100 overflow-x-auto">
                      {row.final ? (
                        <span className="marker-hl inline-block">
                          <LatexBlock math={row.math} displayMode={false} className="my-0" />
                        </span>
                      ) : (
                        <LatexBlock math={row.math} displayMode={false} className="my-0" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <figcaption className="mt-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-3 text-xs text-slate-600 dark:text-slate-400">
              <span>
                {lang === 'fa'
                  ? 'Ù†Ù…ÙˆÙ†Ù‡â€ŒØ§ÛŒ Ø§Ø² Ø®Ø±ÙˆØ¬ÛŒ Ø­Ù„â€ŒÚ©Ù†Ù†Ø¯Ù‡Ø› Ù‡Ø± Ú¯Ø§Ù… Ù‚Ø§Ø¨Ù„ Ø¨Ø±Ø±Ø³ÛŒ Ùˆ Ù¾Ø±Ø³ÛŒØ¯Ù† Ø§Ø³Øª.'
                  : 'Sample solver output â€” every step can be checked and questioned.'}
              </span>
              <button
                type="button"
                onClick={() => onOpenLabTab('solver')}
                className="shrink-0 font-semibold text-sky-700 dark:text-sky-300 hover:underline cursor-pointer"
              >
                {lang === 'fa' ? 'Ù…Ø³Ø¦Ù„Ù‡â€ŒÛŒ Ø®ÙˆØ¯Øª Ø±Ø§ Ø¨Ø¯Ù‡' : 'Try your own'}
              </button>
            </figcaption>
          </figure>
        </div>

        {/* Facts, set like a table: heavy rule on top, hairlines between */}
        <dl className="mt-12 pt-6 border-t-2 border-slate-900 dark:border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-y-6">
          {stats.map((st, idx) => (
            <div
              key={idx}
              className="flex flex-col gap-1 pe-4 lg:ps-6 lg:border-s border-slate-300 dark:border-slate-700 lg:first:border-s-0 lg:first:ps-0"
            >
              <dt className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 order-2">{st.label}</dt>
              <dd className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tabular-nums font-mono order-1">
                <span dir="ltr" className="inline-block">{st.value}</span>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Instagram-Style DaneshReels Story Circles */}
      <StoryCirclesBar
        lang={lang}
        reels={reels}
        onOpenReel={(_, idx) => onOpenReelStory(idx)}
        viewedIds={viewedReelIds}
      />

      {/* Tool index: a table of contents rather than a wall of identical cards */}
      <section className="space-y-8" aria-labelledby="tools-heading">
        <div className="max-w-2xl">
          <h2 id="tools-heading" className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white leading-snug">
            {lang === 'fa' ? 'Ø§Ø¨Ø²Ø§Ø±Ù‡Ø§ÛŒ Ù‡ÙˆØ´Ù…Ù†Ø¯ Ùˆ ØªØ®ØµØµÛŒ ÛŒØ§Ø¯Ú¯ÛŒØ±ÛŒ Ù…Ù‡Ù†Ø¯Ø³ÛŒ' : 'Advanced Engineering Study Suite'}
          </h2>
          <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 mt-2 leading-[1.9]">
            {lang === 'fa'
              ? 'Ù‡Ø± Ø§Ø¨Ø²Ø§Ø± Ù…Ø³ØªÙ‚ÛŒÙ…Ø§Ù‹ Ø¨Ù‡ Ø¯Ø±ÙˆØ³ Ø¯Ø§Ù†Ø´Ú¯Ø§Ù‡ÛŒØŒ ÙØ±Ù…ÙˆÙ„â€ŒÙ‡Ø§ Ùˆ Ú†Ø±Ø®Ù‡ Ù…Ø±ÙˆØ± Ø´Ù…Ø§ Ù…ØªØµÙ„ Ø§Ø³Øª.'
              : 'Each tool connects directly to your university curriculum, LaTeX derivations, and active recall deck.'}
          </p>
        </div>

        {groups.map((group) => {
          const items = group.ids
            .map((id) => capabilities.find((c) => c.id === id))
            .filter((c): c is (typeof capabilities)[number] => Boolean(c));
          return (
            <div key={group.id} className="space-y-1">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white pb-2 border-b-2 border-slate-900 dark:border-slate-300">
                {lang === 'fa' ? group.titleFa : group.titleEn}
              </h3>
              <ul className="grid grid-cols-1 lg:grid-cols-2 lg:gap-x-12">
                {items.map((cap) => {
                  const Icon = cap.icon;
                  return (
                    <li key={cap.id} className="border-b border-slate-300/80 dark:border-slate-700/70">
                      <button
                        type="button"
                        onClick={cap.action}
                        className="index-row group w-full text-start flex items-start gap-4 py-4 px-2 rounded-lg cursor-pointer"
                      >
                        <span className="mt-0.5 w-9 h-9 shrink-0 rounded-lg bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-300 flex items-center justify-center">
                          <Icon className="w-[18px] h-[18px]" aria-hidden="true" />
                        </span>
                        <span className="min-w-0 flex-1 space-y-1">
                          <span className="block text-base font-bold text-slate-900 dark:text-white group-hover:text-sky-700 dark:group-hover:text-sky-300 transition-colors">
                            {cleanTitle(lang === 'fa' ? cap.titleFa : cap.titleEn)}
                          </span>
                          <span className="block text-sm text-slate-700 dark:text-slate-300 leading-[1.85] line-clamp-3">
                            {lang === 'fa' ? cap.descFa : cap.descEn}
                          </span>
                        </span>
                        <DirArrow
                          className="w-4 h-4 mt-2 shrink-0 text-slate-400 group-hover:text-sky-600 dark:group-hover:text-sky-300 transition-colors"
                          aria-hidden="true"
                        />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </section>
    </div>
  );
};

