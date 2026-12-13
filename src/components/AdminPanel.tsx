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
  // Reels Studio State (دانشریلز)
  // ============================================================================
  const [reelSearch, setReelSearch] = useState('');
  const [showReelModal, setShowReelModal] = useState(false);
  const [editingReel, setEditingReel] = useState<ReelLesson | null>(null);
  const [reelCourseCode, setReelCourseCode] = useState('EE-201');
  const [reelStoryFa, setReelStoryFa] = useState('');
  const [reelStoryEn, setReelStoryEn] = useState('');
  const [reelTitleFa, setReelTitleFa] = useState('');
  const [reelTitleEn, setReelTitleEn] = useState('');
  const [reelCategoryFa, setReelCategoryFa] = useState('مهندسی برق');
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
    setReelCategoryFa('مهندسی');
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
      categoryFa: reelCategoryFa.trim() || 'مهندسی',
      categoryEn: reelCategoryEn.trim() || 'Engineering',
      fieldId: 'ee-power',
      image: reelImage.trim() || '/src/assets/images/reel_circuits_oscilloscope_1795019066028.jpg',
      ringGradient: editingReel?.ringGradient || 'from-sky-500 via-indigo-500 to-emerald-400',
      visualType: reelVisualType,
      formulaLatex: reelFormula.trim() || 'E = mc^2',
      feynmanBulletsFa: bulletsFa.length > 0 ? bulletsFa : ['مفهوم کلیدی در ۳۰ ثانیه با شهود مهندسی.'],
      feynmanBulletsEn: bulletsEn.length > 0 ? bulletsEn : ['Core engineering intuition in 30 seconds.'],
      narrationFa: reelNarrationFa.trim() || reelTitleFa.trim(),
      narrationEn: reelNarrationEn.trim() || reelTitleEn.trim(),
      likes: editingReel?.likes ?? 100,
      saves: editingReel?.saves ?? 25,
      shares: editingReel?.shares ?? 10,
    };

    if (editingReel) {
      onUpdateReel?.({ ...payload, id: editingReel.id });
      notify(`ریلز «${payload.storyTitleFa}» در بانک داده به‌روزرسانی شد.`, `Reel "${payload.storyTitleEn}" updated in database.`);
    } else {
      onAddReel?.(payload);
      notify(`ریلز جدید «${payload.storyTitleFa}» به بانک داده اضافه شد.`, `New reel "${payload.storyTitleEn}" added to database.`);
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
      notify('فایل پشتیبان کامل بانک داده (JSON) دانلود شد.', 'Full JSON database backup downloaded.');
    } catch {
      notify('خطا در تهیه خروجی بانک داده.', 'Failed to export full database.');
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
      notify(`${total} رکورد با موفقیت به بانک داده وارد و ادغام شد.`, `${total} records imported into database.`);
    } catch (err: any) {
      notify(err?.message || 'فایل JSON نامعتبر است.', 'Invalid database JSON file.');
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
      'تو «دانشیار» هستی، استاد و دستیار هوشمند آموزش مهندسی دانشگاهی. مفاهیم را با دقت علمی، مثال‌های شهودی روزمره، پرهیز از پیچیدگی غیرضروری و فرمول‌های استاندارد LaTeX آموزش بده.',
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
    setFormTopicsFa(c.topicsFa.join('، '));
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
      .split(/[,،]/)
      .map((t) => t.trim())
      .filter(Boolean);
    const topicsEnArr = formTopicsEn
      .split(/[,،]/)
      .map((t) => t.trim())
      .filter(Boolean);

    const payloadFields = {
      code: formCode.trim() || 'ENG-101',
      fieldId: formFieldId,
      titleFa: formTitleFa.trim() || formTitleEn.trim(),
      titleEn: formTitleEn.trim() || formTitleFa.trim(),
      credits: Number(formCredits) || 3,
      difficulty: formDifficulty,
      topicsFa: topicsFaArr.length > 0 ? topicsFaArr : editingCourse?.topicsFa || ['مبانی نظری', 'مسائل کاربردی'],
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
        `درس ${payloadFields.code} با موفقیت ویرایش و در کاتالوگ ذخیره شد.`,
        `Course ${payloadFields.code} updated cleanly.`
      );
    } else {
      onAddCourse(payloadFields);
      notify(
        `درس جدید ${payloadFields.code} به کاتالوگ اضافه شد.`,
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
        notify(`نقش ${data.user.name} به ${role} تغییر یافت.`, `Updated role for ${data.user.name} to ${role}.`);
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
          nextStatus === 'active' ? `حساب ${user.name} فعال شد.` : `حساب ${user.name} مسدود شد.`,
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
      university: 'دانشگاه صنعتی شریف',
      major: 'مهندسی کامپیوتر',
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
        notify(`اطلاعات کاربر ${data.user.name} به‌روزرسانی شد.`, `Saved profile for ${data.user.name}.`);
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
        notify(`کاربر ${user.name} حذف شد.`, `Removed user ${user.name}.`);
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
      const randBytes = new Uint8Array(12);
      crypto.getRandomValues(randBytes);
      const randomTempPass = Array.from(randBytes, (b) => b.toString(16).padStart(2, '0')).join('');
      const newRegUser = {
        id: `usr-${Date.now()}`,
        name: newUserName.trim(),
        email: newUserEmail.trim().toLowerCase(),
        password: `locked:${randomTempPass}`,
        university: 'دانشگاه صنعتی شریف',
        field: 'مهندسی کامپیوتر',
        role: newUserRole === 'Professor' ? 'professor' : newUserRole === 'Admin' ? 'admin' : 'student',
        avatarInitials: newUserName.trim().slice(0, 2).toUpperCase(),
        joinedAt: new Date().toLocaleDateString('fa-IR'),
        photoURL: avatarUrl,
        studentId,
        bio: 'کاربر ایجاد شده توسط پنل مدیریت دانشیار',
        academicLevel: 'کارشناسی',
        semester: 'ترم ۳',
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
        notify(`پروفایل و دسترسی کاربر ${data.user.name} ایجاد شد.`, `Created profile for ${data.user.name}.`);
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
          nextStatus === 'published' ? `مقاله «${art.titleFa}» منتشر شد.` : `مقاله «${art.titleFa}» به پیش‌نویس منتقل شد.`,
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
        notify('مقاله علمی با موفقیت ویرایش شد.', 'Article updated cleanly.');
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
        notify(`مقاله «${art.titleFa}» حذف شد.`, 'Article deleted.');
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
          nextStatus === 'published' ? `جزوه «${note.titleFa}» منتشر شد.` : `جزوه «${note.titleFa}» به پیش‌نویس رفت.`,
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
        notify('جزوه دانشجویی ویرایش شد.', 'Lecture note updated.');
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
        notify(`جزوه «${note.titleFa}» حذف شد.`, 'Lecture note deleted.');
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
      notify('تنظیمات هسته هوش مصنوعی و کلید API با موفقیت ذخیره شد.', 'AI Engine & API configuration saved.');
    } catch {
      // ignore
    } finally {
      setSavingAi(false);
    }
  };

  const popularCourses = [
    { name: lang === 'fa' ? 'EE-201 · مدارهای الکتریکی ۱' : 'EE-201 · Electric Circuits I', students: 482 },
    { name: lang === 'fa' ? 'MATH-201 · معادلات دیفرانسیل' : 'MATH-201 · Differential Equations', students: 439 },
    { name: lang === 'fa' ? 'CS-301 · طراحی الگوریتم‌ها' : 'CS-301 · Algorithm Design', students: 391 },
    { name: lang === 'fa' ? 'ME-204 · ترمودینامیک ۱ و ۲' : 'ME-204 · Thermodynamics', students: 318 },
  ];

  const visibleCourseCount = useMemo(
    () => courses.filter((c) => c.visible !== false).length,
    [courses]
  );

  const roleLabel = (r: AdminUser['role']) => {
    if (lang === 'en') return r;
    if (r === 'Admin') return 'مدیر سیستم';
    if (r === 'Professor') return 'استاد';
    if (r === 'Moderator') return 'ناظر علمی';
    return 'دانشجو';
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
                      {lang === 'fa' ? 'ادمیناتور دانشیار' : 'DaneshYar Adminator'}
                    </span>
                    <span className="px-1.5 py-0.5 text-[9px] font-extrabold rounded bg-sky-500/10 text-sky-600 dark:text-sky-400">
                      PRO
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {lang === 'fa' ? 'سامانه جامع کنترل و مدیریت' : 'Executive Admin Studio'}
                  </p>
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="p-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
              title={sidebarCollapsed ? 'گسترش منو' : 'جمع کردن منو'}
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
            {/* Group 1: Core / عمومی */}
            <div className="space-y-1">
              {!sidebarCollapsed && (
                <div className="px-2 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                  {lang === 'fa' ? 'هسته و آمار' : 'CORE ANALYTICS'}
                </div>
              )}
              <button
                type="button"
                onClick={() => setTab('analytics')}
                title={lang === 'fa' ? 'داشبورد تحلیلی' : 'Analytics Dashboard'}
                className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  tab === 'analytics'
                    ? 'bg-sky-50 dark:bg-sky-950/70 text-sky-600 dark:text-sky-400 shadow-xs font-bold border-s-4 border-sky-600'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center gap-2.5 truncate">
                  <BarChart3 className="w-4 h-4 shrink-0 text-sky-600 dark:text-sky-400" />
                  {!sidebarCollapsed && <span>{lang === 'fa' ? 'داشبورد تحلیلی' : 'Analytics'}</span>}
                </div>
                {!sidebarCollapsed && (
                  <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                    {lang === 'fa' ? 'زنده' : 'Live'}
                  </span>
                )}
              </button>
            </div>

            {/* Group 2: Management / مدیریت دانشگاهی */}
            <div className="space-y-1">
              {!sidebarCollapsed && (
                <div className="px-2 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                  {lang === 'fa' ? 'مدیریت دانشگاهی' : 'ACADEMIC MANAGEMENT'}
                </div>
              )}
              <button
                type="button"
                onClick={() => setTab('courses')}
                title={lang === 'fa' ? 'استودیو دروس' : 'Course Studio'}
                className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  tab === 'courses'
                    ? 'bg-sky-50 dark:bg-sky-950/70 text-sky-600 dark:text-sky-400 shadow-xs font-bold border-s-4 border-sky-600'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center gap-2.5 truncate">
                  <BookOpen className="w-4 h-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
                  {!sidebarCollapsed && <span>{lang === 'fa' ? 'استودیو دروس' : 'Course Studio'}</span>}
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
                title={lang === 'fa' ? 'استودیو دانشریلز' : 'Reels Studio'}
                className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  tab === 'reels'
                    ? 'bg-sky-50 dark:bg-sky-950/70 text-sky-600 dark:text-sky-400 shadow-xs font-bold border-s-4 border-sky-600'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center gap-2.5 truncate">
                  <Clapperboard className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />
                  {!sidebarCollapsed && <span>{lang === 'fa' ? 'استودیو دانشریلز' : 'Reels Studio'}</span>}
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
                title={lang === 'fa' ? 'محتوا و مقالات' : 'Articles & Notes'}
                className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  tab === 'content'
                    ? 'bg-sky-50 dark:bg-sky-950/70 text-sky-600 dark:text-sky-400 shadow-xs font-bold border-s-4 border-sky-600'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center gap-2.5 truncate">
                  <Newspaper className="w-4 h-4 shrink-0 text-purple-600 dark:text-purple-400" />
                  {!sidebarCollapsed && <span>{lang === 'fa' ? 'مقالات و جزوات' : 'Articles & Notes'}</span>}
                </div>
                {!sidebarCollapsed && (
                  <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-md bg-purple-500/10 text-purple-600 dark:text-purple-400 font-mono">
                    {articles.length + notes.length}
                  </span>
                )}
              </button>
            </div>

            {/* Group 3: System & Administration / سیستم و امنیت */}
            <div className="space-y-1">
              {!sidebarCollapsed && (
                <div className="px-2 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                  {lang === 'fa' ? 'سیستم و امنیت' : 'SYSTEM & USERS'}
                </div>
              )}
              <button
                type="button"
                onClick={() => setTab('users')}
                title={lang === 'fa' ? 'مدیریت کاربران' : 'User Roles'}
                className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  tab === 'users'
                    ? 'bg-sky-50 dark:bg-sky-950/70 text-sky-600 dark:text-sky-400 shadow-xs font-bold border-s-4 border-sky-600'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center gap-2.5 truncate">
                  <Users className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
                  {!sidebarCollapsed && <span>{lang === 'fa' ? 'مدیریت کاربران' : 'Users & Roles'}</span>}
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
                title={lang === 'fa' ? 'تنظیمات هوش مصنوعی' : 'AI Engine Tuning'}
                className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  tab === 'ai-tuning'
                    ? 'bg-sky-50 dark:bg-sky-950/70 text-sky-600 dark:text-sky-400 shadow-xs font-bold border-s-4 border-sky-600'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center gap-2.5 truncate">
                  <Sliders className="w-4 h-4 shrink-0 text-teal-600 dark:text-teal-400" />
                  {!sidebarCollapsed && <span>{lang === 'fa' ? 'تنظیمات AI' : 'AI Engine'}</span>}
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
                title={lang === 'fa' ? 'بانک داده و پشتیبان' : 'Database & Backup'}
                className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  tab === 'database'
                    ? 'bg-sky-50 dark:bg-sky-950/70 text-sky-600 dark:text-sky-400 shadow-xs font-bold border-s-4 border-sky-600'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center gap-2.5 truncate">
                  <Database className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  {!sidebarCollapsed && <span>{lang === 'fa' ? 'بانک داده جامع' : 'Database Studio'}</span>}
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
                <span>{lang === 'fa' ? 'خروجی بانک داده (JSON)' : 'Export Database JSON'}</span>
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
                  {currentUser?.name || 'مدیر سیستم'}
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
              title={sidebarCollapsed ? 'گسترش منو' : 'جمع کردن منو'}
            >
              <Menu className="w-4 h-4" />
            </button>
            <div>
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <span>Adminator</span>
                <span>/</span>
                <span className="font-semibold text-sky-600 dark:text-sky-400">
                  {tab === 'analytics'
                    ? lang === 'fa' ? 'داشبورد تحلیلی' : 'Analytics'
                    : tab === 'courses'
                    ? lang === 'fa' ? 'استودیو دروس' : 'Course Studio'
                    : tab === 'content'
                    ? lang === 'fa' ? 'مقالات و جزوات' : 'Content & Notes'
                    : tab === 'users'
                    ? lang === 'fa' ? 'مدیریت کاربران' : 'Users'
                    : lang === 'fa' ? 'موتور هوش مصنوعی' : 'AI Engine'}
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                {tab === 'analytics'
                  ? lang === 'fa' ? 'داشبورد جامع نظارت و تحلیل دانشیار' : 'Analytics & Real-time Metrics'
                  : tab === 'courses'
                  ? lang === 'fa' ? 'استودیوی جامع دروس و سرفصل‌ها' : 'University Courses & Curriculum Studio'
                  : tab === 'content'
                  ? lang === 'fa' ? 'میز بازبینی مقالات و جزوات دانشجویی' : 'Academic Content & Notes Moderation'
                  : tab === 'users'
                  ? lang === 'fa' ? 'کنترل کاربران، نقش‌ها و دسترسی‌ها' : 'User Management & Role Permissions'
                  : lang === 'fa' ? 'پیکربندی هسته هوش مصنوعی و پرامپت‌ها' : 'AI Core Engine & Prompt Engineering'}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>{lang === 'fa' ? 'سامانه آنلاین' : 'System Live'}</span>
            </div>

            {tab === 'courses' && (
              <button
                type="button"
                onClick={openCreateCourse}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-bold cursor-pointer shadow-sm transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>{lang === 'fa' ? 'درس جدید' : 'New Course'}</span>
              </button>
            )}

            {tab === 'users' && (
              <button
                type="button"
                onClick={openCreateUser}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-bold cursor-pointer shadow-sm transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>{lang === 'fa' ? 'کاربر جدید' : 'New User'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => exportCourseDatabaseAsJson()}
              title={lang === 'fa' ? 'دریافت خروجی JSON دیتابیس کامل' : 'Export Full JSON DB'}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-xs font-bold cursor-pointer transition-colors shadow-xs"
            >
              <Download className="w-4 h-4" />
              <span className="hidden md:inline">{lang === 'fa' ? 'خروجی JSON' : 'Export JSON'}</span>
            </button>
          </div>
        </div>

        {/* Persistent Adminator KPI Widget Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: lang === 'fa' ? 'کاربران فعال ماهانه' : 'Monthly Active Users',
              value: (overview?.metrics?.activeUsers ?? 1108).toLocaleString(lang === 'fa' ? 'fa-IR' : 'en-US'),
              sub: lang === 'fa' ? '+۱۸٪ رشد' : '+18% growth',
              icon: Users,
              iconBg: 'bg-sky-500/10 text-sky-600 dark:text-sky-400',
            },
            {
              label: lang === 'fa' ? 'دروس رسمی کاتالوگ' : 'Catalog Courses',
              value: courses.length.toLocaleString(lang === 'fa' ? 'fa-IR' : 'en-US'),
              sub: lang === 'fa' ? `${visibleCourseCount} فعال در ۱۰ دانشکده` : `${visibleCourseCount} active in 10 faculties`,
              icon: BookOpen,
              iconBg: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400',
            },
            {
              label: lang === 'fa' ? 'جزوات و مقالات علمی' : 'Notes & Articles',
              value: (notes.length + articles.length).toLocaleString(lang === 'fa' ? 'fa-IR' : 'en-US'),
              sub: lang === 'fa' ? 'تأییدشده و فعال' : 'Verified & live',
              icon: Newspaper,
              iconBg: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
            },
            {
              label: lang === 'fa' ? 'درخواست‌های هوش مصنوعی' : 'AI Query Volume',
              value: (overview?.metrics?.totalAiQueries ?? 3493).toLocaleString(lang === 'fa' ? 'fa-IR' : 'en-US'),
              sub: lang === 'fa' ? 'Gemini Pro + فاینمن' : 'Gemini Pro + Feynman',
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
                    {lang === 'fa' ? 'پربازدیدترین دروس مهندسی' : 'Most Popular Engineering Courses'}
                  </h3>
                  <div className="space-y-3.5">
                    {popularCourses.map((pc, i) => {
                      const pct = Math.round((pc.students / 500) * 100);
                      return (
                        <div key={i} className="space-y-1">
                          <div className="flex items-center justify-between text-xs sm:text-sm">
                            <span className="font-semibold text-slate-800 dark:text-slate-100">{pc.name}</span>
                            <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                              {pc.students} {lang === 'fa' ? 'دانشجو' : 'students'}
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
                    {lang === 'fa' ? 'توزیع مصرف موتورهای هوش مصنوعی' : 'AI Engine Query Volume Breakdown'}
                  </h3>
                  <div className="space-y-3.5">
                    {[
                      { label: lang === 'fa' ? 'دستیار فاینمن' : 'Feynman Explainer', val: overview?.aiQueryBreakdown?.feynman ?? 1240 },
                      { label: lang === 'fa' ? 'حل فرمول LaTeX' : 'Formula Solver', val: overview?.aiQueryBreakdown?.formulaSolver ?? 890 },
                      { label: lang === 'fa' ? 'آزمون‌ساز هوشمند' : 'Smart Quiz Simulator', val: overview?.aiQueryBreakdown?.quiz ?? 615 },
                      { label: lang === 'fa' ? 'ربات چت @دانشیار' : '@DaneshYar Chat Bot', val: overview?.aiQueryBreakdown?.chatBot ?? 430 },
                      { label: lang === 'fa' ? 'استخراج اسلاید PDF' : 'PDF Slide Extractor', val: overview?.aiQueryBreakdown?.pdfExtract ?? 318 },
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
                placeholder={lang === 'fa' ? 'جستجوی کد یا عنوان درس برای ویرایش یا حذف...' : 'Search course code or title to edit/delete...'}
                className="w-full ps-10 pe-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white/85 dark:bg-slate-900/85 text-slate-900 dark:text-white"
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => exportCourseDatabaseAsJson()}
                title={lang === 'fa' ? 'دانلود دیتابیس جامع تمام دروس دانشگاهی در فرمت JSON' : 'Download Complete Courses Database as JSON'}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-emerald-500/40 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-xs sm:text-sm font-bold cursor-pointer transition-colors shadow-sm"
              >
                <Download className="w-4 h-4" />
                <span>{lang === 'fa' ? 'خروجی بانک دروس (JSON)' : 'Export Database'}</span>
              </button>
              <button
                type="button"
                onClick={openCreateCourse}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-bold cursor-pointer shadow-sm"
              >
                <Plus className="w-4 h-4" />
                <span>{lang === 'fa' ? 'افزودن درس جدید' : 'Add New Course'}</span>
              </button>
            </div>
          </div>

          {/* Course Table */}
          <div className="glass-surface rounded-3xl overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200/80 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
              <span>
                {lang === 'fa'
                  ? `کل دروس: ${courses.length} · فعال در کاتالوگ: ${visibleCourseCount} · مخفی: ${courses.length - visibleCourseCount}`
                  : `Total: ${courses.length} · Visible: ${visibleCourseCount} · Hidden: ${courses.length - visibleCourseCount}`}
              </span>
              <span className="text-[11px] text-sky-600 dark:text-sky-400 font-medium">
                {lang === 'fa' ? 'ویرایش‌های توضیح ۵ سالگی و سوال غول امتحان فوراً در صفحه جزئیات درس اعمال می‌شوند.' : '5yo analogy & exam edits reflect immediately in course detail view.'}
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-start text-xs sm:text-sm">
                <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/70 text-slate-600 dark:text-slate-300">
                  <tr>
                    <th className="p-3.5 text-start font-semibold">{lang === 'fa' ? 'کد' : 'Code'}</th>
                    <th className="p-3.5 text-start font-semibold">{lang === 'fa' ? 'عنوان درس و سرفصل' : 'Course Title'}</th>
                    <th className="p-3.5 text-start font-semibold">{lang === 'fa' ? 'سطح و واحد' : 'Difficulty'}</th>
                    <th className="p-3.5 text-start font-semibold">{lang === 'fa' ? 'نمایش' : 'Visibility'}</th>
                    <th className="p-3.5 text-end font-semibold">{lang === 'fa' ? 'عملیات' : 'Actions'}</th>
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
                            {(lang === 'fa' ? c.topicsFa : c.topicsEn).join(' · ')}
                          </div>
                        </td>
                        <td className="p-3.5 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                          {c.difficulty === 'introductory'
                            ? lang === 'fa' ? 'پایه' : 'Intro'
                            : c.difficulty === 'intermediate'
                            ? lang === 'fa' ? 'تخصصی' : 'Interm.'
                            : lang === 'fa' ? 'پیشرفته' : 'Adv.'} · {c.credits} {lang === 'fa' ? 'واحد' : 'Cr'}
                        </td>
                        <td className="p-3.5 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => {
                              onUpdateCourse({ ...c, visible: !isVisible });
                              notify(
                                !isVisible ? `درس ${c.code} در کاتالوگ فعال شد.` : `درس ${c.code} مخفی شد.`,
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
                            <span>{isVisible ? (lang === 'fa' ? 'نمایش' : 'Visible') : (lang === 'fa' ? 'مخفی' : 'Hidden')}</span>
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
                              <span>{lang === 'fa' ? 'ویرایش' : 'Edit'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteCourse(c.id);
                                notify(`درس ${c.code} از کاتالوگ حذف شد.`, `Deleted course ${c.code}.`);
                              }}
                              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-rose-600 cursor-pointer"
                              title={lang === 'fa' ? 'حذف' : 'Delete'}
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
                      {lang === 'fa' ? 'مدیریت و بازبینی مقالات علمی' : 'Scientific Articles Moderator'}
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
                              {art.authorFa} · {art.categoryFa} · {art.readMinutes} {lang === 'fa' ? 'دقیقه' : 'min'}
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
                              ? lang === 'fa' ? 'منتشرشده' : 'Published'
                              : lang === 'fa' ? 'پیش‌نویس' : 'Draft'}
                          </button>
                        </div>

                        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-800/70">
                          <button
                            type="button"
                            onClick={() => setEditingArticle({ ...art })}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-sky-500 hover:text-sky-600 cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            <span>{lang === 'fa' ? 'ویرایش' : 'Edit'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteArticle(art)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>{lang === 'fa' ? 'حذف' : 'Delete'}</span>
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
                      {lang === 'fa' ? 'مدیریت جزوات و فرمول‌نامه‌ها' : 'Lecture Notes Moderator'}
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
                              <span className="font-mono text-sky-600 dark:text-sky-400">{note.courseCode}</span> · {note.author} · {note.university}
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
                              ? lang === 'fa' ? 'منتشرشده' : 'Published'
                              : lang === 'fa' ? 'پیش‌نویس' : 'Draft'}
                          </button>
                        </div>

                        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-800/70">
                          <button
                            type="button"
                            onClick={() => setEditingNote({ ...note })}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-sky-500 hover:text-sky-600 cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            <span>{lang === 'fa' ? 'ویرایش' : 'Edit'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteNote(note)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>{lang === 'fa' ? 'حذف' : 'Delete'}</span>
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
                placeholder={lang === 'fa' ? 'نام کاربر' : 'Full name'}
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
                <span>{lang === 'fa' ? 'افزودن کاربر' : 'Add User'}</span>
              </button>
            </form>

            <div className="glass-surface rounded-3xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-start text-xs sm:text-sm">
                  <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/70 text-slate-600 dark:text-slate-300">
                    <tr>
                      <th className="p-3.5 text-start font-semibold">{lang === 'fa' ? 'کاربر' : 'User'}</th>
                      <th className="p-3.5 text-start font-semibold">{lang === 'fa' ? 'نقش' : 'Role'}</th>
                      <th className="p-3.5 text-start font-semibold">{lang === 'fa' ? 'وضعیت' : 'Status'}</th>
                      <th className="p-3.5 text-end font-semibold">{lang === 'fa' ? 'عملیات' : 'Actions'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
                    {overview.users.map((u) => (
                      <tr key={u.id}>
                        <td className="p-3.5">
                          <div className="font-semibold text-slate-900 dark:text-white">{u.name}</div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            {u.email} · {u.university}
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
                            <span>{u.status === 'active' ? (lang === 'fa' ? 'فعال' : 'Active') : (lang === 'fa' ? 'مسدود' : 'Suspended')}</span>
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
                              <span>{lang === 'fa' ? 'ویرایش' : 'Edit'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteUser(u)}
                              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-rose-600 cursor-pointer"
                              title={lang === 'fa' ? 'حذف' : 'Delete'}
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
                {lang === 'fa' ? 'گزارش فعالیت‌های اخیر' : 'Recent Activity Logs'}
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
                    {log.action} · <span className="text-sky-600 dark:text-sky-400">{log.target}</span>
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
                {lang === 'fa' ? 'تنظیمات هسته هوش مصنوعی جمینای و سبک فاینمن' : 'Gemini AI System Prompt & Pedagogical Tuning'}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                {lang === 'fa'
                  ? 'تغییرات مستقیماً روی دستیار فاینمن، حل فرمول، ربات چت @دانشیار و رابط کلاینت اعمال می‌شوند.'
                  : 'Changes apply immediately to Feynman AI, Formula Solver, @DaneshYar bot, and client bridge.'}
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {lang === 'fa' ? 'دستورالعمل سیستمی (System Prompt)' : 'Global System Prompt'}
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
                  {lang === 'fa' ? `دما و خلاقیت (${aiConfig.temperature})` : `Temperature (${aiConfig.temperature})`}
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
                  {lang === 'fa' ? 'سبک توضیح فاینمن' : 'Explanation Style'}
                </label>
                <select
                  value={aiConfig.feynmanStyle}
                  onChange={(e) =>
                    setAiConfig((p) => ({ ...p, feynmanStyle: e.target.value as AiTuningConfig['feynmanStyle'] }))
                  }
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs sm:text-sm text-slate-900 dark:text-white"
                >
                  <option value="storytelling">{lang === 'fa' ? 'داستانی و شهودی' : 'Storytelling & Intuitive'}</option>
                  <option value="balanced">{lang === 'fa' ? 'آکادمیک متعادل' : 'Balanced Academic'}</option>
                  <option value="rigorous">{lang === 'fa' ? 'اثبات ریاضی دقیق' : 'Rigorous Mathematical'}</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {lang === 'fa' ? 'عمق استدلال' : 'Reasoning Depth'}
                </label>
                <select
                  value={aiConfig.thinkingLevel}
                  onChange={(e) =>
                    setAiConfig((p) => ({ ...p, thinkingLevel: e.target.value as AiTuningConfig['thinkingLevel'] }))
                  }
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs sm:text-sm text-slate-900 dark:text-white"
                >
                  <option value="LOW">LOW (سریع)</option>
                  <option value="MEDIUM">MEDIUM (متعادل)</option>
                  <option value="HIGH">HIGH (استنتاج عمیق)</option>
                </select>
              </div>
            </div>

            {/* Client-Side Static Override API Key Settings */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/75 dark:bg-slate-950/60 p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
                  <KeyRound className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                  <span>
                    {lang === 'fa' ? 'تنظیم کلید Gemini برای میزبانی استاتیک (اختیاری)' : 'Static Hosting Gemini Key Override (Optional)'}
                  </span>
                </label>
                <button
                  type="button"
                  onClick={() => setShowKeyText((s) => !s)}
                  className="text-[11px] font-semibold text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
                >
                  {showKeyText ? (lang === 'fa' ? 'مخفی کردن' : 'Hide') : (lang === 'fa' ? 'نمایش' : 'Show')}
                </button>
              </div>
              <input
                type={showKeyText ? 'text' : 'password'}
                dir="ltr"
                value={geminiClientKey}
                onChange={(e) => setGeminiClientKey(e.target.value)}
                placeholder="AIza... (خالی = استفاده از کلید امن سرور)"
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
                <span>{lang === 'fa' ? 'ذخیره و اعمال تنظیمات' : 'Save & Apply AI Config'}</span>
              </button>
            </div>
          </form>

          {/* Server Metrics & System Status Panel */}
          <div className="lg:col-span-5 glass-surface rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Server className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {lang === 'fa' ? 'وضعیت سرور و متریک‌های سیستم' : 'Server Metrics & Runtime'}
                </h3>
              </div>
              <button
                type="button"
                onClick={loadAdminOverview}
                className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
              >
                {lang === 'fa' ? 'بروزرسانی' : 'Refresh'}
              </button>
            </div>

            <div className="divide-y divide-slate-200/70 dark:divide-slate-800/70 text-xs sm:text-sm">
              {[
                {
                  label: lang === 'fa' ? 'سرویس هسته AI' : 'AI Core Runtime',
                  val: 'Express + Gemini SDK',
                },
                {
                  label: lang === 'fa' ? 'دروس فعال / کل کاتالوگ' : 'Visible / Total Courses',
                  val: `${visibleCourseCount} / ${courses.length}`,
                },
                {
                  label: lang === 'fa' ? 'کل درخواست‌های پردازش‌شده AI' : 'Total AI Queries',
                  val: String(overview?.metrics?.totalAiQueries ?? 0),
                },
                {
                  label: lang === 'fa' ? 'تعداد کاربران ثبت‌شده' : 'Registered Users',
                  val: String(overview?.metrics?.totalRegisteredUsers ?? 0),
                },
                {
                  label: lang === 'fa' ? 'سطح استنتاج فعال' : 'Active Thinking Level',
                  val: `${aiConfig.thinkingLevel} · T=${aiConfig.temperature}`,
                },
                {
                  label: lang === 'fa' ? 'اپراتور نشست فعلی' : 'Current Session Operator',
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
      {/* TAB: REELS STUDIO (مدیریت کامل ریلزها در بانک داده)                   */}
      {/* ===================================================================== */}
      {tab === 'reels' && (
        <div className="space-y-5">
          <div className="glass-surface rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Clapperboard className="w-5 h-5 text-rose-600 dark:text-rose-400" />
                <span>{lang === 'fa' ? 'استودیوی مدیریت دانشریلز' : 'DaneshReels Studio'}</span>
                <span className="px-2 py-0.5 text-xs rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 font-mono">
                  {reels.length}
                </span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {lang === 'fa'
                  ? 'افزودن، ویرایش و حذف ریزآموزش‌های ۳۰ ثانیه‌ای با ذخیره مستقیم در بانک داده.'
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
                  placeholder={lang === 'fa' ? 'جستجوی ریلز یا کد درس...' : 'Search reels...'}
                  className="ps-8 pe-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
                />
              </div>
              <button
                type="button"
                onClick={openCreateReel}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer shadow-sm"
              >
                <Plus className="w-4 h-4" />
                <span>{lang === 'fa' ? 'افزودن ریلز جدید' : 'New Reel'}</span>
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
                    <span className="font-mono">❤️ {reel.likes} · 🔖 {reel.saves}</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditReel(reel)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400 hover:bg-sky-500/20 font-semibold cursor-pointer"
                      >
                        <Pencil className="w-3 h-3" />
                        <span>{lang === 'fa' ? 'ویرایش' : 'Edit'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteReel?.(reel.id);
                          notify(`ریلز «${reel.storyTitleFa}» حذف شد.`, 'Reel deleted from database.');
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
      {/* TAB: DATABASE STUDIO (مدیریت بانک داده، بکاپ، بازیابی و اعلان سراسری)  */}
      {/* ===================================================================== */}
      {tab === 'database' && (
        <div className="space-y-6">
          {/* Database Header & Backup Controls */}
          <div className="glass-surface rounded-3xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Database className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <span>{lang === 'fa' ? 'مرکز مدیریت بانک داده (DaneshYarDB)' : 'DaneshYarDB Database Studio'}</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {lang === 'fa'
                  ? 'مشاهده جداول واقعی IndexedDB، جستجوی رکوردها، خروجی کامل JSON، بازیابی بکاپ و اعلان سراسری.'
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
                <span>{lang === 'fa' ? 'بروزرسانی جداول' : 'Refresh'}</span>
              </button>
              <button
                type="button"
                onClick={handleExportFullBackup}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer shadow-sm"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{lang === 'fa' ? 'دانلود بکاپ کامل (.json)' : 'Export Full Backup'}</span>
              </button>
              <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold cursor-pointer shadow-sm">
                <Upload className="w-3.5 h-3.5" />
                <span>{lang === 'fa' ? 'بازیابی / ایمپورت JSON' : 'Import Backup'}</span>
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
                  {lang === 'fa' ? 'اطلاعیه سراسری بالای سایت (ذخیره در بانک داده)' : 'Global Site Announcement Banner'}
                </h4>
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={annActive}
                  onChange={(e) => setAnnActive(e.target.checked)}
                  className="rounded accent-sky-600"
                />
                <span>{lang === 'fa' ? 'نمایش فعال در سایت' : 'Active Banner'}</span>
              </label>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input
                type="text"
                value={annTextFa}
                onChange={(e) => setAnnTextFa(e.target.value)}
                placeholder={lang === 'fa' ? 'متن فارسی اطلاعیه...' : 'Announcement text (FA)...'}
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
                  <option value="info">{lang === 'fa' ? 'اطلاع‌رسانی (آبی)' : 'Info'}</option>
                  <option value="success">{lang === 'fa' ? 'موفقیت / خبر خوب (سبز)' : 'Success'}</option>
                  <option value="warning">{lang === 'fa' ? 'هشدار مهم (نارنجی)' : 'Warning'}</option>
                </select>
                <button
                  type="button"
                  onClick={() => {
                    onSaveAnnouncement?.({ active: annActive, textFa: annTextFa, textEn: annTextEn, type: annType });
                    notify('اطلاعیه سراسری در بانک داده ذخیره شد.', 'Global announcement saved to database.');
                  }}
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer shrink-0"
                >
                  {lang === 'fa' ? 'انتشار' : 'Save'}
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
                  placeholder={lang === 'fa' ? 'فیلتر رکوردهای جدول...' : 'Filter records...'}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
                />
                <button
                  type="button"
                  onClick={async () => {
                    await dbClearStore(selectedStore);
                    await onDatabaseRestored?.();
                    await refreshDatabaseView(selectedStore);
                    notify(`جدول ${selectedStore} پاکسازی شد.`, `Store ${selectedStore} cleared.`);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 text-xs font-bold cursor-pointer"
                >
                  {lang === 'fa' ? 'پاکسازی جدول' : 'Clear Store'}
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
                          notify('رکورد حذف شد.', 'Record deleted.');
                        }}
                        className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-500/10 cursor-pointer shrink-0"
                        title={lang === 'fa' ? 'حذف رکورد' : 'Delete record'}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              {storeRows.length === 0 && (
                <div className="py-10 text-center text-xs text-slate-500">
                  {lang === 'fa' ? 'هیچ رکوردی در این جدول ثبت نشده است.' : 'No records found in this table.'}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      </main>

      {/* ===================================================================== */}
      {/* MODAL 1: Course Editor Modal ('ویرایش / افزودن درس')                  */}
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
                    ? lang === 'fa' ? `ویرایش درس ${editingCourse.code}` : `Edit Course ${editingCourse.code}`
                    : lang === 'fa' ? 'ویرایش / افزودن درس جدید' : 'Add New Course'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {lang === 'fa'
                    ? 'تمام مشخصات، سرفصل، فرمول LaTeX، توضیح ۵ سالگی و غول امتحان را مدیریت کنید.'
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
                  {lang === 'fa' ? 'کد درس' : 'Code'}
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
                  {lang === 'fa' ? 'دانشکده / گرایش' : 'Department / Field'}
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
                  {lang === 'fa' ? 'سطح دشواری' : 'Difficulty'}
                </label>
                <select
                  value={formDifficulty}
                  onChange={(e) => setFormDifficulty(e.target.value as DifficultyLevel)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
                >
                  <option value="introductory">{lang === 'fa' ? 'پایه' : 'Introductory'}</option>
                  <option value="intermediate">{lang === 'fa' ? 'تخصصی' : 'Intermediate'}</option>
                  <option value="advanced">{lang === 'fa' ? 'پیشرفته' : 'Advanced'}</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  {lang === 'fa' ? 'تعداد واحد' : 'Credits'}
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
                  {lang === 'fa' ? 'عنوان فارسی درس' : 'Course Title (FA)'}
                </label>
                <input
                  type="text"
                  required
                  value={formTitleFa}
                  onChange={(e) => setFormTitleFa(e.target.value)}
                  placeholder="مثال: کنترل خطی مدرن"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  {lang === 'fa' ? 'عنوان انگلیسی درس' : 'Course Title (EN)'}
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
                  {lang === 'fa' ? 'سرفصل‌های فارسی (جداشده با ویرگول)' : 'Syllabus Topics (FA)'}
                </label>
                <input
                  type="text"
                  value={formTopicsFa}
                  onChange={(e) => setFormTopicsFa(e.target.value)}
                  placeholder="تبدیل لاپلاس، مکان هندسی ریشه‌ها، نمودار بود"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  {lang === 'fa' ? 'سرفصل‌های انگلیسی (جداشده با کاما)' : 'Syllabus Topics (EN)'}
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
                {lang === 'fa' ? 'فرمول کلیدی درس (LaTeX)' : 'Key Governing Formula (LaTeX)'}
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
                <span>{lang === 'fa' ? 'توضیح ۵ سالگی فاینمن (اختیاری — جایگزین متن پیش‌فرض)' : 'Feynman 5-Year-Old Analogy Override'}</span>
              </label>
              <textarea
                rows={2}
                value={formFeynmanFa}
                onChange={(e) => setFormFeynmanFa(e.target.value)}
                placeholder={lang === 'fa' ? 'مثال کودکانه و ملموس برای درک هسته اصلی درس...' : 'Simple toy/everyday analogy for a 5-year-old...'}
                className="w-full rounded-xl border border-amber-200 dark:border-amber-800/60 bg-white dark:bg-slate-950 p-3 text-sm text-slate-900 dark:text-white"
              />
            </div>

            <div className="rounded-2xl bg-rose-50/60 dark:bg-rose-950/20 border border-rose-200/80 dark:border-rose-800/50 p-4 space-y-3">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-700 dark:text-rose-300">
                <Swords className="w-4 h-4" />
                <span>{lang === 'fa' ? 'چالش سخت‌ترین سوال امتحان (غول مرحله آخر)' : 'Hardest Exam Challenge Override'}</span>
              </div>
              <textarea
                rows={2}
                value={formExamQuestionFa}
                onChange={(e) => setFormExamQuestionFa(e.target.value)}
                placeholder={lang === 'fa' ? 'صورت سخت‌ترین سوال امتحانی یا المپیادی درس...' : 'Hardest exam problem statement...'}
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
                placeholder={lang === 'fa' ? 'راهبرد حل تشریحی و دام امتحانی...' : 'Key solution strategy & trap warning...'}
                className="w-full rounded-xl border border-rose-200 dark:border-rose-800/60 bg-white dark:bg-slate-950 p-3 text-xs sm:text-sm text-slate-900 dark:text-white"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCourseModal(false)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                {lang === 'fa' ? 'انصراف' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-bold cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{editingCourse ? (lang === 'fa' ? 'ذخیره تغییرات درس' : 'Save Course Changes') : (lang === 'fa' ? 'افزودن به کاتالوگ' : 'Create Course')}</span>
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
                {lang === 'fa' ? 'ویرایش مشخصات کاربر' : 'Edit User Profile'}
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
                placeholder={lang === 'fa' ? 'نام و نام خانوادگی' : 'Full Name'}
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
                  placeholder={lang === 'fa' ? 'دانشگاه' : 'University'}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
                />
                <input
                  type="text"
                  value={editingUser.major}
                  onChange={(e) => setEditingUser({ ...editingUser, major: e.target.value })}
                  placeholder={lang === 'fa' ? 'رشته' : 'Major'}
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
                  <option value="active">{lang === 'fa' ? 'فعال' : 'Active'}</option>
                  <option value="suspended">{lang === 'fa' ? 'مسدود' : 'Suspended'}</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
              >
                {lang === 'fa' ? 'انصراف' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-bold cursor-pointer"
              >
                {lang === 'fa' ? 'ذخیره اطلاعات' : 'Save User'}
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
                {lang === 'fa' ? 'ویرایش و بازبینی مقاله علمی' : 'Moderate & Edit Article'}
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
                <option value="introductory">{lang === 'fa' ? 'پایه' : 'Introductory'}</option>
                <option value="intermediate">{lang === 'fa' ? 'تخصصی' : 'Intermediate'}</option>
                <option value="advanced">{lang === 'fa' ? 'پیشرفته' : 'Advanced'}</option>
              </select>
              <select
                value={editingArticle.status || 'published'}
                onChange={(e) => setEditingArticle({ ...editingArticle, status: e.target.value as 'published' | 'draft' })}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
              >
                <option value="published">{lang === 'fa' ? 'منتشرشده' : 'Published'}</option>
                <option value="draft">{lang === 'fa' ? 'پیش‌نویس' : 'Draft'}</option>
              </select>
            </div>
            <input
              type="text"
              value={editingArticle.excerptFa}
              onChange={(e) => setEditingArticle({ ...editingArticle, excerptFa: e.target.value })}
              placeholder={lang === 'fa' ? 'چکیده مقاله' : 'Excerpt'}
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
                {lang === 'fa' ? 'انصراف' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-bold cursor-pointer"
              >
                {lang === 'fa' ? 'ذخیره مقاله' : 'Save Article'}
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
                {lang === 'fa' ? 'ویرایش جزوه دانشجویی' : 'Edit Lecture Note'}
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
                <option value="published">{lang === 'fa' ? 'منتشرشده' : 'Published'}</option>
                <option value="draft">{lang === 'fa' ? 'پیش‌نویس' : 'Draft'}</option>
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
                {lang === 'fa' ? 'انصراف' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-bold cursor-pointer"
              >
                {lang === 'fa' ? 'ذخیره جزوه' : 'Save Note'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 5: Reel Editor Modal ('افزودن / ویرایش دانشریلز')               */}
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
                  ? lang === 'fa' ? `ویرایش ریلز ${editingReel.courseCode}` : `Edit Reel ${editingReel.courseCode}`
                  : lang === 'fa' ? 'افزودن ریلز جدید به بانک داده' : 'Add New Reel to Database'}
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
                placeholder={lang === 'fa' ? 'عنوان کوتاه استوری (فارسی)' : 'Short Story Title (FA)'}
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
                placeholder={lang === 'fa' ? 'عنوان کامل ریلز (فارسی)' : 'Full Reel Title (FA)'}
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
                placeholder={lang === 'fa' ? 'نکات کلیدی فاینمن (هر خط یک نکته)' : 'Feynman bullets FA (one per line)'}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-xs text-slate-900 dark:text-white"
              />
              <textarea
                rows={3}
                value={reelNarrationFa}
                onChange={(e) => setReelNarrationFa(e.target.value)}
                placeholder={lang === 'fa' ? 'متن نریشن ۳۰ ثانیه‌ای ریلز...' : '30s narration script (FA)...'}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-xs text-slate-900 dark:text-white"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowReelModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
              >
                {lang === 'fa' ? 'انصراف' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs sm:text-sm font-bold cursor-pointer"
              >
                {lang === 'fa' ? 'ذخیره در بانک داده' : 'Save Reel'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
