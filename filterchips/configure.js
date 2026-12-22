(function () {
  "use strict";
  Cfg.start(function (s, dash, main) {
    function now(k, d) { return s[k] == null || s[k] === "" ? d : s[k]; }
    var el = Cfg.el, defs; try { defs = JSON.parse(now("filters", "[]")); } catch (e) { defs = []; }
    if (!Array.isArray(defs)) defs = [];
    var before = JSON.stringify(defs), cards = [], box = el("div");
    var P = Cfg.names(dash.params), Y = Cfg.names(dash.params.filter(function (p) { return /^(int|float)$/.test(p.dataType); }));

    function card(d) {
      var c = { node: el("fieldset") }, lg = el("legend"); c.node.appendChild(lg);
      var type = Cfg.select([["filter", "A filter on a worksheet"], ["param", "A parameter"], ["years", "A pair of year parameters (from, to)"]], d.type || "filter");
      var label = Cfg.text(d.label), touched = !!d.label;
      label.addEventListener("input", function () { touched = true; title(); });
      function auto(v) { if (!touched) { label.value = v.trim(); title(); } }
      var sheet = Cfg.picker(function () { field.fill(dash.fields(sheet.get(), true), field.get()); }), field = Cfg.picker(auto);
      sheet.fill(dash.sheetsWith(true), d.sheet || "", { empty: "Any worksheet that has the filter", fixed: true });
      field.fill(dash.fields(d.sheet, true), d.field || "");
      var param = Cfg.picker(function (v) { fillAll(); auto(v); }), all = Cfg.picker(), allText = Cfg.text(d.all);
      param.fill(P, d.param || "");
      var from = Cfg.picker(auto), to = Cfg.picker(); from.fill(Y, d.from || ""); to.fill(Y, d.to || "");
      var rows = {
        label: Cfg.row("Name shown on the chip", label),
        sheet: Cfg.row("Worksheet", sheet), field: Cfg.row("Filter", field), param: Cfg.row("Parameter", param),
        all: Cfg.row("Value that means no filter", all, "No chip is shown while the parameter has this value."),
        allText: Cfg.row("Value that means no filter", allText, "No chip is shown while the parameter has this value. Leave it empty for a search box."),
        from: Cfg.row("From-year parameter", from), to: Cfg.row("To-year parameter", to, "The lowest and highest years of the two ranges mean no limit.")
      };
      var several = Cfg.check("It holds several values", !!d.multi, "Tick this for a text parameter set by a dropdown where readers can choose several values.");
      several.input.addEventListener("change", function () { if (several.input.checked && !allText.value) allText.value = "All"; });
      function isList() { return !!Cfg.values(dash.param(param.get())); }
      function fillAll(first) {
        var v = Cfg.values(dash.param(param.get())) || [], has = function (x) { return v.some(function (i) { return i.v === x; }); };
        all.fill(v, first && d.all ? d.all : has("All") ? "All" : has("Tous") ? "Tous" : "", { missing: " (not in this parameter)" }); show();
      }
      function show() {
        var t = type.value, l = isList();
        rows.sheet.hidden = rows.field.hidden = t !== "filter"; rows.param.hidden = t !== "param";
        rows.all.hidden = t !== "param" || !l; rows.allText.hidden = several.hidden = t !== "param" || l;
        rows.from.hidden = rows.to.hidden = t !== "years";
      }
      function title() { lg.textContent = (cards.indexOf(c) + 1) + ". " + (label.value.trim() || "New filter"); }
      c.title = title;
      c.node.appendChild(Cfg.row("Kind", type)); ["sheet", "field", "param", "all", "allText", "from", "to", "label"].forEach(function (k) { if (k === "allText") c.node.appendChild(several); c.node.appendChild(rows[k]); });
      type.addEventListener("change", show); fillAll(true);
      var tools = el("div", "tools");
      function tool(t, fn) { var b = el("button", "btn small", t); b.type = "button"; b.addEventListener("click", fn); tools.appendChild(b); return b; }
      c.up = tool("Move up", function () { move(c, -1); }); c.down = tool("Move down", function () { move(c, 1); });
      tool("Remove", function () { cards.splice(cards.indexOf(c), 1); layout(); add.focus(); });
      c.node.appendChild(tools);
      c.focus = function () { type.focus(); };
      c.get = function () {
        var t = type.value, o = {}, ok = true;
        function need(k, v, m) { ok = rows[k].error(v ? "" : m) && ok; }
        need("label", label.value.trim(), "Enter a name.");
        // keep anything else the entry holds; drop what belonged to another kind
        Object.keys(d).forEach(function (k) { if (["from", "to", "param", "all", "field", "sheet", "multi"].indexOf(k) < 0) o[k] = d[k]; });
        o.type = t; o.label = label.value.trim();
        if (t === "years") { o.from = from.get(); o.to = to.get(); need("from", o.from, "Choose a parameter."); need("to", o.to, "Choose a parameter."); }
        else if (t === "param") {
          o.param = param.get(); need("param", o.param, "Choose a parameter.");
          if (!isList() && several.input.checked) o.multi = true;
          o.all = isList() ? all.get() : allText.value;
          if (isList() && !d.all) need("all", o.all, "Choose the value that means no filter.");
        } else { o.field = field.get(); need("field", o.field, "Choose a filter."); o.sheet = sheet.get(); }
        return ok ? o : null;
      };
      return c;
    }
    function layout() {
      cards.forEach(function (c, i) { box.appendChild(c.node); c.title(); c.up.disabled = i === 0; c.down.disabled = i === cards.length - 1; });
      Array.prototype.slice.call(box.children).forEach(function (x) { if (!cards.some(function (c) { return c.node === x; })) box.removeChild(x); });
    }
    function move(c, by) {
      var i = cards.indexOf(c); cards.splice(i, 1); cards.splice(i + by, 0, c); layout();
      var b = by < 0 ? c.up : c.down; if (b.disabled) b = by < 0 ? c.down : c.up; b.focus();
    }

    var lang = Cfg.select([["en", "English"], ["fr", "French"]], now("lang", "en") === "fr" ? "fr" : "en");
    var look = Cfg.select([["", "Rounded chips"], ["ods", "Ontario Design System"]], now("look", "") === "ods" ? "ods" : "");
    var two = el("div", "two"); two.appendChild(Cfg.row("Language", lang)); two.appendChild(Cfg.row("Style", look)); main.appendChild(two);
    cards = defs.map(card); main.appendChild(box); layout();
    var add = el("button", "btn", "Add a filter"); add.type = "button"; main.appendChild(add);
    add.addEventListener("click", function () { var c = card({}); cards.push(c); layout(); c.focus(); });

    return function () {
      var list = cards.map(function (c) { return c.get(); });
      if (list.some(function (x) { return !x; })) return null;
      // same content = same setting, whatever the order of the keys
      var same = list.length === defs.length && list.every(function (o, i) {
        var d = defs[i]; return Object.keys(Object.assign({}, d, o)).every(function (k) { return (d[k] == null ? "" : d[k]) === (o[k] == null ? "" : o[k]); });
      });
      return { lang: [now("lang", "en"), lang.value], look: [now("look", ""), look.value],
               filters: [before, same ? before : list.length ? JSON.stringify(list) : ""] };
    };
  });
})();
