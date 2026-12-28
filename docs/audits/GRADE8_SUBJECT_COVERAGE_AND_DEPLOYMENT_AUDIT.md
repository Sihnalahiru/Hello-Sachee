# Grade 8 Subject Coverage & Deployment Audit

Audit date: 2026-12-28  
Branch reviewed: `main`  
Reviewed commit: `143e62232b2f76f28427a69a83d4cdf38e7dbe56`

## 1. Built-in lesson coverage

Counts below are built-in lesson records found in the syllabus data sources. They are not estimates of planned unit totals.

| Subject | Built-in lessons | Finding |
|---|---:|---|
| English | 10 | Units 1–10 are represented in the English data sources |
| Science | 15 | Units 1–15 are represented in the Science data sources |
| Mathematics | 1 | Only the first starter lesson is currently present |
| History | 0 | Subject tile exists; no built-in lesson records found |
| Sinhala | 0 | Subject tile exists; no built-in lesson records found |
| Geography | 0 | Subject tile exists; no built-in lesson records found |
| ICT | 0 | Subject tile exists; no built-in lesson records found |
| Civic Education | 0 | Subject tile exists; no built-in lesson records found |
| Health & PE | 0 | Subject tile exists; no built-in lesson records found |
| **Total** | **26** | **9 subject tiles; content coverage is incomplete** |

Source files reviewed:
- `src/data/englishUnits1to5.ts`
- `src/data/englishUnits6to10.ts`
- `src/data/scienceUnits1to4.ts`
- `src/data/scienceUnits5to8.ts`
- `src/data/scienceUnits9to12.ts`
- `src/data/scienceUnits13to15.ts`
- `src/data/syllabus.ts`
- `src/data/expansion/*`

The expansion files enrich existing English and Science lesson records; they do not add the missing subject lesson records. Planned `totalUnits` metadata is not evidence that lessons exist.

## 2. PDF upload removal

The non-working PDF upload entry points were removed from the app navigation and subject screen in commits:
- `3216c111e4bc0ef791f4e983088745a604f29255`
- `143e62232b2f76f28427a69a83d4cdf38e7dbe56`

The legacy importer component remains in the source tree but is no longer linked from the app navigation. This audit does not claim PDF upload works.

## 3. Startup / GitHub Pages finding

The user-provided startup screenshot shows the browser attempting to load:

```
https://sihnalahiru.github.io/src/main.tsx
```

The committed root `index.html` contains the Vite development entry:

```html
<script type="module" src="/src/main.tsx"></script>
```

That source entry is expected in the repository's development HTML. A production Vite build should rewrite it to a generated asset under `/Hello-Sachee/assets/`. The workflow's `dist/index.html` verification passed, but the screenshot is evidence that the page actually served to the browser was not the expected built HTML (or was stale/cached).

GitHub Actions run `52246031862` completed successfully, including TypeScript validation, Vite build, deployable-output checks, and Pages deployment. This confirms the artifact build/deploy job succeeded; it does **not** prove the live page served that artifact or that browser startup works.

Required repository Pages configuration: **Settings → Pages → Build and deployment → Source → GitHub Actions**. If the repository is still configured to deploy from a branch/root folder, the source `index.html` can be served instead of the Vite `dist` artifact.

## 4. Verification limits

- No live browser/device runtime test was available during this audit.
- No original textbook PDF was used to validate missing subjects or certify official curriculum completeness.
- No missing subject content has been fabricated to make the dashboard appear complete.

## 5. Next consolidated work

1. Confirm Pages source is set to GitHub Actions and verify the live HTML references a generated `/Hello-Sachee/assets/*.js` bundle, not `/src/main.tsx`.
2. Diagnose any remaining runtime exception from the startup diagnostics once the correct production bundle is served.
3. Build the remaining subject content from the corresponding Grade 8 source textbooks, with page/lesson evidence and Sinhala QA.
4. Run one integrated regression pass across all nine subject tiles, lesson open/close, quizzes, saved progress, offline startup, and mobile layout.
