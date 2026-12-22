'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Calculator,
  Compass,
  CornerDownLeft,
  FileText,
  GraduationCap,
  Home,
  Info,
  Loader2,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { matchesCourseSearch, normalizeCourseSearchText } from '@/lib/courseSearch';
import { OPEN_COMMAND_PALETTE_EVENT } from '@/lib/commandPaletteEvents';

type PaletteIndex = typeof import('@/data/commandPaletteIndex');

const COURSE_RESULT_LIMIT = 12;
const CONSENT_KEY = 'dy_privacy_consent';
const EMPTY_QUERY = '';

let paletteIndexPromise: Promise<PaletteIndex> | null = null;

function loadPaletteIndex(): Promise<PaletteIndex> {
  if (!paletteIndexPromise) {
    paletteIndexPromise = import('@/data/commandPaletteIndex');
  }
  return paletteIndexPromise;
}

type GroupKey = 'routes' | 'lessons' | 'courses';
type IconComponent = React.ComponentType<{ className?: string }>;

interface PreparedItem {
  key: string;
  group: GroupKey;
  href: string;
  title: string;
  subtitle: string;
  badge?: string;
  icon: IconComponent;
  searchValues: readonly string[];
  searchCompact: string;
  titleNorm: string;
  altTitleNorm: string;
  subtitleNorm: string;
  codeCompact?: string;
  order: number;
}

interface PaletteItem extends PreparedItem {
  flatIndex: number;
}

interface ResultGroup {
  key: GroupKey;
  label: string;
  icon: IconComponent;
  countText: string;
  note?: string;
  items: PaletteItem[];
}

interface PreparedIndex {
  routes: PreparedItem[];
  lessons: PreparedItem[];
  courses: PreparedItem[];
}

const ROUTE_ICONS: Record<string, IconComponent> = {
  '/': Home,
  '/courses': BookOpen,
  '/lessons': GraduationCap,
  '/about': Info,
  '/course-sources': FileText,
  '/privacy': ShieldCheck,
};

const GROUP_STYLES: Record<GroupKey, { iconBg: string; iconColor: string }> = {
  routes: {
    iconBg: 'bg-sky-500/10 dark:bg-sky-500/15',
    iconColor: 'text-sky-700 dark:text-sky-300',
  },
  lessons: {
    iconBg: 'bg-emerald-500/10 dark:bg-emerald-500/15',
    iconColor: 'text-emerald-700 dark:text-emerald-300',
  },
  courses: {
    iconBg: 'bg-indigo-500/10 dark:bg-indigo-500/15',
    iconColor: 'text-indigo-700 dark:text-indigo-300',
  },
};

function toFaNumber(value: number): string {
  return value.toLocaleString('fa-IR');
}

function optionDomId(item: { key: string }): string {
  return `command-palette-option-${item.key.replace(/[^a-zA-Z0-9_-]/g, '-')}`;
}

function compactSearchText(values: readonly string[]): string {
  return normalizeCourseSearchText(values.filter(Boolean).join(' ')).replace(/\s/g, '');
}

function prepareIndex(index: PaletteIndex): PreparedIndex {
  const routes: PreparedItem[] = index.COMMAND_ROUTES.map((route, order) => {
    const searchValues = [route.titleFa, route.titleEn, route.descriptionFa, route.keywords, route.href];
    const titleNorm = normalizeCourseSearchText(route.titleFa);
    const altTitleNorm = normalizeCourseSearchText(route.titleEn);
    return {
      key: `route:${route.href}`,
      group: 'routes',
      href: route.href,
      title: route.titleFa,
      subtitle: route.descriptionFa,
      icon: ROUTE_ICONS[route.href] ?? Compass,
      searchValues,
      searchCompact: compactSearchText(searchValues),
      titleNorm,
      altTitleNorm,
      subtitleNorm: normalizeCourseSearchText(`${route.descriptionFa} ${route.keywords} ${route.href}`),
      order,
    };
  });

  const lessons: PreparedItem[] = index.COMMAND_LESSONS.map(
    ([href, titleFa, titleEn, topicFa, descriptionFa, durationFa, keywordsEn], order) => {
      const searchValues = [titleFa, titleEn, topicFa, descriptionFa, durationFa, keywordsEn, href];
      return {
        key: `lesson:${href}`,
        group: 'lessons',
        href,
        title: titleFa,
        subtitle: `${topicFa} · ${durationFa}`,
        icon: Calculator,
        searchValues,
        searchCompact: compactSearchText(searchValues),
        titleNorm: normalizeCourseSearchText(titleFa),
        altTitleNorm: normalizeCourseSearchText(titleEn),
        subtitleNorm: normalizeCourseSearchText(`${topicFa} ${descriptionFa} ${keywordsEn} ${href}`),
        order,
      };
    }
  );

  const courses: PreparedItem[] = index.COMMAND_COURSES.map(([code, titleFa, titleEn, fieldId], order) => {
    const field = index.COMMAND_FIELDS[fieldId] ?? [fieldId, fieldId];
    const [fieldFa, fieldEn] = field;
    const searchValues = [code, titleFa, titleEn, fieldFa, fieldEn, fieldId];
    return {
      key: `course:${code}`,
      group: 'courses',
      href: `/courses/${encodeURIComponent(code)}`,
      title: titleFa,
      subtitle: `${titleEn} · ${fieldFa}`,
      badge: code,
      icon: BookOpen,
      searchValues,
      searchCompact: compactSearchText(searchValues),
      titleNorm: normalizeCourseSearchText(titleFa),
      altTitleNorm: normalizeCourseSearchText(titleEn),
      subtitleNorm: normalizeCourseSearchText(`${fieldFa} ${fieldEn} ${fieldId}`),
      codeCompact: normalizeCourseSearchText(code).replace(/\s/g, ''),
      order,
    };
  });

  return { routes, lessons, courses };
}

function scoreItem(item: PreparedItem, normalizedQuery: string): number {
  const compactQuery = normalizedQuery.replace(/\s/g, '');

  if (item.codeCompact && compactQuery) {
    if (item.codeCompact === compactQuery) return 0;
    if (item.codeCompact.startsWith(compactQuery)) return 1;
  }
  if (item.titleNorm.startsWith(normalizedQuery)) return 2;
  if (item.altTitleNorm.startsWith(normalizedQuery)) return 3;
  if (item.titleNorm.includes(normalizedQuery)) return 4;
  if (item.altTitleNorm.includes(normalizedQuery)) return 5;
  if (item.codeCompact?.includes(compactQuery)) return 6;
  if (item.subtitleNorm.includes(normalizedQuery)) return 7;
  return 10;
}

/** Global Ctrl+K / Cmd+K command palette for pages, math lessons, and all course guides. */
export const CommandPalette: React.FC = () => {
  const router = useRouter();
  const pathname = usePathname();
  const isHome = pathname === '/';

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState(EMPTY_QUERY);
  const [index, setIndex] = useState<PaletteIndex | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [shortcutLabel, setShortcutLabel] = useState('Ctrl K');
  const [consentPending, setConsentPending] = useState(true);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const loadRequestedRef = useRef(false);

  const ensureLoaded = useCallback(() => {
    if (loadRequestedRef.current) return;
    loadRequestedRef.current = true;
    setLoadError(false);
    loadPaletteIndex()
      .then((mod) => setIndex(mod))
      .catch(() => {
        loadRequestedRef.current = false;
        setLoadError(true);
      });
  }, []);

  const closePalette = useCallback(() => {
    setOpen(false);
    setQuery(EMPTY_QUERY);
  }, []);

  const openPalette = useCallback(() => {
    ensureLoaded();
    setQuery(EMPTY_QUERY);
    setActiveIndex(0);
    setOpen(true);
  }, [ensureLoaded]);

  const go = useCallback(
    (href: string) => {
      setOpen(false);
      setQuery(EMPTY_QUERY);
      // App-router pages use client navigation; plain HTML pages in /public need a full load.
      if (href === '/' || href.startsWith('/courses') || href.startsWith('/lessons')) {
        router.push(href);
      } else {
        window.location.assign(href);
      }
    },
    [router]
  );

  // Global Ctrl+K / Cmd+K shortcut and custom event bridge used by Header buttons.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.altKey) return;
      if (!(event.ctrlKey || event.metaKey)) return;
      if (event.key.toLowerCase() !== 'k' && event.code !== 'KeyK') return;
      event.preventDefault();
      openPalette();
    };
    const onOpenEvent = () => openPalette();

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener(OPEN_COMMAND_PALETTE_EVENT, onOpenEvent);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener(OPEN_COMMAND_PALETTE_EVENT, onOpenEvent);
    };
  }, [openPalette]);

  // Warm the compact index during idle time so the first open is immediate.
  useEffect(() => {
    let cancelled = false;
    const preload = () => {
      if (!cancelled) ensureLoaded();
    };
    const idleWindow = window as Window & {
      requestIdleCallback?: (callback: () => void, options?: { timeout: number }) => number;
      cancelIdleCallback?: (handle: number) => void;
    };

    if (typeof idleWindow.requestIdleCallback === 'function') {
      const handle = idleWindow.requestIdleCallback(preload, { timeout: 2500 });
      return () => {
        cancelled = true;
        idleWindow.cancelIdleCallback?.(handle);
      };
    }

    const timer = window.setTimeout(preload, 1200);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [ensureLoaded]);

  // Detect Apple platforms for the displayed keyboard hint.
  useEffect(() => {
    const platform = `${navigator.platform || ''} ${navigator.userAgent || ''}`;
    if (/Mac|iPhone|iPad|iPod/i.test(platform)) setShortcutLabel('⌘K');
  }, []);

  // Keep the floating trigger clear of the privacy banner and mobile bottom dock.
  useEffect(() => {
    const readConsent = () => {
      try {
        const saved = window.localStorage.getItem(CONSENT_KEY);
        setConsentPending(saved !== 'accepted' && saved !== 'rejected');
      } catch {
        setConsentPending(true);
      }
    };
    readConsent();
    window.addEventListener('dy-privacy-consent-changed', readConsent);
    window.addEventListener('storage', readConsent);
    return () => {
      window.removeEventListener('dy-privacy-consent-changed', readConsent);
      window.removeEventListener('storage', readConsent);
    };
  }, []);

  // Lock body scroll, focus the input, and restore focus when the dialog closes.
  useEffect(() => {
    if (!open) return;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    }, 20);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      try {
        previousFocus?.focus();
      } catch {
        // The previously focused element may have been removed by navigation.
      }
    };
  }, [open]);

  // Escape closes even if focus somehow moved outside the dialog.
  useEffect(() => {
    if (!open) return;
    const onEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      closePalette();
    };
    document.addEventListener('keydown', onEscape);
    return () => document.removeEventListener('keydown', onEscape);
  }, [open, closePalette]);

  const prepared = useMemo(() => (index ? prepareIndex(index) : null), [index]);
  const normalizedQuery = normalizeCourseSearchText(query);

  const groups = useMemo<ResultGroup[]>(() => {
    if (!prepared) return [];
    const hasQuery = normalizedQuery.length > 0;
    const compactQuery = normalizedQuery.replace(/\s/g, '');

    const filterAndRank = (items: PreparedItem[]): PreparedItem[] => {
      const matched: Array<{ item: PreparedItem; score: number }> = [];

      // If the query (ignoring spaces/punctuation) is a literal phrase in matches —
      // such as EE201 or MM1 — prefer those over accidental short-term matches.
      let candidates = items;
      if (hasQuery && compactQuery.length >= 3) {
        const phraseMatches = items.filter((item) => item.searchCompact.includes(compactQuery));
        if (phraseMatches.length > 0) candidates = phraseMatches;
      }

      for (const item of candidates) {
        if (hasQuery && !matchesCourseSearch(query, item.searchValues)) continue;
        matched.push({ item, score: hasQuery ? scoreItem(item, normalizedQuery) : 0 });
      }
      matched.sort((a, b) => a.score - b.score || a.item.order - b.item.order);
      return matched.map(({ item }) => item);
    };

    const routeMatches = filterAndRank(prepared.routes);
    const lessonMatches = filterAndRank(prepared.lessons);
    const courseMatches = filterAndRank(prepared.courses);
    const limitedCourses = courseMatches.slice(0, COURSE_RESULT_LIMIT);

    const result: ResultGroup[] = [];
    let flatCursor = 0;

    const addGroup = (
      key: GroupKey,
      label: string,
      icon: IconComponent,
      items: PreparedItem[],
      countText: string,
      note?: string
    ) => {
      if (items.length === 0) return;
      result.push({
        key,
        label,
        icon,
        countText,
        note,
        items: items.map((item) => ({ ...item, flatIndex: flatCursor++ })),
      });
    };

    addGroup(
      'routes',
      'صفحات اصلی و مسیرها',
      Compass,
      routeMatches,
      hasQuery ? `${toFaNumber(routeMatches.length)} نتیجه` : `${toFaNumber(routeMatches.length)} مسیر`
    );
    addGroup(
      'lessons',
      'درس‌های ریاضی تعاملی',
      GraduationCap,
      lessonMatches,
      hasQuery
        ? `${toFaNumber(lessonMatches.length)} از ${toFaNumber(prepared.lessons.length)}`
        : `${toFaNumber(prepared.lessons.length)} درس`
    );
    addGroup(
      'courses',
      'دروس مهندسی',
      BookOpen,
      limitedCourses,
      hasQuery
        ? `${toFaNumber(courseMatches.length)} نتیجه`
        : `${toFaNumber(prepared.courses.length)} درس`,
      courseMatches.length > limitedCourses.length
        ? `نمایش ${toFaNumber(limitedCourses.length)} مورد اول`
        : undefined
    );

    return result;
  }, [prepared, normalizedQuery, query]);

  const flatItems = useMemo(() => groups.flatMap((group) => group.items), [groups]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, open]);

  useEffect(() => {
    if (activeIndex >= flatItems.length) setActiveIndex(0);
  }, [activeIndex, flatItems.length]);

  const activeItem = flatItems[activeIndex];

  useEffect(() => {
    if (!open || !activeItem) return;
    const option = document.getElementById(optionDomId(activeItem));
    option?.scrollIntoView({ block: 'nearest' });
  }, [open, activeIndex, activeItem]);

  const handleDialogKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Tab') {
      const dialog = dialogRef.current;
      if (!dialog) return;
      const focusable = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((element) => element.offsetParent !== null && !element.hasAttribute('aria-hidden'));

      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const activeElement = document.activeElement;

      if (event.shiftKey) {
        if (activeElement === first || !dialog.contains(activeElement)) {
          event.preventDefault();
          last.focus();
        }
      } else if (activeElement === last || !dialog.contains(activeElement)) {
        event.preventDefault();
        first.focus();
      }
      return;
    }

    const inputFocused = document.activeElement === inputRef.current;
    if (!inputFocused || flatItems.length === 0 || event.nativeEvent.isComposing) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((previous) => (previous + 1) % flatItems.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((previous) => (previous - 1 + flatItems.length) % flatItems.length);
    } else if (event.key === 'Enter') {
      const item = flatItems[activeIndex] ?? flatItems[0];
      if (item) {
        event.preventDefault();
        go(item.href);
      }
    }
  };

  const floatingPosition = consentPending
    ? 'bottom-56 xl:bottom-6'
    : isHome
      ? 'bottom-24 xl:bottom-6'
      : 'bottom-5 xl:bottom-6';

  return (
    <>
      <button
        type="button"
        onClick={openPalette}
        onPointerEnter={ensureLoaded}
        onFocus={ensureLoaded}
        aria-label={`جست‌وجوی سریع (${shortcutLabel})`}
        aria-haspopup="dialog"
        className={`fixed end-4 z-40 inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white/90 px-3.5 py-2.5 text-xs font-bold text-slate-700 shadow-lg shadow-slate-900/10 backdrop-blur-xl transition-colors hover:border-sky-400 hover:text-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 dark:border-slate-700 dark:bg-slate-900/90 dark:text-slate-200 dark:shadow-black/30 dark:hover:border-sky-500 dark:hover:text-sky-300 sm:px-4 ${floatingPosition} ${
          isHome ? 'sm:hidden' : ''
        }`}
      >
        <Search className="h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" aria-hidden="true" />
        <span>جست‌وجو</span>
        <kbd className="hidden rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 sm:inline-flex">
          {shortcutLabel}
        </kbd>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[220] flex items-start justify-center overflow-y-auto bg-slate-950/50 px-3 pt-3 backdrop-blur-sm sm:px-6 sm:pt-[9vh]"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closePalette();
          }}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="command-palette-title"
            onKeyDown={handleDialogKeyDown}
            className="flex max-h-[calc(100dvh-1.5rem)] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-white/70 bg-white/95 shadow-2xl shadow-slate-950/25 backdrop-blur-2xl dark:border-white/10 dark:bg-slate-900/95 sm:max-h-[76vh]"
          >
            <h2 id="command-palette-title" className="sr-only">
              جست‌وجوی سریع دانشیار
            </h2>

            <div className="flex items-center gap-2.5 border-b border-slate-200/80 px-3.5 py-3 dark:border-slate-800 sm:gap-3 sm:px-4 sm:py-3.5">
              <Search className="h-5 w-5 shrink-0 text-sky-600 dark:text-sky-400" aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                role="combobox"
                aria-label="جست‌وجو در دروس، درس‌ها و صفحات"
                aria-autocomplete="list"
                aria-expanded="true"
                aria-controls="command-palette-results"
                aria-activedescendant={activeItem ? optionDomId(activeItem) : undefined}
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  ensureLoaded();
                }}
                placeholder="جست‌وجو در دروس، درس‌ها و صفحات… مثلاً MATH-101، کنترل یا هوش مصنوعی"
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                dir="auto"
                className="min-w-0 flex-1 bg-transparent text-sm font-medium text-slate-900 outline-none placeholder:text-slate-400 dark:text-white dark:placeholder:text-slate-500 sm:text-base"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery(EMPTY_QUERY);
                    inputRef.current?.focus();
                  }}
                  aria-label="پاک‌کردن جست‌وجو"
                  className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={closePalette}
                aria-label="بستن جست‌وجو (Esc)"
                className="rounded-lg border border-slate-200 p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2 sm:p-2.5">
              {!index && !loadError && (
                <div className="flex items-center justify-center gap-2.5 px-4 py-10 text-sm font-medium text-slate-500 dark:text-slate-400" role="status">
                  <Loader2 className="h-4 w-4 animate-spin text-sky-600" aria-hidden="true" />
                  <span>در حال آماده‌سازی جست‌وجوی سراسری…</span>
                </div>
              )}

              {loadError && (
                <div className="space-y-3 px-4 py-8 text-center" role="alert">
                  <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                    بارگذاری فهرست جست‌وجو ناموفق بود.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      loadRequestedRef.current = false;
                      ensureLoaded();
                    }}
                    className="rounded-xl bg-sky-600 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-sky-700"
                  >
                    تلاش دوباره
                  </button>
                </div>
              )}

              {index && groups.length === 0 && (
                <div id="command-palette-results" role="status" className="px-4 py-10 text-center">
                  <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                    نتیجه‌ای برای «{query.trim()}» پیدا نشد.
                  </p>
                  <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                    کد درس، عنوان فارسی یا انگلیسی، یا حوزه‌ای مثل «کنترل» را امتحان کن.
                  </p>
                </div>
              )}

              {index && groups.length > 0 && (
                <div
                  id="command-palette-results"
                  role="listbox"
                  aria-label="نتایج جست‌وجوی سراسری"
                  className="space-y-1.5"
                >
                  {groups.map((group) => {
                    const GroupIcon = group.icon;
                    const styles = GROUP_STYLES[group.key];
                    return (
                      <div key={group.key} role="group" aria-labelledby={`command-palette-group-${group.key}`}>
                        <div
                          id={`command-palette-group-${group.key}`}
                          className="flex items-center justify-between gap-2 px-2.5 pb-1 pt-2 text-[11px] font-extrabold text-slate-400 dark:text-slate-500"
                        >
                          <span className="inline-flex items-center gap-1.5">
                            <GroupIcon className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{group.label}</span>
                          </span>
                          <span className="flex items-center gap-1.5 text-[10px] font-semibold">
                            {group.note && <span className="text-slate-400 dark:text-slate-500">{group.note}</span>}
                            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                              {group.countText}
                            </span>
                          </span>
                        </div>

                        <div className="space-y-0.5">
                          {group.items.map((item) => {
                            const ItemIcon = item.icon;
                            const isActive = item.flatIndex === activeIndex;
                            return (
                              <button
                                key={item.key}
                                id={optionDomId(item)}
                                type="button"
                                role="option"
                                aria-selected={isActive}
                                tabIndex={-1}
                                onClick={() => go(item.href)}
                                onMouseEnter={() => setActiveIndex(item.flatIndex)}
                                className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-2.5 py-2 text-start transition-colors sm:px-3 sm:py-2.5 ${
                                  isActive
                                    ? 'bg-sky-50 text-sky-900 ring-1 ring-inset ring-sky-500/25 dark:bg-sky-950/60 dark:text-sky-100'
                                    : 'text-slate-800 hover:bg-slate-50 dark:text-slate-100 dark:hover:bg-slate-800/60'
                                }`}
                              >
                                <span
                                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                                    isActive
                                      ? 'bg-sky-500/15 text-sky-700 dark:bg-sky-400/15 dark:text-sky-200'
                                      : `${styles.iconBg} ${styles.iconColor}`
                                  }`}
                                >
                                  <ItemIcon className="h-4 w-4" aria-hidden="true" />
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="block truncate text-sm font-bold">{item.title}</span>
                                  <span className="mt-0.5 block truncate text-[11px] text-slate-500 dark:text-slate-400">
                                    {item.subtitle}
                                  </span>
                                </span>
                                {item.badge && (
                                  <span
                                    dir="ltr"
                                    className="shrink-0 rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                                  >
                                    {item.badge}
                                  </span>
                                )}
                                {isActive && (
                                  <CornerDownLeft
                                    className="hidden h-3.5 w-3.5 shrink-0 text-sky-500 dark:text-sky-300 sm:block"
                                    aria-hidden="true"
                                  />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="hidden items-center justify-between gap-3 border-t border-slate-200/80 px-4 py-2.5 text-[11px] font-medium text-slate-500 dark:border-slate-800 dark:text-slate-400 sm:flex">
              <div className="flex items-center gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <kbd className="inline-flex items-center gap-0.5 rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 dark:border-slate-700 dark:bg-slate-800">
                    <ArrowUp className="h-3 w-3" aria-hidden="true" />
                    <ArrowDown className="h-3 w-3" aria-hidden="true" />
                  </kbd>
                  حرکت
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <kbd className="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 dark:border-slate-700 dark:bg-slate-800">
                    <CornerDownLeft className="h-3 w-3" aria-hidden="true" />
                  </kbd>
                  رفتن
                </span>
              </div>
              <span className="inline-flex items-center gap-1.5">
                <kbd className="rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono dark:border-slate-700 dark:bg-slate-800">
                  Esc
                </kbd>
                بستن
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
