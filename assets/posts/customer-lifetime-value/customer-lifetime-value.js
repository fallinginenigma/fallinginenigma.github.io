/* "Is this customer worth keeping?" explorables: customer lifetime value, the loyalty grid,
 * and what to do about expensive heavy users. Every number is invented and illustrative.
 * Needs d3 and Move37 (loaded by layout: interactive).
 */
(function () {
  var fmt = d3.format(',.0f');
  var pct = d3.format('.0%');
  var pct1 = d3.format('.1%');
  function rs(v) { return (v < 0 ? '\u2212₹' : '₹') + fmt(Math.abs(v)); }

  function makeSvg(container, w, h, label) {
    return d3.select(container).append('svg')
      .attr('viewBox', '0 0 ' + w + ' ' + h)
      .attr('role', 'img')
      .attr('aria-label', label);
  }

  function axisLabels(svg, W, H, M, xLabel, yLabel) {
    svg.append('text').attr('class', 'ix-label')
      .attr('x', (M.left + W - M.right) / 2).attr('y', H - 6)
      .attr('text-anchor', 'middle').text(xLabel);
    if (yLabel) {
      svg.append('text').attr('class', 'ix-label')
        .attr('transform', 'rotate(-90)')
        .attr('x', -(M.top + H - M.bottom) / 2).attr('y', 14)
        .attr('text-anchor', 'middle').text(yLabel);
    }
  }

  // Small seeded random number generator, so a run repeats until "Run again" changes the seed.
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  /* =====================================================================
   * 1. The customer duel: CLV for two customers
   *    P(Alive) now = (month of last purchase / 12) ^ purchases
   *    If alive, a customer stays another year with probability RETAIN.
   *    CLV = sum over 3 years of P(Alive)_t * margin_t / (1+d)^t  minus  sum of cost_t / (1+d)^t
   * ===================================================================== */
  var RETAIN = 0.8, YEARS = 3;

  function clv(c, d) {
    var p0 = Math.pow(c.last / 12, c.n);
    var marginYear = c.n * c.margin;      // assumes the same buying pattern as last year
    var costYear = c.contacts * c.cost;
    var pvM = 0, pvC = 0;
    for (var t = 1; t <= YEARS; t++) {
      var alive = p0 * Math.pow(RETAIN, t - 1);
      var disc = Math.pow(1 + d, t);
      pvM += alive * marginYear / disc;
      pvC += costYear / disc;
    }
    return { p0: p0, lastYear: marginYear, pvM: pvM, pvC: pvC, clv: pvM - pvC };
  }

  function duel(root) {
    var out = function (k) { return root.querySelector('[data-out=' + k + ']'); };
    var inp = function (k) { return root.querySelector('[name=' + k + ']'); };
    var fields = ['n', 'last', 'margin', 'contacts', 'cost'];

    var W = 640, H = 250, M = { top: 16, right: 80, bottom: 40, left: 150 };
    var svg = makeSvg(root.querySelector('.ix-chart'), W, H,
      'Bars comparing two customers: present value of margin, present value of marketing cost and lifetime value');
    var rows = ['Present value of margin', 'Present value of marketing cost', 'Customer lifetime value'];
    var y0 = d3.scaleBand().domain(rows).range([M.top, H - M.bottom]).padding(0.25);
    var y1 = d3.scaleBand().domain(['a', 'b']).range([0, y0.bandwidth()]).padding(0.1);
    var x = d3.scaleLinear().range([M.left, W - M.right]);
    var xAxis = svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(0,' + (H - M.bottom) + ')');
    svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(' + M.left + ',0)')
      .call(d3.axisLeft(y0).tickSize(0)).select('.domain').remove();
    axisLabels(svg, W, H, M, '₹ over the next three years, in today\u2019s money');
    var zero = svg.append('line').attr('class', 'cltv-zero');
    var bars = svg.append('g');
    var labels = svg.append('g');

    function read(p) {
      var c = {};
      fields.forEach(function (f) { c[f] = +inp(p + '-' + f).value; });
      return c;
    }

    function update() {
      var d = +inp('d').value / 100;
      var A = clv(read('a'), d), B = clv(read('b'), d);
      ['a', 'b'].forEach(function (p) {
        var c = read(p), r = p === 'a' ? A : B;
        out(p + '-n').textContent = c.n;
        out(p + '-last').textContent = 'month ' + c.last;
        out(p + '-margin').textContent = rs(c.margin);
        out(p + '-contacts').textContent = c.contacts;
        out(p + '-cost').textContent = rs(c.cost);
        out(p + '-alive').textContent = pct(r.p0);
        out(p + '-spent').textContent = rs(r.lastYear);
        out(p + '-clv').textContent = rs(r.clv);
      });
      out('d').textContent = pct(d);

      var data = [];
      [['a', A], ['b', B]].forEach(function (pr) {
        data.push({ row: rows[0], who: pr[0], v: pr[1].pvM });
        data.push({ row: rows[1], who: pr[0], v: -pr[1].pvC });
        data.push({ row: rows[2], who: pr[0], v: pr[1].clv });
      });
      var lo = Math.min(0, d3.min(data, function (e) { return e.v; }));
      var hi = Math.max(1000, d3.max(data, function (e) { return e.v; }));
      x.domain([lo, hi]).nice();
      xAxis.call(d3.axisBottom(x).ticks(5).tickFormat(function (v) { return rs(v); }));
      zero.attr('x1', x(0)).attr('x2', x(0)).attr('y1', M.top).attr('y2', H - M.bottom);

      bars.selectAll('rect').data(data).join('rect')
        .attr('class', function (e) { return e.who === 'a' ? 'cltv-a' : 'cltv-b'; })
        .attr('y', function (e) { return y0(e.row) + y1(e.who); })
        .attr('height', y1.bandwidth())
        .attr('x', function (e) { return x(Math.min(0, e.v)); })
        .attr('width', function (e) { return Math.abs(x(e.v) - x(0)); });
      labels.selectAll('text').data(data).join('text').attr('class', 'cltv-small')
        .attr('y', function (e) { return y0(e.row) + y1(e.who) + y1.bandwidth() / 2 + 4; })
        .attr('x', function (e) { return e.v >= 0 ? x(e.v) + 4 : x(e.v) - 4; })
        .attr('text-anchor', function (e) { return e.v >= 0 ? 'start' : 'end'; })
        .text(function (e) { return (e.who === 'a' ? 'A ' : 'B ') + rs(e.v); });

      var better = A.clv >= B.clv ? 'A' : 'B';
      var gap = Math.abs(A.clv - B.clv);
      var spentMore = A.lastYear === B.lastYear ? null : (A.lastYear > B.lastYear ? 'A' : 'B');
      var msg = 'Customer ' + better + ' is worth ' + rs(gap) + ' more from here on';
      if (spentMore && spentMore !== better) {
        msg += ', even though Customer ' + spentMore + ' spent more last year.';
      } else {
        msg += '.';
      }
      if (gap < 1) { msg = 'The two customers are worth the same from here on.'; }
      out('banner').textContent = msg;
    }

    root.querySelectorAll('input[type=range]').forEach(function (el) { el.addEventListener('input', update); });
    update();
  }

  /* =====================================================================
   * 2. The loyalty grid (scrolly) and the budget game
   *    Twenty invented customers. Tenure in years, yearly profit before marketing (₹),
   *    and for round two an invented CLV and referral value (₹).
   * ===================================================================== */
  var SEGS = {
    friend: { name: 'True Friends', b: 0.65, g: 0.30 },
    butterfly: { name: 'Butterflies', b: 0.35, g: 0.20 },
    barnacle: { name: 'Barnacles', b: 0.85, g: 0.60 },
    stranger: { name: 'Strangers', b: 0.30, g: 0.20 }
  };
  var SEG_ORDER = ['friend', 'butterfly', 'barnacle', 'stranger'];
  var HALF = 1500; // ₹ of spend per customer at which a box gets about 63% of its possible lift
  var CUSTOMERS = [
    { id: 1, seg: 'friend', tenure: 7.5, profit: 9800, clv: 38000, ref: 6000 },
    { id: 2, seg: 'friend', tenure: 5.2, profit: 7200, clv: 27000, ref: 3000 },
    { id: 3, seg: 'friend', tenure: 9.1, profit: 11200, clv: 45000, ref: 4000 },
    { id: 4, seg: 'friend', tenure: 6.3, profit: 8400, clv: 31000, ref: 9000 },
    { id: 5, seg: 'friend', tenure: 8.0, profit: 6100, clv: 22000, ref: 2000 },
    { id: 6, seg: 'butterfly', tenure: 1.2, profit: 13500, clv: 16000, ref: 2500 },
    { id: 7, seg: 'butterfly', tenure: 2.5, profit: 9600, clv: 14000, ref: 1000 },
    { id: 8, seg: 'butterfly', tenure: 0.8, profit: 11800, clv: 12000, ref: 5000 },
    { id: 9, seg: 'butterfly', tenure: 3.1, profit: 8900, clv: 15000, ref: 1500 },
    { id: 10, seg: 'butterfly', tenure: 1.9, profit: 12600, clv: 13500, ref: 800 },
    { id: 11, seg: 'barnacle', tenure: 8.6, profit: 2100, clv: 7000, ref: 1200 },
    { id: 12, seg: 'barnacle', tenure: 6.8, profit: 1500, clv: 5000, ref: 14000 },
    { id: 13, seg: 'barnacle', tenure: 5.5, profit: 2900, clv: 9000, ref: 900 },
    { id: 14, seg: 'barnacle', tenure: 9.6, profit: 1200, clv: 4000, ref: 600 },
    { id: 15, seg: 'barnacle', tenure: 7.2, profit: 3400, clv: 11000, ref: 2200 },
    { id: 16, seg: 'stranger', tenure: 1.5, profit: 900, clv: 1500, ref: 300 },
    { id: 17, seg: 'stranger', tenure: 0.6, profit: 400, clv: 600, ref: 11500 },
    { id: 18, seg: 'stranger', tenure: 2.8, profit: 1300, clv: 2500, ref: 700 },
    { id: 19, seg: 'stranger', tenure: 3.4, profit: 700, clv: 1200, ref: 200 },
    { id: 20, seg: 'stranger', tenure: 2.1, profit: 1800, clv: 3000, ref: 400 }
  ];

  function gridScrolly(root) {
    var W = 640, H = 420, M = { top: 20, right: 20, bottom: 46, left: 64 };
    var svg = makeSvg(root.querySelector('.ix-scrolly__graphic .ix-chart'), W, H,
      'Twenty invented customers plotted by tenure and profit, sorted into four loyalty segments');
    var x = d3.scaleLinear().range([M.left, W - M.right]);
    var y = d3.scaleLinear().range([H - M.bottom, M.top]);
    var gx = svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(0,' + (H - M.bottom) + ')');
    var gy = svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(' + M.left + ',0)');
    var xl = svg.append('text').attr('class', 'ix-label').attr('x', (M.left + W - M.right) / 2)
      .attr('y', H - 6).attr('text-anchor', 'middle');
    var yl = svg.append('text').attr('class', 'ix-label').attr('transform', 'rotate(-90)')
      .attr('x', -(M.top + H - M.bottom) / 2).attr('y', 14).attr('text-anchor', 'middle');
    var qv = svg.append('line').attr('class', 'cltv-quad');
    var qh = svg.append('line').attr('class', 'cltv-quad');
    var qlabels = svg.append('g');
    var dots = svg.append('g').selectAll('circle').data(CUSTOMERS).join('circle')
      .attr('r', 9).attr('class', 'cltv-dot cltv-seg-none');
    dots.append('title');
    var note = svg.append('text').attr('class', 'ix-label').attr('x', M.left + 8).attr('y', M.top + 14);

    var quads = [
      { seg: 'butterfly', qx: 0, qy: 1 }, { seg: 'friend', qx: 1, qy: 1 },
      { seg: 'stranger', qx: 0, qy: 0 }, { seg: 'barnacle', qx: 1, qy: 0 }
    ];

    // step: which segments are coloured, whether the grid shows, and which round
    var states = [
      { round: 1, grid: false, lit: [] },
      { round: 1, grid: true, lit: [] },
      { round: 1, grid: true, lit: ['friend'] },
      { round: 1, grid: true, lit: ['friend', 'butterfly'] },
      { round: 1, grid: true, lit: ['friend', 'butterfly', 'barnacle'] },
      { round: 1, grid: true, lit: SEG_ORDER },
      { round: 2, grid: false, lit: SEG_ORDER }
    ];

    function render(i) {
      var s = states[i] || states[0];
      var r2 = s.round === 2;
      var t = d3.transition().duration(800);
      x.domain(r2 ? [0, 50000] : [0, 10]);
      y.domain(r2 ? [0, 16000] : [0, 14000]);
      gx.transition(t).call(d3.axisBottom(x).ticks(5).tickFormat(r2 ? function (v) { return '₹' + v / 1000 + 'k'; } : null));
      gy.transition(t).call(d3.axisLeft(y).ticks(5).tickFormat(function (v) { return '₹' + v / 1000 + 'k'; }));
      xl.text(r2 ? 'Customer lifetime value (₹)' : 'Tenure (years as a customer)');
      yl.text(r2 ? 'Referral value (₹ of business they bring in)' : 'Yearly profit (₹)');

      dots.attr('class', function (c) {
        return 'cltv-dot ' + (s.lit.indexOf(c.seg) >= 0 ? 'cltv-seg-' + c.seg : 'cltv-seg-none');
      });
      dots.transition(t)
        .attr('cx', function (c) { return x(r2 ? c.clv : c.tenure); })
        .attr('cy', function (c) { return y(r2 ? c.ref : c.profit); })
        .attr('opacity', function (c) {
          if (r2) { return c.ref > 10000 ? 1 : 0.45; }
          return s.lit.length === 0 || s.lit.indexOf(c.seg) >= 0 ? 1 : 0.3;
        });
      dots.select('title').text(function (c) {
        return 'Customer ' + c.id + ' (' + SEGS[c.seg].name + '): ' + c.tenure + ' years, ' +
          rs(c.profit) + ' a year; CLV ' + rs(c.clv) + ', referral value ' + rs(c.ref);
      });

      var gridOn = s.grid ? 1 : 0;
      qv.transition(t).attr('x1', x(4)).attr('x2', x(4)).attr('y1', M.top).attr('y2', H - M.bottom).attr('opacity', gridOn);
      qh.transition(t).attr('x1', M.left).attr('x2', W - M.right).attr('y1', y(5000)).attr('y2', y(5000)).attr('opacity', gridOn);
      qlabels.selectAll('text').data(quads).join('text').attr('class', 'cltv-quad-label')
        .attr('text-anchor', function (q) { return q.qx ? 'end' : 'start'; })
        .attr('x', function (q) { return q.qx ? W - M.right - 6 : M.left + 6; })
        .attr('y', function (q) { return q.qy ? M.top + 36 : H - M.bottom - 10; })
        .text(function (q) { return SEGS[q.seg].name; })
        .transition(t)
        .attr('opacity', function (q) { return s.grid && (s.lit.length === 0 || s.lit.indexOf(q.seg) >= 0) ? 1 : (s.grid ? 0.35 : 0); });
      note.text(r2 ? 'Highlighted: the two best recruiters' : '');
    }

    Move37.scrolly(root, function (i) { render(i); });
  }

  // Yearly profit from one customer after marketing spend s (₹ per customer per year).
  function boxProfit(seg, s) {
    var p = SEGS[seg], total = 0;
    CUSTOMERS.forEach(function (c) {
      if (c.seg !== seg) { return; }
      total += c.profit * (p.b + p.g * (1 - Math.exp(-s / HALF))) - s;
    });
    return total;
  }
  function bestSpend(seg) {
    var best = 0, bestV = -Infinity;
    for (var s = 0; s <= 5000; s += 100) {
      var v = boxProfit(seg, s);
      if (v > bestV) { bestV = v; best = s; }
    }
    return best;
  }
  var BENCH = 2000;

  function budget(root) {
    var out = function (k) { return root.querySelector('[data-out=' + k + ']'); };
    var inputs = {};
    SEG_ORDER.forEach(function (k) { inputs[k] = root.querySelector('[name=spend-' + k + ']'); });
    var runBtn = root.querySelector('[data-action=run]');
    var bestBtn = root.querySelector('[data-action=best]');
    var resetBtn = root.querySelector('[data-action=reset]');
    var timer = null, lastRun = null;

    var W = 640, H = 300, M = { top: 16, right: 90, bottom: 40, left: 110 };
    var svg = makeSvg(root.querySelector('.ix-chart'), W, H,
      'Profit by loyalty segment over a year: your spending plan against a benchmark of the same spend for everyone');
    var y0 = d3.scaleBand().domain(SEG_ORDER).range([M.top, H - M.bottom]).padding(0.25);
    var y1 = d3.scaleBand().domain(['plan', 'bench']).range([0, y0.bandwidth()]).padding(0.1);
    var lo = d3.min(SEG_ORDER, function (k) { return boxProfit(k, 5000); });
    var hi = d3.max(SEG_ORDER, function (k) { return boxProfit(k, bestSpend(k)); });
    var x = d3.scaleLinear().domain([lo * 1.1, hi * 1.25]).nice().range([M.left, W - M.right]);
    svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(0,' + (H - M.bottom) + ')')
      .call(d3.axisBottom(x).ticks(5).tickFormat(function (v) { return rs(v); }));
    svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(' + M.left + ',0)')
      .call(d3.axisLeft(y0).tickSize(0).tickFormat(function (k) { return SEGS[k].name; }))
      .select('.domain').remove();
    axisLabels(svg, W, H, M, 'Profit after marketing, five customers per box (₹)');
    svg.append('line').attr('class', 'cltv-zero').attr('x1', x(0)).attr('x2', x(0))
      .attr('y1', M.top).attr('y2', H - M.bottom);
    var bars = svg.append('g'), labels = svg.append('g');
    var monthText = svg.append('text').attr('class', 'ix-label').attr('x', W - M.right + 84)
      .attr('y', M.top + 10).attr('text-anchor', 'end');

    function plan() {
      var p = {};
      SEG_ORDER.forEach(function (k) { p[k] = +inputs[k].value; });
      return p;
    }

    function draw(result, month) {
      var f = month / 12;
      var data = [];
      SEG_ORDER.forEach(function (k) {
        data.push({ seg: k, kind: 'plan', v: result.plan[k] * f });
        data.push({ seg: k, kind: 'bench', v: result.bench[k] * f });
      });
      bars.selectAll('rect').data(data).join('rect')
        .attr('class', function (e) { return e.kind === 'plan' ? 'cltv-a' : 'cltv-bench'; })
        .attr('y', function (e) { return y0(e.seg) + y1(e.kind); })
        .attr('height', y1.bandwidth())
        .attr('x', function (e) { return x(Math.min(0, e.v)); })
        .attr('width', function (e) { return Math.abs(x(e.v) - x(0)); });
      labels.selectAll('text').data(data).join('text').attr('class', 'cltv-small')
        .attr('y', function (e) { return y0(e.seg) + y1(e.kind) + y1.bandwidth() / 2 + 4; })
        .attr('x', function (e) { return e.v >= 0 ? x(e.v) + 4 : x(e.v) - 4; })
        .attr('text-anchor', function (e) { return e.v >= 0 ? 'start' : 'end'; })
        .text(function (e) { return (e.kind === 'plan' ? 'yours ' : 'benchmark ') + rs(e.v); });
      monthText.text('Month ' + month + ' of 12');
      var tp = d3.sum(SEG_ORDER, function (k) { return result.plan[k]; }) * f;
      var tb = d3.sum(SEG_ORDER, function (k) { return result.bench[k]; }) * f;
      out('total').textContent = rs(tp);
      out('bench').textContent = rs(tb);
      out('diff').textContent = (tp >= tb ? '+' : '') + rs(tp - tb);
    }

    function compute() {
      var p = plan(), res = { plan: {}, bench: {}, spend: p };
      SEG_ORDER.forEach(function (k) {
        res.plan[k] = boxProfit(k, p[k]);
        res.bench[k] = boxProfit(k, BENCH);
      });
      return res;
    }

    function showInputs() {
      var p = plan();
      SEG_ORDER.forEach(function (k) { out('spend-' + k).textContent = rs(p[k]); });
      var stale = lastRun && SEG_ORDER.some(function (k) { return lastRun.spend[k] !== p[k]; });
      out('stale').textContent = stale ? 'Plan changed: press "Run the year".' : '';
    }

    function run() {
      if (timer) { clearInterval(timer); }
      lastRun = compute();
      showInputs();
      var month = 0;
      timer = setInterval(function () {
        month++;
        draw(lastRun, month);
        if (month >= 12) { clearInterval(timer); timer = null; }
      }, 120);
    }

    SEG_ORDER.forEach(function (k) { inputs[k].addEventListener('input', showInputs); });
    runBtn.addEventListener('click', run);
    bestBtn.addEventListener('click', function () {
      SEG_ORDER.forEach(function (k) { inputs[k].value = bestSpend(k); });
      showInputs();
      run();
    });
    resetBtn.addEventListener('click', function () {
      SEG_ORDER.forEach(function (k) { inputs[k].value = BENCH; });
      showInputs();
      run();
    });

    lastRun = compute();
    showInputs();
    draw(lastRun, 12);
  }

  /* =====================================================================
   * 3. Fire, cap or convert? 10,000 invented listeners of a free, ad-supported streaming app.
   *    Monthly hours are log-normal (median 12 hours), drawn with a seeded generator.
   *    Free user profit = ad rate x fill rate x min(hours, AD_CAP) - royalty x hours
   *      (advertisers pay for at most AD_CAP hours of ads per listener a month)
   *    Subscriber profit = price - royalty x hours
   *    Word of mouth: each user brings REF_K x hours^1.5 new users a month, so heavy
   *    listeners recruit far more than light ones. CHURN of users leave each month.
   * ===================================================================== */
  var N_USERS = 10000, AD_CAP = 50, FREE_CAP = 40, CAP_QUIT = 0.25;
  var REF_K = 0.00022, REF_EXP = 1.5, CHURN = 0.025, MONTHS = 24, MAX_H = 400;
  var POLICIES = [
    { key: 'none', name: 'No change' },
    { key: 'fire', name: 'Fire the top 1%' },
    { key: 'cap', name: 'Cap free hours at 40' },
    { key: 'paid', name: 'Offer a paid tier' }
  ];

  function drawHours(seed) {
    var r = mulberry32(seed), hs = [];
    for (var i = 0; i < N_USERS; i++) {
      var u = 1 - r(), v = r();
      var z = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
      hs.push({ h: Math.min(MAX_H, 12 * Math.exp(1.1 * z)), u: r() });
    }
    hs.sort(function (a, b) { return a.h - b.h; });
    return hs;
  }

  function freeProfit(h, p) { return p.ad * p.fill * Math.min(h, AD_CAP) - p.roy * h; }

  function applyPolicy(hs, key, p) {
    var top = hs[Math.floor(0.99 * hs.length)].h;
    var users = [], gone = [];
    hs.forEach(function (x) {
      if (key === 'fire' && x.h >= top) { gone.push(x.h); return; }
      if (key === 'cap' && x.h > FREE_CAP) {
        if (x.u < CAP_QUIT) { gone.push(x.h); return; }
        users.push({ h: FREE_CAP, orig: x.h, pr: freeProfit(FREE_CAP, p) });
        return;
      }
      if (key === 'paid' && x.h > FREE_CAP && x.u < p.conv) {
        users.push({ h: x.h, orig: x.h, pr: p.sub - p.roy * x.h, sub: true });
        return;
      }
      users.push({ h: x.h, orig: x.h, pr: freeProfit(x.h, p) });
    });
    var n = users.length;
    var ppu = d3.sum(users, function (u) { return u.pr; }) / n;
    var rpu = REF_K * d3.sum(users, function (u) { return Math.pow(u.h, REF_EXP); }) / n;
    var series = [], N = n;
    for (var m = 1; m <= MONTHS; m++) {
      series.push({ m: m, users: N, profit: N * ppu, signups: N * rpu });
      N = N * (1 - CHURN + rpu);
    }
    return {
      key: key, users: users, gone: gone, top: top, series: series,
      subs: users.filter(function (u) { return u.sub; }).length,
      losing: users.filter(function (u) { return u.pr < 0; }).length / n,
      signups: d3.sum(series, function (s) { return s.signups; }),
      total: d3.sum(series, function (s) { return s.profit; })
    };
  }

  function heavy(root) {
    var out = function (k) { return root.querySelector('[data-out=' + k + ']'); };
    var inp = function (k) { return root.querySelector('[name=' + k + ']'); };
    var policyBtns = root.querySelectorAll('[data-policy]');
    var metricSel = inp('metric');
    var charts = root.querySelectorAll('.ix-chart');
    var seed = 37, hs = drawHours(seed), chosen = 'none';

    // histogram of listening hours
    var W = 640, H = 280, M = { top: 20, right: 20, bottom: 46, left: 60 };
    var BIN = 10, NBINS = 31;
    var hsvg = makeSvg(charts[0], W, H,
      'Histogram of invented users by monthly listening hours, coloured by whether each group earns or loses money');
    var hx = d3.scaleLinear().domain([0, NBINS * BIN]).range([M.left, W - M.right]);
    var hy = d3.scaleSqrt().domain([0, 4000]).range([H - M.bottom, M.top]);
    hsvg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(0,' + (H - M.bottom) + ')')
      .call(d3.axisBottom(hx).tickValues([0, 50, 100, 150, 200, 250, 300])
        .tickFormat(function (v) { return v === 300 ? '300+' : v; }));
    hsvg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(' + M.left + ',0)')
      .call(d3.axisLeft(hy).tickValues([10, 100, 500, 1000, 2000, 4000]).tickFormat(d3.format(',')));
    axisLabels(hsvg, W, H, M, 'Listening hours a month', 'Users (square-root scale)');
    var ghosts = hsvg.append('g'), hbars = hsvg.append('g');
    var be = hsvg.append('line').attr('class', 'cltv-marker');
    var beText = hsvg.append('text').attr('class', 'cltv-small');
    var pm = hsvg.append('line').attr('class', 'cltv-marker');
    var pmText = hsvg.append('text').attr('class', 'cltv-small');

    // 24-month lines
    var LW = 640, LH = 280, LM = { top: 20, right: 150, bottom: 46, left: 70 };
    var lsvg = makeSvg(charts[1], LW, LH,
      'Lines over 24 months for each policy: profit, users or word-of-mouth signups');
    var lx = d3.scaleLinear().domain([1, MONTHS]).range([LM.left, LW - LM.right]);
    var ly = d3.scaleLinear().range([LH - LM.bottom, LM.top]);
    lsvg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(0,' + (LH - LM.bottom) + ')')
      .call(d3.axisBottom(lx).ticks(6));
    var lyAxis = lsvg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(' + LM.left + ',0)');
    axisLabels(lsvg, LW, LH, LM, 'Month');
    var lyLabel = lsvg.append('text').attr('class', 'ix-label').attr('transform', 'rotate(-90)')
      .attr('x', -(LM.top + LH - LM.bottom) / 2).attr('y', 14).attr('text-anchor', 'middle');
    var lpaths = lsvg.append('g'), lnames = lsvg.append('g');

    function params() {
      return {
        ad: +inp('ad').value, fill: +inp('fill').value / 100, roy: +inp('roy').value,
        sub: +inp('sub').value, conv: +inp('conv').value / 100
      };
    }

    function update() {
      var p = params();
      var results = {};
      POLICIES.forEach(function (pol) { results[pol.key] = applyPolicy(hs, pol.key, p); });
      var r = results[chosen], base = results.none;

      // histogram bins under the chosen policy, with the original counts as dashed outlines
      var bins = d3.range(NBINS).map(function (i) { return { i: i, n: 0, orig: 0, pr: 0 }; });
      function binOf(h) { return Math.min(NBINS - 1, Math.floor(h / BIN)); }
      hs.forEach(function (x) { bins[binOf(x.h)].orig++; });
      r.users.forEach(function (u) { var b = bins[binOf(u.h)]; b.n++; b.pr += u.pr; });
      ghosts.selectAll('rect').data(bins).join('rect').attr('class', 'cltv-ghost')
        .attr('x', function (b) { return hx(b.i * BIN) + 1; }).attr('width', hx(BIN) - hx(0) - 2)
        .attr('y', function (b) { return hy(b.orig); })
        .attr('height', function (b) { return hy(0) - hy(b.orig); });
      hbars.selectAll('rect').data(bins).join('rect')
        .attr('class', function (b) { return b.pr >= 0 ? 'cltv-gain' : 'cltv-loss'; })
        .attr('x', function (b) { return hx(b.i * BIN) + 1; }).attr('width', hx(BIN) - hx(0) - 2)
        .attr('y', function (b) { return hy(b.n); })
        .attr('height', function (b) { return hy(0) - hy(b.n); })
        .selectAll('title').data(function (b) { return [b]; }).join('title')
        .text(function (b) {
          return (b.i * BIN) + (b.i === NBINS - 1 ? '+' : '\u2013' + (b.i * BIN + BIN)) + ' hours: ' +
            fmt(b.n) + ' users, ' + rs(b.pr) + ' a month in total';
        });

      // break-even hours for a free user: ad income stops growing past AD_CAP hours
      var perHour = p.ad * p.fill;
      var beH = perHour <= p.roy ? 0 : perHour * AD_CAP / p.roy;
      var beShow = beH > 0 && beH < NBINS * BIN;
      be.attr('x1', hx(Math.min(beH, NBINS * BIN))).attr('x2', hx(Math.min(beH, NBINS * BIN)))
        .attr('y1', M.top).attr('y2', H - M.bottom).attr('opacity', beShow ? 1 : 0);
      beText.attr('x', hx(Math.min(beH, NBINS * BIN)) + 4).attr('y', M.top + 10)
        .text(beShow ? 'free users lose money past ' + fmt(beH) + ' h' : '').attr('opacity', beShow ? 1 : 0);
      var markH = chosen === 'fire' ? r.top : (chosen === 'cap' || chosen === 'paid' ? FREE_CAP : null);
      pm.attr('x1', hx(markH || 0)).attr('x2', hx(markH || 0)).attr('y1', M.top + 30).attr('y2', H - M.bottom)
        .attr('opacity', markH ? 1 : 0);
      pmText.attr('x', hx(markH || 0) + 4).attr('y', M.top + 42).attr('opacity', markH ? 1 : 0)
        .text(chosen === 'fire' ? 'top 1% from ' + fmt(r.top) + ' h' :
          chosen === 'cap' ? 'free hours capped at 40' : chosen === 'paid' ? 'paid tier offered above 40 h' : '');

      // lines
      var metric = metricSel.value;
      var all = [];
      POLICIES.forEach(function (pol) { all = all.concat(results[pol.key].series.map(function (s) { return s[metric]; })); });
      var lo = d3.min(all), hi = d3.max(all);
      ly.domain([Math.min(0, lo), hi * 1.05]).nice();
      var tf = metric === 'profit' ? function (v) { return rs(v); } : d3.format(',.0f');
      lyAxis.call(d3.axisLeft(ly).ticks(5).tickFormat(tf));
      lyLabel.text(metric === 'profit' ? 'Profit a month (₹)' : metric === 'users' ? 'Users' : 'New users from word of mouth a month');
      var line = d3.line().x(function (s) { return lx(s.m); }).y(function (s) { return ly(s[metric]); });
      lpaths.selectAll('path').data(POLICIES).join('path')
        .attr('class', function (pol) {
          return 'cltv-policy' + (pol.key === 'none' ? ' cltv-policy--base' : '') + (pol.key === chosen ? ' cltv-policy--on' : '');
        })
        .attr('d', function (pol) { return line(results[pol.key].series); });
      // end labels, nudged apart so they do not overlap
      var ends = POLICIES.map(function (pol) {
        var last = results[pol.key].series[MONTHS - 1];
        return { name: pol.name, key: pol.key, y: ly(last[metric]) };
      }).sort(function (a, b) { return a.y - b.y; });
      for (var i = 1; i < ends.length; i++) { if (ends[i].y - ends[i - 1].y < 14) { ends[i].y = ends[i - 1].y + 14; } }
      lnames.selectAll('text').data(ends).join('text')
        .attr('class', function (e) { return e.key === chosen ? 'ix-label' : 'cltv-small'; })
        .attr('x', lx(MONTHS) + 6).attr('y', function (e) { return e.y + 4; })
        .text(function (e) { return e.name; });

      // readouts
      out('ad').textContent = '₹' + p.ad.toFixed(1);
      out('fill').textContent = pct(p.fill);
      out('roy').textContent = '₹' + p.roy.toFixed(1);
      out('sub').textContent = rs(p.sub);
      out('conv').textContent = pct(p.conv);
      out('policy').textContent = POLICIES.filter(function (pol) { return pol.key === chosen; })[0].name;
      out('losing').textContent = pct1(r.losing);
      out('m1').textContent = rs(r.series[0].profit);
      out('m24').textContent = rs(r.series[MONTHS - 1].profit);
      out('users24').textContent = fmt(r.series[MONTHS - 1].users);
      out('signups').textContent = fmt(r.signups);
      out('subs').textContent = fmt(r.subs);
      var list = POLICIES.map(function (pol) { return results[pol.key]; });
      var nameOf = function (k) { return POLICIES.filter(function (pol) { return pol.key === k; })[0].name; };
      var bestTotal = list.slice().sort(function (a, b) { return b.total - a.total; })[0];
      var bestLate = list.slice().sort(function (a, b) {
        return b.series[MONTHS - 1].profit - a.series[MONTHS - 1].profit;
      })[0];
      var verb = bestTotal.total >= 0 ? 'earns the most' : 'loses the least';
      var msg = 'Added up over 24 months, "' + nameOf(bestTotal.key) + '" ' + verb + ' (' + rs(bestTotal.total) +
        (bestTotal.key === 'none' ? ').' : '; "No change" makes ' + rs(base.total) + ').');
      if (bestLate.key !== bestTotal.key) {
        msg += ' But by month 24, "' + nameOf(bestLate.key) + '" earns the most each month, with ' +
          fmt(bestLate.series[MONTHS - 1].users) + ' users against ' + fmt(bestTotal.series[MONTHS - 1].users) + '.';
      }
      out('verdict').textContent = msg;
      policyBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.policy === chosen)); });
    }

    root.querySelectorAll('input[type=range]').forEach(function (el) { el.addEventListener('input', update); });
    metricSel.addEventListener('change', update);
    policyBtns.forEach(function (b) {
      b.addEventListener('click', function () { chosen = b.dataset.policy; update(); });
    });
    root.querySelector('[data-action=rerun]').addEventListener('click', function () {
      seed += 1;
      hs = drawHours(seed);
      out('seed').textContent = seed;
      update();
    });
    out('seed').textContent = seed;
    update();
  }

  function init() {
    if (!window.d3) { return; }
    document.querySelectorAll('[data-ix=customer-lifetime-value-duel]').forEach(duel);
    document.querySelectorAll('[data-ix=customer-lifetime-value-scrolly]').forEach(gridScrolly);
    document.querySelectorAll('[data-ix=customer-lifetime-value-budget]').forEach(budget);
    document.querySelectorAll('[data-ix=customer-lifetime-value-heavy]').forEach(heavy);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
