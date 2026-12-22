(function () {
  "use strict";
  Cfg.start(function (s, dash, main) {
    function now(k, d) { return s[k] == null || s[k] === "" ? d : s[k]; }
    var label = Cfg.text(now("label", "")), touched = !!label.value && label.value !== now("param", "").trim();
    label.addEventListener("input", function () { touched = true; });
    var param = Cfg.picker(function (v) { if (!touched) label.value = v.trim(); note(); });
    param.fill(Cfg.names(dash.params.filter(function (p) { return /^(int|float)$/.test(p.dataType); })), now("param", ""));
    var paramRow = Cfg.row("Year parameter", param, "Only number parameters are shown. Give the parameter a range so the box can check the year."), range = Cfg.el("p", "help");
    paramRow.appendChild(range); main.appendChild(paramRow);
    function note() {
      var p = dash.param(param.get()), a = p && p.allowableValues;
      range.textContent = !p ? "" : a && a.minValue && a.maxValue ? "Range: " + Number(a.minValue.value) + " to " + Number(a.maxValue.value) + "."
        : "This parameter has no range: any 4-digit year is accepted, and the box can't be left empty.";
    }
    note();
    var blank = Cfg.select([["", "Nothing: a year is always needed"], ["min", "No limit, for a \u201cFrom\u201d box (uses the lowest year)"], ["max", "No limit, for a \u201cTo\u201d box (uses the highest year)"]], now("blank", ""));
    main.appendChild(Cfg.row("What does an empty box mean?", blank));
    var labelRow = Cfg.row("Name of the box", label, "Read out by screen readers. It isn't drawn in the box, so keep your own text above it.");
    var lang = Cfg.select([["en", "English"], ["fr", "French"]], now("lang", "en") === "fr" ? "fr" : "en"), two = Cfg.el("div", "two");
    two.appendChild(labelRow); two.appendChild(Cfg.row("Language", lang)); main.appendChild(two);
    return function () {
      var ok = paramRow.error(param.get() ? "" : "Choose a parameter.");
      ok = labelRow.error(label.value.trim() ? "" : "Enter a name.") && ok;
      if (!ok) return null;
      return { param: [now("param", ""), param.get()], label: [now("label", ""), label.value.trim()],
               lang: [now("lang", "en"), lang.value], blank: [now("blank", ""), blank.value] };
    };
  });
})();
