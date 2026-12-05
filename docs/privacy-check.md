# Privacy check — Phase 8

## What was checked

- Source inspection found external network calls only in the optional dashboard summary and sharing modules; local app assets and service-worker updates may still make same-origin requests.
- With the backend unconfigured, a browser request listener observed no non-preview-origin requests while navigating the SAMPLE Sunita, Lakshmamma, Ravi and Priya flows. This observation is not a proof covering all browsers or configurations.
- Sharing tests check consent, SAMPLE records, unsaved changes, allowed payload keys and lack of a response-body read. No live Supabase submission was tested.
- The document form rejects digits in names and long digit sequences in addresses, with an exception for a standalone six-digit PIN. This is a heuristic and cannot guarantee that every sensitive number is blocked.
- Unsaved-document warning markers contain only scheme flags in session storage, not document text. They persist through refresh in the same tab; if session storage is unavailable, only the in-memory warning is available.
- The local clear-all control deletes the app's stored settings, ledger, documents and follow-ups; it does not remove previously submitted remote records. This action was inspected, not exercised against a live backend.

## Important limits

A six-digit area PIN combined with other fields may identify someone. Suppressing small groups does not prevent every differencing or re-identification attack. The backend is demo-grade, has no abuse protection, and must not be treated as safe for sensitive real-world data without further review. The SQL and RLS policies were not tested against a running Supabase project.
