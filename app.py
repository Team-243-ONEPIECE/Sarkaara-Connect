"""Sarkaara-Connect: a scheme help desk for Gruha Lakshmi, SSP and NSP.

    python app.py            -> http://127.0.0.1:5000
"""
import io
import csv
import json
import os
import re
import secrets
import time
from collections import Counter, defaultdict

from flask import Flask, Response, jsonify, request, send_from_directory, session

from core import content, db, peers, rules
from core.seed import recent_months, seed

app = Flask(__name__, static_folder="static", static_url_path="/static")
app.config.update(SECRET_KEY=os.environ.get("SAHAYA_SECRET") or secrets.token_hex(32),
                  MAX_CONTENT_LENGTH=64 * 1024, SESSION_COOKIE_HTTPONLY=True, SESSION_COOKIE_SAMESITE="Strict")
DEMO = os.environ.get("SAHAYA_DEMO", "1") == "1"

# Demo officer accounts. In a real deployment these come from the department's identity system.
OFFICERS = {
    "anganwadi": {"pin": os.environ.get("SAHAYA_PIN_ANGANWADI", "1111"), "role": "anganwadi",
                  "district": "Tumakuru", "taluk": "Sira", "ward": "Ward 1"},
    "ward": {"pin": os.environ.get("SAHAYA_PIN_WARD", "2222"), "role": "ward",
             "district": "Tumakuru", "taluk": "Sira", "ward": "Ward 1"},
    "district": {"pin": os.environ.get("SAHAYA_PIN_DISTRICT", "3333"), "role": "district"},
}
_failed = defaultdict(list)


def con():
    return db.connect()


def error(message, code=400):
    return jsonify(error=message), code


def scrub(value):
    """Never keep a full Aadhaar or account number, even if a client sends one."""
    return re.sub(r"(?<!\d)(?:\d[ -]?){8,17}(\d{4})(?!\d)", r"XXXX\1", str(value))


def clean_docs(scheme, raw):
    out = {}
    for d in content.SCHEMES[scheme]["documents"]:
        given = raw.get(d["key"]) if isinstance(raw.get(d["key"]), dict) else {}
        fields = {}
        for f in d["fields"]:
            v = str(given.get(f["key"], "")).strip()[:80]
            if f["key"].endswith("last4"):
                v = re.sub(r"\D", "", v)[-4:]
            elif f["key"] != "rd_number":
                v = scrub(v)
            fields[f["key"]] = v
        out[d["key"]] = fields
    return out


@app.get("/")
def home():
    return send_from_directory("static", "index.html")


@app.get("/dashboard")
def dashboard_page():
    return send_from_directory("static", "dashboard.html")


def history_months():
    """The last six months, plus older months with a publicly reported gap."""
    known = {m for e in content.KNOWN_EVENTS for m in e["months"]}
    return sorted(known | set(recent_months()))


@app.get("/api/me")
def me():
    who = officer()
    return jsonify({k: v for k, v in who.items() if k != "pin"} if who else {})


@app.get("/api/config")
def config():
    return jsonify(schemes=content.SCHEMES, locations=content.LOCATIONS, wards=content.WARDS, offices=content.OFFICES,
                   helplines=content.HELPLINES, months=history_months(), demo=DEMO, rules_checked_on=content.RULES_CHECKED_ON)


@app.post("/api/evaluate")
def evaluate():
    body = request.get_json(silent=True)
    if not isinstance(body, dict):
        return error("Send JSON")
    if body.get("consent") is not True:
        return error("Consent is required")
    scheme, district, taluk, ward = (str(body.get(k, "")) for k in ("scheme", "district", "taluk", "ward"))
    if scheme not in content.SCHEMES:
        return error("Unknown scheme")
    if taluk not in content.LOCATIONS.get(district, []) or ward not in content.WARDS:
        return error("Choose district, taluk and ward")
    docs = clean_docs(scheme, body.get("documents") if isinstance(body.get("documents"), dict) else {})
    given = body.get("answers") if isinstance(body.get("answers"), dict) else {}
    answers = {str(k): str(v) for k, v in given.items()}
    findings = rules.evaluate(scheme, docs, answers)
    errors = [f for f in findings if f["severity"] == "error"]
    # Peers must be comparable: no errors and no unconfirmed bank or approval answers.
    unconfirmed = {f["code"] for f in findings} & {"npci_unsure", "account_unsure", "app_unsure"}

    payments, analysis = {}, None
    if scheme == "gruha_lakshmi":
        allowed = set(recent_months(24)) | set(history_months())
        given = body.get("payments") if isinstance(body.get("payments"), dict) else {}
        payments = {m: v for m, v in given.items() if m in allowed and isinstance(v, bool)}
    database = con()
    try:
        if scheme == "gruha_lakshmi":
            analysis = peers.analyse(payments, db.peer_payments(database, district, taluk, DEMO), bool(errors))
        if errors:
            outcome = "document_issue"
        elif analysis and any(not v for v in payments.values()):
            outcome = "system_delay" if analysis["verdict"] == "system" else "payment_gap"
        else:
            outcome = "ok"
        saved = None
        if body.get("save") is True:
            saved = {"ref": "SAH-" + secrets.token_hex(4).upper(), "delete_token": secrets.token_urlsafe(16)}
            db.insert(database, **saved, scheme=scheme, district=district, taluk=taluk, ward=ward,
                      name=scrub(str(body.get("name", "")).strip()[:60]),
                      phone=re.sub(r"\D", "", str(body.get("phone", "")))[-10:],
                      outcome=outcome, issues=[f["code"] for f in findings if f["severity"] == "error"],
                      payments=payments, clean=int(not errors and not unconfirmed))
            database.commit()
    finally:
        database.close()
    office_keys = [f["office"] for f in findings if f["severity"] in ("error", "warn") and f["office"]]
    if analysis and analysis["verdict"] in ("individual", "never_received"):
        office_keys += ["bank", "cdpo"]
    elif analysis and analysis["verdict"] in ("system", "mixed", "not_enough_data"):
        office_keys += ["cdpo"]
    return jsonify(findings=findings, analysis=analysis, outcome=outcome, saved=saved,
                   offices=list(dict.fromkeys(office_keys)))


@app.post("/api/delete")
def delete_case():
    body = request.get_json(silent=True) or {}
    database = con()
    cur = database.execute("DELETE FROM cases WHERE ref=? AND delete_token=? AND synthetic=0",
                           (str(body.get("ref", "")), str(body.get("delete_token", ""))))
    database.commit()
    database.close()
    return jsonify(deleted=cur.rowcount == 1)


# ---- officer dashboard ------------------------------------------------------
@app.post("/api/login")
def login():
    body = request.get_json(silent=True) or {}
    ip = request.remote_addr or "?"
    _failed[ip] = [t for t in _failed[ip] if time.time() - t < 300]
    if len(_failed[ip]) >= 5:
        return error("Too many attempts. Wait 5 minutes.", 429)
    user = OFFICERS.get(str(body.get("user", "")))
    if not user or not secrets.compare_digest(user["pin"].encode(), str(body.get("pin", "")).encode()):
        _failed[ip].append(time.time())
        return error("Wrong user or PIN", 401)
    session.clear()
    session["user"] = body["user"]
    return jsonify(ok=True)


@app.post("/api/logout")
def logout():
    session.clear()
    return jsonify(ok=True)


def officer():
    return OFFICERS.get(session.get("user", ""))


def scoped_rows(database, who, scheme):
    sql, args = "SELECT * FROM cases WHERE scheme=?", [scheme]
    if who["role"] != "district":
        sql += " AND district=? AND taluk=? AND ward=?"
        args += [who["district"], who["taluk"], who["ward"]]
    if not DEMO:
        sql += " AND synthetic=0"
    rows = [dict(r) for r in database.execute(sql + " ORDER BY id DESC", args)]
    # Re-judge payment gaps against today's reports: a pattern only becomes visible as more people report.
    cache = {}
    for r in rows:
        if r["outcome"] in ("payment_gap", "system_delay"):
            area = (r["district"], r["taluk"])
            if area not in cache:
                cache[area] = db.peer_payments(database, *area, DEMO)
            r["outcome"] = "system_delay" if peers.is_system_gap(json.loads(r["payments"]), cache[area]) else "payment_gap"
    return rows


def summarise(rows):
    c = Counter(r["outcome"] for r in rows)
    return {"total": len(rows), "ok": c["ok"], "document_issue": c["document_issue"],
            "payment_gap": c["payment_gap"], "system_delay": c["system_delay"]}


@app.get("/api/dashboard")
def dashboard():
    who = officer()
    if not who:
        return error("Login required", 401)
    scheme = request.args.get("scheme", "gruha_lakshmi")
    database = con()
    rows = scoped_rows(database, who, scheme)
    database.close()
    key = (lambda r: r["district"]) if who["role"] == "district" else (lambda r: r["ward"])
    areas = defaultdict(list)
    for r in rows:
        areas[key(r)].append(r)
    causes, monthly = Counter(), defaultdict(lambda: [0, 0])
    for r in rows:
        causes.update(json.loads(r["issues"]))
        for month, received in json.loads(r["payments"]).items():
            monthly[month][0 if received else 1] += 1
    # Names and phone numbers are shown only for the officer's own ward, never district-wide.
    cases = []
    if who["role"] != "district":
        cases = [{"ref": r["ref"], "name": r["name"], "phone": r["phone"], "outcome": r["outcome"],
                  "issues": json.loads(r["issues"]), "followup": r["followup"], "demo": bool(r["synthetic"])}
                 for r in rows if r["outcome"] != "ok"][:100]
    return jsonify(who={k: v for k, v in who.items() if k != "pin"}, summary=summarise(rows),
                   areas=[{"area": a, **summarise(v)} for a, v in sorted(areas.items())],
                   causes=causes.most_common(8),
                   months=[{"month": m, "received": v[0], "missed": v[1]} for m, v in sorted(monthly.items())],
                   cases=cases, demo=DEMO)


@app.post("/api/followup")
def followup():
    who = officer()
    if not who or who["role"] == "district":
        return error("Login as ward or Anganwadi head", 401)
    body = request.get_json(silent=True) or {}
    if body.get("followup") not in ("open", "visited", "resolved"):
        return error("Bad status")
    database = con()
    cur = database.execute("UPDATE cases SET followup=? WHERE ref=? AND district=? AND taluk=? AND ward=?",
                           (body["followup"], str(body.get("ref")), who["district"], who["taluk"], who["ward"]))
    database.commit()
    database.close()
    return jsonify(ok=cur.rowcount == 1)


@app.get("/api/export.csv")
def export():
    who = officer()
    if not who:
        return error("Login required", 401)
    database = con()
    out = io.StringIO()
    writer = csv.writer(out)
    writer.writerow(["scheme", "district", "taluk", "ward", "total", "ok", "document_issue", "payment_gap", "system_delay"])
    for scheme in content.SCHEMES:
        groups = defaultdict(list)
        for r in scoped_rows(database, who, scheme):
            groups[(r["district"], r["taluk"], r["ward"])].append(r)
        for k, v in sorted(groups.items()):
            s = summarise(v)
            writer.writerow([scheme, *k, s["total"], s["ok"], s["document_issue"], s["payment_gap"], s["system_delay"]])
    database.close()
    return Response(out.getvalue(), mimetype="text/csv", headers={"Content-Disposition": "attachment; filename=sahaya_summary.csv"})


# ---- optional spoken Kannada for devices without a Kannada voice -------------
@app.post("/api/tts")
def tts():
    """Needs `pip install gTTS` and internet. The text is sent to Google's TTS service."""
    body = request.get_json(silent=True) or {}
    text, lang = str(body.get("text", ""))[:500], body.get("lang")
    if not text or lang not in ("en", "kn"):
        return error("Bad request")
    try:
        from gtts import gTTS
        buf = io.BytesIO()
        gTTS(scrub(text), lang=lang).write_to_fp(buf)
    except Exception:
        return error("Server voice not available", 503)
    return Response(buf.getvalue(), mimetype="audio/mpeg")


@app.after_request
def headers(resp):
    resp.headers["X-Content-Type-Options"] = "nosniff"
    resp.headers["Referrer-Policy"] = "no-referrer"
    if request.path.startswith("/api/"):
        resp.headers["Cache-Control"] = "no-store"
    return resp


def ensure_demo_data():
    database = con()
    if DEMO and not database.execute("SELECT 1 FROM cases WHERE synthetic=1 LIMIT 1").fetchone():
        seed(database)
    database.close()


if __name__ == "__main__":
    ensure_demo_data()
    host, port = os.environ.get("HOST", "127.0.0.1"), int(os.environ.get("PORT", "5000"))
    print(f"Sarkaara-Connect running on http://{host}:{port}   (officer dashboard: /dashboard)")
    app.run(host=host, port=port, debug=False, ssl_context="adhoc" if os.environ.get("HTTPS") == "1" else None)
