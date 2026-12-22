import { useCallback, useMemo, useSyncExternalStore } from 'react';

/**
 * Local-only study progress store for DaneshYar.
 *
 * Data lives exclusively in the visitor's browser under a versioned localStorage key:
 *   { bookmarkedCourses: string[], completedCourses: string[], completedLessons: string[] }
 *
 * The store is hydration-safe: `useStudyProgress` reads through `useSyncExternalStore`
 * with a stable server snapshot (empty lists), so server-rendered HTML always matches
 * the first client render and progress is applied right after hydration.
 */

export const STUDY_PROGRESS_STORAGE_KEY = 'danshyar:study-progress:v1';
export const STUDY_PROGRESS_EVENT = 'danshyar:study-progress-change';

export interface StudyProgressState {
  bookmarkedCourses: string[];
  completedCourses: string[];
  completedLessons: string[];
}

const EMPTY_STATE: StudyProgressState = {
  bookmarkedCourses: [],
  completedCourses: [],
  completedLessons: [],
};

export function normalizeCourseCode(code: string): string {
  return code.trim().toUpperCase();
}

/**
 * Accepts a lesson slug or a lesson URL such as `/lessons/economic-dispatch`
 * or `https://danshyar.ir/lessons/economic-dispatch` and returns the bare slug.
 */
export function normalizeLessonSlug(hrefOrSlug: string): string {
  const cleaned = hrefOrSlug.trim().replace(/[?#].*$/, '').replace(/\/+$/, '');
  if (!cleaned) return '';
  const marker = '/lessons/';
  const markerIndex = cleaned.lastIndexOf(marker);
  const slug = markerIndex !== -1
    ? cleaned.slice(markerIndex + marker.length)
    : cleaned.replace(/^\/?lessons\/?/i, '');
  return slug.trim().replace(/^\/+|\/+$/g, '').toLowerCase();
}

function sanitizeList(value: unknown, normalize: (item: string) => string): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of value) {
    if (typeof item !== 'string') continue;
    const normalized = normalize(item);
    if (!normalized || seen.has(normalized)) continue;
    seen.add(normalized);
    result.push(normalized);
  }
  return result;
}

function parseStoredState(raw: string | null): StudyProgressState {
  if (!raw) return EMPTY_STATE;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return EMPTY_STATE;
    const record = parsed as Record<string, unknown>;
    return {
      bookmarkedCourses: sanitizeList(record.bookmarkedCourses, normalizeCourseCode),
      completedCourses: sanitizeList(record.completedCourses, normalizeCourseCode),
      completedLessons: sanitizeList(record.completedLessons, normalizeLessonSlug),
    };
  } catch {
    // Corrupted JSON or unexpected content: fall back to an empty, valid state.
    return EMPTY_STATE;
  }
}

let cachedRaw: string | null = null;
let cachedState: StudyProgressState = EMPTY_STATE;
let memoryOnly = false;
let windowListenersAttached = false;
const listeners = new Set<() => void>();

function emitChange(): void {
  listeners.forEach((listener) => listener());
}

function readSnapshot(): StudyProgressState {
  if (typeof window === 'undefined') return EMPTY_STATE;
  if (memoryOnly) return cachedState;
  let raw: string | null;
  try {
    raw = window.localStorage.getItem(STUDY_PROGRESS_STORAGE_KEY);
  } catch {
    // Private browsing or blocked storage: keep working in memory for this session.
    memoryOnly = true;
    return cachedState;
  }
  if (raw === cachedRaw) return cachedState;
  cachedRaw = raw;
  cachedState = parseStoredState(raw);
  return cachedState;
}

function getServerSnapshot(): StudyProgressState {
  return EMPTY_STATE;
}

function handleStorageEvent(event: StorageEvent): void {
  if (event.key !== null && event.key !== STUDY_PROGRESS_STORAGE_KEY) return;
  emitChange();
}

function subscribeToChanges(listener: () => void): () => void {
  listeners.add(listener);
  if (typeof window !== 'undefined' && !windowListenersAttached) {
    window.addEventListener(STUDY_PROGRESS_EVENT, emitChange);
    window.addEventListener('storage', handleStorageEvent);
    windowListenersAttached = true;
  }
  return () => {
    listeners.delete(listener);
    if (typeof window !== 'undefined' && windowListenersAttached && listeners.size === 0) {
      window.removeEventListener(STUDY_PROGRESS_EVENT, emitChange);
      window.removeEventListener('storage', handleStorageEvent);
      windowListenersAttached = false;
    }
  };
}

function commitState(next: StudyProgressState): void {
  cachedState = next;
  if (typeof window === 'undefined') return;
  if (!memoryOnly) {
    try {
      const serialized = JSON.stringify(next);
      window.localStorage.setItem(STUDY_PROGRESS_STORAGE_KEY, serialized);
      cachedRaw = serialized;
    } catch {
      // Quota or security errors: fall back to in-memory state for this session.
      memoryOnly = true;
    }
  }
  window.dispatchEvent(new CustomEvent<StudyProgressState>(STUDY_PROGRESS_EVENT, { detail: next }));
}

function toggleValue(list: string[], value: string): string[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}

export function toggleCourseBookmark(code: string): void {
  const normalized = normalizeCourseCode(code);
  if (!normalized) return;
  const current = readSnapshot();
  commitState({
    ...current,
    bookmarkedCourses: toggleValue(current.bookmarkedCourses, normalized),
  });
}

export function toggleCourseCompleted(code: string): void {
  const normalized = normalizeCourseCode(code);
  if (!normalized) return;
  const current = readSnapshot();
  commitState({
    ...current,
    completedCourses: toggleValue(current.completedCourses, normalized),
  });
}

export function toggleLessonCompleted(hrefOrSlug: string): void {
  const normalized = normalizeLessonSlug(hrefOrSlug);
  if (!normalized) return;
  const current = readSnapshot();
  commitState({
    ...current,
    completedLessons: toggleValue(current.completedLessons, normalized),
  });
}

export function resetStudyProgress(): void {
  cachedState = EMPTY_STATE;
  if (typeof window === 'undefined') return;
  if (!memoryOnly) {
    try {
      window.localStorage.removeItem(STUDY_PROGRESS_STORAGE_KEY);
      cachedRaw = null;
    } catch {
      memoryOnly = true;
    }
  }
  window.dispatchEvent(new CustomEvent<StudyProgressState>(STUDY_PROGRESS_EVENT, { detail: EMPTY_STATE }));
}

export interface StudyProgressApi extends StudyProgressState {
  bookmarkedCourseCount: number;
  completedCourseCount: number;
  completedLessonCount: number;
  isCourseBookmarked: (code: string) => boolean;
  isCourseCompleted: (code: string) => boolean;
  isLessonCompleted: (hrefOrSlug: string) => boolean;
  toggleCourseBookmark: (code: string) => void;
  toggleCourseCompleted: (code: string) => void;
  toggleLessonCompleted: (hrefOrSlug: string) => void;
  resetProgress: () => void;
}

export function useStudyProgress(): StudyProgressApi {
  const state = useSyncExternalStore(subscribeToChanges, readSnapshot, getServerSnapshot);

  const bookmarkedSet = useMemo(() => new Set(state.bookmarkedCourses), [state.bookmarkedCourses]);
  const completedCourseSet = useMemo(() => new Set(state.completedCourses), [state.completedCourses]);
  const completedLessonSet = useMemo(() => new Set(state.completedLessons), [state.completedLessons]);

  const isCourseBookmarked = useCallback(
    (code: string) => bookmarkedSet.has(normalizeCourseCode(code)),
    [bookmarkedSet]
  );
  const isCourseCompleted = useCallback(
    (code: string) => completedCourseSet.has(normalizeCourseCode(code)),
    [completedCourseSet]
  );
  const isLessonCompleted = useCallback(
    (hrefOrSlug: string) => completedLessonSet.has(normalizeLessonSlug(hrefOrSlug)),
    [completedLessonSet]
  );

  return {
    bookmarkedCourses: state.bookmarkedCourses,
    completedCourses: state.completedCourses,
    completedLessons: state.completedLessons,
    bookmarkedCourseCount: state.bookmarkedCourses.length,
    completedCourseCount: state.completedCourses.length,
    completedLessonCount: state.completedLessons.length,
    isCourseBookmarked,
    isCourseCompleted,
    isLessonCompleted,
    toggleCourseBookmark,
    toggleCourseCompleted,
    toggleLessonCompleted,
    resetProgress: resetStudyProgress,
  };
}
