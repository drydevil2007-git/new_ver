'use client';
import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Users,
  Sliders,
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
  Ban,
  Save,
  Search,
  Loader2,
  Activity,
  Eye,
  EyeOff,
  Server,
  FileText,
  Newspaper,
  X,
  KeyRound,
  Baby,
  Swords,
  Download,
  Menu,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  ShieldCheck,
  GraduationCap,
  Layers,
  Sparkles,
  Clapperboard,
  Database,
  Upload,
  RefreshCw,
  Megaphone,
} from 'lucide-react';
import { exportCourseDatabaseAsJson } from '../lib/courseDatabase';
import {
  ALL_DB_STORES,
  DbStoreName,
  StoreStat,
  dbClearStore,
  dbDelete,
  dbGetAll,
  exportFullDatabase,
  getDatabaseStats,
  importFullDatabase,
} from '../lib/database';
import { ENGINEERING_FIELDS } from '../data/coursesData';
import {
  CourseItem,
  DifficultyLevel,
  Lang,
  LectureNote,
  ReelLesson,
  ReelVisualType,
  ScientificArticle,
  UserSession,
} from '../types/app';
import { LatexBlock } from './MathRenderer';

interface SiteAnnouncement {
  active: boolean;
  textFa: string;
  textEn: string;
  type: 'info' | 'warning' | 'success';
}

interface AdminPanelProps {
  lang: Lang;
  courses: CourseItem[];
  reels?: ReelLesson[];
  currentUser?: UserSession | null;
  onAddCourse: (course: Omit<CourseItem, 'id'>) => void;
  onUpdateCourse: (course: CourseItem) => void;
  onDeleteCourse: (courseId: string) => void;
  onAddReel?: (reel: Omit<ReelLesson, 'id'>) => void;
  onUpdateReel?: (reel: ReelLesson) => void;
  onDeleteReel?: (reelId: string) => void;
  announcement?: SiteAnnouncement;
  onSaveAnnouncement?: (next: SiteAnnouncement) => void;
  onDatabaseRestored?: () => Promise<void> | void;
  onNotify?: (message: string) => void;
}

interface AdminUser {
  id: string;
  name: string;
  email: string;
  university: string;
  major: string;
  role: 'Student' | 'Professor' | 'Admin' | 'Moderator';
  status: 'active' | 'suspended';
  lastActive: string;
  queriesCount: number;
}

interface ActivityLog {
  id: string;
  actor: string;
  action: string;
  target: string;
  timestamp: string;
}

interface AiTuningConfig {
  systemPrompt: string;
  temperature: number;
  feynmanStyle: 'storytelling' | 'balanced' | 'rigorous';
  thinkingLevel: 'LOW' | 'MEDIUM' | 'HIGH';
}

interface AdminOverviewData {
  metrics: {
    activeUsers: number;
    totalRegisteredUsers: number;
    uploadedNotes: number;
    publishedArticles: number;
    forumThreads: number;
    totalAiQueries: number;
  };
  aiQueryBreakdown: {
    feynman: number;
    formulaSolver: number;
    quiz: number;
    chatBot: number;
    pdfExtract: number;
  };
  users: AdminUser[];
  logs: ActivityLog[];
  aiConfig: AiTuningConfig;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  lang,
  courses,
  reels = [],
  currentUser,
  onAddCourse,
  onUpdateCourse,
  onDeleteCourse,
  onAddReel,
  onUpdateReel,
  onDeleteReel,
  announcement,
  onSaveAnnouncement,
  onDatabaseRestored,
  onNotify,
}) => {
  const [tab, setTab] = useState<'analytics' | 'courses' | 'reels' | 'content' | 'users' | 'ai-tuning' | 'database'>('analytics');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [loadingOverview, setLoadingOverview] = useState(true);

  const notify = (fa: string, en: string) => {
    onNotify?.(lang === 'fa' ? fa : en);
  };

  // ============================================================================
  // Course Editor Modal State
  // ============================================================================
  const [courseSearch, setCourseSearch] = useState('');
  const [editingCourse, setEditingCourse] = useState<CourseItem | null>(null);
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [formCode, setFormCode] = useState('EE-499');
  const [formFieldId, setFormFieldId] = useState(ENGINEERING_FIELDS[2]?.id || ENGINEERING_FIELDS[0].id);
  const [formTitleFa, setFormTitleFa] = useState('');
  const [formTitleEn, setFormTitleEn] = useState('');
  const [formCredits, setFormCredits] = useState(3);
  const [formDifficulty, setFormDifficulty] = useState<DifficultyLevel>('intermediate');
  const [formTopicsFa, setFormTopicsFa] = useState('');
  const [formTopicsEn, setFormTopicsEn] = useState('');
  const [formFormula, setFormFormula] = useState('H(s) = \\frac{Y(s)}{X(s)}');
  const [formFeynmanFa, setFormFeynmanFa] = useState('');
  const [formExamQuestionFa, setFormExamQuestionFa] = useState('');
  const [formExamFormula, setFormExamFormula] = useState('');
  const [formExamSolutionFa, setFormExamSolutionFa] = useState('');

  // ============================================================================
  // Reels Studio State (Ø¯Ø§Ù†Ø´Ø±ÛŒÙ„Ø²)
  // ============================================================================
  const [reelSearch, setReelSearch] = useState('');
  const [showReelModal, setShowReelModal] = useState(false);
  const [editingReel, setEditingReel] = useState<ReelLesson | null>(null);
  const [reelCourseCode, setReelCourseCode] = useState('EE-201');
  const [reelStoryFa, setReelStoryFa] = useState('');
  const [reelStoryEn, setReelStoryEn] = useState('');
  const [reelTitleFa, setReelTitleFa] = useState('');
  const [reelTitleEn, setReelTitleEn] = useState('');
  const [reelCategoryFa, setReelCategoryFa] = useState('Ù…Ù‡Ù†Ø¯Ø³ÛŒ Ø¨Ø±Ù‚');
  const [reelCategoryEn, setReelCategoryEn] = useState('Electrical Eng.');
  const [reelFormula, setReelFormula] = useState('E = mc^2');
  const [reelVisualType, setReelVisualType] = useState<ReelVisualType>('oscilloscope');
  const [reelBulletsFa, setReelBulletsFa] = useState('');
  const [reelBulletsEn, setReelBulletsEn] = useState('');
  const [reelNarrationFa, setReelNarrationFa] = useState('');
  const [reelNarrationEn, setReelNarrationEn] = useState('');
  const [reelImage, setReelImage] = useState('/src/assets/images/reel_circuits_oscilloscope_1795019066028.jpg');

  // ============================================================================
  // Database Manager & Announcement State
  // ============================================================================
  const [dbStats, setDbStats] = useState<StoreStat[]>([]);
  const [selectedStore, setSelectedStore] = useState<DbStoreName>('reels');
  const [storeRows, setStoreRows] = useState<any[]>([]);
  const [dbSearch, setDbSearch] = useState('');
  const [loadingDb, setLoadingDb] = useState(false);
  const [annActive, setAnnActive] = useState(announcement?.active ?? false);
  const [annTextFa, setAnnTextFa] = useState(announcement?.textFa ?? '');
  const [annTextEn, setAnnTextEn] = useState(announcement?.textEn ?? '');
  const [annType, setAnnType] = useState<'info' | 'warning' | 'success'>(announcement?.type ?? 'info');

  const refreshDatabaseView = async (storeToLoad: DbStoreName = selectedStore) => {
    setLoadingDb(true);
    try {
      const [stats, rows] = await Promise.all([
        getDatabaseStats(),
        dbGetAll<any>(storeToLoad),
      ]);
      setDbStats(stats);
      setStoreRows(rows);
    } catch {
      // ignore
    } finally {
      setLoadingDb(false);
    }
  };

  useEffect(() => {
    if (tab === 'database') {
      refreshDatabaseView(selectedStore);
    }
  }, [tab, selectedStore]);

  const openCreateReel = () => {
    setEditingReel(null);
    setReelCourseCode('EE-201');
    setReelStoryFa('');
    setReelStoryEn('');
    setReelTitleFa('');
    setReelTitleEn('');
    setReelCategoryFa('Ù…Ù‡Ù†Ø¯Ø³ÛŒ');
    setReelCategoryEn('Engineering');
    setReelFormula('F = m \\cdot a');
    setReelVisualType('oscilloscope');
    setReelBulletsFa('');
    setReelBulletsEn('');
    setReelNarrationFa('');
    setReelNarrationEn('');
    setReelImage('/src/assets/images/reel_circuits_oscilloscope_1795019066028.jpg');
    setShowReelModal(true);
  };

  const openEditReel = (reel: ReelLesson) => {
    setEditingReel(reel);
    setReelCourseCode(reel.courseCode);
    setReelStoryFa(reel.storyTitleFa);
    setReelStoryEn(reel.storyTitleEn);
    setReelTitleFa(reel.titleFa);
    setReelTitleEn(reel.titleEn);
    setReelCategoryFa(reel.categoryFa);
    setReelCategoryEn(reel.categoryEn);
    setReelFormula(reel.formulaLatex);
    setReelVisualType(reel.visualType);
    setReelBulletsFa(reel.feynmanBulletsFa.join('\n'));
    setReelBulletsEn(reel.feynmanBulletsEn.join('\n'));
    setReelNarrationFa(reel.narrationFa);
    setReelNarrationEn(reel.narrationEn);
    setReelImage(reel.image);
    setShowReelModal(true);
  };

  const handleSaveReel = (e: React.FormEvent) => {
    e.preventDefault();
    const bulletsFa = reelBulletsFa.split('\n').map((s) => s.trim()).filter(Boolean);
    const bulletsEn = reelBulletsEn.split('\n').map((s) => s.trim()).filter(Boolean);
    const payload: Omit<ReelLesson, 'id'> = {
      courseCode: reelCourseCode.trim() || 'GEN-101',
      storyTitleFa: reelStoryFa.trim() || reelTitleFa.trim().slice(0, 18),
      storyTitleEn: reelStoryEn.trim() || reelTitleEn.trim().slice(0, 18),
      titleFa: reelTitleFa.trim(),
      titleEn: reelTitleEn.trim() || reelTitleFa.trim(),
      categoryFa: reelCategoryFa.trim() || 'Ù…Ù‡Ù†Ø¯Ø³ÛŒ',
      categoryEn: reelCategoryEn.trim() || 'Engineering',
      fieldId: 'ee-power',
      image: reelImage.trim() || '/src/assets/images/reel_circuits_oscilloscope_1795019066028.jpg',
      ringGradient: editingReel?.ringGradient || 'from-sky-500 via-indigo-500 to-emerald-400',
      visualType: reelVisualType,
      formulaLatex: reelFormula.trim() || 'E = mc^2',
      feynmanBulletsFa: bulletsFa.length > 0 ? bulletsFa : ['Ù…ÙÙ‡ÙˆÙ… Ú©Ù„ÛŒØ¯ÛŒ Ø¯Ø± Û³Û° Ø«Ø§Ù†ÛŒÙ‡ Ø¨Ø§ Ø´Ù‡ÙˆØ¯ Ù…Ù‡Ù†Ø¯Ø³ÛŒ.'],
      feynmanBulletsEn: bulletsEn.length > 0 ? bulletsEn : ['Core engineering intuition in 30 seconds.'],
      narrationFa: reelNarrationFa.trim() || reelTitleFa.trim(),
      narrationEn: reelNarrationEn.trim() || reelTitleEn.trim(),
      likes: editingReel?.likes ?? 100,
      saves: editingReel?.saves ?? 25,
      shares: editingReel?.shares ?? 10,
    };

    if (editingReel) {
      onUpdateReel?.({ ...payload, id: editingReel.id });
      notify(`Ø±ÛŒÙ„Ø² Â«${payload.storyTitleFa}Â» Ø¯Ø± Ø¨Ø§Ù†Ú© Ø¯Ø§Ø¯Ù‡ Ø¨Ù‡â€ŒØ±ÙˆØ²Ø±Ø³Ø§Ù†ÛŒ Ø´Ø¯.`, `Reel "${payload.storyTitleEn}" updated in database.`);
    } else {
      onAddReel?.(payload);
      notify(`Ø±ÛŒÙ„Ø² Ø¬Ø¯ÛŒØ¯ Â«${payload.storyTitleFa}Â» Ø¨Ù‡ Ø¨Ø§Ù†Ú© Ø¯Ø§Ø¯Ù‡ Ø§Ø¶Ø§ÙÙ‡ Ø´Ø¯.`, `New reel "${payload.storyTitleEn}" added to database.`);
    }
    setShowReelModal(false);
  };

  const handleExportFullBackup = async () => {
    try {
      const backup = await exportFullDatabase();
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `danshyar-database-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      notify('ÙØ§ÛŒÙ„ Ù¾Ø´ØªÛŒØ¨Ø§Ù† Ú©Ø§Ù…Ù„ Ø¨Ø§Ù†Ú© Ø¯Ø§Ø¯Ù‡ (JSON) Ø¯Ø§Ù†Ù„ÙˆØ¯ Ø´Ø¯.', 'Full JSON database backup downloaded.');
    } catch {
      notify('Ø®Ø·Ø§ Ø¯Ø± ØªÙ‡ÛŒÙ‡ Ø®Ø±ÙˆØ¬ÛŒ Ø¨Ø§Ù†Ú© Ø¯Ø§Ø¯Ù‡.', 'Failed to export full database.');
    }
  };

  const handleImportFullBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const res = await importFullDatabase(parsed, 'merge');
      await onDatabaseRestored?.();
      await refreshDatabaseView(selectedStore);
      const total = Object.values(res.importedCounts).reduce((a, b) => a + b, 0);
      notify(`${total} Ø±Ú©ÙˆØ±Ø¯ Ø¨Ø§ Ù…ÙˆÙÙ‚ÛŒØª Ø¨Ù‡ Ø¨Ø§Ù†Ú© Ø¯Ø§Ø¯Ù‡ ÙˆØ§Ø±Ø¯ Ùˆ Ø§Ø¯ØºØ§Ù… Ø´Ø¯.`, `${total} records imported into database.`);
    } catch (err: any) {
      notify(err?.message || 'ÙØ§ÛŒÙ„ JSON Ù†Ø§Ù…Ø¹ØªØ¨Ø± Ø§Ø³Øª.', 'Invalid database JSON file.');
    } finally {
      e.target.value = '';
    }
  };

  // ============================================================================
  // Content Moderation State (Articles + Notes)
  // ============================================================================
  const [articles, setArticles] = useState<ScientificArticle[]>([]);
  const [notes, setNotes] = useState<LectureNote[]>([]);
  const [contentLoading, setContentLoading] = useState(false);
  const [editingArticle, setEditingArticle] = useState<ScientificArticle | null>(null);
  const [editingNote, setEditingNote] = useState<LectureNote | null>(null);

  // ============================================================================
  // User Management & Modal State
  // ============================================================================
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserRole, setNewUserRole] = useState<AdminUser['role']>('Student');
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);

  // ============================================================================
  // AI Tuning & API Key Settings State
  // ============================================================================
  const [aiConfig, setAiConfig] = useState<AiTuningConfig>({
    systemPrompt:
      'ØªÙˆ Â«Ø¯Ø§Ù†Ø´ÛŒØ§Ø±Â» Ù‡Ø³ØªÛŒØŒ Ø§Ø³ØªØ§Ø¯ Ùˆ Ø¯Ø³ØªÛŒØ§Ø± Ù‡ÙˆØ´Ù…Ù†Ø¯ Ø¢Ù…ÙˆØ²Ø´ Ù…Ù‡Ù†Ø¯Ø³ÛŒ Ø¯Ø§Ù†Ø´Ú¯Ø§Ù‡ÛŒ. Ù…ÙØ§Ù‡ÛŒÙ… Ø±Ø§ Ø¨Ø§ Ø¯Ù‚Øª Ø¹Ù„Ù…ÛŒØŒ Ù…Ø«Ø§Ù„â€ŒÙ‡Ø§ÛŒ Ø´Ù‡ÙˆØ¯ÛŒ Ø±ÙˆØ²Ù…Ø±Ù‡ØŒ Ù¾Ø±Ù‡ÛŒØ² Ø§Ø² Ù¾ÛŒÚ†ÛŒØ¯Ú¯ÛŒ ØºÛŒØ±Ø¶Ø±ÙˆØ±ÛŒ Ùˆ ÙØ±Ù…ÙˆÙ„â€ŒÙ‡Ø§ÛŒ Ø§Ø³ØªØ§Ù†Ø¯Ø§Ø±Ø¯ LaTeX Ø¢Ù…ÙˆØ²Ø´ Ø¨Ø¯Ù‡.',
    temperature: 0.4,
    feynmanStyle: 'balanced',
    thinkingLevel: 'HIGH',
  });
  const [geminiClientKey, setGeminiClientKey] = useState<string>(() => {
    try {
      return localStorage.getItem('dy_gemini_key') || '';
    } catch {
      return '';
    }
  });
  const [showKeyText, setShowKeyText] = useState(false);
  const [savingAi, setSavingAi] = useState(false);

  const loadAdminOverview = async () => {
    setLoadingOverview(true);
    try {
      const resp = await fetch('/api/admin/overview');
      const data: AdminOverviewData = await resp.json();
      if (data && data.metrics) {
        setOverview(data);
        if (data.aiConfig) setAiConfig(data.aiConfig);
      }
    } catch {
      // ignore
    } finally {
      setLoadingOverview(false);
    }
  };

  const loadContentModeration = async () => {
    setContentLoading(true);
    try {
      const [artRes, noteRes] = await Promise.all([
        fetch('/api/articles?includeDrafts=true'),
        fetch('/api/notes?includeDrafts=true'),
      ]);
      const artJson = await artRes.json();
      const noteJson = await noteRes.json();
      if (Array.isArray(artJson.articles)) setArticles(artJson.articles);
      if (Array.isArray(noteJson.notes)) setNotes(noteJson.notes);
    } catch {
      // ignore
    } finally {
      setContentLoading(false);
    }
  };

  useEffect(() => {
    loadAdminOverview();
    loadContentModeration();
  }, []);

  const filteredCourses = useMemo(() => {
    const q = courseSearch.trim().toLowerCase();
    if (!q) return courses.slice(0, 30);
    return courses
      .filter(
        (c) =>
          c.code.toLowerCase().includes(q) ||
          c.titleFa.toLowerCase().includes(q) ||
          c.titleEn.toLowerCase().includes(q)
      )
      .slice(0, 36);
  }, [courses, courseSearch]);

  const openCreateCourse = () => {
    setEditingCourse(null);
    setFormCode('ENG-405');
    setFormFieldId(ENGINEERING_FIELDS[0].id);
    setFormTitleFa('');
    setFormTitleEn('');
    setFormCredits(3);
    setFormDifficulty('intermediate');
    setFormTopicsFa('');
    setFormTopicsEn('');
    setFormFormula('E = mc^2');
    setFormFeynmanFa('');
    setFormExamQuestionFa('');
    setFormExamFormula('');
    setFormExamSolutionFa('');
    setShowCourseModal(true);
  };

  const openEditCourse = (c: CourseItem) => {
    setEditingCourse(c);
    setFormCode(c.code);
    setFormFieldId(c.fieldId);
    setFormTitleFa(c.titleFa);
    setFormTitleEn(c.titleEn);
    setFormCredits(c.credits);
    setFormDifficulty(c.difficulty);
    setFormTopicsFa(c.topicsFa.join('ØŒ '));
    setFormTopicsEn(c.topicsEn.join(', '));
    setFormFormula(c.keyFormula);
    setFormFeynmanFa(c.feynmanAnalogyFa || '');
    setFormExamQuestionFa(c.hardestExamQuestionFa || '');
    setFormExamFormula(c.hardestExamFormulaLatex || c.keyFormula);
    setFormExamSolutionFa(c.hardestExamSolutionSummaryFa || '');
    setShowCourseModal(true);
  };

  const handleSaveCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitleFa.trim() && !formTitleEn.trim()) return;
    const topicsFaArr = formTopicsFa
      .split(/[,ØŒ]/)
      .map((t) => t.trim())
      .filter(Boolean);
    const topicsEnArr = formTopicsEn
      .split(/[,ØŒ]/)
      .map((t) => t.trim())
      .filter(Boolean);

    const payloadFields = {
      code: formCode.trim() || 'ENG-101',
      fieldId: formFieldId,
      titleFa: formTitleFa.trim() || formTitleEn.trim(),
      titleEn: formTitleEn.trim() || formTitleFa.trim(),
      credits: Number(formCredits) || 3,
      difficulty: formDifficulty,
      topicsFa: topicsFaArr.length > 0 ? topicsFaArr : editingCourse?.topicsFa || ['Ù…Ø¨Ø§Ù†ÛŒ Ù†Ø¸Ø±ÛŒ', 'Ù…Ø³Ø§Ø¦Ù„ Ú©Ø§Ø±Ø¨Ø±Ø¯ÛŒ'],
      topicsEn: topicsEnArr.length > 0 ? topicsEnArr : topicsFaArr.length > 0 ? topicsFaArr : editingCourse?.topicsEn || ['Core Theory', 'Applied Problems'],
      keyFormula: formFormula.trim() || editingCourse?.keyFormula || 'f(x) = 0',
      feynmanAnalogyFa: formFeynmanFa.trim() || undefined,
      hardestExamQuestionFa: formExamQuestionFa.trim() || undefined,
      hardestExamFormulaLatex: formExamFormula.trim() || undefined,
      hardestExamSolutionSummaryFa: formExamSolutionFa.trim() || undefined,
    };

    if (editingCourse) {
      onUpdateCourse({
        ...editingCourse,
        ...payloadFields,
      });
      notify(
        `Ø¯Ø±Ø³ ${payloadFields.code} Ø¨Ø§ Ù…ÙˆÙÙ‚ÛŒØª ÙˆÛŒØ±Ø§ÛŒØ´ Ùˆ Ø¯Ø± Ú©Ø§ØªØ§Ù„ÙˆÚ¯ Ø°Ø®ÛŒØ±Ù‡ Ø´Ø¯.`,
        `Course ${payloadFields.code} updated cleanly.`
      );
    } else {
      onAddCourse(payloadFields);
      notify(
        `Ø¯Ø±Ø³ Ø¬Ø¯ÛŒØ¯ ${payloadFields.code} Ø¨Ù‡ Ú©Ø§ØªØ§Ù„ÙˆÚ¯ Ø§Ø¶Ø§ÙÙ‡ Ø´Ø¯.`,
        `New course ${payloadFields.code} added to catalog.`
      );
    }
    setShowCourseModal(false);
  };

  // ============================================================================
  // User Management Handlers
  // ============================================================================
  const handleRoleChange = async (userId: string, role: AdminUser['role']) => {
    try {
      const resp = await fetch(`/api/admin/users/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role }),
      });
      const data = await resp.json();
      if (data.user && overview) {
        setOverview({
          ...overview,
          users: overview.users.map((u) => (u.id === userId ? data.user : u)),
          logs: data.logs || overview.logs,
        });
        notify(`Ù†Ù‚Ø´ ${data.user.name} Ø¨Ù‡ ${role} ØªØºÛŒÛŒØ± ÛŒØ§ÙØª.`, `Updated role for ${data.user.name} to ${role}.`);
      }
    } catch {
      // ignore
    }
  };

  const handleToggleUserStatus = async (user: AdminUser) => {
    const nextStatus = user.status === 'active' ? 'suspended' : 'active';
    try {
      const resp = await fetch(`/api/admin/users/${user.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await resp.json();
      if (data.user && overview) {
        setOverview({
          ...overview,
          users: overview.users.map((u) => (u.id === user.id ? data.user : u)),
          logs: data.logs || overview.logs,
        });
        notify(
          nextStatus === 'active' ? `Ø­Ø³Ø§Ø¨ ${user.name} ÙØ¹Ø§Ù„ Ø´Ø¯.` : `Ø­Ø³Ø§Ø¨ ${user.name} Ù…Ø³Ø¯ÙˆØ¯ Ø´Ø¯.`,
          `User ${user.name} is now ${nextStatus}.`
        );
      }
    } catch {
      // ignore
    }
  };

  const openCreateUser = () => {
    setEditingUser({
      id: `usr-${Date.now()}`,
      name: '',
      email: '',
      university: 'Ø¯Ø§Ù†Ø´Ú¯Ø§Ù‡ ØµÙ†Ø¹ØªÛŒ Ø´Ø±ÛŒÙ',
      major: 'Ù…Ù‡Ù†Ø¯Ø³ÛŒ Ú©Ø§Ù…Ù¾ÛŒÙˆØªØ±',
      role: 'Student',
      status: 'active',
      lastActive: new Date().toISOString(),
      queriesCount: 0,
    });
  };

  const handleSaveEditedUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    try {
      const resp = await fetch(`/api/admin/users/${editingUser.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: editingUser.name,
          email: editingUser.email,
          university: editingUser.university,
          major: editingUser.major,
          role: editingUser.role,
          status: editingUser.status,
        }),
      });
      const data = await resp.json();
      if (data.user && overview) {
        setOverview({
          ...overview,
          users: overview.users.map((u) => (u.id === editingUser.id ? data.user : u)),
          logs: data.logs || overview.logs,
        });
        notify(`Ø§Ø·Ù„Ø§Ø¹Ø§Øª Ú©Ø§Ø±Ø¨Ø± ${data.user.name} Ø¨Ù‡â€ŒØ±ÙˆØ²Ø±Ø³Ø§Ù†ÛŒ Ø´Ø¯.`, `Saved profile for ${data.user.name}.`);
        setEditingUser(null);
      }
    } catch {
      // ignore
    }
  };

  const handleDeleteUser = async (user: AdminUser) => {
    try {
      const resp = await fetch(`/api/admin/users/${user.id}`, { method: 'DELETE' });
      const data = await resp.json();
      if (data.ok && overview) {
        setOverview({
          ...overview,
          users: overview.users.filter((u) => u.id !== user.id),
          logs: data.logs || overview.logs,
        });
        notify(`Ú©Ø§Ø±Ø¨Ø± ${user.name} Ø­Ø°Ù Ø´Ø¯.`, `Removed user ${user.name}.`);
      }
    } catch {
      // ignore
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName.trim() || !newUserEmail.trim()) return;
    const studentId = `DY-${Math.floor(10000 + Math.random() * 90000)}`;
    const avatarUrl = `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(newUserEmail.trim())}&backgroundColor=b6e3f4,c0aede,ffd5dc,d1d4f9,ffdfbf`;

    // Persist new user in client storage so they have a complete profile and can sign in
    try {
      const raw = localStorage.getItem('daneshyar_registered_users_v1');
      const list = raw ? JSON.parse(raw) : [];
      const newRegUser = {
        id: `usr-${Date.now()}`,
        name: newUserName.trim(),
        email: newUserEmail.trim().toLowerCase(),
        password: '1234',
        university: 'Ø¯Ø§Ù†Ø´Ú¯Ø§Ù‡ ØµÙ†Ø¹ØªÛŒ Ø´Ø±ÛŒÙ',
        field: 'Ù…Ù‡Ù†Ø¯Ø³ÛŒ Ú©Ø§Ù…Ù¾ÛŒÙˆØªØ±',
        role: newUserRole === 'Professor' ? 'professor' : newUserRole === 'Admin' ? 'admin' : 'student',
        avatarInitials: newUserName.trim().slice(0, 2).toUpperCase(),
        joinedAt: new Date().toLocaleDateString('fa-IR'),
        photoURL: avatarUrl,
        studentId,
        bio: 'Ú©Ø§Ø±Ø¨Ø± Ø§ÛŒØ¬Ø§Ø¯ Ø´Ø¯Ù‡ ØªÙˆØ³Ø· Ù¾Ù†Ù„ Ù…Ø¯ÛŒØ±ÛŒØª Ø¯Ø§Ù†Ø´ÛŒØ§Ø±',
        academicLevel: 'Ú©Ø§Ø±Ø´Ù†Ø§Ø³ÛŒ',
        semester: 'ØªØ±Ù… Û³',
      };
      if (!list.some((u: any) => u.email.toLowerCase() === newRegUser.email)) {
        localStorage.setItem('daneshyar_registered_users_v1', JSON.stringify([newRegUser, ...list]));
      }
    } catch {
      // ignore
    }

    try {
      const resp = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newUserName.trim(),
          email: newUserEmail.trim(),
          role: newUserRole,
          photoURL: avatarUrl,
          studentId,
        }),
      });
      const data = await resp.json();
      if (data.user && overview) {
        setOverview({
          ...overview,
          users: [data.user, ...overview.users],
          logs: data.logs || overview.logs,
        });
        notify(`Ù¾Ø±ÙˆÙØ§ÛŒÙ„ Ùˆ Ø¯Ø³ØªØ±Ø³ÛŒ Ú©Ø§Ø±Ø¨Ø± ${data.user.name} Ø§ÛŒØ¬Ø§Ø¯ Ø´Ø¯.`, `Created profile for ${data.user.name}.`);
        setNewUserName('');
        setNewUserEmail('');
      }
    } catch {
      // ignore
    }
  };

  // ============================================================================
  // Articles & Notes Moderation Handlers
  // ============================================================================
  const handleToggleArticleStatus = async (art: ScientificArticle) => {
    const nextStatus = art.status === 'draft' ? 'published' : 'draft';
    try {
      const resp = await fetch(`/api/articles/${art.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await resp.json();
      if (data.article) {
        setArticles((prev) => prev.map((a) => (a.id === art.id ? data.article : a)));
        if (overview && data.logs) setOverview({ ...overview, logs: data.logs });
        notify(
          nextStatus === 'published' ? `Ù…Ù‚Ø§Ù„Ù‡ Â«${art.titleFa}Â» Ù…Ù†ØªØ´Ø± Ø´Ø¯.` : `Ù…Ù‚Ø§Ù„Ù‡ Â«${art.titleFa}Â» Ø¨Ù‡ Ù¾ÛŒØ´â€ŒÙ†ÙˆÛŒØ³ Ù…Ù†ØªÙ‚Ù„ Ø´Ø¯.`,
          `Article status set to ${nextStatus}.`
        );
      }
    } catch {
      // ignore
    }
  };

  const handleSaveEditedArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingArticle) return;
    try {
      const resp = await fetch(`/api/articles/${editingArticle.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          titleFa: editingArticle.titleFa,
          categoryFa: editingArticle.categoryFa,
          difficulty: editingArticle.difficulty,
          authorFa: editingArticle.authorFa,
          readMinutes: editingArticle.readMinutes,
          excerptFa: editingArticle.excerptFa,
          markdownFa: editingArticle.markdownFa,
          status: editingArticle.status || 'published',
        }),
      });
      const data = await resp.json();
      if (data.article) {
        setArticles((prev) => prev.map((a) => (a.id === editingArticle.id ? data.article : a)));
        if (overview && data.logs) setOverview({ ...overview, logs: data.logs });
        setEditingArticle(null);
        notify('Ù…Ù‚Ø§Ù„Ù‡ Ø¹Ù„Ù…ÛŒ Ø¨Ø§ Ù…ÙˆÙÙ‚ÛŒØª ÙˆÛŒØ±Ø§ÛŒØ´ Ø´Ø¯.', 'Article updated cleanly.');
      }
    } catch {
      // ignore
    }
  };

  const handleDeleteArticle = async (art: ScientificArticle) => {
    try {
      const resp = await fetch(`/api/articles/${art.id}`, { method: 'DELETE' });
      const data = await resp.json();
      if (data.ok) {
        setArticles((prev) => prev.filter((a) => a.id !== art.id));
        if (overview && data.logs) setOverview({ ...overview, logs: data.logs });
        notify(`Ù…Ù‚Ø§Ù„Ù‡ Â«${art.titleFa}Â» Ø­Ø°Ù Ø´Ø¯.`, 'Article deleted.');
      }
    } catch {
      // ignore
    }
  };

  const handleToggleNoteStatus = async (note: LectureNote) => {
    const nextStatus = note.status === 'draft' ? 'published' : 'draft';
    try {
      const resp = await fetch(`/api/notes/${note.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await resp.json();
      if (data.note) {
        setNotes((prev) => prev.map((n) => (n.id === note.id ? data.note : n)));
        if (overview && data.logs) setOverview({ ...overview, logs: data.logs });
        notify(
          nextStatus === 'published' ? `Ø¬Ø²ÙˆÙ‡ Â«${note.titleFa}Â» Ù…Ù†ØªØ´Ø± Ø´Ø¯.` : `Ø¬Ø²ÙˆÙ‡ Â«${note.titleFa}Â» Ø¨Ù‡ Ù¾ÛŒØ´â€ŒÙ†ÙˆÛŒØ³ Ø±ÙØª.`,
          `Note status set to ${nextStatus}.`
        );
      }
    } catch {
      // ignore
    }
  };

  const handleSaveEditedNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingNote) return;
    try {
      const resp = await fetch(`/api/notes/${editingNote.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          titleFa: editingNote.titleFa,
          courseCode: editingNote.courseCode,
          author: editingNote.author,
          university: editingNote.university,
          summaryFa: editingNote.summaryFa,
          previewFormula: editingNote.previewFormula,
          status: editingNote.status || 'published',
        }),
      });
      const data = await resp.json();
      if (data.note) {
        setNotes((prev) => prev.map((n) => (n.id === editingNote.id ? data.note : n)));
        if (overview && data.logs) setOverview({ ...overview, logs: data.logs });
        setEditingNote(null);
        notify('Ø¬Ø²ÙˆÙ‡ Ø¯Ø§Ù†Ø´Ø¬ÙˆÛŒÛŒ ÙˆÛŒØ±Ø§ÛŒØ´ Ø´Ø¯.', 'Lecture note updated.');
      }
    } catch {
      // ignore
    }
  };

  const handleDeleteNote = async (note: LectureNote) => {
    try {
      const resp = await fetch(`/api/notes/${note.id}`, { method: 'DELETE' });
      const data = await resp.json();
      if (data.ok) {
        setNotes((prev) => prev.filter((n) => n.id !== note.id));
        if (overview && data.logs) setOverview({ ...overview, logs: data.logs });
        notify(`Ø¬Ø²ÙˆÙ‡ Â«${note.titleFa}Â» Ø­Ø°Ù Ø´Ø¯.`, 'Lecture note deleted.');
      }
    } catch {
      // ignore
    }
  };

  // ============================================================================
  // AI Tuning & Key Save Handler
  // ============================================================================
  const handleSaveAiConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingAi(true);
    try {
      try {
        if (geminiClientKey.trim()) {
          localStorage.setItem('dy_gemini_key', geminiClientKey.trim());
        } else {
          localStorage.removeItem('dy_gemini_key');
        }
        localStorage.setItem('dy_admin_ai_config', JSON.stringify(aiConfig));
      } catch {
        // ignore storage errors
      }

      const resp = await fetch('/api/admin/ai-config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(aiConfig),
      });
      const data = await resp.json();
      if (data.aiConfig) {
        setAiConfig(data.aiConfig);
        if (overview && data.logs) {
          setOverview({ ...overview, logs: data.logs });
        }
      }
      notify('ØªÙ†Ø¸ÛŒÙ…Ø§Øª Ù‡Ø³ØªÙ‡ Ù‡ÙˆØ´ Ù…ØµÙ†ÙˆØ¹ÛŒ Ùˆ Ú©Ù„ÛŒØ¯ API Ø¨Ø§ Ù…ÙˆÙÙ‚ÛŒØª Ø°Ø®ÛŒØ±Ù‡ Ø´Ø¯.', 'AI Engine & API configuration saved.');
    } catch {
      // ignore
    } finally {
      setSavingAi(false);
    }
  };

  const popularCourses = [
    { name: lang === 'fa' ? 'EE-201 Â· Ù…Ø¯Ø§Ø±Ù‡Ø§ÛŒ Ø§Ù„Ú©ØªØ±ÛŒÚ©ÛŒ Û±' : 'EE-201 Â· Electric Circuits I', students: 482 },
    { name: lang === 'fa' ? 'MATH-201 Â· Ù…Ø¹Ø§Ø¯Ù„Ø§Øª Ø¯ÛŒÙØ±Ø§Ù†Ø³ÛŒÙ„' : 'MATH-201 Â· Differential Equations', students: 439 },
    { name: lang === 'fa' ? 'CS-301 Â· Ø·Ø±Ø§Ø­ÛŒ Ø§Ù„Ú¯ÙˆØ±ÛŒØªÙ…â€ŒÙ‡Ø§' : 'CS-301 Â· Algorithm Design', students: 391 },
    { name: lang === 'fa' ? 'ME-204 Â· ØªØ±Ù…ÙˆØ¯ÛŒÙ†Ø§Ù…ÛŒÚ© Û± Ùˆ Û²' : 'ME-204 Â· Thermodynamics', students: 318 },
  ];

  const visibleCourseCount = useMemo(
    () => courses.filter((c) => c.visible !== false).length,
    [courses]
  );

  const roleLabel = (r: AdminUser['role']) => {
    if (lang === 'en') return r;
    if (r === 'Admin') return 'Ù…Ø¯ÛŒØ± Ø³ÛŒØ³ØªÙ…';
    if (r === 'Professor') return 'Ø§Ø³ØªØ§Ø¯';
    if (r === 'Moderator') return 'Ù†Ø§Ø¸Ø± Ø¹Ù„Ù…ÛŒ';
    return 'Ø¯Ø§Ù†Ø´Ø¬Ùˆ';
  };

  return (
    <div className="adminator-layout w-full flex flex-col lg:flex-row gap-6 items-start">
      {/* ===================================================================== */}
      {/* ADMINATOR SIDEBAR (Collapsible, Hierarchical Categories & Badges)      */}
      {/* ===================================================================== */}
      <aside
        className={`shrink-0 transition-all duration-300 rounded-3xl glass-surface p-4 flex flex-col justify-between self-stretch lg:self-start lg:sticky lg:top-20 z-20 ${
          sidebarCollapsed ? 'lg:w-20' : 'w-full lg:w-72 xl:w-80'
        }`}
      >
        <div className="space-y-6">
          {/* Adminator Brand Header */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-200/80 dark:border-slate-800/80">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-sky-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-sky-500/25 shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              {!sidebarCollapsed && (
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-extrabold text-base tracking-tight text-slate-900 dark:text-white truncate">
                      {lang === 'fa' ? 'Ø§Ø¯Ù…ÛŒÙ†Ø§ØªÙˆØ± Ø¯Ø§Ù†Ø´ÛŒØ§Ø±' : 'DaneshYar Adminator'}
                    </span>
                    <span className="px-1.5 py-0.5 text-[9px] font-extrabold rounded bg-sky-500/10 text-sky-600 dark:text-sky-400">
                      PRO
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {lang === 'fa' ? 'Ø³Ø§Ù…Ø§Ù†Ù‡ Ø¬Ø§Ù…Ø¹ Ú©Ù†ØªØ±Ù„ Ùˆ Ù…Ø¯ÛŒØ±ÛŒØª' : 'Executive Admin Studio'}
                  </p>
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="p-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
              title={sidebarCollapsed ? 'Ú¯Ø³ØªØ±Ø´ Ù…Ù†Ùˆ' : 'Ø¬Ù…Ø¹ Ú©Ø±Ø¯Ù† Ù…Ù†Ùˆ'}
            >
              {sidebarCollapsed ? (
                lang === 'fa' ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />
              ) : (
                lang === 'fa' ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />
              )}
            </button>
          </div>

          {/* Adminator Navigation Groups */}
          <div className="space-y-4">
            {/* Group 1: Core / Ø¹Ù…ÙˆÙ…ÛŒ */}
            <div className="space-y-1">
              {!sidebarCollapsed && (
                <div className="px-2 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                  {lang === 'fa' ? 'Ù‡Ø³ØªÙ‡ Ùˆ Ø¢Ù…Ø§Ø±' : 'CORE ANALYTICS'}
                </div>
              )}
              <button
                type="button"
                onClick={() => setTab('analytics')}
                title={lang === 'fa' ? 'Ø¯Ø§Ø´Ø¨ÙˆØ±Ø¯ ØªØ­Ù„ÛŒÙ„ÛŒ' : 'Analytics Dashboard'}
                className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  tab === 'analytics'
                    ? 'bg-sky-50 dark:bg-sky-950/70 text-sky-600 dark:text-sky-400 shadow-xs font-bold border-s-4 border-sky-600'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center gap-2.5 truncate">
                  <BarChart3 className="w-4 h-4 shrink-0 text-sky-600 dark:text-sky-400" />
                  {!sidebarCollapsed && <span>{lang === 'fa' ? 'Ø¯Ø§Ø´Ø¨ÙˆØ±Ø¯ ØªØ­Ù„ÛŒÙ„ÛŒ' : 'Analytics'}</span>}
                </div>
                {!sidebarCollapsed && (
                  <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                    {lang === 'fa' ? 'Ø²Ù†Ø¯Ù‡' : 'Live'}
                  </span>
                )}
              </button>
            </div>

            {/* Group 2: Management / Ù…Ø¯ÛŒØ±ÛŒØª Ø¯Ø§Ù†Ø´Ú¯Ø§Ù‡ÛŒ */}
            <div className="space-y-1">
              {!sidebarCollapsed && (
                <div className="px-2 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                  {lang === 'fa' ? 'Ù…Ø¯ÛŒØ±ÛŒØª Ø¯Ø§Ù†Ø´Ú¯Ø§Ù‡ÛŒ' : 'ACADEMIC MANAGEMENT'}
                </div>
              )}
              <button
                type="button"
                onClick={() => setTab('courses')}
                title={lang === 'fa' ? 'Ø§Ø³ØªÙˆØ¯ÛŒÙˆ Ø¯Ø±ÙˆØ³' : 'Course Studio'}
                className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  tab === 'courses'
                    ? 'bg-sky-50 dark:bg-sky-950/70 text-sky-600 dark:text-sky-400 shadow-xs font-bold border-s-4 border-sky-600'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center gap-2.5 truncate">
                  <BookOpen className="w-4 h-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
                  {!sidebarCollapsed && <span>{lang === 'fa' ? 'Ø§Ø³ØªÙˆØ¯ÛŒÙˆ Ø¯Ø±ÙˆØ³' : 'Course Studio'}</span>}
                </div>
                {!sidebarCollapsed && (
                  <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-md bg-sky-500/10 text-sky-600 dark:text-sky-400 font-mono">
                    {courses.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setTab('reels')}
                title={lang === 'fa' ? 'Ø§Ø³ØªÙˆØ¯ÛŒÙˆ Ø¯Ø§Ù†Ø´Ø±ÛŒÙ„Ø²' : 'Reels Studio'}
                className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  tab === 'reels'
                    ? 'bg-sky-50 dark:bg-sky-950/70 text-sky-600 dark:text-sky-400 shadow-xs font-bold border-s-4 border-sky-600'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center gap-2.5 truncate">
                  <Clapperboard className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />
                  {!sidebarCollapsed && <span>{lang === 'fa' ? 'Ø§Ø³ØªÙˆØ¯ÛŒÙˆ Ø¯Ø§Ù†Ø´Ø±ÛŒÙ„Ø²' : 'Reels Studio'}</span>}
                </div>
                {!sidebarCollapsed && (
                  <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-md bg-rose-500/10 text-rose-600 dark:text-rose-400 font-mono">
                    {reels.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setTab('content')}
                title={lang === 'fa' ? 'Ù…Ø­ØªÙˆØ§ Ùˆ Ù…Ù‚Ø§Ù„Ø§Øª' : 'Articles & Notes'}
                className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  tab === 'content'
                    ? 'bg-sky-50 dark:bg-sky-950/70 text-sky-600 dark:text-sky-400 shadow-xs font-bold border-s-4 border-sky-600'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center gap-2.5 truncate">
                  <Newspaper className="w-4 h-4 shrink-0 text-purple-600 dark:text-purple-400" />
                  {!sidebarCollapsed && <span>{lang === 'fa' ? 'Ù…Ù‚Ø§Ù„Ø§Øª Ùˆ Ø¬Ø²ÙˆØ§Øª' : 'Articles & Notes'}</span>}
                </div>
                {!sidebarCollapsed && (
                  <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-md bg-purple-500/10 text-purple-600 dark:text-purple-400 font-mono">
                    {articles.length + notes.length}
                  </span>
                )}
              </button>
            </div>

            {/* Group 3: System & Administration / Ø³ÛŒØ³ØªÙ… Ùˆ Ø§Ù…Ù†ÛŒØª */}
            <div className="space-y-1">
              {!sidebarCollapsed && (
                <div className="px-2 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                  {lang === 'fa' ? 'Ø³ÛŒØ³ØªÙ… Ùˆ Ø§Ù…Ù†ÛŒØª' : 'SYSTEM & USERS'}
                </div>
              )}
              <button
                type="button"
                onClick={() => setTab('users')}
                title={lang === 'fa' ? 'Ù…Ø¯ÛŒØ±ÛŒØª Ú©Ø§Ø±Ø¨Ø±Ø§Ù†' : 'User Roles'}
                className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  tab === 'users'
                    ? 'bg-sky-50 dark:bg-sky-950/70 text-sky-600 dark:text-sky-400 shadow-xs font-bold border-s-4 border-sky-600'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center gap-2.5 truncate">
                  <Users className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
                  {!sidebarCollapsed && <span>{lang === 'fa' ? 'Ù…Ø¯ÛŒØ±ÛŒØª Ú©Ø§Ø±Ø¨Ø±Ø§Ù†' : 'Users & Roles'}</span>}
                </div>
                {!sidebarCollapsed && (
                  <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 font-mono">
                    {overview?.users?.length || 4}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setTab('ai-tuning')}
                title={lang === 'fa' ? 'ØªÙ†Ø¸ÛŒÙ…Ø§Øª Ù‡ÙˆØ´ Ù…ØµÙ†ÙˆØ¹ÛŒ' : 'AI Engine Tuning'}
                className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  tab === 'ai-tuning'
                    ? 'bg-sky-50 dark:bg-sky-950/70 text-sky-600 dark:text-sky-400 shadow-xs font-bold border-s-4 border-sky-600'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center gap-2.5 truncate">
                  <Sliders className="w-4 h-4 shrink-0 text-teal-600 dark:text-teal-400" />
                  {!sidebarCollapsed && <span>{lang === 'fa' ? 'ØªÙ†Ø¸ÛŒÙ…Ø§Øª AI' : 'AI Engine'}</span>}
                </div>
                {!sidebarCollapsed && (
                  <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-md bg-teal-500/10 text-teal-600 dark:text-teal-400">
                    v2.5
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setTab('database')}
                title={lang === 'fa' ? 'Ø¨Ø§Ù†Ú© Ø¯Ø§Ø¯Ù‡ Ùˆ Ù¾Ø´ØªÛŒØ¨Ø§Ù†' : 'Database & Backup'}
                className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  tab === 'database'
                    ? 'bg-sky-50 dark:bg-sky-950/70 text-sky-600 dark:text-sky-400 shadow-xs font-bold border-s-4 border-sky-600'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center gap-2.5 truncate">
                  <Database className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  {!sidebarCollapsed && <span>{lang === 'fa' ? 'Ø¨Ø§Ù†Ú© Ø¯Ø§Ø¯Ù‡ Ø¬Ø§Ù…Ø¹' : 'Database Studio'}</span>}
                </div>
                {!sidebarCollapsed && (
                  <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                    IDB
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Quick Export Shortcut */}
          {!sidebarCollapsed && (
            <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800/80 space-y-2">
              <button
                type="button"
                onClick={() => exportCourseDatabaseAsJson()}
                className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-xs font-bold transition-all cursor-pointer shadow-xs"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{lang === 'fa' ? 'Ø®Ø±ÙˆØ¬ÛŒ Ø¨Ø§Ù†Ú© Ø¯Ø§Ø¯Ù‡ (JSON)' : 'Export Database JSON'}</span>
              </button>
            </div>
          )}
        </div>

        {/* Adminator Current User Footer in Sidebar */}
        <div className="pt-4 mt-6 border-t border-slate-200/80 dark:border-slate-800/80">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-amber-500 to-rose-500 flex items-center justify-center text-white text-xs font-bold shadow-sm shrink-0 overflow-hidden">
                {currentUser?.photoURL ? (
                  <img src={currentUser.photoURL} alt={currentUser.name} className="w-full h-full object-cover" />
                ) : (
                  currentUser?.avatarInitials || 'AD'
                )}
              </div>
              <span className="absolute bottom-0 end-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900" />
            </div>
            {!sidebarCollapsed && (
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                  {currentUser?.name || 'Ù…Ø¯ÛŒØ± Ø³ÛŒØ³ØªÙ…'}
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                  {currentUser?.email || 'admin@danshyar.ir'}
                </div>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* ===================================================================== */}
      {/* ADMINATOR MAIN CONTENT CONTAINER                                      */}
      {/* ===================================================================== */}
      <main className="flex-1 min-w-0 w-full space-y-6">
        {/* Top Navbar */}
        <div className="glass-surface rounded-2xl p-3.5 sm:px-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
              title={sidebarCollapsed ? 'Ú¯Ø³ØªØ±Ø´ Ù…Ù†Ùˆ' : 'Ø¬Ù…Ø¹ Ú©Ø±Ø¯Ù† Ù…Ù†Ùˆ'}
            >
              <Menu className="w-4 h-4" />
            </button>
            <div>
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <span>Adminator</span>
                <span>/</span>
                <span className="font-semibold text-sky-600 dark:text-sky-400">
                  {tab === 'analytics'
                    ? lang === 'fa' ? 'Ø¯Ø§Ø´Ø¨ÙˆØ±Ø¯ ØªØ­Ù„ÛŒÙ„ÛŒ' : 'Analytics'
                    : tab === 'courses'
                    ? lang === 'fa' ? 'Ø§Ø³ØªÙˆØ¯ÛŒÙˆ Ø¯Ø±ÙˆØ³' : 'Course Studio'
                    : tab === 'content'
                    ? lang === 'fa' ? 'Ù…Ù‚Ø§Ù„Ø§Øª Ùˆ Ø¬Ø²ÙˆØ§Øª' : 'Content & Notes'
                    : tab === 'users'
                    ? lang === 'fa' ? 'Ù…Ø¯ÛŒØ±ÛŒØª Ú©Ø§Ø±Ø¨Ø±Ø§Ù†' : 'Users'
                    : lang === 'fa' ? 'Ù…ÙˆØªÙˆØ± Ù‡ÙˆØ´ Ù…ØµÙ†ÙˆØ¹ÛŒ' : 'AI Engine'}
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                {tab === 'analytics'
                  ? lang === 'fa' ? 'Ø¯Ø§Ø´Ø¨ÙˆØ±Ø¯ Ø¬Ø§Ù…Ø¹ Ù†Ø¸Ø§Ø±Øª Ùˆ ØªØ­Ù„ÛŒÙ„ Ø¯Ø§Ù†Ø´ÛŒØ§Ø±' : 'Analytics & Real-time Metrics'
                  : tab === 'courses'
                  ? lang === 'fa' ? 'Ø§Ø³ØªÙˆØ¯ÛŒÙˆÛŒ Ø¬Ø§Ù…Ø¹ Ø¯Ø±ÙˆØ³ Ùˆ Ø³Ø±ÙØµÙ„â€ŒÙ‡Ø§' : 'University Courses & Curriculum Studio'
                  : tab === 'content'
                  ? lang === 'fa' ? 'Ù…ÛŒØ² Ø¨Ø§Ø²Ø¨ÛŒÙ†ÛŒ Ù…Ù‚Ø§Ù„Ø§Øª Ùˆ Ø¬Ø²ÙˆØ§Øª Ø¯Ø§Ù†Ø´Ø¬ÙˆÛŒÛŒ' : 'Academic Content & Notes Moderation'
                  : tab === 'users'
                  ? lang === 'fa' ? 'Ú©Ù†ØªØ±Ù„ Ú©Ø§Ø±Ø¨Ø±Ø§Ù†ØŒ Ù†Ù‚Ø´â€ŒÙ‡Ø§ Ùˆ Ø¯Ø³ØªØ±Ø³ÛŒâ€ŒÙ‡Ø§' : 'User Management & Role Permissions'
                  : lang === 'fa' ? 'Ù¾ÛŒÚ©Ø±Ø¨Ù†Ø¯ÛŒ Ù‡Ø³ØªÙ‡ Ù‡ÙˆØ´ Ù…ØµÙ†ÙˆØ¹ÛŒ Ùˆ Ù¾Ø±Ø§Ù…Ù¾Øªâ€ŒÙ‡Ø§' : 'AI Core Engine & Prompt Engineering'}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>{lang === 'fa' ? 'Ø³Ø§Ù…Ø§Ù†Ù‡ Ø¢Ù†Ù„Ø§ÛŒÙ†' : 'System Live'}</span>
            </div>

            {tab === 'courses' && (
              <button
                type="button"
                onClick={openCreateCourse}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-bold cursor-pointer shadow-sm transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>{lang === 'fa' ? 'Ø¯Ø±Ø³ Ø¬Ø¯ÛŒØ¯' : 'New Course'}</span>
              </button>
            )}

            {tab === 'users' && (
              <button
                type="button"
                onClick={openCreateUser}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-bold cursor-pointer shadow-sm transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>{lang === 'fa' ? 'Ú©Ø§Ø±Ø¨Ø± Ø¬Ø¯ÛŒØ¯' : 'New User'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => exportCourseDatabaseAsJson()}
              title={lang === 'fa' ? 'Ø¯Ø±ÛŒØ§ÙØª Ø®Ø±ÙˆØ¬ÛŒ JSON Ø¯ÛŒØªØ§Ø¨ÛŒØ³ Ú©Ø§Ù…Ù„' : 'Export Full JSON DB'}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-xs font-bold cursor-pointer transition-colors shadow-xs"
            >
              <Download className="w-4 h-4" />
              <span className="hidden md:inline">{lang === 'fa' ? 'Ø®Ø±ÙˆØ¬ÛŒ JSON' : 'Export JSON'}</span>
            </button>
          </div>
        </div>

        {/* Persistent Adminator KPI Widget Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: lang === 'fa' ? 'Ú©Ø§Ø±Ø¨Ø±Ø§Ù† ÙØ¹Ø§Ù„ Ù…Ø§Ù‡Ø§Ù†Ù‡' : 'Monthly Active Users',
              value: (overview?.metrics?.activeUsers ?? 1108).toLocaleString(lang === 'fa' ? 'fa-IR' : 'en-US'),
              sub: lang === 'fa' ? '+Û±Û¸Ùª Ø±Ø´Ø¯' : '+18% growth',
              icon: Users,
              iconBg: 'bg-sky-500/10 text-sky-600 dark:text-sky-400',
            },
            {
              label: lang === 'fa' ? 'Ø¯Ø±ÙˆØ³ Ø±Ø³Ù…ÛŒ Ú©Ø§ØªØ§Ù„ÙˆÚ¯' : 'Catalog Courses',
              value: courses.length.toLocaleString(lang === 'fa' ? 'fa-IR' : 'en-US'),
              sub: lang === 'fa' ? `${visibleCourseCount} ÙØ¹Ø§Ù„ Ø¯Ø± Û±Û° Ø¯Ø§Ù†Ø´Ú©Ø¯Ù‡` : `${visibleCourseCount} active in 10 faculties`,
              icon: BookOpen,
              iconBg: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400',
            },
            {
              label: lang === 'fa' ? 'Ø¬Ø²ÙˆØ§Øª Ùˆ Ù…Ù‚Ø§Ù„Ø§Øª Ø¹Ù„Ù…ÛŒ' : 'Notes & Articles',
              value: (notes.length + articles.length).toLocaleString(lang === 'fa' ? 'fa-IR' : 'en-US'),
              sub: lang === 'fa' ? 'ØªØ£ÛŒÛŒØ¯Ø´Ø¯Ù‡ Ùˆ ÙØ¹Ø§Ù„' : 'Verified & live',
              icon: Newspaper,
              iconBg: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
            },
            {
              label: lang === 'fa' ? 'Ø¯Ø±Ø®ÙˆØ§Ø³Øªâ€ŒÙ‡Ø§ÛŒ Ù‡ÙˆØ´ Ù…ØµÙ†ÙˆØ¹ÛŒ' : 'AI Query Volume',
              value: (overview?.metrics?.totalAiQueries ?? 3493).toLocaleString(lang === 'fa' ? 'fa-IR' : 'en-US'),
              sub: lang === 'fa' ? 'Gemini Pro + ÙØ§ÛŒÙ†Ù…Ù†' : 'Gemini Pro + Feynman',
              icon: Sliders,
              iconBg: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
            },
          ].map((kpi, idx) => {
            const KIcon = kpi.icon;
            return (
              <div key={idx} className="glass-surface glass-interactive rounded-2xl p-4 sm:p-5 flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">{kpi.label}</div>
                  <div className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
                    {kpi.value}
                  </div>
                  <div className="text-xs text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" />
                    <span>{kpi.sub}</span>
                  </div>
                </div>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${kpi.iconBg}`}>
                  <KIcon className="w-5 h-5" />
                </div>
              </div>
            );
          })}
        </div>

        {/* ===================================================================== */}
        {/* TAB 1: Analytics Dashboard                                            */}
        {/* ===================================================================== */}
        {tab === 'analytics' && (
          <div className="space-y-6">
            {loadingOverview && !overview ? (
              <div className="glass-surface rounded-3xl p-12 flex items-center justify-center">
                <Loader2 className="w-7 h-7 animate-spin text-sky-600" />
              </div>
            ) : (
              <>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-6 glass-surface rounded-3xl p-6 space-y-4">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {lang === 'fa' ? 'Ù¾Ø±Ø¨Ø§Ø²Ø¯ÛŒØ¯ØªØ±ÛŒÙ† Ø¯Ø±ÙˆØ³ Ù…Ù‡Ù†Ø¯Ø³ÛŒ' : 'Most Popular Engineering Courses'}
                  </h3>
                  <div className="space-y-3.5">
                    {popularCourses.map((pc, i) => {
                      const pct = Math.round((pc.students / 500) * 100);
                      return (
                        <div key={i} className="space-y-1">
                          <div className="flex items-center justify-between text-xs sm:text-sm">
                            <span className="font-semibold text-slate-800 dark:text-slate-100">{pc.name}</span>
                            <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                              {pc.students} {lang === 'fa' ? 'Ø¯Ø§Ù†Ø´Ø¬Ùˆ' : 'students'}
                            </span>
                          </div>
                          <div className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                            <div className="h-full bg-sky-600 dark:bg-sky-500 rounded-full" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="lg:col-span-6 glass-surface rounded-3xl p-6 space-y-4">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {lang === 'fa' ? 'ØªÙˆØ²ÛŒØ¹ Ù…ØµØ±Ù Ù…ÙˆØªÙˆØ±Ù‡Ø§ÛŒ Ù‡ÙˆØ´ Ù…ØµÙ†ÙˆØ¹ÛŒ' : 'AI Engine Query Volume Breakdown'}
                  </h3>
                  <div className="space-y-3.5">
                    {[
                      { label: lang === 'fa' ? 'Ø¯Ø³ØªÛŒØ§Ø± ÙØ§ÛŒÙ†Ù…Ù†' : 'Feynman Explainer', val: overview?.aiQueryBreakdown?.feynman ?? 1240 },
                      { label: lang === 'fa' ? 'Ø­Ù„ ÙØ±Ù…ÙˆÙ„ LaTeX' : 'Formula Solver', val: overview?.aiQueryBreakdown?.formulaSolver ?? 890 },
                      { label: lang === 'fa' ? 'Ø¢Ø²Ù…ÙˆÙ†â€ŒØ³Ø§Ø² Ù‡ÙˆØ´Ù…Ù†Ø¯' : 'Smart Quiz Simulator', val: overview?.aiQueryBreakdown?.quiz ?? 615 },
                      { label: lang === 'fa' ? 'Ø±Ø¨Ø§Øª Ú†Øª @Ø¯Ø§Ù†Ø´ÛŒØ§Ø±' : '@DaneshYar Chat Bot', val: overview?.aiQueryBreakdown?.chatBot ?? 430 },
                      { label: lang === 'fa' ? 'Ø§Ø³ØªØ®Ø±Ø§Ø¬ Ø§Ø³Ù„Ø§ÛŒØ¯ PDF' : 'PDF Slide Extractor', val: overview?.aiQueryBreakdown?.pdfExtract ?? 318 },
                    ].map((row, idx) => {
                      const pct = Math.min(100, Math.round((row.val / 1300) * 100));
                      return (
                        <div key={idx} className="space-y-1">
                          <div className="flex items-center justify-between text-xs sm:text-sm">
                            <span className="text-slate-700 dark:text-slate-200">{row.label}</span>
                            <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">{row.val}</span>
                          </div>
                          <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                            <div className="h-full bg-emerald-600 dark:bg-emerald-500 rounded-full" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 2: Course Editing Studio (Full CRUD + Feynman & Exam Overrides)   */}
      {/* ===================================================================== */}
      {tab === 'courses' && (
        <div className="space-y-5">
          <div className="glass-surface rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5" />
              <input
                type="text"
                value={courseSearch}
                onChange={(e) => setCourseSearch(e.target.value)}
                placeholder={lang === 'fa' ? 'Ø¬Ø³ØªØ¬ÙˆÛŒ Ú©Ø¯ ÛŒØ§ Ø¹Ù†ÙˆØ§Ù† Ø¯Ø±Ø³ Ø¨Ø±Ø§ÛŒ ÙˆÛŒØ±Ø§ÛŒØ´ ÛŒØ§ Ø­Ø°Ù...' : 'Search course code or title to edit/delete...'}
                className="w-full ps-10 pe-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white/85 dark:bg-slate-900/85 text-slate-900 dark:text-white"
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => exportCourseDatabaseAsJson()}
                title={lang === 'fa' ? 'Ø¯Ø§Ù†Ù„ÙˆØ¯ Ø¯ÛŒØªØ§Ø¨ÛŒØ³ Ø¬Ø§Ù…Ø¹ ØªÙ…Ø§Ù… Ø¯Ø±ÙˆØ³ Ø¯Ø§Ù†Ø´Ú¯Ø§Ù‡ÛŒ Ø¯Ø± ÙØ±Ù…Øª JSON' : 'Download Complete Courses Database as JSON'}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-emerald-500/40 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-xs sm:text-sm font-bold cursor-pointer transition-colors shadow-sm"
              >
                <Download className="w-4 h-4" />
                <span>{lang === 'fa' ? 'Ø®Ø±ÙˆØ¬ÛŒ Ø¨Ø§Ù†Ú© Ø¯Ø±ÙˆØ³ (JSON)' : 'Export Database'}</span>
              </button>
              <button
                type="button"
                onClick={openCreateCourse}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-bold cursor-pointer shadow-sm"
              >
                <Plus className="w-4 h-4" />
                <span>{lang === 'fa' ? 'Ø§ÙØ²ÙˆØ¯Ù† Ø¯Ø±Ø³ Ø¬Ø¯ÛŒØ¯' : 'Add New Course'}</span>
              </button>
            </div>
          </div>

          {/* Course Table */}
          <div className="glass-surface rounded-3xl overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200/80 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
              <span>
                {lang === 'fa'
                  ? `Ú©Ù„ Ø¯Ø±ÙˆØ³: ${courses.length} Â· ÙØ¹Ø§Ù„ Ø¯Ø± Ú©Ø§ØªØ§Ù„ÙˆÚ¯: ${visibleCourseCount} Â· Ù…Ø®ÙÛŒ: ${courses.length - visibleCourseCount}`
                  : `Total: ${courses.length} Â· Visible: ${visibleCourseCount} Â· Hidden: ${courses.length - visibleCourseCount}`}
              </span>
              <span className="text-[11px] text-sky-600 dark:text-sky-400 font-medium">
                {lang === 'fa' ? 'ÙˆÛŒØ±Ø§ÛŒØ´â€ŒÙ‡Ø§ÛŒ ØªÙˆØ¶ÛŒØ­ Ûµ Ø³Ø§Ù„Ú¯ÛŒ Ùˆ Ø³ÙˆØ§Ù„ ØºÙˆÙ„ Ø§Ù…ØªØ­Ø§Ù† ÙÙˆØ±Ø§Ù‹ Ø¯Ø± ØµÙØ­Ù‡ Ø¬Ø²Ø¦ÛŒØ§Øª Ø¯Ø±Ø³ Ø§Ø¹Ù…Ø§Ù„ Ù…ÛŒâ€ŒØ´ÙˆÙ†Ø¯.' : '5yo analogy & exam edits reflect immediately in course detail view.'}
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-start text-xs sm:text-sm">
                <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/70 text-slate-600 dark:text-slate-300">
                  <tr>
                    <th className="p-3.5 text-start font-semibold">{lang === 'fa' ? 'Ú©Ø¯' : 'Code'}</th>
                    <th className="p-3.5 text-start font-semibold">{lang === 'fa' ? 'Ø¹Ù†ÙˆØ§Ù† Ø¯Ø±Ø³ Ùˆ Ø³Ø±ÙØµÙ„' : 'Course Title'}</th>
                    <th className="p-3.5 text-start font-semibold">{lang === 'fa' ? 'Ø³Ø·Ø­ Ùˆ ÙˆØ§Ø­Ø¯' : 'Difficulty'}</th>
                    <th className="p-3.5 text-start font-semibold">{lang === 'fa' ? 'Ù†Ù…Ø§ÛŒØ´' : 'Visibility'}</th>
                    <th className="p-3.5 text-end font-semibold">{lang === 'fa' ? 'Ø¹Ù…Ù„ÛŒØ§Øª' : 'Actions'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
                  {filteredCourses.map((c) => {
                    const isVisible = c.visible !== false;
                    return (
                      <tr key={c.id} className={`hover:bg-slate-50/70 dark:hover:bg-slate-900/40 ${!isVisible ? 'opacity-60' : ''}`}>
                        <td className="p-3.5 font-mono text-sky-700 dark:text-sky-400 font-semibold whitespace-nowrap">{c.code}</td>
                        <td className="p-3.5">
                          <div className="font-semibold text-slate-900 dark:text-white">
                            {lang === 'fa' ? c.titleFa : c.titleEn}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-md">
                            {(lang === 'fa' ? c.topicsFa : c.topicsEn).join(' Â· ')}
                          </div>
                        </td>
                        <td className="p-3.5 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                          {c.difficulty === 'introductory'
                            ? lang === 'fa' ? 'Ù¾Ø§ÛŒÙ‡' : 'Intro'
                            : c.difficulty === 'intermediate'
                            ? lang === 'fa' ? 'ØªØ®ØµØµÛŒ' : 'Interm.'
                            : lang === 'fa' ? 'Ù¾ÛŒØ´Ø±ÙØªÙ‡' : 'Adv.'} Â· {c.credits} {lang === 'fa' ? 'ÙˆØ§Ø­Ø¯' : 'Cr'}
                        </td>
                        <td className="p-3.5 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => {
                              onUpdateCourse({ ...c, visible: !isVisible });
                              notify(
                                !isVisible ? `Ø¯Ø±Ø³ ${c.code} Ø¯Ø± Ú©Ø§ØªØ§Ù„ÙˆÚ¯ ÙØ¹Ø§Ù„ Ø´Ø¯.` : `Ø¯Ø±Ø³ ${c.code} Ù…Ø®ÙÛŒ Ø´Ø¯.`,
                                `Course ${c.code} visibility updated.`
                              );
                            }}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                              isVisible
                                ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                                : 'border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {isVisible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                            <span>{isVisible ? (lang === 'fa' ? 'Ù†Ù…Ø§ÛŒØ´' : 'Visible') : (lang === 'fa' ? 'Ù…Ø®ÙÛŒ' : 'Hidden')}</span>
                          </button>
                        </td>
                        <td className="p-3.5 text-end whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEditCourse(c)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-sky-500 hover:text-sky-600 text-xs font-semibold cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              <span>{lang === 'fa' ? 'ÙˆÛŒØ±Ø§ÛŒØ´' : 'Edit'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteCourse(c.id);
                                notify(`Ø¯Ø±Ø³ ${c.code} Ø§Ø² Ú©Ø§ØªØ§Ù„ÙˆÚ¯ Ø­Ø°Ù Ø´Ø¯.`, `Deleted course ${c.code}.`);
                              }}
                              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-rose-600 cursor-pointer"
                              title={lang === 'fa' ? 'Ø­Ø°Ù' : 'Delete'}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 3: Article & Note Moderator                                       */}
      {/* ===================================================================== */}
      {tab === 'content' && (
        <div className="space-y-6">
          {contentLoading ? (
            <div className="glass-surface rounded-3xl p-12 flex items-center justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-sky-600" />
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
              {/* Scientific Articles Moderator */}
              <div className="glass-surface rounded-3xl p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Newspaper className="w-5 h-5 text-sky-600 dark:text-sky-400" />
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {lang === 'fa' ? 'Ù…Ø¯ÛŒØ±ÛŒØª Ùˆ Ø¨Ø§Ø²Ø¨ÛŒÙ†ÛŒ Ù…Ù‚Ø§Ù„Ø§Øª Ø¹Ù„Ù…ÛŒ' : 'Scientific Articles Moderator'}
                    </h3>
                  </div>
                  <span className="text-xs font-mono text-slate-500">{articles.length}</span>
                </div>

                <div className="space-y-3">
                  {articles.map((art) => {
                    const isPublished = art.status !== 'draft';
                    return (
                      <div
                        key={art.id}
                        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/75 dark:bg-slate-900/75 p-4 space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-1 min-w-0">
                            <div className="text-sm font-bold text-slate-900 dark:text-white">
                              {lang === 'fa' ? art.titleFa : art.titleEn}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400">
                              {art.authorFa} Â· {art.categoryFa} Â· {art.readMinutes} {lang === 'fa' ? 'Ø¯Ù‚ÛŒÙ‚Ù‡' : 'min'}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleToggleArticleStatus(art)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border whitespace-nowrap cursor-pointer ${
                              isPublished
                                ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                                : 'border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300'
                            }`}
                          >
                            {isPublished
                              ? lang === 'fa' ? 'Ù…Ù†ØªØ´Ø±Ø´Ø¯Ù‡' : 'Published'
                              : lang === 'fa' ? 'Ù¾ÛŒØ´â€ŒÙ†ÙˆÛŒØ³' : 'Draft'}
                          </button>
                        </div>

                        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-800/70">
                          <button
                            type="button"
                            onClick={() => setEditingArticle({ ...art })}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-sky-500 hover:text-sky-600 cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            <span>{lang === 'fa' ? 'ÙˆÛŒØ±Ø§ÛŒØ´' : 'Edit'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteArticle(art)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>{lang === 'fa' ? 'Ø­Ø°Ù' : 'Delete'}</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Lecture Notes Moderator */}
              <div className="glass-surface rounded-3xl p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {lang === 'fa' ? 'Ù…Ø¯ÛŒØ±ÛŒØª Ø¬Ø²ÙˆØ§Øª Ùˆ ÙØ±Ù…ÙˆÙ„â€ŒÙ†Ø§Ù…Ù‡â€ŒÙ‡Ø§' : 'Lecture Notes Moderator'}
                    </h3>
                  </div>
                  <span className="text-xs font-mono text-slate-500">{notes.length}</span>
                </div>

                <div className="space-y-3">
                  {notes.map((note) => {
                    const isPublished = note.status !== 'draft';
                    return (
                      <div
                        key={note.id}
                        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/75 dark:bg-slate-900/75 p-4 space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-1 min-w-0">
                            <div className="text-sm font-bold text-slate-900 dark:text-white">
                              {lang === 'fa' ? note.titleFa : note.titleEn}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400">
                              <span className="font-mono text-sky-600 dark:text-sky-400">{note.courseCode}</span> Â· {note.author} Â· {note.university}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleToggleNoteStatus(note)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border whitespace-nowrap cursor-pointer ${
                              isPublished
                                ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                                : 'border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300'
                            }`}
                          >
                            {isPublished
                              ? lang === 'fa' ? 'Ù…Ù†ØªØ´Ø±Ø´Ø¯Ù‡' : 'Published'
                              : lang === 'fa' ? 'Ù¾ÛŒØ´â€ŒÙ†ÙˆÛŒØ³' : 'Draft'}
                          </button>
                        </div>

                        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-800/70">
                          <button
                            type="button"
                            onClick={() => setEditingNote({ ...note })}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-sky-500 hover:text-sky-600 cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            <span>{lang === 'fa' ? 'ÙˆÛŒØ±Ø§ÛŒØ´' : 'Edit'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteNote(note)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>{lang === 'fa' ? 'Ø­Ø°Ù' : 'Delete'}</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 4: User Management & Editor Modal + Activity Logs                 */}
      {/* ===================================================================== */}
      {tab === 'users' && overview && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-5">
            <form onSubmit={handleCreateUser} className="glass-surface rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 items-center">
              <input
                type="text"
                value={newUserName}
                onChange={(e) => setNewUserName(e.target.value)}
                placeholder={lang === 'fa' ? 'Ù†Ø§Ù… Ú©Ø§Ø±Ø¨Ø±' : 'Full name'}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs sm:text-sm text-slate-900 dark:text-white"
              />
              <input
                type="email"
                dir="ltr"
                value={newUserEmail}
                onChange={(e) => setNewUserEmail(e.target.value)}
                placeholder="email@university.edu"
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs sm:text-sm text-slate-900 dark:text-white"
              />
              <select
                value={newUserRole}
                onChange={(e) => setNewUserRole(e.target.value as AdminUser['role'])}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs sm:text-sm text-slate-900 dark:text-white"
              >
                <option value="Student">{roleLabel('Student')}</option>
                <option value="Professor">{roleLabel('Professor')}</option>
                <option value="Moderator">{roleLabel('Moderator')}</option>
                <option value="Admin">{roleLabel('Admin')}</option>
              </select>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 text-white text-xs sm:text-sm font-semibold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{lang === 'fa' ? 'Ø§ÙØ²ÙˆØ¯Ù† Ú©Ø§Ø±Ø¨Ø±' : 'Add User'}</span>
              </button>
            </form>

            <div className="glass-surface rounded-3xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-start text-xs sm:text-sm">
                  <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/70 text-slate-600 dark:text-slate-300">
                    <tr>
                      <th className="p-3.5 text-start font-semibold">{lang === 'fa' ? 'Ú©Ø§Ø±Ø¨Ø±' : 'User'}</th>
                      <th className="p-3.5 text-start font-semibold">{lang === 'fa' ? 'Ù†Ù‚Ø´' : 'Role'}</th>
                      <th className="p-3.5 text-start font-semibold">{lang === 'fa' ? 'ÙˆØ¶Ø¹ÛŒØª' : 'Status'}</th>
                      <th className="p-3.5 text-end font-semibold">{lang === 'fa' ? 'Ø¹Ù…Ù„ÛŒØ§Øª' : 'Actions'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
                    {overview.users.map((u) => (
                      <tr key={u.id}>
                        <td className="p-3.5">
                          <div className="font-semibold text-slate-900 dark:text-white">{u.name}</div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            {u.email} Â· {u.university}
                          </div>
                        </td>
                        <td className="p-3.5">
                          <select
                            value={u.role}
                            onChange={(e) => handleRoleChange(u.id, e.target.value as AdminUser['role'])}
                            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs font-medium text-slate-800 dark:text-slate-100"
                          >
                            <option value="Student">{roleLabel('Student')}</option>
                            <option value="Professor">{roleLabel('Professor')}</option>
                            <option value="Moderator">{roleLabel('Moderator')}</option>
                            <option value="Admin">{roleLabel('Admin')}</option>
                          </select>
                        </td>
                        <td className="p-3.5">
                          <button
                            type="button"
                            onClick={() => handleToggleUserStatus(u)}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                              u.status === 'active'
                                ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                                : 'border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300'
                            }`}
                          >
                            {u.status === 'active' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Ban className="w-3.5 h-3.5" />}
                            <span>{u.status === 'active' ? (lang === 'fa' ? 'ÙØ¹Ø§Ù„' : 'Active') : (lang === 'fa' ? 'Ù…Ø³Ø¯ÙˆØ¯' : 'Suspended')}</span>
                          </button>
                        </td>
                        <td className="p-3.5 text-end whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setEditingUser({ ...u })}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-sky-500 hover:text-sky-600 cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              <span>{lang === 'fa' ? 'ÙˆÛŒØ±Ø§ÛŒØ´' : 'Edit'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteUser(u)}
                              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-rose-600 cursor-pointer"
                              title={lang === 'fa' ? 'Ø­Ø°Ù' : 'Delete'}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Activity Logs */}
          <div className="lg:col-span-4 glass-surface rounded-3xl p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {lang === 'fa' ? 'Ú¯Ø²Ø§Ø±Ø´ ÙØ¹Ø§Ù„ÛŒØªâ€ŒÙ‡Ø§ÛŒ Ø§Ø®ÛŒØ±' : 'Recent Activity Logs'}
              </h3>
            </div>
            <div className="space-y-3 max-h-[380px] overflow-y-auto">
              {(overview.logs || []).map((log) => (
                <div key={log.id} className="pb-3 border-b border-slate-200/70 dark:border-slate-800/70 last:border-0 text-xs space-y-1">
                  <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                    <span className="font-bold text-slate-800 dark:text-slate-200">{log.actor}</span>
                    <span className="font-mono">{log.timestamp}</span>
                  </div>
                  <div className="text-slate-700 dark:text-slate-300">
                    {log.action} Â· <span className="text-sky-600 dark:text-sky-400">{log.target}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 5: AI Engine Settings & Runtime Metrics                           */}
      {/* ===================================================================== */}
      {tab === 'ai-tuning' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form onSubmit={handleSaveAiConfig} className="lg:col-span-7 glass-surface rounded-3xl p-6 sm:p-8 space-y-5">
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {lang === 'fa' ? 'ØªÙ†Ø¸ÛŒÙ…Ø§Øª Ù‡Ø³ØªÙ‡ Ù‡ÙˆØ´ Ù…ØµÙ†ÙˆØ¹ÛŒ Ø¬Ù…ÛŒÙ†Ø§ÛŒ Ùˆ Ø³Ø¨Ú© ÙØ§ÛŒÙ†Ù…Ù†' : 'Gemini AI System Prompt & Pedagogical Tuning'}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                {lang === 'fa'
                  ? 'ØªØºÛŒÛŒØ±Ø§Øª Ù…Ø³ØªÙ‚ÛŒÙ…Ø§Ù‹ Ø±ÙˆÛŒ Ø¯Ø³ØªÛŒØ§Ø± ÙØ§ÛŒÙ†Ù…Ù†ØŒ Ø­Ù„ ÙØ±Ù…ÙˆÙ„ØŒ Ø±Ø¨Ø§Øª Ú†Øª @Ø¯Ø§Ù†Ø´ÛŒØ§Ø± Ùˆ Ø±Ø§Ø¨Ø· Ú©Ù„Ø§ÛŒÙ†Øª Ø§Ø¹Ù…Ø§Ù„ Ù…ÛŒâ€ŒØ´ÙˆÙ†Ø¯.'
                  : 'Changes apply immediately to Feynman AI, Formula Solver, @DaneshYar bot, and client bridge.'}
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {lang === 'fa' ? 'Ø¯Ø³ØªÙˆØ±Ø§Ù„Ø¹Ù…Ù„ Ø³ÛŒØ³ØªÙ…ÛŒ (System Prompt)' : 'Global System Prompt'}
              </label>
              <textarea
                rows={4}
                value={aiConfig.systemPrompt}
                onChange={(e) => setAiConfig((p) => ({ ...p, systemPrompt: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white/85 dark:bg-slate-900/85 p-3.5 text-sm text-slate-900 dark:text-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {lang === 'fa' ? `Ø¯Ù…Ø§ Ùˆ Ø®Ù„Ø§Ù‚ÛŒØª (${aiConfig.temperature})` : `Temperature (${aiConfig.temperature})`}
                </label>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.1}
                  value={aiConfig.temperature}
                  onChange={(e) => setAiConfig((p) => ({ ...p, temperature: Number(e.target.value) }))}
                  className="w-full accent-sky-600 cursor-pointer"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {lang === 'fa' ? 'Ø³Ø¨Ú© ØªÙˆØ¶ÛŒØ­ ÙØ§ÛŒÙ†Ù…Ù†' : 'Explanation Style'}
                </label>
                <select
                  value={aiConfig.feynmanStyle}
                  onChange={(e) =>
                    setAiConfig((p) => ({ ...p, feynmanStyle: e.target.value as AiTuningConfig['feynmanStyle'] }))
                  }
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs sm:text-sm text-slate-900 dark:text-white"
                >
                  <option value="storytelling">{lang === 'fa' ? 'Ø¯Ø§Ø³ØªØ§Ù†ÛŒ Ùˆ Ø´Ù‡ÙˆØ¯ÛŒ' : 'Storytelling & Intuitive'}</option>
                  <option value="balanced">{lang === 'fa' ? 'Ø¢Ú©Ø§Ø¯Ù…ÛŒÚ© Ù…ØªØ¹Ø§Ø¯Ù„' : 'Balanced Academic'}</option>
                  <option value="rigorous">{lang === 'fa' ? 'Ø§Ø«Ø¨Ø§Øª Ø±ÛŒØ§Ø¶ÛŒ Ø¯Ù‚ÛŒÙ‚' : 'Rigorous Mathematical'}</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {lang === 'fa' ? 'Ø¹Ù…Ù‚ Ø§Ø³ØªØ¯Ù„Ø§Ù„' : 'Reasoning Depth'}
                </label>
                <select
                  value={aiConfig.thinkingLevel}
                  onChange={(e) =>
                    setAiConfig((p) => ({ ...p, thinkingLevel: e.target.value as AiTuningConfig['thinkingLevel'] }))
                  }
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs sm:text-sm text-slate-900 dark:text-white"
                >
                  <option value="LOW">LOW (Ø³Ø±ÛŒØ¹)</option>
                  <option value="MEDIUM">MEDIUM (Ù…ØªØ¹Ø§Ø¯Ù„)</option>
                  <option value="HIGH">HIGH (Ø§Ø³ØªÙ†ØªØ§Ø¬ Ø¹Ù…ÛŒÙ‚)</option>
                </select>
              </div>
            </div>

            {/* Client-Side Static Override API Key Settings */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/75 dark:bg-slate-950/60 p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
                  <KeyRound className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                  <span>
                    {lang === 'fa' ? 'ØªÙ†Ø¸ÛŒÙ… Ú©Ù„ÛŒØ¯ Gemini Ø¨Ø±Ø§ÛŒ Ù…ÛŒØ²Ø¨Ø§Ù†ÛŒ Ø§Ø³ØªØ§ØªÛŒÚ© (Ø§Ø®ØªÛŒØ§Ø±ÛŒ)' : 'Static Hosting Gemini Key Override (Optional)'}
                  </span>
                </label>
                <button
                  type="button"
                  onClick={() => setShowKeyText((s) => !s)}
                  className="text-[11px] font-semibold text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
                >
                  {showKeyText ? (lang === 'fa' ? 'Ù…Ø®ÙÛŒ Ú©Ø±Ø¯Ù†' : 'Hide') : (lang === 'fa' ? 'Ù†Ù…Ø§ÛŒØ´' : 'Show')}
                </button>
              </div>
              <input
                type={showKeyText ? 'text' : 'password'}
                dir="ltr"
                value={geminiClientKey}
                onChange={(e) => setGeminiClientKey(e.target.value)}
                placeholder="AIza... (Ø®Ø§Ù„ÛŒ = Ø§Ø³ØªÙØ§Ø¯Ù‡ Ø§Ø² Ú©Ù„ÛŒØ¯ Ø§Ù…Ù† Ø³Ø±ÙˆØ±)"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-mono text-slate-900 dark:text-white"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="submit"
                disabled={savingAi}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold cursor-pointer"
              >
                {savingAi ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                <span>{lang === 'fa' ? 'Ø°Ø®ÛŒØ±Ù‡ Ùˆ Ø§Ø¹Ù…Ø§Ù„ ØªÙ†Ø¸ÛŒÙ…Ø§Øª' : 'Save & Apply AI Config'}</span>
              </button>
            </div>
          </form>

          {/* Server Metrics & System Status Panel */}
          <div className="lg:col-span-5 glass-surface rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Server className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {lang === 'fa' ? 'ÙˆØ¶Ø¹ÛŒØª Ø³Ø±ÙˆØ± Ùˆ Ù…ØªØ±ÛŒÚ©â€ŒÙ‡Ø§ÛŒ Ø³ÛŒØ³ØªÙ…' : 'Server Metrics & Runtime'}
                </h3>
              </div>
              <button
                type="button"
                onClick={loadAdminOverview}
                className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
              >
                {lang === 'fa' ? 'Ø¨Ø±ÙˆØ²Ø±Ø³Ø§Ù†ÛŒ' : 'Refresh'}
              </button>
            </div>

            <div className="divide-y divide-slate-200/70 dark:divide-slate-800/70 text-xs sm:text-sm">
              {[
                {
                  label: lang === 'fa' ? 'Ø³Ø±ÙˆÛŒØ³ Ù‡Ø³ØªÙ‡ AI' : 'AI Core Runtime',
                  val: 'Express + Gemini SDK',
                },
                {
                  label: lang === 'fa' ? 'Ø¯Ø±ÙˆØ³ ÙØ¹Ø§Ù„ / Ú©Ù„ Ú©Ø§ØªØ§Ù„ÙˆÚ¯' : 'Visible / Total Courses',
                  val: `${visibleCourseCount} / ${courses.length}`,
                },
                {
                  label: lang === 'fa' ? 'Ú©Ù„ Ø¯Ø±Ø®ÙˆØ§Ø³Øªâ€ŒÙ‡Ø§ÛŒ Ù¾Ø±Ø¯Ø§Ø²Ø´â€ŒØ´Ø¯Ù‡ AI' : 'Total AI Queries',
                  val: String(overview?.metrics?.totalAiQueries ?? 0),
                },
                {
                  label: lang === 'fa' ? 'ØªØ¹Ø¯Ø§Ø¯ Ú©Ø§Ø±Ø¨Ø±Ø§Ù† Ø«Ø¨Øªâ€ŒØ´Ø¯Ù‡' : 'Registered Users',
                  val: String(overview?.metrics?.totalRegisteredUsers ?? 0),
                },
                {
                  label: lang === 'fa' ? 'Ø³Ø·Ø­ Ø§Ø³ØªÙ†ØªØ§Ø¬ ÙØ¹Ø§Ù„' : 'Active Thinking Level',
                  val: `${aiConfig.thinkingLevel} Â· T=${aiConfig.temperature}`,
                },
                {
                  label: lang === 'fa' ? 'Ø§Ù¾Ø±Ø§ØªÙˆØ± Ù†Ø´Ø³Øª ÙØ¹Ù„ÛŒ' : 'Current Session Operator',
                  val: currentUser ? `${currentUser.name} (${currentUser.role})` : 'Guest View',
                },
              ].map((row, idx) => (
                <div key={idx} className="py-2.5 flex items-center justify-between gap-3">
                  <span className="text-slate-500 dark:text-slate-400">{row.label}</span>
                  <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                    {row.val}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB: REELS STUDIO (Ù…Ø¯ÛŒØ±ÛŒØª Ú©Ø§Ù…Ù„ Ø±ÛŒÙ„Ø²Ù‡Ø§ Ø¯Ø± Ø¨Ø§Ù†Ú© Ø¯Ø§Ø¯Ù‡)                   */}
      {/* ===================================================================== */}
      {tab === 'reels' && (
        <div className="space-y-5">
          <div className="glass-surface rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Clapperboard className="w-5 h-5 text-rose-600 dark:text-rose-400" />
                <span>{lang === 'fa' ? 'Ø§Ø³ØªÙˆØ¯ÛŒÙˆÛŒ Ù…Ø¯ÛŒØ±ÛŒØª Ø¯Ø§Ù†Ø´Ø±ÛŒÙ„Ø²' : 'DaneshReels Studio'}</span>
                <span className="px-2 py-0.5 text-xs rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 font-mono">
                  {reels.length}
                </span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {lang === 'fa'
                  ? 'Ø§ÙØ²ÙˆØ¯Ù†ØŒ ÙˆÛŒØ±Ø§ÛŒØ´ Ùˆ Ø­Ø°Ù Ø±ÛŒØ²Ø¢Ù…ÙˆØ²Ø´â€ŒÙ‡Ø§ÛŒ Û³Û° Ø«Ø§Ù†ÛŒÙ‡â€ŒØ§ÛŒ Ø¨Ø§ Ø°Ø®ÛŒØ±Ù‡ Ù…Ø³ØªÙ‚ÛŒÙ… Ø¯Ø± Ø¨Ø§Ù†Ú© Ø¯Ø§Ø¯Ù‡.'
                  : 'Create, edit, and delete 30s Feynman micro-lessons persisted directly in DaneshYarDB.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={reelSearch}
                  onChange={(e) => setReelSearch(e.target.value)}
                  placeholder={lang === 'fa' ? 'Ø¬Ø³ØªØ¬ÙˆÛŒ Ø±ÛŒÙ„Ø² ÛŒØ§ Ú©Ø¯ Ø¯Ø±Ø³...' : 'Search reels...'}
                  className="ps-8 pe-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
                />
              </div>
              <button
                type="button"
                onClick={openCreateReel}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer shadow-sm"
              >
                <Plus className="w-4 h-4" />
                <span>{lang === 'fa' ? 'Ø§ÙØ²ÙˆØ¯Ù† Ø±ÛŒÙ„Ø² Ø¬Ø¯ÛŒØ¯' : 'New Reel'}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {reels
              .filter((r) => {
                const q = reelSearch.trim().toLowerCase();
                if (!q) return true;
                return (
                  r.titleFa.toLowerCase().includes(q) ||
                  r.titleEn.toLowerCase().includes(q) ||
                  r.storyTitleFa.toLowerCase().includes(q) ||
                  r.courseCode.toLowerCase().includes(q) ||
                  r.categoryFa.toLowerCase().includes(q)
                );
              })
              .map((reel) => (
                <div
                  key={reel.id}
                  className="glass-surface rounded-2xl p-4 flex flex-col justify-between gap-3 border border-slate-200/70 dark:border-slate-800/80"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start gap-3">
                      <img
                        src={reel.image}
                        alt={reel.storyTitleFa}
                        className="w-12 h-12 rounded-xl object-cover shrink-0 border border-slate-200 dark:border-slate-700"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="px-1.5 py-0.5 text-[10px] font-mono font-bold rounded bg-sky-500/10 text-sky-600 dark:text-sky-400">
                            {reel.courseCode}
                          </span>
                          <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                            {lang === 'fa' ? reel.categoryFa : reel.categoryEn}
                          </span>
                        </div>
                        <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white mt-1 line-clamp-2">
                          {lang === 'fa' ? reel.titleFa : reel.titleEn}
                        </h4>
                      </div>
                    </div>
                    <div className="rounded-xl bg-slate-50 dark:bg-slate-950/70 px-3 py-2 text-xs overflow-x-auto">
                      <LatexBlock math={reel.formulaLatex} />
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-200/70 dark:border-slate-800/80 text-[11px] text-slate-500">
                    <span className="font-mono">â¤ï¸ {reel.likes} Â· ðŸ”– {reel.saves}</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditReel(reel)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400 hover:bg-sky-500/20 font-semibold cursor-pointer"
                      >
                        <Pencil className="w-3 h-3" />
                        <span>{lang === 'fa' ? 'ÙˆÛŒØ±Ø§ÛŒØ´' : 'Edit'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteReel?.(reel.id);
                          notify(`Ø±ÛŒÙ„Ø² Â«${reel.storyTitleFa}Â» Ø­Ø°Ù Ø´Ø¯.`, 'Reel deleted from database.');
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 font-semibold cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB: DATABASE STUDIO (Ù…Ø¯ÛŒØ±ÛŒØª Ø¨Ø§Ù†Ú© Ø¯Ø§Ø¯Ù‡ØŒ Ø¨Ú©Ø§Ù¾ØŒ Ø¨Ø§Ø²ÛŒØ§Ø¨ÛŒ Ùˆ Ø§Ø¹Ù„Ø§Ù† Ø³Ø±Ø§Ø³Ø±ÛŒ)  */}
      {/* ===================================================================== */}
      {tab === 'database' && (
        <div className="space-y-6">
          {/* Database Header & Backup Controls */}
          <div className="glass-surface rounded-3xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Database className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <span>{lang === 'fa' ? 'Ù…Ø±Ú©Ø² Ù…Ø¯ÛŒØ±ÛŒØª Ø¨Ø§Ù†Ú© Ø¯Ø§Ø¯Ù‡ (DaneshYarDB)' : 'DaneshYarDB Database Studio'}</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {lang === 'fa'
                  ? 'Ù…Ø´Ø§Ù‡Ø¯Ù‡ Ø¬Ø¯Ø§ÙˆÙ„ ÙˆØ§Ù‚Ø¹ÛŒ IndexedDBØŒ Ø¬Ø³ØªØ¬ÙˆÛŒ Ø±Ú©ÙˆØ±Ø¯Ù‡Ø§ØŒ Ø®Ø±ÙˆØ¬ÛŒ Ú©Ø§Ù…Ù„ JSONØŒ Ø¨Ø§Ø²ÛŒØ§Ø¨ÛŒ Ø¨Ú©Ø§Ù¾ Ùˆ Ø§Ø¹Ù„Ø§Ù† Ø³Ø±Ø§Ø³Ø±ÛŒ.'
                  : 'Inspect live IndexedDB stores, browse records, export/import full JSON backups, and publish announcements.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => refreshDatabaseView(selectedStore)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingDb ? 'animate-spin' : ''}`} />
                <span>{lang === 'fa' ? 'Ø¨Ø±ÙˆØ²Ø±Ø³Ø§Ù†ÛŒ Ø¬Ø¯Ø§ÙˆÙ„' : 'Refresh'}</span>
              </button>
              <button
                type="button"
                onClick={handleExportFullBackup}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer shadow-sm"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{lang === 'fa' ? 'Ø¯Ø§Ù†Ù„ÙˆØ¯ Ø¨Ú©Ø§Ù¾ Ú©Ø§Ù…Ù„ (.json)' : 'Export Full Backup'}</span>
              </button>
              <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold cursor-pointer shadow-sm">
                <Upload className="w-3.5 h-3.5" />
                <span>{lang === 'fa' ? 'Ø¨Ø§Ø²ÛŒØ§Ø¨ÛŒ / Ø§ÛŒÙ…Ù¾ÙˆØ±Øª JSON' : 'Import Backup'}</span>
                <input type="file" accept=".json,application/json" onChange={handleImportFullBackup} className="hidden" />
              </label>
            </div>
          </div>

          {/* Global Site Announcement Publisher */}
          <div className="glass-surface rounded-3xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  {lang === 'fa' ? 'Ø§Ø·Ù„Ø§Ø¹ÛŒÙ‡ Ø³Ø±Ø§Ø³Ø±ÛŒ Ø¨Ø§Ù„Ø§ÛŒ Ø³Ø§ÛŒØª (Ø°Ø®ÛŒØ±Ù‡ Ø¯Ø± Ø¨Ø§Ù†Ú© Ø¯Ø§Ø¯Ù‡)' : 'Global Site Announcement Banner'}
                </h4>
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={annActive}
                  onChange={(e) => setAnnActive(e.target.checked)}
                  className="rounded accent-sky-600"
                />
                <span>{lang === 'fa' ? 'Ù†Ù…Ø§ÛŒØ´ ÙØ¹Ø§Ù„ Ø¯Ø± Ø³Ø§ÛŒØª' : 'Active Banner'}</span>
              </label>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input
                type="text"
                value={annTextFa}
                onChange={(e) => setAnnTextFa(e.target.value)}
                placeholder={lang === 'fa' ? 'Ù…ØªÙ† ÙØ§Ø±Ø³ÛŒ Ø§Ø·Ù„Ø§Ø¹ÛŒÙ‡...' : 'Announcement text (FA)...'}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
              <input
                type="text"
                dir="ltr"
                value={annTextEn}
                onChange={(e) => setAnnTextEn(e.target.value)}
                placeholder="Announcement text (EN)..."
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
              <div className="flex items-center gap-2">
                <select
                  value={annType}
                  onChange={(e) => setAnnType(e.target.value as 'info' | 'warning' | 'success')}
                  className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
                >
                  <option value="info">{lang === 'fa' ? 'Ø§Ø·Ù„Ø§Ø¹â€ŒØ±Ø³Ø§Ù†ÛŒ (Ø¢Ø¨ÛŒ)' : 'Info'}</option>
                  <option value="success">{lang === 'fa' ? 'Ù…ÙˆÙÙ‚ÛŒØª / Ø®Ø¨Ø± Ø®ÙˆØ¨ (Ø³Ø¨Ø²)' : 'Success'}</option>
                  <option value="warning">{lang === 'fa' ? 'Ù‡Ø´Ø¯Ø§Ø± Ù…Ù‡Ù… (Ù†Ø§Ø±Ù†Ø¬ÛŒ)' : 'Warning'}</option>
                </select>
                <button
                  type="button"
                  onClick={() => {
                    onSaveAnnouncement?.({ active: annActive, textFa: annTextFa, textEn: annTextEn, type: annType });
                    notify('Ø§Ø·Ù„Ø§Ø¹ÛŒÙ‡ Ø³Ø±Ø§Ø³Ø±ÛŒ Ø¯Ø± Ø¨Ø§Ù†Ú© Ø¯Ø§Ø¯Ù‡ Ø°Ø®ÛŒØ±Ù‡ Ø´Ø¯.', 'Global announcement saved to database.');
                  }}
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer shrink-0"
                >
                  {lang === 'fa' ? 'Ø§Ù†ØªØ´Ø§Ø±' : 'Save'}
                </button>
              </div>
            </div>
          </div>

          {/* Store / Table Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
            {ALL_DB_STORES.map((storeName) => {
              const stat = dbStats.find((s) => s.store === storeName);
              const isSelected = selectedStore === storeName;
              return (
                <button
                  key={storeName}
                  type="button"
                  onClick={() => setSelectedStore(storeName)}
                  className={`p-3 rounded-2xl border text-start transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 ring-1 ring-emerald-500/40'
                      : 'glass-surface border-slate-200/70 dark:border-slate-800 hover:border-sky-400'
                  }`}
                >
                  <div className="text-[11px] font-mono font-bold text-slate-900 dark:text-white truncate">
                    {storeName}
                  </div>
                  <div className="text-lg font-extrabold font-mono text-emerald-600 dark:text-emerald-400 mt-1">
                    {stat?.count ?? 0}
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono">
                    {stat ? `${(stat.approxBytes / 1024).toFixed(1)} KB` : '0 KB'}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Table Records Inspector */}
          <div className="glass-surface rounded-3xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-sm font-extrabold text-slate-900 dark:text-white font-mono">
                  Table: {selectedStore}
                </span>
                <span className="px-2 py-0.5 text-[11px] font-mono rounded-full bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                  {storeRows.length} records
                </span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={dbSearch}
                  onChange={(e) => setDbSearch(e.target.value)}
                  placeholder={lang === 'fa' ? 'ÙÛŒÙ„ØªØ± Ø±Ú©ÙˆØ±Ø¯Ù‡Ø§ÛŒ Ø¬Ø¯ÙˆÙ„...' : 'Filter records...'}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
                />
                <button
                  type="button"
                  onClick={async () => {
                    await dbClearStore(selectedStore);
                    await onDatabaseRestored?.();
                    await refreshDatabaseView(selectedStore);
                    notify(`Ø¬Ø¯ÙˆÙ„ ${selectedStore} Ù¾Ø§Ú©Ø³Ø§Ø²ÛŒ Ø´Ø¯.`, `Store ${selectedStore} cleared.`);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 text-xs font-bold cursor-pointer"
                >
                  {lang === 'fa' ? 'Ù¾Ø§Ú©Ø³Ø§Ø²ÛŒ Ø¬Ø¯ÙˆÙ„' : 'Clear Store'}
                </button>
              </div>
            </div>

            <div className="max-h-[420px] overflow-y-auto space-y-2 pe-1">
              {storeRows
                .filter((row) => {
                  const q = dbSearch.trim().toLowerCase();
                  if (!q) return true;
                  return JSON.stringify(row).toLowerCase().includes(q);
                })
                .slice(0, 60)
                .map((row, idx) => {
                  const rowKey = String(row.id || row.key || idx);
                  return (
                    <div
                      key={rowKey}
                      className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white/70 dark:bg-slate-950/60 p-3 flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
                          <span className="px-1.5 py-0.5 rounded bg-sky-500/10 text-sky-600 dark:text-sky-400 font-mono text-[10px]">
                            {rowKey}
                          </span>
                          <span className="truncate">
                            {row.titleFa || row.name || row.storyTitleFa || row.front || row.action || row.key || 'Record'}
                          </span>
                        </div>
                        <pre dir="ltr" className="text-[10px] font-mono text-slate-500 dark:text-slate-400 overflow-x-auto whitespace-pre-wrap line-clamp-2">
                          {JSON.stringify(row)}
                        </pre>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await dbDelete(selectedStore, rowKey);
                          await onDatabaseRestored?.();
                          await refreshDatabaseView(selectedStore);
                          notify('Ø±Ú©ÙˆØ±Ø¯ Ø­Ø°Ù Ø´Ø¯.', 'Record deleted.');
                        }}
                        className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-500/10 cursor-pointer shrink-0"
                        title={lang === 'fa' ? 'Ø­Ø°Ù Ø±Ú©ÙˆØ±Ø¯' : 'Delete record'}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              {storeRows.length === 0 && (
                <div className="py-10 text-center text-xs text-slate-500">
                  {lang === 'fa' ? 'Ù‡ÛŒÚ† Ø±Ú©ÙˆØ±Ø¯ÛŒ Ø¯Ø± Ø§ÛŒÙ† Ø¬Ø¯ÙˆÙ„ Ø«Ø¨Øª Ù†Ø´Ø¯Ù‡ Ø§Ø³Øª.' : 'No records found in this table.'}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      </main>

      {/* ===================================================================== */}
      {/* MODAL 1: Course Editor Modal ('ÙˆÛŒØ±Ø§ÛŒØ´ / Ø§ÙØ²ÙˆØ¯Ù† Ø¯Ø±Ø³')                  */}
      {/* ===================================================================== */}
      {showCourseModal && (
        <div
          onClick={() => setShowCourseModal(false)}
          className="fixed inset-0 z-[105] bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSaveCourse}
            className="glass-surface bg-white/95 dark:bg-slate-900/95 rounded-3xl max-w-3xl w-full max-h-[92vh] overflow-y-auto p-6 sm:p-8 space-y-5 shadow-2xl border border-slate-200 dark:border-slate-700"
          >
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
              <div>
                <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
                  {editingCourse
                    ? lang === 'fa' ? `ÙˆÛŒØ±Ø§ÛŒØ´ Ø¯Ø±Ø³ ${editingCourse.code}` : `Edit Course ${editingCourse.code}`
                    : lang === 'fa' ? 'ÙˆÛŒØ±Ø§ÛŒØ´ / Ø§ÙØ²ÙˆØ¯Ù† Ø¯Ø±Ø³ Ø¬Ø¯ÛŒØ¯' : 'Add New Course'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {lang === 'fa'
                    ? 'ØªÙ…Ø§Ù… Ù…Ø´Ø®ØµØ§ØªØŒ Ø³Ø±ÙØµÙ„ØŒ ÙØ±Ù…ÙˆÙ„ LaTeXØŒ ØªÙˆØ¶ÛŒØ­ Ûµ Ø³Ø§Ù„Ú¯ÛŒ Ùˆ ØºÙˆÙ„ Ø§Ù…ØªØ­Ø§Ù† Ø±Ø§ Ù…Ø¯ÛŒØ±ÛŒØª Ú©Ù†ÛŒØ¯.'
                    : 'Configure course details, syllabus, LaTeX equation, 5yo analogy, and hardest exam challenge.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCourseModal(false)}
                className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  {lang === 'fa' ? 'Ú©Ø¯ Ø¯Ø±Ø³' : 'Code'}
                </label>
                <input
                  type="text"
                  required
                  value={formCode}
                  onChange={(e) => setFormCode(e.target.value)}
                  placeholder="EE-410"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono text-slate-900 dark:text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  {lang === 'fa' ? 'Ø¯Ø§Ù†Ø´Ú©Ø¯Ù‡ / Ú¯Ø±Ø§ÛŒØ´' : 'Department / Field'}
                </label>
                <select
                  value={formFieldId}
                  onChange={(e) => setFormFieldId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
                >
                  {ENGINEERING_FIELDS.map((f) => (
                    <option key={f.id} value={f.id}>
                      {lang === 'fa' ? f.nameFa : f.nameEn}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  {lang === 'fa' ? 'Ø³Ø·Ø­ Ø¯Ø´ÙˆØ§Ø±ÛŒ' : 'Difficulty'}
                </label>
                <select
                  value={formDifficulty}
                  onChange={(e) => setFormDifficulty(e.target.value as DifficultyLevel)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
                >
                  <option value="introductory">{lang === 'fa' ? 'Ù¾Ø§ÛŒÙ‡' : 'Introductory'}</option>
                  <option value="intermediate">{lang === 'fa' ? 'ØªØ®ØµØµÛŒ' : 'Intermediate'}</option>
                  <option value="advanced">{lang === 'fa' ? 'Ù¾ÛŒØ´Ø±ÙØªÙ‡' : 'Advanced'}</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  {lang === 'fa' ? 'ØªØ¹Ø¯Ø§Ø¯ ÙˆØ§Ø­Ø¯' : 'Credits'}
                </label>
                <input
                  type="number"
                  min={1}
                  max={6}
                  value={formCredits}
                  onChange={(e) => setFormCredits(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  {lang === 'fa' ? 'Ø¹Ù†ÙˆØ§Ù† ÙØ§Ø±Ø³ÛŒ Ø¯Ø±Ø³' : 'Course Title (FA)'}
                </label>
                <input
                  type="text"
                  required
                  value={formTitleFa}
                  onChange={(e) => setFormTitleFa(e.target.value)}
                  placeholder="Ù…Ø«Ø§Ù„: Ú©Ù†ØªØ±Ù„ Ø®Ø·ÛŒ Ù…Ø¯Ø±Ù†"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  {lang === 'fa' ? 'Ø¹Ù†ÙˆØ§Ù† Ø§Ù†Ú¯Ù„ÛŒØ³ÛŒ Ø¯Ø±Ø³' : 'Course Title (EN)'}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={formTitleEn}
                  onChange={(e) => setFormTitleEn(e.target.value)}
                  placeholder="Modern Linear Control Systems"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  {lang === 'fa' ? 'Ø³Ø±ÙØµÙ„â€ŒÙ‡Ø§ÛŒ ÙØ§Ø±Ø³ÛŒ (Ø¬Ø¯Ø§Ø´Ø¯Ù‡ Ø¨Ø§ ÙˆÛŒØ±Ú¯ÙˆÙ„)' : 'Syllabus Topics (FA)'}
                </label>
                <input
                  type="text"
                  value={formTopicsFa}
                  onChange={(e) => setFormTopicsFa(e.target.value)}
                  placeholder="ØªØ¨Ø¯ÛŒÙ„ Ù„Ø§Ù¾Ù„Ø§Ø³ØŒ Ù…Ú©Ø§Ù† Ù‡Ù†Ø¯Ø³ÛŒ Ø±ÛŒØ´Ù‡â€ŒÙ‡Ø§ØŒ Ù†Ù…ÙˆØ¯Ø§Ø± Ø¨ÙˆØ¯"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  {lang === 'fa' ? 'Ø³Ø±ÙØµÙ„â€ŒÙ‡Ø§ÛŒ Ø§Ù†Ú¯Ù„ÛŒØ³ÛŒ (Ø¬Ø¯Ø§Ø´Ø¯Ù‡ Ø¨Ø§ Ú©Ø§Ù…Ø§)' : 'Syllabus Topics (EN)'}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={formTopicsEn}
                  onChange={(e) => setFormTopicsEn(e.target.value)}
                  placeholder="Laplace Transform, Root Locus, Bode Plot"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                {lang === 'fa' ? 'ÙØ±Ù…ÙˆÙ„ Ú©Ù„ÛŒØ¯ÛŒ Ø¯Ø±Ø³ (LaTeX)' : 'Key Governing Formula (LaTeX)'}
              </label>
              <input
                type="text"
                dir="ltr"
                value={formFormula}
                onChange={(e) => setFormFormula(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm font-mono text-slate-900 dark:text-white"
              />
              {formFormula.trim() && (
                <div className="rounded-xl bg-slate-100/80 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-2">
                  <LatexBlock math={formFormula} displayMode={true} className="text-xs my-0" />
                </div>
              )}
            </div>

            <div className="rounded-2xl bg-amber-50/60 dark:bg-amber-950/25 border border-amber-200/80 dark:border-amber-800/50 p-4 space-y-2">
              <label className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800 dark:text-amber-300">
                <Baby className="w-4 h-4" />
                <span>{lang === 'fa' ? 'ØªÙˆØ¶ÛŒØ­ Ûµ Ø³Ø§Ù„Ú¯ÛŒ ÙØ§ÛŒÙ†Ù…Ù† (Ø§Ø®ØªÛŒØ§Ø±ÛŒ â€” Ø¬Ø§ÛŒÚ¯Ø²ÛŒÙ† Ù…ØªÙ† Ù¾ÛŒØ´â€ŒÙØ±Ø¶)' : 'Feynman 5-Year-Old Analogy Override'}</span>
              </label>
              <textarea
                rows={2}
                value={formFeynmanFa}
                onChange={(e) => setFormFeynmanFa(e.target.value)}
                placeholder={lang === 'fa' ? 'Ù…Ø«Ø§Ù„ Ú©ÙˆØ¯Ú©Ø§Ù†Ù‡ Ùˆ Ù…Ù„Ù…ÙˆØ³ Ø¨Ø±Ø§ÛŒ Ø¯Ø±Ú© Ù‡Ø³ØªÙ‡ Ø§ØµÙ„ÛŒ Ø¯Ø±Ø³...' : 'Simple toy/everyday analogy for a 5-year-old...'}
                className="w-full rounded-xl border border-amber-200 dark:border-amber-800/60 bg-white dark:bg-slate-950 p-3 text-sm text-slate-900 dark:text-white"
              />
            </div>

            <div className="rounded-2xl bg-rose-50/60 dark:bg-rose-950/20 border border-rose-200/80 dark:border-rose-800/50 p-4 space-y-3">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-700 dark:text-rose-300">
                <Swords className="w-4 h-4" />
                <span>{lang === 'fa' ? 'Ú†Ø§Ù„Ø´ Ø³Ø®Øªâ€ŒØªØ±ÛŒÙ† Ø³ÙˆØ§Ù„ Ø§Ù…ØªØ­Ø§Ù† (ØºÙˆÙ„ Ù…Ø±Ø­Ù„Ù‡ Ø¢Ø®Ø±)' : 'Hardest Exam Challenge Override'}</span>
              </div>
              <textarea
                rows={2}
                value={formExamQuestionFa}
                onChange={(e) => setFormExamQuestionFa(e.target.value)}
                placeholder={lang === 'fa' ? 'ØµÙˆØ±Øª Ø³Ø®Øªâ€ŒØªØ±ÛŒÙ† Ø³ÙˆØ§Ù„ Ø§Ù…ØªØ­Ø§Ù†ÛŒ ÛŒØ§ Ø§Ù„Ù…Ù¾ÛŒØ§Ø¯ÛŒ Ø¯Ø±Ø³...' : 'Hardest exam problem statement...'}
                className="w-full rounded-xl border border-rose-200 dark:border-rose-800/60 bg-white dark:bg-slate-950 p-3 text-xs sm:text-sm text-slate-900 dark:text-white"
              />
              <input
                type="text"
                dir="ltr"
                value={formExamFormula}
                onChange={(e) => setFormExamFormula(e.target.value)}
                placeholder="Exam Formula LaTeX (optional)"
                className="w-full rounded-xl border border-rose-200 dark:border-rose-800/60 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-mono text-slate-900 dark:text-white"
              />
              <textarea
                rows={2}
                value={formExamSolutionFa}
                onChange={(e) => setFormExamSolutionFa(e.target.value)}
                placeholder={lang === 'fa' ? 'Ø±Ø§Ù‡Ø¨Ø±Ø¯ Ø­Ù„ ØªØ´Ø±ÛŒØ­ÛŒ Ùˆ Ø¯Ø§Ù… Ø§Ù…ØªØ­Ø§Ù†ÛŒ...' : 'Key solution strategy & trap warning...'}
                className="w-full rounded-xl border border-rose-200 dark:border-rose-800/60 bg-white dark:bg-slate-950 p-3 text-xs sm:text-sm text-slate-900 dark:text-white"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCourseModal(false)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                {lang === 'fa' ? 'Ø§Ù†ØµØ±Ø§Ù' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-bold cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{editingCourse ? (lang === 'fa' ? 'Ø°Ø®ÛŒØ±Ù‡ ØªØºÛŒÛŒØ±Ø§Øª Ø¯Ø±Ø³' : 'Save Course Changes') : (lang === 'fa' ? 'Ø§ÙØ²ÙˆØ¯Ù† Ø¨Ù‡ Ú©Ø§ØªØ§Ù„ÙˆÚ¯' : 'Create Course')}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 2: User Editor Modal                                            */}
      {/* ===================================================================== */}
      {editingUser && (
        <div
          onClick={() => setEditingUser(null)}
          className="fixed inset-0 z-[105] bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-4"
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSaveEditedUser}
            className="glass-surface bg-white/95 dark:bg-slate-900/95 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200 dark:border-slate-700"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                {lang === 'fa' ? 'ÙˆÛŒØ±Ø§ÛŒØ´ Ù…Ø´Ø®ØµØ§Øª Ú©Ø§Ø±Ø¨Ø±' : 'Edit User Profile'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <input
                type="text"
                required
                value={editingUser.name}
                onChange={(e) => setEditingUser({ ...editingUser, name: e.target.value })}
                placeholder={lang === 'fa' ? 'Ù†Ø§Ù… Ùˆ Ù†Ø§Ù… Ø®Ø§Ù†ÙˆØ§Ø¯Ú¯ÛŒ' : 'Full Name'}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
              />
              <input
                type="email"
                dir="ltr"
                required
                value={editingUser.email}
                onChange={(e) => setEditingUser({ ...editingUser, email: e.target.value })}
                placeholder="email@university.edu"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={editingUser.university}
                  onChange={(e) => setEditingUser({ ...editingUser, university: e.target.value })}
                  placeholder={lang === 'fa' ? 'Ø¯Ø§Ù†Ø´Ú¯Ø§Ù‡' : 'University'}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
                />
                <input
                  type="text"
                  value={editingUser.major}
                  onChange={(e) => setEditingUser({ ...editingUser, major: e.target.value })}
                  placeholder={lang === 'fa' ? 'Ø±Ø´ØªÙ‡' : 'Major'}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={editingUser.role}
                  onChange={(e) => setEditingUser({ ...editingUser, role: e.target.value as AdminUser['role'] })}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
                >
                  <option value="Student">{roleLabel('Student')}</option>
                  <option value="Professor">{roleLabel('Professor')}</option>
                  <option value="Moderator">{roleLabel('Moderator')}</option>
                  <option value="Admin">{roleLabel('Admin')}</option>
                </select>
                <select
                  value={editingUser.status}
                  onChange={(e) => setEditingUser({ ...editingUser, status: e.target.value as AdminUser['status'] })}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
                >
                  <option value="active">{lang === 'fa' ? 'ÙØ¹Ø§Ù„' : 'Active'}</option>
                  <option value="suspended">{lang === 'fa' ? 'Ù…Ø³Ø¯ÙˆØ¯' : 'Suspended'}</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
              >
                {lang === 'fa' ? 'Ø§Ù†ØµØ±Ø§Ù' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-bold cursor-pointer"
              >
                {lang === 'fa' ? 'Ø°Ø®ÛŒØ±Ù‡ Ø§Ø·Ù„Ø§Ø¹Ø§Øª' : 'Save User'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 3: Article Editor Modal                                         */}
      {/* ===================================================================== */}
      {editingArticle && (
        <div
          onClick={() => setEditingArticle(null)}
          className="fixed inset-0 z-[105] bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSaveEditedArticle}
            className="glass-surface bg-white/95 dark:bg-slate-900/95 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-2xl border border-slate-200 dark:border-slate-700"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                {lang === 'fa' ? 'ÙˆÛŒØ±Ø§ÛŒØ´ Ùˆ Ø¨Ø§Ø²Ø¨ÛŒÙ†ÛŒ Ù…Ù‚Ø§Ù„Ù‡ Ø¹Ù„Ù…ÛŒ' : 'Moderate & Edit Article'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingArticle(null)}
                className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <input
              type="text"
              required
              value={editingArticle.titleFa}
              onChange={(e) => setEditingArticle({ ...editingArticle, titleFa: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
            />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                value={editingArticle.categoryFa}
                onChange={(e) => setEditingArticle({ ...editingArticle, categoryFa: e.target.value })}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
              />
              <select
                value={editingArticle.difficulty}
                onChange={(e) => setEditingArticle({ ...editingArticle, difficulty: e.target.value as DifficultyLevel })}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
              >
                <option value="introductory">{lang === 'fa' ? 'Ù¾Ø§ÛŒÙ‡' : 'Introductory'}</option>
                <option value="intermediate">{lang === 'fa' ? 'ØªØ®ØµØµÛŒ' : 'Intermediate'}</option>
                <option value="advanced">{lang === 'fa' ? 'Ù¾ÛŒØ´Ø±ÙØªÙ‡' : 'Advanced'}</option>
              </select>
              <select
                value={editingArticle.status || 'published'}
                onChange={(e) => setEditingArticle({ ...editingArticle, status: e.target.value as 'published' | 'draft' })}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
              >
                <option value="published">{lang === 'fa' ? 'Ù…Ù†ØªØ´Ø±Ø´Ø¯Ù‡' : 'Published'}</option>
                <option value="draft">{lang === 'fa' ? 'Ù¾ÛŒØ´â€ŒÙ†ÙˆÛŒØ³' : 'Draft'}</option>
              </select>
            </div>
            <input
              type="text"
              value={editingArticle.excerptFa}
              onChange={(e) => setEditingArticle({ ...editingArticle, excerptFa: e.target.value })}
              placeholder={lang === 'fa' ? 'Ú†Ú©ÛŒØ¯Ù‡ Ù…Ù‚Ø§Ù„Ù‡' : 'Excerpt'}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-white"
            />
            <textarea
              rows={6}
              value={editingArticle.markdownFa}
              onChange={(e) => setEditingArticle({ ...editingArticle, markdownFa: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-sm text-slate-900 dark:text-white"
            />

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingArticle(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
              >
                {lang === 'fa' ? 'Ø§Ù†ØµØ±Ø§Ù' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-bold cursor-pointer"
              >
                {lang === 'fa' ? 'Ø°Ø®ÛŒØ±Ù‡ Ù…Ù‚Ø§Ù„Ù‡' : 'Save Article'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 4: Lecture Note Editor Modal                                    */}
      {/* ===================================================================== */}
      {editingNote && (
        <div
          onClick={() => setEditingNote(null)}
          className="fixed inset-0 z-[105] bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-4"
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSaveEditedNote}
            className="glass-surface bg-white/95 dark:bg-slate-900/95 rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-slate-200 dark:border-slate-700"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                {lang === 'fa' ? 'ÙˆÛŒØ±Ø§ÛŒØ´ Ø¬Ø²ÙˆÙ‡ Ø¯Ø§Ù†Ø´Ø¬ÙˆÛŒÛŒ' : 'Edit Lecture Note'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingNote(null)}
                className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <input
              type="text"
              required
              value={editingNote.titleFa}
              onChange={(e) => setEditingNote({ ...editingNote, titleFa: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                value={editingNote.courseCode}
                onChange={(e) => setEditingNote({ ...editingNote, courseCode: e.target.value })}
                placeholder="EE-201"
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono text-slate-900 dark:text-white"
              />
              <select
                value={editingNote.status || 'published'}
                onChange={(e) => setEditingNote({ ...editingNote, status: e.target.value as 'published' | 'draft' })}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
              >
                <option value="published">{lang === 'fa' ? 'Ù…Ù†ØªØ´Ø±Ø´Ø¯Ù‡' : 'Published'}</option>
                <option value="draft">{lang === 'fa' ? 'Ù¾ÛŒØ´â€ŒÙ†ÙˆÛŒØ³' : 'Draft'}</option>
              </select>
            </div>
            <textarea
              rows={3}
              value={editingNote.summaryFa}
              onChange={(e) => setEditingNote({ ...editingNote, summaryFa: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-sm text-slate-900 dark:text-white"
            />
            <input
              type="text"
              dir="ltr"
              value={editingNote.previewFormula}
              onChange={(e) => setEditingNote({ ...editingNote, previewFormula: e.target.value })}
              placeholder="Preview Formula (LaTeX)"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-xs font-mono text-slate-900 dark:text-white"
            />

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingNote(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
              >
                {lang === 'fa' ? 'Ø§Ù†ØµØ±Ø§Ù' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-bold cursor-pointer"
              >
                {lang === 'fa' ? 'Ø°Ø®ÛŒØ±Ù‡ Ø¬Ø²ÙˆÙ‡' : 'Save Note'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 5: Reel Editor Modal ('Ø§ÙØ²ÙˆØ¯Ù† / ÙˆÛŒØ±Ø§ÛŒØ´ Ø¯Ø§Ù†Ø´Ø±ÛŒÙ„Ø²')               */}
      {/* ===================================================================== */}
      {showReelModal && (
        <div
          onClick={() => setShowReelModal(false)}
          className="fixed inset-0 z-[105] bg-slate-950/75 backdrop-blur-md flex items-start sm:items-center justify-center p-3 sm:p-5 overflow-y-auto"
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSaveReel}
            className="my-auto glass-surface bg-white/95 dark:bg-slate-900/95 rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-4 shadow-2xl border border-slate-200 dark:border-slate-700"
          >
            <div className="flex items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                {editingReel
                  ? lang === 'fa' ? `ÙˆÛŒØ±Ø§ÛŒØ´ Ø±ÛŒÙ„Ø² ${editingReel.courseCode}` : `Edit Reel ${editingReel.courseCode}`
                  : lang === 'fa' ? 'Ø§ÙØ²ÙˆØ¯Ù† Ø±ÛŒÙ„Ø² Ø¬Ø¯ÛŒØ¯ Ø¨Ù‡ Ø¨Ø§Ù†Ú© Ø¯Ø§Ø¯Ù‡' : 'Add New Reel to Database'}
              </h3>
              <button
                type="button"
                onClick={() => setShowReelModal(false)}
                className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                value={reelCourseCode}
                onChange={(e) => setReelCourseCode(e.target.value)}
                placeholder="EE-201"
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-mono text-slate-900 dark:text-white"
              />
              <input
                type="text"
                required
                value={reelStoryFa}
                onChange={(e) => setReelStoryFa(e.target.value)}
                placeholder={lang === 'fa' ? 'Ø¹Ù†ÙˆØ§Ù† Ú©ÙˆØªØ§Ù‡ Ø§Ø³ØªÙˆØ±ÛŒ (ÙØ§Ø±Ø³ÛŒ)' : 'Short Story Title (FA)'}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
              <select
                value={reelVisualType}
                onChange={(e) => setReelVisualType(e.target.value as ReelVisualType)}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
              >
                <option value="oscilloscope">Oscilloscope</option>
                <option value="quantum">Quantum Wave</option>
                <option value="neural">Neural / AI</option>
                <option value="graph">Graph / Algorithm</option>
                <option value="thermo">Thermo / Mechanics</option>
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={reelTitleFa}
                onChange={(e) => setReelTitleFa(e.target.value)}
                placeholder={lang === 'fa' ? 'Ø¹Ù†ÙˆØ§Ù† Ú©Ø§Ù…Ù„ Ø±ÛŒÙ„Ø² (ÙØ§Ø±Ø³ÛŒ)' : 'Full Reel Title (FA)'}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
              <input
                type="text"
                dir="ltr"
                value={reelTitleEn}
                onChange={(e) => setReelTitleEn(e.target.value)}
                placeholder="Full Reel Title (EN)"
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>

            <div className="space-y-1.5">
              <input
                type="text"
                dir="ltr"
                value={reelFormula}
                onChange={(e) => setReelFormula(e.target.value)}
                placeholder="LaTeX Formula (e.g. \eta = 1 - T_C / T_H)"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-mono text-slate-900 dark:text-white"
              />
              {reelFormula.trim() && (
                <div className="rounded-xl bg-slate-50 dark:bg-slate-950/70 p-2 text-xs overflow-x-auto">
                  <LatexBlock math={reelFormula} />
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <textarea
                rows={3}
                value={reelBulletsFa}
                onChange={(e) => setReelBulletsFa(e.target.value)}
                placeholder={lang === 'fa' ? 'Ù†Ú©Ø§Øª Ú©Ù„ÛŒØ¯ÛŒ ÙØ§ÛŒÙ†Ù…Ù† (Ù‡Ø± Ø®Ø· ÛŒÚ© Ù†Ú©ØªÙ‡)' : 'Feynman bullets FA (one per line)'}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-xs text-slate-900 dark:text-white"
              />
              <textarea
                rows={3}
                value={reelNarrationFa}
                onChange={(e) => setReelNarrationFa(e.target.value)}
                placeholder={lang === 'fa' ? 'Ù…ØªÙ† Ù†Ø±ÛŒØ´Ù† Û³Û° Ø«Ø§Ù†ÛŒÙ‡â€ŒØ§ÛŒ Ø±ÛŒÙ„Ø²...' : '30s narration script (FA)...'}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-xs text-slate-900 dark:text-white"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowReelModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
              >
                {lang === 'fa' ? 'Ø§Ù†ØµØ±Ø§Ù' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs sm:text-sm font-bold cursor-pointer"
              >
                {lang === 'fa' ? 'Ø°Ø®ÛŒØ±Ù‡ Ø¯Ø± Ø¨Ø§Ù†Ú© Ø¯Ø§Ø¯Ù‡' : 'Save Reel'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

