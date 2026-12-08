// Shared helpers: localStorage state for pause switches and check-offs.
(function () {
  var AK = "flt.active.v1", LK = "flt.logs.v1";
  function read(k) { try { return JSON.parse(localStorage.getItem(k) || "{}") || {}; } catch (e) { return {}; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var FLT = window.FLT;
  FLT.activeOverrides = function () { return read(AK); };
  FLT.defaultActive = function (name) {
    for (var i = 0; i < FLT.protocolItems.length; i++) if (FLT.protocolItems[i].name === name) return FLT.protocolItems[i].active;
    return true;
  };
  FLT.isActive = function (name) {
    var o = read(AK);
    return name in o ? !!o[name] : FLT.defaultActive(name);
  };
  FLT.setActive = function (name, v) { var o = read(AK); o[name] = !!v; write(AK, o); };
  FLT.resetActive = function () { write(AK, {}); };
  FLT.logs = function () {
    var out = {}, h = FLT.historicalLogs, s = read(LK), k;
    for (k in h) out[k] = h[k];
    for (k in s) out[k] = s[k];
    return out;
  };
  FLT.setDayLog = function (iso, day) { var s = read(LK); s[iso] = day; write(LK, s); };
  FLT.applyActive = function () {
    var cards = document.querySelectorAll("[data-item]");
    for (var i = 0; i < cards.length; i++) {
      var on = FLT.isActive(cards[i].getAttribute("data-item"));
      cards[i].classList.toggle("is-paused", !on);
    }
    var tg = document.querySelectorAll(".active-toggle");
    for (var j = 0; j < tg.length; j++) {
      var on2 = FLT.isActive(tg[j].getAttribute("data-name"));
      tg[j].checked = on2;
      var l = tg[j].parentNode.querySelector(".switch-label");
      if (l) l.textContent = on2 ? "On" : "Paused";
    }
  };
  document.addEventListener("change", function (e) {
    if (e.target && e.target.classList && e.target.classList.contains("active-toggle")) {
      FLT.setActive(e.target.getAttribute("data-name"), e.target.checked);
      FLT.applyActive();
    }
  });
  document.addEventListener("click", function (e) {
    if (e.target && e.target.id === "resetActive") { FLT.resetActive(); FLT.applyActive(); }
  });
  FLT.applyActive();
})();
