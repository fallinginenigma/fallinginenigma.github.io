---
layout: interactive
title: "How many parkas should you make?"
categories: [operations]
tags: [operations, supply-chain, isb, interactive]
description: "An explorable explainer on the newsvendor problem: ordering once, before you know what will sell."
---

<!--
DRAFT. Interactive article 1 of the ISB series (newsvendor).
Chart code: /assets/posts/newsvendor/newsvendor.js and newsvendor.css.
All numbers are invented for the article. No case data.
Preview locally with:  bundle exec jekyll serve --drafts
To publish, move this file to _posts/ with a date in its name, e.g. _posts/2027-01-03-newsvendor-parkas.md
-->

<link rel="stylesheet" href="/assets/posts/newsvendor/newsvendor.css">

It is July, and you run a small winterwear label. Your parkas sell for **₹6,000** and cost you **₹3,500** to make. The factory needs your order now, because winter clothes take months to sew and ship. You get one order. No top-ups in December.

Your forecast says you will sell about **1,000** parkas. But forecasts are wrong all the time: a warm winter, a viral reel, a rival's sale. Looking at past seasons, demand usually lands somewhere between 700 and 1,300, and now and then well outside that. Whatever is left in March goes to a clearance sale at **₹2,000**.

So how many do you make? Most people say 1,000. It is a fine answer. It is not the best one.

## Play a season

Pick an order and play. Each season draws a winter at random from the forecast. Then play a hundred and watch the profits pile up.

<figure class="ix-figure" data-ix="nv-season">
  <div class="ix-controls">
    <label>Parkas you order in July: <strong data-out="order"></strong>
      <input type="range" name="order" min="400" max="1800" step="10" value="1000">
    </label>
  </div>
  <div class="ix-buttons">
    <button type="button" class="ix-button" data-action="one">Play one season</button>
    <button type="button" class="ix-button" data-action="hundred">Play 100 seasons</button>
    <button type="button" class="ix-button" data-action="thousand">Play 1,000</button>
    <button type="button" class="ix-button ix-button--quiet" data-action="reset">Clear my tries</button>
  </div>
  <p class="nv-story" data-out="story" aria-live="polite"></p>
  <div class="ix-readout">
    <span>Seasons played <strong data-out="count"></strong></span>
    <span>Your average profit <strong data-out="avg"></strong></span>
  </div>
  <div class="ix-chart"></div>
  <table class="ix-table">
    <thead><tr><th>Order</th><th>Seasons</th><th>Your average</th><th>Long-run average</th></tr></thead>
    <tbody data-out="experiments"></tbody>
  </table>
  <figcaption>Each bar counts seasons that ended with that profit; the latest season is highlighted. The orange line is your average so far, and the dashed line is what this order earns on average over thousands of winters.</figcaption>
</figure>

Try 1,000, then 1,100, then 1,300, and play a thousand seasons of each. Your averages will bounce around, because one winter can swing profit by lakhs. The last column shows where each order settles over countless winters: 1,100 edges out 1,000, and 1,300 falls behind both. Somewhere between 1,000 and 1,300 there is a best order, and it is not your forecast.

## The next parka

Here is the trick for finding it. Forget the whole order and think about one parka: the last one you add. Is it worth making?

<section class="ix-scrolly" data-ix="nv-scrolly">
  <div class="ix-scrolly__graphic">
    <div class="ix-chart"></div>
  </div>
  <div class="ix-scrolly__steps">
<div class="ix-step" markdown="1">

This is your forecast as a picture. Demand is most likely near 1,000, and the further you go from it, the less likely that winter is.

</div>
<div class="ix-step" markdown="1">

Order **1,000**. Half the time demand falls short and you are left with parkas (orange side). Half the time it runs past you and you turn people away (green side).

</div>
<div class="ix-step" markdown="1">

Now add parka number 1,001. It sells only in the green winters, half the time, and then earns its **₹2,500** margin. In the orange winters it goes to clearance and loses **₹1,500**. On average it earns **₹500**. Make it.

</div>
<div class="ix-step" markdown="1">

Keep adding. By **1,200**, the next parka sells only one winter in four. The rare ₹2,500 win no longer covers the likely ₹1,500 loss, so on average it costs you about **₹490**. You went too far.

</div>
<div class="ix-step" markdown="1">

The best order is where the next parka just breaks even: **1,096**. At that point demand stays below your order 62.5% of the time. That number is not a coincidence, and it does not depend on the shape of the bell curve. It comes only from your two costs.

</div>
  </div>
</section>

## The rule

Call the money you lose on each customer you turn away the **underage cost**, and the money you lose on each parka left over the **overage cost**. In rupees:

$$C_u = \text{price} - \text{cost} = 2{,}500 \qquad C_o = \text{cost} - \text{clearance price} = 1{,}500$$

The next parka breaks even when the chance it sells, times what it earns, equals the chance it doesn't, times what it loses. Rearranged, that gives the **critical ratio**: how often your order should be enough to cover demand.

$$P(\text{demand} \le Q^*) = \frac{C_u}{C_u + C_o} = \frac{2{,}500}{4{,}000} = 62.5\%$$

For a bell-shaped forecast with average $$\mu$$ and spread $$\sigma$$, you find $$Q^*$$ by going $$z$$ spreads above the average, where $$z$$ is the point that leaves 62.5% of a standard bell curve to its left:

$$Q^* = \mu + z\,\sigma = 1{,}000 + 0.32 \times 300 \approx 1{,}096$$

Operations people call this the **newsvendor problem**, after the paper seller who must choose each morning how many copies to buy, knowing that today's unsold news is worthless tomorrow.

## Your own season

Now change the numbers. Move the price, the cost, the clearance price, the forecast and how unsure you are. The curve is your average profit for every possible order, and the dot is the best one.

<figure class="ix-figure" data-ix="nv-explore">
  <div class="ix-controls">
    <label>Price: <strong data-out="price"></strong>
      <input type="range" name="price" min="2000" max="12000" step="100" value="6000">
    </label>
    <label>Cost to make: <strong data-out="cost"></strong>
      <input type="range" name="cost" min="500" max="11900" step="100" value="3500">
    </label>
    <label>Clearance price: <strong data-out="salvage"></strong>
      <input type="range" name="salvage" min="0" max="11800" step="100" value="2000">
    </label>
  </div>
  <div class="ix-controls">
    <label>Forecast: <strong data-out="mean"></strong> parkas
      <input type="range" name="mean" min="200" max="3000" step="50" value="1000">
    </label>
    <label>How unsure you are: <strong data-out="spread"></strong>
      <input type="range" name="spread" min="5" max="50" step="1" value="30">
    </label>
  </div>
  <div class="ix-readout">
    <span>Lost per turned-away customer <strong data-out="cu"></strong></span>
    <span>Lost per leftover <strong data-out="co"></strong></span>
    <span>Critical ratio <strong data-out="cr"></strong></span>
  </div>
  <div class="ix-readout">
    <span>Best order <strong data-out="best"></strong> (<span data-out="vsmean"></span> the forecast)</span>
    <span>Gain over ordering the forecast <strong data-out="gap"></strong></span>
    <span>Leftovers on average <strong data-out="leftover"></strong></span>
    <span>Customers turned away on average <strong data-out="short"></strong></span>
  </div>
  <div class="ix-chart"></div>
  <figcaption>Cost stays below price, and the clearance price below cost. The spread is one standard deviation of demand, as a share of the forecast.</figcaption>
</figure>

A few things to try:

- **Raise the price.** Each missed sale hurts more, so the best order climbs above the forecast. This is why fashion brands and phone makers tend to overbuild for a launch.
- **Drop the clearance price to zero.** Leftovers now cost you the whole making cost, so the best order falls. A bakery's bread, a florist's roses on Valentine's Day and, yes, a newspaper all live here, which is why they often run out by evening.
- **Make the two costs equal.** The critical ratio is 50%, and the best order is exactly the forecast. That is the only case where "order what you expect to sell" is right.
- **Push the spread up.** The best order moves further from the forecast, and the whole curve sinks. Uncertainty costs you money even when you order perfectly.

That last point matters most. Look at the gap readout at the default numbers: ordering 1,096 instead of 1,000 earns you only about ₹24,000 a season. The hill is flat near the top. Meanwhile, if you knew demand in advance, you would make exactly what sells and earn ₹25 lakh. With the best possible order you earn about ₹20.4 lakh. The formula gets you the best answer to the problem you have; the real prize is changing the problem.

## Changing the problem: dye later

Say the parka comes in two colours, red and navy, each forecast at 500 with a spread of about 210. If you must pick the colours in July, you face two separate bets, and each needs its own buffer.

Now suppose you make undyed parkas in July and dye them in November, once you see which colour is selling. You face one bet on total parkas instead of two bets on colours. When one colour sells less than expected, the other often sells more, and the misses cancel out. Dyeing late usually costs extra, so is it worth it?

<figure class="ix-figure" data-ix="nv-pool">
  <div class="ix-controls">
    <label>How the two colours move together: <strong data-out="rho"></strong> (<span data-out="rhoword"></span>)
      <input type="range" name="rho" min="-0.9" max="1" step="0.1" value="0">
    </label>
    <label>Extra cost to dye later: <strong data-out="dye"></strong> a parka
      <input type="range" name="dye" min="0" max="500" step="10" value="50">
    </label>
  </div>
  <div class="ix-readout">
    <span>Dyeing later <strong data-out="diff"></strong></span>
    <span>It pays while dyeing costs <strong data-out="breakeven"></strong></span>
  </div>
  <div class="ix-chart"></div>
  <figcaption><span class="ix-key ix-key--accent"></span> dye later, one order for all parkas. <span class="ix-key"></span> order each colour in July. Extra stock is the buffer above the forecast that the best order carries.</figcaption>
</figure>

With unrelated colours and ₹50 extra to dye, one pooled order needs a smaller buffer, leaves fewer parkas in the clearance bin and earns about ₹1.3 lakh more a season. It stays ahead as long as dyeing late costs less than about ₹170 a parka. If the colours rise and fall together (a cold winter sells both), the benefit shrinks, and at a correlation of 1 it disappears: there is nothing left to cancel out. If they compete (shoppers pick one or the other), pooling is worth even more.

This idea goes by the name **postponement**: delay the step that makes products different until you know more. Paint shops that mix colours at the counter and laptop makers that fit the keyboard language at the last warehouse are doing the same thing. Sharing one stock of a part across many products, or one warehouse across many cities, works the same way.

## What the model leaves out

Real demand is not a neat bell curve; a turned-away customer may never come back, which makes the underage cost bigger than the lost margin; and many businesses can reorder, which turns this into a safety-stock problem, a story for another day. But the core idea survives all of that. Before any one-shot bet on stock, ask two questions: what do I lose on a leftover, and what do I lose on a missed sale? The answer tells you whether to order above or below your forecast, and by how much.

<p class="ix-note">Model: demand D ~ Normal(μ, σ), never below zero. Season profit = price × min(D, Q) + clearance × max(Q − D, 0) − cost × Q. Average profit uses the normal loss function, E[(Q − D)⁺] = σ(zΦ(z) + φ(z)) with z = (Q − μ)/σ. Pooled spread for two colours = σ√(2(1 + ρ)). All figures are invented for this article.</p>

<script src="/assets/posts/newsvendor/newsvendor.js"></script>
