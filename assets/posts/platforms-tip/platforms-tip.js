/* Chicken and egg: how platforms tip.
 * 1. Watch the web grow: connections among users, one-sided and two-sided.
 * 2. Set the prices: a two-sided marketplace launch over 36 months (scrolly + sliders).
 * 3. The cold start lab: launch a ride-hailing app one month and one move at a time.
 * All numbers are made up and illustrative. Needs d3 and Move37 (layout: interactive).
 */
(function () {
  var SLUG = 'platforms-tip';
  var W = 640;
  var fmt = d3.format(',.0f');
  var fmt1 = d3.format(',.1f');
  var pct = d3.format('.0%');
  var uid = 0;

  function makeSvg(container, h, label) {
    return d3.select(container).append('svg')
      .attr('viewBox', '0 0 ' + W + ' ' + h)
      .attr('role', 'img')
      .attr('aria-label', label);
  }
  function outFn(root) {
    return function (k, text) {
      root.querySelectorAll('[data-out=' + k + ']').forEach(function (el) { el.textContent = text; });
    };
  }
  function lakh(v) { return '\u20b9' + fmt1(Math.abs(v)) + ' lakh'; }
  function sigmoid(x) { return 1 / (1 + Math.exp(-x)); }

  /* =================================================================
   * 1. Watch the web grow
   * ================================================================= */
  var COST_PER_USER = 2;   // cost to serve one more user, flat (value index)
  function valuePerUser(n, two, a, b) {
    if (!two) { return 0.1 * (n - 1); }
    var buyers = Math.ceil(n / 2), sellers = Math.floor(n / 2);
    return 0.1 * buyers * sellers * (a + b) / n;
  }
  function connections(n, two) {
    return two ? Math.ceil(n / 2) * Math.floor(n / 2) : n * (n - 1) / 2;
  }

  function web(root) {
    var out = outFn(root);
    var nIn = root.querySelector('[name=users]');
    var modeIn = root.querySelector('[name=mode]');
    var aIn = root.querySelector('[name=alpha]');
    var bIn = root.querySelector('[name=beta]');
    var H = 360;
    var svg = makeSvg(root.querySelector('.ix-chart'), H,
      'Dots for users with a line for every possible connection, beside a chart of value per user as the network grows');

    var net = svg.append('g');
    var links = net.append('path').attr('class', 'pt-links');
    var nodes = net.append('g');
    var sideLabels = net.append('g');
    svg.append('line').attr('class', 'pt-divider').attr('x1', 350).attr('x2', 350).attr('y1', 20).attr('y2', H - 20);

    // value-per-user chart on the right
    var CM = { left: 400, right: 20, top: 30, bottom: 50 };
    var x = d3.scaleLinear().domain([0, 200]).range([CM.left, W - CM.right]);
    var y = d3.scaleLinear().domain([0, 20]).range([H - CM.bottom, CM.top]);
    svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(0,' + (H - CM.bottom) + ')')
      .call(d3.axisBottom(x).ticks(4));
    svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(' + CM.left + ',0)')
      .call(d3.axisLeft(y).ticks(4));
    svg.append('text').attr('class', 'ix-label').attr('x', (CM.left + W - CM.right) / 2).attr('y', H - 14)
      .attr('text-anchor', 'middle').text('Users');
    svg.append('text').attr('class', 'ix-label').attr('x', CM.left - 30).attr('y', CM.top - 12)
      .style('font-size', '12px').text('Value per user (index)');
    var costLine = svg.append('line').attr('class', 'pt-line--cost')
      .attr('x1', x(0)).attr('x2', x(200)).attr('y1', y(COST_PER_USER)).attr('y2', y(COST_PER_USER));
    svg.append('text').attr('class', 'ix-label').attr('x', x(200)).attr('y', y(COST_PER_USER) - 6)
      .attr('text-anchor', 'end').style('font-size', '11px').text('cost to serve a user');
    var curve = svg.append('path').attr('class', 'pt-line--a');
    var dot = svg.append('circle').attr('class', 'ix-dot').attr('r', 6);
    costLine.lower();

    function update() {
      var n = +nIn.value, two = modeIn.value === 'two';
      var a = +aIn.value, b = +bIn.value;
      var cx = 175, cy = H / 2, R = 150;
      var pos = [];
      var buyers = Math.ceil(n / 2);
      if (!two) {
        for (var i = 0; i < n; i++) {
          var ang = -Math.PI / 2 + 2 * Math.PI * i / n;
          pos.push({ x: cx + R * Math.cos(ang), y: cy + R * Math.sin(ang), side: 'a' });
        }
      } else {
        var sellers = n - buyers;
        for (var j = 0; j < buyers; j++) {
          pos.push({ x: 50, y: 30 + (H - 60) * (buyers === 1 ? 0.5 : j / (buyers - 1)), side: 'a' });
        }
        for (var k = 0; k < sellers; k++) {
          pos.push({ x: 300, y: 30 + (H - 60) * (sellers === 1 ? 0.5 : k / (sellers - 1)), side: 'b' });
        }
      }
      // every connection as one path, so even 19,900 lines stay light
      var d = [];
      if (!two) {
        for (var p = 0; p < n; p++) {
          for (var q = p + 1; q < n; q++) {
            d.push('M' + pos[p].x.toFixed(1) + ',' + pos[p].y.toFixed(1) + 'L' + pos[q].x.toFixed(1) + ',' + pos[q].y.toFixed(1));
          }
        }
      } else {
        for (var u = 0; u < buyers; u++) {
          for (var v = buyers; v < n; v++) {
            d.push('M' + pos[u].x.toFixed(1) + ',' + pos[u].y.toFixed(1) + 'L' + pos[v].x.toFixed(1) + ',' + pos[v].y.toFixed(1));
          }
        }
      }
      var c = connections(n, two);
      links.attr('d', d.join('')).attr('stroke-opacity', Math.max(0.04, Math.min(0.7, 6 / Math.sqrt(c + 1))));

      var r = n > 120 ? 2.5 : n > 50 ? 3.5 : 5;
      var sel = nodes.selectAll('circle').data(pos);
      sel.exit().remove();
      sel.enter().append('circle').merge(sel)
        .attr('cx', function (o) { return o.x; }).attr('cy', function (o) { return o.y; }).attr('r', r)
        .attr('class', function (o) { return 'pt-node--' + o.side; });
      sideLabels.selectAll('*').remove();
      if (two) {
        sideLabels.append('text').attr('class', 'ix-label').attr('x', 50).attr('y', 16).attr('text-anchor', 'middle').text('Buyers');
        sideLabels.append('text').attr('class', 'ix-label').attr('x', 300).attr('y', 16).attr('text-anchor', 'middle').text('Sellers');
      }

      var ns = d3.range(2, 201);
      curve.attr('d', d3.line().x(function (m) { return x(m); })
        .y(function (m) { return y(valuePerUser(m, two, a, b)); })(ns));
      var vpu = valuePerUser(n, two, a, b);
      dot.attr('cx', x(n)).attr('cy', y(vpu));

      var cross = ns.filter(function (m) { return valuePerUser(m, two, a, b) >= COST_PER_USER; })[0];
      out('users', fmt(n));
      out('conn', fmt(c));
      out('vpu', fmt1(vpu));
      out('total', fmt(vpu * n));
      out('alpha', d3.format('.1f')(a));
      out('beta', d3.format('.1f')(b));
      out('cross', cross ? 'passes the cost to serve a user at about ' + cross + ' users' : 'never passes the cost to serve a user here');
      out('double', two ? 'doubling users multiplies cross connections by about 4' : 'doubling users multiplies connections by about 4');
      aIn.disabled = !two;
      bIn.disabled = !two;
    }
    [nIn, aIn, bIn].forEach(function (el) { el.addEventListener('input', update); });
    modeIn.addEventListener('change', update);
    update();
  }

  /* =================================================================
   * 2. Set the prices
   * ================================================================= */
  var NB = 100000, NS = 50000, MONTHS = 36, TIP = 0.4;
  function simulate(p) {
    var b = 0.03, s = 0.03, cum = 0, rows = [{ t: 0, b: b, s: s, cash: 0, cum: 0 }];
    for (var t = 1; t <= MONTHS; t++) {
      var ub = 3 * p.alpha * s - p.sb * p.pb / 40 - 1.2;   // a shopper's pull: sellers minus price
      var us = 3 * p.beta * b - p.ss * p.ps / 40 - 1.2;    // a seller's pull: shoppers minus price
      b += 0.25 * (sigmoid(3 * ub) - b);
      s += 0.25 * (sigmoid(3 * us) - s);
      var cash = (p.pb * b * NB + p.ps * s * NS) / 1e5;     // ₹ lakh this month
      cum += cash;
      rows.push({ t: t, b: b, s: s, cash: cash, cum: cum });
    }
    var tip = rows.filter(function (r) { return r.b >= TIP && r.s >= TIP; })[0];
    var upto = tip ? rows.slice(0, tip.t + 1) : rows;
    var last = rows[MONTHS];
    var verdict = last.b >= 0.6 && last.s >= 0.6 ? 'takeoff' : (last.b < 0.1 && last.s < 0.1 ? 'stall' : 'stuck');
    return {
      rows: rows, tip: tip ? tip.t : null, last: last, verdict: verdict,
      burn: Math.min(0, d3.min(upto, function (r) { return r.cum; }))
    };
  }

  function adoptionChart(container) {
    var H = 400, M = { left: 56, right: 24 };
    var id = SLUG + '-clip' + (uid++);
    var svg = makeSvg(container, H,
      'Shoppers and sellers who have joined over 36 months, with a dashed tipping line, and the platform\u2019s cumulative cash below');
    var x = d3.scaleLinear().domain([0, MONTHS]).range([M.left, W - M.right]);
    var yA = d3.scaleLinear().domain([0, 1]).range([250, 52]);
    var yC = d3.scaleLinear().range([370, 296]);
    svg.append('defs').append('clipPath').attr('id', id).append('rect')
      .attr('x', 0).attr('y', 0).attr('height', H).attr('width', W);
    var clip = svg.select('clipPath rect');

    svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(0,250)')
      .call(d3.axisBottom(x).ticks(6).tickFormat(function (v) { return v ? 'month ' + v : ''; }));
    svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(' + M.left + ',0)')
      .call(d3.axisLeft(yA).ticks(5).tickFormat(pct));
    svg.append('text').attr('class', 'ix-label').attr('transform', 'rotate(-90)')
      .attr('x', -151).attr('y', 14).attr('text-anchor', 'middle').text('Share of each side that joined');
    svg.append('line').attr('class', 'pt-tip').attr('x1', x(0)).attr('x2', x(MONTHS)).attr('y1', yA(TIP)).attr('y2', yA(TIP));
    svg.append('text').attr('class', 'ix-label').attr('x', x(MONTHS)).attr('y', yA(TIP) - 6)
      .attr('text-anchor', 'end').style('font-size', '12px').text('tipping line');

    var plot = svg.append('g').attr('clip-path', 'url(#' + id + ')');
    var lineB = plot.append('path').attr('class', 'pt-line--a');
    var lineS = plot.append('path').attr('class', 'pt-line--b');
    var tag = svg.append('text').attr('class', 'ix-label').style('font-weight', 600).attr('x', M.left).attr('y', 20);
    var lg = svg.append('g').attr('transform', 'translate(' + (W - M.right - 190) + ',16)');
    [['pt-line--a', 'Shoppers'], ['pt-line--b', 'Sellers']].forEach(function (d, i) {
      var g = lg.append('g').attr('transform', 'translate(' + (i * 100) + ',0)');
      g.append('line').attr('class', d[0]).attr('x1', 0).attr('x2', 22);
      g.append('text').attr('class', 'ix-label').attr('x', 28).attr('y', 4).style('font-size', '12px').text(d[1]);
    });

    var cashG = svg.append('g');
    cashG.append('text').attr('class', 'ix-label').attr('x', M.left).attr('y', 286).style('font-size', '12px')
      .text('Cash meter: money made or burned so far (\u20b9 lakh)');
    var negArea = cashG.append('path').attr('class', 'pt-cash--neg').attr('clip-path', 'url(#' + id + ')');
    var posArea = cashG.append('path').attr('class', 'pt-cash--pos').attr('clip-path', 'url(#' + id + ')');
    var zero = cashG.append('line').attr('class', 'pt-zero').attr('x1', x(0)).attr('x2', x(MONTHS));
    var cashAxis = cashG.append('g').attr('class', 'ix-axis').attr('transform', 'translate(' + M.left + ',0)');

    return function (res, opts) {
      opts = opts || {};
      var line = d3.line().x(function (r) { return x(r.t); });
      lineB.attr('d', line.y(function (r) { return yA(r.b); })(res.rows));
      lineS.attr('d', line.y(function (r) { return yA(r.s); })(res.rows));
      var lo = Math.min(-1, d3.min(res.rows, function (r) { return r.cum; }));
      var hi = Math.max(1, d3.max(res.rows, function (r) { return r.cum; }));
      yC.domain([lo, hi]).nice(4);
      cashAxis.call(d3.axisLeft(yC).ticks(3));
      zero.attr('y1', yC(0)).attr('y2', yC(0));
      negArea.attr('d', d3.area().x(function (r) { return x(r.t); }).y0(yC(0))
        .y1(function (r) { return yC(Math.min(0, r.cum)); })(res.rows));
      posArea.attr('d', d3.area().x(function (r) { return x(r.t); }).y0(yC(0))
        .y1(function (r) { return yC(Math.max(0, r.cum)); })(res.rows));
      cashG.style('opacity', opts.hideCash ? 0.15 : 1);
      tag.text({ takeoff: 'Take-off', stall: 'Stall: both sides drain away', stuck: 'Stuck: no take-off yet' }[res.verdict] +
        (res.tip ? ' (tipped in month ' + res.tip + ')' : ''));
      if (opts.animate) {
        clip.interrupt().attr('width', M.left).transition().duration(2200).ease(d3.easeLinear).attr('width', W);
      } else {
        clip.interrupt().attr('width', W);
      }
    };
  }

  var SCENARIO = { alpha: 1, beta: 1.5, sb: 1.5, ss: 0.5 };
  function scenario(pb, ps) { return Object.assign({ pb: pb, ps: ps }, SCENARIO); }

  function pricesScrolly(root) {
    var out = outFn(root);
    var draw = adoptionChart(root.querySelector('.ix-scrolly__graphic .ix-chart'));
    var A = simulate(scenario(20, 20));
    var B = simulate(scenario(-20, 60));
    out('a-b', pct(A.last.b));
    out('a-s', pct(A.last.s));
    out('b-tip', B.tip ? String(B.tip) : 'never');
    out('b-burn', lakh(B.burn));
    out('b-final', lakh(B.last.cash));
    out('b-final-sign', B.last.cash >= 0 ? 'makes' : 'still loses');
    var states = [
      { r: A, hideCash: true },
      { r: A, hideCash: true },
      { r: B, hideCash: true, animate: true },
      { r: B },
      { r: B }
    ];
    var current = -1;
    Move37.scrolly(root, function (i) {
      var s = states[i] || states[0];
      draw(s.r, { hideCash: s.hideCash, animate: s.animate && current !== i });
      current = i;
    });
  }

  function pricesExplorable(root) {
    var out = outFn(root);
    var names = ['pb', 'ps', 'alpha', 'beta', 'sb', 'ss'];
    var inputs = {};
    names.forEach(function (k) { inputs[k] = root.querySelector('[name=' + k + ']'); });
    var launch = root.querySelector('[name=launch]');
    var draw = adoptionChart(root.querySelector('.ix-chart'));

    function params() {
      var p = {};
      names.forEach(function (k) { p[k] = +inputs[k].value; });
      return p;
    }
    function update(animate) {
      var p = params(), res = simulate(p);
      draw(res, { animate: animate });
      function price(v) { return v < 0 ? '\u20b9' + Math.abs(v) + ' subsidy' : (v === 0 ? 'free' : '\u20b9' + v); }
      out('pb', price(p.pb));
      out('ps', price(p.ps));
      out('alpha', d3.format('.1f')(p.alpha));
      out('beta', d3.format('.1f')(p.beta));
      out('sb', d3.format('.1f')(p.sb));
      out('ss', d3.format('.1f')(p.ss));
      out('tip', res.tip ? 'month ' + res.tip : 'not in 36 months');
      out('burn', res.tip ? lakh(res.burn) : 'n/a');
      out('final', (res.last.cash >= 0 ? '+' : '\u2212') + lakh(res.last.cash) + ' a month');
      out('joined', pct(res.last.b) + ' of shoppers, ' + pct(res.last.s) + ' of sellers');
      var v;
      if (res.verdict === 'takeoff' && res.last.cash >= 0) {
        v = 'It tipped, and the money side now pays for the subsidy side.';
      } else if (res.verdict === 'takeoff') {
        v = 'It tipped, but the prices still lose money every month. Try charging the side that values the other side more.';
      } else if (res.verdict === 'stall') {
        v = 'Stall. Each side waits for the other. Try subsidising the more price-sensitive side.';
      } else {
        v = 'Stuck in between: one side came, the other did not follow far enough.';
      }
      out('verdict', v);
    }
    names.forEach(function (k) { inputs[k].addEventListener('input', function () { update(false); }); });
    launch.addEventListener('click', function () { update(true); });
    update(false);
  }

  /* =================================================================
   * 3. The cold start lab
   * ================================================================= */
  var HOOD_RIDERS = 20000, HOOD_DRIVERS = 800, MAX_HOODS = 4, LAB_MONTHS = 24, START_BUDGET = 100;
  var TIP_RIDERS = 30000, TIP_WAIT = 8, OVERHEAD = 2;
  var MOVES = {
    guarantee: { name: 'Driver guarantee', cost: 12 },
    discount: { name: 'Rider discount', cost: 10 },
    tool: { name: 'Driver tool', cost: 15 },
    expand: { name: 'New neighbourhood', cost: 10 },
    wait: { name: 'Sit tight', cost: 0 }
  };
  function waitTime(D, h, m) { return 2 + 28 / (1 + D * (1 - 0.5 * m) / h / 60); }

  function coldStart(root) {
    var out = outFn(root);
    var mIn = root.querySelector('[name=multihome]');
    var moveBtns = root.querySelectorAll('[data-move]');
    var restart = root.querySelector('[name=restart]');
    var H = 430, M = { left: 60, right: 24 };
    var svg = makeSvg(root.querySelector('.ix-chart'), H,
      'A budget bar, then drivers and riders as a share of the city over 24 months, then rider wait time, then the move made each month');
    var x = d3.scaleLinear().domain([0, LAB_MONTHS]).range([M.left, W - M.right]);
    var yA = d3.scaleLinear().domain([0, 1]).range([230, 60]);
    var yW = d3.scaleLinear().domain([0, 30]).range([350, 270]);

    // budget bar
    var bx = d3.scaleLinear().range([M.left, W - M.right]);
    svg.append('rect').attr('class', 'pt-budget-bg').attr('x', M.left).attr('y', 10).attr('height', 16).attr('width', W - M.left - M.right).attr('rx', 3);
    var budgetBar = svg.append('rect').attr('class', 'pt-budget').attr('x', M.left).attr('y', 10).attr('height', 16).attr('rx', 3);
    var budgetText = svg.append('text').attr('class', 'ix-label').attr('x', M.left - 8).attr('y', 23).attr('text-anchor', 'end').style('font-size', '12px').text('Budget');

    svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(' + M.left + ',0)').call(d3.axisLeft(yA).ticks(4).tickFormat(pct));
    svg.append('text').attr('class', 'ix-label').attr('x', M.left).attr('y', 50).style('font-size', '12px')
      .text('Drivers and riders, as a share of the whole city');
    svg.append('line').attr('class', 'pt-tip').attr('x1', x(0)).attr('x2', x(LAB_MONTHS))
      .attr('y1', yA(TIP_RIDERS / (HOOD_RIDERS * MAX_HOODS))).attr('y2', yA(TIP_RIDERS / (HOOD_RIDERS * MAX_HOODS)));
    svg.append('text').attr('class', 'ix-label').attr('x', x(LAB_MONTHS)).attr('y', yA(TIP_RIDERS / (HOOD_RIDERS * MAX_HOODS)) - 6)
      .attr('text-anchor', 'end').style('font-size', '11px').text('riders needed to tip (30,000)');
    var lineR = svg.append('path').attr('class', 'pt-line--a');
    var lineD = svg.append('path').attr('class', 'pt-line--b');
    var lg = svg.append('g').attr('transform', 'translate(' + (M.left + 10) + ',72)');
    [['pt-line--a', 'Riders'], ['pt-line--b', 'Drivers']].forEach(function (d, i) {
      var g = lg.append('g').attr('transform', 'translate(' + (i * 90) + ',0)');
      g.append('line').attr('class', d[0]).attr('x1', 0).attr('x2', 22);
      g.append('text').attr('class', 'ix-label').attr('x', 28).attr('y', 4).style('font-size', '12px').text(d[1]);
    });

    svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(' + M.left + ',0)').call(d3.axisLeft(yW).ticks(3));
    svg.append('text').attr('class', 'ix-label').attr('x', M.left).attr('y', 260).style('font-size', '12px')
      .text('Rider wait time (minutes)');
    svg.append('line').attr('class', 'pt-tip').attr('x1', x(0)).attr('x2', x(LAB_MONTHS)).attr('y1', yW(TIP_WAIT)).attr('y2', yW(TIP_WAIT));
    svg.append('text').attr('class', 'ix-label').attr('x', x(LAB_MONTHS)).attr('y', yW(TIP_WAIT) - 5)
      .attr('text-anchor', 'end').style('font-size', '11px').text('8 minutes');
    var lineW = svg.append('path').attr('class', 'ix-line');

    var chipsG = svg.append('g');
    svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(0,392)')
      .call(d3.axisBottom(x).ticks(12).tickFormat(function (v) { return v ? v : ''; }));
    svg.append('text').attr('class', 'ix-label').attr('x', (M.left + W - M.right) / 2).attr('y', H - 4)
      .attr('text-anchor', 'middle').text('Month (the squares show each month\u2019s move)');

    var st;
    function reset() {
      st = {
        h: 1, D: 40, R: 600, B: START_BUDGET, tool: false, ended: false, result: '',
        hist: [{ t: 0, R: 600, D: 40, W: waitTime(40, 1, +mIn.value / 100), B: START_BUDGET, h: 1, move: null }],
        status: 'Month 1: pick a move. Each costs money from the budget, plus \u20b92 lakh a month to run the app.'
      };
      render();
    }

    function step(mv) {
      if (st.ended) { return; }
      var m = +mIn.value / 100;
      var move = MOVES[mv];
      if (!allowed(mv)) { return; }
      var before = { R: st.R, D: st.D };
      st.B -= move.cost + OVERHEAD;
      if (mv === 'tool') { st.tool = true; }
      if (mv === 'expand') { st.h += 1; }
      var W0 = waitTime(st.D, st.h, m);
      var riderPull = sigmoid(0.4 * (10 - W0) - 1 + (mv === 'discount' ? 1.6 : 0));
      var tripsPerDriver = st.R / Math.max(st.D * (1 - 0.5 * m), 1) / 25;
      var driverPull = sigmoid(1.2 * Math.log(tripsPerDriver) - 1.6 +
        (mv === 'guarantee' ? 2.2 * (1 - m) : 0) + (st.tool ? 1.0 : 0));
      st.R += 0.4 * (riderPull * HOOD_RIDERS * st.h - st.R);
      st.D += 0.4 * (driverPull * HOOD_DRIVERS * st.h - st.D);
      st.B += st.R * 0.0004;             // ₹40 commission a rider a month, in lakh
      var Wt = waitTime(st.D, st.h, m);
      var t = st.hist.length;
      st.hist.push({ t: t, R: st.R, D: st.D, W: Wt, B: st.B, h: st.h, move: mv, dR: st.R - before.R, dD: st.D - before.D });
      st.status = 'Month ' + t + ': ' + move.name.toLowerCase() + '. Riders ' + (st.R >= before.R ? 'up' : 'down') + ' ' +
        fmt(Math.abs(st.R - before.R)) + ', drivers ' + (st.D >= before.D ? 'up' : 'down') + ' ' + fmt(Math.abs(st.D - before.D)) +
        ', wait ' + fmt1(Wt) + ' minutes.' + (mv === 'guarantee' && m > 0 ? ' About ' + pct(m) + ' of the guarantee leaked to drivers who also drive for the rival.' : '');
      if (st.R >= TIP_RIDERS && Wt <= TIP_WAIT) {
        st.ended = true; st.result = 'tipped';
      } else if (st.B <= 0) {
        st.ended = true; st.result = 'broke';
      } else if (t >= LAB_MONTHS) {
        st.ended = true; st.result = 'time';
      }
      render();
    }

    function allowed(mv) {
      if (st.ended) { return false; }
      if (mv === 'tool' && st.tool) { return false; }
      if (mv === 'expand' && st.h >= MAX_HOODS) { return false; }
      return MOVES[mv].cost <= st.B;
    }

    function render() {
      var m = +mIn.value / 100;
      var last = st.hist[st.hist.length - 1];
      bx.domain([0, Math.max(START_BUDGET, d3.max(st.hist, function (r) { return r.B; }))]);
      budgetBar.attr('width', Math.max(0, bx(Math.max(0, st.B)) - M.left)).classed('is-low', st.B < 25);
      budgetText.text('Budget');

      var line = d3.line().x(function (r) { return x(r.t); });
      lineR.attr('d', line.y(function (r) { return yA(r.R / (HOOD_RIDERS * MAX_HOODS)); })(st.hist));
      lineD.attr('d', line.y(function (r) { return yA(r.D / (HOOD_DRIVERS * MAX_HOODS)); })(st.hist));
      lineW.attr('d', line.y(function (r) { return yW(Math.min(30, r.W)); })(st.hist));

      // key moves: the three months that grew the network most, counting both sides
      // (riders and drivers each as a share of the whole city)
      function impact(r) { return r.dR / (HOOD_RIDERS * MAX_HOODS) + r.dD / (HOOD_DRIVERS * MAX_HOODS); }
      var key = [];
      if (st.ended) {
        key = st.hist.slice(1).filter(function (r) { return r.move !== 'wait'; })
          .sort(function (a, b) { return impact(b) - impact(a); }).slice(0, 3);
      }
      var cw = (x(1) - x(0)) * 0.7;
      var chips = chipsG.selectAll('rect').data(st.hist.slice(1), function (r) { return r.t; });
      chips.exit().remove();
      chips.enter().append('rect').attr('height', 14).attr('rx', 2).attr('width', cw).merge(chips)
        .attr('x', function (r) { return x(r.t) - cw / 2; }).attr('y', 366)
        .attr('class', function (r) { return 'pt-move pt-move--' + r.move + (key.indexOf(r) >= 0 ? ' is-key' : ''); });
      chipsG.selectAll('title').remove();
      chipsG.selectAll('rect').append('title').text(function (r) { return 'Month ' + r.t + ': ' + MOVES[r.move].name; });

      out('month', String(last.t));
      out('budget', lakh(st.B));
      out('riders', fmt(st.R));
      out('drivers', fmt(st.D));
      out('wait', fmt1(last.W) + ' min');
      out('hoods', st.h + ' of ' + MAX_HOODS);
      out('multihome', pct(m));
      out('status', st.status);

      var summary = '';
      if (st.ended) {
        var head = {
          tipped: 'It tipped in month ' + last.t + ': ' + fmt(st.R) + ' riders and a ' + fmt1(last.W) + ' minute wait. From here the network grows on its own.',
          broke: 'Out of money in month ' + last.t + '. The network never reached critical mass.',
          time: 'Two years are up and the network has not tipped. You have ' + lakh(st.B) + ' left, but investors have run out of patience.'
        }[st.result];
        var moves = key.map(function (r) {
          function signed(v) { return (v >= 0 ? '+' : '\u2212') + fmt(Math.abs(v)); }
          return 'month ' + r.t + ', ' + MOVES[r.move].name.toLowerCase() + ' (' + signed(r.dR) + ' riders, ' + signed(r.dD) + ' drivers)';
        });
        summary = head + (moves.length ? ' Replay: the moves that grew the network most were ' + moves.join('; ') + '. They are outlined in the chart.' : '');
      }
      out('summary', summary);

      moveBtns.forEach(function (b) { b.disabled = !allowed(b.getAttribute('data-move')); });
    }

    moveBtns.forEach(function (b) {
      b.addEventListener('click', function () { step(b.getAttribute('data-move')); });
    });
    restart.addEventListener('click', reset);
    mIn.addEventListener('input', function () { out('multihome', pct(+mIn.value / 100)); });
    reset();
  }

  /* ---------- start ---------- */
  function init() {
    if (!window.d3) { return; }
    document.querySelectorAll('[data-ix=' + SLUG + '-web]').forEach(web);
    document.querySelectorAll('[data-ix=' + SLUG + '-scrolly]').forEach(pricesScrolly);
    document.querySelectorAll('[data-ix=' + SLUG + '-prices]').forEach(pricesExplorable);
    document.querySelectorAll('[data-ix=' + SLUG + '-coldstart]').forEach(coldStart);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
