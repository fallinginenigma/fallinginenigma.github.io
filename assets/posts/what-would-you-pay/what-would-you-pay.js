/* What would you pay? Pricing explorables.
 *   1. wwyp-scrolly     : the four Van Westendorp curves, built one step at a time
 *   2. wwyp-psm         : drag a price across the curves; see buyers and margin
 *   3. wwyp-versioning  : price three versions and watch segments pick (or trade down)
 *   4. wwyp-decoy       : drag a third option and watch shares move
 * All data is invented and seeded, so the page repeats. Needs d3 and Move37 (layout: interactive).
 */
(function () {
  'use strict';
  if (!window.d3) { return; }

  var money = d3.format('$,.0f');
  var money2 = function (v) { return Math.abs(v - Math.round(v)) < 0.005 ? money(v) : d3.format('$,.2f')(v); };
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
  function gauss(rand) {
    var u = 0;
    while (u === 0) { u = rand(); }
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand());
  }
  function makeSvg(container, label, w, h) {
    return d3.select(container).append('svg')
      .attr('viewBox', '0 0 ' + w + ' ' + h)
      .attr('role', 'img')
      .attr('aria-label', label);
  }
  function setOut(root, k, text) {
    root.querySelectorAll('[data-out=' + k + ']').forEach(function (el) { el.textContent = text; });
  }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  /* =====================================================================
   * Van Westendorp price sensitivity meter
   * Each invented respondent answers four questions for a made-up yearly
   * subscription: too cheap, a bargain, getting expensive, too expensive.
   * ===================================================================== */
  var N_RESP = 200, PSM_SEED = 37, PMIN = 5, PMAX = 50;
  var CURVES = [
    { key: 'tc', label: 'Too cheap', cls: 'wy-c-tc' },
    { key: 'ch', label: 'A bargain', cls: 'wy-c-ch' },
    { key: 'ex', label: 'Getting expensive', cls: 'wy-c-ex' },
    { key: 'te', label: 'Too expensive', cls: 'wy-c-te' }
  ];

  function survey(seed) {
    var rand = mulberry32(seed), rows = [];
    function u(lo, hi) { return lo + (hi - lo) * rand(); }
    function rd(v) { return Math.max(1, Math.round(v)); }   // people answer in whole dollars
    for (var i = 0; i < N_RESP; i++) {
      var ref = 20 * Math.exp(0.32 * gauss(rand));          // what this person thinks it is worth
      rows.push({ tc: rd(ref * u(0.35, 0.65)), ch: rd(ref * u(0.70, 0.95)),
        ex: rd(ref * u(1.05, 1.35)), te: rd(ref * u(1.40, 2.00)) });
    }
    return rows;
  }
  // Share of respondents for each curve at price P.
  // "Too cheap" and "a bargain" fall as price rises; the other two rise.
  function shares(rows, P) {
    var n = rows.length, tc = 0, ch = 0, ex = 0, te = 0;
    rows.forEach(function (r) {
      if (r.tc >= P) { tc++; }
      if (r.ch >= P) { ch++; }
      if (r.ex <= P) { ex++; }
      if (r.te <= P) { te++; }
    });
    return { tc: tc / n, ch: ch / n, ex: ex / n, te: te / n };
  }
  // Illustrative purchase rule: nobody buys at a price they find too cheap or too expensive;
  // everyone buys up to "getting expensive"; between that and "too expensive" the chance falls in a straight line.
  function buyers(rows, P) {
    return d3.mean(rows, function (r) {
      if (P <= r.tc || P >= r.te) { return 0; }
      if (P <= r.ex) { return 1; }
      return (r.te - P) / (r.te - r.ex);
    });
  }
  // Curves are plotted at whole-dollar prices and joined with straight lines; crossings are read off those lines.
  function crossing(table, k1, k2) {
    for (var i = 0; i < table.length - 1; i++) {
      var a = table[i], b = table[i + 1];
      var d0 = a[k1] - a[k2], d1 = b[k1] - b[k2];
      if (d0 === 0) { return a.P; }
      if ((d0 > 0) !== (d1 > 0) && d1 !== 0) { return a.P + d0 / (d0 - d1) * (b.P - a.P); }
    }
    return null;
  }
  function psmModel(seed) {
    var rows = survey(seed);
    var table = d3.range(1, 61).map(function (P) { return Object.assign({ P: P }, shares(rows, P)); });
    return {
      rows: rows,
      table: table,
      opp: crossing(table, 'tc', 'te'),
      ipp: crossing(table, 'ch', 'ex'),
      pmc: crossing(table, 'tc', 'ex'),
      pme: crossing(table, 'te', 'ch')
    };
  }
  function valueAt(table, key, P) {
    var lo = clamp(Math.floor(P), 1, 59), f = P - lo;
    return (1 - f) * table[lo - 1][key] + f * table[lo][key];
  }

  var PW = 680, PH = 340;
  var PM = { top: 28, right: 24, bottom: 44, left: 52 };

  function psmFrame(svg, x, y, h) {
    svg.append('g').attr('class', 'ix-gridline')
      .attr('transform', 'translate(' + PM.left + ',0)')
      .call(d3.axisLeft(y).ticks(4).tickSize(-(PW - PM.left - PM.right)).tickFormat(''))
      .call(function (g) { g.select('.domain').remove(); });
    svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(0,' + (h - PM.bottom) + ')')
      .call(d3.axisBottom(x).ticks(9).tickFormat(money));
    svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(' + PM.left + ',0)')
      .call(d3.axisLeft(y).ticks(4).tickFormat(pct));
    svg.append('text').attr('class', 'ix-label wy-small').attr('x', (PM.left + PW - PM.right) / 2).attr('y', h - 8)
      .attr('text-anchor', 'middle').text('Price per year');
  }
  function curvePath(x, y, table, key) {
    return d3.line().x(function (d) { return x(d.P); }).y(function (d) { return y(d[key]); })(
      table.filter(function (d) { return d.P >= PMIN && d.P <= PMAX; }));
  }
  function curveLabel(svg, x, y, table, c) {
    // place each label where its curve is clear of the others
    var at = { tc: 9, ch: 12, ex: 33, te: 44 }[c.key];
    var v = valueAt(table, c.key, at);
    return svg.append('text').attr('class', 'ix-label wy-small wy-lbl ' + c.cls)
      .attr('x', x(at)).attr('y', y(v) + (c.key === 'tc' || c.key === 'te' ? -8 : 16))
      .attr('text-anchor', 'middle').text(c.label);
  }

  /* ---------- 1. Scrollytelling: building the meter ---------- */
  function psmScrolly(root) {
    var m = psmModel(PSM_SEED);
    var svg = makeSvg(root.querySelector('.ix-scrolly__graphic .ix-chart'),
      'Four cumulative curves from 200 invented survey answers, with the optimal price point, indifference point and acceptable price range marked', PW, PH);
    var x = d3.scaleLinear().domain([PMIN, PMAX]).range([PM.left, PW - PM.right]);
    var y = d3.scaleLinear().domain([0, 1]).range([PH - PM.bottom, PM.top]);
    var range = svg.append('rect').attr('class', 'wy-range').attr('y', PM.top).attr('height', PH - PM.bottom - PM.top)
      .attr('x', x(m.pmc)).attr('width', x(m.pme) - x(m.pmc)).attr('opacity', 0);
    psmFrame(svg, x, y, PH);
    var paths = {}, labels = {};
    CURVES.forEach(function (c) {
      paths[c.key] = svg.append('path').attr('class', 'wy-curve ' + c.cls).attr('d', curvePath(x, y, m.table, c.key)).attr('opacity', 0);
      labels[c.key] = curveLabel(svg, x, y, m.table, c).attr('opacity', 0);
    });
    // Labels sit on two rails along the top, with a dashed drop line down through the crossing.
    function point(P, k, text, labelY, anchor) {
      var g = svg.append('g').attr('opacity', 0);
      var v = valueAt(m.table, k, P);
      g.append('line').attr('class', 'wy-drop').attr('x1', x(P)).attr('x2', x(P)).attr('y1', labelY - 10).attr('y2', PH - PM.bottom);
      g.append('circle').attr('class', 'wy-point').attr('r', 6).attr('cx', x(P)).attr('cy', y(v));
      g.append('text').attr('class', 'ix-label wy-small wy-strong')
        .attr('x', x(P) + (anchor === 'end' ? -5 : 5)).attr('y', labelY)
        .attr('text-anchor', anchor).text(text + ' ' + money2(Math.round(P * 100) / 100));
      return g;
    }
    var rail1 = PM.top + 12, rail2 = PM.top + 30;
    var pmc = point(m.pmc, 'tc', 'PMC', rail1, 'end');
    var pme = point(m.pme, 'te', 'PME', rail1, 'start');
    var opp = point(m.opp, 'tc', 'Optimal', rail2, 'end');
    var ipp = point(m.ipp, 'ch', 'Indifference', rail2, 'start');
    var rangeLbl = svg.append('text').attr('class', 'ix-label wy-tiny').attr('text-anchor', 'middle')
      .attr('x', (x(m.pmc) + x(m.pme)) / 2).attr('y', rail1).text('acceptable range').attr('opacity', 0);

    var f = function (v) { return money2(Math.round(v * 100) / 100); };
    setOut(root, 'opp', f(m.opp));
    setOut(root, 'ipp', f(m.ipp));
    setOut(root, 'pmc', f(m.pmc));
    setOut(root, 'pme', f(m.pme));

    var states = [
      { te: 1, tc: 0, ch: 0, ex: 0, opp: 0, ipp: 0, range: 0 },
      { te: 1, tc: 1, ch: 0, ex: 0, opp: 1, ipp: 0, range: 0 },
      { te: 0.3, tc: 0.3, ch: 1, ex: 1, opp: 0.3, ipp: 1, range: 0 },
      { te: 1, tc: 1, ch: 1, ex: 1, opp: 0.3, ipp: 0.3, range: 1 },
      { te: 1, tc: 1, ch: 1, ex: 1, opp: 1, ipp: 1, range: 1 }
    ];
    Move37.scrolly(root, function (i) {
      var s = states[i] || states[0];
      var t = d3.transition().duration(600);
      CURVES.forEach(function (c) {
        paths[c.key].transition(t).attr('opacity', s[c.key]);
        labels[c.key].transition(t).attr('opacity', s[c.key] > 0.5 ? 1 : 0);
      });
      opp.transition(t).attr('opacity', s.opp);
      ipp.transition(t).attr('opacity', s.ipp);
      [pmc, pme, range, rangeLbl].forEach(function (el) { el.transition(t).attr('opacity', s.range); });
    });
  }

  /* ---------- 2. The price sensitivity meter, hands on ---------- */
  function psmExplorable(root) {
    var seed = PSM_SEED;
    var inP = root.querySelector('[name=price]');
    var inC = root.querySelector('[name=cost]');
    var btn = root.querySelector('[data-action=resurvey]');
    var chart = root.querySelector('.ix-chart');
    var H2 = 470, topH = PH, mTop = 360, mBot = H2 - 34;   // margin panel sits under the curves
    var m, svg, x, y, yM, marginPath, marginArea, star, starLbl, line, handle, priceLbl, dots, crossG;

    function marginCurve(cost) {
      return d3.range(PMIN, PMAX + 0.001, 0.5).map(function (P) {
        var b = buyers(m.rows, P);
        return { P: P, b: b, margin: 100 * b * (P - cost) };   // per 100 respondents
      });
    }

    function build() {
      m = psmModel(seed);
      chart.innerHTML = '';
      svg = makeSvg(chart, 'Van Westendorp curves with a draggable price line, and below it the margin at each price with the best price starred', PW, H2);
      x = d3.scaleLinear().domain([PMIN, PMAX]).range([PM.left, PW - PM.right]);
      y = d3.scaleLinear().domain([0, 1]).range([topH - PM.bottom, PM.top]);
      svg.append('rect').attr('class', 'wy-range').attr('y', PM.top).attr('height', topH - PM.bottom - PM.top)
        .attr('x', x(m.pmc)).attr('width', x(m.pme) - x(m.pmc));
      psmFrame(svg, x, y, topH);
      CURVES.forEach(function (c) {
        svg.append('path').attr('class', 'wy-curve ' + c.cls).attr('d', curvePath(x, y, m.table, c.key));
        curveLabel(svg, x, y, m.table, c);
      });
      crossG = svg.append('g');
      [['OPP', m.opp, 'tc'], ['IPP', m.ipp, 'ch'], ['PMC', m.pmc, 'tc'], ['PME', m.pme, 'te']].forEach(function (p) {
        var v = valueAt(m.table, p[2], p[1]);
        crossG.append('circle').attr('class', 'wy-point wy-point--small').attr('r', 4.5).attr('cx', x(p[1])).attr('cy', y(v));
        crossG.append('text').attr('class', 'ix-label wy-tiny').attr('x', x(p[1])).attr('y', y(v) - 9)
          .attr('text-anchor', 'middle').text(p[0]);
      });

      // margin panel
      svg.append('text').attr('class', 'ix-label wy-small').attr('x', PM.left).attr('y', mTop - 14)
        .text('Margin per 100 people surveyed');
      yM = d3.scaleLinear().range([mBot, mTop]);
      marginArea = svg.append('path').attr('class', 'wy-margin-area');
      marginPath = svg.append('path').attr('class', 'wy-margin');
      svg.append('line').attr('class', 'wy-base').attr('x1', PM.left).attr('x2', PW - PM.right).attr('y1', mBot).attr('y2', mBot);
      star = svg.append('path').attr('class', 'wy-star').attr('d', d3.symbol(d3.symbolStar, 150)());
      starLbl = svg.append('text').attr('class', 'ix-label wy-small wy-strong').attr('text-anchor', 'middle');

      // the price line spans both panels
      line = svg.append('line').attr('class', 'wy-price').attr('y1', PM.top - 6).attr('y2', mBot);
      dots = svg.append('g');
      handle = svg.append('rect').attr('class', 'wy-handle').attr('width', 16).attr('height', 34).attr('rx', 5)
        .attr('y', (PM.top + topH - PM.bottom) / 2 - 17);
      priceLbl = svg.append('text').attr('class', 'ix-label wy-small wy-strong').attr('y', PM.top - 10).attr('text-anchor', 'middle');
      var drag = d3.drag().on('start drag', function (event) {
        var P = Math.round(x.invert(event.x) * 2) / 2;
        inP.value = clamp(P, PMIN, PMAX);
        update();
      });
      handle.call(drag);
      line.call(drag);
      update();
    }

    function update() {
      var P = clamp(Math.round(+inP.value * 2) / 2, PMIN, PMAX);
      var cost = clamp(+inC.value, 0, 10);
      var mc = marginCurve(cost);
      var best = mc.reduce(function (a, b) { return b.margin > a.margin ? b : a; });
      yM.domain([Math.min(0, d3.min(mc, function (d) { return d.margin; })), best.margin * 1.15 || 1]);
      var area = d3.area().x(function (d) { return x(d.P); }).y0(yM(0)).y1(function (d) { return yM(Math.max(0, d.margin)); });
      marginArea.attr('d', area(mc));
      marginPath.attr('d', d3.line().x(function (d) { return x(d.P); }).y(function (d) { return yM(d.margin); })(mc));
      star.attr('transform', 'translate(' + x(best.P) + ',' + yM(best.margin) + ')');
      starLbl.attr('x', x(best.P)).attr('y', yM(best.margin) - 12).text('best ' + money2(best.P));

      var s = shares(m.rows, P), b = buyers(m.rows, P);
      var margin = 100 * b * (P - cost);
      line.attr('x1', x(P)).attr('x2', x(P));
      handle.attr('x', x(P) - 8);
      priceLbl.attr('x', x(P)).text(money2(P));
      var pts = CURVES.map(function (c) { return { c: c, v: valueAt(m.table, c.key, P) }; });
      dots.selectAll('circle').data(pts).join('circle')
        .attr('class', function (d) { return 'wy-dot ' + d.c.cls; }).attr('r', 4)
        .attr('cx', x(P)).attr('cy', function (d) { return y(d.v); });
      dots.selectAll('circle.wy-dot-m').data([margin]).join('circle').attr('class', 'wy-dot-m').attr('r', 5)
        .attr('cx', x(P)).attr('cy', function (d) { return yM(d); });

      setOut(root, 'price', money2(P));
      setOut(root, 'cost', money2(cost));
      setOut(root, 'tc', pct(s.tc));
      setOut(root, 'te', pct(s.te));
      setOut(root, 'buyers', pct(b));
      setOut(root, 'margin', money(margin));
      setOut(root, 'best', money2(best.P));
      var r = function (v) { return money2(Math.round(v * 100) / 100); };
      setOut(root, 'range', r(m.pmc) + ' to ' + r(m.pme));
      setOut(root, 'where', P < m.pmc ? 'below the acceptable range: many doubt the quality'
        : P > m.pme ? 'above the acceptable range: many have walked away'
        : 'inside the acceptable range');
      setOut(root, 'note', 'With a unit cost of ' + money2(cost) + ', margin peaks at ' + money2(best.P) +
        (best.P > m.pme ? ', just above the acceptable range: a few loyal buyers pay for the ones you lose.'
          : best.P < m.pmc ? ', below the acceptable range.'
          : ', inside the acceptable range. No crossing is built to find it: the crossings describe feelings, the star describes money.'));
    }

    inP.addEventListener('input', update);
    inC.addEventListener('input', update);
    btn.addEventListener('click', function () {
      seed += 1;
      setOut(root, 'survey', 'survey ' + (seed - PSM_SEED + 1));
      build();
    });
    setOut(root, 'survey', 'survey 1');
    build();
  }

  /* =====================================================================
   * Versioning: three segments choose among three versions (or nothing).
   * Each segment picks the version with the most surplus (value minus price);
   * a tie goes to the higher version. Numbers are invented.
   * ===================================================================== */
  var SEGMENTS = [
    { name: 'Students', size: 60, cls: 'wy-seg-0' },
    { name: 'Freelancers', size: 30, cls: 'wy-seg-1' },
    { name: 'Firms', size: 10, cls: 'wy-seg-2' }
  ];
  var VERSIONS = ['Basic', 'Pro', 'Enterprise'];
  var WTP = [                       // what each segment would pay per year for each version
    [150, 220, 250],
    [320, 700, 900],
    [450, 1200, 1900]
  ];
  var SERVE = [10, 20, 60];         // invented cost to serve one customer a year
  var START = [150, 700, 1900];     // "charge each segment its value for its version"

  function choose(prices) {
    var profit = 0, cs = 0, picks = [];
    SEGMENTS.forEach(function (seg, s) {
      var best = -1, bestSur = -Infinity;
      for (var v = 0; v < 3; v++) {
        var sur = WTP[s][v] - prices[v];
        if (sur >= 0 && (sur > bestSur || (sur === bestSur && v > best))) { best = v; bestSur = sur; }
      }
      picks.push({ v: best, surplus: best >= 0 ? bestSur : 0 });
      if (best >= 0) { profit += seg.size * (prices[best] - SERVE[best]); cs += seg.size * bestSur; }
    });
    return { profit: profit, cs: cs, picks: picks };
  }
  var BEST_MENU = (function () {      // brute force on the same $10 grid as the sliders
    var best = { prices: START.slice(), profit: -Infinity };
    var p = [0, 0, 0];
    for (p[0] = 0; p[0] <= WTP[2][0]; p[0] += 10) {
      for (p[1] = 0; p[1] <= WTP[2][1]; p[1] += 10) {
        for (p[2] = 0; p[2] <= WTP[2][2]; p[2] += 10) {
          var profit = 0;
          for (var s = 0; s < 3; s++) {
            var pick = -1, bestSur = -1;
            for (var v = 0; v < 3; v++) {
              var sur = WTP[s][v] - p[v];
              if (sur >= 0 && sur >= bestSur) { pick = v; bestSur = sur; }   // ties go to the higher version
            }
            if (pick >= 0) { profit += SEGMENTS[s].size * (p[pick] - SERVE[pick]); }
          }
          if (profit > best.profit) { best = { prices: p.slice(), profit: profit }; }
        }
      }
    }
    return best;
  })();

  function versioningExplorable(root) {
    var inputs = VERSIONS.map(function (v, i) { return root.querySelector('[name=p' + i + ']'); });
    var VW = 720, VH = 372;
    var svg = makeSvg(root.querySelector('.ix-chart'),
      'Left: what each segment would pay for each version, with the surplus left at current prices. Right: which version each segment buys. Bottom: profit and customer surplus.', VW, VH);

    // heat map of willingness to pay
    var hx = 96, hy = 64, cw = 76, chh = 46;
    var heat = d3.scaleLinear().domain([0, 1900]).range([0.06, 0.6]);
    svg.append('text').attr('class', 'ix-label wy-small wy-strong').attr('x', 8).attr('y', 20).text('What each segment would pay (a year)');
    VERSIONS.forEach(function (v, j) {
      svg.append('text').attr('class', 'ix-label wy-small').attr('x', hx + j * cw + cw / 2).attr('y', hy - 10)
        .attr('text-anchor', 'middle').text(v);
    });
    var cells = [];
    SEGMENTS.forEach(function (seg, s) {
      svg.append('text').attr('class', 'ix-label wy-small ' + seg.cls + '-text').attr('x', hx - 8).attr('y', hy + s * chh + chh / 2 + 4)
        .attr('text-anchor', 'end').text(seg.name);
      cells[s] = VERSIONS.map(function (v, j) {
        var g = svg.append('g').attr('transform', 'translate(' + (hx + j * cw) + ',' + (hy + s * chh) + ')');
        g.append('rect').attr('class', 'wy-cell').attr('width', cw - 4).attr('height', chh - 4).attr('rx', 4)
          .attr('fill-opacity', heat(WTP[s][j]));
        var box = g.append('rect').attr('class', 'wy-cell-pick').attr('width', cw - 4).attr('height', chh - 4).attr('rx', 4);
        g.append('text').attr('class', 'ix-label wy-small wy-strong').attr('x', (cw - 4) / 2).attr('y', 19)
          .attr('text-anchor', 'middle').text(money(WTP[s][j]));
        var sur = g.append('text').attr('class', 'ix-label wy-tiny').attr('x', (cw - 4) / 2).attr('y', 34).attr('text-anchor', 'middle');
        return { box: box, sur: sur };
      });
    });
    svg.append('text').attr('class', 'ix-label wy-tiny').attr('x', 8).attr('y', hy + 3 * chh + 10)
      .text('small figures: + surplus left, \u2212 shortfall, at today\u2019s prices');

    // aisles: where each segment ends up
    var ax0 = 340, aw = (VW - ax0 - 6) / 4, aisles = ['Buys nothing'].concat(VERSIONS);
    var aisleHead = aisles.map(function (a, k) {
      var cx = ax0 + k * aw + aw / 2;
      svg.append('rect').attr('class', 'wy-aisle').attr('x', ax0 + k * aw + 3).attr('y', 32).attr('width', aw - 6).attr('height', 178).attr('rx', 6);
      svg.append('text').attr('class', 'ix-label wy-small wy-strong').attr('x', cx).attr('y', 50).attr('text-anchor', 'middle').text(a);
      return svg.append('text').attr('class', 'ix-label wy-tiny').attr('x', cx).attr('y', 64).attr('text-anchor', 'middle');
    });
    var chips = SEGMENTS.map(function (seg) {
      var g = svg.append('g').attr('class', 'wy-chip');
      g.append('rect').attr('class', seg.cls).attr('x', -(aw - 16) / 2).attr('y', -14).attr('width', aw - 16).attr('height', 28).attr('rx', 14);
      g.append('text').attr('class', 'wy-chip-text').attr('text-anchor', 'middle').attr('y', 4).text(seg.name + ' \u00d7' + seg.size);
      return g;
    });

    // profit and surplus bars
    var by = 244, bx = 150, bw = VW - bx - 110;
    var bScale = d3.scaleLinear().domain([0, BEST_MENU.profit * 1.05]).range([0, bw]).clamp(true);
    svg.append('text').attr('class', 'ix-label wy-small').attr('x', bx - 10).attr('y', by + 15).attr('text-anchor', 'end').text('Your profit');
    svg.append('text').attr('class', 'ix-label wy-small').attr('x', bx - 10).attr('y', by + 55).attr('text-anchor', 'end').text('Customer surplus');
    svg.append('rect').attr('class', 'wy-track').attr('x', bx).attr('y', by).attr('width', bw).attr('height', 22).attr('rx', 3);
    svg.append('rect').attr('class', 'wy-track').attr('x', bx).attr('y', by + 40).attr('width', bw).attr('height', 22).attr('rx', 3);
    var barP = svg.append('rect').attr('class', 'wy-bar-profit').attr('x', bx).attr('y', by).attr('height', 22).attr('rx', 3);
    var barC = svg.append('rect').attr('class', 'wy-bar-cs').attr('x', bx).attr('y', by + 40).attr('height', 22).attr('rx', 3);
    var valP = svg.append('text').attr('class', 'ix-label wy-small wy-strong').attr('y', by + 15);
    var valC = svg.append('text').attr('class', 'ix-label wy-small wy-strong').attr('y', by + 55);
    svg.append('line').attr('class', 'wy-best-tick').attr('x1', bx + bScale(BEST_MENU.profit)).attr('x2', bx + bScale(BEST_MENU.profit))
      .attr('y1', by - 6).attr('y2', by + 28);
    svg.append('text').attr('class', 'ix-label wy-tiny').attr('x', bx + bScale(BEST_MENU.profit)).attr('y', by - 9)
      .attr('text-anchor', 'middle').text('best menu');
    svg.append('text').attr('class', 'ix-label wy-tiny').attr('x', bx).attr('y', by + 84)
      .text('per 100 customers a year; bars share one scale');

    // Tween the chip position ourselves: plain numbers, no SVG transform parsing.
    function moveChip(g, cx, cy, t) {
      var node = g.node();
      var from = node.__pos || { x: cx, y: cy }, to = { x: cx, y: cy };
      node.__pos = to;
      var place = function (p) { g.attr('transform', 'translate(' + p.x + ',' + p.y + ')'); };
      if (t.duration() === 0) { place(to); return; }
      g.transition(t).tween('move', function () {
        var i = d3.interpolateObject(from, to);
        return function (k) { place(i(k)); };
      });
    }

    var first = true;
    function update() {
      var prices = inputs.map(function (el) { return clamp(Math.round(+el.value / 10) * 10, 0, 2000); });
      var o = choose(prices);
      var t = first ? d3.transition().duration(0) : d3.transition().duration(550).ease(d3.easeCubicOut);
      first = false;

      // heat map: surplus per cell and the chosen cell
      SEGMENTS.forEach(function (seg, s) {
        VERSIONS.forEach(function (v, j) {
          var sur = WTP[s][j] - prices[j];
          cells[s][j].sur.text((sur >= 0 ? '+' : '\u2212') + money(Math.abs(sur)))
            .classed('wy-neg', sur < 0);
          cells[s][j].box.attr('class', 'wy-cell-pick' + (o.picks[s].v === j ? ' is-picked ' + seg.cls + '-stroke' : ''));
        });
      });
      // aisles
      aisleHead.forEach(function (h, k) { h.text(k === 0 ? '' : money(prices[k - 1])); });
      var counts = [0, 0, 0, 0];
      chips.forEach(function (g, s) {
        var k = o.picks[s].v + 1;
        var cx = ax0 + k * aw + aw / 2, cy = 92 + counts[k] * 38;
        counts[k]++;
        moveChip(g, cx, cy, t);
      });
      barP.transition(t).attr('width', bScale(Math.max(0, o.profit)));
      barC.transition(t).attr('width', bScale(o.cs));
      valP.transition(t).attr('x', bx + bScale(Math.max(0, o.profit)) + 6);
      valC.transition(t).attr('x', bx + bScale(o.cs) + 6);
      valP.text(money(o.profit));
      valC.text(money(o.cs));

      VERSIONS.forEach(function (v, i) { setOut(root, 'p' + i, money(prices[i])); });
      setOut(root, 'profit', money(o.profit));
      setOut(root, 'cs', money(o.cs));
      setOut(root, 'share', pct(o.profit / BEST_MENU.profit));
      var lines = SEGMENTS.map(function (seg, s) {
        var v = o.picks[s].v;
        if (v < 0) { return seg.name + ' buy nothing.'; }
        if (v === s) { return seg.name + ' buy ' + VERSIONS[v] + ', as intended.'; }
        return seg.name + (v < s ? ' trade down to ' : ' trade up to ') + VERSIONS[v] + '.';
      });
      setOut(root, 'story', lines.join(' '));
    }

    inputs.forEach(function (el) { el.addEventListener('input', update); });
    root.querySelector('[data-action=reset]').addEventListener('click', function () {
      inputs.forEach(function (el, i) { el.value = START[i]; });
      update();
    });
    root.querySelector('[data-action=best]').addEventListener('click', function () {
      inputs.forEach(function (el, i) { el.value = BEST_MENU.prices[i]; });
      update();
    });
    update();
  }

  /* =====================================================================
   * Decoy: an illustrative choice rule, not an estimated model.
   * Utility = features - 0.5 x price. Shares follow a logit.
   * A dominated option (worse on both price and features than another) loses
   * 2.5 utility. If it is dominated by exactly one plan, that plan gains a bonus
   * that grows as the decoy sits closer to it. Hands-on mode shrinks the bonus.
   * ===================================================================== */
  var PLANS = [
    { id: 'A', name: 'Basic', p: 8, q: 4, cls: 'wy-plan-a' },
    { id: 'B', name: 'Premium', p: 16, q: 8, cls: 'wy-plan-b' }
  ];
  var DECOY_START = { p: 25, q: 9 };
  var BONUS = { menu: 1.5, hands: 0.3 };

  function dominates(i, j) {
    return i.p <= j.p && i.q >= j.q && (i.p < j.p || i.q > j.q);
  }
  function decoyShares(opts, mode) {
    var u = opts.map(function (o) { return o.q - 0.5 * o.p; });
    opts.forEach(function (j, jj) {
      var doms = opts.filter(function (i) { return dominates(i, j); });
      if (doms.length) { u[jj] -= 2.5; }
      if (doms.length === 1) {
        var i = doms[0], ii = opts.indexOf(i);
        var dist = Math.sqrt(Math.pow((j.p - i.p) / 30, 2) + Math.pow((j.q - i.q) / 10, 2));
        u[ii] += BONUS[mode] * Math.exp(-dist / 0.35);
      }
    });
    var e = u.map(Math.exp), s = d3.sum(e);
    return e.map(function (v) { return v / s; });
  }

  function decoyExplorable(root) {
    var inP = root.querySelector('[name=dprice]');
    var inQ = root.querySelector('[name=dfeat]');
    var sel = root.querySelector('[name=mode]');
    var btnToggle = root.querySelector('[data-action=toggle]');
    var on = true;
    var DW = 640, DH = 430, DM = { top: 20, right: 24, bottom: 136, left: 52 };
    var svg = makeSvg(root.querySelector('.ix-chart'),
      'Price against features for a basic plan, a premium plan and a draggable decoy, with a bar of predicted plan shares underneath', DW, DH);
    var x = d3.scaleLinear().domain([0, 30]).range([DM.left, DW - DM.right]);
    var y = d3.scaleLinear().domain([0, 10]).range([DH - DM.bottom, DM.top]);
    var A = PLANS[0], B = PLANS[1];

    // zones where a decoy is dominated by exactly one plan
    svg.append('rect').attr('class', 'wy-zone wy-zone-b').attr('x', x(B.p)).attr('y', y(B.q))
      .attr('width', x(30) - x(B.p)).attr('height', y(A.q) - y(B.q));
    svg.append('rect').attr('class', 'wy-zone wy-zone-a').attr('x', x(A.p)).attr('y', y(A.q))
      .attr('width', x(B.p) - x(A.p)).attr('height', y(0) - y(A.q));
    svg.append('text').attr('class', 'ix-label wy-tiny').attr('x', x(29.5)).attr('y', y(B.q) + 14).attr('text-anchor', 'end')
      .text('a decoy here makes Premium look good');
    svg.append('text').attr('class', 'ix-label wy-tiny').attr('x', x(A.p) + 4).attr('y', y(0) - 8)
      .text('a decoy here makes Basic look good');

    svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(0,' + (DH - DM.bottom) + ')')
      .call(d3.axisBottom(x).ticks(6).tickFormat(money));
    svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(' + DM.left + ',0)').call(d3.axisLeft(y).ticks(5));
    svg.append('text').attr('class', 'ix-label wy-small').attr('x', (DM.left + DW - DM.right) / 2).attr('y', DH - DM.bottom + 36)
      .attr('text-anchor', 'middle').text('Price per month');
    svg.append('text').attr('class', 'ix-label wy-small').attr('transform', 'rotate(-90)')
      .attr('x', -(DM.top + DH - DM.bottom) / 2).attr('y', 15).attr('text-anchor', 'middle').text('Features (score out of 10)');

    PLANS.forEach(function (pl) {
      svg.append('circle').attr('class', 'wy-plan ' + pl.cls).attr('r', 11).attr('cx', x(pl.p)).attr('cy', y(pl.q));
      svg.append('text').attr('class', 'ix-label wy-small wy-strong').attr('x', x(pl.p)).attr('y', y(pl.q) - 18)
        .attr('text-anchor', 'middle').text(pl.name + ' ' + money(pl.p));
    });
    var link = svg.append('line').attr('class', 'wy-link');
    var decoy = svg.append('g').attr('class', 'wy-decoy-g');
    decoy.append('circle').attr('class', 'wy-decoy').attr('r', 11);
    var decoyLbl = decoy.append('text').attr('class', 'ix-label wy-small wy-strong').attr('y', -18).attr('text-anchor', 'middle');
    decoy.call(d3.drag().on('start drag', function (event) {
      inP.value = clamp(Math.round(x.invert(event.x) * 2) / 2, 0, 30);
      inQ.value = clamp(Math.round(y.invert(event.y) * 10) / 10, 0, 10);
      update();
    }));

    // share bars: without decoy, and with it
    var sb = DH - 78, sx = DM.left + 70, sw = DW - sx - DM.right;
    svg.append('text').attr('class', 'ix-label wy-small').attr('x', sx - 8).attr('y', sb + 15).attr('text-anchor', 'end').text('No decoy');
    svg.append('text').attr('class', 'ix-label wy-small').attr('x', sx - 8).attr('y', sb + 53).attr('text-anchor', 'end').text('With decoy');
    var rowBase = svg.append('g').attr('transform', 'translate(' + sx + ',' + sb + ')');
    var rowNow = svg.append('g').attr('transform', 'translate(' + sx + ',' + (sb + 38) + ')');
    var CLS = ['wy-plan-a', 'wy-plan-b', 'wy-decoy-fill'];
    function drawRow(g, sh, t) {
      var acc = 0;
      var data = sh.map(function (v, i) { var d = { i: i, x0: acc, v: v }; acc += v; return d; });
      g.selectAll('rect').data(data).join('rect').attr('class', function (d) { return CLS[d.i]; }).attr('height', 24)
        .transition(t).attr('x', function (d) { return d.x0 * sw; }).attr('width', function (d) { return Math.max(0, d.v * sw - 1); });
      g.selectAll('text').data(data).join('text').attr('class', 'wy-bar-text').attr('y', 16)
        .transition(t).attr('x', function (d) { return (d.x0 + d.v / 2) * sw; })
        .attr('text-anchor', 'middle').text(function (d) { return d.v >= 0.08 ? pct(d.v) : ''; });
    }
    var base = decoyShares(PLANS, 'menu');
    drawRow(rowBase, base, d3.transition().duration(0));

    var first = true;
    function update() {
      var D = { id: 'D', name: 'Decoy', p: clamp(+inP.value, 0, 30), q: clamp(+inQ.value, 0, 10) };
      var mode = sel.value === 'hands' ? 'hands' : 'menu';
      var opts = on ? PLANS.concat([D]) : PLANS;
      var sh = decoyShares(opts, mode);
      if (!on) { sh = sh.concat([0]); }
      var t = first ? d3.transition().duration(0) : d3.transition().duration(300);
      first = false;
      drawRow(rowNow, sh, t);
      decoy.attr('transform', 'translate(' + x(D.p) + ',' + y(D.q) + ')').attr('opacity', on ? 1 : 0.15);
      decoyLbl.text('Decoy ' + money2(D.p))
        .attr('y', D.q > 8.5 ? 28 : -18)
        .attr('text-anchor', D.p > 26 ? 'end' : D.p < 3 ? 'start' : 'middle')
        .attr('x', D.p > 26 ? 10 : D.p < 3 ? -10 : 0);

      var byA = dominates(A, D), byB = dominates(B, D);
      var target = on && byB && !byA ? B : on && byA && !byB ? A : null;
      if (target) {
        link.attr('opacity', 1).attr('x1', x(D.p)).attr('y1', y(D.q)).attr('x2', x(target.p)).attr('y2', y(target.q));
      } else { link.attr('opacity', 0); }

      setOut(root, 'a', pct(sh[0]));
      setOut(root, 'b', pct(sh[1]));
      setOut(root, 'd', pct(sh[2]));
      setOut(root, 'dp', money2(D.p));
      setOut(root, 'dq', D.q.toFixed(1));
      var change = sh[1] - base[1];
      var pts = Math.round(Math.abs(change) * 100);
      setOut(root, 'lift', pts === 0 ? 'no change' : (change > 0 ? '+' : '\u2212') + pts + (pts === 1 ? ' point' : ' points'));
      var msg;
      if (!on) { msg = 'No decoy: Basic and Premium split the market.'; }
      else if (target) { msg = 'The decoy is worse than ' + target.name + ' on both price and features, but not worse than the other plan on both. ' + target.name + ' now looks like a steal.'; }
      else if (byA && byB) { msg = 'The decoy is worse than both plans, so it flatters neither. It just sits there.'; }
      else if (dominates(D, A) || dominates(D, B)) { msg = 'This is not a decoy any more: it beats a real plan on both counts and takes its buyers.'; }
      else { msg = 'The decoy is a real third choice here, so it simply takes a share of its own.'; }
      if (mode === 'hands' && target) { msg += ' In hands-on mode the pull is much weaker.'; }
      setOut(root, 'msg', msg);
      btnToggle.textContent = on ? 'Remove the decoy' : 'Add the decoy back';
      btnToggle.setAttribute('aria-pressed', on ? 'false' : 'true');
    }

    inP.addEventListener('input', update);
    inQ.addEventListener('input', update);
    sel.addEventListener('change', update);
    btnToggle.addEventListener('click', function () { on = !on; update(); });
    root.querySelector('[data-action=classic]').addEventListener('click', function () {
      on = true; inP.value = B.p; inQ.value = 6; update();
    });
    root.querySelector('[data-action=reset]').addEventListener('click', function () {
      on = true; inP.value = DECOY_START.p; inQ.value = DECOY_START.q; sel.value = 'menu'; update();
    });
    update();
  }

  // Each figure starts on its own, so one failing chart does not stop the others.
  function each(name, fn) {
    document.querySelectorAll('[data-ix=' + name + ']').forEach(function (el) {
      try { fn(el); } catch (err) { if (window.console) { console.error(name, err); } }
    });
  }

  function init() {
    if (!window.Move37) { return; }
    each('what-would-you-pay-scrolly', psmScrolly);
    each('what-would-you-pay-psm', psmExplorable);
    each('what-would-you-pay-versioning', versioningExplorable);
    each('what-would-you-pay-decoy', decoyExplorable);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
