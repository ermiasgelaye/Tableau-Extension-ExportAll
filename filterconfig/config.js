// Shared by the Configure screens of the filter extensions (Filter dropdown, Year input, Applied filters).
// A screen reads the dashboard's own filters and parameters, shows the settings the box has now, and on Save
// hands back { set: { key: value } } with ONLY the settings that were changed ("" = remove the setting).
// The box itself saves them, so settings a screen doesn't show are never touched.
window.Cfg = (function () {
  "use strict";
  var OTHER = "\u0000other", n = 0;
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  // a labelled control with help text and room for an error
  function row(label, control, help) {
    var r = el("div", "row"), l = el("label", "", label), c = control.focusable || control;
    c.id = c.id || "c" + (++n); l.htmlFor = c.id; r.appendChild(l); r.appendChild(control.node || control);
    var desc = [];
    if (help) { var h = el("p", "help", help); h.id = c.id + "h"; desc.push(h.id); r.appendChild(h); }
    var e = el("p", "err"); e.id = c.id + "e"; e.hidden = true; desc.push(e.id); r.appendChild(e);
    c.setAttribute("aria-describedby", desc.join(" "));
    r.error = function (m) {
      e.textContent = m || ""; e.hidden = !m;
      if (m) c.setAttribute("aria-invalid", "true"); else c.removeAttribute("aria-invalid");
      return !m;
    };
    r.focusControl = function () { c.focus(); };
    r.addEventListener("input", function () { r.error(""); });
    r.addEventListener("change", function () { r.error(""); });
    return r;
  }
  function check(label, on, help) {
    var r = el("div", "row"), l = el("label", "check"), i = el("input"); i.type = "checkbox"; i.checked = !!on;
    l.appendChild(i); l.appendChild(el("span", "", label)); r.appendChild(l);
    if (help) { var h = el("p", "help", help); h.id = "c" + (++n) + "h"; i.setAttribute("aria-describedby", h.id); r.appendChild(h); }
    r.input = i; return r;
  }
  function text(value) { var i = el("input"); i.type = "text"; i.autocomplete = "off"; i.value = value || ""; return i; }

  // a list of names from the dashboard; "Another name…" lets the author type one that isn't listed.
  // A saved name that is no longer on the dashboard stays selected and is marked, never swapped for another.
  function picker(onchange) {
    var node = el("div", "pick"), s = el("select"), t = text(""); t.hidden = true;
    node.appendChild(s); node.appendChild(t);
    var api = { node: node, focusable: s };
    function sync() { t.hidden = s.value !== OTHER; }
    // items: [{ v, t }]; o.empty = text of the "" choice; o.fixed = no typing
    api.fill = function (items, value, o) {
      o = o || {}; s.textContent = "";
      function add(v, label) { var p = el("option", "", label); p.value = v; s.appendChild(p); }
      add("", o.empty || "Choose…");
      items.forEach(function (i) { add(i.v, i.t || i.v); });
      if (value && !items.some(function (i) { return i.v === value; })) add(value, value + (o.missing || " (not found on this dashboard)"));
      if (!o.fixed) add(OTHER, "Another name (type it)…");
      s.value = value || ""; t.value = ""; sync();
    };
    api.get = function () { return s.value === OTHER ? t.value.trim() : s.value; };
    s.addEventListener("change", function () { sync(); if (!t.hidden) t.focus(); if (onchange) onchange(api.get()); });
    t.addEventListener("change", function () { if (onchange) onchange(api.get()); });
    t.setAttribute("aria-label", "Type the name");
    return api;
  }
  function select(items, value) {
    var s = el("select");
    items.forEach(function (i) { var p = el("option", "", i[1]); p.value = i[0]; s.appendChild(p); });
    s.value = value; return s;
  }

  function byText(a, b) { return a.t.localeCompare(b.t); }
  function names(list) { return list.map(function (x) { return { v: x.name, t: x.name.trim() || x.name }; }).sort(byText); }
  // the values of a list parameter, or null when it isn't a list
  function values(p) {
    var a = p && p.allowableValues; if (!a || a.type !== "list") return null;
    return (a.allowableValues || []).map(function (v) { return { v: String(v.value), t: v.formattedValue || String(v.value) }; });
  }
  function read() {
    var d = tableau.extensions.dashboardContent.dashboard;
    return Promise.all([d.getParametersAsync().catch(function () { return []; })].concat(d.worksheets.map(function (ws) {
      return ws.getFiltersAsync().catch(function () { return []; }).then(function (fs) {
        var seen = {}, out = [];
        fs.forEach(function (f) { if (/^(categorical|range)$/.test(f.filterType) && !seen[f.fieldName]) { seen[f.fieldName] = 1; out.push({ name: f.fieldName, range: f.filterType === "range" }); } });
        return { name: ws.name, fields: out };
      });
    }))).then(function (r) {
      var sheets = r.slice(1);
      return {
        params: r[0], sheets: sheets,
        param: function (name) { return r[0].filter(function (p) { return p.name === name; })[0] || null; },
        // one sheet's filters, or every sheet's when none is named; range filters (from-to) only when asked for
        fields: function (sheet, ranges) {
          var o = {}; sheets.forEach(function (s) { if (!sheet || s.name === sheet) s.fields.forEach(function (f) { if (!f.range || ranges) o[f.name] = f.range; }); });
          return Object.keys(o).map(function (f) { return { v: f, t: f + (o[f] ? " (range)" : ""), range: o[f] }; }).sort(byText);
        },
        sheetsWith: function (ranges) { return names(sheets.filter(function (s) { return s.fields.some(function (f) { return !f.range || ranges; }); })); }
      };
    });
  }

  // build(settings, dashboard, main) draws the form and returns a function that gives the wanted settings,
  // as { key: [value now in effect, value wanted] }, or null when something still needs fixing.
  function start(build) {
    var form = $("form"), main = $("main"), msg = $("msg"), save = $("save"), collect = null;
    function send(o) { tableau.extensions.ui.closeDialog(JSON.stringify(o)); }
    $("cancel").addEventListener("click", function () { send({}); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") { e.preventDefault(); send({}); } });
    form.addEventListener("input", function () { msg.textContent = ""; });
    form.addEventListener("submit", function (e) {
      e.preventDefault(); if (!collect) return;
      var want = collect();
      if (!want) {
        msg.textContent = "Check the settings marked in red.";
        var bad = main.querySelector("[aria-invalid=true]"); if (bad) bad.focus();
        return;
      }
      var set = {};
      Object.keys(want).forEach(function (k) { if (want[k][0] !== want[k][1]) set[k] = want[k][1]; });
      send({ set: set });
    });
    save.disabled = true;
    tableau.extensions.initializeDialogAsync().then(function (payload) {
      var settings = JSON.parse(payload).settings;
      return read().then(function (dash) {
        main.textContent = "";
        collect = build(settings, dash, main); save.disabled = false;
        var first = main.querySelector("select, input, button"); if (first) first.focus();
      });
    }).catch(function (e) { console.error(e); main.textContent = ""; msg.textContent = "The dashboard could not be read. Close this window and try again."; });
  }
  return { start: start, el: el, row: row, check: check, text: text, picker: picker, select: select, names: names, values: values };
})();
