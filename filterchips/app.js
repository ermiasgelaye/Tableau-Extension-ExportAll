(function () {
  "use strict";
  // "Applied filters (N)" row: one chip for every filter the reader has set, with a Reset link.
  // Settings (set in the workbook):
  //   lang     "en" | "fr"
  //   filters  JSON list, in page order, of
  //            { "type": "years", "label": "...", "from": "<param>", "to": "<param>" }   blank = range min / max
  //            { "type": "param", "label": "...", "param": "<param>", "all": "All" }
  //            { "type": "filter", "label": "...", "field": "<field>", "sheet": "<worksheet or empty>" }
  //            "param" with "multi": true: a text parameter holding several values, with | between them (one chip each);
  //            also the provisionlibrary form "|name|name|~words|", which keeps its outer | when a chip is removed
  //            "filter" also takes a range filter (numbers or dates): "2022 or later"
  var T = {
    en: { head: function (n) { return "Applied filters (" + n + ")"; }, reset: "Reset filters",
          none: "No filters applied.", sep: ": ",
          later: function (a) { return a + " or later"; }, earlier: function (b) { return b + " or earlier"; },
          range: function (a, b) { return a === b ? String(a) : a + " to " + b; },
          many: function (n) { return n + " selected"; },
          remove: function (t) { return "Remove filter: " + t; },
          removed: function (t, n) { return "Filter removed: " + t + ". " + n + (n === 1 ? " filter" : " filters") + " applied."; },
          cleared: "All filters removed.",
          more: function (n) { return "+" + n + " more"; }, moreSr: function (n) { return "Show all filters (" + n + " more)"; }, moreIn: function (n) { return "+" + n + " more, show all filters"; },
          fewer: "Show fewer", shownAll: "All filters shown.", shownFew: "Showing fewer filters.",
          inline: function (n) { return n + (n === 1 ? " more filter is" : " more filters are") + " shown above the search results."; } },
    fr: { head: function (n) { return "Filtres appliqués (" + n + ")"; }, reset: "Réinitialiser les filtres",
          none: "Aucun filtre appliqué.", sep: " : ",
          later: function (a) { return a + " ou après"; }, earlier: function (b) { return b + " ou avant"; },
          range: function (a, b) { return a === b ? String(a) : "de " + a + " à " + b; },
          many: function (n) { return n + " sélectionnés"; },
          remove: function (t) { return "Retirer le filtre : " + t; },
          removed: function (t, n) { return "Filtre retiré : " + t + ". " + n + (n <= 1 ? " filtre appliqué." : " filtres appliqués."); },
          cleared: "Tous les filtres ont été retirés.",
          more: function (n) { return "+" + n + " de plus"; }, moreSr: function (n) { return "Afficher tous les filtres (" + n + " de plus)"; }, moreIn: function (n) { return "+" + n + " de plus, afficher tous les filtres"; },
          fewer: "Afficher moins", shownAll: "Tous les filtres sont affichés.", shownFew: "Moins de filtres affichés.",
          inline: function (n) { return n + (n === 1 ? " autre filtre est affiché" : " autres filtres sont affichés") + " au-dessus des résultats de recherche."; } }
  };
  var MANY = 3;   // more values than this in one dropdown: one chip "Employer: 5 selected"
  var $ = function (id) { return document.getElementById(id); };
  var wrap = $("wrap"), h = $("h"), reset = $("reset"), list = $("list"), none = $("none"), status = $("status");
  var lang = "en", L = T.en, defs = [], dash = null, chips = [], busy = false, again = false, timer = null, focusAfter = null;

  function setting(k, d) { var v = tableau.extensions.settings.get(k); return (v == null || v === "") ? d : v; }
  function say(m) { status.textContent = ""; setTimeout(function () { status.textContent = m; }, 60); }
  function num(p) { return Number(String(p.currentValue.value).replace(/[^0-9.-]/g, "")); }
  function bound(p, k) { var av = p.allowableValues; return av && av[k] ? Number(av[k].value) : null; }

  // ---------- read what is applied
  // One refresh = one call for all the parameters + one call per worksheet that holds a dropdown filter,
  // sent together (not one call per filter, one after another), so the chips follow a change sooner.
  function readYears(d, P) {
    var f = P[d.from], t = P[d.to];
    if (!f || !t) return [];
    var a = num(f), b = num(t), lo = bound(f, "minValue"), hi = bound(t, "maxValue");
    var hasA = lo === null || a > lo, hasB = hi === null || b < hi;
    if (!hasA && !hasB) return [];
    var txt = hasA && hasB ? L.range(a, b) : hasA ? L.later(a) : L.earlier(b);
    function clear() {
      var p = [];
      if (hasA && lo !== null) p.push(f.changeValueAsync(lo));
      if (hasB && hi !== null) p.push(t.changeValueAsync(hi));
      return Promise.all(p);
    }
    return [{ text: d.label + L.sep + txt, clear: clear, all: clear, def: d }];
  }
  function readParam(d, P) {
    var p = P[d.param];
    if (!p || String(p.currentValue.value) === d.all) return [];
    function clear() { return p.changeValueAsync(d.all); }
    if (d.multi) {
      var vs = String(p.currentValue.value).split("|").filter(function (v) { return v !== ""; });
      if (!vs.length) return [];
      var edge = String(p.currentValue.value).charAt(0) === "|" ? "|" : "";
      if (vs.length > MANY) return [{ text: d.label + L.sep + L.many(vs.length), clear: clear, all: clear, def: d }];
      return vs.map(function (v) {
        return { def: d, all: clear, text: d.label + L.sep + (edge ? v.replace(/^~/, "") : v), clear: function () {
          var rest = vs.filter(function (x) { return x !== v; }); return rest.length ? p.changeValueAsync(edge + rest.join("|") + edge) : clear();
        } };
      });
    }
    return [{ text: d.label + L.sep + p.currentValue.formattedValue, clear: clear, all: clear, def: d }];
  }
  var watched = [];
  // Tableau answers extension requests one at a time, about 60 to 100 ms each, for all panels together. On the Provision
  // library the results are what people wait for, so the other panels hold their first requests until the results panel says
  // it has its own answers, or for 2.5 seconds at most. Other reports have no "Provisions data" sheet: nothing waits there.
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
  function afterResults() {
    var sheets = tableau.extensions.dashboardContent.dashboard.worksheets;
    if (!window.BroadcastChannel || !sheets.some(function (w) { return w.name === "Provisions data"; })) return tableFirst();
    return new Promise(function (ok) {
      var ch = new BroadcastChannel("provision-report-first"), t = setTimeout(go, 2500);
      function go() { clearTimeout(t); ch.close(); ok(); }
      ch.onmessage = go;
    });
  }
  // The filters of a sheet, read once for everything asked for in the same moment
  var reading = [];
  function filtersOf(ws) {
    var r = reading.filter(function (x) { return x.ws === ws; })[0];
    if (!r) {
      r = { ws: ws }; reading.push(r);
      r.p = Promise.resolve().then(function () { reading.splice(reading.indexOf(r), 1); return ws.getFiltersAsync(); });
    }
    return r.p;
  }
  function findSheet(d) {
    if (d.ws) return Promise.resolve(d.ws);
    var sheets = dash.worksheets, own = sheets.filter(function (w) { return d.sheet && w.name === d.sheet; })[0];
    var order = own ? [own].concat(sheets.filter(function (w) { return w !== own; })) : sheets.slice(), i = 0;
    function next() {
      if (i >= order.length) return null;
      var ws = order[i++];
      return filtersOf(ws).then(function (fs) {
        if (fs.some(function (x) { return x.fieldName === d.field; })) {
          d.ws = ws; d.fs = fs;
          var rf = fs.filter(function (x) { return x.fieldName === d.field && x.filterType === "range"; })[0];
          if (watched.indexOf(ws) < 0) {   // one listener per sheet
            watched.push(ws);
            on(ws, tableau.TableauEventType.FilterChanged, function (ev) {
              if (defs.some(function (x) { return x.ws === ws && x.field === ev.fieldName; })) soon();
            });
          }
          // a range filter: its first and last value are needed to tell whether it limits anything
          if (rf) return rf.getDomainAsync(tableau.FilterDomainType.Database).then(function (dom) { d.dom = dom; return ws; });
          return ws;
        }
        return next();
      });
    }
    return next();
  }
  // numbers as they are, dates by their year (whole years) or by day
  function point(v) {
    if (typeof v === "number" || /^\s*-?[\d.]+\s*$/.test(v)) return { n: Number(v), t: String(v).trim() };
    var x = v instanceof Date ? v : new Date(String(v).trim().replace(" ", "T").replace(/Z?$/, String(v).indexOf(":") > 0 ? "Z" : ""));
    return { n: +x, day: x.toISOString().slice(0, 10) };
  }
  function readRange(d, f) {
    var a = point(f.minValue.value), b = point(f.maxValue.value), lo = point(d.dom.min.value), hi = point(d.dom.max.value);
    var hasA = a.n > lo.n, hasB = b.n < hi.n;
    if (!hasA && !hasB) return [];
    var years = (!hasA || !a.day || /-01-01$/.test(a.day)) && (!hasB || !b.day || /-12-31$/.test(b.day));
    function txt(p) { return p.day ? (years ? p.day.slice(0, 4) : p.day) : p.t; }
    function clear() { return d.ws.clearFilterAsync(d.field); }
    return [{ def: d, clear: clear, all: clear, text: d.label + L.sep + (hasA && hasB ? L.range(txt(a), txt(b)) : hasA ? L.later(txt(a)) : L.earlier(txt(b))) }];
  }
  function readFilter(d, fs) {
    var ws = d.ws, f = (fs || []).filter(function (x) { return x.fieldName === d.field; })[0];
    if (ws && f && f.filterType === "range") return d.dom ? readRange(d, f) : [];
    if (!ws || !f || f.isAllSelected || f.isExcludeMode) return [];
    var av = f.appliedValues || [];
    if (!av.length) return [];
    function clearAll() { return ws.clearFilterAsync(d.field); }
    if (av.length > MANY) return [{ text: d.label + L.sep + L.many(av.length), clear: clearAll, all: clearAll, def: d }];
    return av.map(function (v) {
      return { def: d, all: clearAll, text: d.label + L.sep + v.formattedValue, clear: function () {
        var rest = av.filter(function (x) { return x !== v; }).map(function (x) { return x.value; });
        return rest.length ? ws.applyFilterAsync(d.field, rest, tableau.FilterUpdateType.Replace) : clearAll();
      } };
    });
  }
  function params() {
    if (dash.getParametersAsync) return dash.getParametersAsync();
    var names = [];
    defs.forEach(function (d) { if (d.type === "years") names.push(d.from, d.to); else if (d.type === "param") names.push(d.param); });
    return Promise.all(names.map(function (n) { return dash.findParameterAsync(n).catch(function () { return null; }); }));
  }
  function chipsFrom(P, fsOf) {
    var out = [];
    defs.forEach(function (d) {
      try { out = out.concat(d.type === "years" ? readYears(d, P) : d.type === "param" ? readParam(d, P) : readFilter(d, fsOf(d))); } catch (e) {}
    });
    return out;
  }
  function readAll() {
    var sheets = [];
    defs.forEach(function (d) { if (d.type === "filter" && d.ws && sheets.indexOf(d.ws) < 0) sheets.push(d.ws); });
    return Promise.all([params().catch(function () { return []; })].concat(sheets.map(function (ws) {
      return ws.getFiltersAsync().catch(function () { return []; });
    }))).then(function (res) {
      var P = {}; (res[0] || []).forEach(function (p) { if (p) P[p.name] = p; });
      return chipsFrom(P, function (d) { return res[1 + sheets.indexOf(d.ws)]; });
    });
  }

  // ---------- draw
  var X = '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" fill="none"/></svg>';
  // look "ods": the Ontario Design System icons (close, dropdown arrow)
  var X_ODS = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M19 6.4L17.6 5 12 10.6 6.4 5 5 6.4l5.6 5.6L5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6L19 6.4z"/></svg>';
  var ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M7.965 10a.4.4 0 0 0-.37.247.4.4 0 0 0 .087.436l4.035 4.035a.4.4 0 0 0 .566 0l4.035-4.035a.4.4 0 0 0 .087-.436.4.4 0 0 0-.37-.247h-8.07z"/></svg>';
  var ods = false;
  var small = false;   // setting small = "1": fits 320px wide screens, and the name of "+N more" starts with the words on it
  var drawn = null;
  function draw(c) {
    chips = c;
    var n = c.length, key = c.map(function (x) { return x.text; }).join("\n");
    // same chips as on screen: nothing to redraw (keeps keyboard focus where it is)
    if (key === drawn && focusAfter === null) return;
    drawn = key;
    var act = document.activeElement, was = Array.prototype.indexOf.call(list.querySelectorAll(".chip"), act);
    if (focusAfter === null && was >= 0) focusAfter = was;
    h.textContent = L.head(n);
    reset.hidden = n === 0;
    none.hidden = n !== 0; list.hidden = n === 0;
    list.textContent = "";
    c.forEach(function (ch, i) {
      var li = document.createElement("li"), b = document.createElement("button");
      b.type = "button"; b.className = "chip"; b.setAttribute("aria-label", L.remove(ch.text)); b.title = L.remove(ch.text);
      var s = document.createElement("span"); s.className = "t"; s.textContent = ch.text;
      b.appendChild(s); b.insertAdjacentHTML("beforeend", ods ? X_ODS : X);
      b.addEventListener("click", function () { removeChip(i); });
      li.appendChild(b); list.appendChild(li);
    });
    list.setAttribute("aria-label", L.head(n));
    placeReset();
    if (focusAfter !== null) {
      var bs = list.querySelectorAll(".chip"), k = Math.min(focusAfter, bs.length - 1);
      var tg = k >= 0 ? bs[k] : null;
      if (tg && tg.parentNode.classList.contains("gone")) tg = list.querySelector(".more");
      if (tg) tg.focus(); else { h.setAttribute("tabindex", "-1"); h.focus(); }
      focusAfter = null;
    }
    wrap.classList.add("shown");
  }
  function refresh() {
    if (acting) return;   // a chip removal / reset reads the row itself when it is done
    if (busy) { again = true; return; }
    busy = true;
    readAll().then(draw).catch(function () {}).then(function () { busy = false; if (again) { again = false; refresh(); } });
  }
  var changes = 0;   // counts what the listeners reported
  function soon() { changes++; clearTimeout(timer); timer = setTimeout(refresh, 200); }

  // ---------- act
  // The chip goes at once (the report then takes its time to update); the row is read again afterwards.
  var acting = 0;
  function settle(fn) {
    acting++; clearTimeout(timer);
    return fn().catch(function () {}).then(function () { acting--; return readAll(); });
  }
  function removeChip(i, quiet) {
    var ch = chips[i]; if (!ch) return;
    var left = chips.filter(function (x) { return x !== ch; });
    if (!quiet) focusAfter = i;
    draw(left); if (!quiet) say(L.removed(ch.text, left.length));
    settle(ch.clear).then(function (c) { if (!acting) draw(c); });
  }
  reset.addEventListener("click", function () {
    // every filter is cleared in one go: the calls are sent together, not one after another
    // (a dropdown with several chips is cleared once)
    var all = [], seen = [];
    chips.forEach(function (c) { if (c.def && seen.indexOf(c.def) >= 0) return; if (c.def) seen.push(c.def); all.push(c.all || c.clear); });
    focusAfter = -1; draw([]); say(L.cleared);
    settle(function () { return Promise.all(all.map(function (f) { return f().catch(function () {}); })); })
      .then(function (c) { if (!acting) draw(c); });
  });

  // ---------- start
  var head = reset.parentNode;
  // whole rows of chips only (as many as the zone holds, 2 on desktop): no half-cut row at the bottom.
  // More chips than that: the last row ends with "+N more"; it opens a pop-up with all of them.
  var CHIP = 40;   // 52 in look "ods"
  function rowOf(li, cs) { return Math.round((li.offsetTop - parseFloat(cs.paddingTop)) / (CHIP + (parseFloat(cs.rowGap) || 8))); }
  function fitRows() {
    list.style.flex = ""; list.style.height = "";
    var old = list.querySelector("li.mo"), refocus = old && old.contains(document.activeElement); if (old) list.removeChild(old);
    Array.prototype.forEach.call(list.children, function (li) { li.classList.remove("gone"); });
    if (list.hidden && expanded) expanded = false;
    if (document.body.classList.contains("strip") || list.hidden) { panel(null); grow(0); return; }
    var cs = getComputedStyle(list), pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
    var gap = parseFloat(cs.rowGap) || 8, avail = list.clientHeight;
    var k = Math.max(1, Math.floor((avail - pad + gap) / (CHIP + gap)));
    if (grown || growing) k = homeRows; else homeRows = k;   // a zone made taller for "+N more": the rows it holds when closed
    list.style.flex = "0 0 auto"; list.style.height = (k * CHIP + (k - 1) * gap) + "px";   // content box: the padding comes on top
    var items = Array.prototype.slice.call(list.querySelectorAll("li:not(.r)"));
    if (!items.length) { panel(null); grow(0); return; }
    var mo = document.createElement("li"), b = document.createElement("button");
    mo.className = "mo"; b.type = "button"; b.className = "more"; mo.appendChild(b);
    if (expanded && tall) {   // every chip, in a zone as tall as they need
      if (rowOf(items[items.length - 1], cs) < k) { expanded = false; grow(0); return; }
      b.textContent = L.fewer; b.setAttribute("aria-expanded", "true"); b.insertAdjacentHTML("beforeend", ARROW);
      b.addEventListener("click", function () { setExpanded(false); });
      list.appendChild(mo); if (refocus) b.focus({ preventScroll: true });
      var n = rowOf(mo, cs) + 1;
      list.style.height = (n * CHIP + (n - 1) * gap) + "px"; list.style.overflowY = "hidden";
      // at least down to the bottom of the last row (on phones the heading can leave less than a whole row when closed)
      grow(Math.max((n - k) * (CHIP + gap), Math.ceil(list.getBoundingClientRect().bottom - home.me.h)));
      return;
    }
    list.style.overflowY = ""; grow(0);
    if (expanded && !inline) {   // fallback: every chip in this zone, scrolling
      b.textContent = L.fewer; b.setAttribute("aria-expanded", "true");
      b.addEventListener("click", function () { setExpanded(false); });
      list.appendChild(mo); if (refocus) b.focus();
      list.style.overflowY = "auto";
      return;
    }
    if (rowOf(items[items.length - 1], cs) < k) { panel(null); if (expanded) expanded = false; return; }   // everything fits
    list.appendChild(mo);
    b.setAttribute("aria-expanded", expanded ? "true" : "false");
    mo.classList.toggle("away", expanded && inline);
    b.addEventListener("click", function () { setExpanded(!expanded); });
    var hidden = [];
    function label() {
      if (expanded) { b.textContent = L.fewer; b.removeAttribute("aria-label"); }
      else { b.textContent = L.more(hidden.length); b.setAttribute("aria-label", (small ? L.moreIn : L.moreSr)(hidden.length)); }
      if (ods) b.insertAdjacentHTML("beforeend", ARROW);
    }
    for (var i = items.length - 1; i >= 0; i--) {
      label();
      if (rowOf(mo, cs) < k && rowOf(items[i], cs) < k) break;
      items[i].classList.add("gone"); hidden.unshift(i);
    }
    label(); if (refocus) b.focus();
    panel(expanded ? hidden : null);
  }
  // ---------- "+N more" in look "ods" (Provision library): this zone gets taller and the zones below it move down by
  // the same amount; the last one (the results) gives up that height, so the dashboard keeps its size. Positions go
  // back on "Show fewer". Not while authoring, where a changed layout would be saved with the workbook.
  // tall: this way is used; grown: px added now; growing: a change is on its way; home: y and height of the zones when closed.
  var tall = false, grown = 0, growing = false, wanted = 0, home = null, homeRows = 1;
  function objs() { return dash.objects || []; }
  function objOf(id) { return objs().filter(function (o) { return o.id === id; })[0]; }
  function readHome() {
    var os = objs(), id = tableau.extensions.dashboardObjectId;
    if (id == null) id = parseInt(setting("zoneId", ""), 10);
    var me = objOf(id);
    if (!me) {   // older Tableau gives no id: the one extension zone with the size of this frame
      var same = os.filter(function (o) { return o.type === "extension" && Math.abs(o.size.width - window.innerWidth) < 3 && Math.abs(o.size.height - window.innerHeight) < 3; });
      if (same.length === 1) me = same[0];
    }
    if (!me || !me.isFloating) return null;
    var x = me.position.x, w = me.size.width, end = me.position.y + me.size.height;
    var below = os.filter(function (o) {
      return o !== me && o.isFloating && o.isVisible !== false && o.position.y >= end - 4 && o.position.x < x + w - 4 && o.position.x + o.size.width > x + 4;
    });
    // the results: the lowest tall zone, with room to give up some height
    var last = below.filter(function (o) { return o.size.height > 900; }).sort(function (a, b) { return b.position.y - a.position.y; })[0];
    if (!last) return null;
    function keep(o) { return { id: o.id, y: o.position.y, h: o.size.height }; }
    return { me: keep(me), last: keep(last), mid: below.filter(function (o) { return o !== last && o.position.y < last.position.y; }).map(keep) };
  }
  function layout(px) {   // where every zone belongs with this one px taller
    return [{ id: home.me.id, y: home.me.y, h: home.me.h + px }, { id: home.last.id, y: home.last.y + px, h: home.last.h - px }]
      .concat(home.mid.map(function (z) { return { id: z.id, y: z.y + px, h: z.h }; }));
  }
  // an open dropdown (filterselect) has made its own zone taller and puts it back when it closes: wait for that first
  function calm(px, tries) {
    var ok = layout(px).every(function (z) { var o = objOf(z.id); return !o || Math.abs(o.position.y - z.y) < 2 && Math.abs(o.size.height - z.h) < 2; });
    return ok || !tries ? Promise.resolve(ok) : new Promise(function (res) { setTimeout(res, 100); }).then(function () { return calm(px, tries - 1); });
  }
  function grow(px, again) {
    wanted = px;
    if (!tall || growing || (px === grown && !again)) return;
    growing = true;
    calm(grown, again ? 0 : 8).then(function (ok) {
      if (!ok && !grown) home = readHome() || home;   // the report was laid out again since it opened
      px = wanted;
      return dash.moveAndResizeDashboardObjectsAsync(layout(px).map(function (z) {
        var o = objOf(z.id); return { dashboardObjectID: z.id, x: o.position.x, y: z.y, width: o.size.width, height: z.h };
      }));
    }).then(function () { grown = px; growing = false; if (wanted !== grown) grow(wanted); }, function () {
      growing = false; tall = false;   // Tableau refused: the way below
      if (expanded) { inline = true; fitRows(); }
    });
  }
  // read when the report opens, while no dropdown is open
  function learnHome() { if (grown || growing) return; try { home = readHome(); } catch (e) { home = null; } }
  function canGrow() {
    if (!ods || authoring() || !dash || !dash.moveAndResizeDashboardObjectsAsync) return false;
    if (!home) learnHome();
    return !!home;
  }
  // ---------- "+N more" elsewhere: the rest of the chips open at the top of the search results (the cards list just
  // below this zone gets that much less room), not in a pop-up. The zones themselves stay where they are:
  // the cards extension draws them; this zone keeps doing the work (removing
  // a chip there is passed back here). Where the cards list doesn't answer, the chips scroll in this zone.
  var expanded = false, inline = false, cardsWin = null, shown = null, waitAck = null;
  function frames(w, out) {   // every frame under w (the cards list is a sibling frame somewhere in it)
    try { for (var i = 0; i < w.frames.length; i++) { if (out.indexOf(w.frames[i]) < 0) out.push(w.frames[i]); frames(w.frames[i], out); } } catch (e) {}
    return out;
  }
  // a page that puts the report inside a web component (shadow DOM) hides its frame from window.top.frames,
  // so look under every frame between this one and the top, nearest first
  function allFrames() { var out = [], w = window; try { while (w !== window.top) { w = w.parent; frames(w, out); } } catch (e) {} return out; }
  // a page that embeds the report in a sandboxed frame gives every frame an opaque ("null") origin: then the
  // two zones can only reach each other with "*" (they still accept only "null"-origin or same-site senders)
  var opaque = self.origin === "null", TO = opaque ? "*" : location.origin;
  function fromUs(e) { return e.origin === location.origin || (opaque && e.origin === "null"); }
  function post(w, m) { try { w.postMessage(m, TO); } catch (e) {} }
  function panel(idx) {
    var key = idx ? idx.map(function (i) { return chips[i] ? chips[i].text : ""; }).join("\n") : null;
    if (key === shown) return;
    shown = key;
    var m = { fc: 1, op: idx ? "show" : "hide", lang: lang, head: L.head(chips.length), fewer: L.fewer,
              items: (idx || []).map(function (i) { return { i: i, text: chips[i].text, label: L.remove(chips[i].text) }; }) };
    if (cardsWin) { post(cardsWin, m); return; }
    if (!idx) return;
    allFrames().forEach(function (w) { if (w !== window) post(w, m); });
    clearTimeout(waitAck);
    waitAck = setTimeout(function () { if (!cardsWin) { inline = false; shown = null; fitRows(); say(L.shownAll); } }, 700);   // nobody answered: scroll here
  }
  window.addEventListener("message", function (e) {
    var d = e.data; if (!fromUs(e) || !d || d.fc !== 2) return;
    if (d.op === "ok") { cardsWin = e.source; clearTimeout(waitAck); }
    else if (d.op === "remove") { var i = chips.map(function (c) { return c.text; }).indexOf(d.text); if (i >= 0) removeChip(i, true); }
    else if (d.op === "fewer") { setExpanded(false); var t = list.querySelector(".more"); if (t) t.focus(); }
  });
  function setExpanded(on) {
    if (on) tall = canGrow();
    expanded = on; inline = on && !tall;
    fitRows();
    var t = list.querySelector(".more"); if (t) t.focus({ preventScroll: true });
    if (on && tall) { say(L.shownAll); return; }
    var n = list.querySelectorAll("li.gone").length;
    say(on ? L.inline(n) : L.shownFew);
  }
  function placeReset() {
    var strip = window.innerHeight < 120;
    document.body.classList.toggle("strip", strip);
    if (strip && chips.length) { if (reset.parentNode && reset.parentNode.parentNode === list) return; var li = document.createElement("li"); li.className = "r"; li.appendChild(reset); list.appendChild(li); }
    else if (reset.parentNode !== head) { var old = reset.parentNode; head.appendChild(reset); if (old && old.parentNode === list) list.removeChild(old); }
    fitRows();
  }
  window.addEventListener("resize", placeReset);
  var lastW = window.innerWidth, wTimer = null;   // another width: Tableau lays the zones out again, so put them where they belong
  window.addEventListener("resize", function () {
    if (window.innerWidth === lastW) return; lastW = window.innerWidth;
    clearTimeout(wTimer); wTimer = setTimeout(function () { if (grown) grow(wanted, true); else learnHome(); }, 300);
  });
  // ---------- Configure (box menu > Configure..., in authoring only: Tableau never offers it to readers)
  // The screen (configure.html) hands back only the settings that were changed; the others stay as they are.
  var offs = [], gen = 0, configuring = false;
  function on(target, type, fn) { offs.push(target.addEventListener(type, fn)); }   // dropped again by restart()
  function authoring() { try { return tableau.extensions.environment.mode === "authoring"; } catch (e) { return false; } }
  function configure() {
    if (configuring) return; configuring = true;
    var S = tableau.extensions.settings, now = {}, all = S.getAll();
    Object.keys(all).forEach(function (k) { now[k] = setting(k, ""); });
    tableau.extensions.ui.displayDialogAsync(new URL("configure.html", location.href).href, JSON.stringify({ settings: now }), { width: 760, height: 760 })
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
    clearTimeout(timer); if (expanded) { expanded = false; inline = false; panel(null); }
    defs = []; watched = []; chips = []; drawn = null; focusAfter = null;
    head.style.paddingRight = head.style.minHeight = head.style.alignItems = head.style.alignContent = "";
    CHIP = 40;
    return begin();
  }
  // a new row with no settings yet, while authoring: a button opens Configure
  var setupBtn = null;
  function showSetup(yes) {
    if (setupBtn) { wrap.removeChild(setupBtn); setupBtn = null; }
    if (!yes) return;
    setupBtn = document.createElement("button"); setupBtn.type = "button"; setupBtn.className = "reset";
    setupBtn.textContent = "Set up applied filters"; setupBtn.addEventListener("click", configure);
    wrap.appendChild(setupBtn);
  }

  // Setting edge (px), used by Provision library: room at the right when the dashboard is narrower than designed, where a
  // visible scroll bar covers the page, and word to the results panel that someone is using the report, so that a
  // download waits a moment. Not on phones.
  function initEdge(full) {
    var px = parseInt(setting("edge", "0"), 10); if (!px || edgeOn) return;
    edgeOn = true;
    function fit() { var w = window.innerWidth; document.body.style.boxSizing = "border-box"; document.body.style.paddingRight = w > 478 && w < full ? px + "px" : ""; }
    fit(); window.addEventListener("resize", fit);
    if (!window.BroadcastChannel) return;
    var ch = new BroadcastChannel("provision-report-use"), sent = {};
    function note(k) { return function () { var t = Date.now(); if (!(t - sent[k] <= 150)) { sent[k] = t; ch.postMessage(k); } }; }
    ["wheel", "touchstart", "touchmove", "pointerdown", "keydown"].forEach(function (n) { window.addEventListener(n, note("act"), { passive: true, capture: true }); });
    window.addEventListener("mousemove", note("move"), { passive: true, capture: true });
  }
  var edgeOn = false;
  function begin() { return Promise.resolve().then(function () {
    lang = setting("lang", "en") === "fr" ? "fr" : "en"; L = T[lang];
    document.title = lang === "fr" ? "Filtres appliqués" : "Applied filters";
    ods = setting("look", "") === "ods"; document.body.classList.toggle("ods", ods); if (ods) CHIP = 52;
    small = setting("small", "") === "1"; document.body.classList.toggle("small", small);
    // room on the right of the heading row for a button that sits over it (setting headRoom = "width,height" in px)
    var hr = String(setting("headRoom", "")).split(","), hw = parseInt(hr[0], 10), hh = parseInt(hr[1], 10);
    if (hw > 0) { head.style.paddingRight = hw + "px"; if (hh > 0) { head.style.minHeight = hh + "px"; head.style.alignItems = "center"; head.style.alignContent = "center"; } }
    document.documentElement.lang = lang; initEdge(734);
    reset.textContent = L.reset; none.textContent = L.none; h.textContent = L.head(0);
    try { defs = JSON.parse(setting("filters", "[]")); } catch (e) { defs = []; }
    if (!Array.isArray(defs)) defs = [];
    showSetup(!defs.length && authoring());
    dash = tableau.extensions.dashboardContent.dashboard;
    var names = [];
    defs.forEach(function (d) { if (d.type === "years") names.push(d.from, d.to); else if (d.type === "param") names.push(d.param); });
    // listen to every parameter the dropdowns and year boxes use; find the sheet of each dropdown filter once
    var fdefs = defs.filter(function (d) { return d.type === "filter"; });
    // Parameter chips (years, searches, Relationship ID) are drawn as soon as the parameters are read. Dropdown
    // filter chips need the sheet's filters, which Tableau only answers once that sheet's query has finished, so
    // they are added when it is ready. They come last in the settings, so the chips already shown don't move.
    var pdefs = defs.filter(function (d) { return d.type !== "filter"; });
    var P = {}, full = false, held = afterResults();
    var first = held.then(params).then(function (res) {
      (res || []).forEach(function (p) {
        if (!p) return;
        P[p.name] = p; if (names.indexOf(p.name) >= 0) on(p, tableau.TableauEventType.ParameterChanged, soon);
      });
      var out = [];
      pdefs.forEach(function (d) { try { out = out.concat(d.type === "years" ? readYears(d, P) : readParam(d, P)); } catch (e) {} });
      if (!full) draw(out);
    }).catch(function () {});
    // what was just read is what is drawn; a change meanwhile comes in through the listeners and reads again
    var stamp = changes;
    return held.then(function () { return Promise.all([first].concat(fdefs.map(function (d) { return findSheet(d).catch(function () { return null; }); }))); })
      .then(function () { full = true; return stamp === changes ? chipsFrom(P, function (d) { return d.fs; }) : readAll(); })
      .then(function (c) { draw(c); if (ods) learnHome(); });
  }).catch(function () { wrap.classList.add("shown"); }); }
  tableau.extensions.initializeAsync({ configure: configure }).then(begin, function () { wrap.classList.add("shown"); });
})();
