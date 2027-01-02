---
layout: interactive
title: "Who captures the value?"
description: "An explorable on the value stick, the five forces and double marginalisation: creating value is one thing, capturing it is another."
categories: [strategy]
tags: [isb, interactive, strategy, value-stick, five-forces, pricing]
---

<link rel="stylesheet" href="/assets/posts/who-captures-the-value/who-captures-the-value.css">

<!--
Interactive draft. Chart code: /assets/posts/who-captures-the-value/who-captures-the-value.js
Preview locally with:  bundle exec jekyll serve --drafts
All numbers in the charts are invented and illustrative. None of them are case data.
-->

*Based on Competitive Strategy (CSTR, "ComStrat") with Prof. Seung Hoon Lee and Prof. Sougata Ray, ISB, Term 2, PGP 2023-24, with ideas from Business-to-Business Marketing (BBMK, Prof. D.V.R. Seshadri, Term 6), Distribution Channels (DBCN, Prof. Ahmed Timoumi, Term 7), Market Competition and Antitrust Policy (MCAP, Prof. Nishant Ravi, Term 8) and Strategic Performance Management (SPMG, Prof. N.V. Ramanan, Term 7). Cases: Southwest Airlines: In a Different World (Harvard Business School, James L. Heskett and W. Earl Sasser, 2010; case 910-419 as referenced on the HBS teaching note page); Cola Wars Continue: Coke and Pepsi (Harvard Business School; 2010 edition is product 711462, edition used in class not confirmed).*

A cutting chai at the tapri near my flat costs about ₹15. On a cold, rainy morning I would happily pay ₹40 for it. The tea leaves, milk and sugar cost the chaiwala maybe ₹6. So one small glass of chai creates a lot of value. But who gets it? Me, the chaiwala, or the milk supplier?

That question sat under almost every strategy case I did at ISB. Creating value is one thing. Capturing it is another.

<!-- YOUR STORY: a moment at P&G when a retailer or distributor negotiation showed you who really held the margin. -->

## The value stick

Harvard's Felix Oberholzer-Gee draws value as a vertical stick. At the top is the customer's willingness to pay (WTP), the most they would pay. At the bottom is the supplier's willingness to sell (WTS), the least a supplier or employee would accept. Price and cost sit in between and cut the stick into slices.

WTP minus price is customer delight. Price minus cost is the firm's margin. Cost minus WTS is the supplier's surplus. Changing price only moves value between slices. Raising WTP or lowering WTS makes the whole stick longer, and Oberholzer-Gee argues that is the real work of strategy.

$$\text{Customer delight} = WTP - P \qquad \text{Firm margin} = P - C \qquad \text{Supplier surplus} = C - WTS$$

$$\text{Total value created} = WTP - WTS$$

Scroll through three sticks: my chai, a cost leader and a differentiator.

<section class="ix-scrolly" data-ix="who-captures-the-value-scrolly">
  <div class="ix-scrolly__graphic">
    <div class="ix-chart"></div>
  </div>
  <div class="ix-scrolly__steps">
<div class="ix-step" markdown="1">

**The chai.** I would pay up to ₹40. I pay ₹15. The ingredients cost the chaiwala about ₹6, and say the milk supplier would part with them for ₹4. The stick is ₹36 long, and I walk away with ₹25 of it as delight.

</div>
<div class="ix-step" markdown="1">

**Just raise the price.** If the chaiwala charges ₹25, my delight shrinks to ₹15 and the margin grows to ₹19. The stick is exactly as long as before. Price only moves value from one slice to another.

</div>
<div class="ix-step" markdown="1">

**A typical airline.** Now switch to invented index numbers for an airline seat. The stick is short, and most of it goes to passengers and suppliers. The airline keeps a thin slice.

</div>
<div class="ix-step" markdown="1">

**The cost leader.** A Southwest style airline pulls cost and WTS down together: fast turnarounds, one aircraft type, point to point routes, no meals. Passengers value the seat a little less, but the stick gets longer at the bottom, so the airline can charge less and still keep more.

</div>
<div class="ix-step" markdown="1">

**The differentiator.** Ducati works the other end. Riders will pay far more for the bike, so the stick grows at the top. Costs are higher too, but WTP rises faster than cost, and the margin slice widens.

</div>
  </div>
</section>

In ComStrat we compared two ways to win. Southwest keeps cost low. Ducati raises what riders will pay. Our group's Southwest write-up argued that its low cost comes from activities that reinforce each other: fast turnarounds, one aircraft type, point-to-point routes, no meals. A rival copying only low fares cannot sustain them.

### Build your own value stick

Move the four levers. They cannot cross: price stays between cost and WTP, and cost stays between WTS and price. Then try the three buttons and watch which ones make the stick longer.

<figure class="ix-figure" data-ix="who-captures-the-value-stick">
  <div class="ix-controls">
    <label>Willingness to pay (WTP)
      <input type="range" name="wtp" min="0" max="100" step="1" value="80">
    </label>
    <label>Price
      <input type="range" name="price" min="0" max="100" step="1" value="60">
    </label>
    <label>Cost
      <input type="range" name="cost" min="0" max="100" step="1" value="40">
    </label>
    <label>Willingness to sell (WTS)
      <input type="range" name="wts" min="0" max="100" step="1" value="25">
    </label>
  </div>
  <div class="ix-controls">
    <button type="button" data-move="cost-leader">Cost leader</button>
    <button type="button" data-move="differentiator">Differentiator</button>
    <button type="button" data-move="raise-price">Just raise price</button>
    <button type="button" data-move="reset">Reset</button>
  </div>
  <div class="ix-readout">
    <span>Customer delight <strong data-out="delight"></strong></span>
    <span>Firm margin <strong data-out="margin"></strong></span>
    <span>Supplier surplus <strong data-out="supplier"></strong></span>
    <span>Total value created <strong data-out="total"></strong></span>
  </div>
  <div class="ix-chart"></div>
  <figcaption><span data-out="verdict">Illustrative numbers, ₹ per unit.</span></figcaption>
</figure>

BBMK added the business buyer's view. A buyer compares you with their next best alternative, so Prof. Seshadri's ceiling on price is your extra value over that alternative, plus its price.

$$(V_m - P_m) > (V_{nba} - P_{nba}) \;\Rightarrow\; P_m^{\max} = (V_m - V_{nba}) + P_{nba}$$

## Five forces decide how much of the stick an industry keeps

Michael Porter's five forces explain why some industries keep a fat margin slice. Strong buyers push price down. Strong suppliers push cost up. Substitutes cap what customers will pay. Easy entry and rivalry drag price towards cost.

The Cola Wars case made this concrete. Concentrate makers and bottlers sell into the same bottle of soda, yet they face very different forces and earn very different returns. Same product, same customer, different slices.

<figure class="ix-figure" data-ix="who-captures-the-value-forces">
  <div class="ix-controls">
    <label>Buyer power
      <input type="range" name="buyers" min="1" max="5" step="1" value="1">
    </label>
    <label>Supplier power
      <input type="range" name="suppliers" min="1" max="5" step="1" value="1">
    </label>
    <label>Threat of substitutes
      <input type="range" name="substitutes" min="1" max="5" step="1" value="1">
    </label>
    <label>Threat of entry
      <input type="range" name="entry" min="1" max="5" step="1" value="1">
    </label>
    <label>Rivalry
      <input type="range" name="rivalry" min="1" max="5" step="1" value="1">
    </label>
  </div>
  <div class="ix-controls">
    <button type="button" data-preset="concentrate">Concentrate maker</button>
    <button type="button" data-preset="bottler">Bottler</button>
    <button type="button" data-preset="weak">All forces weak</button>
  </div>
  <div class="ix-readout">
    <span>Price <strong data-out="price"></strong></span>
    <span>Cost <strong data-out="cost"></strong></span>
    <span>Firm margin <strong data-out="margin"></strong></span>
    <span>Margin kept vs all forces weak <strong data-out="kept"></strong></span>
  </div>
  <div class="ix-chart"></div>
  <figcaption>Each force runs from 1 (weak) to 5 (strong). The preset scores are illustrative, not case data. Buyers, entry and rivalry pull price towards cost, suppliers push cost up, and substitutes lower the ceiling on WTP.</figcaption>
</figure>

## When two firms share one stick: double marginalisation

Most products pass through a chain: maker, distributor, retailer, you. If each link has market power, each adds its own markup. Price ends up higher, fewer units sell, and the chain earns less.

MIT Sloan's lecture note on double marginalisation shows this with a newspaper and a newsstand. As separate firms, the consumer price is 75, 25 units sell, and total profit is 1,875. Integrated, price falls to 50, 50 units sell, and profit rises to 2,500. The customer and the firms both win. In MCAP and SPMG we saw the same logic inside one company, when two divisions each mark up a transfer price.

$$P = a - Q,\; MC = c: \quad P_{\text{integrated}} = \frac{a+c}{2} \qquad P_{\text{two markups}} = \frac{3a+c}{4}$$

<figure class="ix-figure" data-ix="who-captures-the-value-chain">
  <div class="ix-controls">
    <label>Demand intercept a (the most anyone would pay)
      <input type="range" name="a" min="50" max="200" step="5" value="100">
    </label>
    <label>Maker's cost c per unit
      <input type="range" name="c" min="0" max="40" step="1" value="0">
    </label>
  </div>
  <div class="ix-controls">
    <button type="button" data-mode="separate" aria-pressed="true">Separate firms</button>
    <button type="button" data-mode="integrated" aria-pressed="false">Integrated</button>
    <button type="button" data-mode="fee" aria-pressed="false">Fixed fee plus cost-price supply</button>
  </div>
  <div class="ix-readout">
    <span>Shop price <strong data-out="price"></strong></span>
    <span>Units sold <strong data-out="qty"></strong></span>
    <span>Maker profit <strong data-out="maker"></strong></span>
    <span>Retailer profit <strong data-out="retailer"></strong></span>
    <span>Chain profit <strong data-out="chain"></strong></span>
    <span>Shoppers' surplus <strong data-out="cs"></strong></span>
  </div>
  <div class="ix-chart"></div>
  <figcaption><span data-out="formula"></span> Model: linear demand P = a − Q, each firm maximises its own profit. With a fixed fee, the maker sells at cost and the fee here is set so the retailer keeps what it earned as a separate firm.</figcaption>
</figure>

## Channel margins: who deserves what

Prof. Timoumi's DBCN course asked a fairer question. Every channel does costly work: holding stock, promoting, financing, taking risk, collecting payment. His equity principle says each member should earn in proportion to the work it carries, not just its bargaining power.

India makes this interesting. ISB research by Prof. Siddharth S. Singh and co-authors found kirana stores more profitable than modern trade outlets, and a strong kirana channel checks the power of large organised retailers. The channel mix itself shapes who captures value.

## What I took away

Before you fight over price, ask whether you can make the stick longer. Raising what customers will pay, or making it cheaper for suppliers to work with you, helps everyone. When you do negotiate a split, look at the structure first: the forces, the chain of markups, and who does the real work. Margin usually follows power, but it lasts longer when it follows value.

<p class="ix-note">All chart numbers are invented and illustrative. Value stick: slices are simple differences. Five forces: each force applies a percentage squeeze on price, cost or WTP. Markup chain: linear demand, profit maximising firms.</p>

## Credits and sources

- Course: CSTR Competitive Strategy ("ComStrat"), Prof. Seung Hoon Lee and Prof. Sougata Ray, Indian School of Business. Also BBMK Business-to-Business Marketing (Prof. D.V.R. Seshadri), DBCN Distribution Channels (Prof. Ahmed Timoumi), MCAP Market Competition and Antitrust Policy (Prof. Nishant Ravi), SPMG Strategic Performance Management (Prof. N.V. Ramanan).
- Case: Southwest Airlines: In a Different World, James L. Heskett and W. Earl Sasser, Harvard Business School, 2010 (case 910-419 per the teaching note page). <https://www.hbs.edu/faculty/Pages/item.aspx?num=38993>
- Case: Cola Wars Continue: Coke and Pepsi in 2010, Harvard Business School, product 711462 (edition used in class not confirmed). <https://store.hbr.org/product/cola-wars-continue-coke-and-pepsi-in-2010/711462>
- A Simple Question That Can Guide Companies to Epic Success: HBS Working Knowledge (2021): Oberholzer-Gee's value stick, WTP and WTS, value creation vs capture. <https://www.library.hbs.edu/working-knowledge/a-simple-question-that-can-guide-companies-to-epic-success>
- Eliminate Strategic Overload, Felix Oberholzer-Gee: Harvard Business Review, May-June 2021 (HBS faculty page): initiatives should raise WTP or lower WTS. <https://www.hbs.edu/faculty/Pages/item.aspx?num=60201>
- Willingness to Pay vs. Willingness to Sell: HBS Online (2022): definitions of the four levers of the value stick. <https://online.hbs.edu/blog/post/willingness-to-pay-vs-willingness-to-sell>
- The Five Competitive Forces That Shape Strategy, Michael E. Porter: Harvard Business Review (2008), R0801E: the five forces and industry profitability. <https://store.hbr.org/product/the-five-competitive-forces-that-shape-strategy/R0801E>
- Lecture Note on Double Marginalization: MIT Sloan, 15.010/15.011 (MIT OpenCourseWare): newspaper and newsstand example, separate vs integrated price and profit. <https://ocw.mit.edu/courses/15-010-economic-analysis-for-business-decisions-fall-2004/614445b1710e247d7ed30a57ab3bd068_double_margin.pdf>
- 15.010 Economic Analysis for Business Decisions, lecture notes: MIT OpenCourseWare (Fall 2004): market power, transfer pricing and vertical integration sessions. <https://ocw.mit.edu/courses/15-010-economic-analysis-for-business-decisions-fall-2004/pages/lecture-notes/>
- "Kirana Stores Are Here to Stay": FMCG Strategy for Indian Retail: ISB Insight (2018): kirana profitability and retailer bargaining power. <https://isbinsight.isb.edu/?p=9235>
- Faculty pages: ISB: Prof. Seung Hoon Lee <https://www.isb.edu/faculty-and-research/faculty-directory/seung-hoon-lee> and Prof. Sougata Ray <https://www.isb.edu/faculty-and-research/faculty-directory/sougata-ray>

<script src="/assets/posts/who-captures-the-value/who-captures-the-value.js"></script>
