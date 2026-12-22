'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Check, Copy, Printer, Search, Sigma, X } from 'lucide-react';
import { LatexBlock } from '@/components/MathRenderer';
import { matchesCourseSearch } from '@/lib/courseSearch';

export interface FormulaSheetItem {
  code: string;
  titleFa: string;
  titleEn: string;
  fieldNameFa: string;
  fieldNameEn: string;
  categoryId: string;
  categoryFa: string;
  categoryEn: string;
  keyFormula: string;
}

export interface FormulaSheetCategory {
  id: string;
  nameFa: string;
  nameEn: string;
}

interface FormulaCheatSheetProps {
  formulas: FormulaSheetItem[];
  categories: FormulaSheetCategory[];
}

interface FormulaCardProps {
  item: FormulaSheetItem;
  copied: boolean;
  onCopy: (code: string, formula: string) => void;
}

const FormulaCard = React.memo(function FormulaCard({ item, copied, onCopy }: FormulaCardProps) {
  const courseHref = `/courses/${encodeURIComponent(item.code)}`;

  return (
    <article className="formula-card flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm transition hover:border-sky-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-sky-800 print:border-slate-300 print:shadow-none">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
            <span className="rounded-md bg-sky-50 px-2 py-0.5 font-mono font-bold text-sky-700 dark:bg-sky-950/60 dark:text-sky-300">
              {item.code}
            </span>
            <span className="truncate">{item.fieldNameFa}</span>
          </div>
          <h3
            className="mt-1.5 truncate text-sm font-bold leading-6 text-slate-900 dark:text-white"
            title={item.titleFa}
          >
            {item.titleFa}
          </h3>
          <p
            className="truncate font-mono text-[10px] text-slate-400 dark:text-slate-500"
            title={item.titleEn}
            dir="ltr"
          >
            {item.titleEn}
          </p>
        </div>
        <Link
          href={courseHref}
          aria-label={`مشاهده صفحه درس ${item.titleFa}`}
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-400 transition-colors hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700 dark:border-slate-700 dark:text-slate-400 dark:hover:border-sky-700 dark:hover:bg-sky-950/50 dark:hover:text-sky-300 print:hidden"
        >
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <div
        dir="ltr"
        className="formula-math my-3 flex min-h-14 flex-1 items-center justify-center overflow-x-auto rounded-xl bg-slate-50 px-2.5 py-2 no-scrollbar dark:bg-slate-950/60 print:min-h-0 print:bg-white"
      >
        <LatexBlock
          math={item.keyFormula}
          displayMode={true}
          className="!my-0 max-w-full text-[0.95rem] print:text-[0.8rem]"
        />
      </div>

      <div className="flex items-center justify-between gap-2 print:hidden">
        <Link
          href={courseHref}
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-700 underline-offset-4 hover:underline dark:text-sky-300"
        >
          جزئیات درس
        </Link>
        <button
          type="button"
          onClick={() => onCopy(item.code, item.keyFormula)}
          aria-label={`کپی LaTeX فرمول ${item.titleFa}`}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition-colors cursor-pointer ${
            copied
              ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
              : 'border-slate-200 text-slate-600 hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700 dark:border-slate-700 dark:text-slate-300 dark:hover:border-sky-700 dark:hover:bg-sky-950/40 dark:hover:text-sky-300'
          }`}
        >
          {copied ? (
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span aria-live="polite">{copied ? 'کپی شد!' : 'کپی LaTeX'}</span>
        </button>
      </div>
    </article>
  );
});

export function FormulaCheatSheet({ formulas, categories }: FormulaCheatSheetProps) {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const copyTimer = useRef<number | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('q');
    const category = params.get('category');
    if (q) setQuery(q);
    if (category && categories.some((item) => item.id === category)) {
      setActiveCategory(category);
    }
    return () => {
      if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
    };
  }, [categories]);

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of formulas) {
      counts.set(item.categoryId, (counts.get(item.categoryId) ?? 0) + 1);
    }
    return counts;
  }, [formulas]);

  const availableCategories = useMemo(
    () => categories.filter((category) => (categoryCounts.get(category.id) ?? 0) > 0),
    [categories, categoryCounts]
  );

  const filteredFormulas = useMemo(
    () =>
      formulas.filter((item) => {
        if (activeCategory !== 'all' && item.categoryId !== activeCategory) return false;
        return matchesCourseSearch(query, [
          item.code,
          item.titleFa,
          item.titleEn,
          item.fieldNameFa,
          item.fieldNameEn,
          item.categoryFa,
          item.categoryEn,
          item.keyFormula,
        ]);
      }),
    [activeCategory, formulas, query]
  );

  const handleCopy = useCallback(async (code: string, formula: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(formula);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = formula;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopiedCode(code);
      if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopiedCode(null), 1600);
    } catch {
      setCopiedCode(null);
    }
  }, []);

  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  const hasActiveFilters = Boolean(query.trim()) || activeCategory !== 'all';

  const resetFilters = () => {
    setQuery('');
    setActiveCategory('all');
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <header className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
          <Link
            href="/courses"
            className="inline-flex items-center gap-2 rounded-xl border border-sky-200 bg-white/70 px-3 py-2 text-xs font-bold text-sky-700 shadow-sm transition hover:border-sky-400 hover:bg-sky-50 dark:border-sky-800 dark:bg-slate-900/70 dark:text-sky-300 dark:hover:bg-slate-800 sm:text-sm"
          >
            ← بازگشت به فهرست درس‌ها
          </Link>
        </div>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl space-y-2">
            <h1 className="inline-flex items-center gap-2 text-3xl font-extrabold text-slate-900 dark:text-white sm:text-4xl print:text-xl">
              <Sigma className="h-7 w-7 text-sky-600 dark:text-sky-400 print:hidden" aria-hidden="true" />
              برگه فرمول‌های دانش‌یار
            </h1>
            <p className="text-sm leading-7 text-slate-600 dark:text-slate-300 print:hidden">
              {formulas.length} فرمول کلیدی از راهنماهای درسی دانش‌یار؛ فرمول‌ها با جست‌وجوی فوری، فیلتر دانشکده،
              کپی LaTeX و چاپ تمیز در یک برگه. این برگه جایگزین جزوه و منابع رسمی درس نیست.
            </p>
          </div>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-sky-600/20 transition hover:from-sky-500 hover:to-indigo-500 active:scale-95 cursor-pointer sm:text-sm print:hidden"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            چاپ / خروجی PDF
          </button>
        </div>

        <p className="hidden text-xs text-slate-500 print:block">
          دانشیار · danshyar.ir/formulas — فرمول‌های کلیدی راهنماهای درسی
        </p>
      </header>

      <section
        aria-label="جست‌وجو و فیلتر فرمول‌ها"
        className="space-y-4 rounded-2xl border border-slate-200 bg-white/90 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/80 sm:p-5 print:hidden"
      >
        <div className="relative">
          <label htmlFor="formula-search" className="sr-only">
            جست‌وجوی عنوان فارسی یا انگلیسی، کد درس، دسته‌بندی یا فرمول LaTeX
          </label>
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          />
          <input
            id="formula-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="جست‌وجو: مثلاً لاپلاس، MATH-101، مدار یا تبدیل فوریه"
            className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-10 text-sm text-slate-900 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-500/30 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="پاک‌کردن جست‌وجو"
              className="absolute left-2 top-1/2 -translate-y-1/2 cursor-pointer rounded p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="فیلتر بر اساس دانشکده">
          <button
            type="button"
            onClick={() => setActiveCategory('all')}
            aria-pressed={activeCategory === 'all'}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              activeCategory === 'all'
                ? 'border-sky-600 bg-sky-600 text-white'
                : 'border-slate-300 bg-white text-slate-600 hover:border-sky-400 hover:text-sky-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:border-sky-700 dark:hover:text-sky-300'
            }`}
          >
            <span>همه</span>
            <span className="rounded-full bg-black/10 px-1.5 py-0.5 text-[10px] tabular-nums">
              {formulas.length}
            </span>
          </button>

          {availableCategories.map((category) => {
            const count = categoryCounts.get(category.id) ?? 0;
            const isActive = activeCategory === category.id;
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => setActiveCategory(category.id)}
                aria-pressed={isActive}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  isActive
                    ? 'border-sky-600 bg-sky-600 text-white'
                    : 'border-slate-300 bg-white text-slate-600 hover:border-sky-400 hover:text-sky-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:border-sky-700 dark:hover:text-sky-300'
                }`}
              >
                <span>{category.nameFa}</span>
                <span className="rounded-full bg-black/10 px-1.5 py-0.5 text-[10px] tabular-nums">
                  {count}
                </span>
              </button>
            );
          })}

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
            >
              پاک‌کردن فیلترها
            </button>
          )}
        </div>
      </section>

      <section aria-labelledby="formula-results-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="formula-results-heading"
            className="inline-flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white"
          >
            <Sigma className="h-5 w-5 text-sky-600 dark:text-sky-400 print:hidden" aria-hidden="true" />
            فرمول‌های دروس
          </h2>
          <p
            role="status"
            aria-live="polite"
            className="text-xs tabular-nums text-slate-500 dark:text-slate-400"
          >
            نمایش {filteredFormulas.length} از {formulas.length} فرمول
          </p>
        </div>

        {filteredFormulas.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 px-5 py-12 text-center text-sm text-slate-600 dark:border-slate-700 dark:text-slate-300 print:hidden">
            فرمولی با این عبارت و فیلترها پیدا نشد؛ املای دیگری را امتحان کنید یا فیلترها را پاک کنید.
          </div>
        ) : (
          <div className="formula-grid grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {filteredFormulas.map((item) => (
              <FormulaCard
                key={item.code}
                item={item}
                copied={copiedCode === item.code}
                onCopy={handleCopy}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
