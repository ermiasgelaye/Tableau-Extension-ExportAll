(function () {
  "use strict";
  var p = document.getElementById("t");
  var NEWTAB = { en: "(opens in a new tab)", fr: "(s’ouvre dans un nouvel onglet)" };
  function get(k, d) {
    var v = tableau.extensions.settings.get(k);
    return (v === undefined || v === null) ? d : v;
  }
  function safeUrl(u) {
    try { var x = new URL(u); return (x.protocol === "https:" || x.protocol === "http:") ? x.href : ""; }
    catch (e) { return ""; }
  }
  function fit() {
    // Keep the text inside the zone: tighten line spacing first, never go below 16 pt.
    var lh = 1.4;
    p.style.lineHeight = lh; p.style.paddingTop = "";
    while (p.scrollHeight > window.innerHeight + 1 && lh > 1.1) { lh -= 0.05; p.style.lineHeight = lh.toFixed(2); }
    if (p.scrollHeight > window.innerHeight + 1) p.style.paddingTop = "0";
  }
  function render() {
    var lang = get("lang", "en") === "fr" ? "fr" : "en";
    document.documentElement.lang = lang;
    p.textContent = "";
    var before = get("before", ""), text = get("text", ""), after = get("after", ""), url = safeUrl(get("url", ""));
    document.title = (lang === "fr" ? "Lien : " : "Link: ") + (text || (lang === "fr" ? "lien" : "link"));
    if (before) p.appendChild(document.createTextNode(before));
    if (text) {
      var el;
      if (url) {
        el = document.createElement("a");
        el.href = url; el.target = "_blank"; el.rel = "noopener noreferrer";
        el.textContent = text;
        var s = document.createElement("span"); s.className = "sr-only"; s.textContent = " " + NEWTAB[lang];
        el.appendChild(s);
      } else { el = document.createTextNode(text); }
      p.appendChild(el);
    }
    if (after) p.appendChild(document.createTextNode(after));
    fit();
  }
  window.addEventListener("resize", fit);
  tableau.extensions.initializeAsync().then(function () {
    render();
    if (tableau.extensions.settings.addEventListener && tableau.TableauEventType && tableau.TableauEventType.SettingsChanged) {
      tableau.extensions.settings.addEventListener(tableau.TableauEventType.SettingsChanged, render);
    }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  }).catch(function (e) { if (window.console) console.warn("Link: Tableau did not start the extension", e); });
})();
