// Today dashboard: day navigation, morning/evening checklists, adherence, streaks.
(function () {
  var F = window.FLT, WD = F.weekdays;
  var MONTHS = ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];
  function sod(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function shift(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function iso(d) { var m = d.getMonth() + 1, day = d.getDate(); return d.getFullYear() + "-" + (m < 10 ? "0" : "") + m + "-" + (day < 10 ? "0" : "") + day; }
  function wd(d) { var x = d.getDay(); return WD[x === 0 ? 6 : x - 1]; }
  function key(slot, name) { return slot + "_" + name; }
  function esc(s) { return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
  function lk(s) {
    return esc(s).replace(/Kits4Less|AgelessRx/g, function (v) { return '<a class="vendor-link" href="' + F.vendors[v] + '" target="_blank" rel="noopener">' + v + "</a>"; });
  }
  function scheduled(d, slot, name) {
    var day = F.schedule[wd(d)], list = slot === "Morning" ? day.morning : day.evening;
    return list.some(function (i) { return i.name === name; });
  }
  function streak(logs, sel, slot, name, active) {
    var k = key(slot, name), cur = sod(sel), i;
    if (!active) {
      var found = false;
      for (i = 0; i < 365; i++) {
        if (!scheduled(cur, slot, name)) { cur = shift(cur, -1); continue; }
        if (logs[iso(cur)] && logs[iso(cur)][k]) { found = true; break; }
        cur = shift(cur, -1);
      }
      if (!found) return 0;
    }
    var n = 0;
    for (i = 0; i < 365; i++) {
      if (!scheduled(cur, slot, name)) { cur = shift(cur, -1); continue; }
      if (logs[iso(cur)] && logs[iso(cur)][k]) { n++; cur = shift(cur, -1); } else break;
    }
    return n;
  }
  var params = new URLSearchParams(location.search), sel = sod(new Date());
  if (params.get("date") && /^\d{4}-\d{2}-\d{2}$/.test(params.get("date"))) {
    var p = params.get("date").split("-"); sel = new Date(+p[0], +p[1] - 1, +p[2]);
  }
  function render() {
    var logs = F.logs(), id = iso(sel), day = wd(sel), proto = F.schedule[day], dl = logs[id] || {};
    document.getElementById("dayName").textContent = day;
    document.getElementById("protoLabel").textContent = "Active protocol // " + day.toUpperCase();
    document.getElementById("shortDate").textContent = MONTHS[sel.getMonth()] + " " + sel.getDate();
    document.getElementById("today").classList.toggle("primary", id === iso(sod(new Date())));
    var total = 0, done = 0, html = "";
    [["Morning", proto.morning], ["Evening", proto.evening]].forEach(function (pair) {
      var slot = pair[0], list = pair[1], act = list.filter(function (i) { return F.isActive(i.name); });
      total += act.length;
      act.forEach(function (i) { if (dl[key(slot, i.name)]) done++; });
      var paused = list.length - act.length;
      html += '<div class="slotblock" id="' + slot.toLowerCase() + '"><div class="slot-head ' + slot.toLowerCase() + '"><h3>' + slot + '</h3><span class="mono">' + act.length + " items" + (paused ? " · " + paused + " paused" : "") + "</span></div>";
      if (!list.length) html += '<p class="dim">No protocol scheduled.</p>';
      list.forEach(function (i, idx) {
        var on = F.isActive(i.name), c = !!dl[key(slot, i.name)], s = streak(logs, sel, slot, i.name, on);
        html += '<div class="card ' + slot.toLowerCase() + (on ? "" : " is-paused") + (c && on ? " done" : "") + '">' +
          '<button class="check" data-slot="' + slot + '" data-name="' + esc(i.name) + '"' + (on ? "" : " disabled") + ' aria-label="Toggle ' + esc(i.name) + '">' + (c && on ? "✓" : "") + "</button>" +
          '<div class="card-main"><div class="card-head"><span class="name">' + esc(i.name) + '</span><span class="badges">' +
          (on ? "" : '<span class="badge paused-badge" style="display:inline-block">Paused</span>') +
          (i.vendor ? '<a class="badge vendor" href="' + F.vendors[i.vendor] + '" target="_blank" rel="noopener">' + i.vendor + " ↗</a>" : "") +
          (s > 0 ? '<span class="badge streak">' + s + "-day streak</span>" : "") + "</span></div>" +
          '<div class="dose">' + lk(i.dosage) + '</div><div class="notes">' + lk(i.notes) + "</div>" +
          '<div class="actions">' + (i.slug ? '<a class="intel" href="peptide/' + i.slug + '.html">View intel →</a>' : "") +
          '<button class="linkbtn pause" data-name="' + esc(i.name) + '">' + (on ? "Pause" : "Resume") + "</button></div></div></div>";
      });
      html += "</div>";
    });
    document.getElementById("slots").innerHTML = html;
    var pct = total ? Math.round(done / total * 100) : 0, a = document.getElementById("adherence");
    a.textContent = "Daily adherence " + pct + "%";
    a.className = "mono adh " + (pct >= 100 ? "ok" : pct > 0 ? "warn" : "dim");
  }
  document.addEventListener("click", function (e) {
    var t = e.target;
    if (t.classList.contains("check")) {
      var id = iso(sel), logs = F.logs(), d = Object.assign({}, logs[id] || {}), k = key(t.getAttribute("data-slot"), t.getAttribute("data-name"));
      d[k] = !d[k]; F.setDayLog(id, d); render();
    } else if (t.classList.contains("pause")) {
      var n = t.getAttribute("data-name"); F.setActive(n, !F.isActive(n)); render();
    }
  });
  document.getElementById("prev").onclick = function () { sel = shift(sel, -1); render(); };
  document.getElementById("next").onclick = function () { sel = shift(sel, 1); render(); };
  document.getElementById("today").onclick = function () { sel = sod(new Date()); render(); };
  render();
})();
