"""Is it her problem, or is it happening to everyone like her?

For every month the person did not receive money, compare with "clean" peers in the
same taluk (documents and bank checks passed) and see how many also missed it.
"""
from .content import KNOWN_EVENTS, L

MIN_PEERS = 10          # below this we refuse to draw a conclusion
SYSTEM_RATIO = 0.60     # at or above: most similar people missed it too
MIXED_RATIO = 0.30


def classify(missed, total):
    if total < MIN_PEERS:
        return "not_enough_data"
    ratio = missed / total
    if ratio >= SYSTEM_RATIO:
        return "system"
    if ratio >= MIXED_RATIO:
        return "mixed"
    return "individual"


def is_system_gap(payments, peer_list):
    """True if every month this person missed was also missed by most clean peers (or is a reported gap)."""
    missed = [m for m, received in payments.items() if not received]
    known = {m for e in KNOWN_EVENTS for m in e["months"]}
    for month in missed:
        reported = [p[month] for p in peer_list if month in p]
        if month not in known and classify(sum(not r for r in reported), len(reported)) != "system":
            return False
    return bool(missed)


def analyse(payments, peer_payments, blocking):
    """payments: {month: bool}; peer_payments: list of {month: bool}; blocking: has document/bank errors."""
    months = []
    for month in sorted(payments):
        reported = [p[month] for p in peer_payments if month in p]
        missed = sum(1 for received in reported if not received)
        row = {"month": month, "received": payments[month], "peers": len(reported), "peers_missed": missed,
               "ratio": round(missed / len(reported), 2) if reported else None}
        if not payments[month]:
            row["class"] = classify(missed, len(reported))
            known = [e["note"] for e in KNOWN_EVENTS if month in e["months"]]
            if known:
                row["known"], row["class"] = known[0], "system"
        months.append(row)

    classes = {m["class"] for m in months if not m["received"]}
    if blocking:
        verdict = "fix_first"
    elif not months:
        verdict = "no_history"
    elif not classes:
        verdict = "receiving"
    elif not any(m["received"] for m in months) and classes != {"system"}:
        verdict = "never_received"
    elif "individual" in classes:
        verdict = "individual"
    elif classes == {"system"}:
        verdict = "system"
    elif classes == {"not_enough_data"}:
        verdict = "not_enough_data"
    else:
        verdict = "mixed"
    return {"verdict": verdict, "message": MESSAGES[verdict], "months": months,
            "min_peers": MIN_PEERS, "threshold": SYSTEM_RATIO}


MESSAGES = {
    "fix_first": {"title": L("First correct the problems listed below", "ಮೊದಲು ಕೆಳಗಿನ ಸಮಸ್ಯೆಗಳನ್ನು ಸರಿಪಡಿಸಿ"),
                  "action": L("These can stop your money. Correct them, then check again.", "ಇವು ನಿಮ್ಮ ಹಣ ನಿಲ್ಲಿಸಬಹುದು. ಸರಿಪಡಿಸಿ ಮತ್ತೆ ಪರಿಶೀಲಿಸಿ.")},
    "receiving": {"title": L("You are receiving the money", "ನಿಮಗೆ ಹಣ ಬರುತ್ತಿದೆ"),
                  "action": L("Nothing is missing in the months you told us.", "ನೀವು ತಿಳಿಸಿದ ತಿಂಗಳುಗಳಲ್ಲಿ ಯಾವುದೂ ಬಾಕಿ ಇಲ್ಲ.")},
    "no_history": {"title": L("Payment history not given", "ಹಣ ಬಂದ ವಿವರ ನೀಡಿಲ್ಲ"),
                   "action": L("Mark the months to check the pattern.", "ಮಾದರಿ ತಿಳಿಯಲು ತಿಂಗಳುಗಳನ್ನು ಗುರುತಿಸಿ.")},
    "system": {"title": L("This looks like a government or system delay, not your mistake", "ಇದು ನಿಮ್ಮ ತಪ್ಪಲ್ಲ, ಸರ್ಕಾರ ಅಥವಾ ವ್ಯವಸ್ಥೆಯ ವಿಳಂಬದಂತೆ ಕಾಣುತ್ತದೆ"),
               "action": L("Most people like you in your area also did not get these months. Register a complaint on 1902, keep the number, and check your passbook when payments restart. Do not pay any agent.",
                           "ನಿಮ್ಮ ಪ್ರದೇಶದಲ್ಲಿ ನಿಮ್ಮಂತಹ ಹೆಚ್ಚಿನವರಿಗೂ ಈ ತಿಂಗಳ ಹಣ ಬಂದಿಲ್ಲ. 1902ಕ್ಕೆ ದೂರು ನೀಡಿ, ದೂರು ಸಂಖ್ಯೆ ಇಟ್ಟುಕೊಳ್ಳಿ, ಹಣ ಮತ್ತೆ ಬರಲು ಆರಂಭವಾದಾಗ ಪಾಸ್‌ಬುಕ್ ನೋಡಿ. ಯಾವ ದಲ್ಲಾಳಿಗೂ ಹಣ ಕೊಡಬೇಡಿ.")},
    "individual": {"title": L("Others near you got the money, so something is wrong with your record", "ನಿಮ್ಮ ಹತ್ತಿರದವರಿಗೆ ಹಣ ಬಂದಿದೆ, ಆದ್ದರಿಂದ ನಿಮ್ಮ ದಾಖಲೆಯಲ್ಲಿ ಏನೋ ಸಮಸ್ಯೆ ಇದೆ"),
                   "action": L("Ask your bank whether the money came and whether NPCI mapping is correct. Then ask the CDPO office for the failure reason.",
                               "ಹಣ ಬಂದಿದೆಯೇ ಮತ್ತು ಎನ್‌ಪಿಸಿಐ ಮ್ಯಾಪಿಂಗ್ ಸರಿಯಿದೆಯೇ ಎಂದು ಬ್ಯಾಂಕ್‌ನಲ್ಲಿ ಕೇಳಿ. ನಂತರ ಸಿಡಿಪಿಒ ಕಚೇರಿಯಲ್ಲಿ ವಿಫಲವಾದ ಕಾರಣ ಕೇಳಿ.")},
    "never_received": {"title": L("You have not received any of these months", "ಈ ಯಾವ ತಿಂಗಳ ಹಣವೂ ನಿಮಗೆ ಬಂದಿಲ್ಲ"),
                       "action": L("Even if some months are delayed for many people, ask the CDPO office to confirm that your application is approved and linked to your bank.",
                                   "ಕೆಲವು ತಿಂಗಳು ಹಲವರಿಗೆ ವಿಳಂಬವಾಗಿದ್ದರೂ, ನಿಮ್ಮ ಅರ್ಜಿ ಅನುಮೋದನೆಯಾಗಿ ಬ್ಯಾಂಕ್‌ಗೆ ಜೋಡಣೆಯಾಗಿದೆಯೇ ಎಂದು ಸಿಡಿಪಿಒ ಕಚೇರಿಯಲ್ಲಿ ಖಚಿತಪಡಿಸಿ.")},
    "mixed": {"title": L("The reason is not clear yet", "ಕಾರಣ ಇನ್ನೂ ಸ್ಪಷ್ಟವಿಲ್ಲ"),
              "action": L("Some others also missed it. Register a complaint on 1902 and visit the CDPO office.", "ಕೆಲವರಿಗೂ ಬಂದಿಲ್ಲ. 1902ಕ್ಕೆ ದೂರು ನೀಡಿ ಮತ್ತು ಸಿಡಿಪಿಒ ಕಚೇರಿಗೆ ಭೇಟಿ ನೀಡಿ.")},
    "not_enough_data": {"title": L("Not enough people from your area to compare", "ಹೋಲಿಸಲು ನಿಮ್ಮ ಪ್ರದೇಶದ ಸಾಕಷ್ಟು ಜನರ ಮಾಹಿತಿ ಇಲ್ಲ"),
                        "action": L("We will not guess. Visit the CDPO office and register a complaint on 1902.", "ನಾವು ಊಹಿಸುವುದಿಲ್ಲ. ಸಿಡಿಪಿಒ ಕಚೇರಿಗೆ ಹೋಗಿ ಮತ್ತು 1902ಕ್ಕೆ ದೂರು ನೀಡಿ.")},
}
