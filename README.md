# Sarkaara-Connect

A bilingual, privacy-conscious help desk for citizens seeking assistance with Karnataka welfare and scholarship schemes.

[![Python](https://img.shields.io/badge/Python-3.9+-3776AB?logo=python&logoColor=white)](https://www.python.org)
[![Flask](https://img.shields.io/badge/Flask-3.0+-000000?logo=flask&logoColor=white)](https://flask.palletsprojects.com)
[![SQLite](https://img.shields.io/badge/SQLite-Data%20Store-003B57?logo=sqlite&logoColor=white)](https://sqlite.org)
[![Languages](https://img.shields.io/badge/English--Kannada-English%20%7C%20ಕನ್ನಡ-orange)](#)

## Overview

Sarkaara-Connect helps beneficiaries understand why a government scheme payment may be missing. It checks documents and eligibility, identifies likely mismatches, compares missed payments with comparable reporting data in the same taluk, and directs users to the appropriate office.

The project supports:

- **Gruha Lakshmi** — household benefit payment checks
- **SSP** — scholarship-related checks
- **NSP** — scholarship-related checks

> **Project theme:** Connectivity — connecting citizens with government services and public information.

## Key Features

- **English and Kannada interface**
- **Browser-based document OCR** for Aadhaar, ration cards, bank documents, marks cards, and income certificates
- **Determinable rule engine** — findings and verdicts are traceable rather than produced by an AI model
- **Name matching** across scripts and common Indian name variants
- **Payment-gap analysis** to distinguish a likely area-wide delay from an individual record problem
- **Officer dashboard** for Anganwadi, ward, and district-level views
- **CSV summaries** for authorized officers
- **Optional voice guidance** using browser speech or server-side text-to-speech
- **Privacy controls**, including short-lived consent, local image processing, ID masking, and optional case deletion
- **Offline checks** after the initial package setup

## How the Payment Analysis Works

For each month that a beneficiary marks as missed, Sarkaara-Connect compares the report against “clean” peer reports from the same district and taluk.

| Clean peer share that missed | Result |
|---|---|
| Fewer than 10 comparable reports | Not enough data; no guess |
| 60% or more | Likely system or government delay |
| 30%–59% | Reason unclear |
| Less than 30% | Likely an individual record or bank issue |

These thresholds are demonstration settings and require real-world calibration before production use.

## Privacy and Security

- Document consent is required before evaluation.
- Saving a case requires separate, optional consent.
- Uploaded images are processed in the browser and are not uploaded to the server.
- Full Aadhaar and account numbers are not stored.
- User-supplied numeric identifiers are masked before server processing.
- Ward and Anganwadi officers can see identifiable cases for their own ward only.
- District officers receive aggregate counts without names or phone numbers.
- Saved cases can be deleted using the secure deletion token shown after saving.
- Only synthetic demo records are used for the area-wide payment-gap demonstration.

## Technology Stack

| Area | Technology |
|---|---|
| Backend | Python 3.9+, Flask |
| Database | SQLite |
| Frontend | HTML, CSS, vanilla JavaScript |
| OCR | Browser-side Tesseract.js assets |
| Voice | Web Speech API or optional gTTS fallback |
| Testing | Python `unittest` |

## Project Structure

```text
Sarkaara-Connect/
├── app.py                 # Flask routes, APIs, privacy handling, and officer access
├── core/
│   ├── content.py         # Schemes, questions, locations, offices, and help content
│   ├── db.py              # SQLite schema and data access
│   ├── names.py           # Kannada transliteration and name matching
│   ├── peers.py           # Comparable-payment-gap analysis
│   ├── rules.py           # Document and eligibility rule engine
│   └── seed.py            # Synthetic demonstration data
├── static/                # Web interface, OCR, voice, styles, and dashboard assets
├── samples/               # Demonstration document images
├── tests/                 # Core and API unit tests
├── docs/                  # Project explanation and pitch notes
├── requirements.txt       # Python dependencies
├── run.sh                 # macOS/Linux launcher
├── run.bat                # Windows launcher
└── THIRD_PARTY.md         # Third-party component information
```

## Getting Started

### Prerequisites

- Python 3.9 or newer
- A modern browser such as Chrome or Edge
- Internet access only during initial dependency installation

### Windows

```bat
run.bat
```

### macOS or Linux

```sh
chmod +x run.sh
./run.sh
```

### Manual Setup

```sh
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python app.py
```

On Windows PowerShell, activate the environment with:

```powershell
.venv\Scripts\Activate.ps1
```

Open:

- Citizen interface: <http://127.0.0.1:5000>
- Officer dashboard: <http://127.0.0.1:5000/dashboard>

## Running the Demo

The application seeds synthetic records automatically on its first start.

1. Open the citizen interface.
2. Select **Gruha Lakshmi**.
3. Provide consent and select **Tumakuru / Sira / Ward 1**.
4. Upload the included example documents:
   - `lakshmamma_1_aadhaar.png`
   - `lakshmamma_2_ration_mismatch.png`
   - `lakshmamma_3_bank.png`
5. Answer the eligibility and account questions.
6. Mark recent months as received or missed.

A mismatch should direct the user to the relevant office. Using `lakshmamma_2_ration_correct_kannada.png` should demonstrate a corrected name and an area-wide delay path instead.

### Officer Demo Accounts

| Dashboard role | PIN | Scope |
|---|---:|---|
| Anganwadi head | `1111` | Tumakuru / Sira / Ward 1 |
| Ward head | `2222` | Tumakuru / Sira / Ward 1 |
| District officer | `3333` | Aggregate district-level view |

Demo PINs are for local demonstration only and must not be used in production.

## Configuration

Environment variables can customize server and demo behavior:

| Variable | Purpose | Default |
|---|---|---|
| `HOST` | Server listen address | `127.0.0.1` |
| `PORT` | Server port | `5000` |
| `HTTPS` | Enable Flask adhoc HTTPS | Disabled |
| `SAHAYA_DB` | SQLite database path | `data/sahaya.db` |
| `SAHAYA_DEMO` | Seed and include demo data | `1` |
| `SAHAYA_SECRET` | Flask session secret | Random per process |
| `SAHAYA_PIN_ANGANWADI` | Anganwadi demo PIN | `1111` |
| `SAHAYA_PIN_WARD` | Ward demo PIN | `2222` |
| `SAHAYA_PIN_DISTRICT` | District demo PIN | `3333` |

Example:

```sh
HOST=0.0.0.0 PORT=5000 python app.py
```

To enable HTTPS for phone or microphone testing:

```sh
pip install cryptography
echo 'Installed' >/dev/null
HOST=0.0.0.0 HTTPS=1 python app.py
```

Then open `https://<laptop-ip>:5000` on a device on the same network and accept the browser certificate warning.

## Optional Voice Support

The launcher scripts install `gTTS` automatically. The server voice fallback requires internet access and sends the requested text to Google's text-to-speech service.

If a Kannada voice is unavailable, browser speech synthesis or the server fallback can provide spoken guidance. Speech recognition may use the browser's voice recognition service.

## Database Reset

Delete the local SQLite database to reset saved cases and demo records:

```sh
rm -rf data/sahaya.db
```

On Windows:

```bat
rmdir /s /q data
```

## Tests

Run the test suite from the project root:

```sh
python -m unittest discover -s tests -v
```

The tests cover:

- Kannada and Latin name matching
- Rule-engine findings
- Peer-payment verdicts
- API consent and privacy behavior
- Dashboard scope and aggregation
- Case saving and deletion

## Limitations

- Peer statistics are synthetic; no government API or live scheme dataset is connected.
- The application cannot verify whether a document is genuine.
- It cannot retrieve real application or bank status.
- OCR accuracy varies, especially for handwriting and Kannada text.
- Reports are self-declared and may be incomplete or inaccurate.
- Built-in officer PINs and the Flask development server are unsuitable for public production deployment.
- Scheme rules require periodic review against official government sources and native-language validation.

## Editing Scheme Rules

Update `core/content.py` for scheme details, questions, locations, offices, help-lines, and public guidance.

Update `core/rules.py` for document and eligibility findings.

Update `core/peers.py` for peer-analysis thresholds and verdict messages.

## Documentation

- `docs/EXPLAIN.md` — implementation and architecture explanation
- `docs/PITCH.md` — project pitch and problem statement
- `THIRD_PARTY.md` — third-party components and assets

## Contributing

1. Fork the repository.
2. Create a focused feature branch.
3. Add or update tests for behavior changes.
4. Run the complete test suite.
5. Open a pull request with a clear description and screenshots where applicable.

## License

No license has been selected in the repository. All rights are reserved unless the maintainers add an explicit open-source license.

## Disclosure

This project was developed with assistance from an AI coding assistant. Third-party components and assets are documented in `THIRD_PARTY.md`.
