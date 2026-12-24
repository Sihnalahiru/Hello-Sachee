import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { PDFDocument } from 'pdf-lib';
import { ai, extractJsonFromText } from '../server/gemini.ts';

interface UnitSpec {
  unitNumber: number;
  id: string;
  term: 'Term 1' | 'Term 2' | 'Term 3';
  pbStartBook: number;
  pbEndBook: number;
  wbStartBook: number;
  wbEndBook: number;
}

const PB_OFFSET = 14; // Book p. 1 = PDF p. 15
const WB_OFFSET = 10; // Book p. 1 = PDF p. 11

const SPECS: UnitSpec[] = [
  { unitNumber: 1, id: 'eng-u1-plan-work', term: 'Term 1', pbStartBook: 1, pbEndBook: 11, wbStartBook: 1, wbEndBook: 7 },
  { unitNumber: 2, id: 'eng-u2-wings', term: 'Term 1', pbStartBook: 12, pbEndBook: 22, wbStartBook: 8, wbEndBook: 15 },
  { unitNumber: 3, id: 'eng-u3-cool-steps', term: 'Term 1', pbStartBook: 23, pbEndBook: 33, wbStartBook: 16, wbEndBook: 26 },
  { unitNumber: 4, id: 'eng-u4-mother-nature', term: 'Term 2', pbStartBook: 34, pbEndBook: 48, wbStartBook: 27, wbEndBook: 36 },
  { unitNumber: 5, id: 'eng-u5-between-miles', term: 'Term 2', pbStartBook: 49, pbEndBook: 61, wbStartBook: 37, wbEndBook: 44 },
  { unitNumber: 6, id: 'eng-u6-together', term: 'Term 2', pbStartBook: 62, pbEndBook: 70, wbStartBook: 45, wbEndBook: 50 },
  { unitNumber: 7, id: 'eng-u7-world-of-children', term: 'Term 3', pbStartBook: 71, pbEndBook: 85, wbStartBook: 51, wbEndBook: 60 },
  { unitNumber: 8, id: 'eng-u8-small-world', term: 'Term 3', pbStartBook: 86, pbEndBook: 96, wbStartBook: 61, wbEndBook: 71 },
  { unitNumber: 9, id: 'eng-u9-top-of-world', term: 'Term 3', pbStartBook: 97, pbEndBook: 103, wbStartBook: 72, wbEndBook: 73 },
  { unitNumber: 10, id: 'eng-u10-beyond-classroom', term: 'Term 3', pbStartBook: 104, pbEndBook: 110, wbStartBook: 74, wbEndBook: 78 },
];

async function sliceDoc(doc: PDFDocument, startPdf1: number, endPdf1: number): Promise<string> {
  const total = doc.getPageCount();
  const s = Math.max(1, Math.min(total, startPdf1));
  const e = Math.max(s, Math.min(total, endPdf1));
  const out = await PDFDocument.create();
  const indices = Array.from({ length: e - s + 1 }, (_, i) => s - 1 + i);
  const copied = await out.copyPages(doc, indices);
  copied.forEach((p) => out.addPage(p));
  const bytes = await out.save();
  return Buffer.from(bytes).toString('base64');
}

const activitySchema = {
  type: 'object',
  properties: {
    activityNumber: { type: 'string' },
    title: { type: 'string' },
    pageRef: { type: 'string' },
    instruction: { type: 'string' },
    items: { type: 'array', items: { type: 'string' } },
    hintSi: { type: 'string' },
    modelAnswer: { type: 'string' },
  },
  required: ['activityNumber', 'title', 'pageRef', 'instruction', 'items', 'hintSi', 'modelAnswer'],
};

const sectionSchema = {
  type: 'object',
  properties: {
    title: { type: 'string' },
    type: { type: 'string', enum: ['reading', 'dialogue', 'poem', 'grammar', 'table', 'summary', 'note'] },
    pageRef: { type: 'string' },
    contentEn: { type: 'string' },
    explanationSi: { type: 'string' },
  },
  required: ['title', 'type', 'pageRef', 'contentEn', 'explanationSi'],
};

async function runWithRecitationRetry(
  label: string,
  fn: (strictParaphrase: boolean) => Promise<Record<string, unknown>>
): Promise<Record<string, unknown>> {
  try {
    return await fn(false);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes('recitation') || msg.includes('copyright')) {
      console.warn(`[${label}] Recitation filter hit — retrying with strict original-words study-note mode...`);
      return await fn(true);
    }
    throw err;
  }
}

async function extractPB(pbDoc: PDFDocument, spec: UnitSpec, strictParaphrase = false) {
  const sPdf = spec.pbStartBook + PB_OFFSET;
  const ePdf = spec.pbEndBook + PB_OFFSET;
  const b64 = await sliceDoc(pbDoc, sPdf, ePdf);

  const paraphraseGuard = strictParaphrase
    ? '\nCRITICAL PARAPHRASE RULE: Express EVERY sentence, question, story summary, and study note completely in your own original teaching words. Do NOT copy any printed sentence, passage, dialogue line, or poem stanza from the PDF.'
    : '';

  const prompt = `This PDF slice contains Unit ${spec.unitNumber} (Book pp. ${spec.pbStartBook}–${spec.pbEndBook}) of the Sri Lankan Grade 8 English Pupil's Book.
Create a COMPLETE, zero-omission bilingual study guide and activity companion for a Grade 8 student named Sachee.${paraphraseGuard}

IMPORTANT RULES:
1. Examine EVERY single page in this PDF slice from page ${spec.pbStartBook} to page ${spec.pbEndBook}.
2. Create a SEPARATE entry in "activities" for EVERY numbered Activity printed in this unit (e.g., PB Act ${spec.unitNumber}.1, PB Act ${spec.unitNumber}.2, PB Act ${spec.unitNumber}.3, ... up to the last activity). NEVER merge two activities into one!
3. Never write "check the book" or skip an activity. For every reading, dialogue, poem, story, or grammar box in the unit, write a clear original English study-guide summary covering all key facts, characters, sequence of events, themes, and grammar formulas in "sections", paired with warm Sinhala + English mix explanations in "explanationSi". Do NOT reproduce copyrighted passages or poems verbatim — write thorough educational notes and reference the exact book page (e.g., "PB p. 63") so Sachee reads the original printed text alongside the notes.
4. For every Activity, list all task prompts, exercise questions, word lists, grammar targets, or blank prompts clearly in "items" (paraphrased in original teaching phrasing), give a helpful Sinhala+English "hintSi", and give a COMPLETE worked "modelAnswer" covering every sub-question!
5. For "vocabulary", extract 14 to 20 important words from this unit with accurate Sinhala meanings and fresh original example sentences.
6. For "mcqs", write 8 to 10 accurate multiple-choice questions covering ALL grammar points, facts, and activities in this unit (4 options each, 0-based correctIndex).
7. Write a short original 2–3 sentence "readingPassage" summarizing the unit's main theme for reading-aloud practice (do NOT copy textbook prose verbatim).`;

  const interaction = await ai.interactions.create({
    model: 'gemini-helium',
    input: [
      { type: 'document', mime_type: 'application/pdf', data: b64 },
      { type: 'text', text: prompt },
    ] as never,
    system_instruction:
      'You are an expert Sri Lankan Grade 8 English teacher building a complete bilingual (Sinhala + English mix) study guide. Cover EVERY single numbered activity, grammar rule, table, riddle, and learning point individually with worked answers — synthesize purely in original teaching language and never reproduce copyrighted textbook prose verbatim.',
    store: false,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          titleSi: { type: 'string' },
          overview: { type: 'string' },
          overviewSi: { type: 'string' },
          sections: { type: 'array', items: sectionSchema },
          notes: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                heading: { type: 'string' },
                pageRef: { type: 'string' },
                contentEn: { type: 'string' },
                contentSi: { type: 'string' },
              },
              required: ['heading', 'pageRef', 'contentEn', 'contentSi'],
            },
          },
          activities: { type: 'array', items: activitySchema },
          vocabulary: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                word: { type: 'string' },
                meaningSi: { type: 'string' },
                example: { type: 'string' },
              },
              required: ['word', 'meaningSi', 'example'],
            },
          },
          examples: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                title: { type: 'string' },
                problem: { type: 'string' },
                solutionSteps: { type: 'string' },
                explanationSi: { type: 'string' },
              },
              required: ['title', 'problem', 'solutionSteps', 'explanationSi'],
            },
          },
          homework: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                task: { type: 'string' },
                hintSi: { type: 'string' },
                modelAnswer: { type: 'string' },
              },
              required: ['task', 'hintSi', 'modelAnswer'],
            },
          },
          mcqs: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                question: { type: 'string' },
                options: { type: 'array', items: { type: 'string' } },
                correctIndex: { type: 'integer' },
                topic: { type: 'string' },
                explanationSi: { type: 'string' },
              },
              required: ['question', 'options', 'correctIndex', 'topic', 'explanationSi'],
            },
          },
          readingPassage: { type: 'string' },
          speakingPrompt: { type: 'string' },
          practicalTask: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              prompt: { type: 'string' },
              instructionSi: { type: 'string' },
              checklist: { type: 'array', items: { type: 'string' } },
            },
            required: ['title', 'prompt', 'instructionSi', 'checklist'],
          },
        },
        required: [
          'title', 'titleSi', 'overview', 'overviewSi', 'sections', 'notes',
          'activities', 'vocabulary', 'examples', 'homework', 'mcqs',
          'readingPassage', 'speakingPrompt', 'practicalTask',
        ],
      },
    },
  });

  const data = extractJsonFromText<Record<string, unknown> | null>(interaction.output_text, null);
  if (!data) throw new Error(`Failed parsing PB JSON for Unit ${spec.unitNumber}`);
  return data;
}

async function extractWB(wbDoc: PDFDocument, spec: UnitSpec, strictParaphrase = false) {
  const sPdf = spec.wbStartBook + WB_OFFSET;
  const ePdf = spec.wbEndBook + WB_OFFSET;
  const b64 = await sliceDoc(wbDoc, sPdf, ePdf);

  const paraphraseGuard = strictParaphrase
    ? '\nCRITICAL PARAPHRASE RULE: Express EVERY sentence, fill-in-the-blank prompt, story summary, and activity item completely in your own original educational wording (create fresh equivalent practice sentences testing the exact same grammar/vocabulary). Never copy printed paragraphs or passages verbatim.'
    : '';

  const prompt = `This PDF slice contains Unit ${spec.unitNumber} (Workbook pp. ${spec.wbStartBook}–${spec.wbEndBook}) of the Sri Lankan Grade 8 English Workbook.
Create a COMPLETE, zero-omission bilingual Workbook activity companion & interactive practice pack.${paraphraseGuard}

IMPORTANT RULES:
1. Create a SEPARATE entry in "workbookActivities" for EVERY numbered Activity printed in this Workbook slice (WB Act 01, WB Act 02, WB Act 03, ... up to the last activity) — NEVER merge two activities!
2. For each activity, include all exercise prompts, grammar targets, word lists, riddles/clues, and sub-question items clearly in "items" (original educational phrasing where needed), with a warm Sinhala+English "hintSi" and COMPLETE worked "modelAnswer" covering EVERY sub-question!
3. Also build "workbookSections" summarizing any key dialogues, stories, advertisements, or tables taught on these Workbook pages (original concise study notes with exact pageRef, do NOT reproduce copyrighted prose verbatim).
4. Build rich interactive Android practice drills directly aligned with the Workbook exercises:
   - "fillBlanks": 1–3 interactive fill-in-the-blank sets using exact "______" markers for every blank (with all items!).
   - "trueFalseItems": include ALL True/False statements from the unit (if present) or 4–5 comprehension checks.
   - "matchingExercises": include ALL matching pairs from every matching activity (never drop pairs!).
   - "wordSorts": include ALL words from any phonics/sound/category sorting tables.
   - "writingPrompts": 2–3 neat handwriting target words/short phrases from this unit for finger/stylus practice.
5. Keep explanations warm and clear in natural Sri Lankan Sinhala + English mix.`;

  const interaction = await ai.interactions.create({
    model: 'gemini-helium',
    input: [
      { type: 'document', mime_type: 'application/pdf', data: b64 },
      { type: 'text', text: prompt },
    ] as never,
    system_instruction:
      'You are an expert Sri Lankan Grade 8 English Workbook tutor. Cover EVERY single numbered workbook activity individually with complete worked answers and rich interactive practice drills using original teaching language.',
    store: false,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: {
        type: 'object',
        properties: {
          workbookSections: { type: 'array', items: sectionSchema },
          workbookActivities: { type: 'array', items: activitySchema },
          fillBlanks: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                title: { type: 'string' },
                source: { type: 'string' },
                instruction: { type: 'string' },
                wordBank: { type: 'array', items: { type: 'string' } },
                items: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      prompt: { type: 'string' },
                      answer: { type: 'string' },
                      hintSi: { type: 'string' },
                    },
                    required: ['prompt', 'answer'],
                  },
                },
              },
              required: ['id', 'title', 'source', 'instruction', 'items'],
            },
          },
          trueFalseItems: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                statement: { type: 'string' },
                answer: { type: 'boolean' },
                explanationSi: { type: 'string' },
                source: { type: 'string' },
              },
              required: ['statement', 'answer', 'explanationSi'],
            },
          },
          matchingExercises: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                title: { type: 'string' },
                source: { type: 'string' },
                instruction: { type: 'string' },
                pairs: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      left: { type: 'string' },
                      right: { type: 'string' },
                    },
                    required: ['left', 'right'],
                  },
                },
              },
              required: ['id', 'title', 'source', 'instruction', 'pairs'],
            },
          },
          wordSorts: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                title: { type: 'string' },
                source: { type: 'string' },
                instruction: { type: 'string' },
                categories: { type: 'array', items: { type: 'string' } },
                items: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      word: { type: 'string' },
                      category: { type: 'string' },
                    },
                    required: ['word', 'category'],
                  },
                },
              },
              required: ['id', 'title', 'source', 'instruction', 'categories', 'items'],
            },
          },
          writingPrompts: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                title: { type: 'string' },
                targetText: { type: 'string' },
                instruction: { type: 'string' },
                instructionSi: { type: 'string' },
                source: { type: 'string' },
              },
              required: ['title', 'instruction', 'instructionSi'],
            },
          },
        },
        required: [
          'workbookSections', 'workbookActivities', 'fillBlanks',
          'trueFalseItems', 'matchingExercises', 'wordSorts', 'writingPrompts',
        ],
      },
    },
  });

  const data = extractJsonFromText<Record<string, unknown> | null>(interaction.output_text, null);
  if (!data) throw new Error(`Failed parsing WB JSON for Unit ${spec.unitNumber}`);
  return data;
}

async function run() {
  const force = process.argv.includes('--force');
  const args = process.argv.slice(2).filter((a) => a !== '--force').map(Number).filter((n) => n >= 1 && n <= 10);
  const targets = args.length > 0 ? SPECS.filter((s) => args.includes(s.unitNumber)) : SPECS;

  const outDir = path.resolve('src/data/englishComplete');
  fs.mkdirSync(outDir, { recursive: true });

  console.log('Loading PDFs...');
  const pbDoc = await PDFDocument.load(fs.readFileSync('public/assets/aistudio/en_PB_g-8_6ef4b4b2.pdf'), { ignoreEncryption: true });
  const wbDoc = await PDFDocument.load(fs.readFileSync('public/assets/aistudio/english_WB_g-8_06881848.pdf'), { ignoreEncryption: true });

  const results = await Promise.allSettled(
    targets.map(async (spec) => {
      const fileName = `unit${String(spec.unitNumber).padStart(2, '0')}.json`;
      const outPath = path.join(outDir, fileName);
      if (!force && fs.existsSync(outPath)) {
        console.log(`[U${spec.unitNumber}] SKIP (already exists)`);
        return;
      }

      const start = Date.now();
      console.log(`[U${spec.unitNumber}] Extracting PB pp. ${spec.pbStartBook}-${spec.pbEndBook} & WB pp. ${spec.wbStartBook}-${spec.wbEndBook}...`);
      const [pbData, wbData] = await Promise.all([
        runWithRecitationRetry(`U${spec.unitNumber}-PB`, (strict) => extractPB(pbDoc, spec, strict)),
        runWithRecitationRetry(`U${spec.unitNumber}-WB`, (strict) => extractWB(wbDoc, spec, strict)),
      ]);

      const pbSections = Array.isArray(pbData.sections) ? pbData.sections : [];
      const wbSections = Array.isArray(wbData.workbookSections) ? wbData.workbookSections : [];
      const pbActs = Array.isArray(pbData.activities) ? pbData.activities : [];
      const wbActs = Array.isArray(wbData.workbookActivities) ? wbData.workbookActivities : [];
      const mcqs = (Array.isArray(pbData.mcqs) ? pbData.mcqs : []).map((q: Record<string, unknown>, idx: number) => ({
        id: `u${spec.unitNumber}-q${idx + 1}`,
        ...q,
      }));

      const combined = {
        id: spec.id,
        subjectId: 'english',
        term: spec.term,
        unitNumber: spec.unitNumber,
        pageRange: `PB pp. ${spec.pbStartBook}–${spec.pbEndBook} · WB pp. ${spec.wbStartBook}–${spec.wbEndBook}`,
        pbPdfPage: spec.pbStartBook + PB_OFFSET,
        wbPdfPage: spec.wbStartBook + WB_OFFSET,
        title: pbData.title,
        titleSi: pbData.titleSi,
        overview: pbData.overview,
        overviewSi: pbData.overviewSi,
        sections: [...pbSections, ...wbSections],
        notes: pbData.notes,
        activities: pbActs,
        workbookActivities: wbActs,
        fillBlanks: wbData.fillBlanks,
        trueFalseItems: wbData.trueFalseItems,
        matchingExercises: wbData.matchingExercises,
        wordSorts: wbData.wordSorts,
        writingPrompts: wbData.writingPrompts,
        vocabulary: pbData.vocabulary,
        examples: pbData.examples,
        homework: pbData.homework,
        mcqs,
        readingPassage: pbData.readingPassage,
        speakingPrompt: pbData.speakingPrompt,
        practicalTask: pbData.practicalTask,
      };

      fs.writeFileSync(outPath, JSON.stringify(combined, null, 2));
      const elapsed = ((Date.now() - start) / 1000).toFixed(1);
      console.log(
        `[U${spec.unitNumber}] DONE in ${elapsed}s -> sections:${combined.sections.length} pbActs:${pbActs.length} wbActs:${wbActs.length} vocab:${(pbData.vocabulary as unknown[]).length} mcqs:${mcqs.length}`
      );
    })
  );

  const failed = results.filter((r) => r.status === 'rejected');
  if (failed.length > 0) {
    console.error(`${failed.length} unit(s) failed:`);
    failed.forEach((f) => console.error((f as PromiseRejectedResult).reason?.message || f));
    process.exit(1);
  }
}

run().catch((err) => {
  console.error('Extraction failed:', err);
  process.exit(1);
});
