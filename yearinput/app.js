(function () {
  "use strict";
  var input = document.getElementById("year");
  var lbl = document.getElementById("lbl");
  var hint = document.getElementById("hint");
  var status = document.getElementById("status");
  var errEl = document.getElementById("err");
  var param = null, current = "", min = null, max = null, lang = "en";
  // setting "blank" = "min" (a From box) or "max" (a To box): the box is empty when the year is at that end of
  // the range, which means "no limit"; emptying the box puts the year back at that end.
  var blank = "";

  var T = {
    en: {
      hint: function (a, b) { return "Type a year from " + a + " to " + b + ", then press Enter."; },
      bad: function (a, b) { return "Enter a year from " + a + " to " + b + "."; },
      set: function (v) { return "Year set to " + v + "."; },
      missing: "Year filter is not available.",
      any: "Leave blank for any year.",
      cleared: "Year cleared."
    },
    fr: {
      hint: function (a, b) { return "Entrez une année de " + a + " à " + b + ", puis appuyez sur Entrée."; },
      bad: function (a, b) { return "Entrez une année de " + a + " à " + b + "."; },
      set: function (v) { return "Année réglée à " + v + "."; },
      missing: "Le filtre d’année n’est pas disponible.",
      any: "Laissez vide pour toutes les années.",
      cleared: "Année effacée."
    }
  };

  function setting(key, fallback) {
    var v = tableau.extensions.settings.get(key);
    if (v === undefined || v === null || v === "") return fallback;
    try { var p = JSON.parse(v); if (typeof p === "string" || typeof p === "number") return String(p); } catch (e) {}
    return v;
  }
  function say(msg) { status.textContent = ""; setTimeout(function () { status.textContent = msg; }, 50); }
  function setErr(on) {
    var m = on ? (lang === "fr" ? "Erreur : " : "Error: ") + T[lang].bad(min, max) : "";
    errEl.textContent = m;
    if (on) { input.setAttribute("aria-invalid", "true"); input.title = m; say(m); }
    else { input.removeAttribute("aria-invalid"); input.title = rangeTitle(); }
  }
  function rangeTitle() { return min !== null && max !== null ? T[lang].bad(min, max) : ""; }
  function asYear(v) { return String(v == null ? "" : v).replace(/[^0-9]/g, ""); }
  function blankAt() { return blank === "min" ? min : blank === "max" ? max : blank === "any" ? 0 : null; }   // 0 stands for "no year"
  function show(v) {
    current = asYear(v);
    var b = blankAt();
    if (b !== null && current !== "" && Number(current) === b) current = "";
    if (document.activeElement !== input) input.value = current;
  }

  function commit() {
    if (!param) return;   // Tableau has not handed over the parameter (still opening, or it is missing)
    var raw = input.value.trim();
    if (raw === current) { setErr(false); return; }
    if (raw === "" && blankAt() !== null) {
      setErr(false);
      current = "";   // one call even when Enter, change and blur all ask for it
      param.changeValueAsync(blankAt()).then(function (p) {
        show(p && p.currentValue ? p.currentValue.value : blankAt()); say(T[lang].cleared);
      }).catch(function () { input.value = current; });
      return;
    }
    var n = Number(raw);
    var ok = /^[0-9]{4}$/.test(raw) && (min === null || n >= min) && (max === null || n <= max);
    if (!ok) {
      // keep the wrong year in the box, in red, until it is fixed (Esc or leaving the box puts the year in use back)
      if (document.activeElement === input) setErr(true);
      else { input.value = current; setErr(false); say((lang === "fr" ? "Erreur : " : "Error: ") + T[lang].bad(min, max)); }
      return;
    }
    setErr(false);
    param.changeValueAsync(n).then(function (p) {
      show(p && p.currentValue ? p.currentValue.value : n);
      say(T[lang].set(current));
    }).catch(function () {
      input.value = current;
      say(T[lang].bad(min, max));
    });
  }

  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter") { e.preventDefault(); commit(); }
    else if (e.key === "Escape") { input.value = current; setErr(false); }
  });
  input.addEventListener("input", function () {
    // as soon as the typing makes a good year (or the box is being retyped), the red state goes
    if (input.getAttribute("aria-invalid") === "true") {
      var v = input.value.trim(), n = Number(v);
      if (v.length < 4 || (/^[0-9]{4}$/.test(v) && (min === null || n >= min) && (max === null || n <= max))) setErr(false);
    }
  });
  input.addEventListener("change", commit);
  input.addEventListener("blur", function () {
    if (!input.value.trim() && blankAt() !== null) { commit(); return; }
    if (!input.value.trim() || input.getAttribute("aria-invalid") === "true") { input.value = current; setErr(false); }
  });

  var field = document.querySelector(".field");
  // show the year only once Open Sans is ready (preloaded above; at most 0.7 s), so text never redraws from Arial to Open Sans on screen
  var fontReady = (document.fonts && document.fonts.load) ? Promise.race([document.fonts.load("21.333px 'Open Sans'"), new Promise(function (r) { setTimeout(r, 700); })]).catch(function () {}) : Promise.resolve();
  // ---------- Configure (box menu > Configure..., in authoring only: Tableau never offers it to readers)
  // The screen (configure.html) hands back only the settings that were changed; the others stay as they are.
  var offs = [], gen = 0, configuring = false;
  function on(target, type, fn) { offs.push(target.addEventListener(type, fn)); }   // dropped again by restart()
  function authoring() { try { return tableau.extensions.environment.mode === "authoring"; } catch (e) { return false; } }
  function configure() {
    if (configuring) return; configuring = true;
    var S = tableau.extensions.settings, now = {}, all = S.getAll();
    Object.keys(all).forEach(function (k) { now[k] = setting(k, ""); });
    tableau.extensions.ui.displayDialogAsync(new URL("configure.html", location.href).href, JSON.stringify({ settings: now }), { width: 600, height: 620 })
      .then(function (res) {
        var set = JSON.parse(res).set, keys = Object.keys(set || {});
        if (!keys.length) return;
        keys.forEach(function (k) { if (set[k] === "") S.erase(k); else S.set(k, set[k]); });
        return S.saveAsync().then(restart);
      })
      .catch(function (e) { if (!e || e.errorCode !== tableau.ErrorCodes.DialogClosedByUser) { console.error(e); say("The settings could not be saved."); } })
      .then(function () { configuring = false; });
  }
  function restart() {
    offs.forEach(function (off) { try { off(); } catch (e) {} }); offs = [];
    param = min = max = null; current = ""; blank = "";
    input.value = ""; input.disabled = true; input.title = ""; hint.textContent = ""; setErr(false);
    return begin();
  }
  // a new box with no settings yet, while authoring: a button in the box opens Configure
  var setupBtn = null;
  function showSetup(yes) {
    if (setupBtn) { field.removeChild(setupBtn); setupBtn = null; }
    if (!yes) return;
    setupBtn = document.createElement("button"); setupBtn.type = "button"; setupBtn.className = "setup";
    setupBtn.textContent = "Set up this year box"; setupBtn.addEventListener("click", configure);
    field.appendChild(setupBtn);
  }

  // ---------- a filter on a worksheet instead of a parameter (setting mode = "filter")
  //   field, sheet  the filter (sheet empty = the first worksheet that has it)
  //   part          "from" | "to" (one end of a range filter) or "year" (just that year)
  // It is wrapped to look like a parameter, so typing, checking and clearing work the same way.
  function yearOf(v) { return v instanceof Date ? v.getUTCFullYear() : Number((/^\s*(-?\d{1,4})(?!\d)/.exec(String(v)) || [])[1]); }
  function isDate(v) { return v instanceof Date || (typeof v === "string" && !/^\s*[\d.]+\s*$/.test(v)); }
  function asEnd(v) { return !isDate(v) ? Number(v) : v instanceof Date ? v : new Date(v.trim().replace(" ", "T").replace(/(T[\d:.]+)?Z?$/, function (t) { return (t.replace("Z", "") || "T00:00:00") + "Z"; })); }
  function filterSource(field, sheetName, part) {
    var sheets = tableau.extensions.dashboardContent.dashboard.worksheets.slice().sort(function (a, b) { return (b.name === sheetName) - (a.name === sheetName); });
    var i = 0, ws = null, dom = null;
    function get(w) { return w.getFiltersAsync().then(function (fs) { return fs.filter(function (f) { return f.fieldName === field && /^(range|categorical)$/.test(f.filterType); })[0]; }); }
    function find() {
      if (i >= sheets.length) return null;
      var w = sheets[i++]; return get(w).then(function (f) { if (f) { ws = w; return f; } return find(); });
    }
    function now(f) {
      if (f.filterType === "categorical") { var a = f.appliedValues || []; return !f.isAllSelected && !f.isExcludeMode && a.length === 1 ? yearOf(a[0].value) : 0; }
      var a1 = yearOf(f.minValue.value), b1 = yearOf(f.maxValue.value);
      return part === "from" ? a1 : part === "to" ? b1 : a1 === b1 ? a1 : 0;
    }
    function set(n) {
      return get(ws).then(function (f) {   // read again: the other box may have moved the other end
        if (f.filterType === "categorical") {
          if (!n) return ws.clearFilterAsync(field);
          var v = dom.values.filter(function (x) { return yearOf(x.value) === n; })[0];
          if (!v) throw new Error("no such year");
          return ws.applyFilterAsync(field, [v.value], tableau.FilterUpdateType.Replace);
        }
        var date = isDate(dom.min.value), lo = asEnd(part === "to" ? f.minValue.value : dom.min.value), hi = asEnd(part === "from" ? f.maxValue.value : dom.max.value);
        if (n && part !== "to" && n > min) lo = date ? new Date(Date.UTC(n, 0, 1)) : n;
        if (n && part !== "from" && n < max) hi = date ? new Date(Date.UTC(n, 11, 31, 23, 59, 59)) : n;
        if (+lo <= +asEnd(dom.min.value) && +hi >= +asEnd(dom.max.value)) return ws.clearFilterAsync(field);   // no limit left
        return ws.applyRangeFilterAsync(field, { min: lo, max: hi });
      });
    }
    return Promise.resolve(find()).then(function (f) {
      if (!f || (f.filterType === "categorical" && part !== "year")) return null;
      return f.getDomainAsync(tableau.FilterDomainType.Database).then(function (d) {
        dom = d;
        var ys = d.values ? d.values.map(function (v) { return yearOf(v.value); }).filter(function (y) { return y > 0; }) : [yearOf(d.min.value), yearOf(d.max.value)];
        min = Math.min.apply(null, ys); max = Math.max.apply(null, ys); blank = part === "from" ? "min" : part === "to" ? "max" : "any";
        on(ws, tableau.TableauEventType.FilterChanged, function (ev) { if (ev.fieldName === field) get(ws).then(function (x) { if (x) show(now(x)); }).catch(function () {}); });
        return { changeValueAsync: set, currentValue: { value: now(f) } };
      });
    });
  }

  // A table (odstable) on the same dashboard says on this channel while it is loading. Tableau answers extension
  // requests one at a time, so this box holds its first requests until the table has rows on screen, or 2.5 s at
  // most. With no table nothing answers, and the box goes on after 150 ms.
  function tableFirst() {
    if (!window.BroadcastChannel) return Promise.resolve();
    return new Promise(function (ok) {
      var ch, busy = {}, t1, t2, over = false;
      try { ch = new BroadcastChannel("ods-table:" + (document.referrer || "")); } catch (e) { ok(); return; }
      function go() { if (over) return; over = true; clearTimeout(t1); clearTimeout(t2); try { ch.close(); } catch (e) {} ok(); }
      ch.onmessage = function (e) {
        var d = e.data || {};
        if (d.op === "busy") { busy[d.id] = 1; clearTimeout(t1); }
        else if (d.op === "done") { delete busy[d.id]; if (!Object.keys(busy).length) go(); }
      };
      ch.postMessage({ op: "ask" });
      t1 = setTimeout(go, 150); t2 = setTimeout(go, 2500);
    });
  }
  function begin() { return Promise.resolve().then(function () {
    lang = setting("lang", "en") === "fr" ? "fr" : "en";
    document.documentElement.lang = lang;
    if (setting("border", "0") === "1") document.body.classList.add("bordered");
    var label = setting("label", lang === "fr" ? "Année" : "Year");
    lbl.textContent = label;
    document.title = (lang === "fr" ? "Case année : " : "Year box: ") + label;
    var name = setting("param", "");
    blank = setting("blank", "");
    var byFilter = setting("mode", "param") === "filter"; if (byFilter) name = setting("field", "");
    var setup = !name && authoring(); showSetup(setup); if (setup) return;
    return tableFirst().then(function () { return byFilter ? filterSource(name, setting("sheet", ""), setting("part", "from")) : tableau.extensions.dashboardContent.dashboard.findParameterAsync(name); }).then(function (p) {
      if (!p) { say(T[lang].missing); return; }
      param = p;
      var av = p.allowableValues;
      if (av && av.minValue) min = Number(av.minValue.value);
      if (av && av.maxValue) max = Number(av.maxValue.value);
      if (min !== null && max !== null) { hint.textContent = T[lang].hint(min, max) + (blankAt() !== null ? " " + T[lang].any : ""); input.title = rangeTitle(); }
      show(p.currentValue.value);
      input.disabled = false;
      fontReady.then(function () { field.classList.add("shown"); });
      if (!byFilter) on(p, tableau.TableauEventType.ParameterChanged, function (ev) {
        ev.getParameterAsync().then(function (np) { show(np.currentValue.value); });
      });
    });
  }).catch(function () { say(T[lang].missing); }).then(function () { fontReady.then(function () { field.classList.add("shown"); }); }); }
  tableau.extensions.initializeAsync({ configure: configure }).then(begin, function () { say(T[lang].missing); field.classList.add("shown"); });
})();
