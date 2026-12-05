# Saarkara Connect — Phase 8

A local-first prototype for people with delayed benefit or scholarship payments. Personal details remain on the device. An optional, separately confirmed dashboard submission can send limited derived fields and an area PIN when configured; combined details can still be identifying. Kannada translations need native-speaker review.

## Setup

Requires Node.js 20.19+ or 22.12+ and npm.

```sh
npm install
npm run dev
npm test
npm run eval
npm run build
npm run preview
```

For an offline check, open the preview in a browser once online, wait for the service worker to install, then switch the browser offline and reload. Offline availability requires that initial visit.

## Public landing and local app

`/` is the public project landing page. `/app` opens the existing local-first application; the existing screen paths (such as `/ledger`, `/documents` and `/dashboard`) remain available, and `/app/...` paths are supported as well. `/login` and `/signup` are informational UI previews only. This repository has no authentication provider or login backend, so those pages do not accept credentials and the local app is not protected by an account.

## Libraries

React 18, Vite, TypeScript, Tailwind CSS, React Router, i18next/react-i18next, Dexie (IndexedDB), vite-plugin-pwa, Noto Sans Kannada via Fontsource, @indic-transliteration/sanscript (bundled locally), Vitest, Chart.js and react-chartjs-2.

## Structure

`src/db` contains local storage; `src/i18n` contains translations. Screens are in `src/screens`, shared navigation is in `src/components`, and ledger and document comparisons are in `src/engine`. `rules` holds scheme data, including an explicitly unverified amount; `eval` and `docs` are reserved for evaluation and documentation. The ledger and optional typed document details are stored on this device; document photos and PDFs may be viewed temporarily in memory on the Documents screen, with optional user-initiated on-device OCR and no file storage or upload; made-up SAMPLE data is marked. Document comparisons indicate possible mismatches, not causes of delayed payments. Gruha Lakshmi triage is guidance based on unverified draft routes. Area signals are made-up SAMPLE data only and are removed when inputs are edited. The written request and follow-up are available for Gruha Lakshmi. Scholarship status, draft triage and written requests are available; all stage guidance is UNVERIFIED.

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

## Dashboard and optional sharing

Without configuration or a working connection, the dashboard uses entirely made-up SAMPLE data. To enable the optional demo backend, apply [schema.sql](./supabase/schema.sql) in a new Supabase project, then copy `.env.example` to `.env.local` and fill in the project URL and **anon/publishable key only**. Never use a service-role or secret key. Restart the app after changing environment variables. No live dashboard data is used by triage.

A user must enable sharing in Privacy, enter an area PIN, review the exact enumerated fields and press Share. SAMPLE records are never uploaded. Names, DOB, addresses and free text are excluded. A PIN combined with other fields can still identify someone; this is not a guarantee of anonymity. Consent can be turned off in Privacy. Submissions are not automatically deleted by clearing local data.

The table is insert-only for anon, with no direct reads, updates or deletes. Summary views intentionally execute with their owner’s rights to aggregate the RLS-protected table and suppress groups below five. No totals or percentages are displayed. Thresholds alone do not prevent re-identification or all differencing attacks across overlapping breakdowns or releases. This is demo-grade, has **no abuse protection**, and is not ready for sensitive real-world data or deployment without further privacy, database and security review. The SQL comments contain example permission checks.

- Phase 7 SAMPLE dashboard, draft SQL and opt-in connection created with OpenAI Codex; Kannada needs native-speaker review.

## Evaluation and demo

`npm run eval` runs made-up, team-written cases in [cases.csv](./eval/cases.csv) and reports results by category. It is not an independent real-world accuracy study. See the [demo script](./docs/demo-script.md), [privacy check](./docs/privacy-check.md), and [known limitations](./docs/known-limitations.md).

- Phase 8 evaluation and fixes created with OpenAI Codex; see the linked documents for what was and was not verified.

## Optional result voice

Kannada result audio uses local files generated separately with ElevenLabs; English uses only a local English system speech voice. Playback is opt-in. No Kannada clips are included until a developer generates and reviews them. See the [voice scripts and generation instructions](./docs/voice-script.md); generation sends only fixed Kannada text to ElevenLabs and is not part of the offline application flow.

## Temporary document viewer

The Documents screen can temporarily display a JPEG, PNG, WebP or PDF (up to 10 MB) to help users type details themselves. The app creates an in-memory object URL, does not store or upload the file or filename, and revokes the URL when removed, replaced, when a persona is loaded, on a scheme change, or when leaving the page. Clear all data is reached after leaving Documents, which also revokes the URLs. PDFs include an Open link for browsers that cannot display an inline preview. Optional experimental OCR runs on-device for images only, after the user requests it. It does not automatically change or save fields; the user can choose a filtered suggestion, edit it, and press Save. A PDF opened in a separate browser tab is managed by that tab and should be closed separately.

## Experimental on-device OCR

The optional Documents viewer can read JPEG, PNG and WebP images in English and Kannada using the locally bundled Tesseract.js worker, core and language data; PDF OCR is not supported. Nothing is read automatically. Raw images and recognized text are held only in memory and are not logged or sent; likely identification, account and phone-number lines are filtered before display. The digit filter is conservative and imperfect, especially if OCR misreads characters. Check the text against the document before selecting it. A selected suggestion changes only an editable field; it is saved only when the user presses Save.

The first OCR run needs the app assets available from the same-origin server. Worker, core and language files are loaded only when OCR is requested and cached locally by the service worker; after a successful online OCR run with the service worker active, the same device can use cached OCR assets offline. A first-ever offline run cannot load uncached OCR assets; manual typing remains available. OCR assets add approximately 8.9 MB for a typical first run (one core variant plus both compressed language models and worker), before HTTP compression; the deployed build contains about 16.7 MB of OCR assets including three device-specific core variants.

Fictional browser tests recognized English “SAMPLE MEENA” as “SAMPLE MEENA” and Kannada “ಮಾದರಿ ಹೆಸರು ಮೀನಾ” as “ಮಾದರಿ ಹೆಸರು ಮೀನಾ”. Cached English and Kannada runs recognized “SAMPLE RAVI” and “ಮಾದರಿ ಹೆಸರು ಮೀನಾ” while network probes were blocked. In a fresh offline preview without cached OCR assets, OCR failed with a manual-typing message as intended. Tesseract emitted a generic `segsearch_max_futile_classifications` parameter warning; no OCR text was in that warning. This is not a real-world accuracy study. Kannada wording and recognition need native-speaker review.
