/* Sample explorable: price elasticity of demand on a straight-line demand curve.
 * Demand: Q = A - b * P. Revenue: R = P * Q. Point elasticity: E = -b * P / Q.
 * Needs d3 and Move37 (loaded by layout: interactive).
 */
(function () {
  var A = 100;                 // quantity bought when the price is zero
  var W = 640, H = 380;
  var M = { top: 20, right: 20, bottom: 48, left: 56 };

  var fmt = d3.format(',.0f');
  var fmt1 = d3.format('.2f');

  function demand(P, b) { return Math.max(0, A - b * P); }
  function elasticity(P, b) { var Q = demand(P, b); return Q > 0 ? -b * P / Q : -Infinity; }
  function verdict(E) {
    var e = Math.abs(E);
    if (Math.abs(e - 1) < 0.05) { return 'unit elastic'; }
    return e > 1 ? 'elastic' : 'inelastic';
  }

  function axes(svg, x, y, xLabel, yLabel) {
    svg.append('g').attr('class', 'ix-axis')
      .attr('transform', 'translate(0,' + (H - M.bottom) + ')')
      .call(d3.axisBottom(x).ticks(6));
    svg.append('g').attr('class', 'ix-axis')
      .attr('transform', 'translate(' + M.left + ',0)')
      .call(d3.axisLeft(y).ticks(5));
    svg.append('text').attr('class', 'ix-label')
      .attr('x', (M.left + W - M.right) / 2).attr('y', H - 8)
      .attr('text-anchor', 'middle').text(xLabel);
    svg.append('text').attr('class', 'ix-label')
      .attr('transform', 'rotate(-90)')
      .attr('x', -(M.top + H - M.bottom) / 2).attr('y', 16)
      .attr('text-anchor', 'middle').text(yLabel);
  }

  function makeSvg(container, label) {
    return d3.select(container).append('svg')
      .attr('viewBox', '0 0 ' + W + ' ' + H)
      .attr('role', 'img')
      .attr('aria-label', label);
  }

  /* ---------- 1. The explorable: drag price and slope ---------- */
  function explorable(root) {
    var priceInput = root.querySelector('[name=price]');
    var slopeInput = root.querySelector('[name=slope]');
    var out = function (k) { return root.querySelector('[data-out=' + k + ']'); };

    var x = d3.scaleLinear().domain([0, A]).range([M.left, W - M.right]);       // quantity
    var y = d3.scaleLinear().domain([0, 200]).range([H - M.bottom, M.top]);     // price

    var svg = makeSvg(root.querySelector('.ix-chart'),
      'Demand curve with a shaded revenue box at the chosen price');
    axes(svg, x, y, 'Quantity bought (units per week)', 'Price (₹)');

    var rect = svg.append('rect').attr('class', 'ix-area');
    var line = svg.append('line').attr('class', 'ix-line');
    var dot = svg.append('circle').attr('class', 'ix-dot').attr('r', 7);

    function update() {
      var b = +slopeInput.value;
      var maxP = A / b;
      priceInput.max = Math.floor(maxP - 1);
      var P = Math.min(+priceInput.value, +priceInput.max);
      priceInput.value = P;
      var Q = demand(P, b), E = elasticity(P, b), R = P * Q;

      line.attr('x1', x(0)).attr('y1', y(maxP)).attr('x2', x(A)).attr('y2', y(0));
      rect.attr('x', x(0)).attr('y', y(P)).attr('width', x(Q) - x(0)).attr('height', y(0) - y(P));
      dot.attr('cx', x(Q)).attr('cy', y(P));

      var change = Math.abs(E) - 1; // % change in revenue from a 1% price cut (approx.)
      out('price').textContent = '₹' + fmt(P);
      out('qty').textContent = fmt(Q);
      out('rev').textContent = '₹' + fmt(R);
      out('e').textContent = fmt1(E);
      out('verdict').textContent = verdict(E);
      out('cut').textContent = (change >= 0 ? 'raises' : 'lowers') + ' revenue by about ' +
        fmt1(Math.abs(change)) + '%';
    }

    priceInput.addEventListener('input', update);
    slopeInput.addEventListener('input', update);
    update();
  }

  /* ---------- 2. The scrollytelling chart ---------- */
  function scrolly(root) {
    var b = 1;
    var graphic = root.querySelector('.ix-scrolly__graphic .ix-chart');

    var x = d3.scaleLinear().domain([0, A]).range([M.left, W - M.right]);    // price
    var yQ = d3.scaleLinear().domain([0, A]).range([H - M.bottom, M.top]);   // quantity
    var yR = d3.scaleLinear().domain([0, 2600]).range([H - M.bottom, M.top]); // revenue

    var svg = makeSvg(graphic, 'Revenue at each price, rising to a peak at the midpoint of demand');
    axes(svg, x, yR, 'Price (₹)', 'Weekly revenue (₹)');

    var prices = d3.range(0, A + 0.5, 1);
    var revPath = svg.append('path').attr('class', 'ix-line ix-line--alt')
      .attr('d', d3.line().x(function (p) { return x(p); })
        .y(function (p) { return yR(p * demand(p, b)); })(prices));
    var len = revPath.node().getTotalLength();
    revPath.attr('stroke-dasharray', len).attr('stroke-dashoffset', len);

    var dot = svg.append('circle').attr('class', 'ix-dot').attr('r', 8)
      .attr('cx', x(80)).attr('cy', yR(80 * demand(80, b)));
    var tag = svg.append('text').attr('class', 'ix-label').attr('text-anchor', 'middle');

    // price shown at each step, and how much of the revenue curve is drawn
    var states = [
      { P: 80, draw: 0.2 },
      { P: 65, draw: 0.35 },
      { P: 50, draw: 0.5 },
      { P: 25, draw: 0.75 },
      { P: 50, draw: 1 }
    ];

    Move37.scrolly(root, function (i) {
      var s = states[i] || states[0];
      var R = s.P * demand(s.P, b);
      var t = d3.transition().duration(700);
      revPath.transition(t).attr('stroke-dashoffset', len * (1 - s.draw));
      dot.transition(t).attr('cx', x(s.P)).attr('cy', yR(R));
      tag.transition(t).attr('x', x(s.P)).attr('y', yR(R) - 16)
        .text('₹' + fmt(s.P) + ' → ₹' + fmt(R) + ' (E = ' + fmt1(elasticity(s.P, b)) + ')');
    });
  }

  function init() {
    if (!window.d3) { return; }
    document.querySelectorAll('[data-ix=elasticity-explorable]').forEach(explorable);
    document.querySelectorAll('[data-ix=elasticity-scrolly]').forEach(scrolly);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
