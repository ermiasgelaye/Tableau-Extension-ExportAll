(function () {
  "use strict";
  Cfg.start(function (s, dash, main) {
    function now(k, d) { return s[k] == null || s[k] === "" ? d : s[k]; }
    var fresh = !now("field", "");
    var el = Cfg.el, mode = Cfg.select([["filter", "A filter on a worksheet"], ["param", "A parameter"]], now("mode", "filter") === "param" ? "param" : "filter");
    main.appendChild(Cfg.row("What does it control?", mode));

    // ---- worksheet filter
    var fBox = el("div"), sheet = Cfg.picker(fillFields), field = Cfg.picker(labelFrom), parent = Cfg.picker();
    sheet.fill(dash.sheetsWith, now("sheet", ""), { empty: "Any worksheet that has the filter", fixed: true });
    var fieldRow = Cfg.row("Filter", field, "Only fields already on a worksheet's Filters shelf are listed. If the filter applies to several worksheets, this dropdown changes all of them.");
    var parentRow = Cfg.row("Depends on another filter", parent, "For example Union under Employer: when the other filter changes, this one goes back to All.");
    var multi = Cfg.check("Readers can choose several values", now("multi", "0") === "1");
    var showAll = Cfg.check("Show an \u201cAll\u201d choice", now("showAll", "1") !== "0", "Without it, one value is always selected.");
    var relevant = Cfg.check("List only the values left by the other filters", now("domain", "relevant") !== "all");
    [Cfg.row("Worksheet", sheet), fieldRow, multi, showAll, relevant, parentRow].forEach(function (x) { fBox.appendChild(x); });
    function fillFields() {
      var list = dash.fields(sheet.get()), isParam = mode.value === "param";
      field.fill(list, isParam ? "" : field.ready ? field.get() : saved("filter"));
      parent.fill(list, parent.ready ? parent.get() : now("parentField", ""), { empty: "None" });
      field.ready = parent.ready = true;
    }

    // ---- parameter
    var pBox = el("div"), param = Cfg.picker(function (v) { fillValues(); labelFrom(v); }), all = Cfg.picker(), pParent = Cfg.picker(syncMap);
    var lists = Cfg.names(dash.params.filter(function (p) { return Cfg.values(p); }));
    var paramRow = Cfg.row("Parameter", param, "Only parameters with a list of values are shown.");
    var map = el("textarea"); map.spellcheck = false; map.value = now("parentMap", "");
    var mapRow = Cfg.row("Which values go with which", map, "JSON: each value of the other parameter, with the values to list here. Example: {\"Ontario\": [\"Toronto\", \"Ottawa\"]}");
    [paramRow, Cfg.row("Value that means \u201cAll\u201d", all, "Readers see this value as \u201cAll\u201d (\u201cTous\u201d in French).")].forEach(function (x) { pBox.appendChild(x); });
    param.fill(lists, saved("param"));
    var allNow = now("allValue", "All");
    function fillValues(first) {
      var v = Cfg.values(dash.param(param.get())) || [], has = function (x) { return v.some(function (i) { return i.v === x; }); };
      var keep = first || has(allNow) ? allNow : has("All") ? "All" : has("Tous") ? "Tous" : "All";
      all.fill(v, keep, { missing: " (not in this parameter: no \u201cAll\u201d choice is shown)", empty: "Default (All)" });
    }
    fillValues(true);
    pParent.fill(lists, now("parentParam", ""), { empty: "None" });
    var pParentRow = Cfg.row("Depends on another parameter", pParent, "For example Sub-industry under Industry: when the other one changes, this one goes back to All.");
    pBox.appendChild(pParentRow); pBox.appendChild(mapRow);
    function syncMap() { mapRow.hidden = !pParent.get(); }
    syncMap();

    main.appendChild(fBox); main.appendChild(pBox);
    function saved(m) { return (now("mode", "filter") === "param" ? "param" : "filter") === m ? now("field", "") : ""; }

    // ---- label and language
    var label = Cfg.text(now("label", "")), touched = !!label.value && label.value !== now("field", "").trim(), two = el("div", "two");
    label.addEventListener("input", function () { touched = true; });
    function labelFrom(v) { if (!touched) label.value = v.trim(); }
    var labelRow = Cfg.row("Name of the filter", label, "Read out by screen readers. It isn't drawn in the box, so keep your own text above it.");
    var lang = Cfg.select([["en", "English"], ["fr", "French"], ["", "From the report's name"]], fresh ? "en" : now("lang", ""));
    two.appendChild(labelRow); two.appendChild(Cfg.row("Language", lang)); main.appendChild(two);
    var min = Cfg.text(now("searchMin", "15")); min.inputMode = "numeric";
    var minRow = Cfg.row("Show the search box when there are more than this many values", min);
    main.appendChild(minRow);

    function swap() { var p = mode.value === "param"; fBox.hidden = p; pBox.hidden = !p; }
    fillFields(); swap(); mode.addEventListener("change", swap);

    return function () {
      var p = mode.value === "param", name = p ? param.get() : field.get(), ok = true, out = {};
      ok = (p ? paramRow : fieldRow).error(name ? "" : p ? "Choose a parameter." : "Choose a filter.") && ok;
      ok = labelRow.error(label.value.trim() ? "" : "Enter a name.") && ok;
      var m = min.value.trim(); ok = minRow.error(/^[1-9][0-9]*$/.test(m) ? "" : "Enter a whole number, 1 or more.") && ok;
      if (p && pParent.get()) {
        var good = !map.value.trim();
        try { var j = JSON.parse(map.value); good = good || (!!j && typeof j === "object" && !Array.isArray(j) && Object.keys(j).every(function (k) { return Array.isArray(j[k]); })); } catch (e) {}
        ok = mapRow.error(good ? "" : "This isn't in the form shown in the example.") && ok;
      }
      if (!ok) return null;
      out.mode = [now("mode", "filter"), mode.value];
      out.field = [now("field", ""), name];
      out.label = [now("label", ""), label.value.trim()];
      out.lang = [now("lang", ""), lang.value];
      out.searchMin = [now("searchMin", "15"), m];
      if (p) {
        out.allValue = [allNow, all.get() || "All"];
        out.parentParam = [now("parentParam", ""), pParent.get()];
        if (pParent.get()) out.parentMap = [now("parentMap", ""), map.value.trim()];
        // a parameter holds one value; "All" is counted as a choice only when the parameter has it
        if (now("mode", "filter") !== "param" || name !== now("field", "")) {
          out.multi = [now("multi", "0"), "0"];
          out.showAll = [now("showAll", "1"), (Cfg.values(dash.param(name)) || []).some(function (v) { return v.v === (all.get() || "All"); }) ? "1" : "0"];
        }
      } else {
        out.sheet = [now("sheet", ""), sheet.get()];
        out.multi = [now("multi", "0") === "1" ? "1" : "0", multi.input.checked ? "1" : "0"];
        out.showAll = [now("showAll", "1") === "0" ? "0" : "1", showAll.input.checked ? "1" : "0"];
        out.domain = [now("domain", "relevant") === "all" ? "all" : "relevant", relevant.input.checked ? "relevant" : "all"];
        out.parentField = [now("parentField", ""), parent.get()];
      }
      return out;
    };
  });
})();
