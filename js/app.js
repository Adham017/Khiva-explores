/*
 * Ichan Kala Guide — main script (plain JavaScript, no frameworks).
 * Data comes from js/config.js (team, survey) and js/data.js (monuments).
 */
(function () {
  "use strict";

  var CONFIG = window.SITE_CONFIG || {};
  var MONUMENTS = (window.MONUMENTS || []).slice().sort(function (a, b) { return a.mapNumber - b.mapNumber; });

  var LANGS = ["uz", "ru", "en"];
  var LANG_SHORT = { uz: "UZ", ru: "RU", en: "EN" };
  var LANG_NAME = { uz: "Oʻzbekcha", ru: "Русский", en: "English" };
  var LANG_NAME_EN = { uz: "Uzbek", ru: "Russian", en: "English" };

  // Pick a starting language from the phone's language (falls back to English).
  var DEFAULT_LANG = (function () {
    var l = (navigator.language || "en").slice(0, 2).toLowerCase();
    return LANGS.indexOf(l) >= 0 ? l : "en";
  })();

  // Current language of every card, e.g. { "kunya-ark": "ru" }
  var cardLang = {};

  /* ------------------------------------------------------------------
   * Small helpers
   * ------------------------------------------------------------------ */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function isPlaceholder(v) {
    return v == null || v === "" || v === "__" || /^[A-Z_0-9]+$/.test(String(v));
  }
  function findMonument(id) {
    for (var i = 0; i < MONUMENTS.length; i++) if (MONUMENTS[i].id === id) return MONUMENTS[i];
    return null;
  }

  var toastTimer;
  function showToast(msg, ms) {
    var t = $("#toast");
    if (!t) return;
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, ms || 5000);
  }

  /* ------------------------------------------------------------------
   * Config: team info, survey link, survey results
   * ------------------------------------------------------------------ */
  function applyConfig() {
    var results = CONFIG.surveyResults || {};
    var values = {
      teamName: CONFIG.teamName,
      group: CONFIG.group,
      problemNumber: CONFIG.problemNumber,
      year: CONFIG.year,
      averageSearchTime: results.averageSearchTime,
      mostNeededLanguages: results.mostNeededLanguages,
      respondents: results.respondents,
      problemSentence: CONFIG.problemSentence,
      howMightWe: CONFIG.howMightWe
    };
    var sol = CONFIG.solution || {};
    ["twist", "benefit", "limit", "risk"].forEach(function (k) { values["solution." + k] = sol[k] || "SOLUTION_" + k.toUpperCase(); });
    $all("[data-config]").forEach(function (el) {
      var key = el.getAttribute("data-config");
      if (values[key] != null && values[key] !== "") el.textContent = values[key];
    });

    // Hide the "results will be added" note once real numbers are filled in
    var filled = ["averageSearchTime", "mostNeededLanguages"].every(function (k) { return results[k] && results[k] !== "__"; });
    if (filled && $("#survey-note")) {
      if (results.note) $("#survey-note").textContent = results.note;
      else $("#survey-note").hidden = true;
    }

    // Survey link
    var link = $("#survey-link");
    var form = CONFIG.googleFormLink;
    if (link) {
      if (form && /^https:\/\//i.test(form)) {
        link.href = form;
        $all(".survey-form-link").forEach(function (a) {
          a.href = form; a.target = "_blank"; a.rel = "noopener noreferrer";
        });
      } else {
        link.removeAttribute("href");
        link.setAttribute("aria-disabled", "true");
        link.setAttribute("role", "link");
        $("#survey-link-note").textContent = "The survey link will be added soon.";
      }
    }

    // Team members
    var list = $("#team-list");
    if (list) {
      list.innerHTML = (CONFIG.members || []).map(function (m) {
        return '<li><span class="team-role">' + esc(m.role) + '</span><span class="team-name">' + esc(m.name) + "</span>" +
          '<span class="team-made"><span class="visually-hidden">Made: </span>' + placeholderText(m.made, "What this student made") + "</span></li>";
      }).join("");
    }

    // AI sentence
    var ai = $("#ai-sentence");
    if (ai) ai.innerHTML = placeholderText(CONFIG.aiSentence, "Our sentence about AI");

    renderPhotos();
    renderBestNumbers();
    renderChart();
    renderDesignSteps();
  }

  // Shows the real value, or a muted "to be added" note for placeholders like "WHAT_MEMBER_1_MADE"
  function placeholderText(value, fallback) {
    if (isPlaceholder(value)) return '<span class="todo">' + esc(fallback) + " (to be added)</span>";
    return esc(value);
  }

  // A photo, or an empty dashed frame when no file is set yet (or the file is missing)
  function photoHtml(photo, emptyText) {
    photo = photo || {};
    var empty = '<div class="photo-empty"><span>' + esc(emptyText) + "</span></div>";
    if (!photo.src || isPlaceholder(photo.src)) return empty;
    return '<img src="' + esc(photo.src) + '" alt="' + esc(photo.alt || "") + '" loading="lazy" decoding="async" ' +
      'data-empty="' + esc(emptyText) + '">';
  }
  function watchBrokenImages(root) {
    $all("img[data-empty]", root).forEach(function (img) {
      img.addEventListener("error", function () {
        var div = document.createElement("div");
        div.className = "photo-empty";
        div.innerHTML = "<span>" + esc(img.getAttribute("data-empty")) + "</span>";
        img.replaceWith(div);
      });
    });
  }

  function renderPhotos() {
    var photos = CONFIG.photos || {};
    $all("[data-photo]").forEach(function (fig) {
      var key = fig.getAttribute("data-photo");
      var cap = fig.querySelector("figcaption");
      if (cap && photos[key] && photos[key].caption) cap.textContent = photos[key].caption;
      var holder = document.createElement("div");
      holder.className = "photo-frame";
      holder.innerHTML = photoHtml(photos[key], "Photo will be added here");
      fig.insertBefore(holder, cap);
      watchBrokenImages(holder);
    });
  }

  function renderBestNumbers() {
    var box = $("#best-numbers");
    if (!box) return;
    box.innerHTML = (CONFIG.bestNumbers || []).slice(0, 2).map(function (n) {
      return '<div class="stat-card best-card"><p class="stat-value">' + esc(n.value || "__") + "</p>" +
        '<p class="stat-label">' + placeholderText(n.text, "What this number means") + "</p></div>";
    }).join("");
  }

  // Simple bar chart made with HTML (no library needed, works offline, readable by screen readers)
  function renderChart() {
    var chart = CONFIG.chart || {};
    var answers = (chart.answers || []).filter(function (a) {
      // skip unused example rows like { label: "ANSWER_4", count: null }
      return a && a.label && !(isPlaceholder(a.label) && typeof a.count !== "number");
    });
    var hasData = answers.some(function (a) { return typeof a.count === "number"; });
    var q = $("#chart-question");
    if (q) q.innerHTML = placeholderText(chart.question, "The question from our Form");
    var box = $("#chart");
    var note = $("#chart-note");
    if (!box) return;
    if (!hasData) {
      box.innerHTML = '<div class="chart-empty">Our chart will be added after the survey.</div>';
      if (note) note.textContent = "";
      return;
    }
    var total = 0, max = 0;
    answers.forEach(function (a) { var c = a.count || 0; total += c; if (c > max) max = c; });
    // Percent of people (if given), otherwise percent of all answers
    var base = typeof chart.people === "number" && chart.people > 0 ? chart.people : total;
    box.setAttribute("role", "list");
    box.innerHTML = answers.map(function (a) {
      var c = a.count || 0;
      var pct = base ? Math.round(c / base * 100) : 0;
      var w = max ? Math.max(c / max * 100, c ? 2 : 0) : 0;
      return '<div class="bar-row" role="listitem">' +
        '<span class="bar-label">' + esc(isPlaceholder(a.label) ? "—" : a.label) + "</span>" +
        '<span class="bar-track" aria-hidden="true"><span class="bar-fill" style="width:' + w.toFixed(1) + '%"></span></span>' +
        '<span class="bar-value">' + c + " <small>(" + pct + "%)</small></span></div>";
    }).join("");
    if (note) note.textContent = (base === total ? total + " answers in total." : base + " people answered.") +
      (chart.multipleChoice ? " People could choose more than one answer, so the percentages add up to more than 100%." : "");
  }

  function renderDesignSteps() {
    var list = $("#design-list");
    if (!list) return;
    list.innerHTML = (CONFIG.designSteps || []).map(function (st, i) {
      return '<li class="design-step"><div class="photo-frame">' + photoHtml(st, "Photo of step " + (i + 1)) + "</div>" +
        '<h3><span class="step-num">' + (i + 1) + "</span> " + esc(st.title || "Step " + (i + 1)) + "</h3>" +
        "<p>" + placeholderText(st.caption, "What we did in this step") + "</p></li>";
    }).join("");
    watchBrokenImages(list);
  }

  /* ------------------------------------------------------------------
   * Accessible language tabs (UZ / RU / EN)
   * Arrow keys move between tabs; Home/End jump to first/last.
   * ------------------------------------------------------------------ */
  function renderTabs(container, idBase, panelId, current, onChange) {
    container.innerHTML = LANGS.map(function (l) {
      var sel = l === current;
      return '<button type="button" role="tab" class="lang-tab" id="' + idBase + "-" + l + '"' +
        ' data-lang="' + l + '" aria-controls="' + panelId + '"' +
        ' aria-selected="' + sel + '" tabindex="' + (sel ? "0" : "-1") + '"' +
        ' title="' + LANG_NAME_EN[l] + '" lang="' + l + '">' + LANG_SHORT[l] + "</button>";
    }).join("");

    function select(lang, focus) {
      $all('[role="tab"]', container).forEach(function (b) {
        var on = b.getAttribute("data-lang") === lang;
        b.setAttribute("aria-selected", on);
        b.tabIndex = on ? 0 : -1;
        if (on && focus) b.focus();
      });
      var panel = document.getElementById(panelId);
      if (panel) panel.setAttribute("aria-labelledby", idBase + "-" + lang);
      onChange(lang);
    }

    container.onclick = function (e) {
      var b = e.target.closest('[role="tab"]');
      if (b) select(b.getAttribute("data-lang"), false);
    };
    container.onkeydown = function (e) {
      var tabs = $all('[role="tab"]', container);
      var i = tabs.indexOf(document.activeElement);
      if (i < 0) return;
      var next = null;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (i + 1) % tabs.length;
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = tabs.length - 1;
      if (next !== null) {
        e.preventDefault();
        select(tabs[next].getAttribute("data-lang"), true);
      }
    };
    var panel = document.getElementById(panelId);
    if (panel) panel.setAttribute("aria-labelledby", idBase + "-" + current);
  }

  /* ------------------------------------------------------------------
   * Monument cards
   * ------------------------------------------------------------------ */
  function renderCards() {
    var grid = $("#monument-grid");
    if (!grid) return;
    grid.innerHTML = MONUMENTS.map(function (m) {
      return '<article class="m-card" id="card-' + m.id + '" aria-labelledby="card-title-' + m.id + '">' +
        '<div class="m-card-head">' +
          '<span class="map-badge" title="Number on the map">' + m.mapNumber + '</span>' +
          '<div><h3 id="card-title-' + m.id + '">' + esc(m.names.en) + '</h3></div>' +
        '</div>' +
        '<div class="lang-tabs" role="tablist" aria-label="Language for ' + esc(m.names.en) + '"></div>' +
        '<div class="m-card-panel" role="tabpanel" id="panel-' + m.id + '">' +
          '<p class="m-card-text"></p>' +
        '</div>' +
        '<button type="button" class="btn btn-ghost btn-small" data-open="' + m.id + '">QR code &amp; print stand</button>' +
      "</article>";
    }).join("");

    MONUMENTS.forEach(function (m) {
      cardLang[m.id] = DEFAULT_LANG;
      var card = document.getElementById("card-" + m.id);
      var update = function (lang) {
        cardLang[m.id] = lang;
        var panel = $(".m-card-panel", card);
        panel.setAttribute("lang", lang);
        var nameLine = lang === "en" ? "" : '<strong class="m-card-local">' + esc(m.names[lang]) + "</strong><br>";
        $(".m-card-text", card).innerHTML = nameLine + esc(m.text[lang]);
      };
      renderTabs($(".lang-tabs", card), "tab-" + m.id, "panel-" + m.id, DEFAULT_LANG, update);
      update(DEFAULT_LANG);
    });

    grid.addEventListener("click", function (e) {
      var b = e.target.closest("[data-open]");
      if (b) openMonument(b.getAttribute("data-open"), b);
    });
  }

  /* ------------------------------------------------------------------
   * QR codes — the QR contains PLAIN TEXT (no URL), encoded as UTF-8,
   * so phone cameras show the text even without internet.
   * ------------------------------------------------------------------ */
  // lang: "uz" | "ru" | "en" for a one-language QR (smaller, easier to scan); empty = all 3 languages
  function buildQrText(m, lang) {
    var parts = ["Ichan Kala, Khiva — No. " + m.mapNumber];
    (lang ? [lang] : LANGS).forEach(function (l) {
      parts.push(LANG_SHORT[l] + ": " + m.names[l] + "\n" + m.text[l]);
    });
    return parts.join("\n\n");
  }

  function utf8Length(s) {
    return unescape(encodeURIComponent(s)).length;
  }

  function makeQr(text) {
    if (typeof qrcode !== "function") return null;
    qrcode.stringToBytes = qrcode.stringToBytesFuncs["UTF-8"];
    // Long text (all 3 languages): low error correction gives fewer, bigger squares,
    // which phone cameras read much more easily. Short text: medium (more robust).
    var levels = utf8Length(text) > 400 ? ["L"] : ["M", "L"];
    for (var i = 0; i < levels.length; i++) {
      try {
        var qr = qrcode(0, levels[i]);
        qr.addData(text, "Byte");
        qr.make();
        return { qr: qr, ecl: levels[i] };
      } catch (e) { /* too long for this level, try next */ }
    }
    return null;
  }

  // Draw the QR code as one crisp SVG path (scales perfectly for print).
  function qrToSvg(qr, label) {
    var n = qr.getModuleCount();
    var quiet = 4;
    var size = n + quiet * 2;
    var d = "";
    for (var r = 0; r < n; r++) {
      for (var c = 0; c < n; c++) {
        if (qr.isDark(r, c)) d += "M" + (c + quiet) + " " + (r + quiet) + "h1v1h-1z";
      }
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + size + " " + size + '" shape-rendering="crispEdges" role="img" aria-label="' + esc(label) + '">' +
      '<rect width="' + size + '" height="' + size + '" fill="#fff"/>' +
      '<path d="' + d + '" fill="#000"/></svg>';
  }

  /* ------------------------------------------------------------------
   * Schematic map (inline SVG, drawn from data.js)
   * ------------------------------------------------------------------ */
  var GATES = [
    { name: "Ota Darvoza", dir: "West", x: 100, y: 270, w: 16, h: 30, lx: 88, ly: 264, anchor: "end" },
    { name: "Bakhcha Darvoza", dir: "North", x: 240, y: 60, w: 30, h: 16, lx: 240, ly: 36, anchor: "middle" },
    { name: "Polvon Darvoza", dir: "East", x: 380, y: 270, w: 16, h: 30, lx: 392, ly: 264, anchor: "start" },
    { name: "Tosh Darvoza", dir: "South", x: 240, y: 520, w: 30, h: 16, lx: 240, ly: 548, anchor: "middle" }
  ];

  function buildMapSvg(opts) {
    opts = opts || {};
    var hl = opts.highlight || null;
    var idp = opts.idPrefix || "map";
    var s = [];
    s.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 580" role="img" aria-labelledby="' + idp + '-t ' + idp + '-d" font-family="-apple-system, Segoe UI, Roboto, Noto Sans, Arial, DejaVu Sans, sans-serif">');
    s.push('<title id="' + idp + '-t">Schematic map of Ichan Kala</title>');
    s.push('<desc id="' + idp + '-d">Rectangular walled city with four gates: Ota Darvoza in the west, Bakhcha Darvoza in the north, Polvon Darvoza in the east and Tosh Darvoza in the south. ' +
      esc(MONUMENTS.map(function (m) { return m.mapNumber + ": " + m.names.en; }).join("; ")) + ". Not to scale.</desc>");
    s.push('<rect width="480" height="580" fill="#fbf7ef"/>');

    // City wall with towers
    s.push('<rect x="100" y="60" width="280" height="460" rx="8" fill="#f1e2c2" stroke="#8a5a2b" stroke-width="10"/>');
    var t;
    for (t = 60; t <= 520; t += 46) {
      if (Math.abs(t - 270) > 30) {
        s.push('<circle cx="100" cy="' + t + '" r="8" fill="#8a5a2b"/><circle cx="380" cy="' + t + '" r="8" fill="#8a5a2b"/>');
      }
    }
    for (t = 100; t <= 380; t += 46.7) {
      if (Math.abs(t - 240) > 30) {
        s.push('<circle cx="' + t.toFixed(1) + '" cy="60" r="8" fill="#8a5a2b"/><circle cx="' + t.toFixed(1) + '" cy="520" r="8" fill="#8a5a2b"/>');
      }
    }

    // Streets: main west–east street, and north–south street
    s.push('<g fill="none" stroke-linecap="round">' +
      '<path d="M108 270 H372" stroke="#c9b48b" stroke-width="14"/><path d="M108 270 H372" stroke="#fff" stroke-width="10"/>' +
      '<path d="M240 68 V512" stroke="#c9b48b" stroke-width="10"/><path d="M240 68 V512" stroke="#fff" stroke-width="6"/>' +
      "</g>");

    // Gates and gate labels
    GATES.forEach(function (g) {
      s.push('<rect x="' + (g.x - g.w / 2) + '" y="' + (g.y - g.h / 2) + '" width="' + g.w + '" height="' + g.h + '" rx="3" fill="#0f6b74" stroke="#fff" stroke-width="3"/>');
      if (g.anchor === "middle") {
        s.push('<text x="' + g.lx + '" y="' + g.ly + '" text-anchor="middle" font-size="15" font-weight="700" fill="#2b1d10">' + g.name +
          ' <tspan font-weight="400" fill="#5c4a36">(' + g.dir + ")</tspan></text>");
      } else {
        var words = g.name.split(" ");
        s.push('<text x="' + g.lx + '" y="' + (g.ly - 8) + '" text-anchor="' + g.anchor + '" font-size="15" font-weight="700" fill="#2b1d10">' +
          '<tspan x="' + g.lx + '">' + words[0] + '</tspan><tspan x="' + g.lx + '" dy="17">' + words[1] + "</tspan>" +
          '<tspan x="' + g.lx + '" dy="17" font-weight="400" fill="#5c4a36">(' + g.dir + ")</tspan></text>");
      }
    });

    // Compass
    s.push('<g transform="translate(440 46)"><circle r="20" fill="#fff" stroke="#8a5a2b" stroke-width="2"/>' +
      '<path d="M0 -14 L7 6 L0 2 L-7 6 Z" fill="#0f6b74"/></g>' +
      '<text x="440" y="84" text-anchor="middle" font-size="14" font-weight="700" fill="#2b1d10">N</text>');

    // Monument markers (clickable links on the screen)
    MONUMENTS.forEach(function (m) {
      var on = hl === m.mapNumber;
      var faded = hl && !on;
      var r = on ? 20 : 15;
      var fill = on ? "#b3412f" : "#0f6b74";
      var inner = (on ? '<circle cx="' + m.map.x + '" cy="' + m.map.y + '" r="30" fill="#b3412f" fill-opacity="0.2"/>' : "") +
        '<circle class="marker-ring" cx="' + m.map.x + '" cy="' + m.map.y + '" r="' + r + '" fill="' + fill + '" stroke="#fff" stroke-width="3"' + (faded ? ' fill-opacity="0.55"' : "") + "/>" +
        '<text x="' + m.map.x + '" y="' + m.map.y + '" dy="0.36em" text-anchor="middle" font-size="' + (on ? 20 : 16) + '" font-weight="800" fill="#fff">' + m.mapNumber + "</text>";
      if (opts.interactive) {
        s.push('<a href="#monument-' + m.id + '" class="map-marker" aria-label="' + m.mapNumber + ": " + esc(m.names.en) + '"><title>' + m.mapNumber + ". " + esc(m.names.en) + "</title>" + inner + "</a>");
      } else {
        s.push("<g>" + inner + "</g>");
      }
    });

    if (hl) {
      var hm = MONUMENTS.filter(function (m) { return m.mapNumber === hl; })[0];
      if (hm) {
        var ly = hm.map.y - 34;
        s.push('<text x="' + hm.map.x + '" y="' + ly + '" text-anchor="middle" font-size="16" font-weight="800" fill="#b3412f" stroke="#fbf7ef" stroke-width="4" paint-order="stroke">You are here</text>');
      }
    }

    s.push('<text x="240" y="572" text-anchor="middle" font-size="13" font-style="italic" fill="#5c4a36">Schematic map, not to scale</text>');
    s.push("</svg>");
    return s.join("");
  }

  function renderMap() {
    var holder = $("#map-svg-holder");
    if (holder) holder.innerHTML = buildMapSvg({ interactive: true, idPrefix: "main-map" });

    var legend = $("#map-legend");
    if (legend) {
      legend.innerHTML = MONUMENTS.map(function (m) {
        return '<li><button type="button" data-open="' + m.id + '"><span class="map-badge" aria-hidden="true">' + m.mapNumber + "</span>" +
          '<span><span class="visually-hidden">' + m.mapNumber + ". </span>" + esc(m.names.en) + "</span></button></li>";
      }).join("");
      legend.addEventListener("click", function (e) {
        var b = e.target.closest("[data-open]");
        if (b) openMonument(b.getAttribute("data-open"), b);
      });
    }

    var printBtn = $("#print-map-btn");
    if (printBtn) printBtn.addEventListener("click", function () { doPrint("map"); });
  }

  /* ------------------------------------------------------------------
   * Detail dialog
   * ------------------------------------------------------------------ */
  var dialog, currentMonument, currentLang, returnFocusEl;

  function fillDialogText() {
    var m = currentMonument, l = currentLang;
    var panel = $("#dlg-panel");
    panel.setAttribute("lang", l);
    $("#dlg-text").textContent = m.text[l];
    $("#dlg-built").textContent = m.built ? "Built: " + m.built[l] : "";
    $("#dlg-mapnum").textContent = "Number on the map: " + m.mapNumber;
  }

  var qrLang = "";
  function renderDialogQr(lang) {
    var m = currentMonument;
    qrLang = lang;
    $all("#qr-lang button").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-qr-lang") === lang));
    });
    var text = buildQrText(m, lang);
    var res = makeQr(text);
    var box = $("#dlg-qr");
    var label = "QR code with the text about " + m.names.en + (lang ? " (" + LANG_NAME_EN[lang] + ")" : " (3 languages)");
    if (res) {
      box.innerHTML = qrToSvg(res.qr, label);
      box.setAttribute("aria-label", label);
      $("#dlg-qr-meta").textContent = utf8Length(text) + " bytes · QR version " + Math.round((res.qr.getModuleCount() - 17) / 4) + " · error correction " + res.ecl;
    } else {
      box.innerHTML = "<p>Text too long for one QR code. Please shorten it in data.js.</p>";
      $("#dlg-qr-meta").textContent = "";
    }
    $("#dlg-qr-text").textContent = text;
  }

  // Full-screen QR: as big as the screen allows, so another phone can scan it easily
  function showQrFullscreen() {
    var z = $("#qr-zoom");
    var svg = $("#dlg-qr svg");
    if (!z || !svg) return;
    $("#qr-zoom-box").innerHTML = svg.outerHTML;
    if (typeof z.showModal === "function") z.showModal(); else z.setAttribute("open", "");
    $("#qr-zoom-close").focus();
  }

  function openMonument(id, trigger) {
    var m = findMonument(id);
    if (!m || !dialog) return;
    currentMonument = m;
    currentLang = cardLang[id] || DEFAULT_LANG;
    returnFocusEl = trigger || document.activeElement;

    $("#dlg-number").textContent = m.mapNumber;
    $("#dlg-title").textContent = m.names.en;
    $("#dlg-names").innerHTML = LANGS.map(function (l) {
      return '<li lang="' + l + '"><abbr title="' + LANG_NAME_EN[l] + '" lang="en">' + LANG_SHORT[l] + "</abbr> " + esc(m.names[l]) + "</li>";
    }).join("");

    renderTabs($("#dlg-tabs"), "dlg-tab", "dlg-panel", currentLang, function (lang) {
      currentLang = lang;
      cardLang[m.id] = lang;
      fillDialogText();
    });
    fillDialogText();

    renderDialogQr("");

    if (!dialog.open) {
      if (typeof dialog.showModal === "function") dialog.showModal();
      else dialog.setAttribute("open", "");
    }
    if (location.hash !== "#monument-" + m.id && history.replaceState) {
      history.replaceState(null, "", "#monument-" + m.id);
    }
    $("#dlg-close").focus();
  }

  function closeDialog() {
    if (!dialog) return;
    if (dialog.open) {
      if (typeof dialog.close === "function") dialog.close();
      else dialog.removeAttribute("open");
    }
  }

  function setupDialog() {
    dialog = $("#monument-dialog");
    if (!dialog) return;
    $("#dlg-close").addEventListener("click", closeDialog);
    $("#qr-lang").addEventListener("click", function (e) {
      var b = e.target.closest("button[data-qr-lang]");
      if (b) renderDialogQr(b.getAttribute("data-qr-lang"));
    });
    $("#qr-fullscreen").addEventListener("click", showQrFullscreen);
    var z = $("#qr-zoom");
    var closeZoom = function () { if (z.open) { if (z.close) z.close(); else z.removeAttribute("open"); } };
    $("#qr-zoom-close").addEventListener("click", closeZoom);
    z.addEventListener("click", function (e) { if (e.target === z || e.target.closest("#qr-zoom-box")) closeZoom(); });
    z.addEventListener("close", function () { var b = $("#qr-fullscreen"); if (b) b.focus(); });
    dialog.addEventListener("close", function () {
      if (/^#monument-/.test(location.hash) && history.replaceState) history.replaceState(null, "", "#monuments");
      if (returnFocusEl && document.body.contains(returnFocusEl)) {
        try { returnFocusEl.focus(); } catch (e) { /* ignore */ }
      }
    });
    // Close when clicking on the dark backdrop
    dialog.addEventListener("click", function (e) {
      if (e.target === dialog) closeDialog();
    });
    $("#dlg-print").addEventListener("click", function () {
      if (currentMonument) printStand(currentMonument);
    });
    $("#dlg-show-map").addEventListener("click", function () {
      var m = currentMonument;
      returnFocusEl = null;
      closeDialog();
      var target = $("#map");
      target.scrollIntoView();
      var marker = $('#map-svg-holder a[href="#monument-' + m.id + '"]');
      if (marker) {
        try { marker.focus({ preventScroll: true }); } catch (e) { marker.focus(); }
      }
    });
  }

  /* ------------------------------------------------------------------
   * Printing: A4 stand for one monument, or the map
   * ------------------------------------------------------------------ */
  function buildStandHtml(m) {
    var res = makeQr(buildQrText(m));
    var qrSvg = res ? qrToSvg(res.qr, "QR code") : "";
    var team = isPlaceholder(CONFIG.teamName) ? "" : " · " + esc(CONFIG.teamName);
    return '<div class="stand">' +
      '<header class="stand-head">' +
        '<div class="stand-num">' + m.mapNumber + "</div>" +
        "<div>" +
          '<p class="stand-site">Ichan Kala · Khiva</p>' +
          "<h1>" + esc(m.names.en) + "</h1>" +
          '<p class="stand-alt"><span lang="uz">' + esc(m.names.uz) + '</span> · <span lang="ru">' + esc(m.names.ru) + "</span></p>" +
        "</div>" +
      "</header>" +
      '<div class="stand-texts">' +
        LANGS.map(function (l) {
          return '<section class="stand-lang" lang="' + l + '"><h2><span>' + LANG_SHORT[l] + "</span>" + esc(m.names[l]) + "</h2><p>" + esc(m.text[l]) + "</p></section>";
        }).join("") +
      "</div>" +
      '<div class="stand-bottom">' +
        '<div class="stand-map">' + buildMapSvg({ highlight: m.mapNumber, idPrefix: "stand-map" }) + "</div>" +
        '<div class="stand-qr">' + qrSvg +
          '<p class="stand-caption" lang="en">Scan with your phone camera — no internet needed.</p>' +
          '<p class="stand-caption" lang="uz">Telefon kamerasi bilan skanerlang — internet kerak emas.</p>' +
          '<p class="stand-caption" lang="ru">Наведите камеру телефона — интернет не нужен.</p>' +
        "</div>" +
      "</div>" +
      '<p class="stand-foot">School project — Problem ' + esc(CONFIG.problemNumber || 1) + ": Lost in Ichan Kala" + team + " · " + esc(CONFIG.year || 2026) + "</p>" +
    "</div>";
  }

  function doPrint(kind) {
    document.body.setAttribute("data-print", kind);
    var cleaned = false;
    var cleanup = function () {
      if (cleaned) return;
      cleaned = true;
      document.body.removeAttribute("data-print");
      window.removeEventListener("afterprint", cleanup);
    };
    window.addEventListener("afterprint", cleanup);
    // Give the browser a moment to apply the print layout
    setTimeout(function () {
      window.print();
      // Some mobile browsers return from print() immediately; clean up later.
      setTimeout(cleanup, 1000);
    }, 50);
  }

  function printStand(m) {
    $("#print-stand").innerHTML = buildStandHtml(m);
    doPrint("stand");
  }

  /* ------------------------------------------------------------------
   * Navigation: mobile menu, active section, hash links to monuments
   * ------------------------------------------------------------------ */
  function setupNav() {
    var toggle = $(".nav-toggle");
    var nav = $("#site-nav");
    if (toggle && nav) {
      toggle.addEventListener("click", function () {
        var open = toggle.getAttribute("aria-expanded") === "true";
        toggle.setAttribute("aria-expanded", String(!open));
        nav.classList.toggle("open", !open);
      });
      nav.addEventListener("click", function (e) {
        if (e.target.closest("a")) {
          toggle.setAttribute("aria-expanded", "false");
          nav.classList.remove("open");
        }
      });
    }

    // Highlight the section that is on screen
    if ("IntersectionObserver" in window) {
      var links = $all(".site-nav a");
      var obs = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            links.forEach(function (a) {
              if (a.getAttribute("href") === "#" + en.target.id) a.setAttribute("aria-current", "true");
              else a.removeAttribute("aria-current");
            });
          }
        });
      }, { rootMargin: "-45% 0px -50% 0px" });
      $all("main > section").forEach(function (sec) { obs.observe(sec); });
    }

    window.addEventListener("hashchange", handleHash);
  }

  function handleHash() {
    var m = /^#monument-(.+)$/.exec(location.hash);
    if (m && findMonument(m[1])) {
      var card = document.getElementById("card-" + m[1]);
      if (card) card.scrollIntoView({ block: "center" });
      openMonument(m[1], card ? $("[data-open]", card) : null);
    }
  }

  /* ------------------------------------------------------------------
   * Offline: service worker + "Available offline" banner + install button
   * ------------------------------------------------------------------ */
  function setOfflineStatus(text) {
    var el = $("#offline-status");
    if (el) el.textContent = text;
  }

  function askServiceWorker(reg) {
    return new Promise(function (resolve) {
      var sw = reg.active || navigator.serviceWorker.controller;
      if (!sw) return resolve(null);
      var ch = new MessageChannel();
      var done = false;
      ch.port1.onmessage = function (e) { done = true; resolve(e.data); };
      sw.postMessage({ type: "CHECK_CACHE", extra: photoUrls() }, [ch.port2]);
      setTimeout(function () { if (!done) resolve(null); }, 10000);
    });
  }

  // Photo files named in config.js, so the service worker can save them for offline use too
  function photoUrls() {
    var list = [];
    var add = function (p) { if (p && p.src && !isPlaceholder(p.src)) list.push(p.src); };
    var photos = CONFIG.photos || {};
    Object.keys(photos).forEach(function (k) { add(photos[k]); });
    (CONFIG.designSteps || []).forEach(add);
    return list;
  }

  function setupOffline() {
    if (!("serviceWorker" in navigator) || location.protocol === "file:") {
      if (location.protocol === "file:") setOfflineStatus("Tip: open this site from a web server (see README) to enable offline mode.");
      return;
    }
    setOfflineStatus("Saving the site for offline use…");
    navigator.serviceWorker.register("service-worker.js").then(function () {
      return navigator.serviceWorker.ready;
    }).then(function (reg) {
      return askServiceWorker(reg);
    }).then(function (res) {
      if (res && res.ok) {
        setOfflineStatus("✓ Available offline — this site works without internet on this device.");
        var key = "offline-banner-shown-" + res.version;
        var shown = false;
        try { shown = localStorage.getItem(key) === "1"; } catch (e) { /* private mode */ }
        if (!shown) {
          showToast("✓ Available offline", 6000);
          try { localStorage.setItem(key, "1"); } catch (e) { /* ignore */ }
        }
      } else {
        setOfflineStatus("Offline mode is not ready yet. Reload the page while online.");
      }
    }).catch(function () {
      setOfflineStatus("Offline mode is not available in this browser.");
    });
  }

  function setupInstall() {
    var btn = $("#install-btn");
    var deferred = null;
    window.addEventListener("beforeinstallprompt", function (e) {
      e.preventDefault();
      deferred = e;
      if (btn) btn.hidden = false;
    });
    if (btn) btn.addEventListener("click", function () {
      if (!deferred) return;
      deferred.prompt();
      deferred.userChoice.then(function () { deferred = null; btn.hidden = true; });
    });
  }

  /* ------------------------------------------------------------------
   * Start
   * ------------------------------------------------------------------ */
  function init() {
    applyConfig();
    renderCards();
    renderMap();
    setupDialog();
    setupNav();
    setupInstall();
    setupOffline();
    if (/^#monument-/.test(location.hash)) handleHash();
  }

  // For testing in the browser console: window.IchanKala.buildQrText(...)
  window.IchanKala = { buildQrText: buildQrText, makeQr: makeQr, buildMapSvg: buildMapSvg };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
