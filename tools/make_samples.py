"""Render plain TEST DATA sheets (fictional values) for demonstrating the scanner.
They intentionally look nothing like real identity documents. Needs: pip install playwright
"""
import pathlib
from playwright.sync_api import sync_playwright

OUT = pathlib.Path(__file__).resolve().parent.parent / "samples"
SHEETS = {
    "lakshmamma_1_aadhaar": ["Name: Lakshmamma", "DOB: 12/04/1981", "Gender: Female", "Aadhaar no: XXXX XXXX 1234"],
    "lakshmamma_2_ration_mismatch": ["Head of family: K Lakshmi", "Gender of head: Female", "Members: 4", "Card type: BPL"],
    "lakshmamma_2_ration_correct_kannada": ["ಕುಟುಂಬದ ಮುಖ್ಯಸ್ಥರು: ಲಕ್ಷ್ಮಮ್ಮ", "ಮುಖ್ಯಸ್ಥರ ಲಿಂಗ: ಮಹಿಳೆ", "ಸದಸ್ಯರ ಸಂಖ್ಯೆ: 4", "Card type: BPL"],
    "lakshmamma_3_bank": ["Name: Lakshmamma", "Account no: XXXXXX5678", "IFSC: TEST0123456"],
    "student_1_aadhaar": ["Name: Ravi Kumar", "DOB: 03/02/2007", "Gender: Male", "Aadhaar no: XXXX XXXX 4321"],
    "student_2_marks": ["Student name: Ravi Kumar", "DOB: 02/03/2007", "Percentage: 78"],
    "student_3_income": ["Name: Ravi Kumar", "RD number: RD0000000000001", "Annual income: 90000", "Date of issue: 10/06/2025"],
}

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={"width": 900, "height": 640})
    OUT.mkdir(exist_ok=True)
    for name, lines in SHEETS.items():
        body = "".join(f"<p>{line}</p>" for line in lines)
        page.set_content("<meta charset=utf-8><body style='font:40px sans-serif;padding:30px;background:#fff'>"
                         f"<h3 style='border:3px dashed #000;padding:8px'>TEST DATA - FICTIONAL - NOT A DOCUMENT</h3>{body}")
        page.screenshot(path=str(OUT / f"{name}.png"))
    browser.close()
