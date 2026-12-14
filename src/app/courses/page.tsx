import type { Metadata } from 'next';
import { SearchableCourseCatalog } from '@/components/SearchableCourseCatalog';
import type { SearchCatalogCourse, SearchCatalogField, SearchCatalogFacultyGroup } from '@/components/SearchableCourseCatalog';
import { ENGINEERING_COURSES, ENGINEERING_FIELDS, FACULTY_GROUPS, getFieldFacultyGroup } from '@/data/coursesData';
import type { FacultyGroupId } from '@/types/app';

export const metadata: Metadata = {
  title: 'جست‌وجوی راهنماهای درسی | DaneshYar',
  description: 'جست‌وجو و فیلتر راهنماهای درسی گزیدهٔ دانشیار بر اساس عنوان، کد، حوزهٔ موضوعی، دانشکده و سطح.',
  alternates: { canonical: 'https://danshyar.ir/courses' },
};

const catalogCourses: SearchCatalogCourse[] = ENGINEERING_COURSES.map((course) => ({
  id: course.id,
  code: course.code,
  fieldId: course.fieldId,
  titleFa: course.titleFa,
  titleEn: course.titleEn,
  credits: course.credits,
  difficulty: course.difficulty,
  topicsFa: course.topicsFa,
  topicsEn: course.topicsEn,
  keyFormula: course.keyFormula,
}));

const catalogFields: SearchCatalogField[] = ENGINEERING_FIELDS.map((field) => ({
  id: field.id,
  nameFa: field.nameFa,
  nameEn: field.nameEn,
  facultyFa: field.facultyFa,
  facultyEn: field.facultyEn,
  facultyGroup: getFieldFacultyGroup(field),
}));

const catalogFacultyGroups: SearchCatalogFacultyGroup[] = FACULTY_GROUPS
  .filter((group): group is (typeof FACULTY_GROUPS)[number] & { id: Exclude<FacultyGroupId, 'all'> } => group.id !== 'all')
  .map((group) => ({ id: group.id, nameFa: group.nameFa, nameEn: group.nameEn }));

export default function CoursesPage() {
  return (
    <main className="min-h-screen canvas-backdrop">
      <SearchableCourseCatalog
        courses={catalogCourses}
        fields={catalogFields}
        facultyGroups={catalogFacultyGroups}
      />
    </main>
  );
}
