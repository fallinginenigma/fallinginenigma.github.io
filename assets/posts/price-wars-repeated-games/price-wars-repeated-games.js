/* Price wars are a game you play forever.
 * 1. The pricing table: a 2x2 pricing game with best-reply arrows and editable payoffs.
 * 2. The price war arena: the reader plays a repeated pricing game against bots,
 *    with a patience slider (chance the game goes on), noise, and a strategy tournament.
 * 3. Enter or stay out: an entry game tree solved by backward induction, a scrolly
 *    walkthrough and a slider version with a "judo zone" chart.
 * All numbers are made up and illustrative. Needs d3 and Move37 (layout: interactive).
 */
(function () {
  var SLUG = 'price-wars-repeated-games';
  var W = 640;
  var fmt = d3.format(',.0f');
  var fmt1 = d3.format(',.1f');
  var fmt2 = d3.format('.2f');
  var uid = 0;

  /* ---------- small helpers ---------- */
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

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

  function arrowMarker(defs, id, cls) {
    defs.append('marker').attr('id', id)
      .attr('viewBox', '0 0 10 10').attr('refX', 8).attr('refY', 5)
      .attr('markerWidth', 5).attr('markerHeight', 5).attr('orient', 'auto-start-reverse')
      .append('path').attr('d', 'M0,0 L10,5 L0,10 z').attr('class', cls);
  }

  /* ---------- shared payoffs (crores a month, illustrative) ---------- */
  // R: both hold, T: you cut while the rival holds, S: you hold while the rival cuts, P: both cut
  var DEFAULT = { R: 100, T: 140, S: 40, P: 60 };
  var pay = { R: 100, T: 140, S: 40, P: 60 };
  var payListeners = [];
  function onPay(fn) { payListeners.push(fn); }
  function payChanged() { payListeners.forEach(function (fn) { fn(); }); }
  function payoff(me, them) {
    if (me === 'H') { return them === 'H' ? pay.R : pay.S; }
    return them === 'H' ? pay.T : pay.P;
  }
  function flip(m) { return m === 'H' ? 'C' : 'H'; }
  var MOVE_WORD = { H: 'held', C: 'cut' };
  var MOVE_NAME = { H: 'Hold', C: 'Cut' };

  /* ---------- strategies ----------
   * Each gets its own moves so far and the rival's moves as it perceived them. */
  var STRATS = {
    tft: {
      name: 'Tit for tat',
      about: 'holds first, then copies your last move',
      move: function (mine, theirs) { return theirs.length ? theirs[theirs.length - 1] : 'H'; }
    },
    grim: {
      name: 'Grim trigger',
      about: 'holds until you cut once, then cuts forever',
      move: function (mine, theirs) { return theirs.indexOf('C') >= 0 ? 'C' : 'H'; }
    },
    forgive: {
      name: 'Forgiving tit for tat',
      about: 'holds, and cuts back only after you cut twice in a row',
      move: function (mine, theirs) {
        var n = theirs.length;
        return (n >= 2 && theirs[n - 1] === 'C' && theirs[n - 2] === 'C') ? 'C' : 'H';
      }
    },
    cut: {
      name: 'Always cut',
      about: 'cuts every round',
      move: function () { return 'C'; }
    },
    hold: {
      name: 'Always hold',
      about: 'holds every round, whatever you do',
      move: function () { return 'H'; }
    }
  };
  var STRAT_KEYS = ['tft', 'grim', 'forgive', 'cut', 'hold'];

  /* =================================================================
   * 1. The pricing table
   * ================================================================= */
  function table(root) {
    var out = outFn(root);
    var inputs = {};
    ['R', 'T', 'S', 'P'].forEach(function (k) { inputs[k] = root.querySelector('[name=' + k + ']'); });
    var resetBtn = root.querySelector('[name=reset]');
    var H = 380;
    var x0 = 180, y0 = 86, cw = 220, ch = 135;
    var id = SLUG + '-t' + (uid++);

    var svg = makeSvg(root.querySelector('.ix-chart'), H,
      'A two by two pricing game. Rows are your choice, columns are the rival\u2019s. Arrows show each firm\u2019s best reply.');
    var defs = svg.append('defs');
    arrowMarker(defs, id + '-you', 'pw-head--you');
    arrowMarker(defs, id + '-rival', 'pw-head--rival');

    svg.append('text').attr('class', 'ix-label').attr('x', x0 + cw).attr('y', 24)
      .attr('text-anchor', 'middle').style('font-weight', 600).text('Rival telco');
    svg.append('text').attr('class', 'ix-label').attr('x', 30).attr('y', y0 + ch)
      .attr('text-anchor', 'middle').style('font-weight', 600)
      .attr('transform', 'rotate(-90,30,' + (y0 + ch) + ')').text('You');
    ['H', 'C'].forEach(function (m, j) {
      svg.append('text').attr('class', 'ix-label').attr('x', x0 + j * cw + cw / 2).attr('y', y0 - 16)
        .attr('text-anchor', 'middle').text(MOVE_NAME[m] + ' price');
      svg.append('text').attr('class', 'ix-label').attr('x', x0 - 16).attr('y', y0 + j * ch + ch / 2 + 4)
        .attr('text-anchor', 'end').text(MOVE_NAME[m] + ' price');
    });

    var picked = null;
    var cells = [];
    ['H', 'C'].forEach(function (mine, i) {
      ['H', 'C'].forEach(function (theirs, j) {
        var g = svg.append('g').attr('class', 'pw-cell')
          .attr('transform', 'translate(' + (x0 + j * cw) + ',' + (y0 + i * ch) + ')')
          .attr('tabindex', 0).attr('role', 'button');
        g.append('rect').attr('width', cw).attr('height', ch);
        g.append('text').attr('class', 'pw-you-text').attr('x', cw / 2).attr('y', ch / 2 - 8).attr('text-anchor', 'middle');
        g.append('text').attr('class', 'pw-rival-text').attr('x', cw / 2).attr('y', ch / 2 + 16).attr('text-anchor', 'middle');
        g.append('text').attr('class', 'pw-nash-tag').attr('x', cw - 10).attr('y', 18).attr('text-anchor', 'end');
        var cell = { g: g, mine: mine, theirs: theirs };
        function pick() { picked = (picked === cell) ? null : cell; update(); }
        g.on('click', pick);
        g.on('keydown', function (ev) {
          if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); pick(); }
        });
        cells.push(cell);
      });
    });

    var arrows = svg.append('g');

    function best(forMe, otherMove) {
      // the move that earns more against otherMove, or null on a tie
      var h = payoff('H', otherMove), c = payoff('C', otherMove);
      if (h === c) { return null; }
      return c > h ? 'C' : 'H';
    }

    function update() {
      ['R', 'T', 'S', 'P'].forEach(function (k) { pay[k] = +inputs[k].value; out(k, fmt(pay[k])); });

      var nash = [];
      cells.forEach(function (c) {
        var you = payoff(c.mine, c.theirs), riv = payoff(c.theirs, c.mine);
        c.g.select('.pw-you-text').text('You: ' + fmt(you));
        c.g.select('.pw-rival-text').text('Rival: ' + fmt(riv));
        var youOk = payoff(c.mine, c.theirs) >= payoff(flip(c.mine), c.theirs);
        var rivOk = payoff(c.theirs, c.mine) >= payoff(flip(c.theirs), c.mine);
        var isNash = youOk && rivOk;
        if (isNash) { nash.push(c); }
        c.g.classed('is-nash', isNash).classed('is-picked', picked === c);
        c.g.select('.pw-nash-tag').text(isNash ? 'NASH' : '');
        c.g.attr('aria-label', 'You ' + MOVE_WORD[c.mine] + ', rival ' + MOVE_WORD[c.theirs] +
          ': you earn ' + fmt(you) + ', rival earns ' + fmt(riv) + (isNash ? '. Nash equilibrium.' : ''));
      });

      // best-reply arrows
      arrows.selectAll('*').remove();
      ['H', 'C'].forEach(function (theirs, j) {
        var b = best(true, theirs);
        if (!b) { return; }
        var x = x0 + j * cw + 28;
        var yH = y0 + ch / 2, yC = y0 + ch + ch / 2;
        arrows.append('line').attr('class', 'pw-arrow--you')
          .attr('x1', x).attr('x2', x)
          .attr('y1', b === 'C' ? yH - 20 : yC + 20).attr('y2', b === 'C' ? yC + 20 : yH - 20)
          .attr('marker-end', 'url(#' + id + '-you)');
      });
      ['H', 'C'].forEach(function (mine, i) {
        var b = best(false, mine); // symmetric game: the rival's best reply to your move
        if (!b) { return; }
        var y = y0 + i * ch + ch - 22;
        var xH = x0 + cw / 2, xC = x0 + cw + cw / 2;
        arrows.append('line').attr('class', 'pw-arrow--rival')
          .attr('y1', y).attr('y2', y)
          .attr('x1', b === 'C' ? xH - 40 : xC + 40).attr('x2', b === 'C' ? xC + 40 : xH - 40)
          .attr('marker-end', 'url(#' + id + '-rival)');
      });

      // readouts
      if (picked) {
        out('pick', 'you ' + MOVE_WORD[picked.mine] + ', the rival ' + MOVE_WORD[picked.theirs] + ': you earn ' +
          fmt(payoff(picked.mine, picked.theirs)) + ', the rival ' + fmt(payoff(picked.theirs, picked.mine)));
      } else {
        out('pick', 'click a cell');
      }
      var names = nash.map(function (c) {
        return c.mine === c.theirs ? 'both ' + (c.mine === 'H' ? 'hold' : 'cut') :
          (c.mine === 'C' ? 'you cut, rival holds' : 'you hold, rival cuts');
      });
      out('nash', names.length ? names.join(' or ') : 'none in pure moves');

      var verdict;
      var dominant = pay.T > pay.R && pay.P > pay.S;
      if (dominant && pay.R > pay.P) {
        verdict = 'A prisoner\u2019s dilemma. Cutting wins whatever the rival does, so both cut and earn ' +
          fmt(pay.P) + ' each, when holding would give ' + fmt(pay.R) + ' each.';
      } else if (dominant) {
        verdict = 'Cutting wins whatever the rival does, and both cutting is no worse than both holding. No dilemma here, just a cheap market.';
      } else if (pay.R >= pay.T) {
        verdict = 'No dilemma. A cut steals too few customers to pay, so holding is the best reply to a rival who holds.';
      } else {
        verdict = 'No dominant move. Your best reply depends on what the rival does.';
      }
      out('verdict', verdict);

      if (pay.T > pay.R && pay.R > pay.P) {
        out('delta', '\u03b4 \u2265 ' + fmt2((pay.T - pay.R) / (pay.T - pay.P)));
      } else if (pay.R >= pay.T) {
        out('delta', 'none, holding already pays');
      } else {
        out('delta', 'no amount is enough, since a price war is no punishment');
      }
      payChanged();
    }

    Object.keys(inputs).forEach(function (k) { inputs[k].addEventListener('input', update); });
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        Object.keys(DEFAULT).forEach(function (k) { inputs[k].value = DEFAULT[k]; });
        picked = null;
        update();
      });
    }
    update();
  }

  /* =================================================================
   * 2. The price war arena, plus the tournament
   * ================================================================= */
  var MAX_ROUNDS = 20;

  function arena(root) {
    var out = outFn(root);
    var botSelect = root.querySelector('[name=bot]');
    var deltaInput = root.querySelector('[name=delta]');
    var noiseInput = root.querySelector('[name=noise]');
    var holdBtn = root.querySelector('[data-move=H]');
    var cutBtn = root.querySelector('[data-move=C]');
    var newBtn = root.querySelector('[name=newmatch]');
    var tourBtn = root.querySelector('[name=tournament]');
    var tourSeedBtn = root.querySelector('[name=tourseed]');
    var charts = root.querySelectorAll('.ix-chart');

    /* --- match chart --- */
    var H = 340;
    var M = { left: 92, right: 24 };
    var x = d3.scaleBand().domain(d3.range(1, MAX_ROUNDS + 1)).range([M.left, W - M.right]).padding(0.15);
    var svg = makeSvg(charts[0], H,
      'Your moves and the rival bot\u2019s moves each round, and both running profit totals');
    var chipY = { you: 22, bot: 50 };
    svg.append('text').attr('class', 'ix-label').attr('x', M.left - 10).attr('y', chipY.you + 14)
      .attr('text-anchor', 'end').text('You');
    svg.append('text').attr('class', 'ix-label').attr('x', M.left - 10).attr('y', chipY.bot + 14)
      .attr('text-anchor', 'end').text('Rival bot');
    var chipsYou = svg.append('g'), chipsBot = svg.append('g'), marks = svg.append('g');
    svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(0,' + (chipY.bot + 26) + ')')
      .call(d3.axisBottom(x).tickValues([1, 5, 10, 15, 20]).tickSize(0)).select('.domain').remove();

    var cTop = 110, cBot = H - 34;
    var y = d3.scaleLinear().range([cBot, cTop]);
    var xl = function (t) { return x(t) + x.bandwidth() / 2; };
    var gridG = svg.append('g').attr('class', 'ix-gridline');
    var yAxisG = svg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(' + M.left + ',0)');
    svg.append('text').attr('class', 'ix-label').attr('transform', 'rotate(-90)')
      .attr('x', -(cTop + cBot) / 2).attr('y', 18).attr('text-anchor', 'middle').text('Running profit (\u20b9 cr)');
    svg.append('text').attr('class', 'ix-label').attr('x', (M.left + W - M.right) / 2).attr('y', H - 6)
      .attr('text-anchor', 'middle').text('Round');
    var refPath = svg.append('path').attr('class', 'pw-line--ref');
    var youPath = svg.append('path').attr('class', 'pw-line--you');
    var botPath = svg.append('path').attr('class', 'pw-line--rival');
    var endLine = svg.append('line').attr('class', 'pw-end').attr('y1', cTop - 6).attr('y2', cBot);
    var endLabel = svg.append('text').attr('class', 'ix-label').attr('y', cTop - 10).attr('text-anchor', 'middle')
      .style('font-size', '12px');
    // legend
    var lg = svg.append('g').attr('transform', 'translate(' + (M.left + 10) + ',' + (cTop + 4) + ')');
    [['pw-line--you', 'You'], ['pw-line--rival', 'Rival bot'], ['pw-line--ref', 'Both hold every round']]
      .forEach(function (d, i) {
        var gi = lg.append('g').attr('transform', 'translate(' + (i * 120) + ',0)');
        gi.append('line').attr('class', d[0]).attr('x1', 0).attr('x2', 22).attr('y1', 0).attr('y2', 0);
        gi.append('text').attr('class', 'ix-label').attr('x', 28).attr('y', 4).style('font-size', '12px').text(d[1]);
      });

    /* --- match state --- */
    var seed = 5; // a seed whose first match runs for a while
    var st;

    function newMatch() {
      var rng = mulberry32(seed);
      var choice = botSelect.value;
      var pickRng = mulberry32(seed ^ 0x5bd1e995); // separate stream, so the bot choice does not shift the match
      var key = choice === 'mystery' ? STRAT_KEYS[Math.floor(pickRng() * STRAT_KEYS.length)] : choice;
      st = {
        rng: rng, bot: key, mystery: choice === 'mystery',
        you: [], botMoves: [], botSeesYou: [], misread: [],
        cumYou: [0], cumBot: [0], ended: false, endReason: '', last: ''
      };
      render();
    }

    function play(move) {
      if (!st || st.ended) { return; }
      var noise = +noiseInput.value / 100;
      var delta = +deltaInput.value;
      var botMove = STRATS[st.bot].move(st.botMoves, st.botSeesYou);
      var misread = st.rng() < noise;
      var cont = st.rng();
      st.you.push(move);
      st.botMoves.push(botMove);
      st.botSeesYou.push(misread ? flip(move) : move);
      st.misread.push(misread);
      var py = payoff(move, botMove), pb = payoff(botMove, move);
      st.cumYou.push(st.cumYou[st.cumYou.length - 1] + py);
      st.cumBot.push(st.cumBot[st.cumBot.length - 1] + pb);
      var n = st.you.length;
      st.last = 'Round ' + n + ': you ' + MOVE_WORD[move] + ', the rival ' + MOVE_WORD[botMove] +
        '. You earned ' + fmt(py) + ', the rival ' + fmt(pb) + '.' +
        (misread ? ' Noise: the rival misread your ' + MOVE_NAME[move].toLowerCase() + ' as a ' +
          MOVE_NAME[flip(move)].toLowerCase() + '.' : '');
      if (n >= MAX_ROUNDS) {
        st.ended = true; st.endReason = 'you reached the ' + MAX_ROUNDS + ' round limit';
      } else if (cont > delta) {
        st.ended = true; st.endReason = 'the game ended by chance, as it can after any round';
      }
      render();
    }

    function render() {
      var n = st.you.length;
      var maxCum = Math.max(d3.max(st.cumYou), d3.max(st.cumBot), pay.R * Math.max(n, 4), 1);
      y.domain([0, maxCum]).nice();
      yAxisG.call(d3.axisLeft(y).ticks(4).tickFormat(d3.format(',.0f')));
      gridG.call(d3.axisLeft(y).ticks(4).tickSize(-(W - M.left - M.right)).tickFormat(''))
        .attr('transform', 'translate(' + M.left + ',0)').select('.domain').remove();

      function chips(g, moves, yy, misreadFlags) {
        var data = d3.range(MAX_ROUNDS).map(function (i) { return { i: i, m: moves[i] || null, mis: misreadFlags ? misreadFlags[i] : false }; });
        var sel = g.selectAll('rect').data(data);
        sel.enter().append('rect').merge(sel)
          .attr('x', function (d) { return x(d.i + 1); }).attr('y', yy)
          .attr('width', x.bandwidth()).attr('height', 20).attr('rx', 3)
          .attr('class', function (d) { return d.m ? 'pw-chip pw-chip--' + d.m : 'pw-chip--empty'; });
        var t = g.selectAll('text').data(data);
        t.enter().append('text').merge(t)
          .attr('x', function (d) { return x(d.i + 1) + x.bandwidth() / 2; }).attr('y', yy + 14)
          .attr('text-anchor', 'middle').attr('class', 'ix-label')
          .style('font-size', '11px').style('fill', '#fff').style('font-weight', 700)
          .text(function (d) { return d.m || ''; });
      }
      chips(chipsYou, st.you, chipY.you, null);
      chips(chipsBot, st.botMoves, chipY.bot, null);
      // misread markers: a ring on your chip when the rival read it the other way
      var mk = marks.selectAll('circle').data(st.misread.map(function (m, i) { return { m: m, i: i }; })
        .filter(function (d) { return d.m; }));
      mk.exit().remove();
      mk.enter().append('circle').attr('class', 'pw-misread').attr('r', 4).merge(mk)
        .attr('cx', function (d) { return x(d.i + 1) + x.bandwidth() - 2; }).attr('cy', chipY.you + 2);

      var rounds = d3.range(0, n + 1);
      var line = d3.line().x(function (t) { return t === 0 ? x(1) : xl(t); });
      youPath.attr('d', line.y(function (t) { return y(st.cumYou[t]); })(rounds));
      botPath.attr('d', line.y(function (t) { return y(st.cumBot[t]); })(rounds));
      refPath.attr('d', line.y(function (t) { return y(pay.R * t); })(rounds));

      if (st.ended) {
        var xe = x(n) + x.bandwidth() + x.step() * x.paddingInner() / 2;
        endLine.attr('x1', xe).attr('x2', xe).style('display', null);
        endLabel.attr('x', Math.min(xe, W - 60)).text('game over').style('display', null);
      } else {
        endLine.style('display', 'none');
        endLabel.style('display', 'none');
      }

      // readouts
      out('round', n + (st.ended ? ' (over)' : ''));
      out('you', fmt(st.cumYou[n]));
      out('bot', fmt(st.cumBot[n]));
      out('botname', st.mystery && !st.ended ? 'a mystery bot' : STRATS[st.bot].name + ' (' + STRATS[st.bot].about + ')');
      out('status', n === 0 ? 'Round 1: choose Hold or Cut. The rival moves at the same time.' : st.last);
      if (st.ended) {
        out('summary', 'Match over after ' + n + (n === 1 ? ' round' : ' rounds') + ': ' + st.endReason +
          '. You earned ' + fmt(st.cumYou[n]) + ' and the rival earned ' + fmt(st.cumBot[n]) +
          '. If both had held every round, each would have earned ' + fmt(pay.R * n) +
          '. The rival was ' + STRATS[st.bot].name.toLowerCase() + ': it ' + STRATS[st.bot].about + '.');
      } else {
        out('summary', '');
      }
      holdBtn.disabled = st.ended;
      cutBtn.disabled = st.ended;
      shadow();
    }

    function shadow() {
      var d = +deltaInput.value;
      out('delta', fmt2(d));
      out('noise', (+noiseInput.value) + '%');
      var expected = (1 - Math.pow(d, MAX_ROUNDS)) / (1 - d);
      out('length', fmt1(expected));
      var holdV = pay.R / (1 - d);
      var cheatV = pay.T + d * pay.P / (1 - d);
      out('shadow', 'Against grim trigger, holding forever is worth ' + fmt(holdV) +
        ' in today\u2019s money, and cutting now is worth ' + fmt(cheatV) + '. ' +
        (holdV >= cheatV ? 'Holding wins: the shadow of the future is long enough.' :
          'Cutting wins: the future is too short to protect the peace.'));
    }

    holdBtn.addEventListener('click', function () { play('H'); });
    cutBtn.addEventListener('click', function () { play('C'); });
    newBtn.addEventListener('click', function () { seed = (seed * 48271 + 11) % 2147483647; newMatch(); });
    botSelect.addEventListener('change', newMatch);
    deltaInput.addEventListener('input', function () { shadow(); tournament(false); });
    noiseInput.addEventListener('input', function () { shadow(); tournament(false); });
    onPay(function () { if (st) { render(); } tournament(false); });

    /* --- tournament chart --- */
    var TH = 250, TM = { left: 170, right: 70, top: 10, bottom: 36 };
    var tsvg = makeSvg(charts[1], TH, 'Average profit per round for each strategy in a round robin tournament');
    var tx = d3.scaleLinear().range([TM.left, W - TM.right]);
    var ty = d3.scaleBand().range([TM.top, TH - TM.bottom]).padding(0.25);
    var txAxis = tsvg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(0,' + (TH - TM.bottom) + ')');
    tsvg.append('text').attr('class', 'ix-label').attr('x', (TM.left + W - TM.right) / 2).attr('y', TH - 4)
      .attr('text-anchor', 'middle').text('Average profit per round (\u20b9 cr, weighted by the chance the game is still on)');
    var barsG = tsvg.append('g');
    var tourSeed = 7;

    function match(a, b, d, noise, rng) {
      var ha = [], hb = [], pa = [], pb = [], sa = 0, sb = 0, w = 1, ws = 0;
      for (var t = 0; t < 200; t++) {
        var ma = STRATS[a].move(ha, pb), mb = STRATS[b].move(hb, pa);
        ha.push(ma); hb.push(mb);
        pa.push(rng() < noise ? flip(ma) : ma);
        pb.push(rng() < noise ? flip(mb) : mb);
        sa += w * payoff(ma, mb); sb += w * payoff(mb, ma);
        ws += w; w *= d;
      }
      return [sa / ws, sb / ws];
    }

    function tournament(animate) {
      var d = +deltaInput.value, noise = +noiseInput.value / 100;
      var rng = mulberry32(tourSeed);
      var reps = noise > 0 ? 20 : 1;
      var tot = {};
      STRAT_KEYS.forEach(function (k) { tot[k] = 0; });
      for (var r = 0; r < reps; r++) {
        for (var i = 0; i < STRAT_KEYS.length; i++) {
          for (var j = i; j < STRAT_KEYS.length; j++) {
            var res = match(STRAT_KEYS[i], STRAT_KEYS[j], d, noise, rng);
            tot[STRAT_KEYS[i]] += res[0];
            if (i !== j) { tot[STRAT_KEYS[j]] += res[1]; }
          }
        }
      }
      var rows = STRAT_KEYS.map(function (k) { return { k: k, v: tot[k] / reps / STRAT_KEYS.length }; })
        .sort(function (a, b) { return b.v - a.v; });
      var maxV = Math.max(pay.T, pay.R, pay.P, pay.S, 1);
      tx.domain([0, maxV]).nice();
      ty.domain(rows.map(function (r) { return r.k; }));
      txAxis.call(d3.axisBottom(tx).ticks(5));

      var g = barsG.selectAll('g.pw-row').data(rows, function (r) { return r.k; });
      var ge = g.enter().append('g').attr('class', 'pw-row');
      ge.append('rect').attr('class', 'pw-bar').attr('x', tx(0)).attr('width', 0);
      ge.append('text').attr('class', 'ix-label pw-name').attr('text-anchor', 'end');
      ge.append('text').attr('class', 'ix-label pw-val');
      var all = ge.merge(g);
      var dur = animate ? 900 : 0;
      all.select('.pw-name').attr('x', TM.left - 10)
        .attr('y', function (r) { return ty(r.k) + ty.bandwidth() / 2 + 4; })
        .text(function (r) { return STRATS[r.k].name; });
      all.select('.pw-bar')
        .classed('is-winner', function (r, i) { return i === 0; })
        .classed('is-cut', function (r, i) { return i !== 0 && r.k === 'cut'; })
        .attr('y', function (r) { return ty(r.k); }).attr('height', ty.bandwidth());
      if (animate) { all.select('.pw-bar').attr('width', 0); }
      all.select('.pw-bar').transition().duration(dur).delay(function (r, i) { return animate ? i * 120 : 0; })
        .attr('width', function (r) { return Math.max(0, tx(r.v) - tx(0)); });
      all.select('.pw-val')
        .attr('y', function (r) { return ty(r.k) + ty.bandwidth() / 2 + 4; })
        .attr('x', function (r) { return tx(r.v) + 6; })
        .text(function (r) { return fmt1(r.v); });

      var cutRank = rows.map(function (r) { return r.k; }).indexOf('cut') + 1;
      out('winner', STRATS[rows[0].k].name + ', with ' + fmt1(rows[0].v) + ' a round');
      out('cutrank', cutRank === 1 ? 'first' : ['', 'first', 'second', 'third', 'fourth', 'fifth'][cutRank] + ' of 5');
      out('toursettings', 'patience ' + fmt2(d) + ', noise ' + Math.round(noise * 100) + '%' +
        (reps > 1 ? ', averaged over ' + reps + ' runs' : ''));
    }

    tourBtn.addEventListener('click', function () { tournament(true); });
    tourSeedBtn.addEventListener('click', function () {
      tourSeed = (tourSeed * 48271 + 3) % 2147483647;
      tournament(true);
    });

    newMatch();
    tournament(false);
  }

  /* =================================================================
   * 3. Enter or stay out: the entry game
   * ================================================================= */
  // Market worth 100 a year to a monopolist at full price (price 100, unit cost 50, 2 units).
  // The entrant has lower costs (40), serves a share k of the market at a discount d, and
  // pays 5 a year to stay in. To fight, the incumbent matches the discount for the share w
  // of its customers who would otherwise switch, and the entrant is left with no buyers.
  function entryModel(k, d, w) {
    return {
      incAcc: 100 * (1 - k),
      incFight: 100 - 200 * w * d,
      entAcc: 2 * k * (60 - 100 * d) - 5,
      entFight: -5
    };
  }
  function solve(m) {
    var fight = m.incFight > m.incAcc;
    var entrantGets = fight ? m.entFight : m.entAcc;
    return { fight: fight, enter: entrantGets > 0, entrantGets: entrantGets };
  }

  // Draws a tree into svg and returns an update(model, stage) function.
  // stage 0: plain, 1: the threat, 2: the incumbent's choice, 3: the full solution.
  function tree(svg) {
    var P = {
      root: [70, 170], inc: [300, 240],
      out: [540, 56], fight: [540, 184], acc: [540, 300]
    };
    var edges = {
      out: { from: 'root', to: 'out', label: 'Stay out' },
      enter: { from: 'root', to: 'inc', label: 'Enter' },
      fight: { from: 'inc', to: 'fight', label: 'Fight' },
      acc: { from: 'inc', to: 'acc', label: 'Accommodate' }
    };
    var eSel = {}, crosses = {};
    Object.keys(edges).forEach(function (k) {
      var e = edges[k], a = P[e.from], b = P[e.to];
      var bx = e.to === 'inc' ? b[0] - 9 : b[0] - 95;
      eSel[k] = svg.append('path').attr('class', 'pw-edge')
        .attr('d', 'M' + a[0] + ',' + a[1] + ' C' + (a[0] + 80) + ',' + a[1] + ' ' + (bx - 80) + ',' + b[1] + ' ' + bx + ',' + b[1]);
      var mx = (a[0] + bx) / 2, my = (a[1] + b[1]) / 2;
      svg.append('text').attr('class', 'pw-edge-label').attr('x', mx).attr('y', my - 10).attr('text-anchor', 'middle').text(e.label);
      crosses[k] = svg.append('path').attr('class', 'pw-cross')
        .attr('d', 'M' + (mx - 9) + ',' + (my + 4) + ' l18,18 M' + (mx + 9) + ',' + (my + 4) + ' l-18,18');
    });
    [['root', 'Entrant'], ['inc', 'Incumbent']].forEach(function (n) {
      var p = P[n[0]];
      svg.append('circle').attr('class', 'pw-node').attr('cx', p[0]).attr('cy', p[1]).attr('r', 9);
      svg.append('text').attr('class', 'ix-label').attr('x', p[0]).attr('y', p[1] - 18)
        .attr('text-anchor', 'middle').style('font-weight', 600).text(n[1]);
    });
    var leaves = {};
    ['out', 'fight', 'acc'].forEach(function (k) {
      var p = P[k];
      var g = svg.append('g').attr('class', 'pw-leaf').attr('transform', 'translate(' + (p[0] - 95) + ',' + (p[1] - 28) + ')');
      g.append('rect').attr('width', 190).attr('height', 56).attr('rx', 8);
      g.append('text').attr('class', 'pw-ent-text').attr('x', 12).attr('y', 23);
      g.append('text').attr('class', 'pw-inc-text').attr('x', 12).attr('y', 44);
      leaves[k] = g;
    });

    return function (m, stage) {
      var s = solve(m);
      var vals = { out: [0, 100], fight: [m.entFight, m.incFight], acc: [m.entAcc, m.incAcc] };
      Object.keys(vals).forEach(function (k) {
        leaves[k].select('.pw-ent-text').text('Entrant: ' + fmt1(vals[k][0]));
        leaves[k].select('.pw-inc-text').text('Incumbent: ' + fmt1(vals[k][1]));
      });
      var chosenLeaf = !s.enter ? 'out' : (s.fight ? 'fight' : 'acc');
      Object.keys(leaves).forEach(function (k) {
        leaves[k].classed('is-threat', stage === 1 && k === 'fight')
          .classed('is-compare', stage === 2 && k !== 'out')
          .classed('is-chosen', stage === 3 && k === chosenLeaf);
      });
      var incPick = s.fight ? 'fight' : 'acc', incDrop = s.fight ? 'acc' : 'fight';
      Object.keys(eSel).forEach(function (k) { eSel[k].classed('is-chosen', false).classed('is-pruned', false); crosses[k].classed('is-on', false); });
      if (stage >= 2) {
        eSel[incPick].classed('is-chosen', true);
        eSel[incDrop].classed('is-pruned', true);
        crosses[incDrop].classed('is-on', true);
      }
      if (stage >= 3) {
        var entPick = s.enter ? 'enter' : 'out', entDrop = s.enter ? 'out' : 'enter';
        eSel[entPick].classed('is-chosen', true);
        eSel[entDrop].classed('is-pruned', true);
        crosses[entDrop].classed('is-on', true);
        if (!s.enter) {
          // the incumbent's branch is never reached, but its choice still decides the game
          eSel[incPick].classed('is-chosen', false);
        }
      }
    };
  }

  function entryScrolly(root) {
    var svg = makeSvg(root.querySelector('.ix-scrolly__graphic .ix-chart'), 340,
      'A game tree: the entrant chooses to enter or stay out, then the incumbent chooses to fight or accommodate');
    var draw = tree(svg);
    var small = entryModel(0.15, 0.30, 0.60);
    var big = entryModel(0.40, 0.30, 0.60);
    var states = [
      { m: small, stage: 0 },
      { m: small, stage: 1 },
      { m: small, stage: 2 },
      { m: small, stage: 3 },
      { m: big, stage: 3 }
    ];
    Move37.scrolly(root, function (i) {
      var s = states[i] || states[0];
      draw(s.m, s.stage);
    });
  }

  function entryExplorable(root) {
    var out = outFn(root);
    var kIn = root.querySelector('[name=capacity]');
    var dIn = root.querySelector('[name=discount]');
    var wIn = root.querySelector('[name=war]');
    var charts = root.querySelectorAll('.ix-chart');

    var svg = makeSvg(charts[0], 340, 'The entry game tree with payoffs from the sliders, solved backwards');
    var draw = tree(svg);

    // judo zone chart
    var JH = 300, JM = { top: 16, right: 20, bottom: 46, left: 56 };
    var jx = d3.scaleLinear().domain([5, 50]).range([JM.left, W - JM.right]);
    var jy = d3.scaleLinear().domain([0, 40]).range([JH - JM.bottom, JM.top]);
    var jsvg = makeSvg(charts[1], JH,
      'A map of entrant capacity against price discount, shaded where the incumbent would accommodate and the entrant would profit');
    var cellsG = jsvg.append('g');
    jsvg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(0,' + (JH - JM.bottom) + ')')
      .call(d3.axisBottom(jx).ticks(9).tickFormat(function (v) { return v + '%'; }));
    jsvg.append('g').attr('class', 'ix-axis').attr('transform', 'translate(' + JM.left + ',0)')
      .call(d3.axisLeft(jy).ticks(4).tickFormat(function (v) { return v + '%'; }));
    jsvg.append('text').attr('class', 'ix-label').attr('x', (JM.left + W - JM.right) / 2).attr('y', JH - 8)
      .attr('text-anchor', 'middle').text('Entrant\u2019s capacity (share of the market)');
    jsvg.append('text').attr('class', 'ix-label').attr('transform', 'rotate(-90)')
      .attr('x', -(JM.top + JH - JM.bottom) / 2).attr('y', 16).attr('text-anchor', 'middle').text('Entrant\u2019s discount');
    var dot = jsvg.append('circle').attr('class', 'ix-dot').attr('r', 7);
    var legend = jsvg.append('g').attr('transform', 'translate(' + (W - JM.right - 190) + ',' + (JM.top + 6) + ')');
    [['pw-zone--judo', 'Judo zone: enter, live with it'], ['pw-zone--fight', 'Incumbent fights'], ['pw-zone--loss', 'Too small or cheap to profit']]
      .forEach(function (d, i) {
        legend.append('rect').attr('class', d[0]).attr('x', 0).attr('y', i * 18).attr('width', 12).attr('height', 12);
        legend.append('text').attr('class', 'ix-label').attr('x', 18).attr('y', i * 18 + 10).style('font-size', '12px').text(d[1]);
      });

    var grid = [];
    for (var kk = 5; kk < 50; kk += 1) {
      for (var dd = 0; dd < 40; dd += 1) { grid.push({ k: kk, d: dd }); }
    }
    var rects = cellsG.selectAll('rect').data(grid).enter().append('rect')
      .attr('x', function (c) { return jx(c.k); }).attr('y', function (c) { return jy(c.d + 1); })
      .attr('width', jx(6) - jx(5) + 0.5).attr('height', jy(0) - jy(1) + 0.5);

    function update() {
      var k = +kIn.value / 100, d = +dIn.value / 100, w = +wIn.value / 100;
      var m = entryModel(k, d, w), s = solve(m);
      draw(m, 3);
      rects.attr('class', function (c) {
        var mm = entryModel((c.k + 0.5) / 100, (c.d + 0.5) / 100, w), ss = solve(mm);
        if (ss.fight) { return 'pw-zone--fight'; }
        return mm.entAcc > 0 ? 'pw-zone--judo' : 'pw-zone--loss';
      });
      dot.attr('cx', jx(Math.min(50, +kIn.value))).attr('cy', jy(+dIn.value));

      out('capacity', kIn.value + '%');
      out('discount', dIn.value + '%');
      out('war', wIn.value + '%');
      out('incacc', fmt1(m.incAcc));
      out('incfight', fmt1(m.incFight));
      out('incpick', s.fight ? 'fight' : 'accommodate');
      out('entpick', s.enter ? 'enter' : 'stay out');
      out('entgets', fmt1(s.entrantGets));
      var v;
      if (!s.enter && s.fight) {
        v = 'The threat is credible: a war costs the incumbent less than sharing, so the entrant stays out.';
      } else if (!s.enter) {
        v = 'The incumbent would live with the entrant, but at this size and discount the entrant cannot cover its costs. It stays out.';
      } else {
        v = 'Judo: the entrant is small enough that fighting costs the incumbent more than sharing. The threat is empty, so the entrant enters.';
      }
      out('verdict', v);
    }
    [kIn, dIn, wIn].forEach(function (el) { el.addEventListener('input', update); });
    update();
  }

  /* ---------- start ---------- */
  function init() {
    if (!window.d3) { return; }
    document.querySelectorAll('[data-ix=' + SLUG + '-table]').forEach(table);
    document.querySelectorAll('[data-ix=' + SLUG + '-arena]').forEach(arena);
    document.querySelectorAll('[data-ix=' + SLUG + '-entry-scrolly]').forEach(entryScrolly);
    document.querySelectorAll('[data-ix=' + SLUG + '-entry]').forEach(entryExplorable);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
