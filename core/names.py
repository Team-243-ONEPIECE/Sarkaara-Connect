"""Compare the same person's name as written on different documents.

Handles initials ("K Lakshmi"), honorifics ("Smt."), spelling variants
("Laxmi"), suffix variants ("Lakshmi" / "Lakshmamma") and Kannada script.
"""
import re

# ---- Kannada script -> rough Latin transliteration --------------------------
_VOWELS = dict(zip("ಅಆಇಈಉಊಋಎಏಐಒಓಔ",
                   ["a", "aa", "i", "ee", "u", "oo", "ru", "e", "e", "ai", "o", "o", "au"]))
_SIGNS = dict(zip("ಾಿೀುೂೃೆೇೈೊೋೌ",
                  ["aa", "i", "ee", "u", "oo", "ru", "e", "e", "ai", "o", "o", "au"]))
_CONS = dict(zip("ಕಖಗಘಙಚಛಜಝಞಟಠಡಢಣತಥದಧನಪಫಬಭಮಯರಱಲವಶಷಸಹಳೞ",
                 ["k", "kh", "g", "gh", "n", "ch", "chh", "j", "jh", "n", "t", "th", "d", "dh", "n",
                  "t", "th", "d", "dh", "n", "p", "ph", "b", "bh", "m", "y", "r", "r", "l", "v",
                  "sh", "sh", "s", "h", "l", "l"]))


def has_kannada(text):
    return any("ಀ" <= c <= "೿" for c in text or "")


def transliterate(text):
    out, pending = [], False          # pending = consonant waiting for its vowel
    for ch in text or "":
        if ch in _CONS:
            if pending:
                out.append("a")
            out.append(_CONS[ch])
            pending = True
        elif ch in _SIGNS:
            out.append(_SIGNS[ch])
            pending = False
        elif ch == "್":          # virama: suppress the inherent vowel
            pending = False
        else:
            if pending:
                out.append("a")
                pending = False
            if ch in _VOWELS:
                out.append(_VOWELS[ch])
            elif ch == "ಂ":      # anusvara
                out.append("m")
            elif not "ಀ" <= ch <= "೿":
                out.append(ch)
    if pending:
        out.append("a")
    return "".join(out)


# ---- comparison -------------------------------------------------------------
TITLES = {"smt", "shrimati", "srimati", "sri", "shri", "shree", "kum", "kumari", "mrs", "ms", "mr", "dr",
          "shreemati", "shrimathi", "srimathi"}
SUFFIXES = ("amma", "ama", "akka", "avva", "devi", "bai")


def tokens(name):
    name = transliterate(name).lower()
    return [t for t in re.sub(r"[^a-z]+", " ", name).split() if t not in TITLES]


def skeleton(word):
    """Collapse common Indian-English spelling differences."""
    for a, b in (("x", "ksh"), ("ksh", "ks"), ("aa", "a"), ("ee", "i"), ("oo", "u"), ("w", "v"),
                 ("sh", "s"), ("th", "t"), ("dh", "d"), ("bh", "b"), ("ph", "f")):
        word = word.replace(a, b)
    return re.sub(r"(.)\1+", r"\1", word)


def stem(word):
    for suffix in SUFFIXES:
        if word.endswith(suffix) and len(word) - len(suffix) >= 3:
            word = word[: -len(suffix)]
            break
    return skeleton(word).rstrip("aiy")


def distance(a, b):
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        cur = [i]
        for j, cb in enumerate(b, 1):
            cur.append(min(prev[j] + 1, cur[-1] + 1, prev[j - 1] + (ca != cb)))
        prev = cur
    return prev[-1]


def compare(a, b):
    """Return one of: exact, initials, spelling, variant, different, missing."""
    ta, tb = tokens(a), tokens(b)
    if not ta or not tb:
        return "missing"
    if ta == tb:
        return "exact"
    wa = sorted(t for t in ta if len(t) > 1) or sorted(ta)
    wb = sorted(t for t in tb if len(t) > 1) or sorted(tb)
    cross_script = has_kannada(a) != has_kannada(b)
    if wa == wb:
        return "initials"
    # Treat the shorter list as the given name(s); extra surname/husband name is an "initials" case.
    short, long_ = (wa, wb) if len(wa) <= len(wb) else (wb, wa)
    if all(w in long_ for w in short):
        return "initials"
    for fn, verdict in ((skeleton, "spelling"), (stem, "variant")):
        s, l = [fn(w) for w in short], [fn(w) for w in long_]
        if all(w in l for w in s):
            if verdict == "spelling" and cross_script:
                return "exact" if len(short) == len(long_) and len(ta) == len(tb) else "initials"
            return verdict
    ja, jb = skeleton("".join(wa)), skeleton("".join(wb))
    if min(len(ja), len(jb)) >= 4 and distance(ja, jb) <= 2:
        return "spelling"
    return "different"
