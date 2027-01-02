/* Beat the naive forecast: three explorables and one scrollytelling block.
 *   1. nf-scrolly     : training, validation, naive and seasonal naive, step by step
 *   2. nf-split       : move the split, add the two naive forecasts, read the scoreboard
 *   3. nf-smoothing   : tune simple smoothing, Holt and Holt-Winters against seasonal naive
 *   4. nf-wiggle      : polynomial degree against training and validation error
 * All data is invented (seeded, so it repeats). Needs d3 and Move37 (layout: interactive).
 */
(function () {
  'use strict';
  if (!window.d3) { return; }

  var N = 48;                       // four years of monthly sales
  var SEASON = 12;
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  // Invented seasonal shape for a detergent-like product: festive peak in October and November.
  var SEAS = (function () {
    var s = [0.90, 0.88, 0.95, 0.97, 1.00, 0.96, 0.92, 0.95, 1.08, 1.35, 1.22, 0.82];
    var m = d3.mean(s);
    return s.map(function (v) { return v / m; });
  })();
  var DEFAULT_SEED = 37;

  var W = 680, H = 360;
  var M = { top: 24, right: 20, bottom: 44, left: 56 };

  var f1 = d3.format(',.1f');

  /* ---------- small helpers ---------- */
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function gauss(rand) {
    var u = 0;
    while (u === 0) { u = rand(); }
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand());
  }
  function makeSvg(container, label, w, h) {
    return d3.select(container).append('svg')
      .attr('viewBox', '0 0 ' + (w || W) + ' ' + (h || H))
      .attr('role', 'img')
      .attr('aria-label', label);
  }
  function monthLabel(i) {
    return MONTHS[i % SEASON] + (i % SEASON === 0 ? ' Y' + (i / SEASON + 1) : '');
  }
  function out(root, k) { return root.querySelector('[data-out=' + k + ']'); }
  function setOut(root, k, text) {
    root.querySelectorAll('[data-out=' + k + ']').forEach(function (el) { el.textContent = text; });
  }

  /* ---------- the model ---------- */
  // Monthly sales in thousand cases: trend times season times noise.
  function makeSeries(seed) {
    var rand = mulberry32(seed), y = [];
    for (var t = 0; t < N; t++) {
      y.push((100 + 1.2 * t) * SEAS[t % SEASON] * (1 + 0.05 * gauss(rand)));
    }
    return y;
  }

  // Training months get one-step-ahead forecasts. Validation months are forecast
  // from the end of training only, so no model peeks at validation data.
  function naive(y, T) {
    var F = [];
    for (var t = 1; t < N; t++) { F[t] = t < T ? y[t - 1] : y[T - 1]; }
    return F;
  }
  function seasonalNaive(y, T) {
    var F = [];
    for (var t = SEASON; t < N; t++) { F[t] = t < T ? y[t - SEASON] : y[T - SEASON + ((t - T) % SEASON)]; }
    return F;
  }
  // method: 'ses' simple smoothing, 'holt' level + trend, 'hwa' / 'hwm' Holt-Winters additive / multiplicative
  function smoothing(y, T, method, alpha, beta, gamma) {
    var F = [];
    var m1 = d3.mean(y.slice(0, 12)), m2 = d3.mean(y.slice(12, 24));
    var trend = method === 'ses' ? 0 : (m2 - m1) / SEASON;
    var level = m1 + 5.5 * trend;
    var seasonal = method === 'hwa' || method === 'hwm';
    var mult = method === 'hwm';
    var S = [];
    for (var i = 0; i < SEASON; i++) {
      S[i] = seasonal ? (mult ? y[i] / m1 : y[i] - m1) : (mult ? 1 : 0);
    }
    for (var t = SEASON; t < T; t++) {
      var s = S[t - SEASON];
      F[t] = mult ? (level + trend) * s : level + trend + s;
      var prev = level;
      var deseason = seasonal ? (mult ? y[t] / s : y[t] - s) : y[t];
      level = alpha * deseason + (1 - alpha) * (level + trend);
      trend = method === 'ses' ? 0 : beta * (level - prev) + (1 - beta) * trend;
      S[t] = seasonal ? gamma * (mult ? y[t] / level : y[t] - level) + (1 - gamma) * s : s;
    }
    for (var u = T; u < N; u++) {
      var k = u - T + 1;
      var s2 = S[T - SEASON + ((u - T) % SEASON)];
      F[u] = mult ? (level + k * trend) * s2 : level + k * trend + s2;
    }
    return F;
  }
  function metrics(y, F, from, to) {
    var n = 0, ae = 0, se = 0, pe = 0;
    for (var t = from; t < to; t++) {
      if (F[t] == null) { continue; }
      var e = y[t] - F[t];
      n++; ae += Math.abs(e); se += e * e; pe += Math.abs(e / y[t]);
    }
    return n ? { mae: ae / n, rmse: Math.sqrt(se / n), mape: 100 * pe / n } : null;
  }
  // Both naive forecasts are scored on the same training months (from month 13), so the columns compare.
  function score(y, F, T) {
    return { train: metrics(y, F, SEASON, T), valid: metrics(y, F, T, N) };
  }

  /* ---------- shared chart pieces for the sales series ---------- */
  function salesScales(y) {
    var x = d3.scaleLinear().domain([0, N - 1]).range([M.left, W - M.right]);
    var yS = d3.scaleLinear().domain([0, d3.max(y) * 1.12]).nice().range([H - M.bottom, M.top]);
    return { x: x, y: yS };
  }
  function salesAxes(svg, sc) {
    svg.append('g').attr('class', 'ix-gridline')
      .attr('transform', 'translate(' + M.left + ',0)')
      .call(d3.axisLeft(sc.y).ticks(5).tickSize(-(W - M.left - M.right)).tickFormat(''))
      .call(function (g) { g.select('.domain').remove(); });
    svg.append('g').attr('class', 'ix-axis')
      .attr('transform', 'translate(0,' + (H - M.bottom) + ')')
      .call(d3.axisBottom(sc.x).tickValues(d3.range(0, N, 6)).tickFormat(monthLabel));
    svg.append('g').attr('class', 'ix-axis')
      .attr('transform', 'translate(' + M.left + ',0)')
      .call(d3.axisLeft(sc.y).ticks(5));
    svg.append('text').attr('class', 'ix-label')
      .attr('transform', 'rotate(-90)')
      .attr('x', -(M.top + H - M.bottom) / 2).attr('y', 15)
      .attr('text-anchor', 'middle').text('Sales (thousand cases a month)');
  }
  function lineFor(sc, F, from, to) {
    var pts = [];
    for (var t = from; t < to; t++) { if (F[t] != null) { pts.push([t, F[t]]); } }
    return d3.line().x(function (d) { return sc.x(d[0]); }).y(function (d) { return sc.y(d[1]); })(pts) || '';
  }
  function legend(svg, items, x0) {
    var g = svg.append('g').attr('class', 'nf-legend').attr('transform', 'translate(' + (x0 || M.left + 8) + ',' + (M.top - 8) + ')');
    var x = 0;
    items.forEach(function (it) {
      var gi = g.append('g').attr('transform', 'translate(' + x + ',0)');
      gi.append('line').attr('x1', 0).attr('x2', 18).attr('y1', 0).attr('y2', 0).attr('class', it.cls);
      gi.append('text').attr('class', 'ix-label nf-small').attr('x', 23).attr('y', 4).text(it.label);
      x += 30 + it.label.length * 6.6;
    });
    return g;
  }

  /* ---------- 1. Scrollytelling: the bar every model has to clear ---------- */
  function scrolly(root) {
    var y = makeSeries(DEFAULT_SEED), T = 36;
    var sc = salesScales(y);
    var svg = makeSvg(root.querySelector('.ix-scrolly__graphic .ix-chart'),
      'Four years of invented monthly sales with a festive peak each October, split into training and validation, with naive and seasonal naive forecasts');
    var shade = svg.append('rect').attr('class', 'nf-valid-shade')
      .attr('x', sc.x(T - 0.5)).attr('y', M.top).attr('width', sc.x(N - 1) - sc.x(T - 0.5) + 6)
      .attr('height', H - M.bottom - M.top).attr('opacity', 0);
    salesAxes(svg, sc);
    var actual = svg.append('path').attr('class', 'ix-line nf-actual').attr('d', lineFor(sc, y, 0, N));
    var nv = svg.append('path').attr('class', 'nf-naive').attr('d', lineFor(sc, naive(y, T), T - 1, N)).attr('opacity', 0);
    var snF = seasonalNaive(y, T);
    var sn = svg.append('path').attr('class', 'nf-snaive').attr('d', lineFor(sc, snF, T, N)).attr('opacity', 0);
    var lblTrain = svg.append('text').attr('class', 'ix-label nf-zone').attr('x', sc.x(T / 2)).attr('y', M.top + 16)
      .attr('text-anchor', 'middle').text('Training: the model sees this').attr('opacity', 0);
    var lblValid = svg.append('text').attr('class', 'ix-label nf-zone').attr('x', sc.x((T + N - 1) / 2)).attr('y', M.top + 16)
      .attr('text-anchor', 'middle').text('Validation: hidden').attr('opacity', 0);
    var peak = svg.append('text').attr('class', 'ix-label nf-small').attr('text-anchor', 'middle');
    var tag = svg.append('text').attr('class', 'ix-label nf-tag').attr('text-anchor', 'end')
      .attr('x', W - M.right).attr('y', H - M.bottom - 10);

    var sNv = score(y, naive(y, T), T).valid, sSn = score(y, snF, T).valid;
    setOut(root, 'naive-mape', f1(sNv.mape) + '%');
    setOut(root, 'snaive-mape', f1(sSn.mape) + '%');

    // Mark the October peak of year 3
    var pk = 2 * SEASON + 9;
    peak.attr('x', sc.x(pk)).attr('y', sc.y(y[pk]) - 10).text('festive peak');

    var states = [
      { shade: 0, zones: 0, naive: 0, snaive: 0, peak: 1, tag: '' },
      { shade: 1, zones: 1, naive: 0, snaive: 0, peak: 0, tag: '' },
      { shade: 1, zones: 1, naive: 1, snaive: 0, peak: 0, tag: 'Naive validation MAPE ' + f1(sNv.mape) + '%' },
      { shade: 1, zones: 1, naive: 0.35, snaive: 1, peak: 0, tag: 'Seasonal naive validation MAPE ' + f1(sSn.mape) + '%' },
      { shade: 1, zones: 1, naive: 0.35, snaive: 1, peak: 0, tag: 'The bar to beat: ' + f1(sSn.mape) + '%' }
    ];
    Move37.scrolly(root, function (i) {
      var s = states[i] || states[0];
      var t = d3.transition().duration(600);
      shade.transition(t).attr('opacity', s.shade);
      lblTrain.transition(t).attr('opacity', s.zones);
      lblValid.transition(t).attr('opacity', s.zones);
      nv.transition(t).attr('opacity', s.naive);
      sn.transition(t).attr('opacity', s.snaive);
      peak.transition(t).attr('opacity', s.peak);
      actual.classed('nf-actual--faded', i >= 2);
      tag.text(s.tag);
    });
  }

  /* ---------- scoreboard table ---------- */
  function renderTable(container, rows) {
    var html = '<table class="nf-table"><thead><tr><th rowspan="2">Forecast</th>' +
      '<th colspan="3">Training (fit)</th><th colspan="3">Validation (forecast)</th></tr>' +
      '<tr><th>MAE</th><th>RMSE</th><th>MAPE</th><th>MAE</th><th>RMSE</th><th>MAPE</th></tr></thead><tbody>';
    rows.forEach(function (r) {
      var cells = function (m) {
        if (!m) { return '<td>not added</td><td></td><td></td>'; }
        return '<td>' + f1(m.mae) + '</td><td>' + f1(m.rmse) + '</td><td>' + f1(m.mape) + '%</td>';
      };
      html += '<tr class="' + (r.cls || '') + '"><th scope="row">' + r.name +
        (r.badge ? ' <span class="nf-badge ' + r.badge.cls + '">' + r.badge.text + '</span>' : '') + '</th>' +
        (r.s ? cells(r.s.train) + cells(r.s.valid) : '<td colspan="6" class="nf-empty">press the button to add it</td>') + '</tr>';
    });
    html += '</tbody></table>';
    container.innerHTML = html;
  }

  /* ---------- 2. The split and the scoreboard ---------- */
  function splitExplorable(root) {
    var y = makeSeries(DEFAULT_SEED);
    var sc = salesScales(y);
    var input = root.querySelector('[name=split]');
    var btnNaive = root.querySelector('[data-action=naive]');
    var btnSn = root.querySelector('[data-action=snaive]');
    var table = root.querySelector('.nf-score');
    var show = { naive: false, snaive: false };

    var svg = makeSvg(root.querySelector('.ix-chart'),
      'Monthly sales with a movable line where training ends; naive and seasonal naive forecasts can be added over the validation months');
    var shade = svg.append('rect').attr('class', 'nf-valid-shade').attr('y', M.top).attr('height', H - M.bottom - M.top);
    salesAxes(svg, sc);
    svg.append('path').attr('class', 'ix-line nf-actual').attr('d', lineFor(sc, y, 0, N));
    var nvFit = svg.append('path').attr('class', 'nf-naive nf-fit');
    var nv = svg.append('path').attr('class', 'nf-naive');
    var snFit = svg.append('path').attr('class', 'nf-snaive nf-fit');
    var sn = svg.append('path').attr('class', 'nf-snaive');
    legend(svg, [
      { cls: 'ix-line nf-actual', label: 'Actual' },
      { cls: 'nf-naive', label: 'Naive' },
      { cls: 'nf-snaive', label: 'Seasonal naive' }
    ]);
    var split = svg.append('g').attr('class', 'nf-split');
    split.append('line').attr('y1', M.top).attr('y2', H - M.bottom);
    split.append('rect').attr('class', 'nf-handle').attr('x', -7).attr('y', (M.top + H - M.bottom) / 2 - 18)
      .attr('width', 14).attr('height', 36).attr('rx', 4);
    var splitLbl = split.append('text').attr('class', 'ix-label nf-small').attr('y', H - M.bottom - 8).attr('x', 6);

    function update() {
      var T = Math.max(+input.min, Math.min(+input.max, Math.round(+input.value)));
      var xs = sc.x(T - 0.5);
      shade.attr('x', xs).attr('width', sc.x(N - 1) - xs + 6);
      split.attr('transform', 'translate(' + xs + ',0)');
      splitLbl.text('validation: ' + (N - T) + ' months');
      var nF = naive(y, T), sF = seasonalNaive(y, T);
      nvFit.attr('d', lineFor(sc, nF, SEASON, T)).attr('opacity', show.naive ? 1 : 0);
      nv.attr('d', lineFor(sc, nF, T - 1, N)).attr('opacity', show.naive ? 1 : 0);
      snFit.attr('d', lineFor(sc, sF, SEASON, T)).attr('opacity', show.snaive ? 1 : 0);
      sn.attr('d', lineFor(sc, sF, T, N)).attr('opacity', show.snaive ? 1 : 0);

      var sN = score(y, nF, T), sS = score(y, sF, T);
      renderTable(table, [
        { name: 'Naive', s: show.naive ? sN : null },
        { name: 'Seasonal naive', s: show.snaive ? sS : null }
      ]);
      setOut(root, 'train', T + ' months');
      setOut(root, 'valid', (N - T) + ' months');
      setOut(root, 'pct', Math.round(100 * T / N) + '%');
      setOut(root, 'warn', N - T < SEASON
        ? 'The validation window is shorter than one season, so it misses part of the festive peak. FCAS taught us to hold out at least a full season.'
        : 'The validation window covers at least one full season.');
      btnNaive.setAttribute('aria-pressed', show.naive);
      btnSn.setAttribute('aria-pressed', show.snaive);
      btnNaive.textContent = show.naive ? 'Hide naive' : 'Add naive';
      btnSn.textContent = show.snaive ? 'Hide seasonal naive' : 'Add seasonal naive';
    }

    split.call(d3.drag().on('drag', function (event) {
      var T = Math.round(sc.x.invert(event.x) + 0.5);
      T = Math.max(+input.min, Math.min(+input.max, T));
      if (T !== +input.value) { input.value = T; update(); }
    }));
    input.addEventListener('input', update);
    btnNaive.addEventListener('click', function () { show.naive = !show.naive; update(); });
    btnSn.addEventListener('click', function () { show.snaive = !show.snaive; update(); });
    update();
  }

  /* ---------- 3. Tune the smoothing, try to beat seasonal naive ---------- */
  function smoothingExplorable(root) {
    var seed = DEFAULT_SEED, T = 36;
    var y, sc;
    var sel = root.querySelector('[name=method]');
    var inA = root.querySelector('[name=alpha]');
    var inB = root.querySelector('[name=beta]');
    var inG = root.querySelector('[name=gamma]');
    var btnShuffle = root.querySelector('[data-action=shuffle]');
    var btnReset = root.querySelector('[data-action=reset]');
    var table = root.querySelector('.nf-score');
    var chart = root.querySelector('.ix-chart');
    var svg, gAxes, shade, actual, snPath, fitPath, fcPath;
    var NAMES = { ses: 'Simple smoothing', holt: 'Holt (level + trend)', hwa: 'Holt-Winters, additive', hwm: 'Holt-Winters, multiplicative' };

    function build() {
      y = makeSeries(seed);
      sc = salesScales(y);
      chart.innerHTML = '';
      svg = makeSvg(chart, 'Sales with a fitted smoothing line over training and its forecast over the last twelve months, against seasonal naive');
      shade = svg.append('rect').attr('class', 'nf-valid-shade')
        .attr('x', sc.x(T - 0.5)).attr('y', M.top).attr('width', sc.x(N - 1) - sc.x(T - 0.5) + 6)
        .attr('height', H - M.bottom - M.top);
      salesAxes(svg, sc);
      actual = svg.append('path').attr('class', 'ix-line nf-actual').attr('d', lineFor(sc, y, 0, N));
      snPath = svg.append('path').attr('class', 'nf-snaive').attr('d', lineFor(sc, seasonalNaive(y, T), T, N));
      fitPath = svg.append('path').attr('class', 'nf-model nf-fit');
      fcPath = svg.append('path').attr('class', 'nf-model');
      legend(svg, [
        { cls: 'ix-line nf-actual', label: 'Actual' },
        { cls: 'nf-snaive', label: 'Seasonal naive' },
        { cls: 'nf-model', label: 'Your model' }
      ]);
      update();
    }

    function update() {
      var method = sel.value;
      inB.disabled = method === 'ses';
      inG.disabled = method === 'ses' || method === 'holt';
      var a = +inA.value, b = +inB.value, g = +inG.value;
      var F = smoothing(y, T, method, a, b, g);
      fitPath.attr('d', lineFor(sc, F, SEASON, T));
      fcPath.attr('d', lineFor(sc, F, T, N));
      var sM = score(y, F, T), sS = score(y, seasonalNaive(y, T), T);
      var wins = +sM.valid.mape.toFixed(1) < +sS.valid.mape.toFixed(1);
      renderTable(table, [
        { name: 'Seasonal naive', s: sS },
        { name: 'Your model', s: sM, cls: 'nf-row-model',
          badge: { cls: wins ? 'nf-badge--win' : 'nf-badge--lose', text: wins ? 'beats seasonal naive' : 'does not beat it' } }
      ]);
      setOut(root, 'alpha', a.toFixed(2));
      setOut(root, 'beta', inB.disabled ? 'not used' : b.toFixed(2));
      setOut(root, 'gamma', inG.disabled ? 'not used' : g.toFixed(2));
      setOut(root, 'method', NAMES[method]);
      setOut(root, 'gap', (wins ? 'Your model beats seasonal naive on validation by ' : 'Seasonal naive still wins on validation by ') +
        Math.abs(+sS.valid.mape.toFixed(1) - +sM.valid.mape.toFixed(1)).toFixed(1) + ' MAPE points.');
    }

    [inA, inB, inG].forEach(function (el) { el.addEventListener('input', update); });
    sel.addEventListener('change', update);
    btnShuffle.addEventListener('click', function () { seed += 1; setOut(root, 'draw', 'draw ' + (seed - DEFAULT_SEED + 1)); build(); });
    btnReset.addEventListener('click', function () {
      seed = DEFAULT_SEED; sel.value = 'hwm'; inA.value = 0.5; inB.value = 0.2; inG.value = 0.2;
      setOut(root, 'draw', 'draw 1'); build();
    });
    setOut(root, 'draw', 'draw 1');
    build();
  }

  /* ---------- 4. The wiggle slider: polynomial degree against held-out error ---------- */
  var clipCount = 0;
  var DMIN = 100, DMAX = 1500, NPTS = 40, NTRAIN = 28, WIGGLE_SEED = 33;
  function truth(d) { return 200 + 3.4 * d - 0.0015 * d * d; }   // invented freight cost per tonne (₹)
  function wiggleData(seed) {
    var rand = mulberry32(seed), pts = [];
    for (var i = 0; i < NPTS; i++) {
      var d = DMIN + (DMAX - DMIN) * rand();
      pts.push({ d: d, c: truth(d) + 110 * gauss(rand), train: false });
    }
    var idx = d3.range(NPTS);
    for (var j = idx.length - 1; j > 0; j--) {
      var k = Math.floor(rand() * (j + 1)), tmp = idx[j]; idx[j] = idx[k]; idx[k] = tmp;
    }
    idx.forEach(function (p, n) { pts[p].train = n < NTRAIN; });   // random 70/30 split
    return pts;
  }
  function toUnit(d) { return 2 * (d - DMIN) / (DMAX - DMIN) - 1; }
  function cheb(x, deg) {            // Chebyshev basis keeps high-degree fits numerically stable
    var b = [1, x];
    for (var k = 2; k <= deg; k++) { b.push(2 * x * b[k - 1] - b[k - 2]); }
    return b.slice(0, deg + 1);
  }
  // Least squares by modified Gram-Schmidt QR on the training points.
  function polyFit(pts, deg) {
    var tr = pts.filter(function (p) { return p.train; });
    var n = tr.length, m = deg + 1;
    var A = tr.map(function (p) { return cheb(toUnit(p.d), deg); });
    var yv = tr.map(function (p) { return p.c; });
    var Q = [], R = d3.range(m).map(function () { return new Array(m).fill(0); });
    for (var j = 0; j < m; j++) {
      var v = A.map(function (r) { return r[j]; });
      for (var i = 0; i < j; i++) {
        var dot = 0;
        for (var k = 0; k < n; k++) { dot += Q[i][k] * v[k]; }
        R[i][j] = dot;
        for (var k2 = 0; k2 < n; k2++) { v[k2] -= dot * Q[i][k2]; }
      }
      var nr = Math.sqrt(d3.sum(v, function (x) { return x * x; }));
      R[j][j] = nr;
      Q.push(v.map(function (x) { return x / nr; }));
    }
    var qty = Q.map(function (q) { return d3.sum(q, function (x, k) { return x * yv[k]; }); });
    var c = new Array(m).fill(0);
    for (var r = m - 1; r >= 0; r--) {
      var s = qty[r];
      for (var i2 = r + 1; i2 < m; i2++) { s -= R[r][i2] * c[i2]; }
      c[r] = s / R[r][r];
    }
    return function (d) { return d3.sum(cheb(toUnit(d), deg), function (x, i) { return x * c[i]; }); };
  }
  function rmse(pts, f, train) {
    var s = 0, n = 0;
    pts.forEach(function (p) { if (p.train === train) { var e = p.c - f(p.d); s += e * e; n++; } });
    return Math.sqrt(s / n);
  }

  function wiggleExplorable(root) {
    var seed = WIGGLE_SEED;
    var input = root.querySelector('[name=degree]');
    var btn = root.querySelector('[data-action=rerun]');
    var chart = root.querySelector('.ix-chart');
    var WW = 720, HH = 360, split = 440;
    var ML = { top: 24, right: 14, bottom: 44, left: 58 };
    var pts, errs, fits, best;
    var svg, x, yC, xe, ye, curve, gPts, errTrain, errValid, marker, markerLbl, bestDot;

    function compute() {
      pts = wiggleData(seed);
      fits = []; errs = [];
      for (var deg = 1; deg <= 12; deg++) {
        var f = polyFit(pts, deg);
        fits[deg] = f;
        errs.push({ deg: deg, train: rmse(pts, f, true), valid: rmse(pts, f, false) });
      }
      best = errs.reduce(function (a, b) { return b.valid < a.valid ? b : a; });
    }

    function build() {
      compute();
      chart.innerHTML = '';
      svg = makeSvg(chart, 'Left: freight cost per tonne against route distance with a fitted polynomial curve. Right: training and validation error for each polynomial degree.', WW, HH);
      // left panel
      x = d3.scaleLinear().domain([0, 1600]).range([ML.left, split - 20]);
      yC = d3.scaleLinear().domain([0, 2800]).range([HH - ML.bottom, ML.top]);
      clipCount += 1;
      var clipId = 'nf-clip-' + clipCount;
      svg.append('clipPath').attr('id', clipId).append('rect')
        .attr('x', x.range()[0]).attr('y', ML.top).attr('width', x.range()[1] - x.range()[0]).attr('height', HH - ML.bottom - ML.top);
      svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(0,' + (HH - ML.bottom) + ')')
        .call(d3.axisBottom(x).ticks(5));
      svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(' + ML.left + ',0)')
        .call(d3.axisLeft(yC).ticks(5).tickFormat(function (v) { return '₹' + d3.format(',')(v); }));
      svg.append('text').attr('class', 'ix-label nf-small').attr('x', (ML.left + split - 20) / 2).attr('y', HH - 8)
        .attr('text-anchor', 'middle').text('Route distance (km)');
      svg.append('text').attr('class', 'ix-label nf-small').attr('transform', 'rotate(-90)')
        .attr('x', -(ML.top + HH - ML.bottom) / 2).attr('y', 14).attr('text-anchor', 'middle').text('Freight cost per tonne');
      curve = svg.append('path').attr('class', 'ix-line').attr('clip-path', 'url(#' + clipId + ')');
      gPts = svg.append('g');
      gPts.selectAll('circle').data(pts).join('circle')
        .attr('class', function (p) { return p.train ? 'nf-pt-train' : 'nf-pt-valid'; })
        .attr('r', 4.5).attr('cx', function (p) { return x(p.d); }).attr('cy', function (p) { return yC(p.c); });
      var lg = svg.append('g').attr('transform', 'translate(' + (ML.left + 10) + ',' + (ML.top + 4) + ')');
      lg.append('circle').attr('class', 'nf-pt-train').attr('r', 4.5).attr('cx', 0).attr('cy', 0);
      lg.append('text').attr('class', 'ix-label nf-small').attr('x', 9).attr('y', 4).text('training (28)');
      lg.append('circle').attr('class', 'nf-pt-valid').attr('r', 4.5).attr('cx', 110).attr('cy', 0);
      lg.append('text').attr('class', 'ix-label nf-small').attr('x', 119).attr('y', 4).text('validation (12)');

      // right panel: error against degree, log scale because validation error can explode
      var x0 = split + 40;
      xe = d3.scaleLinear().domain([1, 12]).range([x0, WW - ML.right]);
      var maxE = Math.min(10000, d3.max(errs, function (e) { return e.valid; }));
      ye = d3.scaleLog().domain([40, Math.max(400, maxE * 1.2)]).range([HH - ML.bottom, ML.top]).clamp(true);
      svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(0,' + (HH - ML.bottom) + ')')
        .call(d3.axisBottom(xe).ticks(6).tickFormat(d3.format('d')));
      svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(' + x0 + ',0)')
        .call(d3.axisLeft(ye).ticks(4, '~s'));
      svg.append('text').attr('class', 'ix-label nf-small').attr('x', (x0 + WW - ML.right) / 2).attr('y', HH - 8)
        .attr('text-anchor', 'middle').text('Polynomial degree');
      svg.append('text').attr('class', 'ix-label nf-small').attr('x', x0).attr('y', ML.top - 8)
        .text('Error (RMSE, ₹ per tonne, log scale)');
      var ln = function (key) {
        return d3.line().x(function (e) { return xe(e.deg); }).y(function (e) { return ye(e[key]); })(errs);
      };
      errTrain = svg.append('path').attr('class', 'nf-err-train').attr('d', ln('train'));
      errValid = svg.append('path').attr('class', 'nf-err-valid').attr('d', ln('valid'));
      // label both curves at degree 1: the higher curve gets its label above, the lower one below
      var vHigh = errs[0].valid >= errs[0].train;
      svg.append('text').attr('class', 'ix-label nf-small nf-lbl-train').attr('x', xe(1) + 4)
        .attr('y', ye(errs[0].train) + (vHigh ? 16 : -8)).text('training');
      svg.append('text').attr('class', 'ix-label nf-small nf-lbl-valid').attr('x', xe(1) + 4)
        .attr('y', ye(errs[0].valid) + (vHigh ? -8 : 16)).text('validation');
      bestDot = svg.append('circle').attr('class', 'nf-best').attr('r', 7)
        .attr('cx', xe(best.deg)).attr('cy', ye(best.valid));
      marker = svg.append('line').attr('class', 'nf-marker').attr('y1', ML.top).attr('y2', HH - ML.bottom);
      markerLbl = svg.append('text').attr('class', 'ix-label nf-small').attr('y', ML.top + 12);
      update();
    }

    function update() {
      var deg = Math.max(1, Math.min(12, Math.round(+input.value)));
      var f = fits[deg];
      curve.attr('d', d3.line().x(function (d) { return x(d); }).y(function (d) { return yC(f(d)); })(d3.range(DMIN, DMAX + 1, 5)));
      marker.attr('x1', xe(deg)).attr('x2', xe(deg));
      markerLbl.attr('x', xe(deg) + (deg > 9 ? -6 : 6)).attr('text-anchor', deg > 9 ? 'end' : 'start').text('degree ' + deg);
      var e = errs[deg - 1];
      setOut(root, 'deg', deg);
      setOut(root, 'train', '₹' + d3.format(',.0f')(e.train));
      setOut(root, 'valid', '₹' + d3.format(',.0f')(e.valid));
      setOut(root, 'best', best.deg);
      setOut(root, 'verdict', deg < best.deg ? 'too simple: it misses the bend'
        : deg === best.deg ? 'the sweet spot on this draw'
        : 'too flexible: it is learning the noise');
    }

    input.addEventListener('input', update);
    btn.addEventListener('click', function () { seed += 1; build(); });
    build();
  }

  // Each figure starts on its own, so one failing chart does not stop the others.
  function each(name, fn) {
    document.querySelectorAll('[data-ix=' + name + ']').forEach(function (el) {
      try { fn(el); } catch (err) { if (window.console) { console.error(name, err); } }
    });
  }

  function init() {
    if (!window.d3 || !window.Move37) { return; }
    each('beat-the-naive-forecast-scrolly', scrolly);
    each('beat-the-naive-forecast-split', splitExplorable);
    each('beat-the-naive-forecast-smoothing', smoothingExplorable);
    each('beat-the-naive-forecast-wiggle', wiggleExplorable);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
