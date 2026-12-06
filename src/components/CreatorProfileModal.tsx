'use client';
import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  X,
  Crown,
  Code2,
  Sparkles,
  Pencil,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';
import { Lang, UserSession } from '../types/app';

interface CreatorProfileModalProps {
  lang: Lang;
  isOpen: boolean;
  currentUser: UserSession | null;
  onClose: () => void;
  onEditOwnProfile?: () => void;
}

const CREATOR_EMAIL = 'drydevil2007@gmail.com';

const EMOJI_BURST_ITEMS = [
  { emoji: '❤️', x: -165, y: -145, r: -28, delay: 0.02, scale: 1.25 },
  { emoji: '✨', x: 170, y: -135, r: 35, delay: 0.04, scale: 1.15 },
  { emoji: '🚀', x: -210, y: -45, r: -42, delay: 0.06, scale: 1.3 },
  { emoji: '👑', x: 205, y: -55, r: 24, delay: 0.03, scale: 1.25 },
  { emoji: '🌱', x: -155, y: 95, r: -20, delay: 0.08, scale: 1.15 },
  { emoji: '💻', x: 165, y: 105, r: 30, delay: 0.05, scale: 1.2 },
  { emoji: '🎓', x: -95, y: -195, r: -18, delay: 0.07, scale: 1.25 },
  { emoji: '🔥', x: 100, y: -190, r: 22, delay: 0.09, scale: 1.2 },
  { emoji: '⚡', x: -230, y: 40, r: -50, delay: 0.1, scale: 1.1 },
  { emoji: '🌟', x: 225, y: 35, r: 48, delay: 0.07, scale: 1.2 },
  { emoji: '🎉', x: -115, y: 175, r: -35, delay: 0.11, scale: 1.25 },
  { emoji: '💙', x: 115, y: 180, r: 32, delay: 0.09, scale: 1.15 },
  { emoji: '🕊️', x: 0, y: -215, r: 12, delay: 0.05, scale: 1.3 },
  { emoji: '💎', x: -50, y: 200, r: -25, delay: 0.12, scale: 1.1 },
  { emoji: '📚', x: 55, y: 195, r: 28, delay: 0.1, scale: 1.15 },
  { emoji: '🙌', x: -190, y: -110, r: -15, delay: 0.13, scale: 1.1 },
  { emoji: '🌈', x: 195, y: -105, r: 20, delay: 0.14, scale: 1.15 },
  { emoji: '🛠️', x: 0, y: 215, r: 40, delay: 0.08, scale: 1.15 },
];

const FLOATING_EMOJIS = [
  { emoji: '✨', top: '6%', left: '7%', dx: 8, dy: -14, dur: 3.4, delay: 0 },
  { emoji: '❤️', top: '12%', right: '8%', dx: -10, dy: -16, dur: 4.1, delay: 0.4 },
  { emoji: '🚀', top: '38%', left: '-4%', dx: 10, dy: -18, dur: 4.5, delay: 0.2 },
  { emoji: '👑', top: '36%', right: '-4%', dx: -9, dy: -15, dur: 3.8, delay: 0.6 },
  { emoji: '🌱', bottom: '18%', left: '5%', dx: 12, dy: -12, dur: 4.3, delay: 0.3 },
  { emoji: '💻', bottom: '16%', right: '6%', dx: -11, dy: -14, dur: 3.9, delay: 0.5 },
  { emoji: '🕊️', top: '-4%', left: '22%', dx: 14, dy: -10, dur: 4.8, delay: 0.1 },
  { emoji: '⚡', bottom: '-3%', right: '22%', dx: -10, dy: -12, dur: 3.6, delay: 0.7 },
];

const DEFAULT_CREATOR = {
  nameFa: 'dry_devill',
  nameEn: 'dry_devill',
  bioFa:
    'طراح و توسعه‌دهنده پلتفرم آموزشی دانشیار — باورمند به آزادی نرم‌افزار، دسترسی آزاد به دانش مهندسی و ساخت ابزارهای علمی بدون مرز.',
  bioEn:
    'Creator & lead developer of DaneshYar — committed to free software, open engineering education, and accessible scientific tools.',
  avatarInitials: 'DD',
};

export const CreatorProfileModal: React.FC<CreatorProfileModalProps> = ({
  lang,
  isOpen,
  currentUser,
  onClose,
  onEditOwnProfile,
}) => {
  const [burstKey, setBurstKey] = useState(0);

  useEffect(() => {
    if (!isOpen) return;
    setBurstKey((k) => k + 1);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isCreatorLoggedIn =
    currentUser?.email?.toLowerCase() === CREATOR_EMAIL || currentUser?.role === 'admin';

  // Pull live profile edits if the creator updated their profile locally
  let storedCreator: Partial<UserSession> | null = isCreatorLoggedIn ? currentUser : null;
  if (!storedCreator) {
    try {
      const raw = localStorage.getItem('daneshyar_registered_users_v1');
      if (raw) {
        const list = JSON.parse(raw);
        if (Array.isArray(list)) {
          storedCreator = list.find((u: any) => String(u.email || '').toLowerCase() === CREATOR_EMAIL) || null;
        }
      }
    } catch {
      // ignore
    }
  }

  const displayName =
    storedCreator?.name || (lang === 'fa' ? DEFAULT_CREATOR.nameFa : DEFAULT_CREATOR.nameEn);
  const displayBio =
    storedCreator?.bio || (lang === 'fa' ? DEFAULT_CREATOR.bioFa : DEFAULT_CREATOR.bioEn);
  const displayPhoto = storedCreator?.photoURL || '/images/dry_devill.jpg';
  const displayInitials = storedCreator?.avatarInitials || DEFAULT_CREATOR.avatarInitials;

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
        aria-label={lang === 'fa' ? 'پروفایل طراح وب‌سایت (dry_devil)' : 'Creator Profile (dry_devil)'}
        className="relative my-auto glass-surface bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl rounded-3xl max-w-md w-full p-6 sm:p-7 space-y-5 shadow-2xl border border-white/60 dark:border-white/10"
      >
        {/* Continuous Floating Ambient Emojis while Profile is Open */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-visible z-20">
          {FLOATING_EMOJIS.map((f, idx) => (
            <motion.span
              key={idx}
              style={{
                position: 'absolute',
                top: f.top,
                bottom: f.bottom,
                left: f.left,
                right: f.right,
              }}
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{
                opacity: [0.45, 0.95, 0.55],
                scale: [0.92, 1.12, 0.96],
                x: [0, f.dx, -f.dx * 0.5, 0],
                y: [0, f.dy, f.dy * 0.35, 0],
                rotate: [-8, 10, -6],
              }}
              transition={{
                duration: f.dur,
                delay: f.delay,
                repeat: Infinity,
                repeatType: 'mirror',
                ease: 'easeInOut',
              }}
              className="text-lg sm:text-xl select-none drop-shadow-md"
            >
              {f.emoji}
            </motion.span>
          ))}
        </div>

        {/* Emoji Burst Animation on Open */}
        <div
          key={burstKey}
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-28 z-30 -translate-x-1/2 -translate-y-1/2"
        >
          {EMOJI_BURST_ITEMS.map((item, idx) => (
            <motion.span
              key={idx}
              initial={{ x: 0, y: 0, scale: 0.2, opacity: 0, rotate: 0 }}
              animate={{
                x: [0, item.x * 0.72, item.x],
                y: [0, item.y * 0.85 - 24, item.y + 28],
                scale: [0.2, item.scale, 0.75],
                opacity: [0, 1, 1, 0],
                rotate: [0, item.r, item.r * 1.4],
              }}
              transition={{
                duration: 1.45,
                delay: item.delay,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="absolute text-xl sm:text-2xl select-none drop-shadow-md"
            >
              {item.emoji}
            </motion.span>
          ))}
        </div>
        {/* Top Bar */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-200/80 dark:border-slate-800/80">
          <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-700 dark:text-emerald-400">
            <ShieldCheck className="w-4 h-4" />
            <span>{lang === 'fa' ? 'نرم‌افزار آزاد، جامعه آزاد' : 'Free Software, Free Society'}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'fa' ? 'بستن' : 'Close'}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Creator Avatar & Identity */}
        <div className="flex flex-col items-center text-center space-y-3">
          <div
            onClick={() => setBurstKey((k) => k + 1)}
            title={lang === 'fa' ? 'کلیک برای تکرار انیمیشن' : 'Click to replay emoji burst'}
            className="w-24 h-24 rounded-full overflow-hidden flex items-center justify-center text-2xl font-extrabold text-white shadow-xl ring-4 ring-amber-400/40 bg-gradient-to-tr from-amber-500 via-rose-500 to-indigo-600 cursor-pointer hover:scale-105 transition-transform"
          >
            {displayPhoto ? (
              <img
                src={displayPhoto}
                alt={displayName}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              <span>{displayInitials}</span>
            )}
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-center gap-1.5">
              <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
                {displayName}
              </h3>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 text-xs font-bold">
              <Crown className="w-3.5 h-3.5" />
              <span>
                {lang === 'fa' ? 'طراح و بنیان‌گذار دانشیار' : 'Creator & Architect of DaneshYar'}
              </span>
              <span className="font-mono text-sky-600 dark:text-sky-400">@dry_devil</span>
            </div>
          </div>
        </div>

        {/* Bio Details */}
        <div className="rounded-2xl bg-slate-50/90 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800 p-4 text-xs sm:text-sm space-y-2.5">
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {displayBio}
          </p>
          <div
            dir="ltr"
            className="pt-2.5 border-t border-slate-200/70 dark:border-slate-800/80 flex items-center justify-between gap-2 text-left"
          >
            <span className="font-mono text-[11px] font-bold text-slate-700 dark:text-slate-200">
              What really happened to Aaron Swartz?
            </span>
            <span className="shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
              Open Access
            </span>
          </div>
        </div>

        {/* Social Links & Actions */}
        <div className="space-y-3 pt-1">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <a
              href="https://github.com/drydevil2007-git"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 transition-colors"
            >
              <Code2 className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
              <span>GitHub</span>
            </a>

            <a
              href="https://x.com/dry_devil2007"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 transition-colors"
            >
              <span className="font-mono font-black text-slate-900 dark:text-white">𝕏</span>
              <span>X</span>
            </a>

            <a
              href="https://www.instagram.com/dry_devil2007?bqrl=Mnlram83dGZ4YThn"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-rose-200/80 dark:border-rose-900/50 bg-rose-50/60 dark:bg-rose-950/30 hover:bg-rose-100/80 dark:hover:bg-rose-900/40 text-xs font-bold text-rose-700 dark:text-rose-300 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              <span>Instagram</span>
            </a>

            <a
              href="https://t.me/dry_devil_himself"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-sky-200/80 dark:border-sky-900/50 bg-sky-50/70 dark:bg-sky-950/30 hover:bg-sky-100/80 dark:hover:bg-sky-900/40 text-xs font-bold text-sky-700 dark:text-sky-300 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              <span>Telegram</span>
            </a>
          </div>

          {/* Free Forever & Charity Support Notice */}
          <div className="rounded-2xl bg-emerald-50/90 dark:bg-emerald-950/35 border border-emerald-200/80 dark:border-emerald-800/60 p-3.5 text-center space-y-1">
            <p className="text-xs font-extrabold text-emerald-800 dark:text-emerald-300">
              {lang === 'fa'
                ? 'این سایت رایگان هست و رایگان می‌مونه 🌱'
                : 'This platform is free and will always remain free 🌱'}
            </p>
            <p className="text-[11px] text-emerald-700/90 dark:text-emerald-200/90 leading-relaxed">
              {lang === 'fa'
                ? 'در صورتی که می‌خواید از سایت حمایت کنید، به خیریه و بیماران خاص واریز کنید و فیش رو به مدیر سایت بفرستید. تشکر از همه شما ❤️'
                : 'If you wish to support this site, please donate to a charity for patients with special medical needs and send the receipt to the site admin. Thank you all ❤️'}
            </p>
          </div>

          <div className="flex items-center justify-end gap-2">
            {isCreatorLoggedIn && onEditOwnProfile && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEditOwnProfile();
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold cursor-pointer shadow-sm"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>{lang === 'fa' ? 'ویرایش پروفایل من' : 'Edit My Profile'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{lang === 'fa' ? 'بستن' : 'Close'}</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
