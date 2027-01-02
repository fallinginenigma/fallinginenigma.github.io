/* The synergy reality check. Three explorables and one scrollytelling block.
 *  1. Waterfall: present value of cost and revenue synergies minus premium and integration cost.
 *  2. Who gets the synergy: cash or stock decides who absorbs a shortfall.
 *  3. Fragility heatmap: synergy value across discount rate and terminal growth (Gordon growth).
 * All numbers are invented and illustrative. Needs d3 and Move37 (loaded by layout: interactive).
 */
(function () {
  var fmt = d3.format(',.0f');
  var pct = d3.format('.0%');
  var TARGET_VALUE = 1000; // ₹ crore, illustrative

  function crore(v) { return (v < 0 ? '−' : '') + '₹' + fmt(Math.abs(v)) + ' cr'; }
  function signed(v) { return (v < 0 ? '−' : '+') + fmt(Math.abs(v)); }

  function makeSvg(container, w, h, label) {
    return d3.select(container).append('svg')
      .attr('viewBox', '0 0 ' + w + ' ' + h)
      .attr('role', 'img')
      .attr('aria-label', label);
  }

  /* ---------- The synergy model ---------- */
  // Present value of a synergy that ramps in a straight line to S over N years, then lasts at S forever.
  function pvSynergy(S, N, r) {
    var v = 0;
    for (var t = 1; t <= N; t++) { v += S * (t / N) / Math.pow(1 + r, t); }
    return v + (S / r) / Math.pow(1 + r, N);
  }

  function dealModel(p) {
    var pc = pvSynergy(p.cost, p.ramp, p.rate);
    var pr = pvSynergy(p.revenue * p.prob, p.ramp, p.rate);
    var premium = p.premium * TARGET_VALUE;
    var total = pc + pr;
    return {
      pc: pc, pr: pr, total: total, premium: premium, integration: p.integration,
      net: total - premium - p.integration,
      breakeven: total - p.integration // largest premium (₹ crore) that still breaks even
    };
  }

  /* ---------- A waterfall chart, shared by the scrolly and the explorable ---------- */
  function Waterfall(container, label) {
    var W = 640, H = 400, M = { top: 30, right: 20, bottom: 50, left: 64 };
    var svg = makeSvg(container, W, H, label);
    var cats = ['Cost synergy', 'Revenue synergy', 'Premium', 'Integration', 'Net to buyer'];
    var x = d3.scaleBand().domain(cats).range([M.left, W - M.right]).padding(0.28);
    var y = d3.scaleLinear().range([H - M.bottom, M.top]);
    var gy = svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(' + M.left + ',0)');
    svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(0,' + (H - M.bottom) + ')')
      .call(d3.axisBottom(x).tickSize(0)).selectAll('text').attr('dy', '1.2em');
    svg.append('text').attr('class', 'ix-label src-small').attr('transform', 'rotate(-90)')
      .attr('x', -(M.top + H - M.bottom) / 2).attr('y', 14).attr('text-anchor', 'middle')
      .text('₹ crore (present value)');
    var zero = svg.append('line').attr('class', 'src-zero').attr('x1', M.left).attr('x2', W - M.right);
    var bars = cats.map(function () { return svg.append('rect').attr('width', x.bandwidth()); });
    var labels = cats.map(function () {
      return svg.append('text').attr('class', 'ix-label src-small').attr('text-anchor', 'middle');
    });
    var links = [0, 1, 2, 3].map(function () { return svg.append('line').attr('class', 'src-connector'); });
    var be = svg.append('line').attr('class', 'src-breakeven');
    var beLabel = svg.append('text').attr('class', 'ix-label src-small').attr('text-anchor', 'start');
    y.domain([-100, 100]);

    function update(m, ms) {
      var t = d3.transition().duration(ms == null ? 500 : ms);
      var after = [m.pc, m.total, m.total - m.premium, m.net];
      var spans = [
        [0, m.pc, 'src-pos', m.pc],
        [m.pc, m.total, 'src-pos', m.pr],
        [m.total, m.total - m.premium, 'src-neg', -m.premium],
        [m.total - m.premium, m.net, 'src-neg', -m.integration],
        [0, m.net, m.net >= 0 ? 'src-pos' : 'src-neg', m.net]
      ];
      var lo = d3.min([0, m.net, m.total - m.premium]);
      var hi = d3.max([m.total, 100]);
      y.domain([Math.min(lo, -50), hi]).nice();
      gy.call(d3.axisLeft(y).ticks(6)); // no axis transition: keeps it simple and robust
      zero.transition(t).attr('y1', y(0)).attr('y2', y(0));
      spans.forEach(function (s, i) {
        var top = Math.max(s[0], s[1]), bottom = Math.min(s[0], s[1]);
        bars[i].attr('class', s[2]).attr('x', x(cats[i]))
          .transition(t).attr('y', y(top)).attr('height', Math.max(y(bottom) - y(top), 0.5));
        var labelY = s[3] >= 0 ? y(top) - 6 : y(bottom) + 14;
        labels[i].attr('x', x(cats[i]) + x.bandwidth() / 2).transition(t).attr('y', labelY)
          .text(signed(s[3]));
      });
      after.forEach(function (v, i) {
        links[i].transition(t)
          .attr('x1', x(cats[i]) + x.bandwidth()).attr('x2', x(cats[i + 1]))
          .attr('y1', y(v)).attr('y2', y(v));
      });
      // Break-even: the premium bar would have to stop at the integration cost level.
      var show = m.breakeven > 0;
      var xp = x('Premium');
      be.attr('opacity', show ? 1 : 0).transition(t)
        .attr('x1', xp - 6).attr('x2', xp + x.bandwidth() + 6)
        .attr('y1', y(m.integration)).attr('y2', y(m.integration));
      beLabel.attr('opacity', show ? 1 : 0).transition(t)
        .attr('x', xp + x.bandwidth() + 8).attr('y', y(m.integration) + 4)
        .text('break-even');
    }
    return { update: update };
  }

  /* ---------- Scrolly: the optimist's slide becomes the realist's ---------- */
  var SCROLLY_STATES = [
    { cost: 40, revenue: 40, prob: 1.0, ramp: 1, integration: 30, rate: 0.08, premium: 0.40 },
    { cost: 40, revenue: 40, prob: 0.4, ramp: 1, integration: 30, rate: 0.08, premium: 0.40 },
    { cost: 40, revenue: 40, prob: 0.4, ramp: 3, integration: 30, rate: 0.08, premium: 0.40 },
    { cost: 40, revenue: 40, prob: 0.4, ramp: 3, integration: 120, rate: 0.11, premium: 0.40 },
    { cost: 40, revenue: 40, prob: 0.4, ramp: 3, integration: 120, rate: 0.11, premium: 0.40 }
  ];

  function scrolly(root) {
    var chart = root.querySelector('.ix-scrolly__graphic .ix-chart');
    var wf = new Waterfall(chart, 'Waterfall of synergy value, premium and integration cost, changing from the optimist\'s view to the realist\'s');
    var svg = d3.select(chart).select('svg');
    var caption = svg.append('text').attr('class', 'ix-label src-title')
      .attr('x', 320).attr('y', 16).attr('text-anchor', 'middle');
    var current = null;
    Move37.scrolly(root, function (i) {
      if (current === i) { return; }
      current = i;
      var p = SCROLLY_STATES[i] || SCROLLY_STATES[0];
      var m = dealModel(p);
      wf.update(m, 700);
      caption.text(i === SCROLLY_STATES.length - 1 ?
        'Break-even premium ' + pct(m.breakeven / TARGET_VALUE) + ', premium paid ' + pct(p.premium) :
        'Net to buyer ' + crore(m.net));
    });
  }

  /* ---------- Explorable 1: your own synergy reality check ---------- */
  function explorableWaterfall(root) {
    var names = ['premium', 'cost', 'revenue', 'prob', 'ramp', 'integration', 'rate'];
    var inputs = {};
    names.forEach(function (k) { inputs[k] = root.querySelector('[name=' + k + ']'); });
    var out = function (k) { return root.querySelector('[data-out=' + k + ']'); };
    var wf = new Waterfall(root.querySelector('.ix-chart'),
      'Waterfall of your deal: synergy value minus premium and integration cost');

    function update() {
      var p = {
        premium: +inputs.premium.value / 100,
        cost: +inputs.cost.value,
        revenue: +inputs.revenue.value,
        prob: +inputs.prob.value / 100,
        ramp: +inputs.ramp.value,
        integration: +inputs.integration.value,
        rate: +inputs.rate.value / 100
      };
      var m = dealModel(p);
      wf.update(m, 300);
      out('synergy').textContent = crore(m.total);
      out('premium').textContent = crore(m.premium);
      out('net').textContent = crore(m.net) + (m.net >= 0 ? ' (creates value)' : ' (destroys value)');
      out('breakeven').textContent = m.breakeven > 0 ?
        pct(m.breakeven / TARGET_VALUE) + ' (' + crore(m.breakeven) + ')' : 'none: no premium works';
    }
    names.forEach(function (k) { inputs[k].addEventListener('input', update); });
    update();
  }

  /* ---------- Explorable 2: who gets the synergy? ---------- */
  var DEAL = { acquirer: 2000, target: 1000, plan: 400, leaks: 60 }; // ₹ crore, illustrative

  function splitModel(premium, realisedShare, pay) {
    var S = DEAL.plan * realisedShare;
    var r = { S: S, leaks: DEAL.leaks };
    if (pay === 'cash') {
      r.theta = 0;
      r.target = premium;                       // locked in at closing
      r.acquirer = S - premium - DEAL.leaks;    // takes every rupee of surprise
    } else {
      // Target owners get shares worth (target + premium) if the plan comes true.
      r.theta = (DEAL.target + premium) / (DEAL.acquirer + DEAL.target + DEAL.plan - DEAL.leaks);
      var combined = DEAL.acquirer + DEAL.target + S - DEAL.leaks;
      r.target = r.theta * combined - DEAL.target;
      r.acquirer = (1 - r.theta) * combined - DEAL.acquirer;
    }
    r.planAcquirer = DEAL.plan - premium - DEAL.leaks;
    return r;
  }

  function explorableSplit(root) {
    var W = 640, H = 300, M = { top: 20, right: 60, bottom: 40, left: 180 };
    var pIn = root.querySelector('[name=premium]');
    var sIn = root.querySelector('[name=realised]');
    var payIn = root.querySelector('[name=pay]');
    var out = function (k) { return root.querySelector('[data-out=' + k + ']'); };
    var svg = makeSvg(root.querySelector('.ix-chart'), W, H,
      'Bars showing how the realised synergy splits between target shareholders, acquirer shareholders and fees');
    var rows = ['Synergy realised', 'Target shareholders', 'Acquirer shareholders', 'Fees and integration'];
    var yb = d3.scaleBand().domain(rows).range([M.top, H - M.bottom]).padding(0.3);
    var x = d3.scaleLinear().range([M.left, W - M.right]);
    var gx = svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(0,' + (H - M.bottom) + ')');
    svg.append('text').attr('class', 'ix-label src-small').attr('x', (M.left + W - M.right) / 2)
      .attr('y', H - 6).attr('text-anchor', 'middle').text('Gain in ₹ crore');
    rows.forEach(function (r) {
      svg.append('text').attr('class', 'ix-label').attr('x', M.left - 12)
        .attr('y', yb(r) + yb.bandwidth() / 2 + 4).attr('text-anchor', 'end').text(r);
    });
    var zero = svg.append('line').attr('class', 'src-zero').attr('y1', M.top - 6).attr('y2', H - M.bottom);
    var bars = rows.map(function () { return svg.append('rect').attr('height', yb.bandwidth()); });
    var vals = rows.map(function () { return svg.append('text').attr('class', 'ix-label src-small'); });

    function update() {
      var prem = +pIn.value, share = +sIn.value / 100, pay = payIn.value;
      var r = splitModel(prem, share, pay);
      var values = [r.S, r.target, r.acquirer, r.leaks];
      var classes = ['src-pos', r.target >= 0 ? 'src-pos' : 'src-neg', r.acquirer >= 0 ? 'src-pos' : 'src-neg', 'src-leak'];
      x.domain([Math.min(-100, d3.min(values)), Math.max(100, d3.max(values))]).nice();
      gx.call(d3.axisBottom(x).ticks(6));
      zero.attr('x1', x(0)).attr('x2', x(0));
      var t = d3.transition().duration(300);
      values.forEach(function (v, i) {
        var yy = yb(rows[i]);
        bars[i].attr('class', classes[i]).attr('y', yy).transition(t)
          .attr('x', x(Math.min(0, v))).attr('width', Math.max(Math.abs(x(v) - x(0)), 0.5));
        vals[i].attr('y', yy + yb.bandwidth() / 2 + 4)
          .attr('text-anchor', v >= 0 ? 'start' : 'end')
          .transition(t).attr('x', v >= 0 ? x(v) + 6 : x(v) - 6).text(signed(v));
      });
      out('realised').textContent = crore(r.S);
      out('target').textContent = crore(r.target);
      out('acquirer').textContent = crore(r.acquirer);
      var gap = DEAL.plan - r.S;
      var msg;
      if (Math.abs(gap) < 0.5) {
        msg = 'The plan came true: the acquirer keeps ' + crore(r.acquirer) + '.';
      } else {
        var acqShare = (r.planAcquirer - r.acquirer) / gap;
        msg = gap > 0 ?
          'Acquirer absorbs ' + pct(acqShare) + ' of the shortfall' :
          'Acquirer keeps ' + pct(acqShare) + ' of the upside';
        msg += pay === 'stock' ? ' (target owners hold ' + pct(r.theta) + ' of the combined firm).' : ' (cash: target owners are already paid).';
      }
      out('shortfall').textContent = msg;
    }
    pIn.addEventListener('input', update);
    sIn.addEventListener('input', update);
    payIn.addEventListener('change', update);
    update();
  }

  /* ---------- Explorable 3: how fragile is the synergy value? ---------- */
  var RUN_RATE = 30;   // ₹ crore a year at full run-rate, illustrative
  var YEARS = 5;       // explicit forecast years before the terminal value

  function dcf(g, r, ramp) {
    var explicit = 0, f = 0;
    for (var t = 1; t <= YEARS; t++) {
      f = RUN_RATE * Math.min(t / ramp, 1);
      explicit += f / Math.pow(1 + r, t);
    }
    var tv = f * (1 + g) / (r - g) / Math.pow(1 + r, YEARS);
    return { explicit: explicit, tv: tv, total: explicit + tv };
  }

  function explorableHeatmap(root) {
    var W = 720, H = 400, M = { top: 20, bottom: 50, left: 60 };
    var plotR = 520;
    var inputs = {};
    ['growth', 'rate', 'ramp', 'premium'].forEach(function (k) { inputs[k] = root.querySelector('[name=' + k + ']'); });
    var out = function (k) { return root.querySelector('[data-out=' + k + ']'); };
    var svg = makeSvg(root.querySelector('.ix-chart'), W, H,
      'Heatmap of synergy value by discount rate and terminal growth, with a line where value equals the premium');

    var rs = d3.range(70, 121).map(function (v) { return v / 1000; });  // 7.0% to 12.0%
    var gs = d3.range(10, 51).map(function (v) { return v / 1000; });   // 1.0% to 5.0%
    var nx = rs.length, ny = gs.length;
    var cellW = (plotR - M.left) / nx, cellH = (H - M.bottom - M.top) / ny;
    var x = d3.scaleLinear().domain([6.95, 12.05]).range([M.left, plotR]);
    var y = d3.scaleLinear().domain([0.95, 5.05]).range([H - M.bottom, M.top]);

    var cellsG = svg.append('g');
    var cells = [];
    for (var j = 0; j < ny; j++) {
      for (var i = 0; i < nx; i++) {
        cells.push(cellsG.append('rect').attr('class', 'src-cell')
          .attr('x', M.left + i * cellW).attr('y', H - M.bottom - (j + 1) * cellH)
          .attr('width', cellW + 0.5).attr('height', cellH + 0.5));
      }
    }
    svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(0,' + (H - M.bottom) + ')')
      .call(d3.axisBottom(x).ticks(6).tickFormat(function (d) { return d + '%'; }));
    svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(' + M.left + ',0)')
      .call(d3.axisLeft(y).ticks(5).tickFormat(function (d) { return d + '%'; }));
    svg.append('text').attr('class', 'ix-label src-small').attr('x', (M.left + plotR) / 2).attr('y', H - 10)
      .attr('text-anchor', 'middle').text('Discount rate r');
    svg.append('text').attr('class', 'ix-label src-small').attr('transform', 'rotate(-90)')
      .attr('x', -(M.top + H - M.bottom) / 2).attr('y', 16).attr('text-anchor', 'middle').text('Terminal growth g');

    var contour = svg.append('path').attr('class', 'src-contour');
    var marker = svg.append('circle').attr('class', 'src-marker').attr('r', 8);
    var markerLabel = svg.append('text').attr('class', 'ix-label src-small src-title');

    // Side panel: share of value in the forecast years vs the terminal value.
    var bx = 570, bw = 36, btop = M.top, bbot = H - M.bottom;
    var barTv = svg.append('rect').attr('class', 'src-pos').attr('x', bx).attr('width', bw);
    var barEx = svg.append('rect').attr('class', 'src-leak').attr('x', bx).attr('width', bw);
    var tTv = svg.append('text').attr('class', 'ix-label src-small').attr('x', bx + bw + 8);
    var tTv2 = svg.append('text').attr('class', 'ix-label src-small src-title').attr('x', bx + bw + 8);
    var tEx = svg.append('text').attr('class', 'ix-label src-small').attr('x', bx + bw + 8);
    var tEx2 = svg.append('text').attr('class', 'ix-label src-small src-title').attr('x', bx + bw + 8);

    var project = d3.geoTransform({
      point: function (px, py) {
        this.stream.point(M.left + px * cellW, H - M.bottom - py * cellH);
      }
    });
    var path = d3.geoPath(project);
    var lastKey = '';

    function drawGrid(ramp, premium) {
      var values = new Array(nx * ny);
      for (var j = 0; j < ny; j++) {
        for (var i = 0; i < nx; i++) { values[j * nx + i] = dcf(gs[j], rs[i], ramp).total; }
      }
      values.forEach(function (v, k) {
        var dist = Math.min(1, Math.abs(Math.log(v / premium)) / Math.log(4));
        cells[k].attr('class', 'src-cell ' + (v >= premium ? 'src-cell--pos' : 'src-cell--neg'))
          .attr('fill-opacity', 0.15 + 0.7 * dist);
      });
      var c = d3.contours().size([nx, ny]).thresholds([premium])(values)[0];
      contour.attr('d', c && c.coordinates.length ? path(c) : null);
    }

    function update() {
      var g = +inputs.growth.value / 100, r = +inputs.rate.value / 100;
      var ramp = +inputs.ramp.value, premium = +inputs.premium.value;
      var key = ramp + '|' + premium;
      if (key !== lastKey) { drawGrid(ramp, premium); lastKey = key; }
      var v = dcf(g, r, ramp);
      var share = v.tv / v.total;
      var mx = x(r * 100), my = y(g * 100);
      marker.attr('cx', mx).attr('cy', my);
      markerLabel.attr('x', mx + (mx > plotR - 80 ? -12 : 12)).attr('y', my - 12)
        .attr('text-anchor', mx > plotR - 80 ? 'end' : 'start').text(crore(v.total));
      var ySplit = btop + (bbot - btop) * share;
      barTv.attr('y', btop).attr('height', ySplit - btop);
      barEx.attr('y', ySplit).attr('height', bbot - ySplit);
      tTv.attr('y', btop + 14).text('Terminal');
      tTv2.attr('y', btop + 30).text(pct(share));
      tEx.attr('y', bbot - 20).text('Years 1 to 5');
      tEx2.attr('y', bbot - 4).text(pct(1 - share));
      out('value').textContent = crore(v.total);
      out('tvshare').textContent = pct(share);
      out('verdict').textContent = v.total >= premium ?
        'Worth ' + crore(v.total - premium) + ' more than the premium' :
        'Falls ' + crore(premium - v.total) + ' short of the premium';
    }
    Object.keys(inputs).forEach(function (k) { inputs[k].addEventListener('input', update); });
    update();
  }

  function init() {
    if (!window.d3 || !window.Move37) { return; }
    document.querySelectorAll('[data-ix=synergy-reality-check-scrolly]').forEach(scrolly);
    document.querySelectorAll('[data-ix=synergy-reality-check-waterfall]').forEach(explorableWaterfall);
    document.querySelectorAll('[data-ix=synergy-reality-check-split]').forEach(explorableSplit);
    document.querySelectorAll('[data-ix=synergy-reality-check-heatmap]').forEach(explorableHeatmap);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
