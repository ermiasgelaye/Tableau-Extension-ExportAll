// Batch download: saves a listing as CSV files.
//
// "Rows that match the filters above" reads the table's own sheet. A ratification year, or all of them, reads a hidden sheet
// instead, so people can download years that are not loaded in the table. That sheet has filters of its own: the
// download copies the table's filters to it (all but the ratification ones), then reads it in batches of whole
// months. Each year becomes one file, or several when it has more than partRows rows.
//
// The hidden sheets return nothing until the integer parameter named in "gate" is switched on:
// 0 = off, 1 = the counts sheet, 2 = the counts and the rows. It goes back to 0 when the download ends.
//
// Settings: sheet, rowsSheet, countsSheet, gate, fileName, yearField, monthField, countField (captions),
// filters (JSON list of captions), columns (JSON list of [caption, header, 1 for a date]), lang (en, fr),
// partRows (200000), pageRows (10000), batchRows (20000), retryWaits ("3,15,30").
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var T = {
    en: { label: "Download in batches (CSV)", table: "Rows that match the filters above", all: "All ratification years, one file for each year",
          year: function (y) { return "Ratified in " + y; }, none: "No ratification date", go: "Download CSV", stop: "Cancel",
          hint: "Years use every filter above except the ratification filters.",
          prep: "Preparing your files.", count: "Counting rows.",
          prog: function (n, t, f) { return n.toLocaleString("en-CA") + " of about " + t.toLocaleString("en-CA") + " rows" + (f ? ". Files saved: " + f : "") + "."; },
          done: function (n, f) { return "Download complete: " + n.toLocaleString("en-CA") + " rows in " + f + (f === 1 ? " file." : " files. If any are missing, allow multiple downloads."); },
          empty: "No rows match your filters.", stopped: function (f) { return "Download cancelled." + (f ? " Files saved: " + f + "." : ""); },
          fail: function (f) { return "The download could not be completed." + (f ? " Files saved: " + f + "." : "") + " Please try again."; },
          busy: "Your download is still running.", missing: "Batch download is not available." },
    fr: { label: "Télécharger par lots (CSV)", table: "Lignes correspondant aux filtres ci-dessus", all: "Toutes les années de ratification, un fichier par année",
          year: function (y) { return "Ratification en " + y; }, none: "Aucune date de ratification", go: "Télécharger (CSV)", stop: "Annuler",
          hint: "Les années tiennent compte de tous les filtres ci-dessus, sauf ceux de la ratification.",
          prep: "Préparation de vos fichiers.", count: "Calcul du nombre de lignes.",
          prog: function (n, t, f) { return n.toLocaleString("fr-CA") + " lignes sur environ " + t.toLocaleString("fr-CA") + (f ? ". Fichiers enregistrés : " + f : "") + "."; },
          done: function (n, f) { return "Téléchargement terminé : " + n.toLocaleString("fr-CA") + " lignes, " + f + (f === 1 ? " fichier." : " fichiers. S’il en manque, autorisez les téléchargements multiples."); },
          empty: "Aucune ligne ne correspond à vos filtres.", stopped: function (f) { return "Téléchargement annulé." + (f ? " Fichiers enregistrés : " + f + "." : ""); },
          fail: function (f) { return "Le téléchargement n’a pas pu être terminé." + (f ? " Fichiers enregistrés : " + f + "." : "") + " Veuillez réessayer."; },
          busy: "Votre téléchargement est en cours.", missing: "Le téléchargement par lots n’est pas disponible." }
  };
  var L = T.en, dash, sheets = {}, gate = null, run = null, copied = {};
  function setting(k, d) { var v = tableau.extensions.settings.get(k); return v == null || v === "" ? d : v; }
  function number(k, d) { var n = parseInt(setting(k, ""), 10); return n > 0 ? n : d; }
  function json(k) { return JSON.parse(setting(k, "[]")); }
  function norm(s) { return String(s).trim().toLowerCase(); }
  function wait(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
  function each(list, fn) { return list.reduce(function (p, x, i) { return p.then(function () { return fn(x, i); }); }, Promise.resolve()); }

  // ---------- messages
  function tell(text, o) {
    o = o || {}; $("msg").textContent = text; $("line").classList.toggle("err", !!o.error);
    $("stop").hidden = !run; $("bar").hidden = !run;
    if (o.part != null) { var p = Math.min(100, Math.floor(o.part * 100)); $("bar").setAttribute("aria-valuenow", p); $("bar").firstElementChild.style.width = p + "%"; }
    if (o.say !== false) $("status").textContent = text;
  }

  // ---------- requests: Tableau can refuse one while it is busy, so each is tried again after a wait
  function alive() { if (run && run.stop) { var e = new Error("cancelled"); e.cancelled = true; throw e; } }
  function ask(fn) {
    var waits = setting("retryWaits", "3,15,30").split(",").map(Number), n = 0;
    function go() {
      alive();
      return Promise.resolve().then(fn).catch(function (e) {
        if ((e && e.cancelled) || n >= waits.length) throw e;
        if (window.console) console.warn("Batch download: trying again", e);
        return wait(waits[n++] * 1000).then(go);
      });
    }
    return go();
  }
  function setGate(n) { return gate.changeValueAsync(n); }

  // ---------- files
  function csv(v) { v = String(v == null ? "" : v); return /[",\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function text(v, isDate) {
    if (!v) return "";
    var raw = v.nativeValue !== undefined && v.nativeValue !== null ? v.nativeValue : v.value, f = v.formattedValue;
    if (raw === null || raw === undefined || f === "Null" || raw === "%null%") return "";
    if (isDate) {
      var m = /^(\d{4}-\d{2}-\d{2})/.exec(String(v.value)) || /^(\d{4}-\d{2}-\d{2})/.exec(String(raw)); if (m) return m[1];
      if (raw instanceof Date && !isNaN(raw)) return raw.getUTCFullYear() + "-" + pad(raw.getUTCMonth() + 1) + "-" + pad(raw.getUTCDate());
      return f;
    }
    return typeof raw === "number" ? String(raw) : f;
  }
  function stamp() { var d = new Date(); return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()); }
  function save(parts, name) {
    var url = URL.createObjectURL(new Blob(parts, { type: "text/csv;charset=utf-8" })), a = document.createElement("a");
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
  }
  // one file name for each year; a year with more than partRows rows continues in _Part_02, _Part_03 ...
  function writer(tag) {
    var cols = json("columns"), max = number("partRows", 200000), base = setting("fileName", "Download") + "_" + stamp() + (tag ? "_" + tag : "");
    var head = "\ufeff" + cols.map(function (c) { return csv(c[1]); }).join(",") + "\r\n", parts = [head], n = 0, part = 1, index = null;
    function close(more) {
      save(parts, base + (more || part > 1 ? "_Part_" + pad(part) : "") + ".csv"); run.files++; part++; parts = [head]; n = 0;
    }
    return {
      add: function (table) {
        if (!index) {
          var names = table.columns.map(function (c) { return norm(c.fieldName); });
          index = cols.map(function (c) { var i = names.indexOf(norm(c[0])); if (i < 0) throw new Error("Column not found: " + c[0]); return i; });
        }
        for (var from = 0; from < table.data.length;) {
          if (n >= max) close(true);
          var to = Math.min(table.data.length, from + max - n);
          parts.push(new Blob([table.data.slice(from, to).map(function (r) { return cols.map(function (c, j) { return csv(text(r[index[j]], c[2])); }).join(","); }).join("\r\n") + "\r\n"]));
          n += to - from; run.rows += to - from; from = to;
        }
      },
      end: function () { if (n) close(false); }
    };
  }

  // ---------- reading a sheet page by page
  function read(ws, onPage) {
    var per = number("pageRows", 10000);
    function open() { return ws.getSummaryDataReaderAsync(per, { ignoreSelection: true }); }
    return ask(open).then(function (rd) {
      var count = rd.totalRowCount, pages = rd.pageCount, list = [];
      for (var i = 0; i < pages; i++) list.push(i);
      function drop(r) { return Promise.resolve(r.releaseAsync()).catch(function () {}); }
      return each(count ? list : [], function (i) {
        var tries = 0;
        return ask(function () {
          // after a failed page the reader may be gone: open it again and go on at the same page
          var again = tries++ ? drop(rd).then(open).then(function (r) { rd = r; if (r.totalRowCount !== count) { run.changed = true; throw new Error("The rows changed during the download"); } }) : Promise.resolve();
          return again.then(function () { return rd.getPageAsync(i); });
        }).then(function (t) { alive(); return onPage(t, count); });
      }).then(function () { return drop(rd); }, function (e) { return drop(rd).then(function () { throw e; }); });
    });
  }

  // ---------- filters of the hidden sheets
  function setFilter(ws, name, values, exclude) {   // values null = all
    var key = ws.name + "\u0001" + name, now = values === null ? "all" : JSON.stringify([!!exclude, values]);
    if (copied[key] === now) return Promise.resolve();
    delete copied[key];
    return ask(function () {
      return values === null ? ws.clearFilterAsync(name) : ws.applyFilterAsync(name, values, tableau.FilterUpdateType.Replace, { isExcludeMode: !!exclude });
    }).then(function () { copied[key] = now; });
  }
  function copyFilters() {
    var names = json("filters");
    return ask(function () { return sheets.table.getFiltersAsync(); }).then(function (fs) {
      return each(names, function (name) {
        var f = fs.filter(function (x) { return x.fieldName === name; })[0];
        if (!f) throw new Error("Filter not found: " + name);   // never download more than was asked for without saying so
        var v = (f.appliedValues || []).map(function (x) { return x.value; }), all = f.isAllSelected || !v.length;
        return each([sheets.counts, sheets.rows], function (ws) { return setFilter(ws, name, all ? null : v, f.isExcludeMode); });
      });
    });
  }

  // ---------- the two downloads
  function table() {
    var w = writer("");
    return read(sheets.table, function (t, count) { w.add(t); tell(L.prog(run.rows, count, 0), { part: run.rows / count, say: false }); }).then(w.end);
  }
  function plan(rows) {   // years newest first, each with batches of whole months of about batchRows rows
    var by = {}, max = number("batchRows", 20000);
    rows.forEach(function (r) { (by[r.y] = by[r.y] || []).push(r); });
    function order(y) { return /^\d+$/.test(y) ? Number(y) : -1; }
    return Object.keys(by).sort(function (a, b) { return order(b) - order(a); }).map(function (y) {
      var out = [];
      by[y].sort(function (a, b) { return a.m < b.m ? -1 : 1; }).forEach(function (r) {
        var last = out[out.length - 1];
        if (last && last.n + r.n <= max) { last.months.push(r.m); last.n += r.n; } else out.push({ months: [r.m], n: r.n });
      });
      return { year: y, batches: out };
    });
  }
  function years(year) {
    var yf = setting("yearField", ""), mf = setting("monthField", ""), counts = [], total = 0;
    copied = {};   // the filters may have been reset since the last download
    tell(L.count, { part: 0 });
    return ask(function () { return setGate(0); }).then(copyFilters).then(function () { return setFilter(sheets.counts, yf, year === null ? null : [year]); })
      .then(function () { return ask(function () { return setGate(1); }); })
      .then(function () {
        return read(sheets.counts, function (t) {
          var names = t.columns.map(function (c) { return norm(c.fieldName).replace(/^agg\((.*)\)$/, "$1"); });
          var i = [yf, mf, setting("countField", "")].map(function (x) { var k = names.indexOf(norm(x)); if (k < 0) throw new Error("Column not found: " + x); return k; });
          t.data.forEach(function (r) { var n = Number(r[i[2]].value); counts.push({ y: String(r[i[0]].value), m: String(r[i[1]].value), n: n }); total += n; });
        });
      }).then(function () {
        if (!total) return;
        var todo = plan(counts);
        return each(todo, function (y, yi) {
          var w = writer(/^\d+$/.test(y.year) ? y.year : "No_Year");
          return each(y.batches, function (b, bi) {
            return setFilter(sheets.rows, yf, [y.year]).then(function () { return setFilter(sheets.rows, mf, b.months); })
              .then(function () { return yi || bi ? null : ask(function () { return setGate(2); }); })   // on only once it is narrowed
              .then(function () { return read(sheets.rows, function (t) { w.add(t); tell(L.prog(run.rows, total, run.files), { part: run.rows / total, say: false }); }); });
          }).then(w.end);
        });
      });
  }
  function start() {
    if (run) { $("status").textContent = L.busy; return; }
    var v = $("what").value, mine = run = { stop: false, rows: 0, files: 0 };
    $("go").setAttribute("aria-disabled", "true"); $("what").disabled = true; tell(L.prep, { part: 0 });
    (v === "table" ? table() : years(v === "all" ? null : v.slice(2))).then(function () {
      return [run.rows ? L.done(run.rows, run.files) : L.empty];
    }, function (e) {
      if (e && e.cancelled) return [L.stopped(mine.files)];
      if (window.console) console.error("Batch download", e);
      return [L.fail(mine.files), { error: true }];
    }).then(function (end) {
      // the hidden sheets go off again whatever happened
      return (v === "table" ? Promise.resolve() : setGate(0).catch(function () { return wait(2000).then(function () { return setGate(0); }); }).catch(function (e) { if (window.console) console.error(e); })).then(function () {
        var had = document.activeElement === $("stop"); run = null; $("go").setAttribute("aria-disabled", "false"); $("what").disabled = false; tell(end[0], end[1]);
        if (had) $("go").focus();
      });
    });
  }

  // ---------- the page
  function option(value, words) { var o = document.createElement("option"); o.value = value; o.textContent = words; $("what").appendChild(o); }
  function listYears() {   // every year of the source, newest first, whatever the table shows
    return ask(function () { return sheets.table.getFiltersAsync(); }).then(function (fs) {
      var f = fs.filter(function (x) { return x.fieldName === setting("yearField", ""); })[0];
      return ask(function () { return f.getDomainAsync(tableau.FilterDomainType.Database); });
    }).then(function (d) {
      var ys = d.values.map(function (v) { return String(v.value); }), real = ys.filter(function (y) { return /^\d+$/.test(y); });
      real.sort(function (a, b) { return b - a; }).forEach(function (y) { option("y:" + y, L.year(y)); });
      ys.filter(function (y) { return real.indexOf(y) < 0 && y !== "%null%"; }).forEach(function (y) { option("y:" + y, L.none); });
    });
  }
  tableau.extensions.initializeAsync().then(function () {
    var lang = setting("lang", "en") === "fr" ? "fr" : "en"; L = T[lang]; document.documentElement.lang = lang;
    $("lab").textContent = L.label; $("go").textContent = L.go; $("stop").textContent = L.stop; document.title = L.label;
    dash = tableau.extensions.dashboardContent.dashboard;
    function named(k) { var n = setting(k, ""); return dash.worksheets.filter(function (w) { return w.name === n; })[0]; }
    sheets = { table: named("sheet"), rows: named("rowsSheet"), counts: named("countsSheet") };
    if (!sheets.table) throw new Error("No sheet");
    option("table", L.table);
    $("go").addEventListener("click", start); $("stop").addEventListener("click", function () { if (run) run.stop = true; });
    return dash.findParameterAsync(setting("gate", "")).then(function (p) {
      gate = p;
      if (!p || !sheets.rows || !sheets.counts) return;
      option("all", L.all); tell(L.hint, { say: false });
      // the table and the filters get Tableau's first answers
      return wait(number("yearsAfter", 4000)).then(listYears);
    });
  }).catch(function (e) {
    if (window.console) console.error("Batch download", e);
    if (!sheets.table) { $("go").hidden = true; $("what").hidden = true; tell(L.missing, { error: true }); }
  });
})();
