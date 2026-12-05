# Sarkaara-Connect: why is my scheme money not coming?
Theme: **Connectivity** (link between people and government). HackBites 4.0.

A help desk in Kannada and English for **Gruha Lakshmi**, **SSP** and **NSP** that
1. scans documents on the device,
2. finds mismatches and missing items,
3. says what to do and which office to visit,
4. compares missed payments with similar people in the taluk, and
5. gives Anganwadi, ward and district officers a live picture.

## Run it
Needs Python 3.9+.

- Windows: double-click `run.bat`
- Mac / Linux: `./run.sh`
- Manual: `pip install -r requirements.txt` then `python app.py`

Open http://127.0.0.1:5000 (use Chrome or Edge). The first run installs packages, so it needs internet. After that, scanning and checks work offline.
Demo data is created automatically on first start. To reset it, delete `data/sahaya.db`.

| Officer dashboard (`/dashboard`) | PIN | Sees |
|---|---|---|
| Anganwadi head | 1111 | Ward 1, Sira: cases, follow-up, assisted mode |
| Ward head | 2222 | Same ward |
| District officer | 3333 | Counts for all districts, no names |

**On a phone (same Wi-Fi):** `HOST=0.0.0.0 HTTPS=1 python app.py` after `pip install cryptography`, then open `https://<laptop-ip>:5000` and accept the warning. Windows: `set HOST=0.0.0.0` and `set HTTPS=1` first. Use only on a network you trust, and change the PINs (`SAHAYA_PIN_ANGANWADI`, `SAHAYA_PIN_WARD`, `SAHAYA_PIN_DISTRICT`).

## Demo story (use the sheets in `samples/`)
1. Choose Gruha Lakshmi, give consent, pick **Tumakuru / Sira / Ward 1**.
2. Upload `lakshmamma_1_aadhaar`, `lakshmamma_2_ration_mismatch`, `lakshmamma_3_bank`.
3. Answer: approved, resident yes, tax no, government job no, then yes to the rest.
4. Mark June to September 2026 as came, October and November as not come.
5. Result: **name mismatch** (Lakshmamma / K Lakshmi), go to the Food office.
6. Go back and change the ration name to `ಲಕ್ಷ್ಮಮ್ಮ` (the corrected card). Result: **likely system delay**.
7. Choose **Mysuru / Hunsur** instead. Result: **problem is in her own record**, check bank and CDPO.

## How the "system or me?" decision works
For each missed month: share of comparable people in the same taluk (no document errors, bank and approval confirmed) who also missed it.

| Share who missed | Verdict |
|---|---|
| fewer than 10 people reporting | not enough data, no guess |
| 60% or more | likely system or government delay |
| 30% to 59% | unclear |
| under 30% | likely her own record |

The thresholds are our design choice and need calibration with real data. Even for a system delay, the app tells her to register a complaint and keep the number.

## Privacy
- Consent is required before any check. Saving a case is a separate, optional consent.
- Photos are read in the browser and never uploaded.
- Only the last 4 digits of Aadhaar and account are asked for; long numbers are masked on the server.
- Officers see names only for their own ward. District view is counts only.
- A saved case can be deleted by the person from the result screen.

## Honest limitations
- **Peer data is synthetic.** There is no government API connected. The Tumakuru gap was created on purpose for the demo.
- Reports are self-declared and could be wrong or faked.
- Photo reading makes mistakes, more in Kannada and handwriting, so the person must confirm each field. The sample sheets are clean printed text; real cards are harder.
- It cannot verify that a document is genuine or look up real application status.
- Voice depends on the device. Without a Kannada voice, the optional gTTS fallback needs internet and sends the spoken text to Google. Voice answers use the browser's recognition service, which usually needs internet.
- Demo PINs and the built-in server are not for production.
- Rules were collected on 6 Dec 2026, largely from non-official websites. Verify with the CDPO office or official portals. Have a native speaker review the Kannada.

## Layout
    app.py            routes, privacy scrubbing, officer access
    core/names.py     name matching and Kannada transliteration
    core/rules.py     document and eligibility checks
    core/peers.py     system-delay analysis
    core/content.py   schemes, questions, offices (edit rules here)
    core/seed.py      synthetic demo data
    static/           web app, OCR, voice, dashboard
    tests/            python -m unittest
    docs/             code explanation and pitch notes

## Disclosure
Built with the help of an AI coding assistant (allowed by the rule book if the team can explain every part). Third-party components are listed in `THIRD_PARTY.md`.
