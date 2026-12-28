// Dump lesson page-range metadata for scripts/lesson-images.py scan mode.
// Usage: bun run scripts/dump-lessons.ts > /tmp/lessons.jsonl
import { BUILTIN_LESSONS } from '../src/data/syllabus';

for (const l of BUILTIN_LESSONS) {
  console.log(JSON.stringify({
    id: l.id, sub: l.subjectId, unit: l.unitNumber, titleSi: l.titleSi,
    pb: l.pbFolder, pbRange: l.pbPageRange, wb: l.wbFolder, wbRange: l.wbPageRange,
    notes: l.notes?.length ?? 0, sections: l.sections?.length ?? 0,
  }));
}
