'use client';
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Target,
  Calendar,
  FileText,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  BookOpen,
  ArrowRight,
  Clock,
  TrendingUp,
  Award,
  UploadCloud,
  RefreshCw,
  Layers,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  HelpCircle,
  Brain,
  ListTodo,
} from 'lucide-react';
import { Lang, LeitnerCard, NavSection } from '../types/app';
import { LatexBlock, LatexInline } from './MathRenderer';

interface ExamSprintHubProps {
  lang: Lang;
  onNavigate: (section: NavSection) => void;
  onImportFlashcards: (cards: Omit<LeitnerCard, 'id' | 'box' | 'lastReviewedAt' | 'reviewCount'>[]) => void;
  initialCourseCode?: string;
}

export interface DiagnosticQuestion {
  id: string;
  question: string;
  formulaLatex?: string;
  options: string[];
  correctIndex: number;
  sourceCitation: string;
  confidenceLevel: 'high_certainty' | 'extrapolated_standard';
  confidenceNote: string;
  feynmanExplanation: string;
  weaknessTopic: string;
}

export interface DailyScheduleDay {
  dayNumber: number;
  dayLabel: string;
  focusTopic: string;
  estimatedMinutes: number;
  highYieldTip: string;
  tasks: Array<{ id: string; text: string; done: boolean; sourceRef?: string }>;
}

export interface ExamSprintFlashcard {
  id: string;
  front: string;
  back: string;
  formulaLatex?: string;
  sourceCitation: string;
  confidenceLevel: 'high_certainty' | 'extrapolated_standard';
  confidenceNote: string;
  hint: string;
}

export interface GuidedProblemStep {
  stepNumber: number;
  title: string;
  hint: string;
  explanation: string;
  latex: string;
}

export interface GuidedProblem {
  id: string;
  problemTitle: string;
  difficulty: 'midterm' | 'final' | 'boss';
  sourceCitation: string;
  confidenceLevel: 'high_certainty' | 'extrapolated_standard';
  confidenceNote: string;
  problemLatex: string;
  problemStatement: string;
  socraticHint: string;
  steps: GuidedProblemStep[];
  finalAnswerLatex: string;
  commonExamTrap: string;
}

export interface WeakSpotItem {
  id: string;
  topicName: string;
  currentMasteryPercent: number;
  remedyRecommendation: string;
  sourceCitation: string;
  freshDrill: {
    question: string;
    hint: string;
    solutionLatex: string;
    explanation: string;
  };
}

export interface ExamSprintData {
  courseTitle: string;
  examDate: string;
  daysRemaining: number;
  sourceDocName: string;
  overallReadinessScore: number;
  syllabusTopics: string[];
  diagnosticQuiz: DiagnosticQuestion[];
  dailySchedule: DailyScheduleDay[];
  flashcards: ExamSprintFlashcard[];
  guidedProblems: GuidedProblem[];
  weakSpots: WeakSpotItem[];
}

export interface PresetCourseItem {
  code: string;
  faculty: 'math' | 'cs' | 'ee' | 'me';
  titleFa: string;
  titleEn: string;
  days: number;
  sampleFile: string;
  notesSnippet: string;
}

const PRESET_COURSES: PresetCourseItem[] = [
  // 1. Math & Basic Sciences
  {
    code: 'MATH-102',
    faculty: 'math',
    titleFa: 'Ø±ÛŒØ§Ø¶ÛŒ Ø¹Ù…ÙˆÙ…ÛŒ Û² (Ø§Ù†ØªÚ¯Ø±Ø§Ù„â€ŒÙ‡Ø§ÛŒ Ú†Ù†Ø¯Ú¯Ø§Ù†Ù‡ØŒ Ø§Ø³ØªÙˆÚ©Ø³ Ùˆ Ø¯ÛŒÙˆØ±Ú˜Ø§Ù†Ø³)',
    titleEn: 'Calculus II (Multiple Integrals, Stokes & Divergence)',
    days: 7,
    sampleFile: 'Ø®Ù„Ø§ØµÙ‡_Ø±ÛŒØ§Ø¶ÛŒ_Û²_Ø¯Ø§Ù†Ø´Ú¯Ø§Ù‡_ØªÙ‡Ø±Ø§Ù†_Ø§Ù†ØªÚ¯Ø±Ø§Ù„_Ø¨Ø±Ø¯Ø§Ø±ÛŒ.pdf',
    notesSnippet: `Ø§Ù†ØªÚ¯Ø±Ø§Ù„ Ø³Ù‡â€ŒÚ¯Ø§Ù†Ù‡ Ø¯Ø± Ù…Ø®ØªØµØ§Øª Ú©Ø±ÙˆÛŒ: Ú˜Ø§Ú©ÙˆØ¨ÛŒÙ† ØªØ¨Ø¯ÛŒÙ„ Ø¨Ø±Ø§Ø¨Ø± r^2 * sin(phi) Ø§Ø³Øª. Ø§Ù„Ù…Ø§Ù† Ø­Ø¬Ù… dV = r^2 sin(phi) dr dphi dtheta.
Ù‚Ø¶ÛŒÙ‡ Ú¯Ø±ÛŒÙ† Ø¯Ø± ØµÙØ­Ù‡: Ø´Ø§Ø± Ùˆ Ø¯ÙˆØ±Ø§Ù† ÛŒÚ© Ù…ÛŒØ¯Ø§Ù† Ø¯ÙˆØ¨Ø¹Ø¯ÛŒ Ø±Ø§ Ø¨Ù‡ Ø§Ù†ØªÚ¯Ø±Ø§Ù„ Ø®Ø·ÛŒ Ø¯ÙˆØ± Ù…Ø±Ø² Ø¨Ø³ØªÙ‡ Ù…Ø±ØªØ¨Ø· Ù…ÛŒâ€ŒÚ©Ù†Ø¯.
Ù‚Ø¶ÛŒÙ‡ Ø¯ÛŒÙˆØ±Ú˜Ø§Ù†Ø³ Ú¯Ø§ÙˆØ³: Ø´Ø§Ø± Ø®Ø±ÙˆØ¬ÛŒ Ù…ÛŒØ¯Ø§Ù† F Ø§Ø² Ø³Ø·Ø­ Ø¨Ø³ØªÙ‡ Ø¨Ø±Ø§Ø¨Ø± Ø§Ø³Øª Ø¨Ø§ Ø§Ù†ØªÚ¯Ø±Ø§Ù„ Ø³Ù‡â€ŒÚ¯Ø§Ù†Ù‡ Ø¯ÛŒÙˆØ±Ú˜Ø§Ù†Ø³ F Ø¯Ø± Ø­Ø¬Ù… Ù…Ø­ØµÙˆØ±.
Ù‚Ø¶ÛŒÙ‡ Ø§Ø³ØªÙˆÚ©Ø³: Ø´Ø§Ø± Ú©Ø±Ù„ Ù…ÛŒØ¯Ø§Ù† F Ø§Ø² Ø³Ø·Ø­ Ø¨Ø§Ø² Ø¨Ø±Ø§Ø¨Ø± Ø¨Ø§ Ø§Ù†ØªÚ¯Ø±Ø§Ù„ Ø®Ø·ÛŒ F Ø±ÙˆÛŒ Ù…Ø±Ø² Ø¨Ø³ØªÙ‡ Ø¢Ù† Ø³Ø·Ø­ Ø§Ø³Øª.`,
  },
  {
    code: 'MATH-201',
    faculty: 'math',
    titleFa: 'Ù…Ø¹Ø§Ø¯Ù„Ø§Øª Ø¯ÛŒÙØ±Ø§Ù†Ø³ÛŒÙ„ (Ù…Ø±ØªØ¨Ù‡ Ø§ÙˆÙ„ØŒ Ù…Ø±ØªØ¨Ù‡ Ø¯ÙˆÙ… Ùˆ ØªØ¨Ø¯ÛŒÙ„ Ù„Ø§Ù¾Ù„Ø§Ø³)',
    titleEn: 'Differential Equations (ODEs & Laplace Transforms)',
    days: 6,
    sampleFile: 'Ø¬Ø²ÙˆÙ‡_Ù…Ø¹Ø§Ø¯Ù„Ø§Øª_Ø¯ÛŒÙØ±Ø§Ù†Ø³ÛŒÙ„_Ø´Ø±ÛŒÙ_ØªØ¨Ø¯ÛŒÙ„_Ù„Ø§Ù¾Ù„Ø§Ø³.pdf',
    notesSnippet: `Ù…Ø¹Ø§Ø¯Ù„Ø§Øª Ø®Ø·ÛŒ Ù…Ø±ØªØ¨Ù‡ Ø§ÙˆÙ„: Ø¨Ø§ Ø¹Ø§Ù…Ù„ Ø§Ù†ØªÚ¯Ø±Ø§Ù„â€ŒØ³Ø§Ø² mu(x) = exp(int P(x)dx) Ø¨Ù‡ ÙØ±Ù…ÙˆÙ„ Ø­Ù„ ØªØ­Ù„ÛŒÙ„ÛŒ y = (1/mu) * int(mu * Q(x)dx) Ù…ÛŒâ€ŒØ±Ø³ÛŒÙ….
Ù…Ø¹Ø§Ø¯Ù„Ø§Øª Ù…Ø±ØªØ¨Ù‡ Ø¯ÙˆÙ… Ø¨Ø§ Ø¶Ø±Ø§ÛŒØ¨ Ø«Ø§Ø¨Øª: Ù…Ø¹Ø§Ø¯Ù„Ù‡ Ù…Ø´Ø®ØµÙ‡ ar^2 + br + c = 0 ØªØ´Ú©ÛŒÙ„ Ø´Ø¯Ù‡ Ùˆ Ø±ÛŒØ´Ù‡â€ŒÙ‡Ø§ Ø­Ø§Ù„Øªâ€ŒÙ‡Ø§ÛŒ Ø­Ù‚ÛŒÙ‚ÛŒØŒ Ù…Ø¶Ø§Ø¹Ù ÛŒØ§ Ù…Ø®ØªÙ„Ø· Ù…Ø²Ø¯ÙˆØ¬ Ø±Ø§ Ø±Ù‚Ù… Ù…ÛŒâ€ŒØ²Ù†Ù†Ø¯.
ØªØ¨Ø¯ÛŒÙ„ Ù„Ø§Ù¾Ù„Ø§Ø³: L{y'} = sY(s) - y(0) Ùˆ L{y''} = s^2Y(s) - sy(0) - y'(0)Ø› Ù…Ø´ØªÙ‚â€ŒÚ¯ÛŒØ±ÛŒ Ø²Ù…Ø§Ù†ÛŒ Ø±Ø§ Ø¨Ù‡ Ø¶Ø±Ø¨ Ø¬Ø¨Ø±ÛŒ Ø¯Ø± Ø­ÙˆØ²Ù‡ s ØªØ¨Ø¯ÛŒÙ„ Ù…ÛŒâ€ŒÚ©Ù†Ø¯.`,
  },
  {
    code: 'MATH-205',
    faculty: 'math',
    titleFa: 'Ø±ÛŒØ§Ø¶ÛŒØ§Øª Ù…Ù‡Ù†Ø¯Ø³ÛŒ Ù¾ÛŒØ´Ø±ÙØªÙ‡ (Ø³Ø±ÛŒ ÙÙˆØ±ÛŒÙ‡ØŒ PDE Ùˆ Ù…ØªØºÛŒØ± Ù…Ø®ØªÙ„Ø·)',
    titleEn: 'Advanced Engineering Math (Fourier, PDE & Complex)',
    days: 7,
    sampleFile: 'ÙØ±Ù…ÙˆÙ„_Ù†Ø§Ù…Ù‡_Ø±ÛŒØ§Ø¶ÛŒ_Ù…Ù‡Ù†Ø¯Ø³ÛŒ_ØªÙ‡Ø±Ø§Ù†_Ø³Ø±ÛŒ_ÙÙˆØ±ÛŒÙ‡.pdf',
    notesSnippet: `Ø³Ø±ÛŒ ÙÙˆØ±ÛŒÙ‡ Ù…Ø«Ù„Ø«Ø§ØªÛŒ: Ø¨Ø³Ø· ØªÙˆØ§Ø¨Ø¹ Ù…ØªÙ†Ø§ÙˆØ¨ Ø¨Ø§ Ø¯ÙˆØ±Ù‡ ØªÙ†Ø§ÙˆØ¨ 2L Ø¨Ù‡ Ø³Ø±ÛŒ Ø³ÛŒÙ†ÙˆØ³ Ùˆ Ú©Ø³ÛŒÙ†ÙˆØ³ Ø¨Ø§ Ø¶Ø±Ø§ÛŒØ¨ a_n Ùˆ b_n.
Ù…Ø¹Ø§Ø¯Ù„Ù‡ Ù…ÙˆØ¬ Ùˆ Ú¯Ø±Ù…Ø§ (PDE): Ø­Ù„ Ø¨Ù‡ Ø±ÙˆØ´ Ø¬Ø¯Ø§Ø³Ø§Ø²ÛŒ Ù…ØªØºÛŒØ±Ù‡Ø§ u(x,t) = X(x)*T(t) Ùˆ Ø§Ø¹Ù…Ø§Ù„ Ø´Ø±Ø§ÛŒØ· Ù…Ø±Ø²ÛŒ Ù‡Ù…Ú¯Ù† Ø¯ÛŒØ±ÛŒÚ©Ù„Ù‡ ÛŒØ§ ÙÙˆÙ† Ù†ÙˆÛŒÙ…Ø§Ù†.
Ø§Ù†ØªÚ¯Ø±Ø§Ù„â€ŒÚ¯ÛŒØ±ÛŒ Ú©Ø§Ù†ØªÙˆØ±ÛŒ Ù…Ø®ØªØµØ§Øª Ù…Ø®ØªÙ„Ø·: Ù‚Ø¶ÛŒÙ‡ Ù…Ø§Ù†Ø¯Ù‡ Ú©ÙˆØ´ÛŒ Ø¨Ø±Ø§Ø¨Ø± Ø§Ø³Øª Ø¨Ø§ 2*pi*i Ø¯Ø± Ù…Ø¬Ù…ÙˆØ¹ Ù…Ø§Ù†Ø¯Ù‡â€ŒÙ‡Ø§ÛŒ Ù‚Ø·Ø¨â€ŒÙ‡Ø§ÛŒ Ø¯Ø§Ø®Ù„ Ú©Ø§Ù†ØªÙˆØ± Ø¨Ø³ØªÙ‡.`,
  },
  {
    code: 'PHYS-102',
    faculty: 'math',
    titleFa: 'ÙÛŒØ²ÛŒÚ© Û² (Ø§Ù„Ú©ØªØ±ÛŒØ³ÛŒØªÙ‡ Ùˆ Ù…ØºÙ†Ø§Ø·ÛŒØ³ Ùˆ Ù‚ÙˆØ§Ù†ÛŒÙ† Ù…Ø§Ú©Ø³ÙˆÙ„)',
    titleEn: 'Physics II (Electromagnetism & Maxwell Equations)',
    days: 6,
    sampleFile: 'Ø®Ù„Ø§ØµÙ‡_ÙÛŒØ²ÛŒÚ©_Û²_Ù‡Ø§Ù„ÛŒØ¯ÛŒ_Ø§Ù…ÛŒØ±Ú©Ø¨ÛŒØ±_Ù…Ø§Ú©Ø³ÙˆÙ„.pdf',
    notesSnippet: `Ù‚Ø§Ù†ÙˆÙ† Ú¯Ø§ÙˆØ³ Ø¨Ø±Ø§ÛŒ Ù…ÛŒØ¯Ø§Ù† Ø§Ù„Ú©ØªØ±ÛŒÚ©ÛŒ: Ø´Ø§Ø± Ø®Ø±ÙˆØ¬ÛŒ Ø§Ø² Ø³Ø·Ø­ Ø¨Ø³ØªÙ‡ Ø¨Ø±Ø§Ø¨Ø± Q_enclosed / epsilon_0 Ø§Ø³Øª.
Ù‚Ø§Ù†ÙˆÙ† Ø§Ù„Ù‚Ø§ÛŒ ÙØ§Ø±Ø§Ø¯ÛŒ: Ù†ÛŒØ±ÙˆÛŒ Ù…Ø­Ø±Ú©Ù‡ Ø§Ù„Ú©ØªØ±ÛŒÚ©ÛŒ Ø§Ù„Ù‚Ø§ÛŒÛŒ Ø¨Ø±Ø§Ø¨Ø± Ù…Ù†ÙÛŒ Ù…Ø´ØªÙ‚ Ø²Ù…Ø§Ù†ÛŒ Ø´Ø§Ø± Ù…ØºÙ†Ø§Ø·ÛŒØ³ÛŒ Ø§Ø³Øª: emf = -d(Phi_B)/dt.
Ù‚Ø§Ù†ÙˆÙ† Ø¢Ù…Ù¾Ø±-Ù…Ø§Ú©Ø³ÙˆÙ„: Ø§Ù†ØªÚ¯Ø±Ø§Ù„ Ø®Ø·ÛŒ B Ø¨Ø±Ø§Ø¨Ø± Ø§Ø³Øª Ø¨Ø§ mu_0 Ø¯Ø± Ø¬Ø±ÛŒØ§Ù† Ø±Ø³Ø§Ù†Ø´ Ø¨Ø¹Ù„Ø§ÙˆÙ‡ Ø¬Ø±ÛŒØ§Ù† Ø¬Ø§Ø¨Ø¬Ø§ÛŒÛŒ Ù…Ø§Ú©Ø³ÙˆÙ„ mu_0*epsilon_0*d(Phi_E)/dt.`,
  },

  // 2. Computer Science & AI
  {
    code: 'CS-201',
    faculty: 'cs',
    titleFa: 'Ø³Ø§Ø®ØªÙ…Ø§Ù† Ø¯Ø§Ø¯Ù‡â€ŒÙ‡Ø§ (Ø¯Ø±Ø®Øªâ€ŒÙ‡Ø§ÛŒ AVLØŒ Ù‡ÛŒÙ¾ Ùˆ Ø¬Ø¯ÙˆÙ„ Ù‡Ø´)',
    titleEn: 'Data Structures (AVL Trees, Heaps & Hashing)',
    days: 6,
    sampleFile: 'Ø¬Ø²ÙˆÙ‡_Ø³Ø§Ø®ØªÙ…Ø§Ù†_Ø¯Ø§Ø¯Ù‡_Ø¯Ø§Ù†Ø´Ú¯Ø§Ù‡_Ø´Ø±ÛŒÙ_Ø¯Ø±Ø®Øª_Ù‡Ø§.pdf',
    notesSnippet: `Ø¯Ø±Ø®Øª Ø¬Ø³ØªØ¬ÙˆÛŒ Ø¯ÙˆØ¯ÙˆÛŒÛŒ Ø®ÙˆØ¯Ù…ØªÙˆØ§Ø²Ù† (AVL): ÙØ§Ú©ØªÙˆØ± ØªÙˆØ§Ø²Ù† Ù‡Ø± Ú¯Ø±Ù‡ Ø¨ÛŒÙ† -1 Ùˆ +1 Ø­ÙØ¸ Ù…ÛŒâ€ŒØ´ÙˆØ¯ Ø¨Ø§ Ú†Ø±Ø®Ø´â€ŒÙ‡Ø§ÛŒ Ø³Ø§Ø¯Ù‡ Ú†Ù¾/Ø±Ø§Ø³Øª ÛŒØ§ Ú†Ù¾-Ø±Ø§Ø³Øª/Ø±Ø§Ø³Øª-Ú†Ù¾ Ø¯Ø± O(log n).
ØµÙ Ø§ÙˆÙ„ÙˆÛŒØª Ùˆ Ù‡Ø±Ù… (Binary Min/Max Heap): Ø³Ø§Ø®ØªØ§Ø± Ù‡Ø±Ù… Ú©Ø§Ù…Ù„ Ø¨Ø§ Ø¢Ø±Ø§ÛŒÙ‡ Ø¯Ø± O(n) Ø³Ø§Ø®ØªÙ‡ Ù…ÛŒâ€ŒØ´ÙˆØ¯ Ùˆ Ø¯Ø±Ø¬ Ùˆ Ø­Ø°Ù Ù…ÛŒÙ†ÛŒÙ…Ù… Ø¯Ø± O(log n) Ø§Ù†Ø¬Ø§Ù… Ù…ÛŒâ€ŒÚ¯Ø±Ø¯Ø¯.
Ø¬Ø¯ÙˆÙ„ Ø¯Ø±Ù‡Ù…â€ŒØ³Ø§Ø²ÛŒ (Hash Table): Ø­Ù„ Ø¨Ø±Ø®ÙˆØ±Ø¯ Ø¨Ø§ Ø²Ù†Ø¬ÛŒØ±Ù‡â€ŒØ¨Ù†Ø¯ÛŒ (Chaining) ÛŒØ§ Ø¢Ø¯Ø±Ø³â€ŒØ¯Ù‡ÛŒ Ø¨Ø§Ø² (Open Addressing/Linear Probing) Ø¨Ø§ Ø§Ù…ÛŒØ¯ Ø¯Ø³ØªØ±Ø³ÛŒ O(1).`,
  },
  {
    code: 'CS-301',
    faculty: 'cs',
    titleFa: 'Ø·Ø±Ø§Ø­ÛŒ Ùˆ ØªØ­Ù„ÛŒÙ„ Ø§Ù„Ú¯ÙˆØ±ÛŒØªÙ…â€ŒÙ‡Ø§ (Ù¾ÙˆÛŒØ§ØŒ Ø­Ø±ÛŒØµØ§Ù†Ù‡ Ùˆ Ú¯Ø±Ø§Ù)',
    titleEn: 'Algorithm Design (Dynamic Programming & Graphs)',
    days: 7,
    sampleFile: 'Ø®Ù„Ø§ØµÙ‡_Ø·Ø±Ø§Ø­ÛŒ_Ø§Ù„Ú¯ÙˆØ±ÛŒØªÙ…_CLRS_Ø¯Ø§Ù†Ø´Ú¯Ø§Ù‡_ØªÙ‡Ø±Ø§Ù†.pdf',
    notesSnippet: `Ø¨Ø±Ù†Ø§Ù…Ù‡â€ŒÙ†ÙˆÛŒØ³ÛŒ Ù¾ÙˆÛŒØ§ (DP): Ø´Ø±Ø· Ø²ÛŒØ±Ø³Ø§Ø®ØªØ§Ø± Ø¨Ù‡ÛŒÙ†Ù‡ Ùˆ Ø²ÛŒØ±Ù…Ø³Ø§Ø¦Ù„ Ù‡Ù…â€ŒÙ¾ÙˆØ´Ø§Ù†Ø› Ø­Ù„ Ù…Ø³Ø§Ø¦Ù„ÛŒ Ù…Ø§Ù†Ù†Ø¯ Ú©ÙˆÙ„Ù‡â€ŒÙ¾Ø´ØªÛŒ 0/1ØŒ Ø¨Ø²Ø±Ú¯ØªØ±ÛŒÙ† Ø²ÛŒØ±Ø¯Ù†Ø¨Ø§Ù„Ù‡ Ù…Ø´ØªØ±Ú© (LCS) Ùˆ Ø¶Ø±Ø¨ Ø²Ù†Ø¬ÛŒØ±Ù‡â€ŒØ§ÛŒ Ù…Ø§ØªØ±ÛŒØ³â€ŒÙ‡Ø§.
Ø§Ù„Ú¯ÙˆØ±ÛŒØªÙ…â€ŒÙ‡Ø§ÛŒ Ø­Ø±ÛŒØµØ§Ù†Ù‡: Ø§Ù†ØªØ®Ø§Ø¨ Ø¨Ù‡ÛŒÙ†Ù‡ Ù…Ø­Ù„ÛŒ Ú©Ù‡ Ø¨Ù‡ Ø¨Ù‡ÛŒÙ†Ù‡ Ø³Ø±Ø§Ø³Ø±ÛŒ Ù…ÛŒâ€ŒØ±Ø³Ø¯Ø› Ú©Ø¯Ú¯Ø°Ø§Ø±ÛŒ Ù‡Ø§ÙÙ…Ù† Ùˆ Ø§Ù„Ú¯ÙˆØ±ÛŒØªÙ…â€ŒÙ‡Ø§ÛŒ Ø¯Ø±Ø®Øª Ù¾ÙˆØ´Ø§ÛŒ Ù…ÛŒÙ†ÛŒÙ…Ù… (Ú©Ø±ÙˆØ³Ú©Ø§Ù„ Ùˆ Ù¾Ø±ÛŒÙ…).
Ú©ÙˆØªØ§Ù‡â€ŒØªØ±ÛŒÙ† Ù…Ø³ÛŒØ± Ø¯Ø± Ú¯Ø±Ø§Ù: Ø¯Ø§ÛŒÚ©Ø³ØªØ±Ø§ Ø¯Ø± O((V+E) log V) Ø¨Ø§ Ø§ÙˆØ²Ø§Ù† Ù†Ø§Ù…Ù†ÙÛŒØ› Ø¨Ù„Ù…Ù†-ÙÙˆØ±Ø¯ Ø¯Ø± O(V*E) Ø¨Ø±Ø§ÛŒ Ø´Ù†Ø§Ø³Ø§ÛŒÛŒ Ø¯ÙˆØ± Ù…Ù†ÙÛŒØ› ÙÙ„ÙˆÛŒØ¯-ÙˆØ§Ø±Ø´Ø§Ù„ Ø¯Ø± O(V^3).`,
  },
  {
    code: 'CS-320',
    faculty: 'cs',
    titleFa: 'Ù‡ÙˆØ´ Ù…ØµÙ†ÙˆØ¹ÛŒ Ùˆ ÛŒØ§Ø¯Ú¯ÛŒØ±ÛŒ Ù…Ø§Ø´ÛŒÙ† (Ø¬Ø³ØªØ¬ÙˆÛŒ A* Ùˆ Ø´Ø¨Ú©Ù‡â€ŒÙ‡Ø§ÛŒ Ø¹ØµØ¨ÛŒ)',
    titleEn: 'Artificial Intelligence & Machine Learning',
    days: 6,
    sampleFile: 'Ø¬Ø²ÙˆÙ‡_Ù‡ÙˆØ´_Ù…ØµÙ†ÙˆØ¹ÛŒ_Ø±Ø§Ø³Ù„_Ù†ÙˆØ±ÙˆÛŒÚ©_Ø´Ø±ÛŒÙ.pdf',
    notesSnippet: `Ø¬Ø³ØªØ¬ÙˆÛŒ Ø¢Ú¯Ø§Ù‡Ø§Ù†Ù‡ A*: ØªØ§Ø¨Ø¹ Ø§Ø±Ø²ÛŒØ§Ø¨ÛŒ f(n) = g(n) + h(n). Ø§Ú¯Ø± Ù‡ÛŒÙˆØ±ÛŒØ³ØªÛŒÚ© h(n) Ø³Ø§Ø²Ú¯Ø§Ø± (Consistent) Ùˆ Ù¾Ø°ÛŒØ±ÙØªÙ†ÛŒ (Admissible) Ø¨Ø§Ø´Ø¯ØŒ A* ØªØ¶Ù…ÛŒÙ† Ø¨Ù‡ÛŒÙ†Ú¯ÛŒ Ø¯Ø§Ø±Ø¯.
Ø¨Ø§Ø²ÛŒâ€ŒÙ‡Ø§ Ùˆ Ù‡Ø±Ø³ Ø¢Ù„ÙØ§-Ø¨ØªØ§: Ø§Ù„Ú¯ÙˆØ±ÛŒØªÙ… Minimax Ø¨Ø§ Ù‡Ø±Ø³ Ø¢Ù„ÙØ§-Ø¨ØªØ§ Ø²ÛŒØ±Ø¯Ø±Ø®Øªâ€ŒÙ‡Ø§ÛŒ ØºÛŒØ±Ø¶Ø±ÙˆØ±ÛŒ Ø±Ø§ Ø¨Ø¯ÙˆÙ† ØªØºÛŒÛŒØ± Ù†ØªÛŒØ¬Ù‡ Ø­Ø°Ù Ù…ÛŒâ€ŒÚ©Ù†Ø¯.
Ú¯Ø±Ø§Ø¯ÛŒØ§Ù† Ù†Ø²ÙˆÙ„ÛŒ Ùˆ Ø´Ø¨Ú©Ù‡â€ŒÙ‡Ø§ÛŒ Ø¹ØµØ¨ÛŒ: Ø¨Ù‡â€ŒØ±ÙˆØ²Ø±Ø³Ø§Ù†ÛŒ ÙˆØ²Ù†â€ŒÙ‡Ø§ Ø¨Ø§ Ú¯Ø±Ø§Ø¯ÛŒØ§Ù† Ø®Ø·Ø§ÛŒ ØªØ§Ø¨Ø¹ Ø²ÛŒØ§Ù† w = w - eta * grad(Loss) Ùˆ Ø§Ù„Ú¯ÙˆØ±ÛŒØªÙ… Ù¾Ø³â€ŒØ§Ù†ØªØ´Ø§Ø± Ø®Ø·Ø§ (Backpropagation).`,
  },
  {
    code: 'CS-330',
    faculty: 'cs',
    titleFa: 'Ø³ÛŒØ³ØªÙ…â€ŒÙ‡Ø§ÛŒ Ø¹Ø§Ù…Ù„ (Ø²Ù…Ø§Ù†â€ŒØ¨Ù†Ø¯ÛŒØŒ Ø¯Ø¯Ù„Ø§Ú© Ùˆ Ø­Ø§ÙØ¸Ù‡ Ù…Ø¬Ø§Ø²ÛŒ)',
    titleEn: 'Operating Systems (Scheduling, Deadlocks & Virtual Memory)',
    days: 5,
    sampleFile: 'Ø¬Ø²ÙˆÙ‡_Ø³ÛŒØ³ØªÙ…_Ù‡Ø§ÛŒ_Ø¹Ø§Ù…Ù„_Ø³ÛŒÙ„Ø¨Ø±Ø´Ø§ØªØ³_Ø§Ù…ÛŒØ±Ú©Ø¨ÛŒØ±.pdf',
    notesSnippet: `Ø§Ù„Ú¯ÙˆØ±ÛŒØªÙ…â€ŒÙ‡Ø§ÛŒ Ø²Ù…Ø§Ù†â€ŒØ¨Ù†Ø¯ÛŒ CPU: Ù†ÙˆØ¨Øª Ú¯Ø±Ø¯Ø´ÛŒ (Round Robin)ØŒ Ú©ÙˆØªØ§Ù‡â€ŒØªØ±ÛŒÙ† Ú©Ø§Ø± Ø¨Ø¹Ø¯ÛŒ (SJF) Ùˆ ØµÙâ€ŒÙ‡Ø§ÛŒ Ø¨Ø§Ø²Ø®ÙˆØ±Ø¯ÛŒ Ú†Ù†Ø¯Ø³Ø·Ø­ÛŒ (MLFQ).
Ø´Ø±Ø§ÛŒØ· Ú†Ù‡Ø§Ø±Ú¯Ø§Ù†Ù‡ Ø¨Ù†â€ŒØ¨Ø³Øª (Deadlock): ØªØµØ§Ø­Ø¨ Ùˆ Ø§Ù†ØªØ¸Ø§Ø±ØŒ Ù…Ø­Ø±ÙˆÙ…ÛŒØª Ù…ØªÙ‚Ø§Ø¨Ù„ØŒ Ø¹Ø¯Ù… Ø¨Ø§Ø²Ù¾Ø³â€ŒÚ¯ÛŒØ±ÛŒ Ùˆ Ø§Ù†ØªØ¸Ø§Ø± Ú†Ø±Ø®Ù‡â€ŒØ§ÛŒØ› Ø§Ù„Ú¯ÙˆØ±ÛŒØªÙ… Ø¨Ø§Ù†Ú©Ø¯Ø§Ø±Ø§Ù† Ø¯Ø§ÛŒÚ©Ø³ØªØ±Ø§ Ø¨Ø±Ø§ÛŒ Ø§Ø¬ØªÙ†Ø§Ø¨ Ø§Ø² Ø¨Ù†â€ŒØ¨Ø³Øª.
Ø­Ø§ÙØ¸Ù‡ Ù…Ø¬Ø§Ø²ÛŒ Ùˆ ØµÙØ­Ù‡â€ŒØ¨Ù†Ø¯ÛŒ (Paging): ØªØ±Ø¬Ù…Ù‡ Ø¢Ø¯Ø±Ø³ Ù…Ù†Ø·Ù‚ÛŒ Ø¨Ù‡ ÙÛŒØ²ÛŒÚ©ÛŒ Ø¨Ø§ TLB Ùˆ Ø§Ù„Ú¯ÙˆØ±ÛŒØªÙ…â€ŒÙ‡Ø§ÛŒ ØªØ¹ÙˆÛŒØ¶ ØµÙØ­Ù‡ (LRU, FIFO, Clock).`,
  },

  // 3. Electrical & Electronics
  {
    code: 'EE-201',
    faculty: 'ee',
    titleFa: 'Ù…Ø¯Ø§Ø±Ù‡Ø§ÛŒ Ø§Ù„Ú©ØªØ±ÛŒÚ©ÛŒ Û± (Ú¯Ø±Ù‡ØŒ Ù…Ø´ØŒ ØªÙˆÙ†Ù† Ùˆ RLC Ù…Ø±ØªØ¨Ù‡ Ø¯ÙˆÙ…)',
    titleEn: 'Electric Circuits I (Nodal, Mesh, Thevenin & RLC)',
    days: 5,
    sampleFile: 'Ø¬Ø²ÙˆÙ‡_Ø¬Ø§Ù…Ø¹_Ù…Ø¯Ø§Ø±_Ø¯Ø§Ù†Ø´Ú¯Ø§Ù‡_Ø´Ø±ÛŒÙ_Ø¬Ù„Ø³Ø§Øª_Û±_ØªØ§_Û¸.pdf',
    notesSnippet: `Ù‚Ø¶Ø§ÛŒØ§ÛŒ ØªÙˆÙ†Ù† Ùˆ Ù†ÙˆØ±ØªÙ†: Ù‡Ø± Ø´Ø¨Ú©Ù‡ Ø®Ø·ÛŒ Ø¯Ùˆ Ù‚Ø·Ø¨ÛŒ Ø±Ø§ Ù…ÛŒâ€ŒØªÙˆØ§Ù† Ø¨Ø§ ÛŒÚ© Ù…Ù†Ø¨Ø¹ ÙˆÙ„ØªØ§Ú˜ ØªÙˆÙ†Ù† Ø³Ø±ÛŒ Ø¨Ø§ Ù…Ù‚Ø§ÙˆÙ…Øª Ù…Ø¹Ø§Ø¯Ù„ ÛŒØ§ Ù…Ù†Ø¨Ø¹ Ø¬Ø±ÛŒØ§Ù† Ù†ÙˆØ±ØªÙ† Ù…ÙˆØ§Ø²ÛŒ Ø¬Ø§ÛŒÚ¯Ø²ÛŒÙ† Ú©Ø±Ø¯.
Ù…Ø¯Ø§Ø±Ù‡Ø§ÛŒ Ù…Ø±ØªØ¨Ù‡ Ø§ÙˆÙ„: Ù¾Ø§Ø³Ø® Ú©Ø§Ù…Ù„ Ø¨Ø±Ø§Ø¨Ø± Ø§Ø³Øª Ø¨Ø§ Ù¾Ø§Ø³Ø® Ø­Ø§Ù„Øª Ù…Ø§Ù†Ø¯Ú¯Ø§Ø± Ø¨Ø¹Ù„Ø§ÙˆÙ‡ Ù¾Ø§Ø³Ø® Ú¯Ø°Ø±Ø§: x(t) = x(infinity) + [x(0+) - x(infinity)] * e^(-t/tau).
Ù…Ø¯Ø§Ø±Ù‡Ø§ÛŒ Ù…Ø±ØªØ¨Ù‡ Ø¯ÙˆÙ… Ø³Ø±ÛŒ RLC: Ø¶Ø±ÛŒØ¨ ØªØ¶Ø¹ÛŒÙ Ø¢Ù„ÙØ§ Ø¨Ø±Ø§Ø¨Ø± R / (2L) Ùˆ ÙØ±Ú©Ø§Ù†Ø³ ØªØ´Ø¯ÛŒØ¯ Ø·Ø¨ÛŒØ¹ÛŒ Ø§Ù…Ú¯Ø§ ØµÙØ± Ø¨Ø±Ø§Ø¨Ø± 1 / sqrt(LC) Ø§Ø³Øª. Ø§Ú¯Ø± Ø¢Ù„ÙØ§ Ú©Ù…ØªØ± Ø§Ø² Ø§Ù…Ú¯Ø§ ØµÙØ± Ø¨Ø§Ø´Ø¯ Ø³ÛŒØ³ØªÙ… Ø²ÛŒØ±Ù…ÛŒØ±Ø§ Ùˆ Ù†ÙˆØ³Ø§Ù†ÛŒ Ø®ÙˆØ§Ù‡Ø¯ Ø¨ÙˆØ¯.`,
  },
  {
    code: 'EE-230',
    faculty: 'ee',
    titleFa: 'Ø³ÛŒÚ¯Ù†Ø§Ù„â€ŒÙ‡Ø§ Ùˆ Ø³ÛŒØ³ØªÙ…â€ŒÙ‡Ø§ (Ú©Ø§Ù†ÙˆÙ„ÙˆØ´Ù†ØŒ ÙÙˆØ±ÛŒÙ‡ Ùˆ ØªØ¨Ø¯ÛŒÙ„ Z)',
    titleEn: 'Signals & Systems (Convolution, Fourier & Z-Transform)',
    days: 7,
    sampleFile: 'Ø¬Ø²ÙˆÙ‡_Ø³ÛŒÚ¯Ù†Ø§Ù„_Ø§ÙˆÙ¾Ù†Ù‡Ø§ÛŒÙ…_Ø¯Ø§Ù†Ø´Ú¯Ø§Ù‡_Ø´Ø±ÛŒÙ.pdf',
    notesSnippet: `Ø³ÛŒØ³ØªÙ…â€ŒÙ‡Ø§ÛŒ Ø®Ø·ÛŒ ØªØºÛŒÛŒØ±Ù†Ø§Ù¾Ø°ÛŒØ± Ø¨Ø§ Ø²Ù…Ø§Ù† (LTI): Ù¾Ø§Ø³Ø® Ø³ÛŒØ³ØªÙ… Ø¨Ø§ Ø§Ù†ØªÚ¯Ø±Ø§Ù„ Ú©Ø§Ù†ÙˆÙ„ÙˆØ´Ù† ÙˆØ±ÙˆØ¯ÛŒ Ùˆ Ù¾Ø§Ø³Ø® Ø¶Ø±Ø¨Ù‡ ØªØ¹ÛŒÛŒÙ† Ù…ÛŒâ€ŒØ´ÙˆØ¯: y(t) = x(t) * h(t).
Ù‚Ø¶ÛŒÙ‡ Ù†Ù…ÙˆÙ†Ù‡â€ŒØ¨Ø±Ø¯Ø§Ø±ÛŒ Ù†Ø§ÛŒÚ©ÙˆÛŒØ³Øª: ÙØ±Ú©Ø§Ù†Ø³ Ù†Ù…ÙˆÙ†Ù‡â€ŒØ¨Ø±Ø¯Ø§Ø±ÛŒ Ø¨Ø§ÛŒØ¯ Ø­Ø¯Ø§Ù‚Ù„ Ø¯Ùˆ Ø¨Ø±Ø§Ø¨Ø± Ø­Ø¯Ø§Ú©Ø«Ø± ÙØ±Ú©Ø§Ù†Ø³ Ø³ÛŒÚ¯Ù†Ø§Ù„ Ø¨Ø§Ø´Ø¯ (f_s >= 2 * f_max) ØªØ§ Ø§Ø² ØªØ¯Ø§Ø®Ù„ ÙØ±Ú©Ø§Ù†Ø³ÛŒ (Aliasing) Ø¬Ù„ÙˆÚ¯ÛŒØ±ÛŒ Ø´ÙˆØ¯.
ØªØ¨Ø¯ÛŒÙ„ Z Ùˆ Ù†Ø§Ø­ÛŒÙ‡ Ù‡Ù…Ú¯Ø±Ø§ÛŒÛŒ (ROC): Ø¨Ø±Ø±Ø³ÛŒ Ù¾Ø§ÛŒØ¯Ø§Ø±ÛŒ Ø³ÛŒØ³ØªÙ… Ú¯Ø³Ø³ØªÙ‡ Ø¨Ø± Ø§Ø³Ø§Ø³ Ù‚Ø±Ø§Ø± Ú¯Ø±ÙØªÙ† Ø¯Ø§ÛŒØ±Ù‡ ÙˆØ§Ø­Ø¯ Ø¯Ø§Ø®Ù„ ROC.`,
  },
  {
    code: 'EE-341',
    faculty: 'ee',
    titleFa: 'Ø³ÛŒØ³ØªÙ…â€ŒÙ‡Ø§ÛŒ Ú©Ù†ØªØ±Ù„ Ø®Ø·ÛŒ (Ù…Ú©Ø§Ù† Ø±ÛŒØ´Ù‡â€ŒÙ‡Ø§ØŒ Ø¨ÙˆØ¯ Ùˆ Ù†Ø§ÛŒÚ©ÙˆÛŒØ³Øª)',
    titleEn: 'Linear Control Systems (Root Locus & Nyquist)',
    days: 5,
    sampleFile: 'Ø¬Ø²ÙˆÙ‡_Ú©Ù†ØªØ±Ù„_Ø®Ø·ÛŒ_Ø§ÙˆÚ¯Ø§ØªØ§_Ø¯Ø§Ù†Ø´Ú¯Ø§Ù‡_ØªÙ‡Ø±Ø§Ù†.pdf',
    notesSnippet: `Ù…Ø¹ÛŒØ§Ø± Ù¾Ø§ÛŒØ¯Ø§Ø±ÛŒ Ø±Ø§Ø«-Ù‡Ø±ÙˆÛŒØªØ²: ØªØ¹Ø¯Ø§Ø¯ ØªØºÛŒÛŒØ± Ø¹Ù„Ø§Ù…Øª Ø¯Ø± Ø³ØªÙˆÙ† Ø§ÙˆÙ„ Ø¬Ø¯ÙˆÙ„ Ø±Ø§Ø« Ø¨Ø±Ø§Ø¨Ø± ØªØ¹Ø¯Ø§Ø¯ Ù‚Ø·Ø¨â€ŒÙ‡Ø§ÛŒ Ù†ÛŒÙ…â€ŒØµÙØ­Ù‡ Ø±Ø§Ø³Øª Ø³ÛŒØ³ØªÙ… Ø§Ø³Øª.
Ù…Ú©Ø§Ù† Ù‡Ù†Ø¯Ø³ÛŒ Ø±ÛŒØ´Ù‡â€ŒÙ‡Ø§ (Root Locus): Ù…Ø³ÛŒØ± Ù‚Ø·Ø¨â€ŒÙ‡Ø§ÛŒ Ø­Ù„Ù‚Ù‡ Ø¨Ø³ØªÙ‡ Ø¨Ø§ ØªØºÛŒÛŒØ± Ø¨Ù‡Ø±Ù‡ KØ› Ø´Ø±Ø· Ø²Ø§ÙˆÛŒÙ‡ Ùˆ Ø§Ù†Ø¯Ø§Ø²Ù‡ Ø¨Ø±Ø§ÛŒ Ù‚Ø±Ø§Ø± Ú¯Ø±ÙØªÙ† Ø±ÙˆÛŒ Ù…Ú©Ø§Ù†.
Ù¾Ø§ÛŒØ¯Ø§Ø±ÛŒ Ø¯Ø± Ø­ÙˆØ²Ù‡ ÙØ±Ú©Ø§Ù†Ø³: Ø­Ø§Ø´ÛŒÙ‡ ÙØ§Ø² (PM) Ùˆ Ø­Ø§Ø´ÛŒÙ‡ Ø¨Ù‡Ø±Ù‡ (GM) Ø¯Ø± Ù†Ù…ÙˆØ¯Ø§Ø±Ù‡Ø§ÛŒ Ø¨ÙˆØ¯ Ùˆ Ù…Ø¹ÛŒØ§Ø± Ø¯ÙˆØ± Ø²Ø¯Ù† Ù†Ù‚Ø·Ù‡ Ù…Ù†ÙÛŒ ÛŒÚ© Ø¯Ø± Ù†Ù…ÙˆØ¯Ø§Ø± Ù†Ø§ÛŒÚ©ÙˆÛŒØ³Øª.`,
  },
  {
    code: 'EE-221',
    faculty: 'ee',
    titleFa: 'Ø§Ù„Ú©ØªØ±ÙˆÙ†ÛŒÚ© Û± (Ù…Ø¯Ø§Ø±Ù‡Ø§ÛŒ Ø¯ÛŒÙˆØ¯ÛŒØŒ Ø¨Ø§ÛŒØ§Ø³ BJT Ùˆ ØªØ±Ø§Ù†Ø²ÛŒØ³ØªÙˆØ± MOSFET)',
    titleEn: 'Electronics I (Diodes, BJT & MOSFET Amplifiers)',
    days: 5,
    sampleFile: 'Ø¬Ø²ÙˆÙ‡_Ø§Ù„Ú©ØªØ±ÙˆÙ†ÛŒÚ©_Û±_Ù…ÛŒÚ©Ø±ÙˆØ§Ù„Ú©ØªØ±ÙˆÙ†ÛŒÚ©_Ø±Ø¶ÙˆÛŒ_Ø´Ø±ÛŒÙ.pdf',
    notesSnippet: `Ù…Ø¯Ø§Ø±Ù‡Ø§ÛŒ ÛŒÚ©Ø³ÙˆØ³Ø§Ø² Ùˆ Ø¯ÛŒÙˆØ¯ÛŒ: ÛŒÚ©Ø³ÙˆØ³Ø§Ø² Ù†ÛŒÙ…â€ŒÙ…ÙˆØ¬ Ùˆ ØªÙ…Ø§Ù…â€ŒÙ…ÙˆØ¬ Ù¾Ù„ØŒ Ù…Ø¯Ø§Ø±Ù‡Ø§ÛŒ Ø¨Ø±Ø´â€ŒØ¯Ù‡Ù†Ø¯Ù‡ Ùˆ Ú©Ù„Ù…Ù¾Ø± Ø¨Ø§ Ø®Ø§Ø²Ù†.
ØªØ±Ø§Ù†Ø²ÛŒØ³ØªÙˆØ± Ø§Ø«Ø± Ù…ÛŒØ¯Ø§Ù† MOSFET: Ù†Ø§Ø­ÛŒÙ‡ Ø§Ø´Ø¨Ø§Ø¹ (Saturation) Ø¨Ø§ Ø±Ø§Ø¨Ø·Ù‡ Ø¬Ø±ÛŒØ§Ù† I_D = 0.5 * mu_n * C_ox * (W/L) * (V_GS - V_th)^2 Ø¨Ù‡ Ø´Ø±Ø· V_DS >= V_GS - V_th.
ØªÙ‚ÙˆÛŒØªâ€ŒÚ©Ù†Ù†Ø¯Ù‡ Ø³ÙˆØ±Ø³ Ù…Ø´ØªØ±Ú© Ùˆ Ø§Ù…ÛŒØªØ± Ù…Ø´ØªØ±Ú©: Ù…Ø­Ø§Ø³Ø¨Ù‡ Ø¶Ø±ÛŒØ¨ Ù‡Ø¯Ø§ÛŒØª Ø§Ù†ØªÙ‚Ø§Ù„ g_m Ùˆ Ø¨Ù‡Ø±Ù‡ ÙˆÙ„ØªØ§Ú˜ Ø³ÛŒÚ¯Ù†Ø§Ù„ Ú©ÙˆÚ†Ú© A_v = -g_m * R_D.`,
  },

  // 4. Mechanical, Civil & Industrial
  {
    code: 'ME-201',
    faculty: 'me',
    titleFa: 'Ù…Ù‚Ø§ÙˆÙ…Øª Ù…ØµØ§Ù„Ø­ Û± (ØªÙ†Ø´ØŒ Ú©Ø±Ù†Ø´ØŒ Ø®Ù…Ø´ ØªÛŒØ±Ù‡Ø§ Ùˆ Ø¯Ø§ÛŒØ±Ù‡ Ù…ÙˆÙ‡Ø±)',
    titleEn: 'Mechanics of Materials (Stress, Strain & Mohr Circle)',
    days: 6,
    sampleFile: 'Ø¬Ø²ÙˆÙ‡_Ù…Ù‚Ø§ÙˆÙ…Øª_Ù…ØµØ§Ù„Ø­_Ø¨ÛŒØ±_Ø¬Ø§Ù†Ø³ÙˆÙ†_Ø§Ù…ÛŒØ±Ú©Ø¨ÛŒØ±.pdf',
    notesSnippet: `ØªÙ†Ø´ Ø¹Ù…ÙˆØ¯ÛŒ Ùˆ Ø¨Ø±Ø´ÛŒ Ø¯Ø± Ø§Ù„Ù…Ø§Ù†: Ù‚Ø§Ù†ÙˆÙ† Ù‡ÙˆÚ© ØªÚ©â€ŒÙ…Ø­ÙˆØ±Ù‡ sigma = E * epsilon Ùˆ Ø¨Ø±Ø´ÛŒ tau = G * gamma.
ØªÙ†Ø´ Ø®Ù…Ø´ÛŒ Ø¯Ø± ØªÛŒØ±Ù‡Ø§: Ø±Ø§Ø¨Ø·Ù‡ Ø§Ù„Ø§Ø³ØªÛŒÚ© Ø®Ù…Ø´ sigma = -M * y / I_z Ú©Ù‡ Ø¯Ø± Ø¢Ù† I_z Ù…Ù…Ø§Ù† Ø§ÛŒÙ†Ø±Ø³ÛŒ Ø³Ø·Ø­ Ù…Ù‚Ø·Ø¹ Ø­ÙˆÙ„ ØªØ§Ø± Ø®Ù†Ø«ÛŒ Ø§Ø³Øª.
Ø¯Ø§ÛŒØ±Ù‡ Ù…ÙˆÙ‡Ø± Ùˆ ØªÙ†Ø´â€ŒÙ‡Ø§ÛŒ Ø§ØµÙ„ÛŒ: ØªØ¹ÛŒÛŒÙ† Ø­Ø¯Ø§Ú©Ø«Ø± ØªÙ†Ø´ Ù†Ø±Ù…Ø§Ù„ sigma_1,2 Ùˆ Ø­Ø¯Ø§Ú©Ø«Ø± ØªÙ†Ø´ Ø¨Ø±Ø´ÛŒ tau_max Ø¨Ø§ Ø¯ÙˆØ±Ø§Ù† Ù…Ø­ÙˆØ±Ù‡Ø§ÛŒ Ù…Ø®ØªØµØ§Øª.`,
  },
  {
    code: 'ME-204',
    faculty: 'me',
    titleFa: 'ØªØ±Ù…ÙˆØ¯ÛŒÙ†Ø§Ù…ÛŒÚ© Ù…Ù‡Ù†Ø¯Ø³ÛŒ (Ù‚Ø§Ù†ÙˆÙ† Ø§ÙˆÙ„ Ùˆ Ø¯ÙˆÙ… Ùˆ Ú†Ø±Ø®Ù‡â€ŒÙ‡Ø§ÛŒ ØªÙˆØ§Ù†)',
    titleEn: 'Engineering Thermodynamics (Laws, Entropy & Cycles)',
    days: 6,
    sampleFile: 'Ø®Ù„Ø§ØµÙ‡_ØªØ±Ù…ÙˆØ¯ÛŒÙ†Ø§Ù…ÛŒÚ©_Ø³Ù†Ø¬Ù„_Ø¯Ø§Ù†Ø´Ú¯Ø§Ù‡_ØªÙ‡Ø±Ø§Ù†.pdf',
    notesSnippet: `Ù‚Ø§Ù†ÙˆÙ† Ø§ÙˆÙ„ ØªØ±Ù…ÙˆØ¯ÛŒÙ†Ø§Ù…ÛŒÚ© Ø¨Ø±Ø§ÛŒ Ø­Ø¬Ù… Ú©Ù†ØªØ±Ù„: ØªØºÛŒÛŒØ±Ø§Øª Ø§Ù†Ø±Ú˜ÛŒ Ø¨Ø±Ø§Ø¨Ø± Ø§Ø³Øª Ø¨Ø§ Ú¯Ø±Ù…Ø§ÛŒ ÙˆØ±ÙˆØ¯ÛŒ Ù…Ù†Ù‡Ø§ÛŒ Ú©Ø§Ø± Ø®Ø±ÙˆØ¬ÛŒ Ø¨Ø¹Ù„Ø§ÙˆÙ‡ ØªØºÛŒÛŒØ±Ø§Øª Ø¢Ù†ØªØ§Ù„Ù¾ÛŒ Ø¬Ø±ÛŒØ§Ù† Ø¬Ø±Ù….
Ù‚Ø§Ù†ÙˆÙ† Ø¯ÙˆÙ… Ùˆ Ù†Ø§Ù…Ø³Ø§ÙˆÛŒ Ú©Ù„Ø§Ø²ÛŒÙˆØ³: Ø¨Ø§Ø²Ø¯Ù‡ Ù‡ÛŒÚ† Ú†Ø±Ø®Ù‡â€ŒØ§ÛŒ Ù†Ù…ÛŒâ€ŒØªÙˆØ§Ù†Ø¯ Ø§Ø² Ú†Ø±Ø®Ù‡ Ú©Ø§Ø±Ù†Ùˆ Ø¨ÛŒØ´ØªØ± Ø¨Ø§Ø´Ø¯: eta_Carnot = 1 - T_L / T_H.
ØªÙˆÙ„ÛŒØ¯ Ø¢Ù†ØªØ±ÙˆÙ¾ÛŒ Ùˆ Ø¨Ø±Ú¯Ø´Øªâ€ŒÙ†Ø§Ù¾Ø°ÛŒØ±ÛŒ: S_gen >= 0Ø› Ø¢Ù†ØªØ±ÙˆÙ¾ÛŒ Ú©Ù„ Ø¬Ù‡Ø§Ù† Ø¯Ø± Ù‡Ø± ÙØ±Ø¢ÛŒÙ†Ø¯ ÙˆØ§Ù‚Ø¹ÛŒ Ø§ÙØ²Ø§ÛŒØ´ Ù…ÛŒâ€ŒÛŒØ§Ø¨Ø¯.`,
  },
  {
    code: 'ME-301',
    faculty: 'me',
    titleFa: 'Ù…Ú©Ø§Ù†ÛŒÚ© Ø³ÛŒØ§Ù„Ø§Øª (Ù…Ø¹Ø§Ø¯Ù„Ù‡ Ø¨Ø±Ù†ÙˆÙ„ÛŒ Ùˆ Ù†Ø§ÙˆÛŒØ±-Ø§Ø³ØªÙˆÚ©Ø³)',
    titleEn: 'Fluid Mechanics (Bernoulli & Navier-Stokes)',
    days: 6,
    sampleFile: 'Ø¬Ø²ÙˆÙ‡_Ù…Ú©Ø§Ù†ÛŒÚ©_Ø³ÛŒØ§Ù„Ø§Øª_ÙØ§Ú©Ø³_Ø¯Ø§Ù†Ø´Ú¯Ø§Ù‡_Ø´Ø±ÛŒÙ.pdf',
    notesSnippet: `Ù…Ø¹Ø§Ø¯Ù„Ù‡ Ø¨Ø±Ù†ÙˆÙ„ÛŒ Ø¨Ø±Ø§ÛŒ Ø¬Ø±ÛŒØ§Ù† Ø§ÛŒØ¯Ù‡â€ŒØ¢Ù„ Ùˆ ØªØ±Ø§Ú©Ù…â€ŒÙ†Ø§Ù¾Ø°ÛŒØ±: P + 0.5 * rho * V^2 + rho * g * z = Ø«Ø§Ø¨Øª Ø¯Ø± Ø§Ù…ØªØ¯Ø§Ø¯ Ø®Ø· Ø¬Ø±ÛŒØ§Ù†.
Ù‚Ø¶ÛŒÙ‡ Ø§Ù†ØªÙ‚Ø§Ù„ Ø±ÛŒÙ†ÙˆÙ„Ø¯Ø² (RTT): ØªØ¨Ø¯ÛŒÙ„ ØªÙˆØµÛŒÙ Ù„Ø§Ú¯Ø±Ø§Ù†Ú˜ÛŒ Ø¨Ù‡ Ø§ÙˆÛŒÙ„Ø±ÛŒ Ø¨Ø±Ø§ÛŒ Ø¨Ù‚Ø§ÛŒ Ø¬Ø±Ù…ØŒ Ø§Ù†Ø¯Ø§Ø²Ù‡ Ø­Ø±Ú©Øª Ø®Ø·ÛŒ Ùˆ Ø§Ù†Ø±Ú˜ÛŒ Ø¯Ø± Ø­Ø¬Ù… Ú©Ù†ØªØ±Ù„.
Ø¬Ø±ÛŒØ§Ù† Ø¢Ø±Ø§Ù… Ø¯Ø± Ù„ÙˆÙ„Ù‡â€ŒÙ‡Ø§ (Ù‡Ø§Ú¯Ù†-Ù¾ÙˆØ§Ø²ÛŒ): Ø§ÙØª ÙØ´Ø§Ø± Ù…ØªÙ†Ø§Ø³Ø¨ Ø¨Ø§ Ø·ÙˆÙ„ Ù„ÙˆÙ„Ù‡ Ùˆ Ø¹Ú©Ø³ ØªÙˆØ§Ù† Ú†Ù‡Ø§Ø±Ù… Ù‚Ø·Ø±: Delta P = 128 * mu * L * Q / (pi * D^4).`,
  },
  {
    code: 'IE-201',
    faculty: 'me',
    titleFa: 'ØªØ­Ù‚ÛŒÙ‚ Ø¯Ø± Ø¹Ù…Ù„ÛŒØ§Øª Û± (Ø¨Ø±Ù†Ø§Ù…Ù‡â€ŒØ±ÛŒØ²ÛŒ Ø®Ø·ÛŒ Ùˆ Ø¬Ø¯ÙˆÙ„ Ø³ÛŒÙ…Ù¾Ù„Ú©Ø³)',
    titleEn: 'Operations Research I (Linear Programming & Simplex)',
    days: 5,
    sampleFile: 'Ø¬Ø²ÙˆÙ‡_ØªØ­Ù‚ÛŒÙ‚_Ø¯Ø±_Ø¹Ù…Ù„ÛŒØ§Øª_ØªØ§Ù‡Ø§_Ø¯Ø§Ù†Ø´Ú¯Ø§Ù‡_ØµÙ†Ø¹ØªÛŒ_Ø´Ø±ÛŒÙ.pdf',
    notesSnippet: `Ù…Ø¯Ù„â€ŒØ³Ø§Ø²ÛŒ Ø¨Ø±Ù†Ø§Ù…Ù‡â€ŒØ±ÛŒØ²ÛŒ Ø®Ø·ÛŒ (LP): ØªØ§Ø¨Ø¹ Ù‡Ø¯Ù Ø¨ÛŒØ´ÛŒÙ†Ù‡â€ŒØ³Ø§Ø²ÛŒ Ø³ÙˆØ¯ ÛŒØ§ Ú©Ù…ÛŒÙ†Ù‡â€ŒØ³Ø§Ø²ÛŒ Ù‡Ø²ÛŒÙ†Ù‡ ØªØ­Øª Ù‚ÛŒÙˆØ¯ ØªØ³Ø§ÙˆÛŒ Ùˆ Ù†Ø§Ù…Ø³Ø§ÙˆÛŒ Ø®Ø·ÛŒ.
Ø§Ù„Ú¯ÙˆØ±ÛŒØªÙ… Ø³ÛŒÙ…Ù¾Ù„Ú©Ø³ ØªØ§Ø¨Ù„ÙˆÛŒÛŒ: ÙˆØ±ÙˆØ¯ Ù…ØªØºÛŒØ± Ø¨Ø§ Ø¨ÛŒØ´ØªØ±ÛŒÙ† Ø¶Ø±ÛŒØ¨ Ù…Ø«Ø¨Øª Ø¯Ø± Ø³Ø·Ø± z (Ø±ÙˆØ´ Ù…Ø§Ú©Ø²ÛŒÙ…Ù…â€ŒØ³Ø§Ø²ÛŒ) Ùˆ Ø®Ø±ÙˆØ¬ Ù…ØªØºÛŒØ± Ø¨Ø± Ø§Ø³Ø§Ø³ Ú©Ù…ØªØ±ÛŒÙ† Ù†Ø³Ø¨Øª Ù…Ù‚Ø§Ø¯ÛŒØ± Ù…Ø«Ø¨Øª Ø³Ù…Øª Ø±Ø§Ø³Øª (RHS test).
Ù†Ø¸Ø±ÛŒÙ‡ Ø¯ÙˆÚ¯Ø§Ù†Ú¯ÛŒ (Duality): Ù…Ù‚Ø¯Ø§Ø± Ø¨Ù‡ÛŒÙ†Ù‡ Ù…Ø³Ø¦Ù„Ù‡ Ø§ÙˆÙ„ÛŒÙ‡ Ø¨Ø§ Ù…Ù‚Ø¯Ø§Ø± Ø¨Ù‡ÛŒÙ†Ù‡ Ù…Ø³Ø¦Ù„Ù‡ Ø¯ÙˆÚ¯Ø§Ù† Ø¨Ø±Ø§Ø¨Ø± Ø§Ø³Øª (Ù‚Ø¶ÛŒÙ‡ Ø¯ÙˆÚ¯Ø§Ù†Ú¯ÛŒ Ù‚ÙˆÛŒ) Ùˆ Ù‚ÛŒÙ…Øª Ø³Ø§ÛŒÙ‡â€ŒØ§ÛŒ Ù…Ù†Ø§Ø¨Ø¹.`,
  },
];

export const ExamSprintHub: React.FC<ExamSprintHubProps> = ({
  lang,
  onNavigate,
  onImportFlashcards,
  initialCourseCode,
}) => {
  // Setup inputs
  const [selectedFaculty, setSelectedFaculty] = useState<'all' | 'math' | 'cs' | 'ee' | 'me'>('all');
  const [selectedCourse, setSelectedCourse] = useState(initialCourseCode || 'EE-201');
  const [courseCustomTitle, setCourseCustomTitle] = useState('Ù…Ø¯Ø§Ø±Ù‡Ø§ÛŒ Ø§Ù„Ú©ØªØ±ÛŒÚ©ÛŒ Û±');
  const [daysCount, setDaysCount] = useState(5);
  const [examDateStr, setExamDateStr] = useState('Û±Û´Û°Û´/Û°Û¹/Û±Ûµ');
  const [sourceNotesText, setSourceNotesText] = useState(PRESET_COURSES[0].notesSnippet);
  const [uploadedFileName, setUploadedFileName] = useState(PRESET_COURSES[0].sampleFile);

  // Sprint execution state
  const [isGenerating, setIsGenerating] = useState(false);
  const [sprintData, setSprintData] = useState<ExamSprintData | null>(null);
  const [activeSprintTab, setActiveSprintTab] = useState<'diagnostic' | 'schedule' | 'flashcards' | 'problems' | 'weaknesses'>('diagnostic');

  // Interactive step trackers inside the generated sprint
  const [selectedQuizAnswers, setSelectedQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [revealedHints, setRevealedHints] = useState<Record<string, boolean>>({});
  const [revealedProblemSteps, setRevealedProblemSteps] = useState<Record<string, number>>({});
  const [checkedTasks, setCheckedTasks] = useState<Record<string, boolean>>({});
  const [importedFlashcardsBanner, setImportedFlashcardsBanner] = useState(false);
  const [activeDrillId, setActiveDrillId] = useState<string | null>(null);

  // Auto-fill presets on selection
  const handlePresetSelect = (code: string) => {
    setSelectedCourse(code);
    const p = PRESET_COURSES.find((c) => c.code === code);
    if (p) {
      setCourseCustomTitle(p.titleFa);
      setDaysCount(p.days);
      setSourceNotesText(p.notesSnippet);
      setUploadedFileName(p.sampleFile);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const txt = String(reader.result || '');
      setSourceNotesText(txt.slice(0, 4000) || `Ø¬Ø²ÙˆÙ‡ Ø¢Ù¾Ù„ÙˆØ¯ Ø´Ø¯Ù‡: ${file.name}`);
    };
    reader.readAsText(file);
  };

  const handleGenerateSprint = async () => {
    setIsGenerating(true);
    setQuizSubmitted(false);
    setSelectedQuizAnswers({});
    setRevealedHints({});
    setRevealedProblemSteps({});
    setImportedFlashcardsBanner(false);

    try {
      const resp = await fetch('/api/ai/exam-sprint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseTitle: courseCustomTitle,
          examDate: examDateStr,
          daysRemaining: daysCount,
          notesText: sourceNotesText,
          sourceFileName: uploadedFileName,
          lang,
        }),
      });
      const data: ExamSprintData = await resp.json();
      setSprintData(data);
      setActiveSprintTab('diagnostic');
    } catch {
      // Fallback generator handled by apiBridge
    } finally {
      setIsGenerating(false);
    }
  };

  // Auto-launch on first load for demo course
  useEffect(() => {
    handleGenerateSprint();
  }, []);

  const handleSelectQuizOption = (qId: string, optIndex: number) => {
    if (quizSubmitted) return;
    setSelectedQuizAnswers((prev) => ({ ...prev, [qId]: optIndex }));
  };

  const handleToggleTask = (taskId: string) => {
    setCheckedTasks((prev) => ({ ...prev, [taskId]: !prev[taskId] }));
  };

  const calculateReadinessScore = () => {
    if (!sprintData) return 40;
    if (!quizSubmitted) return sprintData.overallReadinessScore || 45;
    let correct = 0;
    sprintData.diagnosticQuiz.forEach((q) => {
      if (selectedQuizAnswers[q.id] === q.correctIndex) correct++;
    });
    const quizPct = Math.round((correct / sprintData.diagnosticQuiz.length) * 40);
    const taskCount = Object.values(checkedTasks).filter(Boolean).length;
    const taskBonus = Math.min(taskCount * 5, 20);
    return Math.min(quizPct + 35 + taskBonus, 100);
  };

  const currentReadiness = calculateReadinessScore();

  return (
    <div className="space-y-8 pb-12 max-w-6xl mx-auto">
      {/* Hero Banner with Clear Purpose */}
      <section className="relative rounded-3xl p-6 sm:p-10 overflow-hidden glass-surface border border-sky-200/80 dark:border-sky-900/50 bg-gradient-to-br from-white via-sky-50/40 to-indigo-50/30 dark:from-slate-900 dark:via-slate-900/95 dark:to-indigo-950/20 shadow-xl">
        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-100 dark:bg-sky-950/80 border border-sky-300 dark:border-sky-800 text-sky-800 dark:text-sky-300 text-xs font-bold">
              <Target className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
              <span>{lang === 'fa' ? 'Ù‡Ø¯Ù Ù†Ù‡Ø§ÛŒÛŒ Ø¯Ø§Ù†Ø´ÛŒØ§Ø±: Ù‚Ø¨ÙˆÙ„ÛŒ Ø¯Ø±Ø®Ø´Ø§Ù† Ø¯Ø± Ø§Ù…ØªØ­Ø§Ù†Ø§Øª' : 'The Core DaneshYar Goal: Exam Mastery'}</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
              {lang === 'fa' ? 'Ø¢Ù…Ø§Ø¯Ú¯ÛŒ Ù‡ÙˆØ´Ù…Ù†Ø¯ Ø§Ù…ØªØ­Ø§Ù† Ø§Ø² Ø±ÙˆÛŒ Ø¬Ø²ÙˆÙ‡â€ŒÙ‡Ø§ÛŒ Ø®ÙˆØ¯ Ø´Ù…Ø§' : 'Smart Exam Prep From Your Own Lecture Notes'}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {lang === 'fa'
                ? 'Ø¨Ù‡ Ø¬Ø§ÛŒ Ø³Ø±Ø¯Ø±Ú¯Ù…ÛŒ Ø¨ÛŒÙ† Ø§Ø¨Ø²Ø§Ø±Ù‡Ø§ÛŒ Ù…Ø®ØªÙ„ÙØŒ Ø¬Ø²ÙˆÙ‡ ÛŒØ§ Ø³Ø±ÙØµÙ„â€ŒÙ‡Ø§ÛŒ Ø§Ù…ØªØ­Ø§Ù†Øª Ø±Ø§ Ø¨Ø¯Ù‡ ØªØ§ Ø¯Ø§Ù†Ø´ÛŒØ§Ø± ÛŒÚ© Ù…Ø³ÛŒØ± Ù‡Ø¯ÙÙ…Ù†Ø¯ Ø¨Ø³Ø§Ø²Ø¯: Ø¢Ø²Ù…ÙˆÙ† ØªØ´Ø®ÛŒØµÛŒ Ú©ÙˆØªØ§Ù‡ØŒ ØªÙ‚ÙˆÛŒÙ… Ø±ÙˆØ²Ø§Ù†Ù‡ØŒ Ø­Ù„ Ù…Ø³Ø§Ø¦Ù„ Ø¨Ø§ Ø³Ø±Ù†Ø® Ùˆ Ø§Ø±Ø¬Ø§Ø¹ Ø¯Ù‚ÛŒÙ‚ Ø¨Ù‡ ØµÙØ­Ù‡ Ø¬Ø²ÙˆÙ‡.'
                : 'Instead of bouncing between disconnected tools, provide your lecture slides: DaneshYar diagnoses weak spots, builds a day-by-day roadmap, and solves exam problems with precise page citations.'}
            </p>
          </div>

          <div className="flex flex-col items-center justify-center p-5 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 shadow-sm min-w-[200px] shrink-0">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
              {lang === 'fa' ? 'Ø´Ø§Ø®Øµ Ø¢Ù…Ø§Ø¯Ú¯ÛŒ ØªØ§ Ø´Ø¨ Ø§Ù…ØªØ­Ø§Ù†' : 'Exam Readiness Gauge'}
            </div>
            <div className="text-3xl font-black text-sky-600 dark:text-sky-400 flex items-center gap-1">
              <span>{currentReadiness}%</span>
              <TrendingUp className="w-5 h-5 text-emerald-500" />
            </div>
            <div className="w-36 bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden mt-2">
              <div
                className="bg-gradient-to-r from-sky-500 to-emerald-500 h-full transition-all duration-500"
                style={{ width: `${currentReadiness}%` }}
              />
            </div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5">
              {currentReadiness > 75
                ? (lang === 'fa' ? 'Ø¢Ù…Ø§Ø¯Ú¯ÛŒ Ø¹Ø§Ù„ÛŒ Ø¨Ø±Ø§ÛŒ Ù†Ù…Ø±Ù‡ Ø¨Ø§Ù„Ø§ÛŒ Û±Û¸' : 'High Honors Target')
                : (lang === 'fa' ? 'Ø¯Ø± Ø­Ø§Ù„ ØªÙ‚ÙˆÛŒØª Ùˆ Ù¾ÙˆØ´Ø´ Ù†Ù‚Ø§Ø· Ø¶Ø¹Ù' : 'Closing Foundational Gaps')}
            </span>
          </div>
        </div>
      </section>

      {/* Control Setup Card: Course Selection & Upload */}
      <section className="glass-surface rounded-2xl p-6 border border-slate-200 dark:border-slate-800 space-y-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-sky-600 dark:text-sky-400" />
              <span>{lang === 'fa' ? 'Ú¯Ø§Ù… Û±: Ù…Ø´Ø®ØµØ§Øª Ø§Ù…ØªØ­Ø§Ù† Ùˆ Ù…Ù†Ø¨Ø¹ Ù…Ø·Ø§Ù„Ø¹Ù‡' : 'Step 1: Exam Target & Study Source'}</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {lang === 'fa'
                ? 'Ù…ÛŒâ€ŒØªÙˆØ§Ù†ÛŒØ¯ Ø§Ø² Ø¬Ø²ÙˆÙ‡â€ŒÙ‡Ø§ÛŒ Ø¢Ù…Ø§Ø¯Ù‡ Ø¯Ø§Ù†Ø´Ú¯Ø§Ù‡ÛŒ Ø§Ù†ØªØ®Ø§Ø¨ Ú©Ù†ÛŒØ¯ ÛŒØ§ ÙØ§ÛŒÙ„ Ø¬Ø²ÙˆÙ‡ Ø´Ø®ØµÛŒ Ø®ÙˆØ¯ Ø±Ø§ Ø¢Ù¾Ù„ÙˆØ¯ Ù†Ù…Ø§ÛŒÛŒØ¯.'
                : 'Choose a verified university textbook snippet or upload your own class notes.'}
            </p>
          </div>

          <div className="flex flex-col gap-2.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-bold text-slate-500 me-1">{lang === 'fa' ? 'Ø¯Ø³ØªÙ‡â€ŒØ¨Ù†Ø¯ÛŒ Ø¯Ø±ÙˆØ³:' : 'Faculties:'}</span>
              {[
                { id: 'all' as const, fa: 'Ù‡Ù…Ù‡ Ø¯Ø±ÙˆØ³ (Û±Û¶)', en: 'All (16)' },
                { id: 'math' as const, fa: 'Ø±ÛŒØ§Ø¶ÛŒ Ùˆ ÙÛŒØ²ÛŒÚ© (Û´)', en: 'Math & Physics (4)' },
                { id: 'cs' as const, fa: 'Ú©Ø§Ù…Ù¾ÛŒÙˆØªØ± Ùˆ Ù‡ÙˆØ´ Ù…ØµÙ†ÙˆØ¹ÛŒ (Û´)', en: 'Computer & AI (4)' },
                { id: 'ee' as const, fa: 'Ø¨Ø±Ù‚ Ùˆ Ø§Ù„Ú©ØªØ±ÙˆÙ†ÛŒÚ© (Û´)', en: 'Electrical (4)' },
                { id: 'me' as const, fa: 'Ù…Ú©Ø§Ù†ÛŒÚ© Ùˆ ØµÙ†Ø§ÛŒØ¹ (Û´)', en: 'Mechanical & IE (4)' },
              ].map((fac) => (
                <button
                  key={fac.id}
                  type="button"
                  onClick={() => setSelectedFaculty(fac.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                    selectedFaculty === fac.id
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                  }`}
                >
                  {lang === 'fa' ? fac.fa : fac.en}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5 max-h-24 overflow-y-auto p-1 rounded-xl bg-slate-50/70 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800">
              {PRESET_COURSES.filter((p) => selectedFaculty === 'all' || p.faculty === selectedFaculty).map((preset) => (
                <button
                  key={preset.code}
                  type="button"
                  onClick={() => handlePresetSelect(preset.code)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    selectedCourse === preset.code
                      ? 'bg-sky-600 text-white shadow-xs'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-sky-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <span className="font-bold">{preset.code}:</span> {lang === 'fa' ? preset.titleFa.split('(')[0] : preset.titleEn.split('(')[0]}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              {lang === 'fa' ? 'Ù†Ø§Ù… Ø¯Ø±Ø³ Ø¯Ø§Ù†Ø´Ú¯Ø§Ù‡ÛŒ:' : 'Course Name:'}
            </label>
            <input
              type="text"
              value={courseCustomTitle}
              onChange={(e) => setCourseCustomTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/70 dark:bg-slate-900/70 text-sm font-medium text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              {lang === 'fa' ? 'Ú†Ù†Ø¯ Ø±ÙˆØ² ØªØ§ Ø§Ù…ØªØ­Ø§Ù† ÙØ±ØµØª Ø¯Ø§Ø±ÛŒØ¯ØŸ' : 'Days Until Exam:'}
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={1}
                max={30}
                value={daysCount}
                onChange={(e) => setDaysCount(Number(e.target.value) || 3)}
                className="w-24 px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/70 dark:bg-slate-900/70 text-sm font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500 text-center"
              />
              <span className="text-xs text-slate-500 font-medium">{lang === 'fa' ? 'Ø±ÙˆØ² (Ø¨Ø±Ù†Ø§Ù…Ù‡â€ŒØ±ÛŒØ²ÛŒ Ø¯Ù‚ÛŒÙ‚)' : 'days'}</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              {lang === 'fa' ? 'Ø¢Ù¾Ù„ÙˆØ¯ Ø¬Ø²ÙˆÙ‡ ÛŒØ§ Ø§Ø³Ù„Ø§ÛŒØ¯ Ø§Ù…ØªØ­Ø§Ù†ÛŒ:' : 'Upload Lecture PDF/Notes:'}
            </label>
            <label className="flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl border border-dashed border-sky-400 dark:border-sky-600 bg-sky-50/50 dark:bg-sky-950/30 hover:bg-sky-100/50 text-xs font-semibold text-sky-800 dark:text-sky-300 cursor-pointer transition-colors">
              <UploadCloud className="w-4 h-4 text-sky-600" />
              <span className="truncate max-w-[200px]">{uploadedFileName || (lang === 'fa' ? 'Ø§Ù†ØªØ®Ø§Ø¨ ÙØ§ÛŒÙ„ Ø¬Ø²ÙˆÙ‡...' : 'Choose File...')}</span>
              <input type="file" onChange={handleFileUpload} className="hidden" accept=".pdf,.txt,.md,.png,.jpg" />
            </label>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
            {lang === 'fa' ? 'Ù…ØªÙ† Ø®Ù„Ø§ØµÙ‡ Ø³Ø±ÙØµÙ„â€ŒÙ‡Ø§ ÛŒØ§ Ú†Ú©ÛŒØ¯Ù‡ Ø¬Ø²ÙˆÙ‡ Ø¨Ø§Ø±Ú¯Ø°Ø§Ø±ÛŒâ€ŒØ´Ø¯Ù‡:' : 'Lecture Notes Snippet & Syllabus:'}
          </label>
          <textarea
            rows={3}
            value={sourceNotesText}
            onChange={(e) => setSourceNotesText(e.target.value)}
            placeholder={lang === 'fa' ? 'Ù†Ú©Ø§Øª Ù…Ù‡Ù…ØŒ Ø³Ø±ÙØµÙ„â€ŒÙ‡Ø§ ÛŒØ§ Ù…ØªÙˆÙ† Ø§Ø³Ù„Ø§ÛŒØ¯Ù‡Ø§ÛŒ Ú©Ù„Ø§Ø³ÛŒ...' : 'Key syllabus, lecture takeaways...'}
            className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/70 dark:bg-slate-900/70 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500 leading-relaxed"
          />
        </div>

        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1.5 rounded-xl border border-emerald-200 dark:border-emerald-800">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>{lang === 'fa' ? 'Ù¾Ø§Ø³Ø®â€ŒÙ‡Ø§ Ø¨Ù‡ ØµÙØ­Ù‡ Ø¬Ø²ÙˆÙ‡ Ø§Ø±Ø¬Ø§Ø¹ Ø¯Ø§Ø¯Ù‡ Ø´Ø¯Ù‡ Ùˆ Ù…ÙˆØ§Ø±Ø¯ ØºÛŒØ±Ù‚Ø·Ø¹ÛŒ ØµØ±ÛŒØ­Ø§Ù‹ Ø¹Ù„Ø§Ù…Øªâ€ŒÚ¯Ø°Ø§Ø±ÛŒ Ù…ÛŒâ€ŒØ´ÙˆÙ†Ø¯.' : 'Every question cites note pages with strict certainty tagging.'}</span>
          </div>

          <button
            type="button"
            onClick={handleGenerateSprint}
            disabled={isGenerating}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-700 hover:to-indigo-700 text-white text-sm font-bold shadow-md hover:shadow-lg transition-all cursor-pointer disabled:opacity-50"
          >
            {isGenerating ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>{lang === 'fa' ? 'Ø¯Ø± Ø­Ø§Ù„ ØªØ­Ù„ÛŒÙ„ Ø¬Ø²ÙˆÙ‡ Ùˆ Ú†ÛŒØ¯Ù† Ø¨Ø±Ù†Ø§Ù…Ù‡...' : 'Analyzing & Building Sprint...'}</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>{lang === 'fa' ? 'Ø³Ø§Ø®Øª Ø¨Ø±Ù†Ø§Ù…Ù‡ Ù‡ÙˆØ´Ù…Ù†Ø¯ Ø¢Ù…Ø§Ø¯Ú¯ÛŒ Ø§Ù…ØªØ­Ø§Ù†' : 'Build Custom Exam Sprint'}</span>
              </>
            )}
          </button>
        </div>
      </section>

      {/* Main Sprint Dashboard: 5 Goal-Oriented Tabs */}
      {sprintData && (
        <section className="space-y-6">
          {/* Navigation Tabs */}
          <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
            <button
              type="button"
              onClick={() => setActiveSprintTab('diagnostic')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeSprintTab === 'diagnostic'
                  ? 'bg-sky-600 text-white shadow-sm'
                  : 'bg-white/80 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
              }`}
            >
              <HelpCircle className="w-4 h-4" />
              <span>{lang === 'fa' ? 'Û±. Ø¢Ø²Ù…ÙˆÙ† Ú©ÙˆØªØ§Ù‡ ØªØ´Ø®ÛŒØµÛŒ' : '1. Diagnostic Test'}</span>
              {quizSubmitted && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />}
            </button>

            <button
              type="button"
              onClick={() => setActiveSprintTab('schedule')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeSprintTab === 'schedule'
                  ? 'bg-sky-600 text-white shadow-sm'
                  : 'bg-white/80 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>{lang === 'fa' ? `Û². Ø¨Ø±Ù†Ø§Ù…Ù‡ Ø±ÙˆØ²Ø§Ù†Ù‡ (${sprintData.dailySchedule.length} Ø±ÙˆØ²Ù‡)` : `2. Daily Plan (${sprintData.dailySchedule.length} Days)`}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSprintTab('flashcards')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeSprintTab === 'flashcards'
                  ? 'bg-sky-600 text-white shadow-sm'
                  : 'bg-white/80 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>{lang === 'fa' ? `Û³. ÙÙ„Ø´â€ŒÚ©Ø§Ø±Øªâ€ŒÙ‡Ø§ Ø¨Ø§ Ø§Ø±Ø¬Ø§Ø¹ Ø¬Ø²ÙˆÙ‡ (${sprintData.flashcards.length})` : `3. Flashcards (${sprintData.flashcards.length})`}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSprintTab('problems')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeSprintTab === 'problems'
                  ? 'bg-sky-600 text-white shadow-sm'
                  : 'bg-white/80 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
              }`}
            >
              <Brain className="w-4 h-4" />
              <span>{lang === 'fa' ? 'Û´. Ø­Ù„ Ú¯Ø§Ù…â€ŒØ¨Ù‡â€ŒÚ¯Ø§Ù… Ø¨Ø§ Ø³Ø±Ù†Ø®' : '4. Guided Problems'}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSprintTab('weaknesses')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeSprintTab === 'weaknesses'
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'bg-white/80 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
              }`}
            >
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              <span>{lang === 'fa' ? `Ûµ. Ø±Ø§Ø¯Ø§Ø± Ù†Ù‚Ø§Ø· Ø¶Ø¹Ù Ùˆ ØªÙ…Ø±ÛŒÙ† ØªØ§Ø²Ù‡ (${sprintData.weakSpots.length})` : `5. Weak Spot Drills (${sprintData.weakSpots.length})`}</span>
            </button>
          </div>

          {/* TAB 1: Diagnostic Baseline Test */}
          {activeSprintTab === 'diagnostic' && (
            <div className="glass-surface rounded-2xl p-6 border border-slate-200 dark:border-slate-800 space-y-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Award className="w-5 h-5 text-sky-600" />
                    <span>{lang === 'fa' ? 'Ø¢Ø²Ù…ÙˆÙ† Ú©ÙˆØªØ§Ù‡ ØªØ´Ø®ÛŒØµÛŒ (Ø³Ù†Ø¬Ø´ Ø®Ø· Ù¾Ø§ÛŒÙ‡ Ø¯Ø§Ù†Ø´Ø¬Ùˆ)' : 'Quick Diagnostic Pre-Test'}</span>
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {lang === 'fa'
                      ? 'Ø¨Ù‡ Û³ Ø³ÙˆØ§Ù„ Ø²ÛŒØ± Ù¾Ø§Ø³Ø® Ø¯Ù‡ÛŒØ¯ ØªØ§ Ù†Ù‚Ø§Ø· Ø¶Ø¹Ù Ø´Ù…Ø§ Ù…Ø´Ø®Øµ Ø´Ø¯Ù‡ Ùˆ Ø¨Ø±Ù†Ø§Ù…Ù‡ Ø±ÙˆØ²Ø§Ù†Ù‡ Ù…ØªÙ†Ø§Ø³Ø¨ Ø¨Ø§ ÙˆØ¶Ø¹ÛŒØª Ø´Ù…Ø§ Ú†ÛŒØ¯Ù‡ Ø´ÙˆØ¯.'
                      : 'Answer these 3 conceptual questions to map your strengths and pinpoint critical weak spots.'}
                  </p>
                </div>

                {!quizSubmitted && (
                  <button
                    type="button"
                    onClick={() => setQuizSubmitted(true)}
                    disabled={Object.keys(selectedQuizAnswers).length < sprintData.diagnosticQuiz.length}
                    className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold shadow-sm transition-all cursor-pointer disabled:opacity-40"
                  >
                    {lang === 'fa' ? 'Ø«Ø¨Øª Ùˆ ØªØ­Ù„ÛŒÙ„ Ù†ØªØ§ÛŒØ¬ Ø¢Ø²Ù…ÙˆÙ†' : 'Submit & Analyze Readiness'}
                  </button>
                )}
              </div>

              <div className="space-y-6">
                {sprintData.diagnosticQuiz.map((q, idx) => {
                  const userChoice = selectedQuizAnswers[q.id];
                  const isCorrect = userChoice === q.correctIndex;

                  return (
                    <div
                      key={q.id}
                      className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold text-sky-700 dark:text-sky-400">
                          {lang === 'fa' ? `Ø³ÙˆØ§Ù„ ØªØ´Ø®ÛŒØµÛŒ Ø´Ù…Ø§Ø±Ù‡ ${idx + 1}:` : `Question ${idx + 1}:`}
                        </span>

                        {/* Exact Source Citation & Confidence Tag */}
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800 text-[11px] font-medium text-sky-800 dark:text-sky-300">
                            <BookOpen className="w-3 h-3 text-sky-600" />
                            <span>{q.sourceCitation}</span>
                          </span>

                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-semibold ${
                              q.confidenceLevel === 'high_certainty'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300'
                                : 'bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-300'
                            }`}
                          >
                            <ShieldCheck className="w-3 h-3" />
                            <span>{q.confidenceNote}</span>
                          </span>
                        </div>
                      </div>

                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 leading-relaxed">
                        {q.question}
                      </p>

                      {q.formulaLatex && (
                        <div className="p-2 rounded-xl bg-slate-900 text-white text-xs max-w-xl">
                          <LatexBlock latex={q.formulaLatex} />
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                        {q.options.map((opt, optIdx) => {
                          let optStyle = 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800';
                          if (userChoice === optIdx) {
                            optStyle = 'border-sky-500 bg-sky-50 dark:bg-sky-950/50 text-sky-800 dark:text-sky-200 font-bold';
                          }
                          if (quizSubmitted) {
                            if (optIdx === q.correctIndex) {
                              optStyle = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200 font-bold';
                            } else if (userChoice === optIdx) {
                              optStyle = 'border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-800 dark:text-rose-200';
                            }
                          }

                          return (
                            <button
                              key={optIdx}
                              type="button"
                              onClick={() => handleSelectQuizOption(q.id, optIdx)}
                              className={`p-3 rounded-xl border text-xs text-start transition-all cursor-pointer ${optStyle}`}
                            >
                              <span className="font-bold me-2">{['Ø§Ù„Ù', 'Ø¨', 'Ø¬', 'Ø¯'][optIdx] || optIdx + 1})</span>
                              {opt}
                            </button>
                          );
                        })}
                      </div>

                      {/* Feynman Explanation after Submission */}
                      {quizSubmitted && (
                        <div className={`p-4 rounded-xl text-xs space-y-1.5 ${isCorrect ? 'bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200' : 'bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200'}`}>
                          <div className="font-bold flex items-center gap-1.5 text-slate-800 dark:text-slate-200">
                            <Lightbulb className="w-4 h-4 text-amber-500" />
                            <span>{lang === 'fa' ? 'ØªØ­Ù„ÛŒÙ„ Ù…ÙÙ‡ÙˆÙ…ÛŒ ÙØ§ÛŒÙ†Ù…Ù†:' : 'Feynman Conceptual Breakdown:'}</span>
                          </div>
                          <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                            {q.feynmanExplanation}
                          </p>
                          {!isCorrect && (
                            <div className="text-amber-800 dark:text-amber-300 font-semibold pt-1">
                              âš ï¸ {lang === 'fa' ? `Ø§ÛŒÙ† Ù…Ø¨Ø­Ø« (${q.weaknessTopic}) Ø¨Ù‡ Ø¹Ù†ÙˆØ§Ù† Ù†Ù‚Ø·Ù‡ Ø¶Ø¹Ù Ø¯Ø± Ø¨Ø±Ú¯Ù‡ Ø´Ù…Ø§ Ø¹Ù„Ø§Ù…Øªâ€ŒÚ¯Ø°Ø§Ø±ÛŒ Ø´Ø¯ Ùˆ Ø¯Ø± Ø±ÙˆØ²Ù‡Ø§ÛŒ Û² Ùˆ Û³ ØªÙ…Ø±ÛŒÙ† ØªÙ‚ÙˆÛŒØªÛŒ Ø¯Ø§Ø±Ø¯.` : `Flagged as weak spot for Day 2-3 focused drills.`}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {quizSubmitted && (
                <div className="p-4 rounded-2xl bg-gradient-to-r from-sky-500/10 via-indigo-500/10 to-emerald-500/10 border border-sky-300 dark:border-sky-800 flex items-center justify-between">
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    {lang === 'fa' ? 'Ù†ØªØ§ÛŒØ¬ Ø³Ù†Ø¬Ø´ Ø§ÙˆÙ„ÛŒÙ‡ ØªØ­Ù„ÛŒÙ„ Ø´Ø¯! Ø§Ú©Ù†ÙˆÙ† Ù…ÛŒâ€ŒØªÙˆØ§Ù†ÛŒØ¯ Ø¨Ø±Ù†Ø§Ù…Ù‡ Ø±ÙˆØ²Ø§Ù†Ù‡ ÛŒØ§ ØªÙ…Ø±ÛŒÙ†â€ŒÙ‡Ø§ÛŒ Ù†Ù‚Ø§Ø· Ø¶Ø¹Ù Ø±Ø§ Ø¨Ø¨ÛŒÙ†ÛŒØ¯.' : 'Assessment complete! Proceed to your daily roadmap or weak-spot drills.'}
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveSprintTab('schedule')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    <span>{lang === 'fa' ? 'Ù…Ø´Ø§Ù‡Ø¯Ù‡ Ø¨Ø±Ù†Ø§Ù…Ù‡ Ø±ÙˆØ²Ø§Ù†Ù‡' : 'View Daily Plan'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: Adaptive Daily Schedule */}
          {activeSprintTab === 'schedule' && (
            <div className="glass-surface rounded-2xl p-6 border border-slate-200 dark:border-slate-800 space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-sky-600" />
                    <span>{lang === 'fa' ? `Ø¨Ø±Ù†Ø§Ù…Ù‡ Ø²Ù…Ø§Ù†â€ŒØ¨Ù†Ø¯ÛŒ Ù‡ÙˆØ´Ù…Ù†Ø¯ Ø±ÙˆØ²Ø§Ù†Ù‡ ØªØ§ Ø±ÙˆØ² Ø§Ù…ØªØ­Ø§Ù† (${sprintData.daysRemaining} Ø±ÙˆØ²)` : `Smart Daily Study Roadmap (${sprintData.daysRemaining} Days)`}</span>
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {lang === 'fa'
                      ? 'ÙˆØ¸Ø§ÛŒÙ Ù‡Ø± Ø±ÙˆØ² Ø±Ø§ ØªÛŒÚ© Ø¨Ø²Ù†ÛŒØ¯ ØªØ§ Ø¯Ø±ØµØ¯ Ø¢Ù…Ø§Ø¯Ú¯ÛŒ Ø¢Ø²Ù…ÙˆÙ† Ø´Ù…Ø§ Ø¨Ù‡ Û±Û°Û°Ùª Ù†Ø²Ø¯ÛŒÚ© Ø´ÙˆØ¯.'
                      : 'Check off daily milestones to push your exam readiness gauge to 100%.'}
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {sprintData.dailySchedule.map((day) => (
                  <div
                    key={day.dayNumber}
                    className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="w-7 h-7 rounded-xl bg-sky-600 text-white text-xs font-black flex items-center justify-center">
                          {day.dayNumber}
                        </span>
                        <div>
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                            {day.dayLabel}: {day.focusTopic}
                          </h4>
                          <span className="text-[11px] text-slate-500 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {lang === 'fa' ? `Ù…Ø¯Øª Ù¾ÛŒØ´Ù†Ù‡Ø§Ø¯ÛŒ: ${day.estimatedMinutes} Ø¯Ù‚ÛŒÙ‚Ù‡` : `${day.estimatedMinutes} mins target`}
                          </span>
                        </div>
                      </div>

                      <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-[11px] text-amber-800 dark:text-amber-300 font-medium">
                        ðŸ’¡ {day.highYieldTip}
                      </div>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                      {day.tasks.map((task) => {
                        const isDone = Boolean(checkedTasks[task.id]);
                        return (
                          <div
                            key={task.id}
                            onClick={() => handleToggleTask(task.id)}
                            className={`p-3 rounded-xl border flex items-center justify-between gap-3 text-xs transition-colors cursor-pointer ${
                              isDone
                                ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-slate-500 line-through'
                                : 'bg-slate-50/80 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200'
                            }`}
                          >
                            <div className="flex items-center gap-2.5">
                              <div
                                className={`w-4 h-4 rounded-md border flex items-center justify-center ${
                                  isDone
                                    ? 'bg-emerald-600 border-emerald-600 text-white'
                                    : 'border-slate-400 bg-white dark:bg-slate-900'
                                }`}
                              >
                                {isDone && <CheckCircle2 className="w-3.5 h-3.5 text-white" />}
                              </div>
                              <span className="font-medium">{task.text}</span>
                            </div>

                            {task.sourceRef && (
                              <span className="text-[10px] text-sky-700 dark:text-sky-400 font-semibold bg-sky-100/60 dark:bg-sky-950/60 px-2 py-0.5 rounded-md">
                                {task.sourceRef}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: High-Yield Flashcards with Exact Citations */}
          {activeSprintTab === 'flashcards' && (
            <div className="glass-surface rounded-2xl p-6 border border-slate-200 dark:border-slate-800 space-y-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Layers className="w-5 h-5 text-sky-600" />
                    <span>{lang === 'fa' ? 'ÙÙ„Ø´â€ŒÚ©Ø§Ø±Øªâ€ŒÙ‡Ø§ÛŒ Ø§Ø³ØªØ®Ø±Ø§Ø¬â€ŒØ´Ø¯Ù‡ Ø§Ø² Ø¬Ø²ÙˆÙ‡ Ø¨Ø§ Ø§Ø±Ø¬Ø§Ø¹ Ø¯Ù‚ÛŒÙ‚ Ø¨Ù‡ ØµÙØ­Ù‡' : 'High-Yield Flashcards with Precise Citations'}</span>
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {lang === 'fa'
                      ? 'ØªÙ…Ø§Ù… Ú©Ø§Ø±Øªâ€ŒÙ‡Ø§ Ø¨Ù‡ Ø´Ù…Ø§Ø±Ù‡ ØµÙØ­Ù‡ Ùˆ Ø³Ø±ÙØµÙ„ Ø¬Ø²ÙˆÙ‡ Ù…Ø³ØªÙ†Ø¯ Ø´Ø¯Ù‡â€ŒØ§Ù†Ø¯ ØªØ§ Ø¯Ø§Ù†Ø´Ø¬Ùˆ Ø¨ØªÙˆØ§Ù†Ø¯ Ù…Ø±Ø¬Ø¹ Ø±Ø§ Ú†Ú© Ú©Ù†Ø¯.'
                      : 'Every card quotes the exact lecture note slide/page number for trusted review.'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onImportFlashcards(
                      sprintData.flashcards.map((c) => ({
                        front: c.front,
                        back: `${c.back}\n\n[Ù…Ù†Ø¨Ø¹: ${c.sourceCitation}]`,
                        formulaLatex: c.formulaLatex,
                        hint: c.hint,
                        deck: sprintData.courseTitle,
                      }))
                    );
                    setImportedFlashcardsBanner(true);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold shadow-sm transition-all cursor-pointer"
                >
                  <Layers className="w-4 h-4" />
                  <span>{lang === 'fa' ? 'Ø§Ù†ØªÙ‚Ø§Ù„ Ù‡Ù…Ù‡ Ø¨Ù‡ Ø¬Ø¹Ø¨Ù‡ Ù„Ø§ÛŒØªÙ†Ø± Ø¯Ø§Ù†Ø´ÛŒØ§Ø±' : 'Import to Leitner Study Box'}</span>
                </button>
              </div>

              {importedFlashcardsBanner && (
                <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-bold flex items-center justify-between">
                  <span>âœ“ {lang === 'fa' ? 'ÙÙ„Ø´â€ŒÚ©Ø§Ø±Øªâ€ŒÙ‡Ø§ Ø¨Ø§ Ù…ÙˆÙÙ‚ÛŒØª Ø¨Ù‡ Ø¬Ø¹Ø¨Ù‡ ÛŒØ§Ø¯Ú¯ÛŒØ±ÛŒ Ù„Ø§ÛŒØªÙ†Ø± Ø§Ø¶Ø§ÙÙ‡ Ø´Ø¯Ù†Ø¯!' : 'Flashcards imported into Leitner box!'}</span>
                  <button
                    type="button"
                    onClick={() => onNavigate('study-deck')}
                    className="underline text-sky-600 cursor-pointer"
                  >
                    {lang === 'fa' ? 'Ù…Ø´Ø§Ù‡Ø¯Ù‡ Ø¯Ø± Ø¬Ø¹Ø¨Ù‡ Ù„Ø§ÛŒØªÙ†Ø±' : 'Go to Study Box'}
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {sprintData.flashcards.map((card) => (
                  <div
                    key={card.id}
                    className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 flex flex-col justify-between space-y-3"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-sky-700 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/60 px-2.5 py-1 rounded-lg border border-sky-200 dark:border-sky-800">
                          ðŸ“Œ {card.sourceCitation}
                        </span>

                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-md ${
                            card.confidenceLevel === 'high_certainty'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}
                        >
                          {card.confidenceNote}
                        </span>
                      </div>

                      <h4 className="text-sm font-bold text-slate-900 dark:text-white pt-1">
                        {card.front}
                      </h4>

                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-800 pt-2">
                        {card.back}
                      </p>

                      {card.formulaLatex && (
                        <div className="p-2 rounded-xl bg-slate-900 text-white text-xs max-w-sm mt-1">
                          <LatexBlock latex={card.formulaLatex} />
                        </div>
                      )}
                    </div>

                    <div className="text-[11px] text-slate-500 font-medium italic pt-2 border-t border-slate-100 dark:border-slate-800">
                      ðŸ’¡ {lang === 'fa' ? 'Ø³Ø±Ù†Ø® Ù…Ø±ÙˆØ±:' : 'Hint:'} {card.hint}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: Guided Step-by-Step Problem Solving */}
          {activeSprintTab === 'problems' && (
            <div className="glass-surface rounded-2xl p-6 border border-slate-200 dark:border-slate-800 space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Brain className="w-5 h-5 text-sky-600" />
                    <span>{lang === 'fa' ? 'Ù…Ø³Ø§Ø¦Ù„ Ù…Ù‡Ù… Ø§Ù…ØªØ­Ø§Ù†ÛŒ: Ø­Ù„ Ù…Ø±Ø­Ù„Ù‡â€ŒØ¨Ù‡â€ŒÙ…Ø±Ø­Ù„Ù‡ Ø§ÙˆÙ„ Ø¨Ø§ Ø±Ø§Ù‡Ù†Ù…Ø§ÛŒÛŒ Ùˆ Ø³Ù¾Ø³ Ù¾Ø§Ø³Ø®' : 'Exam Problems: Socratic Hint First, Step-by-Step Derivation'}</span>
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {lang === 'fa'
                      ? 'Ø§Ø¨ØªØ¯Ø§ Ø³Ø±Ù†Ø® ØªÙÚ©Ø± Ø±Ø§ Ø¨Ø®ÙˆØ§Ù†ÛŒØ¯ Ùˆ Ø®ÙˆØ¯ØªØ§Ù† Ø±ÙˆÛŒ Ú©Ø§ØºØ° Ø¨Ù†ÙˆÛŒØ³ÛŒØ¯Ø› Ø³Ù¾Ø³ Ú¯Ø§Ù…â€ŒÙ‡Ø§ÛŒ Ø­Ù„ Ø±Ø§ ÛŒÚ©ÛŒâ€ŒÛŒÚ©ÛŒ Ø¨Ø§Ø² Ú©Ù†ÛŒØ¯.'
                      : 'Ponder with the socratic hint first; reveal analytical steps one-by-one.'}
                  </p>
                </div>
              </div>

              <div className="space-y-6">
                {sprintData.guidedProblems.map((prob) => {
                  const showHint = Boolean(revealedHints[prob.id]);
                  const revealedStepCount = revealedProblemSteps[prob.id] || 0;

                  return (
                    <div
                      key={prob.id}
                      className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-1 rounded-lg bg-sky-600 text-white text-xs font-bold">
                            {lang === 'fa' ? 'Ù…Ø³Ø¦Ù„Ù‡ Ø§Ù…ØªØ­Ø§Ù†ÛŒ' : 'Exam Problem'}
                          </span>
                          <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                            {prob.problemTitle}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-sky-700 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/60 px-2.5 py-1 rounded-lg border border-sky-200 dark:border-sky-800">
                            ðŸ“Œ {prob.sourceCitation}
                          </span>
                        </div>
                      </div>

                      <p className="text-sm font-medium text-slate-800 dark:text-slate-100 leading-relaxed">
                        {prob.problemStatement}
                      </p>

                      {prob.problemLatex && (
                        <div className="p-3 rounded-xl bg-slate-900 text-white text-xs">
                          <LatexBlock latex={prob.problemLatex} />
                        </div>
                      )}

                      {/* Pedagogical Step: Socratic Hint Toggle */}
                      <div className="space-y-2">
                        <button
                          type="button"
                          onClick={() => setRevealedHints((prev) => ({ ...prev, [prob.id]: !prev[prob.id] }))}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/50 hover:bg-amber-100/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 text-xs font-bold cursor-pointer transition-colors"
                        >
                          <Lightbulb className="w-4 h-4 text-amber-500" />
                          <span>{showHint ? (lang === 'fa' ? 'Ø¨Ø³ØªÙ† Ø³Ø±Ù†Ø® Ø±Ø§Ù‡Ù†Ù…Ø§ÛŒÛŒ' : 'Hide Hint') : (lang === 'fa' ? 'ðŸ’¡ Ù…Ø´Ø§Ù‡Ø¯Ù‡ Ø³Ø±Ù†Ø® ØªÙÚ©Ø± (Ù‚Ø¨Ù„ Ø§Ø² Ø¯ÛŒØ¯Ù† Ø­Ù„)' : 'ðŸ’¡ View Socratic Hint')}</span>
                        </button>

                        <AnimatePresence>
                          {showHint && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              className="p-4 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 leading-relaxed space-y-1"
                            >
                              <div className="font-bold flex items-center gap-1.5">
                                <span>Ø±Ø§Ù‡Ù†Ù…Ø§ÛŒ Ø±ÙˆØ´ Ø­Ù„:</span>
                              </div>
                              <p>{prob.socraticHint}</p>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>

                      {/* Step-by-Step Reveal Controls */}
                      <div className="space-y-3 pt-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                            {lang === 'fa'
                              ? `Ù…Ø±Ø§Ø­Ù„ Ø­Ù„ ØªØ´Ø±ÛŒØ­ÛŒ (${revealedStepCount} Ø§Ø² ${prob.steps.length} Ú¯Ø§Ù… Ø¨Ø§Ø² Ø´Ø¯Ù‡):`
                              : `Step-by-step Solution (${revealedStepCount}/${prob.steps.length} revealed):`}
                          </span>

                          <div className="flex items-center gap-2">
                            {revealedStepCount < prob.steps.length && (
                              <button
                                type="button"
                                onClick={() =>
                                  setRevealedProblemSteps((prev) => ({
                                    ...prev,
                                    [prob.id]: (prev[prob.id] || 0) + 1,
                                  }))
                                }
                                className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold cursor-pointer transition-colors"
                              >
                                {lang === 'fa' ? '+ Ø¨Ø§Ø² Ú©Ø±Ø¯Ù† Ú¯Ø§Ù… Ø¨Ø¹Ø¯ÛŒ' : '+ Reveal Next Step'}
                              </button>
                            )}

                            {revealedStepCount > 0 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setRevealedProblemSteps((prev) => ({
                                    ...prev,
                                    [prob.id]: 0,
                                  }))
                                }
                                className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-500 hover:text-slate-800 text-xs font-medium cursor-pointer"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        {prob.steps.slice(0, revealedStepCount).map((step) => (
                          <div
                            key={step.stepNumber}
                            className="p-4 rounded-xl border border-sky-100 dark:border-sky-900/60 bg-sky-50/40 dark:bg-sky-950/20 space-y-2 text-xs"
                          >
                            <div className="font-bold text-sky-800 dark:text-sky-300 flex items-center justify-between">
                              <span>Ú¯Ø§Ù… {step.stepNumber}: {step.title}</span>
                              <span className="text-[10px] text-slate-500 font-normal">{step.hint}</span>
                            </div>
                            <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                              {step.explanation}
                            </p>
                            <div className="p-2.5 rounded-xl bg-slate-900 text-white">
                              <LatexBlock latex={step.latex} />
                            </div>
                          </div>
                        ))}

                        {/* Final Boxed Answer when all steps are revealed */}
                        {revealedStepCount >= prob.steps.length && (
                          <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 space-y-2 text-xs">
                            <div className="font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                              <span>{lang === 'fa' ? 'Ù¾Ø§Ø³Ø® Ù†Ù‡Ø§ÛŒÛŒ Ø³Ø§Ø¯Ù‡â€ŒØ´Ø¯Ù‡:' : 'Final Boxed Answer:'}</span>
                            </div>
                            <div className="p-2.5 rounded-xl bg-slate-900 text-white">
                              <LatexBlock latex={prob.finalAnswerLatex} />
                            </div>
                            <div className="text-amber-800 dark:text-amber-300 font-medium pt-1">
                              âš ï¸ {lang === 'fa' ? 'ØªÙ„Ù‡ Ø·Ø±Ø§Ø­ Ø³ÙˆØ§Ù„ Ø¯Ø± Ø§Ù…ØªØ­Ø§Ù†:' : 'Common Exam Trap:'} {prob.commonExamTrap}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 5: Weakness Radar & Fresh Drills */}
          {activeSprintTab === 'weaknesses' && (
            <div className="glass-surface rounded-2xl p-6 border border-slate-200 dark:border-slate-800 space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-amber-500" />
                    <span>{lang === 'fa' ? 'Ù†Ù‚Ø§Ø· Ø¶Ø¹Ù ØªØ´Ø®ÛŒØµÛŒ Ùˆ ØªÙ…Ø±ÛŒÙ†â€ŒÙ‡Ø§ÛŒ ØªÙ‚ÙˆÛŒØªÛŒ Ù‡Ø¯ÙÙ…Ù†Ø¯' : 'Identified Weak Spots & Fresh Remedial Drills'}</span>
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {lang === 'fa'
                      ? 'Ù…Ø¨Ø§Ø­Ø«ÛŒ Ú©Ù‡ Ø¯Ø± Ù¾ÛŒØ´â€ŒØ¢Ø²Ù…ÙˆÙ† Ø§Ø´ØªØ¨Ø§Ù‡ Ù¾Ø§Ø³Ø® Ø¯Ø§Ø¯ÛŒØ¯ ÛŒØ§ Ø·Ø¨Ù‚ Ø¬Ø²ÙˆÙ‡ ØªÙ„Ù‡â€ŒØ®ÛŒØ² Ù‡Ø³ØªÙ†Ø¯ Ø¨Ø§ ØªÙ…Ø±ÛŒÙ†â€ŒÙ‡Ø§ÛŒ ØªØ§Ø²Ù‡ Ù¾ÙˆØ´Ø´ Ø¯Ø§Ø¯Ù‡ Ù…ÛŒâ€ŒØ´ÙˆÙ†Ø¯.'
                      : 'Pinpointed conceptual blindspots paired with tailored reinforcement drills.'}
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {sprintData.weakSpots.map((ws) => {
                  const isDrillOpen = activeDrillId === ws.id;

                  return (
                    <div
                      key={ws.id}
                      className="p-5 rounded-2xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/30 dark:bg-amber-950/15 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span className="p-1.5 rounded-lg bg-amber-500 text-white">
                            <AlertTriangle className="w-4 h-4" />
                          </span>
                          <div>
                            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                              {ws.topicName}
                            </h4>
                            <span className="text-[11px] text-amber-800 dark:text-amber-300 font-semibold">
                              {lang === 'fa' ? `Ø³Ø·Ø­ ØªØ³Ù„Ø· ØªØ®Ù…ÛŒÙ†ÛŒ ÙØ¹Ù„ÛŒ: ${ws.currentMasteryPercent}%` : `Current Mastery: ${ws.currentMasteryPercent}%`}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-[11px] text-slate-600 dark:text-slate-400 bg-white/70 dark:bg-slate-800/70 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700">
                            ðŸ“Œ {ws.sourceCitation}
                          </span>

                          <button
                            type="button"
                            onClick={() => setActiveDrillId(isDrillOpen ? null : ws.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-colors cursor-pointer"
                          >
                            <span>{isDrillOpen ? (lang === 'fa' ? 'Ø¨Ø³ØªÙ† ØªÙ…Ø±ÛŒÙ†' : 'Close Drill') : (lang === 'fa' ? 'Ø­Ù„ ØªÙ…Ø±ÛŒÙ† ØªÙ‚ÙˆÛŒØªÛŒ' : 'Practice Drill')}</span>
                            {isDrillOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>

                      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                        {ws.remedyRecommendation}
                      </p>

                      {/* Remedial Drill Card */}
                      <AnimatePresence>
                        {isDrillOpen && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="p-4 rounded-xl border border-sky-200 dark:border-sky-800 bg-white dark:bg-slate-900 space-y-3 text-xs"
                          >
                            <div className="font-bold text-sky-800 dark:text-sky-300 flex items-center gap-1.5">
                              <Sparkles className="w-4 h-4 text-sky-600" />
                              <span>{lang === 'fa' ? 'ØµÙˆØ±Øª ØªÙ…Ø±ÛŒÙ† ØªÙ‚ÙˆÛŒØªÛŒ ØªØ§Ø²Ù‡:' : 'Remedial Practice Drill:'}</span>
                            </div>

                            <p className="text-slate-800 dark:text-slate-100 font-medium leading-relaxed">
                              {ws.freshDrill.question}
                            </p>

                            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 space-y-1">
                              <span className="font-bold text-amber-700 dark:text-amber-400">ðŸ’¡ Ø³Ø±Ù†Ø®:</span>
                              <p>{ws.freshDrill.hint}</p>
                            </div>

                            <div className="p-3 rounded-xl bg-slate-900 text-white space-y-1">
                              <span className="text-[11px] text-slate-400">Ù¾Ø§Ø³Ø® ØªØ´Ø±ÛŒØ­ÛŒ Ùˆ ÙØ±Ù…ÙˆÙ„:</span>
                              <LatexBlock latex={ws.freshDrill.solutionLatex} />
                            </div>

                            <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-[11px]">
                              {ws.freshDrill.explanation}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
};

