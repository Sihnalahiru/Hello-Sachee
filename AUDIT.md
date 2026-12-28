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
