(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var T = {
    en: { search: "Search", searchPh: "Search this table", searchCards: "Search by keyword", prev: "Previous", next: "Next", page: "Page", of: "of",
          showing: function (a, b, n) { return "Showing " + a + "–" + b + " of " + n.toLocaleString("en-CA") + " records"; },
          none: "No records match.", nav: "Table pages", scroll: "Scroll the table left or right",
          sortAsc: "sorted ascending", sortDesc: "sorted descending", sortHint: "Select to sort",
          loading: "Loading…", err: "The table could not be loaded.", na: /^(not available|no document available|)$/i,
          cols: "Columns", colsHead: "Show or hide columns", first: "Move to first", last: "Move to last", left: "Move left", right: "Move right", reset: "Reset columns",
          filt: function (n) { return "Filter " + n; }, filterPh: "Filter", clear: "Clear filters",
          fhint: "Type to filter. You can also use = equals, <> not equal, > < >= <= for numbers and dates, and * for any text.",
          newtab: "(opens in a new tab)",
          more: function (n) { return "Show " + n + " more records"; },
          shown: function (a, n) { return "Showing " + a + " of " + n.toLocaleString("en-CA") + " records"; },
          record: function (k) { return "Record " + k; },
          empty: "Not available", all: "All", results: "Results", navTop: "Results pages", navBottom: "Results pages, bottom",
          loading: "Loading",
          noRes: "We couldn't find results that match your search and filters.",
          noTip: "Try removing one or more filters, checking your search terms, or searching a broader term." },
    fr: { search: "Rechercher", searchPh: "Rechercher", searchCards: "Rechercher par mot-clé", prev: "Précédent", next: "Suivant", page: "Page", of: "sur",
          showing: function (a, b, n) { return "Affichage de " + a + " à " + b + " sur " + n.toLocaleString("fr-CA") + " enregistrements"; },
          none: "Aucun enregistrement ne correspond.", nav: "Pages du tableau", scroll: "Faire défiler le tableau vers la gauche ou la droite",
          sortAsc: "tri croissant", sortDesc: "tri décroissant", sortHint: "Sélectionner pour trier",
          loading: "Chargement…", err: "Le tableau n’a pas pu être chargé.", na: /^(non disponible|aucun document disponible|not available|)$/i,
          cols: "Colonnes", colsHead: "Afficher ou masquer des colonnes", first: "Placer en premier", last: "Placer en dernier", left: "Déplacer à gauche", right: "Déplacer à droite", reset: "Rétablir les colonnes",
          filt: function (n) { return "Filtrer " + n; }, filterPh: "Filtrer", clear: "Effacer les filtres",
          fhint: "Tapez pour filtrer. Vous pouvez aussi utiliser = égal, <> différent, > < >= <= pour les nombres et les dates, et * pour n’importe quel texte.",
          newtab: "(s’ouvre dans un nouvel onglet)",
          more: function (n) { return "Afficher " + n + " enregistrements de plus"; },
          shown: function (a, n) { return "Affichage de " + a + " sur " + n.toLocaleString("fr-CA") + " enregistrements"; },
          record: function (k) { return "Enregistrement " + k; },
          empty: "Non disponible", all: "Tous", results: "Résultats", navTop: "Pages des résultats", navBottom: "Pages des résultats, bas de page",
          loading: "Chargement",
          noRes: "Nous n’avons trouvé aucun résultat correspondant à votre recherche et à vos filtres.",
          noTip: "Essayez de retirer un ou plusieurs filtres, de vérifier vos termes de recherche ou de chercher un terme plus général." }
  };
  var lang = "en", L = T.en, deck = false, deckOpt = {}, deckFit = null, statusCol = "";
  // status label: Active / Current / Historical (Actif / Actuelle / Historique)
  function isStatus(c) { return statusCol && norm(c.name) === norm(statusCol); }
  function badge(t) {
    var n = norm(t).trim(), b = document.createElement("span");
    b.className = "status " + (/^(active|actif|active?s?)$/.test(n) ? "s-active" : /^(current|actuelle|actuel|en cours)$/.test(n) ? "s-current" : /^(historical|historique)$/.test(n) ? "s-hist" : "s-other");
    b.textContent = t; return b;
  }
  var ws = null, cols = [], rows = [], view = [], page = 0, perPage = 10, sortCol = -1, sortDir = 1, term = "";
  var hiddenIdx = [], urlIdx = null, userSort = false, docFirst = true, rowOrder = [], orderBy = [], cardFilters = [], pick = {}, cardSearch = false;
  var showSearch = true, showFilters = false, filterMode = "startswith", filters = {}, hiddenCols = {}, orderOverride = null, store = "";

  // ---------- settings written by Tableau's own Table extension (kept as-is) ----------
  function readSettings() {
    var all = tableau.extensions.settings.getAll(), cs = [], ts = {};
    Object.keys(all).forEach(function (k) {
      if (k.indexOf("column-setting") === 0) { try { cs.push(JSON.parse(all[k])); } catch (e) {} }
      if (k === "table-settings") { try { ts = JSON.parse(all[k]); } catch (e) {} }
    });
    lang = (all.lang || "").toLowerCase().indexOf("fr") === 0 ? "fr" : "en";
    deck = all.layout === "cards";
    deckOpt = { title: all.cardTitle || "", link: all.cardLink || "", sort: all.sortBy || "", per: parseInt(all.perPage, 10) || 0, top: all.cardTop || "",
                hide: String(all.cardHide || "").split("|").map(function (n) { return norm(n.trim()); }).filter(Boolean) };   // fields left off the cards (still sorted / searched)
    statusCol = all.statusField || "";
    // "Results" heading above the cards (not on phones, which keep their own)
    document.documentElement.style.setProperty("--ptop", (parseFloat(all.panelTop) || 0) + "px");
    $("rh").textContent = all.resultsHead || ""; $("rhead").hidden = !all.resultsHead || window.innerWidth < 600;
    // Download data button next to "Results" (setting downloadLabel): the file comes from the Download data
    // extension on the same dashboard (its zone set to remote = true), so it is the same file as before
    dlSet(all.downloadLabel || "", all.downloadName || "");
    // rows that have a document (a working PDF link) are listed first unless docFirst = false
    docFirst = String(all.docFirst || "").toLowerCase() !== "false";
    // starting row order (setting rowOrder): field names separated by |, "-" in front = descending, "@document" = rows
    // with a document first. The fields may be hidden. Tableau hands the rows over in no guaranteed order, so a report
    // that needs one has to name it here. Without the setting nothing changes; choosing a column heading replaces it.
    rowOrder = String(all.rowOrder || "").split("|").map(function (n) { n = n.trim(); var d = n.charAt(0) === "-"; return { name: norm(d ? n.slice(1).trim() : n), dir: d ? -1 : 1 }; })
      .filter(function (o) { return o.name; });
    // dropdown filters for the named fields, e.g. cardFilter = "Document type" (several: separate with |)
    // keyword search box above the cards (setting cardSearch = true): matches any shown field
    cardSearch = String(all.cardSearch || "").toLowerCase() === "true";
    document.body.classList.toggle("cols2", String(all.cardColumns || "1").trim() === "2");
    if (all.wideColumns != null) WIDE = String(all.wideColumns).split("|").map(function (n) { return norm(n.trim()); }).filter(Boolean);
    cardFilters = String(all.cardFilter || "").split("|").map(function (x) { return x.trim(); }).filter(Boolean);
    document.body.classList.toggle("status-tinted", (all.statusStyle || "").toLowerCase() === "tinted");
    return { cols: cs, table: ts };
  }
  // the PDF link column (it opens the agreement) is the only column moved: it always comes first.
  // Every other column keeps the order authored in the original report (column-index).
  function isPdf(name) {
    var n = norm(name).trim();
    return /(^|\b)(pdf|lien pdf)(\b|$)/.test(n) || /^(collective agreement|convention collective)$/.test(n);
  }
  // column widths follow the content: the header and the longest value, so text shows in full (120-640 px; longer text gets a tooltip)
  var meas = null;
  function cssVar(n) { try { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); } catch (e) { return ""; } }
  function textW(t, bold) {
    if (meas === null) { try { meas = document.createElement("canvas").getContext("2d") || false; } catch (e) { meas = false; } }
    if (!meas) return String(t).length * (bold ? 9.5 : 8.6);
    meas.font = (bold ? "700 " + (cssVar("--fs-th") || "21.333px") : "400 " + (cssVar("--fs-num") || "21.333px")) + " 'Open Sans', Arial, sans-serif";   // headers bold, cells regular, both 16 pt
    return meas.measureText(String(t)).width;
  }
  var WRAP = 400;
  // columns of long prose (e.g. clause text) get a wider column before they wrap; setting "wideColumns" = names separated by |
  var WIDE_WRAP = 900, WIDE = ["clause text", "texte de la clause"];
  function isWide(n) { return WIDE.indexOf(norm(String(n || "").trim())) >= 0; }
  function autoWidths(list, data) {
    var sample = data.slice(0, 400);
    list.forEach(function (c) {
      var ws = sample.map(function (r) { var v = r[c.i] && r[c.i].formattedValue; return v == null || v === "%null%" ? 0 : textW(v, false); }).sort(function (a, b) { return a - b; });
      var p85 = ws.length ? ws[ws.length - 1] : 0;   // longest value
      var head = textW(c.name, true) + 18 + 24;   // sort icon + padding
      var cell = p85 + 24 + (c.link ? 22 : 0);
      // long plain-text columns are capped at WRAP px (never narrower than their header) and wrap instead
      var lim = isWide(c.name) ? WIDE_WRAP : WRAP;
      c.wrap = !c.num && !c.link && cell > lim;
      if (c.wrap) cell = lim;
      c.width = Math.round(Math.max(120, Math.min(Math.max(640, lim), Math.max(head, cell) + 4)));
    });
  }
  // the "not available" text from Tableau's highlighter settings; an invalid or oversized pattern is ignored
  function naRe(rule) {
    var src = rule && rule.params && rule.params.valueInputString;
    if (typeof src !== "string" || !src || src.length > 200) return null;
    try { return new RegExp(src, "i"); } catch (e) { return null; }
  }
  function parseJSON(s) { try { return typeof s === "string" ? JSON.parse(s) : (s || {}); } catch (e) { return {}; } }
  function norm(s) { return String(s == null ? "" : s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
  function key(id) { return String(id || "").replace(/\s+/g, "").toLowerCase(); }

  // ---------- dropdown filters (setting cardFilter) ----------
  function buildPicks() {
    var box = $("cfilters"); box.textContent = "";
    cardFilters.forEach(function (name, k) {
      var c = cols.filter(function (x) { return norm(x.name) === norm(name); })[0]; if (!c) return;
      var seen = {}, vals = [];
      rows.forEach(function (r) { var t = cell(r, c).trim(); if (t && !seen[t]) { seen[t] = 1; vals.push(t); } });
      vals.sort(function (a, b) { return a.localeCompare(b, lang, { numeric: true }); });
      var w = document.createElement("div"); w.className = "cfilt";
      var lb = document.createElement("label"), sel = document.createElement("select"); sel.id = "cf" + k; lb.htmlFor = sel.id; lb.textContent = c.name;
      var o = document.createElement("option"); o.value = ""; o.textContent = L.all; sel.appendChild(o);
      vals.forEach(function (v) { var op = document.createElement("option"); op.value = v; op.textContent = v; sel.appendChild(op); });
      if (pick[c.name] && seen[pick[c.name]]) sel.value = pick[c.name]; else delete pick[c.name];
      sel.addEventListener("change", function () { pick[c.name] = sel.value; apply(true); say($("count").textContent); });
      w.appendChild(lb); w.appendChild(sel); box.appendChild(w);
    });
    box.hidden = !box.childNodes.length;
  }

  // ---------- data ----------
  var loadSeq = 0;
  // ---------- table first ----------
  // Tableau answers extension requests one at a time for the whole dashboard. The filter boxes on the same page
  // (filterselect, yearinput, filterchips) ask on this channel whether a table is loading and hold their own
  // first requests until it has rows on screen (2.5 s at most), so the table is answered first.
  var tch = null, tId = Math.random().toString(36).slice(2), tReady = false;
  try { tch = window.BroadcastChannel ? new BroadcastChannel("ods-table:" + (document.referrer || "")) : null; } catch (e) { tch = null; }
  if (tch) {
    tch.onmessage = function (e) { if (e.data && e.data.op === "ask") tch.postMessage({ op: tReady ? "done" : "busy", id: tId }); };
    tch.postMessage({ op: "busy", id: tId });
  }
  function tableShown() { if (tReady) return; tReady = true; if (tch) tch.postMessage({ op: "done", id: tId }); }
  // rows shown before every row has arrived: remembered from the last visit (cached) or the first page (partial)
  var FIRST_ROWS = 100, everLoaded = false, cacheTried = false, cached = false, partial = false, emptyDt = null;
  // ---------- remembered rows (IndexedDB, this browser only; 7 days) ----------
  var CACHE_DAYS = 7, idb = null;
  function db() {
    if (idb) return idb;
    idb = new Promise(function (ok) {
      try {
        var q = indexedDB.open("odstable-cache", 1);
        q.onupgradeneeded = function () { q.result.createObjectStore("t"); };
        q.onsuccess = function () { ok(q.result); }; q.onerror = function () { ok(null); }; q.onblocked = function () { ok(null); };
      } catch (e) { ok(null); }
    });
    return idb;
  }
  function cacheKey(st) {
    var h = 0, src = JSON.stringify(st.cols.map(function (c) { return [c["field-id"], c["is-hidden"], c["column-index"]]; }));
    for (var i = 0; i < src.length; i++) h = (h * 31 + src.charCodeAt(i)) | 0;
    return "v1:" + (ws && ws.name) + ":" + lang + ":" + (deck ? "d" : "t") + ":" + h;
  }
  function cacheGet(k) {
    return db().then(function (d) {
      if (!d) return null;
      return new Promise(function (ok) {
        try {
          var q = d.transaction("t").objectStore("t").get(k);
          q.onsuccess = function () { var v = q.result; ok(v && Date.now() - v.ts < CACHE_DAYS * 864e5 ? v.dt : null); };
          q.onerror = function () { ok(null); };
        } catch (e) { ok(null); }
      });
    }, function () { return null; });
  }
  function cachePut(k, dt) {
    // keep only what the table reads; the mark ids belong to one session, so they are not kept
    var slim = {
      columns: dt.columns.map(function (c) { return { fieldId: c.fieldId, fieldName: c.fieldName, dataType: c.dataType }; }),
      data: dt.data.map(function (r) { return r.map(function (v) { return { formattedValue: v.formattedValue, value: v.value, nativeValue: v.nativeValue }; }); })
    };
    setTimeout(function () {
      db().then(function (d) {
        if (!d) return;
        try { d.transaction("t", "readwrite").objectStore("t").put({ ts: Date.now(), dt: slim }, k); } catch (e) {}
      });
    }, 1500);
  }
  function load() {
    $("msg").hidden = true;
    var my = ++loadSeq;   // only the newest load may draw: an older, slower one is dropped
    var st = readSettings(); L = T[lang]; document.documentElement.lang = lang; $("ldgt").textContent = L.loading;
    showSearch = st.table.showSearch !== false;
    showFilters = st.table.showFilters === true; filterMode = st.table.columnFilterType === "contains" ? "contains" : "startswith";
    $("colLbl").textContent = L.cols; $("clr").textContent = L.clear;
    $("searchBox").hidden = !showSearch; $("qlbl").textContent = L.search; $("q").placeholder = L.searchPh;
    $("hs").setAttribute("aria-label", L.scroll); $("pager").setAttribute("aria-label", deck ? L.navTop : L.nav);
    $("pager2").setAttribute("aria-label", L.navBottom);
    document.body.classList.toggle("deck", deck); if (deck) { showSearch = cardSearch; $("searchBox").hidden = !cardSearch; $("q").placeholder = L.searchCards; }
    var opts = { ignoreSelection: true }, ckey = cacheKey(st);
    function rel(reader, dt) { return reader.releaseAsync().then(function () { return dt; }, function () { return dt; }); }
    // First visit of this page in this frame: draw the rows remembered from the last visit at once, while Tableau
    // is still busy answering the other extensions; the fresh rows replace them as soon as they arrive.
    if (!everLoaded && !cacheTried) {
      cacheTried = true;
      cacheGet(ckey).then(function (dt) {
        if (!dt || everLoaded || my !== loadSeq) return;
        try { show(dt, my, st); cached = true; loading(false); updating(true); tableShown(); } catch (e) { if (window.console) console.error(e); }
      });
    }
    // Ask for a small first page, draw it, then read every row. A big listing shows its first rows in well under a
    // second instead of waiting for all of them; a small one is complete after the first page.
    return ws.getSummaryDataReaderAsync(FIRST_ROWS, opts).then(function (reader) {
      var total = reader.totalRowCount, pages = reader.pageCount;
      return reader.getPageAsync(0).then(function (dt0) {
        return rel(reader, dt0).then(function () {
          if (!(pages > 1 || (total != null && total > dt0.data.length))) return dt0;
          if (my !== loadSeq) return dt0;
          if (!cached && dt0.data.length) { partial = true; show(dt0, my, st); loading(false); updating(true); tableShown(); }
          return ws.getSummaryDataReaderAsync(undefined, opts).then(function (r2) {
            return r2.getAllPagesAsync().then(function (dt) { return rel(r2, dt); });
          });
        });
      });
    }).then(function (dt) {
      if (my !== loadSeq) return;
      // while the report is still opening Tableau can hand over no rows: keep the remembered rows and ask again
      if (cached && !dt.data.length && !settled) { emptyDt = dt; return; }
      cached = false; partial = false; emptyDt = null; show(dt, my, st); tableShown();
      if (!everLoaded) { everLoaded = true; cachePut(ckey, dt); }
    }).catch(function (e) {
      if (window.console) console.error(e);
      if (my !== loadSeq) return;
      if (partial) { partial = false; apply(false); }
      if (cached || rows.length) return;   // the rows on screen stay; the next change asks again
      // cards: Tableau has no rows to hand over when the filters match nothing; show the no-results message
      // in place of the cards (never under the old ones)
      if (deck) { rows = []; deckFit = null; apply(true); return; }
      $("msg").hidden = false; $("msg").textContent = L.err;
    });
  }
  function show(dt, my, st) {
      var byId = {};
      st.cols.forEach(function (c) { byId[key(c["field-id"])] = c; });
      var list = []; hiddenIdx = [];
      dt.columns.forEach(function (c, i) {
        var s = byId[key(c.fieldId)] || null;
        if (!s) { // fall back to the header text when field ids differ
          s = st.cols.filter(function (x) { return x["column-header"] && norm(x["column-header"]) === norm(c.fieldName); })[0] || null;
        }
        if (/^(Measure Names|Measure Values|Noms de mesures|Valeurs de mesures)$/i.test(c.fieldName)) return;
        if (s && s["is-hidden"] === "true") { hiddenIdx.push(i); return; }
        if (deck && !s) { hiddenIdx.push(i); return; }   // cards show only the fields set up for them
        var gf = parseJSON(s && s["general-formatting"]), hf = parseJSON(s && s["header-formatting"]);
        var hl = parseJSON(s && s["data-highlighter"]);
        var link = !!(gf.font && gf.font.isUnderlined) || isPdf((s && s["column-header"]) || c.fieldName);
        var naRule = (hl.rules || []).filter(function (r) { return r.params && r.params.valueInputString; })[0];
        list.push({
          i: i, name: (s && s["column-header"]) || c.fieldName.replace(/^(ATTR|AGG|SUM|MIN|MAX|AVG)\((.*)\)$/, "$2"),
          order: s && s["column-index"] != null ? Number(s["column-index"]) : 1000 + i,
          width: Math.max(96, Math.min(560, Number((s && s["column-width"]) || 180))),
          link: link, na: naRe(naRule) || L.na,
          num: c.dataType === "int" || c.dataType === "float",
          align: (hf.alignment && hf.alignment.horizontal) || null, sortable: true
        });
      });
      // original report order (column-index); only the first PDF link column is moved to the front
      list.sort(function (a, b) { return a.order - b.order; });
      var pdf = list.filter(function (c) { return isPdf(c.name); })[0];
      if (pdf) { list.splice(list.indexOf(pdf), 1); list.unshift(pdf); pdf.link = true; }
      autoWidths(list, dt.data);
      cols = list;
      // v3: column orders saved by earlier versions (Employer first) are discarded
      store = "odstable4:" + (ws && ws.name) + ":" + lang;
      try { ["odstable2:", "odstable3:"].forEach(function (p) { localStorage.removeItem(p + (ws && ws.name) + ":" + lang); }); } catch (e) {}
      try { var sv = JSON.parse(localStorage.getItem(store) || "{}"); hiddenCols = sv.h || {}; orderOverride = sv.o || null; } catch (e) {}
      applyOrder();
      if (deck && sortCol < 0 && deckOpt.sort) {
        var sc0 = cols.filter(function (c) { return norm(c.name) === norm(deckOpt.sort); })[0]; if (sc0) { sortCol = cols.indexOf(sc0); sortDir = 1; }
      }
      deckFit = null;
      var before = rows.length;
      // each cell's search text is prepared once per load, not on every keystroke
      rows = dt.data.map(function (r, ri) {
        return { cells: r, n: r.map(function (v) { return norm(v.formattedValue).trim(); }),
                 tuple: dt.marksInfo && dt.marksInfo[ri] ? dt.marksInfo[ri].tupleId : null };
      });
      dlCache = {}; shownCards = CARD_STEP;
      // the PDF address: a hidden column whose values are web addresses (the workbook's URL action field)
      urlIdx = null;
      hiddenIdx.concat(dt.columns.map(function (c, i) { return i; })).some(function (i) {
        var hit = dt.data.some(function (r) { return /^https?:\/\//i.test(String(r[i].formattedValue || "")); });
        if (hit && cols.every(function (c) { return c.i !== i; })) { urlIdx = i; return true; } return false;
      });
      // which rows have a document: a web address for the PDF and a link text that is not "Not available"
      var pc = cols.filter(function (c) { return c.link; })[0] || (deck && deckOpt.link ? cols.filter(function (c) { return norm(c.name) === norm(deckOpt.link); })[0] : null) || null;
      rows.forEach(function (r) {
        var href = urlIdx != null ? String(r.cells[urlIdx].formattedValue || "") : "";
        r.doc = /^https?:\/\//i.test(href) && !(pc && pc.na.test(cell(r, pc).trim())) ? 0 : 1;
      });
      orderBy = rowOrder.map(function (o) {
        if (o.name === "@document") return { doc: true, dir: o.dir };
        for (var i = 0; i < dt.columns.length; i++) {
          var f = dt.columns[i].fieldName, s = byId[key(dt.columns[i].fieldId)];
          if (norm(f) === o.name || norm(f.replace(/^(ATTR|AGG|SUM|MIN|MAX|AVG)\((.*)\)$/, "$2")) === o.name || (s && norm(s["column-header"]) === o.name)) return { i: i, dir: o.dir };
        }
        if (window.console) console.warn("rowOrder: no field named " + o.name);
        return null;
      }).filter(Boolean);
      buildPicks();
      $("fhint").textContent = L.fhint;
      // a dashboard filter changes the row count: go back to page 1; a refresh with the same rows keeps the page
      apply(rows.length !== before);
  }

  // ---------- column filter: plain text, a picked value, or a formula (= <> != > < >= <= and * wildcards) ----------
  function num(v) {
    if (typeof v === "number") return v;
    var t = String(v == null ? "" : v).replace(/[\s,$%\u00a0]/g, "").replace(/^\((.*)\)$/, "-$1");
    return t !== "" && !isNaN(+t) ? +t : null;
  }
  var DATE = /^(\d{4}[-\/]\d{1,2}([-\/]\d{1,2})?|\d{1,2}[-\/]\d{1,2}[-\/]\d{2,4}|[A-Za-z]{3,}\.? \d{1,2},? \d{4}|\d{1,2} [A-Za-z]{3,}\.? \d{4})/;
  function when(v) { if (v instanceof Date) return v.getTime(); var t = String(v == null ? "" : v).trim(); if (!DATE.test(t)) return null; var d = Date.parse(t); return isNaN(d) ? null : d; }
  function test(cell, raw, v, shown) {
    if (shown == null) shown = norm(cell.formattedValue).trim();
    var m = raw.match(/^(<=|>=|<>|!=|=|<|>)\s*(.*)$/);
    var wild = function (pat) { return new RegExp("^" + norm(pat).replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\?/g, ".") + "$"); };
    if (!m) {
      // * = any text, ? = any letter; like plain text, the pattern only has to match the start of the value
      // ("contains" columns: anywhere), so "*Canadian" finds every value with "Canadian" in it
      if (/[*?]/.test(raw)) { var re = wild(raw).source.replace(/\$$/, ""); if (filterMode === "contains") re = re.replace(/^\^/, ""); return new RegExp(re).test(shown); }
      var at = shown.indexOf(v); return filterMode === "contains" ? at >= 0 : at === 0;
    }
    var op = m[1], rhs = m[2].trim();
    if (op === "=" || op === "<>" || op === "!=") {
      var eq = /[*?]/.test(rhs) ? wild(rhs).test(shown) : shown === norm(rhs).trim();
      if (!eq && num(rhs) !== null) { var a = num(cell.nativeValue != null ? cell.nativeValue : cell.formattedValue); eq = a !== null && a === num(rhs); }
      return op === "=" ? eq : !eq;
    }
    var nv = cell.nativeValue != null ? cell.nativeValue : cell.value;
    var x = num(nv), y = num(rhs);
    if (x === null || y === null) { x = when(nv) || when(cell.formattedValue); y = when(rhs); }
    var k;
    if (x === null || y === null) k = shown.localeCompare(norm(rhs), lang, { numeric: true, sensitivity: "base" });
    else k = x === y ? 0 : x > y ? 1 : -1;
    return op === ">" ? k > 0 : op === "<" ? k < 0 : op === ">=" ? k >= 0 : k <= 0;
  }

  // ---------- search + sort ----------
  // compares two rows by the rowOrder fields; empty values go last in either direction
  function byOrder(a, b) {
    for (var k = 0; k < orderBy.length; k++) {
      var o = orderBy[k], d;
      if (o.doc) d = (a.doc - b.doc) * o.dir;
      else {
        var x = a.cells[o.i], y = b.cells[o.i], vx = x.nativeValue != null ? x.nativeValue : x.value, vy = y.nativeValue != null ? y.nativeValue : y.value;
        var ex = vx == null || vx === "" || vx === "%null%", ey = vy == null || vy === "" || vy === "%null%";
        if (ex || ey) d = ex - ey;
        else if (typeof vx === "number" && typeof vy === "number" || vx instanceof Date && vy instanceof Date) d = (vx - vy) * o.dir;
        else d = orderText.compare(String(x.formattedValue), String(y.formattedValue)) * o.dir;
      }
      if (d) return d;
    }
    return 0;
  }
  var orderText = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });
  function apply(resetPage, keepHead) {
    var t = norm(term.trim());
    var fs = Object.keys(filters).filter(function (k) { return filters[k]; }).map(function (k) {
      return { c: cols.filter(function (c) { return c.name === k; })[0], v: norm(filters[k].trim()), raw: filters[k].trim() };
    }).filter(function (f) { return f.c && f.v; });
    var vis = cols.filter(function (c) { return !hiddenCols[c.name]; });
    var pk = Object.keys(pick).filter(function (k) { return pick[k]; }).map(function (k) {
      return { c: cols.filter(function (c) { return c.name === k; })[0], v: norm(pick[k]).trim() };
    }).filter(function (p) { return p.c; });
    view = rows.filter(function (r) {
      if (t && !vis.some(function (c) { return r.n[c.i].indexOf(t) >= 0; })) return false;
      if (!pk.every(function (p) { return norm(cell(r, p.c)).trim() === p.v; })) return false;
      return fs.every(function (f) { return test(r.cells[f.c.i], f.raw, f.v, r.n[f.c.i]); });
    });
    var byDoc = docFirst && !userSort;
    shownCards = CARD_STEP;
    $("clr").hidden = !fs.length && !pk.length;
    if (sortCol >= 0) {
      var c = cols[sortCol];
      view.sort(function (a, b) {
        if (byDoc && a.doc !== b.doc) return a.doc - b.doc;
        var x = a.cells[c.i], y = b.cells[c.i], vx = x.nativeValue != null ? x.nativeValue : x.value, vy = y.nativeValue != null ? y.nativeValue : y.value;
        if (vx == null || vx === "%null%") return 1; if (vy == null || vy === "%null%") return -1;
        if (typeof vx === "number" && typeof vy === "number") return (vx - vy) * sortDir;
        if (vx instanceof Date && vy instanceof Date) return (vx - vy) * sortDir;
        return String(x.formattedValue).localeCompare(String(y.formattedValue), lang, { numeric: true, sensitivity: "base" }) * sortDir;
      });
    }
    else if (orderBy.length) view.sort(byOrder);
    else if (byDoc) view.sort(function (a, b) { return a.doc - b.doc; });   // stable: keeps the report order within each group
    if (resetPage) page = 0;
    if (!keepHead) buildHead(); fit();
  }

  // ---------- rendering ----------
  var ft = null;
  function buildHead() {
    var cg = $("cg"), th = $("th"), tr = document.createElement("tr"), total = 0;
    cg.textContent = ""; th.textContent = "";
    var fr = document.createElement("tr"); fr.className = "filters";
    // responsive widths: on a wide zone the columns grow to fill it (no empty band on the right);
    // on a narrower one they keep their content widths and the table scrolls sideways
    var base = 0; cols.forEach(function (c) { if (!hiddenCols[c.name]) base += c.width; });
    var avail = Math.max(0, ($("grid").clientWidth || window.innerWidth) - 2);
    var grow = base > 0 && base < avail ? avail / base : 1;
    cols.forEach(function (c, ci) {
      if (hiddenCols[c.name]) return;
      var w = Math.floor(c.width * grow);
      c.drawn = w; var col = document.createElement("col"); col.style.width = w + "px"; cg.appendChild(col); total += w;
      var h = document.createElement("th"); h.scope = "col"; h.title = c.name;
      if (ci === sortCol) h.setAttribute("aria-sort", sortDir > 0 ? "ascending" : "descending");
      var b = document.createElement("button"); b.type = "button";
      var s = document.createElement("span"); s.className = "t"; s.textContent = c.name; b.appendChild(s);
      b.insertAdjacentHTML("beforeend", ci === sortCol
        ? '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 8l4-4 4 4" fill="none" stroke="#1a1a1a" stroke-width="2"/></svg>'
        : '<svg class="un" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 5l3-3 3 3M3 7l3 3 3-3" fill="none" stroke="#4d4d4d" stroke-width="1.6"/></svg>');
      b.setAttribute("aria-label", c.name + (ci === sortCol ? ", " + (sortDir > 0 ? L.sortAsc : L.sortDesc) : ". " + L.sortHint));
      b.addEventListener("click", function () { userSort = true; if (sortCol === ci) sortDir = -sortDir; else { sortCol = ci; sortDir = 1; } apply(true); say(c.name + ", " + (sortDir > 0 ? L.sortAsc : L.sortDesc)); });
      h.appendChild(b); tr.appendChild(h);
      if (showFilters) {
        var fh = document.createElement("th"), inp = document.createElement("input");
        inp.type = "text"; inp.autocomplete = "off"; inp.value = filters[c.name] || ""; inp.setAttribute("aria-label", L.filt(c.name));
        inp.setAttribute("aria-describedby", "fhint"); inp.title = L.fhint;
        inp.placeholder = L.filterPh; if (inp.value) inp.className = "on";
        inp.addEventListener("input", function () {
          filters[c.name] = inp.value; inp.className = inp.value ? "on" : "";
          clearTimeout(ft); ft = setTimeout(function () { apply(true, true); }, 200);
        });
        fh.appendChild(inp); fr.appendChild(fh);
      }
    });
    th.appendChild(tr); if (showFilters) th.appendChild(fr);
    $("tbl").style.width = total + "px";
    // cell padding can make the drawn table wider than the column widths add up to: when the columns were
    // grown to fill the zone, shrink them by that overshoot so the last column is not cut off
    var real = $("tbl").offsetWidth;
    if (grow > 1 && real > avail + 1) {
      var over = real - total, cs = cg.querySelectorAll("col"), g2 = Math.max(1, (avail - over) / base), k = 0; total = 0;
      cols.forEach(function (c) { if (hiddenCols[c.name]) return; var w = Math.floor(c.width * g2); c.drawn = w; cs[k++].style.width = w + "px"; total += w; });
      $("tbl").style.width = total + "px";
    }
    $("hsInner").style.width = $("tbl").offsetWidth + "px";
  }

  // ---------- phones / narrow zones: one block per record instead of a table ----------
  var CARD_BP = 600, CARD_STEP = 25, shownCards = 25, dlCache = {};
  function cardMode() { return window.innerWidth < CARD_BP; }
  function cell(r, c) { var v = r.cells[c.i], t = v.formattedValue == null ? "" : String(v.formattedValue); return (t === "Null" || t === "%null%") ? "" : t; }
  function linkFor(r, c, txt, bold) {
    var href = urlIdx != null ? String(r.cells[urlIdx].formattedValue || "") : "";
    if (/^https?:\/\//i.test(href) && !c.na.test(txt.trim())) {
      var a = document.createElement("a"); a.href = href; a.target = "_blank"; a.rel = "noopener noreferrer"; a.textContent = txt;
      var sr = document.createElement("span"); sr.className = "sr-only"; sr.textContent = " " + L.newtab; a.appendChild(sr);
      a.insertAdjacentHTML("beforeend", '<svg class="ext" width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M9 2h5v5M14 2L7 9M12 9v5H2V4h5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>');
      return a;
    }
    if (r.tuple != null && !c.na.test(txt.trim())) {
      var b = document.createElement("button"); b.type = "button"; b.className = "lnk"; b.textContent = txt;
      b.addEventListener("click", function () { openRow(r); }); return b;
    }
    return null;
  }
  function renderCards() {
    var box = $("cards"), vis = cols.filter(function (c) { return !hiddenCols[c.name]; });
    box.textContent = "";
    var n = view.length, slice = view.slice(0, shownCards), frag = document.createDocumentFragment();
    if (!n) { var e = document.createElement("p"); e.className = "empty"; e.textContent = L.none; frag.appendChild(e); }
    slice.forEach(function (r, k) {
      var art = document.createElement("article"); art.className = "card";
      var head = vis[0], ht = head ? cell(r, head) : "";
      var h = document.createElement("h3"), lk = head && head.link ? linkFor(r, head, ht) : null;
      if (lk) h.appendChild(lk); else h.textContent = ht || L.record(k + 1);
      art.appendChild(h);
      var dl = document.createElement("dl");
      vis.slice(1).forEach(function (c) {
        var t = cell(r, c); if (!t) return;
        var dt = document.createElement("dt"); dt.textContent = c.name;
        var dd = document.createElement("dd"), l2 = c.link ? linkFor(r, c, t) : null;
        if (l2) dd.appendChild(l2); else dd.textContent = t;
        dl.appendChild(dt); dl.appendChild(dd);
      });
      art.appendChild(dl); frag.appendChild(art);
    });
    if (n > shownCards) {
      var m = document.createElement("button"); m.type = "button"; m.className = "more";
      m.textContent = L.more(Math.min(CARD_STEP, n - shownCards));
      m.addEventListener("click", function () {
        var first = shownCards; shownCards += CARD_STEP; renderCards();
        var next = $("cards").querySelectorAll(".card")[first]; if (next) { next.tabIndex = -1; next.focus(); }
      });
      frag.appendChild(m);
    }
    box.appendChild(frag);
    var shown = Math.min(n, shownCards);
    $("count").textContent = partial ? L.loading : L.shown(shown, n); $("cap").textContent = L.shown(shown, n);
  }
  // ---------- "cards" layout: one card per record, paged like the tables ----------
  function iso(t) {
    var m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(t);
    return m ? m[3] + "-" + ("0" + m[1]).slice(-2) + "-" + ("0" + m[2]).slice(-2) : t;
  }
  function deckCard(r, idx) {
    var vis = cols.filter(function (c) { return !hiddenCols[c.name] && (deckOpt.hide || []).indexOf(norm(c.name)) < 0; });
    var tc = vis.filter(function (c) { return norm(c.name) === norm(deckOpt.title); })[0] || vis[0];
    var lc = vis.filter(function (c) { return norm(c.name) === norm(deckOpt.link); })[0] || null;
    var li = document.createElement("li"), art = document.createElement("article"); art.className = "acard";
    var hid = "rec" + idx, h = document.createElement("h3"); h.id = hid; var tv = tc && cell(r, tc); h.textContent = tv ? tc.name + (lang === "fr" ? " : " : ": ") + tv : L.record(idx + 1);   // heading keeps its label, as in the original card
    art.setAttribute("aria-labelledby", hid);
    // card order: Status first, then the title field (Agreement ID), then the other fields in column order
    var stc = vis.filter(isStatus)[0] || null;
    if (stc) {
      var sv = cell(r, stc), ps = document.createElement("p"); ps.className = "st";
      var sl = document.createElement("span"); sl.className = "lbl"; sl.textContent = stc.name + (lang === "fr" ? " :" : ":"); ps.appendChild(sl);
      if (sv) ps.appendChild(badge(sv)); else ps.appendChild(document.createTextNode(L.empty));
      art.appendChild(ps);
    }
    art.appendChild(h);
    function docLine(lc) {
      var p = document.createElement("p"); p.className = "doc";
      var sp = document.createElement("span"); sp.className = "lbl"; sp.textContent = lc.name + (lang === "fr" ? " :" : ":"); p.appendChild(sp);
      var t = cell(r, lc), href = urlIdx != null ? String(r.cells[urlIdx].formattedValue || "") : "";
      if (t && /^https?:\/\//i.test(href) && !lc.na.test(t.trim())) {
        var a = document.createElement("a"); a.href = href; a.target = "_blank"; a.rel = "noopener noreferrer"; a.textContent = t + " (PDF)";
        var sr = document.createElement("span"); sr.className = "sr-only"; sr.textContent = " " + L.newtab; a.appendChild(sr);
        a.insertAdjacentHTML("beforeend", '<svg class="ext" viewBox="0 0 16 16" aria-hidden="true"><path d="M9 2h5v5M14 2L7 9M12 9v5H2V4h5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>');
        p.appendChild(document.createTextNode(" ")); p.appendChild(a);
      } else p.appendChild(document.createTextNode(" " + (t || L.empty)));
      return p;
    }
    // top block (above the divider): the cardTop fields (default Relationship ID), then the document line;
    // every other field follows below the divider in the authored column order (column-index)
    var topNames = (deckOpt.top ? deckOpt.top.split("|") : ["relationship id", "id de la relation"]).map(function (n) { return norm(n.trim()); });
    var top = [];
    topNames.forEach(function (n) { vis.forEach(function (c) { if (norm(c.name) === n && c !== tc && c !== stc && c !== lc && top.indexOf(c) < 0) top.push(c); }); });
    var dl = document.createElement("dl");
    if (lc && top.length) {
      top.forEach(function (c) {
        var d = document.createElement("div"), dt = document.createElement("dt"), dd = document.createElement("dd"), v = iso(cell(r, c));
        dt.textContent = c.name + (lang === "fr" ? " :" : ":"); dd.textContent = v || L.empty; if (!v) dd.className = "na";
        d.appendChild(dt); d.appendChild(dd); dl.appendChild(d);
      });
      art.appendChild(dl); art.appendChild(docLine(lc)); dl = document.createElement("dl");
    } else top = [];
    vis.forEach(function (c) {
      if (c === tc || c === stc || top.indexOf(c) >= 0) return;
      if (lc && top.length && c === lc) return;
      if (c === lc) { if (dl.childNodes.length) { art.appendChild(dl); dl = document.createElement("dl"); } art.appendChild(docLine(lc)); return; }
      var d = document.createElement("div"), dt = document.createElement("dt"), dd = document.createElement("dd"), v = iso(cell(r, c));
      dt.textContent = c.name + (lang === "fr" ? " :" : ":"); dd.textContent = v || L.empty; if (!v) dd.className = "na";
      d.appendChild(dt); d.appendChild(dd); dl.appendChild(d);
    });
    art.appendChild(dl); li.appendChild(art); return li;
  }
  function renderDeck() {
    document.body.classList.remove("cardmode"); $("cards").hidden = false;
    // the fit is redone when the zone changes size in either direction (Tableau can set the frame height after the first draw)
    if (!deckFit || deckFit.w !== window.innerWidth || deckFit.h !== window.innerHeight) deckFit = { w: window.innerWidth, h: window.innerHeight, done: false };
    if (!perPage || perPage < 1) perPage = deckOpt.per || 10;
    var draw = function () {
      var pages = Math.max(1, Math.ceil(view.length / perPage));
      if (page > pages - 1) page = pages - 1;
      var box = $("cards"); box.textContent = "";
      var start = page * perPage, slice = view.slice(start, start + perPage);
      if (!slice.length) {
        var e = document.createElement("div"), p1 = document.createElement("p"), p2 = document.createElement("p");
        e.className = "noresults"; p1.className = "nr1"; p1.textContent = L.noRes; p2.textContent = L.noTip;
        e.appendChild(p1); e.appendChild(p2); box.appendChild(e);
      }
      else {
        var ul = document.createElement("ul"); ul.className = "deck" + (deckFit && deckFit.done && slice.length === perPage ? " fill" : ""); ul.setAttribute("aria-label", L.results);
        slice.forEach(function (r, k) { ul.appendChild(deckCard(r, start + k)); }); box.appendChild(ul);
      }
      var n = view.length, a = n ? start + 1 : 0, z = Math.min(n, start + perPage);
      $("count").textContent = partial ? L.loading : L.showing(a, z, n); $("cap").textContent = L.showing(a, z, n);
      // screen readers hear the no-results message once, when the results go from some to none
      var was = document.body.classList.contains("nores");
      document.body.classList.toggle("nores", !n);
      if (!n && !was && !document.body.classList.contains("loading")) { $("nrlive").textContent = ""; setTimeout(function () { $("nrlive").textContent = L.noRes + " " + L.noTip; }, 80); }
      else if (n && was) $("nrlive").textContent = "";
      renderPager(pages); renderPager(pages, $("pager2"));
      return pages;
    };
    draw();
    // as many whole cards per page as the zone holds
    // (not while "Loading" hides the list: it has no height then, and the count would be wrong)
    if (!deckFit.done && !deckOpt.per && !document.body.classList.contains("loading")) {
      // cards per page = as many as fit the zone; measured, then checked again with the new count
      for (var pass = 0; pass < 3; pass++) {
        var items = $("cards").querySelectorAll(".deck > li"); if (!items.length) break;
        var hsum = 0; items.forEach(function (x) { hsum += x.offsetHeight + 16; });
        var avg = hsum / items.length, avail = $("cards").clientHeight || (window.innerHeight - $("bar").offsetHeight - ($("pager2").offsetHeight || 60) - 8);
        var fitN = Math.max(1, Math.min(50, Math.floor((avail + 16) / avg)));   // whole cards only, so the zone never scrolls; the cards then stretch to its bottom edge (class "fill")
        if (fitN === perPage) break;
        var first = page * perPage; perPage = fitN; page = Math.floor(first / perPage); draw();
      }
      deckFit.done = true; draw();
    }
    // cards differ in height (long names wrap): if this page's cards are taller than the room, take one card
    // off every page until it fits, so the list never needs to scroll (the pager shows the rest)
    var box = $("cards"), guard = 0;
    while (!deckOpt.per && perPage > 1 && box.querySelector(".deck") && box.querySelector(".deck").offsetHeight > box.clientHeight + 1 && guard++ < 50) {
      var first0 = page * perPage; perPage--; page = Math.floor(first0 / perPage); draw();
    }
    box.scrollTop = 0;
  }
  // rows per page = whatever fits in the table area, so the table never scrolls vertically
  function fit() {
    if (deck) { renderDeck(); return; }
    var cm = cardMode();
    document.body.classList.toggle("cardmode", cm); $("cards").hidden = !cm;
    if (cm) { renderCards(); return; }
    var cs = getComputedStyle(document.documentElement);
    var rowH = parseFloat(cs.getPropertyValue("--row")) || 44, headH = parseFloat(cs.getPropertyValue("--head")) || 52;
    $("pager").style.display = "flex"; renderPager(9999); // provisional, to measure its height
    syncScroll();   // show or collapse the scrollbar first, so the rows are sized for the space that is really left
    var avail = window.innerHeight - (parseFloat(getComputedStyle($("wrap")).paddingTop) || 0) - $("fcp").offsetHeight - $("rhead").offsetHeight - $("bar").offsetHeight - $("hs").offsetHeight - ($("th").offsetHeight || headH) - 4;
    var first = tStart(page);
    perPage = Math.max(3, Math.floor(avail / rowH));
    lastAvail = avail; lastRowH = rowH;
    starts = [0]; greedy(0);
    page = pageOf(first);
    renderBody(); renderPager(starts.length); syncScroll();
  }
  // Pages: wrapped rows are taller, so each page holds as many rows as fit its height (estimated from the text
  // widths, then checked against the drawn rows). starts[p] = index in view of the first row of page p.
  var starts = [0], lineH = 25.6, lastAvail = 0, lastRowH = 44;
  function tStart(p) { return starts[p] || 0; }
  function tEnd(p) { return p + 1 < starts.length ? starts[p + 1] : view.length; }
  function pageOf(i) { for (var p = starts.length - 1; p > 0; p--) if (starts[p] <= i) return p; return 0; }
  function estH(r) {
    var lines = 1;
    cols.forEach(function (c) {
      if (!c.wrap || hiddenCols[c.name]) return;
      var t = r.cells[c.i] && r.cells[c.i].formattedValue; if (t == null) return;
      lines = Math.max(lines, Math.ceil((textW(String(t), false) * 16 / 17 + 4) / Math.max(40, (c.drawn || c.width) - 24)));
    });
    return lines > 1 ? Math.max(lastRowH, lines * lineH + 17) : lastRowH;
  }
  function greedy(from) {
    var used = 0;
    for (var i = from; i < view.length; i++) {
      var h = estH(view[i]);
      if (used + h > lastAvail && i > starts[starts.length - 1]) { starts.push(i); used = 0; }
      used += h;
    }
  }
  function renderBody() {
    var tb = $("tb"); tb.textContent = "";
    var start = tStart(page), slice = view.slice(start, tEnd(page));
    if (!slice.length) {
      var tr = document.createElement("tr"), td = document.createElement("td");
      td.colSpan = Math.max(1, cols.filter(function (c) { return !hiddenCols[c.name]; }).length); td.className = "empty"; td.textContent = L.none; tr.appendChild(td); tb.appendChild(tr);
    }
    slice.forEach(function (r) {
      var tr = document.createElement("tr");
      cols.forEach(function (c) {
        if (hiddenCols[c.name]) return;
        var td = document.createElement("td"), v = r.cells[c.i], txt = v.formattedValue == null ? "" : String(v.formattedValue);
        if (txt === "Null" || txt === "%null%") txt = "";
        if (c.num) td.className = "num"; else if (c.wrap) td.className = "wr";   // not "wrap": that is the page container class
        if (c.align === "right") td.style.textAlign = "right";
        var href = urlIdx != null ? String(r.cells[urlIdx].formattedValue || "") : "";
        if (c.link && /^https?:\/\//i.test(href) && !c.na.test(txt.trim())) {
          var a = document.createElement("a"); a.href = href; a.target = "_blank"; a.rel = "noopener noreferrer"; a.textContent = txt;
          var sr = document.createElement("span"); sr.className = "sr-only"; sr.textContent = " " + L.newtab; a.appendChild(sr);
          a.insertAdjacentHTML("beforeend", '<svg class="ext" viewBox="0 0 16 16" aria-hidden="true"><path d="M9 2h5v5M14 2L7 9M12 9v5H2V4h5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>');
          td.appendChild(a);
        } else if (c.link && r.tuple != null && !c.na.test(txt.trim())) {
          var b = document.createElement("button"); b.type = "button"; b.className = "lnk"; b.textContent = txt;
          b.addEventListener("click", function () { openRow(r); });
          td.appendChild(b);
        } else if (isStatus(c) && txt) td.appendChild(badge(txt));
        else td.textContent = txt;
        td.title = txt;
        tr.appendChild(td);
      });
      tb.appendChild(tr);
    });
    // check the estimate against the drawn rows: if this page is too tall, end it earlier and re-split the rest
    if (lastAvail && slice.length > 1) {
      var trs = tb.querySelectorAll("tr"), used = 0, k = 0;
      for (; k < trs.length; k++) { used += trs[k].getBoundingClientRect().height; if (used > lastAvail + 1) break; }
      if (k < trs.length && k > 0) {
        for (var m = trs.length - 1; m >= k; m--) tb.removeChild(trs[m]);
        starts = starts.slice(0, page + 1); starts.push(start + k); greedy(start + k);
        slice = slice.slice(0, k); renderPager(starts.length);
      }
    }
    var n = view.length, a = n ? start + 1 : 0, z = Math.min(n, start + slice.length);
    $("count").textContent = partial ? L.loading : L.showing(a, z, n);
    $("cap").textContent = L.showing(a, z, n);
  }
  function btn(label, aria, on, cur, dis, cls) {
    var b = document.createElement("button"); b.type = "button"; b.textContent = label;
    if (aria) b.setAttribute("aria-label", aria);
    if (cls) b.className = cls;
    if (cur) b.setAttribute("aria-current", "page");
    if (dis) b.disabled = true; else if (!cur) b.addEventListener("click", on);
    return b;
  }
  function renderPager(pages, target) {
    var p = target || $("pager"), bottom = !!target; p.textContent = "";
    if (pages === 9999) { pages = deck ? Math.max(1, Math.ceil(view.length / Math.max(perPage, 1))) : Math.max(starts.length, Math.ceil(view.length / Math.max(perPage, 1))); }
    if (bottom) p.hidden = !deck;
    if (pages <= 1) { p.style.display = "none"; return; }
    p.style.display = "flex";
    p.appendChild(btn(L.prev, null, function () { go(page - 1, bottom); }, false, page === 0));
    var win = $("bar").classList.contains("tight") ? 3 : 5;
    var lo = Math.max(0, Math.min(page - Math.floor(win / 2), pages - win)), hi = Math.min(pages - 1, lo + win - 1), base = [0, pages - 1];
    for (var q = lo; q <= hi; q++) base.push(q);
    var set = {}, list = base.filter(function (x) { return x >= 0 && x < pages && !set[x] && (set[x] = 1); }).sort(function (a, b) { return a - b; });
    list.forEach(function (x, k) {
      if (k && x - list[k - 1] > 1) { var g = document.createElement("span"); g.className = "gap"; g.textContent = "…"; g.setAttribute("aria-hidden", "true"); p.appendChild(g); }
      p.appendChild(btn(String(x + 1), L.page + " " + (x + 1) + " " + L.of + " " + pages, function () { go(x, bottom); }, x === page, false, "num"));
    });
    p.appendChild(btn(L.next, null, function () { go(page + 1, bottom); }, false, page >= pages - 1));
    if (bottom) return;
    var bar = $("bar");
    if (!bar.classList.contains("narrow") && p.getBoundingClientRect().right > bar.getBoundingClientRect().right + 1) { bar.classList.add("narrow"); }
    if (bar.classList.contains("narrow") && !bar.classList.contains("tight") && p.scrollWidth > bar.clientWidth + 1) { bar.classList.add("tight"); renderPager(pages); }
  }
  window.addEventListener("resize", function () { $("bar").classList.remove("narrow", "tight"); });
  function go(n, fromBottom) {
    var pages = Math.max(1, Math.ceil(view.length / perPage));
    if (deck) {
      page = Math.max(0, Math.min(pages - 1, n)); renderDeck();
      // from the bottom pager, move to the first record of the new page; from the top, stay on the page buttons
      var h = fromBottom ? $("cards").querySelector("h3") : $("pager").querySelector('[aria-current="page"]');
      if (h) { if (fromBottom) h.tabIndex = -1; h.focus(); }
      say(L.showing(page * perPage + 1, Math.min(view.length, (page + 1) * perPage), view.length));
      return;
    }
    page = Math.max(0, Math.min(starts.length - 1, n)); renderBody(); renderPager(starts.length);
    var cur = $("pager").querySelector('[aria-current="page"]'); if (cur) cur.focus();
    say(L.showing(tStart(page) + 1, Math.min(view.length, tEnd(page)), view.length));
  }
  // clicking a link selects the row's mark, which runs the workbook's own URL action (opens the PDF)
  function openRow(r) {
    ws.selectTuplesAsync([r.tuple], tableau.SelectOptions.Simple).then(function () {
      setTimeout(function () { ws.selectTuplesAsync([], tableau.SelectOptions.Simple).catch(function () {}); }, 600);
    }).catch(function () {});
  }
  var live = document.createElement("div"); live.className = "sr-only"; live.setAttribute("aria-live", "polite"); document.body.appendChild(live);
  function say(m) { live.textContent = ""; setTimeout(function () { live.textContent = m; }, 60); }

  // ---------- columns: show / hide / move (kept per viewer in this browser) ----------
  function save() { try { localStorage.setItem(store, JSON.stringify({ h: hiddenCols, o: cols.map(function (c) { return c.name; }) })); } catch (e) {} }
  function applyOrder() {
    if (!orderOverride) return;
    var pos = {}; orderOverride.forEach(function (n, k) { pos[n] = k; });
    var sorted = cols.slice().sort(function (a, b) { return (pos[a.name] != null ? pos[a.name] : 999) - (pos[b.name] != null ? pos[b.name] : 999); });
    var sc = sortCol >= 0 ? cols[sortCol] : null; cols = sorted; sortCol = sc ? cols.indexOf(sc) : -1;
  }
  function move(ci, to) {
    var sc = sortCol >= 0 ? cols[sortCol] : null, c = cols.splice(ci, 1)[0];
    cols.splice(Math.max(0, Math.min(cols.length, to)), 0, c);
    sortCol = sc ? cols.indexOf(sc) : -1; orderOverride = cols.map(function (x) { return x.name; }); save(); apply(false); panel(true, c.name);
  }
  var icoFirst = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 2v12M13 3L7 8l6 5" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
  var icoLeft = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3L5 8l5 5" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
  var icoRight = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
  var icoLast = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M13 2v12M3 3l6 5-6 5" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
  function panel(open, focusName) {
    var p = $("colPanel"), b = $("colBtn");
    if (!open) { p.hidden = true; b.setAttribute("aria-expanded", "false"); return; }
    p.textContent = "";
    var h = document.createElement("h2"); h.id = "colHead"; h.textContent = L.colsHead; p.appendChild(h);
    var shown = cols.filter(function (c) { return !hiddenCols[c.name]; }).length;
    cols.forEach(function (c, ci) {
      var row = document.createElement("div"); row.className = "row";
      var lb = document.createElement("label"), cb = document.createElement("input"); cb.type = "checkbox"; cb.checked = !hiddenCols[c.name];
      cb.disabled = cb.checked && shown === 1; cb.dataset.n = c.name;
      cb.addEventListener("change", function () { if (cb.checked) delete hiddenCols[c.name]; else hiddenCols[c.name] = 1; save(); apply(false); panel(true, c.name); });
      lb.appendChild(cb); lb.appendChild(document.createTextNode(c.name)); row.appendChild(lb);
      var n = cols.length;
      [[0, icoFirst, L.first], [ci - 1, icoLeft, L.left], [ci + 1, icoRight, L.right], [n - 1, icoLast, L.last]].forEach(function (m) {
        var mb = document.createElement("button"); mb.type = "button"; mb.className = "mv"; mb.innerHTML = m[1];
        mb.setAttribute("aria-label", m[2] + ": " + c.name); mb.title = m[2];
        mb.disabled = m[0] < 0 || m[0] > n - 1 || m[0] === ci; if (mb.disabled) mb.style.opacity = ".35";
        mb.addEventListener("click", function () { move(ci, m[0]); }); row.appendChild(mb);
      });
      p.appendChild(row);
    });
    var f = document.createElement("div"); f.className = "foot"; var rb = document.createElement("button"); rb.type = "button"; rb.textContent = L.reset;
    rb.addEventListener("click", function () { hiddenCols = {}; orderOverride = null; try { localStorage.removeItem(store); } catch (e) {} load().then(function () { panel(true); }); });
    f.appendChild(rb); p.appendChild(f);
    var br = b.getBoundingClientRect(); p.style.top = (br.bottom + 4) + "px";
    p.hidden = false; b.setAttribute("aria-expanded", "true");
    p.style.left = Math.max(8, Math.min(br.left, window.innerWidth - p.offsetWidth - 8)) + "px";
    var t = focusName ? p.querySelector('input[data-n="' + focusName.replace(/"/g, '\\"') + '"]') : p.querySelector("input"); if (t) t.focus();
  }
  $("colBtn").addEventListener("click", function () { panel($("colPanel").hidden); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !$("colPanel").hidden) { panel(false); $("colBtn").focus(); } });
  document.addEventListener("mousedown", function (e) { if (!$("colPanel").hidden && !$("colPanel").contains(e.target) && !$("colBtn").contains(e.target)) panel(false); });
  $("clr").addEventListener("click", function () { filters = {}; pick = {}; buildPicks(); apply(true); $("q").focus(); });

  // ---------- scrollbar above the table kept in step with it ----------
  var lock = false;
  function syncScroll() {
    var g = $("grid"), h = $("hs");
    $("hsInner").style.width = Math.max(g.scrollWidth, $("tbl").offsetWidth) + "px";   // the bar's range is the table's drawn width
    h.classList.toggle("none", g.scrollWidth <= g.clientWidth + 1);
    h.scrollLeft = g.scrollLeft; pct();
  }
  // scrollbar position for screen readers (WCAG 4.1.2: a role=scrollbar needs its current value)
  function pct() { var g = $("grid"), m = g.scrollWidth - g.clientWidth; $("hs").setAttribute("aria-valuenow", String(m > 0 ? Math.round(g.scrollLeft * 100 / m) : 0)); }
  $("hs").addEventListener("scroll", function () { if (lock) return; lock = true; $("grid").scrollLeft = $("hs").scrollLeft; lock = false; });
  $("grid").addEventListener("scroll", function () { pct(); if (lock) return; lock = true; $("hs").scrollLeft = $("grid").scrollLeft; lock = false; });
  $("hs").addEventListener("keydown", function (e) {
    var g = $("grid");
    if (e.key === "ArrowRight") { g.scrollLeft += 80; e.preventDefault(); }
    else if (e.key === "ArrowLeft") { g.scrollLeft -= 80; e.preventDefault(); }
    else if (e.key === "End") { g.scrollLeft = g.scrollWidth; e.preventDefault(); }
    else if (e.key === "Home") { g.scrollLeft = 0; e.preventDefault(); }
  });
  // mouse wheel over the rows scrolls sideways (there is nothing to scroll vertically)
  $("grid").addEventListener("wheel", function (e) {
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && $("grid").scrollWidth > $("grid").clientWidth) { $("grid").scrollLeft += e.deltaY; e.preventDefault(); }
  }, { passive: false });
  // a resize can cross the phone breakpoint or change the space to fill, so the header widths are rebuilt too
  var rt = null, lastW = window.innerWidth; window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { var w = window.innerWidth; if (w !== lastW) { lastW = w; apply(false); } else fit(); }, 120); });
  if (window.ResizeObserver) {
    var gw = 0, ro = null;
    new ResizeObserver(function () {
      var w = $("grid").clientWidth; if (!w || w === gw || deck) return; gw = w;
      clearTimeout(ro); ro = setTimeout(function () { if (rows.length) apply(false); }, 120);
    }).observe($("grid"));
  }
  var qt = null; $("q").addEventListener("input", function () { clearTimeout(qt); qt = setTimeout(function () { term = $("q").value; apply(true); }, 200); });

  // ---------- start ----------
  $("count").textContent = "…";
  // Reload on every change that can alter the rows. The report's year / quarter / sector controls are
  // parameters read by calculated filters, and a parameter change does not always raise SummaryDataChanged
  // for an extension table — so listen for parameter and filter changes too. Bursts collapse into one reload.
  var rt2 = null;
  // One change in the report raises several events (filter, parameter, summary data). They collapse into one
  // reload, and while a reload is running a new one waits for it, so Tableau is never asked twice at once.
  var busy = false, again = false;
  function loadOnce() {
    if (busy) { again = true; return Promise.resolve(); }
    busy = true;
    return load().then(done, done);
    function done() { busy = false; if (again) { again = false; reloadSoon(); } else { updating(false); settle(); } if (settled) tableShown(); }
  }
  function updating(on) { document.body.classList.toggle("updating", on); $("cards").setAttribute("aria-busy", on ? "true" : "false"); }
  function reloadSoon() { if (rows.length) updating(true); else loading(true); clearTimeout(rt2); rt2 = setTimeout(loadOnce, 250); }
  // While the report is still opening, Tableau can hand over no rows before the real ones arrive. Until rows have
  // come back once, an empty answer keeps "Loading" and asks again (4 times, 1.5 s apart) before it says no results.
  var settled = false, tries = 0, rt3 = null;
  function loading(on) {
    var was = document.body.classList.contains("loading");
    $("ldgt").textContent = L && L.loading || (lang === "fr" ? "Chargement" : "Loading");
    document.body.classList.toggle("loading", on); $("cards").setAttribute("aria-busy", on ? "true" : "false");
    if (was && !on && deck) { deckFit = null; try { fit(); } catch (e) {} }   // the list is visible again: fit its cards now
    if (was && !on && !view.length && $("msg").hidden) { $("nrlive").textContent = ""; setTimeout(function () { $("nrlive").textContent = L.noRes + " " + L.noTip; }, 80); }
  }
  function settle() {
    clearTimeout(rt3);
    if ((rows.length && !cached) || !$("msg").hidden) { settled = true; loading(false); return; }
    if (!settled && tries < 4) { tries++; if (!cached) loading(true); rt3 = setTimeout(loadOnce, 1500); return; }
    settled = true;
    if (cached && emptyDt) { var e0 = emptyDt; emptyDt = null; cached = false; show(e0, loadSeq, readSettings()); }
    loading(false);
  }
  // ---------- the rest of the applied filters, sent by the Applied filters zone when "+N more" is pressed.
  // It keeps the filters; a chip pressed here is passed back to it. Messages come only from this same site.
  // a page that embeds the report in a sandboxed frame gives every frame an opaque ("null") origin: then the
  // zones can only reach each other with "*" (they still accept only "null"-origin or same-site senders)
  var opaque = self.origin === "null", TO = opaque ? "*" : location.origin;
  function fromUs(e) { return e.origin === location.origin || (opaque && e.origin === "null"); }
  (function () {
    var fcp = $("fcp"), fcl = $("fcl"), src = null, key = "";
    var X = '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" fill="none"/></svg>';
    function send(m) { m.fc = 2; try { src.postMessage(m, TO); } catch (e) {} }
    function refit() { deckFit = null; try { fit(); } catch (e) {} }
    window.addEventListener("message", function (e) {
      var d = e.data; if (!fromUs(e) || !d || d.fc !== 1) return;
      src = e.source; send({ op: "ok" });
      var items = d.op === "show" ? d.items || [] : [];
      var k = items.map(function (x) { return x.text; }).join("\n");
      if (k === key) return; key = k;
      var act = document.activeElement, was = fcp.contains(act) ? Array.prototype.indexOf.call(fcl.querySelectorAll("button"), act) : -1;
      fcl.textContent = "";
      fcp.setAttribute("aria-label", d.head || "");
      items.forEach(function (x) {
        var li = document.createElement("li"), b = document.createElement("button"), t = document.createElement("span");
        b.type = "button"; b.className = "chip"; b.setAttribute("aria-label", x.label); b.title = x.label;
        t.textContent = x.text; b.appendChild(t); b.insertAdjacentHTML("beforeend", X);
        b.addEventListener("click", function () { send({ op: "remove", text: x.text }); });
        li.appendChild(b); fcl.appendChild(li);
      });
      if (items.length) {
        var li = document.createElement("li"), f = document.createElement("button");
        f.type = "button"; f.className = "few"; f.textContent = d.fewer || "Show fewer";
        f.addEventListener("click", function () { send({ op: "fewer" }); });
        li.appendChild(f); fcl.appendChild(li);
      }
      var had = !fcp.hidden; fcp.hidden = !items.length; document.body.classList.toggle("fcpon", !!items.length);
      if (was >= 0) { var bs = fcl.querySelectorAll("button"); if (bs.length) bs[Math.min(was, bs.length - 1)].focus(); }
      if (had !== !fcp.hidden || items.length) refit();
    });
  })();

  // ---------- Download data (drawn here, built by the Download data extension elsewhere on the page)
  var dl = { label: "", name: "", busy: false, id: 0, t0: 0, ready: null, spin: 0, shown: 0 };
  var DLT = { en: { file: "Excel file", sep: ": ", prep: "Preparing your Excel file.", started: "Your Excel file has started downloading.",
                    failed: "The download could not be completed. Please try again.", save: "Save Excel file" },
              fr: { file: "fichier Excel", sep: " : ", prep: "Préparation de votre fichier Excel.", started: "Le téléchargement de votre fichier Excel a commencé.",
                    failed: "Le téléchargement n’a pas pu être effectué. Veuillez réessayer.", save: "Enregistrer le fichier Excel" } };
  function dlT() { return DLT[lang === "fr" ? "fr" : "en"]; }
  function dlName() { return dl.label + (dl.name ? dlT().sep + dl.name : "") + ", " + dlT().file; }
  function dlSet(label, name) {
    var b = $("dlb"); dl.label = label; dl.name = name;
    b.hidden = !label; if (!label) return;
    b.textContent = label; b.setAttribute("aria-label", dlName()); b.setAttribute("aria-disabled", "false");
  }
  function dlSay(m) { var s = $("dlst"); s.textContent = ""; setTimeout(function () { s.textContent = m; }, 60); }
  function dlFrames(w, out) { try { for (var i = 0; i < w.frames.length; i++) { if (out.indexOf(w.frames[i]) < 0) out.push(w.frames[i]); dlFrames(w.frames[i], out); } } catch (e) {} return out; }
  // a page that puts the report inside a web component (shadow DOM) hides its frame from window.top.frames,
  // so look under every frame between this one and the top
  function dlAll() { var out = [], w = window; try { while (w !== window.top) { w = w.parent; dlFrames(w, out); } } catch (e) {} return out; }
  function dlSave(buf, name) {
    var url = URL.createObjectURL(new Blob([buf], { type: "application/octet-stream" })), a = document.createElement("a");
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
    dlSay(dlT().started);
  }
  // ODS: a loading indicator stays at least 1 second so it never just flashes
  // the spinner only appears when the file is not ready within 0.3 s (it is usually built ahead of time)
  function dlIdle(b, text) { clearTimeout(dl.spin); var wait = dl.shown ? Math.max(0, 1000 - (Date.now() - dl.shown)) : 0;
    setTimeout(function () { if (dl.busy) return; dl.shown = 0; b.removeAttribute("aria-busy"); b.textContent = text; }, wait); }
  function dlSpin(b) { dl.shown = Date.now(); b.setAttribute("aria-busy", "true");
    b.innerHTML = '<svg class="dlsp" viewBox="25 25 50 50" aria-hidden="true" focusable="false"><circle cx="50" cy="50" r="20" fill="none" stroke-width="4"/></svg>';
    b.appendChild(document.createTextNode(dl.label)); }
  // pointer or keyboard focus on the button: ask the Download data extension to have the file ready
  function dlPrep() { dlAll().forEach(function (w) { if (w !== window) { try { w.postMessage({ xa: 1, op: "prep" }, TO); } catch (e) {} } }); }
  ["pointerenter", "focus", "touchstart"].forEach(function (t) { $("dlb").addEventListener(t, dlPrep, { passive: true }); });
  function dlDone() { dl.busy = false; var b = $("dlb"); dlIdle(b, dl.label); b.setAttribute("aria-disabled", "false"); b.setAttribute("aria-label", dlName()); }
  $("dlb").addEventListener("click", function () {
    var b = $("dlb");
    if (dl.ready) { var r = dl.ready; dl.ready = null; dlDone(); dlSave(r.buf, r.name); return; }   // second press: save the file built earlier
    if (dl.busy) return;
    dl.busy = true; dl.id++; dl.t0 = Date.now(); b.setAttribute("aria-disabled", "true");
    clearTimeout(dl.spin); dl.spin = setTimeout(function () { if (dl.busy) { dlSpin(b); dlSay(dlT().prep); } }, 300);
    var me = dl.id;
    dlAll().forEach(function (w) { if (w !== window) { try { w.postMessage({ xa: 1, op: "build", id: me }, TO); } catch (e) {} } });
    setTimeout(function () { if (dl.busy && dl.id === me) { dlDone(); dlSay(dlT().failed); } }, 90000);
  });
  window.addEventListener("message", function (e) {
    var d = e.data; if (!fromUs(e) || !d || d.xa !== 2 || d.id !== dl.id || !dl.busy) return;
    if (d.op === "error") { dlDone(); dlSay(dlT().failed); return; }
    if (d.op !== "file") return;
    // browsers only let a page start a download shortly after a click: when the file took longer, the button
    // turns into "Save Excel file" and the next press saves it
    if (Date.now() - dl.t0 < 4000) { dlDone(); dlSave(d.buf, d.name); }
    else { dl.busy = false; dl.ready = { buf: d.buf, name: d.name }; var b = $("dlb"); b.setAttribute("aria-disabled", "false");
      dlIdle(b, dlT().save); b.setAttribute("aria-label", dlT().save + dlT().sep + d.name); dlSay(dlT().save + "."); }
  });

  tableau.extensions.initializeAsync().then(function () {
    // a sheet with an "odsbars" setting is a paired bar chart: hand it to ../odsbars/bars.js instead of the table
    if (tableau.extensions.settings.getAll().odsbars) {
      tableShown();
      $("wrap").hidden = true; $("wrap").style.display = "none";
      return new Promise(function (ok, no) {
        var s = document.createElement("script"); s.src = "../odsbars/bars.js?v=20261216";
        s.onload = function () { window.ODSBars.start().then(ok, no); }; s.onerror = no;
        document.head.appendChild(s);
      });
    }
    ws = tableau.extensions.worksheetContent.worksheet;
    var E = tableau.TableauEventType;
    ws.addEventListener(E.SummaryDataChanged, reloadSoon);
    try { ws.addEventListener(E.FilterChanged, reloadSoon); } catch (e) {}
    tableau.extensions.settings.addEventListener && tableau.extensions.settings.addEventListener(E.SettingsChanged, reloadSoon);
    // the rows are asked for first; the parameter lookup waits until they are in, so Tableau answers the table
    // before it answers this
    var first = loadOnce();
    function listen() {
      if (!ws.getParametersAsync) return;
      ws.getParametersAsync().then(function (ps) {
        ps.forEach(function (p) { try { p.addEventListener(E.ParameterChanged, reloadSoon); } catch (e) {} });
      }).catch(function () {});
    }
    first.then(listen, listen);
    return first;
  }).catch(function (e) { tableShown(); document.body.classList.remove("loading"); $("msg").hidden = false; $("msg").textContent = T.en.err + " / " + T.fr.err; if (window.console) console.error(e); });
  window.__odsTable = { fit: fit, panel: panel, state: function () { return { perPage: perPage, page: page, view: view.length, cols: cols.map(function (c) { return c.name; }) }; } };
})();
