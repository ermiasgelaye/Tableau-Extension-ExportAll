(function () {
  "use strict";
  var MAX = 300;
  var T = {
    fr: { all: "Tous", search: "Rechercher", apply: "Appliquer", cancel: "Annuler",
          shown: function (n, t) { return n === t ? t + " choix" : n + " sur " + t + " choix affichés"; },
          more: function (n) { return "Les " + n + " premiers résultats sont affichés. Précisez la recherche."; },
          none: "Aucun résultat." },
    en: { all: "All", search: "Search", apply: "Apply", cancel: "Cancel",
          shown: function (n, t) { return n === t ? t + " options" : n + " of " + t + " options shown"; },
          more: function (n) { return "First " + n + " results shown. Refine your search."; },
          none: "No results." }
  };
  var q = document.getElementById("q"), list = document.getElementById("list"), count = document.getElementById("count");
  var data, L, sel, allOn;
  function norm(s) { return String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
  function key(v) { return JSON.stringify(v); }
  function row(text, checked, onchange, cls) {
    var li = document.createElement("li"); if (cls) li.className = cls;
    var lab = document.createElement("label"), cb = document.createElement("input");
    cb.type = "checkbox"; cb.checked = checked; cb.addEventListener("change", function () { onchange(cb.checked); });
    lab.appendChild(cb); lab.appendChild(document.createTextNode(text)); li.appendChild(lab); return li;
  }
  function render() {
    var term = norm(q.value.trim());
    var hits = data.options.filter(function (o) { return !term || norm(o.label).indexOf(term) >= 0; });
    list.textContent = "";
    if (!term) list.appendChild(row(L.all, allOn, function (c) { allOn = c; if (c) sel = {}; render(); }, "all"));
    hits.slice(0, MAX).forEach(function (o) {
      list.appendChild(row(o.label, !allOn && !!sel[key(o.value)], function (c) {
        if (allOn) { allOn = false; sel = {}; }
        if (c) sel[key(o.value)] = o.value; else delete sel[key(o.value)];
        if (Object.keys(sel).length === 0) allOn = true;
        if (!term) render(); else { var a = list.querySelector("li.all input"); if (a) a.checked = allOn; }
      }));
    });
    count.textContent = hits.length === 0 ? L.none : (hits.length > MAX ? L.more(MAX) : L.shown(hits.length, data.options.length));
  }
  function done(result) { tableau.extensions.ui.closeDialog(result); }
  document.getElementById("apply").addEventListener("click", function () {
    var vals = Object.keys(sel).map(function (k) { return sel[k]; });
    done(JSON.stringify({ selected: allOn || vals.length === 0 ? null : vals }));
  });
  document.getElementById("cancel").addEventListener("click", function () { done(JSON.stringify({ cancel: true })); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { e.preventDefault(); done(JSON.stringify({ cancel: true })); } });
  q.addEventListener("input", render);
  q.addEventListener("keydown", function (e) { if (e.key === "ArrowDown") { e.preventDefault(); var c = list.querySelector("input"); if (c) c.focus(); } });

  tableau.extensions.initializeDialogAsync().then(function (payload) {
    data = JSON.parse(payload);
    L = T[data.lang === "en" ? "en" : "fr"]; document.documentElement.lang = data.lang === "en" ? "en" : "fr";
    document.getElementById("ttl").textContent = data.label;
    document.title = data.label;
    document.getElementById("qlbl").textContent = L.search + " (" + data.label.toLowerCase() + ")";
    document.getElementById("apply").textContent = L.apply;
    document.getElementById("cancel").textContent = L.cancel;
    sel = {}; allOn = data.selected === null;
    (data.selected || []).forEach(function (v) { sel[key(v)] = v; });
    q.value = data.query || "";
    render(); q.focus();
    if (q.value) q.setSelectionRange(q.value.length, q.value.length);
  });
})();
