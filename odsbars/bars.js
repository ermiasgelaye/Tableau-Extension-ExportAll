/* ODS Bars: paired bar chart for Tableau viz extensions. Used by odsbars/ and by odstable/ when the sheet has an "odsbars" setting. */
(function () {
  "use strict";
  var CSS = '\n.ob-root { position: fixed; left: 0; top: 0; right: 0; bottom: 0; z-index: 5; overflow: hidden; background: #fff; color: #1a1a1a;\n  font-family: "Open Sans", Arial, sans-serif; font-size: 21.333px; line-height: 1.25; font-weight: 400; text-align: left; }\n.ob-root * { box-sizing: border-box; }\n.ob-root.ob-scroll { overflow-y: auto; }\n.ob-chart { position: relative; margin: 2px 0 0; padding: 0; list-style: none; }\n.ob-grp { position: absolute; left: 4px; right: 4px; display: flex; align-items: center; border-radius: 4px; margin: 0; padding: 0; }\n.ob-grp:focus { outline: 4px solid #009adb; outline-offset: 0; }\n.ob-cat { flex: 0 0 auto; padding-right: 16px; overflow-wrap: anywhere; }\n.ob-bars { position: relative; flex: 1 1 auto; align-self: stretch; }\n.ob-bars::before { content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: 1px; background: #4d4d4d; }\n.ob-row { position: absolute; left: 0; right: 0; display: flex; align-items: center; white-space: nowrap; }\n.ob-bar { flex: 0 0 auto; }\n.ob-val { flex: 0 0 auto; padding-left: 8px; font-variant-numeric: tabular-nums; }\n.ob-root.ob-narrow .ob-grp { display: block; }\n.ob-root.ob-narrow .ob-cat { position: absolute; left: 0; right: 0; top: 0; padding-right: 0; font-weight: 600; }\n.ob-root.ob-narrow .ob-bars { position: absolute; left: 0; right: 0; bottom: 0; }\n.ob-tip { position: fixed; z-index: 20; pointer-events: none; background: #fff; color: #1a1a1a; border: 1px solid #c8c8c8;\n  border-radius: 2px; box-shadow: 0 1px 4px rgba(0,0,0,.2); padding: 10px 14px; max-width: calc(100vw - 8px); white-space: normal; }\n.ob-tip b { font-weight: 700; }\n.ob-tip p { margin: 0; }\n.ob-sw { display: inline-block; width: 14px; height: 14px; margin-right: 8px; vertical-align: -1px; }\n.ob-msg { padding: 8px 4px; }\n.ob-rule { position: absolute; left: 4px; right: 4px; height: 0; border-top: 1px solid transparent; list-style: none; }\n.ob-hr { border: 0; border-top: 1px solid #cccccc; margin: 6px 0; }\n.ob-ser { font-weight: 700; }\n';
  var T = {
    en: { none: "No data for the selected filters.", err: "The chart could not be loaded.", of: " of ", sep: ": ", list: "Chart" },
    fr: { none: "Aucune donnée pour les filtres sélectionnés.", err: "Le graphique n’a pas pu être chargé.", of: " sur ", sep: " : ", list: "Graphique" }
  };
  var lang = "en", L = T.en, cfg = {}, model = null, ws = null;
  var root = document.createElement("div"); root.className = "ob-root";
  root.innerHTML = '<div id="obMsg" class="ob-msg" role="status" hidden></div><ul id="obChart" class="ob-chart"></ul><div id="obTip" class="ob-tip" hidden></div>';
  var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st); document.body.appendChild(root);
  var $ = function (id) { return document.getElementById({ msg: "obMsg", chart: "obChart", tip: "obTip" }[id] || id); };
  var FONT = "400 21.333px 'Open Sans', Arial, sans-serif", FONT_B = "600 21.333px 'Open Sans', Arial, sans-serif";
  var ctx = document.createElement("canvas").getContext("2d");
  function textW(t, f) { ctx.font = f || FONT; return ctx.measureText(t).width; }
  function key(s) { return String(s || "").replace(/^(SUM|AGG|ATTR|MIN|MAX|AVG|CNT|CNTD|COUNT)\((.*)\)$/i, "$2").trim().toLowerCase(); }
  function safeColor(c) { return typeof c === "string" && /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(c.trim()) ? c.trim() : null; }
  function parse(s) { try { return JSON.parse(s || "{}") || {}; } catch (e) { return {}; } }
  function pctFmt(v) {
    return new Intl.NumberFormat(lang === "fr" ? "fr-CA" : "en-CA", { style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(v);
  }
  function numFmt(v) { return new Intl.NumberFormat(lang === "fr" ? "fr-CA" : "en-CA", { maximumFractionDigits: 0 }).format(v); }

  function readSettings() {
    var all = tableau.extensions.settings.getAll();
    lang = (all.lang || "").toLowerCase().indexOf("fr") === 0 ? "fr" : "en";
    L = T[lang]; document.documentElement.lang = lang;
    cfg = parse(all.odsbars);
    cfg.series = cfg.series || [];
    cfg.tips = cfg.tips || [];
  }

  // ---------- data ----------
  var loadSeq = 0;
  function load() {
    var my = ++loadSeq;
    readSettings();
    return ws.getSummaryDataReaderAsync(undefined, { ignoreSelection: true }).then(function (reader) {
      return reader.getAllPagesAsync().then(function (dt) { return reader.releaseAsync().then(function () { return dt; }, function () { return dt; }); });
    }).then(function (dt) {
      if (my !== loadSeq) return;
      var cols = dt.columns, byKey = {}, catIdx = -1, nums = [];
      cols.forEach(function (c, i) {
        byKey[key(c.fieldName)] = i;
        var num = c.dataType === "int" || c.dataType === "float";
        if (num) nums.push(i); else if (catIdx < 0 && !/^(Measure Names|Noms de mesures)$/i.test(c.fieldName)) catIdx = i;
      });
      if (cfg.category && cfg.category.field && byKey[key(cfg.category.field)] != null) catIdx = byKey[key(cfg.category.field)];
      // series: the fields named in the settings, else every number column in order
      var series = cfg.series.length ? cfg.series.map(function (s, si) {
        var idx = byKey[key(s.field)]; if (idx == null) idx = nums[si];
        return { idx: idx, label: s.label || (idx != null ? cols[idx].fieldName : ""), color: safeColor(s.color) || ["#8cc5e3", "#0053b8"][si % 2] };
      }) : nums.map(function (idx, si) { return { idx: idx, label: cols[idx].fieldName.replace(/^\w+\((.*)\)$/, "$1"), color: ["#8cc5e3", "#0053b8"][si % 2] }; });
      var tips = cfg.tips.map(function (t) {
        return { label: t.label, idx: (t.fields || []).map(function (f) { var i = byKey[key(f)]; return i == null ? -1 : i; }) };
      });
      // one entry per category; rows with the same category are added up
      var cats = {}, list = [];
      dt.data.forEach(function (r) {
        var cv = catIdx >= 0 ? r[catIdx] : null;
        if (!cv || cv.value === null || cv.value === undefined || cv.formattedValue === "Null" || String(cv.formattedValue).trim() === "") return;
        var name = String(cv.formattedValue).trim();
        var g = cats[name];
        if (!g) { g = cats[name] = { name: name, v: series.map(function () { return 0; }), t: tips.map(function (t) { return t.idx.map(function () { return 0; }); }) }; list.push(g); }
        series.forEach(function (s, si) { var c = s.idx != null ? r[s.idx] : null; var v = c ? Number(c.value) : 0; if (isFinite(v)) g.v[si] += v; });
        tips.forEach(function (t, ti) { t.idx.forEach(function (ci, k) { if (ci < 0) return; var v = Number(r[ci].value); if (isFinite(v)) g.t[ti][k] += v; }); });
      });
      // category order: the list in the settings first (the report's order), anything else after it
      var order = (cfg.order || []).map(function (s) { return String(s).trim().toLowerCase(); });
      list.forEach(function (g, i) { g.i = i; var o = order.indexOf(g.name.toLowerCase()); g.o = o < 0 ? 1000 + i : o; });
      list.sort(function (a, b) { return a.o - b.o; });
      // each series is a share of its own total, as Tableau's percent of total down the categories
      var totals = series.map(function (s, si) { return list.reduce(function (a, g) { return a + g.v[si]; }, 0); });
      list.forEach(function (g) { g.p = g.v.map(function (v, si) { return totals[si] ? v / totals[si] : 0; }); });
      model = { series: series, tips: tips, groups: list, totals: totals };
      draw();
    }).catch(function (e) {
      if (my !== loadSeq) return;
      $("chart").innerHTML = ""; $("msg").hidden = false; $("msg").textContent = L.err; if (window.console) console.error(e);
    });
  }

  // ---------- layout ----------
  function wrapLines(text, width, font) {
    var words = text.split(/\s+/), lines = 0, cur = "";
    words.forEach(function (w) {
      var t = cur ? cur + " " + w : w;
      if (cur && textW(t, font) > width) { lines++; cur = w; } else cur = t;
    });
    return lines + (cur ? 1 : 0);
  }

  function draw() {
    var ul = $("chart"); hideTip();
    ul.innerHTML = "";
    if (!model) return;
    var G = model.groups, S = model.series, nS = Math.max(1, S.length);
    var anyData = model.totals.some(function (t) { return t > 0; });
    $("msg").hidden = anyData && G.length > 0; $("msg").textContent = anyData && G.length ? "" : L.none;
    if (!anyData || !G.length) return;
    ul.setAttribute("aria-label", cfg.title || L.list);
    var W = root.clientWidth - 8, H = window.innerHeight - 4;   // 4px each side keeps the focus ring inside the frame
    var narrow = W < 560;
    root.classList.toggle("ob-narrow", narrow);
    var lineH = Math.round(21.333 * 1.25);
    var padR = 8;
    // value labels sit just past the end of each bar, so the longest bar leaves room for the widest label
    var valW = 0;
    G.forEach(function (g) { g.p.forEach(function (p) { valW = Math.max(valW, textW(pctFmt(p))); }); });
    valW = Math.ceil(valW) + 8 + 4;
    var catW = 0, maxCat = 0;
    G.forEach(function (g) { maxCat = Math.max(maxCat, textW(g.name)); });
    if (narrow) catW = W; else catW = Math.min(Math.ceil(maxCat) + 16 + 2, Math.round(W * 0.34));
    var catFont = narrow ? FONT_B : FONT;
    G.forEach(function (g) { g.lines = wrapLines(g.name, Math.max(40, catW - (narrow ? 0 : 16)), catFont); });
    var trackW = (narrow ? W : W - catW) - padR;
    var barMax = Math.max(20, trackW - valW);
    var maxP = 0; G.forEach(function (g) { g.p.forEach(function (p) { maxP = Math.max(maxP, p); }); });
    // bar rows share the height: as roomy as fits, never so tight that two labels touch
    var avail = H - 4;
    // a pair's two bars sit together; whatever height is left goes between the groups
    var rowGap = 0;
    var labelH = function (g) { return narrow ? g.lines * lineH + 4 : 0; };
    // thin bars on a tight pitch keep each pair together; the leftover height becomes a clear gap between groups
    var fits = function (pitch) {
      var used = G.reduce(function (a, g) { return a + (narrow ? labelH(g) + nS * pitch : Math.max(nS * pitch, g.lines * lineH)); }, 0);
      return { used: used, gap: Math.floor((avail - used) / Math.max(1, G.length - 1)) };
    };
    // bars 18 px on a 22 px pitch when there is room; in a short frame (phone) the pitch and the
    // gaps between groups shrink step by step so the whole chart fits its box without scrolling
    // (gaps go down to 6 px first, then the pitch down to 18 px so two value labels never overlap)
    var rowH = 22, f = fits(rowH), gMin = 14;
    if (f.gap < gMin) gMin = 6;
    while (rowH > 18 && f.gap < gMin) { rowH--; f = fits(rowH); }
    // a tall box: bars grow a little (up to 20 px) before the groups move further apart
    while (rowH < 24 && fits(rowH + 1).gap >= 48) { rowH++; f = fits(rowH); }
    var barH = rowH - 4;
    // the leftover height is shared between the groups, so the chart fills its box top to bottom
    var gGap = Math.max(f.gap >= gMin ? gMin : 2, f.gap);
    var y = 0, html = [];
    G.forEach(function (g, gi) {
      var rowsH = nS * rowH + (nS - 1) * rowGap;
      var gh = narrow ? labelH(g) + rowsH : Math.max(rowsH, g.lines * lineH);
      var aria = g.name + L.sep + S.map(function (s, si) { return s.label + " " + pctFmt(g.p[si]); }).join(", ");
      var h = '<li class="ob-grp" tabindex="0" data-g="' + gi + '" style="top:' + y + 'px;height:' + gh + 'px" aria-label="' + esc(aria) + '">';
      h += '<div class="ob-cat" aria-hidden="true"' + (narrow ? "" : ' style="width:' + catW + 'px"') + '>' + esc(g.name) + '</div>';
      h += '<div class="ob-bars" aria-hidden="true" style="' + (narrow ? "height:" + rowsH + "px" : "") + '">';
      var top0 = narrow ? 0 : Math.round((gh - rowsH) / 2);
      S.forEach(function (s, si) {
        var p = g.p[si], w = maxP > 0 ? p / maxP * barMax : 0;
        if (p > 0 && w < 2) w = 2;
        h += '<div class="ob-row" data-s="' + si + '" style="top:' + (top0 + si * (rowH + rowGap)) + 'px;height:' + rowH + 'px">' +
          (Math.round(p * 1000) === 0 ? '' :   // a value that shows as 0.0% gets no bar and no label
          '<div class="ob-bar" style="width:' + w.toFixed(1) + 'px;height:' + barH + 'px;background:' + s.color + '"></div>' +
          '<span class="ob-val">' + esc(pctFmt(p)) + '</span>') + '</div>';
      });
      h += '</div></li>';
      html.push(h);
      y += gh + gGap;
    });
    ul.style.height = (y - gGap) + "px";
    ul.innerHTML = html.join("");
    root.classList.toggle("ob-scroll", y - gGap > H);
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  // ---------- tooltip ----------
  // the report's own tooltip: "Label: value" lines, label in bold, for the bar under the pointer
  function line(label, value) { return "<p><b>" + esc(label + L.sep.replace(/\s+$/, "")) + "</b> " + esc(value) + "</p>"; }
  function tipHtml(g, only) {
    var S = model.series, h = "";
    S.forEach(function (s, si) {
      if (only != null && only !== si) return;
      if (only == null) h += (si ? '<hr class="ob-hr">' : "") + '<p class="ob-ser"><span class="ob-sw" style="background:' + s.color + '"></span>' + esc(s.label) + "</p>";
      h += line((cfg.category && cfg.category.label) || "", g.name);
      h += line(cfg.pctLabel || "%", pctFmt(g.p[si]));
      model.tips.forEach(function (t, ti) {
        if (t.idx[si] < 0) return;
        // tipTotals: the count for the whole category (both sectors), as the report's own tooltips show it
        var v = cfg.tipTotals ? g.t[ti].reduce(function (a, b) { return a + b; }, 0) : g.t[ti][si];
        h += line(t.label, numFmt(v));
      });
    });
    return h;
  }
  function showTip(html, x, y) {
    var tp = $("tip"); tp.innerHTML = html; tp.hidden = false;
    var W = root.clientWidth, H = window.innerHeight, r = tp.getBoundingClientRect();
    var left = Math.min(Math.max(4, x + 16), W - r.width - 4), top = y + 16;
    if (top + r.height > H - 4) top = Math.max(4, y - r.height - 12);
    tp.style.left = left + "px"; tp.style.top = top + "px";
  }
  function hideTip() { $("tip").hidden = true; }
  var chart = $("chart");
  chart.addEventListener("mousemove", function (e) {
    var row = e.target.closest && e.target.closest(".ob-row"), li = e.target.closest && e.target.closest(".ob-grp");
    if (!li || !model) { hideTip(); return; }
    var g = model.groups[+li.getAttribute("data-g")];
    showTip(tipHtml(g, row ? +row.getAttribute("data-s") : null), e.clientX, e.clientY);
  });
  chart.addEventListener("mouseleave", hideTip);
  chart.addEventListener("focusin", function (e) {
    var li = e.target.closest && e.target.closest(".ob-grp"); if (!li || !model) return;
    var r = li.getBoundingClientRect(), g = model.groups[+li.getAttribute("data-g")];
    showTip(tipHtml(g, null), Math.max(0, r.left + 40), r.bottom - 8);
  });
  chart.addEventListener("focusout", hideTip);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") hideTip(); });

  var rt = null;
  window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(draw, 80); });

  // ---------- start ----------
  // called once tableau.extensions.initializeAsync() has resolved, from odsbars/ or from odstable/
  var rt2 = null;
  function reloadSoon() { clearTimeout(rt2); rt2 = setTimeout(load, 120); }
  var fontsReady = (document.fonts && document.fonts.load) ? Promise.all([document.fonts.load(FONT), document.fonts.load(FONT_B)]).catch(function () {}) : Promise.resolve();
  function start() {
    ws = tableau.extensions.worksheetContent.worksheet;
    var E = tableau.TableauEventType;
    ws.addEventListener(E.SummaryDataChanged, reloadSoon);
    try { ws.addEventListener(E.FilterChanged, reloadSoon); } catch (e) {}
    if (ws.getParametersAsync) {
      ws.getParametersAsync().then(function (ps) {
        ps.forEach(function (p) { try { p.addEventListener(E.ParameterChanged, reloadSoon); } catch (e) {} });
      }).catch(function () {});
    }
    tableau.extensions.settings.addEventListener && tableau.extensions.settings.addEventListener(E.SettingsChanged, reloadSoon);
    return fontsReady.then(load);
  }
  function fail(e) { $("msg").hidden = false; $("msg").textContent = T.en.err + " / " + T.fr.err; if (window.console) console.error(e); }
  window.ODSBars = window.__odsBars = { start: start, fail: fail, draw: draw, model: function () { return model; },
    // test hook: draw from plain data without Tableau
    demo: function (c, l, data) { cfg = c; lang = l; L = T[l]; document.documentElement.lang = l; model = data; draw(); } };
})();
