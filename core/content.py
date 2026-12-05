"""All beneficiary-facing configuration: schemes, documents, questions, offices.

Bilingual values are written as {"en": ..., "kn": ...}.
Scheme rules change. Re-check them against the official portal before real use.
"""


def L(en, kn):
    return {"en": en, "kn": kn}


RULES_CHECKED_ON = "2026-12-06"

OFFICES = {
    "cdpo": {"name": L("CDPO Office (Women and Child Development), your taluk",
                       "ಸಿಡಿಪಿಒ ಕಚೇರಿ (ಮಹಿಳಾ ಮತ್ತು ಮಕ್ಕಳ ಅಭಿವೃದ್ಧಿ ಇಲಾಖೆ), ನಿಮ್ಮ ತಾಲ್ಲೂಕು"),
             "query": "CDPO office Women and Child Development"},
    "anganwadi": {"name": L("Your Anganwadi centre", "ನಿಮ್ಮ ಅಂಗನವಾಡಿ ಕೇಂದ್ರ"), "query": "Anganwadi centre"},
    "oneCentre": {"name": L("Grama One / Karnataka One / Bangalore One centre",
                            "ಗ್ರಾಮ ಒನ್ / ಕರ್ನಾಟಕ ಒನ್ / ಬೆಂಗಳೂರು ಒನ್ ಕೇಂದ್ರ"), "query": "Karnataka One Grama One centre"},
    "food": {"name": L("Food and Civil Supplies office (ration card)", "ಆಹಾರ ಮತ್ತು ನಾಗರಿಕ ಸರಬರಾಜು ಕಚೇರಿ (ಪಡಿತರ ಚೀಟಿ)"),
             "query": "Food and Civil Supplies office"},
    "aadhaar": {"name": L("Aadhaar Seva Kendra", "ಆಧಾರ್ ಸೇವಾ ಕೇಂದ್ರ"), "query": "Aadhaar Seva Kendra"},
    "bank": {"name": L("Your bank branch", "ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ಶಾಖೆ"), "query": "bank branch"},
    "nadakacheri": {"name": L("Nadakacheri / Atalji Janasnehi Kendra (income and caste certificate)",
                              "ನಾಡಕಚೇರಿ / ಅಟಲ್‌ಜಿ ಜನಸ್ನೇಹಿ ಕೇಂದ್ರ (ಆದಾಯ ಮತ್ತು ಜಾತಿ ಪ್ರಮಾಣಪತ್ರ)"),
                    "query": "Nadakacheri Atalji Janasnehi Kendra"},
    "college": {"name": L("Your school or college scholarship officer", "ನಿಮ್ಮ ಶಾಲೆ ಅಥವಾ ಕಾಲೇಜಿನ ವಿದ್ಯಾರ್ಥಿವೇತನ ಅಧಿಕಾರಿ"),
                "query": ""},
}

HELPLINES = [
    {"number": "1902", "label": L("Karnataka government grievance helpline", "ಕರ್ನಾಟಕ ಸರ್ಕಾರದ ಕುಂದುಕೊರತೆ ಸಹಾಯವಾಣಿ")},
    {"number": "181", "label": L("Women's helpline", "ಮಹಿಳಾ ಸಹಾಯವಾಣಿ")},
]

# Publicly reported gaps that are not caused by the individual beneficiary.
KNOWN_EVENTS = [
    {"scheme": "gruha_lakshmi", "months": ["2025-02", "2025-03"],
     "note": L("Instalments for February and March 2025 are reported as pending state-wide and are the subject of a High Court petition.",
               "ಫೆಬ್ರವರಿ ಮತ್ತು ಮಾರ್ಚ್ 2025ರ ಕಂತುಗಳು ರಾಜ್ಯಾದ್ಯಂತ ಬಾಕಿ ಇವೆ ಎಂದು ವರದಿಯಾಗಿದೆ ಮತ್ತು ಹೈಕೋರ್ಟ್‌ನಲ್ಲಿ ಅರ್ಜಿ ಇದೆ."),
     "source": "https://organiser.org/2026/12/04/430580/bharat/karnataka/rs-5000-crore-gruha-lakshmi-dues-congress-exposed-over-rs-2000-promise-as-ashoka-slams-govt-of-betraying-women"}
]


def F(key, en, kn, kind="text", options=None):
    f = {"key": key, "label": L(en, kn), "type": kind}
    if options:
        f["options"] = options
    return f


NAME = F("name", "Name exactly as written", "ದಾಖಲೆಯಲ್ಲಿರುವಂತೆ ಹೆಸರು")
DOB = F("dob", "Date of birth", "ಹುಟ್ಟಿದ ದಿನಾಂಕ", "date")
YES = L("Yes", "ಹೌದು")
NO = L("No", "ಇಲ್ಲ")
UNSURE = L("Not sure", "ಗೊತ್ತಿಲ್ಲ")


def opts(*pairs):
    return [{"value": v, "label": l} for v, l in pairs]


GENDER = F("gender", "Gender", "ಲಿಂಗ", "select",
           opts(("female", L("Female", "ಮಹಿಳೆ")), ("male", L("Male", "ಪುರುಷ")), ("other", L("Transgender / other", "ತೃತೀಯ ಲಿಂಗಿ / ಇತರೆ"))))

BANK_FIELDS = [NAME, F("account_last4", "Account number (last 4 digits only)", "ಖಾತೆ ಸಂಖ್ಯೆ (ಕೊನೆಯ 4 ಅಂಕಿ ಮಾತ್ರ)"),
               F("ifsc", "IFSC code", "ಐಎಫ್‌ಎಸ್‌ಸಿ ಕೋಡ್")]


def D(key, en, kn, fields, required=True, office="oneCentre"):
    return {"key": key, "title": L(en, kn), "fields": fields, "required": required, "office": office}


def Q(key, en, kn, options=None):
    return {"key": key, "text": L(en, kn), "options": options or opts(("yes", YES), ("no", NO), ("unsure", UNSURE))}


SCHEMES = {
    "gruha_lakshmi": {
        "title": L("Gruha Lakshmi (₹2,000 every month)", "ಗೃಹಲಕ್ಷ್ಮಿ (ಪ್ರತಿ ತಿಂಗಳು ₹2,000)"),
        "icon": "👩",
        "documents": [
            D("aadhaar", "Your Aadhaar card", "ನಿಮ್ಮ ಆಧಾರ್ ಕಾರ್ಡ್",
              [NAME, DOB, GENDER, F("aadhaar_last4", "Aadhaar (last 4 digits only)", "ಆಧಾರ್ (ಕೊನೆಯ 4 ಅಂಕಿ ಮಾತ್ರ)")], office="aadhaar"),
            D("ration", "Ration card", "ಪಡಿತರ ಚೀಟಿ",
              [F("head_name", "Name of head of family", "ಕುಟುಂಬದ ಮುಖ್ಯಸ್ಥರ ಹೆಸರು"),
               F("head_gender", "Gender of head", "ಮುಖ್ಯಸ್ಥರ ಲಿಂಗ", "select", GENDER["options"]),
               F("members", "Number of family members", "ಕುಟುಂಬದ ಸದಸ್ಯರ ಸಂಖ್ಯೆ", "number"),
               F("card_type", "Card type", "ಕಾರ್ಡ್ ಪ್ರಕಾರ", "select",
                 opts(("AAY", L("AAY (Antyodaya)", "ಅಂತ್ಯೋದಯ")), ("BPL", L("BPL", "ಬಿಪಿಎಲ್")), ("APL", L("APL", "ಎಪಿಎಲ್"))))],
              office="food"),
            D("bank", "Bank passbook (first page)", "ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್ (ಮೊದಲ ಪುಟ)", BANK_FIELDS, office="bank"),
            D("husband", "Husband's Aadhaar (if married)", "ಪತಿಯ ಆಧಾರ್ (ವಿವಾಹಿತರಾಗಿದ್ದರೆ)", [NAME], required=False, office="aadhaar"),
        ],
        "questions": [
            Q("applied_status", "What is the status of your application?", "ನಿಮ್ಮ ಅರ್ಜಿಯ ಸ್ಥಿತಿ ಏನು?",
              opts(("approved", L("Approved", "ಅನುಮೋದನೆಯಾಗಿದೆ")), ("pending", L("Pending", "ಬಾಕಿ ಇದೆ")),
                   ("rejected", L("Rejected", "ತಿರಸ್ಕೃತವಾಗಿದೆ")), ("unsure", UNSURE))),
            Q("resident", "Do you live permanently in Karnataka?", "ನೀವು ಕರ್ನಾಟಕದ ಖಾಯಂ ನಿವಾಸಿಯೇ?"),
            Q("tax", "Do you or your husband pay income tax or file GST returns?", "ನೀವು ಅಥವಾ ನಿಮ್ಮ ಪತಿ ಆದಾಯ ತೆರಿಗೆ ಕಟ್ಟುತ್ತೀರಾ ಅಥವಾ ಜಿಎಸ್‌ಟಿ ರಿಟರ್ನ್ಸ್ ಸಲ್ಲಿಸುತ್ತೀರಾ?"),
            Q("govt_job", "Is anyone in your family a government employee or government pensioner?", "ನಿಮ್ಮ ಕುಟುಂಬದಲ್ಲಿ ಯಾರಾದರೂ ಸರ್ಕಾರಿ ನೌಕರರು ಅಥವಾ ಸರ್ಕಾರಿ ಪಿಂಚಣಿದಾರರೇ?"),
            Q("npci", "Is your bank account linked to Aadhaar for government money (NPCI / DBT seeding)?", "ಸರ್ಕಾರಿ ಹಣ ಬರಲು ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ಖಾತೆಗೆ ಆಧಾರ್ ಜೋಡಣೆ (ಎನ್‌ಪಿಸಿಐ / ಡಿಬಿಟಿ) ಆಗಿದೆಯೇ?"),
            Q("account_active", "Is your bank account working, with bank KYC up to date?", "ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ಖಾತೆ ಚಾಲ್ತಿಯಲ್ಲಿದೆಯೇ ಮತ್ತು ಬ್ಯಾಂಕ್ ಕೆವೈಸಿ ಆಗಿದೆಯೇ?"),
            Q("ekyc", "Is your ration card e-KYC completed?", "ನಿಮ್ಮ ಪಡಿತರ ಚೀಟಿಯ ಇ-ಕೆವೈಸಿ ಆಗಿದೆಯೇ?"),
            Q("reverify", "Have you completed Gruha Lakshmi biometric or face re-verification, if you were asked to?", "ಕೇಳಿದ್ದರೆ, ಗೃಹಲಕ್ಷ್ಮಿ ಬಯೋಮೆಟ್ರಿಕ್ ಅಥವಾ ಮುಖ ಮರುಪರಿಶೀಲನೆ ಮಾಡಿಸಿದ್ದೀರಾ?"),
        ],
    },
}

_STUDENT_DOCS = [
    D("aadhaar", "Student's Aadhaar card", "ವಿದ್ಯಾರ್ಥಿಯ ಆಧಾರ್ ಕಾರ್ಡ್", [NAME, DOB, GENDER], office="aadhaar"),
    D("marks", "Previous marks card", "ಹಿಂದಿನ ಅಂಕಪಟ್ಟಿ", [NAME, DOB, F("percentage", "Percentage", "ಶೇಕಡಾವಾರು", "number")], office="college"),
    D("bank", "Student's bank passbook", "ವಿದ್ಯಾರ್ಥಿಯ ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್", BANK_FIELDS, office="bank"),
    D("income", "Income certificate", "ಆದಾಯ ಪ್ರಮಾಣಪತ್ರ",
      [NAME, F("rd_number", "RD number", "ಆರ್‌ಡಿ ಸಂಖ್ಯೆ"), F("annual_income", "Yearly family income (₹)", "ಕುಟುಂಬದ ವಾರ್ಷಿಕ ಆದಾಯ (₹)", "number"),
       F("issue_date", "Date issued", "ನೀಡಿದ ದಿನಾಂಕ", "date")], office="nadakacheri"),
    D("caste", "Caste certificate (not needed for General)", "ಜಾತಿ ಪ್ರಮಾಣಪತ್ರ (ಸಾಮಾನ್ಯ ವರ್ಗಕ್ಕೆ ಬೇಡ)",
      [NAME, F("rd_number", "RD number", "ಆರ್‌ಡಿ ಸಂಖ್ಯೆ")], required=False, office="nadakacheri"),
    D("study", "Study / bonafide certificate or fee receipt", "ವ್ಯಾಸಂಗ ಪ್ರಮಾಣಪತ್ರ ಅಥವಾ ಶುಲ್ಕ ರಸೀದಿ", [NAME], office="college"),
]

_STUDENT_QS = [
    Q("category", "Which category are you?", "ನೀವು ಯಾವ ವರ್ಗ?",
      opts(("sc_st", L("SC / ST", "ಎಸ್‌ಸಿ / ಎಸ್‌ಟಿ")), ("obc", L("Backward Class", "ಹಿಂದುಳಿದ ವರ್ಗ")),
           ("minority", L("Minority", "ಅಲ್ಪಸಂಖ್ಯಾತ")), ("general", L("General", "ಸಾಮಾನ್ಯ")))),
    Q("npci", "Is your bank account linked to Aadhaar for government money (NPCI / DBT seeding)?", "ಸರ್ಕಾರಿ ಹಣ ಬರಲು ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ಖಾತೆಗೆ ಆಧಾರ್ ಜೋಡಣೆ ಆಗಿದೆಯೇ?"),
    Q("hostel", "Do you stay in a hostel?", "ನೀವು ಹಾಸ್ಟೆಲ್‌ನಲ್ಲಿದ್ದೀರಾ?"),
]

SCHEMES["ssp"] = {
    "title": L("SSP: Karnataka State Scholarship", "ಎಸ್‌ಎಸ್‌ಪಿ: ಕರ್ನಾಟಕ ರಾಜ್ಯ ವಿದ್ಯಾರ್ಥಿವೇತನ"), "icon": "🎓",
    "documents": _STUDENT_DOCS,
    "questions": [Q("level", "Which class are you in?", "ನೀವು ಯಾವ ತರಗತಿಯಲ್ಲಿದ್ದೀರಿ?",
                    opts(("pre", L("Class 1 to 10", "1 ರಿಂದ 10ನೇ ತರಗತಿ")), ("post", L("PUC / Diploma / Degree or higher", "ಪಿಯುಸಿ / ಡಿಪ್ಲೊಮಾ / ಪದವಿ ಅಥವಾ ಹೆಚ್ಚು")))),
                  *_STUDENT_QS],
}
SCHEMES["nsp"] = {
    "title": L("NSP: National Scholarship Portal", "ಎನ್‌ಎಸ್‌ಪಿ: ರಾಷ್ಟ್ರೀಯ ವಿದ್ಯಾರ್ಥಿವೇತನ ಪೋರ್ಟಲ್"), "icon": "🇮🇳",
    "documents": _STUDENT_DOCS,
    "questions": [Q("otr", "Do you have your 14-digit NSP One Time Registration (OTR) number?", "ನಿಮ್ಮ ಬಳಿ 14 ಅಂಕಿಯ ಎನ್‌ಎಸ್‌ಪಿ ಒಟಿಆರ್ ಸಂಖ್ಯೆ ಇದೆಯೇ?"),
                  *_STUDENT_QS],
}

LOCATIONS = {
    "Bengaluru Urban": ["Bengaluru South", "Bengaluru North", "Anekal"],
    "Mysuru": ["Mysuru", "Nanjangud", "Hunsur"],
    "Tumakuru": ["Tumakuru", "Sira", "Tiptur"],
    "Belagavi": ["Belagavi", "Gokak", "Athani"],
    "Kalaburagi": ["Kalaburagi", "Sedam", "Chittapur"],
}
WARDS = ["Ward 1", "Ward 2", "Ward 3", "Ward 4"]
