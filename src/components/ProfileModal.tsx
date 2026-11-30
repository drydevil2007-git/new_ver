'use client';
import React, { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Camera,
  Upload,
  Trash2,
  User,
  Building2,
  GraduationCap,
  Mail,
  Check,
  Sparkles,
  Link as LinkIcon,
  Crown,
  ShieldCheck,
  BadgeCheck,
  FileText,
  Calendar,
  CreditCard,
} from 'lucide-react';
import { Lang, UserSession } from '../types/app';

interface ProfileModalProps {
  lang: Lang;
  isOpen: boolean;
  user: UserSession | null;
  onClose: () => void;
  onUpdateUser: (updatedUser: UserSession) => void;
}

// Self-contained local SVG Data URI Academic Avatar Presets (Zero external network dependency)
const makeSvgAvatar = (bg: string, fg: string, symbol: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><rect width="128" height="128" rx="28" fill="${bg}"/><circle cx="64" cy="48" r="22" fill="${fg}" opacity="0.9"/><path d="M26 112c0-21 17-34 38-34s38 13 38 34" fill="${fg}" opacity="0.9"/><text x="64" y="55" text-anchor="middle" font-family="system-ui,sans-serif" font-size="18" font-weight="800" fill="${bg}">${symbol}</text></svg>`
  )}`;

const AVATAR_PRESETS = [
  { id: 'p1', nameFa: 'Ù…Ù‡Ù†Ø¯Ø³ Ú©Ø§Ù…Ù¾ÛŒÙˆØªØ±', nameEn: 'Software Engineer', url: makeSvgAvatar('#0ea5e9', '#ffffff', '</>') },
  { id: 'p2', nameFa: 'Ù¾Ú˜ÙˆÙ‡Ø´Ú¯Ø± ÙÛŒØ²ÛŒÚ©', nameEn: 'Physics Researcher', url: makeSvgAvatar('#6366f1', '#ffffff', 'Ïˆ') },
  { id: 'p3', nameFa: 'Ù…Ù‡Ù†Ø¯Ø³ Ø¨Ø±Ù‚', nameEn: 'Electrical Engineer', url: makeSvgAvatar('#f59e0b', '#ffffff', 'Î©') },
  { id: 'p4', nameFa: 'Ø¯Ø§Ù†Ø´Ù…Ù†Ø¯ Ø¯Ø§Ø¯Ù‡', nameEn: 'Data Scientist', url: makeSvgAvatar('#8b5cf6', '#ffffff', 'Î£') },
  { id: 'p5', nameFa: 'Ø¯Ø§Ù†Ø´Ø¬ÙˆÛŒ Ù¾Ø²Ø´Ú©ÛŒ', nameEn: 'Medical Scholar', url: makeSvgAvatar('#10b981', '#ffffff', '+') },
  { id: 'p6', nameFa: 'Ù…Ù‡Ù†Ø¯Ø³ Ù‡ÙˆØ§ÙØ¶Ø§', nameEn: 'Aerospace Pioneer', url: makeSvgAvatar('#ec4899', '#ffffff', 'Î”') },
  { id: 'p7', nameFa: 'Ø±ÛŒØ§Ø¶ÛŒâ€ŒØ¯Ø§Ù†', nameEn: 'Mathematician', url: makeSvgAvatar('#14b8a6', '#ffffff', 'Ï€') },
  { id: 'p8', nameFa: 'Ù…Ù‡Ù†Ø¯Ø³ Ù…Ú©Ø§Ù†ÛŒÚ©', nameEn: 'Mechanical Eng.', url: makeSvgAvatar('#f97316', '#ffffff', 'âš™') },
];

export const ProfileModal: React.FC<ProfileModalProps> = ({
  lang,
  isOpen,
  user,
  onClose,
  onUpdateUser,
}) => {
  const [name, setName] = useState(user?.name || '');
  const [university, setUniversity] = useState(user?.university || '');
  const [field, setField] = useState(user?.field || '');
  const [photoURL, setPhotoURL] = useState<string | null>(user?.photoURL || null);
  const [studentId, setStudentId] = useState(user?.studentId || `DY-${Math.floor(10000 + Math.random() * 90000)}`);
  const [bio, setBio] = useState(user?.bio || '');
  const [academicLevel, setAcademicLevel] = useState(user?.academicLevel || 'Ú©Ø§Ø±Ø´Ù†Ø§Ø³ÛŒ');
  const [semester, setSemester] = useState(user?.semester || 'ØªØ±Ù… Û³');
  const [customUrl, setCustomUrl] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [isCompressing, setIsCompressing] = useState(false);
  const [imgLoadError, setImgLoadError] = useState(false);
  const [activeTab, setActiveTab] = useState<'avatar' | 'info'>('avatar');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setUniversity(user.university);
      setField(user.field);
      setPhotoURL(user.photoURL || null);
      setImgLoadError(false);
      if (user.studentId) setStudentId(user.studentId);
      if (user.bio) setBio(user.bio);
      if (user.academicLevel) setAcademicLevel(user.academicLevel);
      if (user.semester) setSemester(user.semester);
    }
  }, [user, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !user) return null;

  // Handle local image file upload + client-side compression via HTML5 Canvas
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check mime type
    if (!file.type.startsWith('image/')) {
      alert(lang === 'fa' ? 'Ù„Ø·ÙØ§Ù‹ ÛŒÚ© ÙØ§ÛŒÙ„ ØªØµÙˆÛŒØ±ÛŒ Ù…Ø¹ØªØ¨Ø± Ø§Ù†ØªØ®Ø§Ø¨ Ú©Ù†ÛŒØ¯.' : 'Please select a valid image file.');
      return;
    }

    setIsCompressing(true);
    const reader = new FileReader();
    reader.onload = (readerEvent) => {
      const img = new Image();
      img.onload = () => {
        // Resize to 256x256 square crop for ultra-fast load and lightweight local storage
        const canvas = document.createElement('canvas');
        const size = 256;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');

        if (ctx) {
          const minDim = Math.min(img.width, img.height);
          const startX = (img.width - minDim) / 2;
          const startY = (img.height - minDim) / 2;

          ctx.drawImage(img, startX, startY, minDim, minDim, 0, 0, size, size);
          // Compress to WebP or JPEG at 0.85 quality (~20KB-40KB)
          const dataUrl = canvas.toDataURL('image/webp', 0.85);
          setPhotoURL(dataUrl);
        }
        setIsCompressing(false);
      };
      img.onerror = () => setIsCompressing(false);
      img.src = readerEvent.target?.result as string;
    };
    reader.onerror = () => setIsCompressing(false);
    reader.readAsDataURL(file);

    // Reset input value so same file can be re-uploaded if desired
    e.target.value = '';
  };

  const handleApplyCustomUrl = (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = customUrl.trim();
    if (trimmed && (trimmed.startsWith('https://') || trimmed.startsWith('http://') || trimmed.startsWith('data:image/'))) {
      setImgLoadError(false);
      setPhotoURL(trimmed);
      setCustomUrl('');
      setShowUrlInput(false);
    }
  };

  const handleRemovePhoto = () => {
    setImgLoadError(false);
    setPhotoURL(null);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim() || user.name;
    const parts = cleanName.split(' ').filter(Boolean);
    const avatarInitials = parts.length >= 2
      ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
      : cleanName.slice(0, 2).toUpperCase();

    const updated: UserSession = {
      ...user,
      name: cleanName,
      university: university.trim() || user.university,
      field: field.trim() || user.field,
      photoURL: photoURL || null,
      avatarInitials,
      studentId: studentId.trim(),
      bio: bio.trim(),
      academicLevel,
      semester,
    };

    onUpdateUser(updated);
    onClose();
  };

  const roleLabel = (role: UserSession['role']) => {
    if (role === 'admin') return lang === 'fa' ? 'ðŸ‘‘ Ù…Ø¯ÛŒØ± Ø§Ø±Ø´Ø¯ Ø³Ø§Ù…Ø§Ù†Ù‡' : 'ðŸ‘‘ Super Admin';
    if (role === 'professor') return lang === 'fa' ? 'Ø§Ø³ØªØ§Ø¯ Ø¯Ø§Ù†Ø´Ú¯Ø§Ù‡' : 'Professor';
    return lang === 'fa' ? 'Ø¯Ø§Ù†Ø´Ø¬Ùˆ' : 'Student';
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[110] bg-slate-950/75 backdrop-blur-xl flex items-start sm:items-center justify-center p-3 sm:p-5 overflow-y-auto"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={lang === 'fa' ? 'Ù¾Ø±ÙˆÙØ§ÛŒÙ„ Ùˆ ØªØµÙˆÛŒØ± Ú©Ø§Ø±Ø¨Ø±ÛŒ' : 'User Profile & Avatar'}
        className="my-auto glass-surface bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl rounded-3xl max-w-lg w-full p-5 sm:p-7 space-y-5 shadow-2xl border border-white/60 dark:border-white/10"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-200/80 dark:border-slate-800/80">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-sky-600 to-indigo-600 flex items-center justify-center text-white shadow-sm">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                {lang === 'fa' ? 'Ù…Ø¯ÛŒØ±ÛŒØª Ù¾Ø±ÙˆÙØ§ÛŒÙ„ Ú©Ø§Ø±Ø¨Ø±ÛŒ' : 'Profile & Avatar Settings'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {lang === 'fa' ? 'ÙˆÛŒØ±Ø§ÛŒØ´ ØªØµÙˆÛŒØ±ØŒ Ù…Ø´Ø®ØµØ§Øª Ø¯Ø§Ù†Ø´Ú¯Ø§Ù‡ÛŒ Ùˆ Ù†Ù‚Ø´' : 'Customize your avatar and academic info'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80">
          <button
            type="button"
            onClick={() => setActiveTab('avatar')}
            className={`py-2 text-xs sm:text-sm font-bold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'avatar'
                ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Camera className="w-4 h-4" />
            <span>{lang === 'fa' ? 'ØªØµÙˆÛŒØ± Ùˆ Ø¢ÙˆØ§ØªØ§Ø±' : 'Avatar & Photo'}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('info')}
            className={`py-2 text-xs sm:text-sm font-bold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'info'
                ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <User className="w-4 h-4" />
            <span>{lang === 'fa' ? 'Ù…Ø´Ø®ØµØ§Øª Ø¯Ø§Ù†Ø´Ú¯Ø§Ù‡ÛŒ' : 'Academic Info'}</span>
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-5">
          {/* TAB 1: AVATAR CUSTOMIZATION */}
          {activeTab === 'avatar' && (
            <div className="space-y-4">
              {/* Central Avatar Preview with Action Triggers */}
              <div className="flex flex-col items-center justify-center text-center p-4 rounded-2xl glass-subtle space-y-3">
                <div className="relative group">
                  <div
                    className={`w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden flex items-center justify-center text-2xl font-extrabold text-white shadow-xl ring-4 ring-white/80 dark:ring-slate-800 transition-transform group-hover:scale-105 ${
                      user.role === 'admin'
                        ? 'bg-gradient-to-tr from-amber-500 via-rose-500 to-indigo-600'
                        : user.role === 'professor'
                        ? 'bg-gradient-to-tr from-indigo-600 to-sky-600'
                        : 'bg-gradient-to-tr from-sky-600 to-teal-500'
                    }`}
                  >
                    {photoURL && !imgLoadError ? (
                      <img
                        src={photoURL}
                        alt={name || user.name}
                        referrerPolicy="no-referrer"
                        onError={() => setImgLoadError(true)}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span>{user.avatarInitials}</span>
                    )}
                  </div>

                  {/* Hidden Native File Input */}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />

                  {/* Camera overlay badge */}
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    title={lang === 'fa' ? 'Ø¢Ù¾Ù„ÙˆØ¯ Ø¹Ú©Ø³ Ø§Ø² Ø¯Ø³ØªÚ¯Ø§Ù‡' : 'Upload photo from device'}
                    className="absolute bottom-0 end-0 p-2.5 rounded-full bg-sky-600 hover:bg-sky-700 text-white shadow-lg ring-2 ring-white dark:ring-slate-900 transition-all cursor-pointer hover:scale-110"
                  >
                    <Camera className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-1">
                  <div className="text-sm font-bold text-slate-900 dark:text-white">
                    {name || user.name}
                  </div>
                  <div className="text-xs text-sky-600 dark:text-sky-400 font-semibold">
                    {roleLabel(user.role)}
                  </div>
                </div>

                {/* Photo Action Buttons */}
                <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isCompressing}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs disabled:opacity-50"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{isCompressing ? (lang === 'fa' ? 'Ø¯Ø± Ø­Ø§Ù„ Ø¨Ù‡ÛŒÙ†Ù‡â€ŒØ³Ø§Ø²ÛŒ...' : 'Compressing...') : (lang === 'fa' ? 'Ø¢Ù¾Ù„ÙˆØ¯ ØªØµÙˆÛŒØ±' : 'Upload Photo')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowUrlInput(!showUrlInput)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold transition-colors cursor-pointer"
                  >
                    <LinkIcon className="w-3.5 h-3.5" />
                    <span>{lang === 'fa' ? 'Ù„ÛŒÙ†Ú© Ù…Ø³ØªÙ‚ÛŒÙ…' : 'Paste URL'}</span>
                  </button>

                  {photoURL && (
                    <button
                      type="button"
                      onClick={handleRemovePhoto}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-rose-600 dark:text-rose-400 text-xs font-bold transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{lang === 'fa' ? 'Ø­Ø°Ù ØªØµÙˆÛŒØ±' : 'Remove'}</span>
                    </button>
                  )}
                </div>

                {/* Direct URL input accordion */}
                {showUrlInput && (
                  <div className="w-full pt-2 flex items-center gap-2">
                    <input
                      type="url"
                      dir="ltr"
                      value={customUrl}
                      onChange={(e) => setCustomUrl(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleApplyCustomUrl();
                        }
                      }}
                      placeholder="https://example.com/photo.jpg"
                      className="flex-1 px-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => handleApplyCustomUrl()}
                      className="px-3 py-1.5 rounded-xl bg-sky-600 text-white text-xs font-bold cursor-pointer hover:bg-sky-700"
                    >
                      {lang === 'fa' ? 'Ø§Ø¹Ù…Ø§Ù„' : 'Apply'}
                    </button>
                  </div>
                )}
              </div>

              {/* Preset Avatars Library */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-slate-600 dark:text-slate-300">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                    <span>{lang === 'fa' ? 'Ø¢ÙˆØ§ØªØ§Ø±Ù‡Ø§ÛŒ Ø¢Ù…Ø§Ø¯Ù‡ Ø¯Ø§Ù†Ø´Ú¯Ø§Ù‡ÛŒ' : 'Academic Avatar Presets'}</span>
                  </div>
                  <span className="text-[11px] text-slate-400">{AVATAR_PRESETS.length} Ú¯Ø²ÛŒÙ†Ù‡</span>
                </div>

                <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                  {AVATAR_PRESETS.map((preset) => {
                    const isSelected = photoURL === preset.url;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          setImgLoadError(false);
                          setPhotoURL(preset.url);
                        }}
                        title={lang === 'fa' ? preset.nameFa : preset.nameEn}
                        className={`relative rounded-2xl p-1 transition-all cursor-pointer group ${
                          isSelected
                            ? 'ring-2 ring-sky-500 scale-105 shadow-md bg-sky-50 dark:bg-sky-950/60'
                            : 'hover:scale-105 border border-slate-200 dark:border-slate-800'
                        }`}
                      >
                        <div className="w-full aspect-square rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800">
                          <img
                            src={preset.url}
                            alt={preset.nameEn}
                            className="w-full h-full object-cover"
                            loading="lazy"
                          />
                        </div>
                        {isSelected && (
                          <div className="absolute -top-1 -end-1 w-4 h-4 rounded-full bg-sky-600 text-white flex items-center justify-center text-[10px]">
                            <Check className="w-2.5 h-2.5" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: ACADEMIC INFO EDIT */}
          {activeTab === 'info' && (
            <div className="space-y-3.5">
              {/* Academic Digital Student Card Preview */}
              <div className="p-3.5 rounded-2xl bg-gradient-to-r from-sky-50 to-indigo-50 dark:from-sky-950/40 dark:to-indigo-950/30 border border-sky-200/80 dark:border-sky-800/60 flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl overflow-hidden ring-2 ring-sky-500/40 shrink-0 bg-sky-600 text-white flex items-center justify-center font-bold text-sm shadow-sm">
                  {photoURL ? (
                    <img src={photoURL} alt={name || user.name} className="w-full h-full object-cover" />
                  ) : (
                    user.avatarInitials
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-extrabold text-sm text-slate-900 dark:text-white truncate">
                      {name || user.name}
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-white/80 dark:bg-slate-900/80 text-sky-600 dark:text-sky-400 font-bold border border-sky-200 dark:border-sky-800 shrink-0">
                      {studentId}
                    </span>
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300 truncate">
                    {field || user.field} Â· {university || user.university}
                  </div>
                  <div className="flex items-center gap-2 text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                    <span>{academicLevel}</span>
                    <span>Â·</span>
                    <span>{semester}</span>
                    <span>Â·</span>
                    <span className="text-sky-600 dark:text-sky-400 font-semibold">{roleLabel(user.role)}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                    <span>{lang === 'fa' ? 'Ù†Ø§Ù… Ùˆ Ù†Ø§Ù… Ø®Ø§Ù†ÙˆØ§Ø¯Ú¯ÛŒ' : 'Full Name'}</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={lang === 'fa' ? 'Ø¹Ù„ÛŒ Ø±Ø¶Ø§ÛŒÛŒ' : 'Ali Rezaei'}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-950/80 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <CreditCard className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                    <span>{lang === 'fa' ? 'Ø´Ù…Ø§Ø±Ù‡ Ø¯Ø§Ù†Ø´Ø¬ÙˆÛŒÛŒ / Ø´Ù†Ø§Ø³Ù‡ Ø¯Ø§Ù†Ø´ÛŒØ§Ø±' : 'Student / Member ID'}</span>
                  </label>
                  <input
                    type="text"
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    placeholder="DY-40210"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-950/80 text-slate-900 dark:text-white font-mono focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                    <span>{lang === 'fa' ? 'Ø¯Ø§Ù†Ø´Ú¯Ø§Ù‡ Ù…Ø­Ù„ ØªØ­ØµÛŒÙ„ / ØªØ¯Ø±ÛŒØ³' : 'University'}</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={university}
                    onChange={(e) => setUniversity(e.target.value)}
                    placeholder={lang === 'fa' ? 'Ø¯Ø§Ù†Ø´Ú¯Ø§Ù‡ ØµÙ†Ø¹ØªÛŒ Ø´Ø±ÛŒÙ' : 'Sharif University of Technology'}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-950/80 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <GraduationCap className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                    <span>{lang === 'fa' ? 'Ø±Ø´ØªÙ‡ Ùˆ Ú¯Ø±Ø§ÛŒØ´ ØªØ®ØµØµÛŒ' : 'Major / Specialization'}</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={field}
                    onChange={(e) => setField(e.target.value)}
                    placeholder={lang === 'fa' ? 'Ù…Ù‡Ù†Ø¯Ø³ÛŒ Ø¨Ø±Ù‚ â€” Ù…Ø®Ø§Ø¨Ø±Ø§Øª' : 'Electrical Engineering'}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-950/80 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <BadgeCheck className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                    <span>{lang === 'fa' ? 'Ù…Ù‚Ø·Ø¹ ØªØ­ØµÛŒÙ„ÛŒ' : 'Academic Degree'}</span>
                  </label>
                  <select
                    value={academicLevel}
                    onChange={(e) => setAcademicLevel(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-950/80 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                  >
                    <option value="Ú©Ø§Ø±Ø´Ù†Ø§Ø³ÛŒ">{lang === 'fa' ? 'Ú©Ø§Ø±Ø´Ù†Ø§Ø³ÛŒ' : 'Undergraduate'}</option>
                    <option value="Ú©Ø§Ø±Ø´Ù†Ø§Ø³ÛŒ Ø§Ø±Ø´Ø¯">{lang === 'fa' ? 'Ú©Ø§Ø±Ø´Ù†Ø§Ø³ÛŒ Ø§Ø±Ø´Ø¯' : 'Master\'s'}</option>
                    <option value="Ø¯Ú©ØªØ±ÛŒ ØªØ®ØµØµÛŒ">{lang === 'fa' ? 'Ø¯Ú©ØªØ±ÛŒ ØªØ®ØµØµÛŒ' : 'Ph.D.'}</option>
                    <option value="Ù¾Ø³Ø§Ø¯Ú©ØªØ±ÛŒ">{lang === 'fa' ? 'Ù¾Ø³Ø§Ø¯Ú©ØªØ±ÛŒ / Ù¾Ú˜ÙˆÙ‡Ø´Ú¯Ø±' : 'Postdoc'}</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                    <span>{lang === 'fa' ? 'ØªØ±Ù… ØªØ­ØµÛŒÙ„ÛŒ' : 'Semester'}</span>
                  </label>
                  <select
                    value={semester}
                    onChange={(e) => setSemester(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-950/80 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((s) => (
                      <option key={s} value={`ØªØ±Ù… ${s}`}>{`ØªØ±Ù… ${s}`}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                  <span>{lang === 'fa' ? 'Ø¯Ø±Ø¨Ø§Ø±Ù‡ Ù…Ù† / Ø¨ÛŒÙˆÚ¯Ø±Ø§ÙÛŒ Ú©ÙˆØªØ§Ù‡ Ø¹Ù„Ù…ÛŒ' : 'Short Bio & Interests'}</span>
                </label>
                <textarea
                  rows={2}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder={lang === 'fa' ? 'Ø¹Ù„Ø§Ù‚Ù‡â€ŒÙ…Ù†Ø¯ Ø¨Ù‡ Ù‡ÙˆØ´ Ù…ØµÙ†ÙˆØ¹ÛŒØŒ ÛŒØ§Ø¯Ú¯ÛŒØ±ÛŒ Ø¹Ù…ÛŒÙ‚ Ùˆ Ø·Ø±Ø§Ø­ÛŒ Ø³ÛŒØ³ØªÙ…â€ŒÙ‡Ø§ÛŒ ØªÙˆØ²ÛŒØ¹â€ŒØ´Ø¯Ù‡...' : 'Passionate about AI, algorithms, and distributed systems...'}
                  className="w-full px-3.5 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-950/80 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  <span>{lang === 'fa' ? 'Ø§ÛŒÙ…ÛŒÙ„ Ø­Ø³Ø§Ø¨ Ú©Ø§Ø±Ø¨Ø±ÛŒ (Ø«Ø§Ø¨Øª)' : 'Account Email'}</span>
                </label>
                <input
                  type="email"
                  dir="ltr"
                  disabled
                  value={user.email}
                  className="w-full px-3.5 py-2 text-xs sm:text-sm rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 cursor-not-allowed font-mono"
                />
              </div>
            </div>
          )}

          {/* Action Footer */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-200/80 dark:border-slate-800/80">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {lang === 'fa' ? 'Ø§Ù†ØµØ±Ø§Ù' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-bold shadow-md shadow-sky-600/20 transition-all cursor-pointer hover:scale-[1.02]"
            >
              <Check className="w-4 h-4" />
              <span>{lang === 'fa' ? 'Ø°Ø®ÛŒØ±Ù‡ ØªØºÛŒÛŒØ±Ø§Øª Ù¾Ø±ÙˆÙØ§ÛŒÙ„' : 'Save Profile Changes'}</span>
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

