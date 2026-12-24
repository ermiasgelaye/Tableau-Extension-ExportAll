(function () {
  "use strict";
  var MAX = 300, PANEL = 420, SEARCH_MIN = 15;
  var $ = function (id) { return document.getElementById(id); };
  var ctl = $("ctl"), box = $("box"), txt = $("txt"), panel = $("panel"), q = $("q"), list = $("list"),
      actions = $("actions"), done = $("done"), status = $("status");
  var lang = "fr", mode = "filter", fieldName = "", domainType = "relevant", allValue = "All", label = "";
  var multi = false, showAll = true, sheet = null, param = null;
  var rankHits = false;
  var parentField = "", parentParam = "", depMap = null, parentValue = null; // dependent (child) filter
  var options = [], selected = null, isOpen = false, active = -1, rows = [], rect0 = null, myId = null;
  var T = {
    fr: { all: "Tous", many: "Valeurs multiples", search: "Tapez pour chercher", ok: "Terminé",
          more: function (n) { return "Les " + n + " premiers résultats sont affichés. Précisez la recherche."; },
          none: "Aucun résultat.", set: function (v) { return label + " : " + v + "."; }, missing: "Filtre non disponible.",
          count: function (n) { return n + " choix"; } },
    en: { all: "All", many: "Multiple values", search: "Type to search", ok: "Done",
          more: function (n) { return "First " + n + " results shown. Refine your search."; },
          none: "No results.", set: function (v) { return label + ": " + v + "."; }, missing: "Filter not available.",
          count: function (n) { return n + " options"; } }
  };
  function L() { return T[lang]; }
  function setting(k, d) { var v = tableau.extensions.settings.get(k); if (v == null || v === "") return d;
    try { var p = JSON.parse(v); if (typeof p === "string") return p; } catch (e) {} return v; }
  function say(m) { status.textContent = ""; setTimeout(function () { status.textContent = m; }, 50); }
  function norm(s) { return String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
  // A dependent list (Union under Employer, Sub-industry under Industry) left with ONE value by the other
  // filters shows that value instead of "All". Display only: nothing is applied to Tableau, so when the
  // other filter changes again the list opens up as before. Only lists fetched fresh on this page count
  // (never the list remembered from a past visit, which may have been narrowed by older choices).
  function only() {
    if (selected !== null || !showAll) return null;
    if (mode === "param") { if (!parentParam || parentValue === null) return null; }
    else if (domainType === "all" || !domain || stale) return null;
    var v = options.filter(function (o) { return o.value !== null; });
    return v.length === 1 ? v[0] : null;
  }
  function isSel(o) { var one = only(); if (one) return o.value !== null && o.value === one.value;
    return o.value === null ? selected === null : (selected !== null && selected.indexOf(o.value) >= 0); }
  function summary() {
    if (selected === null) { var one = only(); return one ? one.label : L().all; }
    if (selected.length === 1) { var o = options.filter(function (x) { return x.value === selected[0]; })[0]; return o ? o.label : (labels[String(selected[0])] || String(selected[0])); }
    return L().many;
  }
  // Tableau resizes the zone while the page opens, before the settings are read: redraw only once they are
  // known, so a box never flashes the default language ("Tous" on an English page) or a placeholder.
  var inited = false;
  // show the text only once Open Sans is ready (preloaded above; at most 0.7 s), so text never redraws from Arial to Open Sans on screen
  var fontReady = (document.fonts && document.fonts.load) ? Promise.race([document.fonts.load("21.333px 'Open Sans'"), new Promise(function (r) { setTimeout(r, 700); })]).catch(function () {}) : Promise.resolve();
  window.addEventListener("resize", function () { try { if (inited && txt.textContent) paint(); } catch (e) {} });
  function paint() {
    var s = summary(); txt.textContent = s; fontReady.then(function () { ctl.classList.add("shown"); }); box.setAttribute("aria-label", label + " : " + s); box.title = s;
    // The type size never changes to make a value fit: the zone widths in the workbook are sized for the
    // longest value. If a value still cannot fit (very narrow screens) it ends with "…"; the full value
    // stays in the tooltip and in the accessible name.
  }

  // ---------- data
  // The box shows its value as soon as Tableau reports the filter (one quick call). The value list is a
  // server query, so it is fetched once in the background and then only again when other filters may have
  // changed it - and then only when the list is next opened. Dashboards carry many dropdowns and Tableau
  // answers extension calls one at a time, so fewer calls is what makes the boxes fill in quickly.
  var filt = null, domain = null, domainP = null, labels = {};
  function readApplied() {
    return sheet.getFiltersAsync().then(function (fs) {
      var f = fs.filter(function (x) { return x.fieldName === fieldName; })[0];
      if (!f) throw new Error("no filter");
      filt = f;
      var av = f.appliedValues || [];
      av.forEach(function (v) { labels[String(v.value)] = v.formattedValue; });
      var applied = av.map(function (v) { return v.value; });
      if (f.isAllSelected || applied.length === 0) selected = null;
      else if (f.isExcludeMode) {
        if (!domain) return loadDomain().then(function () { return readApplied(); });
        selected = domain.map(function (o) { return o.value; }).filter(function (v) { return applied.indexOf(v) < 0; });
      } else selected = applied;
      if (selected && domain && selected.length >= domain.length && domain.length > 1) selected = null;
      if (showAll || selected !== null) { paint(); save(); }
      // A dropdown without "All" (charts that show one industry at a time) must never sit on the
      // all-values state, e.g. after Revert: pick the first value, as Tableau's own single-value list does.
      if (!showAll && selected === null) {
        return (domain ? Promise.resolve() : loadDomain()).then(function () {
          if (!domain.length || selected !== null) return;
          selected = [domain[0].value]; paint(); save();
          return sheet.applyFilterAsync(fieldName, selected, tableau.FilterUpdateType.Replace).catch(function () {});
        });
      }
    });
  }
  function loadDomain() {
    if (domainP) return domainP;
    var dt = domainType === "all" ? tableau.FilterDomainType.Database : tableau.FilterDomainType.Relevant;
    domainP = (filt ? Promise.resolve(filt) : sheet.getFiltersAsync().then(function (fs) {
      filt = fs.filter(function (x) { return x.fieldName === fieldName; })[0]; if (!filt) throw new Error("no filter"); return filt;
    })).then(function (f) { return f.getDomainAsync(dt); }).then(function (dom) {
      domain = dom.values.map(function (v) { return { label: v.formattedValue, value: v.value }; })
        .filter(function (o) { return o.label !== "" && o.label !== "Null"; });
      domain.forEach(function (o) { labels[String(o.value)] = o.label; });
      options = (showAll ? [{ label: L().all, value: null }] : []).concat(domain);
      paint(); save(); if (isOpen) render();
    }, function (e) { domainP = null; throw e; });
    return domainP;
  }
  var autoT = null;
  function staleDomain() { if (domainType === "all") return; domainP = null; stale = true;
    if (isOpen) { refreshDomain(); return; }
    // showing All: look again shortly (after the charts have their answers) in case one value is left
    if (!inited || !txt.textContent) return;
    paint();
    if (showAll && selected === null) { clearTimeout(autoT);
      autoT = setTimeout(function () { if (stale && !isOpen && selected === null) refreshDomain().catch(function () {}); }, domainWait || 600); }
  }
  // Setting domainDelay (milliseconds): wait this long instead, so the results that people are waiting for are read
  // first; a list that may have changed is then also read when the box is pointed at.
  var stale = false, domainWait = 0;
  function refreshDomain() { stale = false; domainP = null; return loadDomain(); }
  function loadFilter() { return readApplied(); }

  // Last values shown, kept per dropdown in this browser, so a returning visitor sees them at once.
  var cacheKey = null;
  function save() {
    if (!cacheKey) return;
    try { localStorage.setItem(cacheKey, JSON.stringify({ o: options.slice(0, MAX + 1), s: selected, l: labels })); } catch (e) {}
  }
  function restore() {
    try { var c = JSON.parse(localStorage.getItem(cacheKey) || "null");
      if (!c || !c.o) return false; options = c.o; selected = c.s; labels = c.l || {}; paint(); return true;
    } catch (e) { return false; }
  }
  // Several values with a parameter (settings multi = 1 + valuesFrom): a parameter holds one value, so the
  // choices are kept in one text parameter with | between them, and a calculated field reads them. The list
  // of choices comes from valuesFrom: "f:<filter field on a worksheet>" or "p:<list parameter>".
  var SEP = "|", valuesFrom = "";
  function loadChoices() {
    var name = valuesFrom.slice(2), sheets = dash().worksheets, i = 0;
    function next() {
      if (i >= sheets.length) throw new Error("no filter");
      return sheets[i++].getFiltersAsync().then(function (fs) {
        var f = fs.filter(function (x) { return x.fieldName === name && x.getDomainAsync; })[0];
        return f ? f.getDomainAsync(tableau.FilterDomainType.Database).then(function (d) { return d.values; }) : next();
      });
    }
    return (valuesFrom.charAt(0) === "p" ? dash().findParameterAsync(name).then(function (p) { return p.allowableValues.allowableValues; }) : next())
      .then(function (vs) {
        options = [{ label: L().all, value: null }].concat(vs.map(function (v) { return { label: v.formattedValue, value: String(v.value) }; })
          .filter(function (o) { return o.label !== "" && o.label !== "Null" && o.value !== allValue; }));
      });
  }
  function loadParam() {
    if (valuesFrom) {
      var cur = String(param.currentValue.value);
      selected = cur === allValue || cur === "" ? null : cur.split(SEP);
      paint(); save(); if (isOpen) render();
      return;
    }
    var allowed = (depMap && parentValue !== null && depMap[parentValue]) ? depMap[parentValue] : null;
    options = (param.allowableValues.allowableValues || []).map(function (v) {
      return { label: String(v.value) === allValue ? L().all : v.formattedValue, value: String(v.value) === allValue ? null : v.value };
    }).filter(function (o) { return o.value === null || !allowed || allowed.indexOf(String(o.value)) >= 0; });
    selected = String(param.currentValue.value) === allValue ? null : [param.currentValue.value];
    paint(); save(); if (isOpen) render();
  }
  // The selection is sent to Tableau only after the list has closed: Tableau handles calls one at a time,
  // so sending the filter first would keep the enlarged zone on screen until the whole dashboard redrew.
  var pending = false;
  // a choice made from the remembered list before Tableau has answered is sent once it has
  var whenReady = new Promise(function (res) { markReady = res; }), markReady;
  function apply() {
    if (!pending) return; pending = false;
    whenReady.then(send);
  }
  function send() {
    var p;
    if (mode === "param") p = setParam(selected === null ? allValue : valuesFrom ? selected.join(SEP) : selected[0]);
    else p = selected === null ? sheet.clearFilterAsync(fieldName)
                               : sheet.applyFilterAsync(fieldName, selected, tableau.FilterUpdateType.Replace);
    p.then(function () { say(L().set(summary())); }).catch(function () { say(L().missing); });
  }
  // A list parameter whose values have display aliases (Ratification quarter: "1" shown as
  // "Q1: January to March") is matched by Tableau on the alias, so sending the raw value can be
  // ignored without an error. Send the raw value, check what Tableau actually holds, and if it did
  // not take, send the alias. Works whichever form the Tableau version expects.
  function aliasOf(v) {
    var a = (param.allowableValues && param.allowableValues.allowableValues || []).filter(function (x) { return String(x.value) === String(v); })[0];
    return a ? a.formattedValue : String(v);
  }
  function current() {
    return dash().findParameterAsync(fieldName).then(function (np) { if (np) param = np; return np ? np.currentValue : null; });
  }
  function took(dv, v) { return !!dv && String(dv.value) === String(v); }
  function setParam(v) {
    var alias = aliasOf(v);
    function check() { return current().then(function (dv) { return took(dv, v); }, function () { return false; }); }
    return param.changeValueAsync(v).then(check, function () { return false; }).then(function (ok) {
      if (ok || alias === String(v)) return ok;
      return param.changeValueAsync(alias).then(check, function () { return false; });
    }).then(function (ok) { if (!ok) throw new Error("parameter not changed"); });
  }
  function choose(o) {
    if (o.value === null) selected = null;
    else if (multi) {
      var cur = selected ? selected.slice() : [], i = cur.indexOf(o.value);
      if (i >= 0) cur.splice(i, 1); else cur.push(o.value);
      selected = cur.length ? cur : null;
    } else selected = [o.value];
    pending = true; paint();
    if (multi && o.value !== null) render();   // multi-select: keep ticking; applied once when the list closes
    else close(true);
  }

  // ---------- list
  // setting rank = "1": names with the typed text as their acronym, "(ONA)", come first, then names where a word
  // starts with it, then the rest ("ona" is also inside "Professional"). Each group keeps the list's own order.
  function ranked(hits, term) {
    var g = [[], [], []];
    hits.forEach(function (o) {
      var t = norm(o.label), p = t.indexOf(term);
      if (t.indexOf("(" + term + ")") >= 0) { g[0].push(o); return; }
      while (p > 0 && /[a-z0-9]/.test(t.charAt(p - 1))) p = t.indexOf(term, p + 1);
      g[p >= 0 ? 1 : 2].push(o);
    });
    return g[0].concat(g[1], g[2]);
  }
  function render() {
    var term = norm(q.value.trim());
    var one = only();   // only one value left: list just that value, no "All" choice
    var hits = options.filter(function (o) { if (one && o.value === null) return false; return !term || (o.value !== null && norm(o.label).indexOf(term) >= 0); });
    if (term && rankHits) hits = ranked(hits, term);
    list.textContent = ""; rows = [];
    hits.slice(0, MAX).forEach(function (o, i) {
      var d = document.createElement("div");
      d.className = "opt" + (o.value === null ? " all" : "") + (multi ? "" : " single");
      d.id = "o" + i; d.setAttribute("role", "option"); d.setAttribute("aria-selected", isSel(o) ? "true" : "false");
      if (multi) { var ck = document.createElement("span"); ck.className = "ck"; ck.setAttribute("aria-hidden", "true"); d.appendChild(ck); }
      d.appendChild(document.createTextNode(o.label));
      d.addEventListener("mousedown", function (e) { e.preventDefault(); });
      d.addEventListener("click", function () { choose(o); });
      list.appendChild(d); rows.push({ el: d, o: o });
    });
    if (!hits.length) { var n = document.createElement("div"); n.className = "note"; n.textContent = L().none; list.appendChild(n); }
    else if (hits.length > MAX) { var m = document.createElement("div"); m.className = "note"; m.textContent = L().more(MAX); list.appendChild(m); }
    setActive(Math.min(Math.max(active, 0), rows.length - 1));
  }
  function setActive(i) {
    if (active >= 0 && rows[active]) rows[active].el.classList.remove("active");
    active = rows.length ? i : -1;
    if (active >= 0) { rows[active].el.classList.add("active");
      if (rows[active].el.scrollIntoView) rows[active].el.scrollIntoView({ block: "nearest" });
      q.setAttribute("aria-activedescendant", rows[active].el.id); }
    else q.removeAttribute("aria-activedescendant");
  }

  // ---------- open / close: the extension grows its own floating zone so the list shows in the view
  function dash() { return tableau.extensions.dashboardContent.dashboard; }
  function me() { return dash().objects.filter(function (o) { return o.id === myId; })[0]; }
  function resize(r) {
    return dash().moveAndResizeDashboardObjectsAsync([{ dashboardObjectID: myId, x: r.x, y: r.y, width: r.width, height: r.height }]);
  }
  function open(initial) {
    if (isOpen || box.disabled) return;
    if (setup) { configure(); return; }
    isOpen = true; box.setAttribute("aria-expanded", "true");
    q.value = initial || ""; active = 0;
    ctl.classList.remove("up");
    box.style.height = window.innerHeight + "px";
    // the value list is fetched only if it is missing or other filters may have changed it
    var list0 = (mode !== "param" && (!domain || stale)) ? whenReady.then(function () { return stale ? refreshDomain() : loadDomain(); }).catch(function () {}) : Promise.resolve();
    list0.then(function () {
      if (!isOpen) return;
      if (!initial && selected && selected.length === 1) {
        var si = options.map(function (x) { return x.value; }).indexOf(selected[0]); if (si >= 0) active = si;
      }
      var o = me(), grow = Promise.resolve();
      if (o && o.isFloating) {
        rect0 = { x: o.position.x, y: o.position.y, width: o.size.width, height: o.size.height };
        var dh = dash().size.height, below = dh - (rect0.y + rect0.height), above = rect0.y;
        var up = below < Math.min(PANEL, 240) && above > below;
        var nOpt0 = options.length - (showAll ? 1 : 0), search0 = nOpt0 > SEARCH_MIN || !!initial;
        var need = (search0 ? 56 : 0) + Math.min(options.length, MAX) * 44 + 24 + (multi ? 48 : 0);
        var extra = Math.max(Math.min(need, 160), Math.min(PANEL, need, up ? above : below));
        if (up) ctl.classList.add("up");
        grow = resize({ x: rect0.x, y: up ? rect0.y - extra : rect0.y, width: rect0.width, height: rect0.height + extra })
          .catch(function () { rect0 = null; });
      }
      return grow.then(function () {
        if (!isOpen) return;
        ctl.classList.add("open");
        var nOpt = options.length - (showAll ? 1 : 0), useSearch = nOpt > SEARCH_MIN || !!q.value;
        q.classList.toggle("nosearch", !useSearch);
        q.placeholder = useSearch ? L().search : "";
        panel.hidden = false; actions.hidden = !multi;
        render(); q.focus(); if (q.value) q.setSelectionRange(q.value.length, q.value.length);
        say(L().count(options.length - (showAll ? 1 : 0)));
      });
    });
  }
  function close(focusBox) {
    if (!isOpen) return;
    isOpen = false; box.setAttribute("aria-expanded", "false");
    var r = rect0, up = ctl.classList.contains("up"); rect0 = null;
    // until the zone has shrunk back, draw the box at its normal size and place (no tall box)
    panel.hidden = true; ctl.classList.remove("open");
    box.style.height = r ? r.height + "px" : "";
    box.style.flex = "0 0 auto";
    if (!up) ctl.classList.remove("up");
    var shrink = r ? resize(r).catch(function () {}) : Promise.resolve();
    shrink.then(function () {
      ctl.classList.remove("up"); box.style.height = ""; box.style.flex = "";
      if (focusBox) box.focus();
      apply();
    });
  }

  box.addEventListener("click", function () { if (isOpen) close(true); else open(""); });
  box.addEventListener("keydown", function (e) {
    if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") { e.preventDefault(); if (!isOpen) open(""); }
    else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); open(e.key); }
  });
  q.addEventListener("input", function () { active = 0; render(); });
  q.addEventListener("keydown", function (e) {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive(Math.min(active + 1, rows.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive(Math.max(active - 1, 0)); }
    else if (e.key === "Enter") { e.preventDefault(); if (rows[active]) choose(rows[active].o); }
    else if (e.key === "Escape") { e.preventDefault(); close(true); }
    else if (e.key === "Tab" && !multi) { close(false); }
  });
  done.addEventListener("click", function () { close(true); });
  done.addEventListener("keydown", function (e) { if (e.key === "Escape") close(true); });
  window.addEventListener("blur", function () { setTimeout(function () { if (isOpen && !document.hasFocus()) close(false); }, 150); });

  // ---------- pagination: clear Tableau's selection highlight as soon as a page number is clicked,
  // so the current page shows only its solid ODS colour (#0066CC). The page-change parameter actions
  // have already run by then and are set to keep their value when the selection clears.
  // Several dropdowns share a dashboard, so a short shared lock lets only one of them do the clearing.
  function watchPagination(d) {
    var lockKey = "ods-pagination-deselect";
    d.worksheets.filter(function (ws) { return /^Pagination/i.test(ws.name); }).forEach(function (ws) {
      try {
        ws.addEventListener(tableau.TableauEventType.MarkSelectionChanged, function () {
          var now = Date.now(), last = 0;
          try { last = Number(localStorage.getItem(lockKey + ws.name) || 0); localStorage.setItem(lockKey + ws.name, String(now)); } catch (e) {}
          if (now - last < 400) return;
          ws.clearSelectedMarksAsync().catch(function () {});
        });
      } catch (e) {}
    });
  }

  // ---------- Configure (box menu > Configure..., in authoring only: Tableau never offers it to readers)
  // The screen (configure.html) hands back only the settings that were changed; the others stay as they are.
  var offs = [], gen = 0, configuring = false;
  function on(target, type, fn) { offs.push(target.addEventListener(type, fn)); }   // dropped again by restart()
  function authoring() { try { return tableau.extensions.environment.mode === "authoring"; } catch (e) { return false; } }
  function configure() {
    if (configuring) return; configuring = true;
    var S = tableau.extensions.settings, now = {}, all = S.getAll();
    Object.keys(all).forEach(function (k) { now[k] = setting(k, ""); });
    tableau.extensions.ui.displayDialogAsync(new URL("configure.html", location.href).href, JSON.stringify({ settings: now }), { width: 640, height: 720 })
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
    if (isOpen) { pending = false; close(false); }
    clearTimeout(autoT);
    sheet = param = filt = domain = domainP = selected = parentValue = null;
    options = []; labels = {}; stale = false; list.removeAttribute("aria-multiselectable");
    box.disabled = true; box.classList.remove("failed"); txt.textContent = "";
    return start();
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
  // ---------- init
  var setup = false;   // a new box with no settings yet, while authoring: the box itself opens Configure
  function begin() {
    var g = ++gen;
    inited = true;
    var lg = setting("lang", "");
    if (!lg) lg = /fr[_-]CA|-fr\b/i.test(document.referrer || "") ? "fr" : (/en[_-]CA|-en\b/i.test(document.referrer || "") ? "en" : "fr");
    lang = lg === "en" ? "en" : "fr"; document.documentElement.lang = lang;
    mode = setting("mode", "filter"); fieldName = setting("field", ""); domainWait = parseInt(setting("domainDelay", "0"), 10) || 0; domainType = setting("domain", "relevant");
    allValue = setting("allValue", "All"); multi = setting("multi", "0") === "1"; showAll = setting("showAll", "1") !== "0"; rankHits = setting("rank", "0") === "1";
    label = setting("label", lang === "fr" ? "Filtre" : "Filter");
    // frame name for screen readers and the page outline, e.g. "Filter: Sector" / "Filtre : Secteur"
    document.title = (lang === "fr" ? "Filtre : " : "Filter: ") + label;
    valuesFrom = mode === "param" && multi ? setting("valuesFrom", "") : "";
    parentField = setting("parentField", ""); parentParam = setting("parentParam", "");
    try { var mp = setting("parentMap", ""); depMap = mp ? JSON.parse(mp) : null; } catch (e) { depMap = null; }
    myId = tableau.extensions.dashboardObjectId; initEdge(726);
    if (myId == null) myId = parseInt(setting("zoneId", ""), 10);
    q.placeholder = L().search; $("qlbl").textContent = L().search + " – " + label;
    list.setAttribute("aria-label", label); if (multi) list.setAttribute("aria-multiselectable", "true");
    done.textContent = L().ok;
    // text size is fixed at 16 pt (21.333px), the size of Tableau's own filter text; the old "fontSize" setting no longer
    // resizes the text after the page has opened
    SEARCH_MIN = parseInt(setting("searchMin", "15"), 10) || 15;
    var d = dash();
    cacheKey = "fs2:" + d.name + ":" + myId + ":" + fieldName + ":" + lang;
    var cached = restore();
    if (cached) box.disabled = false;   // remembered values show at once; Tableau's answer replaces them
    if (g === 1) watchPagination(d);
    setup = !fieldName && authoring();
    if (setup) throw new Error("not set up");
    return afterResults().then(function () { return connect(d, cached, g); });
  }
  function connect(d, cached, g) {
    if (mode === "param") {
      return d.findParameterAsync(fieldName).then(function (p) {
        if (!p) throw new Error("no param");
        param = p;
        on(p, tableau.TableauEventType.ParameterChanged, function (ev) {
          ev.getParameterAsync().then(function (np) { param = np; loadParam(); });
        });
        if (valuesFrom) return loadChoices().then(loadParam);
        if (!parentParam) { loadParam(); return; }
        return d.findParameterAsync(parentParam).then(function (pp) {
          function setParent(v) { parentValue = String(v) === allValue ? null : String(v); }
          if (pp) {
            setParent(pp.currentValue.value);
            on(pp, tableau.TableauEventType.ParameterChanged, function (ev) {
              ev.getParameterAsync().then(function (np) {
                setParent(np.currentValue.value);
                // parent changed: reset the child to All, then show only the sub-items of the new parent
                var resetP = String(param.currentValue.value) === allValue ? Promise.resolve() : param.changeValueAsync(allValue);
                resetP.then(function () { return d.findParameterAsync(fieldName); }).then(function (cp) { if (cp) param = cp; loadParam(); });
              });
            });
          }
          loadParam();
        });
      });
    }
    var pref = setting("sheet", "");
    var own = d.worksheets.filter(function (ws) { return ws.name === pref; })[0];
    function scan() {   // only when the named sheet is missing or lacks the filter
      var i = 0, sheets = d.worksheets.filter(function (ws) { return ws !== own; });
      function next() {
        if (i >= sheets.length) throw new Error("no sheet");
        var ws = sheets[i++];
        return ws.getFiltersAsync().then(function (fs) {
          if (fs.some(function (x) { return x.fieldName === fieldName; })) { sheet = ws; return readApplied(); } return next();
        });
      }
      return next();
    }
    sheet = own || null;
    return (sheet ? readApplied().catch(function () { sheet = null; filt = null; return scan(); }) : scan()).then(function () {
      var resetting = false, lt = null;
      function reloadSoon() { clearTimeout(lt); lt = setTimeout(function () { if (!resetting) readApplied().catch(function () {}); }, 150); }
      // Listen on this dropdown's own sheet only: the filters that matter to it reach that sheet, and one
      // listener per dropdown (instead of one per sheet on the dashboard) keeps the dashboard quick to load.
      on(sheet, tableau.TableauEventType.FilterChanged, function (ev) {
        if (parentField && ev.fieldName === parentField) {
          staleDomain();
          if (selected !== null && !resetting) {
            // parent (Industry) changed: clear this child (Sub-industry) so it never keeps a value outside the new parent
            resetting = true; selected = null; paint(); save(); clearTimeout(lt);
            sheet.clearFilterAsync(fieldName).catch(function () {}).then(function () { resetting = false; return readApplied(); }).catch(function () {});
          }
          return;
        }
        if (ev.fieldName === fieldName) reloadSoon(); else staleDomain();
      });
      // fetch the value list shortly after, so the first open is instant, without holding up the other boxes
      // A returning visitor already has the list from the last visit, so it is fetched only when the box is
      // pointed at or focused. A first visit fetches it in the background, one box after another (by zone),
      // so the tables and charts get Tableau's answers first.
      function prefetch() { if (g !== gen) return; if (!domain) loadDomain().catch(function () {}); else if (domainWait && stale && !isOpen) refreshDomain().catch(function () {}); }
      box.addEventListener("pointerenter", prefetch); box.addEventListener("focus", prefetch);
      if (!cached) setTimeout(prefetch, 1500 + ((isFinite(myId) ? myId : 0) % 12) * 250);
    });
  }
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
  function start() {
    return Promise.resolve().then(begin).then(function () { box.disabled = false; markReady(); })
      .catch(function () {
        ctl.classList.add("shown");
        if (setup) { box.disabled = false; txt.textContent = "Set up this filter"; box.title = "Open Configure"; box.setAttribute("aria-label", "Set up this filter"); return; }
        box.disabled = true; box.classList.add("failed"); txt.textContent = L().missing; say(L().missing);
      });
  }
  tableau.extensions.initializeAsync({ configure: configure }).then(start, function () {
    box.disabled = true; box.classList.add("failed"); ctl.classList.add("shown"); txt.textContent = L().missing; say(L().missing);
  });
})();
