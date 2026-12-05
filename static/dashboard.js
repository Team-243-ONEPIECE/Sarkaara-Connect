let scheme = "gruha_lakshmi", CFG;
const app = document.getElementById("app");
const LABEL = { ok: "Receiving / clear", document_issue: "Document or bank issue", payment_gap: "Payment gap", system_delay: "Likely system delay" };
const post = (url, body) => fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body || {}) });
const pretty = code => code.replace(/_/g, " ");

function login(message) {
  const user = h("select", { id: "user" }, [["anganwadi", "Anganwadi head"], ["ward", "Ward head"], ["district", "District officer"]].map(([v, n]) => h("option", { value: v }, n)));
  const pin = h("input", { id: "pin", type: "password", inputmode: "numeric", autocomplete: "off" });
  app.replaceChildren(h("form", { class: "card", onsubmit: async e => {
    e.preventDefault();
    const r = await post("/api/login", { user: user.value, pin: pin.value });
    r.ok ? load() : login((await r.json()).error);
  } }, h("h2", {}, "Officer login"), h("label", { for: "user" }, "Role"), user, h("label", { for: "pin" }, "PIN"), pin,
    h("p", { class: "status" }, message || ""), h("button", { class: "primary" }, "Log in")));
}

const bar = a => h("div", { class: "bar", title: Object.keys(LABEL).map(k => `${LABEL[k]}: ${a[k]}`).join(", ") },
  [["ok", "b-ok"], ["document_issue", "b-doc"], ["payment_gap", "b-gap"], ["system_delay", "b-sys"]].map(([k, c]) => h("b", { class: c, style: `width:${a.total ? a[k] / a.total * 100 : 0}%` })));
const table = (heads, rows) => h("div", { class: "scroll" }, h("table", {}, h("tr", {}, heads.map(x => h("th", {}, x))), rows));

async function load() {
  const r = await fetch("/api/dashboard?scheme=" + scheme);
  if (r.status === 401) return login();
  const d = await r.json(), s = d.summary, district = d.who.role === "district";
  document.getElementById("demo").hidden = !d.demo;
  app.replaceChildren(
    h("div", { class: "row", style: "justify-content:space-between;margin-bottom:12px" },
      h("strong", {}, district ? "All districts" : `${d.who.ward}, ${d.who.taluk}, ${d.who.district}`),
      h("span", { class: "row" },
        h("select", { id: "scheme", style: "width:auto", onchange: e => { scheme = e.target.value; load(); } }, Object.entries(CFG.schemes).map(([k, v]) => h("option", { value: k, selected: k === scheme }, v.title.en))),
        h("a", { class: "btn", href: "/api/export.csv" }, "Download CSV"),
        h("button", { onclick: async () => { await post("/api/logout"); login(); } }, "Log out"))),
    h("div", { class: "grid" }, [["Total reports", s.total], ...Object.keys(LABEL).map(k => [LABEL[k], s[k]])].map(([n, v]) => h("div", { class: "card" }, h("span", { class: "stat" }, String(v)), n))),
    h("section", { class: "card" }, h("h3", {}, district ? "By district / city" : "My ward"),
      h("p", { class: "muted" }, "Green: clear. Red: document or bank issue. Orange: payment gap. Blue: likely system delay."),
      table(["Area", "Total", "Clear", "Facing issues", "Share"], d.areas.map(a => h("tr", {}, h("td", {}, a.area), h("td", {}, a.total), h("td", {}, a.ok), h("td", {}, a.total - a.ok), h("td", {}, bar(a)))))),
    d.months.length > 0 && h("section", { class: "card" }, h("h3", {}, "Monthly payments reported"),
      table(["Month", "Received", "Missed", "Missed share"], d.months.map(m => { const share = m.missed / (m.missed + m.received);
        return h("tr", {}, h("td", {}, m.month), h("td", {}, m.received), h("td", {}, m.missed), h("td", {}, h("div", { class: "bar" }, h("b", { class: "b-gap", style: `width:${share * 100}%` })), Math.round(share * 100) + "%")); }))),
    h("section", { class: "card" }, h("h3", {}, "Most common problems"), table(["Problem", "Reports"], d.causes.map(([c, n]) => h("tr", {}, h("td", {}, pretty(c)), h("td", {}, n))))),
    !district && h("section", { class: "card" }, h("h3", {}, "People who need follow-up"),
      h("p", {}, h("a", { class: "btn", href: "/" }, "+ Help a beneficiary (assisted mode)")),
      table(["Case", "Name / phone", "Status", "Problems", "Follow-up"], d.cases.map(c => h("tr", {}, h("td", {}, c.ref, c.demo && h("div", { class: "muted" }, "demo")),
        h("td", {}, c.name || "–", h("div", { class: "muted" }, c.phone)), h("td", {}, LABEL[c.outcome]), h("td", {}, c.issues.map(pretty).join(", ") || "–"),
        h("td", {}, h("select", { onchange: e => post("/api/followup", { ref: c.ref, followup: e.target.value }) }, ["open", "visited", "resolved"].map(v => h("option", { value: v, selected: c.followup === v }, v)))))))),
  );
}
(async () => { CFG = await (await fetch("/api/config")).json(); load(); })();
