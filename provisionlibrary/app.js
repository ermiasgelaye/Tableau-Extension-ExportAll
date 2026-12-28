(function () {
  "use strict";
  function $(id) { return document.getElementById(id); }
  // Ontario Design System icons (@ongov/ontario-design-system-component-library 9.2.2)
  var ICON = {
    dl: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M19 12v7H5v-7H3v7c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2v-7h-2zm-6 .67l2.6-2.58 1.4 1.4-5 5-5-5 1.4-1.4 2.6 2.58V3h2v9.67z"/></svg>',
    ext: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M19 19H5V5h7V3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14c1.1 0 2-.9 2-2v-7h-2v7zM14 3v2h3.6l-9.83 9.83 1.4 1.4L19 6.4V10h2V3h-7z"/></svg>',
    // Ontario Design System alert icons
    ok: '<svg class="tick" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="#118847" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z"/><path fill="#fff" d="m5 12 5 5 8.58-8.58L17.17 7 10 14.17 6.4 10.6 5 12z"/></svg>',
    error: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="#cd0000" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z"/><path fill="#fff" d="M11 17h2v-2h-2v2zm0-4h2V7h-2v6z"/></svg>',
    informational: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="#1080a6" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z"/><path fill="#fff" d="M11 17h2v-6h-2v6zm0-8h2V7h-2v2z"/></svg>',
    chev: '<svg class="chev" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M7.4 8.6l4.6 4.58 4.6-4.58L18 10l-6 6-6-6 1.4-1.4z"/></svg>'
  };
  var T = {
    en: { title: "Provision library",
          lede: "Search and compare provisions from collective agreements by keyword, provision name, employer, union, agreement term and other. Results are grouped by agreement and include links to provisions and the full collective agreements. For definitions of unfamiliar terms, refer to the ",
          dict: "data dictionary", aiHead: "AI use and data coverage",
          ai1: "This tool uses artificial intelligence to extract information from collective agreements. Search results may contain errors or omissions. Results include only collective agreements that came into effect in 2018 or later. Verify the information in the original collective agreement. ",
          method: "Learn more about the methodology", ai2: "To report an issue or provide feedback, email ",
          filters: "Filters", cat: "Provision category", sub: "Provision subcategory", select: "Select",
          rid: "Relationship ID", ridHint: "Enter your relationship ID. You can find it using the ", ridLink: "Collective Agreements Interactive Search", ridErr: "Enter numbers only.",
          term: "Agreement term", termHint: "Enter a year or a range of years under Effective year, Expiry year or both.",
          eff: "Effective year", exp: "Expiry year", from: "From", to: "To",
          yrErr: function (a, b) { return "Enter a 4-digit year from " + a + " to " + b + "."; },
          yrOrder: "The From year must be the same as or before the To year.",
          ind: "Industry", indHint: "Select one industry or more. You can find the organization’s industry using the ", naics: "NAICS search tool", dot: ".",
          sector: "Sector", secHint: "You can select more than one.", more: "Show more", less: "Show less",
          apply: "Apply filters", freset: "Reset filters", applied: "Filters applied.", cleared: "Filters reset.",
          search: "Search", reset: "Reset search", optional: "(optional)", prov: "Provision",
          provHint: "Search by provision name, keyword, or quoted phrase.  AND/OR operators are not supported.",
          emp: "Employer", empHint: "Search by employer name", union: "Trade union", unionHint: "Search by union name",
          sugN: function (n) { return n === 1 ? "1 suggestion. Use the up and down arrow keys to choose it." : n + " suggestions. Use the up and down arrow keys to choose one."; },
          sugNone: "No suggestions.",
          empHintM: "You can enter the employer name or select it from dropdown.", unionHintM: "You can enter the union name or acronym or select it from dropdown.",
          pickEvery: "All", pickSearch: "Type to search", pickCleared: "All selected.",
          pickN: function (n, t) { return n + " selected: " + t; }, pickAll: function (q) { return "All names matching \u201c" + q + "\u201d"; },
          pickDone: "Done", pickLoad: "Loading the list.", pickNone: "No names match.", pickFail: "The list could not be loaded. Close it and open it again.",
          pickCount: function (n) { return n.toLocaleString("en-CA") + (n === 1 ? " name." : " names.") + " Use the up and down arrow keys, and Enter to select."; },
          pickOn: function (t, n) { return t + " selected. " + n + " selected in total."; }, pickOff: function (t, n) { return t + " removed. " + n + " selected in total."; },
          results: "Results", loading: "Loading results.", loadWord: "Loading", loadMore: "Still loading results. A search over many agreements can take longer.",
          sortBy: "Sort by", sorted: function (o) { return "Results sorted by: " + o + "."; },
          sorts: { newest: "Effective date (newest first)", oldest: "Effective date (oldest first)", expiry: "Expiry date (latest first)",
                   emp: "Employer (A to Z)", union: "Union (A to Z)" },
          showing: function (n) { return "Showing " + n.toLocaleString("en-CA") + " agreement(s)."; },
          showingParts: function (n) { return ["Showing ", n.toLocaleString("en-CA"), " agreement(s)."]; },
          none: "We couldn't find results that match your search and filters.",
          noTip: "Try removing one or more filters, checking your search terms, or searching a broader term.",
          tu: "Union", period: "Agreement period", rat: "Ratification date", ind1: "Industry", act: "Legislation act",
          showAll: function (n) { return "Show all (" + n.toLocaleString("en-CA") + ")"; }, fewer: "Show fewer",
          open: "Open collective agreement", newTab: " (opens in a new tab)", pages: "Results pages",
          prev: "Previous", next: "Next", pageOf: function (a, b) { return "Page " + a + " of " + b; },
          dl: "Download results (CSV)", dlPrep: "Preparing your file.", dlDone: "Your file has started downloading.",
          dlFail: "The download could not be completed. Please try again.", dlBig: "Too many provisions to download at once. Narrow your search, then try again.",
          dlTooBig: function (n, m) { return "Your search has " + n.toLocaleString("en-CA") + " provisions. You can download up to " + m.toLocaleString("en-CA") + " at a time. Narrow your search or add a filter, then try again."; },
          dlTier: { 2: "To keep this file within download limits, clauses of the same provision type on the same page of an agreement are combined in one cell.",
                    3: "To keep this file within download limits, clauses of the same provision type in an agreement are combined in one cell, with all their page numbers and a link to the first page." },
          dlToday: function (t, u) { return "Today is " + t + "." + (u ? " This data was last updated on " + u + "." : ""); },
          dlProg: function (a, b) { return "Preparing your file" + this.dlPct(b ? Math.min(100, Math.floor(a * 100 / b)) : 0, a) + "."; },
          dlMulti: "Your browser may ask you to allow multiple downloads. Allow them to download all files, or use the links below.",
          dlPartsDone: function (n) { return n.toLocaleString("en-CA") + " file(s) saved so far."; },
          dlWait: function (s) { return "Tableau is limiting requests right now. Pausing for " + s + " seconds, then continuing where it left off."; },
          dlOne: "Preparing your file", dlSome: "Preparing your files", dlFileOf: function (i, n) { return "Preparing file " + i + " of " + n; },
          dlYearFile: function (y, p) { return "Preparing " + y + ", part " + p; }, dlPct: function (n, k) { return " (" + n + "%" + (k ? ", " + k.toLocaleString("en-CA") + (k === 1 ? " provision" : " provisions") : "") + ")"; },
          dlFiles: function (n) { return n === 1 ? "1 file saved." : n.toLocaleString("en-CA") + " files saved."; },
          dlCancel: "Cancel download", dlCancelled: "Download cancelled.", dlComplete: "Download complete.", dlAlready: "Your download is already being prepared.",
          dlBusy: "Waiting for Tableau", dlBusyMore: "Your download continues by itself.", dlPick: ["Your results changed", "Choose a file to download."], dlTrouble: "There is a problem", dlAgain: "Your results changed. The download is starting again.",
          dlStopped: function (n) { return "The download stopped because Tableau is limiting requests. " + (n ? n.toLocaleString("en-CA") + " file(s) were saved. " : "") + "Please wait a few minutes, then try again."; },
          many: "Multiple", autoHint: "Results update each time you change a filter.",
          dlHead: "Download your results", dlIntro: "Download all matching provisions or select specific files by effective year.",
          dlAll: "Download all results (CSV)", dlAllow: ["Your browser may ask you to allow multiple downloads. If prompted, select ", "Allow", "."],
          dlYears: "Download by effective year", dlYearsHint: "Files are grouped by agreement effective year.", dlNoYear: "No effective year",
          dlCount: function (n) { return " (" + n.toLocaleString("en-CA") + (n === 1 ? " provision)" : " provisions)"); },
          dlPart: function (k) { return "Download part " + k; }, dlSize: function (t) { return " (CSV, " + t + ")"; }, dlSaved: function (t) { return " (CSV, " + t + ", downloaded)"; },
          dlRow: function (a, b) { return " (preparing: " + (b ? Math.min(100, Math.floor(a * 100 / b)) : 0) + "%)"; },
          dlDoneWord: "downloaded",
          dlMoreYears: function (n) { return "Show all years (" + n + ")"; }, dlFewYears: "Show fewer years",
          dlChanged: "The download stopped because the search or filters changed. Please start it again.", units: ["KiB", "MiB"],
          clause: "Clause text", link: "Provision link", file: "Provision_Search_Results" },
    fr: { title: "Bibliothèque de dispositions",
          lede: "Recherchez et comparez des dispositions de conventions collectives par mot-clé, nom de disposition, employeur, syndicat, durée de la convention et autres critères. Les résultats sont regroupés par convention et comprennent des liens vers les dispositions et les conventions collectives complètes. Pour la définition des termes moins connus, consultez le ",
          dict: "dictionnaire de données", aiHead: "Utilisation de l’IA et couverture des données",
          ai1: "Cet outil utilise l’intelligence artificielle pour extraire des renseignements des conventions collectives. Les résultats de recherche peuvent contenir des erreurs ou des omissions. Les résultats ne comprennent que les conventions collectives entrées en vigueur en 2018 ou après. Vérifiez les renseignements dans la convention collective originale. ",
          method: "En savoir plus sur la méthodologie", ai2: "Pour signaler un problème ou faire part de vos commentaires, écrivez à ",
          filters: "Filtres", cat: "Catégorie de disposition", sub: "Sous-catégorie de disposition", select: "Sélectionner",
          rid: "Numéro de relation", ridHint: "Entrez votre numéro de relation. Vous pouvez le trouver dans la ", ridLink: "recherche interactive des conventions collectives", ridErr: "Entrez des chiffres seulement.",
          term: "Durée de la convention", termHint: "Entrez une année ou une plage d’années sous Année d’entrée en vigueur, Année d’expiration ou les deux.",
          eff: "Année d’entrée en vigueur", exp: "Année d’expiration", from: "De", to: "À",
          yrErr: function (a, b) { return "Entrez une année à 4 chiffres de " + a + " à " + b + "."; },
          yrOrder: "L’année De doit être la même que l’année À ou la précéder.",
          ind: "Industrie", indHint: "Sélectionnez une ou plusieurs industries. Vous pouvez trouver l’industrie de l’organisation avec l’", naics: "outil de recherche du SCIAN", dot: ".",
          sector: "Secteur", secHint: "Vous pouvez en sélectionner plusieurs.", more: "Afficher plus", less: "Afficher moins",
          apply: "Appliquer les filtres", freset: "Réinitialiser les filtres", applied: "Filtres appliqués.", cleared: "Filtres réinitialisés.",
          search: "Rechercher", reset: "Réinitialiser la recherche", optional: "(facultatif)", prov: "Disposition",
          provHint: "Recherchez par nom de disposition, mot-clé ou expression entre guillemets. Les opérateurs ET/OU ne sont pas pris en charge.",
          emp: "Employeur", empHint: "Recherchez par nom d’employeur", union: "Syndicat", unionHint: "Recherchez par nom de syndicat",
          sugN: function (n) { return n === 1 ? "1 suggestion. Utilisez les flèches haut et bas pour la choisir." : n + " suggestions. Utilisez les flèches haut et bas pour en choisir une."; },
          sugNone: "Aucune suggestion.",
          empHintM: "Vous pouvez entrer le nom de l’employeur ou le sélectionner dans la liste déroulante.", unionHintM: "Vous pouvez entrer le nom ou le sigle du syndicat ou le sélectionner dans la liste déroulante.",
          pickEvery: "Tous", pickSearch: "Tapez pour chercher", pickCleared: "Tous sélectionnés.",
          pickN: function (n, t) { return n + " sélectionnés : " + t; }, pickAll: function (q) { return "Tous les noms correspondant à « " + q + " »"; },
          pickDone: "Terminé", pickLoad: "Chargement de la liste.", pickNone: "Aucun nom ne correspond.", pickFail: "La liste n’a pas pu être chargée. Fermez-la et ouvrez-la de nouveau.",
          pickCount: function (n) { return n.toLocaleString("fr-CA") + (n <= 1 ? " nom." : " noms.") + " Utilisez les flèches haut et bas, puis Entrée pour sélectionner."; },
          pickOn: function (t, n) { return t + " : sélectionné. Total : " + n + "."; }, pickOff: function (t, n) { return t + " : retiré. Total : " + n + "."; },
          results: "Résultats", loading: "Chargement des résultats.", loadWord: "Chargement", loadMore: "Les résultats sont toujours en cours de chargement. Une recherche dans de nombreuses conventions peut prendre plus de temps.",
          sortBy: "Trier par", sorted: function (o) { return "Résultats triés par : " + o + "."; },
          sorts: { newest: "Date d’entrée en vigueur (plus récente d’abord)", oldest: "Date d’entrée en vigueur (plus ancienne d’abord)",
                   expiry: "Date d’expiration (plus tardive d’abord)", emp: "Employeur (A à Z)", union: "Syndicat (A à Z)" },
          showing: function (n) { return n.toLocaleString("fr-CA") + " convention(s) affichée(s)."; },
          showingParts: function (n) { return ["", n.toLocaleString("fr-CA"), " convention(s) affichée(s)."]; },
          none: "Nous n’avons trouvé aucun résultat correspondant à votre recherche et à vos filtres.",
          noTip: "Essayez de retirer un ou plusieurs filtres, de vérifier vos termes de recherche ou de chercher un terme plus général.",
          tu: "Syndicat", period: "Durée de la convention", rat: "Date de ratification", ind1: "Industrie", act: "Loi",
          showAll: function (n) { return "Tout afficher (" + n.toLocaleString("fr-CA") + ")"; }, fewer: "Afficher moins",
          open: "Ouvrir la convention collective", newTab: " (s’ouvre dans un nouvel onglet)", pages: "Pages de résultats",
          prev: "Précédent", next: "Suivant", pageOf: function (a, b) { return "Page " + a + " de " + b; },
          dl: "Télécharger les résultats (CSV)", dlPrep: "Préparation de votre fichier.", dlDone: "Le téléchargement de votre fichier a commencé.",
          dlFail: "Le téléchargement n’a pas pu être effectué. Veuillez réessayer.", dlBig: "Trop de dispositions à télécharger. Précisez votre recherche.",
          dlTooBig: function (n, m) { return "Votre recherche compte " + n.toLocaleString("fr-CA") + " dispositions. Vous pouvez en télécharger jusqu’à " + m.toLocaleString("fr-CA") + " à la fois. Précisez votre recherche ou ajoutez un filtre, puis réessayez."; },
          dlTier: { 2: "Pour respecter les limites de téléchargement, les clauses d’un même type de disposition sur une même page d’une convention sont regroupées dans une seule cellule.",
                    3: "Pour respecter les limites de téléchargement, les clauses d’un même type de disposition dans une convention sont regroupées dans une seule cellule, avec tous leurs numéros de page et un lien vers la première page." },
          dlToday: function (t, u) { return "Nous sommes le " + t + "." + (u ? " Ces données ont été mises à jour le " + u + "." : ""); },
          dlProg: function (a, b) { return "Préparation de votre fichier" + this.dlPct(b ? Math.min(100, Math.floor(a * 100 / b)) : 0, a) + "."; },
          dlMulti: "Votre navigateur pourrait vous demander d’autoriser plusieurs téléchargements. Autorisez-les pour télécharger tous les fichiers, ou utilisez les liens ci-dessous.",
          dlPartsDone: function (n) { return n.toLocaleString("fr-CA") + " fichier(s) enregistré(s) jusqu’ici."; },
          dlWait: function (s) { return "Tableau limite les requêtes en ce moment. Pause de " + s + " secondes, puis reprise là où le téléchargement s’est arrêté."; },
          dlOne: "Préparation du fichier", dlSome: "Préparation des fichiers", dlFileOf: function (i, n) { return "Préparation du fichier " + i + " sur " + n; },
          dlYearFile: function (y, p) { return "Préparation : " + y + ", partie " + p; }, dlPct: function (n, k) { return " (" + n + " %" + (k ? ", " + k.toLocaleString("fr-CA") + (k <= 1 ? " disposition" : " dispositions") : "") + ")"; },
          dlFiles: function (n) { return n < 2 ? n + " fichier enregistré." : n.toLocaleString("fr-CA") + " fichiers enregistrés."; },
          dlCancel: "Annuler le téléchargement", dlCancelled: "Téléchargement annulé.", dlComplete: "Téléchargement terminé.", dlAlready: "Votre téléchargement est déjà en préparation.",
          dlBusy: "En attente de Tableau", dlBusyMore: "Le téléchargement continue tout seul.", dlPick: ["Vos résultats ont changé", "Choisissez un fichier à télécharger."], dlTrouble: "Il y a un problème", dlAgain: "Vos résultats ont changé. Le téléchargement recommence.",
          dlStopped: function (n) { return "Le téléchargement s’est arrêté, car Tableau limite les requêtes. " + (n ? n.toLocaleString("fr-CA") + " fichier(s) ont été enregistrés. " : "") + "Attendez quelques minutes, puis réessayez."; },
          many: "Plusieurs", autoHint: "Les résultats sont mis à jour chaque fois que vous modifiez un filtre.",
          dlHead: "Télécharger vos résultats", dlIntro: "Téléchargez toutes les dispositions correspondantes ou choisissez des fichiers par année d’entrée en vigueur.",
          dlAll: "Télécharger tous les résultats (CSV)", dlAllow: ["Votre navigateur pourrait vous demander d’autoriser plusieurs téléchargements. Dans ce cas, sélectionnez ", "Autoriser", "."],
          dlYears: "Télécharger par année d’entrée en vigueur", dlYearsHint: "Les fichiers sont regroupés par année d’entrée en vigueur de la convention.", dlNoYear: "Sans année d’entrée en vigueur",
          dlCount: function (n) { return " (" + n.toLocaleString("fr-CA") + (n <= 1 ? " disposition)" : " dispositions)"); },
          dlPart: function (k) { return "Télécharger la partie " + k; }, dlSize: function (t) { return " (CSV, " + t + ")"; }, dlSaved: function (t) { return " (CSV, " + t + ", téléchargé)"; },
          dlRow: function (a, b) { return " (préparation : " + (b ? Math.min(100, Math.floor(a * 100 / b)) : 0) + " %)"; },
          dlDoneWord: "téléchargé",
          dlMoreYears: function (n) { return "Afficher toutes les années (" + n + ")"; }, dlFewYears: "Afficher moins d’années",
          dlChanged: "Le téléchargement s’est arrêté, car la recherche ou les filtres ont changé. Veuillez le relancer.", units: ["Kio", "Mio"],
          clause: "Texte de la clause", link: "Lien vers la disposition", file: "Resultats_recherche_dispositions" }
  };
  var L = T.en, lang = "en", dash = null, E = null;
  // Filter lists (Provision type, category, industry, sector) only change when the data source refreshes
  // (weekly, Sunday 3 AM). They are kept in the browser until the next Sunday 5 AM, or for one day at most,
  // so repeat visits skip the queries over every provision row. Empty lists are never kept.
  function keepUntil() {
    var now = new Date(), d = new Date(now.getTime());
    d.setHours(5, 0, 0, 0); d.setDate(d.getDate() + (7 - now.getDay()) % 7);
    if (d <= now) d.setDate(d.getDate() + 7);
    return Math.min(d.getTime(), now.getTime() + 864e5);
  }
  function kept(k) {
    try { var o = JSON.parse(window.localStorage.getItem("provisionlibrary:" + k)); if (o && o.until > Date.now()) return o.v; } catch (e) {}
    return null;
  }
  function keep(k, v) {
    try { window.localStorage.setItem("provisionlibrary:" + k, JSON.stringify({ until: keepUntil(), v: v })); } catch (e) {}
  }
  function setting(k, d) { var v = tableau.extensions.settings.get(k); return (v == null || v === "") ? d : v; }
  function say(m) { var s = $("status"); s.textContent = ""; setTimeout(function () { s.textContent = m; }, 60); }
  function fitWidth() { document.body.classList.toggle("narrow", window.innerWidth < 560); }
  window.addEventListener("resize", fitWidth);
  // Setting edge (px): room at the right when the dashboard is narrower than designed, because a visible scroll bar
  // covers that part of the page there. Not on phones.
  function fitEdge() {
    var w = window.innerWidth;
    document.body.style.boxSizing = "border-box"; document.body.style.paddingRight = w > 478 && w < 734 ? parseInt(setting("edge", "0"), 10) + "px" : "";
  }
  // When someone last used the report, in any of its panels, for quiet() below. The panels tell each other.
  var used = { act: 0, move: 0 };
  function watchUse() {
    var ch = window.BroadcastChannel ? new BroadcastChannel("provision-report-use") : null, sent = { act: 0, move: 0 };
    if (ch) ch.onmessage = function (e) { if (e.data in used) used[e.data] = Date.now(); };
    function note(k) { return function () { var t = Date.now(); used[k] = t; if (ch && t - sent[k] > 150) { sent[k] = t; ch.postMessage(k); } }; }
    ["wheel", "touchstart", "touchmove", "pointerdown", "keydown"].forEach(function (n) { window.addEventListener(n, note("act"), { passive: true, capture: true }); });
    window.addEventListener("mousemove", note("move"), { passive: true, capture: true });
  }
  // All parameters in one request. Everything asked for in the same moment shares it; later calls read again.
  var asking = null;
  function allParams() {
    if (!asking) asking = Promise.resolve().then(function () { asking = null; return dash.getParametersAsync(); });
    return asking;
  }
  function param(name) {
    if (!dash.getParametersAsync) return dash.findParameterAsync(name).catch(function () { return null; });
    return allParams().then(function (ps) { return ps.filter(function (p) { return p.name === name; })[0] || null; }).catch(function () { return null; });
  }
  // Tableau answers extension requests one at a time, about 60 to 100 ms each, for all panels together. On the Provision
  // library the results are what people wait for, so the other panels hold their first requests until the results panel says
  // it has its own answers, or for 2.5 seconds at most. Other reports have no "Provisions data" sheet: nothing waits there.
  function afterResults() {
    var sheets = tableau.extensions.dashboardContent.dashboard.worksheets;
    if (!window.BroadcastChannel || !sheets.some(function (w) { return w.name === "Provisions data"; })) return Promise.resolve();
    return new Promise(function (ok) {
      var ch = new BroadcastChannel("provision-report-first"), t = setTimeout(go, 2500);
      function go() { clearTimeout(t); ch.close(); ok(); }
      ch.onmessage = go;
    });
  }
  // The results panel's side of afterResults(). Said a few times, for a panel that opens late.
  function resultsRead() {
    if (R.said || !window.BroadcastChannel) return; R.said = true;
    var ch = new BroadcastChannel("provision-report-first");
    [0, 300, 700, 1500, 3000].forEach(function (ms) { setTimeout(function () { ch.postMessage("read"); if (ms === 3000) ch.close(); }, ms); });
  }
  function pval(p) { return p ? String(p.currentValue.value == null ? "" : p.currentValue.value) : ""; }
  function onParams(names, fn) {
    names.forEach(function (n) { param(n).then(function (p) { if (p) p.addEventListener(E.ParameterChanged, fn); }); });
  }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function linkTo(href, text) {
    var a = el("a"); a.href = href; a.target = "_blank"; a.rel = "noopener"; a.textContent = text;
    a.appendChild(el("span", "sr-only", L.newTab)); return a;
  }
  // alphabetical, ignoring case and accents, numbers in number order ("Page 2" before "Page 10")
  function abc(a, b) { return String(a).localeCompare(String(b), lang === "fr" ? "fr-CA" : "en-CA", { sensitivity: "base", numeric: true }); }
  function sheetNamed(n) { return dash.worksheets.filter(function (w) { return w.name === n; })[0]; }

  // ======================================================== mode "intro"
  // Page title, what the tool does, and the "AI use and data coverage" alert. Links come from settings
  // (dictUrl, methodUrl, email); a link without an address is shown as plain text, never as a dead link.
  function initIntro() {
    function addText(node, text) { node.appendChild(document.createTextNode(text)); }
    function addLink(node, url, text) { if (isUrl(url)) node.appendChild(linkTo(url, text)); else addText(node, text); }
    $("ih").textContent = setting("title", L.title);
    var lede = $("lede"); addText(lede, L.lede); addLink(lede, setting("dictUrl", ""), L.dict); addText(lede, ".");
    $("ah").textContent = L.aiHead;
    var a1 = $("a1"); addText(a1, L.ai1); addLink(a1, setting("methodUrl", ""), L.method); addText(a1, ".");
    var a2 = $("a2"), mail = setting("email", "drs.infoservices@ontario.ca"), m = el("a", "", mail);
    m.href = "mailto:" + mail; m.target = "_blank"; m.rel = "noopener";
    addText(a2, L.ai2); a2.appendChild(m); addText(a2, ".");
    $("intro").hidden = false;
  }

  // ======================================================== mode "filters"
  // Setting autoApply = "1": no Apply / Reset buttons, each change is applied by itself (only what changed is sent
  // to Tableau). indList = "dropdown": Industry is a closed box that opens a list of checkboxes. showSector = "0":
  // no Sector filter. Without these settings the panel works with its buttons as before.
  function initFilters() {
    document.body.classList.add("mode-filters");
    var S = sheetNamed(setting("sheet", "Agreements data")) || dash.worksheets[0];
    var F = { cat: setting("catField", "Provision category"), sub: setting("subField", "Provision subcategory"),
              type: setting("typeField", "Provision type"), ind: setting("indField", "Industry"), sec: setting("secField", "Sector") };
    var P = { rid: setting("ridParam", "Relationship ID"), ef: setting("effFrom", "Effective year from"), et: setting("effTo", "Effective year to"),
              xf: setting("expFrom", "Expiry year from"), xt: setting("expTo", "Expiry year to") };
    var SHOW = parseInt(setting("showFirst", "5"), 10) || 5;
    var auto = setting("autoApply", "0") === "1", drop = setting("indList", "") === "dropdown", noSec = setting("showSector", "1") === "0";
    var was = {}, dirty = false, again = false, wait = null, paintInd = function () {};
    $("fh").textContent = L.filters; $("lcat").textContent = L.cat; $("lsub").textContent = L.sub;
    $("lrid").textContent = L.rid; $("hrid").textContent = L.ridHint;
    $("hrid").appendChild(linkTo(setting("ridUrl", "https://www.lrg.labour.gov.on.ca/data-collective-agreements-search"), L.ridLink));
    $("hrid").appendChild(document.createTextNode(L.dot));
    $("lterm").textContent = L.term; $("hterm").textContent = L.termHint;
    $("leff").textContent = L.eff; $("lexp").textContent = L.exp;
    ["lef", "lxf"].forEach(function (i) { $(i).textContent = L.from; }); ["let", "lxt"].forEach(function (i) { $(i).textContent = L.to; });
    $("ef").setAttribute("aria-label", L.eff + ", " + L.from); $("et").setAttribute("aria-label", L.eff + ", " + L.to);
    $("xf").setAttribute("aria-label", L.exp + ", " + L.from); $("xt").setAttribute("aria-label", L.exp + ", " + L.to);
    $("lind").textContent = L.ind; $("hind").textContent = L.indHint;
    $("hind").appendChild(linkTo(setting("naicsUrl", "https://www23.statcan.gc.ca/imdb/p3VD.pl?Function=getVD&TVD=1369825"), L.naics));
    $("hind").appendChild(document.createTextNode(L.dot));
    $("lsec").textContent = L.sector; $("hsec").textContent = L.secHint;
    $("apply").textContent = setting("applyLabel", L.apply); $("freset").textContent = L.freset;
    $("filters").hidden = false;
    if (auto) { document.querySelector(".acts").hidden = true; $("auto").textContent = L.autoHint; $("auto").hidden = false; }
    if (noSec) $("sct").closest(".sec").hidden = true;
    if (drop) paintInd = indDropdown();

    var pairs = [], params = {}, open = false, doms = null, busy = false, filled = false;   // filled: the boxes show what Tableau has
    function opt(sel, values, cur) {
      sel.textContent = "";
      var o = el("option", "", L.select); o.value = ""; sel.appendChild(o);
      values.forEach(function (v) { var x = el("option", "", v); x.value = v; sel.appendChild(x); });
      sel.value = values.indexOf(cur) >= 0 ? cur : "";
    }
    // autoApply: rebuild a dropdown only when its list or its value differs, so one that is open or in use isn't disturbed
    function same(sel, values, cur) {
      var now = Array.prototype.slice.call(sel.options, 1).map(function (o) { return o.value; });
      if (!auto || now.join("\u0001") !== values.join("\u0001") || !sel.options.length) { opt(sel, values, cur); return; }
      var v = values.indexOf(cur) >= 0 ? cur : ""; if (sel.value !== v) sel.value = v;
    }
    function subsFor(cat) {
      var out = [];
      pairs.forEach(function (p) { if ((!cat || p[0] === cat) && out.indexOf(p[1]) < 0) out.push(p[1]); });
      return out.sort(abc);
    }
    function checks(ul, name, values, chosen) {
      ul.textContent = "";
      values.forEach(function (v, i) {
        var li = el("li"), id = name + i, c = el("input"); c.type = "checkbox"; c.id = id; c.value = v; c.checked = chosen.indexOf(v) >= 0;
        var lb = el("label", "", v); lb.htmlFor = id; li.appendChild(c); li.appendChild(lb); ul.appendChild(li);
      });
    }
    function picked(ul) { return Array.prototype.filter.call(ul.querySelectorAll("input"), function (c) { return c.checked; }).map(function (c) { return c.value; }); }
    function moreBtn() {
      if (drop) { paintInd(); return; }
      var n = $("ind").children.length, b = $("mind");
      b.hidden = n <= SHOW; b.textContent = open ? L.less : L.more; b.insertAdjacentHTML("afterbegin", ICON.chev); b.setAttribute("aria-expanded", String(open));
      Array.prototype.forEach.call($("ind").children, function (li, i) { li.hidden = !open && i >= SHOW && !li.querySelector("input").checked; });
    }
    $("mind").addEventListener("click", function () { open = !open; moreBtn(); });
    $("cat").addEventListener("change", function () { opt($("sub"), subsFor($("cat").value), $("sub").value); });
    // Industry as a closed box ("Select", the one chosen, or "Multiple") over the same list of checkboxes
    function indDropdown() {
      var ul = $("ind"), wrap = el("div", "cbx idd"), box = el("button", "mbox"), txt = el("span", "tx"), panel = el("div", "mpanel ipanel");
      ul.parentNode.insertBefore(wrap, ul); panel.appendChild(ul); box.appendChild(txt); wrap.appendChild(box); wrap.appendChild(panel);
      box.type = "button"; box.id = "indb"; panel.id = "indp"; panel.hidden = true; $("mind").hidden = true;
      box.setAttribute("aria-expanded", "false"); box.setAttribute("aria-controls", "indp"); box.setAttribute("aria-describedby", "hind");
      function close(back) { if (panel.hidden) return; panel.hidden = true; box.setAttribute("aria-expanded", "false"); if (back) box.focus(); }
      function place() {
        var r = box.getBoundingClientRect(), below = window.innerHeight - r.bottom - 12, above = r.top - 12, up = below < 240 && above > below;
        panel.classList.toggle("up", up); panel.style.maxHeight = Math.max(160, Math.min(480, up ? above : below)) + "px";
      }
      box.addEventListener("click", function () { if (panel.hidden) { panel.hidden = false; box.setAttribute("aria-expanded", "true"); place(); } else close(); });
      wrap.addEventListener("keydown", function (e) {
        if (e.key === "Escape" || e.key === "Esc") { e.preventDefault(); close(true); return; }
        var d = e.key === "ArrowDown" || e.key === "Down" ? 1 : e.key === "ArrowUp" || e.key === "Up" ? -1 : 0; if (!d) return;
        e.preventDefault(); if (panel.hidden) box.click();
        var cs = Array.prototype.slice.call(ul.querySelectorAll("input")), i = cs.indexOf(document.activeElement) + d;
        if (cs.length) cs[i < 0 ? cs.length - 1 : i >= cs.length ? 0 : i].focus();
      });
      document.addEventListener("mousedown", function (e) { if (!wrap.contains(e.target)) close(); });
      wrap.addEventListener("focusout", function () { setTimeout(function () { if (document.hasFocus() && !wrap.contains(document.activeElement) && document.activeElement !== document.body) close(); }, 0); });
      window.addEventListener("blur", function () { setTimeout(function () { if (!document.hasFocus()) close(); }, 150); });
      window.addEventListener("resize", function () { if (!panel.hidden) place(); });
      function paint() {
        var t = picked(ul); txt.textContent = !t.length ? L.select : t.length > 1 ? L.many : t[0];
        box.title = t.join("; "); box.setAttribute("aria-label", L.ind + ": " + (t.join("; ") || L.select));
      }
      ul.addEventListener("change", paint);
      return paint;
    }

    function domain(fs, field) {
      var f = fs.filter(function (x) { return x.fieldName === field; })[0];
      if (!f) return Promise.resolve([]);
      return f.getDomainAsync(tableau.FilterDomainType.Database).then(function (d) {
        return d.values.map(function (v) { return v.formattedValue; }).filter(function (v) { return v && v !== "Null"; }).sort(abc);
      }).catch(function () { return []; });
    }
    function applied(fs, field) {
      var f = fs.filter(function (x) { return x.fieldName === field; })[0];
      return (!f || f.isAllSelected || f.isExcludeMode) ? [] : (f.appliedValues || []).map(function (v) { return v.formattedValue; });
    }
    function read() {
      return Promise.all([S.getFiltersAsync(), Promise.all(Object.keys(P).map(function (k) { return param(P[k]); }))]).then(function (r) {
        var fs = r[0]; Object.keys(P).forEach(function (k, i) { params[k] = r[1][i]; });
        var key = "lists:" + [F.type, F.cat, F.ind, F.sec].join("|"), hit = doms ? null : kept(key);
        var dp = doms ? Promise.resolve(doms) : (hit ? Promise.resolve(hit) : Promise.all([domain(fs, F.type), domain(fs, F.cat), domain(fs, F.ind), domain(fs, F.sec)]).then(function (d) {
          if (d[0].length && d[2].length && d[3].length) { keep(key, d); keep("types:" + F.type, d[0]); }
          return d;
        })).then(function (d) {
          pairs = d[0].map(function (t) { var i = t.indexOf(" - "); return i < 0 ? [t, "General"] : [t.slice(0, i).trim(), t.slice(i + 3).trim()]; });
          var cats = d[1]; if (!cats.length) pairs.forEach(function (p) { if (cats.indexOf(p[0]) < 0) cats.push(p[0]); });
          doms = { cats: cats.sort(abc), ind: d[2], sec: d[3] };
          return doms;
        });
        return dp.then(function (dm) {
          var early = !filled; filled = true;   // something typed before the first answer stays, and is sent after it
          if (!early && auto && (dirty || busy)) return;   // a newer change made here is on its way: keep what the person chose
          var cat = applied(fs, F.cat)[0] || "", sub = applied(fs, F.sub)[0] || "";
          was = {}; [F.cat, F.sub, F.ind, F.sec].forEach(function (f) { was[f] = applied(fs, f).slice().sort().join("\u0001"); });
          same($("cat"), dm.cats, cat); same($("sub"), subsFor(cat), sub);
          // repaint the list only when it differs, so the checkbox in use keeps its focus
          if (!(drop || auto) || $("ind").children.length !== dm.ind.length || picked($("ind")).sort().join("\u0001") !== was[F.ind]) checks($("ind"), "i", dm.ind, applied(fs, F.ind));
          moreBtn();
          if (!auto || $("sct").children.length !== dm.sec.length || picked($("sct")).sort().join("\u0001") !== was[F.sec]) checks($("sct"), "s", dm.sec, applied(fs, F.sec));
          function bad(b) { return auto && b.getAttribute("aria-invalid") === "true"; }   // leave a mistake on screen to be fixed
          function typed(b) { return early && b.value.trim() !== ""; }
          if (document.activeElement !== $("rid") && !bad($("rid")) && !typed($("rid"))) $("rid").value = pval(params.rid);
          [["ef", 0], ["et", 1], ["xf", 0], ["xt", 1]].forEach(function (k) {
            var p = params[k[0]], box = $(k[0]); if (!p || (document.activeElement === box && !early) || bad(box) || typed(box)) return;
            var v = Number(pval(p)); box.value = v === bounds(p)[k[1]] ? "" : String(v);
          });
        });
      });
    }
    function bounds(p) { var av = p && p.allowableValues; return [av && av.minValue ? Number(av.minValue.value) : 1900, av && av.maxValue ? Number(av.maxValue.value) : 2100]; }
    function yearVals() {
      var out = {}, bad = null;
      [["ef", 0], ["et", 1], ["xf", 0], ["xt", 1]].forEach(function (k) {
        var box = $(k[0]), b = bounds(params[k[0]]), t = box.value.trim();
        box.removeAttribute("aria-invalid");
        if (!t) { out[k[0]] = b[k[1]]; return; }
        var n = /^\d{4}$/.test(t) ? Number(t) : NaN;
        if (!(n >= b[0] && n <= b[1])) { box.setAttribute("aria-invalid", "true"); if (!bad) bad = { msg: L.yrErr(b[0], b[1]), box: box }; return; }
        out[k[0]] = n;
      });
      if (!bad && (out.ef > out.et || out.xf > out.xt)) {
        var pr = out.ef > out.et ? ["ef", "et"] : ["xf", "xt"];
        pr.forEach(function (k) { $(k).setAttribute("aria-invalid", "true"); });
        bad = { msg: L.yrOrder, box: $(pr[0]) };
      }
      return { v: out, bad: bad };
    }
    var primed = false;
    function apply(vals, filt) {
      busy = true;
      var jobs = [];
      function setF(field, list) {
        if (auto) {
          var k = (list || []).slice().sort().join("\u0001");
          if (was[field] === k) return;
          was[field] = k;
        }
        jobs.push((list && list.length ? S.applyFilterAsync(field, list, tableau.FilterUpdateType.Replace) : S.clearFilterAsync(field)).catch(function () {}));
      }
      if (auto && !primed) {   // see prime(): one filter that is clear and stays clear goes first
        var stay = [[F.sec, filt.sec], [F.sub, filt.sub], [F.cat, filt.cat], [F.ind, filt.ind]].filter(function (x) { return was[x[0]] === "" && !(x[1] && x[1].length); })[0];
        primed = true; if (stay) jobs.push(S.clearFilterAsync(stay[0]).catch(function () {}));
      }
      setF(F.cat, filt.cat ? [filt.cat] : []); setF(F.sub, filt.sub ? [filt.sub] : []); setF(F.ind, filt.ind); setF(F.sec, filt.sec);
      Object.keys(vals).forEach(function (k) {
        var p = params[k]; if (p && pval(p) !== String(vals[k])) jobs.push(p.changeValueAsync(vals[k]).catch(function () {}));
      });
      return Promise.all(jobs).then(function () { busy = false; }, function () { busy = false; });
    }
    var opened = Date.now();
    // autoApply: send what is valid, show a message for what is not, and never move the person's focus
    function run() {
      wait = null;
      if (!filled && Date.now() - opened < 15000) { wait = setTimeout(run, 200); return; }   // the other boxes are not known yet
      if (busy) { again = true; return; }
      var v = {}, y = yearVals(), rid = $("rid").value.trim(), ok = !rid || /^\d+$/.test(rid);
      $("eyr").textContent = y.bad ? y.bad.msg : ""; if (!y.bad) v = y.v;
      if (ok) { $("rid").removeAttribute("aria-invalid"); v.rid = rid; } else $("rid").setAttribute("aria-invalid", "true");
      $("erid").textContent = ok ? "" : L.ridErr;
      dirty = false;
      apply(v, { cat: $("cat").value, sub: $("sub").value, ind: picked($("ind")), sec: picked($("sct")) }).then(function () {
        if (again) { again = false; run(); } else if (!y.bad && ok) say(L.applied);
      });
    }
    // checkboxes wait a little longer, so ticking several in a row makes one request
    function changed(ms) { dirty = true; clearTimeout(wait); wait = setTimeout(run, ms); }
    if (auto) $("filters").addEventListener("change", function (e) { changed(e.target.type === "checkbox" ? 700 : 50); });
    $("filters").addEventListener("submit", function (e) {
      e.preventDefault();
      if (auto) { changed(50); return; }
      var rid = $("rid").value.trim();
      if (rid && !/^\d+$/.test(rid)) { $("rid").setAttribute("aria-invalid", "true"); $("erid").textContent = L.ridErr; $("rid").focus(); return; }
      $("rid").removeAttribute("aria-invalid"); $("erid").textContent = "";
      var y = yearVals();
      if (y.bad) { $("eyr").textContent = y.bad.msg; y.bad.box.focus(); return; }
      $("eyr").textContent = "";
      var v = y.v; v.rid = rid;
      apply(v, { cat: $("cat").value, sub: $("sub").value, ind: picked($("ind")), sec: picked($("sct")) }).then(function () { say(L.applied); });
    });
    $("freset").addEventListener("click", function () {
      var v = { rid: "" };
      ["ef", "xf"].forEach(function (k) { v[k] = bounds(params[k])[0]; }); ["et", "xt"].forEach(function (k) { v[k] = bounds(params[k])[1]; });
      $("eyr").textContent = ""; $("erid").textContent = "";
      ["rid", "ef", "et", "xf", "xt"].forEach(function (k) { $(k).removeAttribute("aria-invalid"); });
      apply(v, { cat: "", sub: "", ind: [], sec: [] }).then(read).then(function () { say(L.cleared); });
    });
    // follow changes made elsewhere (chips, Reset filters in the Applied filters row)
    var t = null;
    function soon() { if (busy) return; clearTimeout(t); t = setTimeout(function () { read().catch(function () {}); }, 300); }
    S.addEventListener(E.FilterChanged, soon);
    afterResults().then(function () {
      onParams(Object.keys(P).map(function (k) { return P[k]; }), soon);
      read().catch(function () {});
    });
  }

  // ======================================================== mode "search"
  // Setting multi = "1" (workbook must support it, see pickers below) makes Employer and Trade union dropdowns
  // that take several values. Without it all three are single text boxes with suggestions.
  // Setting filterBoxes = "1" leaves an empty 48px space for Employer and Trade union instead, for filterselect
  // extensions placed over it in the dashboard. Those work on the workbook's filters (empField, unionField on
  // agreementsSheet) and apply by themselves; here only Reset search touches them.
  // Setting boxAt keeps those spaces where the dashboard's boxes are when the zone gets narrower and a hint wraps, or
  // wider. "660:337,483;770:414,585" = in a zone 660px high the first space starts at 337px and the second at 483px; in
  // one 770px high at 414 and 585. The distances between the lines above a space give or take the difference.
  function placeBoxes(at) {
    var sets = at.split(";").map(function (t) { var k = t.split(":"); return { h: +k[0], y: k[1].split(",").map(Number) }; });
    var spaces = Array.prototype.slice.call(document.querySelectorAll("#search .cbx:empty"));
    var hr = document.querySelector("#search .hr"), flds = spaces.map(function (x) { return x.closest(".fld"); });
    function give(els, d) {   // els: [element, side, smallest]; d > 0 adds to the first one, d < 0 takes from each in proportion
      var have = els.map(function (e) { return parseFloat(getComputedStyle(e[0])[e[1]]) || 0; });
      var room = have.reduce(function (n, v, i) { return n + Math.max(0, v - els[i][2]); }, 0);
      els.forEach(function (e, i) {
        var v = d > 0 ? (i ? 0 : d) : room ? Math.max(d, -room) * Math.max(0, have[i] - e[2]) / room : 0;
        if (v) e[0].style[e[1]] = have[i] + v + "px";
      });
    }
    function place() {
      var all = document.querySelectorAll("#search .hr, #search h2, #search .fld, #search .h5, #search .hint");
      Array.prototype.forEach.call(all, function (e) { e.style.marginTop = e.style.marginBottom = ""; e.style.minHeight = "0"; });
      var set = sets.reduce(function (a, b) { return Math.abs(b.h - window.innerHeight) < Math.abs(a.h - window.innerHeight) ? b : a; });
      spaces.forEach(function (x, i) {
        var d = set.y[i] - x.getBoundingClientRect().top - window.pageYOffset, f = flds[i], prev = f.previousElementSibling;
        if (Math.abs(d) < 1) return;
        var own = [[prev, "marginBottom", 8], [f.querySelector(".h5"), "marginBottom", 4], [f.querySelector(".hint"), "marginBottom", 4]];
        give(i ? own : [[hr, "marginBottom", 8], [$("sh"), "marginBottom", 12]].concat(d < 0 ? own : []), d);
      });
    }
    place(); window.addEventListener("resize", place);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
  }
  function initSearch() {
    var filterBoxes = setting("filterBoxes", "0") === "1", multi = !filterBoxes && setting("multi", "0") === "1", picks = [null, null, null];
    var names = [setting("provParam", "Provision search"), setting("empParam", "Employer search"), setting("unionParam", "Trade union search")];
    var boxes = [$("q1"), $("q2"), $("q3")];
    if (setting("rule", "1") === "0") document.querySelector("#search .hr").hidden = true;   // no line above the heading
    $("sh").textContent = setting("heading", L.search);
    $("l1").textContent = setting("provLabel", L.prov); $("h1").textContent = setting("provHint", L.provHint);
    $("l2").textContent = setting("empLabel", L.emp); $("h2").textContent = setting("empHint", multi || filterBoxes ? L.empHintM : L.empHint);
    $("l3").textContent = setting("unionLabel", L.union); $("h3").textContent = setting("unionHint", multi || filterBoxes ? L.unionHintM : L.unionHint);
    ["o1", "o2", "o3"].forEach(function (i) { $(i).textContent = L.optional; });
    $("go").textContent = setting("buttonLabel", L.search); $("clr").textContent = L.reset;
    if (filterBoxes) {
      document.body.classList.add("fboxes");
      boxes.splice(1).forEach(function (b) {
        var f = b.closest(".fld"); f.querySelector("label").removeAttribute("for");
        b.parentNode.textContent = "";
      });
      names.splice(1);
    }
    $("search").hidden = false;
    if (filterBoxes && setting("boxAt", "")) placeBoxes(setting("boxAt", ""));
    var ps = [], filled = false;
    function read() {
      var early = !filled; filled = true;   // something typed before the first answer stays
      boxes.forEach(function (b, i) {
        if (picks[i]) picks[i].set(pval(ps[i]));
        else if (document.activeElement !== b && !(early && b.value)) b.value = pval(ps[i]);
      });
    }
    if (multi) [1, 2].forEach(function (i) { picks[i] = picker(boxes[i], i === 2); });
    var held = afterResults();
    function readParams() { return Promise.all(names.map(param)).then(function (r) { ps = r; read(); }); }
    var known = held.then(function () { onParams(names, readParams); return readParams(); });
    function apply(vals) {
      return known.then(function () { return send(vals); });
    }
    function send(vals) {
      return Promise.all(ps.map(function (p, i) {
        if (!p || pval(p) === vals[i]) return null;
        return p.changeValueAsync(vals[i]).catch(function () {});
      }));
    }
    function clearBoxes() {
      var S = filterBoxes && sheetNamed(setting("agreementsSheet", "Agreements data"));
      if (!S) return null;
      return Promise.all([setting("empField", "Employer name"), setting("unionField", "Union")].map(function (f) {
        return S.clearFilterAsync(f).catch(function (e) { if (window.console) console.warn("Filter not cleared: " + f, e); });
      }));
    }
    $("search").addEventListener("submit", function (e) {
      e.preventDefault();
      apply(boxes.map(function (b, i) { return picks[i] ? picks[i].commit() : b.value.trim(); })).then(function () { say(L.loading); });
    });
    $("clr").addEventListener("click", function () {
      boxes.forEach(function (b, i) { if (picks[i]) picks[i].clear(); else b.value = ""; });
      Promise.all([apply(["", "", ""]), clearBoxes()]).then(function () { boxes[0].focus(); });
    });
    if (setting("suggest", "1") !== "0") suggestions(multi ? boxes.slice(0, 1) : boxes, held);
  }

  // ---------- Employer and Trade union as multi-select dropdowns with search (setting multi = "1")
  // Same look as the filterselect extension: a closed box ("All" or what is chosen) that opens a panel with a
  // search box, an All row, a checkbox per name and Done.
  // The choices are kept in the same text parameters as the single search, in the form
  //   |name|name|~words|~words|
  // A name is matched exactly (ignoring case and repeated spaces); ~words matches every name the single search
  // would find for those words, so "All names matching HOSPITAL" covers hundreds of employers in one short value.
  // The workbook's "Matches search" reads this form when the value starts with "|", and at most MAXWORDS ~words.
  // Nothing is sent to Tableau until Search. The list is every name in the data (the filter's full domain),
  // read when the box is first used and kept in the browser, so one choice never hides the others.
  // Setting unionField names the field listed for unions. "Union" has a row for every local; any other field is
  // taken to hold one name per union, so "All names matching" is not offered there.
  var MAXWORDS = 5;
  function clean(v) { return String(v == null ? "" : v).replace(/\s+/g, " ").trim(); }
  function picker(input, isUnion) {
    var STEP = parseInt(setting("pickMax", "100"), 10) || 100;   // rows added at a time while scrolling
    var S = sheetNamed(setting("agreementsSheet", "Agreements data"));
    var field = isUnion ? setting("unionField", "Union") : setting("empField", "Employer name");
    var wordsRow = !isUnion || field === "Union";
    var names = null, loading = null, failed = false;       // [{ v: name, k: lower case, a: acronyms }]
    var chosen = [], known = null;                          // [{ v: text, words: true for ~words }]
    var rows = [], cur = -1, hush = null, found = [], shown = 0;

    // the panel takes the place of the single search box
    var id = input.id, lab = $("l" + id.slice(1)), wrap = input.parentNode;
    var box = el("button", "mbox"), txt = el("span", "tx"), panel = el("div", "mpanel"), q = el("input", "mq"), list = el("div", "mlist"), foot = el("div", "mfoot"), done = el("button", "btn primary", L.pickDone);
    wrap.textContent = ""; wrap.classList.add("multi");
    box.type = "button"; box.id = id; txt.id = id + "v";
    box.setAttribute("aria-haspopup", "dialog"); box.setAttribute("aria-expanded", "false"); box.setAttribute("aria-controls", id + "p");
    box.setAttribute("aria-labelledby", lab.id + " " + txt.id); box.setAttribute("aria-describedby", "h" + id.slice(1));
    panel.id = id + "p"; panel.hidden = true; panel.setAttribute("role", "dialog"); panel.setAttribute("aria-labelledby", lab.id);
    q.type = "text"; q.id = id + "q"; q.placeholder = L.pickSearch; q.autocomplete = "off"; q.spellcheck = false;
    q.setAttribute("role", "combobox"); q.setAttribute("aria-label", L.pickSearch); q.setAttribute("aria-autocomplete", "list"); q.setAttribute("aria-expanded", "true"); q.setAttribute("aria-controls", id + "l");
    list.id = id + "l"; list.tabIndex = -1; list.setAttribute("role", "listbox"); list.setAttribute("aria-multiselectable", "true"); list.setAttribute("aria-labelledby", lab.id);
    done.type = "button"; foot.appendChild(done);
    box.appendChild(txt); panel.appendChild(q); panel.appendChild(list); panel.appendChild(foot); wrap.appendChild(box); wrap.appendChild(panel);

    function key(c) { return (c.words ? "~" : "") + c.v.toLowerCase(); }
    function at(c) { var k = key(c); for (var i = 0; i < chosen.length; i++) if (key(chosen[i]) === k) return i; return -1; }
    function wordsText(t) { return clean(t.replace(/["|~]/g, " ")); }
    function wordCount() { return chosen.filter(function (c) { return c.words; }).length; }
    function label(c) { return c.words ? L.pickAll(c.v) : c.v; }
    function parse(v) {
      if (v.charAt(0) !== "|") { v = wordsText(v); return v ? [{ v: v, words: true }] : []; }
      return v.split("|").filter(function (x) { return x && x !== "~"; }).map(function (x) {
        return x.charAt(0) === "~" ? { v: x.slice(1), words: true } : { v: x, words: false };
      });
    }
    function format() {   // names first: the workbook reads the ~words from the end of the value
      if (!chosen.length) return "";
      var n = chosen.filter(function (c) { return !c.words; }), w = chosen.filter(function (c) { return c.words; });
      return "|" + n.map(function (c) { return c.v; }).concat(w.map(function (c) { return "~" + c.v; })).join("|") + "|";
    }
    function paint() {
      var t = chosen.map(label);
      txt.textContent = !t.length ? L.pickEvery : t.length > 1 ? L.pickN(t.length, t.join("; ")) : t[0];
      box.title = t.length ? txt.textContent : "";
    }
    function speak(m) { clearTimeout(hush); hush = setTimeout(function () { say(m); }, 500); }

    function build(vs) {
      var seen = {}, out = [];
      vs.forEach(function (v) {
        v = clean(v); var k = v.toLowerCase();
        if (!v || v === "Null" || v.indexOf("|") >= 0 || v.charAt(0) === "~" || seen[k]) return;
        seen[k] = 1; out.push({ v: v, k: k, a: isUnion ? "/" + unionAcronym(v) + "/" : "" });
      });
      function bare(v) { return v.replace(/^["'(\s]+/, ""); }   // ("ABC Ltd.") sorts under A
      return out.sort(function (a, b) { return abc(bare(a.v), bare(b.v)); });
    }
    function load() {
      if (names || loading || failed) return;   // after a failure, tried again the next time it opens
      var hit = kept("names:" + field); if (hit) { names = build(hit); return; }
      loading = (S ? S.getFiltersAsync() : Promise.reject(new Error("no sheet"))).then(function (fs) {
        var f = fs.filter(function (x) { return x.fieldName === field; })[0];
        if (!f) throw new Error("no filter on " + field);
        return f.getDomainAsync(tableau.FilterDomainType.Database);
      }).then(function (d) {
        names = build(d.values.map(function (x) { return x.formattedValue; }));
        if (names.length) keep("names:" + field, names.map(function (n) { return n.v; }));
      }).catch(function (e) { failed = true; if (window.console) console.warn("Names not loaded", e); })
        .then(function () { loading = null; if (!panel.hidden) show(); });
    }
    // the names the workbook would find for these words: same rules as the single search
    function hits(t) {
      var out = [], short = isUnion && SHORT.test(t);
      names.forEach(function (n) {
        var p = n.k.indexOf(t);
        if (short) {
          while (p > 0 && !WORDSTART.test(n.k.charAt(p - 1))) p = n.k.indexOf(t, p + 1);
          if (p < 0 && unionAcronymHit(n, t)) { out.push({ n: n, at: -1, rank: 0 }); return; }
        }
        if (p >= 0) out.push({ n: n, at: p, rank: p === 0 || n.k.indexOf("(" + t + ")") >= 0 ? 0 : WORDSTART.test(n.k.charAt(p - 1)) ? 1 : 2 });
      });
      return out.sort(function (a, b) { return a.rank - b.rank; });   // names are already A to Z
    }

    function open() { if (!panel.hidden) return; failed = false; q.value = ""; panel.hidden = false; box.setAttribute("aria-expanded", "true"); show(); q.focus(); }
    function close(back) {
      if (panel.hidden) return;
      panel.hidden = true; list.textContent = ""; rows = []; cur = -1; q.value = "";
      box.setAttribute("aria-expanded", "false"); q.removeAttribute("aria-activedescendant");
      if (back) box.focus();
    }
    function place() {
      var r = box.getBoundingClientRect(), below = window.innerHeight - r.bottom - 8, above = r.top - 8;
      var up = below < 260 && above > below;
      panel.classList.toggle("up", up);
      panel.style.maxHeight = Math.max(180, Math.min(424, up ? above : below)) + "px";
    }
    function note(text) { var d = el("div", "note", text); d.setAttribute("role", "presentation"); list.appendChild(d); }
    function row(c, fill) {   // c = null is the All row
      var li = el("div", "mopt" + (c ? "" : " every")), j = rows.length, tx = el("span", "tx"), ck = el("span", "ck");
      ck.setAttribute("aria-hidden", "true");
      li.id = list.id + "-" + j; li.setAttribute("role", "option"); li.setAttribute("aria-selected", String(c ? at(c) >= 0 : !chosen.length));
      fill(tx); li.appendChild(ck); li.appendChild(tx);
      li.addEventListener("click", function () { toggle(j); });
      list.appendChild(li); rows.push({ li: li, c: c });
    }
    function more(t) {
      found.slice(shown, shown + STEP).forEach(function (x) {
        row({ v: x.n.v, words: false }, function (s) {
          if (!t) s.textContent = x.n.v;
          else if (x.at < 0) { s.appendChild(document.createTextNode(x.n.v + " ")); s.appendChild(el("span", "hl", "(" + t.toUpperCase() + ")")); }
          else {
            s.appendChild(document.createTextNode(x.n.v.slice(0, x.at)));
            s.appendChild(el("span", "hl", x.n.v.slice(x.at, x.at + t.length)));
            s.appendChild(document.createTextNode(x.n.v.slice(x.at + t.length)));
          }
        });
      });
      shown += STEP;
    }
    function term() { return wordsText(q.value).toLowerCase(); }
    function show() {
      var t = term();
      load();
      list.textContent = ""; rows = []; cur = -1; found = []; shown = 0; q.removeAttribute("aria-activedescendant");
      if (!t) {
        row(null, function (s) { s.textContent = L.pickEvery; });
        // what is already chosen comes next, so it is easy to untick
        chosen.forEach(function (c) { row(c, function (s) { s.textContent = label(c); }); });
      }
      if (!names) note(failed ? L.pickFail : L.pickLoad);
      else {
        found = t ? hits(t) : names.filter(function (n) { return at({ v: n.v }) < 0; }).map(function (n) { return { n: n, at: 0 }; });
        if (t && wordsRow && found.length > 1) {
          var all = { v: wordsText(q.value), words: true };
          if (at(all) >= 0 || wordCount() < MAXWORDS) row(all, function (s) { s.appendChild(el("b", "", L.pickAll(all.v))); s.appendChild(document.createTextNode(" (" + found.length.toLocaleString(lang === "fr" ? "fr-CA" : "en-CA") + ")")); });
        }
        more(t);
        if (!found.length && t) note(L.pickNone);
        speak(found.length ? L.pickCount(found.length) : L.pickNone);
      }
      place(); list.scrollTop = 0;
    }
    function move(j) {
      if (j >= rows.length && shown < found.length) more(term());
      if (rows[cur]) rows[cur].li.classList.remove("active");
      cur = j >= rows.length ? 0 : j; if (!rows[cur]) { cur = -1; return; }
      var li = rows[cur].li, top = li.offsetTop - list.offsetTop; li.classList.add("active"); q.setAttribute("aria-activedescendant", li.id);
      if (top < list.scrollTop) list.scrollTop = top;
      else if (top + li.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = top + li.offsetHeight - list.clientHeight;
    }
    function toggle(j) {   // the list stays open and in place, so several can be ticked in a row
      var c = rows[j].c;
      if (!c) { chosen = []; speak(L.pickCleared); }
      else {
        var i = at(c), on = i < 0;
        if (on && c.words && wordCount() >= MAXWORDS) return;
        if (on) chosen.push(c); else chosen.splice(i, 1);
        speak((on ? L.pickOn : L.pickOff)(label(c), chosen.length));
      }
      rows.forEach(function (r) { r.li.setAttribute("aria-selected", String(r.c ? at(r.c) >= 0 : !chosen.length)); });
      move(j); paint();
    }

    list.addEventListener("mousedown", function (e) { e.preventDefault(); });   // keep focus in the search box
    list.addEventListener("scroll", function () { if (shown < found.length && list.scrollTop + list.clientHeight > list.scrollHeight - 200) more(term()); });
    box.addEventListener("click", function () { if (panel.hidden) open(); else close(true); });
    box.addEventListener("keydown", function (e) { if (panel.hidden && (e.key === "ArrowDown" || e.key === "Down")) { e.preventDefault(); open(); } });
    done.addEventListener("click", function () { close(true); });
    q.addEventListener("input", show);
    q.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown" || e.key === "Down") { e.preventDefault(); move(cur + 1); }
      else if (e.key === "ArrowUp" || e.key === "Up") { e.preventDefault(); move(cur <= 0 ? rows.length - 1 : cur - 1); }
      else if (e.key === "Enter") {   // never submits the form; with text typed and no row active, takes the first row
        e.preventDefault();
        if (cur >= 0) toggle(cur); else if (term() && rows.length) toggle(0);
      }
    });
    panel.addEventListener("keydown", function (e) { if (e.key === "Escape" || e.key === "Esc") { e.preventDefault(); close(true); } });
    document.addEventListener("mousedown", function (e) { if (!wrap.contains(e.target)) close(); });
    wrap.addEventListener("focusout", function () { setTimeout(function () { if (document.hasFocus() && !wrap.contains(document.activeElement)) close(); }, 0); });
    window.addEventListener("resize", function () { if (!panel.hidden) place(); });
    paint();

    return {
      set: function (v) {   // the parameter's value; ticks not searched yet stay unless this value itself changed
        if (v === known) return;
        known = v; chosen = parse(v); paint(); if (!panel.hidden) show();
      },
      commit: function () { close(); return (known = format()); },
      clear: function () { chosen = []; close(); known = ""; paint(); }
    };
  }

  // Union acronyms. Mirrors the workbook's "Union acronym" field (Calc_UnionAcr) and the union part of
  // "Matches search", so a suggestion is offered only when the search would find it: the name is cut before
  // ", Local ...", "(", "and its", "on behalf"..., l'/d' and apostrophes are dropped, small words (of, and,
  // the, des, et...) are skipped, and the first letter of each remaining word is kept. A bilingual name
  // "A/B" gives one acronym per language ("ona/aiio"). A short search (2 to 5 letters or digits, no spaces)
  // matches an acronym exactly, or its start from 3 letters (UFCW finds "ufcwc"), or the start of a word.
  var UNI = (function () { try { return new RegExp("\\p{L}", "u") && true; } catch (e) { return false; } })();
  var LETTER = UNI ? "\\p{L}" : "a-z\\u00c0-\\u024f", ALNUM = UNI ? "\\p{L}\\p{N}" : "a-z0-9\\u00c0-\\u024f", UF = UNI ? "gu" : "g";
  var SHORT = new RegExp("^[" + ALNUM + "]{2,5}$", UNI ? "u" : "");
  var WORDSTART = new RegExp("[^" + ALNUM + "]", UNI ? "u" : "");
  var STOPW = "of|and|the|des|et|de|du|la|le|les|for|its|a|an|in|on|to|at";
  var ACR_ALIAS = { usw: "united steel", aefo: "franco-ontarien" };
  function unionAcronym(name) {
    var s = String(name || "").toLowerCase()
      .replace(new RegExp("(^|[^" + LETTER + "])[ld]['\u2019]\\s*", UF), "$1")
      .replace(/['\u2019]/g, "")
      .replace(/(\d)\s*\/\s*(\d)/g, "$1 $2")
      .replace(/\s*(,|\(|\blocal\b|\bsection locale\b|\band its\b|\baffiliated\b|\ba division\b|\bon its own\b|\bon behalf\b|\bacting as\b)[^/]*/g, "")
      .replace(new RegExp("[^" + ALNUM + "/]+", UF), " ").replace(/\//g, " / ");
    s = (" " + s + " ").replace(new RegExp(" (" + STOPW + ")( (" + STOPW + "))* ", "g"), " ");
    return s.trim().replace(/(\S)\S*\s*/g, "$1");
  }
  function unionAcronymHit(it, q) {   // it.a = "/" + acronym + "/", it.k = lower-case name, q = lower-case search
    var a = it.a || "";
    if (a.indexOf("/" + q + "/") >= 0 || (q.length >= 3 && a.indexOf("/" + q) >= 0)) return true;
    return !!ACR_ALIAS[q] && it.k.indexOf(ACR_ALIAS[q]) >= 0;   // acronyms that don't follow the initials
  }

  // Suggestions as you type. Everything is matched in the browser against lists read once, so typing never
  // sends a query to Tableau. Provision: every Provision type (filter domain, all values). Employer and union:
  // names on the Agreements data sheet (one row per agreement, the same query the results use), read once and
  // topped up after the results change, so the lists only grow. A suggestion is shown only if it contains
  // what was typed, the same test (CONTAINS) the dashboard uses, so picking one always finds agreements.
  function suggestions(boxes, held) {   // held: when it may ask Tableau for the list
    var MAX = parseInt(setting("suggestMax", "8"), 10) || 8, MIN = parseInt(setting("suggestMin", "1"), 10) || 1;
    var S = sheetNamed(setting("agreementsSheet", "Agreements data"));
    var lists = [[], [], []], seen = [{}, {}, {}], stale = true, reading = null;
    function add(i, v) {
      v = String(v == null ? "" : v).replace(/\s+/g, " ").trim();
      if (!v || v === "Null") return;
      var k = v.toLowerCase(); if (seen[i][k]) return;
      seen[i][k] = 1; lists[i].push({ v: v, k: k, a: i === 2 ? "/" + unionAcronym(v) + "/" : "" });
    }
    function loadTypes() {
      if (!S) return;
      var tf = setting("typeField", "Provision type"), hit = kept("types:" + tf);
      if (hit) { hit.forEach(function (v) { add(0, v); }); return; }   // the filter panel already read this list
      held.then(function () { return S.getFiltersAsync(); }).then(function (fs) {
        var f = fs.filter(function (x) { return x.fieldName === tf; })[0];
        return f ? f.getDomainAsync(tableau.FilterDomainType.Database) : null;
      }).then(function (d) {
        if (!d) return;
        var vs = d.values.map(function (x) { return x.formattedValue; });
        vs.forEach(function (v) { add(0, v); });
        if (vs.length) keep("types:" + tf, vs.filter(function (v) { return v && v !== "Null"; }).sort(abc));
      }).catch(function () {});
    }
    function loadNames() {
      if (!S || !stale || reading) return reading;
      stale = false;
      reading = readSheet(S).then(function (rows) {
        rows.forEach(function (o) {
          add(1, pick(o, ["Employer name", "Employer"]));
          // "Trade union" reads "Union (Local 123)"; the search matches Union or Union local, so suggest the union name
          add(2, String(pick(o, ["Union", "Trade union"])).replace(/\s*\(Local [^)]*\)\s*$/i, ""));
        });
      }).catch(function () { stale = true; }).then(function () { reading = null; });
      return reading;
    }
    if (S) {
      // Employer and union suggestions read the whole agreement list, so wait until someone uses those boxes
      // (focus or typing calls loadNames) instead of adding a full read to every page load.
      loadTypes();
      S.addEventListener(E.SummaryDataChanged || E.FilterChanged, function () { stale = true; });
    }
    var spoken = null;
    function speak(m) { clearTimeout(spoken); spoken = setTimeout(function () { say(m); }, 500); }

    boxes.forEach(function (box, i) {
      var ul = $("s" + (i + 1)), items = [], cur = -1;
      function close() {
        ul.hidden = true; ul.textContent = ""; items = []; cur = -1;
        box.setAttribute("aria-expanded", "false"); box.removeAttribute("aria-activedescendant");
      }
      function matches(q) {
        var out = [], short = i === 2 && SHORT.test(q);
        lists[i].forEach(function (it) {
          var at = it.k.indexOf(q);
          if (short) {
            // Same test as the workbook's "Matches search": a short word matches a union by its acronym
            // (ONA, CUPE, OPSEU...) or by the start of a word in its name, never from inside a word.
            while (at > 0 && !WORDSTART.test(it.k.charAt(at - 1))) at = it.k.indexOf(q, at + 1);
            if (at < 0 && unionAcronymHit(it, q)) { out.push({ v: it.v, at: -1, rank: 0 }); return; }
          }
          if (at < 0) return;
          var rank = at === 0 ? 0 : /[^0-9a-zà-ÿ]/.test(it.k.charAt(at - 1)) ? 1 : 2;
          out.push({ v: it.v, at: at, rank: rank });
        });
        out.sort(function (a, b) { return abc(a.v, b.v); });
        return out.slice(0, MAX);
      }
      function place() {
        var r = box.getBoundingClientRect(), below = window.innerHeight - r.bottom - 12, above = r.top - 12;
        var up = below < 200 && above > below;
        ul.classList.toggle("up", up);
        ul.style.maxHeight = Math.max(120, Math.min(384, up ? above : below)) + "px";
      }
      function show() {
        var q = box.value.replace(/"/g, "").replace(/\s+/g, " ").trim().toLowerCase();
        if (q.length < MIN) { close(); return; }
        var m = matches(q);
        ul.textContent = ""; cur = -1; box.removeAttribute("aria-activedescendant");
        if (!m.length) { close(); speak(L.sugNone); return; }
        items = m.map(function (x, j) {
          var li = el("li"); li.id = ul.id + "-" + j; li.setAttribute("role", "option"); li.setAttribute("aria-selected", "false");
          if (x.at < 0) {   // matched by acronym: show the name and the acronym that was typed
            li.appendChild(document.createTextNode(x.v + " "));
            li.appendChild(el("span", "hl", "(" + q.toUpperCase() + ")"));
          } else {
            li.appendChild(document.createTextNode(x.v.slice(0, x.at)));
            li.appendChild(el("span", "hl", x.v.slice(x.at, x.at + q.length)));
            li.appendChild(document.createTextNode(x.v.slice(x.at + q.length)));
          }
          li.addEventListener("mousedown", function (e) { e.preventDefault(); });   // keep focus in the box
          li.addEventListener("click", function () { choose(j); });
          ul.appendChild(li); return { li: li, v: x.v };
        });
        ul.hidden = false; box.setAttribute("aria-expanded", "true"); place();
        speak(L.sugN(items.length));
      }
      function move(j) {
        if (cur >= 0 && items[cur]) items[cur].li.setAttribute("aria-selected", "false");
        cur = j;
        if (cur < 0) { box.removeAttribute("aria-activedescendant"); return; }
        var li = items[cur].li; li.setAttribute("aria-selected", "true");
        box.setAttribute("aria-activedescendant", li.id);
        if (li.offsetTop < ul.scrollTop) ul.scrollTop = li.offsetTop;
        else if (li.offsetTop + li.offsetHeight > ul.scrollTop + ul.clientHeight) ul.scrollTop = li.offsetTop + li.offsetHeight - ul.clientHeight;
      }
      function choose(j) { box.value = items[j].v; close(); box.focus(); }
      box.addEventListener("input", function () {
        show();
        var r = i > 0 ? loadNames() : null;
        if (r) r.then(function () { if (document.activeElement === box) show(); });
      });
      box.addEventListener("focus", function () { if (i > 0) loadNames(); });
      box.addEventListener("keydown", function (e) {
        var open = !ul.hidden && items.length;
        if (e.key === "ArrowDown" || e.key === "Down") {
          e.preventDefault();
          if (!open) { show(); if (!e.altKey && items.length) move(0); return; }
          move(cur + 1 >= items.length ? 0 : cur + 1);
        } else if (e.key === "ArrowUp" || e.key === "Up") {
          if (!open) return; e.preventDefault();
          move(cur <= 0 ? items.length - 1 : cur - 1);
        } else if (e.key === "Enter") {
          if (open && cur >= 0) { e.preventDefault(); choose(cur); } else close();
        } else if (e.key === "Escape" || e.key === "Esc") {
          if (open) { e.preventDefault(); close(); }
        } else if (e.key === "Tab") close();
      });
      box.addEventListener("blur", function () { setTimeout(function () { if (document.activeElement !== box) close(); }, 150); });
      window.addEventListener("resize", function () { if (!ul.hidden) place(); });
    });
  }

  // ======================================================== mode "input"
  function initInput() {
    var name = setting("param", "Relationship ID"), digits = setting("digits", "1") === "1", p = null;
    $("lv").textContent = setting("label", L.rid); $("hv").textContent = setting("hint", "");
    $("hv").hidden = !setting("hint", ""); $("one").hidden = false;
    var box = $("v");
    function read() { param(name).then(function (x) { p = x; if (document.activeElement !== box) box.value = pval(p); }); }
    read(); onParams([name], read);
    function commit() {
      var v = box.value.trim();
      if (digits && v && !/^\d+$/.test(v)) { box.setAttribute("aria-invalid", "true"); $("ev").textContent = L.ridErr; return; }
      box.removeAttribute("aria-invalid"); $("ev").textContent = "";
      if (p && pval(p) !== v) p.changeValueAsync(v).catch(function () {});
    }
    box.addEventListener("change", commit);
    box.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); commit(); } });
  }

  // ======================================================== mode "results"
  var R = { agreeSheet: null, provSheet: null, rows: [], page: 1, per: 5, preview: 5, seq: 0, open: {} };
  function norm(s) { return String(s || "").toLowerCase().replace(/^(attr|agg|cnt|countd|sum|min|max)\((.*)\)$/, "$2").trim(); }
  function readSheet(ws) {
    var opt = { ignoreSelection: true };
    function table(t) {
      var cols = t.columns.map(function (c) { return norm(c.fieldName); });
      return t.data.map(function (row) {
        var o = {};
        row.forEach(function (v, i) {
          var raw = v.value, f = v.formattedValue;
          o[cols[i]] = (raw === null || raw === undefined || f === "Null" || f === "%null%") ? "" : (typeof raw === "number" ? raw : f);
        });
        return o;
      });
    }
    if (ws.getSummaryDataReaderAsync) {
      return ws.getSummaryDataReaderAsync(undefined, opt).then(function (rd) {
        return rd.getAllPagesAsync().then(function (t) { rd.releaseAsync().catch(function () {}); return table(t); });
      });
    }
    return ws.getSummaryDataAsync(opt).then(table);
  }
  function pick(o, keys) { for (var i = 0; i < keys.length; i++) { var k = norm(keys[i]); if (o[k] !== undefined && o[k] !== "") return o[k]; } return ""; }
  function isUrl(u) { return /^https?:\/\//i.test(String(u || "")); }

  function initResults() {
    R.per = parseInt(setting("perPage", "5"), 10) || 5;
    R.preview = parseInt(setting("preview", "5"), 10) || 5;
    var an = setting("agreementsSheet", "Agreements data"), pn = setting("provisionsSheet", "Provisions data");
    R.agreeSheet = sheetNamed(an); R.provSheet = sheetNamed(pn);
    R.dlSheet = sheetNamed(setting("downloadSheet", "Download data"));   // one row per provision, all download columns
    $("rh").textContent = setting("heading", L.results);
    $("res").hidden = false;
    var b = $("dlb"); b.innerHTML = ICON.dl; b.appendChild(document.createTextNode(setting("downloadLabel", L.dl)));
    if (!R.agreeSheet || !R.provSheet) { $("cnt").textContent = "Missing sheet: " + (!R.agreeSheet ? an : pn); return; }
    var t = null, own = ["downloadCatParam", "downloadSubParam", "downloadProvParam"].map(function (k, i) { return setting(k, OWN[i]); });
    R.steady = setting("steady", "0") === "1"; R.asks = 0;
    function soon() {
      R.pending = true; if (R.steady) working(true);
      clearTimeout(t); t = setTimeout(function () { (R.steady ? loadSteady : load)(true); }, R.steady ? 150 : 250);
    }
    function asked(e) {
      if (R.primeField && e && e.fieldName === R.primeField && Date.now() < R.primeEnd) { R.primeField = null; return; }   // our own request: nothing changed
      R.asks++; soon();
    }
    if (R.steady) { $("res").classList.add("steady"); R.agreeSheet.addEventListener(E.FilterChanged, asked); }
    if (E.SummaryDataChanged) R.agreeSheet.addEventListener(E.SummaryDataChanged, soon);
    else R.agreeSheet.addEventListener(E.FilterChanged, soon);
    function listen() { (dash.getParametersAsync ? allParams() : Promise.resolve([])).then(function (ps) {
      var gate = setting("downloadParam", "Download active");   // the download's own switch: not a search change
      ps.forEach(function (p) {
        if (p.name === gate || own.indexOf(p.name) >= 0) return;
        p.addEventListener(E.ParameterChanged, R.steady ? asked : soon);
      });
    }); }
    var by = setting("downloadByYear", "0");
    R.byYear = (by === "1" || by === "panel") && !!R.dlSheet;
    R.panel = R.byYear && by === "panel";
    if (R.byYear) initYears(b); else b.addEventListener("click", function () { download(); });
    initSort();
    // the results first; a parameter can only change once the other panels, which wait for them too, have been filled in
    (R.steady ? loadSteady() : load()).then(function () { resultsRead(); listen(); });
  }
  function skeleton() {
    var list = $("list"); list.textContent = ""; $("pg").hidden = true; list.setAttribute("aria-busy", "true");
    for (var i = 0; i < 2; i++) { var sk = el("div", "skel"); sk.setAttribute("aria-hidden", "true"); list.appendChild(sk); }
  }
  function agreements(rows) {
    var seen = {};
    return rows.map(function (o) {
      return { id: String(pick(o, ["File ID"])), rid: String(pick(o, ["Relationship ID"])), emp: pick(o, ["Employer name", "Employer"]),
               union: pick(o, ["Trade union", "Union"]), period: pick(o, ["Agreement period"]), rat: pick(o, ["Ratification"]),
               sector: pick(o, ["Sector"]), ind: pick(o, ["Industry"]), act: pick(o, ["Labour Legislation Act", "Legislation act"]),
               link: pick(o, ["Agreement link"]), n: Number(pick(o, ["Matching provisions"])) || 0, eff: pick(o, ["Effective sort"]) };
    }).map(function (a) {
      // expiry as yyyy-mm-dd, from the second date of "dd/mm/yyyy to dd/mm/yyyy"
      var m = /to\s+(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(String(a.period || ""));
      a.exp = m ? m[3] + "-" + ("0" + m[2]).slice(-2) + "-" + ("0" + m[1]).slice(-2) : "";
      return a;
    }).filter(function (a) { if (!a.id || seen[a.id]) return false; seen[a.id] = 1; return true; });
  }
  function signature(list) { return list.map(function (a) { return a.id + ":" + a.n; }).sort().join("|"); }
  // changed: true when a filter, parameter or data change asked for the reload. Tableau also sends a data
  // change while the page opens, which would read and draw the same list twice; so a reload that finds the
  // same agreements (same IDs, same matching counts) leaves the list as it is. The loading look only shows
  // if the read takes a moment, so an unchanged reload causes no flicker.
  function load(changed) {
    var me = ++R.seq, busyLook = null;
    function looks() { skeleton(); $("cnt").textContent = L.loading; }
    if (changed) busyLook = setTimeout(function () { if (me === R.seq) looks(); }, 400); else looks();
    return readSheet(R.agreeSheet).then(function (rows) {
      if (me !== R.seq) return;
      clearTimeout(busyLook);
      var got = agreements(rows), sig = signature(got);
      if (changed && sig === R.sig && R.drawn) {
        R.pending = false;
        if ($("list").getAttribute("aria-busy") === "true") return drawPage(me);   // the loading look came up: redraw the same page
        return;
      }
      R.sig = sig; R.rows = got;
      if (changed) { R.page = 1; R.open = {}; }
      sortRows();
      R.epoch = (R.epoch || 0) + 1; R.pending = false;
      if (R.byYear) drawYears();
      return drawPage(me);
    }).catch(function () { if (me === R.seq) { R.pending = false; $("cnt").textContent = L.dlFail; $("list").textContent = ""; } });
  }
  // ---------- Sort by. Default: newest agreements first (latest effective date), the usual order for an agreement
  // library, since people mostly want current terms. Settings: "sort" picks the default (newest, oldest, expiry,
  // emp, union). Ties go Employer A-Z, then Relationship ID; agreements with no date go last.
  // The Sort by dropdown is hidden unless the setting showSort = "true"; results still use the default order.
  var SORTS = ["newest", "oldest", "expiry", "emp", "union"];
  function sortShown() { return String(setting("showSort", "")).toLowerCase() === "true"; }
  function byDate(k, desc) {
    return function (a, b) {
      var x = String(a[k] || ""), y = String(b[k] || "");
      if (!x !== !y) return x ? -1 : 1;
      return desc ? y.localeCompare(x) : x.localeCompare(y);
    };
  }
  function sortRows(list) {
    var tie = function (a, b) { return abc(a.emp, b.emp) || abc(a.rid, b.rid); };
    var f = { newest: byDate("eff", true), oldest: byDate("eff", false), expiry: byDate("exp", true),
              emp: function () { return 0; }, union: function (a, b) { return abc(a.union, b.union); } }[R.sort] || byDate("eff", true);
    (list || R.rows).sort(function (a, b) { return f(a, b) || tie(a, b) || String(b.eff).localeCompare(String(a.eff)); });
  }
  function initSort() {
    var s = $("sort"), d = setting("sort", "newest");
    R.sort = SORTS.indexOf(d) >= 0 ? d : "newest";
    $("lsort").textContent = L.sortBy;
    SORTS.forEach(function (k) { var o = el("option", "", L.sorts[k]); o.value = k; s.appendChild(o); });
    s.value = R.sort;
    s.addEventListener("change", function () {
      R.sort = s.value;
      if (!R.rows || !R.drawn) return;
      sortRows(); R.open = {};
      if (R.steady) { turnPage(1).then(function () { say(L.sorted(L.sorts[R.sort])); }); return; }
      R.page = 1;
      var me = ++R.seq;
      drawPage(me).then(function () { if (me === R.seq) say(L.sorted(L.sorts[R.sort])); });
    });
  }
  function showCount(n) {
    var c = $("cnt"), p = L.showingParts(n); c.textContent = p[0];
    c.appendChild(el("b", "", p[1])); c.appendChild(document.createTextNode(p[2]));
  }
  function provsFor(ids) {
    return R.provSheet.applyFilterAsync("File ID", ids.length ? ids : ["(none)"], tableau.FilterUpdateType.Replace)
      .then(readProvs);
  }
  function readProvs() {
    return readSheet(R.provSheet).then(function (rows) {
      var by = {};
      rows.forEach(function (o) {
        var id = String(pick(o, ["File ID"])); if (!id) return;
        (by[id] = by[id] || []).push({ label: pick(o, ["Provision"]), n: Number(pick(o, ["#", "Clause instance number"])) || 0,
                                       text: pick(o, ["Clause text"]), link: pick(o, ["PDF link"]) });
      });
      Object.keys(by).forEach(function (k) {
        by[k].sort(function (a, b) { return abc(a.label, b.label) || a.n - b.n; });
      });
      return by;
    });
  }
  function drawPage(me, focusTop) {
    var n = R.rows.length, pages = Math.max(1, Math.ceil(n / R.per));
    if (R.page > pages) R.page = pages;
    var slice = R.rows.slice((R.page - 1) * R.per, R.page * R.per);
    heading(n);
    if (!n) { noResults(); return Promise.resolve(); }
    skeleton();
    return provsFor(slice.map(function (a) { return a.id; })).then(function (by) {
      if (me !== R.seq) return;
      cards(slice, by, pages, focusTop);
    });
  }
  function heading(n) {
    showCount(n); $("dlb").hidden = n === 0; document.querySelector(".sortby").hidden = n === 0 || !sortShown();
  }
  function noResults() {
    var l = $("list"), box = el("div", "noresults"); l.textContent = ""; l.removeAttribute("aria-busy");
    box.appendChild(el("p", "nr1", L.none)); box.appendChild(el("p", "", L.noTip)); l.appendChild(box);
    $("pg").hidden = true; say(L.none + " " + L.noTip); R.drawn = true;
  }
  function cards(slice, by, pages, focusTop) {
    var list = $("list"); list.textContent = ""; list.removeAttribute("aria-busy");
    var ul = el("ul", "agree"); ul.setAttribute("aria-label", L.results);
    slice.forEach(function (a) { var li = el("li"); li.appendChild(card(a, by[a.id] || [])); ul.appendChild(li); });
    list.appendChild(ul); R.drawn = true;
    pager(pages);
    fitPage();
    if (focusTop) { var h = $("rh"); h.tabIndex = -1; h.focus(); window.scrollTo(0, 0); }
    say(L.showing(R.rows.length) + " " + L.pageOf(R.page, pages));
  }

  // ---------- Steady results (setting steady = "1")
  // While Tableau works on a change, the count, download button, list and page numbers stay as they are, with a thin
  // moving line above them after a moment. The new agreements and their first page are read on the side, then
  // everything is replaced in one go. The provisions of the next page are read ahead, so Next opens at once.
  // A "view" is one state of the search: its agreements and the provisions read so far. Everything read for a
  // view is dropped when a newer one starts (view.me is no longer R.seq), so two searches never mix.
  var lineOn = null, line2 = null, queue = Promise.resolve(), line3 = null, lineSay = null;
  // The loading state of the design: under the heading only a ring and "Loading". Shown when the page opens, and later
  // only when an answer takes longer than loadingAfter (4000 ms); until then the results on screen stay. An open list of
  // years, its button and a running download stay in any case. The styles are here so that an older saved style sheet
  // can't break it.
  function loading(on) {
    var box = $("ldg"); R.loading = on; $("res").classList.toggle("loading", on);
    clearTimeout(lineSay); if (on) { say(L.loading); lineSay = setTimeout(function () { say(L.loadMore); }, 8000); }
    if (!on || box) return;
    var st = el("style"); st.textContent =
      "#ldg{display:none;height:600px;box-sizing:border-box;border:1px solid #ccc;flex-direction:column;align-items:center;justify-content:center;gap:12px;margin:0 0 24px}" +
      "body.narrow #ldg{height:400px}.res.loading #ldg{display:flex}.res.loading #list,.res.loading #pg,.res.loading .sortby{display:none!important}" +
      ".res.loading #cnt{visibility:hidden}.res.loading.nolist #dlb{visibility:hidden}.res.steady.loading::before{opacity:0}" +
      "#ldg i{width:48px;height:48px;box-sizing:border-box;border:5px solid #4d4d4d;border-right-color:transparent;border-radius:50%;transform:rotate(45deg);animation:ldg 1s linear infinite}" +
      "#ldg b{font-family:var(--raleway);font-weight:700;font-size:16px;line-height:24px;letter-spacing:.4px;color:#4d4d4d}" +
      "@keyframes ldg{from{transform:rotate(45deg)}to{transform:rotate(405deg)}}@media (prefers-reduced-motion:reduce){#ldg i{animation:none}}";
    document.head.appendChild(st);
    box = el("div"); box.id = "ldg"; box.setAttribute("aria-hidden", "true"); box.appendChild(el("i")); box.appendChild(el("b", "", L.loadWord));
    $("list").parentNode.insertBefore(box, $("list"));
  }
  function working(on) {
    if (on && lineOn) return;
    clearTimeout(lineOn); clearTimeout(line2); clearTimeout(line3); lineOn = line2 = line3 = null;
    if (on) line3 = setTimeout(function () { $("res").classList.toggle("nolist", !Y.shown); loading(true); }, parseInt(setting("loadingAfter", "4000"), 10) || 4000);
    else loading(false);
    if (!on) { $("res").classList.remove("working"); $("list").removeAttribute("aria-busy"); return; }
    $("list").setAttribute("aria-busy", "true");
    lineOn = setTimeout(function () { $("res").classList.add("working"); }, 300);
    line2 = setTimeout(function () { say(L.loading); }, 1200);
  }
  function pageRows(view, page) { return view.rows.slice((page - 1) * R.per, page * R.per); }
  function has(view, page) { return pageRows(view, page).every(function (a) { return view.provs[a.id]; }); }
  // Provisions come from one sheet, filtered to the agreements asked for, so requests go one after the other
  function fetchPages(view, pages) {
    // Tableau can answer with rows that hold only the File ID while the sheet isn't ready: ask again, never show them
    function read(ids, left) {
      return provsFor(ids).then(function (by) {
        var bad = false;
        ids.forEach(function (id) {
          var all = by[id] || []; by[id] = all.filter(function (p) { return p.label || p.text; });
          if (!by[id].length) bad = true;
        });
        if (!bad || view.me !== R.seq) return by;
        if (!left) { if (window.console) console.warn("Some provisions came back empty"); return by; }
        return new Promise(function (ok) { setTimeout(ok, 400); }).then(function () { return view.me === R.seq ? read(ids, left - 1) : by; });
      });
    }
    function go() {
      if (view.me !== R.seq) return null;
      var ids = [];
      pages.forEach(function (p) { pageRows(view, p).forEach(function (a) { if (!view.provs[a.id]) ids.push(a.id); }); });
      return ids.length ? read(ids, 3).then(function (by) { ids.forEach(function (id) { view.provs[id] = by[id] || []; }); }) : null;
    }
    var p = queue.then(go); queue = p.catch(function () {}); return p;
  }
  function showPage(view, page, focusTop) {
    var pages = Math.max(1, Math.ceil(view.rows.length / R.per)); R.page = page;
    cards(pageRows(view, page), view.provs, pages, focusTop);
    if (page < pages && !has(view, page + 1)) setTimeout(function () {
      if (view.me === R.seq && !R.pending) fetchPages(view, [page + 1]).catch(function () {});
    }, 200);
  }
  function turnPage(page, focusTop) {
    var view = R.view, turn = R.turn = (R.turn || 0) + 1;
    if (has(view, page)) { if (!R.pending) working(false); R.turning = false; showPage(view, page, focusTop); return Promise.resolve(); }
    if (R.pending) return Promise.resolve();   // new results are on their way and start at page 1
    R.turning = true; R.turnTo = [page, focusTop]; working(true);
    return fetchPages(view, [page, page + 1]).then(function () {
      if (turn !== R.turn || view.me !== R.seq) return;
      R.turning = false; if (!R.pending) working(false); showPage(view, page, focusTop);
    }, function (e) {   // keep the page that is there; the person can click again
      if (window.console) console.warn("Page not read", e);
      if (turn === R.turn) { R.turning = false; if (!R.pending) working(false); }
    });
  }
  // Tableau redraws the whole dashboard (a white flash, and every panel loads again) when the first request of a visit
  // is a filter that changes all its sheets. A small request that changes nothing, sent first, prevents that: clear a
  // filter that is already clear.
  function prime() {
    if (R.primed) return; R.primed = true;
    R.agreeSheet.getFiltersAsync().then(function (fs) {
      var f = fs.filter(function (x) { return x.filterType === "categorical" && x.isAllSelected && !x.isExcludeMode; })
        .sort(function (a, b) { return /^sector/i.test(b.fieldName) - /^sector/i.test(a.fieldName); })[0];   // sector: the one changed least
      if (!f || R.pending) return null;
      R.primeField = f.fieldName; R.primeEnd = Date.now() + 3000;
      return R.agreeSheet.clearFilterAsync(f.fieldName);
    }).catch(function () {});
  }
  function loadSteady(changed, tries) {
    var view = { me: ++R.seq, provs: {} }, asks = R.asks;
    if (R.drawn) working(true);
    else { $("res").classList.add("nolist"); loading(true); $("list").setAttribute("aria-busy", "true"); }
    return readSheet(R.agreeSheet).then(function (rows) {
      if (view.me !== R.seq) return null;
      var got = agreements(rows), sig = signature(got);
      // Tableau also reports a data change when the page opens and after a change already read: nothing new to show
      if (changed && R.drawn && sig === R.sig && asks === R.asked) {
        R.view.me = view.me; R.pending = false;
        if (R.turning) turnPage(R.turnTo[0], R.turnTo[1]); else working(false);
        return null;
      }
      sortRows(got); view.rows = got;
      return fetchPages(view, [1, 2]).then(function () {
        if (view.me !== R.seq) return;
        R.view = view; R.rows = got; R.sig = sig; R.asked = asks; R.open = {}; R.page = 1; R.turning = false;
        R.epoch = (R.epoch || 0) + 1; R.pending = false;
        working(false);
        if (R.byYear) drawYears();
        heading(got.length);
        if (got.length) showPage(view, 1); else noResults();
        if (R.panel) newResults();
        prime();
      });
    }).catch(function (e) {
      if (view.me !== R.seq) return null;
      if (window.console) console.warn("Results not read", e);
      if (!tries) return new Promise(function (ok) { setTimeout(ok, 1000); }).then(function () { return view.me === R.seq ? loadSteady(changed, 1) : null; });
      R.pending = R.turning = false; R.sig = null; working(false); $("cnt").textContent = L.dlFail; $("list").textContent = ""; $("pg").hidden = true;
    });
  }
  // Fill the zone: the dashboard has a fixed height, so each page shows as many provisions per agreement as fit
  // in it, no more (no scrolling) and no fewer (no empty space under the pager). Provisions that don't fit stay
  // behind each card's "Show all". Set fit to 0 to always show "preview" provisions per agreement.
  function fitPage() {
    if (R.loading) return;   // the cards are out of sight and have no height
    var all = Array.prototype.filter.call(document.querySelectorAll("#list .card"), function (c) { return c.fit; });
    // nothing to fit, or someone opened "Show all": leave the page as they have it
    if (!all.length || all.some(function (c) { return c.fit.open(); }) || setting("fit", "1") === "0") return;
    var cards = all;
    var avail = window.innerHeight;
    function fits() { return Math.ceil($("res").getBoundingClientRect().bottom + window.scrollY) <= avail; }
    cards.forEach(function (c) { c.fit.set(Math.min(R.preview, c.fit.total)); });
    // too tall: take one provision at a time from the card showing the most, down to one each
    while (!fits()) {
      var big = cards.filter(function (c) { return c.fit.get() > 1; }).sort(function (x, y) { return y.fit.get() - x.fit.get(); })[0];
      if (!big) return;
      big.fit.set(big.fit.get() - 1);
    }
    // room left: add one provision at a time to each card in turn while the page still fits
    var grow = cards.filter(function (c) { return c.fit.get() < c.fit.total; });
    while (grow.length) {
      grow = grow.filter(function (c) {
        c.fit.set(c.fit.get() + 1);
        if (fits()) return c.fit.get() < c.fit.total;
        c.fit.set(c.fit.get() - 1); return false;
      });
    }
  }
  var refit = null;
  window.addEventListener("resize", function () { clearTimeout(refit); refit = setTimeout(function () {
    var nav = $("pg");   // the page numbers depend on the width; leave them alone while someone is using them
    if (R.rows && R.drawn && nav && !nav.hidden && setting("pageNumbers", "0") !== "0" && !nav.contains(document.activeElement)) pager(Math.max(1, Math.ceil(R.rows.length / R.per)));
    fitPage();
  }, 200); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { fitPage(); });

  // Ontario style for dates: write the month out ("November 25, 2026"), never 25/11/2026, which reads two ways.
  var MONTHS = { en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
                 fr: ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"] };
  function longDates(v) {
    return String(v == null ? "" : v).replace(/\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/g, function (all, d, m, y) {
      var mi = Number(m) - 1, di = Number(d); if (mi < 0 || mi > 11 || di < 1 || di > 31) return all;
      return lang === "fr" ? (di === 1 ? "1er" : di) + " " + MONTHS.fr[mi] + " " + y : MONTHS.en[mi] + " " + di + ", " + y;
    }).replace(/ to /, lang === "fr" ? " au " : " to ");
  }
  function kv(dl, label, value) {
    var d = el("div", "kv"); d.appendChild(el("dt", "", label + ": ")); d.appendChild(el("dd", "", value || "")); dl.appendChild(d);
  }
  function card(a, provs) {
    // Screen readers: each agreement starts with a heading (hidden on screen, the design has none) and its
    // details are a description list, read in the order shown: left column, then right column.
    var c = el("article", "card"), hid = "ag-" + String(a.id).replace(/\W/g, "_");
    var h3 = el("h3", "sr-only", (a.emp || L.emp) + ", " + L.rid + " " + a.rid); h3.id = hid; c.appendChild(h3);
    c.setAttribute("aria-labelledby", hid);
    var head = el("div", "head"), left = el("dl"), right = el("dl");
    kv(left, L.rid, a.rid); kv(left, L.emp, a.emp); kv(left, L.tu, a.union);
    kv(right, L.rat, longDates(a.rat)); kv(right, L.period, longDates(a.period)); kv(right, L.sector, a.sector);
    kv(right, L.ind1, a.ind); kv(right, L.act, a.act);
    head.appendChild(left); head.appendChild(right); c.appendChild(head);
    var ul = el("ul", "provs"), showAll = !!R.open[a.id], shown = R.preview;
    ul.id = "pv-" + String(a.id).replace(/\W/g, "_");
    function fill() {
      ul.textContent = "";
      (showAll ? provs : provs.slice(0, shown)).forEach(function (p) {
        var li = el("li", "prov");
        var h4 = el("h4"); li.appendChild(h4);
        if (isUrl(p.link)) h4.appendChild(linkTo(p.link, p.label)); else h4.appendChild(el("b", "", p.label));
        li.appendChild(el("p", showAll ? "" : "clamp", p.text));
        ul.appendChild(li);
      });
    }
    fill(); c.appendChild(ul);
    var foot = el("div", "cfoot"), fl = el("div"), fr = el("div");
    // "Show all" is there whenever some provisions are left out; how many are shown is set by fitPage().
    var b = el("button", "lnk"); b.type = "button"; b.setAttribute("aria-controls", ul.id);
    var lab = function () {
      b.hidden = !showAll && provs.length <= shown;
      b.textContent = showAll ? L.fewer : L.showAll(provs.length); b.insertAdjacentHTML("beforeend", ICON.chev); b.setAttribute("aria-expanded", String(showAll));
    };
    lab();
    b.addEventListener("click", function () { showAll = !showAll; R.open[a.id] = showAll; fill(); lab(); });
    fl.appendChild(b);
    c.fit = { total: provs.length, open: function () { return showAll; }, get: function () { return shown; },
              set: function (k) { shown = k; if (!showAll) fill(); lab(); } };
    if (isUrl(a.link)) { var o = linkTo(a.link, L.open); o.insertAdjacentHTML("beforeend", ICON.ext); fr.appendChild(o); }
    foot.appendChild(fl); foot.appendChild(fr); c.appendChild(foot);
    return c;
  }
  // Setting "pageNumbers" (for example 5): that many page numbers in a row around the current page, plus the first
  // and last page. On a phone the numbers get their own line above Previous and Next, and the first and then the
  // last page are left out when the line is too short for them.
  function pagerRun(nav, pages, run, btn) {
    var from = Math.max(1, Math.min(R.page - Math.floor(run / 2), pages - run + 1)), to = from + run - 1;
    var narrow = window.innerWidth <= 480, nums = el("span", "nums");
    function num(p) { btn(String(p), p, { cls: "num", label: L.pageOf(p, pages) }); nums.appendChild(nav.lastChild); }
    function gap() { nums.appendChild(el("span", "gap", "…")); }
    function numbers(first, last) {
      nums.textContent = "";
      if (first && from > 1) { num(1); if (from > 2) gap(); }
      for (var p = from; p <= to; p++) num(p);
      if (last && to < pages) { if (to < pages - 1) gap(); num(pages); }
    }
    function prev() { btn(L.prev, R.page - 1, { dis: R.page === 1 }); }
    nav.classList.toggle("stack", narrow);
    if (!narrow) prev();
    numbers(true, true); nav.appendChild(nums);
    if (narrow) {
      if (nums.scrollWidth > nums.clientWidth) numbers(false, true);
      if (nums.scrollWidth > nums.clientWidth) numbers(false, false);
      prev();
    }
    btn(L.next, R.page + 1, { dis: R.page === pages });
  }
  function pager(pages) {
    var nav = $("pg"); nav.textContent = ""; nav.hidden = pages <= 1; nav.setAttribute("aria-label", L.pages);
    if (pages <= 1) return;
    function btn(text, page, opts) {
      var b = el("button", opts && opts.cls, text); b.type = "button";
      if (opts && opts.label) b.setAttribute("aria-label", opts.label);
      if (page === R.page && opts && opts.cls === "num") b.setAttribute("aria-current", "page");
      if (page < 1 || page > pages || (opts && opts.dis)) b.disabled = true;
      b.addEventListener("click", function () { if (page === R.page) return; if (R.steady) { turnPage(page, true); return; } R.page = page; drawPage(R.seq, true); });
      nav.appendChild(b);
    }
    var run = parseInt(setting("pageNumbers", "0"), 10) || 0;
    if (run > 0) { pagerRun(nav, pages, Math.min(run, pages), btn); return; }
    btn(L.prev, R.page - 1, { dis: R.page === 1 });
    var show = {}; [1, pages, R.page - 1, R.page, R.page + 1].forEach(function (p) { if (p >= 1 && p <= pages) show[p] = 1; });
    var last = 0;
    Object.keys(show).map(Number).sort(function (x, y) { return x - y; }).forEach(function (p) {
      if (p - last > 1) nav.appendChild(el("span", "gap", "…"));
      btn(String(p), p, { cls: "num", label: L.pageOf(p, pages) }); last = p;
    });
    btn(L.next, R.page + 1, { dis: R.page === pages });
  }

  // ---------- Download results (CSV): every matching provision, one row each, in the columns below.
  // Rows come from the hidden sheet "Download data" (same global filters as the results), read page by page
  // through the summary data reader, so no single call hits Tableau's limits. Each page becomes one text
  // chunk of the file; the chunks are joined into the file only when it is saved.
  var DL_COLS = [
    ["Employer name"], ["Union"], ["Union local"], ["Effective date"], ["Expiry date"], ["Ratification date"],
    ["Relationship ID"], ["Provision type"], ["Clause text"], ["Clause instance number", "#"], ["PDF page number"],
    ["Agreement link", "Agreement page link"], ["Document type"], ["Location"], ["Number of employees"],
    ["Sector group", "Sector"], ["Broader public sector"], ["Labour Legislation Act"], ["NAICS sector"], ["NAICS sector code"],
    ["NAICS subsector"], ["NAICS subsector code"], ["NAICS industry"], ["NAICS industry code"], ["File ID"]
  ];
  var DL_DATES = { "effective date": 1, "expiry date": 1, "ratification date": 1 };
  // "Agreement link" in the file is the per-page link (with #page=N): in the workbook that raw field is
  // captioned "Agreement page link", while "Agreement link" is the whole-agreement link. Prefer the page link.
  var DL_PREFER = { "agreement link": ["Agreement page link", "Agreement link"] };
  function csv(v) { v = String(v == null ? "" : v); return /[",\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function dlValue(v, isDate) {
    if (!v) return "";
    var raw = v.value, f = v.formattedValue;
    if (raw === null || raw === undefined || f === "Null" || f === "%null%") return "";
    if (isDate) {   // always yyyy-mm-dd, whatever the viewer's locale
      if (raw instanceof Date && !isNaN(raw)) return raw.getUTCFullYear() + "-" + pad(raw.getUTCMonth() + 1) + "-" + pad(raw.getUTCDate());
      var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(raw)) || /^(\d{4})-(\d{2})-(\d{2})/.exec(String(f));
      if (m) return m[1] + "-" + m[2] + "-" + m[3];
      var d = new Date(f); if (!isNaN(d)) return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
      return f;
    }
    return typeof raw === "number" ? String(raw) : f;
  }
  // "Friday, December 11, 2026" / "vendredi 11 décembre 2026"
  function longDate(d) {
    try { return d.toLocaleDateString(lang === "fr" ? "fr-CA" : "en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" }); }
    catch (e) { return d.toDateString(); }
  }
  function toDate(v) {
    if (!v) return null;
    var raw = v.value, f = v.formattedValue;
    if (raw instanceof Date) return raw;
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(raw)) || /^(\d{4})-(\d{2})-(\d{2})/.exec(String(f));
    if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
    var d = new Date(f); return isNaN(d) ? null : d;
  }
  function dlIndex(columns) {
    var names = columns.map(function (c) { return norm(c.fieldName); });
    return DL_COLS.map(function (alts) {
      var keys = DL_PREFER[norm(alts[0])] || alts;
      for (var i = 0; i < keys.length; i++) { var k = names.indexOf(norm(keys[i])); if (k >= 0) return k; }
      return -1;
    });
  }
  // Download, streamed in parts so any size works without holding the whole result in memory.
  // Rows are read page by page from the hidden "Download data" sheet and written straight into part files
  // of downloadPartRows rows each (default 100,000); each part is saved as soon as it is full.
  // How much is merged depends on how many provisions match (download only; the dashboard is unchanged):
  //   1. up to downloadMax (200,000): every provision as its own row, unchanged;
  //   2. up to downloadTier3At (400,000): same agreement + provision type + PDF page merged into one row
  //      (clause texts joined with a blank line in instance order, instance numbers listed "1, 2");
  //   3. more, including the whole dataset: same agreement + provision type merged across pages, with every
  //      page number listed ("4, 39, 55") and the link to the first page.
  // Merging relies on the sheet's row order (agreement, provision type, page, ..., instance, text), which
  // keeps the rows of one group next to each other, so only the current group is held in memory.
  var CT = 8, CI = 9, CP = 10, CL = 11;   // Clause text, Clause instance number, PDF page number, Agreement link
  function num(x) { var n = parseFloat(x); return isNaN(n) ? Infinity : n; }
  function joinNonEmpty(xs, sep) { return xs.filter(function (x) { return x !== ""; }).join(sep); }
  function byPageInst(x, y) { return num(x[2]) - num(y[2]) || num(x[0]) - num(y[0]); }
  function ymd(d) { return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()); }
  function save(parts, name) {
    var blob = new Blob(parts, { type: "text/csv;charset=utf-8" });
    var url = URL.createObjectURL(blob), x = document.createElement("a");
    x.href = url; x.download = name || (setting("fileName", L.file) + "_" + ymd(new Date()) + ".csv");
    document.body.appendChild(x); x.click(); x.remove();
    return url;
  }
  var dlUrls = [];
  function clearParts() {
    dlUrls.forEach(function (u) { URL.revokeObjectURL(u); }); dlUrls = [];
    var box = $("dlparts"); box.hidden = true; box.textContent = "";
  }
  function showPart(url, name, rows) {
    var box = $("dlparts");
    if (box.hidden) { box.hidden = false; box.appendChild(el("p", "count", L.dlMulti)); box.appendChild(el("ul")); }
    var li = el("li"), a = el("a", "", name); a.href = url; a.download = name;
    li.appendChild(a); li.appendChild(document.createTextNode(" (" + rows.toLocaleString(lang === "fr" ? "fr-CA" : "en-CA") + ")"));
    box.querySelector("ul").appendChild(li);
  }
  // ---------- Download by effective year (setting downloadByYear = "1" or "panel")
  // The matching agreements are grouped by effective year, newest first, and each year is cut into files of at most
  // downloadPartRows (200,000) provisions. An agreement is never split between two files. The plan comes from the
  // agreement list already read for the results (its matching counts), so it costs no extra request. Sizes are an
  // estimate (bytesPerRow, the average of the full dataset) until the file is made; then the real size is shown.
  // "Download all results" gives one file when everything fits in 200,000 provisions, otherwise every year file.
  // yearsFirst (3) years are listed; the others are behind "Show all years".
  // downloadByYear = "panel": the page looks as without the setting. Results that fit in one file keep the plain
  // download button. When there are more, a click on that button opens the years; while they are open it stays where
  // it is, is named "Download all results", and the next click on it saves every file. "Show fewer years" and "Close" stand at the
  // end of the years. Close, Escape or a smaller result puts the years away.
  var Y = { groups: [], files: [], open: false, shown: false, shut: false, busy: false };
  function part2(n) { return (n < 10 ? "0" : "") + n; }
  function sizeText(b) {
    var m = b >= 1048576; b = b / (m ? 1048576 : 1024);
    return b.toLocaleString(lang === "fr" ? "fr-CA" : "en-CA", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + " " + L.units[m ? 1 : 0];
  }
  function planYears(rows) {
    var limit = parseInt(setting("downloadPartRows", "200000"), 10) || 200000, by = {}, base = setting("fileName", L.file) + "_" + ymd(new Date());
    rows.slice().sort(function (a, b) { return byDate("eff", true)(a, b) || abc(a.id, b.id); }).forEach(function (a) {
      var y = (/^\d{4}/.exec(String(a.eff || "")) || [""])[0], g = by[y] || (by[y] = { year: y, n: 0, files: [] }), f = g.files[g.files.length - 1];
      if (!f || (f.n && f.n + a.n > limit)) { f = { year: y, n: 0, rows: [] }; g.files.push(f); }
      f.rows.push(a); f.n += a.n; g.n += a.n;
    });
    var gs = Object.keys(by).sort(function (a, b) { return b.localeCompare(a); }).map(function (y) { return by[y]; });
    gs.forEach(function (g) { g.files.forEach(function (f, i) { f.part = part2(i + 1); f.name = base + "_" + (g.year || "No_Year") + "_Part_" + f.part + ".csv"; }); });
    return gs;
  }
  function again(f) { var x = el("a"); x.href = f.url; x.download = f.name; document.body.appendChild(x); x.click(); x.remove(); }
  function paintFile(f, doneRows) {
    if (!f.info) return;
    if (R.steady && f.url && document.body.classList.contains("narrow")) {   // narrow: a tick, so the line keeps its height
      f.info.textContent = L.dlSize(sizeText(f.size)) + " "; var tick = el("span", "", "\u2713"); tick.setAttribute("aria-hidden", "true");
      f.info.appendChild(tick); f.info.appendChild(el("span", "sr-only", L.dlDoneWord)); return;
    }
    f.info.textContent = doneRows != null ? L.dlRow(Math.min(doneRows, f.n), f.n) : f.url ? L.dlSaved(sizeText(f.size)) : L.dlSize(sizeText(f.n * (parseInt(setting("bytesPerRow", "760"), 10) || 760)));
  }
  // Setting downloadOwnFilters = "1": the workbook's "Download data" sheet does not follow the filters on the page. It
  // is filtered by File ID (one agreement has one year, employer, union, industry and sector) and by three parameters
  // of its own for what can differ inside an agreement: category, subcategory and the provision searched for. They are
  // set once, when a download starts, so people can go on filtering and searching while it runs. Between its requests
  // the download lets the page go first, and it asks for smaller pieces so that nothing waits long behind it.
  var OWN = ["Download category", "Download subcategory", "Download provision"];
  function searchState() {
    return Promise.all([R.agreeSheet.getFiltersAsync(), param(setting("provParam", "Provision search"))]).then(function (r) {
      function one(name) {
        var f = r[0].filter(function (x) { return x.fieldName === name; })[0], v = !f || f.isAllSelected ? [] : f.appliedValues || [];
        if (f && !f.isAllSelected && (f.isExcludeMode || v.length > 1)) throw new Error("Download filter not supported: " + name);
        return v.length ? String(v[0].formattedValue) : "";
      }
      return [one(setting("catField", "Provision category")), one(setting("subField", "Provision subcategory")), pval(r[1])];
    });
  }
  // start(make): waits for the results on screen to be complete, then downloads the files make() returns
  function start(make, tries, n) {
    if (setting("downloadOwnFilters", "0") !== "1") { settled().then(function () { var job = make(); if (job) download(job); }); return; }
    var epoch, run;
    if (!tries) {
      clearTimeout(Y.timer); Y.again = false;
      run = Y.run = { sig: R.sig }; run.end = new Promise(function (ok) { run.over = ok; });
      setBusyDl(true); say(L.dlPrep);
      if (R.panel) { expect(n); progress({ text: R.grouped && n === Y.total ? L.dlSome : L.dlOne, live: true }); } else { $("dlp").textContent = L.dlPrep; $("dlp").hidden = false; }
    }
    run = Y.run;
    function stop() { noLine(); setBusyDl(false); }
    function gone() { if (run.stop) run.over(); return run.stop; }   // stopped by newResults(), which has tidied up
    Promise.resolve(Y.old).then(settled).then(function () { epoch = R.epoch; return gone() ? null : searchState(); }).then(function (q) {
      if (gone()) return;
      if ((R.pending || R.epoch !== epoch) && (tries || 0) < 20) { start(make, (tries || 0) + 1); return; }
      var job = make(); if (R.panel && job) setBusyDl(false); else stop();   // the progress goes on with the download
      if (job) { job.search = run.search = q; run.sig = R.sig; job.run = run; download(job); } else { Y.run = null; run.over(); }
    }).catch(function (e) {
      if (window.console) console.error(e);
      if (gone()) return;
      Y.run = null; run.over(); stop(); say(L.dlFail); if (R.panel) progress({ alert: "error", title: L.dlTrouble, text: L.dlFail }); else $("cnt").textContent = L.showing(R.rows.length) + " " + L.dlFail;
    });
  }
  // a click while new results are still loading waits for them, so a file never mixes two searches
  function settled() {
    var end = Date.now() + 60000;
    return new Promise(function (ok) { (function look() { if (!R.pending || Date.now() > end) ok(); else setTimeout(look, 150); })(); });
  }
  function busyDl() { return Y.busy; }
  var tell = null;
  function setBusyDl(on) {
    clearInterval(tell);   // how far a long download is, for people who can't see it
    if (on && R.panel) tell = setInterval(function () { if (Y.prog && Y.prog.live) say(Y.prog.words); }, 20000);
    Y.busy = on; if (!R.panel) $("dla").setAttribute("aria-disabled", String(on)); paintButton();   // panel: buttons are never disabled (Ontario Design System), see already()
  }
  // The button beside the heading downloads the one file, or shows the download section when there are more. While the
  // section shows, the button is not there, but its place beside the heading stays empty
  // so that nothing moves; on phones, where it has a line of its own, the section takes that line.
  function paintButton() {
    var b = $("dlb"), opens = !!(R.panel && R.grouped);
    if (!R.panel) { b.setAttribute("aria-disabled", String(Y.busy)); return; }
    b.hidden = !R.rows.length; b.classList.toggle("gone", Y.shown);
    if (opens) { b.setAttribute("aria-expanded", "false"); b.setAttribute("aria-controls", "dlx"); }
    else { b.removeAttribute("aria-expanded"); b.removeAttribute("aria-controls"); }
  }
  // Panel: the download section is made of Ontario Design System parts (complete styles 10.0.0): secondary
  // buttons, links, page alerts, accordion, its type and its spacing scale (4, 8, 12, 16, 24, 32, 40, 48).
  // styled here: a browser can hold an older style sheet for a while, and the other reports keep their look
  var ODS = "#dlb,#dla{gap:4px;padding:8px 24px;min-width:160px;font-weight:600;line-height:1.5556}" +
    "#dlb:focus-visible,#dla:focus-visible,#dlt:focus-visible,#dlstop:focus-visible{outline:4px solid transparent;box-shadow:0 0 0 4px var(--focus);transition:box-shadow .1s ease-in-out}" +
    "#dlb:focus-visible,#dla:focus-visible{background:#e0f0ff;border-color:var(--blue-dark);color:var(--blue-dark)}" +
    "#dlb.gone{visibility:hidden}body.narrow #dlb.gone{display:none}body.narrow #dlb,body.narrow #dla{width:100%}" +
    // headings, from the top down: "Results" (h2), "Download your results" (h4 style), "Download by effective year" (h5 style), a year
    "#dlx #dlh{font-family:var(--raleway);font-weight:700;font-size:24px;line-height:36px;letter-spacing:.5px;margin:0 0 12px}body.narrow #dlx #dlh{font-size:20px;line-height:30px;letter-spacing:.48px}" +
    "#dlt{font-family:var(--raleway);font-weight:700;font-size:19px;line-height:28.5px;letter-spacing:.4px}body.narrow #dlt{font-size:18px;line-height:28px;letter-spacing:.48px}" +
    "#dlx .dlbox{border:0;margin:0 0 24px;padding:0 0 0 16px}body.narrow #dlx .dlbox{padding:0}#dlx>.hr{display:none}" +
    // progress of a download: a short text, "Cancel download" as a link, and a bar (ODS has none: ours, in its colours and spacing)
    "#dlslot{align-self:stretch;display:grid;min-height:48px}body.narrow #dlslot{min-height:96px}#dlslot>*{grid-area:1/1;min-width:0}#dlg{width:max-content;min-width:min(480px,100%);max-width:100%;box-sizing:border-box}body.narrow #dlg{width:auto}#dlone>#dlg{margin:0 0 24px;min-height:44px}#dlg.al{width:auto}#dlg [hidden]{display:none!important}" +
    "#dlg .pr{display:flex;flex-wrap:wrap;align-items:center;gap:0 8px;min-height:26px;font-size:16px;line-height:25.6px}body:not(.narrow) #dlg .pr{flex-wrap:nowrap}#dlg b{font-weight:700;font-variant-numeric:tabular-nums}#dlg .m{margin-left:-4px}#dlg .tick{flex:0 0 auto;width:24px;height:24px}" +
    "#dlstop{flex:0 0 auto;white-space:nowrap;margin-left:auto;line-height:25.6px}body.narrow #dlstop{margin-left:0}body:not(.narrow) #dlg.live #dlgt{margin-right:16px}body.narrow #dlone>#dlg{min-height:96px}#dlg .bar{height:8px;margin:8px 0 0;border-radius:4px;background:#ccc;overflow:hidden}#dlg .bar i{display:block;height:100%;width:0;background:var(--blue);transition:width .4s}" +
    "@media (prefers-reduced-motion:reduce){#dlg .bar i{transition:none}}@media (pointer:coarse){#dlstop{min-height:44px;margin-top:-9px;margin-bottom:-9px}body.narrow #dlstop{margin:0}body.narrow #dlslot,body.narrow #dlone>#dlg{min-height:112px}}" +
    // page alert
    "#dlal{border-left:4px solid;padding:24px;margin:8px 0}#dlal.error{border-color:#cd0000;background:#fceff0}#dlal.informational{border-color:#1080a6;background:#e2f0f4}#dlal .ah{display:flex}#dlal .ah svg{flex:0 0 auto;width:36px;height:36px;margin-right:15.2px}" +
    "#dlal .at{margin:0 0 12px;padding-top:2px;font-family:var(--raleway);font-weight:700;font-size:24px;line-height:36px;letter-spacing:.5px}#dlal p{margin:0 0 8px 52px;font-size:16px;line-height:25.6px}" +
    "body.narrow #dlal .ah svg{width:32px;height:32px}body.narrow #dlal .at{font-size:20px;line-height:30px;letter-spacing:.48px}body.narrow #dlal p{margin-left:0}" +
    // accordion
    "#dlacc{border-top:2px solid #ccc;border-bottom:2px solid #ccc;margin:0 0 40px}#dlx .h5.y{margin:0}#dlt{display:flex;align-items:flex-start;gap:8px;box-sizing:border-box;width:100%;margin:0;padding:12px 8px;border:0;background:none;color:var(--blue);text-align:left;cursor:pointer}" +
    "#dlt svg{flex:0 0 auto;width:28px;height:28px}#dlt[aria-expanded=true] svg{transform:rotate(180deg)}#dlt:hover,#dlt:focus-visible{background:#f2f2f2;color:var(--blue-dark)}#dlt:focus-visible{box-shadow:inset 0 0 0 4px var(--focus)}#dlt:active{color:var(--blue-active)}" +
    "#dlyc{padding:12px 12px 32px;margin-left:32px}body.narrow #dlyc{margin-left:0}#dlx.shut #dlyc{display:none}@media (max-width:340px){#dlyc{padding-left:0;padding-right:0}}" +
    "#dlx .yr{padding:16px 0}#dlx .yr h5{margin:0 0 8px;font-size:16px;line-height:25.6px;font-weight:400}#dlx .yr li{padding-left:16px}body.narrow #dlx .yr li{padding-left:0}#dlx .yr .lnk{gap:4px}#dlx .more{margin:16px 0 0}" +
    "@media (forced-colors:active){#dlb:focus-visible,#dla:focus-visible,#dlt:focus-visible,#dlstop:focus-visible{outline-color:Highlight}#dlg .bar{border:1px solid CanvasText}#dlg .bar i{background:Highlight}}";
  // "Download by effective year" is an accordion: the heading holds a button that opens and closes the years. A download
  // goes on while they are closed.
  function initYearsHead() {
    var old = $("dlyh"), h = el("h4", old.className), b = el("button"), box = el("div"), c = el("div");
    old.parentNode.replaceChild(h, old); h.id = "dlyh";   // one level below "Download your results", with the years below it
    b.id = "dlt"; b.type = "button"; b.innerHTML = ICON.chev; b.appendChild(el("span", "", L.dlYears)); h.appendChild(b);
    box.id = "dlacc"; c.id = "dlyc"; h.parentNode.insertBefore(box, h); box.appendChild(h); box.appendChild(c);
    [$("dlyp"), $("dlyl"), $("dlmore")].forEach(function (x) { c.appendChild(x); });
    c.setAttribute("role", "region"); c.setAttribute("aria-labelledby", "dlt"); b.setAttribute("aria-controls", "dlyc");
    b.addEventListener("click", function () { openYears(Y.shut); });
  }
  // ---------- Progress of a download (panel). In the section it is under "Download all results (CSV)", in a space that is
  // kept free for it, so the years below don't move. With one file there is no section: it gets a row of its own below the
  // heading, which moves the cards once when it comes and once when it goes. The buttons stay as they are.
  // progress({ text, more, part (0 to 1), n (provisions so far), live (running, can be cancelled), done }), progress({ alert: "error" or
  // "informational", title, text }) or progress(null): nothing, and the note about allowing several downloads is back.
  // While it runs, "more" is for screen readers only.
  // A quick download doesn't show it: it shows after downloadShowAfterMs (2 s) and stays for at least downloadMinShowMs
  // (1.5 s). Up to downloadQuickRows (10,000) provisions take 2 to 4 s in Tableau, so those get downloadQuickMs (4 s).
  function ms(name, other) { var n = parseInt(setting(name, ""), 10); return isNaN(n) ? other : n; }
  function expect(n) {
    Y.wait = n && n <= ms("downloadQuickRows", 10000) ? ms("downloadQuickMs", 4000) : ms("downloadShowAfterMs", 2000); Y.asked = Date.now(); clearTimeout(Y.late);
  }
  // a click on a download button while a file is prepared: nothing new starts, but it shows what is going on
  function already() {
    if (!R.panel) return;
    if (Y.prog && Y.prog.live && !Y.since && Date.now() - Y.asked > 600) { Y.wait = 0; progress(Y.prog); }   // not for a double click
    say(L.dlAlready);
  }
  function initProgress(b) {
    var st = el("style"), one = el("div"), slot = el("div"), g = el("div"), row = el("div", "pr"), c = el("button", "lnk"), bar = el("div", "bar"), al = el("div");
    st.textContent = ODS; document.head.appendChild(st);
    one.id = "dlone"; $("dlx").parentNode.insertBefore(one, $("dlx"));
    slot.id = "dlslot"; g.id = "dlg"; g.hidden = true; c.id = "dlstop"; c.type = "button"; c.textContent = L.dlCancel; al.id = "dlal";
    row.innerHTML = ICON.ok; row.appendChild(el("b")); row.lastChild.id = "dlgt"; row.appendChild(el("span", "m")); row.appendChild(c);
    bar.appendChild(el("i")); bar.setAttribute("role", "progressbar"); bar.setAttribute("aria-valuemin", "0"); bar.setAttribute("aria-valuemax", "100"); bar.setAttribute("aria-labelledby", "dlgt");
    g.appendChild(row); g.appendChild(bar); g.appendChild(al);
    slot.appendChild(g); slot.appendChild($("dlw")); $("dlbox").insertBefore(slot, $("dlm"));
    c.addEventListener("click", function () { cancel(); });
  }
  function progress(s) {
    var g = $("dlg"), inside = g.contains(document.activeElement), big = Y.shown, before = Y.home, now = Date.now(), live = !!(s && s.live);
    clearTimeout(Y.gone); clearTimeout(Y.late); Y.prog = s;
    if (s) s.words = s.alert ? s.title + ". " + s.text : s.text + (s.part == null ? "" : L.dlPct(pct(s.part), s.n)) + (s.more ? ". " + s.more : ".");
    var hold = live && !Y.since && now - Y.asked < Y.wait;
    if (hold) Y.late = setTimeout(function () { progress(Y.prog); }, Y.asked + Y.wait - now);
    Y.since = live && !hold ? Y.since || now : 0;
    if (hold) s = null;
    g.hidden = !s; $("dlw").style.visibility = s ? "hidden" : "";   // it keeps its height: note and progress share one space
    var home = $(big ? "dlslot" : "dlone"), al = $("dlal"), row = g.firstChild, bar = row.nextSibling;
    if (g.parentNode !== home) home.insertBefore(g, big ? $("dlw") : null);
    g.classList.toggle("live", live); g.classList.toggle("al", !!(s && s.alert)); bar.hidden = !s || !live;
    row.hidden = !s || !!s.alert; al.hidden = !s || !s.alert;
    if (s && s.alert) {
      al.className = s.alert; al.innerHTML = '<div class="ah">' + ICON[s.alert] + "</div>";
      var t = el("div", "at", s.title); t.setAttribute("role", "heading"); t.setAttribute("aria-level", big ? "4" : "3");
      al.firstChild.appendChild(t); al.appendChild(el("p", "", s.text));
    } else if (s) {
      var m = g.querySelector(".m");
      $("dlgt").textContent = s.text + (s.part == null ? "" : L.dlPct(pct(s.part), s.n)); $("dlstop").hidden = !live;
      bar.setAttribute("aria-valuenow", String(pct(s.part || 0))); bar.firstChild.style.width = pct(s.part || 0) + "%"; g.querySelector(".tick").toggleAttribute("hidden", !s.done);
      m.textContent = s.more || ""; m.hidden = !s.more || live;
    }
    paintButton();
    if (inside && !live) $(big ? "dla" : "dlb").focus();   // "Cancel download" is gone
    Y.home = !s ? "" : s.alert ? "alert" : big ? "" : "row";   // in the section only an alert needs more room
    if (Y.home !== before) fitPage();
    if (s && s.done && !big) Y.gone = setTimeout(function () { if (Y.prog === s) progress(null); }, 5000);
  }
  function pct(x) { return Math.min(100, Math.floor(x * 100)); }
  // the end of a download: a quick one that never showed says nothing more on the screen, unless something went wrong
  function endProgress(s) {
    var left = Y.since ? Y.since + ms("downloadMinShowMs", 1500) - Date.now() : 0;
    if (!Y.since && s && !s.alert) s = null;
    if (left > 0) { clearTimeout(Y.late); Y.late = setTimeout(function () { progress(s); }, left); } else progress(s);
  }
  // the line of the running download goes
  function noLine() { if (R.panel) progress(null); else { $("dlp").hidden = true; $("dlp").textContent = ""; } }
  // "Cancel download": the unfinished file is dropped, files already saved stay
  function cancel() {
    var run = Y.run, n = run && run.saved || 0, big = Y.shown;
    if (!run && !Y.again) return;   // the file was saved a moment ago
    clearTimeout(Y.timer); Y.again = false;
    if (run) stopRun(run);
    var more = n ? L.dlFiles(n) : "";
    progress(big ? { text: L.dlCancelled, more: more } : null);
    $(big ? "dla" : "dlb").focus(); say(L.dlCancelled + (more ? " " + more : ""));
  }
  function paintYearsHead() { $("dlx").classList.toggle("shut", Y.shut); $("dlt").setAttribute("aria-expanded", String(!Y.shut)); }
  function openYears(on) { Y.shut = !on; paintYearsHead(); fitPage(); $("dlt").focus(); }
  function showSection(byItself) {
    Y.shown = true; Y.shut = false; $("dlx").hidden = false; paintYearsHead(); paintButton(); fitPage();
    if (!byItself) $("dlh").focus();   // the button that was clicked is gone
  }
  // New results while a download runs (own filters): the download stops and its unfinished file is dropped; files already
  // saved stay. If the new results fit in one file, that file starts by itself once the filters have been left alone for a
  // moment. If not, the years of the new results show and nothing starts without a click.
  // Y.run is the download that runs, from the click on. Y.old settles when the stopped one has let go of the sheet.
  function newResults() {
    var run = Y.run;
    if (!run && Y.prog) progress(null);   // what it says was about the earlier results
    if (run && run.sig === R.sig) {
      // the same agreements and counts: only a different search or category makes it another file
      if (!run.search) return;
      Y.check = true;
      searchState().then(function (q) { return q.join("\u0001") === run.search.join("\u0001"); }, function () { return false; }).then(function (alike) {
        Y.check = false;
        if (!alike && Y.run === run) { stopRun(run); restart(); }
      });
      return;
    }
    if (run) stopRun(run);
    if (run || Y.again) restart();
  }
  function stopRun(run) { run.stop = true; Y.was = !!Y.since; Y.old = run.end; Y.run = null; noLine(); setBusyDl(false); }
  function restart() {
    function line(state, words) { progress(state); say(L.showing(R.rows.length) + " " + words); }
    expect(Y.total); if (Y.was) Y.wait = 0;   // it was on the screen already: it stays there
    var quietFor = parseInt(setting("downloadRestartAfter", "1500"), 10) || 1500;
    Y.again = true; clearTimeout(Y.timer);
    if (R.grouped) { showSection(true); line({ alert: "informational", title: L.dlPick[0], text: L.dlPick[1] }, L.dlPick.join(". ")); }
    else if (R.rows.length) line({ text: L.dlOne, live: true }, L.dlAgain);
    // more changes on their way: newResults() comes back here with them
    Y.timer = setTimeout(function look() {
      if (R.pending) { Y.timer = setTimeout(look, 300); return; }
      Y.again = false;
      if (!R.grouped && R.rows.length && R.sig != null) Y.all();
    }, quietFor);
  }
  function partLimit() { return parseInt(setting("downloadPartRows", "200000"), 10) || 200000; }
  function initYears(b) {
    function all() {
      if (busyDl()) { already(); return; }
      start(function () {
        if (!R.rows.length) return null;
        if (Y.total <= partLimit()) return { files: [{ name: setting("fileName", L.file) + "_" + ymd(new Date()) + ".csv", rows: R.rows, n: Y.total }], whole: true };
        Y.files.forEach(function (f) { if (f.url) again(f); });   // already made: save again, nothing to read
        var left = Y.files.filter(function (f) { return !f.url; });
        return left.length ? { files: left } : null;
      }, 0, Y.total);
    }
    Y.all = all;
    if (R.panel) {
      b.addEventListener("click", function () { if (R.grouped) showSection(); else all(); });
      initProgress(b); b = $("dla"); b.hidden = false; $("dlh").tabIndex = -1; initYearsHead();
      $("dlx").addEventListener("keydown", function (e) { if (e.key === "Escape" && !Y.shut) openYears(false); });
    }
    b.textContent = ""; b.innerHTML = ICON.dl; b.appendChild(document.createTextNode(R.panel ? L.dlAll : setting("downloadLabel", L.dlAll)));
    $("dlh").textContent = L.dlHead; if (!R.panel) $("dlyh").textContent = L.dlYears;
    $("dli").textContent = L.dlIntro; $("dlyp").textContent = L.dlYearsHint;
    var w = $("dlw"); w.appendChild(document.createTextNode(L.dlAllow[0])); w.appendChild(el("b", "", L.dlAllow[1])); w.appendChild(document.createTextNode(L.dlAllow[2]));
    $("dlbox").insertBefore(b, R.panel ? $("dlslot") : w); if (!R.panel) $("dlbox").appendChild($("dlp"));
    b.addEventListener("click", all);
    $("dlmore").addEventListener("click", function () { Y.open = !Y.open; showYears(); fitPage(); });
  }
  function showYears() {
    var first = parseInt(setting("yearsFirst", "3"), 10) || 3, m = $("dlmore"), n = Y.groups.length;
    Array.prototype.forEach.call($("dlyl").children, function (li, i) { li.hidden = !Y.open && i >= first; });
    m.hidden = n <= first; m.textContent = Y.open ? L.dlFewYears : L.dlMoreYears(n); m.insertAdjacentHTML("afterbegin", ICON.chev);
    m.setAttribute("aria-expanded", String(Y.open));
  }
  function drawYears() {
    // files of the earlier results: free them, but leave the browser time to finish saving
    var old = Y.files.filter(function (f) { return f.url; }).map(function (f) { return f.url; });
    if (old.length) setTimeout(function () { old.forEach(function (u) { URL.revokeObjectURL(u); }); }, 60000);
    Y.groups = planYears(R.rows.filter(function (a) { return a.n > 0; }));
    Y.files = Y.groups.reduce(function (t, g) { return t.concat(g.files); }, []);
    Y.total = Y.files.reduce(function (t, f) { return t + f.n; }, 0);
    R.grouped = Y.files.length > 0 && (!R.panel || Y.total > partLimit());
    if (!R.grouped) Y.shown = false;
    $("dlx").hidden = !R.grouped || (R.panel && !Y.shown); $("dlm").textContent = "";
    paintButton();
    var box = $("dlyl"); box.textContent = "";
    Y.groups.forEach(function (g) {
      var li = el("li", "yr"), h = el(R.panel ? "h5" : "h4"), ul = el("ul");
      h.appendChild(el("b", "", g.year || L.dlNoYear)); h.appendChild(document.createTextNode(L.dlCount(g.n))); li.appendChild(h);
      g.files.forEach(function (f) {
        var row = el("li"), b = el("button", "lnk"); b.type = "button"; b.innerHTML = ICON.dl;
        var t = el("span", "u", L.dlPart(f.part)); t.appendChild(el("span", "sr-only", ", " + (g.year || L.dlNoYear))); b.appendChild(t);
        f.info = el("span", "sz"); paintFile(f);
        b.addEventListener("click", function () {
          if (f.url) { again(f); return; }
          if (busyDl()) { already(); return; }
          start(function () { return Y.files.indexOf(f) >= 0 && !f.url ? { files: [f] } : null; }, 0, f.n);
        });
        row.appendChild(b); row.appendChild(f.info); ul.appendChild(row);
      });
      li.appendChild(ul); box.appendChild(li);
    });
    showYears();
  }
  // The full dataset is published as the assets of the GitHub release "full-dataset" (see
  // .github/workflows/full-dataset.yml). List its CSV files as links; the list is fetched once per session.
  // job (by effective year only): { files: [{ name, rows, n }], whole: true when they are all the results }.
  // Each file is read and saved on its own. Without a job everything goes into numbered parts, as described above.
  function download(job) {
    var files = job && job.files, src = R.rows, epoch = R.epoch, own = job && job.search, run = job && job.run;
    if (files) { src = []; files.forEach(function (f, i) { f.rows.forEach(function (a) { src.push({ id: a.id, n: a.n, f: i }); }); }); }
    if (busyDl()) return;
    if (!R.dlSheet) return downloadOld();
    // Merging is off by default: every provision is its own row. Set downloadMax / downloadTier3At to turn the
    // tiered merging back on (tier 2 above downloadMax, tier 3 above downloadTier3At).
    var max = parseInt(setting("downloadMax", "100000000"), 10) || 100000000;
    var t3 = parseInt(setting("downloadTier3At", "100000000"), 10) || 100000000;
    var partRows = parseInt(setting("downloadPartRows", "200000"), 10) || 200000;
    var per = parseInt(setting("downloadPage", "10000"), 10) || 10000;   // shorter requests: Tableau greys the dashboard while a long one runs
    // No fixed waits by default: pauses switch on (and slices shrink) only once Tableau refuses a request.
    var pause = parseInt(setting("downloadPause", "0"), 10) || 0;
    // A big download is read in slices of whole agreements (about downloadBatchRows provisions each, default 100,000): the
    // Download data sheet is filtered to one slice's File IDs at a time, so Tableau never has to prepare
    // millions of rows at once (that is what set off "Request Count Exceeded").
    var sliceAt = parseInt(setting("downloadSliceAt", "100000"), 10) || 100000;
    var batchRows = parseInt(setting("downloadBatchRows", own ? "5000" : "100000"), 10) || 100000;
    var batchIds = parseInt(setting("downloadBatchIds", "5000"), 10) || 5000;
    var batchPause = parseInt(setting("downloadBatchPause", "0"), 10) || 0;
    // With its own filters (downloadOwnFilters) the slices are small: Tableau covers the whole dashboard, and stops scrolling
    // and clicks, once it prepares a slice for more than 0.4 s. 50,000 rows took 2 to 3 s, 5,000 about 0.5 s, and a file
    // is ready as soon.
    // Slices adapt: one that Tableau prepares quickly makes the next one bigger (fewer, cheaper round trips),
    // up to downloadBatchMax; a refusal halves the slice and turns on pauses for the rest of the download.
    var batchMax = parseInt(setting("downloadBatchMax", own ? "5000" : "200000"), 10) || 200000;
    var batchMin = parseInt(setting("downloadBatchMin", own ? "2000" : "25000"), 10) || 25000;
    var slicePrep = parseInt(setting("downloadSliceMs", "4000"), 10) || 4000;   // own filters: how long Tableau may take to prepare one slice
    var fastSlice = parseInt(setting("downloadFastSliceMs", "15000"), 10) || 15000;
    // own filters: every slice costs four or five requests, so they grow to downloadBatchIdle while nobody uses the report
    var batchIdle = own ? parseInt(setting("downloadBatchIdle", "15000"), 10) || 15000 : 0;
    var slowed = false, refusals = 0, t0 = Date.now();
    var idField = setting("downloadIdField", "File ID");
    var waits = String(setting("downloadRetryWaits", own ? "3,15,30,60,120,240" : "15,30,60,120,240")).split(",").map(function (x) { return parseInt(x, 10) * 1000 || 0; });
    var prog = $("dlp"), lastText = "", savedCount = 0, after = null;   // after: what the panel says at the end
    function sleep(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
    // own filters: the progress of this download; back() shows it again after a wait
    var part = null, count = 0, back = function () { status(files && files.length > 1 ? L.dlSome : L.dlOne); };
    function status(text, more) {
      if (run && run.stop) return;
      if (R.panel) { progress({ text: text, more: more, part: part, n: count, live: true }); return; }
      prog.hidden = false; prog.textContent = lastText = text + "." + (more ? " " + more : "");
    }
    // stopped by newResults() or cancel(): whatever comes next ends here, without a word
    function alive() { if (run && run.stop) { var e = new Error("Download stopped: the results changed"); e.stopped = true; throw e; } }
    // a wait that ends early when the download is stopped
    function rest(ms) {
      var end = Date.now() + ms;
      return new Promise(function (ok) { (function look() { if (Date.now() >= end || (run && run.stop)) ok(); else setTimeout(look, Math.min(200, end - Date.now())); })(); });
    }
    function slowDown() {
      if (!slowed) { slowed = true; pause = Math.max(pause, 500); batchPause = Math.max(batchPause, 3000); }
      // small slices mean many requests: when Tableau refuses, ask less often instead of for less
      if (own) { batchMax = Math.max(batchMax, 20000); batchRows = 20000; }
      else batchRows = Math.max(batchMin, Math.round(batchRows / 2));
    }
    // When Tableau refuses a request (for example "Request Count Exceeded"), wait longer each time and try
    // the same step again, keeping everything read so far. After the last wait, give up.
    function retry(fn, onRetry) {
      function go(n) {
        return Promise.resolve().then(alive).then(fn).catch(function (e) {
          alive();
          if (window.console) console.warn("Download step failed, attempt " + (n + 1), e);
          if (n >= waits.length) { e.rateLimited = true; throw e; }
          refusals++;
          if (own) {   // the first, short wait goes unsaid: one step can fail for other reasons
            if (n) { slowDown(); Y.refused = Date.now(); status(L.dlBusy, L.dlBusyMore); if (n === 1) say(L.dlBusy + ". " + L.dlBusyMore); }
            return rest(waits[n]).then(function () { alive(); if (n) back(); return onRetry ? onRetry(n) : null; }).then(function () { return go(n + 1); });
          }
          slowDown();
          var left = Math.round(waits[n] / 1000);
          prog.hidden = false; prog.textContent = L.dlWait(left); say(L.dlWait(left));
          var tick = setInterval(function () { left = Math.max(0, left - 5); prog.textContent = L.dlWait(left); }, 5000);
          return sleep(waits[n]).then(function () {
            clearInterval(tick); prog.textContent = lastText;
            return onRetry ? onRetry(n) : null;
          }).then(function () { return go(n + 1); });
        });
      }
      return go(0);
    }
    if (files) partRows = Infinity;   // the files are already cut to size
    var matching = src.reduce(function (t, a) { return t + (a.n || 0); }, 0);
    var sliced = !!own || (files && !job.whole) || (matching > sliceAt && src.length > 1);
    // The next slice: whole agreements, in list order, up to about batchRows provisions (batchRows changes as
    // the download goes). null when every agreement has been read.
    var pos = 0, slices = 0, curFile = 0, fileEnds = true;   // a slice never covers two files
    function nextBatch() {
      if (!sliced) return pos++ ? null : [];
      if (pos >= src.length) return null;
      var ids = [], size = 0;
      curFile = src[pos].f;
      while (pos < src.length) {
        var a = src[pos];
        if (a.f !== curFile) break;
        if (ids.length && (size + (a.n || 0) > batchRows || ids.length >= batchIds)) break;
        ids.push(a.id); size += a.n || 0; pos++;
      }
      fileEnds = pos >= src.length || src[pos].f !== curFile;
      return ids;
    }
    function narrow(ids) {
      if (!sliced) return Promise.resolve();
      // the first slice starts right after the click, without waiting for a quiet moment
      return calm().then(function () { return slices ? quiet() : null; }).then(function () { return retry(function () { return R.dlSheet.applyFilterAsync(idField, ids, tableau.FilterUpdateType.Replace); }); });
    }
    // own filters: whoever uses the page goes first; the download asks Tableau for more once their results are in
    function calm() {
      if (!own) return Promise.resolve();
      var end = Date.now() + 60000;
      return new Promise(function (ok) { (function look() { if (!(R.pending || R.turning || Y.check) || Date.now() > end || (run && run.stop)) ok(); else setTimeout(look, 100); })(); }).then(alive);
    }
    // ... and waits for a moment when nobody scrolls, clicks, types or moves the mouse, but not for ever
    function quiet() {
      if (!own) return Promise.resolve();
      var from = Date.now();
      return new Promise(function (ok) {
        (function look() {
          var t = Date.now(), w = t - from;
          if ((run && run.stop) || (t - used.act >= 1500 || w > 15000) && (t - used.move >= 400 || w > 2500)) ok(); else setTimeout(look, 100);
        })();
      });
    }
    function setOwn() {
      if (!own) return Promise.resolve();
      return Promise.all(OWN.map(function (name, i) { return param(setting(["downloadCatParam", "downloadSubParam", "downloadProvParam"][i], name)); })).then(function (ps) {
        return ps.reduce(function (before, p, i) {
          return before.then(function () {
            if (!p) throw new Error("Missing parameter: " + OWN[i]);
            return pval(p) === own[i] ? null : retry(function () { return p.changeValueAsync(own[i]); });
          });
        }, Promise.resolve());
      });
    }
    var firstIds = nextBatch();
    if (files) { $("dlm").textContent = ""; if (!own) files.forEach(function (f) { paintFile(f, 0); }); } else clearParts();
    // By effective year: stop if the search or filters change meanwhile, instead of saving a file that mixes two searches
    function same() {
      if (!files || own) return Promise.resolve();
      return settled().then(function () { if (R.epoch !== epoch) { var e = new Error("Results changed during download"); e.changed = true; throw e; } });
    }
    setBusyDl(true); if (!run) say(L.dlPrep);
    if (own && Date.now() - (Y.refused || 0) < 120000) slowDown();   // refused a moment ago: start gently
    if (own) back();
    var reader = null, gate = null, upd = null;
    // Narrow the sheet to the first slice BEFORE switching it on: the Download data sheet returns no rows
    // unless the hidden parameter "Download active" is 1, so it is never computed for the whole dataset.
    narrow(firstIds).then(setOwn).then(function () {
      return param(setting("downloadParam", "Download active"));
    }).then(function (p) {
      gate = p;
      return p ? retry(function () { return p.changeValueAsync(1); }) : null;
    }).then(function () {
      return R.dlSheet.getDataSourcesAsync().then(function (ds) {
        ds.forEach(function (d) { var x = d.extractUpdateTime ? new Date(d.extractUpdateTime) : null; if (x && !isNaN(x) && (!upd || x > upd)) upd = x; });
      }).catch(function () {});
    }).then(function () {
      var total = matching, tier = 0, first = "", idx = null, done = 0, partNo = 0, inPart = 0, chunk = [], parts = null, saved = [];
      var head = DL_COLS.map(function (c) { return csv(c[0]); }).join(",");
      var base = setting("fileName", L.file) + "_" + ymd(new Date());
      var dates = DL_COLS.map(function (c) { return !!DL_DATES[norm(c[0])]; });
      var cur = null, curKey = null;
      function setTier(n) {
        tier = n <= max ? 1 : n <= t3 ? 2 : 3;
        first = csv(L.dlToday(longDate(new Date()), upd ? longDate(upd) : "") + (tier > 1 ? " " + L.dlTier[tier] : ""));
      }
      function line(v) { return v.map(csv).join(","); }
      function startPart() { parts = ["﻿" + first + "\r\n" + head]; inPart = 0; }
      function finishPart(last) {
        if (chunk.length) { parts.push("\r\n" + chunk.join("\r\n")); chunk = []; }
        if (!inPart && partNo > 0) return;
        partNo++;
        saved.push({ parts: parts, rows: inPart });
        // name parts like the public search tool: _Part_0001, _Part_0002 ... (a single file gets no suffix)
        if (!last || partNo > 1) {
          var item = saved.shift(), name = base + "_Part_" + ("000" + partNo).slice(-4) + ".csv";
          var url = save(item.parts, name); dlUrls.push(url); showPart(url, name, item.rows); savedCount = partNo;
        }
        parts = null;
      }
      function emit(rowText) {
        if (!parts) startPart();
        chunk.push(rowText); inPart++;
        if (chunk.length >= 5000) { parts.push("\r\n" + chunk.join("\r\n")); chunk = []; }
        if (inPart >= partRows) finishPart(false);
      }
      function flushGroup() {
        if (!cur) return;
        var items = cur.items;
        items.sort(byPageInst);
        if (tier === 3) {
          var seen = {}, pages = [];
          items.forEach(function (x) { if (x[2] !== "" && !seen[x[2]]) { seen[x[2]] = 1; pages.push(x[2]); } });
          merged(cur.v, items, pages.join(", "), items[0][3]);
        } else {
          merged(cur.v, items, items[0][2], items[0][3]);
        }
        cur = null;
      }
      function merged(v, items, pages, link) {
        var o = v.slice();
        o[CI] = joinNonEmpty(items.map(function (x) { return x[0]; }), ", ");
        o[CT] = joinNonEmpty(items.map(function (x) { return x[1]; }), "\n\n");
        o[CP] = pages; o[CL] = link;
        emit(line(o));
      }
      var fileFrom = 0;   // rows read before the current file
      function finishFile() {
        return same().then(function () {
          if (!parts) startPart();
          if (chunk.length) { parts.push("\r\n" + chunk.join("\r\n")); chunk = []; }
          var f = files[curFile], blob = new Blob(parts, { type: "text/csv;charset=utf-8" });
          f.size = blob.size; f.url = save([blob], f.name); partNo++; savedCount = partNo; if (run) run.saved = partNo; parts = null; inPart = 0; fileFrom = done;
          if (!f.info) (function (u) { setTimeout(function () { URL.revokeObjectURL(u); }, 60000); })(f.url);   // "all results" in one file: not kept
          paintFile(f);
          // the results changed meanwhile and this file is no longer listed: free it once the browser has saved it
          if (f.info && Y.files.indexOf(f) < 0) (function (u) { setTimeout(function () { URL.revokeObjectURL(u); }, 60000); })(f.url);
        });
      }
      function showProg() {
        // own filters: progress stays on the line under the heading, because a longer text beside a file can wrap and move the page
        if (files && !own) paintFile(files[curFile], done - fileFrom);
        if (files && !own && files.length === 1 && files[0].info) return;   // the line of that file says it
        if (R.panel) {
          var f = files[Math.min(curFile, files.length - 1)], many = files.length > 1; part = total ? done / total : 0; count = Math.min(done, total);
          back = function () {
            status(many ? L.dlFileOf(curFile + 1, files.length) : f.info ? L.dlYearFile(f.year || L.dlNoYear, f.part) : L.dlOne, (partNo ? L.dlFiles(partNo) : ""));
          };
          back(); return;
        }
        prog.hidden = false;
        prog.textContent = lastText = L.dlProg(Math.min(done, total), total) + (partNo ? " " + L.dlPartsDone(partNo) : "");
      }
      function openReader() { return retry(function () { return R.dlSheet.getSummaryDataReaderAsync(per, { ignoreSelection: true }); }); }
      // Read one slice page by page. A failed page is retried with growing waits; from the second retry on,
      // the reader is made again (Tableau may have dropped it) and reading resumes at the same page.
      function readSlice(rd) {
        var count = rd.totalRowCount;
        function getPage(i) {
          return retry(function () { return rd.getPageAsync(i); }, function (n) {
            if (n < 1) return null;
            var old = rd;
            return R.dlSheet.getSummaryDataReaderAsync(per, { ignoreSelection: true }).then(function (nr) {
              old.releaseAsync().catch(function () {});
              if (nr.totalRowCount !== count) { nr.releaseAsync().catch(function () {}); throw new Error("Data changed during download"); }
              rd = reader = nr;
            }).catch(function (e) { if (window.console) console.warn("Could not reopen the reader", e); });
          });
        }
        function page(i) {
          if (i >= rd.pageCount) return Promise.resolve();
          return calm().then(function () { return getPage(i); }).then(function (t) {
            if (!idx) idx = dlIndex(t.columns);
            t.data.forEach(function (row) {
              var v = idx.map(function (k, j) { return k < 0 ? "" : dlValue(row[k], dates[j]); });
              if (tier === 1) { emit(line(v)); return; }
              var key = v.filter(function (x, j) { return j !== CT && j !== CI && (tier === 2 || (j !== CP && j !== CL)); }).join("\u0001");
              if (!cur || key !== curKey) { flushGroup(); cur = { v: v, items: [] }; curKey = key; }
              cur.items.push([v[CI], v[CT], v[CP], v[CL]]);
            });
            done += t.data.length; showProg();
            // a pause between pages so a large download doesn't flood Tableau Cloud with requests
            return (own ? rest : sleep)(pause).then(function () { return page(i + 1); });
          });
        }
        return page(0).then(function () { flushGroup(); return rd.releaseAsync().catch(function () {}); })
          .then(function () { reader = null; });
      }
      function slice(ids) {
        if (!ids) return Promise.resolve();
        var start = Date.now(), before = refusals, prepMs = 0, rows0 = done;
        slices++;
        return (slices > 1 ? (own ? rest : sleep)(batchPause).then(calm).then(function () { start = Date.now(); return narrow(ids); }) : calm())
          .then(openReader).then(function (rd) {
            reader = rd; prepMs = Date.now() - start;
            if (!tier) { if (!sliced) total = rd.totalRowCount; setTier(total); }
            showProg();
            return readSlice(rd);
          }).then(function () { return files && fileEnds ? finishFile() : same(); }).then(function () {
            var ms = Date.now() - start;
            if (window.console) console.info("Download slice " + slices + ": " + (done - rows0) + " rows from " + ids.length +
              " agreements, prepared in " + prepMs + " ms, read in " + (ms - prepMs) + " ms");
            // quick and no refusal: ask for a bigger slice next time
            if (own) {
              if (prepMs > slicePrep * 1.5) batchRows = Math.max(batchMin, Math.round(batchRows * 0.6));
              else if (refusals === before && prepMs < slicePrep * 0.75) {
                var alone = Date.now() - Math.max(used.act, used.move, t0) > 10000;
                batchRows = Math.min(Math.max(batchMax, alone ? batchIdle : 0), Math.round(batchRows * 1.5));
              }
            } else if (sliced && refusals === before && prepMs < fastSlice) batchRows = Math.min(batchMax, Math.round(batchRows * 1.5));
            return slice(nextBatch());
          });
      }
      return slice(firstIds).then(function () {
        if (window.console) console.info("Download finished: " + done + " rows in " + slices + " slice(s), " +
          Math.round((Date.now() - t0) / 1000) + " s, " + refusals + " refusal(s)");
        if (R.panel) { after = { text: L.dlComplete, more: L.dlFiles(partNo), done: true }; say(L.dlComplete + " " + after.more); return; }
        if (files) { say(partNo > 1 ? L.dlPartsDone(partNo) : L.dlDone); return; }
        if (!tier) setTier(0);
        if (!parts && partNo === 0) startPart();   // no rows: still give a file with the header
        if (parts) finishPart(true);
        if (saved.length) { var url = save(saved[0].parts); dlUrls.push(url); }   // everything fit in one file
        say(partNo > 1 ? L.dlPartsDone(partNo) : L.dlDone);
      });
    }).catch(function (e) {
      if (e && e.stopped) return;
      if (window.console) console.error(e);
      var m = e && e.changed ? L.dlChanged : e && e.rateLimited ? L.dlStopped(savedCount) : L.dlFail;
      say(m); if (R.panel) after = { alert: "error", title: L.dlTrouble, text: m }; else if (files && !$("dlx").hidden) $("dlm").textContent = m; else $("cnt").textContent = L.showing(R.rows.length) + " " + m;
    }).then(function () {
      if (reader) reader.releaseAsync().catch(function () {});
      // (own filters: the slice filter stays, because clearing it late could undo the start of the next download)
      // switch the sheet off first, then drop the slice filter, so the whole dataset is never computed
      var off = gate ? gate.changeValueAsync(0).catch(function () {}) : Promise.resolve();
      if (sliced && !own) off.then(function () { return R.dlSheet.clearFilterAsync(idField).catch(function () {}); });
      if (files) files.forEach(function (f) { paintFile(f); });
      if (run) off.then(run.over);
      if (run && run.stop) return;   // the line and buttons already belong to the new results
      if (run) { Y.run = null; Y.old = run.end; }
      if (R.panel) endProgress(after); else { prog.hidden = true; prog.textContent = ""; }
      setBusyDl(false);
    });
  }
  // Fallback when the workbook has no "Download data" sheet: the earlier, smaller download built from the
  // results and provisions sheets (12 columns, up to downloadMax provisions).
  function downloadOld() {
    var b = $("dlb");
    var max = parseInt(setting("downloadMax", "60000"), 10) || 60000;
    var total = R.rows.reduce(function (s, a) { return s + a.n; }, 0);
    if (total > max) { say(L.dlBig); $("cnt").textContent = L.showing(R.rows.length) + " " + L.dlBig; return; }
    b.setAttribute("aria-disabled", "true"); say(L.dlPrep);
    var me = R.seq;
    provsFor(R.rows.map(function (a) { return a.id; })).then(function (by) {
      var head = [L.rid, L.emp, L.tu, L.period, L.rat, L.sector, L.ind1, L.act, L.prov, L.clause, L.link, L.open];
      var lines = [head.map(csv).join(",")];
      R.rows.forEach(function (a) {
        (by[a.id] || [{}]).forEach(function (p) {
          lines.push([a.rid, a.emp, a.union, a.period, a.rat, a.sector, a.ind, a.act, p.label || "", p.text || "", p.link || "", a.link].map(csv).join(","));
        });
      });
      save(["\ufeff" + lines.join("\r\n")]);
      say(L.dlDone);
    }).catch(function () { say(L.dlFail); }).then(function () {
      b.setAttribute("aria-disabled", "false");
      if (me === R.seq) drawPage(R.seq);   // put this page's provisions back on the sheet
    });
  }

  tableau.extensions.initializeAsync().then(function () {
    lang = setting("lang", "en") === "fr" ? "fr" : "en"; L = T[lang]; document.documentElement.lang = lang;
    dash = tableau.extensions.dashboardContent.dashboard; E = tableau.TableauEventType; fitWidth();
    var mode = setting("mode", "results");
    var TITLES = { en: { intro: "About", filters: "Filters", search: "Search", input: "Search", results: "Results" },
                   fr: { intro: "À propos", filters: "Filtres", search: "Recherche", input: "Recherche", results: "Résultats" } };
    document.title = (TITLES[lang][mode] || TITLES[lang].results) + (lang === "fr" ? " – Bibliothèque de dispositions" : " – Provision library");
    if (parseInt(setting("edge", "0"), 10)) {
      watchUse();
      if (mode !== "filters") { fitEdge(); window.addEventListener("resize", fitEdge); }
    }
    if (mode === "intro") initIntro(); else if (mode === "filters") initFilters(); else if (mode === "search") initSearch(); else if (mode === "input") initInput(); else initResults();
  });
})();
