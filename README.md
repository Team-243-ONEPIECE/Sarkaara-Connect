# Saarkara Connect — Phase 1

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

React 18, Vite, TypeScript, Tailwind CSS, React Router, i18next/react-i18next, Dexie (IndexedDB), vite-plugin-pwa, Noto Sans Kannada via Fontsource, and Vitest.

## Structure

`src/db` contains local storage; `src/i18n` contains translations. The simple navigation is in `src/main.tsx`; `src/screens`, `src/components`, and `src/engine` are reserved for subsequent phases. `rules` is for JSON scheme rules; `eval` and `docs` are reserved for evaluation and documentation. Placeholder steps intentionally do not perform matching, triage, or letter generation.

## AI use log

- Phase 1 scaffold and documentation created with OpenAI Codex; team review and Kannada native-speaker review are needed.
