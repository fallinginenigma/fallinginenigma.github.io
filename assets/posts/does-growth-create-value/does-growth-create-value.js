/* Does growth create value? Three explorables.
 *  1. The growth dial: Value = NOPAT1 (1 - g/ROIC) / (WACC - g), plotted against g.
 *  2. The terminal value iceberg: ten (or N) years of PV above the waterline, the terminal value below.
 *     Used by the scrolly and by the slider figure.
 *  3. Reverse DCF: solve for the year 1 revenue growth that makes a ten year FCFF DCF equal a share price,
 *     plus a tornado chart of which input moves value most.
 * All numbers are illustrative. Needs d3 and Move37 (loaded by layout: interactive).
 */
(function () {
  var W = 640, H = 380;
  var M = { top: 24, right: 24, bottom: 48, left: 64 };

  var fmt0 = d3.format(',.0f');
  var fmt2 = d3.format(',.2f');
  var pct = d3.format('.0%');
  var pct1 = d3.format('.1%');

  function makeSvg(container, label, h) {
    return d3.select(container).append('svg')
      .attr('viewBox', '0 0 ' + W + ' ' + (h || H))
      .attr('role', 'img')
      .attr('aria-label', label);
  }

  function axisLabels(svg, xLabel, yLabel, h) {
    var hh = h || H;
    svg.append('text').attr('class', 'ix-label')
      .attr('x', (M.left + W - M.right) / 2).attr('y', hh - 8)
      .attr('text-anchor', 'middle').text(xLabel);
    if (yLabel) {
      svg.append('text').attr('class', 'ix-label')
        .attr('transform', 'rotate(-90)')
        .attr('x', -(M.top + hh - M.bottom) / 2).attr('y', 16)
        .attr('text-anchor', 'middle').text(yLabel);
    }
  }

  function crore(v) { return (v < 0 ? '−₹' : '₹') + fmt0(Math.abs(v)) + ' crore'; }

  /* ---------- 1. The growth dial ---------- */
  var NOPAT1 = 100; // ₹ crore of operating profit next year, illustrative

  function valueDriver(g, roic, wacc) { return NOPAT1 * (1 - g / roic) / (wacc - g); }

  function growthDial(root) {
    var q = function (s) { return root.querySelector(s); };
    var out = function (k) { return root.querySelector('[data-out=' + k + ']'); };
    var rIn = q('[name=roic]'), wIn = q('[name=wacc]'), gIn = q('[name=g]');
    var svg = makeSvg(q('.ix-chart'),
      'Firm value against growth: the line rises when ROIC is above WACC, stays flat when equal and falls when below');
    var x = d3.scaleLinear().domain([0, 0.09]).range([M.left, W - M.right]);
    var y = d3.scaleLinear().range([H - M.bottom, M.top]);
    svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(0,' + (H - M.bottom) + ')')
      .call(d3.axisBottom(x).ticks(9).tickFormat(pct));
    var gy = svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(' + M.left + ',0)');
    axisLabels(svg, 'Growth a year (g)', 'Firm value (₹ crore)');
    var area = svg.append('path');
    var base = svg.append('line').attr('class', 'dgv-zero');
    var baseTag = svg.append('text').attr('class', 'ix-label');
    var line = svg.append('path').attr('class', 'ix-line');
    var areaTag = svg.append('text').attr('class', 'dgv-label-strong');
    var dot = svg.append('circle').attr('class', 'ix-dot').attr('r', 7);

    function update() {
      var roic = +rIn.value / 100, wacc = +wIn.value / 100;
      var gMax = Math.min(0.09, wacc - 0.01);
      if (+gIn.value / 100 > gMax) { gIn.value = Math.round(gMax * 1000) / 10; }
      var g = +gIn.value / 100;
      var gs = d3.range(0, gMax + 1e-9, 0.001);
      var pts = gs.map(function (gg) { return [gg, valueDriver(gg, roic, wacc)]; });
      var v0 = NOPAT1 / wacc;
      y.domain(d3.extent(pts.map(function (p) { return p[1]; }).concat([0, v0 * 1.2]))).nice();
      gy.call(d3.axisLeft(y).ticks(6).tickFormat(d3.format(',')));
      var lp = d3.line().x(function (p) { return x(p[0]); }).y(function (p) { return y(p[1]); });
      line.attr('d', lp(pts));
      var good = roic > wacc + 1e-9, flat = Math.abs(roic - wacc) < 1e-9;
      area.attr('class', good ? 'ix-area' : 'dgv-area--bad')
        .attr('d', d3.area().x(function (p) { return x(p[0]); }).y0(y(v0)).y1(function (p) { return y(p[1]); })(pts));
      base.attr('x1', x(0)).attr('x2', x(0.09)).attr('y1', y(v0)).attr('y2', y(v0));
      baseTag.attr('x', x(0.09)).attr('y', y(v0) - 6).attr('text-anchor', 'end').text('No growth: ' + crore(v0));
      var end = pts[pts.length - 1];
      areaTag.attr('x', x(end[0] * 0.6)).attr('y', good ? y(v0) - 24 : y(v0) + 28)
        .attr('text-anchor', 'middle')
        .text(flat ? 'Bigger, not richer' : (good ? 'Value created' : 'Value destroyed'));
      var v = valueDriver(g, roic, wacc);
      dot.attr('cx', x(g)).attr('cy', y(v));
      out('roic').textContent = pct(roic);
      out('wacc').textContent = pct(wacc);
      out('g').textContent = pct1(g);
      out('value').textContent = crore(v);
      out('v0').textContent = crore(v0);
      out('change').textContent = (v >= v0 ? '+' : '−') + pct(Math.abs(v / v0 - 1));
      out('reinvest').textContent = pct(g / roic);
      out('verdict').textContent = flat ? 'growth changes nothing' :
        (good ? 'growth adds value' : 'growth destroys value');
    }
    [rIn, wIn, gIn].forEach(function (el) { el.addEventListener('input', update); });
    update();
  }

  /* ---------- 2. The terminal value iceberg ---------- */
  // Illustrative young firm: revenue ₹100 crore, growth fading from 50% to the terminal rate,
  // 15% after-tax operating margin, ₹2.5 of sales for each ₹1 of new capital.
  function iceberg(wacc, g, n) {
    var rev = 100, df = 1, years = [], sum = 0;
    for (var t = 1; t <= n; t++) {
      var gr = 0.5 + (g - 0.5) * (t - 1) / Math.max(1, n - 1);
      var nr = rev * (1 + gr);
      var fcf = nr * 0.15 - (nr - rev) / 2.5;
      rev = nr;
      df /= 1 + wacc;
      years.push({ t: t, pv: fcf * df });
      sum += fcf * df;
    }
    var fcfNext = rev * (1 + g) * 0.15 - rev * g / 2.5;
    var tv = fcfNext / (wacc - g) * df;
    return { years: years, sum: sum, tv: tv, share: tv / (sum + tv) };
  }

  function icebergChart(container, label) {
    var svg = makeSvg(container, label);
    var water = svg.append('rect').attr('class', 'dgv-water');
    var waterline = svg.append('line').attr('class', 'dgv-waterline');
    var barsG = svg.append('g');
    var tvRect = svg.append('rect').attr('class', 'dgv-bar--tv');
    var tvTag = svg.append('text').attr('class', 'dgv-label-strong').attr('text-anchor', 'middle');
    var sumTag = svg.append('text').attr('class', 'ix-label');
    var shareTag = svg.append('text').attr('class', 'dgv-label-strong').attr('text-anchor', 'end');
    axisLabels(svg, 'Forecast years, then everything after', null);
    var top = M.top + 20, bottom = H - M.bottom;

    return function draw(res, showTv, animate) {
      var n = res.years.length;
      var maxBar = d3.max(res.years, function (d) { return Math.max(0, d.pv); }) || 1;
      var span = showTv ? maxBar + Math.max(res.tv, 0) : maxBar * 1.15;
      var k = (bottom - top) / span;
      var wl = top + maxBar * k;
      var t = d3.transition().duration(animate ? 700 : 0);
      var slotW = (W - M.left - M.right) / (n + 3);
      water.transition(t).attr('x', M.left - 10).attr('width', W - M.left - M.right + 20)
        .attr('y', wl).attr('height', Math.max(0, bottom - wl + 4));
      waterline.transition(t).attr('x1', M.left - 10).attr('x2', W - M.right + 10).attr('y1', wl).attr('y2', wl);
      var bars = barsG.selectAll('rect').data(res.years, function (d) { return d.t; });
      bars.exit().remove();
      bars.enter().append('rect').attr('class', 'dgv-bar')
        .attr('x', function (d) { return M.left + (d.t - 1) * slotW + 2; }).attr('y', wl).attr('height', 0)
        .merge(bars)
        .transition(t)
        .attr('x', function (d) { return M.left + (d.t - 1) * slotW + 2; })
        .attr('width', Math.max(1, slotW - 4))
        .attr('y', function (d) { return d.pv >= 0 ? wl - d.pv * k : wl; })
        .attr('height', function (d) { return Math.abs(d.pv) * k; });
      var tx = M.left + (n + 0.3) * slotW, tw = slotW * 2.5;
      tvRect.transition(t).attr('x', tx).attr('width', tw).attr('y', wl)
        .attr('height', showTv ? Math.max(0, res.tv) * k : 0)
        .style('opacity', showTv ? 1 : 0);
      tvTag.transition(t).attr('x', tx + tw / 2).attr('y', wl + Math.min(Math.max(0, res.tv) * k / 2, 160) + 5)
        .style('opacity', showTv ? 1 : 0)
        .text('Terminal value ' + crore(res.tv));
      sumTag.transition(t).attr('x', M.left).attr('y', M.top + 4)
        .text(n + ' forecast years together: ' + crore(res.sum));
      shareTag.transition(t).attr('x', W - M.right).attr('y', M.top + 4)
        .style('opacity', showTv ? 1 : 0)
        .text('Terminal value share: ' + pct(res.share));
    };
  }

  function icebergScrolly(root) {
    var draw = icebergChart(root.querySelector('.ix-scrolly__graphic .ix-chart'),
      'Present value of each forecast year above a waterline, with the terminal value revealed below it');
    var states = [
      { w: 0.09, g: 0.03, n: 10, tv: false },
      { w: 0.09, g: 0.03, n: 10, tv: true },
      { w: 0.09, g: 0.045, n: 10, tv: true },
      { w: 0.09, g: 0.03, n: 5, tv: true }
    ];
    var first = true;
    Move37.scrolly(root, function (i) {
      var s = states[i] || states[0];
      draw(iceberg(s.w, s.g, s.n), s.tv, !first);
      first = false;
    });
  }

  function icebergExplorable(root) {
    var q = function (s) { return root.querySelector(s); };
    var out = function (k) { return root.querySelector('[data-out=' + k + ']'); };
    var wIn = q('[name=wacc]'), gIn = q('[name=tg]'), nIn = q('[name=n]');
    var draw = icebergChart(q('.ix-chart'),
      'Present value of each forecast year above a waterline and the terminal value below it, for the inputs you choose');
    function update() {
      var w = +wIn.value / 100, g = +gIn.value / 100, n = +nIn.value;
      var res = iceberg(w, g, n);
      out('wacc').textContent = pct1(w);
      out('tg').textContent = pct1(g);
      out('n').textContent = n + ' years';
      out('sum').textContent = crore(res.sum);
      out('tv').textContent = crore(res.tv);
      out('share').textContent = pct(res.share);
      draw(res, true, false);
    }
    [wIn, gIn, nIn].forEach(function (el) { el.addEventListener('input', update); });
    update();
  }

  /* ---------- 3. Reverse DCF ---------- */
  // Our group's style of assumptions (see the post). Revenue, tax, net cash and share count are
  // illustrative; the share count is set so these inputs land near our group's figure.
  var BASE = {
    rev0: 3.7,     // $ billion, last year's revenue (check against the S-1 or the case)
    g1: 0.65,      // year 1 revenue growth, fading linearly to gT by year 10
    gT: 0.02,
    m1: 0.457,     // operating margin, fading linearly to mT by year 10
    mT: 0.35,
    s2c: 1.5,      // $ of extra sales per $1 of new capital
    tax: 0.35,
    w1: 0.155,     // cost of capital for years 1 to 5, stepping down to wT by year 10
    wT: 0.08,
    netCash: 4,    // $ billion
    shares: 2.24   // billion
  };

  function dcf(p) {
    var rev = p.rev0, df = 1, pv = 0;
    for (var t = 1; t <= 10; t++) {
      var g = p.g1 + (p.gT - p.g1) * (t - 1) / 9;
      var m = p.m1 + (p.mT - p.m1) * (t - 1) / 9;
      var w = t <= 5 ? p.w1 : p.w1 + (p.wT - p.w1) * (t - 5) / 5;
      var nr = rev * (1 + g);
      var fcff = nr * m * (1 - p.tax) - (nr - rev) / p.s2c;
      df /= 1 + w;
      pv += fcff * df;
      rev = nr;
    }
    var fcfNext = rev * (1 + p.gT) * p.mT * (1 - p.tax) - rev * p.gT / p.s2c;
    var tv = fcfNext / (p.wT - p.gT) * df;
    return { share: (pv + tv + p.netCash) / p.shares, tvShare: tv / (pv + tv) };
  }

  function solveGrowth(price, p) {
    var lo = -0.2, hi = 1.5;
    var f = function (g) { return dcf(Object.assign({}, p, { g1: g })).share - price; };
    if (f(lo) > 0) { return { g: lo, clamped: 'low' }; }
    if (f(hi) < 0) { return { g: hi, clamped: 'high' }; }
    for (var i = 0; i < 60; i++) {
      var mid = (lo + hi) / 2;
      if (f(mid) > 0) { hi = mid; } else { lo = mid; }
    }
    return { g: (lo + hi) / 2, clamped: null };
  }

  var TORNADO = [
    { key: 'g1', label: 'Year 1 growth ±10 pts', d: 0.10 },
    { key: 'mT', label: 'Long-run margin ±5 pts', d: 0.05 },
    { key: 'wT', label: 'Long-run cost of capital ±1 pt', d: 0.01 },
    { key: 'w1', label: 'Early cost of capital ±2 pts', d: 0.02 },
    { key: 'gT', label: 'Terminal growth ±1 pt', d: 0.01 },
    { key: 's2c', label: 'Sales per $1 of capital ±0.5', d: 0.5 }
  ];

  function reverseDcf(root) {
    var q = function (s) { return root.querySelector(s); };
    var out = function (k) { return root.querySelector('[data-out=' + k + ']'); };
    var pIn = q('[name=price]');
    var h = 320, ML = 210;
    var svg = makeSvg(q('.ix-chart'),
      'Tornado chart ranking which DCF input moves the value per share most, around the growth the price implies', h);
    var x = d3.scaleLinear().range([ML, W - M.right]);
    var gx = svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(0,' + (h - M.bottom) + ')');
    axisLabels(svg, 'Value per share ($)', null, h);
    var rowsG = svg.append('g');
    var priceLine = svg.append('line').attr('class', 'dgv-waterline');
    var priceTag = svg.append('text').attr('class', 'dgv-label-strong').attr('text-anchor', 'middle');
    var band = (h - M.bottom - M.top - 20) / TORNADO.length;

    function update() {
      var price = +pIn.value;
      var sol = solveGrowth(price, BASE);
      var p = Object.assign({}, BASE, { g1: sol.g });
      var centre = dcf(p).share;
      var rows = TORNADO.map(function (r) {
        var a = Object.assign({}, p), b = Object.assign({}, p);
        a[r.key] = p[r.key] - r.d; b[r.key] = p[r.key] + r.d;
        var va = dcf(a).share, vb = dcf(b).share;
        return { label: r.label, lo: Math.min(va, vb), hi: Math.max(va, vb), range: Math.abs(vb - va) };
      }).sort(function (m, n) { return n.range - m.range; });
      var lo = d3.min(rows, function (r) { return r.lo; }), hi = d3.max(rows, function (r) { return r.hi; });
      x.domain([Math.min(lo, centre) * 0.95, Math.max(hi, centre) * 1.05]).nice();
      gx.call(d3.axisBottom(x).ticks(6).tickFormat(function (v) { return '$' + v; }));
      var g = rowsG.selectAll('g.dgv-row').data(rows, function (r) { return r.label; });
      var enter = g.enter().append('g').attr('class', 'dgv-row');
      enter.append('rect').attr('class', 'dgv-tor--lo');
      enter.append('rect').attr('class', 'dgv-tor--hi');
      enter.append('text').attr('class', 'ix-label').attr('text-anchor', 'end');
      var all = enter.merge(g);
      all.attr('transform', function (r, i) { return 'translate(0,' + (M.top + 20 + i * band) + ')'; });
      all.select('.dgv-tor--lo').attr('x', function (r) { return x(r.lo); }).attr('y', 4)
        .attr('width', function (r) { return Math.max(0, x(centre) - x(r.lo)); }).attr('height', band - 8);
      all.select('.dgv-tor--hi').attr('x', x(centre)).attr('y', 4)
        .attr('width', function (r) { return Math.max(0, x(r.hi) - x(centre)); }).attr('height', band - 8);
      all.select('text').attr('x', ML - 8).attr('y', band / 2 + 4).text(function (r) { return r.label; });
      priceLine.attr('x1', x(centre)).attr('x2', x(centre)).attr('y1', M.top + 14).attr('y2', h - M.bottom);
      priceTag.attr('x', x(centre)).attr('y', M.top + 8).text('Price $' + fmt0(price));

      var atGroup = dcf(BASE);
      out('price').textContent = '$' + fmt0(price);
      out('implied').textContent = sol.clamped === 'low' ? 'below −20%' :
        (sol.clamped === 'high' ? 'above 150%' : pct(sol.g));
      out('group').textContent = pct(BASE.g1) + ' (model gives $' + fmt2(atGroup.share) + ')';
      out('tvshare').textContent = pct(dcf(p).tvShare);
    }
    pIn.addEventListener('input', update);
    update();
  }

  function init() {
    if (!window.d3) { return; }
    document.querySelectorAll('[data-ix=does-growth-create-value-dial]').forEach(growthDial);
    document.querySelectorAll('[data-ix=does-growth-create-value-scrolly]').forEach(icebergScrolly);
    document.querySelectorAll('[data-ix=does-growth-create-value-iceberg]').forEach(icebergExplorable);
    document.querySelectorAll('[data-ix=does-growth-create-value-reverse]').forEach(reverseDcf);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
