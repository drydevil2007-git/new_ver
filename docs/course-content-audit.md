# Automated course-content audit

Dataset: public/data/courses_database.json (version 2.0.0; 2026-11-21T15:36:32.480Z).

## Summary

- 263 course records across 80 subject areas.
- 10 actual faculty groups; the stored faculty list has 11 rows because it also contains the all filter entry.
- The faculty counts sum to 263 course records.
- Automated structural checks: **passed**.

## Structural checks

- Duplicate IDs: 0; duplicate course codes: 0; duplicate Persian/English titles: 0/0.
- Records missing required values: 0.
- Unknown field/faculty IDs: 0/0; field/faculty label mismatches: 0/0.
- Persian/English topic-list length mismatches: 0.
- Invalid credit values/difficulty labels: 0/0.
- Prerequisite references: 95 total (21 course IDs/codes and 74 mind-map IDs); unresolved references: 0.

## Content review flags

- The Persian Feynman-analogy field has 1 unique value(s); its most repeated value appears 263/263 times. The English field has 1 unique value(s), with its most repeated value appearing 263/263 times.
- The Persian “hardest exam question” field has 1 unique value(s); its most repeated prompt appears 263/263 times.
- The stored hardest-exam formula is identical to the course key formula in 263/263 records.
- The most common reference-books list is repeated on 159/263 records. It is a broad shared list naming curricula/resource collections rather than course-specific textbook editions.
- 0/263 records contain an explicit source URL, source version, or approval-date field. 263/263 have an externalResources object, but that alone does not identify which source supports a course or which curriculum version it follows.

## Interpretation and next steps

The records are structurally consistent, and prerequisite references resolve to either another course or a declared mind-map node. The repeated analogy and exam-question fields are not course-specific as currently stored; they should be rewritten, removed, or clearly labeled before being presented as individualized learning content. The shared reference list and lack of item-level source/version metadata also need subject-matter review.

This is a reproducible structural and content-reuse audit, **not an academic fact-check** of every formula, topic, book edition, or official syllabus. No course is certified as accurate or current by these checks. Add authoritative, course-specific citations and have a qualified reviewer check substantive content before making that claim.

## Reproduce

Run npm run audit:course-content. Use node scripts/audit-course-content.mjs --write docs/course-content-audit.md to regenerate this report.
