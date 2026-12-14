import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const sourcePath = fileURLToPath(new URL('../src/lib/courseSearch.ts', import.meta.url));
const source = readFileSync(sourcePath, 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
}).outputText;
const moduleUrl = `data:text/javascript;base64,${Buffer.from(compiled).toString('base64')}`;
const { matchesCourseSearch, normalizeCourseSearchText } = await import(moduleUrl);

assert.equal(normalizeCourseSearchText('كِتاب‌ ۱۲'), normalizeCourseSearchText('کتاب 12'));
assert.equal(normalizeCourseSearchText('يادگيري ماشین'), normalizeCourseSearchText('یادگیری‌ماشین'));
assert.equal(matchesCourseSearch('MATH-101', ['MATH-101']), true);
assert.equal(matchesCourseSearch('MATH 101', ['MATH-101']), true);
assert.equal(matchesCourseSearch('MATH101', ['MATH-101']), true);
assert.equal(matchesCourseSearch('۱۲۳', ['EE-123']), true);
assert.equal(matchesCourseSearch('ریاضی calculus', ['ریاضی عمومی', 'Calculus I']), true);
assert.equal(matchesCourseSearch('nonexistent', ['Calculus I']), false);
assert.equal(matchesCourseSearch('  ', ['anything']), true);

console.log('Course search normalization tests passed (9 assertions).');
