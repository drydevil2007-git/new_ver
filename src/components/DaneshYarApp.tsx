'use client';
import React, { Suspense, lazy, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Languages,
  Moon,
  Sun,
  Home,
  BookOpen,
  Sparkles,
  Layers,
  Landmark,
  Crown,
  UserCheck,
  LogOut,
  CheckCircle2,
  X,
  ArrowLeft,
  ArrowRight,
} from 'lucide-react';
import { Header } from '@/components/Header';
import { OverviewHero } from '@/components/OverviewHero';
import type { LabTab } from '@/components/AiEngineeringLab';
import type { DeckTab } from '@/components/StudyDeckHub';
import type { CourseDetailTab } from '@/components/CourseDetailModal';
import { loadCourseDatabase } from '@/lib/courseDatabase';
import {
  dbSeedOrMerge,
  dbPut,
  dbDelete,
  dbPutMany,
  dbGetSetting,
  dbSetSetting,
} from '@/lib/database';
import { ENGINEERING_COURSES } from '@/data/coursesData';
import { DANESH_REELS, buildReelForCourse } from '@/data/reelsAndCourseDetails';
import {
  CourseItem,
  Lang,
  LeitnerCard,
  NavSection,
  ReelLesson,
  Theme,
  UserSession,
} from '@/types/app';

const ExamSprintHub = lazy(() => import('@/components/ExamSprintHub').then((m) => ({ default: m.ExamSprintHub })));
const CoursesAndMindMap = lazy(() => import('@/components/CoursesAndMindMap').then((m) => ({ default: m.CoursesAndMindMap })));
const AiEngineeringLab = lazy(() => import('@/components/AiEngineeringLab').then((m) => ({ default: m.AiEngineeringLab })));
const StudyDeckHub = lazy(() => import('@/components/StudyDeckHub').then((m) => ({ default: m.StudyDeckHub })));
const StudyRoomsAndTools = lazy(() => import('@/components/StudyRoomsAndTools').then((m) => ({ default: m.StudyRoomsAndTools })));
const CommunityAndNotes = lazy(() => import('@/components/CommunityAndNotes').then((m) => ({ default: m.CommunityAndNotes })));
const CampusVoiceHub = lazy(() => import('@/components/CampusVoiceHub').then((m) => ({ default: m.CampusVoiceHub })));
const ArticlesHub = lazy(() => import('@/components/ArticlesHub').then((m) => ({ default: m.ArticlesHub })));
const AdminPanel = lazy(() => import('@/components/AdminPanel').then((m) => ({ default: m.AdminPanel })));
const DaneshReelsModal = lazy(() => import('@/components/DaneshReelsModal').then((m) => ({ default: m.DaneshReelsModal })));
const CourseDetailModal = lazy(() => import('@/components/CourseDetailModal').then((m) => ({ default: m.CourseDetailModal })));
const AuthModal = lazy(() => import('@/components/AuthModal').then((m) => ({ default: m.AuthModal })));
const ProfileModal = lazy(() => import('@/components/ProfileModal').then((m) => ({ default: m.ProfileModal })));
const CreatorProfileModal = lazy(() => import('@/components/CreatorProfileModal').then((m) => ({ default: m.CreatorProfileModal })));

let apiBridgePromise: Promise<typeof import('@/lib/apiBridge')> | null = null;

function ensureApiBridge() {
  if (!apiBridgePromise) {
    apiBridgePromise = import('@/lib/apiBridge').catch((error) => {
      apiBridgePromise = null;
      throw error;
    });
  }
  return apiBridgePromise;
}

const INITIAL_FLASHCARDS: LeitnerCard[] = [
  {
    id: 'lc-1',
    front: 'شرط پایداری BIBO برای یک سیستم LTI پیوسته در صفحه مختلط s چیست؟',
    back: 'تمام قطب‌های تابع تبدیل سیستم (ریشه‌های مخرج) باید اکیداً در نیم‌صفحه چپ محور موهومی (Re(s) < 0) قرار داشته باشند.',
    formulaLatex: '\\text{Re}(p_k) < 0 \\quad \\forall k',
    hint: 'جایی که پاسخ ضربه به صفر میل می‌کند',
    deck: 'EE-341 · سیستم‌های کنترل',
    box: 2,
    lastReviewedAt: Date.now(),
    reviewCount: 2,
  },
  {
    id: 'lc-2',
    front: 'قضیه دیورژانس گاوس چه رابطه‌ای بین شار سطحی و انتگرال حجمی برقرار می‌کند؟',
    back: 'شار خروجی میدان برداری F از یک سطح بسته برابر است با انتگرال سه‌گانه دیورژانس F روی حجم محصور.',
    formulaLatex: '\\oiint_{\\partial V} \\mathbf{F}\\cdot d\\mathbf{S} = \\iiint_V (\\nabla \\cdot \\mathbf{F})\\,dV',
    hint: 'تعمیم قضیه اساسی حسابان به سه‌بعد',
    deck: 'MATH-102 · ریاضی عمومی ۲',
    box: 1,
    lastReviewedAt: Date.now(),
    reviewCount: 0,
  },
  {
    id: 'lc-3',
    front: 'شرط میرایی بحرانی (Critical Damping) در مدار RLC سری چیست؟',
    back: 'وقتی ضریب میرایی α برابر فرکانس تشدید طبیعی ω₀ باشد، سیستم بدون نوسان در سریع‌ترین زمان به حالت ماندگار می‌رسد.',
    formulaLatex: '\\alpha = \\frac{R}{2L} = \\omega_0 = \\frac{1}{\\sqrt{LC}}',
    hint: 'دو ریشه حقیقی برابر در معادله مشخصه',
    deck: 'EE-201 · مدارهای الکتریکی ۱',
    box: 1,
    lastReviewedAt: Date.now(),
    reviewCount: 1,
  },
  {
    id: 'lc-4',
    front: 'پیچیدگی زمانی جستجوی کوتاه‌ترین مسیر با الگوریتم دایکسترا (با Binary Heap) چقدر است؟',
    back: 'به ازای V راس و E یال با وزن غیرمنفی، پیچیدگی زمانی برابر با O((V + E) log V) است.',
    formulaLatex: 'T(V,E) = O((V + E)\\log V)',
    hint: 'هر یال حداکثر یک عملیات Decrease-Key دارد',
    deck: 'CS-301 · طراحی الگوریتم‌ها',
    box: 3,
    lastReviewedAt: Date.now(),
    reviewCount: 4,
  },
];

export default function App() {
  const [lang, setLang] = useState<Lang>('fa');
  const [theme, setTheme] = useState<Theme>('light');
  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [sectionHistory, setSectionHistory] = useState<NavSection[]>([]);

  // Deep-link states across sections
  const [labTab, setLabTab] = useState<LabTab>('solver');
  const [deckTab, setDeckTab] = useState<DeckTab>('flashcards');
  const [feynmanTopicSeed, setFeynmanTopicSeed] = useState<string | undefined>(undefined);
  const [quizTopicSeed, setQuizTopicSeed] = useState<string | undefined>(undefined);
  const [flashcardTopicSeed, setFlashcardTopicSeed] = useState<string | undefined>(undefined);

  // Stateful Reels Catalog (persisted in DaneshYarDB IndexedDB)
  const [reels, setReels] = useState<ReelLesson[]>(DANESH_REELS);

  // Global Platform Announcement Banner (configurable from Admin Panel)
  const [announcement, setAnnouncement] = useState<{
    active: boolean;
    textFa: string;
    textEn: string;
    type: 'info' | 'warning' | 'success';
  }>({ active: false, textFa: '', textEn: '', type: 'info' });
  const [announcementDismissed, setAnnouncementDismissed] = useState(false);

  // DaneshReels & Rich Course Detail Modal states
  const [reelsState, setReelsState] = useState<{
    open: boolean;
    reels: ReelLesson[];
    initialIndex: number;
  }>({ open: false, reels: DANESH_REELS, initialIndex: 0 });

  const [viewedReelIds, setViewedReelIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('daneshyar_viewed_reels');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [detailModal, setDetailModal] = useState<{
    course: CourseItem;
    initialTab?: CourseDetailTab;
  } | null>(null);

  // Persistent User Authentication Session + Auth Modal + Toast
  const [user, setUser] = useState<UserSession | null>(() => {
    try {
      const saved = localStorage.getItem('daneshyar_user_session_v1');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [creatorProfileOpen, setCreatorProfileOpen] = useState(() =>
    typeof window !== 'undefined' && window.location.hash === '#profile/dry_devil'
  );

  useEffect(() => {
    const onHashChange = () => {
      if (window.location.hash === '#profile/dry_devil') {
        setCreatorProfileOpen(true);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null);

  const showToast = (message: string) => {
    const id = Date.now();
    setToast({ id, message });
    setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3600);
  };

  const navigateToSection = (section: NavSection) => {
    if (section === activeSection) return;
    setSectionHistory((history) => [...history, activeSection].slice(-20));
    if (section === 'overview') {
      setActiveSection(section);
      return;
    }
    void ensureApiBridge().catch(() => null).then(() => setActiveSection(section));
  };

  const navigateBack = () => {
    const previousSection = sectionHistory[sectionHistory.length - 1] ?? 'overview';
    setSectionHistory((history) => history.slice(0, -1));
    setActiveSection(previousSection);
  };

  const openAuthModal = () => {
    void ensureApiBridge().catch(() => null).then(() => setAuthModalOpen(true));
  };

  const openProfileModal = () => {
    void ensureApiBridge().catch(() => null).then(() => setProfileModalOpen(true));
  };

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem('daneshyar_user_session_v1', JSON.stringify(user));
      } else {
        localStorage.removeItem('daneshyar_user_session_v1');
      }
    } catch {
      // ignore storage errors
    }
  }, [user]);

  const handleLoginSuccess = (nextUser: UserSession, isNewRegistration = false) => {
    setUser(nextUser);
    if (isNewRegistration) {
      showToast(
        lang === 'fa'
          ? `🎉 پروفایل کاربری ${nextUser.name} با موفقیت ساخته شد! خوش آمدید.`
          : `🎉 User profile created for ${nextUser.name}! Welcome.`
      );
      setProfileModalOpen(true);
    } else if (nextUser.role === 'admin') {
      showToast(
        lang === 'fa'
          ? `👑 ورود مدیر ارشد سیستم (${nextUser.email}) فعال شد.`
          : `👑 Signed in as Super Admin (${nextUser.email}).`
      );
    } else {
      showToast(
        lang === 'fa'
          ? `خوش آمدید، ${nextUser.name}`
          : `Welcome back, ${nextUser.name}`
      );
    }
  };

  // Complete any pending Google Redirect sign-in on boot
  useEffect(() => {
    import('@/lib/googleAuth')
      .then(({ completeGoogleRedirectSignIn }) => completeGoogleRedirectSignIn())
      .then(async (gUser) => {
        if (!gUser) return;
        const email = gUser.email.toLowerCase();
        // Admin role must come from Firebase Custom Claims / server verification, never hardcoded emails
        let isAdmin = false;
        try {
          const { getAuth } = await import('firebase/auth');
          const tokenRes = await getAuth().currentUser?.getIdTokenResult();
          isAdmin = tokenRes?.claims?.admin === true;
        } catch {
          isAdmin = false;
        }
        const initials = (gUser.name || email).trim().slice(0, 2).toUpperCase();
        handleLoginSuccess(
          {
            id: `${isAdmin ? 'admin' : 'google'}-${gUser.uid}`,
            name: gUser.name,
            email,
            university: lang === 'fa' ? 'دانشگاه صنعتی شریف' : 'Sharif University',
            field: isAdmin ? (lang === 'fa' ? 'مدیریت ارشد سیستم' : 'System Administration') : (lang === 'fa' ? 'مهندسی و علوم پایه' : 'Engineering'),
            role: isAdmin ? 'admin' : 'student',
            avatarInitials: initials,
            joinedAt: new Date().toLocaleDateString(lang === 'fa' ? 'fa-IR' : 'en-US'),
            photoURL: gUser.photoURL,
          },
          false
        );
      })
      .catch(() => {});
  }, []);

  // Hydrate courses with 3D examples and expanded database metadata from /data/courses_database.json
  useEffect(() => {
    loadCourseDatabase()
      .then((db) => {
        if (!Array.isArray(db?.courses) || db.courses.length === 0) return;
        const byCode = new Map(db.courses.map((c: any) => [c.code, c]));
        setCourses((prev) =>
          prev.map((c) => {
            const match: any = byCode.get(c.code);
            if (!match) return c;
            return {
              ...c,
              model3d: match.model3d || c.model3d,
              example3d: match.example3d || c.example3d,
            };
          })
        );
      })
      .catch(() => {});
  }, []);

  const handleLogout = () => {
    const prevName = user?.name;
    void import('@/lib/googleAuth').then(({ signOutGoogle }) => signOutGoogle()).catch(() => {});
    setUser(null);
    if (activeSection === 'admin') {
      setActiveSection('overview');
    }
    showToast(
      lang === 'fa'
        ? `با موفقیت از حساب ${prevName || ''} خارج شدید.`
        : `Signed out cleanly.`
    );
  };

  const handleUpdateUser = (updatedUser: UserSession) => {
    setUser(updatedUser);
    dbPut('users', updatedUser).catch(() => {});
    try {
      const raw = localStorage.getItem('daneshyar_registered_users_v1');
      if (raw) {
        const list = JSON.parse(raw);
        const nextList = list.map((u: any) =>
          u.email.toLowerCase() === updatedUser.email.toLowerCase()
            ? { ...u, ...updatedUser }
            : u
        );
        localStorage.setItem('daneshyar_registered_users_v1', JSON.stringify(nextList));
      }
    } catch {
      // ignore
    }

    fetch('/api/admin/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: updatedUser.name,
        email: updatedUser.email,
        university: updatedUser.university,
        major: updatedUser.field,
        role: updatedUser.role === 'professor' ? 'Professor' : updatedUser.role === 'admin' ? 'Admin' : 'Student',
        photoURL: updatedUser.photoURL,
        studentId: updatedUser.studentId,
      }),
    }).catch(() => {});

    showToast(
      lang === 'fa'
        ? `پروفایل و شناسه کاربری ${updatedUser.name} با موفقیت به‌روزرسانی شد.`
        : `Profile and avatar updated for ${updatedUser.name}`
    );
  };

  // Stateful Courses Catalog (synchronized with Admin Panel CRUD & auto-merged with new built-in disciplines)
  const [courses, setCourses] = useState<CourseItem[]>(() => {
    try {
      const saved = localStorage.getItem('daneshyar_courses_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const existingIds = new Set(parsed.map((c: CourseItem) => c.id));
          const existingCodes = new Set(parsed.map((c: CourseItem) => c.code));
          const missingDefaults = ENGINEERING_COURSES.filter(
            (c) => !existingIds.has(c.id) && !existingCodes.has(c.code)
          );
          return missingDefaults.length > 0 ? [...parsed, ...missingDefaults] : parsed;
        }
      }
    } catch {
      // fallback
    }
    return ENGINEERING_COURSES;
  });

  useEffect(() => {
    try {
      localStorage.setItem('daneshyar_courses_v1', JSON.stringify(courses));
    } catch {
      // ignore storage quota errors
    }
  }, [courses]);

  // Handle SEO deep links from Google / URL query params (?course=MATH-101 or ?course=course-1)
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const courseQuery = params.get('course');
      if (courseQuery && courses.length > 0) {
        const q = courseQuery.trim().toLowerCase();
        const match = courses.find(
          (c) => (c.code && c.code.toLowerCase() === q) || (c.id && c.id.toLowerCase() === q)
        );
        if (match) {
          setDetailModal({ course: match });
        }
      }
    } catch {
      // ignore
    }
  }, [courses]);

  const handleAddCourse = (course: Omit<CourseItem, 'id'>) => {
    const newCourse: CourseItem = {
      ...course,
      id: `crs-${Date.now()}`,
    };
    setCourses((prev) => [newCourse, ...prev]);
    dbPut('courses', newCourse).catch(() => {});
  };

  const handleUpdateCourse = (updated: CourseItem) => {
    setCourses((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    dbPut('courses', updated).catch(() => {});
  };

  const handleDeleteCourse = (courseId: string) => {
    setCourses((prev) => prev.filter((c) => c.id !== courseId));
    dbDelete('courses', courseId).catch(() => {});
  };

  // Reels Database CRUD handlers
  const handleAddReel = (reel: Omit<ReelLesson, 'id'>) => {
    const newReel: ReelLesson = {
      ...reel,
      id: `reel-${Date.now()}`,
    };
    setReels((prev) => [newReel, ...prev]);
    dbPut('reels', newReel).catch(() => {});
  };

  const handleUpdateReel = (updated: ReelLesson) => {
    setReels((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
    dbPut('reels', updated).catch(() => {});
  };

  const handleDeleteReel = (reelId: string) => {
    setReels((prev) => prev.filter((r) => r.id !== reelId));
    dbDelete('reels', reelId).catch(() => {});
  };

  const handleSaveAnnouncement = (next: {
    active: boolean;
    textFa: string;
    textEn: string;
    type: 'info' | 'warning' | 'success';
  }) => {
    setAnnouncement(next);
    setAnnouncementDismissed(false);
    dbSetSetting('announcement', next).catch(() => {});
  };

  const reloadDatabaseState = async () => {
    try {
      const [dbReels, dbCourses, dbCards, dbAnnouncement] = await Promise.all([
        dbSeedOrMerge<ReelLesson>('reels', DANESH_REELS),
        dbSeedOrMerge<CourseItem>('courses', ENGINEERING_COURSES),
        dbSeedOrMerge<LeitnerCard>('flashcards', INITIAL_FLASHCARDS),
        dbGetSetting('announcement', { active: false, textFa: '', textEn: '', type: 'info' as const }),
      ]);
      if (dbReels.length > 0) setReels(dbReels);
      if (dbCourses.length > 0) setCourses(dbCourses);
      if (dbCards.length > 0) setCards(dbCards);
      setAnnouncement(dbAnnouncement);
    } catch {
      // fallback silently to in-memory defaults
    }
  };

  useEffect(() => {
    reloadDatabaseState();
  }, []);

  // Persistent Leitner Box Cards
  const [cards, setCards] = useState<LeitnerCard[]>(() => {
    try {
      const saved = localStorage.getItem('daneshyar_leitner_cards');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // fallback
    }
    return INITIAL_FLASHCARDS;
  });

  useEffect(() => {
    try {
      localStorage.setItem('daneshyar_leitner_cards', JSON.stringify(cards));
    } catch {
      // ignore storage errors
    }
  }, [cards]);

  // Sync HTML dir, lang, and .dark class cleanly
  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = lang === 'fa' ? 'rtl' : 'ltr';
  }, [lang]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.remove('dark');
      root.classList.add('light');
    }
  }, [theme]);

  const handlePromoteCard = (cardId: string) => {
    setCards((prev) =>
      prev.map((c) => {
        if (c.id !== cardId) return c;
        const next: LeitnerCard = {
          ...c,
          box: Math.min(5, c.box + 1) as 1 | 2 | 3 | 4 | 5,
          lastReviewedAt: Date.now(),
          reviewCount: c.reviewCount + 1,
        };
        dbPut('flashcards', next).catch(() => {});
        return next;
      })
    );
  };

  const handleResetCard = (cardId: string) => {
    setCards((prev) =>
      prev.map((c) => {
        if (c.id !== cardId) return c;
        const next: LeitnerCard = {
          ...c,
          box: 1,
          lastReviewedAt: Date.now(),
          reviewCount: c.reviewCount + 1,
        };
        dbPut('flashcards', next).catch(() => {});
        return next;
      })
    );
  };

  const handleAddCards = (
    incoming: Omit<LeitnerCard, 'id' | 'box' | 'lastReviewedAt' | 'reviewCount'>[]
  ) => {
    const created: LeitnerCard[] = incoming.map((item, idx) => ({
      ...item,
      id: `lc-${Date.now()}-${idx}`,
      box: 1,
      lastReviewedAt: Date.now(),
      reviewCount: 0,
    }));
    setCards((prev) => [...created, ...prev]);
    dbPutMany('flashcards', created).catch(() => {});
  };

  const jumpToFeynman = (topic: string) => {
    setFeynmanTopicSeed(topic);
    setLabTab('feynman');
    navigateToSection('ai-lab');
  };

  const jumpToQuiz = (topic: string) => {
    setQuizTopicSeed(topic);
    setDeckTab('quiz');
    navigateToSection('study-deck');
  };

  const jumpToFlashcards = (topic: string) => {
    setFlashcardTopicSeed(topic);
    setDeckTab('flashcards');
    navigateToSection('study-deck');
  };

  const handleOpenStoryReel = (startIndex: number) => {
    void ensureApiBridge().catch(() => null).then(() => {
      setReelsState({ open: true, reels, initialIndex: startIndex });
    });
  };

  const handleWatchCourseReel = (course: CourseItem) => {
    void ensureApiBridge().catch(() => null).then(() => {
      const courseReel = buildReelForCourse(course);
      const mergedReels = [
        courseReel,
        ...reels.filter((r) => r.courseCode !== course.code),
      ];
      setDetailModal(null);
      setReelsState({ open: true, reels: mergedReels, initialIndex: 0 });
    });
  };

  const handleOpenCourseByCode = (code: string) => {
    const match = courses.find((c) => c.code === code) || courses[0];
    setReelsState((prev) => ({ ...prev, open: false }));
    if (match) {
      setDetailModal({ course: match, initialTab: 'child5' });
    }
  };

  const handleMarkReelViewed = (reelId: string) => {
    setViewedReelIds((prev) => {
      if (prev.includes(reelId)) return prev;
      const next = [...prev, reelId];
      try {
        localStorage.setItem('daneshyar_viewed_reels', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const dockItems: Array<{ id: NavSection; icon: React.ComponentType<{ className?: string }>; fa: string; en: string }> = [
    { id: 'overview', icon: Home, fa: 'خانه', en: 'Home' },
    { id: 'courses', icon: BookOpen, fa: 'دروس', en: 'Courses' },
    { id: 'campus', icon: Landmark, fa: 'هم‌دانشگاهی', en: 'Campus' },
    { id: 'ai-lab', icon: Sparkles, fa: 'هوش مصنوعی', en: 'AI Lab' },
    { id: 'study-deck', icon: Layers, fa: 'جعبه یادگیری', en: 'Study' },
  ];

  return (
    <div className="relative min-h-screen canvas-backdrop flex flex-col justify-between transition-colors duration-200 pb-24 lg:pb-0 overflow-x-clip">
      {/* Modern Ambient Glassmorphic Glow Orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0 select-none">
        <div className="absolute -top-32 -start-32 w-[34rem] h-[34rem] bg-sky-400/18 dark:bg-sky-500/14 rounded-full blur-[110px]" />
        <div className="absolute top-1/4 -end-32 w-[38rem] h-[38rem] bg-indigo-500/15 dark:bg-indigo-600/14 rounded-full blur-[120px]" />
        <div className="absolute top-2/3 start-1/4 w-[32rem] h-[32rem] bg-cyan-400/12 dark:bg-cyan-500/10 rounded-full blur-[110px]" />
        <div className="absolute -bottom-36 end-1/4 w-[36rem] h-[36rem] bg-violet-500/12 dark:bg-purple-600/12 rounded-full blur-[130px]" />
      </div>

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-[200] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-sky-600 focus:text-white"
      >
        {lang === 'fa' ? 'پرش به محتوای اصلی' : 'Skip to main content'}
      </a>
      <div className="relative z-10">
        <Header
          lang={lang}
          activeSection={activeSection}
          user={user}
          onNavigate={navigateToSection}
          onLaunchVoiceCoach={() => {
            setDeckTab('voice');
            navigateToSection('study-deck');
          }}
          onOpenAuth={openAuthModal}
          onOpenProfile={openProfileModal}
          onOpenCreatorProfile={() => {
            if (typeof window !== 'undefined') {
              window.history.replaceState(null, '', '#profile/dry_devil');
            }
            setCreatorProfileOpen(true);
          }}
          onLogout={handleLogout}
        />

        {/* Compact Workspace Utility Bar (Language RTL/LTR + Theme Light/Dark + Quick Breadcrumb) */}
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 pt-4 pb-2 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            {activeSection !== 'overview' && (
              <button
                type="button"
                onClick={navigateBack}
                aria-label={lang === 'fa' ? 'بازگشت به بخش قبلی' : 'Go back to the previous section'}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200/80 dark:border-slate-800 bg-white/75 dark:bg-slate-900/75 font-semibold text-slate-700 dark:text-slate-200 hover:border-sky-400 hover:text-sky-700 dark:hover:text-sky-300 transition-colors cursor-pointer"
              >
                {lang === 'fa' ? <ArrowRight className="w-3.5 h-3.5" /> : <ArrowLeft className="w-3.5 h-3.5" />}
                <span>{lang === 'fa' ? 'بازگشت' : 'Back'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => navigateToSection('overview')}
              className="hover:text-sky-600 dark:hover:text-sky-400 font-medium cursor-pointer"
            >
              {lang === 'fa' ? 'نمای کلی پلتفرم' : 'Platform Overview'}
            </button>
            {activeSection !== 'overview' && (
              <>
                <span aria-hidden="true">/</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {activeSection === 'exam-sprint' && (lang === 'fa' ? '🎯 آمادگی هوشمند برای امتحان' : '🎯 Smart Exam Readiness Sprint')}
                  {activeSection === 'courses' && (lang === 'fa' ? 'دروس و نقشه سه‌بعدی' : 'Courses & 3D Map')}
                  {activeSection === 'ai-lab' && (lang === 'fa' ? 'آزمایشگاه هوش مصنوعی' : 'AI Studio')}
                  {activeSection === 'articles' && (lang === 'fa' ? 'مقالات علمی و آموزشی' : 'Scientific Articles')}
                  {activeSection === 'study-deck' && (lang === 'fa' ? 'جعبه یادگیری و شبیه‌ساز آزمون' : 'Study Deck & Exam Simulator')}
                  {activeSection === 'study-rooms' && (lang === 'fa' ? 'اتاق مطالعه اشتراکی' : 'Study Rooms & Tools')}
                  {activeSection === 'community' && (lang === 'fa' ? 'چت علمی، انجمن و جزوات' : 'Academic Chat, Forum & Notes')}
                  {activeSection === 'campus' && (lang === 'fa' ? 'هم‌دانشگاهی · صدای دانشجو و جامعه' : 'Campus & Society Student Voice')}
                  {activeSection === 'admin' && (lang === 'fa' ? 'پنل مدیریت جامع ادمین' : 'Comprehensive Admin Panel')}
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* RTL / LTR Language Toggle */}
            <div className="inline-flex items-center gap-1 p-1 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white/75 dark:bg-slate-900/75 backdrop-blur-md">
              <Languages className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 mx-1.5" />
              <button
                type="button"
                onClick={() => setLang('fa')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  lang === 'fa'
                    ? 'bg-sky-600 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                فارسی
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  lang === 'en'
                    ? 'bg-sky-600 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                EN
              </button>
            </div>

            {/* Light / Dark Theme Toggle */}
            <button
              type="button"
              onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
              aria-label={lang === 'fa' ? 'تغییر تم روشن یا تاریک' : 'Toggle theme'}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white/75 dark:bg-slate-900/75 backdrop-blur-md text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-sky-400 transition-colors cursor-pointer"
            >
              {theme === 'light' ? <Moon className="w-3.5 h-3.5 text-slate-700" /> : <Sun className="w-3.5 h-3.5 text-amber-400" />}
              <span>{theme === 'light' ? (lang === 'fa' ? 'حالت شب' : 'Dark') : (lang === 'fa' ? 'حالت روز' : 'Light')}</span>
            </button>
          </div>
        </div>

        {/* Global Platform Announcement Banner */}
        {announcement.active && !announcementDismissed && (announcement.textFa || announcement.textEn) && (
          <div
            className={`max-w-[1380px] mx-auto px-4 sm:px-6 pt-3`}
          >
            <div
              className={`rounded-2xl px-4 py-2.5 flex items-center justify-between gap-3 text-xs sm:text-sm font-semibold border shadow-xs ${
                announcement.type === 'warning'
                  ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-300/80 dark:border-amber-700/60 text-amber-900 dark:text-amber-200'
                  : announcement.type === 'success'
                  ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300/80 dark:border-emerald-700/60 text-emerald-900 dark:text-emerald-200'
                  : 'bg-sky-50 dark:bg-sky-950/50 border-sky-300/80 dark:border-sky-700/60 text-sky-900 dark:text-sky-200'
              }`}
            >
              <span>{lang === 'fa' ? announcement.textFa : announcement.textEn || announcement.textFa}</span>
              <button
                type="button"
                onClick={() => setAnnouncementDismissed(true)}
                aria-label={lang === 'fa' ? 'بستن اعلان' : 'Dismiss announcement'}
                className="p-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Main Active View */}
        <main id="main-content" className="max-w-[1380px] mx-auto px-4 sm:px-6 py-6 pb-24 lg:pb-6">
          {activeSection === 'overview' && (
            <OverviewHero
              lang={lang}
              reels={reels}
              onNavigate={navigateToSection}
              onOpenLabTab={(tab) => {
                setLabTab(tab);
                navigateToSection('ai-lab');
              }}
              onOpenDeckTab={(tab) => {
                setDeckTab(tab);
                navigateToSection('study-deck');
              }}
              onOpenReelStory={handleOpenStoryReel}
              viewedReelIds={viewedReelIds}
            />
          )}

          <Suspense fallback={<div aria-hidden="true" className="py-24 flex justify-center"><div className="w-6 h-6 rounded-full border-2 border-sky-600 border-t-transparent animate-spin" /></div>}>

          {activeSection === 'exam-sprint' && (
            <ExamSprintHub
              lang={lang}
              onNavigate={navigateToSection}
              onImportFlashcards={handleAddCards}
            />
          )}

          {activeSection === 'courses' && (
            <CoursesAndMindMap
              lang={lang}
              courses={courses}
              onAskFeynman={jumpToFeynman}
              onStartQuiz={jumpToQuiz}
              onGenerateFlashcards={jumpToFlashcards}
              onOpenReelStory={handleOpenStoryReel}
              onWatchCourseReel={handleWatchCourseReel}
              onOpenCourseDetail={(course, initialTab) => setDetailModal({ course, initialTab })}
              viewedReelIds={viewedReelIds}
            />
          )}

          {activeSection === 'ai-lab' && (
            <AiEngineeringLab
              lang={lang}
              activeTab={labTab}
              onChangeTab={setLabTab}
              initialFeynmanTopic={feynmanTopicSeed}
              onImportFlashcards={handleAddCards}
            />
          )}

          {activeSection === 'articles' && <ArticlesHub lang={lang} user={user} onOpenAuth={openAuthModal} />}

          {activeSection === 'study-deck' && (
            <StudyDeckHub
              lang={lang}
              activeTab={deckTab}
              onChangeTab={setDeckTab}
              cards={cards}
              onPromoteCard={handlePromoteCard}
              onResetCard={handleResetCard}
              onAddCards={handleAddCards}
              initialQuizTopic={quizTopicSeed}
              initialFlashcardTopic={flashcardTopicSeed}
            />
          )}

          {activeSection === 'study-rooms' && <StudyRoomsAndTools lang={lang} />}

          {activeSection === 'community' && (
            <CommunityAndNotes
              lang={lang}
              user={user}
              onOpenAuth={openAuthModal}
              onGenerateFlashcardsFromNote={handleAddCards}
            />
          )}

          {activeSection === 'campus' && (
            <CampusVoiceHub
              lang={lang}
              user={user}
              onOpenAuth={openAuthModal}
            />
          )}


          {activeSection === 'admin' && user?.role === 'admin' && (
            <AdminPanel
              lang={lang}
              courses={courses}
              reels={reels}
              currentUser={user}
              onAddCourse={handleAddCourse}
              onUpdateCourse={handleUpdateCourse}
              onDeleteCourse={handleDeleteCourse}
              onAddReel={handleAddReel}
              onUpdateReel={handleUpdateReel}
              onDeleteReel={handleDeleteReel}
              announcement={announcement}
              onSaveAnnouncement={handleSaveAnnouncement}
              onDatabaseRestored={reloadDatabaseState}
              onNotify={showToast}
            />
          )}
          {activeSection === 'admin' && user?.role !== 'admin' && (
            <div className="glass-surface rounded-3xl p-8 sm:p-12 text-center max-w-lg mx-auto space-y-4">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                {lang === 'fa' ? 'دسترسی محدود به مدیران سیستم' : 'Authorized Administrator Access Only'}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {lang === 'fa'
                  ? 'برای مشاهده پنل مدیریت، لطفاً با حساب کاربری مدیر مجاز وارد شوید.'
                  : 'Please sign in with an authorized administrator account to access this panel.'}
              </p>
              <button
                type="button"
                onClick={openAuthModal}
                className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold cursor-pointer"
              >
                {lang === 'fa' ? 'باز کردن صفحه ورود' : 'Open Sign In'}
              </button>
            </div>
          )}
          </Suspense>
        </main>
      </div>

      {/* Quiet Footer */}
      <footer className="relative z-10 mt-12 border-t border-slate-200/80 dark:border-slate-800/80 bg-white/50 dark:bg-slate-950/50 backdrop-blur-md">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div>
            {lang === 'fa'
              ? 'دانشیار (danshyar.ir) — پلتفرم جامع آموزش مهندسی و دانشگاهی'
              : 'DaneshYar (danshyar.ir) — University & Engineering Education Platform'}
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <a href="/about" className="hover:text-slate-900 dark:hover:text-white">
              {lang === 'fa' ? 'درباره ما' : 'About'}
            </a>
            <a href="/privacy" className="hover:text-slate-900 dark:hover:text-white">
              {lang === 'fa' ? 'حریم خصوصی و شرایط استفاده' : 'Privacy & Terms'}
            </a>
            <a href="/course-sources" className="hover:text-slate-900 dark:hover:text-white">
              {lang === 'fa' ? 'منابع دروس' : 'Course sources'}
            </a>
            <button
              type="button"
              onClick={() => navigateToSection('courses')}
              className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              {lang === 'fa' ? 'کاتالوگ دروس' : 'Courses'}
            </button>
            <button
              type="button"
              onClick={() => navigateToSection('articles')}
              className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              {lang === 'fa' ? 'مقالات علمی' : 'Articles'}
            </button>
            <button
              type="button"
              onClick={() => {
                setLabTab('solver');
                navigateToSection('ai-lab');
              }}
              className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              {lang === 'fa' ? 'حل فرمول LaTeX' : 'Formula Solver'}
            </button>
            <button
              type="button"
              onClick={() => navigateToSection('community')}
              className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              {lang === 'fa' ? 'چت علمی و انجمن' : 'Chat & Forum'}
            </button>
            <button
              type="button"
              onClick={() => navigateToSection('campus')}
              className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              {lang === 'fa' ? 'هم‌دانشگاهی' : 'Campus Voice'}
            </button>
            <button
              type="button"
              onClick={() => navigateToSection('ai-lab')}
              className="hover:text-slate-900 dark:hover:text-white cursor-pointer font-semibold text-sky-600 dark:text-sky-400"
            >
              {lang === 'fa' ? '✨ هوش مصنوعی دانشیار' : '✨ DaneshYar AI'}
            </button>
            {user?.role === 'admin' && (
              <button
                type="button"
                onClick={() => navigateToSection('admin')}
                className="font-semibold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
              >
                {lang === 'fa' ? '👑 پنل مدیریت' : '👑 Admin'}
              </button>
            )}
          </div>
        </div>
      </footer>

      {/* Floating Bottom Navigation Dock (Mobile & Tablet) */}
      <nav
        aria-label={lang === 'fa' ? 'ناوبری سریع موبایل' : 'Mobile quick navigation'}
        className="lg:hidden fixed bottom-3 inset-x-3 z-30 glass-surface bg-white/75 dark:bg-slate-900/75 backdrop-blur-2xl rounded-2xl h-16 px-1.5 grid grid-cols-5 items-center border border-white/60 dark:border-white/10 shadow-2xl"
      >
        {dockItems.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigateToSection(item.id)}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors cursor-pointer ${
                active
                  ? 'text-sky-600 dark:text-sky-400 bg-sky-500/10 font-bold'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="text-[10px] whitespace-nowrap">{lang === 'fa' ? item.fa : item.en}</span>
            </button>
          );
        })}
      </nav>

      <Suspense fallback={null}>
      {/* Rich Course Detail & 5-Year-Old / 3D / Proof / Hardest Exam Modal */}
      {detailModal && (
        <CourseDetailModal
          lang={lang}
          course={detailModal.course}
          allCourses={courses}
          initialTab={detailModal.initialTab}
          onClose={() => setDetailModal(null)}
          onSelectCourse={(nextCourse) => setDetailModal({ course: nextCourse, initialTab: 'child5' })}
          onWatchReel={handleWatchCourseReel}
          onAskFeynman={jumpToFeynman}
          onStartQuiz={jumpToQuiz}
          onGenerateFlashcards={jumpToFlashcards}
        />
      )}

      {/* Fullscreen 9:16 DaneshReels Vertical Player Modal */}
      {reelsState.open && (
        <DaneshReelsModal
          lang={lang}
          reels={reelsState.reels}
          initialIndex={reelsState.initialIndex}
          onClose={() => setReelsState((prev) => ({ ...prev, open: false }))}
          onOpenCourseByCode={handleOpenCourseByCode}
          onMarkViewed={handleMarkReelViewed}
        />
      )}

      {/* User Authentication & Registration Modal */}
      {authModalOpen && <AuthModal
        lang={lang}
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />}

      {/* User Profile & Avatar Customization Modal */}
      {user && profileModalOpen && (
        <ProfileModal
          lang={lang}
          isOpen={profileModalOpen}
          user={user}
          onClose={() => setProfileModalOpen(false)}
          onUpdateUser={handleUpdateUser}
        />
      )}

      {/* Creator / Author Public Profile Modal (#profile/dry_devil) */}
      {creatorProfileOpen && (
        <CreatorProfileModal
          lang={lang}
          isOpen={creatorProfileOpen}
          currentUser={user}
          onClose={() => {
            setCreatorProfileOpen(false);
            if (typeof window !== 'undefined' && window.location.hash === '#profile/dry_devil') {
              window.history.replaceState(null, '', window.location.pathname + window.location.search);
            }
          }}
          onEditOwnProfile={openProfileModal}
        />
      )}
      </Suspense>

      {/* Smooth Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: -18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -14, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="fixed top-20 inset-x-0 z-[120] flex justify-center px-4 pointer-events-none"
          >
            <div className="pointer-events-auto inline-flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-slate-900 dark:bg-slate-800 text-white border border-white/15 shadow-2xl text-xs sm:text-sm font-semibold">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{toast.message}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
