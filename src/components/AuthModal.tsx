'use client';
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Mail,
  Lock,
  User,
  GraduationCap,
  LogIn,
  UserPlus,
  Building2,
  ShieldCheck,
  Loader2,
  RefreshCw,
  Shield,
  Volume2,
  VolumeX,
  Sparkles,
  Eye,
  EyeOff,
  UserCheck,
} from 'lucide-react';
import { Lang, UserRole, UserSession } from '../types/app';
import {
  signInWithGoogleAccount,
  signInWithEmailAccount,
  registerWithEmailAccount,
} from '../lib/googleAuth';

interface AuthModalProps {
  lang: Lang;
  isOpen: boolean;
  initialTab?: 'login' | 'register';
  onClose: () => void;
  onLoginSuccess: (user: UserSession, isNewRegistration?: boolean) => void;
}

interface StoredRegisteredUser extends UserSession {
  password: string;
}

const REGISTERED_USERS_KEY = 'daneshyar_registered_users_v1';

// Convert Persian (۰-۹) and Arabic-Indic (٠-٩) digits to Latin (0-9) so Iranian keyboards never break CAPTCHA or credentials
function normalizeDigits(input: string): string {
  return input
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660));
}

async function hashPassword(password: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(`dy_salt_v2::${password}`);
    const buf = await crypto.subtle.digest('SHA-256', data);
    return 'sha256:' + Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  // Deterministic non-plaintext digest fallback when WebCrypto is unavailable
  let h1 = 0x811c9dc5;
  const salted = `dy_salt_v2::${password}`;
  for (let i = 0; i < salted.length; i++) {
    h1 ^= salted.charCodeAt(i);
    h1 = Math.imul(h1, 0x01000193);
  }
  return `fnv1a:${(h1 >>> 0).toString(16).padStart(8, '0')}`;
}

async function verifyPassword(stored: string, candidate: string): Promise<boolean> {
  if (!stored) return false;
  if (stored.startsWith('sha256:') || stored.startsWith('fnv1a:')) {
    return (await hashPassword(candidate)) === stored;
  }
  return false;
}

// Alphanumeric CAPTCHA generator excluding visually ambiguous characters (0, O, 1, I)
function createRandomCaptcha(): string {
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let result = '';
  for (let i = 0; i < 5; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

// Admin privileges are verified strictly via Firebase Auth Custom Claims (`claims.admin === true`).

const makeSvgAvatar = (bg: string, fg: string, symbol: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><rect width="128" height="128" rx="28" fill="${bg}"/><circle cx="64" cy="48" r="22" fill="${fg}" opacity="0.9"/><path d="M26 112c0-21 17-34 38-34s38 13 38 34" fill="${fg}" opacity="0.9"/><text x="64" y="55" text-anchor="middle" font-family="system-ui,sans-serif" font-size="18" font-weight="800" fill="${bg}">${symbol}</text></svg>`
  )}`;

const REG_AVATAR_PRESETS = [
  { id: 'p1', nameFa: 'مهندس نرم‌افزار', url: makeSvgAvatar('#0ea5e9', '#ffffff', '</>') },
  { id: 'p2', nameFa: 'پژوهشگر فیزیک', url: makeSvgAvatar('#6366f1', '#ffffff', 'ψ') },
  { id: 'p3', nameFa: 'مهندس برق', url: makeSvgAvatar('#f59e0b', '#ffffff', 'Ω') },
  { id: 'p4', nameFa: 'دانشمند داده', url: makeSvgAvatar('#8b5cf6', '#ffffff', 'Σ') },
  { id: 'p5', nameFa: 'دانشجوی پزشکی', url: makeSvgAvatar('#10b981', '#ffffff', '+') },
  { id: 'p6', nameFa: 'مهندس هوافضا', url: makeSvgAvatar('#ec4899', '#ffffff', 'Δ') },
  { id: 'p7', nameFa: 'ریاضی‌دان', url: makeSvgAvatar('#14b8a6', '#ffffff', 'π') },
  { id: 'p8', nameFa: 'مهندس مکانیک', url: makeSvgAvatar('#f97316', '#ffffff', '⚙') },
];

function computeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'DY';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export const AuthModal: React.FC<AuthModalProps> = ({
  lang,
  isOpen,
  initialTab = 'login',
  onClose,
  onLoginSuccess,
}) => {
  const [tab, setTab] = useState<'login' | 'register'>(initialTab);
  const [googleLoading, setGoogleLoading] = useState(false);

  // Sign-In fields
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Register fields
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [regUniversity, setRegUniversity] = useState('');
  const [regField, setRegField] = useState('');
  const [regRole, setRegRole] = useState<Exclude<UserRole, 'admin'>>('student');
  const [selectedAvatar, setSelectedAvatar] = useState<string>(REG_AVATAR_PRESETS[0].url);

  // CAPTCHA verification state (for both login and registration)
  const [loginCaptchaCode, setLoginCaptchaCode] = useState<string>(() => createRandomCaptcha());
  const [loginCaptchaInput, setLoginCaptchaInput] = useState('');
  const [regCaptchaCode, setRegCaptchaCode] = useState<string>(() => createRandomCaptcha());
  const [regCaptchaInput, setRegCaptchaInput] = useState('');

  // Background video state (sound enabled with fallback for autoplay policies)
  const [isVideoMuted, setIsVideoMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setTab(initialTab);
      setErrorMsg(null);
      setLoginCaptchaCode(createRandomCaptcha());
      setLoginCaptchaInput('');
      setRegCaptchaCode(createRandomCaptcha());
      setRegCaptchaInput('');
    }
  }, [isOpen, initialTab]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const regenerateLoginCaptcha = () => {
    setLoginCaptchaCode(createRandomCaptcha());
    setLoginCaptchaInput('');
  };

  const regenerateRegCaptcha = () => {
    setRegCaptchaCode(createRandomCaptcha());
    setRegCaptchaInput('');
  };

  useEffect(() => {
    if (isOpen && videoRef.current) {
      videoRef.current.muted = isVideoMuted;
      const playPromise = videoRef.current.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          // If browser policy blocks sound without immediate user interaction, play muted first
          if (videoRef.current) {
            videoRef.current.muted = true;
            setIsVideoMuted(true);
            videoRef.current.play().catch(() => {});
          }
        });
      }
    }
  }, [isOpen, isVideoMuted, tab]);

  const getStoredUsers = (): StoredRegisteredUser[] => {
    try {
      const raw = localStorage.getItem(REGISTERED_USERS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setGoogleLoading(true);
    try {
      const gUser = await signInWithGoogleAccount();
      if (!gUser) return; // Redirecting to Google Sign-In
      const email = gUser.email.toLowerCase();
      let isAuthorizedAdmin = false;
      try {
        const { getAuth } = await import('firebase/auth');
        const tokenRes = await getAuth().currentUser?.getIdTokenResult();
        isAuthorizedAdmin = tokenRes?.claims?.admin === true;
      } catch {
        isAuthorizedAdmin = false;
      }

      if (isAuthorizedAdmin) {
        const adminSession: UserSession = {
          id: `admin-${gUser.uid}`,
          name: gUser.name || (lang === 'fa' ? 'مدیر ارشد سیستم' : 'System Administrator'),
          email,
          university: lang === 'fa' ? 'دانشگاه صنعتی شریف' : 'Sharif University',
          field: lang === 'fa' ? 'مدیریت ارشد سیستم' : 'System Administration',
          role: 'admin',
          avatarInitials: computeInitials(gUser.name || 'مدیر ارشد'),
          joinedAt: new Date().toLocaleDateString(lang === 'fa' ? 'fa-IR' : 'en-US'),
          photoURL: gUser.photoURL,
        };
        onLoginSuccess(adminSession, false);
        onClose();
        return;
      }

      const existing = getStoredUsers().find((u) => u.email.toLowerCase() === email);
      const isNew = !existing;
      const defaultGoogleAvatar = gUser.photoURL || REG_AVATAR_PRESETS[0].url;
      const studentId = existing?.studentId || `DY-${Math.floor(10000 + Math.random() * 90000)}`;

      const userSession: UserSession = {
        id: `google-${gUser.uid}`,
        name: gUser.name || email.split('@')[0],
        email,
        university: existing?.university || (lang === 'fa' ? 'دانشگاه صنعتی امیرکبیر' : 'Amirkabir University'),
        field: existing?.field || (lang === 'fa' ? 'مهندسی کامپیوتر / هوش مصنوعی' : 'Computer Engineering'),
        role: existing && existing.role !== 'admin' ? existing.role : 'student',
        avatarInitials: computeInitials(gUser.name || email),
        joinedAt: existing?.joinedAt || new Date().toLocaleDateString(lang === 'fa' ? 'fa-IR' : 'en-US'),
        photoURL: existing?.photoURL || defaultGoogleAvatar,
        studentId,
        bio: existing?.bio || (lang === 'fa' ? 'دانشجوی مشتاق یادگیری در دانشیار' : 'Enthusiastic learner at DaneshYar'),
        academicLevel: existing?.academicLevel || 'کارشناسی',
        semester: existing?.semester || 'ترم ۳',
      };

      if (isNew) {
        try {
          const allUsers = getStoredUsers().filter((u) => u.email.toLowerCase() !== email);
          localStorage.setItem(
            REGISTERED_USERS_KEY,
            JSON.stringify([{ ...userSession, password: '' }, ...allUsers])
          );
        } catch {
          // ignore
        }
      }

      fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: userSession.name,
          email: userSession.email,
          university: userSession.university,
          major: userSession.field,
          role: userSession.role === 'professor' ? 'Professor' : 'Student',
          photoURL: userSession.photoURL,
          studentId: userSession.studentId,
        }),
      }).catch(() => {});

      onLoginSuccess(userSession, isNew);
      onClose();
    } catch (err: any) {
      const code = String(err?.code || '');
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setErrorMsg(
          lang === 'fa'
            ? 'پنجره ورود با گوگل بسته شد. در صورت تمایل دوباره تلاش کنید.'
            : 'Google Sign-In popup was closed before finishing.'
        );
      } else if (code === 'auth/popup-blocked') {
        setErrorMsg(
          lang === 'fa'
            ? 'مرورگر پنجره ورود گوگل را مسدود کرد؛ لطفاً مجوز Pop-up را فعال کنید.'
            : 'Browser blocked the sign-in popup. Please allow popups for this site.'
        );
      } else if (code === 'auth/unauthorized-domain') {
        setErrorMsg(
          lang === 'fa'
            ? 'دامنه سایت در Firebase مجاز نیست. لطفاً از danshyar-edu.web.app استفاده کنید یا با مدیر سایت تماس بگیرید.'
            : 'This domain is not authorized in Firebase. Please use danshyar-edu.web.app or contact admin.'
        );
      } else {
        setErrorMsg(
          lang === 'fa'
            ? `خطا در ورود با حساب گوگل: ${err?.message || 'لطفاً دوباره تلاش کنید.'}`
            : `Google Sign-In failed: ${err?.message || 'Please try again.'}`
        );
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleGuestSignIn = () => {
    setErrorMsg(null);
    const guestId = `DY-${Math.floor(10000 + Math.random() * 90000)}`;
    const guestSession: UserSession = {
      id: `guest-${Date.now()}`,
      name: lang === 'fa' ? 'دانشجوی مهمان دانشیار' : 'DaneshYar Guest Student',
      email: `guest.${guestId.toLowerCase()}@danshyar.ir`,
      university: lang === 'fa' ? 'دانشگاه صنعتی شریف' : 'Sharif University of Technology',
      field: lang === 'fa' ? 'مهندسی برق و کامپیوتر' : 'Electrical & Computer Engineering',
      role: 'student',
      avatarInitials: 'دم',
      joinedAt: new Date().toLocaleDateString(lang === 'fa' ? 'fa-IR' : 'en-US'),
      photoURL: REG_AVATAR_PRESETS[0].url,
      studentId: guestId,
      bio: lang === 'fa' ? 'ورود سریع برای استفاده از آزمایشگاه هوش مصنوعی و مدل‌های سه‌بعدی' : 'Quick guest session for AI lab and 3D models',
      academicLevel: lang === 'fa' ? 'کارشناسی' : 'Undergraduate',
      semester: lang === 'fa' ? 'ترم ۴' : 'Semester 4',
    };
    onLoginSuccess(guestSession, false);
    onClose();
  };

  const handleSignInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const email = loginEmail.trim().toLowerCase();
    const pass = loginPassword.trim();

    if (!email || !pass) {
      setErrorMsg(
        lang === 'fa'
          ? 'لطفاً ایمیل دانشگاهی و رمز عبور را وارد کنید.'
          : 'Please enter both email and password.'
      );
      return;
    }

    if (pass.length < 4) {
      setErrorMsg(
        lang === 'fa'
          ? 'رمز عبور باید حداقل ۴ کاراکتر باشد.'
          : 'Password must be at least 4 characters.'
      );
      return;
    }

    // CAPTCHA verification check for login (supports Persian/Arabic numerals)
    const normalizedCaptcha = normalizeDigits(loginCaptchaInput).trim().toUpperCase();
    if (!normalizedCaptcha || normalizedCaptcha !== loginCaptchaCode.toUpperCase()) {
      setErrorMsg(
        lang === 'fa'
          ? 'کد امنیتی کپچا نادرست است؛ لطفاً دوباره تلاش کنید.'
          : 'Security CAPTCHA is incorrect. Please try again with the new code.'
      );
      regenerateLoginCaptcha();
      return;
    }

    // Primary: Firebase Authentication (Email & Password, synced across devices)
    try {
      const fbUser = await signInWithEmailAccount(email, pass);
      const existing = getStoredUsers().find((u) => u.email.toLowerCase() === email);
      const session: UserSession = existing
        ? { ...existing, id: fbUser.uid, role: fbUser.isAdmin ? 'admin' : 'student' }
        : {
            id: fbUser.uid,
            name: fbUser.name,
            email: fbUser.email,
            university: lang === 'fa' ? 'دانشگاه صنعتی شریف' : 'Sharif University',
            field: lang === 'fa' ? 'مهندسی و علوم پایه' : 'Engineering',
            role: fbUser.isAdmin ? 'admin' : 'student',
            avatarInitials: computeInitials(fbUser.name),
            joinedAt: new Date().toLocaleDateString(lang === 'fa' ? 'fa-IR' : 'en-US'),
            photoURL: fbUser.photoURL || REG_AVATAR_PRESETS[0].url,
          };
      onLoginSuccess(session, false);
      onClose();
      return;
    } catch (fbErr: any) {
      const code = fbErr?.code || '';
      if (code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
        setErrorMsg(lang === 'fa' ? 'ایمیل یا رمز عبور نادرست است.' : 'Incorrect email or password.');
        regenerateLoginCaptcha();
        return;
      }
      // Fall through to local hashed user store if Firebase Email/Password isn't enabled or user is offline
    }

    const stored = getStoredUsers();
    const matched = stored.find((u) => u.email.toLowerCase() === email);

    if (matched) {
      if (!matched.password) {
        setErrorMsg(
          lang === 'fa'
            ? 'این حساب با گوگل ساخته شده است؛ لطفاً با دکمه «ورود با حساب گوگل» وارد شوید.'
            : 'This account was created with Google. Please use Continue with Google.'
        );
        regenerateLoginCaptcha();
        return;
      }
      const ok = await verifyPassword(matched.password, pass);
      if (!ok) {
        setErrorMsg(lang === 'fa' ? 'رمز عبور نادرست است.' : 'Incorrect password.');
        regenerateLoginCaptcha();
        return;
      }
      const { password: _pwd, ...session } = matched;
      // Local email/password accounts can never self-elevate to admin
      onLoginSuccess({ ...session, role: session.role === 'admin' ? 'student' : session.role }, false);
      onClose();
      return;
    }

    // No mock demo user generation: prompt the user to register first
    setErrorMsg(
      lang === 'fa'
        ? 'حساب کاربری با این مشخصات یافت نشد. لطفاً ابتدا در تب ثبت‌نام حساب بسازید یا با حساب گوگل وارد شوید.'
        : 'Account not found. Please register first or sign in with Google.'
    );
    regenerateLoginCaptcha();
    return;
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const name = regName.trim();
    const email = regEmail.trim().toLowerCase();
    const pass = regPassword.trim();

    if (!name || !email || pass.length < 4) {
      setErrorMsg(
        lang === 'fa'
          ? 'نام، ایمیل معتبر و رمز عبور حداقل ۴ کاراکتری الزامی است.'
          : 'Name, valid email, and a password (min 4 chars) are required.'
      );
      return;
    }

    // Prevent duplicate registration overwrite
    const alreadyExists = getStoredUsers().some((u) => u.email.toLowerCase() === email);
    if (alreadyExists) {
      setErrorMsg(
        lang === 'fa'
          ? 'این ایمیل قبلاً ثبت‌نام شده است. لطفاً به تب «ورود» بروید یا با گوگل وارد شوید.'
          : 'This email is already registered. Please switch to Sign In or use Google.'
      );
      return;
    }

    // CAPTCHA verification check (supports Persian/Arabic numerals)
    const normalizedRegCaptcha = normalizeDigits(regCaptchaInput).trim().toUpperCase();
    if (!normalizedRegCaptcha || normalizedRegCaptcha !== regCaptchaCode.toUpperCase()) {
      setErrorMsg(
        lang === 'fa'
          ? 'کد امنیتی کپچا نادرست است؛ لطفاً کد جدید را وارد کنید.'
          : 'Security CAPTCHA is incorrect. Please try again with the new code.'
      );
      regenerateRegCaptcha();
      return;
    }

    // Standard registration strictly assigns student or professor role with full auto-created profile
    let firebaseUid = `usr-${Date.now()}`;
    try {
      const createdFb = await registerWithEmailAccount(name, email, pass);
      firebaseUid = createdFb.uid;
    } catch (fbErr: any) {
      if (fbErr?.code === 'auth/email-already-in-use') {
        setErrorMsg(
          lang === 'fa'
            ? 'این ایمیل قبلاً ثبت‌نام شده است. لطفاً به تب «ورود» بروید یا با گوگل وارد شوید.'
            : 'This email is already registered. Please switch to Sign In or use Google.'
        );
        return;
      }
      // Continue with local hashed account if Firebase Email/Password is disabled or offline
    }

    const defaultAvatarUrl = selectedAvatar || REG_AVATAR_PRESETS[0].url;
    const studentId = `DY-${Math.floor(10000 + Math.random() * 90000)}`;

    const session: UserSession = {
      id: firebaseUid,
      name,
      email,
      university: regUniversity.trim() || (lang === 'fa' ? 'دانشگاه صنعتی امیرکبیر' : 'Amirkabir University'),
      field: regField.trim() || (lang === 'fa' ? 'مهندسی برق / کامپیوتر' : 'Engineering'),
      role: regRole,
      avatarInitials: computeInitials(name),
      joinedAt: new Date().toLocaleDateString(lang === 'fa' ? 'fa-IR' : 'en-US'),
      photoURL: defaultAvatarUrl,
      studentId,
      bio: lang === 'fa'
        ? `دانشجوی ${regField.trim() || 'مهندسی'} در ${regUniversity.trim() || 'دانشگاه'}`
        : `Student of ${regField.trim() || 'Engineering'} at ${regUniversity.trim() || 'University'}`,
      academicLevel: lang === 'fa' ? 'کارشناسی' : 'Undergraduate',
      semester: lang === 'fa' ? 'ترم ۳' : 'Semester 3',
    };

    try {
      const hashedPassword = await hashPassword(pass);
      const existing = getStoredUsers().filter((u) => u.email.toLowerCase() !== email);
      localStorage.setItem(
        REGISTERED_USERS_KEY,
        JSON.stringify([{ ...session, password: hashedPassword }, ...existing])
      );
    } catch {
      // ignore storage quota
    }

    // Sync new user with backend directory asynchronously
    fetch('/api/admin/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: session.name,
        email: session.email,
        university: session.university,
        major: session.field,
        role: session.role === 'professor' ? 'Professor' : 'Student',
        photoURL: session.photoURL,
        studentId: session.studentId,
      }),
    }).catch(() => {});

    onLoginSuccess(session, true);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.12 }}
          onClick={onClose}
          className="fixed inset-0 z-[100] bg-slate-950/75 backdrop-blur-md flex items-start sm:items-center justify-center p-3 sm:p-5 overflow-y-auto"
        >
          {/* Background Video during auth modal */}
          <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
            <video
              ref={videoRef}
              autoPlay
              loop
              muted={isVideoMuted}
              playsInline
              preload="none"
              poster="/videos/auth_poster.jpg"
              aria-hidden="true"
              className="w-full h-full object-cover opacity-60 scale-105 filter brightness-75 contrast-110 transition-opacity duration-700"
              src="/videos/auth_bg.mp4"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/65 to-slate-900/80 backdrop-blur-[2px]" />
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 14 }}
            transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={lang === 'fa' ? 'حساب کاربری دانشیار' : 'DaneshYar Authentication'}
            className="my-auto glass-surface bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-5 shadow-2xl border border-white/60 dark:border-white/10"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                  {lang === 'fa' ? 'حساب کاربری دانشیار' : 'DaneshYar Account'}
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                  {lang === 'fa'
                    ? 'با حساب گوگل یا ایمیل دانشگاهی وارد شوید تا پیشرفت دروس و یادداشت‌های شما ذخیره شود.'
                    : 'Sign in with Google or your university email to sync courses and notes.'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsVideoMuted(!isVideoMuted)}
                  title={
                    isVideoMuted
                      ? lang === 'fa'
                        ? 'پخش صدای موسیقی'
                        : 'Unmute soundtrack audio'
                      : lang === 'fa'
                      ? 'قطع صدای موسیقی'
                      : 'Mute soundtrack audio'
                  }
                  aria-label={isVideoMuted ? 'Unmute soundtrack audio' : 'Mute soundtrack audio'}
                  className={`min-w-[40px] min-h-[40px] rounded-xl border flex items-center justify-center transition-all cursor-pointer ${
                    !isVideoMuted
                      ? 'border-rose-500 bg-rose-500/15 text-rose-500 shadow-sm animate-pulse'
                      : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {isVideoMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label={lang === 'fa' ? 'بازگشت به سایت' : 'Back to the site'}
                  className="min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-sky-700 dark:hover:text-sky-300 hover:border-sky-400 flex items-center justify-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer"
                >
                  {lang === 'fa' ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
                  <span>{lang === 'fa' ? 'بازگشت' : 'Back'}</span>
                </button>
              </div>
            </div>

            {/* Official Continue with Google Button */}
            <button
              type="button"
              disabled={googleLoading}
              onClick={handleGoogleSignIn}
              className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-800/90 border border-slate-300 dark:border-slate-700 shadow-sm flex items-center justify-center gap-3 text-sm font-bold text-slate-800 dark:text-slate-100 transition-colors cursor-pointer disabled:opacity-60"
            >
              {googleLoading ? (
                <Loader2 className="w-5 h-5 animate-spin text-sky-600" />
              ) : (
                <svg
                  className="w-5 h-5 shrink-0"
                  viewBox="0 0 48 48"
                  aria-hidden="true"
                >
                  <path
                    fill="#EA4335"
                    d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                  />
                  <path
                    fill="#4285F4"
                    d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                  />
                  <path
                    fill="#34A853"
                    d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                  />
                </svg>
              )}
              <span>
                {googleLoading
                  ? lang === 'fa' ? 'در حال اتصال به گوگل...' : 'Connecting to Google...'
                  : lang === 'fa' ? 'ورود با حساب گوگل' : 'Continue with Google'}
              </span>
            </button>

            {/* Quick Guest Student Entry (works even when Google/Firebase popups are filtered) */}
            <button
              type="button"
              onClick={handleGuestSignIn}
              className="w-full min-h-[42px] px-4 py-2 rounded-xl bg-sky-50/90 dark:bg-sky-950/50 hover:bg-sky-100 dark:hover:bg-sky-900/60 border border-sky-200 dark:border-sky-800/70 flex items-center justify-center gap-2 text-xs sm:text-sm font-bold text-sky-700 dark:text-sky-300 transition-colors cursor-pointer"
            >
              <UserCheck className="w-4 h-4 shrink-0" />
              <span>
                {lang === 'fa'
                  ? 'ورود سریع مهمان (بدون نیاز به ثبت‌نام)'
                  : 'Quick Guest Student Entry (No Sign-Up Needed)'}
              </span>
            </button>

            <div className="relative flex items-center justify-center">
              <div className="absolute inset-x-0 h-px bg-slate-200 dark:bg-slate-800" />
              <span className="relative px-3 bg-white dark:bg-slate-900 text-[11px] font-medium text-slate-400">
                {lang === 'fa' ? 'یا با ایمیل و رمز عبور' : 'or with email and password'}
              </span>
            </div>

            {/* Tabs: Sign In | Register */}
            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80">
              <button
                type="button"
                onClick={() => {
                  setTab('login');
                  setErrorMsg(null);
                }}
                className={`py-2.5 text-xs sm:text-sm font-semibold rounded-lg inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                  tab === 'login'
                    ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <LogIn className="w-4 h-4" />
                <span>{lang === 'fa' ? 'ورود' : 'Sign In'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('register');
                  setErrorMsg(null);
                }}
                className={`py-2.5 text-xs sm:text-sm font-semibold rounded-lg inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                  tab === 'register'
                    ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <UserPlus className="w-4 h-4" />
                <span>{lang === 'fa' ? 'ثبت‌نام' : 'Register'}</span>
              </button>
            </div>

            {errorMsg && (
              <div className="rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:text-rose-300">
                {errorMsg}
              </div>
            )}

            {tab === 'login' ? (
              <form onSubmit={handleSignInSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {lang === 'fa' ? 'ایمیل' : 'Email Address'}
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5" />
                    <input
                      type="email"
                      dir="ltr"
                      required
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="name@university.edu"
                      className="w-full ps-10 pe-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {lang === 'fa' ? 'رمز عبور' : 'Password'}
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5" />
                    <input
                      type={showLoginPassword ? 'text' : 'password'}
                      dir="ltr"
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full ps-10 pe-10 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword((v) => !v)}
                      aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                      className="absolute top-1/2 -translate-y-1/2 end-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                    >
                      {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Login CAPTCHA Security Verification */}
                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                      <Shield className="w-3.5 h-3.5 text-sky-500" />
                      <span>{lang === 'fa' ? 'کد امنیتی کپچا' : 'Security CAPTCHA'}</span>
                    </label>
                    <span className="text-[11px] text-slate-400">
                      {lang === 'fa' ? 'تأیید هویت ضد ربات' : 'Anti-bot verification'}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 items-center">
                    {/* Visual Captcha Box */}
                    <div className="relative overflow-hidden flex items-center justify-between px-3.5 py-2 rounded-xl bg-slate-900/90 dark:bg-slate-950 border border-slate-700 select-none shadow-inner">
                      <div className="absolute inset-0 pointer-events-none opacity-30">
                        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
                          <line x1="0" y1="10" x2="220" y2="38" stroke="#38bdf8" strokeWidth="1.5" />
                          <line x1="0" y1="36" x2="220" y2="12" stroke="#f43f5e" strokeWidth="1.5" />
                          <line x1="15" y1="42" x2="190" y2="6" stroke="#a855f7" strokeWidth="1" />
                        </svg>
                      </div>
                      <div className="flex items-center gap-2 font-mono text-lg font-black tracking-widest text-white drop-shadow-md z-10" dir="ltr">
                        {loginCaptchaCode.split('').map((char, idx) => (
                          <span
                            key={idx}
                            style={{
                              transform: `rotate(${(idx % 2 === 0 ? 1 : -1) * ((idx + 2) * 3)}deg) translateY(${idx % 2 === 0 ? '-1px' : '2px'})`,
                              display: 'inline-block',
                            }}
                            className={
                              idx % 3 === 0
                                ? 'text-sky-400'
                                : idx % 3 === 1
                                ? 'text-emerald-400'
                                : 'text-amber-300'
                            }
                          >
                            {char}
                          </span>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={regenerateLoginCaptcha}
                        title={lang === 'fa' ? 'تغییر کد کپچا' : 'Refresh captcha code'}
                        className="z-10 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                      >
                        <RefreshCw className="w-4 h-4" />
                      </button>
                    </div>

                    {/* User Captcha Input */}
                    <div className="relative">
                      <input
                        type="text"
                        dir="ltr"
                        required
                        maxLength={8}
                        value={loginCaptchaInput}
                        onChange={(e) => setLoginCaptchaInput(e.target.value.toUpperCase())}
                        placeholder={lang === 'fa' ? 'کد بالا را وارد کنید' : 'Enter captcha'}
                        className="w-full px-3.5 py-2.5 text-sm font-mono tracking-widest uppercase rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500 placeholder:normal-case placeholder:font-sans placeholder:tracking-normal"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold transition-colors cursor-pointer shadow-sm"
                >
                  {lang === 'fa' ? 'ورود به حساب کاربری' : 'Sign In to DaneshYar'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {lang === 'fa' ? 'نام و نام خانوادگی' : 'Full Name'}
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3" />
                      <input
                        type="text"
                        required
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        placeholder={lang === 'fa' ? 'مثال: نیما محمدی' : 'Nima Mohammadi'}
                        className="w-full ps-9 pe-3 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {lang === 'fa' ? 'نقش دانشگاهی' : 'Academic Role'}
                    </label>
                    <select
                      value={regRole}
                      onChange={(e) => setRegRole(e.target.value as Exclude<UserRole, 'admin'>)}
                      className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                    >
                      <option value="student">{lang === 'fa' ? '🎓 دانشجو' : '🎓 Student'}</option>
                      <option value="professor">{lang === 'fa' ? '👨‍🏫 استاد / هیئت علمی' : '👨‍🏫 Professor'}</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {lang === 'fa' ? 'ایمیل' : 'Email'}
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3" />
                      <input
                        type="email"
                        dir="ltr"
                        required
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        placeholder="name@university.edu"
                        className="w-full ps-9 pe-3 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {lang === 'fa' ? 'رمز عبور' : 'Password'}
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3" />
                      <input
                        type={showRegPassword ? 'text' : 'password'}
                        dir="ltr"
                        required
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full ps-9 pe-9 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                      />
                      <button
                        type="button"
                        onClick={() => setShowRegPassword((v) => !v)}
                        aria-label={showRegPassword ? 'Hide password' : 'Show password'}
                        className="absolute top-1/2 -translate-y-1/2 end-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                      >
                        {showRegPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {lang === 'fa' ? 'دانشگاه' : 'University'}
                    </label>
                    <div className="relative">
                      <Building2 className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3" />
                      <input
                        type="text"
                        value={regUniversity}
                        onChange={(e) => setRegUniversity(e.target.value)}
                        placeholder={lang === 'fa' ? 'دانشگاه تهران / شریف' : 'University name'}
                        className="w-full ps-9 pe-3 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {lang === 'fa' ? 'رشته و گرایش' : 'Field of Study'}
                    </label>
                    <div className="relative">
                      <GraduationCap className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3" />
                      <input
                        type="text"
                        value={regField}
                        onChange={(e) => setRegField(e.target.value)}
                        placeholder={lang === 'fa' ? 'مهندسی برق / کامپیوتر' : 'Major / Field'}
                        className="w-full ps-9 pe-3 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                      />
                    </div>
                  </div>
                </div>

                {/* 3D Profile Avatar Picker for New User */}
                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-sky-500" />
                      <span>{lang === 'fa' ? 'انتخاب آواتار ۳بعدی پروفایل' : 'Choose 3D Profile Avatar'}</span>
                    </label>
                    <span className="text-[11px] text-slate-400">
                      {lang === 'fa' ? 'ساخت خودکار پروفایل' : 'Auto Profile'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 overflow-x-auto p-2 rounded-2xl bg-slate-100/70 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 no-scrollbar">
                    {REG_AVATAR_PRESETS.map((p) => {
                      const isSel = selectedAvatar === p.url;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setSelectedAvatar(p.url)}
                          title={p.nameFa}
                          className={`relative w-10 h-10 rounded-xl shrink-0 p-0.5 transition-all cursor-pointer ${
                            isSel
                              ? 'ring-2 ring-sky-500 scale-105 bg-sky-100 dark:bg-sky-950 shadow-sm'
                              : 'opacity-70 hover:opacity-100 hover:scale-105'
                          }`}
                        >
                          <img src={p.url} alt={p.nameFa} className="w-full h-full object-cover rounded-lg" />
                          {isSel && (
                            <span className="absolute -top-1 -end-1 w-3.5 h-3.5 rounded-full bg-sky-600 text-white flex items-center justify-center text-[9px] font-bold">
                              ✓
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* CAPTCHA Security Verification */}
                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                      <Shield className="w-3.5 h-3.5 text-sky-500" />
                      <span>{lang === 'fa' ? 'کد امنیتی کپچا' : 'Security CAPTCHA'}</span>
                    </label>
                    <span className="text-[11px] text-slate-400">
                      {lang === 'fa' ? 'تأیید هویت ضد ربات' : 'Anti-bot verification'}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 items-center">
                    {/* Visual Captcha Box with distortion and noise lines */}
                    <div className="relative overflow-hidden flex items-center justify-between px-3.5 py-2 rounded-xl bg-slate-900/90 dark:bg-slate-950 border border-slate-700 select-none shadow-inner">
                      <div className="absolute inset-0 pointer-events-none opacity-30">
                        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
                          <line x1="0" y1="10" x2="220" y2="38" stroke="#38bdf8" strokeWidth="1.5" />
                          <line x1="0" y1="36" x2="220" y2="12" stroke="#f43f5e" strokeWidth="1.5" />
                          <line x1="15" y1="42" x2="190" y2="6" stroke="#a855f7" strokeWidth="1" />
                        </svg>
                      </div>
                      <div className="flex items-center gap-2 font-mono text-lg font-black tracking-widest text-white drop-shadow-md z-10" dir="ltr">
                        {regCaptchaCode.split('').map((char, idx) => (
                          <span
                            key={idx}
                            style={{
                              transform: `rotate(${(idx % 2 === 0 ? 1 : -1) * ((idx + 2) * 3)}deg) translateY(${idx % 2 === 0 ? '-1px' : '2px'})`,
                              display: 'inline-block',
                            }}
                            className={
                              idx % 3 === 0
                                ? 'text-sky-400'
                                : idx % 3 === 1
                                ? 'text-emerald-400'
                                : 'text-amber-300'
                            }
                          >
                            {char}
                          </span>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={regenerateRegCaptcha}
                        title={lang === 'fa' ? 'تغییر کد کپچا' : 'Refresh captcha code'}
                        className="z-10 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                      >
                        <RefreshCw className="w-4 h-4" />
                      </button>
                    </div>

                    {/* User Captcha Input */}
                    <div className="relative">
                      <input
                        type="text"
                        dir="ltr"
                        required
                        maxLength={8}
                        value={regCaptchaInput}
                        onChange={(e) => setRegCaptchaInput(e.target.value.toUpperCase())}
                        placeholder={lang === 'fa' ? 'کد بالا را وارد کنید' : 'Enter captcha'}
                        className="w-full px-3.5 py-2.5 text-sm font-mono tracking-widest uppercase rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500 placeholder:normal-case placeholder:font-sans placeholder:tracking-normal"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold transition-colors cursor-pointer shadow-sm"
                >
                  {lang === 'fa' ? 'ایجاد حساب و ورود' : 'Create Account & Continue'}
                </button>
              </form>
            )}

            <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                <span>
                  {lang === 'fa'
                    ? 'نشست شما به‌صورت امن با احراز هویت گوگل یا حساب محلی ذخیره می‌شود.'
                    : 'Your session is securely persisted with Google Auth or local account storage.'}
                </span>
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
