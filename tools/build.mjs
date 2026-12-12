// Generates the static site in ./site from source/regimen-data.json
// (data extracted verbatim from the Grok Bot "Fountain Life Tracker" Page).
// Page markup/styling mirrors the old Replit "Fountain Life Tracker" app (HUD look).
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const D = JSON.parse(fs.readFileSync(path.join(root, "source/regimen-data.json"), "utf8"));
const OUT = path.join(root, "site");
const VENDORS = { Kits4Less: "https://kits4less.is", AgelessRx: "https://www.agelessrx.com" };
const PRODUCTS = { "Glucosamine & Chondroitin (Thorne)": "https://www.thorne.com/products/dp/glucosamine-chondroitin" };

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const slug = (id) => id.replace(/\+/g, "-plus");
const linkifyDesc = (s) => esc(s).split(/(https:\/\/\S+)/).map((part) => /^https:\/\//.test(part) ? `<a href="${part}" target="_blank" rel="noopener">${part}</a>` : part.replace(/Kits4Less|AgelessRx/g, (v) => `<a class="vendor-link" href="${VENDORS[v]}" target="_blank" rel="noopener">${v}</a>`)).join("");
const linkify = (s) =>
  esc(s).replace(/Kits4Less|AgelessRx|Precision Medication Inc\.|Designs for Health|Thorne|Nature Made/g, (v) => VENDORS[v] ? `<a class="vendor-link" href="${VENDORS[v]}" target="_blank" rel="noopener">${v}</a>` : `<span class="vendor-link novendor">${v}</span>`);
const vendorOf = (item) => {
  const m = /Vendor: (Kits4Less|AgelessRx|Precision Medication Inc\.|Designs for Health|Thorne|Nature Made)/.exec(item.notes) || /· (Kits4Less|AgelessRx|Precision Medication Inc\.|Designs for Health|Thorne|Nature Made)/.exec(item.dosage);
  return m ? m[1] : null;
};
const vendorBadge = (v) => (v && !VENDORS[v] ? `<span class="badge vendor">${v}</span>` : v ? `<a class="badge vendor" href="${VENDORS[v]}" target="_blank" rel="noopener">${v} ↗</a>` : "");

// lucide-style inline icons
const svg = (inner, cls = "") => `<svg class="ic ${cls}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
const ICON = {
  shield: svg('<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>', "shield"),
  activity: svg('<path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"/>'),
  wifi: svg('<path d="M12 20h.01"/><path d="M2 8.82a15 15 0 0 1 20 0"/><path d="M5 12.86a10 10 0 0 1 14 0"/><path d="M8.5 16.43a5 5 0 0 1 7 0"/>'),
  back: svg('<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>'),
};
const NAV = [
  ["index.html", "Today"],
  ["week.html", "Week"],
  ["compounds.html", "Info"],
  ["mixing.html", "Mixing"],
  ["protocol.html", "Protocol"],
  ["vendors.html", "Vendors"],
  ["reserve.html", "Reserve"],
  ["notes.html", "Notes"],
  ["history.html", "History"],
];
const TABS = [
  ["index.html", "Today", '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="m9 16 2 2 4-4"/>'],
  ["week.html", "Week", '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>'],
  ["compounds.html", "Info", '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>'],
  ["mixing.html", "Mixing", '<path d="M14 2v6l5 9a3 3 0 0 1-2.6 4.5H7.6A3 3 0 0 1 5 17l5-9V2"/><path d="M8.5 2h7"/><path d="M7 16h10"/>'],
  ["history.html", "History", '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>'],
];

const WD = D.weekdays;
const compoundId = (n) => {
  const i = n.toLowerCase();
  const r = [["frag", "frag-176-191"], ["hgh", "hgh"], ["testosterone", "testosterone"], ["glutathione", "glutathione"], ["nad", "nad+"], ["ipamorelin", "ipamorelin"], ["cjc", "cjc-1295"], ["tb-500", "tb-500"], ["bpc", "bpc-157"], ["retatrutide", "retatrutide"], ["hcg", "hcg"], ["cagrilintide", "cagrilintide"], ["ghk", "ghk-cu"], ["sildenafil", "sildenafil"], ["mounjaro", "mounjaro"], ["tirzepatide", "mounjaro"], ["tadalafil", "tadalafil"], ["finasteride", "finasteride"], ["hormone advantage", "hormone-advantage"], ["proomega", "proomega"], ["omega", "proomega"], ["homocysteine", "homocysteine-supreme"], ["creatine", "creatine"], ["multivitamin", "one-multi"], ["o.n.e", "one-multi"], ["dhea", "dhea"], ["armour", "armour-thyroid"], ["glucosamine", "glucosamine-chondroitin"], ["curcumin", "curcumin-phytosome"], ["mic", "mic-b12"], ["electrolyte", "electrolyte-synergy"], ["vitamin c", "vitamin-c"], ["vitamin d3", "vitamin-d3"], ["nature made", "vitamin-d3"]];
  for (const [k, v] of r) if (i.includes(k)) return v;
  return null;
};
// compounds that have a mixing row -> anchor id on mixing.html
const mixIds = new Set();
for (const r of D.reconstitution) { const id = compoundId(r.item); if (id) mixIds.add(id); }
const mixHref = (id, rel = "") => (id && mixIds.has(id) ? `${rel}mixing.html#mix-${slug(id)}` : null);
const infoHref = (id, rel = "") => (id ? `${rel}peptide/${slug(id)}.html` : null);

// ---- derive unique items, schedule labels, default active ----
const byName = {};
for (const day of WD)
  for (const slot of ["morning", "evening"])
    for (const it of D.schedule[day][slot]) {
      const o = (byName[it.name] ||= { name: it.name, item: it, am: [], pm: [], active: true, variants: {} });
      if (it.active === false) o.active = false;
      (slot === "morning" ? o.am : o.pm).push(day);
      const vk = it.dosage + "||" + it.notes;
      const vv = (o.variants[vk] ||= { item: it, am: [], pm: [] });
      (slot === "morning" ? vv.am : vv.pm).push(day);
    }
const uniq = Object.values(byName);
const fmtDays = (days, slot) => {
  if (days.length === 7) return `Every ${slot}`;
  if (days.length === 5 && days.every((d, i) => d === WD[i])) return `Mon–Fri ${slot}`;
  return `${days.map((d) => d.slice(0, 3)).join(", ")} ${slot}`;
};
const schedLabel = (o) => [o.am.length ? fmtDays(o.am, "morning") : null, o.pm.length ? fmtDays(o.pm, "evening") : null].filter(Boolean).join("; ");

const injectable = (name) => { const b = name.toLowerCase(); return /testosterone|hgh|frag|bpc|tb-500|mounjaro|tirzepatide|nad|glutathione|hcg|retatrutide|cagrilintide|ghk|ipamorelin|cjc|mic/.test(b); };
const itemIcon = (name) => injectable(name)
  ? svg('<path d="m18 2 4 4"/><path d="m17 7 3-3"/><path d="M19 9 8.7 19.3c-1 1-2.5 1-3.4 0l-.6-.6c-1-1-1-2.5 0-3.4L15 5"/><path d="m9 11 4 4"/><path d="m5 19-3 3"/><path d="m14 4 6 6"/>')
  : svg('<path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/>');

// ---- page shell ----
function page({ file, title, body, depth = 0, script = "", beforeMain = "", active, mainClass = "" }) {
  const rel = "../".repeat(depth);
  const cur = active || (depth ? "compounds.html" : file);
  const nav = NAV.map(([h, l]) => `<a href="${rel}${h}"${h === cur ? ' class="active"' : ""}>${l}</a>`).join("");
  const tabs = TABS.map(([h, l, ic]) => `<a href="${rel}${h}"${h === cur ? ' class="active"' : ""}>${svg(ic)}<span>${l}</span></a>`).join("");
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
<meta name="apple-mobile-web-app-capable" content="yes" />
<meta name="mobile-web-app-capable" content="yes" />
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
<meta name="apple-mobile-web-app-title" content="Fountain Life Tracker" />
<meta name="theme-color" content="#080c16" />
<title>${esc(title)} · Fountain Life Tracker</title>
<meta property="og:title" content="Fountain Life Tracker" />
<meta property="og:description" content="Bio-metric daily regimen tracking system." />
<meta property="og:type" content="website" />
<meta property="og:image" content="/opengraph.jpg" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="robots" content="noindex, nofollow" />
<link rel="icon" type="image/png" href="${rel}favicon.png" />
<link rel="apple-touch-icon" href="${rel}favicon.png" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Orbitron:wght@400;500;700;900&family=Rajdhani:wght@300;400;500;600;700&family=JetBrains+Mono:wght@300;400;500;700&display=swap" rel="stylesheet" />
<link rel="stylesheet" href="${rel}assets/style.css?v=3" />
</head>
<body data-rel="${rel}">
<div class="bgimg" style="background-image:url(${rel}assets/hud-bg.png)"></div>
<div class="scan"></div>
<div class="wrap">
<header class="top">
  <a class="brand" href="${rel}index.html">${ICON.shield}<div><h1>FOUNTAIN<span> LIFE</span> TRACKER</h1><p>Bio-Metric Regimen Tracker</p></div></a>
  <nav class="mainnav" aria-label="Main">${nav}</nav>
  <div class="sys"><span>${ICON.activity}SYS.OPTIMAL</span>${ICON.wifi}</div>
</header>
${beforeMain}
<main class="${mainClass}">
${body}
</main>
<footer><p>System Version 2.4.1 // Authorized Personnel Only</p><p class="adv">Verify all dosage units on an insulin syringe (100 units = 1 mL) before administration.</p></footer>
</div>
<nav class="tabbar" aria-label="Quick">${tabs}</nav>
<script src="${rel}assets/data.js?v=2"></script>
<script src="${rel}assets/app.js?v=2"></script>
${script}
</body>
</html>
`;
  const p = path.join(OUT, file);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, html);
}

// Item links: name -> info page; small Mixing link when the compound has mixing instructions
function itemLinks(name, rel = "") {
  const id = compoundId(name);
  const info = infoHref(id, rel), mix = mixHref(id, rel);
  return { id, info, mix };
}
function nameLink(name, rel = "") {
  const { info } = itemLinks(name, rel);
  return info ? `<a class="name-link" href="${info}">${esc(name)}</a>` : esc(name);
}
const productLink = (name) => (PRODUCTS[name] ? `<a class="lk prod" href="${PRODUCTS[name]}" target="_blank" rel="noopener">Product ↗</a>` : "");
function linkRow(name, rel = "") {
  const { info, mix } = itemLinks(name, rel);
  return `<div class="links">${info ? `<a class="lk info" href="${info}">ⓘ Info</a>` : ""}${mix ? `<a class="lk mix" href="${mix}">⚗ Mixing</a>` : ""}${productLink(name)}</div>`;
}

// glass card for static pages (Week)
function staticCard(it, slotName) {
  const v0 = vendorOf(it); const v = v0 && !it.dosage.includes(v0) ? v0 : null;
  return `<div class="gcard ${slotName.toLowerCase()}" data-item="${esc(it.name)}">
  <div class="gc-top"><div class="ico">${itemIcon(it.name)}</div><div class="gc-body">
    <div class="gc-title"><h3>${nameLink(it.name)}</h3><span class="badges"><span class="badge paused-badge">Paused</span>${vendorBadge(v)}</span></div>
    <div class="gc-dose"><span class="lbl">Dosage:</span> <span class="val">${linkify(it.dosage)}</span></div>
    ${linkRow(it.name)}
    <details class="gc-notes"><summary>Notes</summary><div>${linkify(it.notes)}</div></details>
  </div></div></div>`;
}

// ===== Today (dynamic) =====
page({
  file: "index.html",
  title: "Today",
  mainClass: "today",
  beforeMain: `<div class="daybar" id="daybar">
  <div class="daybar-in">
    <div class="db-left"><h2 id="dayName">Today</h2><div class="proto"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/></svg><span id="protoLabel">Active Protocol //</span></div></div>
    <div class="db-nav"><button id="prev" aria-label="Previous day"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg></button><div class="dnum" id="shortDate">DEC 00</div><button id="next" aria-label="Next day"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg></button></div>
    <div class="adh"><div class="adh-top"><span class="adh-lbl">Daily adherence <b id="adhCount">0/0 taken</b></span><span class="adh-pct" id="adhPct">0%</span></div><div class="bar"><div id="adhBar"></div></div><div class="adh-sub"><span id="dayStreak" class="streakchip">🔥 0-day streak</span><button id="todayBtn" class="todaybtn">↩ Back to today</button><span class="saved">💾 Saved on this device</span></div></div>
  </div>
</div>`,
  body: `<noscript><p class="note">Turn on JavaScript to see today's checklist, or open the <a href="week.html">full week schedule</a>.</p></noscript>
<div class="max4"><div id="slots" class="cols"></div>
<div class="glass notice" id="notice"><b>💾 History saves on this device.</b> Taken marks are stored in this browser only (not on a server). Use <a href="history.html">History</a> → <b>Export</b> to back up or move to another device.</div>
<div id="pausedNote" class="note"></div></div>`,
  script: `<script src="assets/today.js?v=2"></script>`,
});

// ===== Week =====
{
  let b = `<div class="max4"><div class="pagehead"><h1>Weekly schedule</h1><p class="lead">Paused items stay visible, dimmed and marked Paused. Pause or resume items on the <a href="protocol.html">Protocol</a> page. Tap a name for its info page, or Mixing for mixing instructions.</p>
<div class="jump">${WD.map((d) => `<a href="#${d.toLowerCase()}">${d.slice(0, 3)}</a>`).join("")}</div></div>`;
  for (const day of WD) {
    b += `<section class="daysec" id="${day.toLowerCase()}"><h2 class="dayh">${day}</h2><div class="cols">`;
    for (const [slot, key] of [["Morning", "morning"], ["Evening", "evening"]]) {
      const list = D.schedule[day][key];
      b += `<div><div class="slot-head ${key}"><h3>${slot}</h3></div>`;
      b += list.length ? list.map((it) => staticCard(it, slot)).join("\n") : `<p class="dim">No protocol scheduled.</p>`;
      b += `</div>`;
    }
    b += `</div></section>`;
  }
  b += `</div>`;
  page({ file: "week.html", title: "Week", body: b });
}

// ===== Protocol (manage + paused) =====
{
  const doseCell = (o) => {
    const vs = Object.values(o.variants);
    return vs.length === 1 ? linkify(vs[0].item.dosage) : vs.map((x) => `${linkify(x.item.dosage)} <span class="dim">(${esc(schedLabel(x))})</span>`).join("<br>");
  };
  const row = (o) => {
    const v = vendorOf(o.item);
    const { info, mix } = itemLinks(o.name);
    return `<tr data-item="${esc(o.name)}">
<td><b>${info ? `<a class="name-link" href="${info}">${esc(o.name)}</a>` : esc(o.name)}</b><div class="links">${info ? `<a class="lk info" href="${info}">ⓘ Info</a>` : ""}${mix ? `<a class="lk mix" href="${mix}">⚗ Mixing</a>` : ""}${productLink(o.name)}</div></td>
<td>${esc(schedLabel(o))}</td>
<td>${doseCell(o)}</td>
<td>${v ? vendorBadge(v) : '<span class="dim">not recorded</span>'}</td>
<td><label class="switch"><input type="checkbox" class="active-toggle" data-name="${esc(o.name)}"><span class="slider"></span><span class="switch-label">On</span></label></td></tr>`;
  };
  const head = `<thead><tr><th>Item</th><th>Schedule</th><th>Dose</th><th>Vendor</th><th>Switch</th></tr></thead>`;
  const sil = D.compounds.sildenafil;
  const b = `<div class="max4"><div class="pagehead"><h1>Manage protocol</h1><p class="lead">Pause or resume any pill or injectable. Paused items are left out of the daily Today list and do not count toward adherence or streaks. Switches are saved in this browser (localStorage).</p>
<p><button id="resetActive">Reset switches to protocol defaults</button></p></div>
<section class="glass pad"><h2>Active by default</h2><div class="tablewrap"><table>${head}<tbody>${uniq.filter((o) => o.active).map(row).join("")}</tbody></table></div></section>
<section class="glass pad" id="paused"><h2>Paused by default</h2>
<p class="note">Paused for now: Fragment 176-191, BPC-157 (AM and PM), TB-500, Ipamorelin, CJC-1295. Tirzepatide stays paused. They are kept so they can be turned back on.</p>
<div class="tablewrap"><table>${head}<tbody>${uniq.filter((o) => !o.active).map(row).join("")}</tbody></table></div></section>
<section class="glass pad"><h2>As needed</h2>
<h3 class="nm"><a class="name-link" href="peptide/sildenafil.html">${esc(sil.name)}</a></h3><p class="note">${esc(sil.description)}</p><div class="links"><a class="lk info" href="peptide/sildenafil.html">ⓘ Info</a></div></section></div>`;
  page({ file: "protocol.html", title: "Protocol", body: b });
}

// ===== Mixing =====
{
  const rows = D.reconstitution.map((r) => {
    const id = compoundId(r.item);
    const idAttr = id ? ` id="mix-${slug(id)}"` : "";
    return `<tr${idAttr} class="mixrow"><td><b>${id ? `<a class="name-link" href="peptide/${slug(id)}.html">${linkify(r.item)}</a>` : linkify(r.item)}</b>${id ? `<div class="links"><a class="lk info" href="peptide/${slug(id)}.html">ⓘ Info</a></div>` : ""}</td><td>${linkify(r.instruction)}</td></tr>`;
  });
  const b = `<div class="max4"><div class="pagehead"><h1>Mixing instructions</h1><p class="lead">Reconstitution, once per vial. Tap a name for its info page.</p></div>
<section class="glass pad"><div class="tablewrap"><table class="mixtable"><thead><tr><th>Item</th><th>Instruction</th></tr></thead><tbody>${rows.join("")}</tbody></table></div>
<p class="note">Fragment 176-191 item notes describe a 5 mg vial reconstituted with 2 mL bacteriostatic water; the reconstitution list above uses a 2 mg vial (10u = 100 mcg). Both figures are kept as recorded.</p></section>
<div class="callout"><b>Advisory</b> Verify all dosage units on an insulin syringe (100 units = 1 mL) before administration.</div>
<div class="jump"><a href="notes.html">Administration notes</a><a href="reserve.html">Reserve stock mixes</a><a href="vendors.html">Vendors</a></div></div>`;
  page({ file: "mixing.html", title: "Mixing", body: b });
}

// ===== Notes =====
{
  const b = `<div class="max4"><div class="pagehead"><h1>Protocol notes</h1>
<div class="jump"><a href="#admin">Administration notes</a><a href="#usage">Weekly vial usage</a><a href="#future">Future protocol</a><a href="mixing.html">Mixing</a></div></div>
<section class="glass pad" id="admin"><h2>Administration notes</h2><ul>${D.administrationNotes.map((n) => `<li>${linkify(n)}</li>`).join("")}</ul></section>
<section class="glass pad" id="usage"><h2>Weekly vial usage (current protocol)</h2><div class="tablewrap"><table><thead><tr><th>Compound</th><th>Rate</th></tr></thead><tbody>${D.weeklyVialUsage.map(([a, c]) => `<tr><td><b>${linkify(a)}</b></td><td>${linkify(c)}</td></tr>`).join("")}</tbody></table></div></section>
<section class="glass pad" id="reserve-note"><h2>Reserve stock</h2><ul>${D.reserveStock.map((n) => `<li>${linkify(n)}</li>`).join("")}</ul><p><a href="reserve.html">Open reserve stock page →</a></p></section>
<section class="glass pad" id="future"><h2>Future aggressive protocol (post-stock)</h2><ul>${D.futureProtocol.map((n) => `<li>${esc(n)}</li>`).join("")}</ul></section>
<div class="callout"><b>Advisory</b> Verify all dosage units on an insulin syringe (100 units = 1 mL) before administration.</div></div>`;
  page({ file: "notes.html", title: "Notes", body: b });
}

// ===== Reserve =====
page({
  file: "reserve.html",
  title: "Reserve stock",
  body: `<div class="max4"><div class="pagehead"><h1>Reserve stock</h1></div><section class="glass pad">
<ul>${D.reserveStock.map((n) => `<li>${linkify(n)}</li>`).join("")}</ul>
<div class="jump"><a href="${VENDORS.Kits4Less}" target="_blank" rel="noopener">Kits4Less ↗</a><a href="${VENDORS.AgelessRx}" target="_blank" rel="noopener">AgelessRx ↗</a><a href="peptide/nad-plus.html">NAD+ info</a><a href="mixing.html#mix-nad-plus">NAD+ mixing</a><a href="peptide/glutathione.html">Glutathione info</a><a href="mixing.html#mix-glutathione">Glutathione mixing</a></div></section></div>`,
});

// ===== Vendors =====
{
  const li = (o) => { const { info, mix } = itemLinks(o.name); return `<li>${info ? `<a class="name-link" href="${info}">${esc(o.name)}</a>` : esc(o.name)} — ${esc(o.item.dosage)}${o.active ? "" : " (paused)"}${mix ? ` · <a class="lk mix" href="${mix}">⚗ Mixing</a>` : ""}${PRODUCTS[o.name] ? ` · ${productLink(o.name)}` : ""}</li>`; };
  let b = `<div class="max4"><div class="pagehead"><h1>Vendors</h1><p class="lead">Vendor is shown for items where the regimen names one. Items with no vendor recorded are listed separately.</p></div>`;
  for (const [v, url] of Object.entries(VENDORS)) {
    const inUse = uniq.filter((o) => vendorOf(o.item) === v);
    const reserve = D.reserveStock.filter((r) => r.includes(v));
    b += `<section class="glass pad" id="${v.toLowerCase()}"><h2>${v}</h2><p><a class="btn" href="${url}" target="_blank" rel="noopener">Open ${url.replace("https://", "")} ↗</a></p>
<h3 class="subh">In use</h3><ul>${inUse.map(li).join("") || "<li class='dim'>None</li>"}</ul>
<h3 class="subh">Reserve</h3><ul>${reserve.map((r) => `<li>${linkify(r)}</li>`).join("") || "<li class='dim'>None</li>"}</ul></section>`;
  }
  const noUrl = [...new Set(uniq.map((o) => vendorOf(o.item)).filter((v) => v && !VENDORS[v]))];
  for (const v of noUrl) {
    const inUse = uniq.filter((o) => vendorOf(o.item) === v);
    b += `<section class="glass pad" id="${v.toLowerCase().replace(/[^a-z0-9]+/g, "-")}"><h2>${v}</h2><p class="note">No vendor website recorded.</p>
<h3 class="subh">In use</h3><ul>${inUse.map(li).join("")}</ul></section>`;
  }
  b += `<section class="glass pad"><h2>Vendor not recorded</h2><ul>${uniq.filter((o) => !vendorOf(o.item)).map(li).join("")}</ul></section></div>`;
  page({ file: "vendors.html", title: "Vendors", body: b });
}

// ===== Compounds (Info) + intel pages =====
{
  const ids = Object.keys(D.compounds);
  const b = `<div class="max4"><div class="pagehead"><h1>Compound info</h1><p class="lead">Intel for each compound in the regimen. Tap a compound for benefits, mechanism, your dose and mixing.</p></div>
<div class="linkgrid">${ids.map((id) => `<a href="peptide/${slug(id)}.html"><b>${esc(D.compounds[id].name)}</b><span>${esc(D.compounds[id].description.slice(0, 90))}${D.compounds[id].description.length > 90 ? "…" : ""}</span>${mixIds.has(id) ? '<em>⚗ has mixing instructions</em>' : ""}</a>`).join("")}</div>
<section class="glass pad cy admin" id="how-to-administer"><h2>How to administer</h2>
<h3 class="subh">1. Clean prep &amp; drawing</h3><ul>
<li>Wash your hands. Wipe the vial's rubber stopper and the injection site with an alcohol swab and let both dry.</li>
<li>Use a fresh syringe/needle every time.</li>
<li>To avoid foaming fragile peptides (HGH, HCG): with the vial upright, inject an amount of air equal to your dose into the top air space, then flip the vial to draw. On tiny 6–12u draws, skip adding air until you feel resistance pulling the plunger back.</li>
<li>Never shake reconstituted vials—swirl gently.</li>
<li>Verify units on a 100-unit insulin syringe (100u = 1 mL).</li></ul>
<h3 class="subh">2. Subcutaneous (SubQ) injections</h3><p class="admin-who">HGH, Glutathione, NAD+, HCG, Retatrutide, Cagrilintide, GHK-Cu</p><ul>
<li>Pinch a fold of skin and inject into the fat layer at 90°. Rotate sites every shot.</li>
<li>Best spots: lower belly (at least 2 inches from the belly button), outer thigh, or upper outer glute/hip ("love handle").</li>
<li><b>GHK-Cu tip:</b> The upper outer glute/hip stings the least. Let the filled syringe warm in your hand for about 1 minute and inject slowly.</li>
<li><b>NAD+ tip:</b> Inject slowly to minimize flushing or heaviness.</li>
<li><b>Never mix in one syringe:</b> Give Retatrutide and Cagrilintide in separate syringes on their own days. Keep peptides separate unless specified.</li></ul>
<h3 class="subh">3. Intramuscular (IM) injections</h3><p class="admin-who">Testosterone Cypionate &amp; MIC + B12</p><ul>
<li>Use separate syringes: Test Cyp is an oil—never mix it with water-based MIC + B12.</li>
<li>Common IM sites: ventrogluteal (side hip), upper outer glute, or outer middle thigh (vastus lateralis).</li>
<li>Use the larger syringe for MIC + B12 (1.5 mL).</li></ul>
<h3 class="subh">4. Storage &amp; safety</h3><ul>
<li>Keep reconstituted peptides and MIC + B12 refrigerated and out of light.</li>
<li>Keep Testosterone Cypionate at room temperature (do not refrigerate).</li>
<li>Discard any vial that turns cloudy, develops floaters, or changes color.</li>
<li>Watch the 28-day sterility window after the first puncture.</li></ul>
<div class="jump"><a href="mixing.html">Mixing instructions</a><a href="notes.html">Administration notes</a><a href="reserve.html">Reserve stock</a></div></section></div>`;
  page({ file: "compounds.html", title: "Info", body: b });
  for (const id of ids) {
    const c = D.compounds[id];
    const mine = uniq.filter((o) => compoundId(o.name) === id);
    const recon = D.reconstitution.filter((r) => compoundId(r.item) === id);
    const usage = D.weeklyVialUsage.filter(([a]) => compoundId(a) === id);
    const mix = mixHref(id, "../");
    let body = `<div class="max3"><a class="backlink" href="../index.html">${ICON.back}BACK TO REGIMEN</a>
<div class="pagehead"><div class="idtag">COMPOUND_ID: ${esc(id.toUpperCase())}</div><h1 class="big">${esc(c.name)}</h1><p class="lead">${linkifyDesc(c.description)}</p>
<div class="links big"><a class="lk info" href="../compounds.html">ⓘ All info</a>${mix ? `<a class="lk mix" href="${mix}">⚗ Mixing</a>` : ""}${Object.entries(PRODUCTS).filter(([n]) => compoundId(n) === id).map(([, u]) => `<a class="lk prod" href="${u}" target="_blank" rel="noopener">Product ↗</a>`).join("")}<a class="lk" href="../index.html">Today</a></div></div>`;
    if (mine.length) {
      body += `<section class="glass pad cy"><h3 class="ph">YOUR DOSAGE</h3>`;
      for (const o0 of mine) for (const o1 of Object.values(o0.variants)) {
        const o = { name: o0.name, active: o0.active, am: o1.am, pm: o1.pm, item: o1.item };
        body += `<div class="dosebox" data-item="${esc(o.name)}"><div class="gc-title"><h3>${esc(o.name)}</h3><span class="badges"><span class="badge paused-badge">Paused</span>${vendorBadge(vendorOf(o.item))}</span></div>
<div class="mono cyan">${esc(schedLabel(o))}</div><div class="gc-dose"><span class="lbl">Dosage:</span> <span class="val">${linkify(o.item.dosage)}</span></div><div class="notes">${linkify(o.item.notes)}</div></div>`;
      }
      body += `</section>`;
    } else if (id === "sildenafil") {
      body += `<section class="glass pad cy"><h3 class="ph">YOUR DOSAGE</h3><p>As needed, not on a schedule. Max 1 dose per 24 hours.</p></section>`;
    }
    if (recon.length)
      body += `<section class="glass pad pu" id="mixing"><h3 class="ph">MIXING INSTRUCTIONS</h3><div class="tablewrap"><table><tbody>${recon.map((r) => `<tr><td><b>${linkify(r.item)}</b></td><td>${linkify(r.instruction)}</td></tr>`).join("")}</tbody></table></div><p><a class="lk mix" href="${mix}">⚗ See on the Mixing page</a></p></section>`;
    if (usage.length)
      body += `<section class="glass pad cy"><h3 class="ph">VIAL USAGE</h3><ul>${usage.map(([a, r]) => `<li>${linkify(a)}: ${linkify(r)}</li>`).join("")}</ul></section>`;
    body += `<section class="glass pad cy"><h3 class="ph">PRIMARY BENEFITS</h3><ul class="benefits">${c.benefits.map((x) => `<li><i></i><span>${esc(x)}</span></li>`).join("")}</ul></section>
<section class="glass pad pu"><h3 class="ph">MECHANISM OF ACTION</h3><p class="mono-p">${esc(c.mechanism)}</p></section></div>`;
    page({ file: `peptide/${slug(id)}.html`, title: c.name, body, depth: 1 });
  }
}

// ===== History =====
page({
  file: "history.html",
  title: "History",
  body: `<div class="max4"><div class="pagehead"><h1>History</h1>
<p class="lead">Every day's taken and missed items. <b>History saves on this device</b> (in this browser's storage). Export a backup file to keep it safe or move it to another phone or computer, then Import it there.</p>
<div class="btnrow"><button id="exportBtn" class="primary">⬇ Export JSON</button><button id="importBtn">⬆ Import JSON</button><input type="file" id="importFile" accept="application/json,.json" hidden /></div>
<p id="ioMsg" class="note" role="status"></p></div>
<div id="histSummary" class="glass pad"></div>
<div id="history"></div></div>`,
  script: `<script src="assets/history.js?v=2"></script>`,
});

// ===== data.js for client =====
const clientData = {
  weekdays: WD,
  schedule: Object.fromEntries(WD.map((d) => [d, Object.fromEntries(["morning", "evening"].map((s) => [s, D.schedule[d][s].map((i) => {
    const id = compoundId(i.name);
    return { ...i, vendor: vendorOf(i), slug: id ? slug(id) : null, mix: id && mixIds.has(id) ? `mixing.html#mix-${slug(id)}` : null, injectable: injectable(i.name), product: PRODUCTS[i.name] || null };
  })]))])),
  vendors: VENDORS,
  historicalLogs: D.historicalLogs,
  protocolItems: uniq.map((o) => ({ name: o.name, schedule: schedLabel(o), active: o.active })),
};
fs.writeFileSync(path.join(OUT, "assets/data.js"), "window.FLT=" + JSON.stringify(clientData) + ";\n");
console.log("built", Object.keys(D.compounds).length, "intel pages; mixing anchors:", [...mixIds].join(","));
