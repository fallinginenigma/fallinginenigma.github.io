/* Your brain's pricing bugs.
 * 1. Prospect theory value curve: v(x) = x^a for gains, -lambda * (-x)^a for losses.
 * 2. Scrolly: the jam study as 100 imaginary shoppers at a 24-jam and a 6-jam table.
 * 3. Golconda Gym pricing lab: naive, sophisticated and steady members choose a plan
 *    at sign-up (beta-delta model), and the gym earns from the visits they never make.
 *    Plus a short "Which customer are you?" quiz. Quiz answers live only in this page's
 *    memory: nothing is stored, logged or sent anywhere.
 * All numbers are invented and illustrative. Needs d3 and Move37 (layout: interactive).
 */
(function () {
  var W = 640;
  var fmt = d3.format(',.0f');
  var fmt1 = d3.format('.1f');
  var fmt2 = d3.format('.2f');

  function makeSvg(container, w, h, label) {
    return d3.select(container).append('svg')
      .attr('viewBox', '0 0 ' + w + ' ' + h)
      .attr('role', 'img')
      .attr('aria-label', label);
  }
  function money(v) { return (v < 0 ? '−₹' : '₹') + fmt(Math.abs(v)); }
  function signed(v) { return (v < 0 ? '−' : '+') + fmt1(Math.abs(v)); }

  /* ---------- 1. Feel the curve ---------- */
  function value(x, lambda, alpha) {
    return x >= 0 ? Math.pow(x, alpha) : -lambda * Math.pow(-x, alpha);
  }

  var PAIRS = {
    surcharge: {
      a: { name: '₹20 card surcharge', parts: [-20] },
      b: { name: '₹20 cash discount', parts: [20] }
    },
    gains: {
      a: { name: 'Win ₹75 at once', parts: [75] },
      b: { name: 'Win ₹50, then ₹25', parts: [50, 25] }
    },
    losses: {
      a: { name: 'Lose ₹75 at once', parts: [-75] },
      b: { name: 'Lose ₹50, then ₹25', parts: [-50, -25] }
    }
  };

  function curve(root) {
    var inp = function (n) { return root.querySelector('[name=' + n + ']'); };
    var out = function (k) { return root.querySelector('[data-out=' + k + ']'); };
    var pairKey = 'surcharge';
    var H = 440, M = { top: 20, right: 24, bottom: 150, left: 64 };
    var svg = makeSvg(root.querySelector('.ix-chart'), W, H,
      'Prospect theory value curve with two framings of the same money marked on it, and bars showing how each feels');

    var x = d3.scaleLinear().domain([-100, 100]).range([M.left, W - M.right]);
    var y = d3.scaleLinear().range([H - M.bottom, M.top]);
    var xAxisY = H - M.bottom;
    svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(0,' + xAxisY + ')')
      .call(d3.axisBottom(x).ticks(8).tickFormat(function (v) { return money(v); }));
    var yAxis = svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(' + M.left + ',0)');
    svg.append('text').attr('class', 'ix-label').attr('x', (M.left + W - M.right) / 2).attr('y', xAxisY + 36)
      .attr('text-anchor', 'middle').text('Gain or loss from where you started');
    svg.append('text').attr('class', 'ix-label').attr('transform', 'rotate(-90)')
      .attr('x', -(M.top + xAxisY) / 2).attr('y', 16).attr('text-anchor', 'middle').text('How it feels');
    var zeroH = svg.append('line').attr('class', 'bb-zero');
    svg.append('line').attr('class', 'bb-zero').attr('x1', x(0)).attr('x2', x(0)).attr('y1', M.top).attr('y2', xAxisY);
    var path = svg.append('path').attr('class', 'ix-line');
    var dotsG = svg.append('g');

    /* feeling bars */
    var fx = d3.scaleLinear().range([M.left + 150, W - M.right]);
    var fy = d3.scaleBand().domain(['a', 'b']).range([H - 90, H - 10]).padding(0.3);
    var fZero = svg.append('line').attr('class', 'bb-zero').attr('y1', H - 92).attr('y2', H - 8);
    var fLabels = svg.selectAll('.bb-flabel').data(['a', 'b']).enter().append('text').attr('class', 'ix-label bb-flabel')
      .attr('x', M.left + 142).attr('y', function (d) { return fy(d) + fy.bandwidth() / 2 + 4; }).attr('text-anchor', 'end');
    var fBars = svg.selectAll('.bb-fbar').data(['a', 'b']).enter().append('rect')
      .attr('class', function (d) { return 'bb-fbar bb-fbar--' + d; })
      .attr('y', function (d) { return fy(d); }).attr('height', fy.bandwidth());

    function feel(opt, lambda, alpha) {
      return d3.sum(opt.parts, function (p) { return value(p, lambda, alpha); });
    }

    function update() {
      var lambda = +inp('lambda').value, alpha = +inp('alpha').value;
      var pair = PAIRS[pairKey];
      var lo = value(-100, lambda, alpha), hi = value(100, lambda, alpha);
      y.domain([lo, hi]).nice();
      yAxis.call(d3.axisLeft(y).ticks(6));
      zeroH.attr('x1', M.left).attr('x2', W - M.right).attr('y1', y(0)).attr('y2', y(0));
      var xs = d3.range(-100, 100.5, 1);
      path.attr('d', d3.line().x(function (v) { return x(v); }).y(function (v) { return y(value(v, lambda, alpha)); })(xs));

      var pts = [];
      ['a', 'b'].forEach(function (k) {
        pair[k].parts.forEach(function (p) { pts.push({ k: k, x: p }); });
      });
      var dots = dotsG.selectAll('circle').data(pts);
      dots.exit().remove();
      dots.enter().append('circle').attr('r', 7).merge(dots)
        .attr('class', function (d) { return d.k === 'a' ? 'bb-dot bb-dot--a' : 'bb-dot bb-dot--b'; })
        .attr('cx', function (d) { return x(d.x); }).attr('cy', function (d) { return y(value(d.x, lambda, alpha)); });

      var fa = feel(pair.a, lambda, alpha), fb = feel(pair.b, lambda, alpha);
      var m = Math.max(Math.abs(fa), Math.abs(fb), 1);
      fx.domain([-m, m]);
      fZero.attr('x1', fx(0)).attr('x2', fx(0));
      var f = { a: fa, b: fb };
      fLabels.text(function (d) { return pair[d].name; });
      fBars.attr('x', function (d) { return fx(Math.min(0, f[d])); })
        .attr('width', function (d) { return Math.abs(fx(f[d]) - fx(0)); });

      out('lambda').textContent = fmt1(lambda);
      out('alpha').textContent = fmt2(alpha);
      out('nameA').textContent = pair.a.name;
      out('nameB').textContent = pair.b.name;
      out('feelA').textContent = signed(fa);
      out('feelB').textContent = signed(fb);
      var v;
      if (pairKey === 'surcharge') {
        v = 'The surcharge hurts ' + fmt1(Math.abs(fa) / fb) + ' times as much as the discount pleases, for the same ₹20.';
      } else if (pairKey === 'gains') {
        v = alpha < 1 ? 'Split into two wins, the same ₹75 feels ' + d3.format('.0%')(fb / fa - 1) + ' better. Split gains.'
          : 'With α = 1 the curve is straight, so splitting makes no difference.';
      } else {
        v = alpha < 1 ? 'Split into two losses, the same ₹75 hurts ' + d3.format('.0%')(fb / fa - 1) + ' more. Bundle losses.'
          : 'With α = 1 the curve is straight, so bundling makes no difference.';
      }
      out('verdict').textContent = v;
    }

    inp('lambda').addEventListener('input', update);
    inp('alpha').addEventListener('input', update);
    root.querySelectorAll('[data-pair]').forEach(function (b) {
      b.addEventListener('click', function () {
        pairKey = b.getAttribute('data-pair');
        root.querySelectorAll('[data-pair]').forEach(function (o) { o.classList.toggle('is-on', o === b); o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
        update();
      });
    });
    root.querySelector('[data-pair=surcharge]').classList.add('is-on');
    update();
  }

  /* ---------- 2. Scrolly: the jam tables ---------- */
  function jam(root) {
    var H = 400;
    var svg = makeSvg(root.querySelector('.ix-scrolly__graphic .ix-chart'), W, H,
      'Two grids of 100 shoppers each, showing how many stop and how many buy at a 24-jam and a 6-jam table');
    var tables = [
      { key: 'big', title: '24 jams', stop: 60, buy: 2, x0: 20 },
      { key: 'small', title: '6 jams', stop: 40, buy: 12, x0: 340 }
    ];
    var cell = 26;
    var groups = svg.selectAll('.bb-table').data(tables).enter().append('g').attr('class', 'bb-table')
      .attr('transform', function (d) { return 'translate(' + d.x0 + ',50)'; });
    groups.append('text').attr('class', 'ix-label bb-ttitle').attr('x', 5 * cell).attr('y', -20)
      .attr('text-anchor', 'middle').text(function (d) { return d.title; });
    groups.each(function (t) {
      d3.select(this).selectAll('circle').data(d3.range(100)).enter().append('circle')
        .attr('class', 'bb-shopper')
        .attr('r', 9)
        .attr('cx', function (i) { return (i % 10) * cell + cell / 2; })
        .attr('cy', function (i) { return Math.floor(i / 10) * cell + cell / 2; });
    });
    var counts = groups.append('text').attr('class', 'ix-label bb-count').attr('x', 5 * cell).attr('y', 10 * cell + 30)
      .attr('text-anchor', 'middle');

    // what each table shows at each step: 0 hidden, 1 walking past, 2 stops shown, 3 buys shown
    var states = [
      { big: 1, small: 0 },
      { big: 2, small: 0 },
      { big: 3, small: 0 },
      { big: 3, small: 2 },
      { big: 3, small: 3 }
    ];

    Move37.scrolly(root, function (i) {
      var s = states[i] || states[0];
      groups.each(function (t) {
        var level = s[t.key];
        var g = d3.select(this);
        g.transition().duration(500).style('opacity', level === 0 ? 0.15 : 1);
        g.selectAll('circle').attr('class', function (k) {
          if (level >= 3 && k < t.buy) { return 'bb-shopper is-buy'; }
          if (level >= 2 && k < t.stop) { return 'bb-shopper is-stop'; }
          return 'bb-shopper';
        });
      });
      counts.text(function (t) {
        var level = s[t.key];
        if (level === 0) { return ''; }
        if (level === 1) { return '100 walk past'; }
        if (level === 2) { return t.stop + ' stop to taste'; }
        return t.stop + ' stop, ' + t.buy + ' buy';
      });
    });
  }

  /* ---------- 3. The Golconda Gym pricing lab ---------- */
  var VALUE_PER_VISIT = 600;   // what a visit is worth to a member (₹)
  var COST_PER_VISIT = 100;    // what a visit costs the gym to serve (₹)
  var TYPES = [
    { key: 'naive', name: 'Naive', beta: 0.4, plansAs: 1 },
    { key: 'soph', name: 'Sophisticated', beta: 0.4, plansAs: 0.4 },
    { key: 'steady', name: 'Steady', beta: 1, plansAs: 1 }
  ];
  function visitsPerYear(beta) { return 12 * 10 * beta; }

  function choose(type, fee, price) {
    var expected = visitsPerYear(type.plansAs);
    var actual = visitsPerYear(type.beta);
    var flat = expected * VALUE_PER_VISIT - fee;
    var pay = expected * (VALUE_PER_VISIT - price);
    var plan = 'none';
    if (flat > 0 || pay > 0) { plan = flat >= pay ? 'flat' : 'visit'; }
    var paid = plan === 'flat' ? fee : plan === 'visit' ? actual * price : 0;
    var profit = plan === 'none' ? 0 : paid - actual * COST_PER_VISIT;
    return { plan: plan, expected: expected, actual: actual, paid: paid, profit: profit,
      perVisit: actual > 0 ? paid / actual : 0 };
  }

  function gym(root) {
    var inp = function (n) { return root.querySelector('[name=' + n + ']'); };
    var out = function (k) { return root.querySelector('[data-out=' + k + ']'); };
    var H = 360, M = { top: 40, right: 24, bottom: 56, left: 80 };
    var svg = makeSvg(root.querySelector('.ix-chart'), W, H,
      'Annual gym profit per member for naive, sophisticated and steady customers, coloured by the plan each picks');
    var x = d3.scaleBand().domain(TYPES.map(function (t) { return t.key; })).range([M.left, W - M.right]).padding(0.35);
    var y = d3.scaleLinear().range([H - M.bottom, M.top]);
    var yAxis = svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(' + M.left + ',0)');
    svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(0,' + (H - M.bottom) + ')')
      .call(d3.axisBottom(x).tickFormat(function (k) {
        return TYPES.filter(function (t) { return t.key === k; })[0].name;
      }));
    svg.append('text').attr('class', 'ix-label').attr('transform', 'rotate(-90)')
      .attr('x', -(M.top + H - M.bottom) / 2).attr('y', 16).attr('text-anchor', 'middle').text('Gym profit per member a year');
    var zero = svg.append('line').attr('class', 'bb-zero');
    var bars = svg.selectAll('.bb-gbar').data(TYPES).enter().append('rect')
      .attr('x', function (t) { return x(t.key); }).attr('width', x.bandwidth());
    var labels = svg.selectAll('.bb-glabel').data(TYPES).enter().append('text').attr('class', 'ix-label bb-glabel')
      .attr('x', function (t) { return x(t.key) + x.bandwidth() / 2; }).attr('text-anchor', 'middle');
    var sub = svg.selectAll('.bb-gsub').data(TYPES).enter().append('text').attr('class', 'bb-note bb-gsub')
      .attr('x', function (t) { return x(t.key) + x.bandwidth() / 2; }).attr('text-anchor', 'middle');
    var legend = svg.append('g').attr('transform', 'translate(' + M.left + ',14)');
    [['flat', 'Annual plan'], ['visit', 'Pay per visit'], ['none', 'Stays away']].forEach(function (l, i) {
      legend.append('rect').attr('class', 'bb-plan--' + l[0]).attr('x', i * 150).attr('y', -10).attr('width', 12).attr('height', 12);
      legend.append('text').attr('class', 'bb-note').attr('x', i * 150 + 18).attr('y', 0).text(l[1]);
    });

    function update() {
      var fee = +inp('fee').value, price = +inp('visit').value;
      var w = { naive: +inp('naive').value, soph: +inp('soph').value, steady: +inp('steady').value };
      var total = w.naive + w.soph + w.steady;
      var share = {};
      TYPES.forEach(function (t) { share[t.key] = total > 0 ? w[t.key] / total : 1 / 3; });
      var res = TYPES.map(function (t) { return choose(t, fee, price); });

      var lo = Math.min(0, d3.min(res, function (r) { return r.profit; }));
      var hi = Math.max(1000, d3.max(res, function (r) { return r.profit; }));
      y.domain([lo, hi]).nice();
      yAxis.call(d3.axisLeft(y).ticks(6).tickFormat(function (v) { return money(v); }));
      zero.attr('x1', M.left).attr('x2', W - M.right).attr('y1', y(0)).attr('y2', y(0));

      bars.data(res).attr('class', function (r) { return 'bb-gbar bb-plan--' + r.plan; })
        .attr('y', function (r) { return y(Math.max(0, r.profit)); })
        .attr('height', function (r) { return Math.max(1, Math.abs(y(r.profit) - y(0))); });
      labels.data(res).attr('y', function (r) { return y(Math.max(0, r.profit)) - 22; })
        .text(function (r) { return r.plan === 'none' ? 'stays away' : money(r.profit); });
      sub.data(res).attr('y', function (r) { return y(Math.max(0, r.profit)) - 8; })
        .text(function (r) {
          if (r.plan === 'none') { return ''; }
          return fmt(r.actual / 12) + ' visits/mo, ' + money(r.perVisit) + ' each';
        });

      var profit = 0, flatShare = 0;
      res.forEach(function (r, i) {
        var n = 100 * share[TYPES[i].key];
        profit += n * r.profit;
        if (r.plan === 'flat') { flatShare += share[TYPES[i].key]; }
      });
      out('fee').textContent = money(fee);
      out('visit').textContent = money(price);
      out('mix').textContent = TYPES.map(function (t) { return d3.format('.0%')(share[t.key]) + ' ' + t.name.toLowerCase(); }).join(', ');
      out('profit').textContent = money(profit);
      out('flatShare').textContent = d3.format('.0%')(flatShare);

      var nv = res[0];
      var note;
      if (nv.plan === 'flat') {
        note = 'Naive members expected ' + fmt(nv.expected / 12) + ' visits a month and make ' + fmt(nv.actual / 12) +
          ', so they pay ' + money(nv.perVisit) + ' per real visit against ' + money(price) + ' pay as you go' +
          (nv.perVisit > price ? '. The gap is the gym\'s reward for their optimism.' : '. At these prices the annual plan is still fair to them.');
      } else if (nv.plan === 'visit') {
        note = 'At these prices even naive members pay per visit, so the gym only earns on visits that happen.';
      } else {
        note = 'At these prices naive members stay away.';
      }
      out('naiveNote').textContent = note;
    }

    ['fee', 'visit', 'naive', 'soph', 'steady'].forEach(function (n) { inp(n).addEventListener('input', update); });
    update();
  }

  /* ---------- Quiz: which customer are you? ---------- */
  // Answers are read from the radio buttons when asked and kept nowhere else.
  function quiz(root) {
    var result = root.querySelector('[data-out=quiz]');
    function picked(name) {
      var el = root.querySelector('input[name=' + name + ']:checked');
      return el ? el.value : null;
    }
    root.querySelector('[data-action=quiz-show]').addEventListener('click', function () {
      var plan = picked('bbq-plan'), went = picked('bbq-went'), commit = picked('bbq-commit');
      if (!plan || !went || !commit) { result.textContent = 'Answer all three questions first.'; return; }
      plan = +plan; went = +went;
      var text;
      if (plan > went) {
        text = 'Naive, like most of us. You plan like a steady member and go like a busy one. ' +
          (commit === 'yes' ? 'You also know it, which is the first step to sophisticated: a plan that rewards showing up may suit you better than a flat fee.'
            : 'The annual plan is priced for you. Pay per visit for a few months and see what you really use.');
      } else if (went >= 3) {
        text = 'Steady. You go as often as you plan, so the annual plan is a good deal for you.';
      } else {
        text = 'Sophisticated. You know how often you go, so you can pick the plan that fits your real visits.' +
          (commit === 'yes' ? ' And you are happy to use a commitment device, which is what sophisticated people do.' : '');
      }
      result.textContent = text;
    });
    root.querySelector('[data-action=quiz-reset]').addEventListener('click', function () {
      root.querySelectorAll('input[type=radio]').forEach(function (el) { el.checked = false; });
      result.textContent = '';
    });
  }

  function init() {
    if (!window.d3) { return; }
    document.querySelectorAll('[data-ix=pricing-brain-bugs-curve]').forEach(curve);
    document.querySelectorAll('[data-ix=pricing-brain-bugs-scrolly]').forEach(jam);
    document.querySelectorAll('[data-ix=pricing-brain-bugs-gym]').forEach(gym);
    document.querySelectorAll('[data-quiz=pricing-brain-bugs]').forEach(quiz);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
