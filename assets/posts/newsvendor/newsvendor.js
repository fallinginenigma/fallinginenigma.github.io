/* The newsvendor problem: how many parkas to order before the season.
 *
 * Model (all numbers invented for the article):
 *   price p, cost c, clearance (salvage) price s, demand D ~ Normal(mu, sigma), D >= 0.
 *   Underage cost Cu = p - c   (margin lost on each customer you turn away)
 *   Overage cost  Co = c - s   (money lost on each parka left over)
 *   Critical ratio CR = Cu / (Cu + Co);  best order Q* = mu + z * sigma with z = PhiInverse(CR).
 *   Expected profit E[profit(Q)] = (p - c) Q - (p - s) E[(Q - D)+],
 *   with E[(Q - D)+] = sigma * (z Phi(z) + phi(z)) for normal demand, z = (Q - mu) / sigma.
 *
 * Four pieces on the page, each found by its data-ix attribute:
 *   nv-season   play one season or 100 seasons at an order of your choice
 *   nv-scrolly  the "next parka" argument, step by step
 *   nv-explore  your own prices and demand, with the expected-profit hill
 *   nv-pool     two colours ordered separately vs undyed and dyed later
 * Needs d3 and Move37 (loaded by layout: interactive).
 */
(function () {
  'use strict';

  /* ---------- maths ---------- */
  var SQRT2PI = Math.sqrt(2 * Math.PI);
  function phi(z) { return Math.exp(-0.5 * z * z) / SQRT2PI; }

  // Standard normal CDF (Abramowitz and Stegun 26.2.17, error < 7.5e-8)
  function Phi(z) {
    var t = 1 / (1 + 0.2316419 * Math.abs(z));
    var poly = t * (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
    var p = 1 - phi(z) * poly;
    return z >= 0 ? p : 1 - p;
  }

  // Inverse standard normal CDF (Acklam's rational approximation)
  function PhiInv(p) {
    if (p <= 0) { return -Infinity; }
    if (p >= 1) { return Infinity; }
    var a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.3577518672690, -30.66479806614716, 2.506628277459239];
    var b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572];
    var c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
    var d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
    var q, r;
    if (p < 0.02425) {
      q = Math.sqrt(-2 * Math.log(p));
      return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
        ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
    }
    if (p > 1 - 0.02425) {
      q = Math.sqrt(-2 * Math.log(1 - p));
      return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
        ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
    }
    q = p - 0.5; r = q * q;
    return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q /
      (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  }

  function randNormal() {
    var u = 0, v = 0;
    while (u === 0) { u = Math.random(); }
    while (v === 0) { v = Math.random(); }
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }

  function drawDemand(mu, sigma) { return Math.max(0, Math.round(mu + sigma * randNormal())); }

  function seasonProfit(Q, D, m) {
    var sold = Math.min(Q, D);
    return m.p * sold + m.s * (Q - sold) - m.c * Q;
  }

  function expectedLeftover(Q, mu, sigma) { var z = (Q - mu) / sigma; return sigma * (z * Phi(z) + phi(z)); }
  function expectedShort(Q, mu, sigma) { return expectedLeftover(Q, mu, sigma) - (Q - mu); }
  function expectedProfit(Q, m) { return (m.p - m.c) * Q - (m.p - m.s) * expectedLeftover(Q, m.mu, m.sigma); }

  function solve(m) {
    var Cu = m.p - m.c, Co = m.c - m.s, CR = Cu / (Cu + Co), z = PhiInv(CR);
    return { Cu: Cu, Co: Co, CR: CR, z: z, Q: Math.max(0, Math.round(m.mu + z * m.sigma)) };
  }

  /* ---------- formatting (Indian style: lakh = 100,000) ---------- */
  var fmtInt = function (x) { return Math.round(x).toLocaleString('en-IN'); };
  function rupees(x) { return (x < 0 ? '−₹' : '₹') + fmtInt(Math.abs(x)); }
  function lakh(x) {
    var v = Math.abs(x) / 1e5;
    return (x < 0 ? '−₹' : '₹') + (v >= 100 ? fmtInt(v) : v.toFixed(1)) + ' lakh';
  }
  // whole rupees below a lakh, lakh above it
  function money(x) { return Math.abs(x) < 1e5 ? rupees(Math.round(x / 100) * 100) : lakh(x); }
  function pct(x) { return (x * 100).toFixed(1).replace(/\.0$/, '') + '%'; }

  /* ---------- shared chart helpers ---------- */
  var W = 640, H = 340;
  var M = { top: 24, right: 20, bottom: 48, left: 64 };

  function makeSvg(container, label, h) {
    return d3.select(container).append('svg')
      .attr('viewBox', '0 0 ' + W + ' ' + (h || H))
      .attr('role', 'img')
      .attr('aria-label', label);
  }

  function axisLabel(svg, text, x, y, rotate) {
    var t = svg.append('text').attr('class', 'ix-label').attr('text-anchor', 'middle').text(text);
    if (rotate) { t.attr('transform', 'rotate(-90)').attr('x', -y).attr('y', x); } else { t.attr('x', x).attr('y', y); }
    return t;
  }

  function reducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function outs(root) { return function (k) { return root.querySelector('[data-out=' + k + ']'); }; }

  function setText(el, text) { if (el) { el.textContent = text; } }

  /* The article's parka */
  var PARKA = { p: 6000, c: 3500, s: 2000, mu: 1000, sigma: 300 };

  /* ---------- 1. Play a season ---------- */
  function season(root) {
    var m = PARKA;
    var out = outs(root);
    var qInput = root.querySelector('[name=order]');
    var btnOne = root.querySelector('[data-action=one]');
    var btnHundred = root.querySelector('[data-action=hundred]');
    var btnThousand = root.querySelector('[data-action=thousand]');
    var btnReset = root.querySelector('[data-action=reset]');
    var tableBody = root.querySelector('[data-out=experiments]');

    var LO = -1500000, HI = 4500000, BIN = 100000;
    var bins = d3.range(LO, HI, BIN);
    var counts, profits, timer = null;
    var experiments = {};   // order quantity -> { n, total }
    var order = [];         // order quantities in the order they were tried

    var x = d3.scaleLinear().domain([LO, HI]).range([M.left, W - M.right]);
    var y = d3.scaleLinear().domain([0, 5]).range([H - M.bottom, M.top]);

    var svg = makeSvg(root.querySelector('.ix-chart'),
      'Histogram of profit across the seasons you have played at the chosen order');
    var xAxis = svg.append('g').attr('class', 'ix-axis')
      .attr('transform', 'translate(0,' + (H - M.bottom) + ')')
      .call(d3.axisBottom(x).ticks(6).tickFormat(function (v) { return (v / 1e5) + 'L'; }));
    var yAxis = svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(' + M.left + ',0)');
    axisLabel(svg, 'Profit in one season (₹ lakh)', (M.left + W - M.right) / 2, H - 8);
    axisLabel(svg, 'Seasons', 16, (M.top + H - M.bottom) / 2, true);

    svg.append('line').attr('class', 'nv-zero').attr('x1', x(0)).attr('x2', x(0))
      .attr('y1', M.top).attr('y2', H - M.bottom);

    var barG = svg.append('g');
    var expLine = svg.append('line').attr('class', 'nv-expected');
    var avgLine = svg.append('line').attr('class', 'nv-average');
    var avgTag = svg.append('text').attr('class', 'ix-label nv-tag').attr('text-anchor', 'middle');
    var empty = svg.append('text').attr('class', 'ix-label nv-empty').attr('text-anchor', 'middle')
      .attr('x', (M.left + W - M.right) / 2).attr('y', (M.top + H - M.bottom) / 2)
      .text('Press a button to play a season');

    function Q() { return +qInput.value; }

    function resetHistogram() {
      counts = bins.map(function () { return 0; });
      profits = [];
    }

    function drawHistogram(last) {
      var maxC = Math.max(5, d3.max(counts));
      y.domain([0, maxC]);
      yAxis.call(d3.axisLeft(y).ticks(Math.min(5, maxC)).tickFormat(d3.format('d')));
      var lastBin = last == null ? -1 : Math.max(0, Math.min(counts.length - 1, Math.floor((last - LO) / BIN)));
      var bars = barG.selectAll('rect').data(counts);
      bars.enter().append('rect').attr('class', 'nv-bar')
        .merge(bars)
        .attr('x', function (d, i) { return x(bins[i]) + 0.5; })
        .attr('width', Math.max(1, x(LO + BIN) - x(LO) - 1))
        .attr('y', function (d) { return y(d); })
        .attr('height', function (d) { return y(0) - y(d); })
        .classed('is-last', function (d, i) { return i === lastBin; });

      var ep = expectedProfit(Q(), m);
      expLine.attr('x1', x(ep)).attr('x2', x(ep)).attr('y1', M.top).attr('y2', H - M.bottom);
      if (profits.length) {
        var avg = d3.mean(profits);
        avgLine.attr('opacity', 1).attr('x1', x(avg)).attr('x2', x(avg)).attr('y1', M.top + 14).attr('y2', H - M.bottom);
        avgTag.attr('opacity', 1).attr('x', x(avg)).attr('y', M.top + 8).text('Your average ' + lakh(avg));
        empty.attr('opacity', 0);
      } else {
        avgLine.attr('opacity', 0); avgTag.attr('opacity', 0); empty.attr('opacity', 1);
      }
    }

    function drawTable() {
      if (!tableBody) { return; }
      var best = solve(m).Q;
      var rows = order.slice(-6).map(function (q) {
        var e = experiments[q];
        return '<tr' + (q === Q() ? ' class="is-current"' : '') + '><td>' + fmtInt(q) + '</td><td>' +
          fmtInt(e.n) + '</td><td>' + lakh(e.total / e.n) + '</td><td>' + lakh(expectedProfit(q, m)) + '</td></tr>';
      });
      tableBody.innerHTML = rows.length ? rows.join('') :
        '<tr><td colspan="4">Nothing played yet. Try ordering ' + fmtInt(m.mu) + ', then ' + fmtInt(best + 4) + '.</td></tr>';
    }

    function record(D) {
      var q = Q(), pr = seasonProfit(q, D, m);
      // the rare season beyond the chart's edges goes in the end bar
      var i = Math.max(0, Math.min(counts.length - 1, Math.floor((pr - LO) / BIN)));
      counts[i] += 1;
      profits.push(pr);
      if (!experiments[q]) { experiments[q] = { n: 0, total: 0 }; order.push(q); }
      experiments[q].n += 1; experiments[q].total += pr;
      return pr;
    }

    function describe(D, pr) {
      var q = Q(), sold = Math.min(q, D);
      var story;
      if (D > q) {
        story = 'Demand was ' + fmtInt(D) + '. You sold all ' + fmtInt(q) + ' and turned away ' +
          fmtInt(D - q) + ' customers.';
      } else if (D < q) {
        story = 'Demand was ' + fmtInt(D) + '. You sold ' + fmtInt(sold) + ' and cleared ' +
          fmtInt(q - D) + ' leftovers at ' + rupees(m.s) + ' each.';
      } else {
        story = 'Demand was exactly ' + fmtInt(D) + '. Every parka sold and nobody was turned away.';
      }
      setText(out('story'), story + ' Profit: ' + money(pr) + '.');
      setText(out('count'), fmtInt(profits.length));
      setText(out('avg'), lakh(d3.mean(profits)));
    }

    function stop() { if (timer) { timer.stop(); timer = null; } }

    function playOne() {
      stop();
      var D = drawDemand(m.mu, m.sigma), pr = record(D);
      describe(D, pr); drawHistogram(pr); drawTable();
    }

    function playMany(n) {
      stop();
      if (reducedMotion() || !d3.timer) {
        var D, pr;
        for (var k = 0; k < n; k++) { D = drawDemand(m.mu, m.sigma); pr = record(D); }
        describe(D, pr); drawHistogram(pr); drawTable();
        return;
      }
      var done = 0, total = 1500;
      timer = d3.timer(function (elapsed) {
        var target = Math.min(n, Math.ceil(n * elapsed / total));
        var D, pr;
        while (done < target) { D = drawDemand(m.mu, m.sigma); pr = record(D); done++; }
        if (pr != null) { describe(D, pr); drawHistogram(pr); drawTable(); }
        if (done >= n) { stop(); }
      });
    }

    function onOrderChange() {
      stop();
      resetHistogram();
      setText(out('order'), fmtInt(Q()));
      setText(out('story'), 'A new order, a fresh set of seasons.');
      setText(out('count'), '0');
      setText(out('avg'), '–');
      drawHistogram(null); drawTable();
    }

    qInput.addEventListener('input', onOrderChange);
    btnOne.addEventListener('click', playOne);
    btnHundred.addEventListener('click', function () { playMany(100); });
    if (btnThousand) { btnThousand.addEventListener('click', function () { playMany(1000); }); }
    if (btnReset) {
      btnReset.addEventListener('click', function () {
        experiments = {}; order = [];
        onOrderChange();
        setText(out('story'), 'Cleared. Pick an order and play.');
      });
    }
    resetHistogram();
    onOrderChange();
    setText(out('story'), 'Pick an order, then play a season.');
  }

  /* ---------- 2. The next parka, step by step ---------- */
  function scrolly(root) {
    var m = PARKA;
    var Cu = m.p - m.c, Co = m.c - m.s;
    var graphic = root.querySelector('.ix-scrolly__graphic .ix-chart');
    var x = d3.scaleLinear().domain([0, 2000]).range([M.left, W - M.right]);
    var yMax = phi(0) / m.sigma * 1.15;
    var y = d3.scaleLinear().domain([0, yMax]).range([H - M.bottom, M.top + 40]);

    var svg = makeSvg(graphic, 'Bell curve of parka demand with the order line and the odds either side of it');
    svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(0,' + (H - M.bottom) + ')')
      .call(d3.axisBottom(x).ticks(5).tickFormat(fmtInt));
    axisLabel(svg, 'Parkas customers want this winter', (M.left + W - M.right) / 2, H - 8);

    var xs = d3.range(0, 2001, 10);
    var pdf = function (v) { return phi((v - m.mu) / m.sigma) / m.sigma; };
    var area = d3.area().x(function (v) { return x(v); }).y0(y(0)).y1(function (v) { return y(pdf(v)); });

    var clipL = svg.append('clipPath').attr('id', 'nv-clip-left').append('rect')
      .attr('x', M.left).attr('y', 0).attr('height', H).attr('width', 0);
    var clipR = svg.append('clipPath').attr('id', 'nv-clip-right').append('rect')
      .attr('y', 0).attr('height', H).attr('x', W - M.right).attr('width', 0);

    var leftArea = svg.append('path').attr('class', 'nv-left').attr('d', area(xs)).attr('clip-path', 'url(#nv-clip-left)');
    var rightArea = svg.append('path').attr('class', 'nv-right').attr('d', area(xs)).attr('clip-path', 'url(#nv-clip-right)');
    svg.append('path').attr('class', 'ix-line').attr('d', d3.line().x(function (v) { return x(v); })
      .y(function (v) { return y(pdf(v)); })(xs));

    var qLine = svg.append('line').attr('class', 'nv-order').attr('y1', M.top + 30).attr('y2', H - M.bottom);
    var qTag = svg.append('text').attr('class', 'ix-label nv-tag').attr('text-anchor', 'middle').attr('y', M.top + 22);
    var leftTag = svg.append('text').attr('class', 'ix-label nv-small').attr('text-anchor', 'end');
    var rightTag = svg.append('text').attr('class', 'ix-label nv-small').attr('text-anchor', 'start');
    var gainTag = svg.append('text').attr('class', 'ix-label nv-gain').attr('text-anchor', 'middle')
      .attr('x', (M.left + W - M.right) / 2).attr('y', M.top);

    var best = solve(m).Q;
    // order shown, whether to shade the two sides, whether to show the next-parka sum
    var states = [
      { Q: null },
      { Q: 1000, shade: true },
      { Q: 1000, shade: true, gain: true },
      { Q: 1200, shade: true, gain: true },
      { Q: best, shade: true, gain: true, best: true }
    ];

    function render(s) {
      var t = d3.transition().duration(reducedMotion() ? 0 : 700);
      var show = s.Q != null;
      var q = show ? s.Q : m.mu;
      var below = Phi((q - m.mu) / m.sigma), above = 1 - below;
      qLine.transition(t).attr('x1', x(q)).attr('x2', x(q)).attr('opacity', show ? 1 : 0);
      qTag.transition(t).attr('x', x(q)).attr('opacity', show ? 1 : 0).text('Order ' + fmtInt(q));
      clipL.transition(t).attr('width', s.shade ? x(q) - M.left : 0);
      clipR.transition(t).attr('x', s.shade ? x(q) : W - M.right).attr('width', s.shade ? W - M.right - x(q) : 0);
      leftTag.transition(t).attr('x', x(q) - 10).attr('y', y(pdf(q) * 0.35)).attr('opacity', s.shade ? 1 : 0)
        .text('Leftovers: ' + pct(below));
      rightTag.transition(t).attr('x', x(q) + 10).attr('y', y(pdf(q) * 0.35)).attr('opacity', s.shade ? 1 : 0)
        .text('Sold out: ' + pct(above));
      var g = above * Cu - below * Co;
      gainTag.transition(t).attr('opacity', s.gain ? 1 : 0)
        .text(s.best ? 'The next parka: break-even. Stop here.' :
          'The next parka: ' + pct(above) + ' × ' + rupees(Cu) + ' − ' + pct(below) + ' × ' + rupees(Co) +
          ' = ' + (g >= 0 ? '+' : '') + rupees(g));
    }

    render(states[0]);
    Move37.scrolly(root, function (i) { render(states[i] || states[0]); });
  }

  /* ---------- 3. Your own season ---------- */
  function explore(root) {
    var out = outs(root);
    var inp = {};
    ['price', 'cost', 'salvage', 'mean', 'spread'].forEach(function (k) { inp[k] = root.querySelector('[name=' + k + ']'); });

    var x = d3.scaleLinear().range([M.left, W - M.right]);
    var y = d3.scaleLinear().range([H - M.bottom, M.top + 10]);
    var svg = makeSvg(root.querySelector('.ix-chart'),
      'Expected profit for each possible order, with the best order marked');
    var xAxis = svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(0,' + (H - M.bottom) + ')');
    var yAxis = svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(' + M.left + ',0)');
    axisLabel(svg, 'Parkas ordered', (M.left + W - M.right) / 2, H - 8);
    axisLabel(svg, 'Average profit (₹ lakh)', 16, (M.top + H - M.bottom) / 2, true);

    var hill = svg.append('path').attr('class', 'ix-line');
    var meanLine = svg.append('line').attr('class', 'nv-mean');
    var meanTag = svg.append('text').attr('class', 'ix-label nv-small').attr('text-anchor', 'middle');
    var bestLine = svg.append('line').attr('class', 'nv-order');
    var bestDot = svg.append('circle').attr('class', 'ix-dot').attr('r', 7);
    var bestTag = svg.append('text').attr('class', 'ix-label nv-tag').attr('text-anchor', 'middle');

    function clamp() {
      // cost must stay below price, clearance below cost
      var p = +inp.price.value;
      if (+inp.cost.value > p - 100) { inp.cost.value = p - 100; }
      var c = +inp.cost.value;
      if (+inp.salvage.value > c - 100) { inp.salvage.value = c - 100; }
    }

    function update() {
      clamp();
      var m = { p: +inp.price.value, c: +inp.cost.value, s: +inp.salvage.value,
        mu: +inp.mean.value, sigma: +inp.mean.value * (+inp.spread.value) / 100 };
      var r = solve(m);
      var lo = Math.max(0, m.mu - 3 * m.sigma), hi = m.mu + 3 * m.sigma;
      var qs = d3.range(lo, hi + 1, (hi - lo) / 120);
      var ep = qs.map(function (q) { return expectedProfit(q, m); });
      var atBest = expectedProfit(r.Q, m), atMean = expectedProfit(m.mu, m);

      x.domain([lo, hi]);
      y.domain([Math.min(0, d3.min(ep)), Math.max(1, d3.max(ep)) * 1.12]).nice();
      xAxis.call(d3.axisBottom(x).ticks(6).tickFormat(fmtInt));
      yAxis.call(d3.axisLeft(y).ticks(5).tickFormat(function (v) { return d3.format(',.1f')(v / 1e5); }));

      hill.attr('d', d3.line().x(function (q) { return x(q); }).y(function (q, i) { return y(ep[i]); })(qs));
      meanLine.attr('x1', x(m.mu)).attr('x2', x(m.mu)).attr('y1', M.top + 10).attr('y2', H - M.bottom);
      meanTag.attr('x', x(m.mu)).attr('y', H - M.bottom - 8).text('Forecast');
      bestLine.attr('x1', x(r.Q)).attr('x2', x(r.Q)).attr('y1', y(atBest)).attr('y2', H - M.bottom);
      bestDot.attr('cx', x(r.Q)).attr('cy', y(atBest));
      bestTag.attr('x', x(r.Q)).attr('y', y(atBest) - 14).text('Best: ' + fmtInt(r.Q));

      setText(out('price'), rupees(m.p));
      setText(out('cost'), rupees(m.c));
      setText(out('salvage'), rupees(m.s));
      setText(out('mean'), fmtInt(m.mu));
      setText(out('spread'), inp.spread.value + '% (±' + fmtInt(m.sigma) + ')');
      setText(out('cu'), rupees(r.Cu));
      setText(out('co'), rupees(r.Co));
      setText(out('cr'), pct(r.CR));
      setText(out('best'), fmtInt(r.Q));
      setText(out('vsmean'), r.Q >= m.mu ? fmtInt(r.Q - m.mu) + ' above' : fmtInt(m.mu - r.Q) + ' below');
      setText(out('gap'), money(atBest - atMean));
      setText(out('leftover'), fmtInt(expectedLeftover(r.Q, m.mu, m.sigma)));
      setText(out('short'), fmtInt(expectedShort(r.Q, m.mu, m.sigma)));
    }

    Object.keys(inp).forEach(function (k) { inp[k].addEventListener('input', update); });
    update();
  }

  /* ---------- 4. Pool the colours ---------- */
  function pool(root) {
    var out = outs(root);
    var rhoInput = root.querySelector('[name=rho]');
    var dyeInput = root.querySelector('[name=dye]');
    var each = { mu: 500, sigma: 210 };
    var base = PARKA;

    var HP = 250;
    var MP = { top: 16, right: 20, bottom: 16, left: 150 };
    var svg = makeSvg(root.querySelector('.ix-chart'),
      'Bars comparing safety stock, leftovers and profit for separate colours versus dyeing later', HP);
    var x = d3.scaleLinear().range([MP.left, W - MP.right]);
    var rowH = (HP - MP.top - MP.bottom) / 4;
    var labels = ['Extra stock', 'Leftovers', 'Profit, colours now', 'Profit, dye later'];
    var rows = svg.selectAll('g.nv-row').data(labels).enter().append('g').attr('class', 'nv-row')
      .attr('transform', function (d, i) { return 'translate(0,' + (MP.top + i * rowH) + ')'; });
    rows.append('text').attr('class', 'ix-label nv-small').attr('x', MP.left - 10).attr('y', rowH / 2 + 4)
      .attr('text-anchor', 'end').text(function (d) { return d; });

    // rows 0-1 compare units, each with two thin bars; rows 2-3 one bar each in rupees
    var unitBars = [0, 1].map(function (i) {
      var g = rows.filter(function (d, j) { return j === i; });
      return {
        sep: g.append('rect').attr('class', 'nv-bar nv-bar--sep').attr('y', rowH * 0.12).attr('height', rowH * 0.34),
        pool: g.append('rect').attr('class', 'nv-bar nv-bar--pool').attr('y', rowH * 0.5).attr('height', rowH * 0.34),
        sepT: g.append('text').attr('class', 'ix-label nv-small').attr('y', rowH * 0.12 + rowH * 0.34 - 3),
        poolT: g.append('text').attr('class', 'ix-label nv-small').attr('y', rowH * 0.5 + rowH * 0.34 - 3)
      };
    });
    var moneyBars = [2, 3].map(function (i) {
      var g = rows.filter(function (d, j) { return j === i; });
      return {
        bar: g.append('rect').attr('class', 'nv-bar ' + (i === 2 ? 'nv-bar--sep' : 'nv-bar--pool'))
          .attr('y', rowH * 0.2).attr('height', rowH * 0.6),
        t: g.append('text').attr('class', 'ix-label nv-small').attr('y', rowH * 0.5 + 4)
      };
    });

    function update() {
      var rho = +rhoInput.value, dye = +dyeInput.value;
      // Separate: each colour ordered in July at the usual cost
      var mSep = { p: base.p, c: base.c, s: base.s, mu: each.mu, sigma: each.sigma };
      var rSep = solve(mSep);
      var sepStock = 2 * (rSep.Q - each.mu);
      var sepLeft = 2 * expectedLeftover(rSep.Q, each.mu, each.sigma);
      var sepProfit = 2 * expectedProfit(rSep.Q, mSep);
      // Pooled: undyed parkas ordered in July, dyed to order at an extra cost
      var sigmaP = Math.sqrt(2 * each.sigma * each.sigma * (1 + rho));
      var mPool = { p: base.p, c: base.c + dye, s: base.s, mu: 2 * each.mu, sigma: Math.max(1, sigmaP) };
      var rPool = solve(mPool);
      var poolStock = rPool.Q - 2 * each.mu;
      var poolLeft = expectedLeftover(rPool.Q, mPool.mu, mPool.sigma);
      var poolProfit = expectedProfit(rPool.Q, mPool);

      var maxUnits = Math.max(1, sepStock, poolStock, sepLeft, poolLeft) * 1.25;
      var ux = d3.scaleLinear().domain([Math.min(0, poolStock, sepStock), maxUnits]).range([MP.left, W - MP.right - 70]);
      [[sepStock, poolStock], [sepLeft, poolLeft]].forEach(function (pair, i) {
        var b = unitBars[i];
        b.sep.attr('x', ux(Math.min(0, pair[0]))).attr('width', Math.abs(ux(pair[0]) - ux(0)));
        b.pool.attr('x', ux(Math.min(0, pair[1]))).attr('width', Math.abs(ux(pair[1]) - ux(0)));
        b.sepT.attr('x', ux(Math.max(0, pair[0])) + 6).text(fmtInt(pair[0]) + ' (now)');
        b.poolT.attr('x', ux(Math.max(0, pair[1])) + 6).text(fmtInt(pair[1]) + ' (later)');
      });
      var maxMoney = Math.max(sepProfit, poolProfit, 1) * 1.15;
      var mx = d3.scaleLinear().domain([Math.min(0, sepProfit, poolProfit), maxMoney]).range([MP.left, W - MP.right - 70]);
      [sepProfit, poolProfit].forEach(function (v, i) {
        moneyBars[i].bar.attr('x', mx(Math.min(0, v))).attr('width', Math.abs(mx(v) - mx(0)));
        moneyBars[i].t.attr('x', mx(Math.max(0, v)) + 6).text(lakh(v));
      });

      // dye cost at which the two options earn the same (search, since profit falls smoothly with cost)
      var lo = 0, hi = base.p - base.s - 1, breakEven = null;
      var f = function (d) {
        var mp = { p: base.p, c: base.c + d, s: base.s, mu: mPool.mu, sigma: mPool.sigma };
        return expectedProfit(solve(mp).Q, mp) - sepProfit;
      };
      if (f(0) > 0) {
        for (var k = 0; k < 40; k++) { var mid = (lo + hi) / 2; if (f(mid) > 0) { lo = mid; } else { hi = mid; } }
        breakEven = lo;
      }

      setText(out('rho'), rho.toFixed(1));
      setText(out('rhoword'), rho >= 0.95 ? 'they always sell together' : rho >= 0.5 ? 'they rise and fall together' :
        rho > 0.05 ? 'a little linked' : rho > -0.05 ? 'unrelated' : 'one sells when the other does not');
      setText(out('dye'), rupees(dye));
      var diff = poolProfit - sepProfit;
      setText(out('diff'), Math.abs(diff) < 1000 ? 'earns about the same' :
        (diff > 0 ? 'earns ' : 'loses ') + money(Math.abs(diff)) + (diff > 0 ? ' more a season' : ' a season'));
      setText(out('breakeven'), breakEven == null ? 'it never pays' : 'up to about ' + rupees(Math.floor(breakEven / 10) * 10) + ' a parka');
    }

    rhoInput.addEventListener('input', update);
    dyeInput.addEventListener('input', update);
    update();
  }

  function init() {
    if (!window.d3) { return; }
    // each piece starts on its own, so one failing chart leaves the others working
    [['nv-season', season], ['nv-scrolly', scrolly], ['nv-explore', explore], ['nv-pool', pool]].forEach(function (p) {
      document.querySelectorAll('[data-ix=' + p[0] + ']').forEach(function (el) {
        try { p[1](el); } catch (e) { if (window.console) { console.error('Newsvendor: ' + p[0] + ' failed', e); } }
      });
    });
  }

  // exposed for tests and for readers poking around in the console
  window.Newsvendor = { Phi: Phi, PhiInv: PhiInv, expectedProfit: expectedProfit, expectedLeftover: expectedLeftover, solve: solve, PARKA: PARKA };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
