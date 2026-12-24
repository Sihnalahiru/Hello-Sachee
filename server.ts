import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { z } from 'zod';
import { ai, audioAi, extractJsonFromText, getGeminiErrorStatus } from './server/gemini.ts';
import { parsePageRange, slicePdfBase64 } from './server/pdfSlice.ts';
import {
  changeParentCredentials,
  getParentAuthStatus,
  revokeBearerSession,
  setupParentCredentials,
  validateBearerSession,
  verifyParentLogin,
} from './server/parentAuth.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '50mb' }));

// Health endpoint
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, app: 'Hello Sachee' });
});

// Parent Access Control Routes (scrypt + timingSafeEqual + in-memory Bearer token)
const parentSetupSchema = z.object({
  username: z.string().trim().min(3).max(40),
  password: z.string().min(6).max(128),
});

const parentLoginSchema = z.object({
  username: z.string().trim().min(1).max(60),
  password: z.string().min(1).max(128),
});

const parentChangeSchema = z.object({
  currentPassword: z.string().min(1).max(128),
  newUsername: z.string().trim().min(3).max(40).optional(),
  newPassword: z.string().min(6).max(128),
});

app.get('/api/parent/status', (req, res) => {
  const status = getParentAuthStatus();
  const session = validateBearerSession(req.headers.authorization);
  res.json({
    ...status,
    authenticated: Boolean(session),
    username: session ? session.username : undefined,
  });
});

app.post('/api/parent/setup', (req, res) => {
  const parsed = parentSetupSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Username (min 3 chars) and password (min 6 chars) are required.' });
  }
  const result = setupParentCredentials(parsed.data.username, parsed.data.password);
  if (!result.ok) {
    return res.status(409).json({ error: result.error });
  }
  return res.status(201).json({
    ok: true,
    token: result.token,
    expiresAt: result.expiresAt,
    username: result.username,
  });
});

app.post('/api/parent/login', (req, res) => {
  const parsed = parentLoginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Please enter both username and password.' });
  }
  const result = verifyParentLogin(parsed.data.username, parsed.data.password);
  if (!result.ok) {
    return res.status(401).json({ error: result.error });
  }
  return res.json({
    ok: true,
    token: result.token,
    expiresAt: result.expiresAt,
    username: result.username,
  });
});

app.post('/api/parent/logout', (req, res) => {
  revokeBearerSession(req.headers.authorization);
  res.json({ ok: true });
});

app.post('/api/parent/change-credentials', (req, res) => {
  const parsed = parentChangeSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Current password and new password (min 6 chars) are required.' });
  }
  const result = changeParentCredentials(
    req.headers.authorization,
    parsed.data.currentPassword,
    parsed.data.newUsername,
    parsed.data.newPassword,
  );
  if (!result.ok) {
    return res.status(result.error?.includes('expired') ? 401 : 400).json({ error: result.error });
  }
  return res.json({ ok: true, username: result.username });
});

// 1. Sri Lankan Sinhala / English Mix Native Voice TTS
const ttsSchema = z.object({
  text: z.string().min(1).max(3000),
  language: z.enum(['si-LK', 'en-US', 'mixed']).default('mixed'),
  voice: z.enum(['Kore', 'Puck', 'Charon', 'Fenrir', 'Zephyr']).default('Kore'),
  style: z.string().max(240).optional(),
});

app.post('/api/ai/tts', async (req, res) => {
  const parsed = ttsSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid TTS request payload.' });
  }
  const { text, language, voice, style } = parsed.data;

  try {
    const langStyle =
      style ||
      (language === 'en-US'
        ? 'Warm, clear Sri Lankan English teacher speaking slowly and encouragingly to a Grade 8 student named Sachee'
        : 'Warm, friendly Sri Lankan school teacher speaking natural Sinhala and clear Sri Lankan English mix to a Grade 8 student named Sachee. Pronounce Sinhala words authentically and naturally.');

    const speechLang = language === 'en-US' ? 'en-US' : 'si-LK';

    const interaction = await audioAi.interactions.create({
      model: 'gemini-3.8-flash-lite-tts',
      input: [
        {
          type: 'text',
          text,
          annotations: [
            {
              type: 'speech_metadata',
              style: langStyle,
            },
          ],
        },
      ],
      response_format: { type: 'audio' },
      generation_config: {
        speech_config: [
          {
            language: speechLang,
            voice,
          },
        ],
      },
      store: false,
    });

    const audio = interaction.output_audio;
    if (!audio?.data) {
      return res.status(502).json({ error: 'No audio returned by voice model.' });
    }

    return res.json({
      audioBase64: audio.data,
      mimeType: audio.mime_type || 'audio/wav',
    });
  } catch (err) {
    console.error('TTS error:', err);
    const { status, message } = getGeminiErrorStatus(err);
    return res.status(status).json({ error: message });
  }
});

// 2. Adaptive Tutor Re-Explanation (Sinhala + English Mix)
const tutorExplainSchema = z.object({
  subject: z.string().min(1).max(80),
  lessonTitle: z.string().min(1).max(160),
  question: z.string().min(1).max(1200),
  studentAnswer: z.string().max(500).optional(),
  correctAnswer: z.string().min(1).max(600),
  weakTopic: z.string().max(120).optional(),
});

app.post('/api/ai/tutor-explain', async (req, res) => {
  const parsed = tutorExplainSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid tutor explanation request.' });
  }
  const { subject, lessonTitle, question, studentAnswer, correctAnswer, weakTopic } = parsed.data;

  try {
    const prompt = `
Subject: ${subject} (Sri Lankan Grade 8 Syllabus)
Lesson: ${lessonTitle}
Topic/Skill: ${weakTopic || lessonTitle}
Question: ${question}
Sachee's answer: ${studentAnswer || '(skipped / needs help)'}
Correct answer: ${correctAnswer}

Explain this kindly to Sachee (a Grade 8 student in Sri Lanka).
Rules:
- Use natural Sri Lankan Sinhala + English mix (keep key English terms alongside warm Sinhala explanation).
- Keep it encouraging, simple, step-by-step, and memorable.
- Return valid JSON matching the schema.
`;

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: prompt,
      system_instruction:
        'You are a caring, expert Sri Lankan Grade 8 teacher mentoring a student named Sachee. Always teach using natural Sinhala + English mix explanations (never intimidating, always clear).',
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            explanationSi: { type: 'string' },
            whyMistakeHappened: { type: 'string' },
            memoryTrick: { type: 'string' },
            extraExample: { type: 'string' },
            voiceScript: { type: 'string' },
          },
          required: ['explanationSi', 'whyMistakeHappened', 'memoryTrick', 'extraExample', 'voiceScript'],
        },
      },
    });

    const result = extractJsonFromText(interaction.output_text, null);
    if (!result) {
      return res.status(502).json({ error: 'Could not parse tutor explanation.' });
    }
    return res.json(result);
  } catch (err) {
    console.error('Tutor explain error:', err);
    const { status, message } = getGeminiErrorStatus(err);
    return res.status(status).json({ error: message });
  }
});

// 3. Unlimited Examples, Homework, MCQ & Practical Generator
const practiceSchema = z.object({
  subject: z.string().min(1).max(80),
  lessonTitle: z.string().min(1).max(160),
  mode: z.enum(['examples', 'homework', 'mcq', 'practical']),
  weakTopics: z.array(z.string().max(120)).max(8).optional(),
  count: z.number().int().min(1).max(10).default(5),
  difficulty: z.enum(['easy', 'medium', 'challenge']).default('medium'),
  lessonSummary: z.string().max(2500).optional(),
});

app.post('/api/ai/generate-practice', async (req, res) => {
  const parsed = practiceSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid practice generation request.' });
  }
  const { subject, lessonTitle, mode, weakTopics, count, difficulty, lessonSummary } = parsed.data;

  try {
    const weakContext =
      weakTopics && weakTopics.length > 0
        ? `Focus extra carefully on Sachee's current weak areas: ${weakTopics.join(', ')}.`
        : '';

    let schema: Record<string, unknown>;
    let modeInstruction: string;

    if (mode === 'mcq') {
      modeInstruction = `Generate ${count} fresh Sri Lankan Grade 8 MCQ questions for "${subject} — ${lessonTitle}". Difficulty: ${difficulty}. Include Sinhala+English explanation for each correct answer.`;
      schema = {
        type: 'object',
        properties: {
          items: {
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
        },
        required: ['items'],
      };
    } else if (mode === 'examples') {
      modeInstruction = `Generate ${count} fresh worked examples for "${subject} — ${lessonTitle}" taught in Sinhala + English mix so Sachee sees clear step-by-step mastery. Difficulty: ${difficulty}.`;
      schema = {
        type: 'object',
        properties: {
          items: {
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
        },
        required: ['items'],
      };
    } else if (mode === 'homework') {
      modeInstruction = `Generate ${count} thorough homework exercises (short answer / fill in the blanks / sentence building / calculation) for "${subject} — ${lessonTitle}". Include Sinhala+English hint and model answer.`;
      schema = {
        type: 'object',
        properties: {
          items: {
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
        },
        required: ['items'],
      };
    } else {
      modeInstruction = `Generate ${Math.min(count, 4)} hands-on practical / creative writing / real-world problem tasks for "${subject} — ${lessonTitle}" suitable for Grade 8 evaluation.`;
      schema = {
        type: 'object',
        properties: {
          items: {
            type: 'array',
            items: {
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
        },
        required: ['items'],
      };
    }

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: `${modeInstruction}\n${weakContext}\n${lessonSummary ? `Lesson Context: ${lessonSummary}` : ''}`,
      system_instruction:
        'You are a top Sri Lankan Grade 8 teacher creating unlimited, textbook-aligned study material for Sachee. Always provide clear Sinhala + English mix explanations.',
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema,
      },
    });

    const data = extractJsonFromText(interaction.output_text, null);
    if (!data) {
      return res.status(502).json({ error: 'Could not generate practice items.' });
    }
    return res.json(data);
  } catch (err) {
    console.error('Generate practice error:', err);
    const { status, message } = getGeminiErrorStatus(err);
    return res.status(status).json({ error: message });
  }
});

// 4A. FULL Textbook PDF Table-of-Contents Scanner (finds EVERY unit/lesson/chapter so NOTHING is missed!)
const scanTextbookSchema = z.object({
  subjectName: z.string().min(1).max(80),
  fileName: z.string().min(1).max(180),
  files: z
    .array(
      z.object({
        mimeType: z.string().min(3).max(80),
        base64: z.string().min(10).max(40_000_000),
      })
    )
    .min(1)
    .max(6),
});

app.post('/api/ai/scan-textbook-toc', async (req, res) => {
  const parsed = scanTextbookSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Please upload a valid PDF or image file.' });
  }
  const { subjectName, fileName, files } = parsed.data;

  try {
    const contentBlocks: Array<Record<string, unknown>> = [];
    for (const file of files) {
      if (file.mimeType === 'application/pdf') {
        contentBlocks.push({
          type: 'document',
          mime_type: 'application/pdf',
          data: file.base64,
        });
      } else if (file.mimeType.startsWith('image/')) {
        contentBlocks.push({
          type: 'image',
          mime_type: file.mimeType,
          data: file.base64,
        });
      }
    }

    contentBlocks.push({
      type: 'text',
      text: `Scan this entire Sri Lankan Grade 8 "${subjectName}" textbook file ("${fileName}") carefully from the first page to the last page.
List EVERY SINGLE unit, chapter, or lesson present — DO NOT skip ANY lesson, appendix, revision unit, or section!
For each unit give:
- unitNumber (sequential integer starting from 1 or textbook number)
- title (exact English/original textbook title)
- titleSi (clear Sinhala title)
- term ("Term 1", "Term 2", or "Term 3" based on Sri Lankan syllabus position)
- pageRange (e.g. "Pages 1–12")
- topics (every sub-topic, grammar point, poem, dialogue, reading, or concept inside that unit)
- activityCountEstimate (how many activities/exercises/questions appear in that unit)
Return valid JSON matching the schema.`,
    });

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: contentBlocks as never,
      system_instruction:
        'You are a meticulous Sri Lankan Grade 8 textbook archivist. Never omit or merge any unit, chapter, poem, or lesson when scanning a PDF.',
      generation_config: { thinking_level: 'high' },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            bookTitle: { type: 'string' },
            totalPagesEstimate: { type: 'integer' },
            units: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  unitNumber: { type: 'integer' },
                  title: { type: 'string' },
                  titleSi: { type: 'string' },
                  term: { type: 'string', enum: ['Term 1', 'Term 2', 'Term 3'] },
                  pageRange: { type: 'string' },
                  topics: { type: 'array', items: { type: 'string' } },
                  activityCountEstimate: { type: 'integer' },
                },
                required: ['unitNumber', 'title', 'titleSi', 'term', 'pageRange', 'topics', 'activityCountEstimate'],
              },
            },
          },
          required: ['bookTitle', 'totalPagesEstimate', 'units'],
        },
      },
    });

    const scanned = extractJsonFromText(interaction.output_text, null);
    if (!scanned) {
      return res.status(502).json({ error: 'Could not scan textbook contents.' });
    }
    return res.json(scanned);
  } catch (err) {
    console.error('Scan textbook error:', err);
    const { status, message } = getGeminiErrorStatus(err);
    return res.status(status).json({ error: message });
  }
});

// 4B. EXHAUSTIVE Textbook Unit / Chapter Extractor (NO missed notes, activities, examples, poems, dialogs, or exercises!)
const extractTextbookSchema = z.object({
  subjectId: z.string().min(1).max(60),
  subjectName: z.string().min(1).max(80),
  term: z.enum(['Term 1', 'Term 2', 'Term 3']).default('Term 1'),
  unitNumber: z.number().int().min(1).max(40).default(1),
  targetUnitTitle: z.string().max(200).optional(),
  targetPageRange: z.string().max(80).optional(),
  fileName: z.string().min(1).max(180),
  files: z
    .array(
      z.object({
        mimeType: z.string().min(3).max(80),
        base64: z.string().min(10).max(40_000_000),
      })
    )
    .min(1)
    .max(6),
});

app.post('/api/ai/extract-textbook', async (req, res) => {
  const parsed = extractTextbookSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Please upload a valid PDF or image file.' });
  }
  const { subjectName, term, unitNumber, targetUnitTitle, targetPageRange, fileName, files } =
    parsed.data;

  try {
    const contentBlocks: Array<Record<string, unknown>> = [];

    for (const file of files) {
      if (file.mimeType === 'application/pdf') {
        let pdfData = file.base64;
        const parsedRange = parsePageRange(targetPageRange);
        if (parsedRange) {
          const sliced = await slicePdfBase64(file.base64, parsedRange.start, parsedRange.end);
          if (sliced) {
            pdfData = sliced.base64;
          }
        }
        contentBlocks.push({
          type: 'document',
          mime_type: 'application/pdf',
          data: pdfData,
        });
      } else if (file.mimeType.startsWith('image/')) {
        contentBlocks.push({
          type: 'image',
          mime_type: file.mimeType,
          data: file.base64,
        });
      }
    }

    const focusClause = targetUnitTitle
      ? `Focus specifically and EXHAUSTIVELY on Unit ${unitNumber}: "${targetUnitTitle}"${targetPageRange ? ` (${targetPageRange})` : ''} inside this textbook slice.`
      : `Extract ALL content found in this textbook file ("${fileName}", ${term}, Unit ${unitNumber}).`;

    contentBlocks.push({
      type: 'text',
      text: `You are extracting a complete Sri Lankan Grade 8 "${subjectName}" bilingual study guide for a student named Sachee.
${focusClause}

CRITICAL — ZERO MISSED ACTIVITIES & RECITATION-SAFE RULES:
1. Examine EVERY page provided. Create a SEPARATE entry in "activities" for EVERY numbered Activity / Exercise / Workbook question printed — NEVER merge multiple activities together!
2. Do NOT reproduce copyrighted passages or poems verbatim. Instead, write thorough original English study notes covering every character, event, fact, table, formula, and grammar rule in "sections", paired with warm Sinhala + English mix explanations in "explanationSi" and exact "pageRef" so Sachee reads the printed page alongside the notes.
3. Extract:
   - "title", "titleSi", "pageRange", "overview", "overviewSi"
   - "sections": EVERY reading, dialogue, poem, grammar box, chart/table, and sub-lesson summarized completely in original study-note prose with pageRef and Sinhala+English explanation.
   - "notes": EVERY grammar rule, formula, pronunciation tip, and concept box.
   - "activities": EVERY SINGLE numbered Activity / Exercise individually with "activityNumber", "title", "pageRef", clear "instruction", EVERY sub-question/bullet in "items", friendly Sinhala+English "hintSi", and COMPLETE worked "modelAnswer".
   - "vocabulary": 14 to 24 key words/terms with Sinhala meanings and fresh original example sentences.
   - "examples": 4 to 8 worked examples with step-by-step solutions and Sinhala+English explanations.
   - "homework": all extra homework/self-study tasks with Sinhala hints and model answers.
   - "mcqs": 8 to 12 comprehensive MCQs testing EVERY rule and concept (4 options each, accurate 0-based correctIndex).
   - "readingPassage": short original 2–3 sentence summary for reading-aloud practice.
   - "speakingPrompt": speaking prompt tied to the unit topic.
   - "practicalTask": hands-on/writing practical task with checklist.

Return valid JSON matching the schema.`,
    });

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: contentBlocks as never,
      system_instruction:
        'You are a meticulous Sri Lankan Grade 8 curriculum tutor. Your #1 priority is COMPLETENESS: never omit or merge any numbered activity, grammar box, vocabulary word, formula, or worked example. Always synthesize explanations in clear original teaching language (Sinhala + English mix) without copying copyrighted textbook passages verbatim.',
      generation_config: { thinking_level: 'high' },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            titleSi: { type: 'string' },
            pageRange: { type: 'string' },
            overview: { type: 'string' },
            overviewSi: { type: 'string' },
            sections: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  type: {
                    type: 'string',
                    enum: ['reading', 'dialogue', 'poem', 'grammar', 'table', 'summary', 'note'],
                  },
                  pageRef: { type: 'string' },
                  contentEn: { type: 'string' },
                  explanationSi: { type: 'string' },
                },
                required: ['title', 'type', 'pageRef', 'contentEn', 'explanationSi'],
              },
            },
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
                required: ['heading', 'contentEn', 'contentSi'],
              },
            },
            activities: {
              type: 'array',
              items: {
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
                required: ['activityNumber', 'title', 'instruction', 'items', 'hintSi', 'modelAnswer'],
              },
            },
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
              required: ['title', 'prompt', 'instructionSi'],
            },
          },
          required: [
            'title',
            'titleSi',
            'overview',
            'overviewSi',
            'sections',
            'notes',
            'activities',
            'vocabulary',
            'examples',
            'homework',
            'mcqs',
            'readingPassage',
            'speakingPrompt',
            'practicalTask',
          ],
        },
      },
    });

    const extracted = extractJsonFromText(interaction.output_text, null);
    if (!extracted) {
      return res.status(502).json({ error: 'Could not extract lesson content from textbook file.' });
    }
    return res.json(extracted);
  } catch (err) {
    console.error('Extract textbook error:', err);
    const { status, message } = getGeminiErrorStatus(err);
    return res.status(status).json({ error: message });
  }
});

// 5. Speaking & Reading Audio Evaluation (Transcribe + Grade)
const evaluateSpeechSchema = z.object({
  audioBase64: z.string().min(40).max(16_000_000),
  mimeType: z.string().min(3).max(80).default('audio/webm'),
  mode: z.enum(['reading', 'speaking']),
  subject: z.string().min(1).max(80),
  targetText: z.string().min(1).max(2000),
});

app.post('/api/ai/evaluate-speech', async (req, res) => {
  const parsed = evaluateSpeechSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid audio evaluation request.' });
  }
  const { audioBase64, mimeType, mode, subject, targetText } = parsed.data;

  try {
    const cleanMime = mimeType.split(';')[0].trim() || 'audio/webm';

    const txInteraction = await audioAi.interactions.create({
      model: 'gemini-3.5-transcribe',
      input: [
        {
          type: 'audio',
          data: audioBase64,
          mime_type: cleanMime,
        },
        {
          type: 'text',
          text:
            mode === 'reading'
              ? 'Transcribe this student reading aloud accurately, keeping any mispronounced words as actually heard.'
              : 'Transcribe this Grade 8 student speaking answer accurately.',
        },
      ],
      store: false,
    });

    const transcript = (txInteraction.output_text || '').trim();

    const evalPrompt = `
Mode: ${mode === 'reading' ? 'Reading Aloud Evaluation' : 'Speaking Response Evaluation'}
Subject: ${subject} (Sri Lankan Grade 8)
${mode === 'reading' ? 'Target Passage' : 'Speaking Prompt'}:
${targetText}

Student's Spoken Transcript:
"${transcript || '(no clear speech detected)'}"

Evaluate Sachee warmly and honestly. Give realistic scores (0-100) for overall, pronunciation/clarity, and fluency/accuracy.
List specific words or phrases Sachee should practice again, and provide warm Sinhala + English mix coaching feedback with a short spoken script for TTS replay.`;

    const evalInteraction = await ai.interactions.create({
      model: 'gemini-helium',
      input: evalPrompt,
      system_instruction:
        'You are an encouraging Sri Lankan Grade 8 English and subject speaking coach evaluating Sachee. Be honest yet kind, using Sinhala + English mix coaching feedback.',
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            overallScore: { type: 'integer' },
            fluencyScore: { type: 'integer' },
            clarityScore: { type: 'integer' },
            strengths: { type: 'string' },
            feedbackSi: { type: 'string' },
            wordsToPractice: { type: 'array', items: { type: 'string' } },
            suggestedResponse: { type: 'string' },
            voiceScript: { type: 'string' },
          },
          required: [
            'overallScore',
            'fluencyScore',
            'clarityScore',
            'strengths',
            'feedbackSi',
            'wordsToPractice',
            'suggestedResponse',
            'voiceScript',
          ],
        },
      },
    });

    const evaluation = extractJsonFromText<Record<string, unknown> | null>(
      evalInteraction.output_text,
      null
    );
    if (!evaluation) {
      return res.status(502).json({ error: 'Could not evaluate spoken response.' });
    }

    return res.json({ transcript, ...evaluation });
  } catch (err) {
    console.error('Evaluate speech error:', err);
    const { status, message } = getGeminiErrorStatus(err);
    return res.status(status).json({ error: message });
  }
});

// 6. Practical / Written Exercise Evaluator
const practicalEvalSchema = z.object({
  subject: z.string().min(1).max(80),
  taskTitle: z.string().min(1).max(160),
  taskPrompt: z.string().min(1).max(1500),
  studentAnswer: z.string().min(1).max(4000),
});

app.post('/api/ai/evaluate-practical', async (req, res) => {
  const parsed = practicalEvalSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Please write your answer before submitting.' });
  }
  const { subject, taskTitle, taskPrompt, studentAnswer } = parsed.data;

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: `Subject: ${subject} (Sri Lankan Grade 8)\nTask: ${taskTitle}\nPrompt: ${taskPrompt}\nSachee's Answer:\n${studentAnswer}\n\nGrade fairly out of 100 and give warm Sinhala + English mix feedback plus an improved model answer.`,
      system_instruction:
        'You are a caring Sri Lankan Grade 8 teacher grading Sachee’s practical work. Always explain improvements clearly in natural Sinhala + English mix.',
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            score: { type: 'integer' },
            strengths: { type: 'string' },
            correctionsSi: { type: 'string' },
            modelAnswer: { type: 'string' },
            voiceScript: { type: 'string' },
          },
          required: ['score', 'strengths', 'correctionsSi', 'modelAnswer', 'voiceScript'],
        },
      },
    });

    const result = extractJsonFromText(interaction.output_text, null);
    if (!result) {
      return res.status(502).json({ error: 'Could not grade practical answer.' });
    }
    return res.json(result);
  } catch (err) {
    console.error('Evaluate practical error:', err);
    const { status, message } = getGeminiErrorStatus(err);
    return res.status(status).json({ error: message });
  }
});

// 7. Interactive AI Teacher Chat (Sinhala + English Mix, Context-Aware)
const teacherChatSchema = z.object({
  studentName: z.string().min(1).max(60).default('Sachee'),
  subject: z.string().min(1).max(80).default('English'),
  unitTitle: z.string().max(200).optional(),
  unitContext: z.string().max(4000).optional(),
  weakTopics: z.array(z.string().max(120)).max(10).optional(),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'teacher']),
        text: z.string().max(1500),
      })
    )
    .max(12)
    .default([]),
  message: z.string().min(1).max(1500),
});

app.post('/api/ai/teacher-chat', async (req, res) => {
  const parsed = teacherChatSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Please type a question for your AI Sensei.' });
  }
  const { studentName, subject, unitTitle, unitContext, weakTopics, history, message } = parsed.data;

  try {
    const historyText = history
      .slice(-8)
      .map((m) => `${m.role === 'user' ? studentName : 'AI Sensei'}: ${m.text}`)
      .join('\n');

    const prompt = `
Student: ${studentName} (Grade 8 Sri Lanka)
Subject: ${subject}
Active Unit: ${unitTitle || 'General Grade 8 English Syllabus'}
${unitContext ? `Official Textbook Notes/Context:\n${unitContext}\n` : ''}
${weakTopics && weakTopics.length > 0 ? `Student Weak Areas to Gently Support: ${weakTopics.join(', ')}\n` : ''}
Recent Conversation:
${historyText || '(Start of chat)'}

${studentName}'s New Question:
"${message}"

Reply as a warm, super-clear Sri Lankan mentor ("AI Sensei") using natural Sinhala + English mix (keep key ${subject} terms in both Sinhala and English so a Grade 8 student understands effortlessly).
Give concise, encouraging, textbook-accurate help with examples when useful.
Return JSON matching the schema:
- reply: main answer formatted cleanly (supports line breaks)
- miniTip: one short memorable exam tip or memory trick
- followUpQuestion: one fun short question to check understanding
- voiceScript: short, natural spoken version of the reply for TTS playback
`;

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: prompt,
      system_instruction: `You are the dedicated Grade 8 ${subject} AI Sensei inside Hello Sachee. Teach strictly aligned with the Sri Lankan Ministry of Education Grade 8 ${subject} textbook. Always speak warmly in natural Sinhala + English mix.`,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            reply: { type: 'string' },
            miniTip: { type: 'string' },
            followUpQuestion: { type: 'string' },
            voiceScript: { type: 'string' },
          },
          required: ['reply', 'miniTip', 'followUpQuestion', 'voiceScript'],
        },
      },
    });

    const data = extractJsonFromText(interaction.output_text, null);
    if (!data) {
      return res.status(502).json({ error: 'Could not generate AI Sensei reply.' });
    }
    return res.json(data);
  } catch (err) {
    console.error('Teacher chat error:', err);
    const { status, message: errMsg } = getGeminiErrorStatus(err);
    return res.status(status).json({ error: errMsg });
  }
});

// 8. Multimodal Handwriting Canvas Check (Android Finger / Stylus Writing)
const checkHandwritingSchema = z.object({
  imageBase64: z.string().min(80).max(8_000_000),
  mimeType: z.string().min(3).max(40).default('image/png'),
  targetPrompt: z.string().max(400).optional(),
  expectedText: z.string().max(400).optional(),
  unitTitle: z.string().max(180).optional(),
});

app.post('/api/ai/check-handwriting', async (req, res) => {
  const parsed = checkHandwritingSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Please write something on the pad before checking.' });
  }
  const { imageBase64, mimeType, targetPrompt, expectedText, unitTitle } = parsed.data;

  try {
    const cleanBase64 = imageBase64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: [
        {
          type: 'image',
          mime_type: mimeType,
          data: cleanBase64,
        },
        {
          type: 'text',
          text: `Look closely at this handwritten image drawn by Sachee (a Grade 8 Sri Lankan student) on a phone screen.
Unit: ${unitTitle || 'Grade 8 English'}
Task Prompt: ${targetPrompt || 'Practice writing neatly.'}
${expectedText ? `Expected/Target Word or Sentence: "${expectedText}"` : 'Read whatever English letters/words Sachee wrote.'}

1. Transcribe accurately what is written ("detectedText"). If blank or unreadable, say "(empty or unclear)".
2. Score 0-100 on accuracy, spelling, and neatness ("score").
3. Set "isCorrect" true if it matches the target closely (or is valid neat English if free-write).
4. Give warm Sinhala + English mix feedback ("feedbackSi").
5. Give a brief neatness note ("neatnessNote") and one spelling/letter-formation tip ("correctionTip").
6. Provide a short spoken script ("voiceScript") for TTS playback.`,
        },
      ] as never,
      system_instruction:
        'You are a warm, patient Sri Lankan Grade 8 English teacher checking a student’s handwritten practice on a mobile screen. Praise effort and guide letter shapes, spelling, and grammar gently in Sinhala + English mix.',
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            detectedText: { type: 'string' },
            score: { type: 'integer' },
            isCorrect: { type: 'boolean' },
            feedbackSi: { type: 'string' },
            neatnessNote: { type: 'string' },
            correctionTip: { type: 'string' },
            voiceScript: { type: 'string' },
          },
          required: [
            'detectedText',
            'score',
            'isCorrect',
            'feedbackSi',
            'neatnessNote',
            'correctionTip',
            'voiceScript',
          ],
        },
      },
    });

    const result = extractJsonFromText(interaction.output_text, null);
    if (!result) {
      return res.status(502).json({ error: 'Could not evaluate handwriting image.' });
    }
    return res.json(result);
  } catch (err) {
    console.error('Handwriting check error:', err);
    const { status, message } = getGeminiErrorStatus(err);
    return res.status(status).json({ error: message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Hello Sachee server running on http://localhost:${PORT}`);
  });
}

startServer();
