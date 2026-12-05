# Permanent product rules
- Never collect Aadhaar numbers, OTPs, bank account numbers or phone numbers. Document photos and PDFs may be viewed temporarily on-device in memory only; never store or transmit them. Only when the user requests it, on-device OCR may extract text from photos in memory; never persist, log or transmit raw OCR text, and only save a filtered suggestion when the user explicitly puts it in an editable field and presses Save.
- Personal details stay on the device. No external AI calls. The Phase 7 dashboard is the only analytics exception: an optional, separately confirmed submission may send only the explicitly listed derived fields and area PIN. Combined fields can still be identifying; never send names or document details.
- Core flow must work offline. No external CDNs.
- Scheme rules live in JSON files in /rules. Never invent official rules, amounts or URLs; mark unverified values "UNVERIFIED".
- Use neutral wording: "likely", "probably", "can't tell yet". No political content.
- Sample data is made up and labelled SAMPLE.
- Keep code simple so every team member can explain it.
