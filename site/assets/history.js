(function () {
  var F = window.FLT;
  function render() {
    var logs = F.logs(), times = F.times(), days = Object.keys(logs).filter(function (d) { return Object.keys(logs[d]).some(function (k) { return logs[d][k]; }); }).sort().reverse();
    var tot = 0, n = 0;
    var html = "";
    days.forEach(function (d) {
      var st = F.dayStats(d, logs), imp = F.isImported(d), dt = F.parseIso(d);
      tot += st.pct; n++;
      html += '<article class="glass pad hday"><div class="hday-head"><a class="hdate" href="index.html?date=' + d + '">' + dt.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric", year: "numeric" }) + '</a>' +
        (imp ? '<span class="badge">imported</span>' : "") + '<span class="hpct ' + (st.pct >= 100 ? "full" : "") + '">' + st.taken.length + "/" + st.scheduled + " · " + st.pct + '%</span></div><div class="bar"><div class="' + (st.pct >= 100 ? "full" : "") + '" style="width:' + st.pct + '%"></div></div>' +
        '<div class="hcols"><div><h4>Taken (' + st.taken.length + ")</h4>" + (st.taken.length ? '<ul class="chips">' + st.taken.map(function (s) {
          var ts = times[d] && times[d][s.key]; return '<li class="chip ok ' + s.slot.toLowerCase() + '">✓ ' + F.esc(s.item.name) + (ts ? " <small>" + F.fmtTime(ts, d) + "</small>" : "") + "</li>"; }).join("") + "</ul>" : '<p class="dim">None</p>') +
        (st.extra.length ? '<p class="dim small">Also taken (not on today\'s schedule): ' + st.extra.map(function (k) { return F.esc(k.replace("_", " ")); }).join(", ") + "</p>" : "") + "</div>" +
        '<div><h4>Missed (' + st.missed.length + ")</h4>" + (st.missed.length ? '<ul class="chips">' + st.missed.map(function (s) { return '<li class="chip miss ' + s.slot.toLowerCase() + '">✗ ' + F.esc(s.item.name) + " <small>" + s.slot.toLowerCase() + "</small></li>"; }).join("") + "</ul>" : '<p class="dim">None 🎉</p>') + "</div></div>" +
        (imp ? '<p class="dim small">Imported from the earlier tracker. Missed items use your current schedule and pauses.</p>' : "") + "</article>";
    });
    document.getElementById("history").innerHTML = html || '<p class="dim">No check-offs yet. Tap "Taken" on the Today page.</p>';
    document.getElementById("histSummary").innerHTML = '<b>' + n + '</b> days logged · average adherence <b>' + (n ? Math.round(tot / n) : 0) + '%</b> · <span class="dim">Only days with at least one Taken mark are listed. Tap a date to open or edit that day. Saved on this device only.</span>';
  }
  var msg = document.getElementById("ioMsg");
  document.getElementById("exportBtn").onclick = function () {
    var data = JSON.stringify(F.exportData(), null, 2), blob = new Blob([data], { type: "application/json" }), a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "fountain-life-history-" + F.iso(new Date()) + ".json";
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    msg.textContent = "Exported " + Object.keys(F.logs()).length + " days. Keep the file somewhere safe.";
  };
  document.getElementById("importBtn").onclick = function () { document.getElementById("importFile").click(); };
  document.getElementById("importFile").onchange = function (e) {
    var f = e.target.files[0]; if (!f) return;
    var r = new FileReader();
    r.onload = function () {
      try {
        var obj = JSON.parse(r.result);
        if (!obj || obj.app !== "fountain-life-tracker" || !obj.logs) throw new Error("This doesn't look like a Fountain Life Tracker export.");
        if (!window.confirm("Import " + Object.keys(obj.logs).length + " days? They are merged with the history on this device (nothing is deleted).")) { msg.textContent = "Import cancelled."; return; }
        var res = F.importData(obj); render(); msg.textContent = "Imported " + res.days + " days (" + res.added + " new Taken marks).";
      } catch (err) { msg.textContent = "Import failed: " + err.message; }
      e.target.value = "";
    };
    r.readAsText(f);
  };
  render();
})();
