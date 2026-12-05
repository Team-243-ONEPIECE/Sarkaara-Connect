"""Document and eligibility checks. Each finding says what is wrong, what to do and where."""
import re
from datetime import date, datetime

from . import content
from .content import L
from .names import compare, has_kannada

SEVERITY_ORDER = {"error": 0, "warn": 1, "info": 2, "ok": 3}


def finding(code, severity, title, action=None, office=None, detail=""):
    """`title` and `action` are safe to read aloud; `detail` may contain names and stays on screen."""
    return {"code": code, "severity": severity, "title": title, "action": action, "office": office, "detail": detail}


def parse_date(value):
    for fmt in ("%Y-%m-%d", "%d/%m/%Y", "%d-%m-%Y"):
        try:
            return datetime.strptime(str(value).strip(), fmt).date()
        except ValueError:
            pass
    return None


def val(docs, doc, field):
    return str((docs.get(doc) or {}).get(field, "") or "").strip()


def present(docs, key):
    return any(str(v).strip() for v in (docs.get(key) or {}).values())


def check_required(scheme, docs):
    out = []
    for d in content.SCHEMES[scheme]["documents"]:
        t = d["title"]
        if d["required"] and not present(docs, d["key"]):
            out.append(finding("missing_" + d["key"], "error",
                               L(f"Document missing: {t['en']}", f"ದಾಖಲೆ ಇಲ್ಲ: {t['kn']}"),
                               L("Get this document and scan it.", "ಈ ದಾಖಲೆಯನ್ನು ಪಡೆದು ಸ್ಕ್ಯಾನ್ ಮಾಡಿ."), d["office"]))
        elif present(docs, d["key"]):
            empty = [f["label"] for f in d["fields"] if not val(docs, d["key"], f["key"])]
            if empty:
                out.append(finding("incomplete_" + d["key"], "warn",
                                   L(f"Some details not filled: {t['en']}", f"ಕೆಲವು ವಿವರ ತುಂಬಿಲ್ಲ: {t['kn']}"),
                                   L("Fill them so that we can check fully: " + ", ".join(e["en"] for e in empty),
                                     "ಪೂರ್ಣ ಪರಿಶೀಲನೆಗೆ ಇವನ್ನು ತುಂಬಿ: " + ", ".join(e["kn"] for e in empty))))
    return out


def check_name(code, ref_name, other_name, other_title, office):
    result = compare(ref_name, other_name)
    detail = f"Aadhaar: {ref_name}  |  {other_title['en']}: {other_name}"
    en, kn = other_title["en"], other_title["kn"]
    fix_en = f"Take Aadhaar and the {en} to this office and ask for name correction, so both show the same name."
    fix_kn = f"ಆಧಾರ್ ಮತ್ತು {kn} ತೆಗೆದುಕೊಂಡು ಈ ಕಚೇರಿಗೆ ಹೋಗಿ, ಎರಡರಲ್ಲೂ ಒಂದೇ ಹೆಸರು ಬರುವಂತೆ ತಿದ್ದುಪಡಿ ಮಾಡಿಸಿ."
    if result == "missing":
        return None
    if result != "exact" and has_kannada(other_name):
        detail += "  (Kannada text read from a photo can miss letters. Compare with the card. / ಫೋಟೋದಿಂದ ಓದಿದ ಕನ್ನಡದಲ್ಲಿ ಅಕ್ಷರ ತಪ್ಪಬಹುದು. ಕಾರ್ಡ್ ನೋಡಿ.)"
    if result == "exact":
        return finding(code, "ok", L(f"Name matches: Aadhaar and {en}", f"ಹೆಸರು ಹೊಂದುತ್ತದೆ: ಆಧಾರ್ ಮತ್ತು {kn}"), detail=detail)
    if result == "initials":
        return finding(code, "warn", L(f"Initial or surname differs: Aadhaar and {en}", f"ಇನಿಶಿಯಲ್ ಅಥವಾ ಉಪನಾಮ ಬೇರೆ ಇದೆ: ಆಧಾರ್ ಮತ್ತು {kn}"),
                       L("This is often accepted. If money still does not come, get the names made the same.",
                         "ಇದನ್ನು ಸಾಮಾನ್ಯವಾಗಿ ಒಪ್ಪುತ್ತಾರೆ. ಆದರೂ ಹಣ ಬರದಿದ್ದರೆ ಹೆಸರುಗಳನ್ನು ಒಂದೇ ರೀತಿ ಮಾಡಿಸಿ."), office, detail)
    titles = {
        "spelling": L(f"Spelling mistake in name: Aadhaar and {en}", f"ಹೆಸರಿನ ಕಾಗುಣಿತ ತಪ್ಪು: ಆಧಾರ್ ಮತ್ತು {kn}"),
        "variant": L(f"Name is written in two forms: Aadhaar and {en}", f"ಹೆಸರು ಎರಡು ರೂಪದಲ್ಲಿದೆ: ಆಧಾರ್ ಮತ್ತು {kn}"),
        "different": L(f"Names do not match: Aadhaar and {en}", f"ಹೆಸರುಗಳು ಹೊಂದುವುದಿಲ್ಲ: ಆಧಾರ್ ಮತ್ತು {kn}"),
    }
    return finding(code, "error", titles[result], L(fix_en, fix_kn), office, detail)


def check_bank(docs):
    out = []
    ifsc = val(docs, "bank", "ifsc").upper().replace(" ", "")
    if ifsc and not re.fullmatch(r"[A-Z]{4}0[A-Z0-9]{6}", ifsc):
        out.append(finding("ifsc", "warn", L("IFSC code looks wrong", "ಐಎಫ್‌ಎಸ್‌ಸಿ ಕೋಡ್ ತಪ್ಪಾಗಿರುವಂತಿದೆ"),
                           L("Check the code on your passbook or ask the bank.", "ಪಾಸ್‌ಬುಕ್‌ನಲ್ಲಿ ಕೋಡ್ ನೋಡಿ ಅಥವಾ ಬ್ಯಾಂಕ್‌ನಲ್ಲಿ ಕೇಳಿ."), "bank"))
    return out


def ask(answers, key, bad, code, title, action, office, severity="error"):
    """Turn a yes/no/unsure answer into a finding."""
    a = answers.get(key)
    if a == bad:
        return [finding(code, severity, title, action, office)]
    if a in (None, "", "unsure"):
        return [finding(code + "_unsure", "warn", L("Please confirm: " + title["en"], "ದಯವಿಟ್ಟು ಖಚಿತಪಡಿಸಿ: " + title["kn"]), action, office)]
    return []


def check_gruha_lakshmi(docs, answers):
    out = check_required("gruha_lakshmi", docs)
    name = val(docs, "aadhaar", "name")
    for doc, field, title, office in (
            ("ration", "head_name", L("Ration card", "ಪಡಿತರ ಚೀಟಿ"), "food"),
            ("bank", "name", L("Bank passbook", "ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್"), "bank")):
        f = check_name("name_" + doc, name, val(docs, doc, field), title, office)
        if f:
            out.append(f)

    head = val(docs, "ration", "head_gender")
    if head == "male":
        out.append(finding("head_male", "error", L("Head of family on ration card is a man", "ಪಡಿತರ ಚೀಟಿಯಲ್ಲಿ ಕುಟುಂಬದ ಮುಖ್ಯಸ್ಥರು ಪುರುಷರಾಗಿದ್ದಾರೆ"),
                           L("Apply to change the head of family to the woman on the ration card. Apply for Gruha Lakshmi after the change.",
                             "ಪಡಿತರ ಚೀಟಿಯಲ್ಲಿ ಮಹಿಳೆಯನ್ನು ಕುಟುಂಬದ ಮುಖ್ಯಸ್ಥೆಯಾಗಿ ಬದಲಿಸಲು ಅರ್ಜಿ ಹಾಕಿ. ಬದಲಾದ ನಂತರ ಗೃಹಲಕ್ಷ್ಮಿಗೆ ಅರ್ಜಿ ಹಾಕಿ."), "food"))
    elif head:
        out.append(finding("head_ok", "ok", L("Head of family on ration card is eligible", "ಪಡಿತರ ಚೀಟಿಯ ಕುಟುಂಬದ ಮುಖ್ಯಸ್ಥರು ಅರ್ಹರು")))
    members = val(docs, "ration", "members")
    if members.isdigit():
        n = int(members)
        if n < 1:
            out.append(finding("members", "warn", L("Number of family members looks wrong", "ಸದಸ್ಯರ ಸಂಖ್ಯೆ ತಪ್ಪಾಗಿರುವಂತಿದೆ"),
                               L("Check the ration card.", "ಪಡಿತರ ಚೀಟಿ ಪರಿಶೀಲಿಸಿ."), "food"))
        else:
            out.append(finding("members", "info", L(f"Family members on ration card: {n}", f"ಪಡಿತರ ಚೀಟಿಯಲ್ಲಿರುವ ಸದಸ್ಯರು: {n}"),
                               L("Make sure every name is correct. Only one woman in a family gets this benefit.",
                                 "ಎಲ್ಲಾ ಹೆಸರುಗಳು ಸರಿಯಾಗಿವೆಯೇ ನೋಡಿ. ಒಂದು ಕುಟುಂಬದಲ್ಲಿ ಒಬ್ಬ ಮಹಿಳೆಗೆ ಮಾತ್ರ ಈ ಸೌಲಭ್ಯ.")))
    if val(docs, "aadhaar", "gender") == "male":
        out.append(finding("applicant_male", "error", L("Aadhaar shows the applicant as male", "ಆಧಾರ್‌ನಲ್ಲಿ ಅರ್ಜಿದಾರರು ಪುರುಷ ಎಂದಿದೆ"),
                           L("If this is a mistake, correct it at the Aadhaar centre.", "ಇದು ತಪ್ಪಾಗಿದ್ದರೆ ಆಧಾರ್ ಕೇಂದ್ರದಲ್ಲಿ ತಿದ್ದುಪಡಿ ಮಾಡಿಸಿ."), "aadhaar"))
    out += check_bank(docs)

    status = answers.get("applied_status")
    if status == "pending":
        out.append(finding("app_pending", "error", L("Your application is not yet approved", "ನಿಮ್ಮ ಅರ್ಜಿ ಇನ್ನೂ ಅನುಮೋದನೆಯಾಗಿಲ್ಲ"),
                           L("Take your acknowledgement slip to the CDPO office and ask why it is pending.", "ಸ್ವೀಕೃತಿ ಚೀಟಿಯೊಂದಿಗೆ ಸಿಡಿಪಿಒ ಕಚೇರಿಗೆ ಹೋಗಿ ಬಾಕಿ ಇರುವ ಕಾರಣ ಕೇಳಿ."), "cdpo"))
    elif status == "rejected":
        out.append(finding("app_rejected", "error", L("Your application was rejected", "ನಿಮ್ಮ ಅರ್ಜಿ ತಿರಸ್ಕೃತವಾಗಿದೆ"),
                           L("Ask the CDPO office for the written reason, correct it and apply again.", "ಸಿಡಿಪಿಒ ಕಚೇರಿಯಲ್ಲಿ ಲಿಖಿತ ಕಾರಣ ಕೇಳಿ, ಸರಿಪಡಿಸಿ ಮತ್ತೆ ಅರ್ಜಿ ಹಾಕಿ."), "cdpo"))
    elif status in (None, "", "unsure"):
        out.append(finding("app_unsure", "warn", L("Check your application status", "ನಿಮ್ಮ ಅರ್ಜಿಯ ಸ್ಥಿತಿ ತಿಳಿದುಕೊಳ್ಳಿ"),
                           L("Ask at a Grama One or Karnataka One centre with your application number.", "ಅರ್ಜಿ ಸಂಖ್ಯೆಯೊಂದಿಗೆ ಗ್ರಾಮ ಒನ್ ಅಥವಾ ಕರ್ನಾಟಕ ಒನ್ ಕೇಂದ್ರದಲ್ಲಿ ಕೇಳಿ."), "oneCentre"))
    out += ask(answers, "resident", "no", "resident", L("Permanent residence in Karnataka is needed", "ಕರ್ನಾಟಕದ ಖಾಯಂ ನಿವಾಸ ಅಗತ್ಯ"),
               L("This scheme is only for residents of Karnataka.", "ಈ ಯೋಜನೆ ಕರ್ನಾಟಕದ ನಿವಾಸಿಗಳಿಗೆ ಮಾತ್ರ."), "cdpo")
    out += ask(answers, "tax", "yes", "tax", L("Income tax or GST payer in the family", "ಕುಟುಂಬದಲ್ಲಿ ಆದಾಯ ತೆರಿಗೆ ಅಥವಾ ಜಿಎಸ್‌ಟಿ ಪಾವತಿದಾರರು"),
               L("Such families are not eligible. If you are marked wrongly, take proof to the CDPO office.", "ಇಂತಹ ಕುಟುಂಬಗಳು ಅರ್ಹರಲ್ಲ. ತಪ್ಪಾಗಿ ಗುರುತಿಸಿದ್ದರೆ ಪುರಾವೆಯೊಂದಿಗೆ ಸಿಡಿಪಿಒ ಕಚೇರಿಗೆ ಹೋಗಿ."), "cdpo")
    out += ask(answers, "govt_job", "yes", "govt_job", L("Government employee or pensioner in the family", "ಕುಟುಂಬದಲ್ಲಿ ಸರ್ಕಾರಿ ನೌಕರರು ಅಥವಾ ಪಿಂಚಣಿದಾರರು"),
               L("This can affect eligibility. Confirm at the CDPO office.", "ಇದು ಅರ್ಹತೆಯ ಮೇಲೆ ಪರಿಣಾಮ ಬೀರಬಹುದು. ಸಿಡಿಪಿಒ ಕಚೇರಿಯಲ್ಲಿ ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ."), "cdpo", "warn")
    out += ask(answers, "npci", "no", "npci", L("Bank account is not linked to Aadhaar for DBT", "ಡಿಬಿಟಿಗಾಗಿ ಬ್ಯಾಂಕ್ ಖಾತೆಗೆ ಆಧಾರ್ ಜೋಡಣೆ ಆಗಿಲ್ಲ"),
               L("Ask your bank for Aadhaar seeding and NPCI mapping. Fill the bank's consent form.", "ಬ್ಯಾಂಕ್‌ನಲ್ಲಿ ಆಧಾರ್ ಸೀಡಿಂಗ್ ಮತ್ತು ಎನ್‌ಪಿಸಿಐ ಮ್ಯಾಪಿಂಗ್ ಮಾಡಿಸಿ. ಬ್ಯಾಂಕ್‌ನ ಒಪ್ಪಿಗೆ ನಮೂನೆ ತುಂಬಿ."), "bank")
    out += ask(answers, "account_active", "no", "account", L("Bank account is inactive or bank KYC is pending", "ಬ್ಯಾಂಕ್ ಖಾತೆ ನಿಷ್ಕ್ರಿಯ ಅಥವಾ ಕೆವೈಸಿ ಬಾಕಿ"),
               L("Submit KYC at your bank and make the account active.", "ಬ್ಯಾಂಕ್‌ನಲ್ಲಿ ಕೆವೈಸಿ ಸಲ್ಲಿಸಿ ಖಾತೆ ಚಾಲ್ತಿ ಮಾಡಿಸಿ."), "bank")
    out += ask(answers, "ekyc", "no", "ekyc", L("Ration card e-KYC is not done", "ಪಡಿತರ ಚೀಟಿ ಇ-ಕೆವೈಸಿ ಆಗಿಲ್ಲ"),
               L("Complete e-KYC with fingerprint at the ration shop or food office.", "ನ್ಯಾಯಬೆಲೆ ಅಂಗಡಿ ಅಥವಾ ಆಹಾರ ಕಚೇರಿಯಲ್ಲಿ ಬೆರಳಚ್ಚಿನೊಂದಿಗೆ ಇ-ಕೆವೈಸಿ ಮಾಡಿಸಿ."), "food")
    out += ask(answers, "reverify", "no", "reverify", L("Biometric or face re-verification is pending", "ಬಯೋಮೆಟ್ರಿಕ್ ಅಥವಾ ಮುಖ ಮರುಪರಿಶೀಲನೆ ಬಾಕಿ"),
               L("Ask your Anganwadi worker how and where to complete it.", "ಎಲ್ಲಿ ಮತ್ತು ಹೇಗೆ ಮಾಡಿಸಬೇಕೆಂದು ಅಂಗನವಾಡಿ ಕಾರ್ಯಕರ್ತೆಯನ್ನು ಕೇಳಿ."), "anganwadi", "warn")
    return out


def check_scholarship(scheme, docs, answers, today=None):
    today = today or date.today()
    out = check_required(scheme, docs)
    category = answers.get("category")
    if category and category != "general" and not present(docs, "caste"):
        out.append(finding("missing_caste", "error", L("Caste certificate is missing", "ಜಾತಿ ಪ್ರಮಾಣಪತ್ರ ಇಲ್ಲ"),
                           L("Apply for the certificate and note its RD number.", "ಪ್ರಮಾಣಪತ್ರಕ್ಕೆ ಅರ್ಜಿ ಹಾಕಿ, ಅದರ ಆರ್‌ಡಿ ಸಂಖ್ಯೆ ಬರೆದಿಡಿ."), "nadakacheri"))
    name = val(docs, "aadhaar", "name")
    others = (("marks", L("Marks card", "ಅಂಕಪಟ್ಟಿ"), "college"), ("bank", L("Bank passbook", "ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್"), "bank"),
              ("income", L("Income certificate", "ಆದಾಯ ಪ್ರಮಾಣಪತ್ರ"), "nadakacheri"), ("caste", L("Caste certificate", "ಜಾತಿ ಪ್ರಮಾಣಪತ್ರ"), "nadakacheri"),
              ("study", L("Study certificate", "ವ್ಯಾಸಂಗ ಪ್ರಮಾಣಪತ್ರ"), "college"))
    for doc, title, office in others:
        other = val(docs, doc, "name")
        # An income certificate may be in a parent's name, so a different name there is only a warning.
        f = check_name("name_" + doc, name, other, title, office)
        if f and doc == "income" and f["severity"] == "error":
            f.update(severity="warn", action=L("If this certificate is in a parent's name this is normal. Otherwise correct it.",
                                               "ಇದು ತಂದೆ ಅಥವಾ ತಾಯಿಯ ಹೆಸರಿನಲ್ಲಿದ್ದರೆ ಸರಿ. ಇಲ್ಲದಿದ್ದರೆ ತಿದ್ದುಪಡಿ ಮಾಡಿಸಿ."))
        if f:
            out.append(f)
    a, m = parse_date(val(docs, "aadhaar", "dob")), parse_date(val(docs, "marks", "dob"))
    if a and m and a != m:
        out.append(finding("dob", "error", L("Date of birth differs between Aadhaar and marks card", "ಆಧಾರ್ ಮತ್ತು ಅಂಕಪಟ್ಟಿಯಲ್ಲಿ ಹುಟ್ಟಿದ ದಿನಾಂಕ ಬೇರೆ ಇದೆ"),
                           L("Correct the wrong one. School records are usually used as proof.", "ತಪ್ಪಾಗಿರುವುದನ್ನು ತಿದ್ದುಪಡಿ ಮಾಡಿಸಿ. ಸಾಮಾನ್ಯವಾಗಿ ಶಾಲಾ ದಾಖಲೆ ಪುರಾವೆಯಾಗುತ್ತದೆ."), "aadhaar",
                           f"Aadhaar: {a:%d-%m-%Y}  |  Marks card: {m:%d-%m-%Y}"))
    for doc, title in (("income", L("income certificate", "ಆದಾಯ ಪ್ರಮಾಣಪತ್ರ")), ("caste", L("caste certificate", "ಜಾತಿ ಪ್ರಮಾಣಪತ್ರ"))):
        rd = val(docs, doc, "rd_number").upper().replace(" ", "")
        if rd and not re.fullmatch(r"RD\d{8,16}", rd):
            out.append(finding("rd_" + doc, "warn", L(f"RD number looks wrong on {title['en']}", f"{title['kn']}ದ ಆರ್‌ಡಿ ಸಂಖ್ಯೆ ತಪ್ಪಾಗಿರುವಂತಿದೆ"),
                               L("Type it again exactly. It starts with RD.", "ಮತ್ತೆ ಸರಿಯಾಗಿ ಟೈಪ್ ಮಾಡಿ. ಇದು RD ಯಿಂದ ಆರಂಭವಾಗುತ್ತದೆ."), "nadakacheri"))
    issued = parse_date(val(docs, "income", "issue_date"))
    if issued and (today - issued).days > 365 * 5:
        out.append(finding("income_old", "warn", L("Income certificate is very old", "ಆದಾಯ ಪ್ರಮಾಣಪತ್ರ ತುಂಬಾ ಹಳೆಯದು"),
                           L("Check that it is still valid, or apply for a new one.", "ಇನ್ನೂ ಮಾನ್ಯವಾಗಿದೆಯೇ ನೋಡಿ, ಇಲ್ಲದಿದ್ದರೆ ಹೊಸದಕ್ಕೆ ಅರ್ಜಿ ಹಾಕಿ."), "nadakacheri"))
    income = val(docs, "income", "annual_income")
    if income:
        out.append(finding("income_limit", "info", L("Check the income limit for your scholarship", "ನಿಮ್ಮ ವಿದ್ಯಾರ್ಥಿವೇತನದ ಆದಾಯ ಮಿತಿ ಪರಿಶೀಲಿಸಿ"),
                           L("Each department and scheme has its own limit and last date. Confirm both on the portal before you apply.",
                             "ಪ್ರತಿ ಇಲಾಖೆ ಮತ್ತು ಯೋಜನೆಗೆ ಬೇರೆ ಆದಾಯ ಮಿತಿ ಮತ್ತು ಕೊನೆಯ ದಿನಾಂಕ ಇದೆ. ಅರ್ಜಿಗೆ ಮೊದಲು ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಖಚಿತಪಡಿಸಿ."), "college"))
    out += check_bank(docs)
    out += ask(answers, "npci", "no", "npci", L("Bank account is not linked to Aadhaar for DBT", "ಡಿಬಿಟಿಗಾಗಿ ಬ್ಯಾಂಕ್ ಖಾತೆಗೆ ಆಧಾರ್ ಜೋಡಣೆ ಆಗಿಲ್ಲ"),
               L("Ask your bank for Aadhaar seeding and NPCI mapping.", "ಬ್ಯಾಂಕ್‌ನಲ್ಲಿ ಆಧಾರ್ ಸೀಡಿಂಗ್ ಮತ್ತು ಎನ್‌ಪಿಸಿಐ ಮ್ಯಾಪಿಂಗ್ ಮಾಡಿಸಿ."), "bank")
    if scheme == "nsp":
        out += ask(answers, "otr", "no", "otr", L("NSP One Time Registration (OTR) is not done", "ಎನ್‌ಎಸ್‌ಪಿ ಒಟಿಆರ್ ನೋಂದಣಿ ಆಗಿಲ್ಲ"),
                   L("Install the NSP OTR app and Aadhaar FaceRD app, unlock Aadhaar biometrics and complete face authentication.",
                     "ಎನ್‌ಎಸ್‌ಪಿ ಒಟಿಆರ್ ಮತ್ತು ಆಧಾರ್ ಫೇಸ್‌ಆರ್‌ಡಿ ಆ್ಯಪ್ ಹಾಕಿ, ಆಧಾರ್ ಬಯೋಮೆಟ್ರಿಕ್ ಅನ್‌ಲಾಕ್ ಮಾಡಿ ಮುಖ ದೃಢೀಕರಣ ಮಾಡಿ."), "college")
    if answers.get("hostel") == "yes" and scheme == "ssp":
        out.append(finding("hostel", "info", L("Hostel students: hostel registration is needed", "ಹಾಸ್ಟೆಲ್ ವಿದ್ಯಾರ್ಥಿಗಳು: ಹಾಸ್ಟೆಲ್ ನೋಂದಣಿ ಅಗತ್ಯ"),
                           L("Ask your hostel warden to confirm your registration.", "ನಿಮ್ಮ ನೋಂದಣಿಯನ್ನು ಹಾಸ್ಟೆಲ್ ವಾರ್ಡನ್ ಬಳಿ ಖಚಿತಪಡಿಸಿ."), "college"))
    return out


def evaluate(scheme, docs, answers):
    found = check_gruha_lakshmi(docs, answers) if scheme == "gruha_lakshmi" else check_scholarship(scheme, docs, answers)
    return sorted(found, key=lambda f: SEVERITY_ORDER[f["severity"]])


def recommended_documents(scheme, answers):
    docs = content.SCHEMES[scheme]["documents"]
    if scheme != "gruha_lakshmi" and answers.get("category") == "general":
        return [d for d in docs if d["key"] != "caste"]
    return docs
