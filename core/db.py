"""SQLite storage. Deliberately stores no images and no full Aadhaar or account numbers."""
import json
import os
import sqlite3

DB_PATH = os.environ.get("SAHAYA_DB", os.path.join(os.path.dirname(os.path.dirname(__file__)), "data", "sahaya.db"))

SCHEMA = """
CREATE TABLE IF NOT EXISTS cases(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ref TEXT UNIQUE NOT NULL,
  delete_token TEXT NOT NULL,
  scheme TEXT NOT NULL,
  district TEXT NOT NULL, taluk TEXT NOT NULL, ward TEXT NOT NULL,
  name TEXT, phone TEXT,
  outcome TEXT NOT NULL,
  issues TEXT NOT NULL,
  payments TEXT NOT NULL,
  clean INTEGER NOT NULL,
  followup TEXT NOT NULL DEFAULT 'open',
  synthetic INTEGER NOT NULL DEFAULT 0,
  created TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_area ON cases(scheme, district, taluk, ward);
"""


def connect(path=None):
    path = path or DB_PATH
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    con = sqlite3.connect(path)
    con.row_factory = sqlite3.Row
    con.executescript(SCHEMA)
    return con


def insert(con, **case):
    case["issues"] = json.dumps(case["issues"])
    case["payments"] = json.dumps(case["payments"])
    keys = ",".join(case)
    con.execute(f"INSERT INTO cases({keys}) VALUES({','.join('?' * len(case))})", list(case.values()))


def peer_payments(con, district, taluk, include_synthetic=True):
    sql = "SELECT payments FROM cases WHERE scheme='gruha_lakshmi' AND district=? AND taluk=? AND clean=1"
    if not include_synthetic:
        sql += " AND synthetic=0"
    return [json.loads(r["payments"]) for r in con.execute(sql, (district, taluk))]
