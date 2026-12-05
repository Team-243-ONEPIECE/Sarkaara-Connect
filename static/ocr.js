/* On-device OCR with Tesseract.js (files are vendored, so it works without internet).
   The parser only suggests values; the person always confirms them. */
const OCR = {
  worker: null, progress: null,
  async read(file) {
    if (!this.worker) {
      const base = location.origin + "/static/vendor";
      this.worker = await Tesseract.createWorker(["eng", "kan"], 1, {
        workerPath: base + "/worker.min.js", corePath: base + "/core", langPath: base + "/lang", gzip: true,
        logger: m => { if (m.status === "recognizing text" && this.progress) this.progress(Math.round(m.progress * 100)); },
      });
    }
    return (await this.worker.recognize(await this.prepare(file))).data.text;
  },
  /* downscale big camera photos and convert to grey, which helps recognition */
  async prepare(file) {
    const img = await createImageBitmap(file);
    const scale = Math.min(2, 1800 / Math.max(img.width, img.height));
    const c = document.createElement("canvas");
    c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
    const g = c.getContext("2d");
    g.filter = "grayscale(1) contrast(1.2)";
    g.drawImage(img, 0, 0, c.width, c.height);
    return c;
  },
  parse(text, docKey, fields) {
    const lines = text.split("\n").map(s => s.trim()).filter(Boolean);
    const after = (...labels) => {
      for (const line of lines) for (const label of labels) {
        const m = line.match(new RegExp("^\\W*(?:" + label + ")\\s*[:\\-=]\\s*(.+)$", "i"));
        if (m) return m[1].trim();
      }
      return "";
    };
    const all = lines.join("\n");
    const iso = s => { const m = (s || "").match(/(\d{2})[\/\-.](\d{2})[\/\-.](\d{4})/); return m ? `${m[3]}-${m[2]}-${m[1]}` : ""; };
    const gender = s => /female|ಮಹಿಳೆ|ಹೆಣ್ಣು/i.test(s) ? "female" : /\bmale\b|ಪುರುಷ|ಗಂಡು/i.test(s) ? "male" : "";
    const digits = (all.match(/(?<!\d)\d{4}\s?\d{4}\s?\d{4}(?!\d)/) || [""])[0].replace(/\s/g, "");
    const found = {
      name: after("name", "student name", "applicant name", "account holder(?: name)?", "ಹೆಸರು"),
      head_name: after("head of (?:the )?family", "head name", "ಕುಟುಂಬದ ಮುಖ್ಯಸ್ಥರು", "ಮುಖ್ಯಸ್ಥರ ಹೆಸರು"),
      dob: iso(after("dob", "date of birth", "ಹುಟ್ಟಿದ ದಿನಾಂಕ") || all),
      gender: gender(after("gender", "sex", "ಲಿಂಗ") || all),
      head_gender: gender(after("gender of head", "head gender", "ಮುಖ್ಯಸ್ಥರ ಲಿಂಗ")),
      aadhaar_last4: digits.slice(-4) || after("aadhaar(?: no| number)?").replace(/\D/g, "").slice(-4),
      members: (after("members", "total members", "number of members", "ಸದಸ್ಯರ ಸಂಖ್ಯೆ").match(/\d+/) || [""])[0],
      card_type: (all.match(/\b(AAY|BPL|APL)\b/) || ["", ""])[1],
      ifsc: (all.toUpperCase().match(/\b[A-Z]{4}0[A-Z0-9]{6}\b/) || [""])[0],
      account_last4: after("account(?: no| number)?", "a/c(?: no)?").replace(/\D/g, "").slice(-4),
      rd_number: (all.toUpperCase().match(/\bRD\s?[0-9O]{8,16}\b/) || [""])[0].replace(/\s/g, "").replace(/O/g, "0"),
      annual_income: after("annual income", "income", "ವಾರ್ಷಿಕ ಆದಾಯ").replace(/\.\d\d\b/, "").replace(/\D/g, ""),
      issue_date: iso(after("date of issue", "issue date", "issued on")),
      percentage: (after("percentage", "ಶೇಕಡಾವಾರು").match(/[\d.]+/) || [""])[0],
    };
    if (docKey === "ration" && !found.head_name) found.head_name = found.name;
    return Object.fromEntries(fields.map(f => [f.key, found[f.key]]).filter(([, v]) => v));
  },
};
