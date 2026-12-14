import fs from 'node:fs';
import path from 'node:path';

const dbPath = path.resolve(process.cwd(), 'public/data/courses_database.json');
const db = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
const courses = Array.isArray(db.courses) ? db.courses : [];

const countUnique = (arr) => {
  const map = new Map();
  for (const v of arr) {
    const k = String(v || '');
    map.set(k, (map.get(k) || 0) + 1);
  }
  let maxCount = 0;
  for (const c of map.values()) if (c > maxCount) maxCount = c;
  return { unique: map.size, maxCount };
};

const faAnalogy = countUnique(courses.map((c) => c.feynmanAnalogyFa));
const enAnalogy = countUnique(courses.map((c) => c.feynmanAnalogyEn));
const examQ = countUnique(courses.map((c) => c.hardestExamQuestionFa));
const books = countUnique(courses.map((c) => JSON.stringify(c.referenceBooks || [])));
const sameFormula = courses.filter(
  (c) => String(c.hardestExamFormulaLatex || '').trim() === String(c.keyFormula || '').trim()
).length;
const withSourceMeta = courses.filter(
  (c) => c.sourceUrl && c.sourceVersion && c.reviewedAt
).length;

const report = [
  '# Course Content Audit Report',
  '',
  `- Total courses: **${courses.length}**`,
  `- Persian Feynman analogy unique values: **${faAnalogy.unique}/${courses.length}** (max repeat: ${faAnalogy.maxCount})`,
  `- English Feynman analogy unique values: **${enAnalogy.unique}/${courses.length}** (max repeat: ${enAnalogy.maxCount})`,
  `- Hardest exam question unique values: **${examQ.unique}/${courses.length}** (max repeat: ${examQ.maxCount})`,
  `- Hardest exam formula identical to keyFormula: **${sameFormula}/${courses.length}**`,
  `- Reference-books list unique sets: **${books.unique}/${courses.length}** (max repeat: ${books.maxCount})`,
  `- Records with explicit sourceUrl, sourceVersion, reviewedAt: **${withSourceMeta}/${courses.length}**`,
  '',
].join('\n');

console.log(report);

const writeIdx = process.argv.indexOf('--write');
if (writeIdx !== -1 && process.argv[writeIdx + 1]) {
  const outPath = path.resolve(process.cwd(), process.argv[writeIdx + 1]);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, report, 'utf8');
  console.log('Wrote audit report to:', outPath);
}
