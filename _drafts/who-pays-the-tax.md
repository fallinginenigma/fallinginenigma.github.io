---
layout: interactive
title: "Who really pays the tax?"
description: "An explorable on tax incidence: the side that can walk away escapes the tax, and twice the tax does four times the damage."
categories: [economics]
tags: [isb, interactive, economics, public-finance, tax-incidence, deadweight-loss]
---

<!--
INTERACTIVE ARTICLE (draft). Chart code: /assets/posts/who-pays-the-tax/who-pays-the-tax.js
Preview locally with:  bundle exec jekyll serve --drafts
All numbers in the charts are invented and illustrative.
-->

<link rel="stylesheet" href="/assets/posts/who-pays-the-tax/who-pays-the-tax.css">

*Based on Managerial Economics (MGE/MGEC) with Prof. Shilpa Aggarwal and Prof. Nishant Ravi, ISB, Term 1, AY 2023-24, and Public Finance (PBFN) with Prof. Shiv Dixit, ISB, Term 6, AY 2023-24, with ideas from Global Economics (GLEC, Prof. Shekhar Tomar). Cases: none; built on class examples (UK soda tax, cigarette taxes, gas tax holidays) and a homework problem.*

Every GST bill in India shows the tax as a neat line at the bottom. The shop collects it. The shop files it. So the shop pays it, right?

Not quite. The tax form tells you who sends the cheque, not who is poorer because of the tax. That depends on who can walk away more easily. This post lets you watch the burden move.

<!-- YOUR STORY: a time a tax or price change hit something you buy every week, and whether the seller or you absorbed it ... -->

## Start with how much people flinch

Elasticity is the % change in quantity divided by the % change in price. More substitutes means more flinching. Swiggy has many substitutes. An appendectomy has none.

In our first MGE homework, my group worked through a mango demand curve, P = 200 − 10Q. Elasticity changes as you slide along the line. At Q = 5 it was −3, very elastic. At Q = 15 it was about −0.3, very inelastic. At Q = 10 and P = 100 it was exactly −1, and that is where revenue peaks.

$$
\varepsilon = \frac{dQ}{dP}\cdot\frac{P}{Q}
\qquad\text{for } P = 200 - 10Q:\quad
\varepsilon = -\frac{1}{10}\cdot\frac{P}{Q}
$$

<!-- NOTE: the planned "revenue hill" explorable is left out here, because the price elasticity draft (_drafts/price-elasticity-explorable.md) already covers it. Link to that post here once it is published. -->

## Surplus: the gains nobody writes down

Consumer surplus is what buyers would have paid minus what they did pay: the triangle under demand and above the price. Producer surplus is the mirror image. Together they are the gains from trade.

A tax drives a wedge between the two sides. Buyers pay more, sellers keep less, and the government collects the gap. Some trades simply stop. That lost slice is the deadweight loss.

## The name on the form does not matter

Put the tax on sellers or on buyers, and the outcome is the same. Prof. Jonathan Gruber says it bluntly in his MIT 14.01 lecture on taxation: it doesn't matter who sends the cheque to the government.

What matters is relative elasticity. His line: inelastic parties get stuck with taxes, while elastic parties avoid them. Stefanie Stantcheva's Harvard public economics notes derive the same rule.

Try it with invented numbers. Keep the mango demand, and add supply P = 40 + 6Q. The market clears at Q = 10 and P = Rs 100. Now levy Rs 16 per unit on sellers. The new market clears at Q = 9. Buyers now pay Rs 110, and sellers keep Rs 94. Buyers carry Rs 10 of the Rs 16, sellers Rs 6. Demand was less elastic here, so buyers carried more.

Scroll through the same example one step at a time.

<section class="ix-scrolly" data-ix="who-pays-the-tax-scrolly">
  <div class="ix-scrolly__graphic">
    <div class="ix-chart"></div>
  </div>
  <div class="ix-scrolly__steps">
<div class="ix-step" markdown="1">

**Before the tax.** Demand P = 200 − 10Q meets supply P = 40 + 6Q at 10 mangoes and Rs 100. The green triangle is what buyers gain over the price they pay. The orange one is what sellers gain over their costs.

</div>
<div class="ix-step" markdown="1">

**Levy Rs 16 per mango on sellers.** To keep selling, each seller now needs Rs 16 more for every mango, so the supply line moves up by Rs 16. The new crossing is at 9 mangoes.

</div>
<div class="ix-step" markdown="1">

**The wedge.** Buyers now pay Rs 110 and sellers keep Rs 94. The Rs 16 gap between them goes to the government. Buyers carry Rs 10 of it and sellers Rs 6, even though the law named only sellers.

</div>
<div class="ix-step" markdown="1">

**What the government collects.** Rs 16 on each of 9 mangoes is Rs 144. The green band is the part buyers pay; the orange band is the part sellers pay. Both surplus triangles have shrunk to make room for it.

</div>
<div class="ix-step" markdown="1">

**The deadweight loss.** The tenth mango no longer changes hands. The buyer valued it above what it cost to grow, so a small gain is simply gone. Nobody collects it. The grey triangle is worth Rs 8.

</div>
<div class="ix-step" markdown="1">

**Now put the same tax on buyers.** The demand line moves down by Rs 16 instead of supply moving up. Buyers still pay Rs 110 all in, sellers still keep Rs 94, and the loss is still Rs 8. The name on the form changed nothing.

</div>
  </div>
</section>

$$
\text{Share borne by buyers} = \frac{\varepsilon_S}{\varepsilon_S - \varepsilon_D}
\qquad
\text{Share borne by sellers} = \frac{-\varepsilon_D}{\varepsilon_S - \varepsilon_D}
$$

Now set the elasticities yourself. Both lines pass through the same starting point, 10 mangoes at Rs 100, and tilt to match the elasticities you choose there. Flip the switch between sellers and buyers and watch the panel.

<figure class="ix-figure" data-ix="who-pays-the-tax-toggle">
  <div class="wpt-buttons">
    <span class="wpt-buttons__label">Who the law taxes:</span>
    <button type="button" data-side="sellers" aria-pressed="true">Levy on sellers</button>
    <button type="button" data-side="buyers" aria-pressed="false">Levy on buyers</button>
  </div>
  <div class="wpt-buttons">
    <span class="wpt-buttons__label">Illustrative presets:</span>
    <button type="button" data-preset="mango">Homework mangoes</button>
    <button type="button" data-preset="cigarettes">Cigarettes (inelastic demand)</button>
    <button type="button" data-preset="meals">Restaurant meals (elastic demand)</button>
  </div>
  <div class="ix-controls">
    <label>Demand elasticity at the start: <span data-out="eD"></span>
      <input type="range" name="eD" min="-5" max="-0.2" step="0.01" value="-1">
    </label>
    <label>Supply elasticity at the start: <span data-out="eS"></span>
      <input type="range" name="eS" min="0.2" max="5" step="0.01" value="1.67">
    </label>
    <label>Tax per unit: <span data-out="tax"></span>
      <input type="range" name="tax" min="0" max="40" step="1" value="16">
    </label>
  </div>
  <div class="ix-readout">
    <span>Buyers pay <strong data-out="pb"></strong></span>
    <span>Sellers keep <strong data-out="ps"></strong></span>
    <span>Buyers carry <strong data-out="share"></strong>, sellers <strong data-out="sellshare"></strong></span>
    <span>Tax revenue <strong data-out="rev"></strong></span>
    <span>Deadweight loss <strong data-out="dwl"></strong></span>
    <span>Trades lost <strong data-out="lost"></strong></span>
  </div>
  <div class="ix-chart"></div>
  <div class="wpt-legend">
    <span><i class="wpt-key wpt-key--buyers"></i>tax carried by buyers</span>
    <span><i class="wpt-key wpt-key--sellers"></i>tax carried by sellers</span>
    <span><i class="wpt-key wpt-key--dwl"></i>deadweight loss</span>
  </div>
  <figcaption><span data-out="side"></span> The dashed line is the curve the tax moves. Every number in the panel stays the same when you flip the switch; only which curve moves changes. Elasticities and presets are invented.</figcaption>
</figure>

## Why big taxes hurt so much more

In the example, the Rs 16 tax reduced trade by 1 unit. The deadweight loss is half of 16 times 1, which is Rs 8. Double the tax to Rs 32 and trade falls by 2 units. The loss becomes half of 32 times 2, which is Rs 32. Twice the tax, four times the damage.

Gruber calls this the "tau squared rule" in his MIT public finance lecture, and PBFN taught it too. It is why many small, broad taxes beat a few big ones.

$$
DWL \approx -\frac{1}{2}\,\frac{\varepsilon_S\,\varepsilon_D}{\varepsilon_S - \varepsilon_D}\,\frac{Q}{P}\,t^2
$$

Slide the tax on the mango market below. The right panel plots the loss and the revenue at every tax you try, so the curves appear as you explore. Then press "Double it".

<figure class="ix-figure" data-ix="who-pays-the-tax-square">
  <div class="ix-controls">
    <label>Tax per unit: <span data-out="tax"></span>
      <input type="range" name="tax" min="0" max="160" step="1" value="16">
    </label>
  </div>
  <div class="wpt-buttons">
    <button type="button" data-action="double">Double it</button>
    <button type="button" data-action="clear">Clear the trail</button>
    <span class="wpt-flash" data-out="flash" aria-live="polite"></span>
  </div>
  <div class="ix-readout">
    <span>Mangoes traded <strong data-out="qty"></strong></span>
    <span>Deadweight loss <strong data-out="dwl"></strong></span>
    <span>Tax revenue <strong data-out="rev"></strong></span>
    <span>Loss per rupee raised <strong data-out="ratio"></strong></span>
  </div>
  <div class="wpt-pair">
    <div class="ix-chart"></div>
    <div class="ix-chart"></div>
  </div>
  <figcaption>Left: the mango market with the tax on sellers. Right: deadweight loss (grey) and tax revenue (green) at each tax you have tried. The loss traces a parabola; revenue rises, flattens at Rs 80 and falls to zero at Rs 160, where no mango is traded and every rupee of surplus is lost.</figcaption>
</figure>

## The India angle: GST

When GST rates change, the question is whether prices follow. An NIPFP working paper on the "GST 2.0" rate cuts found uneven pass-through. Prices of many durables, such as vehicles and air conditioners, fell. Prices of many food and personal care items did not, in the months the authors studied. The authors call these early, descriptive results, not causal estimates.

Elasticity is one lens for that pattern, though the paper does not claim it. Taxes also change behaviour beyond prices. A working paper with ISB authors, Agarwal, Alok, Dixit and Velayudhan, found GST reduced revenue underreporting by firms. It also found firms overreporting wage bills instead.

In a GLEC debate, my group argued India should not cut its capital gains tax rate. Same question, another form: who bears a tax?

## What I took away

When someone says "the company will pay this tax", I now ask who can walk away more easily. That side usually escapes. Next time a rate changes on something you buy, check the price a month later and see who blinked.

<p class="ix-note">Model: straight-line demand and supply through Q = 10 and P = Rs 100, with the chosen elasticities at that point. A per-unit tax t gives buyers' price P<sub>b</sub> = 100 + t·ε<sub>S</sub>/(ε<sub>S</sub> − ε<sub>D</sub>), sellers' price P<sub>s</sub> = P<sub>b</sub> − t, revenue = t × Q<sub>t</sub> and deadweight loss = ½ × t × (10 − Q<sub>t</sub>). The mango market is P = 200 − 10Q and P = 40 + 6Q. All numbers are invented for illustration.</p>

## Credits and sources

- Course: MGE/MGEC Managerial Economics, Prof. Shilpa Aggarwal and Prof. Nishant Ravi, Indian School of Business. PBFN Public Finance, Prof. Shiv Dixit, Indian School of Business. Also GLEC Global Economics, Prof. Shekhar Tomar, Indian School of Business.
- Case: no published case. Concepts draw on class examples (UK soda tax, cigarette taxes, gas tax holidays) and the MGE homework mango demand problem (group work).
- [Lecture 22: Government Redistribution and Taxation](https://ocw.mit.edu/courses/14-01-principles-of-microeconomics-fall-2018/resources/lec-22-redistribution-taxation), 14.01 Principles of Microeconomics: Prof. Jonathan Gruber, MIT OpenCourseWare (Fall 2018): who sends the cheque does not matter; inelastic parties get stuck with taxes. ([transcript](https://ocw.mit.edu/courses/14-01-principles-of-microeconomics-fall-2018/ace8064c576643aea27858ca5351e4c3_BF1ZtGIjTik.pdf))
- [Lecture 19 transcript](https://ocw.mit.edu/courses/14-41-public-finance-and-public-policy-fall-2024/ocw_1441_lec19_2024nov18_transcript.pdf), 14.41 Public Finance and Public Policy: Prof. Jonathan Gruber, MIT OpenCourseWare (Fall 2024): the "tau squared rule" for deadweight loss.
- [Lecture 3 notes (tax incidence and efficiency)](https://stantcheva.scholars.harvard.edu/resource/lecture3pdf-1): Stefanie Stantcheva, Harvard (Fall 2021): incidence formula, the more inelastic side bears more, deadweight burden rises with the square of the tax.
- [EC 1410 Public Economics: Designing Government Policy](https://stantcheva.scholars.harvard.edu/class/ec-1410-public-economics-designing-government-policy-hks-sup-125): Stefanie Stantcheva, Harvard Department of Economics: course page listing the tax incidence lecture.
- [Impact of the GST on Corporate Tax Evasion: Evidence from Indian Tax Records](https://eprints.exchange.isb.edu/id/eprint/2041/): S. Agarwal, S. Alok, S. Dixit, T. Velayudhan, working paper in the ISB repository (2022): GST cut revenue underreporting but firms overreported wage bills.
- [GST 2.0: Do Lower Tax Rates Translate into Lower Consumer Prices?](https://ideas.repec.org/p/npf/wpaper/26-444.html): Sacchidananda Mukherjee and Shivani Badola, NIPFP Working Paper 26/444 (2026): uneven pass-through of GST rate cuts across goods.
- [Shiv Dixit faculty page](https://www.isb.edu/faculty-and-research/faculty-directory/shiv-dixit): Indian School of Business: Assistant Professor of Economics and Public Policy; research in public finance.

<script src="/assets/posts/who-pays-the-tax/who-pays-the-tax.js"></script>
