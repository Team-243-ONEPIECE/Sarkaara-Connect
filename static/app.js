let CFG, S, ME = {};
const fresh = () => ({ step: 0, scheme: null, consent: false, save: false, name: "", phone: "", district: "", taluk: "", ward: "", documents: {}, answers: {}, payments: {}, result: null, status: {} });
S = fresh();
/* Assisted mode: a logged-in Anganwadi or ward head helps someone from their own ward. */
const begin = () => Object.assign(fresh(), ME.ward ? { district: ME.district, taluk: ME.taluk, ward: ME.ward } : {});
const $app = () => document.getElementById("app");
const scheme = () => CFG.schemes[S.scheme];
const flow = () => ["start", "about", "docs", "questions", ...(S.scheme === "gruha_lakshmi" ? ["history"] : []), "result"];
const monthName = m => new Date(m + "-02").toLocaleDateString(LANG === "kn" ? "kn-IN" : "en-IN", { month: "long", year: "numeric" });
let spoken = () => "";

function go(delta) { S.step += delta; Voice.stop(); render(); scrollTo(0, 0); }
const nav = (canNext, label, action) => h("div", { class: "nav" },
  S.step > 0 ? h("button", { onclick: () => go(-1) }, t("back")) : h("span"),
  h("button", { class: "primary", id: "next", disabled: !canNext, onclick: action || (() => go(1)) }, label || t("next")));

function header() {
  document.getElementById("title").textContent = t("appName");
  const tools = document.getElementById("tools");
  tools.replaceChildren(
    ...[["kn", "ಕನ್ನಡ"], ["en", "English"]].map(([l, n]) => h("button", { class: LANG === l ? "on" : "", onclick: () => { setLang(l); Voice.stop(); render(); } }, n)),
    h("button", { onclick: () => Voice.say(spoken(), () => alert(t("noVoice"))) }, t("listen")),
    h("button", { onclick: () => Voice.stop(), "aria-label": t("stop") }, "⏹"),
    h("a", { href: "/dashboard" }, t("officer")));
  const d = document.getElementById("demo");
  d.hidden = !CFG.demo; d.textContent = t("demo");
}

function render() {
  header();
  const page = flow()[S.step];
  const bar = h("div", { class: "steps" }, flow().map((_, i) => h("i", { class: i <= S.step ? "on" : "" })));
  $app().replaceChildren(...(ME.ward ? [h("p", { class: "status" }, `${t("assist")} ${ME.ward}, ${ME.taluk}`)] : []), bar, ...PAGES[page](), h("p", { class: "muted" }, t("unofficial") + CFG.rules_checked_on));
}

const PAGES = {
  start() {
    spoken = () => [t("chooseScheme"), ...Object.values(CFG.schemes).map(s => L(s.title)), t("consent")].join(". ");
    return [
      h("section", { class: "card" }, h("h2", {}, t("chooseScheme")), h("div", { class: "grid" },
        Object.entries(CFG.schemes).map(([key, s]) => h("button", { class: "choice" + (S.scheme === key ? " on" : ""), "data-scheme": key, onclick: () => { if (S.scheme !== key) { Object.assign(S, { scheme: key, documents: {}, answers: {}, payments: {}, status: {} }); } render(); } }, h("img", { class: "scheme-icon", src: `/static/icons/scheme-${({ gruha_lakshmi: "home", nsp: "book", ssp: "cap" })[key]}.svg`, alt: "", "aria-hidden": "true" }), L(s.title))))),
      h("section", { class: "card" }, h("h3", {}, t("consentTitle")),
        checkbox("consent", t("consent")), checkbox("save", t("save"))),
      nav(S.scheme && S.consent)];
  },
  about() {
    spoken = () => [t("about"), t("district"), t("taluk"), t("ward")].join(". ");
    const select = (key, list, reset) => [h("label", { for: key }, t(key)), h("select", { id: key, onchange: e => { S[key] = e.target.value; reset.forEach(r => S[r] = ""); render(); } },
      h("option", { value: "" }, t("choose")), list.map(v => h("option", { value: v, selected: S[key] === v }, v)))];
    const text = (key, mode) => [h("label", { for: key }, t(key)), h("input", { id: key, value: S[key], inputmode: mode, maxlength: 60, oninput: e => S[key] = e.target.value })];
    return [h("section", { class: "card" }, h("h2", {}, t("about")), text("name", "text"), text("phone", "numeric"),
      select("district", Object.keys(CFG.locations), ["taluk"]), select("taluk", CFG.locations[S.district] || [], []), select("ward", CFG.wards, [])),
    nav(S.district && S.taluk && S.ward)];
  },
  docs() {
    const list = scheme().documents;
    spoken = () => [t("docs"), t("docsHelp"), ...list.map(d => L(d.title))].join(". ");
    return [h("section", { class: "card" }, h("h2", {}, t("docs")), h("p", {}, t("docsHelp"))), ...list.map(docCard), nav(true)];
  },
  questions() {
    const qs = scheme().questions;
    spoken = () => [t("questions"), ...qs.map(q => L(q.text))].join(" ");
    return [h("h2", {}, t("questions")), ...qs.map(q => {
      const note = h("p", { class: "status" });
      const answer = v => { S.answers[q.key] = v; render(); };
      return h("section", { class: "card", "data-q": q.key }, h("h3", {}, L(q.text)),
        h("div", { class: "row" }, q.options.map(o => h("button", { class: S.answers[q.key] === o.value ? "on" : "", "data-v": o.value, "aria-pressed": String(S.answers[q.key] === o.value), onclick: () => answer(o.value) }, L(o.label))),
          h("button", { onclick: () => Voice.say(L(q.text) + " " + q.options.map(o => L(o.label)).join(", "), () => note.textContent = t("noVoice")) }, t("listen")),
          Voice.canListen && h("button", { onclick: async () => { note.textContent = "🎤 …"; const v = Voice.match(await Voice.listen(), q.options); v ? answer(v) : note.textContent = t("notHeard"); } }, t("speak"))),
        note);
    }), S.scheme === "gruha_lakshmi" ? nav(true) : nav(true, t("check"), submit)];
  },
  history() {
    spoken = () => [t("history"), t("historyHelp")].join(" ");
    return [h("section", { class: "card" }, h("h2", {}, t("history")), h("p", {}, t("historyHelp")),
      CFG.months.map(m => h("div", { class: "row", "data-month": m, style: "justify-content:space-between;margin:8px 0" }, h("strong", {}, monthName(m)),
        h("span", { class: "row" }, [[true, t("got")], [false, t("missed")]].map(([v, label]) =>
          h("button", { class: S.payments[m] === v ? "on" : "", "data-v": String(v), onclick: () => { S.payments[m] === v ? delete S.payments[m] : S.payments[m] = v; render(); } }, label)))))),
    nav(true, t("check"), submit)];
  },
  result: resultPage,
};

function checkbox(key, text) {
  return h("label", { class: "check" }, h("input", { type: "checkbox", id: key, checked: S[key], onchange: e => { S[key] = e.target.checked; render(); } }), h("span", {}, text));
}

function docCard(d) {
  const values = S.documents[d.key] || (S.documents[d.key] = {});
  const status = h("p", { class: "status", role: "status" }, S.status[d.key] ? t(S.status[d.key]) : "");
  const file = h("input", { type: "file", accept: "image/*", id: "file-" + d.key, hidden: true, onchange: async e => {
    const f = e.target.files[0];
    if (!f) return;
    status.textContent = t("reading");
    OCR.progress = p => status.textContent = t("reading") + " " + p + "%";
    try {
      const parsed = OCR.parse(await OCR.read(f), d.key, d.fields);
      Object.assign(values, parsed);
      S.status[d.key] = Object.keys(parsed).length ? "readDone" : "readFail";
    } catch (err) { console.error(err); S.status[d.key] = "readFail"; }
    if (flow()[S.step] === "docs") render();
  } });
  return h("section", { class: "card" },
    h("h3", {}, L(d.title) + (d.required ? "" : ` (${t("optional")})`)),
    h("button", { onclick: () => file.click() }, t("scan")), file, status,
    h("div", { class: "grid" }, d.fields.map(f => {
      const id = d.key + "-" + f.key;
      const set = e => values[f.key] = e.target.value;
      const input = f.type === "select"
        ? h("select", { id, onchange: set }, h("option", { value: "" }, t("choose")), f.options.map(o => h("option", { value: o.value, selected: values[f.key] === o.value }, L(o.label))))
        : h("input", { id, type: f.type, value: values[f.key] || "", maxlength: f.key.endsWith("last4") ? 4 : 80, inputmode: f.key.endsWith("last4") ? "numeric" : null, oninput: set });
      const field = h("div", {}, h("label", { for: id }, L(f.label)), input);
      if (f.key === "dob" && f.type === "date" && window.GlassDate) {
        try { window.GlassDate.enhance(field, input, LANG); } catch (error) { console.error(error); }
      }
      return field;
    })));
}

async function submit() {
  const button = document.getElementById("next");
  button.disabled = true;
  try {
    const r = await fetch("/api/evaluate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(S) });
    if (!r.ok) throw new Error((await r.json()).error);
    S.result = await r.json();
    go(1);
  } catch (e) { console.error(e); alert(t("failed")); button.disabled = false; }
}

function headline() {
  const r = S.result;
  if (r.analysis && r.analysis.verdict !== "no_history") return r.analysis.message;
  const bad = r.findings.some(f => f.severity === "error");
  return { title: { [LANG]: t(bad ? "hasErrors" : "allGood") }, action: { [LANG]: bad ? "" : t("allGoodAct") } };
}

function letter() {
  const r = S.result, kn = LANG === "kn";
  const problems = r.findings.filter(f => f.severity === "error").map(f => "- " + L(f.title));
  const missed = Object.keys(S.payments).filter(m => !S.payments[m]).sort().map(monthName).join(", ");
  const to = L(CFG.offices[S.scheme === "gruha_lakshmi" ? "cdpo" : "college"].name);
  return [kn ? "ಇವರಿಗೆ," : "To,", to, `${S.taluk}, ${S.district}`, "",
    (kn ? "ವಿಷಯ: " : "Subject: ") + L(scheme().title) + (kn ? " ಕುರಿತು ದೂರು" : ": request for help"), "",
    kn ? "ಮಾನ್ಯರೇ," : "Respected Sir / Madam,",
    missed ? (kn ? `ನನಗೆ ಈ ತಿಂಗಳುಗಳ ಹಣ ಬಂದಿಲ್ಲ: ${missed}.` : `I have not received the money for: ${missed}.`) : (kn ? "ನನ್ನ ಅರ್ಜಿಯ ವಿಷಯದಲ್ಲಿ ಸಹಾಯ ಬೇಕಾಗಿದೆ." : "I need help with my application."),
    ...(problems.length ? [kn ? "ಕಂಡುಬಂದ ಸಮಸ್ಯೆಗಳು:" : "Problems found:", ...problems] : []),
    kn ? "ದಯವಿಟ್ಟು ಪರಿಶೀಲಿಸಿ, ಕಾರಣ ತಿಳಿಸಿ ಸರಿಪಡಿಸಿಕೊಡಿ." : "Please check my record, tell me the reason and help to correct it.", "",
    (kn ? "ಹೆಸರು: " : "Name: ") + S.name, (kn ? "ಮೊಬೈಲ್: " : "Mobile: ") + S.phone, `${S.ward}, ${S.taluk}`,
    (kn ? "ಸಹಿ:" : "Signature:"), (kn ? "ದಿನಾಂಕ:" : "Date:")].join("\n");
}

function resultPage() {
  const r = S.result, head = headline();
  const serious = r.findings.filter(f => f.severity === "error" || f.severity === "warn");
  spoken = () => [L(head.title), L(head.action), ...serious.flatMap(f => [L(f.title) + ".", L(f.action)]),
    ...r.offices.map(k => L(CFG.offices[k].name) + ".")].filter(Boolean).join(" ");
  const carry = scheme().documents.filter(d => d.required || Object.values(S.documents[d.key] || {}).some(Boolean));
  const a = r.analysis;
  return [
    h("section", { class: "card verdict", id: "verdict", "data-verdict": a ? a.verdict : r.outcome }, h("h2", {}, L(head.title)), h("p", {}, L(head.action)),
      h("button", { class: "on", onclick: () => Voice.say(spoken(), () => alert(t("noVoice"))) }, t("listen"))),
    ...r.findings.map(f => h("section", { class: "card finding " + f.severity }, h("span", { class: "tag" }, t(f.severity)), h("h3", {}, L(f.title)),
      f.detail && h("p", { class: "muted" }, f.detail), f.action && h("p", {}, "👉 " + L(f.action)),
      f.office && f.severity !== "ok" && h("p", { class: "muted" }, "🏢 " + L(CFG.offices[f.office].name)))),
    a && a.months.length > 0 && h("section", { class: "card" }, h("h3", {}, t("compare")),
      h("div", { class: "scroll" }, h("table", {}, h("tr", {}, h("th", {}, t("month")), h("th", {}, t("you")), h("th", {}, t("others"))),
        a.months.map(m => h("tr", {}, h("td", {}, monthName(m.month), m.known && h("div", { class: "muted" }, L(m.known))),
          h("td", {}, m.received ? "✅" : "❌"),
          h("td", {}, m.peers ? `${m.peers_missed} / ${m.peers} (${Math.round(m.ratio * 100)}%)` : "–",
            m.peers > 0 && h("div", { class: "bar" }, h("b", { class: "b-gap", style: `width:${m.ratio * 100}%` }))))))),
      h("p", { class: "muted" }, t("estimate"))),
    r.offices.length > 0 && h("section", { class: "card" }, h("h3", {}, t("where")),
      h("ol", {}, r.offices.map(k => { const o = CFG.offices[k]; return h("li", {}, L(o.name), " ",
        o.query && h("a", { href: "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(`${o.query} ${S.taluk} ${S.district}`), target: "_blank", rel: "noopener" }, t("map"))); })),
      h("h3", {}, t("carry")), h("ul", {}, carry.map(d => h("li", {}, L(d.title)))),
      h("h3", {}, t("helpline")), h("ul", {}, CFG.helplines.map(x => h("li", {}, h("a", { href: "tel:" + x.number }, x.number), " ", L(x.label))))),
    r.outcome !== "ok" && h("section", { class: "card" }, h("h3", {}, t("letter")), h("textarea", { id: "letter" }, letter())),
    r.saved && h("section", { class: "card noprint" }, h("h3", {}, t("saved") + ": " + r.saved.ref),
      h("button", { onclick: async e => {
        const res = await fetch("/api/delete", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(r.saved) });
        if ((await res.json()).deleted) { e.target.replaceWith(h("p", {}, t("deleted"))); r.saved = null; }
      } }, t("del"))),
    h("div", { class: "nav" }, h("button", { onclick: () => go(-1) }, t("back")),
      h("button", { onclick: () => print() }, t("print")),
      h("button", { class: "primary", onclick: () => { S = begin(); go(0); } }, t("again"))),
  ].filter(Boolean);
}

(async () => {
  setLang(LANG);
  CFG = await (await fetch("/api/config")).json();
  ME = await (await fetch("/api/me")).json();
  S = begin();
  render();
})();
