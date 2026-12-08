// Today: sticky day bar, Morning/Evening dose cards with a big "Taken" toggle, saved to localStorage.
(function () {
  var F = window.FLT, MONTHS = ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];
  var sel = F.sod(new Date()), q = new URLSearchParams(location.search).get("date");
  if (q && /^\d{4}-\d{2}-\d{2}$/.test(q)) sel = F.parseIso(q);
  var ICON = {
    inj: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m18 2 4 4"/><path d="m17 7 3-3"/><path d="M19 9 8.7 19.3c-1 1-2.5 1-3.4 0l-.6-.6c-1-1-1-2.5 0-3.4L15 5"/><path d="m9 11 4 4"/><path d="m5 19-3 3"/><path d="m14 4 6 6"/></svg>',
    pill: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/></svg>',
    check: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
    sun: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>',
    moon: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>'
  };
  function itemStreak(logs, slot, item) {
    var k = F.key(slot, item.name), cur = F.sod(sel), n = 0, i, guard = 0;
    function sched(d) { var day = F.schedule[F.weekday(d)], l = slot === "Morning" ? day.morning : day.evening; return l.some(function (x) { return x.name === item.name; }); }
    // if selected day not yet taken, start counting from the previous scheduled day
    for (i = 0; i < 400; i++) {
      if (!sched(cur)) { cur = F.shift(cur, -1); continue; }
      if (logs[F.iso(cur)] && logs[F.iso(cur)][k]) { n++; cur = F.shift(cur, -1); }
      else if (n === 0 && F.iso(cur) === F.iso(sel)) { cur = F.shift(cur, -1); }
      else break;
    }
    return n;
  }
  function dayStreak(logs) { // consecutive days (ending today/selected, or the day before if still open) with 100% of scheduled items taken
    var cur = F.sod(sel), n = 0, i;
    for (i = 0; i < 400; i++) {
      var st = F.dayStats(F.iso(cur), logs), complete = st.scheduled > 0 && st.taken.length === st.scheduled;
      if (complete) { n++; cur = F.shift(cur, -1); }
      else if (n === 0 && F.iso(cur) === F.iso(sel)) { cur = F.shift(cur, -1); }
      else break;
    }
    return n;
  }
  function card(slot, it, idx, logs, times, id) {
    var key = F.key(slot, it.name), on = !!(logs[id] && logs[id][key]), ts = times[id] && times[id][key], s = itemStreak(logs, slot, it);
    var cls = slot.toLowerCase();
    var name = it.slug ? '<a class="name-link" href="peptide/' + it.slug + '.html">' + F.esc(it.name) + "</a>" : F.esc(it.name);
    var links = '<div class="links">' + (it.slug ? '<a class="lk info" href="peptide/' + it.slug + '.html">ⓘ Info</a>' : "") + (it.mix ? '<a class="lk mix" href="' + it.mix + '">⚗ Mixing</a>' : "") +
      (it.product ? '<a class="lk prod" href="' + it.product + '" target="_blank" rel="noopener">Product ↗</a>' : "") + (it.vendor && it.dosage.indexOf(it.vendor) < 0 ? (F.vendors[it.vendor] ? '<a class="badge vendor" href="' + F.vendors[it.vendor] + '" target="_blank" rel="noopener">' + it.vendor + " ↗</a>" : '<span class="badge vendor">' + it.vendor + "</span>") : "") + "</div>";
    var btn = '<button class="taken' + (on ? " is-on" : "") + '" data-key="' + F.esc(key) + '" aria-pressed="' + on + '" aria-label="' + (on ? "Taken, tap to undo " : "Mark taken ") + F.esc(it.name) + '">' +
      (on ? '<span class="tk-ic">' + ICON.check + '</span><span class="tk-t"><b>Taken</b><small>' + (ts ? F.fmtTime(ts, id) + " · " : "") + "tap to undo</small></span>"
          : '<span class="tk-ic empty"></span><span class="tk-t"><b>Taken</b><small>tap to confirm</small></span>') + "</button>";
    return '<div class="gcard ' + cls + (on ? " done" : "") + '"><div class="gc-top"><div class="ico">' + (on ? ICON.check : (it.injectable ? ICON.inj : ICON.pill)) + '</div><div class="gc-body">' +
      '<div class="gc-title"><h3>' + name + '</h3><span class="flame' + (s > 0 ? " hot" : "") + '">🔥 ' + s + "</span></div>" +
      '<div class="gc-dose"><span class="lbl">Dosage:</span> <span class="val">' + F.link(it.dosage) + "</span></div>" + links +
      '<details class="gc-notes"><summary>Notes</summary><div>' + F.link(it.notes) + "</div></details></div></div>" + btn +
      '<div class="itemno">ITEM_' + ("00" + idx).slice(-3) + "</div></div>";
  }
  function render() {
    var logs = F.logs(), times = F.times(), id = F.iso(sel), day = F.weekday(sel), proto = F.schedule[day], isToday = id === F.iso(F.sod(new Date()));
    document.getElementById("dayName").textContent = day;
    document.getElementById("protoLabel").textContent = "Active Protocol // " + id.replace(/-/g, ".");
    document.getElementById("shortDate").textContent = MONTHS[sel.getMonth()] + " " + ("0" + sel.getDate()).slice(-2);
    document.getElementById("todayBtn").style.display = isToday ? "none" : "inline-block";
    var st = F.dayStats(id, logs), n = 0, html = "", paused = 0;
    [["Morning", proto.morning, ICON.sun], ["Evening", proto.evening, ICON.moon]].forEach(function (p) {
      var slot = p[0], list = p[1].filter(function (i) { return F.isActive(i.name); });
      paused += p[1].length - list.length;
      var done = list.filter(function (i) { return logs[id] && logs[id][F.key(slot, i.name)]; }).length;
      html += '<section class="slot ' + slot.toLowerCase() + '" id="' + slot.toLowerCase() + '"><div class="slot-head ' + slot.toLowerCase() + '"><div class="sicon">' + p[2] + "</div><h3>" + slot + '</h3><span class="cnt">' + done + "/" + list.length + " TAKEN</span></div>";
      if (!list.length) html += '<p class="dim empty">No protocol scheduled.</p>';
      list.forEach(function (it) { html += card(slot, it, n++, logs, times, id); });
      html += "</section>";
    });
    document.getElementById("slots").innerHTML = html;
    document.getElementById("adhPct").textContent = st.pct + "%";
    document.getElementById("adhCount").textContent = st.taken.length + "/" + st.scheduled + " taken";
    var bar = document.getElementById("adhBar"); bar.style.width = st.pct + "%"; bar.className = st.pct >= 100 ? "full" : "";
    var ds = dayStreak(logs);
    var el = document.getElementById("dayStreak"); el.textContent = "🔥 " + ds + "-day streak"; el.className = "streakchip" + (ds > 0 ? " hot" : "");
    document.getElementById("pausedNote").innerHTML = paused ? paused + ' paused item' + (paused > 1 ? "s" : "") + ' left out of today\'s list. <a href="protocol.html#paused">Manage on Protocol →</a>' : "";
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest(".taken") : null;
    if (!b) return;
    var id = F.iso(sel), key = b.getAttribute("data-key"), on = !(F.logs()[id] && F.logs()[id][key]);
    var y = window.scrollY; F.setTaken(id, key, on); render(); window.scrollTo(0, y);
  });
  document.getElementById("prev").onclick = function () { sel = F.shift(sel, -1); render(); };
  document.getElementById("next").onclick = function () { sel = F.shift(sel, 1); render(); };
  document.getElementById("todayBtn").onclick = function () { sel = F.sod(new Date()); render(); };
  // re-render after midnight / when returning to the tab
  document.addEventListener("visibilitychange", function () { if (!document.hidden && !new URLSearchParams(location.search).get("date")) { var t = F.sod(new Date()); if (F.iso(t) !== F.iso(sel) && F._lastToday !== F.iso(t)) { F._lastToday = F.iso(t); sel = t; } render(); } });
  F._lastToday = F.iso(F.sod(new Date()));
  render();
})();
