---
layout: interactive
title: "The bullwhip: how a small wobble fills a warehouse"
description: "An explorable explainer on the bullwhip effect: play the beer game, tune the amplifier and pick a far or near supplier."
categories: [operations]
tags: [isb, interactive, operations, supply-chain, bullwhip]
---

<!--
Interactive draft. Chart code: /assets/posts/bullwhip-effect/bullwhip-effect.js
Styles: /assets/posts/bullwhip-effect/bullwhip-effect.css
Preview locally with:  bundle exec jekyll serve --drafts
-->

<link rel="stylesheet" href="/assets/posts/bullwhip-effect/bullwhip-effect.css">

*Based on Supply Chain Management A: Demand Fulfillment (LSCMA) with Prof. Sripad Devalkar, ISB, Term 4, and Supply Chain Management B: Supplier Network Design and Risk Management (LSCMB) with Prof. Parshuram Hotkar, ISB, Term 7, PGP 2023-24; with ideas from Decision Models and Optimization (DMOP, Prof. Sumit Kunnumkal). Cases: the Beer Game (MIT Sloan System Dynamics Group, played in class as the e-Beer Game); Barilla SpA (A) (publisher page not verified); Global Supply Chain Game v2 (simulation; publisher page not verified).*

Flick a whip at the handle and the tip cracks metres away. Supply chains do the same thing with orders. A shop sees sales wobble a little. Its distributor sees bigger swings. The factory sees wild ones, and the supplier behind the factory sees chaos.

Procter & Gamble gave this its name. When P&G looked at Pampers, nappy sales in shops moved only a little. But orders from distributors swung more, and P&G's own orders to its suppliers swung more still. I plan demand for a living, so this one is personal.

<!-- YOUR STORY: a week in demand planning when a small sales blip turned into a big order swing upstream. -->

## Play the beer game

The best way to feel the bullwhip is to play the Beer Game. It was built in the early 1960s by MIT Sloan's System Dynamics Group, as part of Jay Forrester's research. Four players run a retailer, a wholesaler, a distributor and a factory. Each orders beer from the next one up. Orders and shipments take weeks to arrive, and nobody can talk.

In John Sterman's classic setup, customer demand steps up once, from 4 to 8 cases a week in week five, and then stays flat. That is all. Yet inventories swing in waves about 20 weeks long. On average, the factory's peak order rate is more than double the retailer's. Teams typically run up costs about ten times the best possible. And most players blame customer demand, even though it barely moved.

Sterman's point, in an MIT Technology Review piece on the game: "It's not the people; it's the system."

Before you play, watch four bots play it. Each follows a sensible rule: order what you expect to sell, plus a bit more if your stock is below target. None of them looks at beer already on its way.

<section class="ix-scrolly" data-ix="bullwhip-effect-scrolly">
  <div class="ix-scrolly__graphic">
    <div class="ix-chart"></div>
  </div>
  <div class="ix-scrolly__steps">
<div class="ix-step" markdown="1">

The dashed line is customer demand: 4 cases a week, then 8 from week five, then flat. Shipments take two weeks between stages. That one step is the only surprise in the whole game.

</div>
<div class="ix-step" markdown="1">

The <span class="bw-key bw-key--0">retailer</span> sees the jump first. It orders more to meet demand and to refill the stock it just sold. Its orders peak at <strong data-out="peak-0"></strong> cases a week.

</div>
<div class="ix-step" markdown="1">

The <span class="bw-key bw-key--1">wholesaler</span> never sees customers. It sees the retailer's orders, which already jumped by more than demand did. Its peak: <strong data-out="peak-1"></strong> cases.

</div>
<div class="ix-step" markdown="1">

The <span class="bw-key bw-key--2">distributor</span> reads the wholesaler's bigger swing as a trend and chases it. Its peak: <strong data-out="peak-2"></strong> cases.

</div>
<div class="ix-step" markdown="1">

The <span class="bw-key bw-key--3">factory</span> peaks at <strong data-out="peak-3"></strong> cases a week. Then all the beer it ordered arrives at once, and it orders nothing at all for <strong data-out="zero-3"></strong> weeks.

</div>
<div class="ix-step" markdown="1">

Put together, every stage swings more than the one below it. The factory's bullwhip ratio is <strong data-out="ratio-3"></strong>, and the team's cost is <strong data-out="cost"></strong> points. No bot did anything silly. The rule and the delays did it.

</div>
  </div>
</section>

Now it is your turn. You run the retailer; three bots run the rest.

<figure class="ix-figure" data-ix="bullwhip-effect-beergame">
  <div class="ix-controls">
    <label>Shipping delay between stages: <span data-out="delay"></span>
      <input type="range" name="delay" min="1" max="4" step="1" value="2">
    </label>
    <label>How hard the bots chase a stock gap: <span data-out="chase"></span>
      <input type="range" name="chase" min="0.1" max="1" step="0.05" value="0.3">
    </label>
    <label class="bw-check"><input type="checkbox" name="supplyline"> Bots count what is already on the way</label>
    <label class="bw-check"><input type="checkbox" name="sharetill"> Share till data</label>
  </div>
  <div class="ix-controls">
    <label class="bw-order">Your order this week (cases)
      <input type="number" name="order" min="0" max="99" step="1" value="4">
    </label>
    <button type="button" data-action="order">Place order</button>
    <button type="button" data-action="auto">Let a bot play the rest</button>
    <button type="button" data-action="reset">Start over</button>
  </div>
  <div class="ix-readout">
    <span>Week <strong data-out="week"></strong></span>
    <span>Customers want <strong data-out="demand"></strong></span>
    <span>Beer that arrived <strong data-out="arrived"></strong></span>
    <span>Your stock <strong data-out="stock"></strong></span>
    <span>Your backlog <strong data-out="backlog"></strong></span>
    <span>On order <strong data-out="onorder"></strong></span>
    <span>Team cost <strong data-out="cost"></strong></span>
    <span>Factory peak order <strong data-out="peak"></strong></span>
  </div>
  <div class="ix-chart"></div>
  <figcaption>Explorable 1: play the beer game. Each week, read what customers want and what arrived, then place your order. Each bot orders its expected demand plus a share of the gap between its target stock (12 cases) and its actual stock. Stock costs 0.5 points a case a week and backlog costs 1. Tick "count what is already on the way" to give the bots supply line thinking, or "share till data" so every bot forecasts from real customer sales. Changing a setting starts a new game.</figcaption>
</figure>

## Why the whip cracks

Hau Lee, V. Padmanabhan and Seungjin Whang named four causes in their 1997 MIT Sloan Management Review article.

1. **Forecast updating.** Each stage forecasts from the orders it sees, not from real sales, and adds safety stock on top. A small rise looks like a trend.
2. **Order batching.** Ordering once a month, or by the full truck, turns smooth demand into lumps.
3. **Price swings.** Promotions make buyers stock up, then stop. Orders stop matching what people actually use.
4. **Shortage gaming.** When supply is rationed, buyers inflate their orders to get a bigger share, then cancel.

Their companion paper in Management Science proves that, with forecast updating, orders vary more than sales. The gap grows with the replenishment lead time. Longer delays mean more guessing, and more guessing means bigger swings.

We measure the whip with one ratio. Above 1, a stage is amplifying.

$$\text{bullwhip ratio} = \frac{\operatorname{Var}(\text{orders})}{\operatorname{Var}(\text{customer demand})}$$

<figure class="ix-figure" data-ix="bullwhip-effect-amplifier">
  <div class="ix-controls">
    <label>Lead time: <span data-out="lead"></span>
      <input type="range" name="lead" min="0" max="8" step="1" value="2">
    </label>
    <label>Forecast window (moving average): <span data-out="window"></span>
      <input type="range" name="window" min="2" max="20" step="1" value="4">
    </label>
    <label>Order batch: <span data-out="batch"></span>
      <input type="range" name="batch" min="1" max="8" step="1" value="1">
    </label>
    <button type="button" data-action="promo" aria-pressed="false">Diwali promo: off</button>
    <button type="button" data-action="again">Run again</button>
  </div>
  <div class="ix-readout">
    <span>Bullwhip ratio <strong data-out="ratio"></strong></span>
    <span>Demand ranged <strong data-out="drange"></strong></span>
    <span>Orders ranged <strong data-out="orange"></strong></span>
    <span>Weeks with no order <strong data-out="zero"></strong></span>
  </div>
  <div class="ix-chart"></div>
  <figcaption>Explorable 2: the amplifier. One retailer, 52 weeks, customer demand noisy but flat around 100 units. The retailer forecasts with a moving average and orders up to enough stock to cover the lead time plus a week. With batching, it saves up its orders and sends them every few weeks. The Diwali promo is the supplier's two week price cut: the retailer buys two extra weeks of stock while it is cheap, though customers buy no more. Try a short window with a long lead time.</figcaption>
</figure>

## Calming the whip

If the cause is distorted information, the first fix is better information. In LSCMA we studied Barilla, the Italian food maker. It proposed taking over from its distributors the decision of how much to ship to them. The idea faced pushback inside Barilla and from distributors. That is half the lesson: sharing data is a trust problem as much as a software one.

Other fixes follow from the four causes. Cut lead times, which Lee and his co-authors recommend directly. Spread orders evenly across the week instead of everyone ordering on Monday. Their model shows swings are smallest when retailers' orders are balanced over time. Keep prices steady so promos do not create fake demand. And during shortages, allocate by past sales rather than by order size, so inflating orders does not pay.

The pandemic gave everyone a live demo. An MIT Sloan Management Review article tied the 2021 shortages of chips, appliances, cars and building materials to the bullwhip. It also warned that the volatility might seed a later downturn.

## Near or far supplier?

LSCMB added a harder trade-off. A far supplier is cheap but slow: you order months ahead and live with your forecast. A near supplier costs more but reacts fast, so it absorbs the surprise. In the Global Supply Chain Game we picked between four suppliers, from far and cheap to close and quick.

In class my group built an inventory model that tested each supplier against falling demand over the season. We wanted the order plan with the least shortage or excess. The course lesson: the right mix depends on how uncertain demand is. The more uncertain it is, the more the near supplier's speed is worth. This fits Marshall Fisher's HBR argument that the right supply chain depends on the nature of a product's demand.

<figure class="ix-figure" data-ix="bullwhip-effect-farnear">
  <div class="ix-controls">
    <label>Split of each month's forecast: <span data-out="share"></span>
      <input type="range" name="share" min="0" max="100" step="5" value="80">
    </label>
    <label>Demand uncertainty (spread): <span data-out="spread"></span>
      <input type="range" name="spread" min="5" max="50" step="1" value="20">
    </label>
    <button type="button" data-action="run">Run 500 seasons</button>
  </div>
  <div class="ix-readout">
    <span>Average season cost <strong data-out="avg"></strong></span>
    <span>Bad season (1 in 10) <strong data-out="p90"></strong></span>
    <span>Cheapest split at this uncertainty <strong data-out="best"></strong></span>
  </div>
  <div class="ix-chart"></div>
  <figcaption>Explorable 3: far or near? An 8 month season with a forecast of 1,000 units a month, but the season's true level is uncertain. The far supplier charges ₹100 a unit and the whole season's share is ordered before it starts. The near supplier charges ₹130 and is ordered a month ahead, after you see sales so far, to top up to expected demand. Stock costs ₹5 a unit a month to hold, stock left at the end is written off, and a lost sale costs ₹80 of margin. The top chart shows 500 simulated seasons at your split (dashed line: the average); the bottom chart shows the average cost of every split on the same 500 seasons. Raise the uncertainty and watch the cheapest split move towards near. All prices invented.</figcaption>
</figure>

## What I took away

When orders swing, look at the system before blaming customers or colleagues. Count what is already on the way, shorten the delays you can, and share real sales data up the chain. And price a fast supplier as insurance, not as an expensive habit.

<!-- YOUR STORY: how this shows up in weekly demand reviews at work. -->

## Credits and sources

- Course: LSCMA Supply Chain Management A: Demand Fulfillment, Prof. Sripad Devalkar (Hyderabad; Prof. Subodha Kumar taught the Mohali section), Indian School of Business.
- Course: LSCMB Supply Chain Management B: Supplier Network Design and Risk Management, Prof. Parshuram Hotkar; DMOP Decision Models and Optimization, Prof. Sumit Kunnumkal. Indian School of Business.
- Case: The Beer Game, MIT Sloan System Dynamics Group (see Sterman below).
- Case: Barilla SpA (A), publisher page not verified. It appears as the Session 22 case in MIT OCW 15.761 (<https://ocw.mit.edu/courses/15-761-introduction-to-operations-management-spring-2013/pages/cases-and-readings/>), and Cornell's course materials page summarises its continuous replenishment proposal (<https://coursematerials.johnson.cornell.edu/details/e1d2622c>).
- Case: Global Supply Chain Game v2, LSCMB simulation (publisher page not verified).
- The Bullwhip Effect in Supply Chains: MIT Sloan Management Review, Hau L. Lee, V. Padmanabhan and Seungjin Whang (1997): the four causes; the P&G Pampers and HP printer examples. <https://shop.sloanreview.mit.edu/the-bullwhip-effect-in-supply-chains> and <https://sloanreview.mit.edu/article/the-bullwhip-effect-in-supply-chains>
- Information Distortion in a Supply Chain: The Bullwhip Effect: Management Science 43(4), Lee, Padmanabhan and Whang (1997), course copy hosted by Bilkent University: order variance exceeds sales variance and rises with lead time; balanced ordering lowers it. <https://courses.ie.bilkent.edu.tr/ie102/wp-content/uploads/sites/12/2019/02/Lee-Padmanabhan-Whang-1997-MS.pdf>
- Teaching Takes Off: Flight Simulators for Management Education: John D. Sterman, MIT Sloan: origin of the Beer Game, the 4 to 8 case demand step, factory peaks over double the retailer's, costs about ten times the optimum. <https://web.mit.edu/jsterman/www/SDG/beergame.html>
- The Beer Game: MIT Technology Review (2013): the game at MIT Sloan orientation and Sterman's "It's not the people; it's the system." <https://www.technologyreview.com/2013/10/22/175775/the-beer-game/>
- Prepare for the Bullwhip's Sting: MIT Sloan Management Review (author and date not shown on the page I opened): 2021 shortages of chips and other goods linked to the bullwhip. <https://sloanreview.mit.edu/article/prepare-for-the-bullwhips-sting>
- What Is the Right Supply Chain for Your Products?: Harvard Business Review, Marshall L. Fisher (1997; OnPoint edition 2004): match the supply chain to the nature of demand. <https://store.hbr.org/product/what-is-the-right-supply-chain-for-your-products-hbr-onpoint-enhanced-edition/8509?searchid=0>
- Parshuram Hotkar, faculty profile: Indian School of Business: Strategic Procurement teaching; research on supply disruptions. <https://www.isb.edu/en/research-thought-leadership/faculty/faculty-directory/parshuram-hotkar.html>

<p class="ix-note">Models: the beer game bots order expected demand (smoothed orders) plus a share of their stock gap, optionally counting the supply line; the amplifier uses an order-up-to policy with a moving-average forecast; far or near is a Monte Carlo over 500 seasons. Random runs use a seeded generator, so "Run again" and "Run 500 seasons" give new but repeatable runs. All numbers are illustrative and none come from the cases.</p>

<script src="/assets/posts/bullwhip-effect/bullwhip-effect.js"></script>
