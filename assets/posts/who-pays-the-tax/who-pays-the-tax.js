/* "Who really pays the tax?" explorables: tax incidence and deadweight loss.
 *
 * Every market here is a pair of straight lines through the same starting point,
 * Q0 = 10 units and P0 = Rs 100, drawn so that they have the chosen elasticities there:
 *   demand  P = P0 + (Q - Q0) * P0 / (eD * Q0)
 *   supply  P = P0 + (Q - Q0) * P0 / (eS * Q0)
 * With eD = -1 and eS = 5/3 these are the homework mango demand P = 200 - 10Q and
 * the invented supply P = 40 + 6Q.
 *
 * A per-unit tax t opens a wedge between what buyers pay (Pb) and what sellers keep (Ps):
 *   Pb = P0 + t * eS / (eS - eD),  Ps = Pb - t,  Qt = Q0 + (eD * Q0 / P0) * (Pb - P0)
 *   revenue = t * Qt,  deadweight loss = t * (Q0 - Qt) / 2
 * All numbers are illustrative. Needs d3 and Move37 (loaded by layout: interactive).
 */
(function () {
  var Q0 = 10, P0 = 100;
  var MANGO = { eD: -1, eS: 5 / 3 };
  var fmt = d3.format(',.0f');
  var fmt1 = d3.format('.1f');
  var fmt2 = d3.format('.2f');
  var pct = d3.format('.0%');
  var clipId = 0;

  function rs(v) { return '₹' + fmt(v); }

  /* ---------- the model ---------- */
  function market(eD, eS) {
    var dSlope = P0 / (eD * Q0);   // dP/dQ along demand (negative)
    var sSlope = P0 / (eS * Q0);   // dP/dQ along supply (positive)
    var m = {
      eD: eD, eS: eS,
      demandP: function (Q) { return P0 + (Q - Q0) * dSlope; },
      supplyP: function (Q) { return P0 + (Q - Q0) * sSlope; }
    };
    m.tax = function (t) {
      var buyerShare = eS / (eS - eD);
      var Pb = P0 + t * buyerShare;
      var Qt = Q0 + (eD * Q0 / P0) * (Pb - P0);
      if (Qt < 0) { Qt = 0; }
      var Ps = Pb - t;
      return {
        t: t, Pb: Pb, Ps: Ps, Qt: Qt,
        buyerShare: buyerShare,
        buyerBurden: Pb - P0,
        sellerBurden: P0 - Ps,
        revenue: t * Qt,
        dwl: 0.5 * t * (Q0 - Qt),
        cs: 0.5 * Qt * (m.demandP(0) - Pb),
        ps: 0.5 * Qt * (Ps - m.supplyP(0))
      };
    };
    return m;
  }

  /* ---------- a reusable supply and demand chart ---------- */
  function makeSvg(container, w, h, label) {
    return d3.select(container).append('svg')
      .attr('viewBox', '0 0 ' + w + ' ' + h)
      .attr('role', 'img')
      .attr('aria-label', label);
  }

  function axes(svg, x, y, W, H, M, xLabel, yLabel, yFormat) {
    svg.append('g').attr('class', 'ix-axis')
      .attr('transform', 'translate(0,' + (H - M.bottom) + ')')
      .call(d3.axisBottom(x).ticks(5));
    svg.append('g').attr('class', 'ix-axis')
      .attr('transform', 'translate(' + M.left + ',0)')
      .call(d3.axisLeft(y).ticks(5).tickFormat(yFormat || null));
    svg.append('text').attr('class', 'ix-label')
      .attr('x', (M.left + W - M.right) / 2).attr('y', H - 6)
      .attr('text-anchor', 'middle').text(xLabel);
    svg.append('text').attr('class', 'ix-label')
      .attr('transform', 'rotate(-90)')
      .attr('x', -(M.top + H - M.bottom) / 2).attr('y', 14)
      .attr('text-anchor', 'middle').text(yLabel);
  }

  function marketChart(container, opts) {
    var W = opts.width || 640, H = opts.height || 400;
    var M = { top: 20, right: 24, bottom: 46, left: 56 };
    var x = d3.scaleLinear().domain([0, 20]).range([M.left, W - M.right]);
    var y = d3.scaleLinear().domain([0, opts.maxP || 220]).range([H - M.bottom, M.top]);
    var svg = makeSvg(container, W, H, opts.label);
    axes(svg, x, y, W, H, M, 'Mangoes traded (units)', 'Price (₹)');

    var id = 'wpt-clip-' + (++clipId);
    svg.append('clipPath').attr('id', id).append('rect')
      .attr('x', M.left).attr('y', M.top)
      .attr('width', W - M.left - M.right).attr('height', H - M.top - M.bottom);
    var g = svg.append('g').attr('clip-path', 'url(#' + id + ')');

    var cs = g.append('path').attr('class', 'wpt-cs');
    var ps = g.append('path').attr('class', 'wpt-ps');
    var revBuy = g.append('rect').attr('class', 'wpt-buyers');
    var revSell = g.append('rect').attr('class', 'wpt-sellers');
    var dwl = g.append('path').attr('class', 'wpt-dwl');
    var ref = g.append('line').attr('class', 'wpt-ref');
    var demand = g.append('line').attr('class', 'wpt-demand');
    var supply = g.append('line').attr('class', 'wpt-supply');
    var shifted = g.append('line').attr('class', 'wpt-shifted');
    var wedge = g.append('line').attr('class', 'wpt-wedge');
    var dot0 = g.append('circle').attr('class', 'ix-dot').attr('r', 6);
    var dot1 = g.append('circle').attr('class', 'ix-dot').attr('r', 6);

    var lbl = svg.append('g');
    var lDemand = lbl.append('text').attr('class', 'ix-label').text('Demand');
    var lSupply = lbl.append('text').attr('class', 'ix-label').text('Supply');
    var lPb = lbl.append('text').attr('class', 'ix-label').attr('text-anchor', 'start');
    var lPs = lbl.append('text').attr('class', 'ix-label').attr('text-anchor', 'start');
    var lNote = lbl.append('text').attr('class', 'ix-label').attr('text-anchor', 'start');
    var lNote2 = lbl.append('text').attr('class', 'wpt-small').attr('text-anchor', 'start');

    function seg(sel, f, q1, q2) {
      sel.attr('x1', x(q1)).attr('y1', y(f(q1))).attr('x2', x(q2)).attr('y2', y(f(q2)));
    }
    function labelAtEdge(sel, f, rising) {
      // put the label where the line leaves the plot on the right or the top
      var maxP = y.domain()[1];
      var q = 19.5;
      if (f(q) > maxP * 0.95 || f(q) < 0) {
        // find Q where the line reaches 92% of the top (or the bottom)
        var target = rising ? maxP * 0.92 : 6;
        var f0 = f(0), f20 = f(20);
        q = (target - f0) / ((f20 - f0) / 20);
        q = Math.max(0.5, Math.min(19.5, q));
      }
      sel.attr('x', x(q) - 6).attr('y', y(f(q)) - 8).attr('text-anchor', 'end');
    }

    function update(st) {
      var m = market(st.eD, st.eS);
      var r = m.tax(st.t);
      var show = st.show || {};
      var on = function (k) { return show[k] ? 1 : 0; };
      var dur = st.animate ? 600 : 0;
      function tr(sel) { return dur ? sel.transition().duration(dur) : sel; }

      var taxOnBuyers = st.side === 'buyers';
      var shiftedF = taxOnBuyers ?
        function (Q) { return m.demandP(Q) - st.t; } :
        function (Q) { return m.supplyP(Q) + st.t; };

      tr(demand).call(seg, m.demandP, 0, 20);
      tr(supply).call(seg, m.supplyP, 0, 20);
      shifted.attr('class', 'wpt-shifted ' + (taxOnBuyers ? 'wpt-demand' : 'wpt-supply'));
      tr(shifted).call(seg, shiftedF, 0, 20)
        .attr('opacity', on('shift') && st.t > 0 ? 1 : 0);
      ref.attr('x1', x(0)).attr('x2', x(Q0)).attr('y1', y(P0)).attr('y2', y(P0));

      // surplus triangles at the taxed quantity
      var dTop = m.demandP(0), sBot = m.supplyP(0);
      tr(cs).attr('d', 'M' + x(0) + ',' + y(dTop) + 'L' + x(r.Qt) + ',' + y(r.Pb) + 'L' + x(0) + ',' + y(r.Pb) + 'Z')
        .attr('opacity', on('surplus'));
      tr(ps).attr('d', 'M' + x(0) + ',' + y(sBot) + 'L' + x(r.Qt) + ',' + y(r.Ps) + 'L' + x(0) + ',' + y(r.Ps) + 'Z')
        .attr('opacity', on('surplus'));

      // tax revenue, split into the part buyers carry and the part sellers carry
      tr(revBuy).attr('x', x(0)).attr('width', x(r.Qt) - x(0))
        .attr('y', y(r.Pb)).attr('height', Math.max(0, y(P0) - y(r.Pb)))
        .attr('opacity', on('revenue'));
      tr(revSell).attr('x', x(0)).attr('width', x(r.Qt) - x(0))
        .attr('y', y(P0)).attr('height', Math.max(0, y(r.Ps) - y(P0)))
        .attr('opacity', on('revenue'));

      tr(dwl).attr('d', 'M' + x(r.Qt) + ',' + y(r.Pb) + 'L' + x(Q0) + ',' + y(P0) +
        'L' + x(r.Qt) + ',' + y(r.Ps) + 'Z').attr('opacity', on('dwl') && st.t > 0 ? 1 : 0);

      tr(wedge).attr('x1', x(r.Qt)).attr('x2', x(r.Qt)).attr('y1', y(r.Pb)).attr('y2', y(r.Ps))
        .attr('opacity', on('wedge') && st.t > 0 ? 1 : 0);

      dot0.attr('cx', x(Q0)).attr('cy', y(P0)).attr('opacity', st.t > 0 && on('shift') ? 0.45 : 1);
      tr(dot1).attr('cx', x(r.Qt)).attr('cy', y(taxOnBuyers ? r.Ps : r.Pb))
        .attr('opacity', on('shift') && st.t > 0 ? 1 : 0);

      labelAtEdge(lDemand, m.demandP, false);
      labelAtEdge(lSupply, m.supplyP, true);

      var showPrices = on('wedge') && st.t > 0;
      lPb.attr('x', x(0) + 6).attr('y', y(r.Pb) - 6)
        .text('Buyers pay ' + rs(r.Pb)).attr('opacity', showPrices ? 1 : 0);
      lPs.attr('x', x(0) + 6).attr('y', y(r.Ps) + 16)
        .text('Sellers keep ' + rs(r.Ps)).attr('opacity', showPrices ? 1 : 0);

      var note = st.note ? st.note(r) : '';
      lNote.attr('x', x(11)).attr('y', y(opts.maxP || 220) + 16).text(note);
      lNote2.attr('x', x(11)).attr('y', y(opts.maxP || 220) + 34).text(st.note2 ? st.note2(r) : '');
      return r;
    }
    return { update: update };
  }

  /* ---------- 1. Scrollytelling: the Rs 16 mango tax, step by step ---------- */
  function scrolly(root) {
    var chart = marketChart(root.querySelector('.ix-scrolly__graphic .ix-chart'), {
      label: 'Mango market: demand and supply, a Rs 16 tax, the price wedge, tax revenue and the deadweight loss triangle'
    });
    var base = { eD: MANGO.eD, eS: MANGO.eS, animate: true };
    var states = [
      { t: 0, side: 'sellers', show: { surplus: 1 },
        note: function (r) { return 'Buyers\u2019 surplus ' + rs(r.cs) + ', sellers\u2019 ' + rs(r.ps); } },
      { t: 16, side: 'sellers', show: { shift: 1 },
        note: function (r) { return 'Supply moves up by ₹16; trade falls to ' + fmt(r.Qt); } },
      { t: 16, side: 'sellers', show: { shift: 1, wedge: 1 },
        note: function (r) { return 'Buyers +' + rs(r.buyerBurden) + ', sellers \u2212' + rs(r.sellerBurden); } },
      { t: 16, side: 'sellers', show: { shift: 1, wedge: 1, revenue: 1, surplus: 1 },
        note: function (r) { return 'Tax collected ' + rs(r.revenue); },
        note2: function (r) { return 'Surplus left: buyers ' + rs(r.cs) + ', sellers ' + rs(r.ps); } },
      { t: 16, side: 'sellers', show: { shift: 1, wedge: 1, revenue: 1, dwl: 1 },
        note: function (r) { return 'Lost trade: ' + rs(r.dwl) + ' of gains gone'; } },
      { t: 16, side: 'buyers', show: { shift: 1, wedge: 1, revenue: 1, dwl: 1 },
        note: function (r) { return 'Levy on buyers: still ' + rs(r.Pb) + ' and ' + rs(r.Ps); },
        note2: function (r) { return 'Demand moves down instead; every number stays'; } }
    ];
    Move37.scrolly(root, function (i) {
      chart.update(Object.assign({}, base, states[i] || states[0]));
    });
  }

  /* ---------- 2. Who pays? elasticity sliders, a levy switch and presets ---------- */
  function toggle(root) {
    var inD = root.querySelector('[name=eD]');
    var inS = root.querySelector('[name=eS]');
    var inT = root.querySelector('[name=tax]');
    var sideBtns = root.querySelectorAll('[data-side]');
    var presetBtns = root.querySelectorAll('[data-preset]');
    var out = function (k) { return root.querySelector('[data-out=' + k + ']'); };
    var side = 'sellers';
    var presets = {
      mango: { eD: -1, eS: 1.67, t: 16 },
      cigarettes: { eD: -0.4, eS: 2, t: 30 },
      meals: { eD: -2.5, eS: 1, t: 30 }
    };

    var chart = marketChart(root.querySelector('.ix-chart'), {
      label: 'Supply and demand with a per-unit tax, showing the share buyers and sellers carry and the deadweight loss'
    });

    function update(animate) {
      var r = chart.update({
        eD: +inD.value, eS: +inS.value, t: +inT.value, side: side, animate: animate,
        show: { shift: 1, wedge: 1, revenue: 1, dwl: 1 }
      });
      out('eD').textContent = fmt2(+inD.value);
      out('eS').textContent = fmt2(+inS.value);
      out('tax').textContent = rs(+inT.value);
      out('pb').textContent = rs(r.Pb);
      out('ps').textContent = rs(r.Ps);
      out('share').textContent = pct(r.buyerShare);
      out('sellshare').textContent = pct(1 - r.buyerShare);
      out('rev').textContent = rs(r.revenue);
      out('dwl').textContent = rs(r.dwl);
      out('lost').textContent = fmt1(Q0 - r.Qt);
      out('side').textContent = side === 'buyers' ?
        'The levy is on buyers, so the demand curve moves down by ' + rs(+inT.value) + '.' :
        'The levy is on sellers, so the supply curve moves up by ' + rs(+inT.value) + '.';
      sideBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.side === side)); });
    }

    [inD, inS, inT].forEach(function (el) { el.addEventListener('input', function () { update(false); }); });
    sideBtns.forEach(function (b) {
      b.addEventListener('click', function () { side = b.dataset.side; update(true); });
    });
    presetBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        var p = presets[b.dataset.preset];
        if (!p) { return; }
        inD.value = p.eD; inS.value = p.eS; inT.value = p.t;
        update(true);
      });
    });
    update(false);
  }

  /* ---------- 3. The square rule: deadweight loss grows with the tax squared ---------- */
  function square(root) {
    var inT = root.querySelector('[name=tax]');
    var dbl = root.querySelector('[data-action=double]');
    var clr = root.querySelector('[data-action=clear]');
    var out = function (k) { return root.querySelector('[data-out=' + k + ']'); };
    var charts = root.querySelectorAll('.ix-chart');
    var m = market(MANGO.eD, MANGO.eS);
    var visited = {};
    var flashTimer = null;

    var left = marketChart(charts[0], {
      width: 420, height: 360, maxP: 220,
      label: 'Mango market with the chosen tax: the deadweight loss triangle grows as the tax rises'
    });

    // right panel: loss and revenue against the tax, drawn from the points the reader visits
    var W = 420, H = 360, M = { top: 20, right: 24, bottom: 46, left: 56 };
    var x = d3.scaleLinear().domain([0, 160]).range([M.left, W - M.right]);
    var y = d3.scaleLinear().domain([0, 820]).range([H - M.bottom, M.top]);
    var svg = makeSvg(charts[1], W, H,
      'Deadweight loss and tax revenue plotted against the tax, point by point as the slider moves');
    axes(svg, x, y, W, H, M, 'Tax per unit (₹)', '₹', function (v) { return fmt(v); });
    var pathRev = svg.append('path').attr('class', 'wpt-path-rev');
    var pathDwl = svg.append('path').attr('class', 'wpt-path-dwl');
    var gRev = svg.append('g'), gDwl = svg.append('g');
    var cur = svg.append('circle').attr('class', 'ix-dot').attr('r', 6);
    svg.append('text').attr('class', 'wpt-small').attr('x', x(4)).attr('y', y(790)).text('grey: deadweight loss');
    svg.append('text').attr('class', 'wpt-small').attr('x', x(4)).attr('y', y(730)).text('green: tax revenue');

    var lineDwl = d3.line().x(function (d) { return x(d.t); }).y(function (d) { return y(d.dwl); });
    var lineRev = d3.line().x(function (d) { return x(d.t); }).y(function (d) { return y(d.revenue); });

    function drawTrail() {
      var pts = Object.keys(visited).map(Number).sort(function (a, b) { return a - b; })
        .map(function (t) { return m.tax(t); });
      pathDwl.attr('d', pts.length > 1 ? lineDwl(pts) : null);
      pathRev.attr('d', pts.length > 1 ? lineRev(pts) : null);
      gDwl.selectAll('circle').data(pts).join('circle').attr('class', 'wpt-dot-dwl').attr('r', 2.5)
        .attr('cx', function (d) { return x(d.t); }).attr('cy', function (d) { return y(d.dwl); });
      gRev.selectAll('circle').data(pts).join('circle').attr('class', 'wpt-dot-rev').attr('r', 2.5)
        .attr('cx', function (d) { return x(d.t); }).attr('cy', function (d) { return y(d.revenue); });
    }

    function flash(text) {
      var f = out('flash');
      f.textContent = text;
      f.style.opacity = 1;
      if (flashTimer) { clearTimeout(flashTimer); }
      flashTimer = setTimeout(function () { f.style.opacity = 0.35; }, 2500);
    }

    function update(animate) {
      var t = +inT.value;
      visited[t] = true;
      var r = left.update({
        eD: MANGO.eD, eS: MANGO.eS, t: t, side: 'sellers', animate: animate,
        show: { shift: 1, wedge: 1, revenue: 1, dwl: 1 },
        note: function (rr) { return 'Loss ' + rs(rr.dwl); }
      });
      drawTrail();
      cur.attr('cx', x(t)).attr('cy', y(r.dwl));
      out('tax').textContent = rs(t);
      out('qty').textContent = fmt1(r.Qt);
      out('dwl').textContent = rs(r.dwl);
      out('rev').textContent = rs(r.revenue);
      out('ratio').textContent = r.revenue > 0 ? fmt2(r.dwl / r.revenue) : 'no trade left';
      dbl.disabled = t > 80;
      dbl.title = t > 80 ? 'Doubling would go past ₹160, where trade stops' : '';
    }

    inT.addEventListener('input', function () { update(false); });
    dbl.addEventListener('click', function () {
      var t = +inT.value;
      if (t === 0) { t = 10; inT.value = t; update(false); }
      if (t > 80) { flash('Too big to double: at ₹160 trade stops'); return; }
      var before = m.tax(t).dwl;
      inT.value = t * 2;
      update(true);
      var after = m.tax(t * 2).dwl;
      flash('\u00d7' + fmt(after / before) + ' the loss: ' + rs(before) + ' to ' + rs(after));
    });
    clr.addEventListener('click', function () { visited = {}; update(false); });

    visited[0] = true;
    update(false);
  }

  function init() {
    if (!window.d3) { return; }
    document.querySelectorAll('[data-ix=who-pays-the-tax-scrolly]').forEach(scrolly);
    document.querySelectorAll('[data-ix=who-pays-the-tax-toggle]').forEach(toggle);
    document.querySelectorAll('[data-ix=who-pays-the-tax-square]').forEach(square);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
