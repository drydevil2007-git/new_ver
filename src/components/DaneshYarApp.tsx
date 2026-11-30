'use client';
import '../lib/apiBridge';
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
} from 'lucide-react';
import { Header } from './Header';
import { OverviewHero } from './OverviewHero';
import type { LabTab } from './AiEngineeringLab';
import type { DeckTab } from './StudyDeckHub';
import type { CourseDetailTab } from './CourseDetailModal';
import { completeGoogleRedirectSignIn, signOutGoogle } from '../lib/googleAuth';
import { loadCourseDatabase } from '../lib/courseDatabase';
import {
  dbSeedOrMerge,
  dbPut,
  dbDelete,
  dbPutMany,
  dbGetSetting,
  dbSetSetting,
} from '../lib/database';
import { ENGINEERING_COURSES } from '../data/coursesData';
import { DANESH_REELS, buildReelForCourse } from '../data/reelsAndCourseDetails';
import {
  CourseItem,
  Lang,
  LeitnerCard,
  NavSection,
  ReelLesson,
  Theme,
  UserSession,
} from '../types/app';

const ExamSprintHub = lazy(() => import('./ExamSprintHub').then((m) => ({ default: m.ExamSprintHub })));
const CoursesAndMindMap = lazy(() => import('./CoursesAndMindMap').then((m) => ({ default: m.CoursesAndMindMap })));
const AiEngineeringLab = lazy(() => import('./AiEngineeringLab').then((m) => ({ default: m.AiEngineeringLab })));
const StudyDeckHub = lazy(() => import('./StudyDeckHub').then((m) => ({ default: m.StudyDeckHub })));
const StudyRoomsAndTools = lazy(() => import('./StudyRoomsAndTools').then((m) => ({ default: m.StudyRoomsAndTools })));
const CommunityAndNotes = lazy(() => import('./CommunityAndNotes').then((m) => ({ default: m.CommunityAndNotes })));
const CampusVoiceHub = lazy(() => import('./CampusVoiceHub').then((m) => ({ default: m.CampusVoiceHub })));
const ArticlesHub = lazy(() => import('./ArticlesHub').then((m) => ({ default: m.ArticlesHub })));
const AdminPanel = lazy(() => import('./AdminPanel').then((m) => ({ default: m.AdminPanel })));
const DaneshReelsModal = lazy(() => import('./DaneshReelsModal').then((m) => ({ default: m.DaneshReelsModal })));
const CourseDetailModal = lazy(() => import('./CourseDetailModal').then((m) => ({ default: m.CourseDetailModal })));
const AuthModal = lazy(() => import('./AuthModal').then((m) => ({ default: m.AuthModal })));
const ProfileModal = lazy(() => import('./ProfileModal').then((m) => ({ default: m.ProfileModal })));
const CreatorProfileModal = lazy(() => import('./CreatorProfileModal').then((m) => ({ default: m.CreatorProfileModal })));

const INITIAL_FLASHCARDS: LeitnerCard[] = [
  {
    id: 'lc-1',
    front: 'Ø´Ø±Ø· Ù¾Ø§ÛŒØ¯Ø§Ø±ÛŒ BIBO Ø¨Ø±Ø§ÛŒ ÛŒÚ© Ø³ÛŒØ³ØªÙ… LTI Ù¾ÛŒÙˆØ³ØªÙ‡ Ø¯Ø± ØµÙØ­Ù‡ Ù…Ø®ØªÙ„Ø· s Ú†ÛŒØ³ØªØŸ',
    back: 'ØªÙ…Ø§Ù… Ù‚Ø·Ø¨â€ŒÙ‡Ø§ÛŒ ØªØ§Ø¨Ø¹ ØªØ¨Ø¯ÛŒÙ„ Ø³ÛŒØ³ØªÙ… (Ø±ÛŒØ´Ù‡â€ŒÙ‡Ø§ÛŒ Ù…Ø®Ø±Ø¬) Ø¨Ø§ÛŒØ¯ Ø§Ú©ÛŒØ¯Ø§Ù‹ Ø¯Ø± Ù†ÛŒÙ…â€ŒØµÙØ­Ù‡ Ú†Ù¾ Ù…Ø­ÙˆØ± Ù…ÙˆÙ‡ÙˆÙ…ÛŒ (Re(s) < 0) Ù‚Ø±Ø§Ø± Ø¯Ø§Ø´ØªÙ‡ Ø¨Ø§Ø´Ù†Ø¯.',
    formulaLatex: '\\text{Re}(p_k) < 0 \\quad \\forall k',
    hint: 'Ø¬Ø§ÛŒÛŒ Ú©Ù‡ Ù¾Ø§Ø³Ø® Ø¶Ø±Ø¨Ù‡ Ø¨Ù‡ ØµÙØ± Ù…ÛŒÙ„ Ù…ÛŒâ€ŒÚ©Ù†Ø¯',
    deck: 'EE-341 Â· Ø³ÛŒØ³ØªÙ…â€ŒÙ‡Ø§ÛŒ Ú©Ù†ØªØ±Ù„',
    box: 2,
    lastReviewedAt: Date.now(),
    reviewCount: 2,
  },
  {
    id: 'lc-2',
    front: 'Ù‚Ø¶ÛŒÙ‡ Ø¯ÛŒÙˆØ±Ú˜Ø§Ù†Ø³ Ú¯Ø§ÙˆØ³ Ú†Ù‡ Ø±Ø§Ø¨Ø·Ù‡â€ŒØ§ÛŒ Ø¨ÛŒÙ† Ø´Ø§Ø± Ø³Ø·Ø­ÛŒ Ùˆ Ø§Ù†ØªÚ¯Ø±Ø§Ù„ Ø­Ø¬Ù…ÛŒ Ø¨Ø±Ù‚Ø±Ø§Ø± Ù…ÛŒâ€ŒÚ©Ù†Ø¯ØŸ',
    back: 'Ø´Ø§Ø± Ø®Ø±ÙˆØ¬ÛŒ Ù…ÛŒØ¯Ø§Ù† Ø¨Ø±Ø¯Ø§Ø±ÛŒ F Ø§Ø² ÛŒÚ© Ø³Ø·Ø­ Ø¨Ø³ØªÙ‡ Ø¨Ø±Ø§Ø¨Ø± Ø§Ø³Øª Ø¨Ø§ Ø§Ù†ØªÚ¯Ø±Ø§Ù„ Ø³Ù‡â€ŒÚ¯Ø§Ù†Ù‡ Ø¯ÛŒÙˆØ±Ú˜Ø§Ù†Ø³ F Ø±ÙˆÛŒ Ø­Ø¬Ù… Ù…Ø­ØµÙˆØ±.',
    formulaLatex: '\\oiint_{\\partial V} \\mathbf{F}\\cdot d\\mathbf{S} = \\iiint_V (\\nabla \\cdot \\mathbf{F})\\,dV',
    hint: 'ØªØ¹Ù…ÛŒÙ… Ù‚Ø¶ÛŒÙ‡ Ø§Ø³Ø§Ø³ÛŒ Ø­Ø³Ø§Ø¨Ø§Ù† Ø¨Ù‡ Ø³Ù‡â€ŒØ¨Ø¹Ø¯',
    deck: 'MATH-102 Â· Ø±ÛŒØ§Ø¶ÛŒ Ø¹Ù…ÙˆÙ…ÛŒ Û²',
    box: 1,
    lastReviewedAt: Date.now(),
    reviewCount: 0,
  },
  {
    id: 'lc-3',
    front: 'Ø´Ø±Ø· Ù…ÛŒØ±Ø§ÛŒÛŒ Ø¨Ø­Ø±Ø§Ù†ÛŒ (Critical Damping) Ø¯Ø± Ù…Ø¯Ø§Ø± RLC Ø³Ø±ÛŒ Ú†ÛŒØ³ØªØŸ',
    back: 'ÙˆÙ‚ØªÛŒ Ø¶Ø±ÛŒØ¨ Ù…ÛŒØ±Ø§ÛŒÛŒ Î± Ø¨Ø±Ø§Ø¨Ø± ÙØ±Ú©Ø§Ù†Ø³ ØªØ´Ø¯ÛŒØ¯ Ø·Ø¨ÛŒØ¹ÛŒ Ï‰â‚€ Ø¨Ø§Ø´Ø¯ØŒ Ø³ÛŒØ³ØªÙ… Ø¨Ø¯ÙˆÙ† Ù†ÙˆØ³Ø§Ù† Ø¯Ø± Ø³Ø±ÛŒØ¹â€ŒØªØ±ÛŒÙ† Ø²Ù…Ø§Ù† Ø¨Ù‡ Ø­Ø§Ù„Øª Ù…Ø§Ù†Ø¯Ú¯Ø§Ø± Ù…ÛŒâ€ŒØ±Ø³Ø¯.',
    formulaLatex: '\\alpha = \\frac{R}{2L} = \\omega_0 = \\frac{1}{\\sqrt{LC}}',
    hint: 'Ø¯Ùˆ Ø±ÛŒØ´Ù‡ Ø­Ù‚ÛŒÙ‚ÛŒ Ø¨Ø±Ø§Ø¨Ø± Ø¯Ø± Ù…Ø¹Ø§Ø¯Ù„Ù‡ Ù…Ø´Ø®ØµÙ‡',
    deck: 'EE-201 Â· Ù…Ø¯Ø§Ø±Ù‡Ø§ÛŒ Ø§Ù„Ú©ØªØ±ÛŒÚ©ÛŒ Û±',
    box: 1,
    lastReviewedAt: Date.now(),
    reviewCount: 1,
  },
  {
    id: 'lc-4',
    front: 'Ù¾ÛŒÚ†ÛŒØ¯Ú¯ÛŒ Ø²Ù…Ø§Ù†ÛŒ Ø¬Ø³ØªØ¬ÙˆÛŒ Ú©ÙˆØªØ§Ù‡â€ŒØªØ±ÛŒÙ† Ù…Ø³ÛŒØ± Ø¨Ø§ Ø§Ù„Ú¯ÙˆØ±ÛŒØªÙ… Ø¯Ø§ÛŒÚ©Ø³ØªØ±Ø§ (Ø¨Ø§ Binary Heap) Ú†Ù‚Ø¯Ø± Ø§Ø³ØªØŸ',
    back: 'Ø¨Ù‡ Ø§Ø²Ø§ÛŒ V Ø±Ø§Ø³ Ùˆ E ÛŒØ§Ù„ Ø¨Ø§ ÙˆØ²Ù† ØºÛŒØ±Ù…Ù†ÙÛŒØŒ Ù¾ÛŒÚ†ÛŒØ¯Ú¯ÛŒ Ø²Ù…Ø§Ù†ÛŒ Ø¨Ø±Ø§Ø¨Ø± Ø¨Ø§ O((V + E) log V) Ø§Ø³Øª.',
    formulaLatex: 'T(V,E) = O((V + E)\\log V)',
    hint: 'Ù‡Ø± ÛŒØ§Ù„ Ø­Ø¯Ø§Ú©Ø«Ø± ÛŒÚ© Ø¹Ù…Ù„ÛŒØ§Øª Decrease-Key Ø¯Ø§Ø±Ø¯',
    deck: 'CS-301 Â· Ø·Ø±Ø§Ø­ÛŒ Ø§Ù„Ú¯ÙˆØ±ÛŒØªÙ…â€ŒÙ‡Ø§',
    box: 3,
    lastReviewedAt: Date.now(),
    reviewCount: 4,
  },
];

export default function DaneshYarApp() {
  const [lang, setLang] = useState<Lang>('fa');
  const [theme, setTheme] = useState<Theme>('light');
  const [activeSection, setActiveSection] = useState<NavSection>('overview');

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
          ? `ðŸŽ‰ Ù¾Ø±ÙˆÙØ§ÛŒÙ„ Ú©Ø§Ø±Ø¨Ø±ÛŒ ${nextUser.name} Ø¨Ø§ Ù…ÙˆÙÙ‚ÛŒØª Ø³Ø§Ø®ØªÙ‡ Ø´Ø¯! Ø®ÙˆØ´ Ø¢Ù…Ø¯ÛŒØ¯.`
          : `ðŸŽ‰ User profile created for ${nextUser.name}! Welcome.`
      );
      setProfileModalOpen(true);
    } else if (nextUser.role === 'admin') {
      showToast(
        lang === 'fa'
          ? `ðŸ‘‘ ÙˆØ±ÙˆØ¯ Ù…Ø¯ÛŒØ± Ø§Ø±Ø´Ø¯ Ø³ÛŒØ³ØªÙ… (${nextUser.email}) ÙØ¹Ø§Ù„ Ø´Ø¯.`
          : `ðŸ‘‘ Signed in as Super Admin (${nextUser.email}).`
      );
    } else {
      showToast(
        lang === 'fa'
          ? `Ø®ÙˆØ´ Ø¢Ù…Ø¯ÛŒØ¯ØŒ ${nextUser.name}`
          : `Welcome back, ${nextUser.name}`
      );
    }
  };

  // Complete any pending Google Redirect sign-in on boot
  useEffect(() => {
    completeGoogleRedirectSignIn()
      .then((gUser) => {
        if (!gUser) return;
        const email = gUser.email.toLowerCase();
        const isAdmin = ['hashssshdh@gmail.com', 'drydevil2007@gmail.com', 'admin@danshyar.ir', 'admin@gmail.com'].includes(email);
        const initials = (gUser.name || email).trim().slice(0, 2).toUpperCase();
        handleLoginSuccess(
          {
            id: `${isAdmin ? 'admin' : 'google'}-${gUser.uid}`,
            name: gUser.name,
            email,
            university: lang === 'fa' ? 'Ø¯Ø§Ù†Ø´Ú¯Ø§Ù‡ ØµÙ†Ø¹ØªÛŒ Ø´Ø±ÛŒÙ' : 'Sharif University',
            field: isAdmin ? (lang === 'fa' ? 'Ù…Ø¯ÛŒØ±ÛŒØª Ø§Ø±Ø´Ø¯ Ø³ÛŒØ³ØªÙ…' : 'System Administration') : (lang === 'fa' ? 'Ù…Ù‡Ù†Ø¯Ø³ÛŒ Ùˆ Ø¹Ù„ÙˆÙ… Ù¾Ø§ÛŒÙ‡' : 'Engineering'),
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
    signOutGoogle().catch(() => {});
    setUser(null);
    if (activeSection === 'admin') {
      setActiveSection('overview');
    }
    showToast(
      lang === 'fa'
        ? `Ø¨Ø§ Ù…ÙˆÙÙ‚ÛŒØª Ø§Ø² Ø­Ø³Ø§Ø¨ ${prevName || ''} Ø®Ø§Ø±Ø¬ Ø´Ø¯ÛŒØ¯.`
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
        ? `Ù¾Ø±ÙˆÙØ§ÛŒÙ„ Ùˆ Ø´Ù†Ø§Ø³Ù‡ Ú©Ø§Ø±Ø¨Ø±ÛŒ ${updatedUser.name} Ø¨Ø§ Ù…ÙˆÙÙ‚ÛŒØª Ø¨Ù‡â€ŒØ±ÙˆØ²Ø±Ø³Ø§Ù†ÛŒ Ø´Ø¯.`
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
    setActiveSection('ai-lab');
  };

  const jumpToQuiz = (topic: string) => {
    setQuizTopicSeed(topic);
    setDeckTab('quiz');
    setActiveSection('study-deck');
  };

  const jumpToFlashcards = (topic: string) => {
    setFlashcardTopicSeed(topic);
    setDeckTab('flashcards');
    setActiveSection('study-deck');
  };

  const handleOpenStoryReel = (startIndex: number) => {
    setReelsState({ open: true, reels, initialIndex: startIndex });
  };

  const handleWatchCourseReel = (course: CourseItem) => {
    const courseReel = buildReelForCourse(course);
    const mergedReels = [
      courseReel,
      ...reels.filter((r) => r.courseCode !== course.code),
    ];
    setDetailModal(null);
    setReelsState({ open: true, reels: mergedReels, initialIndex: 0 });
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
    { id: 'overview', icon: Home, fa: 'Ø®Ø§Ù†Ù‡', en: 'Home' },
    { id: 'courses', icon: BookOpen, fa: 'Ø¯Ø±ÙˆØ³', en: 'Courses' },
    { id: 'campus', icon: Landmark, fa: 'Ù‡Ù…â€ŒØ¯Ø§Ù†Ø´Ú¯Ø§Ù‡ÛŒ', en: 'Campus' },
    { id: 'ai-lab', icon: Sparkles, fa: 'Ù‡ÙˆØ´ Ù…ØµÙ†ÙˆØ¹ÛŒ', en: 'AI Lab' },
    { id: 'study-deck', icon: Layers, fa: 'Ø¬Ø¹Ø¨Ù‡ ÛŒØ§Ø¯Ú¯ÛŒØ±ÛŒ', en: 'Study' },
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
        {lang === 'fa' ? 'Ù¾Ø±Ø´ Ø¨Ù‡ Ù…Ø­ØªÙˆØ§ÛŒ Ø§ØµÙ„ÛŒ' : 'Skip to main content'}
      </a>
      <div className="relative z-10">
        <Header
          lang={lang}
          activeSection={activeSection}
          user={user}
          onNavigate={setActiveSection}
          onLaunchVoiceCoach={() => {
            setDeckTab('voice');
            setActiveSection('study-deck');
          }}
          onOpenAuth={() => setAuthModalOpen(true)}
          onOpenProfile={() => setProfileModalOpen(true)}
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
            <button
              type="button"
              onClick={() => setActiveSection('overview')}
              className="hover:text-sky-600 dark:hover:text-sky-400 font-medium cursor-pointer"
            >
              {lang === 'fa' ? 'Ù†Ù…Ø§ÛŒ Ú©Ù„ÛŒ Ù¾Ù„ØªÙØ±Ù…' : 'Platform Overview'}
            </button>
            {activeSection !== 'overview' && (
              <>
                <span aria-hidden="true">/</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {activeSection === 'exam-sprint' && (lang === 'fa' ? 'ðŸŽ¯ Ø¢Ù…Ø§Ø¯Ú¯ÛŒ Ù‡ÙˆØ´Ù…Ù†Ø¯ Ø¨Ø±Ø§ÛŒ Ø§Ù…ØªØ­Ø§Ù†' : 'ðŸŽ¯ Smart Exam Readiness Sprint')}
                  {activeSection === 'courses' && (lang === 'fa' ? 'Ø¯Ø±ÙˆØ³ Ùˆ Ù†Ù‚Ø´Ù‡ Ø³Ù‡â€ŒØ¨Ø¹Ø¯ÛŒ' : 'Courses & 3D Map')}
                  {activeSection === 'ai-lab' && (lang === 'fa' ? 'Ø¢Ø²Ù…Ø§ÛŒØ´Ú¯Ø§Ù‡ Ù‡ÙˆØ´ Ù…ØµÙ†ÙˆØ¹ÛŒ' : 'AI Studio')}
                  {activeSection === 'articles' && (lang === 'fa' ? 'Ù…Ù‚Ø§Ù„Ø§Øª Ø¹Ù„Ù…ÛŒ Ùˆ Ø¢Ù…ÙˆØ²Ø´ÛŒ' : 'Scientific Articles')}
                  {activeSection === 'study-deck' && (lang === 'fa' ? 'Ø¬Ø¹Ø¨Ù‡ ÛŒØ§Ø¯Ú¯ÛŒØ±ÛŒ Ùˆ Ø´Ø¨ÛŒÙ‡â€ŒØ³Ø§Ø² Ø¢Ø²Ù…ÙˆÙ†' : 'Study Deck & Exam Simulator')}
                  {activeSection === 'study-rooms' && (lang === 'fa' ? 'Ø§ØªØ§Ù‚ Ù…Ø·Ø§Ù„Ø¹Ù‡ Ø§Ø´ØªØ±Ø§Ú©ÛŒ' : 'Study Rooms & Tools')}
                  {activeSection === 'community' && (lang === 'fa' ? 'Ú†Øª Ø¹Ù„Ù…ÛŒØŒ Ø§Ù†Ø¬Ù…Ù† Ùˆ Ø¬Ø²ÙˆØ§Øª' : 'Academic Chat, Forum & Notes')}
                  {activeSection === 'campus' && (lang === 'fa' ? 'Ù‡Ù…â€ŒØ¯Ø§Ù†Ø´Ú¯Ø§Ù‡ÛŒ Â· ØµØ¯Ø§ÛŒ Ø¯Ø§Ù†Ø´Ø¬Ùˆ Ùˆ Ø¬Ø§Ù…Ø¹Ù‡' : 'Campus & Society Student Voice')}
                  {activeSection === 'admin' && (lang === 'fa' ? 'Ù¾Ù†Ù„ Ù…Ø¯ÛŒØ±ÛŒØª Ø¬Ø§Ù…Ø¹ Ø§Ø¯Ù…ÛŒÙ†' : 'Comprehensive Admin Panel')}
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
                ÙØ§Ø±Ø³ÛŒ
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
              aria-label={lang === 'fa' ? 'ØªØºÛŒÛŒØ± ØªÙ… Ø±ÙˆØ´Ù† ÛŒØ§ ØªØ§Ø±ÛŒÚ©' : 'Toggle theme'}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white/75 dark:bg-slate-900/75 backdrop-blur-md text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-sky-400 transition-colors cursor-pointer"
            >
              {theme === 'light' ? <Moon className="w-3.5 h-3.5 text-slate-700" /> : <Sun className="w-3.5 h-3.5 text-amber-400" />}
              <span>{theme === 'light' ? (lang === 'fa' ? 'Ø­Ø§Ù„Øª Ø´Ø¨' : 'Dark') : (lang === 'fa' ? 'Ø­Ø§Ù„Øª Ø±ÙˆØ²' : 'Light')}</span>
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
                aria-label={lang === 'fa' ? 'Ø¨Ø³ØªÙ† Ø§Ø¹Ù„Ø§Ù†' : 'Dismiss announcement'}
                className="p-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Main Active View */}
        <main id="main-content" className="max-w-[1380px] mx-auto px-4 sm:px-6 py-6 pb-24 lg:pb-6">
          <Suspense fallback={<div role="status" aria-live="polite" className="py-24 text-center text-sm text-slate-500">Ø¯Ø± Ø­Ø§Ù„ Ø¨Ø§Ø±Ú¯Ø°Ø§Ø±ÛŒâ€¦</div>}>
          {activeSection === 'overview' && (
            <OverviewHero
              lang={lang}
              reels={reels}
              onNavigate={setActiveSection}
              onOpenLabTab={(tab) => {
                setLabTab(tab);
                setActiveSection('ai-lab');
              }}
              onOpenDeckTab={(tab) => {
                setDeckTab(tab);
                setActiveSection('study-deck');
              }}
              onOpenReelStory={handleOpenStoryReel}
              viewedReelIds={viewedReelIds}
            />
          )}

          {activeSection === 'exam-sprint' && (
            <ExamSprintHub
              lang={lang}
              onNavigate={setActiveSection}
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

          {activeSection === 'articles' && <ArticlesHub lang={lang} user={user} onOpenAuth={() => setAuthModalOpen(true)} />}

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
              onOpenAuth={() => setAuthModalOpen(true)}
              onGenerateFlashcardsFromNote={handleAddCards}
            />
          )}

          {activeSection === 'campus' && (
            <CampusVoiceHub
              lang={lang}
              user={user}
              onOpenAuth={() => setAuthModalOpen(true)}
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
                {lang === 'fa' ? 'Ø¯Ø³ØªØ±Ø³ÛŒ Ù…Ø­Ø¯ÙˆØ¯ Ø¨Ù‡ Ù…Ø¯ÛŒØ±Ø§Ù† Ø³ÛŒØ³ØªÙ…' : 'Authorized Administrator Access Only'}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {lang === 'fa'
                  ? 'Ø¨Ø±Ø§ÛŒ Ù…Ø´Ø§Ù‡Ø¯Ù‡ Ù¾Ù†Ù„ Ù…Ø¯ÛŒØ±ÛŒØªØŒ Ù„Ø·ÙØ§Ù‹ Ø¨Ø§ Ø­Ø³Ø§Ø¨ Ú©Ø§Ø±Ø¨Ø±ÛŒ Ù…Ø¯ÛŒØ± Ù…Ø¬Ø§Ø² ÙˆØ§Ø±Ø¯ Ø´ÙˆÛŒØ¯.'
                  : 'Please sign in with an authorized administrator account to access this panel.'}
              </p>
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold cursor-pointer"
              >
                {lang === 'fa' ? 'Ø¨Ø§Ø² Ú©Ø±Ø¯Ù† ØµÙØ­Ù‡ ÙˆØ±ÙˆØ¯' : 'Open Sign In'}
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
              ? 'Ø¯Ø§Ù†Ø´ÛŒØ§Ø± (danshyar.ir) â€” Ù¾Ù„ØªÙØ±Ù… Ø¬Ø§Ù…Ø¹ Ø¢Ù…ÙˆØ²Ø´ Ù…Ù‡Ù†Ø¯Ø³ÛŒ Ùˆ Ø¯Ø§Ù†Ø´Ú¯Ø§Ù‡ÛŒ'
              : 'DaneshYar (danshyar.ir) â€” University & Engineering Education Platform'}
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <a href="/about.html" className="hover:text-slate-900 dark:hover:text-white">
              {lang === 'fa' ? 'Ø¯Ø±Ø¨Ø§Ø±Ù‡ Ù…Ø§' : 'About'}
            </a>
            <a href="/privacy.html" className="hover:text-slate-900 dark:hover:text-white">
              {lang === 'fa' ? 'Ø­Ø±ÛŒÙ… Ø®ØµÙˆØµÛŒ Ùˆ Ø´Ø±Ø§ÛŒØ· Ø§Ø³ØªÙØ§Ø¯Ù‡' : 'Privacy & Terms'}
            </a>
            <button
              type="button"
              onClick={() => setActiveSection('courses')}
              className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              {lang === 'fa' ? 'Ú©Ø§ØªØ§Ù„ÙˆÚ¯ Ø¯Ø±ÙˆØ³' : 'Courses'}
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('articles')}
              className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              {lang === 'fa' ? 'Ù…Ù‚Ø§Ù„Ø§Øª Ø¹Ù„Ù…ÛŒ' : 'Articles'}
            </button>
            <button
              type="button"
              onClick={() => {
                setLabTab('solver');
                setActiveSection('ai-lab');
              }}
              className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              {lang === 'fa' ? 'Ø­Ù„ ÙØ±Ù…ÙˆÙ„ LaTeX' : 'Formula Solver'}
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('community')}
              className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              {lang === 'fa' ? 'Ú†Øª Ø¹Ù„Ù…ÛŒ Ùˆ Ø§Ù†Ø¬Ù…Ù†' : 'Chat & Forum'}
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('campus')}
              className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              {lang === 'fa' ? 'Ù‡Ù…â€ŒØ¯Ø§Ù†Ø´Ú¯Ø§Ù‡ÛŒ' : 'Campus Voice'}
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('ai-lab')}
              className="hover:text-slate-900 dark:hover:text-white cursor-pointer font-semibold text-sky-600 dark:text-sky-400"
            >
              {lang === 'fa' ? 'âœ¨ Ù‡ÙˆØ´ Ù…ØµÙ†ÙˆØ¹ÛŒ Ø¯Ø§Ù†Ø´ÛŒØ§Ø±' : 'âœ¨ DaneshYar AI'}
            </button>
            {user?.role === 'admin' && (
              <button
                type="button"
                onClick={() => setActiveSection('admin')}
                className="font-semibold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
              >
                {lang === 'fa' ? 'ðŸ‘‘ Ù¾Ù†Ù„ Ù…Ø¯ÛŒØ±ÛŒØª' : 'ðŸ‘‘ Admin'}
              </button>
            )}
          </div>
        </div>
      </footer>

      {/* Floating Bottom Navigation Dock (Mobile & Tablet) */}
      <nav
        aria-label={lang === 'fa' ? 'Ù†Ø§ÙˆØ¨Ø±ÛŒ Ø³Ø±ÛŒØ¹ Ù…ÙˆØ¨Ø§ÛŒÙ„' : 'Mobile quick navigation'}
        className="lg:hidden fixed bottom-3 inset-x-3 z-30 glass-surface bg-white/75 dark:bg-slate-900/75 backdrop-blur-2xl rounded-2xl h-16 px-1.5 grid grid-cols-5 items-center border border-white/60 dark:border-white/10 shadow-2xl"
      >
        {dockItems.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveSection(item.id)}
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
      <AuthModal
        lang={lang}
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />

      {/* User Profile & Avatar Customization Modal */}
      {user && (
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
          onEditOwnProfile={() => setProfileModalOpen(true)}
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


