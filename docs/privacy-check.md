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

The app supports temporary, on-device JPEG, PNG, WebP and PDF previews using in-memory object URLs. The application does not extract text, store or upload the file or its filename. It revokes preview URLs on removal, replacement, persona load, scheme change and leaving the Documents screen; reaching Clear all data also leaves that screen. A PDF opened separately is managed by its browser tab and should be closed separately. File type and size validation is covered by automated tests; browser behavior should be verified on the target devices.

## Important limits

A six-digit area PIN combined with other fields may identify someone. Suppressing small groups does not prevent every differencing or re-identification attack. The backend is demo-grade, has no abuse protection, and must not be treated as safe for sensitive real-world data without further review. The reported curl checks cover only the operations listed above; they do not verify the full SQL or RLS policy behavior.
