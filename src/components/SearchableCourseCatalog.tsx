'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, BookOpen, RotateCcw, Search, X } from 'lucide-react';
import type { DifficultyLevel, FacultyGroupId } from '@/types/app';
import { matchesCourseSearch } from '@/lib/courseSearch';
import { useStudyProgress } from '@/lib/studyProgress';
import { StudyItemControls } from '@/components/StudyItemControls';
import { CourseStudyProgressSummary } from '@/components/StudyProgressSummary';
import type { CourseProgressFilter } from '@/components/StudyProgressSummary';

export interface SearchCatalogCourse {
  id: string;
  code: string;
  fieldId: string;
  titleFa: string;
  titleEn: string;
  credits: number;
  difficulty: DifficultyLevel;
  topicsFa: string[];
  topicsEn: string[];
  keyFormula: string;
}

export interface SearchCatalogField {
  id: string;
  nameFa: string;
  nameEn: string;
  facultyFa: string;
  facultyEn: string;
  facultyGroup: Exclude<FacultyGroupId, 'all'>;
}

export interface SearchCatalogFacultyGroup {
  id: Exclude<FacultyGroupId, 'all'>;
  nameFa: string;
  nameEn: string;
}

interface SearchableCourseCatalogProps {
  courses: SearchCatalogCourse[];
  fields: SearchCatalogField[];
  facultyGroups: SearchCatalogFacultyGroup[];
}

const PAGE_SIZE = 24;

type DifficultyFilter = 'all' | DifficultyLevel;

export function SearchableCourseCatalog({
  courses,
  fields,
  facultyGroups,
}: SearchableCourseCatalogProps) {
  const [lang, setLang] = useState<'fa' | 'en'>('fa');
  const [query, setQuery] = useState('');
  const [selectedFaculty, setSelectedFaculty] = useState<FacultyGroupId>('all');
  const [selectedField, setSelectedField] = useState('all');
  const [difficulty, setDifficulty] = useState<DifficultyFilter>('all');
  const [studyFilter, setStudyFilter] = useState<CourseProgressFilter>('all');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const isFa = lang === 'fa';
  const { isCourseBookmarked, isCourseCompleted } = useStudyProgress();
  const courseCodes = useMemo(() => courses.map((course) => course.code), [courses]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const searchTerm = params.get('q');
    const facultyId = params.get('faculty');
    const fieldId = params.get('field');

    if (searchTerm) setQuery(searchTerm);

    if (facultyId && facultyGroups.some((group) => group.id === facultyId)) {
      setSelectedFaculty(facultyId as FacultyGroupId);
      setSelectedField('all');
      return;
    }

    const matchedField = fields.find((field) => field.id === fieldId);
    if (matchedField) {
      setSelectedFaculty(matchedField.facultyGroup);
      setSelectedField(matchedField.id);
    }
  }, [facultyGroups, fields]);

  const fieldById = useMemo(() => new Map(fields.map((field) => [field.id, field])), [fields]);
  const availableFields = useMemo(
    () => selectedFaculty === 'all' ? fields : fields.filter((field) => field.facultyGroup === selectedFaculty),
    [fields, selectedFaculty]
  );

  const filteredCourses = useMemo(() => courses
    .filter((course) => {
      if (studyFilter === 'bookmarked' && !isCourseBookmarked(course.code)) return false;
      if (studyFilter === 'completed' && !isCourseCompleted(course.code)) return false;
      if (studyFilter === 'remaining' && isCourseCompleted(course.code)) return false;
      const field = fieldById.get(course.fieldId);
      if (selectedFaculty !== 'all' && field?.facultyGroup !== selectedFaculty) return false;
      if (selectedField !== 'all' && course.fieldId !== selectedField) return false;
      if (difficulty !== 'all' && course.difficulty !== difficulty) return false;
      return matchesCourseSearch(query, [
        course.code,
        course.titleFa,
        course.titleEn,
        field?.nameFa,
        field?.nameEn,
        field?.facultyFa,
        field?.facultyEn,
        ...course.topicsFa,
        ...course.topicsEn,
        course.keyFormula,
      ]);
    })
    .sort((a, b) => a.code.localeCompare(b.code, 'en', { numeric: true })),
  [courses, difficulty, fieldById, query, selectedFaculty, selectedField, studyFilter, isCourseBookmarked, isCourseCompleted]);

  const hasActiveFilters = Boolean(query.trim()) || selectedFaculty !== 'all' || selectedField !== 'all' || difficulty !== 'all' || studyFilter !== 'all';
  const shownCourses = filteredCourses.slice(0, visibleCount);

  const resetFilters = () => {
    setQuery('');
    setSelectedFaculty('all');
    setSelectedField('all');
    setDifficulty('all');
    setStudyFilter('all');
    setVisibleCount(PAGE_SIZE);
  };

  const difficultyLabel = (value: DifficultyLevel) => {
    if (isFa) {
      if (value === 'introductory') return 'پایه';
      if (value === 'intermediate') return 'میانی';
      return 'پیشرفته';
    }
    if (value === 'introductory') return 'Introductory';
    if (value === 'intermediate') return 'Intermediate';
    return 'Advanced';
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8" dir={isFa ? 'rtl' : 'ltr'}>
      <header className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/" className="text-sm font-semibold text-sky-700 underline-offset-4 hover:underline dark:text-sky-300">
            {isFa ? 'بازگشت به دانشیار' : 'Back to DaneshYar'}
          </Link>
          <div className="inline-flex rounded-lg border border-slate-300 bg-white p-1 text-xs dark:border-slate-700 dark:bg-slate-900" aria-label={isFa ? 'زبان صفحه' : 'Page language'}>
            <button type="button" onClick={() => setLang('fa')} aria-pressed={isFa} className={`rounded-md px-3 py-1.5 font-semibold ${isFa ? 'bg-sky-600 text-white' : 'text-slate-700 dark:text-slate-200'}`}>فارسی</button>
            <button type="button" onClick={() => setLang('en')} aria-pressed={!isFa} className={`rounded-md px-3 py-1.5 font-semibold ${!isFa ? 'bg-sky-600 text-white' : 'text-slate-700 dark:text-slate-200'}`}>English</button>
          </div>
        </div>

        <div className="max-w-3xl space-y-3">
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white sm:text-4xl">
            {isFa ? 'جست‌وجوی راهنماهای درسی' : 'Search course guides'}
          </h1>
          <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">
            {isFa
              ? `${courses.length} راهنمای درسی گزیده در ${fields.length} حوزهٔ موضوعی. پوشش حوزه‌ها یکسان نیست و این راهنماها جایگزین چارت رسمی و به‌روز دانشگاه شما نیستند.`
              : `${courses.length} curated course guides across ${fields.length} subject areas. Coverage varies, and these guides are not a substitute for your university's current official curriculum.`}
          </p>
          <p className="text-xs leading-6 text-slate-500 dark:text-slate-400">
            {isFa
              ? 'برای یافتن درس، عنوان فارسی یا انگلیسی، کد، دانشکده، حوزه، موضوع یا فرمول را جست‌وجو کنید. منبع رسمی برای تک‌تک مدخل‌ها در این فهرست ثبت نشده است.'
              : 'Search by Persian or English title, code, faculty, field, topic, or formula. Individual official sources are not mapped to every entry.'}
          </p>
        </div>
      </header>

      <CourseStudyProgressSummary
        courseCodes={courseCodes}
        activeFilter={studyFilter}
        onFilterChange={(nextFilter) => {
          setStudyFilter(nextFilter);
          setVisibleCount(PAGE_SIZE);
        }}
        lang={lang}
      />

      <section aria-label={isFa ? 'جست‌وجو و فیلتر درس‌ها' : 'Search and filter courses'} className="rounded-2xl border border-slate-200 bg-white/90 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/80 sm:p-5">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <div className="relative xl:col-span-2">
            <label htmlFor="catalog-search" className="sr-only">{isFa ? 'جست‌وجوی عنوان، کد، حوزه، موضوع یا فرمول' : 'Search titles, codes, fields, topics, or formulas'}</label>
            <Search aria-hidden="true" className={`pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 ${isFa ? 'right-3.5' : 'left-3.5'}`} />
            <input
              id="catalog-search"
              type="search"
              value={query}
              onChange={(event) => { setQuery(event.target.value); setVisibleCount(PAGE_SIZE); }}
              placeholder={isFa ? 'مثلاً: ریاضی ۱۰۱، MATH101، کنترل یا لاپلاس' : 'e.g. Calculus, MATH101, control, or Laplace'}
              className={`w-full rounded-xl border border-slate-300 bg-white py-3 text-sm text-slate-900 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-500/30 dark:border-slate-700 dark:bg-slate-950 dark:text-white ${isFa ? 'pl-10 pr-10' : 'pl-10 pr-10'}`}
            />
            {query && (
              <button type="button" onClick={() => { setQuery(''); setVisibleCount(PAGE_SIZE); }} aria-label={isFa ? 'پاک‌کردن جست‌وجو' : 'Clear search'} className={`absolute top-1/2 -translate-y-1/2 rounded p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 ${isFa ? 'left-2' : 'right-2'}`}>
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div>
            <label htmlFor="catalog-faculty" className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">{isFa ? 'دانشکده' : 'Faculty group'}</label>
            <select id="catalog-faculty" value={selectedFaculty} onChange={(event) => { setSelectedFaculty(event.target.value as FacultyGroupId); setSelectedField('all'); setVisibleCount(PAGE_SIZE); }} className="w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white">
              <option value="all">{isFa ? 'همهٔ دانشکده‌ها' : 'All faculty groups'}</option>
              {facultyGroups.map((group) => <option key={group.id} value={group.id}>{isFa ? group.nameFa : group.nameEn}</option>)}
            </select>
          </div>

          <div>
            <label htmlFor="catalog-field" className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">{isFa ? 'حوزهٔ موضوعی' : 'Subject area'}</label>
            <select id="catalog-field" value={selectedField} onChange={(event) => { setSelectedField(event.target.value); setVisibleCount(PAGE_SIZE); }} className="w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white">
              <option value="all">{isFa ? 'همهٔ حوزه‌های این فهرست' : 'All subject areas'}</option>
              {availableFields.map((field) => <option key={field.id} value={field.id}>{isFa ? field.nameFa : field.nameEn}</option>)}
            </select>
          </div>

          <div>
            <label htmlFor="catalog-difficulty" className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">{isFa ? 'سطح' : 'Level'}</label>
            <select id="catalog-difficulty" value={difficulty} onChange={(event) => { setDifficulty(event.target.value as DifficultyFilter); setVisibleCount(PAGE_SIZE); }} className="w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white">
              <option value="all">{isFa ? 'همهٔ سطوح' : 'All levels'}</option>
              {(['introductory', 'intermediate', 'advanced'] as const).map((level) => <option key={level} value={level}>{difficultyLabel(level)}</option>)}
            </select>
          </div>

          {hasActiveFilters && (
            <div className="flex items-end">
              <button type="button" onClick={resetFilters} className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-3 py-3 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800">
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                {isFa ? 'پاک‌کردن فیلترها' : 'Reset filters'}
              </button>
            </div>
          )}
        </div>
      </section>

      <section aria-labelledby="catalog-results-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="catalog-results-heading" className="inline-flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
            <BookOpen className="h-5 w-5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
            {isFa ? 'نتایج جست‌وجو' : 'Search results'}
          </h2>
          <p role="status" aria-live="polite" className="text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {isFa
              ? `نمایش ${Math.min(visibleCount, filteredCourses.length)} از ${filteredCourses.length} درس`
              : `Showing ${Math.min(visibleCount, filteredCourses.length)} of ${filteredCourses.length} courses`}
          </p>
        </div>

        {shownCourses.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 px-5 py-12 text-center text-sm text-slate-600 dark:border-slate-700 dark:text-slate-300">
            {isFa ? 'درسی با این عبارت و فیلترها پیدا نشد؛ املای دیگری را امتحان کنید یا فیلترها را پاک کنید.' : 'No course matches these terms and filters. Try another spelling or reset the filters.'}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {shownCourses.map((course) => {
              const field = fieldById.get(course.fieldId);
              return (
                <article key={course.id} className="flex min-h-48 flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-sky-800">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono font-bold text-sky-700 dark:text-sky-300">{course.code}</span>
                      <span aria-hidden="true">·</span>
                      <span>{field ? (isFa ? field.facultyFa : field.facultyEn) : ''}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{course.credits} {isFa ? 'واحد' : 'credits'}</span>
                    </div>
                    <StudyItemControls courseCode={course.code} variant="compact" lang={lang} />
                  </div>
                  <Link href={`/courses/${encodeURIComponent(course.code)}`} className="mt-3 block flex-1 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500">
                    <h3 className="font-bold leading-7 text-slate-900 hover:text-sky-700 dark:text-white dark:hover:text-sky-300">
                      {isFa ? course.titleFa : course.titleEn}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{field ? (isFa ? field.nameFa : field.nameEn) : ''}</p>
                    <p className="mt-3 line-clamp-2 text-xs leading-6 text-slate-600 dark:text-slate-300">
                      {(isFa ? course.topicsFa : course.topicsEn).slice(0, 3).join(' · ')}
                    </p>
                  </Link>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">{difficultyLabel(course.difficulty)}</span>
                    <Link href={`/courses/${encodeURIComponent(course.code)}`} className="inline-flex items-center gap-1 font-semibold text-sky-700 hover:underline dark:text-sky-300">
                      {isFa ? 'جزئیات درس' : 'Course details'}
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {visibleCount < filteredCourses.length && (
          <div className="flex justify-center pt-2">
            <button type="button" onClick={() => setVisibleCount((count) => count + PAGE_SIZE)} className="rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-700 dark:bg-amber-300 dark:text-slate-950 dark:hover:bg-amber-200">
              {isFa ? 'نمایش درس‌های بیشتر' : 'Show more courses'}
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
