import os
import tempfile
import unittest

from core import db, peers, rules
from core.names import compare, transliterate
from core.seed import recent_months

GOOD = {"aadhaar": {"name": "Lakshmamma", "dob": "1980-01-01", "gender": "female", "aadhaar_last4": "1234"},
        "ration": {"head_name": "Lakshmamma", "head_gender": "female", "members": "4", "card_type": "BPL"},
        "bank": {"name": "Lakshmamma", "account_last4": "5678", "ifsc": "ABCD0123456"}}
ANSWERS = {"applied_status": "approved", "resident": "yes", "tax": "no", "govt_job": "no", "npci": "yes",
           "account_active": "yes", "ekyc": "yes", "reverify": "yes"}


class Names(unittest.TestCase):
    def test_cases(self):
        for a, b, expected in [("Lakshmamma", "lakshmamma", "exact"), ("Smt. Lakshmamma", "Lakshmamma", "exact"),
                               ("Lakshmi", "K Lakshmi", "initials"), ("Lakshmi", "Laxmi", "spelling"),
                               ("K Lakshmi", "Lakshmamma", "variant"), ("Lakshmamma", "Savitha", "different"),
                               ("Lakshmamma", "ಲಕ್ಷ್ಮಮ್ಮ", "exact"), ("", "Lakshmi", "missing")]:
            self.assertEqual(compare(a, b), expected, (a, b, transliterate(b)))


class Rules(unittest.TestCase):
    def errors(self, docs, answers):
        return {f["code"] for f in rules.evaluate("gruha_lakshmi", docs, answers) if f["severity"] == "error"}

    def test_clean_case(self):
        self.assertEqual(self.errors(GOOD, ANSWERS), set())

    def test_mismatch_and_male_head(self):
        docs = {**GOOD, "ration": {"head_name": "K Lakshmi", "head_gender": "male", "members": "4", "card_type": "BPL"}}
        self.assertEqual(self.errors(docs, ANSWERS), {"name_ration", "head_male"})

    def test_missing_and_bank(self):
        self.assertEqual(self.errors({"aadhaar": GOOD["aadhaar"]}, {**ANSWERS, "npci": "no"}),
                         {"missing_ration", "missing_bank", "npci"})

    def test_student(self):
        docs = {"aadhaar": {"name": "Ravi Kumar", "dob": "2007-02-03"}, "marks": {"name": "Ravi Kumar", "dob": "2007-03-02"}}
        codes = {f["code"] for f in rules.evaluate("ssp", docs, {"category": "obc", "npci": "yes"})}
        self.assertTrue({"dob", "missing_caste", "missing_income", "missing_bank"} <= codes)


class Peers(unittest.TestCase):
    def run_case(self, missed, total, blocking=False, payments=None):
        others = [{"2026-10": i >= missed} for i in range(total)]
        return peers.analyse(payments or {"2026-09": True, "2026-10": False}, others, blocking)["verdict"]

    def test_verdicts(self):
        self.assertEqual(self.run_case(18, 20), "system")
        self.assertEqual(self.run_case(1, 20), "individual")
        self.assertEqual(self.run_case(8, 20), "mixed")
        self.assertEqual(self.run_case(5, 5), "not_enough_data")
        self.assertEqual(self.run_case(18, 20, blocking=True), "fix_first")
        self.assertEqual(self.run_case(1, 20, payments={"2026-10": False}), "never_received")

    def test_reported_statewide_gap(self):
        self.assertEqual(peers.analyse({"2025-01": True, "2025-02": False}, [], False)["verdict"], "system")


class Api(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmp = tempfile.TemporaryDirectory()
        db.DB_PATH = os.path.join(cls.tmp.name, "t.db")
        import app
        app.ensure_demo_data()
        cls.app = app.app

    @classmethod
    def tearDownClass(cls):
        cls.tmp.cleanup()

    def body(self, **extra):
        months = recent_months()
        return {"scheme": "gruha_lakshmi", "district": "Tumakuru", "taluk": "Sira", "ward": "Ward 1", "consent": True,
                "documents": GOOD, "answers": ANSWERS, "payments": {m: i < 4 for i, m in enumerate(months)}, **extra}

    def test_system_delay_save_delete(self):
        c = self.app.test_client()
        r = c.post("/api/evaluate", json=self.body(save=True, name="Test 2345 6789 0123")).get_json()
        self.assertEqual(r["analysis"]["verdict"], "system")
        con = db.connect()
        stored = con.execute("SELECT name FROM cases WHERE ref=?", (r["saved"]["ref"],)).fetchone()["name"]
        con.close()
        self.assertNotIn("2345 6789", stored)
        self.assertTrue(c.post("/api/delete", json=r["saved"]).get_json()["deleted"])

    def test_individual(self):
        r = self.app.test_client().post("/api/evaluate", json=self.body(district="Mysuru", taluk="Hunsur")).get_json()
        self.assertEqual(r["analysis"]["verdict"], "individual")

    def test_dashboard_detects_area_gap_and_bad_input(self):
        c = self.app.test_client()
        c.post("/api/login", json={"user": "district", "pin": "3333"})
        areas = {a["area"]: a for a in c.get("/api/dashboard").get_json()["areas"]}
        self.assertGreater(areas["Tumakuru"]["system_delay"], 80)
        self.assertEqual(areas["Mysuru"]["system_delay"], 0)
        self.assertEqual(c.post("/api/evaluate", json=self.body(payments=[1], answers=[2])).status_code, 200)

    def test_consent_and_auth(self):
        c = self.app.test_client()
        self.assertEqual(c.post("/api/evaluate", json=self.body(consent=False)).status_code, 400)
        self.assertEqual(c.get("/api/dashboard").status_code, 401)
        c.post("/api/login", json={"user": "district", "pin": "3333"})
        d = c.get("/api/dashboard").get_json()
        self.assertEqual(len(d["areas"]), 5)
        self.assertEqual(d["cases"], [])
        c.post("/api/login", json={"user": "ward", "pin": "2222"})
        self.assertEqual([a["area"] for a in c.get("/api/dashboard").get_json()["areas"]], ["Ward 1"])


if __name__ == "__main__":
    unittest.main()
