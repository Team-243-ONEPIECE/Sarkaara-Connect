# Explain every part (each member should be able to)

## Flow
Browser: language and consent -> area -> photo -> OCR (`ocr.js`) -> person corrects fields -> questions -> months.
`POST /api/evaluate` -> `clean_docs` masks numbers -> `rules.evaluate` -> `peers.analyse` -> optional save -> result screen.

## names.py
1. Kannada letters are converted to Latin. A consonant carries an "a" unless a vowel sign or virama follows.
2. Titles such as Smt are removed.
3. `skeleton` merges spelling habits (x/ksh, aa/a, sh/s, double letters).
4. `stem` removes endings such as amma and devi.
5. Edit distance (Levenshtein) catches small typos.
Result: exact, initials (warning), spelling / variant / different (error).

## rules.py
Plain if-then rules. Every finding has severity, title, action and office in two languages. We did not use a language model, so advice is repeatable and cannot be invented.

## peers.py
See the threshold table in README. `MIN_PEERS` avoids conclusions from tiny groups.

## db.py and app.py
One SQLite table. Officer login uses a signed session cookie. Queries use `?` parameters (no SQL injection). The page builds text nodes only (no HTML injection). Five wrong PINs block login for 5 minutes.

## Likely jury questions
**Where does payment data come from?** Self-reports in the app; demo data is synthetic. Next step is a data-sharing arrangement with the Women and Child Development Department.
**Can people fake reports?** Yes today. Next: one case per phone with OTP, Anganwadi verification, outlier checks.
**Where is the AI?** OCR (a neural model) reads documents; matching and decisions are transparent rules, on purpose.
**How is this different from the official portal?** It explains why, across documents, in the person's language, gives the next office, and shows area patterns.
**A difference in initials: error?** Only a warning, because it is often accepted.
**Number of family members?** Shown for her to verify. We found no member-count eligibility rule, so we do not reject on it.
**Is Kannada OCR reliable?** Not fully. In our test it dropped a letter in a name, which is why every field is confirmed by a person.
**What if it is a system delay?** Complaint on 1902, keep the number; officers see the cluster and can escalate.

## Not built yet
Phone OTP, WhatsApp or IVR access, real government integration, full offline install, more schemes, encrypted database.
