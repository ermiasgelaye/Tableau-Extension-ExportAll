(function () {
  "use strict";
  Cfg.start(function (s, dash, main) {
    function now(k, d) { return s[k] == null || s[k] === "" ? d : s[k]; }
    var el = Cfg.el, mode = Cfg.select([["filter", "A filter on a worksheet"], ["param", "A parameter"]], now("mode", "param") === "filter" ? "filter" : "param");
    main.appendChild(Cfg.row("What does it control?", mode));
    var fBox = el("div"), pBox = el("div");
    var label = Cfg.text(now("label", "")), touched = !!label.value && label.value !== now(now("mode", "param") === "filter" ? "field" : "param", "").trim();
    label.addEventListener("input", function () { touched = true; });
    var param = Cfg.picker(function (v) { if (!touched) label.value = v.trim(); note(); });
    param.fill(Cfg.names(dash.params.filter(function (p) { return /^(int|float)$/.test(p.dataType); })), now("param", ""));
    var paramRow = Cfg.row("Year parameter", param, "Only number parameters are shown. Give the parameter a range so the box can check the year."), range = Cfg.el("p", "help");
    paramRow.appendChild(range); pBox.appendChild(paramRow);
    function note() {
      var p = dash.param(param.get()), a = p && p.allowableValues;
      range.textContent = !p ? "" : a && a.minValue && a.maxValue ? "Range: " + Number(a.minValue.value) + " to " + Number(a.maxValue.value) + "."
        : "This parameter has no range: any 4-digit year is accepted, and the box can't be left empty.";
    }
    note();
    var blank = Cfg.select([["", "Nothing: a year is always needed"], ["min", "No limit, for a \u201cFrom\u201d box (uses the lowest year)"], ["max", "No limit, for a \u201cTo\u201d box (uses the highest year)"]], now("blank", ""));
    pBox.appendChild(Cfg.row("What does an empty box mean?", blank));

    var sheet = Cfg.picker(fields), field = Cfg.picker(function (v) { if (!touched) label.value = v.trim(); });
    sheet.fill(dash.sheetsWith(true), now("sheet", ""), { empty: "Any worksheet that has the filter", fixed: true });
    function fields(first) { field.fill(dash.fields(sheet.get(), true), first === true ? now("field", "") : field.get()); }
    fields(true);
    var part = Cfg.select([["from", "First year of a range (From)"], ["to", "Last year of a range (To)"], ["year", "One year only"]], now("part", "from"));
    var fieldRow = Cfg.row("Filter", field, "A year or date field already on a worksheet's Filters shelf. For From and To boxes, use a range filter (marked \u201crange\u201d) and add one box for each."), partRow = Cfg.row("What does the year set?", part, "An empty box means no limit.");
    [Cfg.row("Worksheet", sheet), fieldRow, partRow].forEach(function (x) { fBox.appendChild(x); });
    main.appendChild(fBox); main.appendChild(pBox);
    function swap() { var f = mode.value === "filter"; fBox.hidden = !f; pBox.hidden = f; }
    mode.addEventListener("change", swap); swap();
    var labelRow = Cfg.row("Name of the box", label, "Read out by screen readers. It isn't drawn in the box, so keep your own text above it.");
    var lang = Cfg.select([["en", "English"], ["fr", "French"]], now("lang", "en") === "fr" ? "fr" : "en"), two = Cfg.el("div", "two");
    two.appendChild(labelRow); two.appendChild(Cfg.row("Language", lang)); main.appendChild(two);
    return function () {
      var f = mode.value === "filter", ok = f ? fieldRow.error(field.get() ? "" : "Choose a filter.") : paramRow.error(param.get() ? "" : "Choose a parameter.");
      var list = dash.fields(sheet.get(), true).filter(function (x) { return x.v === field.get(); })[0];
      if (f) ok = partRow.error(list && !list.range && part.value !== "year" ? "This filter is a list of years, not a range. Choose \u201cOne year only\u201d, or make it a range filter in Tableau." : "") && ok;
      ok = labelRow.error(label.value.trim() ? "" : "Enter a name.") && ok;
      if (!ok) return null;
      var out = f ? { field: [now("field", ""), field.get()], sheet: [now("sheet", ""), sheet.get()], part: [now("part", "from"), part.value] }
                  : { param: [now("param", ""), param.get()], blank: [now("blank", ""), blank.value] };
      return Object.assign(out, { mode: [now("mode", "param"), mode.value], label: [now("label", ""), label.value.trim()],
               lang: [now("lang", "en"), lang.value] });
    };
  });
})();
