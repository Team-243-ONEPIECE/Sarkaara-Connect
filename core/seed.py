"""Create SYNTHETIC demonstration records. None of these are real people or real statistics.

The demo deliberately contains an area-wide payment gap in Tumakuru district so that the
"system delay" path can be shown. Run:  python -m core.seed
"""
import random
from datetime import date

from . import db
from .content import LOCATIONS, WARDS


def recent_months(n=6, today=None):
    today = today or date.today()
    y, m, out = today.year, today.month, []
    for _ in range(n):
        m -= 1
        if m == 0:
            y, m = y - 1, 12
        out.append(f"{y}-{m:02d}")
    return out[::-1]


def seed(con, rng_seed=7, per_ward=14):
    rng = random.Random(rng_seed)
    con.execute("DELETE FROM cases WHERE synthetic=1")
    months, n = recent_months(), 0
    for district, taluks in LOCATIONS.items():
        for taluk in taluks:
            for ward in WARDS:
                for _ in range(per_ward):
                    n += 1
                    scheme = "gruha_lakshmi" if rng.random() < 0.85 else rng.choice(["ssp", "nsp"])
                    problem = None
                    if rng.random() < 0.16:
                        problem = rng.choice(["name_ration", "npci", "ekyc", "head_male", "name_bank", "account"]
                                             if scheme == "gruha_lakshmi" else ["missing_income", "npci", "name_marks", "dob"])
                    payments = {}
                    if scheme == "gruha_lakshmi":
                        for i, month in enumerate(months):
                            gap = district == "Tumakuru" and i >= len(months) - 2
                            p_miss = 0.97 if problem else (0.85 if gap else 0.04)
                            payments[month] = rng.random() >= p_miss
                    missed = any(not v for v in payments.values())
                    outcome = "document_issue" if problem else ("payment_gap" if missed else "ok")
                    db.insert(con, ref=f"DEMO-{n:05d}", delete_token="demo", scheme=scheme, district=district, taluk=taluk,
                              ward=ward, name=f"Demo person {n}", phone="", outcome=outcome,
                              issues=[problem] if problem else [], payments=payments, clean=0 if problem else 1, synthetic=1)
    con.commit()
    return n


if __name__ == "__main__":
    connection = db.connect()
    print(f"Seeded {seed(connection)} synthetic records into {db.DB_PATH}")
