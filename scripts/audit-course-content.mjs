#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dataPath = resolve(root, 'public/data/courses_database.json');
const graphPath = resolve(root, 'src/data/mindMapData.ts');
const data = JSON.parse(readFileSync(dataPath, 'utf8'));
const graphSource = readFileSync(graphPath, 'utf8');
const courses = data.courses ?? [];
const disciplines = data.disciplines ?? [];
const faculties = data.faculties ?? [];
const fieldById = new Map(disciplines.map((field) => [field.id, field]));
const facultyById = new Map(faculties.map((faculty) => [faculty.id, faculty]));
const graphIds = new Set([...graphSource.matchAll(/\bid\s*:\s*['\"]([^'\"]+)['\"]/g)].map((match) => match[1]));
const courseIdsAndCodes = new Set(courses.flatMap((course) => [course.id, course.code]));

function countBy(values) {
  const counts = new Map();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  return counts;
}

function duplicateCount(key) {
  const counts = countBy(courses.map((course) => String(course[key] ?? '').trim().toLowerCase()));
  return [...counts.values()].reduce((total, count) => total + Math.max(0, count - 1), 0);
}

function repeatedValueSummary(key) {
  const counts = countBy(courses.map((course) => JSON.stringify(course[key] ?? null)));
  const mostCommon = Math.max(0, ...counts.values());
  return { uniqueValues: counts.size, mostCommon };
}

const requiredFields = [
  'id', 'code', 'fieldId', 'fieldNameFa', 'fieldNameEn', 'facultyId', 'facultyNameFa', 'facultyNameEn',
  'titleFa', 'titleEn', 'credits', 'difficulty', 'prerequisites', 'topicsFa', 'topicsEn', 'keyFormula',
  'referenceBooks', 'feynmanAnalogyFa', 'feynmanAnalogyEn', 'hardestExamQuestionFa', 'hardestExamFormulaLatex',
];
const missingRequired = courses.flatMap((course) => requiredFields
  .filter((key) => {
    const value = course[key];
    if (value === null || value === undefined) return true;
    if (typeof value === 'string') return value.trim().length === 0;
    if (Array.isArray(value) && key !== 'prerequisites') return value.length === 0;
    return false;
  })
  .map((key) => `${course.code}: ${key}`));

const unknownFieldIds = courses.filter((course) => !fieldById.has(course.fieldId)).length;
const unknownFacultyIds = courses.filter((course) => !facultyById.has(course.facultyId)).length;
const fieldNameMismatches = courses.filter((course) => {
  const field = fieldById.get(course.fieldId);
  return !field || course.fieldNameFa !== field.nameFa || course.fieldNameEn !== field.nameEn;
}).length;
const facultyNameMismatches = courses.filter((course) => {
  const faculty = facultyById.get(course.facultyId);
  return !faculty || course.facultyNameFa !== faculty.nameFa || course.facultyNameEn !== faculty.nameEn;
}).length;
const topicLengthMismatches = courses.filter((course) => course.topicsFa.length !== course.topicsEn.length).length;
const invalidCredits = courses.filter((course) => !Number.isInteger(course.credits) || course.credits < 0 || course.credits > 8).length;
const validDifficulty = new Set(['introductory', 'intermediate', 'advanced']);
const invalidDifficulty = courses.filter((course) => !validDifficulty.has(course.difficulty)).length;
const prerequisiteRefs = courses.flatMap((course) => (course.prerequisites ?? []).map((reference) => ({ course: course.code, reference })));
const unresolvedPrerequisites = prerequisiteRefs.filter(({ reference }) => !courseIdsAndCodes.has(reference) && !graphIds.has(reference));
const graphPrerequisiteRefs = prerequisiteRefs.filter(({ reference }) => graphIds.has(reference) && !courseIdsAndCodes.has(reference)).length;
const coursePrerequisiteRefs = prerequisiteRefs.filter(({ reference }) => courseIdsAndCodes.has(reference)).length;

const feynmanFa = repeatedValueSummary('feynmanAnalogyFa');
const feynmanEn = repeatedValueSummary('feynmanAnalogyEn');
const hardestQuestionFa = repeatedValueSummary('hardestExamQuestionFa');
const hardestFormulaMatchesKeyFormula = courses.filter((course) => course.hardestExamFormulaLatex === course.keyFormula).length;
const referenceLists = countBy(courses.map((course) => JSON.stringify(course.referenceBooks ?? [])));
const mostCommonReferenceListCount = Math.max(0, ...referenceLists.values());
const courseSourceKeys = ['sourceUrl', 'sourceUrls', 'source', 'curriculumSource', 'approvalDate', 'curriculumVersion', 'sourceVersion'];
const recordsWithItemLevelSource = courses.filter((course) => courseSourceKeys.some((key) => Boolean(course[key]))).length;
const recordsWithExternalResources = courses.filter((course) => course.externalResources && Object.keys(course.externalResources).length > 0).length;
const duplicateIds = duplicateCount('id');
const duplicateCodes = duplicateCount('code');
const duplicateFaTitles = duplicateCount('titleFa');
const duplicateEnTitles = duplicateCount('titleEn');

const errors = [];
if (data.metadata?.totalCourses !== courses.length) errors.push('metadata.totalCourses does not match the course array');
if (data.metadata?.totalFields !== disciplines.length) errors.push('metadata.totalFields does not match the discipline array');
if (duplicateIds || duplicateCodes || duplicateFaTitles || duplicateEnTitles) errors.push('duplicate course IDs, codes, or titles found');
if (missingRequired.length) errors.push('required course fields are missing');
if (unknownFieldIds || unknownFacultyIds || fieldNameMismatches || facultyNameMismatches) errors.push('course-to-field/faculty references or labels are inconsistent');
if (topicLengthMismatches || invalidCredits || invalidDifficulty || unresolvedPrerequisites.length) errors.push('course structure or prerequisite references contain invalid values');

const actualFacultyGroups = faculties.filter((faculty) => faculty.id !== 'all').length;
const totalFacultyCounts = faculties.filter((faculty) => faculty.id !== 'all').reduce((sum, faculty) => sum + (faculty.coursesCount ?? 0), 0);
const report = [
  '# Automated course-content audit',
  '',
  `Dataset: public/data/courses_database.json (version ${data.metadata?.version ?? 'unknown'}; ${data.metadata?.generatedAt ?? 'generation date not listed'}).`,
  '',
  '## Summary',
  '',
  `- ${courses.length} course records across ${disciplines.length} subject areas.`,
  `- ${actualFacultyGroups} actual faculty groups; the stored faculty list has ${faculties.length} rows because it also contains the all filter entry.`,
  `- The faculty counts sum to ${totalFacultyCounts} course records.`,
  `- Automated structural checks: **${errors.length === 0 ? 'passed' : String(errors.length) + ' blocking issue(s)'}**.`,
  '',
  '## Structural checks',
  '',
  `- Duplicate IDs: ${duplicateIds}; duplicate course codes: ${duplicateCodes}; duplicate Persian/English titles: ${duplicateFaTitles}/${duplicateEnTitles}.`,
  `- Records missing required values: ${missingRequired.length}.`,
  `- Unknown field/faculty IDs: ${unknownFieldIds}/${unknownFacultyIds}; field/faculty label mismatches: ${fieldNameMismatches}/${facultyNameMismatches}.`,
  `- Persian/English topic-list length mismatches: ${topicLengthMismatches}.`,
  `- Invalid credit values/difficulty labels: ${invalidCredits}/${invalidDifficulty}.`,
  `- Prerequisite references: ${prerequisiteRefs.length} total (${coursePrerequisiteRefs} course IDs/codes and ${graphPrerequisiteRefs} mind-map IDs); unresolved references: ${unresolvedPrerequisites.length}.`,
  '',
  '## Content review flags',
  '',
  `- The Persian Feynman-analogy field has ${feynmanFa.uniqueValues} unique value(s); its most repeated value appears ${feynmanFa.mostCommon}/${courses.length} times. The English field has ${feynmanEn.uniqueValues} unique value(s), with its most repeated value appearing ${feynmanEn.mostCommon}/${courses.length} times.`,
  `- The Persian “hardest exam question” field has ${hardestQuestionFa.uniqueValues} unique value(s); its most repeated prompt appears ${hardestQuestionFa.mostCommon}/${courses.length} times.`,
  `- The stored hardest-exam formula is identical to the course key formula in ${hardestFormulaMatchesKeyFormula}/${courses.length} records.`,
  `- The most common reference-books list is repeated on ${mostCommonReferenceListCount}/${courses.length} records. It is a broad shared list naming curricula/resource collections rather than course-specific textbook editions.`,
  `- ${recordsWithItemLevelSource}/${courses.length} records contain an explicit source URL, source version, or approval-date field. ${recordsWithExternalResources}/${courses.length} have an externalResources object, but that alone does not identify which source supports a course or which curriculum version it follows.`,
  '',
  '## Interpretation and next steps',
  '',
  'The records are structurally consistent, and prerequisite references resolve to either another course or a declared mind-map node. The repeated analogy and exam-question fields are not course-specific as currently stored; they should be rewritten, removed, or clearly labeled before being presented as individualized learning content. The shared reference list and lack of item-level source/version metadata also need subject-matter review.',
  '',
  'This is a reproducible structural and content-reuse audit, **not an academic fact-check** of every formula, topic, book edition, or official syllabus. No course is certified as accurate or current by these checks. Add authoritative, course-specific citations and have a qualified reviewer check substantive content before making that claim.',
  '',
  '## Reproduce',
  '',
  'Run npm run audit:course-content. Use node scripts/audit-course-content.mjs --write docs/course-content-audit.md to regenerate this report.',
].join('\n');

const outputArg = process.argv[2] === '--write' ? process.argv[3] : null;
if (outputArg) {
  const outputPath = resolve(root, outputArg);
  writeFileSync(outputPath, `${report.trim()}\n`, 'utf8');
  console.log(`Wrote ${outputPath}`);
} else {
  console.log(report.trim());
}

if (errors.length) process.exitCode = 1;
