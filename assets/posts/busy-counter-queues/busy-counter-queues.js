/* Why a 90% busy counter is a disaster: explorables for queues.
 *   1. busy-counter-queues-littles  : an animated single counter; Little's Law measured live
 *   2. busy-counter-queues-scrolly  : the hockey stick of waiting time against utilisation
 *   3. busy-counter-queues-kingman  : Kingman's approximation with sliders and simulated shifts
 *   4. busy-counter-queues-pooling  : one shared line against one line per counter
 * All numbers are illustrative. Randomness uses a seeded PRNG so runs repeat.
 * Needs d3 and Move37 (loaded by layout: interactive).
 */
(function () {
  var W = 640;
  var fmt1 = d3.format('.1f');
  var fmt2 = d3.format('.2f');
  var fmt0 = d3.format(',.0f');
  var pct = d3.format('.0%');

  /* ---------- helpers ---------- */
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function expo(rand, mean) { return -Math.log(1 - rand()) * mean; }
  function normal(rand) {
    var u = 1 - rand(), v = rand();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }
  // Gamma draw with shape k and scale theta (Marsaglia and Tsang).
  function gamma(rand, k, theta) {
    if (k < 1) { return gamma(rand, k + 1, theta) * Math.pow(rand(), 1 / k); }
    var d = k - 1 / 3, c = 1 / Math.sqrt(9 * d);
    for (;;) {
      var x = normal(rand), v = 1 + c * x;
      if (v <= 0) { continue; }
      v = v * v * v;
      var u = rand();
      if (Math.log(u) < 0.5 * x * x + d - d * v + d * Math.log(v)) { return d * v * theta; }
    }
  }
  // A random time with a given mean and coefficient of variation (0 means always the same).
  function draw(rand, mean, cv) {
    if (cv < 0.02) { return mean; }
    var k = 1 / (cv * cv);
    return gamma(rand, k, mean / k);
  }

  // Kingman's approximation for the average wait in line (same units as ts).
  function kingman(rho, cva, cvs, ts) {
    if (rho >= 1) { return Infinity; }
    return rho / (1 - rho) * (cva * cva + cvs * cvs) / 2 * ts;
  }
  // Erlang C: average wait in line for c counters, each busy rho of the time (M/M/c).
  function erlangWait(c, rho, ts) {
    if (rho >= 1) { return Infinity; }
    var a = c * rho, sum = 0, term = 1;
    for (var k = 0; k < c; k++) { if (k > 0) { term = term * a / k; } sum += term; }
    var last = term * a / c / (1 - rho);
    var pWait = last / (sum + last);
    return pWait * ts / (c * (1 - rho));
  }

  function makeSvg(container, h, label) {
    return d3.select(container).append('svg')
      .attr('viewBox', '0 0 ' + W + ' ' + h)
      .attr('role', 'img')
      .attr('aria-label', label);
  }
  function axes(svg, x, y, h, M, xLabel, yLabel, xFormat) {
    var gx = svg.append('g').attr('class', 'ix-axis')
      .attr('transform', 'translate(0,' + (h - M.bottom) + ')');
    var gy = svg.append('g').attr('class', 'ix-axis')
      .attr('transform', 'translate(' + M.left + ',0)');
    svg.append('text').attr('class', 'ix-label')
      .attr('x', (M.left + W - M.right) / 2).attr('y', h - 8)
      .attr('text-anchor', 'middle').text(xLabel);
    svg.append('text').attr('class', 'ix-label')
      .attr('transform', 'rotate(-90)')
      .attr('x', -(M.top + h - M.bottom) / 2).attr('y', 16)
      .attr('text-anchor', 'middle').text(yLabel);
    function redraw() {
      gx.call(d3.axisBottom(x).ticks(6, xFormat));
      gy.call(d3.axisLeft(y).ticks(5));
    }
    redraw();
    return redraw;
  }
  function outFn(root) {
    return function (k, text) {
      root.querySelectorAll('[data-out="' + k + '"]').forEach(function (el) { el.textContent = text; });
    };
  }
  function clipRect(svg, id, M, h) {
    svg.append('clipPath').attr('id', id).append('rect')
      .attr('x', M.left).attr('y', M.top)
      .attr('width', W - M.left - M.right).attr('height', h - M.top - M.bottom);
    return 'url(#' + id + ')';
  }
  var uid = 0;

  /* ---------- 1. Little's Law counter ---------- */
  function littles(root) {
    var out = outFn(root);
    var lamIn = root.querySelector('[name=arrivals]');
    var tsIn = root.querySelector('[name=service]');
    var playBtn = root.querySelector('[data-action=play]');
    var againBtn = root.querySelector('[data-action=again]');

    var H = 360, SIM_END = 120, SPEED = 2; // simulated minutes, minutes per real second
    var svg = makeSvg(root.querySelector('.ix-chart'), H,
      'A single billing counter with shoppers queueing, and a chart of people in the system against arrival rate times time spent');

    // Top band: the queue picture
    var counterX = W - 90, laneY = 60;
    svg.append('rect').attr('class', 'bq-counter')
      .attr('x', counterX - 22).attr('y', laneY - 26).attr('width', 44).attr('height', 52).attr('rx', 6);
    svg.append('text').attr('class', 'ix-label').attr('x', counterX).attr('y', laneY + 44)
      .attr('text-anchor', 'middle').text('Counter');
    svg.append('text').attr('class', 'ix-label').attr('x', 20).attr('y', laneY + 44)
      .text('Queue (newest on the left)');
    var more = svg.append('text').attr('class', 'ix-label').attr('x', 20).attr('y', laneY - 30);
    var dotsG = svg.append('g');

    // Bottom band: running measurements
    var M = { top: 130, right: 20, bottom: 44, left: 56 };
    var x = d3.scaleLinear().domain([0, SIM_END]).range([M.left, W - M.right]);
    var y = d3.scaleLinear().domain([0, 5]).range([H - M.bottom, M.top]);
    var redrawAxes = axes(svg, x, y, H, M, 'Minutes of the shift', 'People');
    var clip = clipRect(svg, 'bq-clip-' + (uid++), M, H);
    var lineL = svg.append('path').attr('class', 'ix-line').attr('clip-path', clip);
    var lineLW = svg.append('path').attr('class', 'ix-line ix-line--alt bq-dashed').attr('clip-path', clip);
    var legend = svg.append('g').attr('transform', 'translate(' + (M.left + 10) + ',' + (M.top + 4) + ')');
    legend.append('line').attr('class', 'ix-line').attr('x1', 0).attr('x2', 22).attr('y1', 0).attr('y2', 0);
    legend.append('text').attr('class', 'ix-label').attr('x', 28).attr('y', 4).text('People in the system (L)');
    legend.append('line').attr('class', 'ix-line ix-line--alt bq-dashed').attr('x1', 210).attr('x2', 232).attr('y1', 0).attr('y2', 0);
    legend.append('text').attr('class', 'ix-label').attr('x', 238).attr('y', 4).text('Arrival rate × time inside (λ × W)');

    var seed = 11, sim, timer = null, playing = false, started = false, lastReal = null;

    function reset() {
      var rand = mulberry32(seed);
      var lam = +lamIn.value, ts = +tsIn.value / 60;
      sim = {
        rand: rand, lam: lam, ts: ts, clock: 0,
        nextArr: expo(rand, 1 / lam), serverEnd: Infinity,
        inSystem: [], nextId: 0, arrivals: 0, departed: 0, sumSojourn: 0, area: 0,
        hist: []
      };
      y.domain([0, 5]); redrawAxes();
      render();
    }

    function advance(to) {
      var s = sim;
      while (true) {
        var next = Math.min(s.nextArr, s.serverEnd);
        if (next > to) { break; }
        s.area += s.inSystem.length * (next - s.clock);
        s.clock = next;
        if (next === s.nextArr) {
          s.inSystem.push({ id: s.nextId++, arrive: next, x: 20 });
          s.arrivals++;
          s.nextArr = next + expo(s.rand, 1 / s.lam);
          if (s.inSystem.length === 1) { s.serverEnd = next + expo(s.rand, s.ts); }
        } else {
          var c = s.inSystem.shift();
          s.departed++; s.sumSojourn += next - c.arrive;
          s.serverEnd = s.inSystem.length ? next + expo(s.rand, s.ts) : Infinity;
        }
      }
      s.area += s.inSystem.length * (to - s.clock);
      s.clock = to;
      var L = s.clock > 0 ? s.area / s.clock : 0;
      var lamHat = s.clock > 0 ? s.arrivals / s.clock : 0;
      var Wm = s.departed ? s.sumSojourn / s.departed : 0;
      s.hist.push({ t: s.clock, L: L, LW: lamHat * Wm, lamHat: lamHat, W: Wm });
    }

    function render() {
      var s = sim, maxShown = 20;
      var shown = s.inSystem.slice(0, maxShown);
      shown.forEach(function (c, i) {
        var target = i === 0 ? counterX : counterX - 44 - i * 24;
        c.x = c.x === undefined ? target : c.x + (target - c.x) * 0.25;
      });
      var sel = dotsG.selectAll('circle').data(shown, function (d) { return d.id; });
      sel.exit().remove();
      sel.enter().append('circle').attr('r', 8).attr('cy', laneY)
        .merge(sel)
        .attr('class', function (d, i) { return i === 0 ? 'ix-dot' : 'bq-waiting'; })
        .attr('cx', function (d) { return d.x; });
      more.text(s.inSystem.length > maxShown ? '+ ' + (s.inSystem.length - maxShown) + ' more waiting off screen' : '');

      var h = s.hist;
      var top = d3.max(h, function (d) { return Math.max(d.L, d.LW); }) || 0;
      if (top > y.domain()[1]) { y.domain([0, Math.ceil(top * 1.3)]); redrawAxes(); }
      lineL.attr('d', h.length > 1 ? d3.line().x(function (d) { return x(d.t); }).y(function (d) { return y(d.L); })(h) : null);
      lineLW.attr('d', h.length > 1 ? d3.line().x(function (d) { return x(d.t); }).y(function (d) { return y(d.LW); })(h) : null);

      var last = h[h.length - 1] || { L: 0, LW: 0, lamHat: 0, W: 0 };
      var rho = s.lam * s.ts;
      out('lam', fmt2(s.lam) + ' a minute');
      out('ts', fmt0(s.ts * 60) + ' s');
      out('rho', pct(Math.min(rho, 9.99)) + (rho >= 1 ? ', overloaded' : ''));
      out('clock', fmt0(s.clock) + ' of ' + SIM_END + ' min');
      out('L', fmt2(last.L));
      out('LW', fmt2(last.LW));
      out('note', rho >= 1
        ? 'More shoppers arrive than one cashier can serve, so the line grows without limit. λ × W only counts shoppers who have left, so it lags behind.'
        : 'The two lines drift together as the shift goes on. That is Little\'s Law.');
    }

    function frame(elapsed) {
      var dt = lastReal === null ? 0 : (elapsed - lastReal) / 1000;
      lastReal = elapsed;
      var to = Math.min(SIM_END, sim.clock + Math.min(dt, 0.1) * SPEED);
      advance(to);
      render();
      if (sim.clock >= SIM_END) { stop(); playBtn.textContent = 'Play'; }
    }
    function play() {
      if (sim.clock >= SIM_END) { reset(); }
      playing = true; lastReal = null;
      playBtn.textContent = 'Pause';
      if (timer) { timer.stop(); }
      timer = d3.timer(frame);
    }
    function stop() { playing = false; if (timer) { timer.stop(); timer = null; } }

    playBtn.addEventListener('click', function () {
      started = true;
      if (playing) { stop(); playBtn.textContent = 'Play'; } else { play(); }
    });
    againBtn.addEventListener('click', function () {
      seed += 1; started = true; stop(); reset(); play();
    });
    [lamIn, tsIn].forEach(function (el) {
      el.addEventListener('input', function () { var was = playing; stop(); reset(); if (was) { play(); } else { playBtn.textContent = 'Play'; } });
    });

    reset();
    // Start when the reader scrolls to it, unless they prefer less motion.
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduce && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (entries, obs) {
        entries.forEach(function (e) {
          if (e.isIntersecting && !started) { started = true; play(); obs.disconnect(); }
        });
      }, { threshold: 0.4 }).observe(root);
    }
  }

  /* ---------- 2. Scrolly: the hockey stick ---------- */
  function hockey(root) {
    var H = 400, M = { top: 24, right: 24, bottom: 48, left: 56 };
    var TS = 54 / 60; // minutes
    var svg = makeSvg(root.querySelector('.ix-scrolly__graphic .ix-chart'), H,
      'Average wait in line against how busy the counter is, rising slowly and then shooting up like a hockey stick');
    var x = d3.scaleLinear().domain([0, 1]).range([M.left, W - M.right]);
    var y = d3.scaleLinear().domain([0, 20]).range([H - M.bottom, M.top]);
    axes(svg, x, y, H, M, 'Share of time the cashier is busy', 'Average wait in line (minutes)', '.0%');
    var clipId = 'bq-clip-' + (uid++);
    var reveal = svg.append('clipPath').attr('id', clipId).append('rect')
      .attr('x', M.left).attr('y', M.top).attr('height', H - M.top - M.bottom)
      .attr('width', x(0.5) - M.left);

    var danger = svg.append('rect').attr('class', 'bq-danger')
      .attr('x', x(0.9)).attr('width', x(1) - x(0.9)).attr('y', M.top).attr('height', H - M.top - M.bottom)
      .attr('opacity', 0);
    var rhos = d3.range(0.01, 0.995, 0.005);
    svg.append('path').attr('class', 'ix-line').attr('clip-path', 'url(#' + clipId + ')')
      .attr('d', d3.line().x(function (r) { return x(r); }).y(function (r) { return y(Math.min(kingman(r, 1, 1, TS), 40)); })(rhos));
    var guide = svg.append('line').attr('class', 'bq-guide');
    var dot = svg.append('circle').attr('class', 'ix-dot').attr('r', 8).attr('cx', x(0.5)).attr('cy', y(kingman(0.5, 1, 1, TS)));
    var tag = svg.append('text').attr('class', 'ix-label').attr('text-anchor', 'end');

    // the curve is revealed from the left up to "upto" (a utilisation)
    var states = [
      { rho: 0.5, upto: 0.52 },
      { rho: 0.8, upto: 0.82 },
      { rho: 0.9, upto: 0.91 },
      { rho: 0.95, upto: 0.96 },
      { rho: 0.9, upto: 1, danger: true }
    ];
    Move37.scrolly(root, function (i) {
      var s = states[i] || states[0];
      var wq = kingman(s.rho, 1, 1, TS);
      var t = d3.transition().duration(700);
      reveal.transition(t).attr('width', x(s.upto) - M.left);
      dot.transition(t).attr('cx', x(s.rho)).attr('cy', y(wq));
      guide.transition(t).attr('x1', x(s.rho)).attr('x2', x(s.rho)).attr('y1', y(0)).attr('y2', y(wq));
      tag.transition(t).attr('x', x(s.rho) - 14).attr('y', y(wq) - 12)
        .text(pct(s.rho) + ' busy: ' + fmt1(wq) + ' min');
      danger.transition(t).attr('opacity', s.danger ? 1 : 0);
    });
  }

  /* ---------- 3. Kingman explorable ---------- */
  function kingmanFig(root) {
    var out = outFn(root);
    var rhoIn = root.querySelector('[name=rho]');
    var tsIn = root.querySelector('[name=ts]');
    var caIn = root.querySelector('[name=cva]');
    var csIn = root.querySelector('[name=cvs]');
    var shiftBtn = root.querySelector('[data-action=shift]');

    var H = 400, M = { top: 24, right: 24, bottom: 48, left: 56 };
    var svg = makeSvg(root.querySelector('.ix-chart'), H,
      'Average wait in line against utilisation, with a shaded danger zone and dots from simulated shifts');
    var x = d3.scaleLinear().domain([0.1, 0.99]).range([M.left, W - M.right]);
    var y = d3.scaleLinear().domain([0, 10]).range([H - M.bottom, M.top]);
    var redrawAxes = axes(svg, x, y, H, M, 'Share of time the cashier is busy (drag the dot)', 'Average wait in line (minutes)', '.0%');
    var clip = clipRect(svg, 'bq-clip-' + (uid++), M, H);

    var danger = svg.append('rect').attr('class', 'bq-danger').attr('y', M.top).attr('height', H - M.top - M.bottom);
    var dangerTag = svg.append('text').attr('class', 'ix-label bq-small').attr('y', M.top + 16);
    var shiftsG = svg.append('g').attr('clip-path', clip);
    var curve = svg.append('path').attr('class', 'ix-line').attr('clip-path', clip);
    var guide = svg.append('line').attr('class', 'bq-guide');
    var dot = svg.append('circle').attr('class', 'ix-dot bq-drag').attr('r', 9);

    var seed = 5, shifts = [];

    function params() {
      return { rho: +rhoIn.value / 100, ts: +tsIn.value / 60, ca: +caIn.value, cs: +csIn.value };
    }
    function dangerStart(p) {
      for (var r = 0.1; r < 0.99; r += 0.001) {
        if (kingman(Math.min(r * 1.05, 0.9999), p.ca, p.cs, p.ts) - kingman(r, p.ca, p.cs, p.ts) > 1) { return r; }
      }
      return null;
    }

    // One shift of 8 hours at utilisation rho: average wait from Lindley's recursion.
    function shiftAverage(rand, rho, p) {
      var gap = p.ts / rho, n = Math.max(50, Math.round(480 / gap)), w = 0, sum = 0;
      for (var i = 0; i < n; i++) {
        sum += w;
        w = Math.max(0, w + draw(rand, p.ts, p.cs) - draw(rand, gap, p.ca));
      }
      return sum / n;
    }
    function runShift() {
      var p = params(), rand = mulberry32(seed);
      var grid = d3.range(0.3, 0.951, 0.05);
      shifts.push(grid.map(function (r) { return { rho: r, w: shiftAverage(rand, r, p) }; }));
      if (shifts.length > 5) { shifts.shift(); }
      seed += 1;
      update();
    }

    function update() {
      var p = params();
      var yMax = Math.max(2, Math.min(kingman(0.95, p.ca, p.cs, p.ts), 240) * 1.15);
      y.domain([0, yMax]).nice(); redrawAxes();

      var rhos = d3.range(0.1, 0.9901, 0.0025);
      curve.attr('d', d3.line().x(function (r) { return x(r); })
        .y(function (r) { return y(Math.min(kingman(r, p.ca, p.cs, p.ts), y.domain()[1] * 2)); })(rhos));

      var d0 = dangerStart(p);
      if (d0 === null) {
        danger.attr('width', 0); dangerTag.text('');
      } else {
        danger.attr('x', x(d0)).attr('width', x(0.99) - x(d0));
        dangerTag.attr('x', x(d0) + 6).text('Danger zone');
      }

      var wq = kingman(p.rho, p.ca, p.cs, p.ts);
      var wqUp = kingman(Math.min(p.rho * 1.05, 0.9999), p.ca, p.cs, p.ts);
      var shown = Math.min(wq, y.domain()[1]);
      dot.attr('cx', x(p.rho)).attr('cy', y(shown));
      guide.attr('x1', x(p.rho)).attr('x2', x(p.rho)).attr('y1', y(0)).attr('y2', y(shown));

      var groups = shiftsG.selectAll('g').data(shifts);
      groups.exit().remove();
      groups = groups.enter().append('g').merge(groups)
        .attr('opacity', function (d, i) { return i === shifts.length - 1 ? 1 : 0.3; });
      var dots = groups.selectAll('circle').data(function (d) { return d; });
      dots.exit().remove();
      dots.enter().append('circle').attr('class', 'bq-shift').attr('r', 4).merge(dots)
        .attr('cx', function (d) { return x(d.rho); })
        .attr('cy', function (d) { return y(Math.min(d.w, y.domain()[1])); });

      var lam = p.rho / p.ts; // shoppers a minute
      out('rho', pct(p.rho));
      out('ts', fmt0(p.ts * 60) + ' s');
      out('cva', fmt1(p.ca));
      out('cvs', fmt1(p.cs));
      out('wq', fmt1(wq) + ' min');
      out('lq', fmt1(lam * wq));
      out('extra', isFinite(wqUp) ? '+' + fmt1(wqUp - wq) + ' min' : 'the line never clears');
      out('danger', d0 === null ? 'nowhere on this chart' : 'from about ' + pct(d0) + ' busy');
      out('shift', shifts.length ? fmt0(shifts.length) + (shifts.length === 1 ? ' shift' : ' shifts') + ' shown; the newest is solid' : 'none yet');
    }

    function fromPointer(event) {
      var px = d3.pointer(event, svg.node())[0];
      var r = Math.max(0.1, Math.min(0.99, x.invert(px)));
      rhoIn.value = Math.round(r * 100);
      update();
    }
    svg.insert('rect', ':first-child').attr('class', 'bq-hit')
      .attr('x', M.left).attr('y', M.top).attr('width', W - M.left - M.right).attr('height', H - M.top - M.bottom)
      .on('click', fromPointer);
    dot.call(d3.drag().on('drag', fromPointer));

    [rhoIn, tsIn, caIn, csIn].forEach(function (el) {
      el.addEventListener('input', function () { if (el !== rhoIn) { shifts = []; } update(); });
    });
    shiftBtn.addEventListener('click', runShift);
    update();
  }

  /* ---------- 4. Pooling: one line or many ---------- */
  function pooling(root) {
    var out = outFn(root);
    var cIn = root.querySelector('[name=counters]');
    var rhoIn = root.querySelector('[name=rho]');
    var modeIn = root.querySelector('[name=mode]');
    var againBtn = root.querySelector('[data-action=again]');

    var H = 360, M = { top: 24, right: 24, bottom: 48, left: 56 };
    var TS = 54 / 60, N = 20000, WARM = 1000, MAXW = 30;
    var svg = makeSvg(root.querySelector('.ix-chart'), H,
      'Histogram of how long each shopper waited, for the chosen line layout, with the other layout as an outline');
    var x = d3.scaleLinear().domain([0, MAXW]).range([M.left, W - M.right]);
    var y = d3.scaleLinear().domain([0, 0.5]).range([H - M.bottom, M.top]);
    var redrawAxes = axes(svg, x, y, H, M, 'Wait in line (minutes; the last bar is 29 or more)', 'Share of shoppers', null);
    var bars = svg.append('g');
    var outline = svg.append('path').attr('class', 'bq-outline');
    var legend = svg.append('g').attr('transform', 'translate(' + (W - M.right - 250) + ',' + (M.top + 6) + ')');
    legend.append('rect').attr('class', 'ix-area').attr('width', 14).attr('height', 10).attr('y', -8);
    var legA = legend.append('text').attr('class', 'ix-label').attr('x', 20);
    legend.append('line').attr('class', 'bq-outline').attr('x1', 0).attr('x2', 14).attr('y1', 14).attr('y2', 14);
    var legB = legend.append('text').attr('class', 'ix-label').attr('x', 20).attr('y', 18);

    var seed = 27;

    function simulate(c, rho, shared, s) {
      var rand = mulberry32(s);
      var lam = c * rho / TS, t = 0;
      var free = []; for (var k = 0; k < c; k++) { free.push(0); }
      var starts = [], waits = [];
      for (var i = 0; i < N + WARM; i++) {
        t += expo(rand, 1 / lam);
        var svc = expo(rand, TS), j;
        if (shared) {
          j = 0; for (k = 1; k < c; k++) { if (free[k] < free[j]) { j = k; } }
        } else {
          j = Math.floor(rand() * c);
        }
        var start = Math.max(t, free[j]);
        free[j] = start + svc;
        if (i >= WARM) { starts.push(start); waits.push(start - t); } // skip the empty-store start
      }
      // A shopper is overtaken if anyone who arrived later started service earlier.
      var overtaken = 0, minLater = Infinity;
      for (i = N - 1; i >= 0; i--) {
        if (minLater < starts[i] - 1e-9) { overtaken++; }
        minLater = Math.min(minLater, starts[i]);
      }
      return { waits: waits, overtaken: overtaken / N };
    }
    function hist(waits) {
      var bins = d3.range(MAXW).map(function () { return 0; });
      waits.forEach(function (w) { bins[Math.min(MAXW - 1, Math.floor(w))] += 1; });
      return bins.map(function (b) { return b / waits.length; });
    }

    function update() {
      var c = +cIn.value, rho = +rhoIn.value / 100, shared = modeIn.value === 'shared';
      var mine = simulate(c, rho, shared, seed), other = simulate(c, rho, !shared, seed);
      var hm = hist(mine.waits), ho = hist(other.waits);
      y.domain([0, Math.max(0.1, d3.max(hm.concat(ho)) * 1.1)]).nice(); redrawAxes();

      var sel = bars.selectAll('rect').data(hm);
      sel.enter().append('rect').attr('class', 'ix-area').merge(sel)
        .attr('x', function (d, i) { return x(i) + 1; })
        .attr('width', x(1) - x(0) - 2)
        .attr('y', function (d) { return y(d); })
        .attr('height', function (d) { return y(0) - y(d); });
      var pts = [];
      ho.forEach(function (d, i) { pts.push([x(i), y(d)], [x(i + 1), y(d)]); });
      outline.attr('d', d3.line()(pts));

      var nameMine = shared ? 'One shared line' : 'One line per counter';
      var nameOther = shared ? 'One line per counter' : 'One shared line';
      legA.text(nameMine + ' (bars)');
      legB.text(nameOther + ' (outline)');

      var avg = d3.mean(mine.waits), avgO = d3.mean(other.waits);
      var theory = shared ? erlangWait(c, rho, TS) : kingman(rho, 1, 1, TS);
      var long = mine.waits.filter(function (w) { return w > 10; }).length / N;
      out('c', fmt0(c));
      out('rho', pct(rho));
      out('mode', nameMine.toLowerCase());
      out('avg', fmt1(avg) + ' min');
      out('theory', fmt1(theory) + ' min');
      out('other', fmt1(avgO) + ' min');
      out('long', pct(long));
      out('overtaken', pct(mine.overtaken));
    }

    [cIn, rhoIn].forEach(function (el) { el.addEventListener('input', update); });
    modeIn.addEventListener('change', update);
    againBtn.addEventListener('click', function () { seed += 1; update(); });
    update();
  }

  function init() {
    if (!window.d3 || !window.Move37) { return; }
    var parts = {
      'busy-counter-queues-littles': littles,
      'busy-counter-queues-scrolly': hockey,
      'busy-counter-queues-kingman': kingmanFig,
      'busy-counter-queues-pooling': pooling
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
