// Shared logic: storage (localStorage), schedule helpers, export/import.
(function () {
  var AK = "flt.active.v1", LK = "flt.logs.v1", TK = "flt.times.v1";
  var F = window.FLT, WD = F.weekdays;
  function read(k) { try { return JSON.parse(localStorage.getItem(k) || "{}") || {}; } catch (e) { return {}; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }

  // ---- dates ----
  F.sod = function (d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
  F.shift = function (d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); };
  F.iso = function (d) { var m = d.getMonth() + 1, x = d.getDate(); return d.getFullYear() + "-" + (m < 10 ? "0" : "") + m + "-" + (x < 10 ? "0" : "") + x; };
  F.parseIso = function (s) { var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); };
  F.weekday = function (d) { var x = d.getDay(); return WD[x === 0 ? 6 : x - 1]; };
  F.key = function (slot, name) { return slot + "_" + name; };
  F.esc = function (s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); };
  F.link = function (s) {
    return F.esc(s).replace(/Kits4Less|AgelessRx/g, function (v) { return '<a class="vendor-link" href="' + F.vendors[v] + '" target="_blank" rel="noopener">' + v + "</a>"; });
  };

  // ---- pause switches ----
  F.defaultActive = function (name) {
    for (var i = 0; i < F.protocolItems.length; i++) if (F.protocolItems[i].name === name) return F.protocolItems[i].active;
    return true;
  };
  F.isActive = function (name) { var o = read(AK); return name in o ? !!o[name] : F.defaultActive(name); };
  F.setActive = function (name, v) { var o = read(AK); o[name] = !!v; write(AK, o); };
  F.resetActive = function () { write(AK, {}); };

  // ---- history ----
  F.logs = function () {
    var out = {}, h = F.historicalLogs, s = read(LK), k;
    for (k in h) out[k] = h[k];
    for (k in s) out[k] = s[k];
    return out;
  };
  F.times = function () { return read(TK); };
  F.isImported = function (iso) { return !!F.historicalLogs[iso] && !(iso in read(LK)); };
  F.setTaken = function (iso, key, val) {
    var logs = F.logs(), day = Object.assign({}, logs[iso] || {}), t = read(TK), td = Object.assign({}, t[iso] || {});
    day[key] = !!val;
    if (val) td[key] = new Date().toISOString(); else delete td[key];
    var s = read(LK); s[iso] = day;
    var ok = write(LK, s); t[iso] = td; write(TK, t);
    return ok;
  };
  F.scheduled = function (date) { // active scheduled items for a date
    var day = F.schedule[F.weekday(date)], out = [];
    [["Morning", day.morning], ["Evening", day.evening]].forEach(function (p) {
      p[1].forEach(function (i) { if (F.isActive(i.name)) out.push({ slot: p[0], item: i, key: F.key(p[0], i.name) }); });
    });
    return out;
  };
  F.dayStats = function (iso, logs) {
    logs = logs || F.logs();
    var dl = logs[iso] || {}, sc = F.scheduled(F.parseIso(iso)), taken = [], missed = [], seen = {};
    sc.forEach(function (s) { seen[s.key] = 1; (dl[s.key] ? taken : missed).push(s); });
    var extra = Object.keys(dl).filter(function (k) { return dl[k] && !seen[k]; });
    return { scheduled: sc.length, taken: taken, missed: missed, extra: extra, pct: sc.length ? Math.round(taken.length / sc.length * 100) : 0 };
  };
  F.fmtTime = function (isoTs, iso) {
    if (!isoTs) return "";
    var d = new Date(isoTs), t = d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    if (iso && F.iso(d) !== iso) return d.toLocaleDateString([], { month: "short", day: "numeric" }) + " " + t;
    return t;
  };

  // ---- export / import ----
  F.exportData = function () {
    return { app: "fountain-life-tracker", version: 2, exportedAt: new Date().toISOString(), logs: F.logs(), times: read(TK), activeOverrides: read(AK) };
  };
  F.importData = function (obj) {
    if (!obj || typeof obj !== "object" || obj.app !== "fountain-life-tracker" || !obj.logs || typeof obj.logs !== "object") throw new Error("This doesn't look like a Fountain Life Tracker export.");
    var logs = F.logs(), times = read(TK), s = read(LK), days = 0, added = 0, k, j;
    for (k in obj.logs) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(k) || typeof obj.logs[k] !== "object") continue;
      var cur = Object.assign({}, logs[k] || {}), before = Object.keys(cur).filter(function (x) { return cur[x]; }).length;
      for (j in obj.logs[k]) if (obj.logs[k][j] === true) cur[j] = true; else if (!(j in cur)) cur[j] = !!obj.logs[k][j];
      s[k] = cur; days++;
      added += Object.keys(cur).filter(function (x) { return cur[x]; }).length - before;
    }
    if (obj.times && typeof obj.times === "object") for (k in obj.times) { times[k] = Object.assign({}, obj.times[k], times[k] || {}); }
    write(LK, s); write(TK, times);
    if (obj.activeOverrides && typeof obj.activeOverrides === "object") write(AK, Object.assign(read(AK), obj.activeOverrides));
    return { days: days, added: added };
  };

  // ---- paused styling + switches on static pages ----
  F.applyActive = function () {
    var cards = document.querySelectorAll("[data-item]");
    for (var i = 0; i < cards.length; i++) {
      var on = F.isActive(cards[i].getAttribute("data-item"));
      cards[i].classList.toggle("is-paused", !on);
    }
    var tg = document.querySelectorAll(".active-toggle");
    for (var j = 0; j < tg.length; j++) {
      var on2 = F.isActive(tg[j].getAttribute("data-name"));
      tg[j].checked = on2;
      var l = tg[j].parentNode.querySelector(".switch-label");
      if (l) l.textContent = on2 ? "On" : "Paused";
    }
  };
  document.addEventListener("change", function (e) {
    if (e.target && e.target.classList && e.target.classList.contains("active-toggle")) {
      F.setActive(e.target.getAttribute("data-name"), e.target.checked); F.applyActive();
    }
  });
  document.addEventListener("click", function (e) {
    if (e.target && e.target.id === "resetActive") { F.resetActive(); F.applyActive(); }
  });
  F.applyActive();
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}

  // keep sticky day bar below the sticky header (desktop) — measured, not guessed
  function setHdr() {
    var h = document.querySelector("header.top"), sticky = h && getComputedStyle(h).position === "sticky";
    document.documentElement.style.setProperty("--hdr", sticky ? h.offsetHeight + "px" : "0px");
  }
  setHdr(); window.addEventListener("resize", setHdr);
})();
