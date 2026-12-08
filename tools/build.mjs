// Generates the static site in ./site from source/regimen-data.json
// (data extracted verbatim from the Grok Bot "Fountain Life Tracker" Page).
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const D = JSON.parse(fs.readFileSync(path.join(root, "source/regimen-data.json"), "utf8"));
const OUT = path.join(root, "site");
const VENDORS = {
  Kits4Less: "https://kits4less.is",
  AgelessRx: "https://www.agelessrx.com",
};

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const slug = (id) => id.replace(/\+/g, "-plus");
const linkify = (s) =>
  esc(s).replace(/Kits4Less|AgelessRx/g, (v) => `<a class="vendor-link" href="${VENDORS[v]}" target="_blank" rel="noopener">${v}</a>`);
const vendorOf = (item) => {
  const m = /Vendor: (Kits4Less|AgelessRx)/.exec(item.notes) || /· (Kits4Less|AgelessRx)/.exec(item.dosage);
  return m ? m[1] : null;
};
const vendorBadge = (v) => (v ? `<a class="badge vendor" href="${VENDORS[v]}" target="_blank" rel="noopener">${v} ↗</a>` : "");

const WD = D.weekdays;
const compoundId = (n) => {
  const i = n.toLowerCase();
  const r = [["frag", "frag-176-191"], ["hgh", "hgh"], ["testosterone", "testosterone"], ["glutathione", "glutathione"], ["nad", "nad+"], ["ipamorelin", "ipamorelin"], ["cjc", "cjc-1295"], ["tb-500", "tb-500"], ["bpc", "bpc-157"], ["retatrutide", "retatrutide"], ["hcg", "hcg"], ["cagrilintide", "cagrilintide"], ["ghk", "ghk-cu"], ["sildenafil", "sildenafil"], ["mounjaro", "mounjaro"], ["tirzepatide", "mounjaro"], ["tadalafil", "tadalafil"], ["finasteride", "finasteride"], ["hormone advantage", "hormone-advantage"], ["proomega", "proomega"], ["omega", "proomega"], ["homocysteine", "homocysteine-supreme"], ["creatine", "creatine"], ["multivitamin", "one-multi"], ["o.n.e", "one-multi"], ["dhea", "dhea"], ["coq", "coq10"]];
  for (const [k, v] of r) if (i.includes(k)) return v;
  return null;
};

// ---- derive unique items, schedule labels, default active ----
const items = []; // {name, slotDays:{Morning:[],Evening:[]}, item, active}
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

// ---- page shell ----
const NAV = [
  ["index.html", "Today"],
  ["week.html", "Week"],
  ["protocol.html", "Protocol"],
  ["mixing.html", "Mixing"],
  ["notes.html", "Notes"],
  ["reserve.html", "Reserve stock"],
  ["vendors.html", "Vendors"],
  ["compounds.html", "Compounds"],
  ["history.html", "History"],
];
function page({ file, title, body, depth = 0, script = "" }) {
  const rel = "../".repeat(depth);
  const nav = NAV.map(([h, l]) => `<a href="${rel}${h}"${h === (depth ? "compounds.html" : file) ? ' class="active"' : ""}>${l}</a>`).join("");
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<meta name="apple-mobile-web-app-capable" content="yes" />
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
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Orbitron:wght@400;500;700;900&family=Rajdhani:wght@300;400;500;600;700&family=JetBrains+Mono:wght@300;400;500;700&display=swap" rel="stylesheet" />
<link rel="stylesheet" href="${rel}assets/style.css" />
</head>
<body data-rel="${rel}">
<div class="bg"></div>
<header class="top">
  <a class="brand" href="${rel}index.html"><span class="logo">FOUNTAIN</span> <span class="logo2">LIFE</span><small>Bio-Metric Regimen Tracker</small></a>
  <nav>${nav}</nav>
</header>
<main>
${body}
</main>
<footer>System Version 2.4.1 // Authorized Personnel Only. Verify all dosage units on an insulin syringe (100 units = 1 mL) before administration.</footer>
<script src="${rel}assets/data.js"></script>
<script src="${rel}assets/app.js"></script>
${script}
</body>
</html>
`;
  const p = path.join(OUT, file);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, html);
}

// ---- item card (static, used by week/protocol pages) ----
function staticCard(it, slotName) {
  const v = vendorOf(it);
  const id = compoundId(it.name);
  return `<div class="card ${slotName.toLowerCase()}" data-item="${esc(it.name)}" data-default-active="${it.active !== false}">
  <div class="card-main">
    <div class="card-head"><span class="name">${esc(it.name)}</span><span class="badges"><span class="badge paused-badge">Paused</span>${vendorBadge(v)}</span></div>
    <div class="dose">${linkify(it.dosage)}</div>
    <div class="notes">${linkify(it.notes)}</div>
    ${id ? `<a class="intel" href="peptide/${slug(id)}.html">View intel →</a>` : ""}
  </div>
</div>`;
}

// ===== Today (dynamic) =====
page({
  file: "index.html",
  title: "Today",
  body: `<section class="panel">
  <div class="day-head">
    <h1 id="dayName">Today</h1>
    <div class="day-nav"><button id="prev">Previous</button><button id="today" class="primary">Today</button><button id="next">Next</button></div>
  </div>
  <div class="meta"><span class="mono cyan" id="protoLabel"></span><span class="mono dim" id="shortDate"></span><span class="mono adh" id="adherence"></span></div>
  <div class="jump"><a href="#morning">Morning</a><a href="#evening">Evening</a><a href="week.html">Full week</a><a href="protocol.html#paused">Paused items</a><a href="mixing.html">Mixing</a><a href="reserve.html">Reserve stock</a></div>
  <noscript><p class="note">Turn on JavaScript to see today's checklist, or open the <a href="week.html">full week schedule</a>.</p></noscript>
  <div id="slots"></div>
</section>
<section class="panel">
  <h2>Quick links</h2>
  <div class="linkgrid">
    <a href="week.html"><b>Week</b><span>All seven days, morning and evening</span></a>
    <a href="protocol.html"><b>Protocol</b><span>Every item, schedule, vendor, pause switches</span></a>
    <a href="mixing.html"><b>Mixing</b><span>Reconstitution per vial, units and mg</span></a>
    <a href="notes.html"><b>Notes</b><span>Administration notes, vial usage, future protocol</span></a>
    <a href="reserve.html"><b>Reserve stock</b><span>Kits4Less NAD+ and glutathione, frozen</span></a>
    <a href="vendors.html"><b>Vendors</b><span>Kits4Less and AgelessRx links</span></a>
    <a href="compounds.html"><b>Compounds</b><span>Intel on every compound</span></a>
    <a href="history.html"><b>History</b><span>Check-off logs</span></a>
  </div>
</section>`,
  script: `<script src="assets/today.js"></script>`,
});

// ===== Week =====
{
  let b = `<section class="panel"><h1>Weekly schedule</h1>
<p class="note">Paused items stay visible, dimmed and marked Paused. You can pause or resume items on the <a href="protocol.html">Protocol</a> page; changes are saved on this device.</p>
<div class="jump">${WD.map((d) => `<a href="#${d.toLowerCase()}">${d.slice(0, 3)}</a>`).join("")}</div></section>`;
  for (const day of WD) {
    b += `<section class="panel" id="${day.toLowerCase()}"><h2>${day}</h2>`;
    for (const [slot, key] of [["Morning", "morning"], ["Evening", "evening"]]) {
      const list = D.schedule[day][key];
      b += `<h3 class="slot ${key}">${slot}</h3>`;
      b += list.length ? list.map((it) => staticCard(it, slot)).join("\n") : `<p class="dim">No protocol scheduled.</p>`;
    }
    b += `</section>`;
  }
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
    const id = compoundId(o.name);
    return `<tr data-item="${esc(o.name)}" data-default-active="${o.active}">
<td><b>${id ? `<a href="peptide/${slug(id)}.html">${esc(o.name)}</a>` : esc(o.name)}</b></td>
<td>${esc(schedLabel(o))}</td>
<td>${doseCell(o)}</td>
<td>${v ? vendorBadge(v) : '<span class="dim">not recorded</span>'}</td>
<td><label class="switch"><input type="checkbox" class="active-toggle" data-name="${esc(o.name)}"><span class="slider"></span><span class="switch-label">On</span></label></td></tr>`;
  };
  const head = `<thead><tr><th>Item</th><th>Schedule</th><th>Dose</th><th>Vendor</th><th>Switch</th></tr></thead>`;
  const inj = uniq.filter((o) => o.item.active !== false || !o.active);
  const b = `<section class="panel"><h1>Manage protocol</h1>
<p class="note">Pause or resume any pill or injectable. Paused items stay visible on their days, marked Paused, and do not count toward daily adherence or item counts. They also do not break streaks. Switches are saved in this browser (localStorage); the defaults below are the current protocol.</p>
<p><button id="resetActive">Reset switches to protocol defaults</button></p></section>
<section class="panel"><h2>Active by default</h2><div class="tablewrap"><table>${head}<tbody>${uniq.filter((o) => o.active).map(row).join("")}</tbody></table></div></section>
<section class="panel" id="paused"><h2>Paused by default</h2>
<p class="note">Paused for now: Fragment 176-191, BPC-157 (AM and PM), TB-500, Ipamorelin, CJC-1295. Tirzepatide stays paused. They are kept so they can be turned back on.</p>
<div class="tablewrap"><table>${head}<tbody>${uniq.filter((o) => !o.active).map(row).join("")}</tbody></table></div></section>
<section class="panel"><h2>As needed</h2>
<div class="card"><div class="card-main"><div class="card-head"><span class="name">${esc(D.compounds.sildenafil.name)}</span></div><div class="notes">${esc(D.compounds.sildenafil.description)}</div><a class="intel" href="peptide/sildenafil.html">View intel →</a></div></div></section>`;
  void inj;
  page({ file: "protocol.html", title: "Protocol", body: b });
}

// ===== Mixing =====
{
  const rows = D.reconstitution.map((r) => {
    const id = compoundId(r.item);
    return `<tr><td><b>${id ? `<a href="peptide/${slug(id)}.html">${linkify(r.item)}</a>` : linkify(r.item)}</b></td><td>${linkify(r.instruction)}</td></tr>`;
  });
  const b = `<section class="panel"><h1>Reconstitution (once per vial)</h1>
<div class="tablewrap"><table><thead><tr><th>Item</th><th>Instruction</th></tr></thead><tbody>${rows.join("")}</tbody></table></div>
<p class="note">Fragment 176-191 item notes describe a 5 mg vial reconstituted with 2 mL bacteriostatic water; the reconstitution list above uses a 2 mg vial (10u = 100 mcg). Both figures are kept as recorded.</p>
<div class="callout"><b>Advisory</b> Verify all dosage units on an insulin syringe (100 units = 1 mL) before administration.</div>
<div class="jump"><a href="notes.html">Administration notes</a><a href="reserve.html">Reserve stock mixes</a><a href="vendors.html">Vendors</a></div></section>`;
  page({ file: "mixing.html", title: "Mixing", body: b });
}

// ===== Notes =====
{
  const b = `<section class="panel"><h1>Protocol notes</h1>
<div class="jump"><a href="#admin">Administration notes</a><a href="#usage">Weekly vial usage</a><a href="#future">Future protocol</a></div></section>
<section class="panel" id="admin"><h2>Administration notes</h2><ul>${D.administrationNotes.map((n) => `<li>${linkify(n)}</li>`).join("")}</ul></section>
<section class="panel" id="usage"><h2>Weekly vial usage (current protocol)</h2><div class="tablewrap"><table><thead><tr><th>Compound</th><th>Rate</th></tr></thead><tbody>${D.weeklyVialUsage.map(([a, c]) => `<tr><td><b>${linkify(a)}</b></td><td>${linkify(c)}</td></tr>`).join("")}</tbody></table></div></section>
<section class="panel" id="reserve-note"><h2>Reserve stock</h2><ul>${D.reserveStock.map((n) => `<li>${linkify(n)}</li>`).join("")}</ul><p><a href="reserve.html">Open reserve stock page →</a></p></section>
<section class="panel" id="future"><h2>Future aggressive protocol (post-stock)</h2><ul>${D.futureProtocol.map((n) => `<li>${esc(n)}</li>`).join("")}</ul></section>
<div class="callout"><b>Advisory</b> Verify all dosage units on an insulin syringe (100 units = 1 mL) before administration.</div>`;
  page({ file: "notes.html", title: "Notes", body: b });
}

// ===== Reserve =====
page({
  file: "reserve.html",
  title: "Reserve stock",
  body: `<section class="panel"><h1>Reserve stock</h1>
<ul>${D.reserveStock.map((n) => `<li>${linkify(n)}</li>`).join("")}</ul>
<div class="jump"><a href="${VENDORS.Kits4Less}" target="_blank" rel="noopener">Kits4Less ↗</a><a href="${VENDORS.AgelessRx}" target="_blank" rel="noopener">AgelessRx ↗</a><a href="peptide/nad-plus.html">NAD+ intel</a><a href="peptide/glutathione.html">Glutathione intel</a><a href="mixing.html">Mixing</a></div></section>`,
});

// ===== Vendors =====
{
  let b = `<section class="panel"><h1>Vendors</h1><p class="note">Vendor is shown for items where the regimen names one. Items with no vendor recorded are listed separately.</p></section>`;
  for (const [v, url] of Object.entries(VENDORS)) {
    const inUse = uniq.filter((o) => vendorOf(o.item) === v);
    const reserve = D.reserveStock.filter((r) => r.includes(v));
    b += `<section class="panel" id="${v.toLowerCase()}"><h2>${v}</h2><p><a class="btn" href="${url}" target="_blank" rel="noopener">Open ${url.replace("https://", "")} ↗</a></p>
<h3 class="slot">In use</h3><ul>${inUse.map((o) => { const id = compoundId(o.name); return `<li>${id ? `<a href="peptide/${slug(id)}.html">${esc(o.name)}</a>` : esc(o.name)} — ${esc(o.item.dosage)}${o.active ? "" : " (paused)"}</li>`; }).join("") || "<li class='dim'>None</li>"}</ul>
<h3 class="slot">Reserve</h3><ul>${reserve.map((r) => `<li>${linkify(r)}</li>`).join("") || "<li class='dim'>None</li>"}</ul></section>`;
  }
  b += `<section class="panel"><h2>Vendor not recorded</h2><ul>${uniq.filter((o) => !vendorOf(o.item)).map((o) => { const id = compoundId(o.name); return `<li>${id ? `<a href="peptide/${slug(id)}.html">${esc(o.name)}</a>` : esc(o.name)}</li>`; }).join("")}</ul></section>`;
  page({ file: "vendors.html", title: "Vendors", body: b });
}

// ===== Compounds + intel pages =====
{
  const ids = Object.keys(D.compounds);
  const b = `<section class="panel"><h1>Compounds</h1><p class="note">Intel for each compound in the regimen.</p>
<div class="linkgrid">${ids.map((id) => `<a href="peptide/${slug(id)}.html"><b>${esc(D.compounds[id].name)}</b><span>${esc(D.compounds[id].description.slice(0, 90))}${D.compounds[id].description.length > 90 ? "…" : ""}</span></a>`).join("")}</div></section>`;
  page({ file: "compounds.html", title: "Compounds", body: b });
  for (const id of ids) {
    const c = D.compounds[id];
    const mine = uniq.filter((o) => compoundId(o.name) === id);
    const recon = D.reconstitution.filter((r) => compoundId(r.item) === id);
    const usage = D.weeklyVialUsage.filter(([a]) => compoundId(a) === id);
    let body = `<section class="panel"><p><a href="../index.html">← Return to dashboard</a> · <a href="../compounds.html">All compounds</a></p>
<h1>${esc(c.name)}</h1><p class="lead">${esc(c.description)}</p></section>`;
    if (mine.length) {
      body += `<section class="panel"><h2>Dosage in your protocol</h2>`;
      for (const o0 of mine) for (const o1 of Object.values(o0.variants)) {
        const o = { name: o0.name, active: o0.active, am: o1.am, pm: o1.pm, item: o1.item };
        const v = vendorOf(o.item);
        body += `<div class="card" data-item="${esc(o.name)}" data-default-active="${o.active}"><div class="card-main"><div class="card-head"><span class="name">${esc(o.name)}</span><span class="badges"><span class="badge paused-badge">Paused</span>${vendorBadge(v)}</span></div>
<div class="mono cyan">${esc(schedLabel(o))}</div><div class="dose">${linkify(o.item.dosage)}</div><div class="notes">${linkify(o.item.notes)}</div></div></div>`;
      }
      const seen = new Set();
      body += `</section>`;
      void seen;
    } else if (id === "sildenafil") {
      body += `<section class="panel"><h2>Dosage in your protocol</h2><p>As needed, not on a schedule. Max 1 dose per 24 hours.</p></section>`;
    }
    if (recon.length)
      body += `<section class="panel"><h2>Mixing</h2><div class="tablewrap"><table><tbody>${recon.map((r) => `<tr><td><b>${linkify(r.item)}</b></td><td>${linkify(r.instruction)}</td></tr>`).join("")}</tbody></table></div></section>`;
    if (usage.length)
      body += `<section class="panel"><h2>Vial usage</h2><ul>${usage.map(([a, r]) => `<li>${linkify(a)}: ${linkify(r)}</li>`).join("")}</ul></section>`;
    body += `<section class="panel"><h2>Primary benefits</h2><ul>${c.benefits.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></section>
<section class="panel"><h2>Mechanism of action</h2><p>${esc(c.mechanism)}</p></section>`;
    page({ file: `peptide/${slug(id)}.html`, title: c.name, body, depth: 1 });
  }
}

// ===== History =====
page({
  file: "history.html",
  title: "History",
  body: `<section class="panel"><h1>Check-off history</h1>
<p class="note">${Object.keys(D.historicalLogs).length} days imported from the earlier tracker, plus anything you check off on this device. Check-offs are saved in this browser only.</p>
<div id="history"></div></section>`,
  script: `<script src="assets/history.js"></script>`,
});

// ===== data.js for client =====
const clientData = {
  weekdays: WD,
  schedule: Object.fromEntries(WD.map((d) => [d, {
    morning: D.schedule[d].morning.map((i) => ({ ...i, vendor: vendorOf(i), slug: compoundId(i.name) ? slug(compoundId(i.name)) : null })),
    evening: D.schedule[d].evening.map((i) => ({ ...i, vendor: vendorOf(i), slug: compoundId(i.name) ? slug(compoundId(i.name)) : null })),
  }])),
  vendors: VENDORS,
  historicalLogs: D.historicalLogs,
  protocolItems: uniq.map((o) => ({ name: o.name, schedule: schedLabel(o), active: o.active })),
};
fs.writeFileSync(path.join(OUT, "assets/data.js"), "window.FLT=" + JSON.stringify(clientData) + ";\n");
console.log("built", fs.readdirSync(OUT).length, "entries;", Object.keys(D.compounds).length, "intel pages");
