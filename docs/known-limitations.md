# Known limitations — Phase 8

- Rules, amounts and fix routes are UNVERIFIED; this application is not an official status source. Confirm with the appropriate office.
- Kannada UI, letters and transliteration need native-speaker review. The comparison is heuristic and cross-script matches require confirmation; doubled consonants are preserved.
- The evaluation cases are made-up and team-written, not independent real-world accuracy data. Passing them does not establish accuracy for the wider population.
- With the production preview at 360px, English SAMPLE Meena, Sunita, Ravi and Priya reached their letters; SAMPLE Lakshmamma reached the no-missed-month message. A Kannada scholarship letter and dashboard were spot-checked. The dashboard reloaded with the browser offline after an initial online visit. This is not exhaustive browser, language, device or accessibility testing.
- Print-media inspection showed a SAMPLE label in the scholarship letter and hidden navigation; an actual print or PDF and multi-page layout were not verified.
- No live Supabase project, SQL permissions, deployment, real submission, abuse resistance or live dashboard data was verified. A six-digit PIN and case details can still identify someone; suppression is not a complete privacy guarantee.
- The installed Sanscript dependency declares a TOML package with npm audit advisories and no upstream fix; the application does not use the TOML parser. The production bundle exceeds Vite's 500 kB warning threshold.
- Unsaved form text is not recovered after leaving or refreshing; the warning marker remains for the scheme when session storage is available. A native speaker should review all Kannada text before use.
