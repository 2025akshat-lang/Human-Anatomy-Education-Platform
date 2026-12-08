# Contributor notes

Short rules for anyone (or any tool) changing this repo. Details are in `docs/ARCHITECTURE.md`.

## Scope
- The platform only visualises the human body: 3D and cross-section views, labels, descriptions.
- Never add quizzes, tests, scoring, flashcards, assessments or progress tracking.
- All text shown to users is plain study English.

## Where things go
- Main page and header: `src/App.tsx`, `src/index.css`.
- Viewer: `public/human-atlas-3d.html`. Keep `name` strings stable, routing depends on them.
- Eye work: only `public/js/eye/*.js`.
- Brain work: only `public/js/brain/*.js`. New brain content goes in `public/js/brain/categories/cNN-*.js` and is listed in `index.js`.
- 5D function modules: `public/js/function/`.
- Modes (3D / 4D / 5D): `public/js/modes.js` only. See `docs/MODES.md`.

## Rules
- three.js is r128. Do not use newer APIs.
- Do not commit `dist/`. CI builds it.
- Keep changes small. One bad character in the viewer file breaks the whole page.
- Before finishing: run `pnpm exec tsc --noEmit`, `pnpm audit:brain`, `pnpm audit:eye`, `pnpm audit:viewer` and `pnpm build`.
- Check on a phone-sized screen. Most users are on phones.
