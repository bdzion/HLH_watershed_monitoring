/* Healthy Lake Huron watershed monitoring - site script. All rights reserved (see LICENSE).
   Every number shown is read from assets/data/site_data.js, which is written by the analysis scripts. */
(function () {
  'use strict';
  var D = window.HLH;
  var CTX = window.HLH_CONTEXT || null;
  var PAGES = [['index.html', 'Home', 'home'], ['watersheds.html', 'Watersheds', 'watersheds'], ['compare.html', 'Compare', 'compare'], ['pathways.html', 'Pathways', 'pathways', 1], ['change.html', 'Trends and patterns', 'change', 1], ['knowledge.html', 'Generating knowledge', 'knowledge'], ['next.html', 'Next steps', 'next'], ['data.html', 'Data', 'data', 1], ['glossary.html', 'Glossary', 'glossary', 1]];
  /* the generated glossary plus the hand-maintained additions in context.js */
  function allTerms() {
    var g = (D && D.glossary) ? D.glossary.slice() : [];
    /* context.js may restate a generated definition; the generated file is overwritten
       by the analysis package, so the replacement is applied here instead of there */
    var ov = (CTX && CTX.glossary_overrides) || {};
    g = g.map(function (t) { return ov[t.term] ? { term: t.term, meaning: ov[t.term] } : t; });
    if (CTX && CTX.glossary_extra) g = g.concat(CTX.glossary_extra);
    return g.sort(function (a, b) { return a.term.localeCompare(b.term, 'en-CA'); });
  }
  var MEASURE = { TP: 'Total phosphorus (TP)', SRP: 'Soluble reactive phosphorus (SRP)', TSS: 'Total suspended solids (TSS)', NIT: 'Nitrate (NO₃-N)' };
  var UNIT = { TP: 'mg/L', SRP: 'mg/L', TSS: 'mg/L', NIT: 'mg N/L' };
  var STATUS = { 'fully supported': ['full', 'Fully supported'], 'supported with qualifications': ['qual', 'Supported with qualifications'], 'exploratory only': ['expl', 'Exploratory only'], 'not supported': ['none', 'Not supported'] };
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  /* the analysis names and reasons come from the technical report; these put them into everyday words */
  var QUESTION = {
    'Flow regime and storm response (signatures, hydrographs)': 'How discharge responds to rainfall, event by event',
    'Rain-runoff balance (runoff as a share of rain)': 'What share of precipitation leaves as streamflow (the runoff ratio)',
    'Concentration levels and seasonality': 'Concentrations at the outlet, and how they vary through the year',
    'Concentration-flow relations and storm hysteresis': 'How concentration varies with discharge, and the hysteresis within events',
    'Yearly loads and flow-weighted concentrations': 'Annual loads and flow-weighted mean concentrations',
    'Yields per hectare': 'Export per unit contributing drainage area (yield)',
    'Flow-adjusted trends': 'Flow-adjusted concentration trends over the record',
    'Within-watershed comparison (upstream, tile, field edge, berm)': 'Concentrations at the tile outlet, field edge and berm, against the outlet',
    'Response to conservation practices (attribution)': 'Attribution of a change at the outlet to conservation practices',
    'Detectability of future change (minimum detectable change, power)': 'Minimum detectable change: the smallest trend this record could resolve',
    'Watershed model set-up and calibration': 'Readiness for watershed model set-up and calibration' };
  var PLAIN = [[/DEM-derived area/g, 'area worked out from an elevation model'], [/area model-delineated/g, 'area taken from an earlier model'], [/area delineated here from the DEM/g, 'area worked out here from an elevation model'], [/1 m DEM/g, 'detailed elevation model'], [/no DEM/g, 'no elevation model'], [/or DEM/g, 'or elevation model'], [/\bDEM\b/g, 'digital elevation model (DEM)'], [/SWAT boundary, 64 subbasins, streams/g, 'an earlier model set-up with boundary, sub-areas, streams'], [/a rating review before calibration/g, 'its gauge checked first'],
    [/flow-concentration relation/g, 'concentration–discharge relation'], [/flow-weighted concentrations hold, loads carry the flow uncertainty/g, 'flow-weighted mean concentrations hold; annual loads carry the flow uncertainty'], [/load years/g, 'years with enough samples'], [/water years/g, 'years'], [/\(km2\)|km2/g, 'km²'], [/storm-sampler/g, 'storm-sampler'], [/the 2021 step/g, 'the 2021 change at the gauge'], [/a step in December 2021/g, 'a change at the gauge in December 2021'], [/before the step/g, 'before that change'], [/contributing area/g, 'contributing drainage area'], [/provisional/g, 'provisional (not yet final)']];
  /* "Total phosphorus (TP)" reads as "total phosphorus (tp)" if the whole string
     is lowercased, so drop the acronym when the name runs inside a sentence. */
  function measureName(k) { return MEASURE[k].replace(/ \(.*\)$/, '').toLowerCase(); }
  /* "A break in the flow record" is read as missing data; what happened at Gully
     Creek is a step change in the recorded water level, with the record itself
     continuous either side of it. Phrase-level substitutions only: nothing is
     restated or added, so the generated numbers survive a re-run. */
  var PHRASE = [
    [/break in the flow record in (\d{4})/g, 'step change in the recorded water level, December $1'],
    [/The flow record has a break on/g, 'The flow record steps on'],
    [/The flow record has a break in/g, 'The flow record steps in'],
    [/a break in the flow record/g, 'a step change in the recorded water level'],
    [/Before the break the record gives/g, 'Before the step the record gives'],
    /* the annual load chart plots every year, so saying loads are reported in two
       blocks describes something the page does not do. Name what is split and what
       is not, keeping whatever year ranges the generator produced. */
    [/Flow, loads and yields are therefore reported in two blocks \(water years ([^)]+)\) and are not combined\./g,
     'The flow signatures and yields are therefore reported separately for water years $1, and are not combined. The annual load chart still shows every year, including the one the step falls in, so the bars either side of it rest on different flow bases.']
  ];
  function phrase(s) { PHRASE.forEach(function (p) { s = String(s).replace(p[0], p[1]); }); return s; }
  /* How much the annual flow-weighted concentration already moves between years
     with no management change at all. This is what sets the detection threshold,
     so the figure states it beside each bar rather than leaving the reader to
     wonder where the threshold came from. */
  function swing(w) {
    var v = (w.loads || []).filter(function (r) { return r.grade === 'A' && r.strength != null; })
      .map(function (r) { return r.strength; });
    if (v.length < 3) return '';
    var lo = Math.min.apply(null, v), hi = Math.max.apply(null, v);
    return 'annual values already range ' + fmt(lo, 2) + '\u2013' + fmt(hi, 2) + ' mg/L across ' + v.length + ' years, a factor of ' + fmt(hi / lo, 1);
  }
  function plain(s) { PLAIN.forEach(function (p) { s = s.replace(p[0], p[1]); }); return s.charAt(0).toUpperCase() + s.slice(1); }
  /* The generated watershed summaries are written loosely in places. These are
     phrase-level substitutions only, so any figure or claim the generator
     produced survives a re-run; nothing is restated or added here. */
  var SUMMARY = [
    [/The steady one\. Storms rise and fall more slowly here and the water carries the least/g, 'The least responsive of the five. Event hydrographs rise and recede more slowly, and concentrations are the lowest'],
    [/A small stream that rises and falls within hours\./g, 'A small, highly responsive stream, rising and receding within hours.'],
    [/so it shows where water and nutrients come from on the way to the creek/g, 'which allows source areas and transport pathways to be examined within the watershed'],
    [/almost dry in summer and in flood within hours of heavy rain/g, 'near-zero flow in summer and a rapid response to heavy rainfall'],
    [/which makes it the best place to test what conservation practices achieve/g, 'which makes it the most suitable of the five for evaluating the effect of conservation practices'],
    [/A stream that sends almost all of its phosphorus to the lake in winter and spring/g, 'A stream exporting almost all of its phosphorus in winter and spring'],
    [/Sampling was strong until 2020 and has thinned since, so recent years cannot yet be summed up reliably/g, 'Sampling was intensive until 2020 and has been sparse since, so recent years cannot yet be summarized reliably'],
    [/The stream with the most nitrate and the most phosphorus between storms/g, 'The stream with the highest nitrate and the highest between-event phosphorus concentrations'],
    [/so it responds to rain over days rather than hours/g, 'so it responds to rainfall over days rather than hours']
  ];
  function summary(s) { SUMMARY.forEach(function (p) { s = s.replace(p[0], p[1]); }); return s; }
  /* The analysis names come from the feasibility assessment. A few are shown in
     the form the literature uses, without editing the generated data file. */
  var ANALYSIS = {
    'Concentration-flow relations and storm hysteresis': 'Concentration\u2013discharge (C\u2013Q) relations and storm hysteresis',
    'Rain-runoff balance (runoff as a share of rain)': 'Precipitation\u2013runoff balance (runoff ratio)',
    'Yields per hectare': 'Yields per unit contributing area' };
  function analysis(a) { return ANALYSIS[a] || a; }
  function question(a) { return QUESTION[a] || a; }

  /* ---------- small helpers ---------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function el(tag, attrs) {
    var e = document.createElement(tag), i, k, c;
    for (k in (attrs || {})) { if (k === 'text') e.textContent = attrs[k]; else if (k === 'html') e.innerHTML = attrs[k]; else if (k === 'on') { for (var ev in attrs.on) e.addEventListener(ev, attrs.on[ev]); } else if (attrs[k] !== null && attrs[k] !== undefined) e.setAttribute(k, attrs[k]); }
    for (i = 2; i < arguments.length; i++) { c = arguments[i]; if (c === null || c === undefined) continue; if (Array.isArray(c)) c.forEach(function (x) { if (x) e.appendChild(typeof x === 'string' ? document.createTextNode(x) : x); }); else e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); }
    return e;
  }
  function fmt(v, d) { if (v === null || v === undefined || isNaN(v)) return '–'; var n = Number(v) + 0; return n.toLocaleString('en-CA', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); }
  function signed(v, d) { var n = Number(v) + 0; return (n > 0 ? '+' : '') + fmt(n, d); }
  /* "2024", "2024 and 2025", "2022, 2023, 2024 and 2025" */
  function list(a) { if (!a.length) return ''; if (a.length === 1) return String(a[0]); return a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function range(a, d, unit) { var lo = Math.min.apply(null, a), hi = Math.max.apply(null, a); return fmt(lo, d) + ' to ' + fmt(hi, d) + (unit || ''); }
  function ws(id) { return shownWs().filter(function (w) { return w.id === id; })[0]; }
  /* The watersheds this site presents. The generated data also carries the Sauble River,
     whose results have not been released, and the Bayfield River tributary, which has no
     flow record and too few samples to analyse. Neither is shown anywhere on the site. */
  function shownWs() { return D.watersheds.filter(function (w) { return !w.restricted && !w.minor; }); }
  function chemWs() { return shownWs().filter(function (w) { return w.has_chem; }); }
  function flowWs() { return shownWs().filter(function (w) { return w.stats; }); }
  function rgba(hex, a) { var h = hex.replace('#', ''); return 'rgba(' + parseInt(h.substr(0, 2), 16) + ',' + parseInt(h.substr(2, 2), 16) + ',' + parseInt(h.substr(4, 2), 16) + ',' + a + ')'; }
  function short(name) { return name.replace(' Creek', '').replace(' River', '').replace(' Glenn', ''); }
  var charts = {};
  function chart(id, cfg) {
    var c = document.getElementById(id); if (!c || !window.Chart) { if (c) c.parentNode.appendChild(el('p', { class: 'muted small', text: 'The chart could not be drawn because the charting library did not load. The numbers are in the table below.' })); return null; }
    if (charts[id]) charts[id].destroy();
    cfg.options = cfg.options || {}; cfg.options.responsive = true; cfg.options.maintainAspectRatio = false; cfg.options.animation = { duration: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 350 };
    charts[id] = new Chart(c.getContext('2d'), cfg); return charts[id];
  }
  function axis(title, extra) { var a = { title: { display: !!title, text: title, font: { weight: '600' } }, grid: { color: '#e6ecef' } }; for (var k in (extra || {})) a[k] = extra[k]; return a; }
  function numbers(host, head, rows) {
    host.innerHTML = '';
    var t = el('table', { class: 'data' }, el('thead', {}, el('tr', {}, head.map(function (h) { return el('th', { text: h }); }))), el('tbody', {}, rows.map(function (r) { return el('tr', {}, r.map(function (c, i) { return el('td', { class: i ? 'num' : '', text: String(c) }); })); })));
    host.appendChild(el('details', { class: 'numbers' }, el('summary', { text: 'Show the numbers behind this chart' }), el('div', { class: 'table-scroll' }, t)));
  }
  function need(arr, target) { for (var i = 0; i < arr.length; i++) if (arr[i] >= target) return i + 2; return null; }

  /* ---------- header, footer, glossary tips ---------- */
  function layout() {
    var page = document.body.getAttribute('data-page');
    var nav = el('nav', { class: 'nav', id: 'nav', 'aria-label': 'Main' }, PAGES.filter(function (p) { return !p[3]; }).map(function (p) { return el('a', { href: p[0], 'aria-current': p[2] === page ? 'page' : null, text: p[1] }); }));
    var btn = el('button', { class: 'menu-btn', 'aria-expanded': 'false', 'aria-controls': 'nav', text: 'Menu', on: { click: function () { var o = nav.classList.toggle('open'); btn.setAttribute('aria-expanded', o ? 'true' : 'false'); } } });
    var hd = $('#site-header');
    hd.appendChild(el('div', { class: 'notice' }, el('div', { class: 'wrap', html: '<strong>Preliminary results.</strong> Not peer reviewed and subject to change. All rights reserved; viewing only. <a href="terms.html">Terms of use</a>' })));
    /* The logo is decorative: the wordmark beside it already names the site, so it is
       hidden from screen readers rather than announced twice. */
    var mark = '<img class="brand-mark" src="assets/logo.png" alt="" aria-hidden="true" width="485" height="327" decoding="async">';
    hd.appendChild(el('header', { class: 'site-header' }, el('div', { class: 'wrap' }, el('a', { class: 'brand', href: 'index.html', html: mark + '<span>Healthy Lake Huron<small>Watershed monitoring results</small></span>' }), btn, nav)));
    var ft = $('#site-footer');
    ft.appendChild(el('footer', { class: 'site-footer' }, el('div', { class: 'wrap' },
      el('div', { class: 'cols' },
        el('div', {}, el('h4', { text: 'About this site' }),
          el('p', { text: 'A guide to more than a decade of stream monitoring by conservation authorities in watersheds draining to Lake Huron. Results are summaries; no raw data are provided here.' }),
          el('p', { class: 'credit', html: 'Developed by <strong>Dr.&nbsp;Md Bodrud-Doza</strong> and <strong>Mari Veliz</strong>.' }),
          el('p', { class: 'small', html: 'To report an error, question a number, or ask about anything on this site: <a href="mailto:mbodrudd@uoguelph.ca">mbodrudd@uoguelph.ca</a>' }),
          el('p', { class: 'small', text: 'Last updated ' + (D ? D.meta.built : '') + '.' })),
        el('div', {}, el('h4', { text: 'Explore' }), el('ul', {}, PAGES.map(function (p) { return el('li', {}, el('a', { href: p[0], text: p[1] })); }))),
        el('div', {}, el('h4', { text: 'Use of this site' }), el('ul', {}, el('li', {}, el('a', { href: 'terms.html', text: 'Terms of use and ownership' })), el('li', {}, el('a', { href: 'glossary.html', text: 'Glossary of terms' })), el('li', {}, el('a', { href: 'references.html', text: 'References and further reading' })), el('li', {}, el('a', { href: 'data.html', text: 'How the data were prepared' }))))),
      el('div', { class: 'legal', html: '&copy; 2026 Healthy Lake Huron watershed monitoring project. All rights reserved. The monitoring data belong to the conservation authorities that collected them. Nothing on this site may be copied, redistributed or reused without written permission. Map tiles &copy; OpenStreetMap contributors.' }))));
  }
  /* What is known about dissolved phosphorus at one stream, read from the data:
     how many results were set aside, from which year, the last year with a
     usable result, and the last water year whose load could be split. Nothing
     here is written into the prose, so a re-run cannot leave the text stale. */
  /* The water years each kind of result rests on, graded by one set of rules at every
     gauge, and at Gully Creek the two blocks of the flow record set side by side. */
  function periodsTable(w) {
    var P = w.periods, rows = [
      ['Flow statistics', P.hydrology + ' (' + fmt(P.hydrology_years) + ' usable water years)'],
      ['Water years without usable flow', P.not_usable.length ? list(P.not_usable) : 'none'],
      ['Concentrations', P.concentration],
      ['Load-grade years, total phosphorus', P.load_span ? P.load_span + ' (' + fmt(P.load_years.length) + ')' : 'none'],
      ['Indicative years, total phosphorus', P.indicative_span ? P.indicative_span + ' (' + fmt(P.indicative_years.length) + ')' : 'none']];
    var host = el('div', {}, el('div', { class: 'table-scroll' }, el('table', { class: 'data' }, el('tbody', {}, rows.map(function (r) { return el('tr', {}, el('td', { text: r[0] }), el('td', { text: r[1] })); })))));
    if (P.blocks) {
      host.appendChild(el('p', { class: 'small', style: 'margin:14px 0 6px', html: '<strong>Two blocks of the flow record.</strong> The same gauge and the same rating curve describe two different streams on either side of the December 2021 break. Until the rating history shows which block is biased, both are reported and neither is corrected.' }));
      host.appendChild(el('div', { class: 'table-scroll' }, el('table', { class: 'data' },
        el('thead', {}, el('tr', {}, ['Block (load-grade years)', 'Runoff ratio', 'Baseflow index', 'Flashiness index', 'Total phosphorus, flow-weighted mean concentration', 'Total phosphorus yield'].map(function (h) { return el('th', { text: h }); }))),
        el('tbody', {}, P.blocks.map(function (b) { return el('tr', {}, el('td', { text: b.label + ' (' + fmt(b.years) + ')' }), el('td', { class: 'num', text: fmt(b.runoff_ratio) + '%' }), el('td', { class: 'num', text: fmt(b.slow_index, 2) }), el('td', { class: 'num', text: fmt(b.flashiness, 2) }), el('td', { class: 'num', text: fmt(b.tp_strength, 2) + ' mg/L' }), el('td', { class: 'num', text: fmt(b.tp_yield, 2) + ' kg/ha a year' })); })))));
    }
    return host;
  }
  function dpState(w) {
    var c = w.coverage || {}, L = w.loads || [], out = { setAside: 0, firstSet: null, lastSample: null, lastLoad: null, lostYears: [] };
    (c.years || []).forEach(function (y, i) {
      var bad = (c.dp_uncertain || [])[i] || 0, ok = (c.dp || [])[i] || 0;
      if (bad) { out.setAside += bad; if (out.firstSet === null) out.firstSet = y; }
      if (ok) out.lastSample = y;
    });
    L.forEach(function (r) { if (r.dp === null) out.lostYears.push(r.year); else out.lastLoad = r.year; });
    return out;
  }
  function tips() {
    if (!D) return; var tip = el('div', { id: 'tip', role: 'tooltip' }); var TERMS = allTerms(); document.body.appendChild(tip);
    function find(name) { name = name.toLowerCase(); return TERMS.filter(function (g) { return g.term.toLowerCase().indexOf(name) === 0; })[0]; }
    function show(e) { var t = e.currentTarget, g = find(t.getAttribute('data-term') || t.textContent); if (!g) return; tip.innerHTML = ''; tip.appendChild(el('strong', { text: g.term })); tip.appendChild(document.createTextNode(g.meaning)); tip.style.display = 'block'; var r = t.getBoundingClientRect(), w = Math.min(320, window.innerWidth - 24); tip.style.maxWidth = w + 'px'; var x = Math.max(12, Math.min(r.left + window.scrollX, window.scrollX + window.innerWidth - w - 12)); tip.style.left = x + 'px'; tip.style.top = (r.bottom + window.scrollY + 8) + 'px'; }
    function hide() { tip.style.display = 'none'; }
    function bind() {
      $$('.term').forEach(function (t) {
        if (t.getAttribute('data-tip-bound')) return; t.setAttribute('data-tip-bound', '1');
        t.setAttribute('tabindex', '0'); t.setAttribute('aria-describedby', 'tip');
        t.addEventListener('mouseenter', show); t.addEventListener('focus', show); t.addEventListener('mouseleave', hide); t.addEventListener('blur', hide);
        t.addEventListener('keydown', function (e) { if (e.key === 'Escape') hide(); });
      });
    }
    bind();
    /* panels rendered later (watershed profiles, the comparison explorer) re-bind through this */
    document.addEventListener('hlh:rendered', bind);
  }
  function fill() {
    if (!D) return; var c = chemWs(), f = flowWs(), T = D.totals, g = ws('garvey'), tr = ws('tricks');
    var solid = c.filter(function (w) { return !w.indicative; });
    /* How many watersheds the site actually reports. The monitoring period itself is
       written into the pages, because the programme period and the longest individual
       gauge record are not the same thing. */
    var rec = f.filter(function (w) { return w.flow_years && w.flow_record; });
    /* Which constituents show no detectable trend at any outlet, and which show one.
       Computed here so the wording on the site cannot drift away from the figures. */
    function clearTrends(k) {
      return c.filter(function (w) { var t = w.trends && w.trends[k]; return t && (t.cls ? (t.cls === 'detected' || t.cls === 'tentative') : (t.lo > 0 || t.hi < 0)); })
        .map(function (w) { return { name: w.name, est: w.trends[k].est }; });
    }
    function trendPhrase(k) {
      var hits = clearTrends(k);
      if (!hits.length) return 'no stream shows a clear change';
      return hits.map(function (h) { return h.name + ' (' + signed(h.est, 1) + '% a year)'; }).join('; ');
    }
    /* The trend results by how far each can be taken (set in the data file): detected,
       tentative, or seen in the full record but not confirmed by grab samples alone. */
    var TS = D.trend_summary, NOUN = { TP: 'total phosphorus', SRP: 'dissolved phosphorus', TSS: 'suspended solids', NIT: 'nitrate' };
    function trendList(cls) { var a = (TS && TS[cls]) || []; if (!a.length) return 'none'; return list(a.map(function (x) { return NOUN[x.measure] + ' at ' + x.name + ' (' + signed(x.est, 1) + '% a year)'; })); }
    function grabEst(w, k) { var t = w && w.trends && w.trends[k]; return (t && t.grab) ? signed(t.grab.est, 1) + '% a year' : '–'; }
    var v = {
      gaugeYears: fmt(T.gauge_years), samples: fmt(T.samples), results: fmt(T.results), stations: fmt(T.stations), stormShare: fmt(T.storm_share) + '%', gauges: fmt(T.gauges), decisions: fmt(T.decisions), checks: fmt(T.checks), files: fmt(T.files),
      tpTop10: range(c.map(function (w) { return w.stats.tp_top10; }), 0, '%'), nitrateTop10: range(c.map(function (w) { return w.stats.nitrate_top10; }), 0, '%'), tpOver: range(c.map(function (w) { return w.stats.tp_over; }), 0, '%'), nitrateOver: range(c.map(function (w) { return w.stats.nitrate_over; }), 0, '%'),
      novApr: range(f.map(function (w) { return w.stats.nov_apr; }), 0, '%'), garveyAfter: fmt(g.stats.after24) + '%', tricksAfter: fmt(tr.stats.after24) + '%', detect: range(solid.map(function (w) { return w.detect.TP.strength; }), 0, '%'), berms: fmt(D.berms.expected_low) + ' to ' + fmt(D.berms.expected_high) + '%',
      garveyNitrate: signed(g.trends.NIT.est, 1) + '% a year', gullyBefore: fmt(D.flags.gully_before) + '%', gullyAfter: fmt(D.flags.gully_after) + '%', phosBefore: fmt(D.flags.phosphate_before) + '%', phosAfter: fmt(D.flags.phosphate_after) + '%',
      waterExplains: fmt(D.facts.garvey_load_explained_by_water) + '%', stormExplains: fmt(D.facts.storm_size_explains_tp) + '%', wsExplainsNitrate: fmt(D.facts.watershed_explains_nitrate) + '%', stormsInModel: fmt(D.facts.storms_in_model), coldRunoff: fmt(D.facts.garvey_cold_runoff) + '%', warmRunoff: fmt(D.facts.garvey_warm_runoff) + '%',
      bermCount: fmt(D.berms.count), waterways: fmt(D.berms.waterways), treated: fmt(D.berms.treated_share) + '%', treatedAll: fmt(D.berms.treated_share_all) + '%', bermPairs: fmt(D.berms.pairs), bermInside: signed(D.berms.inside_change, 0) + '%', practicesFirst: fmt(D.facts.practices_first), practicesLast: fmt(D.facts.practices_last), gullyDpLate: fmt(D.facts.gully_dp_late) + '%',
      /* the widest year-to-year swing in annual flow-weighted phosphorus across
         the load-grade years of any stream: what a practice effect has to beat */
      tpSwing: (function () {
        var best = 0;
        c.forEach(function (w) {
          var v = (w.loads || []).filter(function (r) { return r.grade === 'A' && r.strength != null; })
            .map(function (r) { return r.strength; });
          if (v.length < 3) return;
          var r = Math.max.apply(null, v) / Math.min.apply(null, v);
          if (r > best) best = r;
        });
        return best ? fmt(best, 1) : '\u2013';
      })(),
      dpSetAside: fmt(c.reduce(function (n, w) { return n + dpState(w).setAside; }, 0)),
      /* only the streams that actually lost a year to this; South Pine River has
         set-aside results too but its record ends in 2020 for other reasons, and
         naming it here would pin that ending on the wrong cause */
      dpLoadEnds: (function () {
        var by = {};
        c.forEach(function (w) { var d = dpState(w); if (d.lostYears.length && d.lastLoad) { (by[d.lastLoad] = by[d.lastLoad] || []).push(w.name); } });
        return list(Object.keys(by).sort().reverse().map(function (y) { return y + ' at ' + list(by[y]); }));
      })(),
      dpShashFirst: (function () { var sh = c.filter(function (w) { return w.id === 'shashawandah'; })[0]; return sh ? (dpState(sh).firstSet || '–') : '–'; })(),
      dissolvedShare: range(c.map(function (w) { return w.stats.dissolved_share; }), 0, '%'), tricksTp: fmt(tr.stats.tp_strength, 2), built: D.meta.built,
      reportedWs: fmt(rec.length),
      srpClear: trendPhrase('SRP'), nitClear: trendPhrase('NIT'),
      tpClear: trendPhrase('TP'), tssClear: trendPhrase('TSS'),
      tpOverGrab: range(c.map(function (w) { return w.stats.tp_over_grab; }), 0, '%'), nitrateOverGrab: range(c.map(function (w) { return w.stats.nitrate_over_grab; }), 0, '%'),
      trendTests: TS ? fmt(TS.tests) : '–', trendDetected: trendList('detected'), trendTentative: trendList('tentative'), trendUnconfirmed: trendList('unconfirmed'),
      garveyNitrateGrab: grabEst(g, 'NIT'), tricksTss: signed(tr.trends.TSS.est, 1) + '% a year', tricksTssGrab: grabEst(tr, 'TSS'),
      shashFlow: fmt(Math.abs(D.flags.shash_flow), 1) + '% a year', shashLow: fmt(Math.abs(D.flags.shash_low), 1) + '% a year', shashSpan: D.flags.shash_first + '–' + D.flags.shash_last
    };
    $$('[data-fill]').forEach(function (e) { var k = e.getAttribute('data-fill'); if (v[k] !== undefined) e.textContent = v[k]; });
  }

  /* ---------- home ---------- */
  function home() {
    var list = $('#ws-list'), info = $('#ws-info'), sel = null, layers = {}, map = null, all = null;
    function card(w) {
      info.innerHTML = '';
      info.appendChild(el('span', { class: 'eyebrow', text: w.partner_full }));
      info.appendChild(el('h3', { text: w.name }));
      if (w.station) info.appendChild(el('p', { class: 'station-id', html: 'Stream gauge <strong>' + w.station + '</strong>' }));
      info.appendChild(el('p', { text: summary(w.summary) }));
      if (w.stats) {
        var rows = [['Contributing drainage area', w.area_gauge ? fmt(w.area_gauge, 1) + ' km²' : 'not yet mapped'], ['Flow 24 hours after the storm peak', fmt(w.stats.after24) + '% of the peak']];
        if (w.has_chem) rows.push(['Total phosphorus, FWMC', fmt(w.stats.tp_strength, 2) + ' mg/L (' + fmt(w.stats.tp_strength / D.objectives.tp, 0) + ' times the objective)'], ['Nitrate, FWMC', fmt(w.stats.nitrate_strength, 1) + ' mg N/L']);
        info.appendChild(el('table', { class: 'data' }, el('tbody', {}, rows.map(function (r) { return el('tr', {}, el('td', { text: r[0] }), el('td', { class: 'num', text: r[1] })); }))));
      }
      info.appendChild(el('p', { style: 'margin-top:14px' }, el('a', { class: 'btn plain', href: 'watersheds.html#' + w.id, text: 'Open the ' + short(w.name) + ' page →' })));
    }
    function pick(id, fly) {
      sel = id; var w = ws(id); card(w);
      $$('button', list).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-id') === id ? 'true' : 'false'); });
      if (map && fly) { if (layers[id] && layers[id].poly) map.fitBounds(layers[id].poly.getBounds(), { maxZoom: 12, padding: [30, 30] }); else if (w.gauge) map.setView(w.gauge, 10); }
    }
    shownWs().forEach(function (w) { list.appendChild(el('li', {}, el('button', { 'data-id': w.id, 'aria-pressed': 'false', on: { click: function () { pick(w.id, true); } } }, el('span', { class: 'dot', style: 'background:' + w.color }), w.name, el('small', { text: w.station ? w.partner + ' \u00b7 ' + w.station : w.partner })))); });
    if (window.L) {
      map = L.map('map', { scrollWheelZoom: false });
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 15, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).addTo(map);
      var group = [];
      shownWs().forEach(function (w) {
        layers[w.id] = {};
        if (w.outline && w.outline.length) { var p = L.polygon(w.outline, { color: w.color, weight: 2, fillColor: w.color, fillOpacity: w.outline_is_catchment ? 0.35 : 0.08, dashArray: w.outline_is_catchment ? null : '6 6' }).addTo(map); p.on('click', function () { pick(w.id, false); }); p.bindTooltip(w.name + (w.outline_is_catchment ? '' : ' (reporting area, not the area draining to the gauge)')); layers[w.id].poly = p; group.push(p); }
        if (w.gauge) { var m = L.circleMarker(w.gauge, { radius: 8, color: '#fff', weight: 2, fillColor: w.color, fillOpacity: 1 }).addTo(map); m.on('click', function () { pick(w.id, false); }); m.bindTooltip(w.station ? w.name + ' &ndash; gauge ' + w.station : w.name + ' &ndash; stream gauge'); group.push(m); }
      });
      all = L.featureGroup(group).getBounds(); map.fitBounds(all, { padding: [20, 20] });
      $('#map-reset').addEventListener('click', function () { map.fitBounds(all, { padding: [20, 20] }); });
    } else { $('#map').appendChild(el('p', { class: 'muted', style: 'padding:20px', text: 'The map could not be loaded. Use the list to choose a watershed.' })); }
    pick('garvey', false);
  }

  /* ---------- one watershed ---------- */
  function coverageGrid(w) {
    var c = w.coverage, rows = [['Rain (% of days)', c.rain, 'b'], ['Flow (% of days)', c.flow, 'b'], ['Sediment (samples)', c.sediment, 'o'], ['Total phosphorus (samples)', c.tp, 'o'], ['Dissolved phosphorus (samples)', c.dp, 'o'], ['Nitrate (samples)', c.nitrate, 'o']];
    var first = 0; while (first < c.years.length - 1 && rows.every(function (r) { return !r[1][first]; })) first++;
    var yrs = c.years.slice(first);
    var t = el('table', { class: 'cov' }, el('thead', {}, el('tr', {}, el('th', {}), yrs.map(function (y) { return el('th', { scope: 'col', text: String(y).slice(2) }); }))));
    var tb = el('tbody');
    rows.forEach(function (r, ri) {
      var tr = el('tr', {}, el('th', { class: 'row', scope: 'row', text: r[0] }));
      r[1].slice(first).forEach(function (v, i) {
        var td;
        if (!v) { var u = ri === 4 ? c.dp_uncertain[first + i] : 0; td = u ? el('td', { class: 'unc', title: u + ' samples were taken and analysed, but their dissolved-phosphorus result was set aside', text: '(' + u + ')' }) : el('td', { class: 'empty', text: '0' }); }
        else { var a = r[2] === 'b' ? 0.18 + 0.8 * v / 100 : 0.18 + 0.8 * Math.min(Math.log(v + 1) / Math.log(301), 1); td = el('td', { style: 'background:' + (r[2] === 'b' ? 'rgba(31,95,168,' + a.toFixed(2) + ')' : 'rgba(213,94,0,' + a.toFixed(2) + ')') + ';color:' + (a > 0.6 ? '#fff' : '#1f2a30'), text: String(v) }); }
        tr.appendChild(td);
      }); tb.appendChild(tr);
    });
    t.appendChild(tb); return el('div', {}, el('div', { class: 'table-scroll' }, t), el('div', { class: 'legend-row', html: '<span><span class="sw" style="background:rgba(31,95,168,.85)"></span>Share of days with a complete record</span><span><span class="sw" style="background:rgba(213,94,0,.8)"></span>Number of water samples (darker = more)</span><span><span class="sw" style="background:#f1f3f4"></span>Nothing recorded</span><span style="color:#b22222"><span class="sw unc-sw"></span>(n) samples analysed, but their dissolved-phosphorus result set aside</span>' }));
  }
  function watersheds() {
    var pills = $('#ws-pills'), out = $('#ws-out'), mode = 'all';
    function stat(big, label, why, gold) { return el('div', { class: 'stat' + (gold ? ' gold' : '') }, el('span', { class: 'big', text: big }), el('span', { class: 'label', text: label }), el('span', { class: 'why', text: why })); }
    function fig(title, how, body) { return el('figure', { class: 'figure' }, el('h3', { text: title }), el('p', { class: 'how', text: how }), body); }
    function render(w) {
      out.innerHTML = '';
      out.appendChild(el('div', { style: 'margin-bottom:22px' }, el('span', { class: 'eyebrow', text: w.partner_full + (w.station ? ' · gauge ' + w.station : '') }), el('h2', { text: w.name, style: 'color:' + (w.id === 'shashawandah' ? 'var(--lake)' : w.color) }), el('p', { class: 'ws-label' }, (function () {
        var bits = phrase(w.strength).split(/;\s*/), out = [el('span', { class: 'chip neutral', text: bits[0] })];
        if (bits.length > 1) out.push(el('span', { class: 'ws-label-note', text: bits.slice(1).join('; ') }));
        return out;
      })()), el('p', { class: 'section-intro', text: summary(w.summary) })));
      var s = w.stats, tiles = el('div', { class: 'grid c4', style: 'margin-bottom:24px' });
      tiles.appendChild(stat(w.area_gauge ? fmt(w.area_gauge, 1) + ' km²' : 'Not mapped', 'Land draining to the gauge', w.area_gauge ? 'The area whose water passes the gauge.' : 'Needed before amounts per hectare can be given.'));
      tiles.appendChild(stat(w.flow_record.replace('-', '–'), 'Flow measured', fmt(w.flow_years) + ' complete years, recorded every few minutes.'));
      tiles.appendChild(stat(fmt(s.after24) + '%', 'of peak flow one day after a storm', s.after24 < 32 ? 'A fast stream: storms pass in hours.' : (s.after24 < 60 ? 'A steadier stream: storms pass more slowly.' : 'A slow river: storms last for days.')));
      tiles.appendChild(stat(fmt(s.nov_apr) + '%', 'of the water leaves November to April', 'Winter and spring carry most of the water.'));
      if (w.has_chem) {
        tiles.appendChild(stat(fmt(w.samples), 'water samples at the gauge', fmt(s.storm_sampler_share) + '% taken automatically during storms.'));
        tiles.appendChild(stat(fmt(s.tp_strength, 2) + ' mg/L', 'total phosphorus, flow-weighted mean concentration', 'About ' + fmt(s.tp_strength / D.objectives.tp, 0) + ' times the Ontario objective of 0.03 mg/L.', true));
        tiles.appendChild(stat(fmt(s.nitrate_strength, 1) + ' mg N/L', 'nitrate, flow-weighted mean concentration', 'About ' + fmt(s.nitrate_strength / D.objectives.nitrate, 1) + ' times the federal guideline of 3 mg N/L.', true));
        tiles.appendChild(stat(fmt(s.tp_top10) + '%', 'of the phosphorus load is delivered in the highest 10% of flows', 'The five biggest storms of a year carry about ' + fmt(s.top5_storms) + '%.'));
      }
      out.appendChild(tiles);
      if (w.periods && w.periods.headline) out.appendChild(el('p', { class: 'scope-note', html:
        'Figures above that depend on discharge describe ' + w.periods.headline.charAt(0).toLowerCase() + w.periods.headline.slice(1) +
        '. <a href="#ws-partner">Why, and what is being checked with ' + (w.partner || 'the authority') + ' &rarr;</a>' }));
      /* hydrological signature panel, filled by assets/explore.js */
      out.appendChild(el('div', { id: 'ws-sig' }));
      /* typical storm */
      var cv = el('canvas', { id: 'c-storm', role: 'img', 'aria-label': 'Typical storm at ' + w.name + ' compared with the other streams' });
      var ctl = el('div', { class: 'controls' }, el('button', { class: 'pill', 'aria-pressed': 'true', text: 'All storms', on: { click: function () { mode = 'all'; draw(); } } }), el('button', { class: 'pill', 'aria-pressed': 'false', text: 'The ten largest storms', on: { click: function () { mode = 'top10'; draw(); } } }));
      var tk = el('p', { class: 'takeaway' });
      out.appendChild(fig('A typical storm', 'Every storm in the record is lined up at its peak and scaled so the peak is 100%. A line that falls quickly means the stream rises and drops within hours. The coloured line is ' + w.name + '; grey lines are the other streams.', el('div', {}, ctl, el('div', { class: 'chart-box' }, cv), tk)));
      function draw() {
        $$('.pill', ctl).forEach(function (b, i) { b.setAttribute('aria-pressed', (i === 0) === (mode === 'all') ? 'true' : 'false'); });
        var hrs = []; for (var i = -24; i <= 72; i++) hrs.push(i);
        var ds = flowWs().filter(function (o) { return o.id !== w.id; }).map(function (o) { return { label: o.name, data: o.peak[mode], borderColor: '#c3ccd1', borderWidth: 1.5, pointRadius: 0, tension: 0.25 }; });
        ds.push({ label: w.name, data: w.peak[mode], borderColor: w.color, backgroundColor: rgba(w.color, 0.12), borderWidth: 3.5, pointRadius: 0, tension: 0.25, fill: true });
        chart('c-storm', { type: 'line', data: { labels: hrs, datasets: ds }, options: { interaction: { mode: 'index', intersect: false }, scales: { x: axis('Hours from the storm peak', { ticks: { callback: function (v, i) { return hrs[i] % 12 === 0 ? hrs[i] : ''; }, autoSkip: false, maxRotation: 0 } }), y: axis('Flow as % of the peak', { min: 0, max: 100 }) }, plugins: { legend: { display: false }, tooltip: { callbacks: { title: function (t) { return t[0].label + ' hours from the peak'; }, label: function (c) { return c.dataset.label + ': ' + fmt(c.parsed.y) + '% of peak'; } } } } } });
        tk.innerHTML = '<strong>What it shows.</strong> One day after the peak, flow at ' + w.name + ' is at about ' + fmt(w.peak[mode][48]) + '% of the peak' + (mode === 'all' ? ' (median of ' + fmt(w.peak.n) + ' storms).' : ' in its ten largest storms.');
      }
      draw();
      /* water by month + guideline meters */
      var two = el('div', { class: 'grid c2', style: 'margin-top:20px' });
      two.appendChild(fig('When the water leaves', w.has_chem ? 'Bars: share of the yearly water in each month. Line: share of the water samples taken in that month. Samples follow the water, as they should.' : 'Share of the yearly water in each month.', el('div', { class: 'chart-box short' }, el('canvas', { id: 'c-month', role: 'img', 'aria-label': 'Share of yearly water by month' }))));
      if (w.has_chem) {
        var m = el('div', {});
        [['Samples above the Ontario objective for phosphorus (0.03 mg/L)', s.tp_over], ['Samples above the federal guideline for nitrate (3 mg N/L)', s.nitrate_over], ['Phosphorus leaving between November and April', s.tp_nov_apr], ['Share of the phosphorus that is dissolved (ready for algae to use)', s.dissolved_share]].forEach(function (r) { m.appendChild(el('div', { style: 'margin-bottom:16px' }, el('strong', { text: fmt(r[1]) + '%' }), el('span', { text: ' – ' + r[0] }), el('div', { class: 'meter', role: 'img', 'aria-label': r[0] + ': ' + fmt(r[1]) + ' percent' }, el('span', { style: 'width:' + r[1] + '%;background:' + w.color })))); });
        m.appendChild(el('p', { class: 'muted small', text: 'Most samples are taken during storms, so these shares describe storm water more than an ordinary day. Between storms total phosphorus is typically ' + fmt(s.tp_low, 3) + ' mg/L; in the highest flows ' + fmt(s.tp_high, 3) + ' mg/L.' + ((s.tp_over_grab !== undefined && s.tp_over_grab !== null) ? ' In the ' + fmt(s.grab_samples) + ' routine grab samples alone, ' + fmt(s.tp_over_grab) + '% exceed the phosphorus objective and ' + fmt(s.nitrate_over_grab) + '% the nitrate guideline; their median total phosphorus is ' + fmt(s.tp_grab_median, 3) + ' mg/L.' : '') }));
        two.appendChild(fig('Four shares that summarise this outlet', 'How often concentrations exceeded each guideline value, when in the year the phosphorus left, and how much of it was already in dissolved form. Each bar is a percentage of its own total: the first two of the samples taken, the third of the annual phosphorus load, the fourth of the phosphorus in it.', m));
      }
      out.appendChild(two);
      /* concentration distributions and detectability, filled by assets/explore.js */
      out.appendChild(el('div', { id: 'ws-dist' }));
      var md = [{ type: 'bar', label: 'Water', data: w.month_water, backgroundColor: rgba(w.color, 0.75), order: 2 }];
      if (w.has_chem) md.push({ type: 'line', label: 'Water samples', data: w.month_samples, borderColor: '#1f2a30', backgroundColor: '#1f2a30', borderWidth: 2, pointRadius: 3, tension: 0.25, order: 1 });
      chart('c-month', { type: 'bar', data: { labels: MONTHS, datasets: md }, options: { scales: { x: axis(''), y: axis('% of the yearly total', { beginAtZero: true }) }, plugins: { legend: { display: w.has_chem, position: 'bottom' }, tooltip: { callbacks: { label: function (c) { return c.dataset.label + ': ' + fmt(c.parsed.y, 1) + '% of the year'; } } } } } });
      /* phosphorus by year */
      if (w.has_chem) {
        var view = 'load', lc = el('div', { class: 'controls' }), tk2 = el('p', { class: 'takeaway' }), nb = el('div');
        var b1 = el('button', { class: 'pill', 'aria-pressed': 'true', text: 'Annual load', on: { click: function () { view = 'load'; drawLoad(); } } }), b2 = el('button', { class: 'pill', 'aria-pressed': 'false', text: 'Flow-weighted mean concentration', on: { click: function () { view = 'strength'; drawLoad(); } } }); lc.appendChild(b1); lc.appendChild(b2);
        out.appendChild(el('div', { style: 'margin-top:20px' }, fig('Phosphorus, year by year', 'Years run from October to September. A year is shown only when it has enough samples and a near-complete flow record.', el('div', {}, lc, el('div', { class: 'chart-box' }, el('canvas', { id: 'c-load', role: 'img', 'aria-label': 'Phosphorus by year at ' + w.name })), tk2, nb))));
        var drawLoad = function () {
          b1.setAttribute('aria-pressed', view === 'load' ? 'true' : 'false'); b2.setAttribute('aria-pressed', view === 'strength' ? 'true' : 'false');
          var L = w.loads, yrs = L.map(function (r) { return r.grade === 'B' ? r.year + '*' : String(r.year); }), anyB = L.some(function (r) { return r.grade === 'B'; });
          if (view === 'load') {
            var ds = [];
            if (L.some(function (r) { return r.dp !== null; })) {
              ds.push({ type: 'bar', label: 'Dissolved phosphorus (kg)', data: L.map(function (r) { return r.dp; }), backgroundColor: w.color, stack: 'p', yAxisID: 'y', order: 2 });
              ds.push({ type: 'bar', label: 'Other phosphorus, mostly attached to soil (kg)', data: L.map(function (r) { return r.dp === null ? null : r.tp - r.dp; }), backgroundColor: rgba(w.color, 0.45), stack: 'p', yAxisID: 'y', order: 2 });
            }
            if (L.some(function (r) { return r.dp === null; })) {
              ds.push({ type: 'bar', label: 'Total phosphorus, split not measured (kg)', data: L.map(function (r) { return r.dp === null ? r.tp : null; }), backgroundColor: '#c6ccd0', borderColor: '#8d979d', borderWidth: 1, stack: 'p', yAxisID: 'y', order: 2 });
            }
            chart('c-load', { data: { labels: yrs, datasets: ds.concat([{ type: 'line', label: 'Water passing the gauge (million m³)', data: L.map(function (r) { return r.water; }), borderColor: '#1f2a30', backgroundColor: '#1f2a30', borderWidth: 2, pointRadius: 3, yAxisID: 'y2', order: 1 }]) }, options: { interaction: { mode: 'index', intersect: false }, scales: { x: axis('Year (October to September)', { stacked: true }), y: axis('Phosphorus carried (kg)', { stacked: true, beginAtZero: true }), y2: axis('Water (million m³)', { position: 'right', beginAtZero: true, grid: { drawOnChartArea: false } }) }, plugins: { legend: { position: 'bottom' },
              /* a year with no usable dissolved result carries null, not zero. Without
                 this filter the shared tooltip renders it as "Dissolved phosphorus: 0",
                 which states a measurement that was never made. */
              tooltip: { filter: function (c) { return c.raw !== null && c.raw !== undefined; } } } } });
            tk2.innerHTML = '<strong>What it shows.</strong> Annual load tracks annual discharge closely, so the between-year pattern is driven largely by hydrology rather than by management. Flow-weighted mean concentration, on the other tab, removes most of that effect.' + ((w.periods && w.periods.blocks) ? ' The recorded water level steps down in December 2021 without a matching change in the stream, so discharge either side of that date rests on a different basis: the bars before and after it are not on the same footing and should not be read as one series. The two blocks are set out under &ldquo;Years used in the analysis&rdquo;.' : '') + (anyB ? ' Years marked * are indicative: they hold fewer samples than a load-grade year requires.' : '') + (L.some(function (r) { return r.dp === null; }) ? ' A grey bar is a year measured for total phosphorus but without enough usable dissolved results to split it: the total is real, the split is unknown rather than zero.' : '');
          } else {
            chart('c-load', { type: 'line', data: { labels: yrs, datasets: [{ label: 'Total phosphorus, flow-weighted mean concentration (mg/L)', data: L.map(function (r) { return r.strength; }), borderColor: w.color, backgroundColor: w.color, borderWidth: 3, pointRadius: 4, tension: 0.2 }, { label: 'Ontario objective (0.03 mg/L)', data: yrs.map(function () { return D.objectives.tp; }), borderColor: '#b22222', borderDash: [6, 5], borderWidth: 2, pointRadius: 0 }] }, options: { scales: { x: axis('Year (October to September)'), y: axis('Total phosphorus, flow-weighted mean concentration (mg/L)', { beginAtZero: true }) }, plugins: { legend: { position: 'bottom' } } } });
            tk2.innerHTML = '<strong>What it shows.</strong> The flow-weighted mean concentration is the annual load divided by the annual water volume, that is, the discharge-weighted mean concentration of the water passing the gauge. It removes most of the between-year hydrological variability and is therefore the more appropriate basis for comparing years.' + ((w.periods && w.periods.blocks) ? ' Values before and after the December 2021 break in the flow record are not on the same footing.' : '') + (anyB ? ' Years marked * are indicative.' : '');
          }
          numbers(nb, ['Year', 'Total phosphorus (kg)', 'Dissolved phosphorus (kg)', 'Water (million m³)', 'Flow-weighted mean concentration (mg/L)'], L.map(function (r) { return [r.year + (r.grade === 'B' ? ' (indicative)' : ''), fmt(r.tp), r.dp === null ? '–' : fmt(r.dp), fmt(r.water, 2), fmt(r.strength, 3)]; }));
        };
        drawLoad();
      }
      /* coverage, support, cautions */
      var dps = dpState(w), covNote = el('div');
      if (dps.setAside) {
        covNote.appendChild(el('p', { class: 'callout warn', style: 'margin:14px 0 0', html:
          '<strong>Why some dissolved-phosphorus cells are in brackets.</strong> Sampling did not stop. From ' + dps.firstSet + ' onward, ' + fmt(dps.setAside) +
          ' dissolved-phosphorus results here did not pass the check against total phosphorus and were set aside. The samples were still collected and analysed, and their total phosphorus, sediment and nitrate are used as normal &mdash; only the one measurement from each was dropped. ' +
          (dps.lastSample ? 'The last calendar year with usable dissolved results is ' + dps.lastSample + '. ' : '') +
          (dps.lostYears.length ? 'Too few survive to split the load for the ' + list(dps.lostYears) + ' water ' + (dps.lostYears.length > 1 ? 'years' : 'year') + ' (October to September), so the chart below shows ' + (dps.lostYears.length > 1 ? 'those years' : 'that year') + ' as one undivided bar: the total is measured, the split is unknown rather than zero. ' : '') +
          '<a href="data.html#flags">What the check is, and why it fails &rarr;</a>' }));
      }
      if (w.periods) out.appendChild(el('div', { style: 'margin-top:20px' }, fig('Years used in the analysis', 'Water years run from October to September and are graded by one set of rules at every gauge. A year carries flow statistics only if at least 90% of its hours were measured. Two further thresholds decide whether its load can be estimated, because most of the annual load passes during a few storms: a load-grade year needs at least 20 results, spread across at least 8 different months and covering at least 4 separate runoff events, so that the high-flow part of the year is actually sampled rather than inferred. A year that falls short of that but still holds at least 12 results across 6 months is indicative: its total is informative but carries a wider uncertainty. A year meeting neither has no load reported.', periodsTable(w))));
      out.appendChild(el('div', { style: 'margin-top:20px' }, fig('What was measured, year by year', 'Each column is a calendar year (the last two digits). Blue rows show how complete the rain and flow records are; orange rows count the water samples with a usable result.', el('div', {}, coverageGrid(w), covNote))));
      var sup = el('ul', { class: 'suplist' });
      w.support.forEach(function (x) {
        var st = STATUS[x.status];
        sup.appendChild(el('li', { class: 'sup-' + st[0] },
          el('span', { class: 'chip ' + st[0], text: st[1] }),
          el('strong', { class: 'sup-q', text: analysis(x.analysis) }),
          el('span', { class: 'sup-gloss', text: question(x.analysis) }),
          el('span', { class: 'muted small', text: plain(x.basis) + '.' })));
      });
      out.appendChild(el('div', { class: 'grid c2', style: 'margin-top:20px' }, el('div', { class: 'card' }, el('h3', { text: 'What this record can and cannot tell us' }), sup), el('div', { class: 'card tint' }, el('h3', { text: 'Things to keep in mind' }), el('ul', { class: 'clean' }, w.cautions.map(function (c) { return el('li', { text: phrase(c) }); })))));
      /* partner checks and data requests, filled by assets/explore.js */
      out.appendChild(el('div', { id: 'ws-partner' }));
      document.dispatchEvent(new CustomEvent('hlh:watershed', { detail: w }));
    }
    function show(id, push) { var w = ws(id) || ws('garvey'); $$('button', pills).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-id') === w.id ? 'true' : 'false'); }); render(w); if (push) history.replaceState(null, '', '#' + w.id); }
    shownWs().forEach(function (w) { pills.appendChild(el('li', {}, el('button', { class: 'pill', 'data-id': w.id, 'aria-pressed': 'false', on: { click: function () { show(w.id, true); } } }, el('span', { class: 'dot', style: 'background:' + w.color }), w.name))); });
    window.addEventListener('hashchange', function () { show(location.hash.slice(1), false); });
    show(location.hash.slice(1) || 'garvey', false);
  }

  /* ---------- compare ---------- */
  function compare() {
    var METRICS = [
      ['after24', 'Recession: flow remaining 24 hours after the storm peak', '% of peak', 0, 'A low number means a flashy stream that rises and falls within hours. A high number means a slow, steady one.', 'flow'],
      ['nov_apr', 'Non-growing-season runoff (November to April)', '% of annual', 0, 'Winter and spring carry most of the water everywhere, because in summer crops and soil take up most of the rain.', 'flow'],
      ['tp_strength', 'Total phosphorus, flow-weighted mean concentration', 'mg/L', 2, 'The average concentration of phosphorus in all the water that passed. The Ontario objective for streams is 0.03 mg/L.', 'chem'],
      ['dp_strength', 'Soluble reactive phosphorus, flow-weighted mean concentration', 'mg/L', 3, 'Dissolved phosphorus is the part algae can use straight away. It does not settle out with soil.', 'chem'],
      ['nitrate_strength', 'Nitrate, flow-weighted mean concentration', 'mg N/L', 1, 'Nitrate moves with water through soil and tile drains. The federal guideline to protect aquatic life is 3 mg N/L.', 'chem'],
      ['sediment_strength', 'Total suspended solids, flow-weighted mean concentration', 'mg/L', 0, 'The average concentration of suspended sediment in all the water that passed.', 'chem'],
      ['tp_top10', 'Total phosphorus load delivered in the highest 10% of flows', '%', 0, 'A high number means phosphorus leaves in a few big storms. This is true everywhere, most of all in the flashy streams.', 'chem'],
      ['dissolved_share', 'Dissolved fraction of total phosphorus', '%', 0, 'Settling does not remove the dissolved fraction, so berms and grassed waterways act mainly on the particulate part; reducing the volume of runoff reaches some of the rest. Worked out only from samples whose dissolved result passed the laboratory check, so it does not cover the recent set-aside period at any stream.', 'chem'],
      ['tp_over', 'Exceedance frequency, total phosphorus objective', '%', 0, 'The share of samples above 0.03 mg/L. Most are storm samples, so this describes storm water rather than an average day.', 'chem']];
    var selM = $('#metric'); METRICS.forEach(function (m, i) { selM.appendChild(el('option', { value: i, text: m[1] })); });
    function drawMetric() {
      var m = METRICS[+selM.value], list = (m[5] === 'flow' ? flowWs() : chemWs()).slice().sort(function (a, b) { return a.stats[m[0]] - b.stats[m[0]]; });
      var ds = [{ label: m[1], data: list.map(function (w) { return w.stats[m[0]]; }), backgroundColor: list.map(function (w) { return w.color; }), borderRadius: 6 }];
      var ref = m[0] === 'tp_strength' ? D.objectives.tp : (m[0] === 'nitrate_strength' ? D.objectives.nitrate : null);
      chart('c-metric', { type: 'bar', data: { labels: list.map(function (w) { return w.name; }), datasets: ds }, options: { indexAxis: 'y', scales: { x: axis(m[1] + ' (' + m[2] + ')', { beginAtZero: true }), y: axis('', { grid: { display: false } }) }, plugins: { legend: { display: false }, tooltip: { callbacks: { label: function (c) { return fmt(c.parsed.x, m[3]) + ' ' + m[2]; } } } } } });
      var lo = list[0], hi = list[list.length - 1], u = function (w) { return fmt(w.stats[m[0]], m[3]) + (m[2].charAt(0) === '%' ? '' : ' ') + m[2]; };
      $('#metric-take').innerHTML = '<strong>How to read it.</strong> ' + m[4] + ' Lowest: ' + lo.name + ' (' + u(lo) + '). Highest: ' + hi.name + ' (' + u(hi) + ').' + (ref && lo.stats[m[0]] > ref ? ' Every stream is above the guideline value of ' + ref + ' ' + m[2] + '.' : '');
      numbers($('#metric-num'), ['Watershed', m[1] + ' (' + m[2] + ')'], list.map(function (w) { return [w.name, fmt(w.stats[m[0]], m[3])]; }));
    }
    selM.addEventListener('change', drawMetric); drawMetric();
    /* storm shapes */
    var mode = 'all', bA = $('#shape-all'), bT = $('#shape-top');
    function drawShapes() {
      bA.setAttribute('aria-pressed', mode === 'all' ? 'true' : 'false'); bT.setAttribute('aria-pressed', mode === 'top10' ? 'true' : 'false');
      var hrs = []; for (var i = -24; i <= 72; i++) hrs.push(i);
      chart('c-shapes', { type: 'line', data: { labels: hrs, datasets: flowWs().map(function (w) { return { label: w.name, data: w.peak[mode], borderColor: w.color, backgroundColor: w.color, borderWidth: 2.5, pointRadius: 0, tension: 0.25 }; }) }, options: { interaction: { mode: 'index', intersect: false }, scales: { x: axis('Hours from the storm peak', { ticks: { callback: function (v, i) { return hrs[i] % 12 === 0 ? hrs[i] : ''; }, autoSkip: false, maxRotation: 0 } }), y: axis('Flow as % of the peak', { min: 0, max: 100 }) }, plugins: { legend: { position: 'bottom' }, tooltip: { callbacks: { title: function (t) { return t[0].label + ' hours from the peak'; }, label: function (c) { return c.dataset.label + ': ' + fmt(c.parsed.y) + '%'; } } } } } });
    }
    bA.addEventListener('click', function () { mode = 'all'; drawShapes(); }); bT.addEventListener('click', function () { mode = 'top10'; drawShapes(); }); drawShapes();
    /* one real storm */
    var selS = $('#storm-ws'); Object.keys(D.storm.series).forEach(function (id) { selS.appendChild(el('option', { value: id, text: ws(id).name })); }); $('#storm-date').textContent = D.storm.date;
    function drawStorm() {
      var w = ws(selS.value), s = D.storm.series[w.id], mx = Math.max.apply(null, (s.rain || [0]).map(function (v) { return v || 0; }));
      var ds = [{ type: 'line', label: 'Stream flow (% of the storm peak)', data: s.flow, borderColor: w.color, backgroundColor: rgba(w.color, 0.15), fill: true, borderWidth: 3, pointRadius: 0, tension: 0.2, yAxisID: 'y', order: 1 }];
      if (s.rain) ds.push({ type: 'bar', label: 'Rain (mm in the hour)', data: s.rain, backgroundColor: '#2c7fb8', yAxisID: 'y2', order: 2, barPercentage: 1, categoryPercentage: 1 });
      chart('c-onestorm', { data: { labels: D.storm.hours, datasets: ds }, options: { interaction: { mode: 'index', intersect: false }, scales: { x: axis('Hours from the middle of the storm', { ticks: { callback: function (v, i) { return D.storm.hours[i] % 12 === 0 ? D.storm.hours[i] : ''; }, autoSkip: false, maxRotation: 0 } }), y: axis('Flow (% of the storm peak)', { min: 0, max: 160 }), y2: axis('Rain (mm per hour), drawn from the top', { position: 'right', reverse: true, min: 0, max: Math.max(Math.ceil(mx * 3 / 10) * 10, 10), grid: { drawOnChartArea: false } }) }, plugins: { legend: { position: 'bottom' } } } });
      $('#storm-take').innerHTML = '<strong>' + w.name + '.</strong> About ' + fmt(s.rain_total) + ' mm of rain fell at the gauge over these six days, and the stream peaked at ' + fmt(s.peak, 2) + ' m³ per second.';
    }
    selS.addEventListener('change', drawStorm); drawStorm();
    /* spring-summer strength */
    var selP = $('#spring-measure'); Object.keys(MEASURE).forEach(function (k) { selP.appendChild(el('option', { value: k, text: MEASURE[k] })); });
    function drawSpring() {
      var k = selP.value, yrs = []; for (var y = 2012; y <= 2026; y++) yrs.push(y);
      var ds = chemWs().map(function (w) { var m = {}; (w.spring[k] || []).forEach(function (p) { m[p[0]] = p[1]; }); return { label: w.name, data: yrs.map(function (y) { return m[y] === undefined ? null : m[y]; }), borderColor: w.color, backgroundColor: w.color, borderWidth: 2.5, pointRadius: 4, tension: 0.25, spanGaps: true }; });
      var ref = k === 'TP' ? D.objectives.tp : (k === 'NIT' ? D.objectives.nitrate : null);
      if (ref) ds.push({ label: 'Guideline value', data: yrs.map(function () { return ref; }), borderColor: '#b22222', borderDash: [6, 5], borderWidth: 2, pointRadius: 0 });
      chart('c-spring', { type: 'line', data: { labels: yrs, datasets: ds }, options: { scales: { x: axis('Year'), y: axis(MEASURE[k] + ', March to July strength (' + UNIT[k] + ')', { beginAtZero: true }) }, plugins: { legend: { position: 'bottom' }, tooltip: { callbacks: { label: function (c) { return c.dataset.label + ': ' + fmt(c.parsed.y, k === 'TSS' ? 0 : (k === 'NIT' ? 1 : 3)) + ' ' + UNIT[k]; } } } } } });
    }
    selP.addEventListener('change', drawSpring); drawSpring();
    /* within-watershed */
    var Wn = D.within, keys = [['TP', 'Total phosphorus', '#1f2a30'], ['SRP', 'Dissolved phosphorus', '#7fb3d5'], ['TSS', 'Sediment', '#8c6d31'], ['NO3', 'Nitrate', '#6baa75']];
    chart('c-within', { type: 'bar', data: { labels: Wn.map(function (r) { return [r.place, '(' + r.watershed + ')']; }), datasets: keys.map(function (k) { return { label: k[1], data: Wn.map(function (r) { return r[k[0]]; }), backgroundColor: k[2], borderRadius: 4 }; }).concat([{ type: 'line', label: 'Same as the creek', data: Wn.map(function () { return 1; }), borderColor: '#b22222', borderDash: [6, 5], borderWidth: 2, pointRadius: 0 }]) }, options: { scales: { x: axis('', { grid: { display: false } }), y: axis('Times the concentration in the creek on the same days', { beginAtZero: true }) }, plugins: { legend: { position: 'bottom' }, tooltip: { callbacks: { label: function (c) { return c.dataset.label + ': ' + fmt(c.parsed.y, 2) + ' times the creek'; } } } } } });
    numbers($('#within-num'), ['Place', 'Days compared', 'Total phosphorus', 'Dissolved phosphorus', 'Sediment', 'Nitrate'], Wn.map(function (r) { return [r.place + ' (' + r.watershed + ')', r.days, fmt(r.TP, 2), fmt(r.SRP, 2), fmt(r.TSS, 2), fmt(r.NO3, 2)]; }));
  }

  /* ---------- change ---------- */
  function change() {
    /* trends as intervals */
    var selT = $('#trend-measure'), host = $('#trend-plot'); Object.keys(MEASURE).forEach(function (k) { selT.appendChild(el('option', { value: k, text: MEASURE[k] })); });
    function drawTrend() {
      var k = selT.value, lo = -20, hi = 30, pos = function (v) { return Math.max(0, Math.min(100, 100 * (v - lo) / (hi - lo))); }; host.innerHTML = '';
      var box = el('div', { class: 'compare-bars trend' }); var by = { detected: [], tentative: [], unconfirmed: [] };
      var CLS = { detected: ['full', 'Detected'], tentative: ['qual', 'Tentative'], unconfirmed: ['expl', 'Not confirmed by grab samples'], none: ['none', 'No trend detected'] };
      chemWs().forEach(function (w) {
        var t = w.trends[k]; if (!t) return; var cls = t.cls || ((t.lo > 0 || t.hi < 0) ? 'tentative' : 'none'), g = t.grab;
        if (by[cls]) by[cls].push(w.name + ' (' + signed(t.est, 1) + '% a year)');
        var track = el('div', { class: 'range-track', role: 'img', 'aria-label': w.name + ', all samples: ' + signed(t.est, 1) + ' percent a year, 95 percent interval ' + signed(t.lo, 1) + ' to ' + signed(t.hi, 1) });
        track.appendChild(el('div', { style: 'position:absolute;top:-4px;bottom:-4px;width:2px;background:#1f2a30;left:' + pos(0) + '%' }));
        track.appendChild(el('div', { class: 'range-fill', style: 'left:' + pos(t.lo) + '%;width:' + (pos(t.hi) - pos(t.lo)) + '%;background:' + rgba(w.color, cls === 'detected' ? 0.95 : (cls === 'tentative' ? 0.7 : 0.4)) }));
        track.appendChild(el('div', { style: 'position:absolute;top:7px;width:20px;height:20px;border-radius:50%;border:3px solid #fff;background:' + w.color + ';left:calc(' + pos(t.est) + '% - 10px)' }));
        var tracks = el('div', {}, track);
        if (g) {
          /* the same test on grab samples alone: unaffected by how often the storm sampler ran */
          var gt = el('div', { role: 'img', 'aria-label': w.name + ', grab samples alone: ' + signed(g.est, 1) + ' percent a year, 95 percent interval ' + signed(g.lo, 1) + ' to ' + signed(g.hi, 1), style: 'position:relative;height:12px;margin-top:5px;background:#f1f4f6;border-radius:6px' });
          gt.appendChild(el('div', { style: 'position:absolute;top:-2px;bottom:-2px;width:2px;background:#1f2a30;left:' + pos(0) + '%' }));
          gt.appendChild(el('div', { style: 'position:absolute;top:4px;height:4px;border-radius:2px;background:#5c686e;left:' + pos(g.lo) + '%;width:' + (pos(g.hi) - pos(g.lo)) + '%' }));
          gt.appendChild(el('div', { style: 'position:absolute;top:0;width:12px;height:12px;border-radius:50%;border:2px solid #fff;background:#1f2a30;left:calc(' + pos(g.est) + '% - 6px)' }));
          tracks.appendChild(gt);
        }
        box.appendChild(el('div', { class: 'row' }, el('div', {},
          el('strong', { text: w.name }), ' ', el('span', { class: 'chip ' + CLS[cls][0], text: CLS[cls][1] }), el('br'),
          el('span', { class: 'muted small', text: 'All samples: ' + signed(t.est, 1) + '% a year (' + signed(t.lo, 1) + ' to ' + signed(t.hi, 1) + '), ' + t.first + '–' + t.last }),
          g ? el('span', { class: 'muted small', style: 'display:block', text: 'Grab samples alone: ' + signed(g.est, 1) + '% a year (' + signed(g.lo, 1) + ' to ' + signed(g.hi, 1) + '), n = ' + fmt(g.n) }) : null,
          /* how the flow adjustment was made, where it was not simply the measured flow */
          (w.trend_note && w.trend_note !== 'All samples') ? el('span', { class: 'muted small', style: 'display:block;font-style:italic', text: w.trend_note }) : null
        ), tracks));
      });
      host.appendChild(box); host.appendChild(el('div', { class: 'axis-ticks trend' }, el('span', { text: 'falling 20% a year' }), el('span', { text: 'no change' }), el('span', { text: 'rising 30% a year' })));
      var name = measureName(k), any = by.detected.length + by.tentative.length + by.unconfirmed.length;
      var hasId = function (a, id) { return a.some(function (s) { return s.indexOf(id) === 0; }); };
      $('#trend-take').innerHTML = '<strong>How to read it.</strong> The wide bar is the flow-adjusted trend in all samples (a seasonal Kendall test on monthly values, after allowing for discharge and season): the dot is the estimate and the bar its 95% confidence interval. The narrow grey bar beneath repeats the test on grab samples alone, which are unaffected by how often the storm sampler ran. A bar that crosses the black line means no trend detected. A trend is <em>detected</em> where the interval excludes zero, the result survives control of the false discovery rate across the network, and grab samples show the same direction; <em>tentative</em> where grab samples agree but the result does not survive that control; and <em>not confirmed</em> where grab samples alone do not show it. ' +
        (any ? 'For ' + name + ': ' + [['detected', 'detected'], ['tentative', 'tentative'], ['unconfirmed', 'not confirmed by grab samples']].filter(function (c) { return by[c[0]].length; }).map(function (c) { return c[1] + ' at ' + by[c[0]].join(' and '); }).join('; ') + '. No rise or fall shown here is attributed to anything done on the land.' : 'For ' + name + ', no trend is detected at any outlet.') +
        (k === 'TSS' && hasId(by.unconfirmed, 'Tricks') ? ' At Tricks Creek the storm sampler supplied about a hundred samples a year at the start of the record and none in the latest years. The apparent decline follows that change and is absent from the grab samples, so it is read as a change in the sampling and not in the stream.' : '') +
        (hasId(by.detected.concat(by.tentative, by.unconfirmed), 'Gully') ? ' At Gully Creek, flows after the December 2021 break were rescaled to the earlier distribution before the adjustment for flow, which is an assumption; the result is exploratory.' : '') +
        (k === 'SRP' ? ' Dissolved phosphorus at Tricks Creek sits close to the smallest amount the lab can measure, and at Shashawandah Creek the filtered series ends in 2019, so neither result is firm.' : '') +
        (k === 'NIT' && hasId(by.unconfirmed, 'Shashawandah') ? ' At Shashawandah Creek the lab method and the sampling changed in 2021, so the rise there is not established.' : '');
    }
    selT.addEventListener('change', drawTrend); drawTrend();
    /* try it: how long to see a change */
    var sw = $('#p-ws'), sm = $('#p-measure'), sr = $('#p-red'), sl = $('#p-lag');
    chemWs().forEach(function (w) { if (D.power[w.id] && D.power[w.id].TP) sw.appendChild(el('option', { value: w.id, text: w.name + (w.indicative ? ' (rough guide only)' : '') })); });
    Object.keys(MEASURE).forEach(function (k) { sm.appendChild(el('option', { value: k, text: MEASURE[k] })); });
    function drawPower() {
      var w = ws(sw.value), k = sm.value, red = sr.value, lag = sl.value; $('#p-red-out').textContent = red + '%';
      var P = D.power[w.id][k]; if (!P) { $('#p-take').textContent = 'There are too few years of ' + measureName(k) + ' results at ' + w.name + ' to work this out.'; if (charts['c-power']) { charts['c-power'].destroy(); delete charts['c-power']; } return; }
      var a = P[red][lag], yrs = a.map(function (v, i) { return i + 2; }), n = need(a, 80);
      chart('c-power', { type: 'line', data: { labels: yrs, datasets: [{ label: 'Chance of seeing the change', data: a, borderColor: w.color, backgroundColor: rgba(w.color, 0.15), fill: true, borderWidth: 3, pointRadius: 0, tension: 0.2 }, { label: 'Reasonably sure (8 chances in 10)', data: yrs.map(function () { return 80; }), borderColor: '#1f2a30', borderDash: [6, 5], borderWidth: 2, pointRadius: 0 }] }, options: { interaction: { mode: 'index', intersect: false }, scales: { x: axis('Years of monitoring after the change begins'), y: axis('Chance of seeing it (%)', { min: 0, max: 100 }) }, plugins: { legend: { position: 'bottom' }, tooltip: { callbacks: { title: function (t) { return 'After ' + t[0].label + ' years'; }, label: function (c) { return c.dataset.label + ': ' + fmt(c.parsed.y) + '%'; } } } } } });
      var how = lag === '0' ? 'took effect at once' : 'built up over ' + lag + ' years';
      $('#p-take').innerHTML = '<strong>Answer.</strong> If ' + measureName(k) + ' at ' + w.name + ' fell by ' + red + '% and the change ' + how + ', ' + (n ? 'it would take about <strong>' + n + ' years</strong> of continued monitoring to be reasonably sure of seeing it.' : 'even <strong>40 years</strong> of monitoring would not be enough to be reasonably sure of seeing it.') + ' The smallest change this record could show, over the ' + fmt(w.detect[k].years) + ' years used here, is about ' + fmt(w.detect[k].strength) + '%.' + (w.indicative ? ' This stream has few well-sampled years, so treat the answer as a rough guide.' : '');
    }
    [sw, sm, sr, sl].forEach(function (e) { e.addEventListener('input', drawPower); e.addEventListener('change', drawPower); }); sw.value = 'garvey'; sr.value = 30; sl.value = '10'; drawPower();
    /* expected against detectable */
    var eb = $('#expected-bars'), solid = chemWs().filter(function (w) { return !w.indicative; }), scale = 50;
    eb.appendChild(el('div', { class: 'row' }, el('div', {}, el('strong', { text: 'Change estimated for the berms built in Garvey Glenn' })), el('div', { class: 'range-track' }, el('div', { class: 'range-fill', style: 'background:#c98a1b;left:' + (100 * D.berms.expected_low / scale) + '%;width:' + (100 * (D.berms.expected_high - D.berms.expected_low) / scale) + '%', text: fmt(D.berms.expected_low) + '–' + fmt(D.berms.expected_high) + '%' }))));
    solid.forEach(function (w) { eb.appendChild(el('div', { class: 'row' }, el('div', {}, el('strong', { text: 'Changes smaller than this stay hidden at ' + w.name }), el('span', { class: 'row-why', text: swing(w) })), el('div', { class: 'range-track' }, el('div', { class: 'range-fill', style: 'background:' + rgba(w.color, 0.85) + ';left:0;width:' + (100 * w.detect.TP.strength / scale) + '%', text: 'below ' + fmt(w.detect.TP.strength) + '%' })))); });
    eb.appendChild(el('div', { class: 'axis-ticks' }, el('span', { text: '0%' }), el('span', { text: '25% lower phosphorus' }), el('span', { text: '50%' })));
    /* sampling design */
    var names = { 'monthly': 'One bottle a month', 'biweekly': 'Every two weeks', 'weekly': 'Every week', 'monthly + 6 events': 'Monthly plus six storms' }, order = ['monthly', 'biweekly', 'weekly', 'monthly + 6 events'], wsn = []; D.design.forEach(function (r) { if (wsn.indexOf(r.watershed) < 0) wsn.push(r.watershed); });
    var col = {}; shownWs().forEach(function (w) { col[w.name] = w.color; });
    chart('c-design', { type: 'bar', data: { labels: order.map(function (o) { var r = D.design.filter(function (x) { return x.design === o; })[0]; return [names[o], '(about ' + r.samples_per_year + ' bottles a year)']; }), datasets: wsn.map(function (n) { return { label: n, data: order.map(function (o) { var r = D.design.filter(function (x) { return x.design === o && x.watershed === n; })[0]; return r ? r.within25 : null; }), backgroundColor: col[n], borderRadius: 4 }; }) }, options: { scales: { x: axis('', { grid: { display: false } }), y: axis('Years in which the estimate lands within a quarter of the truth (%)', { min: 0, max: 100 }) }, plugins: { legend: { position: 'bottom' }, tooltip: { callbacks: { label: function (c) { return c.dataset.label + ': right to within a quarter in ' + fmt(c.parsed.y) + '% of years'; } } } } } });
  }

  /* ---------- data ---------- */
  function data() {
    var Y = D.samples_by_year, PC = { ABCA: '#d55e00', MVCA: '#0072b2', SVCA: '#cc79a7', SCRCA: '#e69f00' };
    chart('c-partners', { type: 'bar', data: { labels: Y.years, datasets: Object.keys(PC).map(function (p) { return { label: D.partners.filter(function (x) { return x.id === p; })[0].name, data: Y[p], backgroundColor: PC[p] }; }) }, options: { interaction: { mode: 'index', intersect: false }, scales: { x: axis('Year', { stacked: true, grid: { display: false } }), y: axis('Water samples taken', { stacked: true, beginAtZero: true }) }, plugins: { legend: { position: 'bottom' } } } });
    var tb = $('#partner-table');
    D.partners.forEach(function (p) {
      /* name the watersheds from the shown list, so the table cannot mention one the
         site does not present; an authority with none of them is left out entirely */
      var mine = shownWs().filter(function (w) { return w.partner === p.id; });
      if (!mine.length) return;
      tb.appendChild(el('tr', {},
        el('td', {}, el('strong', { text: p.name }), el('br'),
          el('span', { class: 'muted small', text: mine.map(function (w) { return w.name; }).join(', ') })),
        el('td', { class: 'num', text: fmt(mine.filter(function (w) { return w.station; }).length) }),
        el('td', { class: 'num', text: fmt(p.samples) })));
    });
    /* support matrix */
    var W = shownWs().filter(function (w) { return w.support; }), an = W[0].support.map(function (s) { return s.analysis; }), mt = $('#matrix'), basis = $('#basis');
    mt.appendChild(el('thead', {}, el('tr', {}, el('th', { text: 'Analysis' }), W.map(function (w) { return el('th', { text: short(w.name) }); }))));
    var body = el('tbody'); an.forEach(function (a, i) { var qa = question(a); body.appendChild(el('tr', {}, el('th', { class: 'an', scope: 'row' }, el('strong', { text: analysis(a) }), el('br'), el('span', { class: 'muted small', text: qa })), W.map(function (w) { var s = w.support[i], st = STATUS[s.status]; return el('td', {}, el('button', { 'aria-label': qa + ', ' + w.name + ': ' + st[1], on: { click: function () { basis.innerHTML = ''; basis.appendChild(el('strong', { text: w.name + ' – ' + qa.charAt(0).toLowerCase() + qa.slice(1) + ': ' })); basis.appendChild(el('span', { class: 'chip ' + st[0], text: st[1] })); basis.appendChild(el('p', { style: 'margin:8px 0 0', text: plain(s.basis) + '.' })); } } }, el('span', { class: 'chip ' + st[0], text: st[1] }))); }))); });
    mt.appendChild(body);
  }

  /* ---------- glossary ---------- */
  function glossary() {
    var box = $('#gloss'), q = $('#gloss-q'), n = $('#gloss-n'), TERMS = allTerms();
    function draw() { var s = q.value.trim().toLowerCase(), hits = TERMS.filter(function (g) { return !s || g.term.toLowerCase().indexOf(s) >= 0 || g.meaning.toLowerCase().indexOf(s) >= 0; }); if (s) hits.sort(function (a, b) { return (a.term.toLowerCase().indexOf(s) >= 0 ? 0 : 1) - (b.term.toLowerCase().indexOf(s) >= 0 ? 0 : 1); }); box.innerHTML = ''; hits.forEach(function (g) { box.appendChild(el('li', {}, el('h3', { text: g.term }), el('p', { text: g.meaning }))); }); n.textContent = hits.length + ' of ' + TERMS.length + ' terms'; }
    q.addEventListener('input', draw); draw();
  }

  /* ---------- contents list for long pages ----------
     A plain list of the page's own sections, placed once with the page content.
     It deliberately does not stick to the viewport and never scrolls sideways:
     the earlier sticky bar competed with the site header and cut into the reading
     area on every page. Getting back up a long page is handled by the button below. */
  function pageNav() {
    var host = $('#page-nav'); if (!host) return;
    var items = [];
    $$('#main section.block h2').forEach(function (h) {
      var sec = h.closest('section'); if (!sec) return;
      if (!sec.id) sec.id = 'sec-' + h.textContent.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
      items.push([sec.id, h.textContent]);
    });
    if (items.length < 3) { host.remove(); return; }
    var nav = el('nav', { class: 'toc', 'aria-labelledby': 'toc-h' },
      el('div', { class: 'wrap' },
        el('p', { class: 'toc-h', id: 'toc-h', text: 'On this page' }),
        el('ol', {}, items.map(function (it, i) {
          return el('li', {}, el('a', { href: '#' + it[0] },
            el('span', { class: 'toc-n', 'aria-hidden': 'true', text: String(i + 1) }), it[1]));
        }))));
    /* sits with the content, under the page heading, rather than over it */
    var head = $('#main .page-head'), main = $('#main');
    if (head && head.parentNode) head.parentNode.insertBefore(nav, head.nextSibling);
    else main.insertBefore(nav, main.firstChild);
    host.remove();
  }

  /* ---------- back to top ---------- */
  function backToTop() {
    if ($$('#main section.block').length < 3) return;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var btn = el('button', { class: 'to-top', type: 'button', 'aria-label': 'Back to top', title: 'Back to top', html: '&uarr;' });
    btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      var h = $('#main h1') || $('#main'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    });
    document.body.appendChild(btn);
    var pending = false;
    function update() { btn.classList.toggle('show', (window.pageYOffset || document.documentElement.scrollTop) > 700); pending = false; }
    window.addEventListener('scroll', function () { if (!pending) { pending = true; (window.requestAnimationFrame || setTimeout)(update); } }, { passive: true });
    update();
  }

  /* ---------- start ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    layout();
    if (!D) { $('#main').insertBefore(el('p', { class: 'callout', style: 'margin:20px', text: 'The results file did not load, so numbers and charts cannot be shown.' }), $('#main').firstChild); return; }
    if (window.Chart) { Chart.defaults.font.family = '"Segoe UI", system-ui, -apple-system, Arial, sans-serif'; Chart.defaults.font.size = 13; Chart.defaults.color = '#33464f'; Chart.defaults.plugins.legend.labels.usePointStyle = true; Chart.defaults.plugins.legend.labels.boxHeight = 8; }
    fill();
    /* helpers shared with assets/explore.js, which holds the comparison explorer,
       the pathways page and the signature and distribution figures */
    window.HLHUI = {
      D: D, CTX: CTX, $: $, $$: $$, el: el, fmt: fmt, signed: signed, range: range, chart: chart, axis: axis,
      numbers: numbers, ws: ws, chemWs: chemWs, flowWs: flowWs, rgba: rgba, short: short, need: need,
      plain: plain, phrase: phrase, list: list, question: question, measureName: measureName, analysis: analysis, summary: summary, charts: charts,
      MEASURE: MEASURE, UNIT: UNIT, STATUS: STATUS, MONTHS: MONTHS, allTerms: allTerms
    };
    var page = document.body.getAttribute('data-page'), run = { home: home, watersheds: watersheds, compare: compare, change: change, data: data, glossary: glossary }[page];
    if (run) run();
    if (window.HLHX && window.HLHX.run) window.HLHX.run(page);
    pageNav();
    backToTop();
    tips();
  });
})();
