# Saarkara Connect — Phase 6B

A local-first prototype for people with delayed benefit or scholarship payments. No data is sent anywhere. Kannada translations need native-speaker review.

## Setup

Requires Node.js 20.19+ or 22.12+ and npm.

```sh
npm install
npm run dev
npm test
npm run build
npm run preview
```

For an offline check, open the preview in a browser once online, wait for the service worker to install, then switch the browser offline and reload. Offline availability requires that initial visit.

## Libraries

React 18, Vite, TypeScript, Tailwind CSS, React Router, i18next/react-i18next, Dexie (IndexedDB), vite-plugin-pwa, Noto Sans Kannada via Fontsource, @indic-transliteration/sanscript (bundled locally), and Vitest.

## Structure

`src/db` contains local storage; `src/i18n` contains translations. Screens are in `src/screens`, shared navigation is in `src/components`, and ledger and document comparisons are in `src/engine`. `rules` holds scheme data, including an explicitly unverified amount; `eval` and `docs` are reserved for evaluation and documentation. The ledger and optional document details are stored on this device; made-up SAMPLE data is marked. Document comparisons indicate possible mismatches, not causes of delayed payments. Gruha Lakshmi triage is guidance based on unverified draft routes. Area signals are made-up SAMPLE data only and are removed when inputs are edited. The written request and follow-up are available for Gruha Lakshmi. Scholarship status, draft triage and written requests are available; all stage guidance is UNVERIFIED.

## AI use log

- Phase 1 scaffold and documentation created with OpenAI Codex; team review and Kannada native-speaker review are needed.

- Phase 2 ledger scaffold and tests created with OpenAI Codex; Kannada native-speaker review is needed.

- Phase 3 document comparison and tests created with OpenAI Codex; Kannada native-speaker review is needed.

- Phase 4 draft triage and SAMPLE personas created with OpenAI Codex; routes are UNVERIFIED and Kannada needs native-speaker review.

- Phase 5 written request and follow-up created with OpenAI Codex; Kannada and unverified rules need review.

- Phase 6A scholarship flow created with OpenAI Codex; scholarship guidance and Kannada need review.

## Cross-script names

Kannada names are transliterated with Sanscript only when compared with a Latin-script name. The app keeps the original text and presents the Latin reading. It uses limited cross-script spelling equivalences for vowel length (including ee/i and oo/u), v/w, sibilants and aspirated consonants; doubled consonants are retained. A match is tentative and needs confirmation. Kannada initials with a period, such as ಕೆ., are treated as initials. Same-script names use the existing comparison.

The installed Sanscript package declares a TOML dependency with npm audit advisories and no upstream fix. The app uses the bundled transliterator, not a TOML parser; dependency updates should be reviewed.

- Phase 6B cross-script matching created with OpenAI Codex; transliteration and Kannada text require native-speaker review.
