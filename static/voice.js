/* Read aloud using browser voices and spoken answers. */
const Voice = {
  audio: null, run: 0,
  stop() { this.run++; window.speechSynthesis && speechSynthesis.cancel(); if (this.audio) { this.audio.pause(); this.audio = null; } },
  async say(text, onFail) {
    this.stop();
    const run = this.run;
    const code = LANG === "kn" ? "kn" : "en";
    const synth = window.speechSynthesis;
    if (!synth) { if (run === this.run && onFail) onFail(); return; }
    const findVoice = () => {
      const voices = synth.getVoices().filter(v => v.localService);
      const lang = v => (v.lang || "").toLowerCase().replace(/_/g, "-");
      return voices.find(v => lang(v) === code + "-in") ||
        voices.find(v => lang(v) === code || lang(v).startsWith(code + "-"));
    };
    let voice = findVoice();
    if (!voice) {
      voice = await new Promise(resolve => {
        let timer;
        const finish = value => { clearTimeout(timer); synth.removeEventListener("voiceschanged", changed); resolve(value); };
        const changed = () => { const found = findVoice(); if (found) finish(found); };
        synth.addEventListener("voiceschanged", changed);
        timer = setTimeout(() => finish(findVoice()), 1500);
        changed();
      });
    }
    if (run !== this.run) return;
    if (!voice) { if (onFail) onFail(); return; }
    // Long utterances get cut off in some browsers, so speak sentence by sentence.
    for (const part of text.split(/(?<=[.?!।])\s+/).filter(Boolean)) {
      const u = new SpeechSynthesisUtterance(part);
      u.voice = voice; u.lang = voice.lang; u.rate = 0.9;
      synth.speak(u);
    }
  },
  canListen: !!(window.SpeechRecognition || window.webkitSpeechRecognition),
  listen() {
    return new Promise(resolve => {
      const R = window.SpeechRecognition || window.webkitSpeechRecognition;
      const r = new R();
      let heard = "";
      r.lang = LANG === "kn" ? "kn-IN" : "en-IN";
      r.onresult = e => { heard = e.results[0][0].transcript; };
      r.onend = () => resolve(heard);
      r.onerror = () => {};
      this.stop(); r.start();
    });
  },
  /* map speech to one of the option values; negatives and "not sure" are tested first */
  match(heard, options) {
    const s = " " + heard.toLowerCase().trim() + " ";
    const words = {
      unsure: ["not sure", "don't know", "dont know", "ಗೊತ್ತಿಲ್ಲ", "ತಿಳಿದಿಲ್ಲ"],
      no: [" no ", " nope ", "ಇಲ್ಲ", "ಬೇಡ", " illa "],
      yes: [" yes ", " yeah ", "ಹೌದು", "ಇದೆ", "ಆಗಿದೆ", " haudu "],
      approved: ["approved", "ಅನುಮೋದ"], pending: ["pending", "ಬಾಕಿ"], rejected: ["reject", "ತಿರಸ್ಕ"],
      sc_st: [" sc ", " st ", "ಎಸ್‌ಸಿ", "ಎಸ್‌ಟಿ"], obc: ["backward", "ಹಿಂದುಳಿದ"], minority: ["minority", "ಅಲ್ಪಸಂಖ್ಯಾತ"], general: ["general", "ಸಾಮಾನ್ಯ"],
      post: ["puc", "degree", "diploma", "ಪಿಯುಸಿ", "ಪದವಿ"], pre: ["school", "ಶಾಲೆ"],
    };
    const have = options.map(o => o.value);
    return Object.keys(words).find(v => have.includes(v) && words[v].some(w => s.includes(w))) || null;
  },
};
if (window.speechSynthesis) speechSynthesis.getVoices();
