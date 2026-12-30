---
layout: interactive
title: "Why a price cut can lose you money"
categories: [economics]
tags: [economics, isb, interactive]
description: "An explorable explainer on price elasticity of demand."
---

<!--
SAMPLE INTERACTIVE ARTICLE (draft). It shows the building blocks:
  1. maths written in $$ ... $$, rendered with KaTeX
  2. an explorable chart with sliders (D3)
  3. a scrollytelling section: a sticky chart that changes as the reader scrolls (D3 + Scrollama)
The chart code lives in /assets/posts/price-elasticity/elasticity.js.
Preview locally with:  bundle exec jekyll serve --drafts
To publish, move this file to _posts/ with a date in its name, e.g. _posts/2027-01-03-price-elasticity.md
-->

Every brand manager has been tempted by the same idea: drop the price a little, sell a lot more, and watch revenue climb. Sometimes it works. Sometimes the extra units never come, and the cut simply gives money away. Which one you get depends on a single number, the **price elasticity of demand**.

## The one number

Elasticity asks a simple question: when the price moves by 1%, by what percentage does the quantity people buy move?

$$E = \frac{\%\ \Delta Q}{\%\ \Delta P} = \frac{dQ}{dP} \cdot \frac{P}{Q}$$

It is almost always negative, because people buy less when things cost more. What matters is its size. If $$\lvert E \rvert > 1$$, demand is **elastic**: buyers react strongly, and a price cut brings in more revenue. If $$\lvert E \rvert < 1$$, demand is **inelastic**: buyers barely react, and a price cut loses revenue.

## Try it

Below is a straight-line demand curve. The shaded box is your revenue: price times quantity. Move the price and watch the box change shape.

<figure class="ix-figure" data-ix="elasticity-explorable">
  <div class="ix-controls">
    <label>Price
      <input type="range" name="price" min="1" max="99" step="1" value="60">
    </label>
    <label>How sensitive shoppers are (slope of demand)
      <input type="range" name="slope" min="0.5" max="2" step="0.1" value="1">
    </label>
  </div>
  <div class="ix-readout">
    <span>Price <strong data-out="price"></strong></span>
    <span>Units sold <strong data-out="qty"></strong></span>
    <span>Revenue <strong data-out="rev"></strong></span>
    <span>Elasticity <strong data-out="e"></strong> (<span data-out="verdict"></span>)</span>
  </div>
  <div class="ix-chart"></div>
  <figcaption>A 1% price cut here <span data-out="cut"></span>.</figcaption>
</figure>

Notice that the same curve is elastic at the top and inelastic at the bottom. Elasticity is not a property of a product. It changes with where you stand on the curve.

## Walking down the curve

<section class="ix-scrolly" data-ix="elasticity-scrolly">
  <div class="ix-scrolly__graphic">
    <div class="ix-chart"></div>
  </div>
  <div class="ix-scrolly__steps">
<div class="ix-step" markdown="1">

At **₹80**, few people buy. Each rupee off the price wins a lot of new buyers compared with how few you had, so demand is elastic (E = −4).

</div>
<div class="ix-step" markdown="1">

Cut to **₹65** and revenue rises from ₹1,600 to ₹2,275. You gave up some margin on each unit, but the extra units more than paid for it.

</div>
<div class="ix-step" markdown="1">

At **₹50**, the middle of the curve, elasticity is exactly −1. A small cut adds as much in volume as it loses in price. Revenue is at its peak.

</div>
<div class="ix-step" markdown="1">

Keep cutting to **₹25** and demand is inelastic. Volume still grows, but not fast enough. Revenue falls back to ₹1,875.

</div>
<div class="ix-step" markdown="1">

The full revenue curve is a hill. Price cuts climb it from the right, until they go over the top. Knowing which side of the hill you are on is the whole game.

</div>
  </div>
</section>

## Why it matters

Real demand curves are not straight lines, and elasticity is estimated from data, not handed to you. But the logic holds: before a promotion, ask which side of the hill you are on.

<p class="ix-note">Model: demand Q = 100 − bP, revenue R = P × Q, point elasticity E = −bP/Q.</p>

<script src="/assets/posts/price-elasticity/elasticity.js"></script>
