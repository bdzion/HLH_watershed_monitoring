/* Healthy Lake Huron watershed monitoring - comparison explorer, pathways page and
   the hydrological-signature and concentration-distribution figures.
   All rights reserved (see LICENSE).

   Loaded after assets/app.js, which hands over its helpers on window.HLHUI and calls
   window.HLHX.run(page). Every number drawn here is read from assets/data/site_data.js;
   all wording, terminology and framing comes from assets/data/context.js.           */
(function () {
  'use strict';
  var U, D, CTX;

  /* ================================================================== *
   * Shared helpers
   * ================================================================== */

  /* value of one signature metric for one watershed */
  function sigValue(w, key) {
    if (key === 'area') return (w.area_gauge === null || w.area_gauge === undefined) ? null : w.area_gauge;
    if (!w.stats) return null;
    var v = w.stats[key];
    return (v === null || v === undefined || isNaN(v)) ? null : v;
  }

  /* signature metrics that apply, given which watersheds are on screen */
  function sigList(list) {
    return CTX.signatures.filter(function (s) {
      if (s.key === 'dissolved_share' || s.key === 'tp_top10') return list.some(function (w) { return w.has_chem; });
      return true;
    });
  }

  /* a light-to-dark single-hue ramp. Deliberately one hue: darker means a larger
     number, and nothing on this scale is asserted to be better or worse. */
  function ramp(v, lo, hi) {
    if (v === null || hi === lo) return { bg: '#f4f8fa', fg: '#1f2a30' };
    var t = (v - lo) / (hi - lo), a = 0.10 + 0.72 * t;
    return { bg: 'rgba(28,114,147,' + a.toFixed(3) + ')', fg: a > 0.55 ? '#fff' : '#1f2a30' };
  }

  /* a dotted-underline term that picks up the glossary tooltip from app.js */
  function term(text, termName) {
    return U.el('span', { class: 'term', 'data-term': termName || text, text: text });
  }

  /* dual register: the everyday phrase, then the technical term beside it */
  function dual(plainText, technical) {
    return U.el('span', {}, plainText + ' ', U.el('span', { class: 'tech' }, '(', term(technical), ')'));
  }

  function claimChip(status) {
    var map = {
      measured: ['cs-meas', 'measured here'],
      established: ['cs-est', 'published science'],
      'measured and established': ['cs-meas', 'measured here + published science'],
      inference: ['cs-inf', 'our reading'],
      open: ['cs-open', 'still being checked']
    };
    var m = map[status]; if (!m) return null;
    return U.el('span', { class: 'claim ' + m[0], title: 'Claim status: ' + m[1], text: m[1] });
  }

  function refLink(id) {
    if (!id) return null;
    var r = CTX.references.filter(function (x) { return x.id === id; })[0];
    if (!r) return null;
    return U.el('a', { class: 'reflink', href: 'references.html#' + id, title: r.text, text: 'source' });
  }

  /* <span data-ref="id"></span> written in the page becomes the author and year
     of that reference, linked to its full entry. Kept in the markup rather than
     in JavaScript so the methods text reads as prose in the source. */
  function fillRefs(root) {
    U.$$('[data-ref]', root || document).forEach(function (n) {
      if (n.getAttribute('data-ref-done')) return;
      var id = n.getAttribute('data-ref');
      var r = (CTX.references || []).filter(function (x) { return x.id === id; })[0];
      if (!r) { n.textContent = '[reference ' + id + ' not found]'; return; }
      var year = (r.text.match(/\((\d{4})[a-z]?\)/) || [])[1] || '';
      /* surnames out of "Surname, I.N., Surname, I.N. (year)." so that a paper
         with two authors names both, as a citation should */
      var names = (r.text.split('(')[0].match(/([A-Z][A-Za-z\-'\u2019]+),\s*(?:[A-Z]\.\s*)+/g) || [])
        .map(function (x) { return x.split(',')[0]; });
      var cite = names.length === 0 ? r.text.split(',')[0]
        : names.length === 1 ? names[0]
        : names.length === 2 ? names[0] + ' and ' + names[1]
        : names[0] + ' et al.';
      n.appendChild(U.el('a', { class: 'reflink', href: 'references.html#' + id, title: r.text,
        text: cite + (year ? ' (' + year + ')' : '') }));
      n.setAttribute('data-ref-done', '1');
    });
  }

  function rendered() { document.dispatchEvent(new CustomEvent('hlh:rendered')); }

  /* ================================================================== *
   * Watershed selection, shared by every panel on the compare page
   * ================================================================== */
  var SEL = { ids: [], listeners: [] };
  function selected() { return D.watersheds.filter(function (w) { return SEL.ids.indexOf(w.id) >= 0; }); }
  function onSelect(fn) { SEL.listeners.push(fn); }
  function fireSelect() { SEL.listeners.forEach(function (f) { f(selected()); }); rendered(); }

  function selectorUI(host) {
    var pool = U.flowWs();                       /* only streams with a flow record can be compared */
    SEL.ids = pool.map(function (w) { return w.id; });
    var bar = U.el('div', { class: 'wselect' });
    bar.appendChild(U.el('span', { class: 'wselect-label', text: 'Streams in the comparison' }));
    var box = U.el('div', { class: 'wselect-pills' });
    pool.forEach(function (w) {
      var b = U.el('button', {
        class: 'pill', type: 'button', 'data-id': w.id, 'aria-pressed': 'true',
        on: {
          click: function () {
            var i = SEL.ids.indexOf(w.id);
            if (i >= 0) { if (SEL.ids.length === 1) return; SEL.ids.splice(i, 1); } else { SEL.ids.push(w.id); }
            b.setAttribute('aria-pressed', SEL.ids.indexOf(w.id) >= 0 ? 'true' : 'false');
            fireSelect();
          }
        }
      }, U.el('span', { class: 'dot', style: 'background:' + w.color }), U.short(w.name));
      box.appendChild(b);
    });
    bar.appendChild(box);
    bar.appendChild(U.el('button', {
      class: 'btn plain', type: 'button', text: 'All streams',
      on: { click: function () { SEL.ids = pool.map(function (w) { return w.id; }); U.$$('button[data-id]', box).forEach(function (b) { b.setAttribute('aria-pressed', 'true'); }); fireSelect(); } }
    }));
    host.appendChild(bar);
    host.appendChild(U.el('p', { class: 'muted small', style: 'margin:8px 0 0', text: 'Switch a stream off to take it out of every figure on this page.' }));
  }

  /* ================================================================== *
   * 1. Hydrological signature matrix  (compare.html #signatures)
   * ================================================================== */
  function signatureMatrix(host) {
    var sortKey = 'flashiness', sortDir = -1;

    function draw() {
      host.innerHTML = '';
      var list = selected().filter(function (w) { return w.stats; });
      var cols = sigList(list);

      /* column ranges for the shading */
      var rangeOf = {};
      cols.forEach(function (c) {
        var vals = list.map(function (w) { return sigValue(w, c.key); }).filter(function (v) { return v !== null; });
        rangeOf[c.key] = vals.length ? [Math.min.apply(null, vals), Math.max.apply(null, vals)] : [0, 0];
      });

      var rows = list.slice().sort(function (a, b) {
        if (sortKey === 'name') return a.name.localeCompare(b.name, 'en-CA') * sortDir;
        var av = sigValue(a, sortKey), bv = sigValue(b, sortKey);
        if (av === null) return 1; if (bv === null) return -1;          /* unknowns always last */
        return (av - bv) * sortDir;
      });

      var t = U.el('table', { class: 'data sigmat' });
      var hr = U.el('tr', {}, U.el('th', { scope: 'col' },
        U.el('button', {
          class: 'sortbtn', type: 'button', text: 'Stream',
          'aria-label': 'Sort by stream name',
          on: { click: function () { if (sortKey === 'name') sortDir = -sortDir; else { sortKey = 'name'; sortDir = 1; } draw(); } }
        })));
      cols.forEach(function (c) {
        var active = sortKey === c.key;
        var th = U.el('th', { scope: 'col', class: 'num' + (active ? ' sorted' : ''), 'aria-sort': active ? (sortDir < 0 ? 'descending' : 'ascending') : 'none' },
          U.el('button', {
            class: 'sortbtn', type: 'button',
            'aria-label': 'Sort by ' + c.label,
            on: { click: function () { if (sortKey === c.key) sortDir = -sortDir; else { sortKey = c.key; sortDir = -1; } draw(); } }
          },
            U.el('span', { class: 'sm-lab', text: c.label }),
            U.el('span', { class: 'sm-unit', text: c.unit }),
            U.el('span', { class: 'sm-arrow', 'aria-hidden': 'true', text: active ? (sortDir < 0 ? '▼' : '▲') : '◆' })));
        hr.appendChild(th);
      });
      t.appendChild(U.el('thead', {}, hr));

      var tb = U.el('tbody');
      rows.forEach(function (w) {
        var tr = U.el('tr', {}, U.el('th', { scope: 'row', class: 'wsname' },
          U.el('span', { class: 'dot', style: 'background:' + w.color }),
          U.el('a', { href: 'watersheds.html#' + w.id, text: w.name }),
          w.indicative ? U.el('span', { class: 'chip expl', style: 'margin-left:6px', text: 'rough guide' }) : null));
        cols.forEach(function (c) {
          var v = sigValue(w, c.key), r = rangeOf[c.key];
          if (v === null) {
            tr.appendChild(U.el('td', { class: 'num nodata', title: c.key === 'area' ? 'The area draining to this gauge has not been mapped yet.' : 'Not available for this stream.', text: 'not mapped' }));
          } else {
            var sh = ramp(v, r[0], r[1]);
            tr.appendChild(U.el('td', { class: 'num', style: 'background:' + sh.bg + ';color:' + sh.fg, text: U.fmt(v, c.dp) }));
          }
        });
        tb.appendChild(tr);
      });
      t.appendChild(tb);

      host.appendChild(U.el('div', { class: 'card', style: 'padding:0;overflow:hidden' }, U.el('div', { class: 'table-scroll' }, t)));
      host.appendChild(U.el('p', { class: 'legend-row', style: 'margin-top:10px' },
        U.el('span', {}, U.el('span', { class: 'sw', style: 'background:rgba(28,114,147,.12)' }), 'lower'),
        U.el('span', {}, U.el('span', { class: 'sw', style: 'background:rgba(28,114,147,.80)' }), 'higher'),
        U.el('span', { text: 'Select any column heading to sort. Shading compares streams within a column only; it does not say which value is better.' })));

      /* what each column means, and why a watershed manager would look at it */
      var defs = U.el('div', { class: 'grid c2', style: 'margin-top:18px' });
      cols.forEach(function (c) {
        defs.appendChild(U.el('div', { class: 'card tint sigdef' },
          U.el('h4', {}, term(c.label, c.term)),
          U.el('p', { class: 'small', text: c.what }),
          U.el('p', { class: 'small muted' }, U.el('strong', { text: 'Why it matters. ' }), c.why, c.ref ? U.el('span', {}, ' ', refLink(c.ref)) : null)));
      });
      host.appendChild(U.el('details', { class: 'numbers', style: 'margin-top:14px' },
        U.el('summary', { text: 'What each of these measures means, and why it matters' }), defs));
      rendered();
    }

    onSelect(draw); draw();
  }

  /* ================================================================== *
   * 2. Concentration distributions  (compare.html #distributions)
   * ================================================================== */
  function distributions(host, pick) {
    function draw() {
      var k = pick.value, list = selected().filter(function (w) { return w.conc && w.conc[k]; });
      host.innerHTML = '';
      if (!list.length) { host.appendChild(U.el('p', { class: 'muted', text: 'No stream in the current selection has results for this measure.' })); return; }

      var ref = k === 'TP' ? D.objectives.tp : (k === 'NIT' ? D.objectives.nitrate : null);
      var all = [];
      list.forEach(function (w) { all.push(w.conc[k].p10, w.conc[k].p90); });
      if (ref) all.push(ref);
      var lo = Math.min.apply(null, all), hi = Math.max.apply(null, all);
      lo = Math.max(lo * 0.8, 1e-4); hi = hi * 1.15;
      var l0 = Math.log10(lo), l1 = Math.log10(hi);
      var pos = function (v) { return Math.max(0, Math.min(100, 100 * (Math.log10(Math.max(v, lo)) - l0) / (l1 - l0))); };
      var dp = k === 'TSS' ? 1 : (k === 'NIT' ? 2 : 3);

      var box = U.el('div', { class: 'dist' });
      list.slice().sort(function (a, b) { return a.conc[k].median - b.conc[k].median; }).forEach(function (w) {
        var c = w.conc[k];
        var track = U.el('div', {
          class: 'dist-track', role: 'img',
          'aria-label': w.name + ': median ' + U.fmt(c.median, dp) + ' ' + U.UNIT[k] + ', 10th to 90th percentile ' + U.fmt(c.p10, dp) + ' to ' + U.fmt(c.p90, dp) + ', from ' + U.fmt(c.n) + ' samples'
        });
        if (ref) track.appendChild(U.el('div', { class: 'dist-ref', style: 'left:' + pos(ref) + '%' }));
        track.appendChild(U.el('div', { class: 'dist-span', style: 'left:' + pos(c.p10) + '%;width:' + (pos(c.p90) - pos(c.p10)) + '%;background:' + U.rgba(w.color, 0.35) + ';border-color:' + U.rgba(w.color, 0.75) }));
        track.appendChild(U.el('div', { class: 'dist-med', style: 'left:calc(' + pos(c.median) + '% - 7px);background:' + w.color }));
        box.appendChild(U.el('div', { class: 'dist-row' },
          U.el('div', { class: 'dist-name' },
            U.el('strong', { text: U.short(w.name) }),
            U.el('br'),
            U.el('span', { class: 'muted small', text: U.fmt(c.n) + ' samples' })),
          track,
          U.el('div', { class: 'dist-val' },
            U.el('strong', { text: U.fmt(c.median, dp) }),
            U.el('br'),
            U.el('span', { class: 'muted small', text: U.fmt(c.p10, dp) + '–' + U.fmt(c.p90, dp) }))));
      });
      host.appendChild(box);
      host.appendChild(U.el('div', { class: 'axis-ticks dist-axis' },
        U.el('span', { text: U.fmt(lo, dp) }), U.el('span', { text: U.UNIT[k] + ', logarithmic scale' }), U.el('span', { text: U.fmt(hi, dp) })));

      var take = U.el('p', { class: 'takeaway' }, U.el('strong', { text: 'How to read it. ' }),
        'The marker is the median; the bar spans the 10th to the 90th percentile, so it covers eight samples in ten. The scale is logarithmic because the range is wide. The distance from the median to the upper end of each bar is the event signal: concentrations at high discharge are many times those at low discharge, which is what storm-driven ',
        term('export', 'Load'), ' looks like.');
      if (ref) take.appendChild(U.el('span', {}, ' The dashed line is the ', k === 'TP' ? 'Ontario interim objective of 0.03 mg/L' : 'federal guideline of 3 mg N/L', '.'));
      take.appendChild(U.el('span', {}, ' Most samples here were taken during storms, so these distributions describe storm water more than an average day.'));
      host.appendChild(take);

      /* numbers() clears whatever host it is given, so it gets a container of its own */
      var numHost = U.el('div'); host.appendChild(numHost);
      U.numbers(numHost, ['Stream', '10th percentile', 'Median', '90th percentile', 'Samples'],
        list.map(function (w) { var c = w.conc[k]; return [w.name, U.fmt(c.p10, dp), U.fmt(c.median, dp), U.fmt(c.p90, dp), U.fmt(c.n)]; }));
      rendered();
    }
    Object.keys(U.MEASURE).forEach(function (k) { pick.appendChild(U.el('option', { value: k, text: U.MEASURE[k] })); });
    pick.addEventListener('change', draw);
    onSelect(draw); draw();
  }

  /* ================================================================== *
   * 3. Seasonality  (compare.html #seasonality)
   * ================================================================== */
  function seasonality(host) {
    function draw() {
      var list = selected().filter(function (w) { return w.month_water; });
      host.innerHTML = '';
      host.appendChild(U.el('div', { class: 'chart-box tall' }, U.el('canvas', { id: 'c-season', role: 'img', 'aria-label': 'Share of the yearly water volume in each month, for each stream' })));

      var shares = U.el('div', { class: 'compare-bars', style: 'margin-top:18px' });
      list.slice().sort(function (a, b) { return a.stats.nov_apr - b.stats.nov_apr; }).forEach(function (w) {
        shares.appendChild(U.el('div', { class: 'row' },
          U.el('div', {}, U.el('strong', { text: U.short(w.name) })),
          U.el('div', { class: 'range-track', role: 'img', 'aria-label': w.name + ': ' + U.fmt(w.stats.nov_apr) + ' percent of the yearly water leaves November to April' },
            U.el('div', { class: 'range-fill', style: 'left:0;width:' + w.stats.nov_apr + '%;background:' + U.rgba(w.color, 0.9), text: U.fmt(w.stats.nov_apr) + '%' }))));
      });
      host.appendChild(U.el('h3', { style: 'margin-top:26px', text: 'Share of the yearly water leaving November to April' }));
      host.appendChild(shares);
      host.appendChild(U.el('div', { class: 'axis-ticks' }, U.el('span', { text: '0%' }), U.el('span', { text: '50%' }), U.el('span', { text: '100%' })));

      host.appendChild(U.el('p', { class: 'takeaway', style: 'margin-top:16px' }, U.el('strong', { text: 'What it shows. ' }),
        'Every stream here is a cold-season stream. March is the largest month almost everywhere, and the ',
        term('non-growing season'), ' carries between ', U.el('strong', { text: U.fmt(Math.min.apply(null, list.map(function (w) { return w.stats.nov_apr; }))) + '%' }),
        ' and ', U.el('strong', { text: U.fmt(Math.max.apply(null, list.map(function (w) { return w.stats.nov_apr; }))) + '%' }),
        ' of the water. The reason is a water balance, not rainfall: crops are not transpiring, evaporation is low, and soils are wet, frozen or snow-covered, so rain and melt become ',
        term('runoff', 'Saturation-excess runoff'), ' instead of soaking away. Tricks Creek is the least seasonal of the five, which fits its high ',
        term('slow-flow share', 'Slow-flow index (baseflow index)'), '. The practical consequence is that practices and sampling that only operate in the growing season are working on the smaller half of the year.'));

      U.chart('c-season', {
        type: 'line',
        data: {
          labels: U.MONTHS,
          datasets: list.map(function (w) {
            return { label: U.short(w.name), data: w.month_water, borderColor: w.color, backgroundColor: w.color, borderWidth: 2.5, pointRadius: 3, tension: 0.3 };
          })
        },
        options: {
          interaction: { mode: 'index', intersect: false },
          scales: { x: U.axis(''), y: U.axis('% of the yearly water volume', { beginAtZero: true }) },
          plugins: { legend: { position: 'bottom' }, tooltip: { callbacks: { label: function (c) { return c.dataset.label + ': ' + U.fmt(c.parsed.y, 1) + '% of the year'; } } } }
        }
      });
      rendered();
    }
    onSelect(draw); draw();
  }

  /* ================================================================== *
   * 4. Side-by-side profiles  (compare.html #sidebyside)
   * ================================================================== */
  /* The attributes compared, in groups. Each row formats one value per watershed and
     returns null where that watershed has nothing to show; a row that is empty for
     every selected stream is dropped rather than printed as a line of dashes. */
  function sbsGroups() {
    var chem = function (fn) { return function (w) { return w.has_chem ? fn(w) : null; }; };
    return [
      ['The record', [
        ['Conservation authority', null, function (w) { return w.partner; }],
        ['Stream gauge', null, function (w) { return w.station || null; }],
        ['Flow record', null, function (w) { return w.flow_record ? w.flow_record.replace('-', '–') : null; }],
        ['Complete years of flow', null, function (w) { return w.flow_years ? U.fmt(w.flow_years) : null; }],
        ['Water samples at the gauge', null, function (w) { return w.samples ? U.fmt(w.samples) : null; }],
        ['Contributing drainage area', 'Contributing (drainage) area', function (w) { return w.area_gauge ? U.fmt(w.area_gauge, 1) + ' km²' : 'not mapped'; }]
      ]],
      ['How the stream behaves', [
        ['Richards–Baker flashiness index', 'Flashiness index', function (w) { return U.fmt(w.stats.flashiness, 2); }],
        ['Baseflow index', 'Slow-flow index (baseflow index)', function (w) { return U.fmt(w.stats.slow_index, 2); }],
        ['Time to peak', 'Time to peak', function (w) { return U.fmt(w.stats.time_to_peak) + ' h'; }],
        ['Recession half-time', 'Recession half-time', function (w) { return U.fmt(w.stats.half_time, 1) + ' h'; }],
        ['Discharge 24 h after peak', 'Peak-centred hydrograph', function (w) { return U.fmt(w.stats.after24) + '%'; }],
        ['Non-growing-season runoff', 'Non-growing season', function (w) { return U.fmt(w.stats.nov_apr) + '%'; }]
      ]],
      ['What the water carries', [
        ['Total phosphorus, flow-weighted mean concentration', 'Flow-weighted mean concentration', chem(function (w) { return U.fmt(w.stats.tp_strength, 3) + ' mg/L'; })],
        ['Dissolved fraction of total phosphorus', 'Dissolved reactive phosphorus', chem(function (w) { return U.fmt(w.stats.dissolved_share) + '%'; })],
        ['Nitrate, flow-weighted mean concentration', 'Nitrate', chem(function (w) { return U.fmt(w.stats.nitrate_strength, 1) + ' mg N/L'; })],
        ['Total suspended solids, flow-weighted mean concentration', 'Suspended sediment (total suspended solids)', chem(function (w) { return U.fmt(w.stats.sediment_strength) + ' mg/L'; })],
        ['TP load in the highest 10% of flows', 'Load', chem(function (w) { return U.fmt(w.stats.tp_top10) + '%'; })],
        ['Exceedance frequency, TP objective', 'Provincial Water Quality Objective (PWQO)', chem(function (w) { return U.fmt(w.stats.tp_over) + '%'; })],
        ['Exceedance frequency, TP objective, grab samples alone', 'Provincial Water Quality Objective (PWQO)', chem(function (w) { return (w.stats.tp_over_grab === undefined || w.stats.tp_over_grab === null) ? null : U.fmt(w.stats.tp_over_grab) + '%'; })],
        ['Concentration–discharge slope, total phosphorus', 'Concentration–discharge (C–Q) relation', chem(function (w) { return (w.stats.cq_tp === undefined || w.stats.cq_tp === null) ? null : U.fmt(w.stats.cq_tp, 2); })],
        ['Concentration–discharge slope, nitrate', 'Concentration–discharge (C–Q) relation', chem(function (w) { return (w.stats.cq_nitrate === undefined || w.stats.cq_nitrate === null) ? null : U.fmt(w.stats.cq_nitrate, 2); })]
      ]],
      ['What the record can show', [
        ['Minimum detectable change, total phosphorus', 'Minimum detectable change',
          function (w) { return (w.detect && w.detect.TP && w.detect.TP.strength !== null && w.detect.TP.strength !== undefined) ? U.fmt(w.detect.TP.strength) + '%' : null; }],
        ['Years used for that estimate', null, function (w) { return (w.detect && w.detect.TP) ? U.fmt(w.detect.TP.years) : null; }],
        ['Load-grade water years, total phosphorus', null, function (w) { return w.periods ? (w.periods.load_span || 'none') : null; }],
        ['Indicative water years, total phosphorus', null, function (w) { return w.periods ? (w.periods.indicative_span || 'none') : null; }]
      ]]
    ];
  }


  /* Are the five records comparable? They are not the same length, so this reads
     the grades out of the load series: how many load-grade (A) years each stream
     contributes, which years every stream shares, and whether restricting the
     comparison to those years changes the ordering. Nothing is hard-coded. */
  function commonPeriod(host) {
    var all = U.chemWs().filter(function (w) { return w.loads && w.loads.length; });
    if (all.length < 2) return;
    var A = {}, AB = {};
    all.forEach(function (w) {
      A[w.id] = w.loads.filter(function (r) { return r.grade === 'A'; }).map(function (r) { return r.year; });
      AB[w.id] = w.loads.map(function (r) { return r.year; });
    });
    function shared(map) {
      var sets = all.map(function (w) { return map[w.id]; });
      return sets[0].filter(function (y) { return sets.every(function (s) { return s.indexOf(y) >= 0; }); }).sort();
    }
    var bothGrades = shared(AB), loadGrade = shared(A);
    if (!bothGrades.length) return;
    var lo = bothGrades[0], hi = bothGrades[bothGrades.length - 1];

    var tb = U.el('table', { class: 'sbs' },
      U.el('thead', {}, U.el('tr', {},
        U.el('th', { class: 'rowlab', scope: 'col', text: 'Watershed' }),
        U.el('th', { scope: 'col', text: 'Load-grade years' }),
        U.el('th', { scope: 'col', text: 'With indicative years' }),
        U.el('th', { scope: 'col', text: 'Flow-weighted TP (mg/L)' }),
        U.el('th', { scope: 'col', text: 'Over ' + lo + '\u2013' + hi + ' only' }))),
      U.el('tbody', {}, all.map(function (w) {
        var c = w.loads.filter(function (r) { return bothGrades.indexOf(r.year) >= 0 && r.strength != null; });
        /* the headline column is the site's own figure, so this table cannot
           disagree with the rest of the page; where a record is split into
           blocks that figure covers the block the profile reports */
        var a = w.stats ? w.stats.tp_strength : null;
        var b = c.length ? c.reduce(function (n, r) { return n + r.strength; }, 0) / c.length : null;
        return U.el('tr', {},
          U.el('th', { class: 'rowlab', scope: 'row' }, U.el('span', { class: 'dot', style: 'background:' + w.color }), U.el('span', { text: w.name })),
          U.el('td', { text: String(A[w.id].length) }),
          U.el('td', { text: String(AB[w.id].length) }),
          U.el('td', { text: a === null ? '\u2013' : a.toFixed(2) }),
          U.el('td', { text: b === null ? '\u2013' : b.toFixed(2) }));
      })));

    /* does restricting to the shared years move the ordering? */
    function order(sel) {
      return all.map(function (w) {
        var rows = w.loads.filter(sel).filter(function (r) { return r.strength != null; });
        if (!rows.length) return null;
        var v = rows.map(function (r) { return r.strength; }).sort(function (a, b) { return a - b; });
        var m = Math.floor(v.length / 2);
        return { id: w.id, name: w.name, v: v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2 };
      }).filter(Boolean).sort(function (x, y) { return y.v - x.v; }).map(function (x) { return x.id; });
    }
    var blocked = all.filter(function (w) { return w.periods && w.periods.blocks && w.periods.blocks.length > 1; })
      .map(function (w) { return w.name; });
    var oAll = order(function (r) { return r.grade === 'A'; });
    var oCommon = order(function (r) { return bothGrades.indexOf(r.year) >= 0; });
    var same = oAll.length === oCommon.length && oAll.every(function (id, i) { return id === oCommon[i]; });

    host.innerHTML = '';
    host.appendChild(U.el('figure', { class: 'figure' },
      U.el('h3', { text: 'What each record contributes' }),
      U.el('p', { class: 'how', html: 'A <strong>load-grade</strong> year holds enough samples, spread across enough months and events, for an annual load to be estimated; an <strong>indicative</strong> year falls short of that but is still informative. The last column repeats the flow-weighted concentration using only ' + (bothGrades.length === 1 ? 'the single year' : 'the ' + bothGrades.length + ' years') + ' every stream has in common.' }),
      U.el('div', { class: 'scroll-x' }, tb),
      blocked.length ? U.el('p', { class: 'muted small', style: 'margin:10px 0 0', html:
        'The flow-weighted figure for ' + U.list(blocked) + ' covers the block its profile reports, not the whole record: its flow record is split and the two sides rest on different bases.' }) : null,
      U.el('p', { class: 'takeaway', html: '<strong>What it shows.</strong> ' +
        (loadGrade.length ? 'Only water year ' + loadGrade.join(', ') + ' is load-grade at every outlet, and water years ' + lo + '\u2013' + hi + ' are load-grade or indicative at all five, so those are the years the five records genuinely share. '
                          : 'No single year is load-grade at every outlet; water years ' + lo + '\u2013' + hi + ' are the years all five records cover at some grade. ') +
        (same ? 'Restricting the comparison to them leaves the ranking of the watersheds unchanged, which means the differences on this page are differences between watersheds rather than between the years each record happens to cover.'
              : 'Restricting the comparison to them changes the ranking, so the differences on this page partly reflect the years each record covers and should be read with that in mind.') }))); 
    rendered();
  }

  /* Concentration-discharge behaviour: the slope b of ln(concentration) on
     ln(discharge), with the near-chemostatic band marked. */
  function cqPanel(host) {
    var all = U.chemWs().filter(function (w) { return w.cq; });
    if (!all.length) return;
    var ms = ['TP', 'SRP', 'TSS', 'NIT'];
    var tb = U.el('table', { class: 'sbs' },
      U.el('thead', {}, U.el('tr', {}, [U.el('th', { class: 'rowlab', scope: 'col', text: 'Watershed' })].concat(
        ms.map(function (m) { return U.el('th', { scope: 'col', text: U.MEASURE[m] }); })))),
      U.el('tbody', {}, all.map(function (w) {
        return U.el('tr', {}, [U.el('th', { class: 'rowlab', scope: 'row' },
          U.el('span', { class: 'dot', style: 'background:' + w.color }), U.el('span', { text: w.name }))].concat(
          ms.map(function (m) {
            var c = w.cq[m];
            if (!c || c.b === null || c.b === undefined) return U.el('td', { text: '\u2013' });
            var chemo = Math.abs(c.b) < 0.1;
            return U.el('td', { class: chemo ? 'chemo' : '' },
              U.el('span', { text: c.b.toFixed(2) }),
              U.el('span', { class: 'cq-r2', text: ' r\u00b2 ' + c.r2.toFixed(2) }),
              chemo ? U.el('span', { class: 'cq-flag', text: 'chemostatic' }) : null);
          })));
      })));
    host.innerHTML = '';
    host.appendChild(U.el('figure', { class: 'figure' },
      U.el('h3', { text: 'Concentration\u2013discharge slopes' }),
      U.el('p', { class: 'how', html: 'Slope <em>b</em> of ln(concentration) on ln(discharge), with the coefficient of determination beside it. A slope below 0.1 in absolute value is marked as near-chemostatic.' }),
      U.el('div', { class: 'scroll-x' }, tb),
      U.el('p', { class: 'takeaway', html: '<strong>What it shows.</strong> Phosphorus and sediment are mobilised by runoff at every outlet: concentrations rise with discharge everywhere. Nitrate separates the streams instead \u2014 near-chemostatic where it is delivered steadily through tile drains and shallow groundwater, and rising with discharge where summer baseflow is depleted in nitrate. <strong>A low slope is not a weak response.</strong> At Garvey Glenn the low phosphorus slope reflects the very wide range of discharge there rather than an unresponsive stream: concentrations are already elevated at moderate flow.' }),
      U.el('p', { class: 'muted small', style: 'margin-top:8px', text: 'The technical report gives the 95% interval on each slope; only the slope and its fit are carried here.' })));
    rendered();
  }

  function sideBySide(host) {
    function draw() {
      var list = selected().filter(function (w) { return w.stats; });
      host.innerHTML = '';
      if (!list.length) return;

      /* ---- part one: the written description of each stream ----
         Prose lives in cards that wrap onto as many rows as they need. It is never
         put in a table cell, which is what forced the sideways scrolling before. */
      var cards = U.el('div', { class: 'sbs-cards' });
      list.forEach(function (w) {
        var card = U.el('div', { class: 'sbs-card' },
          U.el('span', { class: 'sbs-bar', style: 'background:' + w.color }),
          U.el('h3', {}, U.el('a', { href: 'watersheds.html#' + w.id, text: w.name })),
          U.el('p', { class: 'sbs-meta', text: w.partner_full }),
          (function () {
            var bits = U.phrase(w.strength).split(/;\s*/);
            return U.el('p', { class: 'sbs-label' },
              U.el('span', { class: 'chip neutral', text: bits[0] }),
              bits.length > 1 ? U.el('span', { class: 'sbs-label-note', text: bits.slice(1).join('; ') }) : null);
          })(),
          U.el('p', { class: 'small sbs-sum', text: U.summary(w.summary) }));
        if (w.cautions && w.cautions.length) {
          card.appendChild(U.el('details', { class: 'sbs-caution' },
            U.el('summary', { text: 'Keep in mind (' + w.cautions.length + ')' }),
            U.el('ul', { class: 'clean small' }, w.cautions.map(function (c) { return U.el('li', { text: U.phrase(c) }); }))));
        }
        cards.appendChild(card);
      });
      host.appendChild(cards);

      /* ---- part two: one table, attributes down the side, streams across ----
         Rows align across every stream by construction, which is the whole point of
         reading them against each other. The label column stays put while the
         values scroll, so you never lose track of which row you are on. */
      var t = U.el('table', { class: 'data sbs', style: 'min-width:' + (260 + list.length * 148) + 'px' });
      t.appendChild(U.el('thead', {}, U.el('tr', {},
        U.el('th', { class: 'rowlab', scope: 'col', text: 'Measure' }),
        list.map(function (w) {
          return U.el('th', { class: 'num', scope: 'col' },
            U.el('span', { class: 'dot', style: 'background:' + w.color }), U.short(w.name));
        }))));

      var tb = U.el('tbody'), stripe = false;
      sbsGroups().forEach(function (g) {
        var rows = g[1].filter(function (r) { return list.some(function (w) { return r[2](w) !== null; }); });
        if (!rows.length) return;
        tb.appendChild(U.el('tr', { class: 'sbs-group' },
          U.el('th', { class: 'rowlab', scope: 'colgroup', colspan: list.length + 1, text: g[0] })));
        rows.forEach(function (r) {
          stripe = !stripe;
          tb.appendChild(U.el('tr', { class: stripe ? 'alt' : null },
            U.el('th', { class: 'rowlab', scope: 'row' }, r[1] ? term(r[0], r[1]) : r[0]),
            list.map(function (w) {
              var v = r[2](w);
              return U.el('td', { class: 'num' + (v === null ? ' nodata' : '') , text: v === null ? '–' : v });
            })));
        });
      });
      t.appendChild(tb);
      host.appendChild(U.el('div', { class: 'table-scroll sbs-scroll' }, t));
      host.appendChild(U.el('p', { class: 'muted small', style: 'margin-top:10px',
        text: 'Every row is the same measure for each stream, so the values can be read straight across. On a narrow screen the table scrolls sideways and the measure names stay in place.' }));
      rendered();
    }
    onSelect(draw); draw();
  }

  /* ================================================================== *
   * 5. Per-watershed panels  (watersheds.html)
   * ================================================================== */
  function wsSignature(w) {
    var host = U.$('#ws-sig'); if (!host || !w.stats) return;
    host.innerHTML = '';
    var cols = sigList([w]);
    var grid = U.el('div', { class: 'sigcards' });
    cols.forEach(function (c) {
      var v = sigValue(w, c.key);
      /* where this stream sits among the others, so a single number has context */
      var peers = U.flowWs().map(function (o) { return sigValue(o, c.key); }).filter(function (x) { return x !== null; });
      var rank = null;
      if (v !== null && peers.length > 2) {
        var sorted = peers.slice().sort(function (a, b) { return a - b; });
        rank = (sorted.indexOf(v) + 1) + ' of ' + sorted.length + (v === sorted[0] ? ' (lowest)' : (v === sorted[sorted.length - 1] ? ' (highest)' : ''));
      }
      grid.appendChild(U.el('div', { class: 'sigcard' },
        U.el('span', { class: 'sc-val', text: v === null ? 'not mapped' : U.fmt(v, c.dp) }),
        U.el('span', { class: 'sc-unit', text: v === null ? '' : c.unit }),
        U.el('span', { class: 'sc-lab' }, term(c.label, c.term)),
        rank ? U.el('span', { class: 'sc-rank', text: 'Ranks ' + rank + ' of the five monitored streams' }) : null,
        U.el('span', { class: 'sc-why', text: c.what })));
    });
    host.appendChild(U.el('figure', { class: 'figure', style: 'margin-top:4px' },
      U.el('h3', {}, 'Hydrological signature'),
      U.el('p', { class: 'how', text: 'The standard set of numbers used to describe how a catchment turns rain into stream flow. Together they decide what sampling design the stream needs and which conservation practices could act on what it carries.' }),
      grid,
      U.el('p', { class: 'takeaway' }, U.el('strong', { text: 'A caution on reading these. ' }),
        'Flashiness and the slow-flow share describe how quickly this catchment routes water. They cannot by themselves separate water arriving over the surface from water arriving through ',
        term('tile drains', 'Tile drain'), ', because in tile-drained land the tiles respond within hours and their flow is counted as slow flow. Separating the two pathways needs flow measurement at tile outlets and field edges, or a ',
        term('watershed model'), '. ', refLink('king2015'))));
  }

  function wsDistribution(w) {
    var host = U.$('#ws-dist'); if (!host || !w.has_chem || !w.conc) return;
    host.innerHTML = '';

    /* concentration distribution for this stream, all four constituents */
    var tbl = U.el('table', { class: 'data' },
      U.el('thead', {}, U.el('tr', {},
        U.el('th', { text: 'Constituent' }), U.el('th', { class: 'num', text: '10th percentile' }), U.el('th', { class: 'num', text: 'Median' }),
        U.el('th', { class: 'num', text: '90th percentile' }), U.el('th', { class: 'num' }, term('FWMC', 'Flow-weighted mean concentration')), U.el('th', { class: 'num', text: 'Samples' }))),
      U.el('tbody', {}, Object.keys(U.MEASURE).filter(function (k) { return w.conc[k]; }).map(function (k) {
        var c = w.conc[k], dp = k === 'TSS' ? 1 : (k === 'NIT' ? 2 : 3);
        var fw = { TP: 'tp_strength', SRP: 'dp_strength', TSS: 'sediment_strength', NIT: 'nitrate_strength' }[k];
        return U.el('tr', {},
          U.el('td', {}, U.el('strong', { text: U.MEASURE[k] }), U.el('br'), U.el('span', { class: 'muted small', text: U.UNIT[k] })),
          U.el('td', { class: 'num', text: U.fmt(c.p10, dp) }), U.el('td', { class: 'num', text: U.fmt(c.median, dp) }),
          U.el('td', { class: 'num', text: U.fmt(c.p90, dp) }),
          U.el('td', { class: 'num', text: w.stats[fw] === null || w.stats[fw] === undefined ? '–' : U.fmt(w.stats[fw], dp) }),
          U.el('td', { class: 'num', text: U.fmt(c.n) }));
      })));

    host.appendChild(U.el('figure', { class: 'figure', style: 'margin-top:20px' },
      U.el('h3', {}, 'Concentration distribution'),
      U.el('p', { class: 'how', text: 'Percentiles of the sampled concentrations, and the flow-weighted mean concentration (FWMC). The last column is not an average of the samples: every sample is weighted by the discharge at the time it was taken, so results are representative of all the water that has passed, rather than the bottles that were filled.' }),
      U.el('div', { class: 'table-scroll' }, tbl),
      U.el('p', { class: 'takeaway' }, U.el('strong', { text: 'How to read it. ' }),
        'The ', term('flow-weighted mean concentration', 'Flow-weighted mean concentration'),
        ' normally exceeds the median sample concentration. The difference reflects positive concentration\u2013discharge behaviour: concentration increases with discharge, so the water conveying most of the volume also carries the highest concentrations. Where the flow-weighted mean lies well above the median, a fixed-interval programme of ',
        term('grab samples', 'Grab sample'), ' would have under-represented most of the ', term('load'), '.')));

    /* The minimum-detectable-change table was removed from the profiles. Its three
       bases disagreed with the explanation printed beneath them, and its figures did
       not reconcile with the power curves on the trends page, which answer the same
       question by a different method. Detectability is discussed on change.html,
       where the method is set out; w.detect is still in the data and unused here. */
    rendered();
  }

  /* ================================================================== *
   * 5b. Partner checks and data requests  (watersheds.html)
   * ================================================================== */
  function wsPartner(w) {
    var host = U.$('#ws-partner'); if (!host) return;
    var n = (CTX.watershed_notes || {})[w.id];
    host.innerHTML = '';
    if (!n) return;
    function col(title, lead, rows, cls) {
      return U.el('div', { class: 'card ' + (cls || '') },
        U.el('h3', { text: title }),
        U.el('p', { class: 'small muted', text: lead }),
        U.el('dl', { class: 'ask' }, rows.map(function (r) {
          return U.el('div', {}, U.el('dt', { text: r[0] }), U.el('dd', { text: r[1] }));
        })));
    }
    host.appendChild(U.el('section', { class: 'partner-block' },
      U.el('h3', { class: 'pb-head', text: 'For ' + n.partner }),
      U.el('p', { class: 'small muted', style: 'margin:0 0 14px',
        text: 'Working notes, not caveats. The first column lists questions the project has raised that the authority can answer from its own records; the second lists data that would lift what this record is able to support. Both come from the feasibility assessment, where the reason each analysis is rated as it is names what is missing.' }),
      U.el('div', { class: 'grid c2' },
        col('Being checked with the authority', 'Questions raised, and what settling each one would change.', n.checks),
        col('Data that would strengthen this record', 'What would move an analysis from exploratory to usable.', n.needs, 'tint'))));
    rendered();
  }

  /* ================================================================== *
   * 6. Detectability by basis  (change.html #basis-table)
   * ================================================================== */
  function detectBasis(host) {
    var BASIS = [['strength', 'Flow-weighted mean concentration', 'Annual load divided by annual water volume. Removes most of the wet-year, dry-year swing, which makes it the most sensitive basis at most of these streams and the fairest for comparing years. It is not the most sensitive everywhere: at South Pine River the annual-load basis detects a smaller change on three of the four constituents.'],
    ['load', 'Annual load', 'Kilograms a year. Carries the full weight of the weather, so it is the least sensitive basis.'],
    ['samples', 'Sample concentrations', 'A trend fitted to the measured concentrations themselves, without weighting by discharge.']];
    var basis = 'strength', measure = 'TP';

    var ctl = U.el('div', { class: 'controls' });
    var selB = U.el('select', { id: 'db-basis' }), selM = U.el('select', { id: 'db-measure' });
    BASIS.forEach(function (b) { selB.appendChild(U.el('option', { value: b[0], text: b[1] })); });
    Object.keys(U.MEASURE).forEach(function (k) { selM.appendChild(U.el('option', { value: k, text: U.MEASURE[k] })); });
    ctl.appendChild(U.el('span', {}, U.el('label', { for: 'db-measure', text: 'Measure' }), U.el('br'), selM));
    ctl.appendChild(U.el('span', {}, U.el('label', { for: 'db-basis', text: 'Reported on the basis of' }), U.el('br'), selB));
    var body = U.el('div');

    function draw() {
      basis = selB.value; measure = selM.value;
      body.innerHTML = '';
      var b = BASIS.filter(function (x) { return x[0] === basis; })[0];
      var list = U.chemWs().filter(function (w) { return w.detect && w.detect[measure] && w.detect[measure][basis] !== null && w.detect[measure][basis] !== undefined; });
      if (!list.length) { body.appendChild(U.el('p', { class: 'muted', text: 'This combination is not available: there are too few well-sampled years.' })); return; }
      var mx = Math.max(50, Math.max.apply(null, list.map(function (w) { return w.detect[measure][basis]; })) * 1.1);
      var bars = U.el('div', { class: 'compare-bars' });
      /* the expected effect of the berms, for comparison, only on the phosphorus panels */
      if (measure === 'TP' || measure === 'SRP') {
        bars.appendChild(U.el('div', { class: 'row' },
          U.el('div', {}, U.el('strong', { text: 'Change estimated for the berms built in Garvey Glenn' })),
          U.el('div', { class: 'range-track' }, U.el('div', {
            class: 'range-fill', style: 'background:#c98a1b;left:' + (100 * D.berms.expected_low / mx) + '%;width:' + (100 * (D.berms.expected_high - D.berms.expected_low) / mx) + '%',
            text: U.fmt(D.berms.expected_low) + '–' + U.fmt(D.berms.expected_high) + '%'
          }))));
      }
      list.slice().sort(function (x, y) { return x.detect[measure][basis] - y.detect[measure][basis]; }).forEach(function (w) {
        var v = w.detect[measure][basis];
        bars.appendChild(U.el('div', { class: 'row' },
          U.el('div', {}, U.el('strong', { text: U.short(w.name) }), w.indicative ? U.el('span', { class: 'chip expl', style: 'margin-left:6px', text: 'rough guide' }) : null,
            U.el('br'), U.el('span', { class: 'muted small', text: U.fmt(w.detect[measure].years) + ' years used' })),
          U.el('div', { class: 'range-track', role: 'img', 'aria-label': w.name + ': changes smaller than ' + U.fmt(v) + ' percent stay hidden' },
            U.el('div', { class: 'range-fill', style: 'background:' + U.rgba(w.color, 0.85) + ';left:0;width:' + (100 * v / mx) + '%', text: 'below ' + U.fmt(v) + '%' }))));
      });
      body.appendChild(bars);
      body.appendChild(U.el('div', { class: 'axis-ticks' }, U.el('span', { text: '0%' }), U.el('span', { text: U.fmt(mx / 2) + '% change' }), U.el('span', { text: U.fmt(mx) + '%' })));
      body.appendChild(U.el('p', { class: 'takeaway' }, U.el('strong', { text: 'This basis. ' }), b[2],
        ' Each bar is the smallest sustained change in ', U.measureName(measure), ' that this record could reveal. A real change below the bar would not stand out from the year-to-year scatter.',
        (measure === 'TP' || measure === 'SRP') ? U.el('span', {}, ' The gold bar is the change estimated for the berms, under assumptions set out in the technical report. Where it sits inside a stream’s bar, that stream can neither confirm nor rule out an effect of that size.') : null));
      var numHost = U.el('div'); body.appendChild(numHost);
      U.numbers(numHost, ['Stream', 'Smallest detectable change (%)', 'Years used'], list.map(function (w) { return [w.name, U.fmt(w.detect[measure][basis]), U.fmt(w.detect[measure].years)]; }));
      rendered();
    }
    selB.addEventListener('change', draw); selM.addEventListener('change', draw);
    host.appendChild(ctl); host.appendChild(body); draw();
  }

  /* ================================================================== *
   * 7. Pathways page
   * ================================================================== */

  /* which pathway carries what. 'strong' | 'some' | 'weak' */
  var CARRIES = {
    TSS: { surface: 'strong', tile: 'weak', channel: 'strong', label: 'Soil particles (suspended sediment)' },
    PP: { surface: 'strong', tile: 'weak', channel: 'strong', label: 'Phosphorus attached to particles' },
    DRP: { surface: 'some', tile: 'some', channel: 'weak', label: 'Dissolved phosphorus' },
    NO3: { surface: 'weak', tile: 'strong', channel: 'weak', label: 'Nitrate' }
  };

  function pathwayDiagram(host) {
    var active = 'NO3';
    var wrap = U.el('div');

    var btns = U.el('div', { class: 'controls' }, U.el('span', { class: 'ctl-label', text: 'Follow' }));
    var bmap = {};
    Object.keys(CARRIES).forEach(function (k) {
      var b = U.el('button', {
        class: 'pill', type: 'button', 'aria-pressed': k === active ? 'true' : 'false', text: CARRIES[k].label,
        on: { click: function () { active = k; draw(); } }
      });
      bmap[k] = b; btns.appendChild(b);
    });
    wrap.appendChild(btns);

    var svgHost = U.el('div', { class: 'pw-svg' });
    var panel = U.el('div', { class: 'pw-panel' });
    wrap.appendChild(svgHost); wrap.appendChild(panel);
    host.appendChild(wrap);

    function wt(level) { return level === 'strong' ? 11 : (level === 'some' ? 6 : 2.5); }
    function op(level) { return level === 'strong' ? 0.95 : (level === 'some' ? 0.6 : 0.22); }

    function draw() {
      Object.keys(bmap).forEach(function (k) { bmap[k].setAttribute('aria-pressed', k === active ? 'true' : 'false'); });
      var c = CARRIES[active];
      svgHost.innerHTML =
        '<svg viewBox="0 0 920 360" role="img" aria-label="Cross-section of a farm watershed showing the surface, tile-drainage and channel pathways carrying ' + c.label + '. The thicker the arrow, the more of it that route carries.">' +
        '<defs>' +
        '<marker id="ar-s" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#d55e00"/></marker>' +
        '<marker id="ar-t" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#0072b2"/></marker>' +
        '<marker id="ar-c" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#8c6d31"/></marker>' +
        '</defs>' +
        /* sky and lake */
        '<rect x="0" y="0" width="920" height="360" fill="#f4f8fa"/>' +
        '<path d="M790 250 L920 250 L920 360 L790 360 Z" fill="#cfe3ec"/>' +
        '<text x="855" y="300" text-anchor="middle" font-size="15" font-weight="700" fill="#0f3d4c">Lake</text>' +
        '<text x="855" y="320" text-anchor="middle" font-size="15" font-weight="700" fill="#0f3d4c">Huron</text>' +
        /* soil body */
        '<path d="M20 120 L300 140 L560 180 L700 215 L790 250 L790 340 L20 340 Z" fill="#e4d9c6"/>' +
        '<path d="M20 120 L300 140 L560 180 L700 215 L790 250" fill="none" stroke="#8c7a5c" stroke-width="3"/>' +
        '<text x="60" y="112" font-size="13" font-weight="700" fill="#5d5340">Field</text>' +
        /* the channel at the toe of the slope */
        '<path d="M700 215 L724 246 L760 250 L790 250 L790 262 L700 240 Z" fill="#8ec4dd"/>' +
        '<text x="742" y="285" text-anchor="middle" font-size="13" font-weight="700" fill="#17556b">Stream</text>' +
        '<text x="742" y="301" text-anchor="middle" font-size="11" fill="#17556b">gauge here</text>' +
        '<line x1="742" y1="246" x2="742" y2="272" stroke="#17556b" stroke-width="1.5"/>' +
        '<circle cx="742" cy="240" r="6" fill="#fff" stroke="#0f3d4c" stroke-width="2.5"/>' +
        /* berm across the draw */
        '<path d="M470 172 L506 160 L512 176 L476 188 Z" fill="#6b8f4e"/>' +
        '<path d="M406 176 Q444 170 470 174 L470 186 Q440 182 406 188 Z" fill="#9ec9e8" opacity="' + (c.surface === 'weak' ? 0.3 : 0.85) + '"/>' +
        '<text x="492" y="150" text-anchor="middle" font-size="12" font-weight="700" fill="#3f5a2c">Berm</text>' +
        '<text x="432" y="206" text-anchor="middle" font-size="11" fill="#2a627f">ponded runoff</text>' +
        /* tile line */
        '<line x1="70" y1="196" x2="700" y2="243" stroke="#6b5f4a" stroke-width="7" stroke-dasharray="16 9"/>' +
        '<text x="200" y="222" font-size="12" font-weight="700" fill="#5d5340">Tile drain</text>' +
        /* ---- pathway arrows: the thicker and more solid the arrow, the more of the
               selected constituent that route carries ---- */
        /* surface pathway: down the slope, into the berm, out of the berm, to the stream */
        '<g opacity="' + op(c.surface) + '">' +
        '<path d="M70 112 L300 132 L462 166" fill="none" stroke="#d55e00" stroke-width="' + wt(c.surface) + '" stroke-linecap="round" marker-end="url(#ar-s)"/>' +
        '<path d="M514 178 L640 204 L710 230" fill="none" stroke="#d55e00" stroke-width="' + wt(c.surface) + '" stroke-linecap="round" marker-end="url(#ar-s)"/>' +
        '</g>' +
        '<text x="170" y="96" font-size="13" font-weight="700" fill="#a84a00">Over the surface</text>' +
        /* tile pathway: down through the soil into the tile, then along it to the stream */
        '<g opacity="' + op(c.tile) + '">' +
        '<path d="M120 150 L124 200" fill="none" stroke="#0072b2" stroke-width="' + Math.max(2.5, wt(c.tile) - 4) + '" stroke-linecap="round"/>' +
        '<path d="M300 172 L306 214" fill="none" stroke="#0072b2" stroke-width="' + Math.max(2.5, wt(c.tile) - 4) + '" stroke-linecap="round"/>' +
        '<path d="M470 202 L478 226" fill="none" stroke="#0072b2" stroke-width="' + Math.max(2.5, wt(c.tile) - 4) + '" stroke-linecap="round"/>' +
        '<path d="M96 200 L672 238" fill="none" stroke="#0072b2" stroke-width="' + wt(c.tile) + '" stroke-linecap="round" marker-end="url(#ar-t)"/>' +
        '<circle cx="702" cy="243" r="5.5" fill="#0072b2" stroke="#f4f8fa" stroke-width="2"/>' +
        '<text x="702" y="268" text-anchor="middle" font-size="11" font-weight="700" fill="#005b8f">tile outlet</text>' +
        '</g>' +
        '<text x="330" y="330" font-size="13" font-weight="700" fill="#005b8f">Down through the soil, then along the tile — in hours, not weeks</text>' +
        /* channel pathway: banks and bed into the flow */
        '<g opacity="' + op(c.channel) + '">' +
        '<path d="M700 226 L742 236" fill="none" stroke="#8c6d31" stroke-width="' + wt(c.channel) + '" stroke-linecap="round" marker-end="url(#ar-c)"/>' +
        '</g>' +
        '<text x="690" y="208" text-anchor="end" font-size="12" font-weight="700" fill="#6d5425">From the banks</text>' +
        '</svg>';

      panel.innerHTML = '';
      var rows = CTX.pathways.map(function (p) {
        var lvl = c[p.id];
        return U.el('div', { class: 'pw-row lvl-' + lvl },
          U.el('div', { class: 'pw-row-head' },
            U.el('strong', { text: p.name }),
            U.el('span', { class: 'pw-lvl', text: lvl === 'strong' ? 'main route' : (lvl === 'some' ? 'partial route' : 'minor route') })),
          U.el('p', { class: 'small', text: p.when }),
          U.el('p', { class: 'small' }, U.el('strong', { text: 'Intercepted by. ' }), p.intercepted_by));
      });
      panel.appendChild(U.el('h3', {}, 'Where ', c.label.toLowerCase(), ' goes'));
      panel.appendChild(U.el('div', { class: 'grid c3' }, rows));
      rendered();
    }
    draw();
  }

  function pathwayEvidence(host) {
    host.innerHTML = '';
    CTX.pathways.forEach(function (p) {
      host.appendChild(U.el('div', { class: 'card pw-card' },
        /* the long technical phrase is shown, but the tooltip resolves against the
           short glossary entry named in context.js */
        U.el('h3', {}, p.name, ' ', U.el('span', { class: 'tech' }, '(', term(p.term, p.glossary_key || p.term), ')')),
        U.el('dl', { class: 'pw-dl' },
          U.el('dt', { text: 'When it runs' }), U.el('dd', { text: p.when }),
          U.el('dt', { text: 'What it carries' }), U.el('dd', { text: p.carries }),
          U.el('dt', { text: 'Evidence from these watersheds' }),
          U.el('dd', {}, p.evidence, ' ', claimChip(p.evidence_status), p.evidence_ref ? U.el('span', {}, ' ', refLink(p.evidence_ref)) : null),
          U.el('dt', { text: 'Practices that act on it' }), U.el('dd', { text: p.intercepted_by }))));
    });
    rendered();
  }

  function pathwayNotes(host) {
    host.innerHTML = '';
    CTX.pathway_notes.forEach(function (n) {
      host.appendChild(U.el('details', { class: 'acc' },
        U.el('summary', { text: n.heading }),
        U.el('p', { text: n.body }),
        U.el('p', { class: 'small' }, claimChip(n.status), n.ref ? U.el('span', {}, ' ', refLink(n.ref)) : null)));
    });
    /* open the first one so the pattern is visible */
    var first = U.$('details', host); if (first) first.setAttribute('open', '');
    rendered();
  }

  function practiceMatrix(host) {
    host.innerHTML = '';
    var PW = { surface: 'Surface runoff', tile: 'Tile drainage', both: 'Both pathways' };
    var t = U.el('table', { class: 'data lever' },
      U.el('thead', {}, U.el('tr', {},
        U.el('th', { text: 'Practice' }), U.el('th', { text: 'Pathway it sits on' }),
        U.el('th', { text: 'Acts on' }), U.el('th', { text: 'Passes through' }), U.el('th', { text: 'In these watersheds' }))),
      U.el('tbody', {}, CTX.practices.map(function (p) {
        return U.el('tr', {},
          U.el('td', {}, U.el('strong', { text: p.name }), U.el('br'), U.el('span', { class: 'muted small', text: p.how })),
          U.el('td', {}, U.el('span', { class: 'chip pw-' + p.pathway, text: PW[p.pathway] })),
          U.el('td', {}, U.el('ul', { class: 'tight' }, p.acts_on.map(function (x) { return U.el('li', { text: x }); }))),
          U.el('td', {}, U.el('ul', { class: 'tight muted' }, p.passes.map(function (x) { return U.el('li', { text: x }); }))),
          U.el('td', {}, U.el('span', { class: 'small', text: p.local }), U.el('br'), claimChip(p.local_status)));
      })));
    host.appendChild(U.el('div', { class: 'table-scroll' }, t));
    host.appendChild(U.el('p', { class: 'takeaway' }, U.el('strong', { text: 'What this table does not say. ' }),
      'It does not rank these practices, and it gives no reduction figures. Published effectiveness values for all of them vary widely with soil, slope, season, design and how much of a field drains to them, and none has been measured at the outlet of these watersheds. The column headed ',
      U.el('em', { text: 'passes through' }), ' describes the mechanism: settling does not remove dissolved nutrients from the water that passes, though a practice that ponds and infiltrates runoff reduces the volume leaving and so reduces the load carried with it. Read the table as a guide to which questions to ask of a practice, not as an estimate of what it will deliver.'));
    rendered();
  }

  function withinPathway(host) {
    /* the within-watershed concentration ratios, read as pathway signatures */
    host.innerHTML = '';
    var keys = [['TSS', 'Sediment'], ['TP', 'Total phosphorus'], ['SRP', 'Dissolved phosphorus'], ['NO3', 'Nitrate']];
    var t = U.el('table', { class: 'data' },
      U.el('thead', {}, U.el('tr', {},
        U.el('th', { text: 'Where the sample was taken' }), U.el('th', { class: 'num', text: 'Days compared' }),
        keys.map(function (k) { return U.el('th', { class: 'num', text: k[1] }); }))),
      U.el('tbody', {}, D.within.map(function (r) {
        return U.el('tr', {},
          U.el('td', {}, U.el('strong', { text: r.place }), U.el('br'), U.el('span', { class: 'muted small', text: r.watershed })),
          U.el('td', { class: 'num', text: U.fmt(r.days) }),
          keys.map(function (k) {
            var v = r[k[0]], cls = v >= 1.5 ? 'hi' : (v <= 0.5 ? 'lo' : '');
            return U.el('td', { class: 'num ratio ' + cls, text: U.fmt(v, 2) + '×' });
          }));
      })));
    host.appendChild(U.el('div', { class: 'table-scroll' }, t));

    /* read the illustrative ratios straight from the data, so this wording cannot
       drift out of step when the analysis package is rerun */
    function row(name) { return D.within.filter(function (r) { return r.place.toLowerCase().indexOf(name) >= 0; })[0]; }
    var tile = row('tile'), berm = row('berm'), edge = row('field');
    var take = U.el('p', { class: 'takeaway' }, U.el('strong', { text: 'Reading the pathway from the chemistry. ' }),
      'Each figure is the concentration at that station divided by the concentration in the creek on the same days, so 1.00× means "the same as the creek". The pattern across a row identifies the route the water took. ');
    if (tile) take.appendChild(U.el('span', {}, 'The tile outlet is almost as rich in nitrate as the creek (', U.fmt(tile.NO3, 2), '×) but much clearer (', U.fmt(tile.TSS, 2), '× the sediment): a subsurface route. '));
    if (berm) take.appendChild(U.el('span', {}, 'Water ponded behind a berm is the mirror image, carrying ', U.fmt(berm.TP, 2), '× the phosphorus but only ', U.fmt(berm.NO3, 2), '× the nitrate: a surface route. '));
    if (edge) take.appendChild(U.el('span', {}, 'The field edge is the richest station for almost everything (', U.fmt(edge.TP, 2), '× for phosphorus), which is where both routes begin. '));
    take.appendChild(U.el('strong', { text: 'These are concentrations, not contributions. ' }));
    take.appendChild(U.el('span', {}, 'Turning them into shares of the load needs flow measured at those stations, which does not yet exist here. That single addition would do more than any other to connect what happens in a field to what reaches the lake.'));
    host.appendChild(take);
    rendered();
  }

  /* ================================================================== *
   * 8. References page
   * ================================================================== */
  function referencesPage() {
    var host = U.$('#ref-list'); if (!host) return;
    host.innerHTML = '';
    CTX.references.forEach(function (r) {
      host.appendChild(U.el('li', { id: r.id, class: 'refitem' },
        U.el('span', { class: 'eyebrow', text: r.topic }),
        U.el('p', { style: 'margin:0 0 6px', text: r.text }),
        r.doi ? U.el('p', { class: 'small', style: 'margin:0 0 6px' }, U.el('a', { href: 'https://doi.org/' + r.doi, rel: 'noopener', text: 'https://doi.org/' + r.doi })) :
          U.el('p', { class: 'small muted', style: 'margin:0 0 6px', text: r.doi_note || 'No DOI recorded.' }),
        U.el('p', { class: 'small muted', style: 'margin:0' }, U.el('strong', { text: 'Used on this site for: ' }), r.used_for)));
    });
    rendered();
  }

  /* ================================================================== *
   * 9. Policy context block (home and next pages)
   * ================================================================== */
  function policyBlock(host) {
    if (!host) return;
    var p = CTX.policy;
    host.innerHTML = '';
    host.appendChild(U.el('div', { class: 'grid c2' },
      U.el('div', { class: 'card' },
        U.el('h3', { text: p.initiative.name }),
        U.el('p', { class: 'small', text: p.initiative.scope }),
        U.el('p', { class: 'small', text: p.initiative.driver }),
        U.el('p', { class: 'small muted', text: p.initiative.standing }),
        U.el('p', { style: 'margin:0' }, claimChip(p.initiative.status))),
      U.el('div', { class: 'card tint' },
        U.el('h3', { text: p.target_gap.heading }),
        U.el('p', { class: 'small', text: p.target_gap.body }),
        U.el('p', { class: 'small' }, U.el('strong', { text: 'Consequence. ' }), p.target_gap.consequence),
        U.el('p', { style: 'margin:0' }, claimChip(p.target_gap.status)))));
    var b = U.el('div', { class: 'grid c2', style: 'margin-top:18px' });
    p.benchmarks.forEach(function (x) {
      b.appendChild(U.el('div', { class: 'card' },
        U.el('span', { class: 'eyebrow', text: x.issuer }),
        U.el('h3', {}, x.name, ' ', U.el('span', { class: 'bm-val', text: x.value })),
        U.el('p', { class: 'small', style: 'margin:0', text: x.note })));
    });
    host.appendChild(b);
    rendered();
  }

  function reportingBlock(host) {
    if (!host) return;
    var r = CTX.policy.reporting;
    host.innerHTML = '';
    host.appendChild(U.el('div', { class: 'card' },
      U.el('h3', { text: r.heading }),
      U.el('ol', { class: 'clean' }, r.items.map(function (i) { return U.el('li', { text: i }); })),
      U.el('p', { style: 'margin:0' }, claimChip(r.status))));
    rendered();
  }

  /* ================================================================== *
   * 9b. What the monitoring has made possible  (knowledge.html)
   * ================================================================== */
  function knowledgeChain(host) {
    if (!host) return;
    host.innerHTML = '';
    var grid = U.el('ol', { class: 'chain' });
    CTX.publications.chain.forEach(function (c) {
      grid.appendChild(U.el('li', {}, U.el('h3', { text: c[0] }), U.el('p', { class: 'small', text: c[1] })));
    });
    host.appendChild(grid);
    rendered();
  }

  function knowledgeList(host) {
    if (!host) return;
    host.innerHTML = '';
    var KIND = { paper: ['Peer-reviewed paper', 'k-paper'], report: ['Partner report', 'k-report'], thesis: ['Graduate thesis', 'k-thesis'] };
    CTX.publications.groups.forEach(function (g) {
      var sec = U.el('div', { class: 'pubgroup' },
        U.el('h3', { text: g.name }),
        U.el('p', { class: 'muted small', text: g.note }));
      var list = U.el('ol', { class: 'publist' });
      g.items.forEach(function (it) {
        var k = KIND[it.kind] || ['', ''];
        list.appendChild(U.el('li', { class: 'pubitem' },
          U.el('p', { class: 'pubmeta' },
            U.el('span', { class: 'chip ' + k[1], text: k[0] }),
            U.el('span', { class: 'pubws', text: it.watershed })),
          U.el('p', { class: 'pubcite', text: it.cite }),
          U.el('p', { class: 'puboutlet small muted' }, it.outlet,
            it.doi ? U.el('span', {}, ' · ', U.el('a', { href: 'https://doi.org/' + it.doi, rel: 'noopener', text: 'doi.org/' + it.doi })) : null),
          U.el('p', { class: 'small', style: 'margin:8px 0 0' }, U.el('strong', { text: 'What it contributed. ' }), it.contribution)));
      });
      sec.appendChild(list);
      host.appendChild(sec);
    });
    rendered();
  }

  function knowledgeBalance(host) {
    if (!host) return;
    var P = CTX.publications;
    host.innerHTML = '';
    host.appendChild(U.el('div', { class: 'grid c2' },
      U.el('div', { class: 'card' }, U.el('h3', { text: 'What this body of work has settled' }),
        U.el('ul', { class: 'clean' }, P.settled.map(function (x) { return U.el('li', { text: x }); }))),
      U.el('div', { class: 'card tint' }, U.el('h3', { text: 'What it has not' }),
        U.el('ul', { class: 'clean' }, P.unsettled.map(function (x) { return U.el('li', { text: x }); })))));
    rendered();
  }

  /* ================================================================== *
   * 10a. How the feasibility ratings fall overall  (data.html)
   * ================================================================== */
  function supportCounts(host) {
    if (!host || !D.support_counts) return;
    var ORDER = [['fully supported', 'full', 'Fully supported'], ['supported with qualifications', 'qual', 'Supported with qualifications'],
    ['exploratory only', 'expl', 'Exploratory only'], ['not supported', 'none', 'Not supported']];
    var total = ORDER.reduce(function (s, o) { return s + (D.support_counts[o[0]] || 0); }, 0);
    if (!total) return;
    host.innerHTML = '';
    var bar = U.el('div', { class: 'meter', style: 'height:26px;display:flex', role: 'img', 'aria-label': 'How the ' + total + ' feasibility ratings are distributed' });
    ORDER.forEach(function (o) {
      var n = D.support_counts[o[0]] || 0; if (!n) return;
      var col = { full: '#2b8c5a', qual: '#2f7fb8', expl: '#c98a1b', none: '#8a959b' }[o[1]];
      bar.appendChild(U.el('span', { style: 'width:' + (100 * n / total) + '%;background:' + col + ';border-radius:0' }));
    });
    host.appendChild(bar);
    host.appendChild(U.el('p', { class: 'legend-row', style: 'margin-top:8px' },
      ORDER.map(function (o) {
        var n = D.support_counts[o[0]] || 0;
        return U.el('span', {}, U.el('span', { class: 'chip ' + o[1], text: o[2] }), ' ' + U.fmt(n) + ' of ' + U.fmt(total));
      })));
    host.appendChild(U.el('p', { class: 'muted small', style: 'margin:6px 0 0', text: 'Across ' + U.fmt(total) + ' combinations of watershed and analysis, ' + U.fmt(D.support_counts['fully supported'] || 0) + ' are rated fully supported. Most of what these records can support, they support with qualifications — which is why the qualifications are stated everywhere on this site rather than collected in a footnote.' }));
    rendered();
  }

  /* ================================================================== *
   * 10. Audience routes (home)
   * ================================================================== */
  function audienceRoutes(host) {
    if (!host) return;
    host.innerHTML = '';
    var grid = U.el('div', { class: 'grid c2' });
    CTX.audiences.forEach(function (a) {
      grid.appendChild(U.el('div', { class: 'card route' },
        U.el('h3', { text: a.label }),
        U.el('p', { class: 'small muted', text: a.lead }),
        U.el('ol', { class: 'route-steps' }, a.steps.map(function (s) {
          return U.el('li', {}, U.el('a', { href: s[0], text: s[1] }), U.el('br'), U.el('span', { class: 'muted small', text: s[2] }));
        }))));
    });
    host.appendChild(grid);
    rendered();
  }

  /* ================================================================== *
   * Dispatch
   * ================================================================== */
  var PAGE = {
    home: function () {
      audienceRoutes(U.$('#routes'));
      policyBlock(U.$('#policy'));
    },
    watersheds: function () {
      function apply(w) { if (!w || !w.stats) return; wsSignature(w); wsDistribution(w); wsPartner(w); }
      document.addEventListener('hlh:watershed', function (e) { apply(e.detail); });
      /* app.js has already rendered the first profile by the time this runs, so catch
         up with it. Read which one off the pressed pill rather than repeating app.js's
         default here: two copies of that default would drift apart silently and the
         panels would then describe a different watershed from the profile above them. */
      var pressed = U.$('#ws-pills .pill[aria-pressed="true"]');
      apply(pressed ? U.ws(pressed.getAttribute('data-id')) : null);
    },
    compare: function () {
      var sel = U.$('#wselect'); if (sel) selectorUI(sel);
      var sig = U.$('#signature-matrix'); if (sig) signatureMatrix(sig);
      var dist = U.$('#dist-box'), distPick = U.$('#dist-measure'); if (dist && distPick) distributions(dist, distPick);
      var sea = U.$('#season-box'); if (sea) seasonality(sea);
      var cp = U.$('#common-period'); if (cp) commonPeriod(cp);
      var cq = U.$('#cq-panel'); if (cq) cqPanel(cq);
      var sbs = U.$('#sbs-box'); if (sbs) sideBySide(sbs);
    },
    pathways: function () {
      var d = U.$('#pw-diagram'); if (d) pathwayDiagram(d);
      var e = U.$('#pw-evidence'); if (e) pathwayEvidence(e);
      var n = U.$('#pw-notes'); if (n) pathwayNotes(n);
      var m = U.$('#pw-levers'); if (m) practiceMatrix(m);
      var wi = U.$('#pw-within'); if (wi) withinPathway(wi);
    },
    change: function () {
      var b = U.$('#basis-table'); if (b) detectBasis(b);
    },
    data: function () {
      supportCounts(U.$('#support-counts'));
    },
    knowledge: function () {
      knowledgeChain(U.$('#chain'));
      knowledgeList(U.$('#publist'));
      knowledgeBalance(U.$('#balance'));
    },
    next: function () {
      reportingBlock(U.$('#reporting'));
      policyBlock(U.$('#policy'));
    },
    references: referencesPage
  };

  window.HLHX = {
    run: function (page) {
      U = window.HLHUI; if (!U) return;
      D = U.D; CTX = U.CTX;
      if (!D || !CTX) return;
      var f = PAGE[page];
      if (f) { try { f(); } catch (err) { if (window.console) console.error('[HLH] panel failed on page "' + page + '":', err); } }
      /* any page may carry data-ref spans in its prose */
      try { fillRefs(); } catch (err) { if (window.console) console.error('[HLH] references:', err); }
    }
  };
})();
