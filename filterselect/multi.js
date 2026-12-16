(function () {
  "use strict";
  var box = document.querySelector("button.box"), txt = box.querySelector(".txt"), status = document.getElementById("status");
  var lang = "fr", fieldName = "", domainType = "relevant", label = "", sheet = null, options = [], selected = null, open = false;
  var T = {
    fr: { all: "Tous", n: function (k) { return k + " sélectionnés"; }, set: function (v) { return label + " : " + v + "."; }, missing: "Filtre non disponible." },
    en: { all: "All",  n: function (k) { return k + " selected"; },     set: function (v) { return label + ": " + v + "."; }, missing: "Filter not available." }
  };
  function setting(k, d) { var v = tableau.extensions.settings.get(k); if (v == null || v === "") return d;
    try { var p = JSON.parse(v); if (typeof p === "string") return p; } catch (e) {} return v; }
  function say(m) { status.textContent = ""; setTimeout(function () { status.textContent = m; }, 50); }
  function summary() {
    if (selected === null) return T[lang].all;
    if (selected.length === 1) { var o = options.filter(function (x) { return x.value === selected[0]; })[0]; return o ? o.label : String(selected[0]); }
    return T[lang].n(selected.length);
  }
  function paint() { var s = summary(); txt.textContent = s; box.setAttribute("aria-label", label + " : " + s); }

  function load() {
    return sheet.getFiltersAsync().then(function (fs) {
      var f = fs.filter(function (x) { return x.fieldName === fieldName; })[0];
      if (!f) throw new Error("no filter");
      var dt = domainType === "relevant" ? tableau.FilterDomainType.Relevant : tableau.FilterDomainType.Database;
      return f.getDomainAsync(dt).then(function (dom) {
        options = dom.values.map(function (v) { return { label: v.formattedValue, value: v.value }; })
          .filter(function (o) { return o.label !== "" && o.label !== "Null"; });
        var applied = (f.appliedValues || []).map(function (v) { return v.value; });
        if (f.isAllSelected) selected = null;
        else if (f.isExcludeMode) selected = applied.length === 0 ? null
          : options.map(function (o) { return o.value; }).filter(function (v) { return applied.indexOf(v) < 0; });
        else selected = applied.length === 0 ? null : applied;
        if (selected && selected.length >= options.length && options.length > 0) selected = null;
        paint();
      });
    });
  }
  function openDialog(query) {
    if (open || box.disabled) return; open = true;
    var payload = JSON.stringify({ lang: lang, label: label, options: options, selected: selected, query: query || "" });
    var url = window.location.href.replace(/multi\.html.*$/, "dialog.html");
    tableau.extensions.ui.displayDialogAsync(url, payload, { width: 560, height: 620 }).then(function (res) {
      open = false; box.focus();
      var r = JSON.parse(res);
      if (r.cancel) return;
      var p = r.selected === null ? sheet.clearFilterAsync(fieldName)
                                  : sheet.applyFilterAsync(fieldName, r.selected, tableau.FilterUpdateType.Replace);
      return p.then(function () { selected = r.selected; paint(); say(T[lang].set(summary())); });
    }).catch(function () { open = false; box.focus(); });
  }
  box.addEventListener("click", function () { openDialog(""); });
  box.addEventListener("keydown", function (e) {
    if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") { e.preventDefault(); openDialog(""); }
    else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); openDialog(e.key); }
  });

  tableau.extensions.initializeAsync().then(function () {
    lang = setting("lang", "fr") === "en" ? "en" : "fr"; document.documentElement.lang = lang;
    fieldName = setting("field", ""); domainType = setting("domain", "relevant");
    label = setting("label", lang === "fr" ? "Filtre" : "Filter");
    var size = parseInt(setting("fontSize", "16"), 10); if (size >= 12 && size <= 40) box.style.fontSize = size + "px";
    var dash = tableau.extensions.dashboardContent.dashboard, pref = setting("sheet", "");
    var sheets = dash.worksheets.slice().sort(function (a, b) { return (b.name === pref) - (a.name === pref); });
    var i = 0;
    function next() {
      if (i >= sheets.length) throw new Error("no sheet");
      var ws = sheets[i++];
      return ws.getFiltersAsync().then(function (fs) {
        if (fs.some(function (x) { return x.fieldName === fieldName; })) { sheet = ws; return; } return next();
      });
    }
    return next().then(function () {
      dash.worksheets.forEach(function (ws) {
        ws.addEventListener(tableau.TableauEventType.FilterChanged, function () { if (!open) load().catch(function () {}); });
      });
      return load();
    });
  }).then(function () { box.disabled = false; })
    .catch(function () { txt.textContent = T[lang].missing; say(T[lang].missing); });
})();
