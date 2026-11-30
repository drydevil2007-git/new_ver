'use client';
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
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
import { signInWithGoogleAccount } from '../lib/googleAuth';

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

// Convert Persian (Û°-Û¹) and Arabic-Indic (Ù -Ù©) digits to Latin (0-9) so Iranian keyboards never break CAPTCHA or credentials
function normalizeDigits(input: string): string {
  return input
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660));
}

async function hashPassword(password: string): Promise<string> {
  try {
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      const data = new TextEncoder().encode(`dy_salt_v2::${password}`);
      const buf = await crypto.subtle.digest('SHA-256', data);
      return 'sha256:' + Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
    }
  } catch {
    // Fallback below if insecure HTTP context disables crypto.subtle
  }
  return `plain:${password}`;
}

async function verifyPassword(stored: string, candidate: string): Promise<boolean> {
  if (!stored) return false;
  if (stored.startsWith('sha256:')) {
    return (await hashPassword(candidate)) === stored;
  }
  if (stored.startsWith('plain:')) {
    return stored === `plain:${candidate}`;
  }
  // Backward compatibility with legacy plaintext entries
  return stored === candidate;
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

// Authorized system administrator accounts (recognized strictly upon standard email + password or verified Google sign-in)
const AUTHORIZED_ADMIN_EMAILS = [
  'hashssshdh@gmail.com',
  'drydevil2007@gmail.com',
  'admin@danshyar.ir',
  'admin@gmail.com',
];

const makeSvgAvatar = (bg: string, fg: string, symbol: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><rect width="128" height="128" rx="28" fill="${bg}"/><circle cx="64" cy="48" r="22" fill="${fg}" opacity="0.9"/><path d="M26 112c0-21 17-34 38-34s38 13 38 34" fill="${fg}" opacity="0.9"/><text x="64" y="55" text-anchor="middle" font-family="system-ui,sans-serif" font-size="18" font-weight="800" fill="${bg}">${symbol}</text></svg>`
  )}`;

const REG_AVATAR_PRESETS = [
  { id: 'p1', nameFa: 'Ù…Ù‡Ù†Ø¯Ø³ Ù†Ø±Ù…â€ŒØ§ÙØ²Ø§Ø±', url: makeSvgAvatar('#0ea5e9', '#ffffff', '</>') },
  { id: 'p2', nameFa: 'Ù¾Ú˜ÙˆÙ‡Ø´Ú¯Ø± ÙÛŒØ²ÛŒÚ©', url: makeSvgAvatar('#6366f1', '#ffffff', 'Ïˆ') },
  { id: 'p3', nameFa: 'Ù…Ù‡Ù†Ø¯Ø³ Ø¨Ø±Ù‚', url: makeSvgAvatar('#f59e0b', '#ffffff', 'Î©') },
  { id: 'p4', nameFa: 'Ø¯Ø§Ù†Ø´Ù…Ù†Ø¯ Ø¯Ø§Ø¯Ù‡', url: makeSvgAvatar('#8b5cf6', '#ffffff', 'Î£') },
  { id: 'p5', nameFa: 'Ø¯Ø§Ù†Ø´Ø¬ÙˆÛŒ Ù¾Ø²Ø´Ú©ÛŒ', url: makeSvgAvatar('#10b981', '#ffffff', '+') },
  { id: 'p6', nameFa: 'Ù…Ù‡Ù†Ø¯Ø³ Ù‡ÙˆØ§ÙØ¶Ø§', url: makeSvgAvatar('#ec4899', '#ffffff', 'Î”') },
  { id: 'p7', nameFa: 'Ø±ÛŒØ§Ø¶ÛŒâ€ŒØ¯Ø§Ù†', url: makeSvgAvatar('#14b8a6', '#ffffff', 'Ï€') },
  { id: 'p8', nameFa: 'Ù…Ù‡Ù†Ø¯Ø³ Ù…Ú©Ø§Ù†ÛŒÚ©', url: makeSvgAvatar('#f97316', '#ffffff', 'âš™') },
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
      const isAuthorizedAdmin = AUTHORIZED_ADMIN_EMAILS.includes(email);

      if (isAuthorizedAdmin) {
        const adminSession: UserSession = {
          id: `admin-${gUser.uid}`,
          name: gUser.name || (lang === 'fa' ? 'Ù…Ø¯ÛŒØ± Ø§Ø±Ø´Ø¯ Ø³ÛŒØ³ØªÙ…' : 'System Administrator'),
          email,
          university: lang === 'fa' ? 'Ø¯Ø§Ù†Ø´Ú¯Ø§Ù‡ ØµÙ†Ø¹ØªÛŒ Ø´Ø±ÛŒÙ' : 'Sharif University',
          field: lang === 'fa' ? 'Ù…Ø¯ÛŒØ±ÛŒØª Ø§Ø±Ø´Ø¯ Ø³ÛŒØ³ØªÙ…' : 'System Administration',
          role: 'admin',
          avatarInitials: computeInitials(gUser.name || 'Ù…Ø¯ÛŒØ± Ø§Ø±Ø´Ø¯'),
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
        university: existing?.university || (lang === 'fa' ? 'Ø¯Ø§Ù†Ø´Ú¯Ø§Ù‡ ØµÙ†Ø¹ØªÛŒ Ø§Ù…ÛŒØ±Ú©Ø¨ÛŒØ±' : 'Amirkabir University'),
        field: existing?.field || (lang === 'fa' ? 'Ù…Ù‡Ù†Ø¯Ø³ÛŒ Ú©Ø§Ù…Ù¾ÛŒÙˆØªØ± / Ù‡ÙˆØ´ Ù…ØµÙ†ÙˆØ¹ÛŒ' : 'Computer Engineering'),
        role: existing && existing.role !== 'admin' ? existing.role : 'student',
        avatarInitials: computeInitials(gUser.name || email),
        joinedAt: existing?.joinedAt || new Date().toLocaleDateString(lang === 'fa' ? 'fa-IR' : 'en-US'),
        photoURL: existing?.photoURL || defaultGoogleAvatar,
        studentId,
        bio: existing?.bio || (lang === 'fa' ? 'Ø¯Ø§Ù†Ø´Ø¬ÙˆÛŒ Ù…Ø´ØªØ§Ù‚ ÛŒØ§Ø¯Ú¯ÛŒØ±ÛŒ Ø¯Ø± Ø¯Ø§Ù†Ø´ÛŒØ§Ø±' : 'Enthusiastic learner at DaneshYar'),
        academicLevel: existing?.academicLevel || 'Ú©Ø§Ø±Ø´Ù†Ø§Ø³ÛŒ',
        semester: existing?.semester || 'ØªØ±Ù… Û³',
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
            ? 'Ù¾Ù†Ø¬Ø±Ù‡ ÙˆØ±ÙˆØ¯ Ø¨Ø§ Ú¯ÙˆÚ¯Ù„ Ø¨Ø³ØªÙ‡ Ø´Ø¯. Ø¯Ø± ØµÙˆØ±Øª ØªÙ…Ø§ÛŒÙ„ Ø¯ÙˆØ¨Ø§Ø±Ù‡ ØªÙ„Ø§Ø´ Ú©Ù†ÛŒØ¯.'
            : 'Google Sign-In popup was closed before finishing.'
        );
      } else if (code === 'auth/popup-blocked') {
        setErrorMsg(
          lang === 'fa'
            ? 'Ù…Ø±ÙˆØ±Ú¯Ø± Ù¾Ù†Ø¬Ø±Ù‡ ÙˆØ±ÙˆØ¯ Ú¯ÙˆÚ¯Ù„ Ø±Ø§ Ù…Ø³Ø¯ÙˆØ¯ Ú©Ø±Ø¯Ø› Ù„Ø·ÙØ§Ù‹ Ù…Ø¬ÙˆØ² Pop-up Ø±Ø§ ÙØ¹Ø§Ù„ Ú©Ù†ÛŒØ¯.'
            : 'Browser blocked the sign-in popup. Please allow popups for this site.'
        );
      } else if (code === 'auth/unauthorized-domain') {
        setErrorMsg(
          lang === 'fa'
            ? 'Ø¯Ø§Ù…Ù†Ù‡ Ø³Ø§ÛŒØª Ø¯Ø± Firebase Ù…Ø¬Ø§Ø² Ù†ÛŒØ³Øª. Ù„Ø·ÙØ§Ù‹ Ø§Ø² danshyar-edu.web.app Ø§Ø³ØªÙØ§Ø¯Ù‡ Ú©Ù†ÛŒØ¯ ÛŒØ§ Ø¨Ø§ Ù…Ø¯ÛŒØ± Ø³Ø§ÛŒØª ØªÙ…Ø§Ø³ Ø¨Ú¯ÛŒØ±ÛŒØ¯.'
            : 'This domain is not authorized in Firebase. Please use danshyar-edu.web.app or contact admin.'
        );
      } else {
        setErrorMsg(
          lang === 'fa'
            ? `Ø®Ø·Ø§ Ø¯Ø± ÙˆØ±ÙˆØ¯ Ø¨Ø§ Ø­Ø³Ø§Ø¨ Ú¯ÙˆÚ¯Ù„: ${err?.message || 'Ù„Ø·ÙØ§Ù‹ Ø¯ÙˆØ¨Ø§Ø±Ù‡ ØªÙ„Ø§Ø´ Ú©Ù†ÛŒØ¯.'}`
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
      name: lang === 'fa' ? 'Ø¯Ø§Ù†Ø´Ø¬ÙˆÛŒ Ù…Ù‡Ù…Ø§Ù† Ø¯Ø§Ù†Ø´ÛŒØ§Ø±' : 'DaneshYar Guest Student',
      email: `guest.${guestId.toLowerCase()}@danshyar.ir`,
      university: lang === 'fa' ? 'Ø¯Ø§Ù†Ø´Ú¯Ø§Ù‡ ØµÙ†Ø¹ØªÛŒ Ø´Ø±ÛŒÙ' : 'Sharif University of Technology',
      field: lang === 'fa' ? 'Ù…Ù‡Ù†Ø¯Ø³ÛŒ Ø¨Ø±Ù‚ Ùˆ Ú©Ø§Ù…Ù¾ÛŒÙˆØªØ±' : 'Electrical & Computer Engineering',
      role: 'student',
      avatarInitials: 'Ø¯Ù…',
      joinedAt: new Date().toLocaleDateString(lang === 'fa' ? 'fa-IR' : 'en-US'),
      photoURL: REG_AVATAR_PRESETS[0].url,
      studentId: guestId,
      bio: lang === 'fa' ? 'ÙˆØ±ÙˆØ¯ Ø³Ø±ÛŒØ¹ Ø¨Ø±Ø§ÛŒ Ø§Ø³ØªÙØ§Ø¯Ù‡ Ø§Ø² Ø¢Ø²Ù…Ø§ÛŒØ´Ú¯Ø§Ù‡ Ù‡ÙˆØ´ Ù…ØµÙ†ÙˆØ¹ÛŒ Ùˆ Ù…Ø¯Ù„â€ŒÙ‡Ø§ÛŒ Ø³Ù‡â€ŒØ¨Ø¹Ø¯ÛŒ' : 'Quick guest session for AI lab and 3D models',
      academicLevel: lang === 'fa' ? 'Ú©Ø§Ø±Ø´Ù†Ø§Ø³ÛŒ' : 'Undergraduate',
      semester: lang === 'fa' ? 'ØªØ±Ù… Û´' : 'Semester 4',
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
          ? 'Ù„Ø·ÙØ§Ù‹ Ø§ÛŒÙ…ÛŒÙ„ Ø¯Ø§Ù†Ø´Ú¯Ø§Ù‡ÛŒ Ùˆ Ø±Ù…Ø² Ø¹Ø¨ÙˆØ± Ø±Ø§ ÙˆØ§Ø±Ø¯ Ú©Ù†ÛŒØ¯.'
          : 'Please enter both email and password.'
      );
      return;
    }

    if (pass.length < 4) {
      setErrorMsg(
        lang === 'fa'
          ? 'Ø±Ù…Ø² Ø¹Ø¨ÙˆØ± Ø¨Ø§ÛŒØ¯ Ø­Ø¯Ø§Ù‚Ù„ Û´ Ú©Ø§Ø±Ø§Ú©ØªØ± Ø¨Ø§Ø´Ø¯.'
          : 'Password must be at least 4 characters.'
      );
      return;
    }

    // CAPTCHA verification check for login (supports Persian/Arabic numerals)
    const normalizedCaptcha = normalizeDigits(loginCaptchaInput).trim().toUpperCase();
    if (!normalizedCaptcha || normalizedCaptcha !== loginCaptchaCode.toUpperCase()) {
      setErrorMsg(
        lang === 'fa'
          ? 'Ú©Ø¯ Ø§Ù…Ù†ÛŒØªÛŒ Ú©Ù¾Ú†Ø§ Ù†Ø§Ø¯Ø±Ø³Øª Ø§Ø³ØªØ› Ù„Ø·ÙØ§Ù‹ Ø¯ÙˆØ¨Ø§Ø±Ù‡ ØªÙ„Ø§Ø´ Ú©Ù†ÛŒØ¯.'
          : 'Security CAPTCHA is incorrect. Please try again with the new code.'
      );
      regenerateLoginCaptcha();
      return;
    }

    const stored = getStoredUsers();
    const matched = stored.find((u) => u.email.toLowerCase() === email);

    if (matched) {
      if (!matched.password) {
        setErrorMsg(
          lang === 'fa'
            ? 'Ø§ÛŒÙ† Ø­Ø³Ø§Ø¨ Ø¨Ø§ Ú¯ÙˆÚ¯Ù„ Ø³Ø§Ø®ØªÙ‡ Ø´Ø¯Ù‡ Ø§Ø³ØªØ› Ù„Ø·ÙØ§Ù‹ Ø¨Ø§ Ø¯Ú©Ù…Ù‡ Â«ÙˆØ±ÙˆØ¯ Ø¨Ø§ Ø­Ø³Ø§Ø¨ Ú¯ÙˆÚ¯Ù„Â» ÙˆØ§Ø±Ø¯ Ø´ÙˆÛŒØ¯.'
            : 'This account was created with Google. Please use Continue with Google.'
        );
        regenerateLoginCaptcha();
        return;
      }
      const ok = await verifyPassword(matched.password, pass);
      if (!ok) {
        setErrorMsg(lang === 'fa' ? 'Ø±Ù…Ø² Ø¹Ø¨ÙˆØ± Ù†Ø§Ø¯Ø±Ø³Øª Ø§Ø³Øª.' : 'Incorrect password.');
        regenerateLoginCaptcha();
        return;
      }
      const { password: _pwd, ...session } = matched;
      const isAdmin = AUTHORIZED_ADMIN_EMAILS.includes(email);
      onLoginSuccess({ ...session, role: isAdmin ? 'admin' : (session.role === 'admin' ? 'student' : session.role) }, false);
      onClose();
      return;
    }

    if (AUTHORIZED_ADMIN_EMAILS.includes(email)) {
      setErrorMsg(
        lang === 'fa'
          ? 'Ø¨Ø±Ø§ÛŒ ÙˆØ±ÙˆØ¯ Ø¨Ù‡ Ø­Ø³Ø§Ø¨ Ù…Ø¯ÛŒØ±ÛŒØªØŒ Ø§Ø² Â«ÙˆØ±ÙˆØ¯ Ø¨Ø§ Ø­Ø³Ø§Ø¨ Ú¯ÙˆÚ¯Ù„Â» Ø§Ø³ØªÙØ§Ø¯Ù‡ Ú©Ù†ÛŒØ¯ ÛŒØ§ Ø§Ø¨ØªØ¯Ø§ Ø¯Ø± ØªØ¨ Ø«Ø¨Øªâ€ŒÙ†Ø§Ù… Ø±Ù…Ø² Ø¹Ø¨ÙˆØ± ØªÙ†Ø¸ÛŒÙ… Ù†Ù…Ø§ÛŒÛŒØ¯.'
          : 'For administrator login, please sign in with Google or register a password first.'
      );
      regenerateLoginCaptcha();
      return;
    }

    // No mock demo user generation: prompt the user to register first
    setErrorMsg(
      lang === 'fa'
        ? 'Ø­Ø³Ø§Ø¨ Ú©Ø§Ø±Ø¨Ø±ÛŒ Ø¨Ø§ Ø§ÛŒÙ† Ù…Ø´Ø®ØµØ§Øª ÛŒØ§ÙØª Ù†Ø´Ø¯. Ù„Ø·ÙØ§Ù‹ Ø§Ø¨ØªØ¯Ø§ Ø¯Ø± ØªØ¨ Ø«Ø¨Øªâ€ŒÙ†Ø§Ù… Ø­Ø³Ø§Ø¨ Ø¨Ø³Ø§Ø²ÛŒØ¯ ÛŒØ§ Ø¨Ø§ Ø­Ø³Ø§Ø¨ Ú¯ÙˆÚ¯Ù„ ÙˆØ§Ø±Ø¯ Ø´ÙˆÛŒØ¯.'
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
          ? 'Ù†Ø§Ù…ØŒ Ø§ÛŒÙ…ÛŒÙ„ Ù…Ø¹ØªØ¨Ø± Ùˆ Ø±Ù…Ø² Ø¹Ø¨ÙˆØ± Ø­Ø¯Ø§Ù‚Ù„ Û´ Ú©Ø§Ø±Ø§Ú©ØªØ±ÛŒ Ø§Ù„Ø²Ø§Ù…ÛŒ Ø§Ø³Øª.'
          : 'Name, valid email, and a password (min 4 chars) are required.'
      );
      return;
    }

    // Prevent duplicate registration overwrite
    const alreadyExists = getStoredUsers().some((u) => u.email.toLowerCase() === email);
    if (alreadyExists) {
      setErrorMsg(
        lang === 'fa'
          ? 'Ø§ÛŒÙ† Ø§ÛŒÙ…ÛŒÙ„ Ù‚Ø¨Ù„Ø§Ù‹ Ø«Ø¨Øªâ€ŒÙ†Ø§Ù… Ø´Ø¯Ù‡ Ø§Ø³Øª. Ù„Ø·ÙØ§Ù‹ Ø¨Ù‡ ØªØ¨ Â«ÙˆØ±ÙˆØ¯Â» Ø¨Ø±ÙˆÛŒØ¯ ÛŒØ§ Ø¨Ø§ Ú¯ÙˆÚ¯Ù„ ÙˆØ§Ø±Ø¯ Ø´ÙˆÛŒØ¯.'
          : 'This email is already registered. Please switch to Sign In or use Google.'
      );
      return;
    }

    // CAPTCHA verification check (supports Persian/Arabic numerals)
    const normalizedRegCaptcha = normalizeDigits(regCaptchaInput).trim().toUpperCase();
    if (!normalizedRegCaptcha || normalizedRegCaptcha !== regCaptchaCode.toUpperCase()) {
      setErrorMsg(
        lang === 'fa'
          ? 'Ú©Ø¯ Ø§Ù…Ù†ÛŒØªÛŒ Ú©Ù¾Ú†Ø§ Ù†Ø§Ø¯Ø±Ø³Øª Ø§Ø³ØªØ› Ù„Ø·ÙØ§Ù‹ Ú©Ø¯ Ø¬Ø¯ÛŒØ¯ Ø±Ø§ ÙˆØ§Ø±Ø¯ Ú©Ù†ÛŒØ¯.'
          : 'Security CAPTCHA is incorrect. Please try again with the new code.'
      );
      regenerateRegCaptcha();
      return;
    }

    // Standard registration strictly assigns student or professor role with full auto-created profile
    const defaultAvatarUrl = selectedAvatar || REG_AVATAR_PRESETS[0].url;
    const studentId = `DY-${Math.floor(10000 + Math.random() * 90000)}`;

    const session: UserSession = {
      id: `usr-${Date.now()}`,
      name,
      email,
      university: regUniversity.trim() || (lang === 'fa' ? 'Ø¯Ø§Ù†Ø´Ú¯Ø§Ù‡ ØµÙ†Ø¹ØªÛŒ Ø§Ù…ÛŒØ±Ú©Ø¨ÛŒØ±' : 'Amirkabir University'),
      field: regField.trim() || (lang === 'fa' ? 'Ù…Ù‡Ù†Ø¯Ø³ÛŒ Ø¨Ø±Ù‚ / Ú©Ø§Ù…Ù¾ÛŒÙˆØªØ±' : 'Engineering'),
      role: regRole,
      avatarInitials: computeInitials(name),
      joinedAt: new Date().toLocaleDateString(lang === 'fa' ? 'fa-IR' : 'en-US'),
      photoURL: defaultAvatarUrl,
      studentId,
      bio: lang === 'fa'
        ? `Ø¯Ø§Ù†Ø´Ø¬ÙˆÛŒ ${regField.trim() || 'Ù…Ù‡Ù†Ø¯Ø³ÛŒ'} Ø¯Ø± ${regUniversity.trim() || 'Ø¯Ø§Ù†Ø´Ú¯Ø§Ù‡'}`
        : `Student of ${regField.trim() || 'Engineering'} at ${regUniversity.trim() || 'University'}`,
      academicLevel: lang === 'fa' ? 'Ú©Ø§Ø±Ø´Ù†Ø§Ø³ÛŒ' : 'Undergraduate',
      semester: lang === 'fa' ? 'ØªØ±Ù… Û³' : 'Semester 3',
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
            aria-label={lang === 'fa' ? 'Ø­Ø³Ø§Ø¨ Ú©Ø§Ø±Ø¨Ø±ÛŒ Ø¯Ø§Ù†Ø´ÛŒØ§Ø±' : 'DaneshYar Authentication'}
            className="my-auto glass-surface bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-5 shadow-2xl border border-white/60 dark:border-white/10"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                  {lang === 'fa' ? 'Ø­Ø³Ø§Ø¨ Ú©Ø§Ø±Ø¨Ø±ÛŒ Ø¯Ø§Ù†Ø´ÛŒØ§Ø±' : 'DaneshYar Account'}
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                  {lang === 'fa'
                    ? 'Ø¨Ø§ Ø­Ø³Ø§Ø¨ Ú¯ÙˆÚ¯Ù„ ÛŒØ§ Ø§ÛŒÙ…ÛŒÙ„ Ø¯Ø§Ù†Ø´Ú¯Ø§Ù‡ÛŒ ÙˆØ§Ø±Ø¯ Ø´ÙˆÛŒØ¯ ØªØ§ Ù¾ÛŒØ´Ø±ÙØª Ø¯Ø±ÙˆØ³ Ùˆ ÛŒØ§Ø¯Ø¯Ø§Ø´Øªâ€ŒÙ‡Ø§ÛŒ Ø´Ù…Ø§ Ø°Ø®ÛŒØ±Ù‡ Ø´ÙˆØ¯.'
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
                        ? 'Ù¾Ø®Ø´ ØµØ¯Ø§ÛŒ Ù…ÙˆØ³ÛŒÙ‚ÛŒ'
                        : 'Unmute soundtrack audio'
                      : lang === 'fa'
                      ? 'Ù‚Ø·Ø¹ ØµØ¯Ø§ÛŒ Ù…ÙˆØ³ÛŒÙ‚ÛŒ'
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
                  aria-label={lang === 'fa' ? 'Ø¨Ø³ØªÙ†' : 'Close'}
                  className="min-w-[40px] min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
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
                  ? lang === 'fa' ? 'Ø¯Ø± Ø­Ø§Ù„ Ø§ØªØµØ§Ù„ Ø¨Ù‡ Ú¯ÙˆÚ¯Ù„...' : 'Connecting to Google...'
                  : lang === 'fa' ? 'ÙˆØ±ÙˆØ¯ Ø¨Ø§ Ø­Ø³Ø§Ø¨ Ú¯ÙˆÚ¯Ù„' : 'Continue with Google'}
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
                  ? 'ÙˆØ±ÙˆØ¯ Ø³Ø±ÛŒØ¹ Ù…Ù‡Ù…Ø§Ù† (Ø¨Ø¯ÙˆÙ† Ù†ÛŒØ§Ø² Ø¨Ù‡ Ø«Ø¨Øªâ€ŒÙ†Ø§Ù…)'
                  : 'Quick Guest Student Entry (No Sign-Up Needed)'}
              </span>
            </button>

            <div className="relative flex items-center justify-center">
              <div className="absolute inset-x-0 h-px bg-slate-200 dark:bg-slate-800" />
              <span className="relative px-3 bg-white dark:bg-slate-900 text-[11px] font-medium text-slate-400">
                {lang === 'fa' ? 'ÛŒØ§ Ø¨Ø§ Ø§ÛŒÙ…ÛŒÙ„ Ùˆ Ø±Ù…Ø² Ø¹Ø¨ÙˆØ±' : 'or with email and password'}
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
                <span>{lang === 'fa' ? 'ÙˆØ±ÙˆØ¯' : 'Sign In'}</span>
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
                <span>{lang === 'fa' ? 'Ø«Ø¨Øªâ€ŒÙ†Ø§Ù…' : 'Register'}</span>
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
                    {lang === 'fa' ? 'Ø§ÛŒÙ…ÛŒÙ„' : 'Email Address'}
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
                    {lang === 'fa' ? 'Ø±Ù…Ø² Ø¹Ø¨ÙˆØ±' : 'Password'}
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5" />
                    <input
                      type={showLoginPassword ? 'text' : 'password'}
                      dir="ltr"
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢"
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
                      <span>{lang === 'fa' ? 'Ú©Ø¯ Ø§Ù…Ù†ÛŒØªÛŒ Ú©Ù¾Ú†Ø§' : 'Security CAPTCHA'}</span>
                    </label>
                    <span className="text-[11px] text-slate-400">
                      {lang === 'fa' ? 'ØªØ£ÛŒÛŒØ¯ Ù‡ÙˆÛŒØª Ø¶Ø¯ Ø±Ø¨Ø§Øª' : 'Anti-bot verification'}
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
                        title={lang === 'fa' ? 'ØªØºÛŒÛŒØ± Ú©Ø¯ Ú©Ù¾Ú†Ø§' : 'Refresh captcha code'}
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
                        placeholder={lang === 'fa' ? 'Ú©Ø¯ Ø¨Ø§Ù„Ø§ Ø±Ø§ ÙˆØ§Ø±Ø¯ Ú©Ù†ÛŒØ¯' : 'Enter captcha'}
                        className="w-full px-3.5 py-2.5 text-sm font-mono tracking-widest uppercase rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500 placeholder:normal-case placeholder:font-sans placeholder:tracking-normal"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold transition-colors cursor-pointer shadow-sm"
                >
                  {lang === 'fa' ? 'ÙˆØ±ÙˆØ¯ Ø¨Ù‡ Ø­Ø³Ø§Ø¨ Ú©Ø§Ø±Ø¨Ø±ÛŒ' : 'Sign In to DaneshYar'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {lang === 'fa' ? 'Ù†Ø§Ù… Ùˆ Ù†Ø§Ù… Ø®Ø§Ù†ÙˆØ§Ø¯Ú¯ÛŒ' : 'Full Name'}
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3" />
                      <input
                        type="text"
                        required
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        placeholder={lang === 'fa' ? 'Ù…Ø«Ø§Ù„: Ù†ÛŒÙ…Ø§ Ù…Ø­Ù…Ø¯ÛŒ' : 'Nima Mohammadi'}
                        className="w-full ps-9 pe-3 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {lang === 'fa' ? 'Ù†Ù‚Ø´ Ø¯Ø§Ù†Ø´Ú¯Ø§Ù‡ÛŒ' : 'Academic Role'}
                    </label>
                    <select
                      value={regRole}
                      onChange={(e) => setRegRole(e.target.value as Exclude<UserRole, 'admin'>)}
                      className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                    >
                      <option value="student">{lang === 'fa' ? 'ðŸŽ“ Ø¯Ø§Ù†Ø´Ø¬Ùˆ' : 'ðŸŽ“ Student'}</option>
                      <option value="professor">{lang === 'fa' ? 'ðŸ‘¨â€ðŸ« Ø§Ø³ØªØ§Ø¯ / Ù‡ÛŒØ¦Øª Ø¹Ù„Ù…ÛŒ' : 'ðŸ‘¨â€ðŸ« Professor'}</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {lang === 'fa' ? 'Ø§ÛŒÙ…ÛŒÙ„' : 'Email'}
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
                      {lang === 'fa' ? 'Ø±Ù…Ø² Ø¹Ø¨ÙˆØ±' : 'Password'}
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3" />
                      <input
                        type={showRegPassword ? 'text' : 'password'}
                        dir="ltr"
                        required
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        placeholder="â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢"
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
                      {lang === 'fa' ? 'Ø¯Ø§Ù†Ø´Ú¯Ø§Ù‡' : 'University'}
                    </label>
                    <div className="relative">
                      <Building2 className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3" />
                      <input
                        type="text"
                        value={regUniversity}
                        onChange={(e) => setRegUniversity(e.target.value)}
                        placeholder={lang === 'fa' ? 'Ø¯Ø§Ù†Ø´Ú¯Ø§Ù‡ ØªÙ‡Ø±Ø§Ù† / Ø´Ø±ÛŒÙ' : 'University name'}
                        className="w-full ps-9 pe-3 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {lang === 'fa' ? 'Ø±Ø´ØªÙ‡ Ùˆ Ú¯Ø±Ø§ÛŒØ´' : 'Field of Study'}
                    </label>
                    <div className="relative">
                      <GraduationCap className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3" />
                      <input
                        type="text"
                        value={regField}
                        onChange={(e) => setRegField(e.target.value)}
                        placeholder={lang === 'fa' ? 'Ù…Ù‡Ù†Ø¯Ø³ÛŒ Ø¨Ø±Ù‚ / Ú©Ø§Ù…Ù¾ÛŒÙˆØªØ±' : 'Major / Field'}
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
                      <span>{lang === 'fa' ? 'Ø§Ù†ØªØ®Ø§Ø¨ Ø¢ÙˆØ§ØªØ§Ø± Û³Ø¨Ø¹Ø¯ÛŒ Ù¾Ø±ÙˆÙØ§ÛŒÙ„' : 'Choose 3D Profile Avatar'}</span>
                    </label>
                    <span className="text-[11px] text-slate-400">
                      {lang === 'fa' ? 'Ø³Ø§Ø®Øª Ø®ÙˆØ¯Ú©Ø§Ø± Ù¾Ø±ÙˆÙØ§ÛŒÙ„' : 'Auto Profile'}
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
                              âœ“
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
                      <span>{lang === 'fa' ? 'Ú©Ø¯ Ø§Ù…Ù†ÛŒØªÛŒ Ú©Ù¾Ú†Ø§' : 'Security CAPTCHA'}</span>
                    </label>
                    <span className="text-[11px] text-slate-400">
                      {lang === 'fa' ? 'ØªØ£ÛŒÛŒØ¯ Ù‡ÙˆÛŒØª Ø¶Ø¯ Ø±Ø¨Ø§Øª' : 'Anti-bot verification'}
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
                        title={lang === 'fa' ? 'ØªØºÛŒÛŒØ± Ú©Ø¯ Ú©Ù¾Ú†Ø§' : 'Refresh captcha code'}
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
                        placeholder={lang === 'fa' ? 'Ú©Ø¯ Ø¨Ø§Ù„Ø§ Ø±Ø§ ÙˆØ§Ø±Ø¯ Ú©Ù†ÛŒØ¯' : 'Enter captcha'}
                        className="w-full px-3.5 py-2.5 text-sm font-mono tracking-widest uppercase rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500 placeholder:normal-case placeholder:font-sans placeholder:tracking-normal"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold transition-colors cursor-pointer shadow-sm"
                >
                  {lang === 'fa' ? 'Ø§ÛŒØ¬Ø§Ø¯ Ø­Ø³Ø§Ø¨ Ùˆ ÙˆØ±ÙˆØ¯' : 'Create Account & Continue'}
                </button>
              </form>
            )}

            <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                <span>
                  {lang === 'fa'
                    ? 'Ù†Ø´Ø³Øª Ø´Ù…Ø§ Ø¨Ù‡â€ŒØµÙˆØ±Øª Ø§Ù…Ù† Ø¨Ø§ Ø§Ø­Ø±Ø§Ø² Ù‡ÙˆÛŒØª Ú¯ÙˆÚ¯Ù„ ÛŒØ§ Ø­Ø³Ø§Ø¨ Ù…Ø­Ù„ÛŒ Ø°Ø®ÛŒØ±Ù‡ Ù…ÛŒâ€ŒØ´ÙˆØ¯.'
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

