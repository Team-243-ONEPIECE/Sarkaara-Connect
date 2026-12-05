# Privacy check — Phase 8

## What was checked

- Source inspection found external network calls only in the optional dashboard summary and sharing modules; local app assets and service-worker updates may still make same-origin requests.
- With the backend unconfigured, a browser request listener observed no non-preview-origin requests while navigating the SAMPLE Sunita, Lakshmamma, Ravi and Priya flows. This observation is not a proof covering all browsers or configurations.
- Sharing tests check consent, SAMPLE records, unsaved changes, allowed payload keys and lack of a response-body read. Sharing from the app has not been tested against a live backend.
- The team reports these manual curl checks: anon SELECT on `events` returned HTTP 401 (PostgreSQL code 42501); anon INSERT returned HTTP 201; anon SELECT on `summary_owners` returned HTTP 200 with `[]`. These results were reported by the team, not rerun for this cleanup. Anon UPDATE, DELETE, the other summary views and sharing from the app were not tested.
- The document form rejects digits in names and long digit sequences in addresses, with an exception for a standalone six-digit PIN. This is a heuristic and cannot guarantee that every sensitive number is blocked.
- Unsaved-document warning markers contain only scheme flags in session storage, not document text. They persist through refresh in the same tab; if session storage is unavailable, only the in-memory warning is available.
- The local clear-all control deletes the app's stored settings, ledger, documents and follow-ups; it does not remove previously submitted remote records. This action was inspected, not exercised against a live backend.

## Temporary viewer

The app supports temporary, on-device JPEG, PNG, WebP and PDF previews using in-memory object URLs. The application can extract text only when the user explicitly starts experimental on-device OCR on an image; it does not store or upload the file or its filename. Raw recognized text is held in memory and filtered before display, not saved or uploaded. A filtered suggestion enters a typed field only when selected and is persisted only if the user then saves. It revokes preview URLs on removal, replacement, persona load, scheme change and leaving the Documents screen; reaching Clear all data also leaves that screen. A PDF opened separately is managed by its browser tab and should be closed separately. File type and size validation is covered by automated tests; browser behavior should be verified on the target devices.

The OCR worker, core and language models are fetched only from the app origin, and the service worker may cache those fixed model assets after use; image bytes and OCR output are not included in that cache. Tesseract’s own persistent language cache is disabled. In fictional browser checks, cancel, remove, replacement and navigation terminated the worker. OCR digit filtering is a conservative heuristic and may miss numbers if recognition substitutes letters or splits content unexpectedly; review before using suggestions. OCR with cached assets was tested while an uncached network probe was blocked; a fresh offline preview without cached OCR assets showed the manual-typing fallback.

## Important limits

A six-digit area PIN combined with other fields may identify someone. Suppressing small groups does not prevent every differencing or re-identification attack. The backend is demo-grade, has no abuse protection, and must not be treated as safe for sensitive real-world data without further review. The reported curl checks cover only the operations listed above; they do not verify the full SQL or RLS policy behavior.
