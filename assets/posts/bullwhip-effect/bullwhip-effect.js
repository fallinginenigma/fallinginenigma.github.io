/* The bullwhip: how a small wobble fills a warehouse. Explorables:
 *   1. bullwhip-effect-scrolly   : a bot-only beer game, revealed one stage at a time
 *   2. bullwhip-effect-beergame  : play the retailer against three bots
 *   3. bullwhip-effect-amplifier : order-up-to policy with a moving-average forecast
 *   4. bullwhip-effect-farnear   : Monte Carlo split between a far and a near supplier
 * All numbers are illustrative. Randomness uses a seeded PRNG so runs repeat.
 * Needs d3 and Move37 (loaded by layout: interactive).
 */
(function () {
  var W = 640;
  var fmt0 = d3.format(',.0f');
  var fmt1 = d3.format('.1f');
  var pct = d3.format('.0%');
  var STAGES = ['Retailer', 'Wholesaler', 'Distributor', 'Factory'];

  /* ---------- helpers ---------- */
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function normal(rand) {
    var u = 1 - rand(), v = rand();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }
  function variance(xs) {
    if (xs.length < 2) { return 0; }
    var m = d3.mean(xs);
    return d3.mean(xs, function (x) { return (x - m) * (x - m); });
  }
  function ratioText(orders, demand) {
    var vd = variance(demand);
    if (vd === 0) { return 'n/a yet'; }
    return fmt1(variance(orders) / vd);
  }
  function makeSvg(container, h, label) {
    return d3.select(container).append('svg')
      .attr('viewBox', '0 0 ' + W + ' ' + h)
      .attr('role', 'img')
      .attr('aria-label', label);
  }
  function outFn(root) {
    return function (k, text) {
      root.querySelectorAll('[data-out="' + k + '"]').forEach(function (el) { el.textContent = text; });
    };
  }
  function label(svg, x, y, text, anchor, rotate) {
    var t = svg.append('text').attr('class', 'ix-label').attr('text-anchor', anchor || 'middle').text(text);
    if (rotate) { t.attr('transform', 'rotate(-90)').attr('x', -y).attr('y', x); } else { t.attr('x', x).attr('y', y); }
    return t;
  }

  /* ---------- the beer game model ----------
   * Four stages. Each week: a stage receives the shipment that left upstream L weeks ago,
   * ships what it can of (new order + backlog) downstream, then orders from upstream.
   * Bot rule: order = expected demand + chase x (gap in stock), never below zero.
   *   Without supply line: gap = 12 - (stock - backlog).
   *   With supply line:    gap = 12 + expected demand x (L - 1) - (stock - backlog) - (ordered, not yet received).
   * Expected demand is smoothed incoming orders, or smoothed customer sales when till data is shared.
   * Costs: 0.5 per case held per week, 1 per case on backorder per week (the classic beer game costs).
   */
  var TARGET = 12, SMOOTH = 0.25, WEEKS = 36;
  function customerDemand(t) { return t < 4 ? 4 : 8; } // week 5 is t = 4

  function Game(p) {
    this.p = p; this.t = 0; this.cost = 0; this.demand = [];
    this.st = STAGES.map(function () {
      var pipe = []; for (var k = 0; k < p.L; k++) { pipe.push(4); }
      return { inv: TARGET, back: 0, pipe: pipe, on: 4 * p.L, F: 4, orders: [], net: [], arrived: 0, shipped: 0 };
    });
    this.phase = 'ready';
  }
  Game.prototype.done = function () { return this.t >= WEEKS; };
  // Stage i receives and ships against its incoming order.
  Game.prototype._serve = function (i, incoming) {
    var s = this.st[i];
    var a = s.pipe.shift(); s.inv += a; s.on -= a; s.arrived = a;
    var need = incoming + s.back, ship = Math.min(s.inv, need);
    s.inv -= ship; s.back = need - ship; s.shipped = ship; s.incoming = incoming;
    if (i > 0) { this.st[i - 1].pipe.push(ship); }
  };
  Game.prototype._botOrder = function (i, D) {
    var s = this.st[i], p = this.p;
    var net = s.inv - s.back;
    var gap = p.supplyLine ? TARGET + s.F * (p.L - 1) - net - s.on : TARGET - net;
    return Math.max(0, Math.round(s.F + p.chase * gap));
  };
  Game.prototype._place = function (i, O, D) {
    var s = this.st[i];
    s.orders.push(O); s.on += O; s.net.push(s.inv - s.back);
    this.cost += 0.5 * s.inv + 1 * s.back;
    if (i === 3) { s.pipe.push(O); } // the factory brews its own order
  };
  Game.prototype._forecast = function (i, D) {
    var s = this.st[i], signal = this.p.shareTill ? D : s.incoming;
    s.F = SMOOTH * signal + (1 - SMOOTH) * s.F;
  };
  // Start a week: customers buy from the retailer, who receives and ships.
  Game.prototype.begin = function () {
    if (this.phase !== 'ready' || this.done()) { return; }
    var D = customerDemand(this.t);
    this.D = D; this.demand.push(D);
    this._serve(0, D); this._forecast(0, D);
    this.phase = 'ordering';
  };
  // Finish the week with the retailer's order (null means the bot decides).
  Game.prototype.finish = function (retailerOrder) {
    if (this.phase !== 'ordering') { return; }
    var D = this.D;
    var O = retailerOrder === null || retailerOrder === undefined ? this._botOrder(0, D) : Math.max(0, Math.round(retailerOrder));
    this._place(0, O, D);
    for (var i = 1; i < 4; i++) {
      this._serve(i, O); this._forecast(i, D);
      O = this._botOrder(i, D);
      this._place(i, O, D);
    }
    this.t += 1; this.phase = 'ready';
  };
  Game.prototype.suggest = function () { return this._botOrder(0, this.D); };
  function botRun(p) {
    var g = new Game(p);
    while (!g.done()) { g.begin(); g.finish(null); }
    return g;
  }

  /* ---------- 1. Scrolly: the whip cracks ---------- */
  function scrolly(root) {
    var out = outFn(root);
    var H = 400, M = { top: 28, right: 24, bottom: 48, left: 56 };
    var g = botRun({ L: 2, chase: 0.3, supplyLine: false, shareTill: false });
    var weeks = d3.range(1, WEEKS + 1);
    var svg = makeSvg(root.querySelector('.ix-scrolly__graphic .ix-chart'), H,
      'Weekly orders at each of four stages of the beer game against customer demand, swinging more at every step up the chain');
    var x = d3.scaleLinear().domain([1, WEEKS]).range([M.left, W - M.right]);
    var yMax = d3.max(g.st, function (s) { return d3.max(s.orders); });
    var y = d3.scaleLinear().domain([0, Math.max(10, yMax * 1.1)]).nice().range([H - M.bottom, M.top]);
    svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(0,' + (H - M.bottom) + ')').call(d3.axisBottom(x).ticks(6));
    svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(' + M.left + ',0)').call(d3.axisLeft(y).ticks(5));
    label(svg, (M.left + W - M.right) / 2, H - 8, 'Week');
    label(svg, 16, (M.top + H - M.bottom) / 2, 'Cases ordered per week', 'middle', true);

    var line = d3.line().x(function (d, i) { return x(i + 1); }).y(function (d) { return y(d); });
    var paths = g.st.map(function (s, i) {
      return svg.append('path').attr('class', 'bw-line bw-c' + i).attr('d', line(s.orders)).attr('opacity', 0);
    });
    svg.append('path').attr('class', 'bw-demand').attr('d', line(g.demand));
    var tag = svg.append('text').attr('class', 'ix-label').attr('x', W - M.right).attr('y', M.top).attr('text-anchor', 'end');

    var peaks = g.st.map(function (s) { return d3.max(s.orders); });
    out('peak-0', fmt0(peaks[0])); out('peak-1', fmt0(peaks[1]));
    out('peak-2', fmt0(peaks[2])); out('peak-3', fmt0(peaks[3]));
    var zeroWeeks = g.st[3].orders.filter(function (o) { return o === 0; }).length;
    out('zero-3', fmt0(zeroWeeks));
    out('ratio-3', ratioText(g.st[3].orders, g.demand));
    out('cost', fmt0(g.cost));

    Move37.scrolly(root, function (idx) {
      var t = d3.transition().duration(600);
      paths.forEach(function (p, i) {
        var o = idx === 0 ? 0 : (idx === 5 ? 1 : (i + 1 === idx ? 1 : (i + 1 < idx ? 0.25 : 0)));
        p.transition(t).attr('opacity', o);
      });
      tag.text(idx === 0 ? 'Customer demand (dashed)' : (idx === 5 ? 'All four stages' : STAGES[idx - 1] + ' orders'));
    });
  }

  /* ---------- 2. Play the beer game ---------- */
  function beergame(root) {
    var out = outFn(root);
    var delayIn = root.querySelector('[name=delay]');
    var chaseIn = root.querySelector('[name=chase]');
    var slIn = root.querySelector('[name=supplyline]');
    var tillIn = root.querySelector('[name=sharetill]');
    var orderIn = root.querySelector('[name=order]');
    var orderBtn = root.querySelector('[data-action=order]');
    var autoBtn = root.querySelector('[data-action=auto]');
    var resetBtn = root.querySelector('[data-action=reset]');

    var H = 470, M = { top: 14, right: 24, bottom: 40, left: 56 }, GAP = 14;
    var panelH = (H - M.top - M.bottom - 3 * GAP) / 4;
    var svg = makeSvg(root.querySelector('.ix-chart'), H,
      'Four stacked panels showing weekly orders at the retailer, wholesaler, distributor and factory against customer demand');
    var x = d3.scaleLinear().domain([1, WEEKS]).range([M.left, W - M.right]);
    svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(0,' + (H - M.bottom) + ')').call(d3.axisBottom(x).ticks(6));
    label(svg, (M.left + W - M.right) / 2, H - 6, 'Week');
    var panels = STAGES.map(function (name, i) {
      var top = M.top + i * (panelH + GAP);
      var y = d3.scaleLinear().range([top + panelH, top]);
      var gAxis = svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(' + M.left + ',0)');
      svg.append('line').attr('class', 'bw-base').attr('x1', M.left).attr('x2', W - M.right).attr('y1', top + panelH).attr('y2', top + panelH);
      var demandPath = svg.append('path').attr('class', 'bw-demand');
      var path = svg.append('path').attr('class', 'bw-line bw-c' + i);
      var name2 = svg.append('text').attr('class', 'ix-label').attr('x', M.left + 8).attr('y', top + 12)
        .text(i === 0 ? name + ' (you)' : name + ' (bot)');
      var ratio = svg.append('text').attr('class', 'ix-label bw-small').attr('x', W - M.right).attr('y', top + 12).attr('text-anchor', 'end');
      return { y: y, gAxis: gAxis, demand: demandPath, path: path, ratio: ratio, name: name2 };
    });

    var game, bot = false;
    function params() {
      return { L: +delayIn.value, chase: +chaseIn.value, supplyLine: slIn.checked, shareTill: tillIn.checked };
    }
    function reset() {
      game = new Game(params()); bot = false;
      game.begin();
      orderIn.value = 4;
      render();
    }
    function render() {
      var yMax = Math.max(12, d3.max(game.st, function (s) { return d3.max(s.orders) || 0; }) * 1.1);
      var line = d3.line().x(function (d, i) { return x(i + 1); });
      var played = game.st[0].orders.length;
      panels.forEach(function (p, i) {
        p.y.domain([0, yMax]).nice();
        p.gAxis.call(d3.axisLeft(p.y).ticks(3));
        line.y(function (d) { return p.y(d); });
        p.path.attr('d', game.st[i].orders.length ? line(game.st[i].orders) : null);
        p.demand.attr('d', played ? line(game.demand.slice(0, played)) : null);
        p.ratio.text(played ? 'bullwhip ratio ' + ratioText(game.st[i].orders, game.demand.slice(0, played)) : '');
        if (i === 0) { p.name.text(bot ? 'Retailer (bot)' : 'Retailer (you)'); }
      });
      var r = game.st[0];
      var done = game.done();
      out('week', done ? 'game over (' + WEEKS + ' weeks)' : fmt0(game.t + 1) + ' of ' + WEEKS);
      out('demand', done ? 'n/a' : fmt0(game.D));
      out('arrived', fmt0(r.arrived));
      out('stock', fmt0(r.inv));
      out('backlog', fmt0(r.back));
      out('onorder', fmt0(r.on));
      out('cost', fmt0(game.cost));
      out('peak', fmt0(d3.max(game.st[3].orders) || 0));
      orderBtn.disabled = done; orderIn.disabled = done; autoBtn.disabled = done;
    }
    function placeOrder() {
      if (game.done()) { return; }
      var v = parseFloat(orderIn.value);
      game.finish(isFinite(v) ? Math.min(99, Math.max(0, v)) : 0);
      game.begin();
      render();
    }
    function autoplay() {
      bot = true;
      while (!game.done()) { game.finish(null); game.begin(); }
      render();
    }

    orderBtn.addEventListener('click', placeOrder);
    orderIn.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); placeOrder(); } });
    autoBtn.addEventListener('click', autoplay);
    resetBtn.addEventListener('click', reset);
    [delayIn, chaseIn].forEach(function (el) { el.addEventListener('input', reset); });
    [slIn, tillIn].forEach(function (el) { el.addEventListener('change', reset); });
    function labels() {
      out('delay', delayIn.value + (+delayIn.value === 1 ? ' week' : ' weeks'));
      out('chase', fmt1(+chaseIn.value));
    }
    delayIn.addEventListener('input', labels); chaseIn.addEventListener('input', labels);
    labels();
    reset();
  }

  /* ---------- 3. The amplifier ----------
   * Customer demand: about 100 a week with random noise.
   * Forecast F: moving average of the last p weeks. Order-up-to level S = F x (L + 1).
   * Weekly need q = demand + (S - last S). With batching, needs pile up and go out every B weeks.
   * Promo: the supplier cuts its price in weeks 31 and 32, and the retailer buys two extra weeks of stock.
   */
  var AWEEKS = 52, AWARM = 20;
  function amplify(L, p, B, promo, seed) {
    var rand = mulberry32(seed), d = [];
    for (var i = 0; i < AWEEKS + AWARM; i++) { d.push(Math.max(0, Math.round(100 + 10 * normal(rand)))); }
    var orders = [], prevS = null, acc = 0;
    for (var t = AWARM; t < AWARM + AWEEKS; t++) {
      var F = d3.mean(d.slice(t - p + 1, t + 1));
      var w = t - AWARM;
      var extra = promo && (w === 30 || w === 31) ? 2 * F : 0;
      var S = F * (L + 1) + extra;
      var q = prevS === null ? d[t] : d[t] + S - prevS;
      prevS = S; acc += q;
      var o = 0;
      if ((w + 1) % B === 0 || B === 1) { o = Math.max(0, acc); acc -= o; }
      orders.push(Math.round(o));
    }
    return { demand: d.slice(AWARM), orders: orders };
  }
  function amplifier(root) {
    var out = outFn(root);
    var leadIn = root.querySelector('[name=lead]');
    var winIn = root.querySelector('[name=window]');
    var batchIn = root.querySelector('[name=batch]');
    var promoBtn = root.querySelector('[data-action=promo]');
    var againBtn = root.querySelector('[data-action=again]');
    var H = 380, M = { top: 24, right: 24, bottom: 48, left: 56 };
    var svg = makeSvg(root.querySelector('.ix-chart'), H,
      'Weekly customer demand as a thin line and the retailer\'s orders to its supplier as a thick line over 52 weeks');
    var x = d3.scaleLinear().domain([1, AWEEKS]).range([M.left, W - M.right]);
    var y = d3.scaleLinear().range([H - M.bottom, M.top]);
    svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(0,' + (H - M.bottom) + ')').call(d3.axisBottom(x).ticks(6));
    var gy = svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(' + M.left + ',0)');
    label(svg, (M.left + W - M.right) / 2, H - 8, 'Week');
    label(svg, 16, (M.top + H - M.bottom) / 2, 'Units per week', 'middle', true);
    var promoBand = svg.append('rect').attr('class', 'bw-promo').attr('y', M.top).attr('height', H - M.top - M.bottom)
      .attr('x', x(30.5)).attr('width', x(32.5) - x(30.5));
    var promoTag = svg.append('text').attr('class', 'ix-label bw-small').attr('x', x(31.5)).attr('y', M.top + 12).attr('text-anchor', 'middle');
    var ordersPath = svg.append('path').attr('class', 'bw-line bw-c1 bw-thick');
    var demandPath = svg.append('path').attr('class', 'bw-line bw-c0 bw-thin');
    var legend = svg.append('g').attr('transform', 'translate(' + (M.left + 10) + ',' + (M.top + 4) + ')');
    legend.append('line').attr('class', 'bw-line bw-c0 bw-thin').attr('x1', 0).attr('x2', 22);
    legend.append('text').attr('class', 'ix-label').attr('x', 28).attr('y', 4).text('Customer demand');
    legend.append('line').attr('class', 'bw-line bw-c1 bw-thick').attr('x1', 160).attr('x2', 182);
    legend.append('text').attr('class', 'ix-label').attr('x', 188).attr('y', 4).text('Retailer\'s orders');

    var seed = 3, promo = false;
    function update() {
      var L = +leadIn.value, p = +winIn.value, B = +batchIn.value;
      var r = amplify(L, p, B, promo, seed);
      var top = Math.max(160, d3.max(r.orders) * 1.05);
      y.domain([0, top]).nice(); gy.call(d3.axisLeft(y).ticks(5));
      var line = d3.line().x(function (d, i) { return x(i + 1); }).y(function (d) { return y(d); });
      ordersPath.attr('d', line(r.orders));
      demandPath.attr('d', line(r.demand));
      promoBand.attr('opacity', promo ? 1 : 0);
      promoTag.text(promo ? 'Diwali promo' : '');
      promoBtn.textContent = promo ? 'Diwali promo: on' : 'Diwali promo: off';
      promoBtn.setAttribute('aria-pressed', promo ? 'true' : 'false');
      out('lead', L + (L === 1 ? ' week' : ' weeks'));
      out('window', p + ' weeks');
      out('batch', B === 1 ? 'every week' : 'every ' + B + ' weeks');
      out('ratio', fmt1(variance(r.orders) / variance(r.demand)));
      out('drange', fmt0(d3.min(r.demand)) + ' to ' + fmt0(d3.max(r.demand)));
      out('orange', fmt0(d3.min(r.orders)) + ' to ' + fmt0(d3.max(r.orders)));
      out('zero', fmt0(r.orders.filter(function (o) { return o === 0; }).length));
    }
    [leadIn, winIn, batchIn].forEach(function (el) { el.addEventListener('input', update); });
    promoBtn.addEventListener('click', function () { promo = !promo; update(); });
    againBtn.addEventListener('click', function () { seed += 1; update(); });
    update();
  }

  /* ---------- 4. Far or near? ----------
   * An 8 month season. Monthly forecast 1,000 units. The season's true level is uncertain:
   * level ~ 1 + spread x (normal draw), and each month adds 5% noise.
   * Far supplier: Rs 100 a unit, the whole season ordered before it starts (share x forecast each month).
   * Near supplier: Rs 130 a unit, ordered a month ahead after seeing sales so far, topping up to the
   * estimated demand plus 5%.
   * Leftover stock costs Rs 5 a unit a month to hold; whatever is left at the end is written off.
   * A unit short is a lost sale costing Rs 80 of margin.
   */
  var BASE = 1000, MONTHS = 8, C_FAR = 100, C_NEAR = 130, HOLD = 5, SHORT = 80, BUF = 1.05, SEASONS = 500;
  function season(share, spread, rand) {
    var level = Math.max(0.2, 1 + spread * normal(rand));
    var inv = 0, units = 0, spend = 0, hold = 0, short = 0, seen = 0;
    for (var t = 0; t < MONTHS; t++) {
      var D = Math.max(0, BASE * level * (1 + 0.05 * normal(rand)));
      var est = t ? seen / t / BASE : 1;
      var far = share * BASE;
      var near = Math.max(0, est * BASE * BUF - far - inv);
      units += far + near; spend += far * C_FAR + near * C_NEAR;
      var avail = inv + far + near, sold = Math.min(avail, D);
      short += D - sold; inv = avail - sold; hold += HOLD * inv; seen += D;
    }
    var writeOff = units ? inv * spend / units : 0;
    return { total: spend + hold + SHORT * short, purchase: spend - writeOff, leftover: writeOff + hold, stockout: SHORT * short };
  }
  function seasons(share, spread, seed) {
    var rand = mulberry32(seed), res = [];
    for (var i = 0; i < SEASONS; i++) { res.push(season(share, spread, rand)); }
    return res;
  }
  function farnear(root) {
    var out = outFn(root);
    var shareIn = root.querySelector('[name=share]');
    var spreadIn = root.querySelector('[name=spread]');
    var runBtn = root.querySelector('[data-action=run]');
    var lakh = function (v) { return '₹' + d3.format('.2f')(v / 1e5) + ' lakh'; };

    var H = 560;
    var svg = makeSvg(root.querySelector('.ix-chart'), H,
      'Histogram of season cost over 500 simulated seasons, a split bar of purchase, leftover and stockout costs, and average cost for every far and near split');

    // Panel A: histogram of season cost
    var A = { top: 20, bottom: 190, left: 56, right: W - 24 };
    var xa = d3.scaleLinear().range([A.left, A.right]);
    var ya = d3.scaleLinear().range([A.bottom, A.top]);
    var gxa = svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(0,' + A.bottom + ')');
    var gya = svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(' + A.left + ',0)');
    label(svg, (A.left + A.right) / 2, A.bottom + 34, 'Season cost, 500 seasons (₹ lakh)');
    label(svg, 16, (A.top + A.bottom) / 2, 'Seasons', 'middle', true);
    var barsA = svg.append('g');
    var meanLine = svg.append('line').attr('class', 'bw-mean');

    // Panel B: split bar
    var B = { top: 250, h: 26, left: 56, right: W - 24 };
    var xb = d3.scaleLinear().range([B.left, B.right]);
    var parts = [
      { key: 'purchase', name: 'Purchase', cls: 'bw-fill-0' },
      { key: 'leftover', name: 'Leftover', cls: 'bw-fill-1' },
      { key: 'stockout', name: 'Stockout', cls: 'bw-fill-2' }
    ];
    var segs = svg.selectAll('.bw-seg').data(parts).enter().append('rect')
      .attr('class', function (d) { return 'bw-seg ' + d.cls; }).attr('y', B.top).attr('height', B.h);
    var segText = svg.selectAll('.bw-segtext').data(parts).enter().append('text')
      .attr('class', 'ix-label bw-small').attr('y', B.top + B.h + 16);
    label(svg, B.left, B.top - 8, 'Average cost per season, split', 'start');

    // Panel C: average cost against the far share
    var C = { top: 340, bottom: 510, left: 56, right: W - 24 };
    var xc = d3.scaleLinear().domain([0, 1]).range([C.left, C.right]);
    var yc = d3.scaleLinear().range([C.bottom, C.top]);
    svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(0,' + C.bottom + ')').call(d3.axisBottom(xc).ticks(5, '.0%'));
    var gyc = svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(' + C.left + ',0)');
    label(svg, (C.left + C.right) / 2, C.bottom + 34, 'Share ordered from the far supplier');
    label(svg, 16, (C.top + C.bottom) / 2, 'Avg cost (₹ lakh)', 'middle', true);
    var curve = svg.append('path').attr('class', 'ix-line');
    var you = svg.append('line').attr('class', 'bw-you');
    var best = svg.append('circle').attr('class', 'ix-dot').attr('r', 7);
    var bestTag = svg.append('text').attr('class', 'ix-label bw-small').attr('text-anchor', 'middle');

    var seed = 9;
    function update() {
      var share = +shareIn.value / 100, spread = +spreadIn.value / 100;
      var res = seasons(share, spread, seed);
      var totals = res.map(function (r) { return r.total / 1e5; });

      xa.domain(d3.extent(totals)).nice();
      var bins = d3.bin().domain(xa.domain()).thresholds(xa.ticks(24))(totals);
      ya.domain([0, d3.max(bins, function (b) { return b.length; })]).nice();
      gxa.call(d3.axisBottom(xa).ticks(6));
      gya.call(d3.axisLeft(ya).ticks(4));
      var sel = barsA.selectAll('rect').data(bins);
      sel.exit().remove();
      sel.enter().append('rect').attr('class', 'ix-area').merge(sel)
        .attr('x', function (b) { return xa(b.x0) + 1; })
        .attr('width', function (b) { return Math.max(0, xa(b.x1) - xa(b.x0) - 2); })
        .attr('y', function (b) { return ya(b.length); })
        .attr('height', function (b) { return A.bottom - ya(b.length); });
      var avg = d3.mean(res, function (r) { return r.total; });
      meanLine.attr('x1', xa(avg / 1e5)).attr('x2', xa(avg / 1e5)).attr('y1', A.top).attr('y2', A.bottom);

      var means = {};
      parts.forEach(function (p) { means[p.key] = d3.mean(res, function (r) { return r[p.key]; }); });
      xb.domain([0, avg]);
      var acc = 0;
      parts.forEach(function (p) { p.x0 = acc; acc += means[p.key]; p.x1 = acc; });
      segs.attr('x', function (d) { return xb(d.x0); }).attr('width', function (d) { return Math.max(0, xb(d.x1) - xb(d.x0)); });
      segText.attr('x', function (d, i) { return i === 0 ? xb(d.x0) : (i === 1 ? (xb(d.x0) + xb(d.x1)) / 2 : xb(d.x1)); })
        .attr('text-anchor', function (d, i) { return ['start', 'middle', 'end'][i]; })
        .text(function (d) { return d.name + ' ' + pct(means[d.key] / avg); });

      // the same 500 seasons for every split, so the curve compares like with like
      var grid = d3.range(0, 1.0001, 0.05).map(function (s) {
        return { s: s, c: d3.mean(seasons(s, spread, seed), function (r) { return r.total; }) / 1e5 };
      });
      var low = d3.least(grid, function (g) { return g.c; });
      yc.domain(d3.extent(grid, function (g) { return g.c; })).nice();
      gyc.call(d3.axisLeft(yc).ticks(4));
      curve.attr('d', d3.line().x(function (g) { return xc(g.s); }).y(function (g) { return yc(g.c); })(grid));
      best.attr('cx', xc(low.s)).attr('cy', yc(low.c));
      bestTag.attr('x', xc(low.s)).attr('y', yc(low.c) - 14).text('cheapest');
      you.attr('x1', xc(share)).attr('x2', xc(share)).attr('y1', C.top).attr('y2', C.bottom);

      out('share', pct(share) + ' far, ' + pct(1 - share) + ' near');
      out('spread', pct(spread));
      out('avg', lakh(avg));
      out('p90', lakh(d3.quantile(res.map(function (r) { return r.total; }).sort(d3.ascending), 0.9)));
      out('best', pct(low.s) + ' far');
      out('run', 'seed ' + seed);
    }
    [shareIn, spreadIn].forEach(function (el) { el.addEventListener('input', update); });
    runBtn.addEventListener('click', function () { seed += 1; update(); });
    update();
  }

  function init() {
    if (!window.d3 || !window.Move37) { return; }
    var parts = {
      'bullwhip-effect-scrolly': scrolly,
      'bullwhip-effect-beergame': beergame,
      'bullwhip-effect-amplifier': amplifier,
      'bullwhip-effect-farnear': farnear
    };
    Object.keys(parts).forEach(function (name) {
      document.querySelectorAll('[data-ix="' + name + '"]').forEach(function (el) {
        // one broken figure should not stop the others
        try { parts[name](el); } catch (e) { if (window.console) { console.error(name, e); } }
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
