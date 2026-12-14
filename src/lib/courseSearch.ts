const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';

/** Normalize Persian, Arabic, and English course text for forgiving search. */
export function normalizeCourseSearchText(value: string): string {
  return value
    .normalize('NFKC')
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[يى]/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[\u200C\u200D\u200E\u200F\u202A-\u202E]/g, ' ')
    .replace(/[۰-۹]/g, (digit) => String(PERSIAN_DIGITS.indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String(ARABIC_DIGITS.indexOf(digit)))
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}

/** Match every query term against a combined set of searchable course fields. */
export function matchesCourseSearch(
  query: string,
  values: readonly (string | null | undefined)[]
): boolean {
  const normalizedQuery = normalizeCourseSearchText(query);
  if (!normalizedQuery) return true;

  const haystack = normalizeCourseSearchText(values.filter((value): value is string => Boolean(value)).join(' '));
  const queryTerms = normalizedQuery.split(' ').filter(Boolean);
  if (queryTerms.every((term) => haystack.includes(term))) return true;

  // Also let codes such as "EE201" match data written as "EE-201".
  if (queryTerms.length === 1) {
    const compactQuery = normalizedQuery.replace(/\s/g, '');
    const compactHaystack = haystack.replace(/\s/g, '');
    return compactQuery.length > 0 && compactHaystack.includes(compactQuery);
  }

  return false;
}
