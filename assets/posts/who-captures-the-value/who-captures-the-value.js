/* Who captures the value? Three explorables and one scrollytelling block.
 *  1. Value stick: WTP, price, cost and WTS cut one stick into three slices.
 *  2. Five forces: each force squeezes price, cost or WTP, shrinking the firm's slice.
 *  3. Markup chain: double marginalisation with linear demand P = a - Q and maker cost c.
 * All numbers are invented and illustrative. Needs d3 and Move37 (loaded by layout: interactive).
 */
(function () {
  var fmt = d3.format(',.0f');
  var pct = d3.format('.0%');

  function makeSvg(container, w, h, label) {
    return d3.select(container).append('svg')
      .attr('viewBox', '0 0 ' + w + ' ' + h)
      .attr('role', 'img')
      .attr('aria-label', label);
  }

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  // Push label positions apart so they never sit closer than `gap` pixels.
  function dodge(ys, gap, lo, hi) {
    var order = ys.map(function (y, i) { return { y: y, i: i }; })
      .sort(function (a, b) { return a.y - b.y; });
    for (var k = 1; k < order.length; k++) {
      if (order[k].y - order[k - 1].y < gap) { order[k].y = order[k - 1].y + gap; }
    }
    var over = order.length ? order[order.length - 1].y - hi : 0;
    if (over > 0) { order.forEach(function (o) { o.y -= over; }); }
    if (order.length && order[0].y < lo) {
      var under = lo - order[0].y;
      order.forEach(function (o) { o.y += under; });
    }
    var out = [];
    order.forEach(function (o) { out[o.i] = o.y; });
    return out;
  }

  /* A reusable value stick drawn into a <g>.
   * opts: x, width, y (scale), unit, leftLabels (bool), short (bool) */
  function Stick(g, opts) {
    var x = opts.x, w = opts.width, y = opts.y, unit = opts.unit || '';
    var ghost = g.append('rect').attr('class', 'wcv-ghost').attr('x', x - 4).attr('width', w + 8)
      .attr('y', y(0)).attr('height', 0);
    var keys = ['customer', 'firm', 'supplier'];
    var names = opts.short ?
      { customer: 'Delight', firm: 'Margin', supplier: 'Supplier' } :
      { customer: 'Customer delight', firm: 'Firm margin', supplier: 'Supplier surplus' };
    var rects = {}, rightLabels = {};
    keys.forEach(function (k) {
      rects[k] = g.append('rect').attr('class', 'wcv-slice wcv-slice--' + k)
        .attr('x', x).attr('width', w).attr('y', y(0)).attr('height', 0);
      rightLabels[k] = g.append('text').attr('class', 'ix-label wcv-small')
        .attr('x', x + w + 12).attr('y', y(0)).attr('dominant-baseline', 'middle');
    });
    var levels = ['wtp', 'price', 'cost', 'wts'];
    var levelNames = { wtp: 'WTP', price: 'Price', cost: 'Cost', wts: 'WTS' };
    var ticks = {}, leftLabels = {};
    levels.forEach(function (k) {
      ticks[k] = g.append('line').attr('class', 'wcv-tick')
        .attr('x1', x - 8).attr('x2', x).attr('y1', y(0)).attr('y2', y(0));
      if (opts.leftLabels) {
        leftLabels[k] = g.append('text').attr('class', 'ix-label wcv-small')
          .attr('x', x - 12).attr('y', y(0)).attr('text-anchor', 'end').attr('dominant-baseline', 'middle');
      }
    });

    function update(v, ms, unitNow) {
      if (unitNow != null) { unit = unitNow; }
      var t = d3.transition().duration(ms == null ? 500 : ms);
      var total = Math.max(v.wtp - v.wts, 0);
      var seg = {
        customer: [v.price, v.wtp],
        firm: [v.cost, v.price],
        supplier: [v.wts, v.cost]
      };
      ghost.transition(t).attr('y', y(v.wtp) - 4).attr('height', Math.max(y(v.wts) - y(v.wtp) + 8, 0));
      var mids = keys.map(function (k) { return y((seg[k][0] + seg[k][1]) / 2); });
      var placed = dodge(mids, 16, y.range()[1], y.range()[0]);
      keys.forEach(function (k, i) {
        var lo = seg[k][0], hi = seg[k][1], size = hi - lo;
        rects[k].transition(t).attr('y', y(hi)).attr('height', Math.max(y(lo) - y(hi), 0));
        var share = total > 0 ? ' (' + pct(size / total) + ')' : '';
        rightLabels[k].transition(t).attr('y', placed[i])
          .text(names[k] + ' ' + unit + fmt(size) + share);
      });
      var lys = dodge(levels.map(function (k) { return y(v[k]); }), 15, y.range()[1], y.range()[0]);
      levels.forEach(function (k, i) {
        ticks[k].transition(t).attr('y1', y(v[k])).attr('y2', y(v[k]));
        if (leftLabels[k]) {
          leftLabels[k].transition(t).attr('y', lys[i]).text(levelNames[k] + ' ' + unit + fmt(v[k]));
        }
      });
    }
    return { update: update };
  }

  function yAxis(svg, y, left, label, h, top, bottom) {
    svg.append('g').attr('class', 'ix-axis')
      .attr('transform', 'translate(' + left + ',0)')
      .call(d3.axisLeft(y).ticks(5));
    svg.append('text').attr('class', 'ix-label wcv-small')
      .attr('transform', 'rotate(-90)')
      .attr('x', -(top + h - bottom) / 2).attr('y', 14)
      .attr('text-anchor', 'middle').text(label);
  }

  /* ---------- Scrolly: chai, raise price, airline, cost leader, differentiator ---------- */
  var SCROLLY_STATES = [
    { title: 'My cutting chai (₹)', unit: '₹', v: { wtp: 40, price: 15, cost: 6, wts: 4 } },
    { title: 'Same chai, price raised to ₹25', unit: '₹', v: { wtp: 40, price: 25, cost: 6, wts: 4 } },
    { title: 'A typical airline seat (index)', unit: '', v: { wtp: 70, price: 60, cost: 54, wts: 40 } },
    { title: 'Cost leader, Southwest style (index)', unit: '', v: { wtp: 65, price: 52, cost: 36, wts: 24 } },
    { title: 'Differentiator, Ducati style (index)', unit: '', v: { wtp: 100, price: 82, cost: 62, wts: 46 } }
  ];

  function scrolly(root) {
    var W = 560, H = 440, M = { top: 50, bottom: 20 };
    var svg = makeSvg(root.querySelector('.ix-scrolly__graphic .ix-chart'), W, H,
      'A value stick cut into customer delight, firm margin and supplier surplus, changing as you scroll');
    var y = d3.scaleLinear().domain([0, 100]).range([H - M.bottom, M.top]);
    var title = svg.append('text').attr('class', 'ix-label wcv-title')
      .attr('x', W / 2).attr('y', 22).attr('text-anchor', 'middle');
    var total = svg.append('text').attr('class', 'ix-label wcv-small')
      .attr('x', W / 2).attr('y', 40).attr('text-anchor', 'middle');
    var stick = new Stick(svg.append('g'), { x: 190, width: 70, y: y, leftLabels: true, unit: '' });
    var current = null;
    Move37.scrolly(root, function (i) {
      var s = SCROLLY_STATES[i] || SCROLLY_STATES[0];
      if (current === i) { return; }
      current = i;
      title.text(s.title);
      total.text('Total value created ' + s.unit + fmt(s.v.wtp - s.v.wts));
      stick.update(s.v, 700, s.unit);
    });
  }

  /* ---------- Explorable 1: build a value stick ---------- */
  var STICK_START = { wtp: 80, price: 60, cost: 40, wts: 25 };

  function explorableStick(root) {
    var W = 560, H = 380, M = { top: 20, bottom: 20 };
    var inputs = {};
    ['wtp', 'price', 'cost', 'wts'].forEach(function (k) { inputs[k] = root.querySelector('[name=' + k + ']'); });
    var out = function (k) { return root.querySelector('[data-out=' + k + ']'); };
    var svg = makeSvg(root.querySelector('.ix-chart'), W, H,
      'Your value stick: willingness to pay, price, cost and willingness to sell');
    var y = d3.scaleLinear().domain([0, 100]).range([H - M.bottom, M.top]);
    var stick = new Stick(svg.append('g'), { x: 190, width: 70, y: y, leftLabels: true, unit: '₹' });
    var startTotal = STICK_START.wtp - STICK_START.wts;
    var lastMove = '';

    function values() {
      return { wtp: +inputs.wtp.value, price: +inputs.price.value, cost: +inputs.cost.value, wts: +inputs.wts.value };
    }
    function set(v) { Object.keys(v).forEach(function (k) { inputs[k].value = v[k]; }); }

    // Keep the order WTP >= price >= cost >= WTS by clamping the lever that moved.
    function enforce(changed) {
      var v = values();
      if (changed === 'wtp') { v.wtp = Math.max(v.wtp, v.price); }
      if (changed === 'price') { v.price = clamp(v.price, v.cost, v.wtp); }
      if (changed === 'cost') { v.cost = clamp(v.cost, v.wts, v.price); }
      if (changed === 'wts') { v.wts = Math.min(v.wts, v.cost); }
      set(v);
    }

    function update(ms) {
      var v = values();
      var total = v.wtp - v.wts;
      stick.update(v, ms);
      out('delight').textContent = '₹' + fmt(v.wtp - v.price);
      out('margin').textContent = '₹' + fmt(v.price - v.cost);
      out('supplier').textContent = '₹' + fmt(v.cost - v.wts);
      out('total').textContent = '₹' + fmt(total);
      var diff = total - startTotal;
      var msg = diff === 0 ? 'The stick is the same length as where you started: value only moved between slices.' :
        'The stick is ₹' + fmt(Math.abs(diff)) + (diff > 0 ? ' longer' : ' shorter') + ' than where you started.';
      if (lastMove === 'raise-price') { msg = 'Raising price made no new value. ' + msg; }
      out('verdict').textContent = msg + ' Illustrative numbers, ₹ per unit.';
    }

    Object.keys(inputs).forEach(function (k) {
      inputs[k].addEventListener('input', function () { lastMove = ''; enforce(k); update(0); });
    });

    root.querySelectorAll('[data-move]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var v = values(), m = btn.getAttribute('data-move');
        if (m === 'cost-leader') { v.cost = Math.max(0, v.cost - 10); v.wts = Math.max(0, v.wts - 10); v.price = Math.max(v.cost, v.price); }
        if (m === 'differentiator') { v.wtp = Math.min(100, v.wtp + 10); }
        if (m === 'raise-price') { v.price = Math.min(v.wtp, v.price + 10); }
        if (m === 'reset') { v = Object.assign({}, STICK_START); }
        lastMove = m;
        set(v);
        update(700);
      });
    });
    update(0);
  }

  /* ---------- Explorable 2: five forces ---------- */
  // Baseline stick when every force is weak (index numbers).
  var BASE = { wtp: 100, price: 80, cost: 40, wts: 20 };
  var PRESETS = {
    concentrate: { buyers: 2, suppliers: 1, substitutes: 2, entry: 1, rivalry: 2 },
    bottler: { buyers: 4, suppliers: 4, substitutes: 3, entry: 2, rivalry: 4 },
    weak: { buyers: 1, suppliers: 1, substitutes: 1, entry: 1, rivalry: 1 }
  };

  // Each force strength s in 1..5 becomes k in 0..1, then applies a percentage squeeze.
  function forcesModel(f) {
    var k = function (s) { return (s - 1) / 4; };
    var wtp = BASE.wtp - 30 * k(f.substitutes);
    var ceiling = Math.min(BASE.price, wtp);
    var squeeze = (1 - 0.3 * k(f.buyers)) * (1 - 0.3 * k(f.rivalry)) * (1 - 0.25 * k(f.entry));
    var price = BASE.cost + (ceiling - BASE.cost) * squeeze;
    var cost = BASE.cost + 0.35 * k(f.suppliers) * (price - BASE.cost);
    return { wtp: wtp, price: price, cost: cost, wts: BASE.wts };
  }

  function explorableForces(root) {
    var W = 640, H = 380, M = { top: 40, bottom: 20, left: 50 };
    var names = ['buyers', 'suppliers', 'substitutes', 'entry', 'rivalry'];
    var inputs = {};
    names.forEach(function (k) { inputs[k] = root.querySelector('[name=' + k + ']'); });
    var out = function (k) { return root.querySelector('[data-out=' + k + ']'); };
    var svg = makeSvg(root.querySelector('.ix-chart'), W, H,
      'Two value sticks: one with every force weak, one with the forces you set');
    var y = d3.scaleLinear().domain([0, 100]).range([H - M.bottom, M.top]);
    yAxis(svg, y, M.left, 'Value per unit (index)', H, M.top, M.bottom);
    svg.append('text').attr('class', 'ix-label wcv-title').attr('x', 135).attr('y', 20)
      .attr('text-anchor', 'middle').text('All forces weak');
    svg.append('text').attr('class', 'ix-label wcv-title').attr('x', 415).attr('y', 20)
      .attr('text-anchor', 'middle').text('Your industry');
    var base = new Stick(svg.append('g'), { x: 105, width: 60, y: y, short: true });
    var yours = new Stick(svg.append('g'), { x: 385, width: 60, y: y, short: true });
    base.update(BASE, 0);
    var baseMargin = BASE.price - BASE.cost;

    function update(ms) {
      var f = {};
      names.forEach(function (k) { f[k] = +inputs[k].value; });
      var v = forcesModel(f);
      yours.update(v, ms);
      out('price').textContent = fmt(v.price);
      out('cost').textContent = fmt(v.cost);
      out('margin').textContent = fmt(v.price - v.cost);
      out('kept').textContent = pct((v.price - v.cost) / baseMargin);
    }

    names.forEach(function (k) { inputs[k].addEventListener('input', function () { update(0); }); });
    root.querySelectorAll('[data-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var p = PRESETS[btn.getAttribute('data-preset')];
        names.forEach(function (k) { inputs[k].value = p[k]; });
        update(700);
      });
    });
    update(0);
  }

  /* ---------- Explorable 3: the markup chain ---------- */
  // Linear demand P = a - Q, maker's cost c.
  function chainModel(a, c, mode) {
    var r = {};
    if (mode === 'separate') {
      r.w = (a + c) / 2;            // maker's wholesale price
      r.P = (3 * a + c) / 4;        // retailer adds its own markup
      r.Q = (a - c) / 4;
      r.maker = (r.w - c) * r.Q;    // (a-c)^2 / 8
      r.retailer = (r.P - r.w) * r.Q; // (a-c)^2 / 16
    } else {
      r.P = (a + c) / 2;
      r.Q = (a - c) / 2;
      var chain = (r.P - c) * r.Q;  // (a-c)^2 / 4
      if (mode === 'integrated') {
        r.w = r.P; r.maker = chain; r.retailer = 0;
      } else {
        // Maker supplies at cost and charges a fixed fee. Fee leaves the retailer what it earned as a separate firm.
        var fee = chain - (a - c) * (a - c) / 16;
        r.w = c; r.fee = fee; r.maker = fee; r.retailer = chain - fee;
      }
    }
    r.chain = r.maker + r.retailer;
    r.cs = r.Q * r.Q / 2;
    return r;
  }

  function explorableChain(root) {
    var W = 640, H = 400, M = { top: 20, right: 20, bottom: 48, left: 56 };
    var aIn = root.querySelector('[name=a]'), cIn = root.querySelector('[name=c]');
    var out = function (k) { return root.querySelector('[data-out=' + k + ']'); };
    var mode = 'separate';
    var svg = makeSvg(root.querySelector('.ix-chart'), W, H,
      'Demand diagram showing shop price, units sold, each firm\'s profit and shoppers\' surplus');
    var x = d3.scaleLinear().range([M.left, W - M.right]);
    var y = d3.scaleLinear().range([H - M.bottom, M.top]);
    var gx = svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(0,' + (H - M.bottom) + ')');
    var gy = svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(' + M.left + ',0)');
    svg.append('text').attr('class', 'ix-label').attr('x', (M.left + W - M.right) / 2).attr('y', H - 8)
      .attr('text-anchor', 'middle').text('Units sold (Q)');
    svg.append('text').attr('class', 'ix-label').attr('transform', 'rotate(-90)')
      .attr('x', -(M.top + H - M.bottom) / 2).attr('y', 16).attr('text-anchor', 'middle').text('Price');

    var cs = svg.append('path').attr('class', 'wcv-slice wcv-slice--customer wcv-soft');
    var lost = svg.append('path').attr('class', 'wcv-slice--lost');
    var makerR = svg.append('rect').attr('class', 'wcv-slice wcv-slice--supplier');
    var retailR = svg.append('rect').attr('class', 'wcv-slice wcv-slice--firm wcv-soft');
    var demand = svg.append('line').attr('class', 'ix-line');
    var mc = svg.append('line').attr('class', 'wcv-mc');
    var dot = svg.append('circle').attr('class', 'ix-dot').attr('r', 7);
    var tMaker = svg.append('text').attr('class', 'ix-label wcv-small').attr('text-anchor', 'middle').attr('dominant-baseline', 'middle');
    var tRetail = svg.append('text').attr('class', 'ix-label wcv-small').attr('text-anchor', 'middle').attr('dominant-baseline', 'middle');
    var tCs = svg.append('text').attr('class', 'ix-label wcv-small');
    var tLost = svg.append('text').attr('class', 'ix-label wcv-small');
    var tMc = svg.append('text').attr('class', 'ix-label wcv-small').attr('text-anchor', 'end');

    function update() {
      var a = +aIn.value, c = Math.min(+cIn.value, a - 10);
      cIn.value = c;
      var r = chainModel(a, c, mode);
      x.domain([0, a]); y.domain([0, a]);
      gx.call(d3.axisBottom(x).ticks(6));
      gy.call(d3.axisLeft(y).ticks(5));

      demand.attr('x1', x(0)).attr('y1', y(a)).attr('x2', x(a)).attr('y2', y(0));
      mc.attr('x1', x(0)).attr('y1', y(c)).attr('x2', x(a)).attr('y2', y(c));
      tMc.attr('x', x(a) - 4).attr('y', y(c) - 6).text('Maker\'s cost ' + fmt(c));
      cs.attr('d', 'M' + x(0) + ',' + y(a) + 'L' + x(0) + ',' + y(r.P) + 'L' + x(r.Q) + ',' + y(r.P) + 'Z');
      tCs.attr('x', x(0) + 8).attr('y', y((a + r.P) / 2) + 4).text('Shoppers\' surplus');
      var qEff = a - c;
      lost.attr('d', 'M' + x(r.Q) + ',' + y(r.P) + 'L' + x(r.Q) + ',' + y(c) + 'L' + x(qEff) + ',' + y(c) + 'Z');
      tLost.attr('x', x(r.Q) + 6).attr('y', y(c) - 22).text(mode === 'separate' ? 'Lost sales' : '');

      // Maker's slice sits at the bottom of the profit box, the retailer's on top.
      var split = mode === 'separate' ? r.w : (mode === 'fee' ? c + r.fee / r.Q : r.P);
      makerR.attr('x', x(0)).attr('width', x(r.Q) - x(0)).attr('y', y(split)).attr('height', y(c) - y(split));
      retailR.attr('x', x(0)).attr('width', x(r.Q) - x(0)).attr('y', y(r.P)).attr('height', y(split) - y(r.P));
      var makerName = mode === 'integrated' ? 'Integrated firm ' : (mode === 'fee' ? 'Maker (fixed fee) ' : 'Maker ');
      tMaker.attr('x', (x(0) + x(r.Q)) / 2).attr('y', (y(split) + y(c)) / 2).text(makerName + fmt(r.maker));
      tRetail.attr('x', (x(0) + x(r.Q)) / 2).attr('y', (y(r.P) + y(split)) / 2)
        .text(mode === 'integrated' ? '' : 'Retailer ' + fmt(r.retailer));
      dot.attr('cx', x(r.Q)).attr('cy', y(r.P));

      out('price').textContent = fmt(r.P);
      out('qty').textContent = fmt(r.Q);
      out('maker').textContent = fmt(r.maker);
      out('retailer').textContent = fmt(r.retailer);
      out('chain').textContent = fmt(r.chain);
      out('cs').textContent = fmt(r.cs);
      out('formula').textContent = mode === 'separate' ?
        'Two markups: price = (3a + c) / 4 = ' + fmt(r.P) + '.' :
        'One markup: price = (a + c) / 2 = ' + fmt(r.P) + '.';
    }

    aIn.addEventListener('input', update);
    cIn.addEventListener('input', update);
    root.querySelectorAll('[data-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        mode = btn.getAttribute('data-mode');
        root.querySelectorAll('[data-mode]').forEach(function (b) {
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        });
        update();
      });
    });
    update();
  }

  function init() {
    if (!window.d3 || !window.Move37) { return; }
    document.querySelectorAll('[data-ix=who-captures-the-value-scrolly]').forEach(scrolly);
    document.querySelectorAll('[data-ix=who-captures-the-value-stick]').forEach(explorableStick);
    document.querySelectorAll('[data-ix=who-captures-the-value-forces]').forEach(explorableForces);
    document.querySelectorAll('[data-ix=who-captures-the-value-chain]').forEach(explorableChain);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
