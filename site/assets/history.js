(function () {
  var F = window.FLT, logs = F.logs(), days = Object.keys(logs).sort().reverse(), el = document.getElementById("history");
  function esc(s) { return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }
  var html = "";
  days.forEach(function (d) {
    var ks = Object.keys(logs[d]).filter(function (k) { return logs[d][k]; });
    if (!ks.length) return;
    html += '<div class="hist"><a class="mono cyan" href="index.html?date=' + d + '">' + d + "</a> <span class=\"dim\">(" + ks.length + " checked)</span><div class=\"chips\">" +
      ks.map(function (k) { var p = k.split("_"); return '<span class="chip ' + p[0].toLowerCase() + '">' + esc(p.slice(1).join("_")) + "</span>"; }).join("") + "</div></div>";
  });
  el.innerHTML = html || '<p class="dim">No check-offs yet.</p>';
})();
