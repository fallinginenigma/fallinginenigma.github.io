/* Profit is not cash: three explorables.
 *  1. A small T-shirt shop run month by month: cumulative profit (accrual timing)
 *     against cash generated (actual timing). Used by the scrolly and by the slider figure.
 *  2. The cash conversion cycle as a timeline: CCC = DIO + DSO - DPO.
 *  3. Self-funded growth limit: g_max = m / (k - m), k = CCC/365 x COGS/Sales.
 * All numbers are illustrative. Needs d3 and Move37 (loaded by layout: interactive).
 */
(function () {
  var W = 640, H = 380;
  var M = { top: 24, right: 96, bottom: 48, left: 60 };

  var fmt1 = d3.format(',.1f');
  var fmt0 = d3.format(',.0f');
  var pct = d3.format('.0%');

  function makeSvg(container, label) {
    return d3.select(container).append('svg')
      .attr('viewBox', '0 0 ' + W + ' ' + H)
      .attr('role', 'img')
      .attr('aria-label', label);
  }

  function axisLabels(svg, xLabel, yLabel) {
    svg.append('text').attr('class', 'ix-label')
      .attr('x', (M.left + W - M.right) / 2).attr('y', H - 8)
      .attr('text-anchor', 'middle').text(xLabel);
    svg.append('text').attr('class', 'ix-label')
      .attr('transform', 'rotate(-90)')
      .attr('x', -(M.top + H - M.bottom) / 2).attr('y', 16)
      .attr('text-anchor', 'middle').text(yLabel);
  }

  function lakh(v) { return (v < 0 ? '−₹' : '₹') + fmt1(Math.abs(v)) + ' lakh'; }

  /* ---------- The shop model ---------- */
  // Illustrative shop: sales start at ₹4 lakh a month, 30% gross margin,
  // ₹0.6 lakh of rent and salaries a month, ₹9 lakh of opening cash.
  var SHOP = { S0: 4, gm: 0.3, F: 0.6, cash0: 9, odLimit: 4, machineCost: 5, machineMonth: 4, life: 60 };
  var MONTHS = 12;

  // Move each month's flow by `delay` months (fractional delays split across two months).
  // Anything that would land before month 1 lands in month 1 (the shop opens then).
  function shift(flow, delay, n) {
    var out = [];
    for (var i = 0; i <= n; i++) { out.push(0); }
    for (var m = 1; m < flow.length; m++) {
      var v = flow[m];
      if (!v) { continue; }
      var t = m + delay, k = Math.floor(t), f = t - k;
      var parts = [[k, 1 - f], [k + 1, f]];
      for (var j = 0; j < 2; j++) {
        if (parts[j][1] <= 0) { continue; }
        var mm = Math.max(1, parts[j][0]);
        if (mm <= n) { out[mm] += v * parts[j][1]; }
      }
    }
    return out;
  }

  function simulate(o) {
    var L = MONTHS + 6, S = [0], C = [0], m;
    for (m = 1; m <= L; m++) {
      S.push(SHOP.S0 * Math.pow(1 + o.g, m - 1));
      C.push(S[m] * (1 - SHOP.gm));
    }
    var cashIn = shift(S.slice(0, MONTHS + 1), o.dso / 30, MONTHS); // customers pay dso days later
    var buys = shift(C, -o.dio / 30, L);                             // stock bought dio days before it sells
    var pays = shift(buys, o.dpo / 30, MONTHS);                      // suppliers paid dpo days after buying
    var floor = -(SHOP.cash0 + (o.od ? SHOP.odLimit : 0));
    var rows = [{ t: 0, profit: 0, cash: 0 }], cp = 0, cc = 0, low = 0, runout = null;
    for (var t = 1; t <= MONTHS; t++) {
      var capex = (o.machine && t === SHOP.machineMonth) ? SHOP.machineCost : 0;
      var dep = (o.machine && t >= SHOP.machineMonth) ? SHOP.machineCost / SHOP.life : 0;
      cp += S[t] - C[t] - SHOP.F - dep;                  // accrual profit
      cc += cashIn[t] - pays[t] - SHOP.F - capex;        // cash actually in minus out
      low = Math.min(low, cc);
      if (runout === null && cc < floor - 1e-9) { runout = t; }
      rows.push({ t: t, profit: cp, cash: cc });
    }
    return { rows: rows, profit: cp, cash: cc, low: low, runout: runout, floor: floor };
  }

  function shopChart(container, label) {
    var svg = makeSvg(container, label);
    var x = d3.scaleLinear().domain([0, MONTHS]).range([M.left, W - M.right]);
    var y = d3.scaleLinear().range([H - M.bottom, M.top]);
    var gx = svg.append('g').attr('class', 'ix-axis')
      .attr('transform', 'translate(0,' + (H - M.bottom) + ')')
      .call(d3.axisBottom(x).ticks(12).tickFormat(d3.format('d')));
    var gy = svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(' + M.left + ',0)');
    axisLabels(svg, 'Month', 'Running total (₹ lakh)');
    var gap = svg.append('path').attr('class', 'ix-area');
    var zero = svg.append('line').attr('class', 'pnc-zero');
    var floorLine = svg.append('line').attr('class', 'pnc-floor');
    var floorText = svg.append('text').attr('class', 'pnc-warn').attr('text-anchor', 'end');
    var pLine = svg.append('path').attr('class', 'ix-line');
    var cLine = svg.append('path').attr('class', 'ix-line ix-line--alt');
    var pTag = svg.append('text').attr('class', 'ix-label');
    var cTag = svg.append('text').attr('class', 'ix-label');
    var dot = svg.append('circle').attr('class', 'ix-dot').attr('r', 6).style('opacity', 0);
    gx.raise();

    return function draw(res, animate) {
      var vals = [res.floor, 0];
      res.rows.forEach(function (r) { vals.push(r.profit, r.cash); });
      y.domain(d3.extent(vals)).nice();
      var t = d3.transition().duration(animate ? 600 : 0);
      gy.call(d3.axisLeft(y).ticks(6)); // no axis transition: keeps ticks crisp and avoids transform tweening
      var lp = d3.line().x(function (r) { return x(r.t); }).y(function (r) { return y(r.profit); });
      var lc = d3.line().x(function (r) { return x(r.t); }).y(function (r) { return y(r.cash); });
      var area = d3.area().x(function (r) { return x(r.t); })
        .y0(function (r) { return y(r.cash); }).y1(function (r) { return y(r.profit); });
      pLine.datum(res.rows).transition(t).attr('d', lp);
      cLine.datum(res.rows).transition(t).attr('d', lc);
      gap.datum(res.rows).transition(t).attr('d', area);
      zero.transition(t).attr('x1', x(0)).attr('x2', x(MONTHS)).attr('y1', y(0)).attr('y2', y(0));
      floorLine.transition(t).attr('x1', x(0)).attr('x2', x(MONTHS)).attr('y1', y(res.floor)).attr('y2', y(res.floor));
      floorText.transition(t).attr('x', x(MONTHS)).attr('y', y(res.floor) + 16).text('Cash runs out');
      var last = res.rows[res.rows.length - 1];
      var py = y(last.profit), cy = y(last.cash);
      if (Math.abs(py - cy) < 16) { if (py <= cy) { py -= 8; cy += 8; } else { py += 8; cy -= 8; } }
      pTag.transition(t).attr('x', x(MONTHS) + 6).attr('y', py + 4).text('Profit ' + fmt1(last.profit));
      cTag.transition(t).attr('x', x(MONTHS) + 6).attr('y', cy + 4).text('Cash ' + fmt1(last.cash));
      if (res.runout) {
        var r = res.rows[res.runout];
        dot.transition(t).style('opacity', 1).attr('cx', x(r.t)).attr('cy', y(r.cash));
      } else {
        dot.transition(t).style('opacity', 0);
      }
    };
  }

  function runoutText(res) {
    return res.runout ? 'month ' + res.runout : 'not this year';
  }

  /* ---------- 1a. Scrolly: the shop, one decision at a time ---------- */
  function shopScrolly(root) {
    var draw = shopChart(root.querySelector('.ix-scrolly__graphic .ix-chart'),
      'Running profit and cash for an illustrative shop as its terms change, one step at a time');
    var states = [
      { dso: 0, dio: 30, dpo: 30, g: 0, machine: false, od: false },
      { dso: 60, dio: 30, dpo: 30, g: 0, machine: false, od: false },
      { dso: 60, dio: 30, dpo: 30, g: 0.1, machine: false, od: false },
      { dso: 60, dio: 30, dpo: 30, g: 0.1, machine: true, od: false },
      { dso: 60, dio: 30, dpo: 60, g: 0.1, machine: true, od: false }
    ];
    var first = true;
    Move37.scrolly(root, function (i) {
      draw(simulate(states[i] || states[0]), !first);
      first = false;
    });
  }

  /* ---------- 1b. Explorable: run the shop yourself ---------- */
  function shopExplorable(root) {
    var q = function (s) { return root.querySelector(s); };
    var out = function (k) { return root.querySelector('[data-out=' + k + ']'); };
    var inputs = ['dso', 'dio', 'dpo', 'g'].map(function (n) { return q('[name=' + n + ']'); });
    var machine = q('[name=machine]'), od = q('[name=od]');
    var draw = shopChart(q('.ix-chart'),
      'Running profit and cash for an illustrative shop, with the terms you choose');

    function update() {
      var o = {
        dso: +q('[name=dso]').value, dio: +q('[name=dio]').value, dpo: +q('[name=dpo]').value,
        g: +q('[name=g]').value / 100, machine: machine.checked, od: od.checked
      };
      var res = simulate(o);
      out('dso').textContent = o.dso + ' days';
      out('dio').textContent = o.dio + ' days';
      out('dpo').textContent = o.dpo + ' days';
      out('g').textContent = pct(o.g) + ' a month';
      out('profit').textContent = lakh(res.profit);
      out('cash').textContent = lakh(res.cash);
      out('accruals').textContent = lakh(res.profit - res.cash);
      out('low').textContent = lakh(SHOP.cash0 + res.low);
      out('runout').textContent = runoutText(res);
      draw(res, false);
    }
    inputs.forEach(function (el) { el.addEventListener('input', update); });
    machine.addEventListener('change', update);
    od.addEventListener('change', update);
    update();
  }

  /* ---------- 2. The cash conversion cycle ---------- */
  var COGS_SHARE = 0.5; // illustrative: cost of goods is half of sales

  function cccExplorable(root) {
    var q = function (s) { return root.querySelector(s); };
    var out = function (k) { return root.querySelector('[data-out=' + k + ']'); };
    var dio = q('[name=dio]'), dso = q('[name=dso]'), dpo = q('[name=dpo]'), sales = q('[name=sales]');
    var h = 240;
    var svg = d3.select(q('.ix-chart')).append('svg')
      .attr('viewBox', '0 0 ' + W + ' ' + h)
      .attr('role', 'img')
      .attr('aria-label', 'Timeline of inventory days and receivable days, with payable days below, and the cash conversion cycle between them');
    var x = d3.scaleLinear().domain([0, 450]).range([M.left, W - 24]);
    var gx = svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(0,' + (h - 40) + ')');
    svg.append('text').attr('class', 'ix-label').attr('x', (M.left + W - 24) / 2).attr('y', h - 6)
      .attr('text-anchor', 'middle').text('Days after you pay for stock');
    var yTop = 40, yBot = 120, bh = 30;
    var inv = svg.append('rect').attr('class', 'pnc-bar--inv').attr('y', yTop).attr('height', bh);
    var ar = svg.append('rect').attr('class', 'pnc-bar--ar').attr('y', yTop).attr('height', bh);
    var ap = svg.append('rect').attr('class', 'pnc-bar--ap').attr('y', yBot).attr('height', bh);
    var invT = svg.append('text').attr('class', 'ix-label').attr('y', yTop - 8);
    var arT = svg.append('text').attr('class', 'ix-label').attr('y', yTop - 8);
    var apT = svg.append('text').attr('class', 'ix-label').attr('y', yBot + bh + 16);
    var br = svg.append('path').attr('class', 'pnc-bracket');
    var brT = svg.append('text').attr('class', 'pnc-label-strong').attr('text-anchor', 'middle');

    function update() {
      var a = +dio.value, b = +dso.value, c = +dpo.value, s = +sales.value;
      var ccc = a + b - c;
      var far = Math.max(a + b, c);
      x.domain([0, Math.max(300, far * 1.1)]);
      gx.call(d3.axisBottom(x).ticks(8));
      inv.attr('x', x(0)).attr('width', x(a) - x(0));
      ar.attr('x', x(a)).attr('width', x(a + b) - x(a));
      ap.attr('x', x(0)).attr('width', x(c) - x(0));
      invT.attr('x', x(0)).text('Stock sits ' + a + 'd');
      arT.attr('x', x(a) + 4).text('Customers pay ' + b + 'd');
      apT.attr('x', x(0)).text('You pay suppliers at ' + c + 'd');
      var x0 = x(c), x1 = x(a + b), yb = (yTop + bh + yBot) / 2;
      br.attr('class', 'pnc-bracket' + (ccc < 0 ? ' pnc-bracket--neg' : ''))
        .attr('d', 'M' + x0 + ',' + (yb - 6) + 'V' + (yb + 6) + 'M' + x0 + ',' + yb + 'H' + x1 +
          'M' + x1 + ',' + (yb - 6) + 'V' + (yb + 6));
      brT.attr('x', (x0 + x1) / 2).attr('y', yb - 6)
        .text(ccc >= 0 ? 'Cash gap ' + ccc + ' days' : 'Cash arrives ' + (-ccc) + ' days early');
      // cash tied up: stock and payables are carried at cost, receivables at the selling price
      var cogsDay = s * COGS_SHARE / 365, salesDay = s / 365;
      var tied = cogsDay * (a - c) + salesDay * b;
      out('dio').textContent = a;
      out('dso').textContent = b;
      out('dpo').textContent = c;
      out('sales').textContent = '₹' + fmt0(s) + ' crore';
      out('ccc').textContent = ccc + ' days';
      out('tied').textContent = (tied < 0 ? '−₹' : '₹') + fmt0(Math.abs(tied)) + ' crore';
      out('simple').textContent = (ccc < 0 ? '−₹' : '₹') + fmt0(Math.abs(cogsDay * ccc)) + ' crore';
    }
    [dio, dso, dpo, sales].forEach(function (el) { el.addEventListener('input', update); });
    root.querySelectorAll('button[data-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var p = btn.getAttribute('data-preset').split(',');
        dio.value = p[0]; dso.value = p[1]; dpo.value = p[2];
        update();
      });
    });
    update();
  }

  /* ---------- 3. How fast can you afford to grow? ---------- */
  function growthLimit(m, ccc, cogs) {
    var k = ccc / 365 * cogs;
    return { k: k, g: k > m ? m / (k - m) : Infinity };
  }

  function growthExplorable(root) {
    var q = function (s) { return root.querySelector(s); };
    var out = function (k) { return root.querySelector('[data-out=' + k + ']'); };
    var mIn = q('[name=margin]'), cIn = q('[name=ccc]'), sIn = q('[name=cogs]'), gIn = q('[name=target]');
    var svg = makeSvg(q('.ix-chart'),
      'Self-funded growth limit falling as the cash conversion cycle gets longer, with your target growth as a dot');
    var x = d3.scaleLinear().domain([0, 250]).range([M.left, W - M.right]);
    var y = d3.scaleLinear().domain([0, 1]).range([H - M.bottom, M.top]);
    svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(0,' + (H - M.bottom) + ')')
      .call(d3.axisBottom(x).ticks(5));
    svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(' + M.left + ',0)')
      .call(d3.axisLeft(y).ticks(5).tickFormat(pct));
    axisLabels(svg, 'Cash conversion cycle (days)', 'Growth a year');
    var clipId = 'pnc-growth-clip';
    svg.append('clipPath').attr('id', clipId).append('rect')
      .attr('x', M.left).attr('y', M.top).attr('width', W - M.left - M.right).attr('height', H - M.top - M.bottom);
    var under = svg.append('path').attr('class', 'ix-area').attr('clip-path', 'url(#' + clipId + ')');
    var line = svg.append('path').attr('class', 'ix-line').attr('clip-path', 'url(#' + clipId + ')');
    var lineTag = svg.append('text').attr('class', 'ix-label');
    var gapBar = svg.append('line').attr('class', 'pnc-gap');
    var dot = svg.append('circle').attr('class', 'ix-dot').attr('r', 8);
    var dotTag = svg.append('text').attr('class', 'ix-label').attr('text-anchor', 'middle');
    var SALES = 100; // ₹ crore of sales this year, illustrative

    function update() {
      var m = +mIn.value / 100, ccc = +cIn.value, cogs = +sIn.value / 100, target = +gIn.value / 100;
      var days = d3.range(0, 251, 2);
      var pts = days.map(function (d) { var g = growthLimit(m, d, cogs).g; return [d, Math.min(g, 1.2)]; });
      line.attr('d', d3.line().x(function (p) { return x(p[0]); }).y(function (p) { return y(p[1]); })(pts));
      under.attr('d', d3.area().x(function (p) { return x(p[0]); }).y0(y(0)).y1(function (p) { return y(p[1]); })(pts));
      var mid = pts.filter(function (p) { return p[1] < 0.95; })[0] || pts[pts.length - 1];
      lineTag.attr('x', x(mid[0]) + 8).attr('y', y(mid[1]) - 8).text('Self-funded limit');
      var lim = growthLimit(m, ccc, cogs);
      var gCap = Math.min(lim.g, 1);
      var tY = Math.min(target, 1);
      dot.attr('cx', x(ccc)).attr('cy', y(tY));
      var short = target > lim.g;
      gapBar.style('opacity', short ? 1 : 0)
        .attr('x1', x(ccc)).attr('x2', x(ccc)).attr('y1', y(gCap)).attr('y2', y(tY));
      // Extra working capital needed next year minus profit earned next year, per ₹100 crore of sales now
      var gap = lim.k * target * SALES - m * (1 + target) * SALES;
      dotTag.attr('x', x(ccc)).attr('y', y(tY) - 14)
        .text(short ? 'Funding gap ₹' + fmt1(gap) + ' crore a year' : 'Your target: self-funded');
      out('k').textContent = pct(lim.k);
      out('limit').textContent = isFinite(lim.g) ? pct(lim.g) + ' a year' : 'no limit (profit covers the cash)';
      out('gap').textContent = short ? '₹' + fmt1(gap) + ' crore' : 'none';
      out('margin').textContent = pct(m);
      out('ccc').textContent = ccc + ' days';
      out('cogs').textContent = pct(cogs);
      out('target').textContent = pct(target);
    }
    [mIn, cIn, sIn, gIn].forEach(function (el) { el.addEventListener('input', update); });
    q('button[name=cut]').addEventListener('click', function () {
      cIn.value = Math.max(0, +cIn.value - 30);
      update();
    });
    update();
  }

  function init() {
    if (!window.d3) { return; }
    document.querySelectorAll('[data-ix=profit-is-not-cash-scrolly]').forEach(shopScrolly);
    document.querySelectorAll('[data-ix=profit-is-not-cash-shop]').forEach(shopExplorable);
    document.querySelectorAll('[data-ix=profit-is-not-cash-ccc]').forEach(cccExplorable);
    document.querySelectorAll('[data-ix=profit-is-not-cash-growth]').forEach(growthExplorable);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
