# Hello Sachee completion audit — 28 Dec 2026

Scope (Lahiru: "danata tiyena tika complete karanna"): English, Science,
Buddhism, Civic Education, History. Deferred untouched: Mathematics
(1 starter lesson), Sinhala, Geography, ICT, Health & PE (0 lessons, no
textbook PDF in repo). Local build only — nothing pushed, live site unchanged
until Lahiru approves a push.

Base commit: c760e37. Approval: Lahiru replied "hari, karanna" to local
install/build/test + PDF text/image extraction, no push.

## Textbook PDFs in repo (public/assets/aistudio/)

| Book | File | PDF pages | Printed pages | Printed→PDF offset |
|---|---|---:|---:|---:|
| English Pupil's Book | en_PB_g-8_6ef4b4b2.pdf | 124 | 1–109 | +14 |
| English Workbook | english_WB_g-8_06881848.pdf | 88 | 1–78 | +10 |
| Science Part I | science_P-I_G8_S_bdcd7f41.pdf | 134 | 1–124 | +10 |
| Science Part II | science_8_II_S_222179b9.pdf | 152 | 1–142 | +10 |
| Buddhism | bud g-8.pdf | 164 | 1–153 (+154 blank) | +10 |
| Civic Education | civic g-8 S.pdf | 160 | 1–149 | +10 |
| History | history G-8 S.pdf | 88 | 1–78 | +10 |

Offsets verified by extracting text: printed p.1 is PDF p.11 in every book
except English PB (PDF p.15). Sinhala books are legacy FM-font encoded;
pdftotext output was converted FM→Unicode (sinhalanorm) for content work —
no OCR needed. English words inside Sinhala books can garble in conversion
and were restored where obvious.

## Chapter lists verified against PDF contents pages

- English PB/WB: 10 units, PB starts 1,12,23,34,49,62,71,86,97,104;
  WB starts 1,8,16,27,37,45,51,61,72,74. Existing ranges match.
- Science I: units 1–8 (pp.1–124). Science II: unit 9 p.1, 10 p.18,
  11 p.46, 12 p.62, **13 ආහාර පරිරක්ෂණය p.80, 14 සෞරග්‍රහ මණ්ඩලය
  ආශ්‍රිත සංසිද්ධි හා ගවේෂණ p.97**, 15 p.128. Existing data had units
  1–12 + 15 only; 13–14 were missing (file named scienceUnits13to15.ts
  contained only Unit 15).
- Buddhism: 22 chapters. Contents-page starts are 1,10,18,23,32,41,48,54,60,
  70,78,83,88,95,100,109,114,121,127,134,141,147; ends p.153. Checking the
  chapter title pages showed the contents list is one page early for the last
  three chapters: printed p.134 is chapter 19's assignment, p.141 is chapter
  20's assignment, and p.147 closes chapter 21. Lesson ranges therefore use
  chapter 19 pp.127–134, chapter 20 pp.135–141, chapter 21 pp.142–147, and
  chapter 22 pp.148–153, so Book Pages and PDF deep links land on the actual
  chapter starts without overlap. Title corrections vs old
  data: ch10 යුතුකම් (not යුතුකම), ch12 එකමුතු ව දිවි ගෙවමු,
  ch13 දුක දැන හැඳින…, ch15 පව්කම් නොතබා ම සිත.
- Civic: 6 chapters with contents ranges 1–33, 34–53, 54–73, 74–111,
  112–125, 126–149.
- History: 14 sub-chapters, starts 1,16,20,31,39,40,40,44,46,55,58,62,65,68;
  ends p.78. Ch5 (2.2 ආර්ථික රටාව) is p.39 only; ch6 (2.3) p.40;
  ch7 (2.4) pp.40–43.

## Root causes found

1. **PDF library returned app home HTML**: VitePWA Workbox
   `navigateFallbackDenylist` only excluded `/Hello-Sachee/api/`, so
   navigating to a PDF URL inside the service-worker scope served
   index.html. Fixed: denylist now also excludes `.pdf`, `/assets/aistudio/`,
   `/textbook-pages/`.
2. **English/Science lesson PDF URLs root-absolute**: `PB_PDF_URL`,
   `WB_PDF_URL`, `SCI1_PDF_URL`, `SCI2_PDF_URL` were `/assets/aistudio/…`
   without the `/Hello-Sachee/` base. Fixed to `import.meta.env.BASE_URL`.
   SubjectsView and social-studies links already used BASE_URL + encoding.
3. **Book Pages wrong/broken for Buddhism/Civic/History**: lessons had no
   `pbFolder`, so the gallery defaulted to English `pb` pages numbered by
   PDF page. Fixed with per-subject folders + printed-page ranges and
   generated page images (below).
4. **Placeholder lessons**: Buddhism/Civic/History were generated stubs
   (1 generic note/section, 0 MCQ, 0 vocabulary). Replaced with full
   PDF-grounded lessons; stub file deleted.
5. **Science 13–14 missing** (see above). Built from Science Part II PDF.
6. Minor: "1 lessons"/"1 days" plural copy fixed in Subjects/Dashboard.
   Sinhala subject names already carry correct ZWJ conjuncts and Noto Sans
   Sinhala is loaded; the desktop-check shaping issue was not reproduced
   in data.

## Book-page images

Existing: pb 109 (8.5 MB), wb 78 (4.4 MB), sci1 124 (8.2 MB), sci2 142
(8.2 MB) — complete for English/Science printed ranges.
Generated this build (pdftoppm, 638px wide, JPEG q72, printed-page names):
buddhism 153 pages / 10.4 MB, civic 149 / 9.6 MB, history 78 / 6.7 MB.
Spot-checked history p001 = printed p.1.

## Completeness standard (from English/Science data)

Per lesson minima in existing complete subjects: notes ≥1, sections ≥3,
activities ≥2, vocabulary ≥23, MCQs ≥15, homework ≥1, examples ≥1,
fill-blanks ≥1, writing ≥1; some lessons lack true/false, matching or
word-sort. New lessons target: notes ≥2, sections ≥3, activities ≥2,
vocabulary ≥15–24, MCQs ≥10–16, homework ≥1, examples ≥1, fill-blanks ≥1,
true/false ≥3, matching ≥1, word-sort ≥1, writing ≥1, reading/speaking/
practical, PDF deep link (`#page=` printed+offset), Book Pages for the
full printed range.

`scripts/audit-subject-coverage.ts` now fails the build on in-scope:
count ≠ totalUnits, wrong unit sequence, placeholder copy, sections <3,
vocabulary <15, MCQs <10, missing notes/activities/homework/examples/
fill-blanks/writing/reading/speaking/practical, invalid/duplicate MCQs,
duplicate/incomplete vocabulary, missing/root-absolute PDF URL, PDF file
absent, missing pbPdfPage, missing Book Page image for any page in range.
Deferred subjects are warnings only.

## Not verified

Phone layout, microphone/speech scoring, TTS playback, AI Sensei answers,
Google sign-in/sync, notifications, Home Screen install, and the live
site after deploy (nothing pushed yet).

## Final local verification — 28 Dec 2026

- `bun run lint`: PASS (exit 0).
- `bun run audit:subjects`: PASS. English 10/10 (178 MCQs, 302 vocabulary), Science 15/15 (295 MCQs, 482 vocabulary), History 14/14 (176 MCQs, 230 vocabulary), Civic Education 6/6 (90 MCQs, 132 vocabulary), Buddhism 22/22 (330 MCQs, 418 vocabulary). Twenty warnings remain for optional true/false, matching, or word-sort gaps in some pre-existing English/Science lessons and for the five deferred subjects.
- `bun run audit:games`: PASS — 68 lessons, 1,085 MCQs, 1,586 vocabulary records.
- `bun run build`: PASS. Vite built 1,720 modules; PWA precache has 18 entries (3,559.80 KiB). The main app chunk is 3,329.80 kB (735.80 kB gzip), so Vite still warns that it exceeds 500 kB after minification.
- `dist/` verification: all 7 textbook PDFs are present; Book Page folders contain Buddhism 153, Civic 149, History 78, English PB 109, English WB 78, Science I 124, and Science II 142 images. Built index references `/Hello-Sachee/assets/…`; built lesson PDF URLs are base-prefixed and encoded; no root-absolute `/assets/aistudio/…` lesson PDF URL remains. The generated service worker contains the PDF, `/assets/aistudio/`, and `/textbook-pages/` navigation-fallback exclusions.
- Local static-server smoke test returned HTTP 200 with correct content types for the app shell, sampled Buddhism/History PDFs, sampled Buddhism/History/Civic Book Page images, `sw.js`, and the web manifest. This proves the local `dist/` files serve correctly; it does not prove GitHub Pages deployment or phone behaviour.
- Nothing has been pushed. The live site still serves the previous version until Lahiru approves a fresh push and the deployed link is checked.

## Push route note (28 Dec 2026)

Lahiru uploaded six more textbook PDFs to the repo (Mathematics Part I/II,
Sinhala, Geography, ICT x2; commits e98847e and 604b0cc) while this build was
in progress. Those subjects remain deferred in this push and are the next
phase; Health & PE still has no PDF in the repo.

The 380 Buddhism/Civic/History book-page images are not committed as binary
files. The Pages workflow generates them from the textbook PDFs with
scripts/generate-book-pages.sh before the audits and build, and verifies the
first/last pages and PDFs in dist/. Locally simulated: generation reproduced
the images byte-identically (sampled p001), lint + subject/games audits +
production build passed, dist contained all book-page folders and 13 PDFs.

The workflow-file edit for that generation step could not be pushed by the
GitHub integration (403 creating the tree), so generation is hooked into the
existing workflow instead: `audit:subjects` and `build` in package.json run
scripts/generate-book-pages.sh first, and the script installs poppler-utils
on the runner when pdftoppm is missing. No workflow file change is pushed.

## Phase 2 — Mathematics, Sinhala, Geography, ICT + Maths/English focus + Sinhala teacher audio (28 Dec 2026)

Lahiru: "Dan Maths, Sinhala, Geography, ICT hadanna machan", then added:
Maths heavy focus (son weak at maths, lots of practice sums + app features),
English heavy focus (book + spoken + elocution + writing), and every subject
except English explained in Sinhala with a native Sinhala audio voice like a
real teacher in class. Local build only — NOT pushed.

### Book structure findings (planned totals were wrong for two subjects)

| Book | File | PDF pp. | Printed pp. | Offset | Structure |
|---|---|---:|---:|---:|---|
| Maths Part I | maths g-8 p-I S.pdf | 181 | 1–171 | +10 | Units 1–14 |
| Maths Part II | maths g-8 p-II S.pdf | 182 | 1–172 | +10 | Units 15–30 |
| Sinhala | sinhala G-8.pdf | 206 | 1–196 | +10 | 23 book units → 16 lessons (related units grouped, ranges contiguous 1–195, p.196 folio only) |
| Geography | geo 8 S.pdf | 76 | 1–65 | +10 | 4 book units → 8 lessons (each split at a natural break, pp.1–65) |
| ICT reading book | Grade 8 - ICT_CTP.pdf | 98 | 1–90 | +8 | 6 chapters + glossary pp.71–90 = lesson 7 revision |
| ICT workbook | Information Communication_G8 S.pdf | 66 | 1–58 | +8 | Same 6 chapters, mapped 1:1 to lessons 1–6 |

Offsets verified against every chapter title page (ICT is +8, not phase 1's
+10). Maths totalUnits corrected 20 → 30 so no book unit is missed; the old
starter lesson was replaced by PDF Unit 1. Health & PE still has no PDF and
stays deferred (0/9).

### Content totals (audit-verified)

- Mathematics 30/30 lessons, 450 MCQs, 540 vocabulary (mathsUnits1to10/11to20/21to30.ts).
  All numeric answers computed in Python generators with distractor assertions.
- Sinhala 16/16, 240 MCQs, 288 vocabulary (sinhalaUnits.ts).
- Geography 8/8, 120 MCQs, 160 vocabulary (geographyUnits.ts). Dated stats
  labelled with book source dates (planet/satellite table 21.02.2016 etc.).
- ICT 7/7, 105 MCQs, 146 vocabulary (ictUnits.ts), workbook deep links +
  workbook Book Pages (new wbFolder support in types/gallery/audit).
- App total: 128 lessons, 1,984 MCQs, 2,698 vocabulary. Only Health & PE empty.
- PDF library now lists all 13 PDFs (SubjectsView), base-prefixed/encoded.
- Book-page generation extended: maths1 171, maths2 172, sinhala 196,
  geography 65, ict 90, ictwb 58 images generated at deploy (not committed);
  folders added to .gitignore.

### Maths heavy-focus features

- New "🔢 ගණන් පුහුණුව" tab on every Maths lesson (MathsPracticeTab +
  lib/mathsPractice.ts): unlimited procedural sum sets (10 per set, regenerate
  forever), difficulty ලේසි/මධ්‍යම/අමාරු, 20 skill generators mapped to each
  unit by title keywords + core rotation, typed answers (number/decimal/
  fraction) checked instantly, step-by-step Sinhala solutions, hints,
  encouraging feedback. Answers are computed in code — correct by
  construction; audit samples every skill × difficulty and verifies each
  answerText is accepted as correct.
- Daily drill: date-seeded 10 mixed sums, streak tracking; per-unit
  attempts/accuracy + weak-unit list; totals — all in localStorage
  (hs-maths-practice-v1). Dashboard "Maths focus — අද ගණන් 10" card.
- Worked examples in Maths lessons reveal step by step (පියවර 1, 2, …).

### English heavy-focus features

- New "🎤 Spoken · Elocution · Writing" tab on every English lesson
  (EnglishFocusTab + data/englishFocus.ts, all 10 units matched to book
  themes/grammar): spoken dialogue with per-line audio, 6 listen-and-repeat
  lines, 3 pronunciation focuses with word audio + Sinhala tips, 1-minute
  talk prompt; original elocution piece per unit (6 poems, 2 passages,
  2 speeches — not copied from the book) with line-by-line audio, Sinhala
  delivery tips/meaning, mic practice via existing SpeakingEvaluator;
  guided writing (varied kinds) with format checklist, useful phrases,
  auto-saved writing pad with word count, model answer (121–137 words)
  with audio, Sinhala self-check. Dashboard "English focus" card.

### Sinhala teacher audio (all subjects except English)

- lib/teacherScript.ts builds a teacher-style spoken script from each
  lesson's own content: greeting → overview → each note/section explained
  → worked example talked through → key words → check question with answer
  → recap + homework. English lessons get the same in English. Audit fails
  if any in-scope lesson's script has <5 segments, <600 chars, or (non-
  English) is not mainly Sinhala.
- TeacherAudioPanel on every lesson's Notes tab: play whole lesson,
  pause/resume/stop, tap any segment to play from there, current segment
  highlighted, speed 0.85×/1×/1.15×.
- lib/audio.ts upgraded: sentence-chunked TTS (no 1,200-char truncation),
  voiceschanged handling, Sinhala voice selection (si-LK) and never reads
  Sinhala with an English voice, slightly slower Sinhala rate, pause/resume,
  server TTS skipped on static GitHub Pages (no /api there).
- PLATFORM LIMIT, plainly: this is device text-to-speech, not a recorded
  human teacher. Voice quality depends on the Sinhala voice installed on
  the device; if none is found the panel shows a hint (iPhone: Settings →
  Accessibility → Spoken Content → Voices → Sinhala, download the voice).

### Verification — 28 Dec 2026 (CI simulation)

Deleted all 9 generated book-page folders, then: `bun run lint` PASS;
`bun run audit:subjects` PASS (regenerated all 1,132 book pages; 128
lessons; 16 warnings = pre-existing English/Science optional gaps + Health
deferred); `bun run audit:games` PASS (128 lessons, 1,984 MCQs, 2,698
vocabulary); `bun run build` PASS (precache 18 entries / 4,862 KiB; app
chunk 4,659 kB, gzip 990 kB — large, code-splitting is future work).
dist verified: 13 PDFs, book-page folders pb 109, wb 78, sci1 124, sci2 142,
buddhism 153, civic 149, history 78, maths1 171, maths2 172, sinhala 196,
geography 65, ict 90, ictwb 58; dist total 237 MB (PDFs + page images,
served as static files, not precached). Teacher scripts spot-checked
(Maths U1 11 segments/3,101 chars Sinhala; ICT U1 14/5,131; English U1
12/4,443 English).

### Not verified / uncertainties

- Nothing pushed; live site still phase 1 until Lahiru approves a push card
  (snapshot push, text files only, no workflow files).
- Phone layout, mic/TTS playback on Lahiru's iPhone (incl. whether a
  Sinhala voice is installed), AI Sensei answers, Google sync,
  notifications, Home Screen install — unverified.
- FM-font conversion garbles English terms/URLs inside Sinhala books;
  restored only where obvious, unreliable details omitted. Sinhala grouped
  lessons and Geography split lessons cover the full books but at different
  granularity than book units (mapping documented in data file headers).
- ICT lesson 7 is the book glossary as revision (book has 6 chapters);
  workbook has no counterpart for it. Maths Part II last printed page 172
  is offset-inferred (folio did not extract), consistent with Part I.
- Content is PDF-grounded study notes in our own words, not a human
  proofread of every lesson; audit proves structure/counts/links/images,
  maths answers are computed/verified as described.

## Phase 3 — Parent-only answers, lifetime Firebase login, voice tutor, mobile premium (28 Dec 2026, local only, NOT pushed)

Direction: student must not view answers (parents only); Firebase must connect
properly and stay signed in for life until explicit sign-out; fully mobile
premium app; AI tutor fully voice-command only; study-notes review read fully
in Sinhala; tutor self-develops (adaptive) and teaches for memorization.

### Parent-only answers
Leaks found and gated (student sees correct/incorrect only; no correct option
highlighted, no explanation/solution/model answer):
- LessonView: activity/workbook/homework model answers, worked-example steps +
  explanation, MCQ correct highlight + explanation + AI tutor explanation,
  practical model answer.
- InteractivePracticeTab: fill-blank Show Answers + wrong-answer reveal,
  true/false correct highlight + answer + explanation, word-sort correct
  category reveal.
- MathsPracticeTab: solution button + wrong-answer reveal (hint stays).
- EnglishFocusTab: writing model answer.
- MemoryGamesView Quiz Arena: correct highlight + answer + explanation.
- DashboardView weak-topic explanation text + voice.
- Teacher audio script: example solution and check-question answer are now
  student-safe; full version only in Parent Mode (verified across 118
  non-English lessons by script check).
- Voice tutor: Socratic hints in student mode, full answers only in Parent Mode.
Retained student feedback (gameplay/learning, stated plainly): matching
correct-pair locking, word-sort chip colours, flashcard vocabulary meanings,
vocabulary in notes, and the textbook Book Pages/PDFs themselves (the book
cannot be gated without removing book access).
Parent Mode: 4-digit PIN set on first use, salted SHA-256 hash in localStorage
(FNV fallback), 5 wrong attempts = 30s lockout, change PIN in Parent
Dashboard, forgot-PIN reset by typing the signed-in Google email exactly
(clearing site data is the last-resort reset). Unlock is memory-only: student
mode on every launch, 5-minute inactivity auto-lock, clear unlocked pill.
Plain limit: kid-deterrent gate on a static app, not real security — answers
exist in the JS bundle. Parent Dashboard: today/streak/XP, per-subject
progress, Maths weak units, weak topics with explanations, game scores,
tutor insights, PIN change.

### Firebase + lifetime login
Root causes found: popup-only sign-in (fails on iOS Safari/PWA), no
setPersistence, forced account chooser every time, raw English errors, guest
progress in memory only and replaced (not merged) on first connect. Config is
real but belongs to an AI Studio-generated project
(gen-lang-client-0935230931) — Lahiru may not own its console.
Fixes: browserLocalPersistence before sign-in, redirect on iOS/standalone/
coarse-touch with getRedirectResult, popup->redirect fallback on
popup-blocked, no forced account chooser, Sinhala+English errors with exact
fix steps, onAuthStateChanged single source of truth, sign-out only via the
explicit confirmed button, localStorage progress snapshot (guest survives app
close), local+cloud merge keeping best values on first connect, tutor memory
mirrored to Firestore (rules added for users/{uid}/tutorMemory).
Lahiru console steps (own project recommended): create/use his Firebase
project, enable Google provider, add authorized domain sihnalahiru.github.io,
create Firestore, publish repo firestore.rules, paste web config into
firebase-applet-config.json (if default Firestore DB, remove/adjust
firestoreDatabaseId). Real Google sign-in unverified locally.

### Voice tutor (fully voice-command only)
Big mic, si-LK recognition (en-US in English lessons), Sinhala TTS answers,
hands-free turns, command chips, typing only as collapsed fallback. Commands:
පාඩම කියලා දෙන්න, ගණිතය/විද්‍යාව/etc පාඩම කියලා දෙන්න, ප්‍රශ්නයක් අහන්න,
අද review, ආයෙත් කියන්න, හෙමින්/වේගයෙන්, නවත්වන්න (+ romanised/English
forms). Answers grounded in lesson data first (search over titles/vocabulary/
notes/sections), memorize method: simple explanation -> key word -> memory
hook -> say-it-back recall; oral quiz checks spoken answers without revealing
correct answers to the student. AI backend: Gemini key is server-side env only
(server/gemini.ts), NOT in the bundle; GitHub Pages has no /api, so live tutor
is offline lesson-grounded; backend used only when present, with Socratic
rules in the prompt. Options for real AI later: parent-entered own key stored
locally, Firebase Functions proxy, or keep offline tutor.
Adaptive memory (on-device + Firestore mirror): asked topics, oral-quiz
score, spaced-repetition items from missed quiz facts, daily review queue,
weak-topic awareness; parent dashboard shows tutor insights. Plain: adaptive
tracking, not model retraining. iOS recognition/Sinhala voice unverified on
Lahiru's iPhone.

### Study-notes review fully in Sinhala
TeacherAudioPanel gains ගුරු පන්තිය / සටහන් සමාලෝචනය modes. Review reads
every note + section aloud in Sinhala (English lessons: English + Sinhala
explanations), pause-and-recall prompts, vocabulary recall, segment highlight,
tap-to-play, repeat button, 0.75x-1.15x speed, pause/resume/stop.

### Mobile premium + performance
Bottom nav now 5 items incl. දෙමාපිය Parent (active pill, 56px), safe-area
header/nav, 44px+ main touch targets, iOS input-zoom fix (16px inputs),
overflow-x hidden, view-enter animation + reduced-motion, focus-visible,
premium splash, warm theme #E9843E / background #FFF9EF, install button 44px.
Code-split: Lesson/Games/Profile/VoiceTutor/ParentDashboard lazy; subject
metadata split from lesson data; syllabus dynamic import after first paint.
Initial App chunk 4,477 kB (gzip 944) -> 681 kB (gzip 206); syllabus chunk
3,796 kB (gzip 738) lazy + precached for offline. Precache 27 entries
4,920 KiB. PDFs/book pages runtime CacheFirst (offline-friendly).

### Verification
Lint clean; games audit PASS (128 lessons, 1,984 MCQs); subjects audit PASS
after regenerating the 9 generated book-page folders (committed pb/wb/sci1/
sci2 restored); production build PASS; dist has 13 PDFs, 13 book-page
folders, manifest theme #E9843E, service worker. Script checks PASS: voice
commands, grounded search, Socratic guard, recall prompt, student script
answer-free, parent script complete, merge rules.
Unverified: real Google sign-in/redirect return, authorized domain, rules
deployment, iPhone mic/recognition/Sinhala voice, phone layout, install,
notifications. Old AITeacherDrawer.tsx remains in repo unimported (snapshot
push cannot delete files); it is excluded from the bundle.

## Voice language fix + textbook note images (28 Dec 2026, local, NOT pushed)

Lahiru reported from his phone that the whole app teaches in English. Rule
restated: every subject except English = all spoken explanation in Sinhala
with a Sinhala teacher voice (English only for lesson terms/vocabulary);
English subject only = mixed Sinhala + English. Never read Sinhala text with
an English voice; never fall back to English narration.

### Root causes found
1. Main: `src/lib/audio.ts` — when Sinhala speech was requested but no
   Sinhala voice was installed, it still created an utterance with
   `lang='si-LK'` and no explicit voice, so iOS substituted its default
   English voice to read Sinhala text. That is what Lahiru heard.
2. Many non-English listen buttons included English sentences (lesson
   overview, activity title/instruction, vocabulary example sentence,
   dashboard greeting, subject description, homework "Hint:/Answer:").
3. SpeakingEvaluator used `en-US` for every subject except exactly
   "Sinhala", so Maths/Science/Buddhism/etc. Sinhala passages were read
   with an English voice; English Elocution also missed the check.
4. English-subject teacher script was ~pure English (Sinhala-letter ratio
   0.002); it is now mixed Sinhala explanations + English material
   (ratio 0.291 overall, worst lesson 0.238).

### Fix
- audio.ts: waits for the async voice list (voiceschanged/poll, 1.8s),
  matches si-LK/si_LK/si-* and voice names containing Sinhala/සිංහල.
  Per-chunk rule: Sinhala text only ever uses a Sinhala voice; a pure
  English term chunk may use an English voice. Hard gate: if any chunk
  contains Sinhala and no Sinhala voice exists, nothing is spoken; a
  Sinhala-first install prompt opens instead (global modal +
  Settings/Profile voice section with detected-voice "හඬ: ..." indicator,
  voice-test and re-check buttons, exact iPhone/Android steps).
- teacherScript.ts: no English fallback text in Sinhala scripts; English
  subject rebuilt as mixed teaching. Measured Sinhala-letter ratios
  (Sinhala/(Sinhala+Latin)): Science .968, Buddhism 1.000, Civic .966,
  History .982, Maths .956, Sinhala 1.000, Geography .980, ICT .884,
  English .291 (mixed). Audit now fails non-English scripts below 0.80
  and English outside 0.10-0.75, for teacher + notes-review scripts.
- All speak() call sites audited/fixed: LessonView, SpeakingEvaluator,
  Dashboard, Subjects, InteractivePractice, VoiceTutor/tutorBrain,
  TeacherAudioPanel, Handwriting, MemoryGames (English term + Sinhala
  meaning), EnglishFocus (English model + Sinhala tips), VoiceButton
  labels. No `language="en-US"` remains outside English Focus and
  vocabulary terms.

### Textbook images beside study notes
Embedded figures extracted from all 13 PDFs (pdfimages), filtered
(decorative/tiny/banner/repeated/full-page dropped; 2,241 size-filtered),
mapped to lessons by printed page range and to a note by page position.
718 figures across 102/128 lessons (Science 167, English 112, Sinhala 83,
Geography 76, History 76, Civic 70, ICT 68, Maths 42, Buddhism 24;
Maths/Buddhism diagrams are mostly vector art, so fewer embedded images).
Max 12/lesson. Shown inside the note card with Sinhala caption (book +
lesson + printed page; English Figure caption added where the PDF text
layer has one), lazy loading, tap-to-enlarge lightbox with zoom,
self-hiding if missing. Binaries generated at deploy from committed
manifest src/data/lessonImages.json via scripts/lesson-images.py
(hooked into build + audit:subjects, gitignored public/lesson-images/).
Caption limit: Sinhala PDFs use legacy FM-font encoding, so textbook
Sinhala captions are not reliably extractable; captions are lesson-based.
