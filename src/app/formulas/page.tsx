import type { Metadata } from 'next';
import { FormulaCheatSheet } from '@/components/FormulaCheatSheet';
import type { FormulaSheetCategory, FormulaSheetItem } from '@/components/FormulaCheatSheet';
import {
  ENGINEERING_COURSES,
  ENGINEERING_FIELDS,
  FACULTY_GROUPS,
  getFieldFacultyGroup,
} from '@/data/coursesData';
import type { FacultyGroupId } from '@/types/app';

const canonicalUrl = 'https://danshyar.ir/formulas';
const pageTitle = `برگه فرمول‌های دانش‌یار | ${ENGINEERING_COURSES.length} فرمول کلیدی درسی با جست‌وجو و چاپ`;
const pageDescription = `برگه فرمول‌های ${ENGINEERING_COURSES.length} راهنمای درسی گزیده در ${ENGINEERING_FIELDS.length} حوزه: جست‌وجوی فوری، فیلتر دانشکده، کپی LaTeX و چاپ یا خروجی PDF تمیز. این راهنماها جایگزین چارت رسمی دانشگاه نیستند.`;

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,
  alternates: { canonical: canonicalUrl },
  openGraph: {
    type: 'website',
    siteName: 'دانشیار',
    locale: 'fa_IR',
    url: canonicalUrl,
    title: pageTitle,
    description: pageDescription,
    images: [{ url: '/og-image.jpg', alt: 'برگه فرمول‌های درسی دانش‌یار' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: pageTitle,
    description: pageDescription,
    images: ['/og-image.jpg'],
  },
};

const fieldById = new Map(ENGINEERING_FIELDS.map((field) => [field.id, field]));
const categoryGroupById = new Map<string, FacultyGroupId>(
  FACULTY_GROUPS.map((group) => [group.id, group.id])
);
const categoryNameFaById = new Map<string, string>(
  FACULTY_GROUPS.map((group) => [group.id, group.nameFa])
);
const categoryNameEnById = new Map<string, string>(
  FACULTY_GROUPS.map((group) => [group.id, group.nameEn])
);

const formulaItems: FormulaSheetItem[] = ENGINEERING_COURSES.flatMap((course) => {
  const field = fieldById.get(course.fieldId);
  if (!field) return [];
  const categoryId = getFieldFacultyGroup(field);
  if (!categoryGroupById.has(categoryId)) return [];
  return [
    {
      code: course.code,
      titleFa: course.titleFa,
      titleEn: course.titleEn,
      fieldNameFa: field.nameFa,
      fieldNameEn: field.nameEn,
      categoryId,
      categoryFa: categoryNameFaById.get(categoryId) ?? field.facultyFa,
      categoryEn: categoryNameEnById.get(categoryId) ?? field.facultyEn,
      keyFormula: course.keyFormula,
    },
  ];
});

const usedCategoryIds = new Set(formulaItems.map((item) => item.categoryId));

const formulaCategories: FormulaSheetCategory[] = FACULTY_GROUPS.filter(
  (group): group is (typeof FACULTY_GROUPS)[number] & { id: Exclude<FacultyGroupId, 'all'> } =>
    group.id !== 'all' && usedCategoryIds.has(group.id)
).map((group) => ({ id: group.id, nameFa: group.nameFa, nameEn: group.nameEn }));

export default function FormulasPage() {
  return (
    <main className="min-h-screen canvas-backdrop">
      <FormulaCheatSheet formulas={formulaItems} categories={formulaCategories} />
    </main>
  );
}
