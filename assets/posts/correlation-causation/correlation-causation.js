/* Correlation, causation and the psychic marketer.
 * 1. Psychic marketer: pick six of 12 invented customers for a sample, compare the
 *    measured effect (treated mean minus control mean) with the known true effect.
 * 2. Peeking machine: an A/A test (true lift zero) with a running two proportion z test.
 * 3. Scrolly: four attribution rules split the same sale, ending with Shapley values.
 * All data is invented. Needs d3 and Move37 (loaded by layout: interactive).
 */
(function () {
  var W = 640;
  var fmt = d3.format(',.0f');
  var pct = d3.format('.1%');

  /* Small seeded PRNG so results repeat until "Run again" */
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  function makeSvg(container, w, h, label) {
    return d3.select(container).append('svg')
      .attr('viewBox', '0 0 ' + w + ' ' + h)
      .attr('role', 'img')
      .attr('aria-label', label);
  }

  function money(v) { return (v < 0 ? '−₹' : '₹') + fmt(Math.abs(v)); }

  /* ---------- 1. The psychic marketer ---------- */
  // Invented customers: last month's spend, next month's spend without a sample (y0),
  // and the extra a sample would add for that customer. True average effect = ₹200.
  var CUSTOMERS = [
    { id: 'A', last: 4200, y0: 4300, fx: 120 },
    { id: 'B', last: 3800, y0: 3600, fx: 80 },
    { id: 'C', last: 3100, y0: 3200, fx: 200 },
    { id: 'D', last: 2700, y0: 2600, fx: 160 },
    { id: 'E', last: 2300, y0: 2400, fx: 240 },
    { id: 'F', last: 2000, y0: 1900, fx: 200 },
    { id: 'G', last: 1600, y0: 1700, fx: 280 },
    { id: 'H', last: 1300, y0: 1200, fx: 180 },
    { id: 'I', last: 1100, y0: 1100, fx: 240 },
    { id: 'J', last: 900, y0: 950, fx: 300 },
    { id: 'K', last: 700, y0: 650, fx: 200 },
    { id: 'L', last: 500, y0: 550, fx: 200 }
  ];
  var TRUE_ATE = d3.mean(CUSTOMERS, function (c) { return c.fx; });

  function estimate(treated) {
    var t = [], c = [];
    CUSTOMERS.forEach(function (cu, i) {
      if (treated[i]) { t.push(cu.y0 + cu.fx); } else { c.push(cu.y0); }
    });
    if (!t.length || !c.length) { return null; }
    return d3.mean(t) - d3.mean(c);
  }

  function randomSix(rand) {
    var idx = d3.range(CUSTOMERS.length);
    for (var i = idx.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1));
      var tmp = idx[i]; idx[i] = idx[j]; idx[j] = tmp;
    }
    var treated = CUSTOMERS.map(function () { return false; });
    idx.slice(0, 6).forEach(function (k) { treated[k] = true; });
    return treated;
  }

  function psychic(root) {
    var seed = 37;
    var rand = mulberry32(seed);
    var treated = CUSTOMERS.map(function () { return false; });
    var revealed = false;
    var replay = null;
    var out = function (k) { return root.querySelector('[data-out=' + k + ']'); };
    var topEstimate = estimate(CUSTOMERS.map(function (c, i) { return i < 6; }));

    /* cards */
    var cardsBox = d3.select(root.querySelector('.cc-cards'));
    var cards = cardsBox.selectAll('button').data(CUSTOMERS).enter().append('button')
      .attr('type', 'button').attr('class', 'cc-card')
      .on('click', function (event, d) {
        var i = CUSTOMERS.indexOf(d);
        var n = treated.filter(Boolean).length;
        if (!treated[i] && n >= 6) { return; }
        treated[i] = !treated[i];
        update();
      });
    cards.append('span').attr('class', 'cc-card__name').text(function (d) { return 'Customer ' + d.id; });
    cards.append('span').attr('class', 'cc-card__last').text(function (d) { return 'Last month ' + money(d.last); });
    cards.append('span').attr('class', 'cc-card__hidden');

    /* chart: bars on top, histogram below, sharing one x scale */
    var H = 330, M = { left: 150, right: 24 };
    var x = d3.scaleLinear().domain([-2000, 2500]).range([M.left, W - M.right]);
    var svg = makeSvg(root.querySelector('.ix-chart'), W, H,
      'Bar chart comparing the measured effect of the sample with the true average effect, and a histogram of estimates from random splits');

    var barY = d3.scaleBand().domain(['measured', 'truth']).range([10, 100]).padding(0.3);
    svg.append('g').attr('class', 'ix-axis')
      .attr('transform', 'translate(0,' + 300 + ')')
      .call(d3.axisBottom(x).ticks(8).tickFormat(function (v) { return money(v); }));
    svg.append('text').attr('class', 'ix-label').attr('x', (M.left + W - M.right) / 2).attr('y', 328)
      .attr('text-anchor', 'middle').text('Effect of the sample on next month\'s spend');
    svg.append('line').attr('class', 'cc-zero')
      .attr('x1', x(0)).attr('x2', x(0)).attr('y1', 5).attr('y2', 300);

    svg.append('text').attr('class', 'ix-label').attr('x', M.left - 8).attr('y', barY('measured') + barY.bandwidth() / 2 + 4)
      .attr('text-anchor', 'end').text('Your measured effect');
    svg.append('text').attr('class', 'ix-label').attr('x', M.left - 8).attr('y', barY('truth') + barY.bandwidth() / 2 + 4)
      .attr('text-anchor', 'end').text('True average effect');
    var barMeasured = svg.append('rect').attr('class', 'cc-bar cc-bar--measured')
      .attr('y', barY('measured')).attr('height', barY.bandwidth()).attr('x', x(0)).attr('width', 0);
    svg.append('rect').attr('class', 'cc-bar cc-bar--truth')
      .attr('y', barY('truth')).attr('height', barY.bandwidth())
      .attr('x', x(0)).attr('width', x(TRUE_ATE) - x(0));

    svg.append('text').attr('class', 'ix-label').attr('x', M.left - 8).attr('y', 200)
      .attr('text-anchor', 'end').text('1,000 random splits');
    var histG = svg.append('g');
    var histNote = svg.append('text').attr('class', 'cc-note').attr('x', (M.left + W - M.right) / 2)
      .attr('y', 210).attr('text-anchor', 'middle').text('Press "Replay 1,000 times"');
    var truthLine = svg.append('line').attr('class', 'cc-ref cc-ref--truth')
      .attr('x1', x(TRUE_ATE)).attr('x2', x(TRUE_ATE)).attr('y1', 115).attr('y2', 300);
    var topLine = svg.append('line').attr('class', 'cc-ref cc-ref--top')
      .attr('x1', x(topEstimate)).attr('x2', x(topEstimate)).attr('y1', 115).attr('y2', 300).style('opacity', 0);
    var topLabel = svg.append('text').attr('class', 'cc-note').attr('x', x(topEstimate) - 4).attr('y', 128)
      .attr('text-anchor', 'end').text('Top spenders: ' + money(topEstimate)).style('opacity', 0);
    svg.append('text').attr('class', 'cc-note').attr('x', x(TRUE_ATE) + 4).attr('y', 128)
      .text('Truth: ' + money(TRUE_ATE));

    function drawHist() {
      histG.selectAll('*').remove();
      if (!replay) { histNote.style('opacity', 1); topLine.style('opacity', 0); topLabel.style('opacity', 0); return; }
      histNote.style('opacity', 0); topLine.style('opacity', 1); topLabel.style('opacity', 1);
      var bins = d3.bin().domain(x.domain()).thresholds(d3.range(-2000, 2501, 100))(replay);
      var yH = d3.scaleLinear().domain([0, d3.max(bins, function (b) { return b.length; }) || 1]).range([300, 140]);
      histG.selectAll('rect').data(bins).enter().append('rect').attr('class', 'ix-area cc-hist')
        .attr('x', function (b) { return x(b.x0) + 1; })
        .attr('width', function (b) { return Math.max(0, x(b.x1) - x(b.x0) - 2); })
        .attr('y', function (b) { return yH(b.length); })
        .attr('height', function (b) { return 300 - yH(b.length); });
    }

    function update() {
      var n = treated.filter(Boolean).length;
      cards.classed('is-picked', function (d, i) { return treated[i]; })
        .classed('is-revealed', revealed)
        .attr('aria-pressed', function (d, i) { return treated[i] ? 'true' : 'false'; });
      cards.select('.cc-card__hidden').text(function (d) {
        return revealed ? 'With sample ' + money(d.y0 + d.fx) + ' · without ' + money(d.y0) : '';
      });
      out('picked').textContent = n + ' of 6';
      out('truth').textContent = revealed ? money(TRUE_ATE) : 'hidden';
      var est = estimate(treated);
      if (!revealed || n !== 6 || est === null) {
        out('measured').textContent = revealed ? 'pick exactly six' : 'press Reveal';
        out('verdict').textContent = n === 6 ? 'Six picked. Tap a picked card to swap it out.' : 'Pick six customers.';
        barMeasured.transition().duration(500).attr('x', x(0)).attr('width', 0);
        truthLine.style('opacity', revealed ? 1 : 0.4);
      } else {
        out('measured').textContent = money(est);
        var gap = est - TRUE_ATE;
        out('verdict').textContent = Math.abs(gap) < 150 ? 'Close to the truth.' :
          'Off by ' + money(Math.abs(gap)) + (gap > 0 ? ': the sample looks better than it is.' : ': the sample looks worse than it is.');
        barMeasured.transition().duration(500)
          .attr('x', x(Math.min(0, est))).attr('width', Math.abs(x(est) - x(0)));
      }
      drawHist();
    }

    root.querySelector('[data-action=top]').addEventListener('click', function () {
      treated = CUSTOMERS.map(function (c, i) { return i < 6; }); update();
    });
    root.querySelector('[data-action=coins]').addEventListener('click', function () {
      treated = randomSix(rand); update();
    });
    root.querySelector('[data-action=clear]').addEventListener('click', function () {
      treated = CUSTOMERS.map(function () { return false; }); update();
    });
    root.querySelector('[data-action=reveal]').addEventListener('click', function () {
      revealed = true; update();
    });
    root.querySelector('[data-action=replay]').addEventListener('click', function () {
      var r = mulberry32(seed * 7919 + 1);
      replay = d3.range(1000).map(function () { return estimate(randomSix(r)); });
      revealed = true;
      out('verdict').textContent = '';
      update();
      out('verdict').textContent = 'Average of 1,000 random splits: ' + money(d3.mean(replay)) + '.';
    });
    root.querySelector('[data-action=reseed]').addEventListener('click', function () {
      seed += 1; rand = mulberry32(seed);
      if (replay) {
        var r = mulberry32(seed * 7919 + 1);
        replay = d3.range(1000).map(function () { return estimate(randomSix(r)); });
      }
      treated = randomSix(rand); update();
    });

    update();
  }

  /* ---------- 2. The peeking machine ---------- */
  // Standard normal CDF (Abramowitz and Stegun 7.1.26 for erf).
  function normCdf(z) {
    var t = 1 / (1 + 0.3275911 * Math.abs(z) / Math.SQRT2);
    var y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t *
      Math.exp(-z * z / 2);
    return z >= 0 ? 0.5 * (1 + y) : 0.5 * (1 - y);
  }
  function pValue(xA, nA, xB, nB) {
    var p = (xA + xB) / (nA + nB);
    var se = Math.sqrt(p * (1 - p) * (1 / nA + 1 / nB));
    if (!(se > 0)) { return 1; }
    var z = (xB / nB - xA / nA) / se;
    return 2 * (1 - normCdf(Math.abs(z)));
  }
  function gauss(rand) {
    var u = 1 - rand(), v = rand();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }
  function poisson(lambda, rand) {
    var L = Math.exp(-lambda), k = 0, p = 1;
    do { k++; p *= rand(); } while (p > L);
    return k - 1;
  }
  // Conversions out of n visitors at rate p (approximate binomial draw).
  function binom(n, p, rand) {
    var mean = n * p, v = n * p * (1 - p);
    if (v < 25) { return Math.min(n, poisson(mean, rand)); }
    return Math.max(0, Math.min(n, Math.round(mean + Math.sqrt(v) * gauss(rand))));
  }
  function simulate(visitors, base, days, rand) {
    var nArm = Math.floor(visitors / 2), xA = 0, xB = 0, nA = 0, nB = 0, ps = [];
    for (var d = 1; d <= days; d++) {
      xA += binom(nArm, base, rand); xB += binom(nArm, base, rand);
      nA += nArm; nB += nArm;
      ps.push({ day: d, p: pValue(xA, nA, xB, nB) });
    }
    return ps;
  }
  function isPeek(rule, day, days) {
    if (day === days) { return true; }
    if (rule === 'daily') { return true; }
    if (rule === 'weekly') { return day % 7 === 0; }
    return false;
  }
  function firstWin(ps, rule, days) {
    for (var i = 0; i < ps.length; i++) {
      if (isPeek(rule, ps[i].day, days) && ps[i].p < 0.05) { return ps[i]; }
    }
    return null;
  }

  function peeking(root) {
    var seed = 2012;
    var inp = function (n) { return root.querySelector('[name=' + n + ']'); };
    var out = function (k) { return root.querySelector('[data-out=' + k + ']'); };
    var H = 340, M = { top: 20, right: 24, bottom: 48, left: 60 };

    var svg = makeSvg(root.querySelector('.ix-chart'), W, H,
      'Running p-value of an A/A test day by day against the 0.05 line');
    var x = d3.scaleLinear().range([M.left, W - M.right]);
    var y = d3.scaleLog().domain([0.001, 1]).range([H - M.bottom, M.top]).clamp(true);
    var xAxis = svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(0,' + (H - M.bottom) + ')');
    svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(' + M.left + ',0)')
      .call(d3.axisLeft(y).tickValues([0.001, 0.01, 0.05, 0.2, 1]).tickFormat(d3.format('~g')));
    svg.append('text').attr('class', 'ix-label').attr('x', (M.left + W - M.right) / 2).attr('y', H - 8)
      .attr('text-anchor', 'middle').text('Day of the test');
    svg.append('text').attr('class', 'ix-label').attr('transform', 'rotate(-90)')
      .attr('x', -(M.top + H - M.bottom) / 2).attr('y', 16).attr('text-anchor', 'middle').text('p-value (log scale)');
    svg.append('line').attr('class', 'cc-ref cc-ref--top')
      .attr('x1', M.left).attr('x2', W - M.right).attr('y1', y(0.05)).attr('y2', y(0.05));
    svg.append('text').attr('class', 'cc-note').attr('x', W - M.right).attr('y', y(0.05) + 14)
      .attr('text-anchor', 'end').text('p = 0.05: "significant"');
    var path = svg.append('path').attr('class', 'ix-line');
    var dotsG = svg.append('g');
    var flag = svg.append('text').attr('class', 'cc-flag').attr('text-anchor', 'middle');

    /* small bar chart for the 500-run counts */
    var fH = 120, fM = { left: 110, right: 60 };
    var fsvg = makeSvg(root.querySelector('.cc-fp-chart'), W, fH,
      'Share of false winners in 500 simulated tests for each peeking rule');
    var fx = d3.scaleLinear().domain([0, 0.6]).range([fM.left, W - fM.right]);
    var fy = d3.scaleBand().domain(['never', 'weekly', 'daily']).range([8, fH - 30]).padding(0.25);
    fsvg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(0,' + (fH - 28) + ')')
      .call(d3.axisBottom(fx).ticks(6).tickFormat(d3.format('.0%')));
    fsvg.selectAll('.cc-flabel').data(fy.domain()).enter().append('text').attr('class', 'ix-label cc-flabel')
      .attr('x', fM.left - 8).attr('y', function (d) { return fy(d) + fy.bandwidth() / 2 + 4; })
      .attr('text-anchor', 'end').text(function (d) { return d === 'never' ? 'Never peek' : d === 'weekly' ? 'Weekly' : 'Daily'; });
    var fbars = fsvg.selectAll('.cc-fbar').data(fy.domain()).enter().append('rect').attr('class', 'cc-bar cc-bar--measured cc-fbar')
      .attr('x', fx(0)).attr('y', function (d) { return fy(d); }).attr('height', fy.bandwidth()).attr('width', 0);
    var fvals = fsvg.selectAll('.cc-fval').data(fy.domain()).enter().append('text').attr('class', 'cc-note cc-fval')
      .attr('y', function (d) { return fy(d) + fy.bandwidth() / 2 + 4; }).attr('x', fx(0) + 4);
    fsvg.append('line').attr('class', 'cc-ref cc-ref--truth').attr('x1', fx(0.05)).attr('x2', fx(0.05))
      .attr('y1', 4).attr('y2', fH - 28);
    fsvg.append('text').attr('class', 'cc-note').attr('x', fx(0.05) + 4).attr('y', fH - 32).text('5% promised');

    function params() {
      return { visitors: +inp('visitors').value, base: +inp('base').value / 100,
        days: +inp('days').value, rule: inp('peek').value };
    }

    function drawOne() {
      var p = params();
      out('visitors').textContent = fmt(p.visitors);
      out('base').textContent = d3.format('.0%')(p.base);
      out('days').textContent = p.days;
      var ps = simulate(p.visitors, p.base, p.days, mulberry32(seed));
      x.domain([1, p.days]);
      xAxis.call(d3.axisBottom(x).ticks(Math.min(10, p.days)).tickFormat(d3.format('d')));
      path.attr('d', d3.line().x(function (d) { return x(d.day); }).y(function (d) { return y(d.p); })(ps));
      var peeks = ps.filter(function (d) { return isPeek(p.rule, d.day, p.days); });
      var dots = dotsG.selectAll('circle').data(peeks);
      dots.exit().remove();
      dots.enter().append('circle').attr('r', 4).merge(dots)
        .attr('class', function (d) { return d.p < 0.05 ? 'ix-dot' : 'cc-peek'; })
        .attr('cx', function (d) { return x(d.day); }).attr('cy', function (d) { return y(d.p); });
      var win = firstWin(ps, p.rule, p.days);
      if (win) {
        flag.attr('x', Math.min(W - M.right - 110, Math.max(M.left + 110, x(win.day))))
          .attr('y', Math.max(M.top + 12, y(win.p) - 14)).text('You would have shipped this! (day ' + win.day + ')');
        out('result').textContent = 'false winner on day ' + win.day;
      } else {
        flag.text('');
        out('result').textContent = 'no winner, correctly';
      }
    }

    function clearMany() {
      ['fpNever', 'fpWeekly', 'fpDaily'].forEach(function (k) { out(k).textContent = '?'; });
      fbars.attr('width', 0); fvals.text('');
    }

    function runMany() {
      var p = params();
      var r = mulberry32(seed * 31 + 7);
      var counts = { never: 0, weekly: 0, daily: 0 };
      for (var k = 0; k < 500; k++) {
        var ps = simulate(p.visitors, p.base, p.days, r);
        ['never', 'weekly', 'daily'].forEach(function (rule) { if (firstWin(ps, rule, p.days)) { counts[rule]++; } });
      }
      var share = function (rule) { return counts[rule] / 500; };
      out('fpNever').textContent = pct(share('never'));
      out('fpWeekly').textContent = pct(share('weekly'));
      out('fpDaily').textContent = pct(share('daily'));
      fbars.transition().duration(600).attr('width', function (d) { return fx(Math.min(0.6, share(d))) - fx(0); });
      fvals.attr('x', function (d) { return fx(Math.min(0.6, share(d))) + 4; })
        .text(function (d) { return pct(share(d)); });
    }

    ['visitors', 'base', 'days'].forEach(function (n) {
      inp(n).addEventListener('input', function () { drawOne(); clearMany(); });
    });
    inp('peek').addEventListener('change', drawOne);
    root.querySelector('[data-action=one]').addEventListener('click', function () { seed += 1; drawOne(); });
    root.querySelector('[data-action=many]').addEventListener('click', runMany);
    drawOne();
  }

  /* ---------- 3. Scrolly: who gets credit for the sale? ---------- */
  var CH = ['Search', 'Instagram', 'Email'];
  // Invented sales for each mix of channels (₹).
  var V = { '': 0, S: 100, I: 60, E: 20, SI: 160, SE: 130, IE: 90, SIE: 180 };
  function key(set) { return ['S', 'I', 'E'].filter(function (c) { return set.indexOf(c) >= 0; }).join(''); }
  function marginals(order) {
    var have = [], m = {};
    order.forEach(function (c) { var before = V[key(have)]; have.push(c); m[c] = V[key(have)] - before; });
    return m;
  }
  var ORDERS = [['S', 'I', 'E'], ['S', 'E', 'I'], ['I', 'S', 'E'], ['I', 'E', 'S'], ['E', 'S', 'I'], ['E', 'I', 'S']];
  var SHAPLEY = { S: 0, I: 0, E: 0 };
  ORDERS.forEach(function (o) { var m = marginals(o); ['S', 'I', 'E'].forEach(function (c) { SHAPLEY[c] += m[c] / 6; }); });

  function scrolly(root) {
    var H = 360, M = { top: 50, right: 70, bottom: 40, left: 100 };
    var svg = makeSvg(root.querySelector('.ix-scrolly__graphic .ix-chart'), W, H,
      'Credit for a ₹180 sale split between search, Instagram and email under different attribution rules');
    var x = d3.scaleLinear().domain([0, 180]).range([M.left, W - M.right]);
    var y = d3.scaleBand().domain(['S', 'I', 'E']).range([M.top, H - M.bottom]).padding(0.3);
    svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(0,' + (H - M.bottom) + ')')
      .call(d3.axisBottom(x).ticks(6).tickFormat(function (v) { return '₹' + v; }));
    svg.selectAll('.cc-ch').data(['S', 'I', 'E']).enter().append('text').attr('class', 'ix-label cc-ch')
      .attr('x', M.left - 8).attr('y', function (d) { return y(d) + y.bandwidth() / 2 + 4; })
      .attr('text-anchor', 'end').text(function (d, i) { return CH[i]; });
    var title = svg.append('text').attr('class', 'ix-label cc-title').attr('x', M.left).attr('y', 24);
    var bars = svg.selectAll('.cc-sbar').data(['S', 'I', 'E']).enter().append('rect')
      .attr('class', function (d) { return 'cc-bar cc-sbar cc-bar--' + d; })
      .attr('x', x(0)).attr('y', function (d) { return y(d); }).attr('height', y.bandwidth()).attr('width', 0);
    var vals = svg.selectAll('.cc-sval').data(['S', 'I', 'E']).enter().append('text').attr('class', 'cc-note cc-sval')
      .attr('y', function (d) { return y(d) + y.bandwidth() / 2 + 4; });

    var one = marginals(ORDERS[0]);
    var states = [
      { title: 'What each channel brings on its own', v: { S: V.S, I: V.I, E: V.E } },
      { title: 'Last click: all credit to email', v: { S: 0, I: 0, E: 180 } },
      { title: 'First click: all credit to Instagram', v: { S: 0, I: 180, E: 0 } },
      { title: 'Linear: an even split', v: { S: 60, I: 60, E: 60 } },
      { title: 'Shapley, one ordering (search, Instagram, email)', v: one },
      { title: 'Shapley: average over all six orderings', v: SHAPLEY }
    ];

    Move37.scrolly(root, function (i) {
      var s = states[i] || states[0];
      var t = d3.transition().duration(700);
      title.text(s.title);
      bars.transition(t).attr('width', function (d) { return x(s.v[d]) - x(0); });
      vals.transition(t).attr('x', function (d) { return x(s.v[d]) + 6; });
      vals.text(function (d) { return '₹' + fmt(s.v[d]); });
    });
  }

  function init() {
    if (!window.d3) { return; }
    document.querySelectorAll('[data-ix=correlation-causation-psychic]').forEach(psychic);
    document.querySelectorAll('[data-ix=correlation-causation-peeking]').forEach(peeking);
    document.querySelectorAll('[data-ix=correlation-causation-scrolly]').forEach(scrolly);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
