---
layout: interactive
title: "The synergy reality check"
description: "An explorable on M&A synergies: what they are worth, who captures them, and how fragile the numbers on the synergy slide really are."
categories: [finance]
tags: [isb, interactive, m-and-a, synergy, valuation, dcf]
---

<link rel="stylesheet" href="/assets/posts/synergy-reality-check/synergy-reality-check.css">

<!--
Interactive draft. Chart code: /assets/posts/synergy-reality-check/synergy-reality-check.js
Preview locally with:  bundle exec jekyll serve --drafts
All numbers in the charts are invented and illustrative. None of them are case data.
-->

*Based on Corporate Development: Mergers, Acquisitions & Alliances (CDMA) with Prof. Siddharth Sharma, ISB, Term 4, 2023-24; Corporate Control, Mergers and Acquisitions (CCMA) with Prof. Sreenivas Kamma, Term 6; Corporate Strategy and Organization Design (CSOD) with Prof. Prothit Sen, Term 8; and Transaction Analysis and Modeling (TAAM) with Prof. Ashish Kohli, Term 7. Cases: Cooper Industries, Inc. (Thomas R. Piper, Harvard Business School, product 274116; the store page describes a hand-tool acquisition but does not name Nicholson File); Lloyds TSB Group (A), (B) and (C): The HBOS Acquisition (INSEAD; (C) is case 5713, 2012, by Laurence Capron, Fares Boulos and Mark Hunter).*

<!-- CHECK: confirm that the Cooper Industries case (HBS 274116) is the one about the Nicholson File acquisition; the store page does not name Nicholson File. -->

Every deal deck I read at ISB had a slide called "Synergies". Big numbers, nice arrows, confident tone. By the end of four M&A courses, I read that slide last, pencil in hand.

The question is simple. If two companies are worth more together, how much more? And did the buyer pay more than that to get it? Most of the time, the honest answer is uncomfortable.

<!-- YOUR STORY: a merger or acquisition you watched from the inside, or followed in the news, and how the promised synergies turned out. -->

## What synergy actually means

Synergy is the extra value that exists only because two businesses combine. If the combined firm is worth more than the two apart, that gap is the synergy. Prof. Sharma split it into three kinds in CDMA.

Cost synergies come from removing duplication: one head office, one distribution network, fuller plants. They are the largest, fastest and most certain. Revenue synergies come from cross-selling and new markets. They sound exciting, but they depend on customers behaving the way a spreadsheet hopes. Financial synergies come from cheaper capital, tax shields or more debt capacity.

$$\text{Synergy} = V_{AB} - (V_A + V_B)$$

## The premium is paid on day one

Here is the catch. The buyer pays a premium over the target's market price at closing. The synergies arrive later, slowly, and only if integration works. Mark Sirower's book The Synergy Trap puts it in one line: the acquirer's NPV is the synergy minus the premium.

Prof. Kamma's version in CCMA adds the other leaks. Value created must beat the premium, plus deal costs, plus value that quietly moves to other parties like lenders or employees.

$$NPV_{\text{acquirer}} = \sum_{t=1}^{N} \frac{S_t}{(1+r)^t} - \text{Premium} - \text{Integration cost} - \text{Fees}$$

$$\Delta V > \Delta P + \Delta O + C$$

Here is one invented deal, first as the synergy slide tells it and then as a realist would. The target is worth ₹1,000 crore on the market.

<section class="ix-scrolly" data-ix="synergy-reality-check-scrolly">
  <div class="ix-scrolly__graphic">
    <div class="ix-chart"></div>
  </div>
  <div class="ix-scrolly__steps">
<div class="ix-step" markdown="1">

**The optimist's slide.** ₹40 crore a year of cost synergy and ₹40 crore a year of revenue synergy, both certain, both at full run-rate from year one, discounted at 8%. Together they are worth about ₹1,000 crore. Against a 40% premium (₹400 crore) and ₹30 crore of integration cost, the deal looks like it creates about ₹570 crore.

</div>
<div class="ix-step" markdown="1">

**Discount the revenue synergy.** Cross-selling depends on customers. Give it a 40% chance of showing up and its value falls from ₹500 crore to ₹200 crore. The net drops to about ₹270 crore.

</div>
<div class="ix-step" markdown="1">

**Let it take time.** Synergies ramp up over three years instead of arriving on day one. The premium, of course, was paid on day one. The net slips to about ₹220 crore.

</div>
<div class="ix-step" markdown="1">

**Pay for integration, and for risk.** Integration really costs ₹120 crore, and a discount rate of 11% better reflects how uncertain these cash flows are. Now the synergies are worth about ₹460 crore and the net is about ₹60 crore below zero.

</div>
<div class="ix-step" markdown="1">

**The break-even premium.** On the realist's numbers, the buyer could have paid a premium of about 34% and broken even. It paid 40%. Nothing in the business changed between the first step and this one. Only the assumptions did.

</div>
  </div>
</section>

Now run your own deal.

<figure class="ix-figure" data-ix="synergy-reality-check-waterfall">
  <div class="ix-controls">
    <label>Premium paid (% of ₹1,000 crore target)
      <input type="range" name="premium" min="0" max="80" step="1" value="35">
    </label>
    <label>Yearly cost synergy (₹ crore)
      <input type="range" name="cost" min="0" max="150" step="5" value="30">
    </label>
    <label>Yearly revenue synergy (₹ crore)
      <input type="range" name="revenue" min="0" max="150" step="5" value="30">
    </label>
    <label>Chance revenue synergy shows up (%)
      <input type="range" name="prob" min="0" max="100" step="5" value="50">
    </label>
    <label>Years to full run-rate
      <input type="range" name="ramp" min="1" max="5" step="1" value="3">
    </label>
    <label>One-time integration cost (₹ crore)
      <input type="range" name="integration" min="0" max="300" step="10" value="80">
    </label>
    <label>Discount rate (%)
      <input type="range" name="rate" min="8" max="15" step="0.5" value="10">
    </label>
  </div>
  <div class="ix-readout">
    <span>Value of synergies <strong data-out="synergy"></strong></span>
    <span>Premium <strong data-out="premium"></strong></span>
    <span>Net value to the buyer <strong data-out="net"></strong></span>
    <span>Break-even premium <strong data-out="breakeven"></strong></span>
  </div>
  <div class="ix-chart"></div>
  <figcaption>Illustrative numbers. Synergies ramp up in a straight line to full run-rate, then last at that level forever. Revenue synergy is weighted by its chance of showing up. The dashed line on the premium bar marks the break-even premium.</figcaption>
</figure>

## Who gets the gains

If synergy is real, someone captures it. The evidence is not kind to buyers. MIT Sloan Management Review's "Acquisitions: Myths and Reality" notes that the studies it reviewed found acquisitions create value mainly for the acquired firm's shareholders. Harvard Business Review's "The New M&A Playbook" by Clayton Christensen and co-authors puts the M&A failure rate between 70% and 90%.

Why do buyers overpay? My guess is that part of it is competition. In an auction, the bidder with the rosiest synergy estimate can afford the highest price, so the winner is often the optimist. Part of it is that a control premium feels normal. TAAM taught us that precedent transactions already include a control premium, so deals look expensive next to trading comparables.

How the buyer pays also matters. CCMA showed that paying in stock shares synergy risk with the target's shareholders. Paying cash puts all of it on the buyer.

<figure class="ix-figure" data-ix="synergy-reality-check-split">
  <div class="ix-controls">
    <label>Premium paid (₹ crore)
      <input type="range" name="premium" min="0" max="600" step="10" value="300">
    </label>
    <label>Synergy turns out to be (% of plan)
      <input type="range" name="realised" min="0" max="150" step="5" value="100">
    </label>
    <label>Paid in
      <select name="pay">
        <option value="cash">Cash</option>
        <option value="stock">Stock</option>
      </select>
    </label>
  </div>
  <div class="ix-readout">
    <span>Synergy realised <strong data-out="realised"></strong></span>
    <span>Target shareholders gain <strong data-out="target"></strong></span>
    <span>Acquirer shareholders gain <strong data-out="acquirer"></strong></span>
    <span><span data-out="shortfall"></span></span>
  </div>
  <div class="ix-chart"></div>
  <figcaption>Illustrative deal: acquirer worth ₹2,000 crore, target ₹1,000 crore, planned synergy worth ₹400 crore, fees and integration ₹60 crore. In a stock deal, the target's owners get enough new shares to be worth their price plus the premium if the plan comes true, and then share whatever actually happens in proportion to their stake.</figcaption>
</figure>

## What my own models taught me

In CSOD our group valued Nicholson File for Cooper Industries. Our standalone DCF put Nicholson's equity at about &#36;91 million. With synergies, including faster growth, lower cost ratios and Cooper's lower cost of capital, it came to about &#36;126 million. We recommended bidding between the two. Looking back, the gap was driven heavily by terminal growth and the discount rate, not by anything we could see in year one.

Our Lloyds memo argued for the HBOS deal, citing roughly a billion a year in estimated cost synergies, cross-selling, and a price below HBOS's set price. We did flag integration and culture risk.

<!-- CHECK: currency of the "roughly a billion a year" cost synergy estimate in the Lloyds memo (pounds sterling?). -->

<!-- YOUR STORY (reflection): what you would now write differently in that memo. -->

The explorable below is a small DCF with invented numbers, not case data: ₹30 crore a year of synergy at full run-rate, a five-year forecast, then a terminal value.

$$TV = \frac{FCF_{N}(1+g)}{r-g}$$

<figure class="ix-figure" data-ix="synergy-reality-check-heatmap">
  <div class="ix-controls">
    <label>Terminal growth g (%)
      <input type="range" name="growth" min="1" max="5" step="0.1" value="3">
    </label>
    <label>Discount rate r (%)
      <input type="range" name="rate" min="7" max="12" step="0.1" value="10">
    </label>
    <label>Years to full run-rate
      <input type="range" name="ramp" min="1" max="5" step="1" value="3">
    </label>
    <label>Premium paid (₹ crore)
      <input type="range" name="premium" min="100" max="800" step="10" value="350">
    </label>
  </div>
  <div class="ix-readout">
    <span>Synergy value <strong data-out="value"></strong></span>
    <span>Share in terminal value <strong data-out="tvshare"></strong></span>
    <span><span data-out="verdict"></span></span>
  </div>
  <div class="ix-chart"></div>
  <figcaption>Each cell is the value of the same synergy at a different discount rate and terminal growth rate. Green cells are worth more than the premium, orange cells less; the line is where value equals the premium. The bar on the right splits the value at your chosen point into the five forecast years and the terminal value.</figcaption>
</figure>

## Integration is where synergy lives or dies

Synergy on paper is only potential. CDMA stressed a plan, top-management attention, early small wins, and calm for employees, suppliers and customers. MIT Sloan Management Review's "Integrate Where It Matters" adds a twist: too much integration can destroy value too. Its example is Novell's acquisition of WordPerfect, which Novell later sold to Corel for about one-seventh of the purchase price.

For Indian readers, this is not a Western problem. ISB Insight notes that acquisitions by Indian firms, domestic and cross-border, rose sharply between 2002 and 2010.

## What I took away

Treat the synergy slide as a hypothesis, not a fact. Count cost synergies, discount revenue synergies hard, and compare the total with the premium before anything else. Ask who captures the gain, and how the payment form shifts the risk. If the deal only works with a heroic terminal growth rate, it probably doesn't work.

<p class="ix-note">All chart numbers are invented and illustrative. Synergy value: linear ramp to run-rate, then a level perpetuity. Who gets the synergy: post-deal ownership share decides each side's slice in a stock deal. Fragility: five forecast years plus a Gordon growth terminal value, as in TAAM.</p>

## Credits and sources

- Course: CDMA Corporate Development: Mergers, Acquisitions & Alliances, Prof. Siddharth Sharma, Indian School of Business. Also CCMA Corporate Control, Mergers and Acquisitions (Prof. Sreenivas Kamma), CSOD Corporate Strategy and Organization Design (Prof. Prothit Sen), TAAM Transaction Analysis and Modeling (Prof. Ashish Kohli).
- Case: Cooper Industries, Inc., Thomas R. Piper, Harvard Business School, product 274116 (store page describes a hand-tool acquisition; link to Nicholson File not confirmed on the page). <https://store.hbr.org/product/cooper-industries-inc/274116>
- Case: Lloyds TSB Group (C): The HBOS Acquisition, Laurence Capron, Fares Boulos and Mark Hunter, INSEAD, 2012, case 5713; (A) and (B) listed as related material. <https://publishing.insead.edu/case/lloyds-tsb-group-c-hbos-acquisition?src=author>
- The Synergy Trap, Mark L. Sirower: Simon & Schuster (first published 1997): acquirers overpay; NPV equals synergy minus premium. <https://www.simonandschuster.com/books/The-Synergy-Trap/Mark-L-Sirower/9781416584650>
- The New M&A Playbook, Christensen, Alton, Rising and Waldeck: Harvard Business Review (2011), HBS faculty page: M&A failure rate between 70% and 90%. <https://www.hbs.edu/faculty/Pages/item.aspx?num=39920>
- Acquisitions: Myths and Reality: MIT Sloan Management Review (date not shown on page): gains go mainly to target shareholders; synergies are often overstated. <https://sloanreview.mit.edu/article/acquisitions-myths-and-reality/>
- Integrate Where It Matters: MIT Sloan Management Review (date not shown on page): over-integration destroys value; Novell and WordPerfect. <https://sloanreview.mit.edu/article/integrate-where-it-matters/>
- Making Mergers Work: MIT Sloan Management Review (date not shown on page): synergies fail without identity integration. <https://sloanreview.mit.edu/article/making-mergers-work/>
- Cross-border and Domestic Acquisitions by Indian Firms, N.K. Chidambaran: ISB Insight (2017): Indian acquisitions rose sharply from 2002 to 2010. <https://isbinsight.isb.edu/cross-border-and-domestic-acquisitions-by-indian-firms>
- Faculty page, Prof. Siddharth Sharma: ISB: teaches strategy and M&A. <https://www.isb.edu/faculty-and-research/faculty-directory/siddharth-sharma>

<script src="/assets/posts/synergy-reality-check/synergy-reality-check.js"></script>
